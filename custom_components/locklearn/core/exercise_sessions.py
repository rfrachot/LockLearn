"""Answer, help and replay generated exercises inside a persistent session."""

from __future__ import annotations

import json
from collections.abc import Callable, Mapping
from typing import Any

from ..storage.database import SQLiteStorage, StaleSessionError
from ..storage.exercise_draws import DrawAnswer
from .exercise_draws import ExerciseDrawService, ExerciseError, solved_view
from .exercises import (
    GENERATOR_VERSION,
    DrawError,
    ExerciseDraw,
    ExerciseGrade,
    Verdict,
    draw_exercise,
    grade_exercise,
)
from .exercises.balanced_field import BalancedTableField
from .exercises.blocks import BlockView
from .exercises.draw import load_draw
from .exercises.fields import FieldStatus
from .exercises.grading import PARTIAL_CREDIT_VERSION
from .learning import LearningStateMachine
from .learning_sessions import LearningSessionService
from .partial_credit import apply_partial_credit, exercise_decision
from .reviews import ReviewEventService
from .session_selection import is_free_practice
from .sessions import SessionService
from .signals import SignalMode, SignalPolicy

MAX_ANSWER_CHARS = 20_000
_SESSION_TYPES = frozenset({"learn", "quiz"})


def localized_reference(
    table: Mapping[str, Any], language: str, default_language: str
) -> dict[str, Any]:
    """Keep one language of a reference table."""
    view = BlockView(language, default_language)
    return {
        "title": view.text(table["title"]),
        "entries": [{**entry, "label": view.text(entry["label"])} for entry in table["entries"]],
    }


def grading_view(grade: ExerciseGrade, *, language: str) -> dict[str, Any]:
    """Return the result of an answer, as it is stored and shown."""
    return {
        "rule_version": PARTIAL_CREDIT_VERSION,
        "verdict": grade.verdict.value,
        "result": grade.verdict.event_result,
        "score": float(grade.score),
        "language": language,
        "fields": [item.as_dict() for item in grade.fields],
    }


class ExerciseSessionService:
    """Grade on the server and move the card in the transaction that stores the answer."""

    def __init__(
        self,
        storage: SQLiteStorage,
        sessions: SessionService,
        learning_sessions: LearningSessionService,
        draws: ExerciseDrawService,
        reviews: ReviewEventService,
        signals: SignalPolicy,
        learning: LearningStateMachine,
        *,
        event_emitter: Callable[[str, dict[str, Any]], None] | None = None,
    ) -> None:
        self._storage = storage
        self._sessions = sessions
        self._learning_sessions = learning_sessions
        self._draws = draws
        self._reviews = reviews
        self._signals = signals
        self._learning = learning
        self._event_emitter = event_emitter

    async def async_answer(
        self,
        session_id: str,
        expected_version: int,
        question_id: str,
        answers: Mapping[str, Any],
        *,
        language: str,
        force_early: bool = False,
        presentation_to_answer_ms: int | None = None,
    ) -> dict[str, Any]:
        """Grade one exercise. An answer that cannot be read is sent back, not recorded."""
        if len(json.dumps(dict(answers), ensure_ascii=False)) > MAX_ANSWER_CHARS:
            raise ExerciseError("the answer is too long")
        session = await self._session(session_id)
        current = session.get("current_question")
        if not isinstance(current, dict) or current.get("question_id") != question_id:
            return await self._already_answered(session, question_id, answers)
        stored = await self._open_draw(current)
        self._learning_sessions.require_question_available(current, allow_early=force_early)

        exercise = await self._draws.async_load(str(stored["learning_item_id"]))
        draw = load_draw(str(stored["seed"]), str(stored["document_json"]))
        known = {item.field_id for item in exercise.model.fields}
        if known != set(draw.expected):
            raise ExerciseError("this exercise changed, start a new session")
        if set(answers) - known:
            raise ExerciseError("the answer names an unknown field")
        grade = grade_exercise(
            exercise.model,
            draw,
            answers,
            language=language,
            # The calculation can be run again only with the model of the draw.
            follow_errors=exercise.sha256 == stored["model_sha256"],
        )
        if grade.verdict is Verdict.UNRECOGNIZED:
            return {
                "session": session,
                "recorded": False,
                "unrecognized_fields": list(grade.unrecognized),
            }

        # Free practice is graded the same way, but makes no review of the card.
        event = (
            None
            if is_free_practice(session.get("settings"))
            else await self.async_event(
                {
                    "profile_id": str(session["profile_id"]),
                    "track_id": str(session["track_id"]),
                    "card_key": str(current["card_key"]),
                    "learning_item_id": str(current["learning_item_id"]),
                    "prompt_facet_id": str(current["prompt_facet_id"]),
                    "answer_facet_id": str(current["answer_facet_id"]),
                },
                grade,
                hint_used=int(stored["hints_used"]) > 0,
                session_id=str(session["id"]),
                draw_id=str(stored["draw_id"]),
                written=any(
                    result.status is not FieldStatus.BLANK and item.written
                    for result, item in zip(grade.fields, exercise.model.fields, strict=True)
                ),
                presentation_to_answer_ms=presentation_to_answer_ms,
            )
        )
        committed = {"kind": "exercise", "answers": dict(answers)}
        draw_answer = DrawAnswer(
            draw_id=str(stored["draw_id"]),
            answer=answers,
            grading={
                **grading_view(grade, language=language),
                "answers": draw.answers_shown(exercise.model),
            },
            score=float(grade.score),
        )
        try:
            if event is None:
                state = await self._sessions.async_answer(
                    session_id, expected_version, question_id, committed, draw_answer=draw_answer
                )
            else:
                state = await self._storage.async_answer_learning_session(
                    event,
                    expected_version=expected_version,
                    question_id=question_id,
                    answer=committed,
                    draw_answer=draw_answer,
                )
        except StaleSessionError:
            canonical = await self._session(session_id)
            if self._same_answer(canonical, question_id, answers):
                return await self._already_answered(canonical, question_id, answers)
            raise
        if event is not None:
            self._sessions.publish(session_id, state)
            self.emit(event, session_id)
        return {
            "session": state,
            "recorded": True,
            "correction": await self.async_correction(str(stored["draw_id"])),
        }

    async def async_hint(self, session_id: str, question_id: str) -> dict[str, Any]:
        """Reveal the next hint of the current question."""
        session = await self._session(session_id)
        current = session.get("current_question")
        if not isinstance(current, dict) or current.get("question_id") != question_id:
            raise ExerciseError("question is no longer current")
        if session.get("status") != "active":
            raise ExerciseError("the session is not active")
        stored = await self._open_draw(current)
        draw = load_draw(str(stored["seed"]), str(stored["document_json"]))
        if int(stored["hints_used"]) < len(draw.hints):
            await self._storage.repositories.exercise_draws.async_reveal_hint(
                draw_id=str(stored["draw_id"]),
                session_id=session_id,
                question_id=question_id,
                hints=draw.hints,
            )
            session = await self._session(session_id)
            self._sessions.publish(session_id, session)
        return session

    async def async_owner(self, draw_id: str) -> str | None:
        """Return the Profile of a draw, for the access check."""
        stored = await self._storage.repositories.exercise_draws.async_get(draw_id)
        return None if stored is None else str(stored["profile_id"])

    async def async_reference(self, draw_id: str, field_id: str) -> dict[str, Any]:
        """Return the table where the keys of one field are looked up."""
        stored = await self._storage.repositories.exercise_draws.async_get(draw_id)
        if stored is None:
            raise ExerciseError("this exercise is unknown")
        exercise = await self._draws.async_load(str(stored["learning_item_id"]))
        for item in exercise.model.fields:
            if item.field_id == field_id and isinstance(item, BalancedTableField):
                table = await self._storage.repositories.exercise_draws.async_reference(
                    item.reference
                )
                if table is not None:
                    return localized_reference(
                        table, exercise.language, exercise.model.default_language
                    )
        raise ExerciseError("this answer has no reference table")

    async def async_correction(self, draw_id: str) -> dict[str, Any]:
        """Return an answered question, as it was asked and corrected that day."""
        stored = await self._storage.repositories.exercise_draws.async_get(draw_id)
        if stored is None:
            raise ExerciseError("this exercise is unknown")
        if stored["purpose"] != "question" or stored["status"] != "answered":
            raise ExerciseError("this exercise is not answered yet")
        grading = json.loads(str(stored["grading_json"]))
        if "statement" not in json.loads(str(stored["document_json"])):
            return await self._computed_again(stored, language=str(grading.get("language", "")))
        draw = load_draw(str(stored["seed"]), str(stored["document_json"]))
        answers = grading.pop("answers")
        try:
            title = (await self._draws.async_load(str(stored["learning_item_id"]))).title
        except ExerciseError:
            title = ""
        return self._correction_view(stored, draw, answers, grading, title=title)

    async def _computed_again(self, stored: Mapping[str, Any], *, language: str) -> dict[str, Any]:
        """Show an imported exercise: an export has its seed, but no text of the Pack."""
        exercise = await self._draws.async_load(str(stored["learning_item_id"]))
        if (
            exercise.sha256 != stored["model_sha256"]
            or stored["generator_version"] != GENERATOR_VERSION
        ):
            raise ExerciseError("this exercise changed since it was answered")
        try:
            draw = draw_exercise(
                exercise.model,
                seed=str(stored["seed"]),
                exercise_id=str(stored["learning_item_id"]),
                language=exercise.language,
            )
        except DrawError as err:
            raise ExerciseError("this exercise cannot be computed again") from err
        answers = json.loads(str(stored["answer_json"]))
        grade = grade_exercise(
            exercise.model, draw, answers if isinstance(answers, dict) else {}, language=language
        )
        return self._correction_view(
            stored,
            draw,
            draw.answers_shown(exercise.model),
            grading_view(grade, language=language),
            title=exercise.title,
        )

    @staticmethod
    def _correction_view(
        stored: Mapping[str, Any],
        draw: ExerciseDraw,
        answers: dict[str, Any],
        grading: dict[str, Any],
        *,
        title: str,
    ) -> dict[str, Any]:
        hints_used = int(stored["hints_used"])
        view = solved_view(
            draw, answers, draw_id=str(stored["draw_id"]), title=title, hints_used=hints_used
        )
        return {
            **view,
            "kind": "correction",
            "hints_used": hints_used,
            "answered_at_utc": stored["answered_at_utc"],
            "grading": grading,
        }

    async def _session(self, session_id: str) -> dict[str, Any]:
        session = await self._sessions.async_get(session_id)
        if session is None:
            raise ExerciseError("session not found")
        if session.get("type") not in _SESSION_TYPES:
            raise ExerciseError("this session does not ask exercises")
        return session

    async def _open_draw(self, current: Mapping[str, Any]) -> dict[str, Any]:
        payload = current.get("payload")
        view = payload.get("exercise") if isinstance(payload, dict) else None
        if not isinstance(view, dict):
            raise ExerciseError("this question is not an exercise")
        if view.get("kind") != "question":
            raise ExerciseError("a worked example has no answer to give")
        stored = await self._storage.repositories.exercise_draws.async_get(str(view["draw_id"]))
        if stored is None or stored["status"] != "open":
            raise ExerciseError("this exercise is not open")
        return stored

    async def async_event(
        self,
        identity: dict[str, str],
        grade: ExerciseGrade,
        *,
        hint_used: bool,
        written: bool,
        session_id: str | None = None,
        draw_id: str | None = None,
        presentation_to_answer_ms: int | None = None,
    ) -> Any:
        """Prepare the review that a graded exercise makes. The caller stores it."""
        pre = await self._learning_sessions.async_snapshot(identity)
        if str(pre["state"]) == "new":
            raise ExerciseError("a new exercise starts with its worked example")
        decision = exercise_decision(grade.verdict, written=written, hint_used=hint_used)
        moved = apply_partial_credit(
            pre,
            verdict=grade.verdict,
            decision=decision,
            hint_used=hint_used,
            learning=self._learning,
            signals=self._signals,
        )
        return await self._reviews.async_record(
            profile_id=identity["profile_id"],
            track_id=identity["track_id"],
            card_key=identity["card_key"],
            learning_item_id=identity["learning_item_id"],
            prompt_facet_id=identity["prompt_facet_id"],
            answer_facet_id=identity["answer_facet_id"],
            mode=SignalMode.VERIFIED_EXERCISE.value,
            question_type="exercise",
            result=grade.verdict.event_result,
            hint_used=hint_used,
            retrieval_occurred=True,
            scheduled_interval_days=moved.scheduled_interval_days,
            elapsed_days=moved.elapsed_days,
            grading_result=grade.verdict.value,
            signal_quality=decision.signal_quality.value,
            policy_version=self._signals.review_policy.policy_version,
            dataset_generation=str(pre["dataset_generation"]),
            normalization_version=int(pre["normalization_version"]),
            pre_state_snapshot=pre,
            post_state_snapshot=moved.post_state,
            presentation_to_answer_ms=presentation_to_answer_ms,
            session_id=session_id,
            draw_id=draw_id,
            score=float(grade.score),
            persist=False,
        )

    @staticmethod
    def _same_answer(
        session: Mapping[str, Any], question_id: str, answers: Mapping[str, Any]
    ) -> bool:
        return LearningSessionService.same_committed_answer(
            session,
            question_id=question_id,
            answer={"kind": "exercise", "answers": dict(answers)},
        )

    async def _already_answered(
        self, session: dict[str, Any], question_id: str, answers: Mapping[str, Any]
    ) -> dict[str, Any]:
        """Repeat the correction when the first reply was lost."""
        if self._same_answer(session, question_id, answers):
            for item in session["items"]:
                if item["question_id"] == question_id:
                    return {
                        "session": session,
                        "recorded": True,
                        "correction": await self.async_correction(
                            str(item["payload"]["exercise"]["draw_id"])
                        ),
                    }
        raise ExerciseError("question is no longer current")

    def emit(self, event: Any, session_id: str | None) -> None:
        """Tell Home Assistant that a review was recorded, without its content."""
        if self._event_emitter is None:
            return
        self._event_emitter(
            f"locklearn_quiz_{event.result}",
            {
                "event_id": event.id,
                "profile_id": event.profile_id,
                "track_id": event.track_id,
                "card_key": event.card_key,
                "session_id": session_id,
                "mode": event.mode,
                "result": event.result,
            },
        )
