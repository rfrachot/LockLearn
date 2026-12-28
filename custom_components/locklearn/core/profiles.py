"""Profile domain service, presets, and Home Assistant user mapping."""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable, Iterable, Mapping
from copy import deepcopy
from datetime import date
from enum import StrEnum
from typing import Any
from uuid import uuid4
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from ..storage.repositories import ProfileMemberRecord, ProfileRecord, ProfilesRepository
from .clock import Clock, SystemClock
from .reading import READING_AIDS


class ProfilePreset(StrEnum):
    """Supported onboarding presets."""

    CHILD = "child"
    STANDARD = "standard"
    INTENSIVE = "intensive"
    CUSTOM = "custom"


class ProfileValidationError(ValueError):
    """Raised when profile creation input is invalid."""


_PRESET_DEFAULTS: dict[ProfilePreset, dict[str, Any]] = {
    ProfilePreset.CHILD: {
        "session_length_cards": 10,
        "max_new_per_day_cards": 3,
        "daily_push_budget": 3,
        "quiet_hours": {"start": "20:00", "end": "08:00"},
    },
    ProfilePreset.STANDARD: {
        "session_length_cards": 20,
        "max_new_per_day_cards": 8,
        "daily_push_budget": 6,
        "quiet_hours": {"start": "22:00", "end": "08:00"},
    },
    ProfilePreset.INTENSIVE: {
        "session_length_cards": 30,
        "max_new_per_day_cards": 15,
        "daily_push_budget": 8,
        "quiet_hours": {"start": "23:00", "end": "07:00"},
    },
    ProfilePreset.CUSTOM: {},
}

_PERSONAL_PROFILE_MARKER = "_locklearn_personal_profile"
_PRESET_DEFAULTS_VERSION = "_locklearn_preset_defaults_version"


def profile_preset_defaults(preset: ProfilePreset | str) -> dict[str, Any]:
    """Return a detached copy of the initial settings for a preset."""
    try:
        resolved = ProfilePreset(preset)
    except ValueError as err:
        raise ProfileValidationError(f"unsupported profile preset: {preset}") from err
    defaults = deepcopy(_PRESET_DEFAULTS[resolved])
    defaults[_PRESET_DEFAULTS_VERSION] = 1
    return defaults


def _validate_hhmm(value: Any, field: str) -> None:
    if not isinstance(value, str):
        raise ProfileValidationError(f"{field} must be HH:MM")
    parts = value.split(":")
    if len(parts) != 2 or not all(part.isdigit() for part in parts):
        raise ProfileValidationError(f"{field} must be HH:MM")
    hour, minute = (int(part) for part in parts)
    if not 0 <= hour <= 23 or not 0 <= minute <= 59:
        raise ProfileValidationError(f"{field} must be HH:MM")


_LEARNING_PREFERENCE_CHOICES = {
    "guided_drawing": ("available", "featured"),
    "games_on_home": ("featured", "listed", "hidden"),
    "quiz_format": ("mixed", "mcq", "free_text"),
    "reading_aid": READING_AIDS,
}


def _validate_learning_preferences(preferences: Any) -> None:
    """Validate the preferences that a learning orientation may prefill."""
    if preferences is None:
        return
    if not isinstance(preferences, Mapping):
        raise ProfileValidationError("learning_preferences must be an object")
    for key, choices in _LEARNING_PREFERENCE_CHOICES.items():
        if key in preferences and preferences[key] not in choices:
            raise ProfileValidationError(f"learning_preferences.{key} is not supported")
    if not isinstance(preferences.get("writing_cards", False), bool):
        raise ProfileValidationError("learning_preferences.writing_cards must be a boolean")
    notice = preferences.get("session_notice_minutes", 1)
    if isinstance(notice, bool) or not isinstance(notice, int) or notice < 1:
        raise ProfileValidationError(
            "learning_preferences.session_notice_minutes must be an integer >= 1"
        )
    exam_date = preferences.get("exam_date")
    if exam_date is not None:
        try:
            date.fromisoformat(exam_date)
        except (TypeError, ValueError) as err:
            raise ProfileValidationError("learning_preferences.exam_date must be a date") from err


def _validate_profile_settings(settings: Mapping[str, Any]) -> None:
    """Validate user-editable V1 Profile settings at the backend boundary."""
    for key, minimum in (
        ("session_length_cards", 1),
        ("max_new_per_day_cards", 0),
        ("daily_push_budget", 0),
    ):
        if key not in settings:
            continue
        value = settings[key]
        if isinstance(value, bool) or not isinstance(value, int) or value < minimum:
            raise ProfileValidationError(f"{key} must be an integer >= {minimum}")

    quiet = settings.get("quiet_hours")
    if quiet is not None:
        if not isinstance(quiet, Mapping):
            raise ProfileValidationError("quiet_hours must be an object")
        if set(quiet) - {"start", "end"}:
            raise ProfileValidationError("quiet_hours contains unsupported keys")
        for key in ("start", "end"):
            _validate_hhmm(quiet.get(key), f"quiet_hours.{key}")

    _validate_learning_preferences(settings.get("learning_preferences"))

    scheduler = settings.get("scheduler")
    if scheduler is None:
        return
    if not isinstance(scheduler, Mapping):
        raise ProfileValidationError("scheduler must be an object")
    for key in ("default_learning_count", "default_quiz_count"):
        value = scheduler.get(key, 0)
        if isinstance(value, bool) or not isinstance(value, int) or value < 0:
            raise ProfileValidationError(f"scheduler.{key} must be an integer >= 0")
    active_windows = scheduler.get("active_windows")
    if active_windows is None:
        return
    if not isinstance(active_windows, (list, tuple)) or not active_windows:
        raise ProfileValidationError("scheduler.active_windows must be a non-empty list")
    for index, window in enumerate(active_windows):
        if not isinstance(window, Mapping):
            raise ProfileValidationError(f"scheduler.active_windows[{index}] must be an object")
        start_value = window.get("start")
        end_value = window.get("end")
        _validate_hhmm(start_value, f"scheduler.active_windows[{index}].start")
        _validate_hhmm(end_value, f"scheduler.active_windows[{index}].end")
        if start_value == end_value:
            raise ProfileValidationError(
                f"scheduler.active_windows[{index}] start and end must differ"
            )


class ProfileService:
    """Create learner profiles without conflating them with HA accounts."""

    def __init__(
        self,
        repository: ProfilesRepository,
        *,
        clock: Clock | None = None,
        id_factory: Callable[[], str] | None = None,
        permanent_delete_cleanup: Callable[[str], Awaitable[None]] | None = None,
    ) -> None:
        self._repository = repository
        self._clock = clock or SystemClock()
        self._id_factory = id_factory or (lambda: str(uuid4()))
        self._permanent_delete_cleanup = permanent_delete_cleanup
        self._personal_profile_lock = asyncio.Lock()

    async def async_create_profile(
        self,
        *,
        name: str,
        preset: ProfilePreset | str,
        timezone: str,
        owner_ha_user_ids: Iterable[str],
        settings_override: Mapping[str, Any] | None = None,
        personal_profile: bool = False,
    ) -> dict[str, Any]:
        """Create a profile and its initial owners atomically."""
        normalized_name = name.strip()
        if not normalized_name:
            raise ProfileValidationError("profile name must not be empty")

        normalized_timezone = timezone.strip()
        try:
            ZoneInfo(normalized_timezone)
        except (ValueError, ZoneInfoNotFoundError) as err:
            raise ProfileValidationError(f"invalid timezone: {timezone}") from err

        owners = tuple(
            dict.fromkeys(user_id.strip() for user_id in owner_ha_user_ids if user_id.strip())
        )
        if not owners:
            raise ProfileValidationError("a profile must start with at least one owner")
        if personal_profile and len(owners) != 1:
            raise ProfileValidationError("a personal profile must have exactly one initial owner")

        try:
            resolved_preset = ProfilePreset(preset)
        except ValueError as err:
            raise ProfileValidationError(f"unsupported profile preset: {preset}") from err

        settings = profile_preset_defaults(resolved_preset)
        if settings_override:
            if any(key.startswith("_locklearn_") for key in settings_override):
                raise ProfileValidationError("settings_override contains a reserved key")
            settings.update(dict(settings_override))
        if personal_profile:
            settings[_PERSONAL_PROFILE_MARKER] = True
        _validate_profile_settings(settings)

        now = self._clock.now().isoformat()
        profile = ProfileRecord(
            profile_id=self._id_factory(),
            name=normalized_name,
            preset=resolved_preset.value,
            timezone=normalized_timezone,
            settings=settings,
            created_at_utc=now,
            updated_at_utc=now,
        )
        members = tuple(
            ProfileMemberRecord(
                profile_id=profile.profile_id,
                ha_user_id=user_id,
                role="owner",
                created_at_utc=now,
            )
            for user_id in owners
        )
        await self._repository.async_insert_with_members(profile, members)
        created = await self._repository.async_get(profile.profile_id)
        if created is None:
            raise RuntimeError("created profile could not be reloaded")
        return created

    async def async_update_profile(
        self,
        *,
        profile_id: str,
        name: str | None = None,
        timezone: str | None = None,
        status: str | None = None,
        settings_patch: Mapping[str, Any] | None = None,
    ) -> dict[str, Any]:
        """Update mutable Profile fields without changing Profile identity."""
        current = await self._repository.async_get(profile_id)
        if current is None:
            raise ProfileValidationError("profile does not exist")

        next_name = str(current["name"]) if name is None else name.strip()
        if not next_name:
            raise ProfileValidationError("profile name must not be empty")

        next_timezone = str(current["timezone"]) if timezone is None else timezone.strip()
        try:
            ZoneInfo(next_timezone)
        except (ValueError, ZoneInfoNotFoundError) as err:
            raise ProfileValidationError(f"invalid timezone: {next_timezone}") from err

        next_status = str(current["status"]) if status is None else status
        if next_status not in {"active", "archived"}:
            raise ProfileValidationError("invalid profile status")

        settings = dict(current["settings"])
        if settings_patch:
            if any(key.startswith("_locklearn_") for key in settings_patch):
                raise ProfileValidationError("settings_patch contains a reserved key")
            settings.update(dict(settings_patch))
        _validate_profile_settings(settings)

        updated = await self._repository.async_update(
            profile_id=profile_id,
            name=next_name,
            timezone=next_timezone,
            status=next_status,
            settings=settings,
            updated_at_utc=self._clock.now().isoformat(),
        )
        if not updated:
            raise ProfileValidationError("profile does not exist")
        result = await self._repository.async_get(profile_id)
        if result is None:
            raise RuntimeError("updated profile could not be reloaded")
        return result

    async def async_archive_profile(self, profile_id: str) -> bool:
        """Archive one Profile while preserving history and statistics."""
        return await self._repository.async_archive(
            profile_id,
            updated_at_utc=self._clock.now().isoformat(),
        )

    async def async_delete_profile(
        self,
        profile_id: str,
        *,
        confirmation: str,
    ) -> bool:
        """Permanently delete one Profile after strong backend confirmation."""
        current = await self._repository.async_get(profile_id)
        if current is None:
            return False
        expected = f"DELETE {profile_id}"
        if confirmation != expected:
            raise ProfileValidationError(
                f"permanent deletion requires exact confirmation: {expected}"
            )
        deleted = await self._repository.async_delete(profile_id)
        if deleted and self._permanent_delete_cleanup is not None:
            await self._permanent_delete_cleanup(profile_id)
        return deleted

    async def async_ensure_personal_profile(
        self,
        *,
        ha_user_id: str,
        name: str,
        timezone: str,
        preset: ProfilePreset | str = ProfilePreset.STANDARD,
    ) -> dict[str, Any]:
        """Return or create the onboarding personal profile for one HA user."""
        normalized_user_id = ha_user_id.strip()
        if not normalized_user_id:
            raise ProfileValidationError("ha_user_id must not be empty")

        async with self._personal_profile_lock:
            existing = await self._repository.async_list_for_ha_user(normalized_user_id)
            for profile in existing:
                if (
                    profile["role"] == "owner"
                    and profile["settings"].get(_PERSONAL_PROFILE_MARKER) is True
                ):
                    return profile

            created = await self.async_create_profile(
                name=name,
                preset=preset,
                timezone=timezone,
                owner_ha_user_ids=(normalized_user_id,),
                personal_profile=True,
            )
            created["role"] = "owner"
            return created
