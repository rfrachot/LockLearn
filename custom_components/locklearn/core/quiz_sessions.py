"""P5.4 persistent quiz orchestration over the P3 quiz/grading primitives."""

from __future__ import annotations

import sqlite3
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from ..storage.catalog import own_term_clause
from ..storage.database import SQLiteStorage
from .clock import Clock, SystemClock
from .content import GradingOutcome
from .grading import FreeTextGrader, GradingError
from .learning import LearningStateMachine
from .localization import (
    CaseMode,
    NormalizationPolicy,
    PunctuationMode,
    UnicodeNormalization,
    WhitespaceMode,
)
from .meanings import meaning_ids, typed_answers
from .presentation import CardPresentationService
from .quiz import (
    DistractorStrategy,
    QuizCandidate,
    QuizConstructionError,
    QuizEngine,
    QuizFormat,
    QuizPrompt,
    QuizQuestion,
)
from .review_policy import ReviewPolicyV1
from .reviews import ReviewEventService
from .session_selection import PreparedSessionSelection, is_free_practice
from .sessions import SessionQuestion, SessionService
from .signals import SignalMode, SignalOutcome, SignalPolicy


class QuizSessionError(ValueError):
    """Raised when a P5.4 quiz request violates the backend contract."""


@dataclass(frozen=True, slots=True)
class _AnswerTerm:
    term_id: str
    text: str
    normalized_text: str
    normalization_version: int
    script: str | None
    language_tag: str | None = None


@dataclass(frozen=True, slots=True)
class _QuizCardMeta:
    card_key: str
    learning_item_id: str
    prompt_facet_id: str
    answer_facet_id: str
    content_type: str
    grading_policy_kind: str
    grading_policy_version: int
    answer_terms: tuple[_AnswerTerm, ...]
    concept_ids: frozenset[str]
    tag_ids: frozenset[str]
    confusable_group_ids: frozenset[str]
    meaning_ids: frozenset[str] = frozenset()

    @property
    def canonical_answer(self) -> _AnswerTerm:
        if not self.answer_terms:
            raise QuizSessionError(f"card has no textual accepted answer: {self.card_key}")
        return self.answer_terms[0]


class QuizSessionService:
    """Prepare, evaluate and atomically commit panel quiz questions."""

    def __init__(
        self,
        storage: SQLiteStorage,
        sessions: SessionService,
        presentation: CardPresentationService,
        reviews: ReviewEventService,
        review_policy: ReviewPolicyV1,
        signal_policy: SignalPolicy,
        quiz: QuizEngine,
        grading: FreeTextGrader,
        *,
        dataset_generation: Callable[[], str],
        event_emitter: Callable[[str, dict[str, Any]], None] | None = None,
        clock: Clock | None = None,
    ) -> None:
        self._storage = storage
        self._sessions = sessions
        self._presentation = presentation
        self._reviews = reviews
        self._review_policy = review_policy
        self._signal_policy = signal_policy
        self._quiz = quiz
        self._grading = grading
        self._dataset_generation = dataset_generation
        self._event_emitter = event_emitter
        self._clock = clock or SystemClock()
        self._learning = LearningStateMachine(clock=self._clock)
        self._pending_evaluations: dict[tuple[str, str], tuple[dict[str, Any], dict[str, Any]]] = {}

    async def async_prepare_questions(
        self,
        *,
        track_id: str,
        selected: tuple[PreparedSessionSelection, ...],
        settings: dict[str, Any],
        session_type: str = "quiz",
    ) -> tuple[SessionQuestion, ...]:
        """Build safe client payloads without exposing accepted answers."""
        requested_format = self._quiz_format(settings)
        option_count = self._option_count(settings)
        catalog = await self._load_catalog(track_id)
        new_allowed = session_type == "calibration" or is_free_practice(settings)
        prepared: list[SessionQuestion] = []

        for selection in selected:
            state = str(selection.payload.get("selection", {}).get("progress_state", ""))
            if state == "new" and not new_allowed:
                continue
            meta = catalog.get(selection.card_key)
            if meta is None or not meta.answer_terms:
                continue
            presentation = await self._presentation.async_for_card(
                track_id=track_id,
                card_key=selection.card_key,
            )
            cloze_prompt = self._cloze_prompt(presentation, meta.answer_terms)
            resolved_format = self._resolve_format(
                requested_format,
                meta=meta,
                cloze_prompt=cloze_prompt,
                ordinal=len(prepared),
            )
            if resolved_format is None:
                continue

            quiz_payload = self._base_payload(
                resolved_format,
                presentation=presentation,
                meta=meta,
            )
            if resolved_format in {"mcq", "cloze_mcq"}:
                try:
                    question = self._build_choice_question(
                        meta,
                        catalog=catalog,
                        state=state,
                        presentation=presentation,
                        cloze_prompt=cloze_prompt,
                        quiz_format=resolved_format,
                        option_count=option_count,
                        presentation_index=len(prepared),
                    )
                except QuizConstructionError:
                    if requested_format != "mixed" or not self._free_text_supported(meta):
                        continue
                    resolved_format = "free_text"
                    quiz_payload = self._base_payload(
                        resolved_format,
                        presentation=presentation,
                        meta=meta,
                    )
                else:
                    if resolved_format == "cloze_mcq":
                        quiz_payload["prompt_language"] = self._cloze_language(presentation)
                    quiz_payload.update(
                        {
                            "format": question.format.value,
                            "prompt_text": question.prompt_text,
                            "context_hint": question.context_hint,
                            "options": self._option_payloads(question),
                            "idk_available": question.idk_available,
                            "reportable": question.reportable,
                        }
                    )

            payload = dict(selection.payload)
            payload["quiz"] = quiz_payload
            prepared.append(
                SessionQuestion(
                    question_id=f"q-{len(prepared) + 1}-{selection.card_key}",
                    card_key=selection.card_key,
                    learning_item_id=selection.learning_item_id,
                    prompt_facet_id=selection.prompt_facet_id,
                    answer_facet_id=selection.answer_facet_id,
                    payload=payload,
                )
            )
        return tuple(prepared)

    async def async_evaluate(
        self,
        session_id: str,
        question_id: str,
        answer: object,
    ) -> dict[str, Any]:
        """Provisionally grade free text without revealing the accepted answer."""
        session = await self._sessions.async_get(session_id)
        if session is None:
            raise QuizSessionError("session not found")
        feedback = await self._evaluate_current(session, question_id, answer)
        if str(feedback["format"]) != "free_text":
            raise QuizSessionError("choice questions must use atomic quiz submission")

        if not isinstance(answer, dict):
            raise QuizSessionError("quiz answer must be an object")
        key = (session_id, question_id)
        prior = self._pending_evaluations.get(key)
        if prior is not None:
            prior_answer, prior_feedback = prior
            if not self._same_provisional_answer(prior_answer, answer):
                raise QuizSessionError("free-text answer was already evaluated")
            return dict(prior_feedback)

        safe = dict(feedback)
        safe["correct_answer"] = None
        safe["reveal_correct_answer"] = False
        self._pending_evaluations[key] = (dict(answer), dict(safe))
        return safe

    async def async_answer(
        self,
        session_id: str,
        expected_version: int,
        question_id: str,
        answer: object,
    ) -> dict[str, Any]:
        """Re-evaluate and commit one verified quiz signal with session CAS."""
        session = await self._sessions.async_get(session_id)
        if session is None:
            raise QuizSessionError("session not found")
        current = session.get("current_question")
        if not isinstance(current, dict):
            raise QuizSessionError("question is no longer current")
        raw_payload = current.get("payload")
        quiz_payload = raw_payload.get("quiz") if isinstance(raw_payload, dict) else None
        quiz_format = str(quiz_payload.get("format", "")) if isinstance(quiz_payload, dict) else ""
        if quiz_format == "free_text":
            key = (session_id, question_id)
            prior = self._pending_evaluations.get(key)
            if prior is not None:
                prior_answer, _prior_feedback = prior
                if not isinstance(answer, dict) or not self._same_provisional_answer(
                    prior_answer, answer
                ):
                    raise QuizSessionError("free-text submission changed after evaluation")
        feedback = await self._evaluate_current(session, question_id, answer)
        if is_free_practice(session.get("settings")):
            # No review event: the schedule of the card does not know about it.
            state = await self._sessions.async_answer(
                session_id, expected_version, question_id, answer
            )
            self._pending_evaluations.pop((session_id, question_id), None)
            return {"feedback": feedback, "session": state}
        assert isinstance(current, dict)
        track_id = session.get("track_id")
        if not isinstance(track_id, str) or not track_id:
            raise QuizSessionError("quiz session requires a track")
        profile_id = str(session["profile_id"])
        catalog = await self._load_catalog(track_id)
        meta = catalog.get(str(current["card_key"]))
        if meta is None:
            raise QuizSessionError("quiz card metadata is unavailable")

        pre = await self._storage.repositories.progress.async_get(
            profile_id=profile_id,
            track_id=track_id,
            card_key=meta.card_key,
        )
        calibration = str(session.get("type")) == "calibration"
        if pre is None:
            if not calibration:
                raise QuizSessionError("quiz requires an introduced card")
            pre = self._new_snapshot(profile_id, track_id, meta)
        elif str(pre.get("state")) == "new" and not calibration:
            raise QuizSessionError("quiz requires an introduced card")
        pre = dict(pre)
        pre["dataset_generation"] = pre.get("dataset_generation") or self._dataset_generation()
        pre["normalization_version"] = (
            pre.get("normalization_version") or meta.canonical_answer.normalization_version
        )

        result = str(feedback["result"])
        quiz_format = str(feedback["format"])
        hint_used = bool(feedback["hint_used"])
        mode = {
            "mcq": SignalMode.VERIFIED_MCQ,
            "cloze_mcq": SignalMode.VERIFIED_CLOZE,
            "free_text": SignalMode.VERIFIED_FREE_TEXT,
        }[quiz_format]
        decision = self._signal_policy.evaluate(
            mode=mode,
            result=result,
            retrieval_occurred=True,
            hint_used=hint_used,
        )
        if calibration:
            post, scheduled_interval, elapsed_days = self._apply_calibration_signal(
                pre,
                decision=decision,
                result=result,
                hint_used=hint_used,
            )
        elif str(pre.get("user_state", "active")) == "known_already":
            post, scheduled_interval, elapsed_days = self._apply_known_already_signal(
                pre,
                decision=decision,
                hint_used=hint_used,
            )
        else:
            post, scheduled_interval, elapsed_days = self._apply_signal(
                pre,
                decision=decision,
                hint_used=hint_used,
            )

        event = await self._reviews.async_record(
            profile_id=profile_id,
            track_id=track_id,
            learning_item_id=meta.learning_item_id,
            prompt_facet_id=meta.prompt_facet_id,
            answer_facet_id=meta.answer_facet_id,
            card_key=meta.card_key,
            mode=mode.value,
            question_type=quiz_format,
            result=result,
            answer_id=feedback.get("selected_answer_id"),
            expected_answer_id=meta.canonical_answer.term_id,
            hint_used=hint_used,
            retrieval_occurred=True,
            scheduled_interval_days=scheduled_interval,
            elapsed_days=elapsed_days,
            grading_result=(result if quiz_format == "free_text" else None),
            signal_quality=decision.signal_quality.value,
            policy_version=self._review_policy.policy_version,
            dataset_generation=str(pre["dataset_generation"]),
            normalization_version=meta.canonical_answer.normalization_version,
            pre_state_snapshot=pre,
            post_state_snapshot=post,
            presentation_to_answer_ms=feedback.get("presentation_to_answer_ms"),
            session_id=session_id,
            persist=False,
        )
        state = await self._storage.async_answer_learning_session(
            event,
            expected_version=expected_version,
            question_id=question_id,
            answer=answer,
        )
        self._sessions.publish(session_id, state)
        self._pending_evaluations.pop((session_id, question_id), None)
        self._emit_event(event.id, profile_id, track_id, meta.card_key, session_id, mode, result)
        return {"feedback": feedback, "session": state}

    @staticmethod
    def _same_provisional_answer(
        prior: dict[str, Any],
        current: dict[str, Any],
    ) -> bool:
        return prior.get("submitted_text") == current.get("submitted_text") and prior.get(
            "hint_used", False
        ) == current.get("hint_used", False)

    async def _evaluate_current(
        self,
        session: dict[str, Any],
        question_id: str,
        answer: object,
    ) -> dict[str, Any]:
        if str(session.get("type")) not in {"quiz", "calibration"}:
            raise QuizSessionError("session is not a quiz/calibration session")
        current = session.get("current_question")
        if not isinstance(current, dict) or current.get("question_id") != question_id:
            raise QuizSessionError("question is no longer current")
        if not isinstance(answer, dict) or answer.get("kind") != "quiz":
            raise QuizSessionError("quiz answer must use kind='quiz'")

        raw_payload = current.get("payload")
        quiz_payload = raw_payload.get("quiz") if isinstance(raw_payload, dict) else None
        if not isinstance(quiz_payload, dict):
            raise QuizSessionError("current question has no quiz payload")
        quiz_format = str(quiz_payload.get("format", ""))
        if quiz_format not in {"mcq", "cloze_mcq", "free_text"}:
            raise QuizSessionError("unsupported quiz format")

        hint_used = answer.get("hint_used", False)
        if not isinstance(hint_used, bool):
            raise QuizSessionError("hint_used must be boolean")
        latency = answer.get("presentation_to_answer_ms")
        if latency is not None and (
            isinstance(latency, bool) or not isinstance(latency, int) or latency < 0
        ):
            raise QuizSessionError("presentation_to_answer_ms must be a non-negative integer")

        track_id = session.get("track_id")
        if not isinstance(track_id, str) or not track_id:
            raise QuizSessionError("quiz session requires a track")
        catalog = await self._load_catalog(track_id)
        meta = catalog.get(str(current["card_key"]))
        if meta is None:
            raise QuizSessionError("quiz card metadata is unavailable")

        if quiz_format == "free_text":
            if str(answer.get("action", "")).strip().lower() == "idk":
                return {
                    "format": quiz_format,
                    "result": "idk",
                    "immediate": True,
                    "reveal_correct_answer": True,
                    "correct_answer": meta.canonical_answer.text,
                    "contrastive_feedback": None,
                    "submitted_text": None,
                    "normalized_submission": None,
                    "reportable": False,
                    "grading_policy_kind": meta.grading_policy_kind,
                    "grading_policy_version": meta.grading_policy_version,
                    "normalization_version": meta.canonical_answer.normalization_version,
                    "grading_reason": "explicit_idk",
                    "hint_used": hint_used,
                    "presentation_to_answer_ms": latency,
                    "selected_answer_id": None,
                }
            result = self._evaluate_free_text(meta, answer)
            return {
                **result,
                "format": quiz_format,
                "hint_used": hint_used,
                "presentation_to_answer_ms": latency,
                "selected_answer_id": None,
            }

        selected = answer.get("selected_answer_id")
        if selected is not None and not isinstance(selected, str):
            raise QuizSessionError("selected_answer_id must be a string or null")
        question = self._choice_question_from_payload(
            meta,
            catalog=catalog,
            payload=quiz_payload,
        )
        feedback = self._quiz.feedback(question, selected_answer_id=selected)
        selected_text = next(
            (option.display_text for option in question.options if option.answer_id == selected),
            None,
        )
        return {
            "format": quiz_format,
            "result": feedback.result.value,
            "immediate": feedback.immediate,
            "reveal_correct_answer": feedback.reveal_correct_answer,
            "correct_answer": feedback.correct_answer,
            "contrastive_feedback": feedback.contrastive_feedback,
            "selected_answer_id": selected,
            "selected_answer": selected_text,
            "reportable": True,
            "hint_used": hint_used,
            "presentation_to_answer_ms": latency,
        }

    def _evaluate_free_text(
        self,
        meta: _QuizCardMeta,
        answer: dict[str, Any],
    ) -> dict[str, Any]:
        submitted = answer.get("submitted_text")
        if not isinstance(submitted, str) or not submitted.strip():
            raise QuizSessionError("free_text answer requires submitted_text")
        canonical = meta.canonical_answer
        accepted = (
            (canonical.text,)
            if meta.grading_policy_kind == "exact"
            else tuple(
                typed
                for term in meta.answer_terms
                for typed in typed_answers(term.text, term.language_tag)
            )
        )
        policy = self._normalization_policy(canonical)
        try:
            grade = self._grading.grade(
                submitted,
                accepted_answers=accepted,
                grading_policy_kind=meta.grading_policy_kind,
                grading_policy_version=meta.grading_policy_version,
                normalization_policy=policy,
                script=canonical.script,
            )
            should_be_accepted = answer.get("should_be_accepted", False)
            if not isinstance(should_be_accepted, bool):
                raise QuizSessionError("should_be_accepted must be boolean")
            if should_be_accepted:
                grade = self._grading.mark_should_be_accepted(grade)
        except GradingError as err:
            raise QuizSessionError(str(err)) from err

        return {
            "result": grade.outcome.value,
            "immediate": True,
            "reveal_correct_answer": grade.outcome is not GradingOutcome.CORRECT,
            "correct_answer": canonical.text,
            "contrastive_feedback": None,
            "submitted_text": grade.submitted_text,
            "normalized_submission": grade.normalized_submission,
            "reportable": grade.outcome is not GradingOutcome.CORRECT,
            "grading_policy_kind": grade.grading_policy_kind.value,
            "grading_policy_version": grade.grading_policy_version,
            "normalization_version": grade.normalization_version,
            "grading_reason": grade.reason,
        }

    def _new_snapshot(
        self,
        profile_id: str,
        track_id: str,
        meta: _QuizCardMeta,
    ) -> dict[str, Any]:
        now = self._clock.now().isoformat()
        return {
            "profile_id": profile_id,
            "track_id": track_id,
            "card_key": meta.card_key,
            "learning_item_id": meta.learning_item_id,
            "prompt_facet_id": meta.prompt_facet_id,
            "answer_facet_id": meta.answer_facet_id,
            "state": "new",
            "mastery": 0.0,
            "box": 0,
            "seen_count": 0,
            "verified_correct_count": 0,
            "verified_wrong_count": 0,
            "self_known_count": 0,
            "self_review_count": 0,
            "first_seen_at_utc": None,
            "last_seen_at_utc": None,
            "last_result": None,
            "next_due_at_utc": None,
            "streak_correct": 0,
            "leech_score": 0.0,
            "difficulty_factor": 1.0,
            "last_verified_at_utc": None,
            "verified_success_since_box": 0,
            "user_state": "active",
            "suspend_until_utc": None,
            "example_rotation_index": 0,
            "content_status": "active",
            "policy_version": self._review_policy.policy_version,
            "dataset_generation": self._dataset_generation(),
            "normalization_version": meta.canonical_answer.normalization_version,
            "updated_at_utc": now,
        }

    def _apply_calibration_signal(
        self,
        pre: dict[str, Any],
        *,
        decision: Any,
        result: str,
        hint_used: bool,
    ) -> tuple[dict[str, Any], float | None, float | None]:
        """Apply a verified pre-test without treating unknown material as relearning."""
        if decision.outcome is SignalOutcome.NEUTRAL:
            return dict(pre), None, None
        now = self._clock.now()
        if decision.outcome is SignalOutcome.POSITIVE:
            seed = dict(pre)
            seed.update({"state": "review", "box": 1, "user_state": "active"})
            transition = self._review_policy.review_success(
                seed,
                hint_used=hint_used,
                promote_box=False,
                verified=True,
                reward_difficulty=not hint_used,
            )
            post = dict(transition.post_state)
            post["user_state"] = "active"
            return post, transition.scheduled_interval_days, transition.elapsed_days

        post = dict(pre)
        post.update(
            {
                "state": "new",
                "box": 0,
                "seen_count": int(pre.get("seen_count", 0)) + 1,
                "verified_wrong_count": int(pre.get("verified_wrong_count", 0)) + 1,
                "first_seen_at_utc": pre.get("first_seen_at_utc") or now.isoformat(),
                "last_seen_at_utc": now.isoformat(),
                "last_verified_at_utc": now.isoformat(),
                "last_result": result,
                "next_due_at_utc": None,
                "user_state": "active",
                "streak_correct": 0,
                "updated_at_utc": now.isoformat(),
            }
        )
        return post, None, None

    def _apply_known_already_signal(
        self,
        pre: dict[str, Any],
        *,
        decision: Any,
        hint_used: bool,
    ) -> tuple[dict[str, Any], float | None, float | None]:
        """Resolve calibration-pending prior knowledge only from verified retrieval."""
        if decision.outcome is SignalOutcome.NEUTRAL:
            return dict(pre), None, None
        review_seed = dict(pre)
        if str(pre.get("state")) not in {"review", "leech"}:
            # Earlier known-already records can still be in a short-step state.
            # Their verified Quiz result must use the pending-review policy.
            review_seed.update({"state": "review", "box": 1})
        if decision.outcome is SignalOutcome.POSITIVE:
            transition = self._review_policy.review_success(
                review_seed,
                hint_used=hint_used,
                promote_box=False,
                verified=True,
                reward_difficulty=not hint_used,
            )
        else:
            transition = self._review_policy.review_failure(
                review_seed,
                verified=True,
                demote=False,
            )
        post = dict(transition.post_state)
        post["user_state"] = "active"
        post["suspend_until_utc"] = None
        return post, transition.scheduled_interval_days, transition.elapsed_days

    def _apply_signal(
        self,
        pre: dict[str, Any],
        *,
        decision: Any,
        hint_used: bool,
    ) -> tuple[dict[str, Any], float | None, float | None]:
        if decision.outcome is SignalOutcome.NEUTRAL:
            return dict(pre), None, None

        state = str(pre["state"])
        if state in {"learning", "relearning"}:
            success = decision.outcome is SignalOutcome.POSITIVE
            transition = (
                self._learning.learning_result(pre, success=success)
                if state == "learning"
                else self._learning.relearning_result(pre, success=success)
            )
            post = dict(transition.post_state)
            scheduled: float | None = None
            elapsed: float | None = None
            if transition.ready_for_long_review and success:
                graduated = self._review_policy.graduate_short_steps(transition)
                post = dict(graduated.post_state)
                scheduled = graduated.scheduled_interval_days
                elapsed = graduated.elapsed_days
            if decision.verified:
                counter = (
                    "verified_correct_count"
                    if decision.outcome is SignalOutcome.POSITIVE
                    else "verified_wrong_count"
                )
                post[counter] = int(post.get(counter, 0)) + 1
                post["last_verified_at_utc"] = self._clock.now().isoformat()
            return post, scheduled, elapsed

        if state in {"review", "leech"}:
            applied = self._signal_policy.apply_review_signal(
                pre,
                decision=decision,
                hint_used=hint_used,
            )
            if applied.transition is None:
                return dict(pre), None, None
            return (
                dict(applied.transition.post_state),
                applied.transition.scheduled_interval_days,
                applied.transition.elapsed_days,
            )
        raise QuizSessionError(f"unsupported quiz progress state: {state}")

    def _build_choice_question(
        self,
        meta: _QuizCardMeta,
        *,
        catalog: dict[str, _QuizCardMeta],
        state: str,
        presentation: dict[str, Any],
        cloze_prompt: str | None,
        quiz_format: str,
        option_count: int,
        presentation_index: int,
    ) -> QuizQuestion:
        prompt = QuizPrompt(
            card_key=meta.card_key,
            learning_item_id=meta.learning_item_id,
            content_type=meta.content_type,
            state=state,
            prompt_text=self._prompt_text(presentation),
            correct=self._candidate(meta, current=meta),
            accepted_normalized_answers=frozenset(
                term.normalized_text for term in meta.answer_terms
            ),
            native_concept_ids=meta.concept_ids,
            explicit_synonym_ids=meta.meaning_ids,
            sibling_answer_ids=frozenset(
                other.canonical_answer.term_id
                for other in catalog.values()
                if other.learning_item_id == meta.learning_item_id
                and other.card_key != meta.card_key
                and other.answer_terms
            ),
            context_hint=self._context_hint(presentation),
            cloze_prompt=cloze_prompt,
            example_ids=tuple(
                str(block.get("content_block_id"))
                for block in presentation.get("example_blocks", [])
                if isinstance(block, dict) and block.get("content_block_id")
            ),
        )
        candidates = tuple(
            self._candidate(other, current=meta)
            for other in catalog.values()
            if other.card_key != meta.card_key and other.answer_terms
        )
        return self._quiz.build_question(
            prompt,
            candidates=candidates,
            option_count=option_count,
            presentation_index=presentation_index,
            answer_position_balance=presentation_index,
            example_rotation_index=0,
            quiz_format=QuizFormat(quiz_format),
        )

    def _choice_question_from_payload(
        self,
        meta: _QuizCardMeta,
        *,
        catalog: dict[str, _QuizCardMeta],
        payload: dict[str, Any],
    ) -> QuizQuestion:
        raw_options = payload.get("options")
        if not isinstance(raw_options, list) or not raw_options:
            raise QuizSessionError("choice question has no options")
        by_answer_id: dict[str, _QuizCardMeta] = {}
        for card in catalog.values():
            if card.answer_terms:
                by_answer_id.setdefault(card.canonical_answer.term_id, card)
        by_answer_id[meta.canonical_answer.term_id] = meta
        options: list[QuizCandidate] = []
        correct_index: int | None = None
        for index, raw in enumerate(raw_options):
            if not isinstance(raw, dict):
                raise QuizSessionError("invalid quiz option")
            answer_id = raw.get("answer_id")
            text = raw.get("text")
            if not isinstance(answer_id, str) or not isinstance(text, str):
                raise QuizSessionError("invalid quiz option")
            option_meta = by_answer_id.get(answer_id)
            if option_meta is None:
                raise QuizSessionError("quiz option no longer exists")
            candidate = self._candidate(option_meta, current=meta)
            options.append(candidate)
            if answer_id == meta.canonical_answer.term_id:
                correct_index = index
        if correct_index is None:
            raise QuizSessionError("quiz payload does not contain the expected answer")
        return QuizQuestion(
            format=QuizFormat(str(payload["format"])),
            card_key=meta.card_key,
            prompt_text=str(payload.get("prompt_text", "")),
            context_hint=(
                None if payload.get("context_hint") is None else str(payload["context_hint"])
            ),
            options=tuple(options),
            correct_index=correct_index,
            idk_available=True,
            reportable=True,
            example_id=None,
            next_example_rotation_index=0,
            next_answer_position_balance=0,
            presentation_index=0,
        )

    def _candidate(self, meta: _QuizCardMeta, *, current: _QuizCardMeta) -> QuizCandidate:
        answer = meta.canonical_answer
        strategies = {DistractorStrategy.RANDOM_FALLBACK}
        if meta.content_type == current.content_type:
            strategies.add(DistractorStrategy.SAME_TYPE)
        if meta.tag_ids & current.tag_ids:
            strategies.add(DistractorStrategy.SAME_TAG)
        is_confusable = bool(meta.confusable_group_ids & current.confusable_group_ids)
        if is_confusable:
            strategies.add(DistractorStrategy.CONFUSABLE)
        return QuizCandidate(
            answer_id=answer.term_id,
            display_text=answer.text,
            language_tag=answer.language_tag,
            normalized_answer=answer.normalized_text,
            learning_item_id=meta.learning_item_id,
            content_type=meta.content_type,
            concept_ids=meta.concept_ids,
            synonym_ids=meta.meaning_ids,
            script=answer.script,
            tag_ids=meta.tag_ids,
            strategies=frozenset(strategies),
            contrastive_feedback="known_confusable" if is_confusable else None,
        )

    @staticmethod
    def _base_payload(
        quiz_format: str,
        *,
        presentation: dict[str, Any],
        meta: _QuizCardMeta,
    ) -> dict[str, Any]:
        return {
            "format": quiz_format,
            "prompt_text": QuizSessionService._prompt_text(presentation),
            "context_hint": QuizSessionService._context_hint(presentation),
            "options": [],
            "idk_available": True,
            "reportable": True,
            "hint_blocks": list(presentation.get("hint_blocks", []))
            + list(presentation.get("mnemonic_blocks", [])),
            "content_type": meta.content_type,
            # Language metadata only: it never tells which option is right.
            "prompt_language": QuizSessionService._block_language(
                QuizSessionService._prompt_block(presentation)
            )
            or QuizSessionService._facet_value(presentation, "prompt", "language_tag"),
            "context_language": QuizSessionService._context_language(presentation),
            "answer_language": meta.canonical_answer.language_tag,
            "answer_script": meta.canonical_answer.script,
            "answer_role": QuizSessionService._facet_value(presentation, "answer", "facet_key"),
        }

    @staticmethod
    def _option_payloads(question: QuizQuestion) -> list[dict[str, Any]]:
        return [
            {
                "answer_id": option.answer_id,
                "text": option.display_text,
                "language": option.language_tag,
            }
            for option in question.options
        ]

    @staticmethod
    def _facet_value(presentation: dict[str, Any], side: str, key: str) -> str | None:
        facet = presentation.get(side)
        value = facet.get(key) if isinstance(facet, dict) else None
        return value if isinstance(value, str) and value else None

    @staticmethod
    def _block_language(block: dict[str, Any]) -> str | None:
        value = block.get("language_tag")
        return value if isinstance(value, str) and value else None

    @staticmethod
    def _cloze_language(presentation: dict[str, Any]) -> str | None:
        """Language of the masked sentence, when the dataset states it."""
        for block in presentation.get("introduction_blocks", []):
            if isinstance(block, dict) and str(block.get("mask_strategy", "none")) != "none":
                return QuizSessionService._block_language(block)
        return None

    @staticmethod
    def _context_language(presentation: dict[str, Any]) -> str | None:
        """The context is joined into one text: tag it only when it has one language."""
        context = presentation.get("context")
        languages = {
            facet.get("language_tag")
            for facet in (context if isinstance(context, list) else [])
            if isinstance(facet, dict)
        }
        value = languages.pop() if len(languages) == 1 else None
        return value if isinstance(value, str) and value else None

    @staticmethod
    def _prompt_text(presentation: dict[str, Any]) -> str:
        return str(QuizSessionService._prompt_block(presentation)["payload"]["text"])

    @staticmethod
    def _prompt_block(presentation: dict[str, Any]) -> dict[str, Any]:
        prompt = presentation.get("prompt")
        blocks = prompt.get("blocks") if isinstance(prompt, dict) else None
        if not isinstance(blocks, list):
            raise QuizSessionError("quiz prompt has no renderable content")
        for block in blocks:
            if isinstance(block, dict):
                payload = block.get("payload")
                text = payload.get("text") if isinstance(payload, dict) else None
                if isinstance(text, str) and text:
                    return block
        raise QuizSessionError("quiz prompt has no renderable text")

    @staticmethod
    def _context_hint(presentation: dict[str, Any]) -> str | None:
        texts: list[str] = []
        context = presentation.get("context")
        if not isinstance(context, list):
            return None
        for facet in context:
            blocks = facet.get("blocks") if isinstance(facet, dict) else None
            if not isinstance(blocks, list):
                continue
            for block in blocks:
                payload = block.get("payload") if isinstance(block, dict) else None
                text = payload.get("text") if isinstance(payload, dict) else None
                if isinstance(text, str) and text and text not in texts:
                    texts.append(text)
        return " · ".join(texts) if texts else None

    @staticmethod
    def _cloze_prompt(
        presentation: dict[str, Any],
        accepted: tuple[_AnswerTerm, ...],
    ) -> str | None:
        blocks = presentation.get("introduction_blocks")
        if not isinstance(blocks, list):
            return None
        accepted_texts = tuple(term.text for term in accepted)
        for block in blocks:
            if not isinstance(block, dict):
                continue
            strategy = str(block.get("mask_strategy", "none"))
            if strategy == "none":
                continue
            payload = block.get("payload")
            text = payload.get("text") if isinstance(payload, dict) else None
            if not isinstance(text, str) or not text:
                continue
            if strategy == "hide_block":
                return "____"
            targets: list[str] = []
            if strategy == "blank_span" and isinstance(payload, dict):
                for key in ("blank_text", "answer"):
                    value = payload.get(key)
                    if isinstance(value, str) and value:
                        targets.append(value)
            targets.extend(accepted_texts)
            placeholder = "____"
            if strategy == "replace_with_placeholder" and isinstance(payload, dict):
                raw_placeholder = payload.get("placeholder")
                if isinstance(raw_placeholder, str) and raw_placeholder:
                    placeholder = raw_placeholder
            for target in targets:
                if target in text:
                    return text.replace(target, placeholder, 1)
        return None

    @staticmethod
    def _quiz_format(settings: dict[str, Any]) -> str:
        value = str(settings.get("quiz_format", "mixed")).strip().lower()
        if value not in {"mixed", "mcq", "free_text", "cloze_mcq"}:
            raise QuizSessionError("quiz_format must be mixed, mcq, free_text or cloze_mcq")
        return value

    @staticmethod
    def _option_count(settings: dict[str, Any]) -> int:
        value = settings.get("option_count", 4)
        if isinstance(value, bool) or not isinstance(value, int) or not 4 <= value <= 6:
            raise QuizSessionError("option_count must be within [4, 6]")
        return value

    @staticmethod
    def _free_text_supported(meta: _QuizCardMeta) -> bool:
        # exact/any_of are self-contained in CardDefinition metadata. A
        # fuzzy_normalized card additionally needs the dataset's explicit
        # normalization policy, which is not yet exposed by the runtime catalog.
        # Refuse to guess language/script transformations in the panel.
        return meta.grading_policy_kind in {"exact", "any_of"}

    def _resolve_format(
        self,
        requested: str,
        *,
        meta: _QuizCardMeta,
        cloze_prompt: str | None,
        ordinal: int,
    ) -> str | None:
        if requested == "mcq":
            return "mcq"
        if requested == "free_text":
            return "free_text" if self._free_text_supported(meta) else None
        if requested == "cloze_mcq":
            return (
                "cloze_mcq" if meta.content_type == "grammar" and cloze_prompt is not None else None
            )
        if meta.content_type == "grammar" and cloze_prompt is not None:
            return "cloze_mcq"
        return "free_text" if ordinal % 2 and self._free_text_supported(meta) else "mcq"

    @staticmethod
    def _normalization_policy(answer: _AnswerTerm) -> NormalizationPolicy:
        return NormalizationPolicy(
            policy_id="quiz_free_text",
            normalization_version=answer.normalization_version,
            unicode_normalization=UnicodeNormalization.NFC,
            case_mode=CaseMode.PRESERVE,
            whitespace_mode=WhitespaceMode.COLLAPSE,
            punctuation_mode=PunctuationMode.PRESERVE,
            allowed_scripts=() if answer.script is None else (answer.script,),
        )

    async def _load_catalog(self, track_id: str) -> dict[str, _QuizCardMeta]:
        def read(connection: sqlite3.Connection) -> dict[str, _QuizCardMeta]:
            rows = connection.execute(
                f"""SELECT DISTINCT card.card_key, card.learning_item_id,
                          card.prompt_facet_id, card.answer_facet_id,
                          item.content_type, card.grading_policy_kind,
                          card.grading_policy_version, answer.language_tag,
                          answer.script, term.term_id, term.text,
                          term.normalized_text, term.normalization_version
                   FROM track_card_rules AS rule
                   JOIN content.card_definitions AS card
                     ON card.card_key = rule.card_key
                    AND card.lifecycle_status = 'active'
                   JOIN content.learning_items AS item
                     ON item.learning_item_id = card.learning_item_id
                    AND item.lifecycle_status = 'active'
                   JOIN content.facets AS answer
                     ON answer.facet_id = card.answer_facet_id
                    AND answer.lifecycle_status = 'active'
                   JOIN content.learning_item_concepts AS item_concept
                     ON item_concept.learning_item_id = item.learning_item_id
                   JOIN content.concept_terms AS relation
                     ON relation.concept_id = item_concept.concept_id
                   JOIN content.terms AS term ON term.term_id = relation.term_id
                   WHERE rule.track_id = ? AND rule.enabled = 1
                     AND rule.card_key IS NOT NULL
                     -- The unary plus keeps the planner on the word's own terms: through
                     -- the language index it reads every word of the Pack per card.
                     AND +term.language_tag = answer.language_tag
                     AND (
                         answer.script IS NULL OR term.script IS NULL
                         OR term.script = answer.script
                     )
                     AND {own_term_clause(connection, "answer", "term")}
                   ORDER BY card.card_key, term.term_id""",
                (track_id,),
            ).fetchall()
            concepts: dict[str, set[str]] = {}
            tags: dict[str, set[str]] = {}
            groups: dict[str, set[str]] = {}
            item_meanings: dict[str, set[str]] = {}
            for card_key, concept_id in connection.execute(
                """SELECT DISTINCT card.card_key, item_concept.concept_id
                   FROM track_card_rules AS rule
                   JOIN content.card_definitions AS card ON card.card_key = rule.card_key
                   JOIN content.learning_item_concepts AS item_concept
                     ON item_concept.learning_item_id = card.learning_item_id
                   WHERE rule.track_id = ? AND rule.enabled = 1""",
                (track_id,),
            ):
                concepts.setdefault(str(card_key), set()).add(str(concept_id))
            for card_key, tag_id in connection.execute(
                """SELECT DISTINCT card.card_key, item_tag.tag_id
                   FROM track_card_rules AS rule
                   JOIN content.card_definitions AS card ON card.card_key = rule.card_key
                   JOIN content.learning_item_tags AS item_tag
                     ON item_tag.learning_item_id = card.learning_item_id
                   WHERE rule.track_id = ? AND rule.enabled = 1""",
                (track_id,),
            ):
                tags.setdefault(str(card_key), set()).add(str(tag_id))
            for card_key, group_id in connection.execute(
                """SELECT DISTINCT card.card_key, member.confusable_group_id
                   FROM track_card_rules AS rule
                   JOIN content.card_definitions AS card ON card.card_key = rule.card_key
                   JOIN content.confusable_group_items AS member
                     ON member.learning_item_id = card.learning_item_id
                   WHERE rule.track_id = ? AND rule.enabled = 1""",
                (track_id,),
            ):
                groups.setdefault(str(card_key), set()).add(str(group_id))

            for item_id, language, text in connection.execute(
                """SELECT DISTINCT card.learning_item_id, term.language_tag, term.text
                   FROM track_card_rules AS rule
                   JOIN content.card_definitions AS card ON card.card_key = rule.card_key
                   JOIN content.learning_item_concepts AS item_concept
                     ON item_concept.learning_item_id = card.learning_item_id
                   JOIN content.concept_terms AS relation
                     ON relation.concept_id = item_concept.concept_id
                   JOIN content.terms AS term ON term.term_id = relation.term_id
                   WHERE rule.track_id = ? AND rule.enabled = 1""",
                (track_id,),
            ):
                item_meanings.setdefault(str(item_id), set()).update(
                    meaning_ids(str(text), str(language))
                )

            mutable: dict[str, dict[str, Any]] = {}
            for row in rows:
                key = str(row[0])
                entry = mutable.setdefault(
                    key,
                    {
                        "card_key": key,
                        "learning_item_id": str(row[1]),
                        "prompt_facet_id": str(row[2]),
                        "answer_facet_id": str(row[3]),
                        "content_type": str(row[4]),
                        "grading_policy_kind": str(row[5]),
                        "grading_policy_version": int(row[6]),
                        "answer_terms": [],
                    },
                )
                normalized = str(row[11]) if row[11] is not None else str(row[10])
                normalization_version = int(row[12]) if row[12] is not None else 1
                entry["answer_terms"].append(
                    _AnswerTerm(
                        term_id=str(row[9]),
                        text=str(row[10]),
                        normalized_text=normalized,
                        normalization_version=normalization_version,
                        script=None if row[8] is None else str(row[8]),
                        language_tag=None if row[7] is None else str(row[7]),
                    )
                )
            return {
                key: _QuizCardMeta(
                    card_key=str(entry["card_key"]),
                    learning_item_id=str(entry["learning_item_id"]),
                    prompt_facet_id=str(entry["prompt_facet_id"]),
                    answer_facet_id=str(entry["answer_facet_id"]),
                    content_type=str(entry["content_type"]),
                    grading_policy_kind=str(entry["grading_policy_kind"]),
                    grading_policy_version=int(entry["grading_policy_version"]),
                    answer_terms=tuple(entry["answer_terms"]),
                    concept_ids=frozenset(concepts.get(key, ())),
                    tag_ids=frozenset(tags.get(key, ())),
                    confusable_group_ids=frozenset(groups.get(key, ())),
                    meaning_ids=frozenset(item_meanings.get(entry["learning_item_id"], ())),
                )
                for key, entry in mutable.items()
            }

        return await self._storage._async_reader(read)

    def _emit_event(
        self,
        event_id: str,
        profile_id: str,
        track_id: str,
        card_key: str,
        session_id: str,
        mode: SignalMode,
        result: str,
    ) -> None:
        if self._event_emitter is None:
            return
        if result == "unrecognized":
            event_type = "locklearn_free_text_unrecognized"
        elif result == "correct":
            event_type = "locklearn_quiz_correct"
        elif result == "wrong":
            event_type = "locklearn_quiz_wrong"
        else:
            event_type = "locklearn_quiz_idk"
        self._event_emitter(
            event_type,
            {
                "event_id": event_id,
                "profile_id": profile_id,
                "track_id": track_id,
                "card_key": card_key,
                "session_id": session_id,
                "mode": mode.value,
                "result": result,
            },
        )
