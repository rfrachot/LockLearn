"""Panel Learn interactions committed atomically with persistent session CAS."""

from __future__ import annotations

import hashlib
from collections.abc import Callable, Mapping
from datetime import datetime, timedelta
from typing import Any

from ..storage.database import SQLiteStorage, StaleSessionError
from .clock import Clock, SystemClock
from .exercise_draws import ExerciseDrawService, ExerciseError
from .learning import LearningStateMachine
from .review_policy import ReviewPolicyV1, ReviewTransition
from .reviews import ReviewEventService
from .sessions import SessionService
from .signals import SignalMode, SignalPolicy


class LearningSessionError(ValueError):
    """Raised when a P5.3 Learn answer violates the session learning contract."""


class LearningSessionService:
    """Apply Learn semantics before advancing the persistent session cursor."""

    def __init__(
        self,
        storage: SQLiteStorage,
        sessions: SessionService,
        reviews: ReviewEventService,
        review_policy: ReviewPolicyV1,
        signal_policy: SignalPolicy,
        *,
        exercises: ExerciseDrawService | None = None,
        dataset_generation: Callable[[], str],
        clock: Clock | None = None,
    ) -> None:
        self._storage = storage
        self._sessions = sessions
        self._reviews = reviews
        self._review_policy = review_policy
        self._signal_policy = signal_policy
        self._exercises = exercises
        self._dataset_generation = dataset_generation
        self._clock = clock or SystemClock()
        self._learning = LearningStateMachine(clock=self._clock)

    async def async_answer(
        self,
        session_id: str,
        expected_version: int,
        question_id: str,
        answer: object,
    ) -> dict[str, Any]:
        """Commit one Learn mutation and session CAS as one state.db transaction."""
        if not isinstance(answer, dict) or answer.get("kind") != "learning":
            raise LearningSessionError("learning answer must use kind='learning'")
        action_raw = answer.get("action")
        if not isinstance(action_raw, str):
            raise LearningSessionError("learning answer requires an action")
        action = action_raw.strip().lower()
        hint_used = answer.get("hint_used", False)
        if not isinstance(hint_used, bool):
            raise LearningSessionError("hint_used must be boolean")
        latency = answer.get("presentation_to_answer_ms")
        if latency is not None and (
            isinstance(latency, bool) or not isinstance(latency, int) or latency < 0
        ):
            raise LearningSessionError("presentation_to_answer_ms must be a non-negative integer")
        force_early = answer.get("force_early", False)
        if not isinstance(force_early, bool):
            raise LearningSessionError("force_early must be boolean")

        session = await self._sessions.async_get(session_id)
        if session is None:
            raise LearningSessionError("session not found")
        current = session.get("current_question")
        if not isinstance(current, dict) or current.get("question_id") != question_id:
            if self.same_committed_answer(session, question_id=question_id, answer=answer):
                return session
            raise LearningSessionError("question is no longer current")
        self.require_question_available(current, allow_early=force_early)
        profile_id = str(session["profile_id"])
        track_raw = session.get("track_id")
        if not isinstance(track_raw, str) or not track_raw:
            raise LearningSessionError("learning session requires a track")
        identity = {
            "profile_id": profile_id,
            "track_id": track_raw,
            "card_key": str(current["card_key"]),
            "learning_item_id": str(current["learning_item_id"]),
            "prompt_facet_id": str(current["prompt_facet_id"]),
            "answer_facet_id": str(current["answer_facet_id"]),
        }
        pre = await self.async_snapshot(identity)
        exercise = dict(current.get("payload") or {}).get("exercise")
        if exercise is not None and action in {"known", "review", "idk"}:
            raise LearningSessionError("an exercise is graded from its answer")
        follow_up: dict[str, Any] | None = None

        if action == "introduce":
            if str(pre["state"]) != "new":
                raise LearningSessionError("only a new card can be introduced")
            transition = self._learning.introduce(pre)
            follow_up = self._first_retrieval_question(current, transition.post_state)
            if exercise is not None:
                await self._ask_other_values(follow_up, identity)
            event = await self._reviews.async_record(
                profile_id=profile_id,
                track_id=track_raw,
                learning_item_id=identity["learning_item_id"],
                prompt_facet_id=identity["prompt_facet_id"],
                answer_facet_id=identity["answer_facet_id"],
                card_key=identity["card_key"],
                mode="introduction",
                question_type="learning",
                result="exposure",
                signal_quality="none",
                policy_version=self._review_policy.policy_version,
                dataset_generation=str(pre["dataset_generation"]),
                normalization_version=int(pre["normalization_version"]),
                pre_state_snapshot=pre,
                post_state_snapshot=transition.post_state,
                retrieval_occurred=False,
                presentation_to_answer_ms=latency,
                session_id=session_id,
                persist=False,
            )
        elif action == "known_already":
            if str(pre["state"]) != "new":
                raise LearningSessionError("known_already is valid only for a new card")
            raw_payload = current.get("payload")
            selection = raw_payload.get("selection") if isinstance(raw_payload, dict) else None
            if not isinstance(selection, dict) or selection.get("progress_state") != "new":
                raise LearningSessionError("known_already is valid only during introduction")
            event = await self._known_already_event(
                pre=pre,
                identity=identity,
                session_id=session_id,
                presentation_to_answer_ms=latency,
            )
        elif action in {"known", "review", "idk"}:
            if str(pre["state"]) == "new":
                raise LearningSessionError("new card must be introduced before retrieval")
            event = await self._self_assessment_event(
                pre=pre,
                identity=identity,
                session_id=session_id,
                result=action,
                hint_used=hint_used,
                presentation_to_answer_ms=latency,
            )
        else:
            raise LearningSessionError("unsupported learning action")

        try:
            state = await self._storage.async_answer_learning_session(
                event,
                expected_version=expected_version,
                question_id=question_id,
                answer=answer,
                follow_up=follow_up,
            )
        except StaleSessionError:
            canonical = await self._sessions.async_get(session_id)
            if canonical is not None and self.same_committed_answer(
                canonical,
                question_id=question_id,
                answer=answer,
            ):
                return canonical
            raise
        self._sessions.publish(session_id, state)
        return state

    @staticmethod
    def same_committed_answer(
        session: Mapping[str, Any],
        *,
        question_id: str,
        answer: object,
    ) -> bool:
        """Return whether the exact mutation already won the session CAS.

        This makes lost-response and same-question concurrent retries idempotent
        without treating a conflicting answer as success.
        """
        answers = session.get("answers")
        if not isinstance(answers, list):
            return False
        return any(
            isinstance(item, dict)
            and str(item.get("question_id", "")) == question_id
            and item.get("answer") == answer
            for item in answers
        )

    def require_question_available(
        self,
        current: dict[str, Any],
        *,
        allow_early: bool = False,
    ) -> None:
        """Reject premature retrieval unless it is a safe post-introduction override."""
        payload = current.get("payload")
        if not isinstance(payload, dict):
            return
        raw_available_at = payload.get("available_at_utc")
        if raw_available_at is None:
            return
        if not isinstance(raw_available_at, str):
            raise LearningSessionError("available_at_utc must be an ISO timestamp")
        try:
            available_at = datetime.fromisoformat(raw_available_at)
        except ValueError as err:
            raise LearningSessionError("available_at_utc must be an ISO timestamp") from err
        if available_at.tzinfo is None:
            raise LearningSessionError("available_at_utc must be timezone-aware")
        if self._clock.now() >= available_at:
            return
        selection = payload.get("selection")
        safe_early = (
            allow_early
            and isinstance(selection, dict)
            and selection.get("progress_state") == "learning"
            and selection.get("reason") == "learning_step"
        )
        if not safe_early:
            raise LearningSessionError("learning step is not due yet")

    @staticmethod
    def _first_retrieval_question(
        current: dict[str, Any],
        post_state: dict[str, Any],
    ) -> dict[str, Any]:
        """Queue the mandatory first retrieval after an explicit introduction."""
        available_at = post_state.get("next_due_at_utc")
        if not isinstance(available_at, str) or not available_at:
            raise LearningSessionError("introduction must schedule a first retrieval")

        raw_payload = current.get("payload")
        payload = dict(raw_payload) if isinstance(raw_payload, dict) else {}
        raw_selection = payload.get("selection")
        selection = dict(raw_selection) if isinstance(raw_selection, dict) else {}
        selection["progress_state"] = "learning"
        selection["reason"] = "learning_step"
        payload["selection"] = selection
        payload["available_at_utc"] = available_at

        return {
            "question_id": f"{current['question_id']}:learning-step-1",
            "card_key": str(current["card_key"]),
            "learning_item_id": str(current["learning_item_id"]),
            "prompt_facet_id": str(current["prompt_facet_id"]),
            "answer_facet_id": str(current["answer_facet_id"]),
            "payload": payload,
        }

    async def _ask_other_values(self, follow_up: dict[str, Any], identity: dict[str, str]) -> None:
        """Replace the worked example by a question with other values."""
        if self._exercises is None:
            raise LearningSessionError("exercises are not available")
        try:
            prepared = await self._exercises.async_prepare(
                profile_id=identity["profile_id"],
                track_id=identity["track_id"],
                card_key=identity["card_key"],
                learning_item_id=identity["learning_item_id"],
                example=False,
            )
        except ExerciseError as err:
            raise LearningSessionError(str(err)) from err
        follow_up["payload"]["exercise"] = prepared.view
        follow_up["draw"] = prepared.record

    async def _known_already_event(
        self,
        *,
        pre: dict[str, Any],
        identity: dict[str, str],
        session_id: str,
        presentation_to_answer_ms: int | None,
    ) -> Any:
        """Record calibration-pending prior knowledge without verified evidence."""
        now = self._clock.now()
        seed = (f"{identity['profile_id']}|{identity['track_id']}|{identity['card_key']}").encode()
        jitter_seconds = int.from_bytes(hashlib.sha256(seed).digest()[:4], "big") % 1201
        due = now + timedelta(minutes=10, seconds=jitter_seconds)
        post = dict(pre)
        post.update(
            {
                "state": "review",
                "box": 1,
                "seen_count": int(pre.get("seen_count", 0)) + 1,
                "self_known_count": int(pre.get("self_known_count", 0)) + 1,
                "first_seen_at_utc": pre.get("first_seen_at_utc") or now.isoformat(),
                "last_seen_at_utc": now.isoformat(),
                "last_result": "self_known",
                "next_due_at_utc": due.isoformat(),
                "user_state": "known_already",
                "suspend_until_utc": None,
                "policy_version": self._review_policy.policy_version,
                "updated_at_utc": now.isoformat(),
            }
        )
        return await self._reviews.async_record(
            profile_id=identity["profile_id"],
            track_id=identity["track_id"],
            learning_item_id=identity["learning_item_id"],
            prompt_facet_id=identity["prompt_facet_id"],
            answer_facet_id=identity["answer_facet_id"],
            card_key=identity["card_key"],
            mode="known_already",
            question_type="learning",
            result="self_known",
            signal_quality="none",
            policy_version=self._review_policy.policy_version,
            dataset_generation=str(pre["dataset_generation"]),
            normalization_version=int(pre["normalization_version"]),
            pre_state_snapshot=pre,
            post_state_snapshot=post,
            retrieval_occurred=False,
            presentation_to_answer_ms=presentation_to_answer_ms,
            session_id=session_id,
            persist=False,
        )

    async def _self_assessment_event(
        self,
        *,
        pre: dict[str, Any],
        identity: dict[str, str],
        session_id: str,
        result: str,
        hint_used: bool,
        presentation_to_answer_ms: int | None,
    ) -> Any:
        decision = self._signal_policy.evaluate(
            mode=SignalMode.SELF_ASSESSMENT_AFTER_RETRIEVAL,
            result=result,
            retrieval_occurred=True,
            hint_used=hint_used,
        )
        success = result == "known"
        state = str(pre["state"])
        scheduled_interval: float | None = None
        elapsed: float | None = None

        if state in {"learning", "relearning"}:
            transition = (
                self._learning.learning_result(pre, success=success)
                if state == "learning"
                else self._learning.relearning_result(pre, success=success)
            )
            post = dict(transition.post_state)
            if transition.ready_for_long_review and success:
                graduated = self._review_policy.graduate_short_steps(transition)
                post = dict(graduated.post_state)
                scheduled_interval = graduated.scheduled_interval_days
                elapsed = graduated.elapsed_days
        elif state in {"review", "leech"}:
            applied = self._signal_policy.apply_review_signal(
                pre,
                decision=decision,
                hint_used=hint_used,
            )
            review_transition: ReviewTransition | None = applied.transition
            if review_transition is None:
                raise LearningSessionError("learning answer produced no schedulable transition")
            post = dict(review_transition.post_state)
            scheduled_interval = review_transition.scheduled_interval_days
            elapsed = review_transition.elapsed_days
        else:
            raise LearningSessionError(f"unsupported progress state: {state}")

        counter = "self_known_count" if success else "self_review_count"
        post[counter] = int(post.get(counter, 0)) + 1
        return await self._reviews.async_record(
            profile_id=identity["profile_id"],
            track_id=identity["track_id"],
            learning_item_id=identity["learning_item_id"],
            prompt_facet_id=identity["prompt_facet_id"],
            answer_facet_id=identity["answer_facet_id"],
            card_key=identity["card_key"],
            mode=SignalMode.SELF_ASSESSMENT_AFTER_RETRIEVAL.value,
            question_type="learning",
            result=result,
            signal_quality=decision.signal_quality.value,
            policy_version=self._review_policy.policy_version,
            dataset_generation=str(pre["dataset_generation"]),
            normalization_version=int(pre["normalization_version"]),
            pre_state_snapshot=pre,
            post_state_snapshot=post,
            hint_used=hint_used,
            retrieval_occurred=True,
            scheduled_interval_days=scheduled_interval,
            elapsed_days=elapsed,
            presentation_to_answer_ms=presentation_to_answer_ms,
            session_id=session_id,
            persist=False,
        )

    async def async_snapshot(self, identity: dict[str, str]) -> dict[str, Any]:
        """Return the progress of one card, complete enough to be replayed."""
        current = await self._storage.repositories.progress.async_get(
            profile_id=identity["profile_id"],
            track_id=identity["track_id"],
            card_key=identity["card_key"],
        )
        if current is None:
            return self._new_snapshot(identity)
        pre = dict(current)
        pre["dataset_generation"] = pre.get("dataset_generation") or self._dataset_generation()
        pre["normalization_version"] = pre.get("normalization_version") or 1
        return pre

    def _new_snapshot(self, identity: dict[str, str]) -> dict[str, Any]:
        now = self._clock.now().isoformat()
        return {
            **identity,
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
            "normalization_version": 1,
            "updated_at_utc": now,
        }
