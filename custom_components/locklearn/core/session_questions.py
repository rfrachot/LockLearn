"""Turn selected cards into the questions of a session, for every way to start one."""

from __future__ import annotations

import logging
from collections.abc import Awaitable, Callable
from dataclasses import replace
from typing import Any

from .exercise_draws import EXERCISE_CONTENT_TYPE, ExerciseDrawService, ExerciseError
from .presentation import CardPresentationService
from .quiz_sessions import QuizSessionService
from .session_selection import PreparedSessionSelection, is_free_practice
from .sessions import SessionQuestion

_LOGGER = logging.getLogger(__name__)
_EXERCISE_SESSION_TYPES = frozenset({"learn", "quiz"})


class SessionQuestionBuilder:
    """Send each card to the engine that can ask it, and keep the selected order."""

    def __init__(
        self,
        presentation: CardPresentationService,
        quiz_sessions: QuizSessionService,
        exercises: ExerciseDrawService,
        *,
        periods: Callable[[str, list[str]], Awaitable[dict[str, dict[str, Any]]]] | None = None,
    ) -> None:
        self._periods = periods
        self._presentation = presentation
        self._quiz_sessions = quiz_sessions
        self._exercises = exercises

    async def async_prepare(
        self,
        *,
        profile_id: str,
        track_id: str,
        session_type: str,
        selected: tuple[PreparedSessionSelection, ...],
        settings: dict[str, Any],
    ) -> tuple[SessionQuestion, ...]:
        """Build every question the panel will receive, with the period it is valid for."""
        questions = await self._async_questions(
            profile_id=profile_id,
            track_id=track_id,
            session_type=session_type,
            selected=selected,
            settings=settings,
        )
        if self._periods is None or not questions:
            return questions
        periods = await self._periods(profile_id, [item.learning_item_id for item in questions])
        return tuple(
            replace(item, payload={**item.payload, "validity": periods[item.learning_item_id]})
            if item.learning_item_id in periods
            else item
            for item in questions
        )

    async def _async_questions(
        self,
        *,
        profile_id: str,
        track_id: str,
        session_type: str,
        selected: tuple[PreparedSessionSelection, ...],
        settings: dict[str, Any],
    ) -> tuple[SessionQuestion, ...]:
        exercises = [item for item in selected if _content_type(item) == EXERCISE_CONTENT_TYPE]
        others = tuple(item for item in selected if _content_type(item) != EXERCISE_CONTENT_TYPE)
        if session_type in {"quiz", "calibration"}:
            prepared = await self._quiz_sessions.async_prepare_questions(
                track_id=track_id, selected=others, settings=settings, session_type=session_type
            )
        else:
            prepared = await self._learn_questions(track_id, session_type, others)
        if not exercises or session_type not in _EXERCISE_SESSION_TYPES:
            return prepared
        by_card = {question.card_key: question for question in prepared}
        for item in exercises:
            question = await self._exercise_question(
                profile_id, track_id, session_type, item, practice=is_free_practice(settings)
            )
            if question is not None:
                by_card[item.card_key] = question
        return tuple(by_card[item.card_key] for item in selected if item.card_key in by_card)

    async def _learn_questions(
        self, track_id: str, session_type: str, selected: tuple[PreparedSessionSelection, ...]
    ) -> tuple[SessionQuestion, ...]:
        prepared = []
        for position, item in enumerate(selected):
            payload = dict(item.payload)
            if session_type == "learn":
                payload["presentation"] = await self._presentation.async_for_card(
                    track_id=track_id, card_key=item.card_key
                )
            prepared.append(_question(f"q-{position + 1}-{item.card_key}", item, payload))
        return tuple(prepared)

    async def _exercise_question(
        self,
        profile_id: str,
        track_id: str,
        session_type: str,
        item: PreparedSessionSelection,
        *,
        practice: bool,
    ) -> SessionQuestion | None:
        # Practice comes after the lesson: a card never met is asked at once.
        is_new = not practice and item.payload.get("selection", {}).get("progress_state") == "new"
        if is_new and session_type != "learn":
            return None
        try:
            prepared = await self._exercises.async_prepare(
                profile_id=profile_id,
                track_id=track_id,
                card_key=item.card_key,
                learning_item_id=item.learning_item_id,
                example=is_new,
            )
        except ExerciseError as err:
            # One faulty exercise must not close the whole session.
            _LOGGER.warning("Exercise %s was left out: %s", item.learning_item_id, err)
            return None
        return _question(
            f"q-x-{item.card_key}",
            item,
            {**item.payload, "exercise": prepared.view},
            draw=prepared.record,
        )


def _content_type(item: PreparedSessionSelection) -> str:
    return str(item.payload.get("selection", {}).get("content_type", ""))


def _question(
    question_id: str, item: PreparedSessionSelection, payload: dict[str, Any], **extra: Any
) -> SessionQuestion:
    return SessionQuestion(
        question_id=question_id,
        card_key=item.card_key,
        learning_item_id=item.learning_item_id,
        prompt_facet_id=item.prompt_facet_id,
        answer_facet_id=item.answer_facet_id,
        payload=payload,
        **extra,
    )
