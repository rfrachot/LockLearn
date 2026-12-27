"""UX-R.2b learning orientation: table, manual choices, and effects (ADR-0062)."""

from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import UTC, date, datetime
from itertools import product
from pathlib import Path
from typing import Any

import pytest

from custom_components.locklearn.core.orientation import (
    ORIENTATION_KEY,
    ORIENTATION_TABLE_VERSION,
    OrientationService,
    OrientationValidationError,
    normalize_answers,
    orientation_for,
    plan_settings,
    questions_for,
)
from custom_components.locklearn.core.profiles import (
    ProfileService,
    ProfileValidationError,
    _validate_profile_settings,
)
from custom_components.locklearn.core.scheduler import SchedulerService
from custom_components.locklearn.storage import SQLiteStorage, StoragePaths
from custom_components.locklearn.storage.repositories import (
    NotificationTargetRecord,
    TrackRecord,
)

NOW = datetime(2026, 9, 24, 3, 0, tzinfo=UTC)
PROFILE = "profile-orientation"


class _FixedClock:
    def now(self) -> datetime:
        return NOW


def _planned(answers: dict[str, str], *, child: bool = False) -> dict[str, Any]:
    normalized = normalize_answers(answers, child=child)
    return {item.key: item.value for item in plan_settings(normalized, child=child)}


@asynccontextmanager
async def _open(
    tmp_path: Path,
    *,
    preset: str = "standard",
) -> AsyncIterator[tuple[SQLiteStorage, ProfileService, OrientationService]]:
    storage = SQLiteStorage(
        StoragePaths(tmp_path / "state" / "state.db", tmp_path / "content" / "current.db")
    )
    await storage.async_open()
    try:
        profiles = ProfileService(
            storage.repositories.profiles,
            clock=_FixedClock(),
            id_factory=lambda: PROFILE,
        )
        await profiles.async_create_profile(
            name="Learner",
            preset=preset,
            timezone="Europe/Paris",
            owner_ha_user_ids=("owner",),
        )
        yield (
            storage,
            profiles,
            OrientationService(
                storage.repositories.profiles,
                storage.repositories.tracks,
                clock=_FixedClock(),
            ),
        )
    finally:
        await storage.async_close()


async def _settings(storage: SQLiteStorage) -> dict[str, Any]:
    profile = await storage.repositories.profiles.async_get(PROFILE)
    assert profile is not None
    return dict(profile["settings"])


@pytest.mark.parametrize(
    ("goal", "orientation", "writing", "drawing"),
    [
        ("read", "reading_first", False, "available"),
        ("write", "reading_and_writing", True, "featured"),
        ("exam", "exam_preparation", False, "available"),
        ("explore", "discovery", False, "featured"),
    ],
)
def test_goal_table(goal: str, orientation: str, writing: bool, drawing: str) -> None:
    planned = _planned({"goal": goal})
    assert orientation_for({"goal": goal}) == orientation
    assert planned["learning_preferences.writing_cards"] is writing
    assert planned["learning_preferences.guided_drawing"] == drawing


@pytest.mark.parametrize(
    ("answers", "child", "cards", "new_cards", "notice"),
    [
        ({"time": "short"}, False, 10, 3, 20),
        ({"time": "medium"}, False, 20, 8, 30),
        ({"time": "long"}, False, 20, 8, 45),
        ({"time": "long", "goal": "exam"}, False, 30, 15, 45),
        ({"time": "medium", "goal": "exam"}, False, 20, 8, 30),
        ({"time": "short"}, True, 5, 2, 15),
        ({"time": "medium"}, True, 10, 3, 15),
        ({"time": "long"}, True, 10, 3, 15),
    ],
)
def test_time_table(
    answers: dict[str, str], child: bool, cards: int, new_cards: int, notice: int
) -> None:
    planned = _planned(answers, child=child)
    assert planned["session_length_cards"] == cards
    assert planned["max_new_per_day_cards"] == new_cards
    assert planned["learning_preferences.session_notice_minutes"] == notice


@pytest.mark.parametrize(
    ("amount", "total"), [("light", 1), ("regular", 3), ("sustained", 5), (None, 3)]
)
def test_reminder_table(amount: str | None, total: int) -> None:
    answers = {"reminder_time": "evening"}
    if amount is not None:
        answers["reminder_amount"] = amount
    planned = _planned(answers)
    assert planned["daily_push_budget"] == total
    assert (
        planned["scheduler.default_learning_count"] + planned["scheduler.default_quiz_count"]
        == total
    )
    assert planned["scheduler.active_windows"] == [{"start": "17:00", "end": "22:00"}]


def test_never_turns_reminders_off_and_leaves_the_hours_alone() -> None:
    planned = _planned({"reminder_time": "never", "reminder_amount": "sustained"})
    assert planned == {
        "daily_push_budget": 0,
        "scheduler.default_learning_count": 0,
        "scheduler.default_quiz_count": 0,
    }


def test_every_combination_is_deterministic_valid_and_limited_to_preferences() -> None:
    allowed_roots = {
        "daily_push_budget",
        "learning_preferences",
        "max_new_per_day_cards",
        "quiet_hours",
        "scheduler",
        "session_length_cards",
    }
    for child in (False, True):
        questions = [q for q in questions_for(child=child) if q.kind == "choice"]
        for combination in product(*((None, *q.options) for q in questions)):
            raw = {q.question_id: value for q, value in zip(questions, combination, strict=True)}
            answers = normalize_answers(raw, child=child)
            planned = plan_settings(answers, child=child)
            assert planned == plan_settings(answers, child=child)
            settings: dict[str, Any] = {}
            for item in planned:
                root, _, name = item.key.partition(".")
                assert root in allowed_roots
                if name:
                    settings.setdefault(root, {})[name] = item.value
                else:
                    settings[root] = item.value
            _validate_profile_settings(settings)
            if child:
                assert settings.get("max_new_per_day_cards", 0) <= 3
                assert "daily_push_budget" not in settings


@pytest.mark.parametrize(
    ("raw", "child"),
    [
        ({"goal": "exam"}, True),
        ({"reminder_time": "morning"}, True),
        ({"unknown": "x"}, False),
        ({"goal": "fluent"}, False),
        ({"goal": 1}, False),
        ({"goal": "exam", "exam_date": "soon"}, False),
    ],
)
def test_unsupported_answers_are_refused(raw: dict[str, Any], child: bool) -> None:
    with pytest.raises(OrientationValidationError):
        normalize_answers(raw, child=child)


def test_answers_that_no_longer_apply_are_dropped() -> None:
    assert normalize_answers(
        {"goal": "read", "exam_date": "2027-07-04", "time": None}, child=False
    ) == {"goal": "read"}


async def test_preview_changes_nothing_and_apply_stores_the_answers(tmp_path: Path) -> None:
    async with _open(tmp_path) as (storage, _profiles, service):
        before = await _settings(storage)
        assert (await service.async_get(PROFILE))["stored"] is None
        preview = await service.async_preview(PROFILE, {"time": "short", "level": "basics"})
        assert preview["suggest_level_test"] is True
        assert await _settings(storage) == before

        result = await service.async_apply(PROFILE, {"goal": "write", "time": "short"})
        assert result["stored"] == {
            "answers": {"goal": "write", "time": "short"},
            "orientation": "reading_and_writing",
            "table_version": ORIENTATION_TABLE_VERSION,
            "answered_at_utc": NOW.isoformat(),
            "update_available": False,
        }
        assert {line["status"] for line in result["settings"]} == {"unchanged"}
        settings = await _settings(storage)
        assert settings["max_new_per_day_cards"] == 3
        assert settings["learning_preferences"]["writing_cards"] is True
        # A question that was skipped leaves its settings alone.
        assert settings["daily_push_budget"] == before["daily_push_budget"]


async def test_a_setting_changed_by_hand_is_kept_unless_the_user_asks(tmp_path: Path) -> None:
    async with _open(tmp_path) as (storage, profiles, service):
        await service.async_apply(PROFILE, {"time": "short"})
        await profiles.async_update_profile(
            profile_id=PROFILE, settings_patch={"max_new_per_day_cards": 5}
        )
        preview = await service.async_preview(PROFILE, {"time": "medium"})
        status = {line["key"]: line["status"] for line in preview["settings"]}
        assert status["max_new_per_day_cards"] == "kept"
        assert status["session_length_cards"] == "apply"

        await service.async_apply(PROFILE, {"time": "medium"})
        settings = await _settings(storage)
        assert settings["max_new_per_day_cards"] == 5
        assert settings["session_length_cards"] == 20

        await service.async_apply(PROFILE, {"time": "medium"}, replace=("max_new_per_day_cards",))
        assert (await _settings(storage))["max_new_per_day_cards"] == 8


async def test_a_manual_choice_made_before_the_first_questionnaire_is_kept(
    tmp_path: Path,
) -> None:
    async with _open(tmp_path) as (storage, profiles, service):
        await profiles.async_update_profile(
            profile_id=PROFILE, settings_patch={"session_length_cards": 12}
        )
        await service.async_apply(PROFILE, {"time": "short"})
        settings = await _settings(storage)
        assert settings["session_length_cards"] == 12
        assert settings["max_new_per_day_cards"] == 3


async def test_other_scheduler_settings_survive(tmp_path: Path) -> None:
    async with _open(tmp_path) as (storage, profiles, service):
        await profiles.async_update_profile(
            profile_id=PROFILE, settings_patch={"scheduler": {"active_days": [0, 1]}}
        )
        await service.async_apply(PROFILE, {"reminder_time": "morning"})
        scheduler = (await _settings(storage))["scheduler"]
        assert scheduler["active_days"] == [0, 1]
        assert scheduler["active_windows"] == [{"start": "07:00", "end": "12:00"}]


async def test_replace_only_accepts_settings_of_the_plan(tmp_path: Path) -> None:
    async with _open(tmp_path) as (storage, _profiles, service):
        before = await _settings(storage)
        with pytest.raises(OrientationValidationError):
            await service.async_apply(PROFILE, {"time": "short"}, replace=("daily_push_budget",))
        assert await _settings(storage) == before


async def test_exam_date_gives_a_pace_and_disappears_with_the_exam_goal(tmp_path: Path) -> None:
    async with _open(tmp_path) as (storage, _profiles, service):
        await storage.repositories.tracks.async_insert(
            TrackRecord(
                track_id="track-1",
                profile_id=PROFILE,
                name="Japanese",
                priority=1,
                settings={},
                created_at_utc=NOW.isoformat(),
                updated_at_utc=NOW.isoformat(),
            )
        )
        with pytest.raises(OrientationValidationError):
            await service.async_preview(PROFILE, {"goal": "exam", "exam_date": "2026-09-24"})

        result = await service.async_apply(
            PROFILE, {"goal": "exam", "exam_date": "2026-10-04", "time": "medium"}
        )
        assert result["exam"]["date"] == "2026-10-04"
        assert result["exam"]["days_remaining"] == 10
        assert result["exam"]["tracks"] == [
            {
                "track_id": "track-1",
                "name": "Japanese",
                "remaining_cards": 0,
                "required_new_per_day": 0,
                "allowed_new_per_day": 8,
                "feasible": True,
            }
        ]
        result = await service.async_apply(PROFILE, {"goal": "read"})
        assert result["exam"] is None
        assert "exam_date" not in (await _settings(storage))["learning_preferences"]


async def test_unreadable_stored_answers_count_as_not_answered(tmp_path: Path) -> None:
    async with _open(tmp_path) as (storage, _profiles, service):
        settings = await _settings(storage)
        settings[ORIENTATION_KEY] = {"answers": {"goal": "from-a-later-version"}}
        await storage.repositories.profiles.async_update(
            profile_id=PROFILE,
            name="Learner",
            timezone="Europe/Paris",
            status="active",
            settings=settings,
            updated_at_utc=NOW.isoformat(),
        )
        assert (await service.async_get(PROFILE))["stored"] is None


async def test_profile_editing_cannot_forge_the_stored_answers(tmp_path: Path) -> None:
    async with _open(tmp_path) as (_storage, profiles, _service):
        with pytest.raises(ProfileValidationError):
            await profiles.async_update_profile(
                profile_id=PROFILE, settings_patch={ORIENTATION_KEY: {}}
            )
        with pytest.raises(ProfileValidationError):
            await profiles.async_update_profile(
                profile_id=PROFILE,
                settings_patch={"learning_preferences": {"quiz_format": "oral"}},
            )


@pytest.mark.parametrize("reminder_time", ["morning", "day", "evening"])
@pytest.mark.parametrize(("amount", "total"), [("light", 1), ("regular", 3), ("sustained", 5)])
async def test_reminders_reach_a_track_that_has_no_count_of_its_own(
    tmp_path: Path, reminder_time: str, amount: str, total: int
) -> None:
    async with _open(tmp_path) as (storage, _profiles, service):
        for track_id, settings in (
            ("track-follows", {}),
            ("track-own", {"scheduler": {"learning_count": 0, "quiz_count": 0}}),
        ):
            await storage.repositories.tracks.async_insert(
                TrackRecord(
                    track_id=track_id,
                    profile_id=PROFILE,
                    name=track_id,
                    priority=1,
                    settings=settings,
                    created_at_utc=NOW.isoformat(),
                    updated_at_utc=NOW.isoformat(),
                )
            )
        await storage.repositories.notification_targets.async_insert(
            NotificationTargetRecord(
                target_id="target-1",
                profile_id=PROFILE,
                device_registry_id="device-1",
                platform="android",
                friendly_name="Phone",
                daily_push_budget=None,
                minimum_gap_seconds=None,
                maximum_notifications_per_hour=None,
                created_at_utc=NOW.isoformat(),
                updated_at_utc=NOW.isoformat(),
            )
        )
        scheduler = SchedulerService(
            storage.repositories.profiles,
            storage.repositories.tracks,
            storage.repositories.notification_targets,
            storage.repositories.scheduler,
            storage.repositories.settings,
            clock=_FixedClock(),
        )
        before = await scheduler.async_preview(profile_id=PROFILE, local_date=date(2026, 9, 24))
        assert before["allocation"]["requested_demand"] == 0

        await service.async_apply(
            PROFILE, {"reminder_time": reminder_time, "reminder_amount": amount}
        )
        after = await scheduler.async_preview(profile_id=PROFILE, local_date=date(2026, 9, 24))
        assert after["allocation"]["requested_demand"] == total
        assert after["allocation"]["allocated_demand"] == total
        assert {slot["track_id"] for slot in after["slots"]} == {"track-follows"}
