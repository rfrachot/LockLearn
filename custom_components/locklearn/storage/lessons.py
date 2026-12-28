"""Lessons of the catalog and how far each Track has read them (ADR-0073)."""

from __future__ import annotations

import json
import sqlite3
from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date, datetime
from typing import Any
from zoneinfo import ZoneInfo

from ..core.lesson_documents import Validity, parse_validity
from .catalog import content_has_table

_TITLE = """(SELECT json_extract(block.payload_json, '$.text')
             FROM content.content_blocks AS block
             WHERE block.learning_item_id = {item}.learning_item_id
               AND block.role = 'prompt' AND block.kind = 'text'
             ORDER BY block.position LIMIT 1)"""


@dataclass(frozen=True, slots=True)
class LessonScope:
    """The lessons one Track reads, on one local day."""

    profile_id: str
    track_id: str
    language: str
    pack_version_id: str | None
    pinned_version_id: str
    today: date


def local_day(connection: sqlite3.Connection, profile_id: str, now: datetime) -> date:
    """Return the day it is for a Profile."""
    row = connection.execute(
        "SELECT timezone FROM profiles WHERE profile_id = ?", (profile_id,)
    ).fetchone()
    return now.astimezone(ZoneInfo("UTC" if row is None else str(row[0]))).date()


def retired_items(connection: sqlite3.Connection, today: date) -> frozenset[str]:
    """Return the items that are no longer offered. Their progress stays as it is."""
    if not content_has_table(connection, "content_validity"):
        return frozenset()
    return frozenset(
        str(row[0])
        for row in connection.execute(
            """SELECT object_id FROM content.content_validity
               WHERE object_type = 'learning_item' AND after_end = 'retire'
                 AND valid_until < ?""",
            (today.isoformat(),),
        )
    )


def validities(
    connection: sqlite3.Connection, object_type: str, ids: list[str]
) -> dict[str, Validity]:
    """Return the period of the objects that have one."""
    if not ids or not content_has_table(connection, "content_validity"):
        return {}
    return {
        str(row[0]): parse_validity(
            {
                "valid_from": row[1],
                "valid_until": row[2],
                "edition": row[3],
                "after_end": row[4],
                "replacement_id": row[5],
            }
        )
        for row in connection.execute(
            """SELECT object_id, valid_from, valid_until, edition, after_end, replacement_id
               FROM content.content_validity
               WHERE object_type = ? AND object_id IN (SELECT value FROM json_each(?))""",
            (object_type, json.dumps(ids)),
        )
    }


class LessonsRepository:
    """Read lessons with the Track that studies their Pack."""

    def __init__(self, storage: Any) -> None:
        self._storage = storage

    async def async_scope(self, track_id: str, *, table: str = "lessons") -> LessonScope | None:
        """Find the lessons of a Track, or another kind of content kept the same way.

        The catalog keeps the lessons of the installed version only. A Track that has not
        taken it yet reads them too: old lessons would be missing otherwise.
        """
        now = self._storage.now()

        def read(connection: sqlite3.Connection) -> LessonScope | None:
            track = connection.execute(
                """SELECT track.profile_id, track.source_language, pin.pack_version_id
                   FROM tracks AS track
                   JOIN track_pack_versions AS pin ON pin.track_id = track.track_id
                   WHERE track.track_id = ?""",
                (track_id,),
            ).fetchone()
            if track is None:
                return None
            version = None
            if content_has_table(connection, table):
                version = connection.execute(
                    f"""SELECT lesson.pack_version_id
                       FROM content.pack_versions AS pinned
                       JOIN content.pack_versions AS other ON other.pack_id = pinned.pack_id
                       JOIN content.{table} AS lesson
                         ON lesson.pack_version_id = other.pack_version_id
                       WHERE pinned.pack_version_id = ?
                       ORDER BY lesson.pack_version_id = pinned.pack_version_id DESC,
                                other.rowid DESC
                       LIMIT 1""",
                    (track[2],),
                ).fetchone()
            return LessonScope(
                profile_id=str(track[0]),
                track_id=track_id,
                language="" if track[1] is None else str(track[1]),
                pack_version_id=None if version is None else str(version[0]),
                pinned_version_id=str(track[2]),
                today=local_day(connection, str(track[0]), now),
            )

        result: LessonScope | None = await self._storage._async_reader(read)
        return result

    async def async_lessons(self, scope: LessonScope) -> list[dict[str, Any]]:
        """Return the lessons in order, with their sections and what was read."""

        def read(connection: sqlite3.Connection) -> list[dict[str, Any]]:
            if scope.pack_version_id is None:
                return []
            lessons: dict[str, dict[str, Any]] = {
                str(row[0]): {
                    "lesson_id": str(row[0]),
                    "title": json.loads(str(row[1])),
                    "validity": None,
                    "sections": [],
                }
                for row in connection.execute(
                    """SELECT lesson_id, title_json FROM content.lessons
                       WHERE pack_version_id = ? ORDER BY position""",
                    (scope.pack_version_id,),
                )
            }
            for lesson_id, validity in validities(connection, "lesson", list(lessons)).items():
                lessons[lesson_id]["validity"] = validity
            for row in connection.execute(
                """SELECT section.lesson_id, section.section_id, section.title_json,
                          section.level, progress.read_at_utc, progress.opened_at_utc,
                          progress.position
                   FROM content.lesson_sections AS section
                   JOIN content.lessons AS lesson ON lesson.lesson_id = section.lesson_id
                   LEFT JOIN lesson_progress AS progress
                     ON progress.track_id = ? AND progress.section_id = section.section_id
                   WHERE lesson.pack_version_id = ?
                   ORDER BY lesson.position, section.position""",
                (scope.track_id, scope.pack_version_id),
            ):
                lessons[str(row[0])]["sections"].append(
                    {
                        "section_id": str(row[1]),
                        "title": json.loads(str(row[2])),
                        "level": int(row[3]),
                        "read_at_utc": row[4],
                        "opened_at_utc": row[5],
                        "position": 0.0 if row[6] is None else float(row[6]),
                    }
                )
            return list(lessons.values())

        result: list[dict[str, Any]] = await self._storage._async_reader(read)
        return result

    async def async_document(self, scope: LessonScope, section_id: str) -> str | None:
        """Return the body of one section that the Track may read."""

        def read(connection: sqlite3.Connection) -> str | None:
            if scope.pack_version_id is None:
                return None
            row = connection.execute(
                """SELECT section.document_json
                   FROM content.lesson_sections AS section
                   JOIN content.lessons AS lesson ON lesson.lesson_id = section.lesson_id
                   WHERE section.section_id = ? AND lesson.pack_version_id = ?""",
                (section_id, scope.pack_version_id),
            ).fetchone()
            return None if row is None else str(row[0])

        result: str | None = await self._storage._async_reader(read)
        return result

    async def async_search(
        self, scope: LessonScope, words: list[str], *, limit: int
    ) -> list[tuple[str, str]]:
        """Return the sections that hold every word, in any language, with their body."""

        def read(connection: sqlite3.Connection) -> list[tuple[str, str]]:
            if scope.pack_version_id is None:
                return []
            found = " AND ".join("instr(section.search_text, ?) > 0" for _word in words)
            return [
                (str(row[0]), str(row[1]))
                for row in connection.execute(
                    f"""SELECT section.section_id, section.document_json
                        FROM content.lesson_sections AS section
                        JOIN content.lessons AS lesson ON lesson.lesson_id = section.lesson_id
                        WHERE lesson.pack_version_id = ? AND {found}
                        ORDER BY lesson.position, section.position LIMIT ?""",
                    (scope.pack_version_id, *words, limit),
                )
            ]

        result: list[tuple[str, str]] = await self._storage._async_reader(read)
        return result

    async def async_linked_cards(
        self, scope: LessonScope, section_ids: Sequence[str]
    ) -> list[dict[str, Any]]:
        """Return the cards of the Track that practise these sections, each one once."""

        def read(connection: sqlite3.Connection) -> list[dict[str, Any]]:
            if scope.pack_version_id is None:
                return []
            retired = retired_items(connection, scope.today)
            return [
                {
                    "card_key": str(row[0]),
                    "title": "" if row[2] is None else str(row[2]),
                    "content_type": str(row[3]),
                    "state": str(row[4]),
                    "next_due_at_utc": row[5],
                }
                for row in connection.execute(
                    f"""SELECT DISTINCT card.card_key, item.learning_item_id, {_TITLE.format(item="item")},
                               item.content_type, COALESCE(progress.state, 'new'),
                               progress.next_due_at_utc
                        FROM content.lesson_links AS link
                        JOIN json_each(?) AS wanted ON wanted.value = link.section_id
                        JOIN content.learning_items AS item
                          ON item.learning_item_id = link.learning_item_id
                         AND item.lifecycle_status = 'active'
                        JOIN content.pack_items AS member
                          ON member.learning_item_id = item.learning_item_id
                         AND member.pack_version_id = ?
                        JOIN content.card_definitions AS card
                          ON card.learning_item_id = item.learning_item_id
                         AND card.lifecycle_status = 'active'
                        JOIN track_card_rules AS rule
                          ON rule.card_key = card.card_key AND rule.track_id = ?
                         AND rule.enabled = 1
                        LEFT JOIN progress
                          ON progress.track_id = rule.track_id
                         AND progress.card_key = card.card_key
                        ORDER BY member.position, card.card_key""",
                    (json.dumps(list(section_ids)), scope.pinned_version_id, scope.track_id),
                )
                if str(row[1]) not in retired
            ]

        result: list[dict[str, Any]] = await self._storage._async_reader(read)
        return result

    async def async_sections_of(self, scope: LessonScope, learning_item_id: str) -> list[str]:
        """Return the sections that explain an item, in lesson order."""

        def read(connection: sqlite3.Connection) -> list[str]:
            if scope.pack_version_id is None:
                return []
            return [
                str(row[0])
                for row in connection.execute(
                    """SELECT link.section_id
                       FROM content.lesson_links AS link
                       JOIN content.lesson_sections AS section
                         ON section.section_id = link.section_id
                       JOIN content.lessons AS lesson ON lesson.lesson_id = section.lesson_id
                       WHERE link.learning_item_id = ? AND lesson.pack_version_id = ?
                       ORDER BY lesson.position, section.position""",
                    (learning_item_id, scope.pack_version_id),
                )
            ]

        result: list[str] = await self._storage._async_reader(read)
        return result

    async def async_retired_cards(self, scope: LessonScope) -> list[dict[str, Any]]:
        """Return the items of the Track that are no longer offered, and what replaces them."""

        def read(connection: sqlite3.Connection) -> list[dict[str, Any]]:
            retired = retired_items(connection, scope.today)
            if not retired:
                return []
            title = _TITLE.format(item="item")
            rows = connection.execute(
                f"""SELECT DISTINCT item.learning_item_id, {title}
                    FROM track_card_rules AS rule
                    JOIN content.card_definitions AS card ON card.card_key = rule.card_key
                    JOIN content.learning_items AS item
                      ON item.learning_item_id = card.learning_item_id
                    JOIN content.pack_items AS member
                      ON member.learning_item_id = item.learning_item_id
                     AND member.pack_version_id = ?
                    WHERE rule.track_id = ? AND rule.enabled = 1
                      AND item.learning_item_id IN (SELECT value FROM json_each(?))
                    ORDER BY member.position""",
                (scope.pinned_version_id, scope.track_id, json.dumps(sorted(retired))),
            ).fetchall()
            names = {str(row[0]): "" if row[1] is None else str(row[1]) for row in rows}
            periods = validities(connection, "learning_item", list(names))
            targets = [item.replacement_id for item in periods.values() if item.replacement_id]
            titles = {
                str(row[0]): row[1]
                for row in connection.execute(
                    f"""SELECT item.learning_item_id, {title}
                        FROM content.learning_items AS item
                        WHERE item.learning_item_id IN (SELECT value FROM json_each(?))""",
                    (json.dumps(targets),),
                )
            }
            return [
                {
                    "title": names[item_id],
                    "validity": validity.view(scope.today),
                    "replacement": titles.get(str(validity.replacement_id)),
                }
                for item_id, validity in periods.items()
            ]

        result: list[dict[str, Any]] = await self._storage._async_reader(read)
        return result

    async def async_item_validity(
        self, profile_id: str, learning_item_ids: list[str]
    ) -> dict[str, dict[str, Any]]:
        """Return the period of the items that have one."""
        now = self._storage.now()

        def read(connection: sqlite3.Connection) -> dict[str, dict[str, Any]]:
            found = validities(connection, "learning_item", learning_item_ids)
            if not found:
                return {}
            today = local_day(connection, profile_id, now)
            return {item_id: validity.view(today) for item_id, validity in found.items()}

        result: dict[str, dict[str, Any]] = await self._storage._async_reader(read)
        return result

    async def async_save_progress(
        self, scope: LessonScope, section_id: str, *, position: float, read_now: bool
    ) -> None:
        """Remember the place, and that the section was read. No review event is written."""
        now = self._storage.now().isoformat()

        def write(connection: sqlite3.Connection) -> None:
            connection.execute(
                """INSERT INTO lesson_progress(
                       track_id, section_id, profile_id, position, opened_at_utc, read_at_utc
                   ) VALUES (?, ?, ?, ?, ?, ?)
                   ON CONFLICT(track_id, section_id) DO UPDATE SET
                       position = excluded.position,
                       opened_at_utc = excluded.opened_at_utc,
                       read_at_utc = COALESCE(read_at_utc, excluded.read_at_utc)""",
                (
                    scope.track_id,
                    section_id,
                    scope.profile_id,
                    position,
                    now,
                    now if read_now else None,
                ),
            )
            connection.commit()

        await self._storage._async_writer(write)
