"""Cards of one Track as plain texts, for drawing practice and games (UX-R.8, UX-R.11).

Practice never changes the review schedule: this module only reads.
"""

from __future__ import annotations

import sqlite3
import time
from collections.abc import Callable, Hashable
from datetime import datetime
from typing import Any, Protocol

from ..storage.catalog import own_term_clause
from ..storage.lessons import local_day, retired_items
from .strokes import StrokeLibrary

MAX_DECK_CARDS = 3000
MAX_WORDS_PER_CHARACTER = 3
# Scripts of the characters that the stroke library can judge.
_DRAWN_SCRIPTS = ("Hira", "Kana", "Hani", "Jpan")


class PracticeStorage(Protocol):
    def now(self) -> datetime: ...
    async def _async_reader(self, operation: Callable[[sqlite3.Connection], Any]) -> Any: ...


class PracticeDeckService:
    """Read the cards of a Track with their texts and whether they were met."""

    def __init__(self, storage: PracticeStorage) -> None:
        self._storage = storage

    async def async_has_drawing(self, track_id: str) -> bool:
        """Tell whether a Track holds signs to draw: drawing means nothing without them."""

        def read(connection: sqlite3.Connection) -> bool:
            marks = ", ".join("?" * len(_DRAWN_SCRIPTS))
            row = connection.execute(
                f"""SELECT EXISTS(
                        SELECT 1
                        FROM track_card_rules AS rule
                        JOIN content.card_definitions AS card ON card.card_key = rule.card_key
                        JOIN content.facets AS facet
                          ON facet.facet_id IN (card.prompt_facet_id, card.answer_facet_id)
                        WHERE rule.track_id = ? AND rule.enabled = 1
                          AND card.lifecycle_status = 'active' AND facet.kind = 'text'
                          AND (facet.script IN ({marks})
                               OR (facet.script IS NULL AND facet.language_tag = 'ja')))""",
                (track_id, *_DRAWN_SCRIPTS),
            ).fetchone()
            return bool(row[0])

        return bool(await self._storage._async_reader(read))

    async def async_deck(self, *, profile_id: str, track_id: str) -> tuple[dict[str, Any], ...]:
        """Return the enabled cards of a Track, in Pack order.

        A card whose text is missing or ambiguous is left out: a game or a drawing
        must never show a doubtful answer.
        """

        # Each unary plus keeps the planner on the keys of one card: through the
        # language or status index it reads the whole Pack for each card.
        def text(connection: sqlite3.Connection, alias: str) -> str:
            return f"""(SELECT CASE WHEN COUNT(DISTINCT term.text) = 1
                                    THEN MIN(term.text) END
                        FROM content.learning_item_concepts AS item_concept
                        JOIN content.concept_terms AS relation
                          ON relation.concept_id = item_concept.concept_id
                        JOIN content.terms AS term ON term.term_id = relation.term_id
                        WHERE item_concept.learning_item_id = card.learning_item_id
                          AND +term.language_tag = {alias}.language_tag
                          AND ({alias}.script IS NULL OR term.script IS NULL
                               OR term.script = {alias}.script)
                          AND {own_term_clause(connection, alias, "term")})"""

        now = self._storage.now()

        def read(connection: sqlite3.Connection) -> tuple[dict[str, Any], ...]:
            rows = connection.execute(
                f"""SELECT card.card_key, card.learning_item_id, item.content_type,
                           prompt.language_tag, prompt.script, {text(connection, "prompt")},
                           answer.language_tag, answer.script, {text(connection, "answer")},
                           COALESCE(progress.state, 'new'),
                           (SELECT group_concat(member.confusable_group_id, '|')
                            FROM content.confusable_group_items AS member
                            JOIN content.confusable_groups AS twins
                              ON twins.confusable_group_id = member.confusable_group_id
                            WHERE member.learning_item_id = card.learning_item_id
                              AND twins.pack_version_id = pin.pack_version_id)
                    FROM tracks AS track
                    JOIN track_pack_versions AS pin ON pin.track_id = track.track_id
                    JOIN track_card_rules AS rule
                      ON rule.track_id = track.track_id AND rule.enabled = 1
                    JOIN content.card_definitions AS card
                      ON card.card_key = rule.card_key AND +card.lifecycle_status = 'active'
                    JOIN content.learning_items AS item
                      ON item.learning_item_id = card.learning_item_id
                     AND item.lifecycle_status = 'active'
                    JOIN content.pack_items AS pack_item
                      ON pack_item.pack_version_id = pin.pack_version_id
                     AND pack_item.learning_item_id = item.learning_item_id
                    JOIN content.facets AS prompt ON prompt.facet_id = card.prompt_facet_id
                    JOIN content.facets AS answer ON answer.facet_id = card.answer_facet_id
                    LEFT JOIN progress
                      ON progress.profile_id = track.profile_id
                     AND progress.track_id = track.track_id
                     AND progress.card_key = rule.card_key
                    WHERE track.track_id = ? AND track.profile_id = ?
                      AND track.status = 'active'
                      AND prompt.kind = 'text' AND answer.kind = 'text'
                      AND COALESCE(progress.user_state, 'active') != 'suspended'
                      AND COALESCE(progress.content_status, 'active') = 'active'
                    ORDER BY pack_item.position, card.card_key
                    LIMIT ?""",
                (track_id, profile_id, MAX_DECK_CARDS),
            ).fetchall()
            retired = retired_items(connection, local_day(connection, profile_id, now))
            return tuple(
                {
                    "card_key": str(row[0]),
                    "learning_item_id": str(row[1]),
                    "content_type": str(row[2]),
                    "prompt": {"language": row[3], "script": row[4], "text": str(row[5])},
                    "answer": {"language": row[6], "script": row[7], "text": str(row[8])},
                    "seen": str(row[9]) != "new",
                    "confusable_group_ids": [] if row[10] is None else str(row[10]).split("|"),
                }
                for row in rows
                if row[5] is not None and row[8] is not None and str(row[1]) not in retired
            )

        result: tuple[dict[str, Any], ...] = await self._storage._async_reader(read)
        return result


def drawable_characters(
    deck: tuple[dict[str, Any], ...], library: StrokeLibrary
) -> list[dict[str, Any]]:
    """List the characters of a deck that can be drawn, met ones first.

    Each one comes with a few words that use it, so that it can be asked by its
    reading or its meaning without showing it.
    """
    found: dict[str, dict[str, Any]] = {}
    for card in deck:
        for side, other in (("prompt", "answer"), ("answer", "prompt")):
            for character in dict.fromkeys(card[side]["text"]):
                if character not in library:
                    continue
                entry = found.setdefault(
                    character,
                    {
                        "character": character,
                        "language": card[side]["language"],
                        "stroke_count": library.stroke_count(character),
                        "seen": False,
                        "words": [],
                    },
                )
                entry["seen"] = entry["seen"] or card["seen"]
                word = {"text": card[side]["text"], "clue": card[other]}
                if len(entry["words"]) < MAX_WORDS_PER_CHARACTER and word not in entry["words"]:
                    entry["words"].append(word)
    for entry in found.values():
        # The character alone is a better question than a word that contains it.
        entry["words"].sort(key=lambda word: len(word["text"]))
    return sorted(found.values(), key=lambda entry: not entry["seen"])


class CallBudget:
    """Bound how often one caller may use a costly command (token bucket)."""

    def __init__(
        self,
        *,
        burst: int = 20,
        per_second: float = 8.0,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self._burst = burst
        self._per_second = per_second
        self._clock = clock
        self._buckets: dict[Hashable, tuple[float, float]] = {}

    def allow(self, caller: Hashable) -> bool:
        """Take one call from the budget of the caller, if any is left."""
        now = self._clock()
        left, since = self._buckets.get(caller, (float(self._burst), now))
        left = min(float(self._burst), left + (now - since) * self._per_second)
        if left < 1:
            self._buckets[caller] = (left, now)
            return False
        self._buckets[caller] = (left - 1, now)
        return True
