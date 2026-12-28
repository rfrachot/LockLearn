"""Draws of generated exercises, kept by the server only (ADR-0071).

A session payload is sent to the panel as it is: seeds, expected answers and solutions
stay in this table, and leave it only once the question is answered.
"""

from __future__ import annotations

import json
import sqlite3
from collections.abc import Mapping
from dataclasses import dataclass
from typing import Any

from .catalog import content_has_table


@dataclass(frozen=True, slots=True)
class DrawRecord:
    """One draw ready to be stored with its question."""

    draw_id: str
    profile_id: str
    track_id: str
    card_key: str
    learning_item_id: str
    purpose: str
    generator_version: int
    model_version: int
    model_sha256: str
    dataset_generation: str
    seed: str
    fingerprint: str
    document_json: str


@dataclass(frozen=True, slots=True)
class DrawAnswer:
    """What the learner answered to a draw, and its grading."""

    draw_id: str
    answer: Mapping[str, Any]
    grading: Mapping[str, Any]
    score: float


def _json(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


def insert_draw(
    connection: sqlite3.Connection,
    draw: DrawRecord,
    *,
    session_id: str,
    question_id: str,
    created_at_utc: str,
) -> None:
    """Store a draw in the transaction that stores its question."""
    connection.execute(
        """INSERT INTO exercise_draws(
               draw_id, profile_id, track_id, card_key, learning_item_id,
               session_id, question_id, purpose, generator_version, model_version,
               model_sha256, dataset_generation, seed, fingerprint, document_json,
               created_at_utc
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            draw.draw_id,
            draw.profile_id,
            draw.track_id,
            draw.card_key,
            draw.learning_item_id,
            session_id,
            question_id,
            draw.purpose,
            draw.generator_version,
            draw.model_version,
            draw.model_sha256,
            draw.dataset_generation,
            draw.seed,
            draw.fingerprint,
            draw.document_json,
            created_at_utc,
        ),
    )


def close_draw(connection: sqlite3.Connection, answer: DrawAnswer, *, answered_at_utc: str) -> None:
    """Record the answer of a draw once, in the transaction of its review event."""
    cursor = connection.execute(
        """UPDATE exercise_draws
           SET status = 'answered', answer_json = ?, grading_json = ?, score = ?,
               answered_at_utc = ?
           WHERE draw_id = ? AND status = 'open' AND purpose = 'question'""",
        (
            _json(answer.answer),
            _json(answer.grading),
            answer.score,
            answered_at_utc,
            answer.draw_id,
        ),
    )
    if cursor.rowcount != 1:
        raise RuntimeError("the draw was already answered")


def reopen_draw(connection: sqlite3.Connection, *, session_id: str, question_id: str) -> None:
    """Let a question be answered again after the learner went back to it."""
    connection.execute(
        """UPDATE exercise_draws
           SET status = 'open', answer_json = NULL, grading_json = NULL, score = NULL,
               answered_at_utc = NULL
           WHERE session_id = ? AND question_id = ? AND purpose = 'question'""",
        (session_id, question_id),
    )


class ExerciseDrawsRepository:
    """Read models from the catalog and draws from the state."""

    def __init__(self, storage: Any) -> None:
        self._storage = storage

    async def async_model(self, learning_item_id: str) -> dict[str, Any] | None:
        """Return the stored document of an exercise and its title."""

        def read(connection: sqlite3.Connection) -> dict[str, Any] | None:
            if not content_has_table(connection, "exercise_models"):
                return None
            row = connection.execute(
                """SELECT model.document_json, model.document_sha256, facet.language_tag,
                          (SELECT json_extract(block.payload_json, '$.text')
                           FROM content.content_blocks AS block
                           WHERE block.learning_item_id = model.learning_item_id
                             AND block.role = 'prompt' AND block.kind = 'text'
                           ORDER BY block.position LIMIT 1)
                   FROM content.exercise_models AS model
                   JOIN content.facets AS facet
                     ON facet.learning_item_id = model.learning_item_id
                    AND facet.facet_key = 'statement'
                   WHERE model.learning_item_id = ?""",
                (learning_item_id,),
            ).fetchone()
            if row is None:
                return None
            return {
                "document": str(row[0]),
                "sha256": str(row[1]),
                "language": str(row[2]),
                "title": "" if row[3] is None else str(row[3]),
            }

        result: dict[str, Any] | None = await self._storage._async_reader(read)
        return result

    async def async_reference(self, table_id: str) -> dict[str, Any] | None:
        """Return the title and the entries of a reference table, in every language."""

        def read(connection: sqlite3.Connection) -> dict[str, Any] | None:
            if not content_has_table(connection, "reference_tables"):
                return None
            row = connection.execute(
                "SELECT title_json FROM content.reference_tables WHERE reference_table_id = ?",
                (table_id,),
            ).fetchone()
            if row is None:
                return None
            return {
                "title": json.loads(str(row[0])),
                "entries": [
                    {"key": str(key), "parent": parent, "label": json.loads(str(label))}
                    for key, parent, label in connection.execute(
                        """SELECT entry_key, parent_key, label_json
                           FROM content.reference_entries
                           WHERE reference_table_id = ? ORDER BY position""",
                        (table_id,),
                    )
                ],
            }

        result: dict[str, Any] | None = await self._storage._async_reader(read)
        return result

    async def async_recent_fingerprints(
        self, *, profile_id: str, card_key: str, limit: int
    ) -> frozenset[str]:
        """Return the last draws of a card, whatever the Track."""

        def read(connection: sqlite3.Connection) -> frozenset[str]:
            return frozenset(
                str(row[0])
                for row in connection.execute(
                    """SELECT fingerprint FROM exercise_draws
                       WHERE profile_id = ? AND card_key = ?
                       ORDER BY created_at_utc DESC, rowid DESC LIMIT ?""",
                    (profile_id, card_key, limit),
                )
            )

        result: frozenset[str] = await self._storage._async_reader(read)
        return result

    async def async_get(self, draw_id: str) -> dict[str, Any] | None:
        """Return one whole draw. Callers decide what may be sent."""

        def read(connection: sqlite3.Connection) -> dict[str, Any] | None:
            cursor = connection.execute(
                "SELECT * FROM exercise_draws WHERE draw_id = ?", (draw_id,)
            )
            row = cursor.fetchone()
            if row is None:
                return None
            return dict(zip((column[0] for column in cursor.description), row, strict=True))

        result: dict[str, Any] | None = await self._storage._async_reader(read)
        return result

    async def async_reveal_hint(
        self, *, draw_id: str, session_id: str, question_id: str, hints: list[Any]
    ) -> int:
        """Reveal the next hint and keep it in the question, for a later resume."""

        def write(connection: sqlite3.Connection) -> int:
            try:
                connection.execute("BEGIN IMMEDIATE")
                row = connection.execute(
                    """SELECT draw.hints_used, item.payload_json
                       FROM exercise_draws AS draw
                       JOIN session_items AS item
                         ON item.session_id = draw.session_id
                        AND item.question_id = draw.question_id
                       WHERE draw.draw_id = ? AND draw.status = 'open'
                         AND draw.session_id = ? AND draw.question_id = ?""",
                    (draw_id, session_id, question_id),
                ).fetchone()
                if row is None:
                    raise RuntimeError("the draw is not open")
                used = min(int(row[0]) + 1, len(hints))
                payload = json.loads(str(row[1]))
                payload["exercise"]["hints"] = hints[:used]
                connection.execute(
                    "UPDATE exercise_draws SET hints_used = ? WHERE draw_id = ?", (used, draw_id)
                )
                connection.execute(
                    """UPDATE session_items SET payload_json = ?
                       WHERE session_id = ? AND question_id = ?""",
                    (_json(payload), session_id, question_id),
                )
                connection.commit()
                return used
            except Exception:
                if connection.in_transaction:
                    connection.rollback()
                raise

        result: int = await self._storage._async_writer(write)
        return result
