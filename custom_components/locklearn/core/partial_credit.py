"""What a graded exercise does to its card: rule ``partial_credit``, version 1 (ADR-0072)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from .exercises import Verdict
from .learning import LearningStateMachine
from .signals import SignalDecision, SignalMode, SignalOutcome, SignalPolicy, SignalQuality


@dataclass(frozen=True, slots=True)
class PartialCreditResult:
    """Next state of the card and its intervals."""

    post_state: dict[str, Any]
    scheduled_interval_days: float | None = None
    elapsed_days: float | None = None


def exercise_decision(verdict: Verdict, *, written: bool, hint_used: bool) -> SignalDecision:
    """Return the signal of an exercise: strong as soon as something was written."""
    positive = verdict in {Verdict.SUCCESS, Verdict.HOLD}
    quality = SignalQuality.STRONG if written else SignalQuality.MEDIUM
    return SignalDecision(
        mode=SignalMode.VERIFIED_EXERCISE,
        outcome=SignalOutcome.POSITIVE if positive else SignalOutcome.NEGATIVE,
        signal_quality=SignalQuality.WEAK if hint_used else quality,
        retrieval_occurred=True,
        verified=True,
        gate_eligible=True,
        reward_difficulty=verdict is Verdict.SUCCESS and not hint_used,
        reason="hint_reduced" if hint_used else "verified_retrieval",
    )


def apply_partial_credit(
    snapshot: dict[str, Any],
    *,
    verdict: Verdict,
    decision: SignalDecision,
    hint_used: bool,
    learning: LearningStateMachine,
    signals: SignalPolicy,
) -> PartialCreditResult:
    """Move the card that a verdict is about."""
    result = (
        _short_step(snapshot, verdict=verdict, learning=learning, signals=signals)
        if str(snapshot["state"]) in {"learning", "relearning"}
        else _long_review(
            snapshot, verdict=verdict, decision=decision, hint_used=hint_used, signals=signals
        )
    )
    if verdict.event_result == "partial":
        result.post_state["last_result"] = "partial"
    return result


def _short_step(
    snapshot: dict[str, Any],
    *,
    verdict: Verdict,
    learning: LearningStateMachine,
    signals: SignalPolicy,
) -> PartialCreditResult:
    if verdict is Verdict.HOLD:
        transition = learning.hold(snapshot)
    elif str(snapshot["state"]) == "learning":
        transition = learning.learning_result(snapshot, success=verdict is Verdict.SUCCESS)
    else:
        transition = learning.relearning_result(snapshot, success=verdict is Verdict.SUCCESS)
    post = dict(transition.post_state)
    scheduled = elapsed = None
    if transition.ready_for_long_review:
        graduated = signals.review_policy.graduate_short_steps(transition)
        post = dict(graduated.post_state)
        scheduled, elapsed = graduated.scheduled_interval_days, graduated.elapsed_days
    passed = verdict in {Verdict.SUCCESS, Verdict.HOLD}
    counter = "verified_correct_count" if passed else "verified_wrong_count"
    post[counter] = int(post.get(counter, 0)) + 1
    post["last_verified_at_utc"] = post["last_seen_at_utc"]
    return PartialCreditResult(post, scheduled, elapsed)


def _long_review(
    snapshot: dict[str, Any],
    *,
    verdict: Verdict,
    decision: SignalDecision,
    hint_used: bool,
    signals: SignalPolicy,
) -> PartialCreditResult:
    policy = signals.review_policy
    # A card declared known is not reviewed yet: its first result settles it.
    declared = str(snapshot.get("user_state", "active")) == "known_already"
    seed = dict(snapshot)
    if verdict is Verdict.SUCCESS and not declared:
        transition = signals.apply_review_signal(
            seed, decision=decision, hint_used=hint_used
        ).transition
        assert transition is not None
    elif verdict in {Verdict.SUCCESS, Verdict.HOLD}:
        transition = policy.review_success(
            seed,
            hint_used=hint_used,
            promote_box=False,
            verified=True,
            reward_difficulty=decision.reward_difficulty,
        )
    else:
        keeps_box = verdict is Verdict.RELEARN or declared
        transition = policy.review_failure(seed, verified=True, demote=not keeps_box)
    post = dict(transition.post_state)
    if declared:
        post["user_state"] = "active"
        post["suspend_until_utc"] = None
    return PartialCreditResult(post, transition.scheduled_interval_days, transition.elapsed_days)
