"""Case studies of the catalog, and the attempts of each Track (ADR-0073).

An attempt keeps the whole case with its draw: a Pack update never breaks a case that is
under way. The seed, the expected answers and the solutions leave this table only through
the service, once a question is corrected.
"""

from __future__ import annotations

import json
import sqlite3
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

from .catalog import content_has_table
from .lessons import LessonScope, local_day, retired_items, validities

if TYPE_CHECKING:
    from .repositories import ReviewEventRecord


class StaleCaseError(RuntimeError):
    """Raised when another device answered or closed the case first."""


@dataclass(frozen=True, slots=True)
class AttemptRecord:
    """One attempt ready to be stored."""

    attempt_id: str
    profile_id: str
    track_id: str
    case_study_id: str
    correction: str
    generator_version: int
    model_version: int
    model_sha256: str
    dataset_generation: str
    language: str
    seed: str
    fingerprint: str
    document_json: str
    max_points: float
    question_keys: tuple[str, ...]


@dataclass(frozen=True, slots=True)
class QuestionResult:
    """One graded question, with the review it makes when its card was due."""

    question_key: str
    answers: Mapping[str, Any]
    grading: Mapping[str, Any]
    score: float
    points: float
    event: ReviewEventRecord | None = None


def _json(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


def _rows(
    connection: sqlite3.Connection, query: str, values: Sequence[Any]
) -> list[dict[str, Any]]:
    cursor = connection.execute(query, values)
    names = [column[0] for column in cursor.description]
    return [dict(zip(names, row, strict=True)) for row in cursor.fetchall()]


class CasesRepository:
    """Read cases from the catalog, and write attempts."""

    def __init__(self, storage: Any) -> None:
        self._storage = storage

    async def _read(self, operation: Any) -> Any:
        return await self._storage._async_reader(operation)

    async def _write(self, operation: Any) -> Any:
        def write(connection: sqlite3.Connection) -> Any:
            try:
                connection.execute("BEGIN IMMEDIATE")
                result = operation(connection)
                connection.commit()
                return result
            except Exception:
                if connection.in_transaction:
                    connection.rollback()
                raise

        return await self._storage._async_writer(write)

    async def async_scope(self, track_id: str) -> LessonScope | None:
        """Return what a Track reads: its language, its Pack version, its day."""
        scope: LessonScope | None = await self._storage.repositories.lessons.async_scope(
            track_id, table="case_studies"
        )
        return scope

    async def async_list(self, scope: LessonScope) -> list[dict[str, Any]]:
        """Return the cases of a Pack, in order, with the last attempts of the Track."""

        def read(connection: sqlite3.Connection) -> list[dict[str, Any]]:
            if scope.pack_version_id is None:
                return []
            cases = _rows(
                connection,
                """SELECT study.case_study_id, study.title_json,
                          count(question.question_key) AS question_count,
                          sum(CAST(question.points AS REAL)) AS max_points
                   FROM content.case_studies AS study
                   JOIN content.case_questions AS question USING (case_study_id)
                   WHERE study.pack_version_id = ?
                   GROUP BY study.case_study_id ORDER BY study.position""",
                (scope.pack_version_id,),
            )
            periods = validities(connection, "case_study", [row["case_study_id"] for row in cases])
            for row in cases:
                case_id = row["case_study_id"]
                row["validity"] = periods.get(case_id)
                for name, status, order in (
                    ("open", "open", "started_at_utc"),
                    ("last", "finished", "finished_at_utc"),
                ):
                    found = _rows(
                        connection,
                        f"""SELECT attempt_id, started_at_utc, finished_at_utc, points, max_points,
                                   (SELECT count(*) FROM case_answers AS answer
                                    WHERE answer.attempt_id = attempt.attempt_id
                                      AND (answer.status = 'answered'
                                           OR answer.saved_at_utc IS NOT NULL)) AS written
                            FROM case_attempts AS attempt
                            WHERE track_id = ? AND case_study_id = ? AND status = ?
                              AND paper_attempt_id IS NULL
                            ORDER BY {order} DESC, rowid DESC LIMIT 1""",
                        (scope.track_id, case_id, status),
                    )
                    row[name] = found[0] if found else None
            return cases

        result: list[dict[str, Any]] = await self._read(read)
        return result

    async def async_source(
        self, case_study_id: str, pack_version_id: str | None = None
    ) -> dict[str, Any] | None:
        """Return the stored text of a case: its title, its body and its questions."""

        def read(connection: sqlite3.Connection) -> dict[str, Any] | None:
            if not content_has_table(connection, "case_studies"):
                return None
            row = connection.execute(
                """SELECT title_json, document_json FROM content.case_studies
                   WHERE case_study_id = ? AND pack_version_id = COALESCE(?, pack_version_id)""",
                (case_study_id, pack_version_id),
            ).fetchone()
            if row is None:
                return None
            return {
                "title": json.loads(str(row[0])),
                "document": str(row[1]),
                "questions": [
                    [str(item[0]), str(item[1]), str(item[2])]
                    for item in connection.execute(
                        """SELECT question_key, points, document_json FROM content.case_questions
                           WHERE case_study_id = ? ORDER BY position""",
                        (case_study_id,),
                    )
                ],
            }

        result: dict[str, Any] | None = await self._read(read)
        return result

    async def async_recent_fingerprints(
        self, *, profile_id: str, case_study_id: str, limit: int
    ) -> frozenset[str]:
        """Return the values this learner saw lately."""

        def read(connection: sqlite3.Connection) -> frozenset[str]:
            return frozenset(
                str(row[0])
                for row in connection.execute(
                    """SELECT fingerprint FROM case_attempts
                       WHERE profile_id = ? AND case_study_id = ?
                       ORDER BY started_at_utc DESC, rowid DESC LIMIT ?""",
                    (profile_id, case_study_id, limit),
                )
            )

        result: frozenset[str] = await self._read(read)
        return result

    async def async_open_attempt(self, track_id: str, case_study_id: str) -> str | None:
        """Return the attempt under way, if any."""

        def read(connection: sqlite3.Connection) -> str | None:
            row = connection.execute(
                """SELECT attempt_id FROM case_attempts
                   WHERE track_id = ? AND case_study_id = ? AND status = 'open'
                     AND paper_attempt_id IS NULL""",
                (track_id, case_study_id),
            ).fetchone()
            return None if row is None else str(row[0])

        result: str | None = await self._read(read)
        return result

    async def async_create(self, attempt: AttemptRecord) -> None:
        """Store a new attempt. The one under way is left as it is, without a result."""
        now = self._storage.now().isoformat()

        def write(connection: sqlite3.Connection) -> None:
            connection.execute(
                """UPDATE case_attempts SET status = 'abandoned', updated_at_utc = ?
                   WHERE track_id = ? AND case_study_id = ? AND status = 'open'
                     AND paper_attempt_id IS NULL""",
                (now, attempt.track_id, attempt.case_study_id),
            )
            self.insert_attempt(connection, attempt, now)

        await self._write(write)

    @staticmethod
    def insert_attempt(
        connection: sqlite3.Connection,
        attempt: AttemptRecord,
        now: str,
        *,
        paper_attempt_id: str | None = None,
        part: int | None = None,
    ) -> None:
        """Write one attempt and its empty answers, alone or as a part of an exam."""
        connection.execute(
            """INSERT INTO case_attempts(
                   attempt_id, profile_id, track_id, case_study_id, correction,
                   generator_version, model_version, model_sha256, dataset_generation,
                   language, seed, fingerprint, document_json, max_points,
                   started_at_utc, updated_at_utc, paper_attempt_id, paper_part
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                attempt.attempt_id,
                attempt.profile_id,
                attempt.track_id,
                attempt.case_study_id,
                attempt.correction,
                attempt.generator_version,
                attempt.model_version,
                attempt.model_sha256,
                attempt.dataset_generation,
                attempt.language,
                attempt.seed,
                attempt.fingerprint,
                attempt.document_json,
                attempt.max_points,
                now,
                now,
                paper_attempt_id,
                part,
            ),
        )
        connection.executemany(
            "INSERT INTO case_answers(attempt_id, question_key, position) VALUES (?, ?, ?)",
            [
                (attempt.attempt_id, key, position)
                for position, key in enumerate(attempt.question_keys)
            ],
        )

    async def async_get(self, attempt_id: str) -> dict[str, Any] | None:
        """Return a whole attempt. The service decides what may be sent."""

        def read(connection: sqlite3.Connection) -> dict[str, Any] | None:
            found = _rows(
                connection,
                """SELECT attempt.*, paper.status = 'open' AS exam_open
                   FROM case_attempts AS attempt
                   LEFT JOIN paper_attempts AS paper
                     ON paper.attempt_id = attempt.paper_attempt_id
                   WHERE attempt.attempt_id = ?""",
                (attempt_id,),
            )
            if not found:
                return None
            answers = _rows(
                connection,
                "SELECT * FROM case_answers WHERE attempt_id = ? ORDER BY position",
                (attempt_id,),
            )
            for row in answers:
                row["draft"] = json.loads(str(row.pop("draft_json")))
                grading = row.pop("grading_json")
                row["grading"] = None if grading is None else json.loads(str(grading))
            return {**found[0], "answers": answers}

        result: dict[str, Any] | None = await self._read(read)
        return result

    async def async_save_draft(
        self, attempt_id: str, question_key: str, answers: Mapping[str, Any]
    ) -> str:
        """Keep what is being typed, for another device or for later."""
        now: str = self._storage.now().isoformat()

        def write(connection: sqlite3.Connection) -> str:
            self._require_open(connection, attempt_id, question_key)
            connection.execute(
                """UPDATE case_answers SET draft_json = ?, saved_at_utc = ?
                   WHERE attempt_id = ? AND question_key = ?""",
                (_json(answers), now, attempt_id, question_key),
            )
            connection.execute(
                "UPDATE case_attempts SET updated_at_utc = ? WHERE attempt_id = ?",
                (now, attempt_id),
            )
            return now

        result = str(await self._write(write))
        return result

    async def async_reveal_hint(self, attempt_id: str, question_key: str, count: int) -> None:
        """Reveal the next hint of a question."""

        def write(connection: sqlite3.Connection) -> None:
            self._require_open(connection, attempt_id, question_key)
            connection.execute(
                """UPDATE case_answers SET hints_used = min(hints_used + 1, ?)
                   WHERE attempt_id = ? AND question_key = ?""",
                (count, attempt_id, question_key),
            )

        await self._write(write)

    async def async_complete(self, attempt_id: str, results: Sequence[QuestionResult]) -> None:
        """Store corrections with the reviews they make, and close the case after the last."""
        # Imported here: the module of all repositories imports this one.
        from .repositories import ReviewEventsRepository

        now = self._storage.now().isoformat()

        def write(connection: sqlite3.Connection) -> None:
            for result in results:
                self._require_open(connection, attempt_id, result.question_key)
                if result.event is not None:
                    ReviewEventsRepository._append_projection_in_connection(
                        connection, result.event
                    )
                connection.execute(
                    """UPDATE case_answers
                       SET status = 'answered', draft_json = ?, grading_json = ?, score = ?,
                           points = ?, review_event_id = ?, answered_at_utc = ?
                       WHERE attempt_id = ? AND question_key = ?""",
                    (
                        _json(result.answers),
                        _json(result.grading),
                        result.score,
                        result.points,
                        None if result.event is None else result.event.id,
                        now,
                        attempt_id,
                        result.question_key,
                    ),
                )
            left, points = connection.execute(
                """SELECT sum(status = 'open'), round(total(points), 2)
                   FROM case_answers WHERE attempt_id = ?""",
                (attempt_id,),
            ).fetchone()
            connection.execute(
                """UPDATE case_attempts SET updated_at_utc = ?,
                       status = CASE WHEN ? THEN status ELSE 'finished' END,
                       points = CASE WHEN ? THEN points ELSE ? END,
                       finished_at_utc = CASE WHEN ? THEN NULL ELSE ? END
                   WHERE attempt_id = ?""",
                (now, left, left, points, left, now, attempt_id),
            )

        await self._write(write)

    @staticmethod
    def _require_open(connection: sqlite3.Connection, attempt_id: str, question_key: str) -> None:
        if (
            connection.execute(
                """SELECT 1 FROM case_answers AS answer
                   JOIN case_attempts AS attempt USING (attempt_id)
                   WHERE attempt.attempt_id = ? AND answer.question_key = ?
                     AND attempt.status = 'open' AND answer.status = 'open'""",
                (attempt_id, question_key),
            ).fetchone()
            is None
        ):
            raise StaleCaseError(attempt_id)

    async def async_skills(
        self, *, profile_id: str, track_id: str, learning_item_ids: Sequence[str]
    ) -> dict[str, dict[str, Any]]:
        """Return the card of each skill in this Track, and whether a review is due."""
        now = self._storage.now()

        def read(connection: sqlite3.Connection) -> dict[str, dict[str, Any]]:
            retired = retired_items(connection, local_day(connection, profile_id, now))
            return {
                row["learning_item_id"]: {
                    **{name: str(row[name]) for name in _IDENTITY},
                    "due": row["state"] in {"learning", "relearning", "review"}
                    and row["user_state"] == "active"
                    and row["next_due_at_utc"] is not None
                    and str(row["next_due_at_utc"]) <= now.isoformat()
                    and row["learning_item_id"] not in retired,
                }
                for row in _rows(
                    connection,
                    """SELECT ? AS profile_id, rule.track_id, card.card_key,
                              card.learning_item_id, card.prompt_facet_id, card.answer_facet_id,
                              progress.state, progress.next_due_at_utc, progress.user_state
                       FROM content.card_definitions AS card
                       JOIN track_card_rules AS rule
                         ON rule.card_key = card.card_key AND rule.track_id = ? AND rule.enabled = 1
                       JOIN content.learning_items AS item
                         ON item.learning_item_id = card.learning_item_id
                        AND item.lifecycle_status = 'active'
                       LEFT JOIN progress
                         ON progress.track_id = rule.track_id
                        AND progress.card_key = card.card_key
                       WHERE card.lifecycle_status = 'active'
                         AND card.learning_item_id IN (SELECT value FROM json_each(?))
                       ORDER BY card.card_key""",
                    (profile_id, track_id, json.dumps(list(learning_item_ids))),
                )
            }

        result: dict[str, dict[str, Any]] = await self._read(read)
        return result


_IDENTITY = (
    "profile_id",
    "track_id",
    "card_key",
    "learning_item_id",
    "prompt_facet_id",
    "answer_facet_id",
)
