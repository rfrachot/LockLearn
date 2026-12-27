"""Learning orientation: indirect questions mapped to settings (ADR-0062).

``plan_settings`` is pure: the same answers and the same table version always
give the same settings. It only ever produces preferences. No pedagogical rule
and no permission can be reached from here.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from copy import deepcopy
from dataclasses import dataclass
from datetime import date
from math import ceil
from typing import Any
from zoneinfo import ZoneInfo

from ..storage.repositories import ProfilesRepository, TracksRepository
from .clock import Clock, SystemClock
from .profiles import (
    ProfilePreset,
    ProfileValidationError,
    _validate_profile_settings,
    profile_preset_defaults,
)

ORIENTATION_TABLE_VERSION = 1
ORIENTATION_KEY = "_locklearn_orientation"


class OrientationValidationError(ValueError):
    """Raised when questionnaire answers are not acceptable."""


@dataclass(frozen=True, slots=True)
class Question:
    """One question and its stable answer identifiers."""

    question_id: str
    options: tuple[str, ...]
    #: Asked only when this other question has one of these answers.
    only_if: tuple[str, tuple[str, ...]] | None = None
    kind: str = "choice"

    def as_dict(self) -> dict[str, Any]:
        """Return the API representation; wording lives in the frontend catalog."""
        return {
            "id": self.question_id,
            "kind": self.kind,
            "options": list(self.options),
            "only_if": (
                None
                if self.only_if is None
                else {"question": self.only_if[0], "answers": list(self.only_if[1])}
            ),
        }


_LEVEL = Question("level", ("beginner", "basics", "comfortable"))
_TIME = Question("time", ("short", "medium", "long"))
_PLAY = Question("play", ("yes", "sometimes", "no"))

_ADULT_QUESTIONS = (
    Question("goal", ("read", "write", "exam", "explore")),
    Question("exam_date", (), only_if=("goal", ("exam",)), kind="date"),
    _TIME,
    _PLAY,
    _LEVEL,
    Question("answer_mode", ("choose", "type", "mix")),
    Question("reminder_time", ("morning", "day", "evening", "never")),
    Question(
        "reminder_amount",
        ("light", "regular", "sustained"),
        only_if=("reminder_time", ("morning", "day", "evening")),
    ),
)
# Reminders are an adult's decision, so a child is not asked about them.
_CHILD_QUESTIONS = (Question("goal", ("read", "write", "explore")), _TIME, _PLAY, _LEVEL)

_ORIENTATIONS = {
    "read": "reading_first",
    "write": "reading_and_writing",
    "exam": "exam_preparation",
    "explore": "discovery",
}
_ADULT_NOTICE_MINUTES = {"short": 20, "medium": 30, "long": 45}
_CHILD_NOTICE_MINUTES = 15
_SHORT_PACE = (10, 3)
_CHILD_SHORT_PACE = (5, 2)
_GAMES_ON_HOME = {"yes": "featured", "sometimes": "listed", "no": "hidden"}
_QUIZ_FORMATS = {"choose": "mcq", "type": "free_text", "mix": "mixed"}
_REMINDER_HOURS = {
    # answer: (active window, quiet hours)
    "morning": (("07:00", "12:00"), ("21:00", "07:00")),
    "day": (("09:00", "18:00"), ("21:00", "08:00")),
    "evening": (("17:00", "22:00"), ("22:00", "08:00")),
}
# The scheduler sends at most one reminder an hour: every amount fits five hours.
_REMINDERS_PER_DAY = {"light": 1, "regular": 3, "sustained": 5}

# Stored now, read by screens that a later UX-R package adds. The interface
# says so instead of promising an effect that does not exist yet.
SETTINGS_NOT_USED_YET = frozenset(
    {
        "learning_preferences.writing_cards",
        "learning_preferences.guided_drawing",
        "learning_preferences.games_on_home",
        "learning_preferences.session_notice_minutes",
    }
)


@dataclass(frozen=True, slots=True)
class PlannedSetting:
    """One setting chosen by the table; ``None`` means "no value"."""

    key: str
    value: Any
    because: str


def questions_for(*, child: bool) -> tuple[Question, ...]:
    """Return the ordered questions for one kind of Profile."""
    return _CHILD_QUESTIONS if child else _ADULT_QUESTIONS


def normalize_answers(raw: Mapping[str, Any], *, child: bool) -> dict[str, str]:
    """Validate answers; drop skipped questions and those that do not apply."""
    questions = {question.question_id: question for question in questions_for(child=child)}
    unknown = set(raw) - set(questions)
    if unknown:
        raise OrientationValidationError(f"unknown questions: {sorted(unknown)}")
    answers: dict[str, str] = {}
    for question_id, question in questions.items():
        value = raw.get(question_id)
        if value is None:
            continue
        if question.only_if is not None:
            other, expected = question.only_if
            if answers.get(other, raw.get(other)) not in expected:
                continue
        if not isinstance(value, str):
            raise OrientationValidationError(f"{question_id} must be a string")
        if question.kind == "date":
            try:
                value = date.fromisoformat(value).isoformat()
            except ValueError as err:
                raise OrientationValidationError(f"{question_id} must be a date") from err
        elif value not in question.options:
            raise OrientationValidationError(f"unsupported answer for {question_id}")
        answers[question_id] = value
    return answers


def orientation_for(answers: Mapping[str, str]) -> str | None:
    """Return the orientation, or None when the goal was skipped."""
    goal = answers.get("goal")
    return None if goal is None else _ORIENTATIONS[goal]


def plan_settings(answers: Mapping[str, str], *, child: bool) -> tuple[PlannedSetting, ...]:
    """Map normalized answers to settings. A skipped question plans nothing."""
    planned: list[PlannedSetting] = []

    def plan(key: str, value: Any, because: str) -> None:
        planned.append(PlannedSetting(key, value, because))

    goal = answers.get("goal")
    if goal is not None:
        plan("learning_preferences.writing_cards", goal == "write", "goal")
        plan(
            "learning_preferences.guided_drawing",
            "featured" if goal in {"write", "explore"} else "available",
            "goal",
        )
        exam_date = answers.get("exam_date")
        plan(
            "learning_preferences.exam_date",
            exam_date,
            "goal" if exam_date is None else "exam_date",
        )

    time = answers.get("time")
    if time is not None:
        cards, new_cards = _pace(time, goal=goal, child=child)
        plan("max_new_per_day_cards", new_cards, "time")
        plan("session_length_cards", cards, "time")
        plan(
            "learning_preferences.session_notice_minutes",
            _CHILD_NOTICE_MINUTES if child else _ADULT_NOTICE_MINUTES[time],
            "time",
        )

    play = answers.get("play")
    if play is not None:
        plan("learning_preferences.games_on_home", _GAMES_ON_HOME[play], "play")

    answer_mode = answers.get("answer_mode")
    if answer_mode is not None:
        plan("learning_preferences.quiz_format", _QUIZ_FORMATS[answer_mode], "answer_mode")

    reminder_time = answers.get("reminder_time")
    if reminder_time is not None:
        amount = 0
        if reminder_time != "never":
            amount = _REMINDERS_PER_DAY[answers.get("reminder_amount", "regular")]
        because = "reminder_amount" if "reminder_amount" in answers else "reminder_time"
        plan("daily_push_budget", amount, because)
        plan("scheduler.default_learning_count", amount // 2, because)
        plan("scheduler.default_quiz_count", amount - amount // 2, because)
        if reminder_time != "never":
            window, quiet = _REMINDER_HOURS[reminder_time]
            plan(
                "scheduler.active_windows",
                [{"start": window[0], "end": window[1]}],
                "reminder_time",
            )
            plan("quiet_hours", {"start": quiet[0], "end": quiet[1]}, "reminder_time")
    return tuple(planned)


def _pace(time: str, *, goal: str | None, child: bool) -> tuple[int, int]:
    """Return (cards per session, new cards per day)."""
    if child:
        if time == "short":
            return _CHILD_SHORT_PACE
        preset = ProfilePreset.CHILD
    elif time == "short":
        return _SHORT_PACE
    elif time == "long" and goal == "exam":
        preset = ProfilePreset.INTENSIVE
    else:
        preset = ProfilePreset.STANDARD
    defaults = profile_preset_defaults(preset)
    return int(defaults["session_length_cards"]), int(defaults["max_new_per_day_cards"])


def _read(settings: Mapping[str, Any], key: str) -> Any:
    group, _, name = key.rpartition(".")
    if not group:
        return settings.get(name)
    nested = settings.get(group)
    return nested.get(name) if isinstance(nested, Mapping) else None


def _write(settings: dict[str, Any], key: str, value: Any) -> None:
    group, _, name = key.rpartition(".")
    if group:
        nested = settings.get(group)
        target = dict(nested) if isinstance(nested, Mapping) else {}
        settings[group] = target
    else:
        target = settings
    if value is None:
        target.pop(name, None)
    else:
        target[name] = deepcopy(value)


def _stored(settings: Mapping[str, Any], *, child: bool) -> dict[str, Any] | None:
    """Return the stored questionnaire, ignoring one that cannot be read."""
    raw = settings.get(ORIENTATION_KEY)
    if not isinstance(raw, Mapping) or not isinstance(raw.get("answers"), Mapping):
        return None
    try:
        answers = normalize_answers(raw["answers"], child=child)
    except OrientationValidationError:
        return None
    applied = raw.get("applied")
    version = raw.get("table_version")
    return {
        "answers": answers,
        "orientation": orientation_for(answers),
        "table_version": version if isinstance(version, int) else 0,
        "answered_at_utc": str(raw.get("answered_at_utc") or ""),
        "applied": dict(applied) if isinstance(applied, Mapping) else {},
    }


def _status(
    settings: Mapping[str, Any],
    item: PlannedSetting,
    *,
    applied: Mapping[str, Any],
    preset_defaults: Mapping[str, Any],
) -> str:
    """Tell whether a planned value applies or would replace a manual choice."""
    current = _read(settings, item.key)
    if current == item.value:
        return "unchanged"
    if current is None:
        return "apply"
    untouched = applied[item.key] if item.key in applied else _read(preset_defaults, item.key)
    return "apply" if current == untouched else "kept"


class OrientationService:
    """Read, preview and apply the questionnaire of one Profile."""

    def __init__(
        self,
        profiles: ProfilesRepository,
        tracks: TracksRepository,
        *,
        clock: Clock | None = None,
    ) -> None:
        self._profiles = profiles
        self._tracks = tracks
        self._clock = clock or SystemClock()

    async def async_get(self, profile_id: str) -> dict[str, Any]:
        """Return the questions, the stored answers and their present effect."""
        profile = await self._async_profile(profile_id)
        child = _is_child(profile)
        settings = profile["settings"]
        stored = _stored(settings, child=child)
        result: dict[str, Any] = {
            "child": child,
            "table_version": ORIENTATION_TABLE_VERSION,
            "questions": [question.as_dict() for question in questions_for(child=child)],
            "stored": None,
            "settings": [],
            "exam": await self._async_exam(profile),
        }
        if stored is not None:
            result["settings"] = self._lines(profile, stored["answers"], stored)
            result["stored"] = {key: value for key, value in stored.items() if key != "applied"} | {
                "update_available": stored["table_version"] < ORIENTATION_TABLE_VERSION
            }
        return result

    async def async_preview(self, profile_id: str, answers: Mapping[str, Any]) -> dict[str, Any]:
        """Explain what these answers would change, without changing anything."""
        profile = await self._async_profile(profile_id)
        normalized = self._answers(profile, answers)
        stored = _stored(profile["settings"], child=_is_child(profile))
        return {
            "answers": normalized,
            "orientation": orientation_for(normalized),
            "settings": self._lines(profile, normalized, stored),
            "suggest_level_test": normalized.get("level") in {"basics", "comfortable"},
        }

    async def async_apply(
        self,
        profile_id: str,
        answers: Mapping[str, Any],
        *,
        replace: Iterable[str] = (),
    ) -> dict[str, Any]:
        """Store the answers and apply their settings.

        A setting changed by hand is kept unless its key is in ``replace``.
        Progress, review history and card state are never touched.
        """
        profile = await self._async_profile(profile_id)
        child = _is_child(profile)
        normalized = self._answers(profile, answers)
        settings = deepcopy(dict(profile["settings"]))
        stored = _stored(settings, child=child)
        applied = {} if stored is None else dict(stored["applied"])
        replaced = frozenset(replace)
        planned = plan_settings(normalized, child=child)
        unknown = replaced - {item.key for item in planned}
        if unknown:
            raise OrientationValidationError(f"settings not in this plan: {sorted(unknown)}")

        defaults = profile_preset_defaults(str(profile["preset"]))
        for item in planned:
            status = _status(settings, item, applied=applied, preset_defaults=defaults)
            if status == "kept" and item.key not in replaced:
                continue
            _write(settings, item.key, item.value)
            applied[item.key] = deepcopy(item.value)

        now = self._clock.now().isoformat()
        settings[ORIENTATION_KEY] = {
            "answers": normalized,
            "orientation": orientation_for(normalized),
            "table_version": ORIENTATION_TABLE_VERSION,
            "answered_at_utc": now,
            "applied": applied,
        }
        try:
            _validate_profile_settings(settings)
        except ProfileValidationError as err:
            raise OrientationValidationError(str(err)) from err
        updated = await self._profiles.async_update(
            profile_id=profile_id,
            name=str(profile["name"]),
            timezone=str(profile["timezone"]),
            status=str(profile["status"]),
            settings=settings,
            updated_at_utc=now,
        )
        if not updated:
            raise OrientationValidationError("profile does not exist")
        return await self.async_get(profile_id)

    async def _async_profile(self, profile_id: str) -> dict[str, Any]:
        profile = await self._profiles.async_get(profile_id)
        if profile is None:
            raise OrientationValidationError("profile does not exist")
        return profile

    def _today(self, profile: Mapping[str, Any]) -> date:
        return self._clock.now().astimezone(ZoneInfo(str(profile["timezone"]))).date()

    def _answers(self, profile: Mapping[str, Any], raw: Mapping[str, Any]) -> dict[str, str]:
        child = _is_child(profile)
        answers = normalize_answers(raw, child=child)
        exam_date = answers.get("exam_date")
        if exam_date is not None and date.fromisoformat(exam_date) <= self._today(profile):
            stored = _stored(profile["settings"], child=child)
            # Changing another answer after the exam must stay possible.
            if stored is None or stored["answers"].get("exam_date") != exam_date:
                raise OrientationValidationError("exam_date must be in the future")
        return answers

    @staticmethod
    def _lines(
        profile: Mapping[str, Any],
        answers: Mapping[str, str],
        stored: Mapping[str, Any] | None,
    ) -> list[dict[str, Any]]:
        settings = profile["settings"]
        defaults = profile_preset_defaults(str(profile["preset"]))
        applied = {} if stored is None else stored["applied"]
        lines = []
        for item in plan_settings(answers, child=_is_child(profile)):
            current = _read(settings, item.key)
            if current is None and item.value is None:
                continue
            lines.append(
                {
                    "key": item.key,
                    "value": item.value,
                    "current": current,
                    "because": item.because,
                    "status": _status(settings, item, applied=applied, preset_defaults=defaults),
                    "used_now": item.key not in SETTINGS_NOT_USED_YET,
                }
            )
        return lines

    async def _async_exam(self, profile: Mapping[str, Any]) -> dict[str, Any] | None:
        """Return the pace each active Track needs to be ready for the exam."""
        exam_date = profile_exam_date(profile["settings"])
        if exam_date is None:
            return None
        days = (exam_date - self._today(profile)).days
        if days <= 0:
            return {"date": exam_date.isoformat(), "days_remaining": 0, "tracks": []}
        now_utc = self._clock.now().isoformat()
        tracks = []
        for track in await self._tracks.async_list_for_profile(str(profile["profile_id"])):
            if track["status"] != "active":
                continue
            snapshot = await self._tracks.async_planning_snapshot(
                track_id=str(track["track_id"]),
                now_utc=now_utc,
            )
            plan = track["settings"].get("learning_plan")
            plan = plan if isinstance(plan, Mapping) else {}
            if plan.get("target_date") is not None:
                # This Track follows its own date; its plan screen shows the pace.
                continue
            target = ceil(snapshot["selected_cards"] * float(plan.get("target_coverage", 1.0)))
            remaining = max(0, target - snapshot["introduced_cards"])
            allowed = int(
                plan.get(
                    "max_new_per_day_cards",
                    profile["settings"].get("max_new_per_day_cards", 0),
                )
            )
            required = ceil(remaining / days)
            tracks.append(
                {
                    "track_id": track["track_id"],
                    "name": track["name"],
                    "remaining_cards": remaining,
                    "required_new_per_day": required,
                    "allowed_new_per_day": allowed,
                    "feasible": required <= allowed,
                }
            )
        return {"date": exam_date.isoformat(), "days_remaining": days, "tracks": tracks}


def profile_exam_date(settings: Mapping[str, Any]) -> date | None:
    """Return the exam date chosen for the Profile, if any."""
    raw = _read(settings, "learning_preferences.exam_date")
    if not isinstance(raw, str):
        return None
    try:
        return date.fromisoformat(raw)
    except ValueError:
        return None


def _is_child(profile: Mapping[str, Any]) -> bool:
    return str(profile["preset"]) == ProfilePreset.CHILD.value
