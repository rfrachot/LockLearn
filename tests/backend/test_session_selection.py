"""P3.9 fatigue-aware session selection tests."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any

import pytest

from custom_components.locklearn.core.selection import SelectionDecision
from custom_components.locklearn.core.session_selection import (
    SessionSelectionError,
    SessionSelectionService,
)


@dataclass
class _FixedClock:
    current: datetime

    def now(self) -> datetime:
        return self.current


class _Tracks:
    def __init__(
        self,
        candidates: tuple[dict[str, Any], ...],
        *,
        weights: dict[str, float] | None = None,
        track_settings: dict[str, Any] | None = None,
    ) -> None:
        self.candidates = candidates
        self.weights = weights or {
            "vocabulary": 0.5,
            "grammar": 0.3,
            "kanji": 0.2,
        }
        self.track_settings = track_settings or {}

    async def async_get(self, track_id: str) -> dict[str, Any] | None:
        if track_id != "track-1":
            return None
        return {
            "track_id": track_id,
            "profile_id": "profile-1",
            "settings": dict(self.track_settings),
        }

    async def async_get_content_weights(self, track_id: str) -> dict[str, float]:
        assert track_id == "track-1"
        return dict(self.weights)

    async def async_session_candidates(
        self,
        *,
        profile_id: str,
        track_id: str,
    ) -> tuple[dict[str, Any], ...]:
        assert profile_id == "profile-1"
        assert track_id == "track-1"
        return self.candidates


class _Profiles:
    def __init__(self, *, max_new: int = 8, session_length: int = 20) -> None:
        self.max_new = max_new
        self.session_length = session_length

    async def async_get(self, profile_id: str) -> dict[str, Any] | None:
        if profile_id != "profile-1":
            return None
        return {
            "profile_id": profile_id,
            "timezone": "Europe/Paris",
            "settings": {
                "max_new_per_day_cards": self.max_new,
                "session_length_cards": self.session_length,
            },
        }


class _Reviews:
    def __init__(
        self,
        *,
        introductions: int = 0,
        verified_results: tuple[str, ...] = (),
    ) -> None:
        self.introductions = introductions
        self.verified_results = verified_results

    async def async_count_introductions(
        self,
        *,
        profile_id: str,
        track_id: str,
        local_date: str,
    ) -> int:
        assert profile_id == "profile-1"
        assert track_id == "track-1"
        assert local_date == "2026-09-23"
        return self.introductions

    async def async_recent_session_verified_results(
        self,
        session_id: str,
        *,
        limit: int,
    ) -> tuple[str, ...]:
        assert session_id == "session-1"
        return self.verified_results[:limit]


class _Constraints:
    async def async_evaluate(
        self,
        *,
        profile_id: str,
        track_id: str,
        card_key: str,
        learning_item_id: str,
        state: str,
    ) -> SelectionDecision:
        assert profile_id == "profile-1"
        assert track_id == "track-1"
        assert card_key
        assert learning_item_id
        assert state in {"new", "learning", "review", "relearning", "leech"}
        return SelectionDecision(eligible=True, reasons=())


class _RejectConstraints(_Constraints):
    def __init__(self, rejected_card_keys: set[str]) -> None:
        self.rejected_card_keys = rejected_card_keys

    async def async_evaluate(
        self,
        *,
        profile_id: str,
        track_id: str,
        card_key: str,
        learning_item_id: str,
        state: str,
    ) -> SelectionDecision:
        await super().async_evaluate(
            profile_id=profile_id,
            track_id=track_id,
            card_key=card_key,
            learning_item_id=learning_item_id,
            state=state,
        )
        if card_key in self.rejected_card_keys:
            return SelectionDecision(eligible=False, reasons=("blocked_for_test",))
        return SelectionDecision(eligible=True, reasons=())


class _CountingConstraints(_Constraints):
    def __init__(self) -> None:
        self.calls = 0

    async def async_evaluate(
        self,
        *,
        profile_id: str,
        track_id: str,
        card_key: str,
        learning_item_id: str,
        state: str,
    ) -> SelectionDecision:
        self.calls += 1
        return await super().async_evaluate(
            profile_id=profile_id,
            track_id=track_id,
            card_key=card_key,
            learning_item_id=learning_item_id,
            state=state,
        )


class _PlanningTracks(_Tracks):
    async def async_planning_snapshot(
        self,
        *,
        track_id: str,
        now_utc: str,
    ) -> dict[str, int]:
        assert track_id == "track-1"
        assert now_utc == "2026-09-23T12:00:00+00:00"
        return {"selected_cards": 10, "introduced_cards": 8, "due_now": 0}


class _UnconstrainedTracks(_Tracks):
    async def async_get(self, track_id: str) -> dict[str, Any] | None:
        track = await super().async_get(track_id)
        if track is not None:
            track["pack_version_id"] = "pack-version-1"
        return track

    async def async_has_selection_constraints(self, pack_version_id: str) -> bool:
        assert pack_version_id == "pack-version-1"
        return False


def _candidate(
    index: int,
    *,
    state: str,
    content_type: str,
    due: str | None = None,
    group: str | None = None,
    user_state: str = "active",
    suspend_until_utc: str | None = None,
    last_result: str | None = None,
    learning_item_id: str | None = None,
) -> dict[str, Any]:
    return {
        "card_key": f"card-{index}",
        "learning_item_id": learning_item_id or f"item-{index}",
        "prompt_facet_id": f"prompt-{index}",
        "answer_facet_id": f"answer-{index}",
        "content_type": content_type,
        "state": state,
        "next_due_at_utc": due,
        "pack_position": index,
        "user_state": user_state,
        "suspend_until_utc": suspend_until_utc,
        "last_result": last_result,
        "confusable_group_ids": () if group is None else (group,),
    }


def _service(
    candidates: tuple[dict[str, Any], ...],
    *,
    reviews: _Reviews | None = None,
    profiles: _Profiles | None = None,
    track_settings: dict[str, Any] | None = None,
) -> SessionSelectionService:
    return SessionSelectionService(
        _Tracks(candidates, track_settings=track_settings),
        profiles or _Profiles(),
        reviews or _Reviews(),
        _Constraints(),
        clock=_FixedClock(datetime(2026, 9, 23, 12, 0, tzinfo=UTC)),
    )


@pytest.mark.asyncio
async def test_unconstrained_pack_skips_per_card_constraint_reads() -> None:
    constraints = _CountingConstraints()
    service = SessionSelectionService(
        _UnconstrainedTracks((_candidate(1, state="new", content_type="vocabulary"),)),
        _Profiles(),
        _Reviews(),
        constraints,
        clock=_FixedClock(datetime(2026, 9, 23, 12, 0, tzinfo=UTC)),
    )

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 1},
    )

    assert len(selected) == 1
    assert constraints.calls == 0


@pytest.mark.asyncio
async def test_selection_prioritizes_short_steps_and_reserves_final_quarter() -> None:
    due = "2026-09-23T10:00:00+00:00"
    candidates = (
        _candidate(1, state="relearning", content_type="vocabulary", due=due),
        _candidate(2, state="learning", content_type="grammar", due=due),
        _candidate(3, state="review", content_type="kanji", due=due),
        _candidate(4, state="review", content_type="vocabulary", due=due),
        _candidate(5, state="new", content_type="vocabulary"),
        _candidate(6, state="new", content_type="grammar"),
        _candidate(7, state="new", content_type="kanji"),
        _candidate(8, state="new", content_type="vocabulary"),
        _candidate(9, state="new", content_type="grammar"),
        _candidate(10, state="new", content_type="kanji"),
    )
    service = _service(candidates)

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="bounded",
        settings={"requested_cards": 8},
    )

    assert len(selected) == 8
    states = tuple(item.payload["selection"]["progress_state"] for item in selected)
    assert states[:2] == ("relearning", "learning")
    assert states[6:] == ("review", "review")
    assert all(state != "new" for state in states[6:])
    assert states.count("new") == 4
    assert all("reason" in item.payload["selection"] for item in selected)


@pytest.mark.asyncio
async def test_twenty_card_session_fills_with_due_reviews_in_final_quarter() -> None:
    due = "2026-09-23T10:00:00+00:00"
    candidates = (
        *(_candidate(index, state="new", content_type="vocabulary") for index in range(1, 16)),
        *(
            _candidate(index, state="review", content_type="vocabulary", due=due)
            for index in range(16, 21)
        ),
    )
    service = _service(
        candidates,
        profiles=_Profiles(max_new=20, session_length=20),
    )

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="bounded",
        settings={"requested_cards": 20},
    )

    assert len(selected) == 20
    states = tuple(item.payload["selection"]["progress_state"] for item in selected)
    assert states[:15] == ("new",) * 15
    assert states[15:] == ("review",) * 5


@pytest.mark.asyncio
async def test_new_card_quota_is_counted_in_cards_for_profile_local_date() -> None:
    candidates = tuple(
        _candidate(index, state="new", content_type="vocabulary") for index in range(1, 6)
    )
    service = _service(candidates, reviews=_Reviews(introductions=7))

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="bounded",
        settings={"requested_cards": 4},
    )

    assert len(selected) == 1
    assert selected[0].payload["selection"]["progress_state"] == "new"


@pytest.mark.asyncio
async def test_session_plan_does_not_prequeue_confusable_new_cards_together() -> None:
    candidates = (
        _candidate(1, state="new", content_type="vocabulary", group="group-a"),
        _candidate(2, state="new", content_type="grammar", group="group-a"),
        _candidate(3, state="new", content_type="kanji"),
        _candidate(4, state="new", content_type="vocabulary"),
    )
    service = _service(candidates)

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="bounded",
        settings={"requested_cards": 4},
    )

    selected_keys = {item.card_key for item in selected}
    assert not {"card-1", "card-2"} <= selected_keys
    assert all(item.payload["selection"]["progress_state"] != "new" for item in selected[3:])


@pytest.mark.asyncio
async def test_not_yet_due_review_is_not_selected() -> None:
    service = _service(
        (
            _candidate(
                1,
                state="review",
                content_type="vocabulary",
                due="2026-09-23T13:00:00+00:00",
            ),
        )
    )

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="bounded",
        settings={"requested_cards": 4},
    )

    assert selected == ()


@pytest.mark.asyncio
async def test_early_learning_can_be_forced_after_exposure_or_success() -> None:
    future = "2026-09-23T12:10:00+00:00"
    service = _service(
        (
            _candidate(
                1,
                state="learning",
                content_type="vocabulary",
                due=future,
                last_result="exposure",
            ),
            _candidate(
                2,
                state="learning",
                content_type="vocabulary",
                due=future,
                last_result="correct",
            ),
        )
    )

    normal = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 2},
    )
    forced = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 2, "allow_early_learning": True},
    )

    assert normal == ()
    assert [item.card_key for item in forced] == ["card-1", "card-2"]
    assert all(item.payload["selection"]["early_learning"] for item in forced)


@pytest.mark.asyncio
async def test_explicit_continue_can_exceed_daily_new_target_without_relaxing_cooldowns() -> None:
    service = _service(
        (
            _candidate(1, state="new", content_type="vocabulary"),
            _candidate(2, state="new", content_type="grammar"),
        ),
        reviews=_Reviews(introductions=1),
        profiles=_Profiles(max_new=1),
    )

    normal = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 2},
    )
    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
    )
    forced = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 2, "allow_early_learning": True},
    )

    assert normal == ()
    assert availability["available_now"] == 0
    assert availability["remaining_new_quota"] == 0
    assert availability["forceable_new"] == 2
    assert availability["forceable_early"] == 2
    assert [item.card_key for item in forced] == ["card-1", "card-2"]


@pytest.mark.asyncio
async def test_early_learning_never_bypasses_failed_or_relearning_cooldown() -> None:
    future = "2026-09-23T12:10:00+00:00"
    service = _service(
        (
            _candidate(
                1,
                state="learning",
                content_type="vocabulary",
                due=future,
                last_result="wrong",
            ),
            _candidate(
                2,
                state="relearning",
                content_type="vocabulary",
                due=future,
                last_result="wrong",
            ),
        )
    )

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 2, "allow_early_learning": True},
    )

    assert selected == ()


@pytest.mark.asyncio
async def test_availability_excludes_backend_rejected_cards_like_session_start() -> None:
    due = "2026-09-23T10:00:00+00:00"
    candidates = (_candidate(1, state="review", content_type="vocabulary", due=due),)
    service = SessionSelectionService(
        _Tracks(candidates),
        _Profiles(),
        _Reviews(),
        _RejectConstraints({"card-1"}),
        clock=_FixedClock(datetime(2026, 9, 23, 12, 0, tzinfo=UTC)),
    )

    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
    )
    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings={},
    )

    assert availability["available_now"] == 0
    assert selected == ()


@pytest.mark.asyncio
async def test_availability_applies_same_learning_item_dedupe_as_session_start() -> None:
    due = "2026-09-23T10:00:00+00:00"
    candidates = (
        _candidate(
            1,
            state="review",
            content_type="vocabulary",
            due=due,
            learning_item_id="shared-item",
        ),
        _candidate(
            2,
            state="review",
            content_type="grammar",
            due=due,
            learning_item_id="shared-item",
        ),
    )
    service = _service(candidates)

    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
    )
    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings={},
    )

    assert availability["available_now"] == 1
    assert len(selected) == 1


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("session_length", "session_type", "expected"),
    (
        (10, "learn", 10),
        (20, "quiz", 20),
        (30, "quiz", 30),
    ),
)
async def test_availability_matches_prepare_for_profile_session_length(
    session_length: int,
    session_type: str,
    expected: int,
) -> None:
    due = "2026-09-23T10:00:00+00:00"
    candidates = tuple(
        _candidate(index, state="review", content_type="vocabulary", due=due)
        for index in range(1, 36)
    )
    service = _service(
        candidates,
        profiles=_Profiles(max_new=40, session_length=session_length),
    )

    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type=session_type,
    )
    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type=session_type,
        settings={},
    )

    assert availability["available_now"] == expected
    assert len(selected) == expected


@pytest.mark.asyncio
async def test_availability_matches_prepare_for_explicit_requested_cards() -> None:
    due = "2026-09-23T10:00:00+00:00"
    candidates = tuple(
        _candidate(index, state="review", content_type="vocabulary", due=due)
        for index in range(1, 16)
    )
    service = _service(candidates)

    settings = {"requested_cards": 7}
    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings=settings,
    )
    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings=settings,
    )

    assert availability["available_now"] == 7
    assert len(selected) == 7


@pytest.mark.asyncio
async def test_availability_applies_same_content_type_filter_as_prepare() -> None:
    due = "2026-09-23T10:00:00+00:00"
    candidates = (
        _candidate(1, state="review", content_type="vocabulary", due=due),
        _candidate(2, state="review", content_type="grammar", due=due),
        _candidate(3, state="review", content_type="vocabulary", due=due),
    )
    service = _service(candidates)

    settings = {"requested_cards": 3, "content_types": ["grammar"]}
    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings=settings,
    )
    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings=settings,
    )

    assert availability["available_now"] == 1
    assert [item.card_key for item in selected] == ["card-2"]


@pytest.mark.asyncio
async def test_availability_reports_next_due_and_forceable_learning() -> None:
    service = _service(
        (
            _candidate(1, state="new", content_type="vocabulary"),
            _candidate(
                2,
                state="learning",
                content_type="vocabulary",
                due="2026-09-23T12:10:00+00:00",
                last_result="correct",
            ),
            _candidate(
                3,
                state="review",
                content_type="vocabulary",
                due="2026-09-23T12:30:00+00:00",
                last_result="correct",
            ),
        )
    )

    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
    )

    assert availability["available_now"] == 1
    assert availability["introduced_cards"] == 2
    assert availability["new_cards"] == 1
    assert availability["forceable_early"] == 1
    assert availability["next_due_at_utc"] == "2026-09-23T12:10:00+00:00"
    assert availability["next_available_at_utc"] == "2026-09-23T12:10:00+00:00"
    assert availability["next_available_reason"] == "scheduled_step"


@pytest.mark.asyncio
async def test_availability_uses_persisted_track_progress_for_readiness_copy() -> None:
    service = SessionSelectionService(
        _PlanningTracks((), weights={"vocabulary": 1.0}),
        _Profiles(),
        _Reviews(),
        _Constraints(),
        clock=_FixedClock(datetime(2026, 9, 23, 12, 0, tzinfo=UTC)),
    )

    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
    )

    assert availability["available_now"] == 0
    assert availability["introduced_cards"] == 8
    assert availability["new_cards"] == 2


@pytest.mark.asyncio
async def test_availability_exposes_next_scheduled_step_for_learning_pause() -> None:
    service = _service(
        (
            _candidate(
                1,
                state="learning",
                content_type="vocabulary",
                due="2026-09-23T12:10:00+00:00",
                last_result="correct",
            ),
        )
    )

    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
    )

    assert availability["available_now"] == 0
    assert availability["next_due_at_utc"] == "2026-09-23T12:10:00+00:00"
    assert availability["next_available_at_utc"] == "2026-09-23T12:10:00+00:00"
    assert availability["next_available_reason"] == "scheduled_step"


@pytest.mark.asyncio
async def test_availability_exposes_next_local_quota_reset_when_new_cards_remain() -> None:
    service = _service(
        (_candidate(1, state="new", content_type="vocabulary"),),
        reviews=_Reviews(introductions=8),
        profiles=_Profiles(max_new=8),
    )

    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
    )

    assert availability["available_now"] == 0
    assert availability["remaining_new_quota"] == 0
    assert availability["next_available_at_utc"] == "2026-09-24T00:00:00+02:00"
    assert availability["next_available_reason"] == "new_quota"


@pytest.mark.asyncio
async def test_fatigue_advice_uses_ten_recent_verified_results_only() -> None:
    service = _service(
        (),
        reviews=_Reviews(
            verified_results=(
                "wrong",
                "idk",
                "correct",
                "wrong",
                "correct",
                "wrong",
                "wrong",
                "correct",
                "correct",
                "wrong",
            )
        ),
    )

    advice = await service.async_fatigue_advice(
        "session-1",
        settings={},
    )

    assert advice.detected is True
    assert advice.sample_size == 10
    assert advice.verified_accuracy == 0.4
    assert advice.actions == ("finish", "recognition_only", "continue")
    assert advice.reason == "verified_accuracy_drop"


@pytest.mark.asyncio
async def test_fatigue_never_fires_on_incomplete_sample_or_paused_session() -> None:
    incomplete = _service(
        (),
        reviews=_Reviews(verified_results=("wrong",) * 9),
    )
    incomplete_advice = await incomplete.async_fatigue_advice(
        "session-1",
        settings={},
    )
    assert incomplete_advice.detected is False
    assert incomplete_advice.reason == "insufficient_verified_sample"

    paused = _service(
        (),
        reviews=_Reviews(verified_results=("wrong",) * 10),
    )
    paused_advice = await paused.async_fatigue_advice(
        "session-1",
        settings={},
        active=False,
    )
    assert paused_advice.detected is False
    assert paused_advice.actions == ()


def test_invalid_fatigue_threshold_is_rejected() -> None:
    service = _service(())

    with pytest.raises(SessionSelectionError, match="within"):
        service.validate_session_settings({"fatigue_accuracy_threshold": 1.1})


@pytest.mark.asyncio
async def test_user_owned_state_filters_sessions_and_expired_burial_reactivates() -> None:
    due = "2026-09-23T10:00:00+00:00"
    candidates = (
        _candidate(1, state="review", content_type="vocabulary", due=due),
        _candidate(
            2,
            state="review",
            content_type="vocabulary",
            due=due,
            user_state="known_already",
        ),
        _candidate(
            3,
            state="review",
            content_type="vocabulary",
            due=due,
            user_state="suspended",
        ),
        _candidate(
            4,
            state="review",
            content_type="vocabulary",
            due=due,
            user_state="buried",
            suspend_until_utc="2026-09-23T13:00:00+00:00",
        ),
        _candidate(
            5,
            state="review",
            content_type="vocabulary",
            due=due,
            user_state="buried",
            suspend_until_utc="2026-09-23T11:00:00+00:00",
        ),
    )
    service = _service(candidates)

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="bounded",
        settings={"requested_cards": 5},
    )

    assert [item.card_key for item in selected] == ["card-1", "card-5"]


@pytest.mark.asyncio
async def test_leeches_are_fallback_after_normal_due_and_new_cards() -> None:
    due = "2026-09-23T10:00:00+00:00"
    candidates = (
        _candidate(1, state="review", content_type="vocabulary", due=due),
        _candidate(2, state="new", content_type="grammar"),
        _candidate(3, state="leech", content_type="kanji", due=due),
    )
    service = _service(candidates)

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="bounded",
        settings={"requested_cards": 3},
    )

    assert {item.card_key for item in selected[:2]} == {"card-1", "card-2"}
    assert selected[2].card_key == "card-3"
    assert selected[2].payload["selection"]["reason"] == "leech_due"


@pytest.mark.asyncio
async def test_targeted_leech_session_selects_only_leeches() -> None:
    due = "2026-09-23T10:00:00+00:00"
    candidates = (
        _candidate(1, state="review", content_type="vocabulary", due=due),
        _candidate(2, state="new", content_type="grammar"),
        _candidate(3, state="leech", content_type="kanji", due=due),
        _candidate(4, state="leech", content_type="vocabulary", due=due),
    )
    service = _service(candidates)

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="bounded",
        settings={"requested_cards": 4, "leeches_only": True},
    )

    assert [item.card_key for item in selected] == ["card-3", "card-4"]
    assert all(item.payload["selection"]["progress_state"] == "leech" for item in selected)


def test_targeted_leech_setting_must_be_boolean() -> None:
    service = _service(())

    with pytest.raises(SessionSelectionError, match="leeches_only"):
        service.validate_session_settings({"leeches_only": "yes"})


@pytest.mark.asyncio
async def test_calibration_samples_new_cards_without_consuming_daily_new_quota() -> None:
    candidates = tuple(
        _candidate(index, state="new", content_type="vocabulary") for index in range(1, 31)
    )
    service = _service(
        candidates,
        reviews=_Reviews(introductions=99),
        profiles=_Profiles(max_new=0, session_length=10),
    )

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="calibration",
        settings={},
    )

    assert len(selected) == 20
    assert {item.payload["selection"]["progress_state"] for item in selected} == {"new"}
    assert {item.payload["selection"]["reason"] for item in selected} == {"calibration"}


@pytest.mark.asyncio
async def test_calibration_bypasses_learning_order_constraints_without_mutating_them() -> None:
    candidates = tuple(
        _candidate(index, state="new", content_type="vocabulary") for index in range(1, 31)
    )
    rejected = {str(candidate["card_key"]) for candidate in candidates}
    constraints = _RejectConstraints(rejected)
    service = SessionSelectionService(
        _Tracks(candidates),
        _Profiles(max_new=0, session_length=10),
        _Reviews(introductions=99),
        constraints,
        clock=_FixedClock(datetime(2026, 9, 23, 12, 0, tzinfo=UTC)),
    )

    calibration = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="calibration",
        settings={"requested_cards": 20},
    )
    learn = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 20},
    )
    calibration_availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="calibration",
        settings={"requested_cards": 20},
    )
    learn_availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 20},
    )

    assert len(calibration) == 20
    assert {item.payload["selection"]["reason"] for item in calibration} == {"calibration"}
    assert calibration_availability["available_now"] == len(calibration)
    assert learn == ()
    assert learn_availability["available_now"] == 0


@pytest.mark.asyncio
async def test_selection_seed_varies_new_prefix_and_replays_stably() -> None:
    candidates = tuple(
        _candidate(index, state="new", content_type="vocabulary") for index in range(1, 41)
    )
    service = _service(
        candidates,
        profiles=_Profiles(max_new=40, session_length=8),
    )

    first = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 8, "selection_seed": "session-a"},
    )
    replay = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 8, "selection_seed": "session-a"},
    )
    second = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="learn",
        settings={"requested_cards": 8, "selection_seed": "session-b"},
    )

    first_keys = tuple(item.card_key for item in first)
    replay_keys = tuple(item.card_key for item in replay)
    second_keys = tuple(item.card_key for item in second)
    assert first_keys == replay_keys
    assert first_keys != second_keys
    assert len(first_keys) == len(second_keys)
    assert len(first_keys) > 0
    assert set(first_keys) != {f"card-{index}" for index in range(1, len(first_keys) + 1)}


@pytest.mark.asyncio
async def test_known_already_is_learn_hidden_until_verified_quiz_due() -> None:
    candidate = _candidate(
        1,
        state="review",
        content_type="vocabulary",
        due="2026-09-23T12:10:00+00:00",
        user_state="known_already",
    )
    before = _service((candidate,))

    learn_before = await before.async_prepare(
        profile_id="profile-1", track_id="track-1", session_type="learn", settings={}
    )
    quiz_before = await before.async_prepare(
        profile_id="profile-1", track_id="track-1", session_type="quiz", settings={}
    )
    availability = await before.async_availability(
        profile_id="profile-1", track_id="track-1", session_type="quiz"
    )

    assert learn_before == ()
    assert quiz_before == ()
    assert availability["known_already_pending_verification"] == 1
    assert availability["next_available_at_utc"] == "2026-09-23T12:10:00+00:00"
    assert availability["blockers"] == [
        {
            "code": "known_already_verification",
            "count": 1,
            "until_utc": "2026-09-23T12:10:00+00:00",
            "forceable": False,
        }
    ]

    after = SessionSelectionService(
        _Tracks((candidate,)),
        _Profiles(),
        _Reviews(),
        _Constraints(),
        clock=_FixedClock(datetime(2026, 9, 23, 12, 11, tzinfo=UTC)),
    )
    quiz_after = await after.async_prepare(
        profile_id="profile-1", track_id="track-1", session_type="quiz", settings={}
    )
    assert [item.card_key for item in quiz_after] == ["card-1"]


class _PrerequisiteConstraint(_Constraints):
    async def async_evaluate(
        self,
        *,
        profile_id: str,
        track_id: str,
        card_key: str,
        learning_item_id: str,
        state: str,
    ) -> SelectionDecision:
        await super().async_evaluate(
            profile_id=profile_id,
            track_id=track_id,
            card_key=card_key,
            learning_item_id=learning_item_id,
            state=state,
        )
        return SelectionDecision(
            eligible=False,
            reasons=("prerequisite_not_met:card-x",),
            blocked_until_utc=None,
        )


@pytest.mark.asyncio
async def test_prerequisite_blocker_never_invents_next_available_time() -> None:
    service = SessionSelectionService(
        _Tracks((_candidate(1, state="new", content_type="vocabulary"),)),
        _Profiles(),
        _Reviews(),
        _PrerequisiteConstraint(),
        clock=_FixedClock(datetime(2026, 9, 23, 12, 0, tzinfo=UTC)),
    )

    availability = await service.async_availability(
        profile_id="profile-1", track_id="track-1", session_type="learn"
    )

    assert availability["available_now"] == 0
    assert availability["next_available_at_utc"] is None
    assert availability["prerequisite_blocked_cards"] == 1
    assert availability["blockers"][0]["code"] == "prerequisite"
    assert availability["blockers"][0]["until_utc"] is None


@pytest.mark.parametrize(
    ("focus", "expected"),
    [
        ("difficult", ["card-1"]),
        ("to_work_on", ["card-2", "card-3"]),
        ("acquired", ["card-4"]),
    ],
)
@pytest.mark.asyncio
async def test_review_focus_only_narrows_cards_that_are_already_due(
    focus: str, expected: list[str]
) -> None:
    due = "2026-09-23T10:00:00+00:00"
    later = "2026-09-30T10:00:00+00:00"
    service = _service(
        (
            _candidate(1, state="leech", content_type="vocabulary", due=due),
            _candidate(2, state="learning", content_type="vocabulary", due=due),
            _candidate(3, state="relearning", content_type="vocabulary", due=due),
            _candidate(4, state="review", content_type="vocabulary", due=due),
            _candidate(5, state="leech", content_type="vocabulary", due=later),
            _candidate(6, state="relearning", content_type="vocabulary", due=later),
            _candidate(7, state="review", content_type="vocabulary", due=later),
            _candidate(8, state="new", content_type="vocabulary"),
        )
    )

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings={"requested_cards": 10, "review_focus": focus},
    )
    focused = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings={"requested_cards": 10, "review_focus": focus},
    )
    everything = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings={"requested_cards": 1},
    )

    assert sorted(item.card_key for item in selected) == expected
    assert focused["available_now"] == len(expected)
    # The counts ignore the session length, so that a filter is never hidden by it.
    assert everything["focus_counts"] == {"difficult": 1, "to_work_on": 2, "acquired": 1}


@pytest.mark.asyncio
async def test_chosen_cards_only_narrow_cards_that_are_already_due() -> None:
    due = "2026-09-23T10:00:00+00:00"
    later = "2026-09-30T10:00:00+00:00"
    cards = (
        _candidate(1, state="review", content_type="vocabulary", due=due),
        _candidate(2, state="review", content_type="vocabulary", due=due),
        _candidate(3, state="review", content_type="vocabulary", due=later),
        _candidate(4, state="new", content_type="vocabulary"),
    )
    service = _service(cards)
    everything = await service.async_prepare(
        profile_id="profile-1", track_id="track-1", session_type="quiz", settings={}
    )
    assert len(everything) == 2
    chosen = [everything[0].card_key, str(cards[2]["card_key"]), str(cards[3]["card_key"]), "gone"]

    selected = await service.async_prepare(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings={"card_keys": chosen},
    )
    availability = await service.async_availability(
        profile_id="profile-1",
        track_id="track-1",
        session_type="quiz",
        settings={"card_keys": chosen},
    )

    assert [item.card_key for item in selected] == [everything[0].card_key]
    assert availability["available_now"] == 1


@pytest.mark.parametrize("value", ["card-1", [], [1], [""], ["card"] * 101, {"card": 1}])
def test_chosen_cards_must_be_a_short_list_of_keys(value: object) -> None:
    with pytest.raises(SessionSelectionError, match="card_keys"):
        _service(()).validate_session_settings({"card_keys": value})


@pytest.mark.parametrize("value", ["leech", "", 1, True, ["difficult"]])
def test_review_focus_must_be_a_known_filter(value: object) -> None:
    with pytest.raises(SessionSelectionError, match="review_focus"):
        _service(()).validate_session_settings({"review_focus": value})
