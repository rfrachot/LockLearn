"""Readings shown next to Japanese words, and when romaji stops helping (ADR-0068).

This module only reads. The kana that a learner reads quickly are worked out from
their reviews each time: nothing is stored, so a kana that is forgotten counts again.
"""

from __future__ import annotations

import json
import sqlite3
from collections.abc import Callable, Mapping
from statistics import median
from typing import Any, Protocol

READING_AIDS = ("auto", "both", "kana", "romaji")
DEFAULT_READING_AID = "auto"

#: Reached by a right answer a week after the one before: known by heart.
KNOWN_BOX = 5
#: The usual time of the last right answers. It includes finding the answer on screen.
FLUENT_ANSWER_MS = 4000
FLUENT_ANSWERS = 3


class ReadingStorage(Protocol):
    async def _async_reader(self, operation: Callable[[sqlite3.Connection], Any]) -> Any: ...


def reading_aid(settings: Mapping[str, Any]) -> str:
    """Return the choice of a Profile, or the default one."""
    preferences = settings.get("learning_preferences")
    choice = preferences.get("reading_aid") if isinstance(preferences, Mapping) else None
    return choice if choice in READING_AIDS else DEFAULT_READING_AID


class ReadingAidService:
    """Read what a screen needs to show readings for one Track."""

    def __init__(self, storage: ReadingStorage) -> None:
        self._storage = storage

    async def async_for_track(self, *, profile_id: str, track_id: str) -> dict[str, Any]:
        """Return the readings of a Track and the kana its learner reads quickly."""

        def read(connection: sqlite3.Connection) -> dict[str, Any]:
            return {
                "fluent_kana": _fluent_kana(connection, profile_id),
                "readings": _readings(connection, profile_id, track_id),
            }

        result: dict[str, Any] = await self._storage._async_reader(read)
        return result


def _fluent_kana(connection: sqlite3.Connection, profile_id: str) -> list[str]:
    """Kana cards of every Track count: a kana is known for the whole Profile."""
    # The unary plus keeps the planner on the keys of one card (see practice.py).
    rows = connection.execute(
        """SELECT progress.track_id, progress.card_key, progress.user_state,
                  (SELECT CASE WHEN COUNT(DISTINCT term.text) = 1 THEN MIN(term.text) END
                   FROM content.learning_item_concepts AS item_concept
                   JOIN content.concept_terms AS relation
                     ON relation.concept_id = item_concept.concept_id
                   JOIN content.terms AS term ON term.term_id = relation.term_id
                   WHERE item_concept.learning_item_id = progress.learning_item_id
                     AND +term.language_tag = 'ja')
           FROM progress
           JOIN content.facets AS prompt ON prompt.facet_id = progress.prompt_facet_id
           JOIN content.facets AS answer ON answer.facet_id = progress.answer_facet_id
           WHERE progress.profile_id = ?
             AND +prompt.language_tag = 'ja' AND +answer.language_tag = 'ja-Latn'
             AND (progress.user_state = 'known_already'
                  OR (progress.state = 'review' AND progress.box >= ?))""",
        (profile_id, KNOWN_BOX),
    ).fetchall()
    return sorted(
        {
            str(text)
            for track_id, card_key, user_state, text in rows
            if text is not None
            and (
                user_state == "known_already"
                or _is_quick(connection, profile_id, track_id, card_key)
            )
        }
    )


def _is_quick(
    connection: sqlite3.Connection, profile_id: str, track_id: str, card_key: str
) -> bool:
    times = [
        int(row[0])
        for row in connection.execute(
            """SELECT presentation_to_answer_ms FROM review_events
               WHERE card_key = ? AND profile_id = ? AND track_id = ?
                 AND retrieval_occurred = 1 AND hint_used = 0
                 AND result IN ('correct', 'known', 'knew', 'easy')
                 AND presentation_to_answer_ms IS NOT NULL
               ORDER BY created_at_utc DESC, id DESC LIMIT ?""",
            (card_key, profile_id, track_id, FLUENT_ANSWERS),
        )
    ]
    return len(times) == FLUENT_ANSWERS and median(times) <= FLUENT_ANSWER_MS


def _readings(
    connection: sqlite3.Connection, profile_id: str, track_id: str
) -> dict[str, list[dict[str, Any]]]:
    """Map each word of the Track to its split reading. Two readings: none is shown."""
    readings: dict[str, list[dict[str, Any]]] = {}
    ambiguous: set[str] = set()
    for (raw,) in connection.execute(
        """SELECT block.payload_json
           FROM tracks AS track
           JOIN track_pack_versions AS pin ON pin.track_id = track.track_id
           JOIN content.pack_items AS pack_item ON pack_item.pack_version_id = pin.pack_version_id
           JOIN content.content_blocks AS block
             ON block.learning_item_id = pack_item.learning_item_id
           WHERE track.track_id = ? AND track.profile_id = ?
             AND +block.kind = 'text' AND block.payload_json LIKE '%"ruby_segments"%'""",
        (track_id, profile_id),
    ):
        payload = json.loads(str(raw))
        segments = payload.get("ruby_segments")
        if not segments:
            continue
        text = str(payload["text"])
        if readings.setdefault(text, segments) != segments:
            ambiguous.add(text)
    return {text: segments for text, segments in readings.items() if text not in ambiguous}
