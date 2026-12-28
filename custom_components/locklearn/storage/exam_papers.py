"""Exam papers and their attempts (ADR-0073). The answers are those of case studies."""

from __future__ import annotations

import json
import sqlite3
from collections.abc import Sequence
from dataclasses import dataclass
from typing import Any

from .cases import AttemptRecord, CasesRepository, StaleCaseError, _rows
from .catalog import content_has_table
from .lessons import LessonScope, validities


@dataclass(frozen=True, slots=True)
class PaperAttemptRecord:
    """One paper about to start."""

    attempt_id: str
    profile_id: str
    track_id: str
    exam_paper_id: str
    title_json: str
    language: str
    # How the numbers were typed: "1,5" or "1.5".
    answer_language: str
    labels: bool
    scale: float | None
    max_points: float
    started_at_utc: str
    ends_at_utc: str


class ExamPapersRepository:
    """Read papers from the catalog, and write attempts."""

    def __init__(self, storage: Any) -> None:
        self._storage = storage

    async def async_scope(self, track_id: str) -> LessonScope | None:
        """Return what a Track reads."""
        scope: LessonScope | None = await self._storage.repositories.lessons.async_scope(
            track_id, table="exam_papers"
        )
        return scope

    async def async_list(self, scope: LessonScope) -> list[dict[str, Any]]:
        """Return the papers of a Pack, with the attempts of the Track."""

        def read(connection: sqlite3.Connection) -> list[dict[str, Any]]:
            if scope.pack_version_id is None:
                return []
            papers = _rows(
                connection,
                """SELECT exam_paper_id, title_json, duration_minutes, document_json
                   FROM content.exam_papers WHERE pack_version_id = ? ORDER BY position""",
                (scope.pack_version_id,),
            )
            periods = validities(connection, "exam_paper", [row["exam_paper_id"] for row in papers])
            for row in papers:
                paper_id = row["exam_paper_id"]
                row["validity"] = periods.get(paper_id)
                count, points = connection.execute(
                    """SELECT count(*), total(CAST(points AS REAL)) FROM content.case_questions
                       WHERE case_study_id IN (
                           SELECT value FROM json_each(?, '$.cases')
                       )""",
                    (row["document_json"],),
                ).fetchone()
                row["question_count"], row["max_points"] = int(count), round(float(points), 2)
                row["attempts"] = _rows(
                    connection,
                    """SELECT attempt_id, status, end_reason, points, max_points, scale,
                              started_at_utc, ends_at_utc, finished_at_utc
                       FROM paper_attempts WHERE track_id = ? AND exam_paper_id = ?
                       ORDER BY started_at_utc DESC, rowid DESC LIMIT 6""",
                    (scope.track_id, paper_id),
                )
            return papers

        result: list[dict[str, Any]] = await self._storage._async_reader(read)
        return result

    async def async_paper(
        self, exam_paper_id: str, pack_version_id: str | None = None
    ) -> dict[str, Any] | None:
        """Return the stored text of a paper."""

        def read(connection: sqlite3.Connection) -> dict[str, Any] | None:
            if not content_has_table(connection, "exam_papers"):
                return None
            found = _rows(
                connection,
                """SELECT title_json, duration_minutes, document_json FROM content.exam_papers
                   WHERE exam_paper_id = ? AND pack_version_id = COALESCE(?, pack_version_id)""",
                (exam_paper_id, pack_version_id),
            )
            return found[0] if found else None

        result: dict[str, Any] | None = await self._storage._async_reader(read)
        return result

    async def async_open_attempt(self, track_id: str, exam_paper_id: str) -> str | None:
        """Return the attempt under way, if any."""

        def read(connection: sqlite3.Connection) -> str | None:
            row = connection.execute(
                """SELECT attempt_id FROM paper_attempts
                   WHERE track_id = ? AND exam_paper_id = ? AND status = 'open'""",
                (track_id, exam_paper_id),
            ).fetchone()
            return None if row is None else str(row[0])

        result: str | None = await self._storage._async_reader(read)
        return result

    async def async_create(
        self, attempt: PaperAttemptRecord, parts: Sequence[AttemptRecord]
    ) -> None:
        """Store the paper with all its draws, or nothing."""

        def write(connection: sqlite3.Connection) -> None:
            try:
                connection.execute("BEGIN IMMEDIATE")
                connection.execute(
                    """INSERT INTO paper_attempts(
                           attempt_id, profile_id, track_id, exam_paper_id, title_json, language,
                           answer_language, labels, scale, max_points, started_at_utc, ends_at_utc
                       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        attempt.attempt_id,
                        attempt.profile_id,
                        attempt.track_id,
                        attempt.exam_paper_id,
                        attempt.title_json,
                        attempt.language,
                        attempt.answer_language,
                        int(attempt.labels),
                        attempt.scale,
                        attempt.max_points,
                        attempt.started_at_utc,
                        attempt.ends_at_utc,
                    ),
                )
                for part, item in enumerate(parts):
                    CasesRepository.insert_attempt(
                        connection,
                        item,
                        attempt.started_at_utc,
                        paper_attempt_id=attempt.attempt_id,
                        part=part,
                    )
                connection.commit()
            except sqlite3.IntegrityError as err:
                connection.rollback()
                # Two devices pressed "Start" together.
                raise StaleCaseError(attempt.attempt_id) from err
            except Exception:
                if connection.in_transaction:
                    connection.rollback()
                raise

        await self._storage._async_writer(write)

    async def async_get(self, attempt_id: str) -> dict[str, Any] | None:
        """Return an attempt and the ids of its parts, in order."""

        def read(connection: sqlite3.Connection) -> dict[str, Any] | None:
            found = _rows(
                connection, "SELECT * FROM paper_attempts WHERE attempt_id = ?", (attempt_id,)
            )
            if not found:
                return None
            parts = [
                str(row[0])
                for row in connection.execute(
                    """SELECT attempt_id FROM case_attempts WHERE paper_attempt_id = ?
                       ORDER BY paper_part""",
                    (attempt_id,),
                )
            ]
            return {**found[0], "labels": bool(found[0]["labels"]), "parts": parts}

        result: dict[str, Any] | None = await self._storage._async_reader(read)
        return result

    async def async_close(self, attempt_id: str, *, end_reason: str) -> None:
        """Add the points up once every part is corrected."""
        now = self._storage.now().isoformat()

        def write(connection: sqlite3.Connection) -> None:
            connection.execute(
                """UPDATE paper_attempts
                   SET status = 'finished', end_reason = ?, finished_at_utc = ?,
                       points = (SELECT round(total(points), 2) FROM case_attempts
                                 WHERE paper_attempt_id = paper_attempts.attempt_id)
                   WHERE attempt_id = ? AND status = 'open'""",
                (end_reason, now, attempt_id),
            )
            connection.commit()

        await self._storage._async_writer(write)

    async def async_open_ends(self) -> list[tuple[str, str]]:
        """Return every paper under way with its end, the first to end first."""

        def read(connection: sqlite3.Connection) -> list[tuple[str, str]]:
            return [
                (str(row[0]), str(row[1]))
                for row in connection.execute(
                    """SELECT attempt_id, ends_at_utc FROM paper_attempts
                       WHERE status = 'open' ORDER BY ends_at_utc"""
                )
            ]

        result: list[tuple[str, str]] = await self._storage._async_reader(read)
        return result

    @staticmethod
    def title_of(row: dict[str, Any]) -> dict[str, str]:
        """Return the title kept with an attempt. An import has none."""
        texts = json.loads(str(row["title_json"]))
        return texts if isinstance(texts, dict) else {}
