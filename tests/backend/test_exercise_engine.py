"""The exercise engine on its own: draw, calculation, typing, grading (ADR-0071, ADR-0072)."""

from __future__ import annotations

import copy
import json
import re
from datetime import UTC, datetime
from decimal import Decimal
from pathlib import Path
from typing import Any

import pytest

from custom_components.locklearn.core.exercises import (
    ExerciseCheckError,
    ExerciseModelError,
    Verdict,
    check_model,
    draw_exercise,
    grade_exercise,
    parse_model,
    parse_model_json,
)
from custom_components.locklearn.core.exercises.draw import draw_document, load_draw
from custom_components.locklearn.core.exercises.grading import verdict_for
from custom_components.locklearn.core.exercises.numbers import parse_typed_number
from custom_components.locklearn.core.learning import LearningStateMachine
from custom_components.locklearn.core.partial_credit import apply_partial_credit, exercise_decision
from custom_components.locklearn.core.review_policy import ReviewPolicyV1
from custom_components.locklearn.core.signals import SignalPolicy, SignalQuality

ROOT = Path(__file__).resolve().parents[2]
FORMAT_DOCUMENT = ROOT / "docs" / "data" / "EXERCISE_MODEL.md"
SEED = "00" * 16
GOLDEN = {"price": "300", "count": "2", "rate": "10"}


def _example() -> dict[str, Any]:
    text = FORMAT_DOCUMENT.read_text(encoding="utf-8")
    raw: dict[str, Any] = json.loads(re.findall(r"```json\n(.*?)```", text, re.S)[-1])
    return raw


def _draw(raw: dict[str, Any] | None = None, *, seed: str = SEED, language: str = "fr") -> Any:
    model = parse_model(raw or _example())
    return model, draw_exercise(model, seed=seed, exercise_id="test", language=language)


def _statuses(model: Any, draw: Any, answers: dict[str, Any]) -> tuple[list[str], Verdict]:
    grade = grade_exercise(model, draw, answers, language="en")
    return [item.status.value for item in grade.fields], grade.verdict


def test_the_example_of_the_format_document_passes_the_build_checks() -> None:
    report = check_model(parse_model(_example()), exercise_id="test")
    assert report.different_draws > 500
    assert report.warnings == ()


def test_a_seed_always_gives_the_same_draw_and_another_seed_another() -> None:
    model, first = _draw()
    again = _draw()[1]
    assert draw_document(first) == draw_document(again)
    assert load_draw(first.seed, draw_document(first)) == first
    others = {
        draw_exercise(model, seed=f"{n:032x}", exercise_id="test", language="fr").fingerprint
        for n in range(20)
    }
    assert len(others) > 15


def test_the_draw_algorithm_is_a_contract() -> None:
    """These values may only change together with GENERATOR_VERSION."""
    values = _draw()[1].values
    assert {name: str(values[name]) for name in ("price", "count", "rate")} == GOLDEN


def test_statement_and_fields_hold_no_answer() -> None:
    _model, draw = _draw()
    for field in draw.fields:
        assert set(field) <= {"id", "type", "label", "places", "unit"}
    shown = json.dumps([draw.statement, draw.fields])
    assert "ref" not in shown
    assert "expect" not in shown


@pytest.mark.parametrize(
    ("typed", "language", "expected"),
    [
        ("1234,5", "fr", "1234.5"),
        ("1 234,5", "fr", "1234.5"),
        ("1\u202f234,50", "fr", "1234.50"),
        ("1234.5", "fr", "1234.5"),
        ("1,234.5", "en", "1234.5"),
        ("-3", "en", "-3"),
        ("\u22123", "fr", "-3"),
        ("abc", "fr", None),
        ("1e5", "en", None),
        ("NaN", "en", None),
        ("9" * 200, "en", None),
        ("2+2", "en", None),
    ],
)
def test_numbers_are_read_as_people_type_them(
    typed: str, language: str, expected: str | None
) -> None:
    value = parse_typed_number(typed, language=language)
    assert value == (None if expected is None else Decimal(expected))


def test_an_error_is_counted_once() -> None:
    model, draw = _draw()
    values = draw.values
    gross, rate = values["gross"], values["rate"]
    wrong = gross + 100
    discount = wrong * rate / 100
    assert _statuses(
        model, draw, {"gross": str(wrong), "discount": str(discount), "net": str(wrong - discount)}
    )[0] == ["wrong", "carried", "carried"]

    # The Pack changed since the draw: nothing is computed again.
    grade = grade_exercise(
        model,
        draw,
        {"gross": str(wrong), "discount": str(discount), "net": str(wrong - discount)},
        language="en",
        follow_errors=False,
    )
    assert [item.status.value for item in grade.fields] == ["wrong", "wrong", "wrong"]


def test_known_mistakes_blanks_and_zeros() -> None:
    model, draw = _draw()
    right = {name: str(draw.values[name]) for name in ("gross", "discount", "net")}
    assert _statuses(model, draw, right) == (["correct"] * 3, Verdict.SUCCESS)
    mistaken = grade_exercise(
        model, draw, {**right, "discount": str(draw.values["one_only"])}, language="en"
    )
    assert mistaken.fields[1].status.value == "known_mistake"
    assert "une seule pièce" in str(mistaken.fields[1].message)
    assert _statuses(model, draw, {}) == (["blank"] * 3, Verdict.IDK)
    zeros = dict.fromkeys(right, "0")
    assert _statuses(model, draw, zeros) == (["wrong"] * 3, Verdict.FAILURE)
    statuses, verdict = _statuses(model, draw, {**right, "net": "about ten"})
    assert (statuses[2], verdict) == ("unrecognized", Verdict.UNRECOGNIZED)


@pytest.mark.parametrize("answer", [5, None, [], {"value": "1"}, True, "x" * 5000])
def test_an_answer_of_any_shape_never_breaks_the_grading(answer: Any) -> None:
    model, draw = _draw()
    grade = grade_exercise(model, draw, {"gross": answer}, language="fr")
    assert grade.verdict is not Verdict.SUCCESS


def _with(change: Any) -> dict[str, Any]:
    raw = copy.deepcopy(_example())
    change(raw)
    return raw


def _deep() -> dict[str, Any]:
    node: dict[str, Any] = {"num": "1"}
    for _level in range(200):
        node = {"op": "neg", "args": [node]}
    return node


HOSTILE = {
    "unknown key": lambda raw: raw.update(script="x"),
    "unknown operator": lambda raw: raw["steps"].append(
        {"id": "z", "expr": {"op": "eval", "args": [{"num": "1"}]}}
    ),
    "text formula": lambda raw: raw["steps"].append({"id": "z", "expr": "price * count"}),
    "JSON number": lambda raw: raw["variables"]["price"].update(min=40),
    "unknown name": lambda raw: raw["steps"].append({"id": "z", "expr": {"ref": "secret"}}),
    "deep tree": lambda raw: raw["steps"].append({"id": "z", "expr": _deep()}),
    "too many steps": lambda raw: raw["steps"].extend(
        {"id": f"s{n}", "expr": {"num": "1"}} for n in range(5000)
    ),
    "huge range": lambda raw: raw["variables"]["price"].update(min="0", max="1e30", step="1e-9"),
    "zero step": lambda raw: raw["variables"]["price"].update(step="0"),
    "HTML block": lambda raw: raw["statement"].append({"type": "html", "html": "<script>"}),
    "web address": lambda raw: raw["statement"].append(
        {"type": "image", "url": "https://example.invalid/x.png", "alt": "x"}
    ),
    "answer in the statement": lambda raw: raw["statement"][0]["children"].append(
        {"type": "value", "ref": "net", "format": "number", "places": 2}
    ),
    "no field": lambda raw: raw.update(fields=[]),
    "unknown format": lambda raw: raw.update(format=2),
}


@pytest.mark.parametrize("change", HOSTILE.values(), ids=HOSTILE.keys())
def test_a_hostile_model_is_refused(change: Any) -> None:
    with pytest.raises(ExerciseModelError):
        parse_model(_with(change))


def test_an_oversized_document_is_refused() -> None:
    raw = _example()
    raw["hints"] = [{"type": "paragraph", "children": [{"type": "text", "text": "x" * 2_000_000}]}]
    with pytest.raises(ExerciseModelError):
        parse_model_json(json.dumps(raw))
    with pytest.raises(ExerciseModelError):
        parse_model_json("[" * 100_000)


def test_the_build_refuses_a_faulty_draw() -> None:
    def division(raw: dict[str, Any]) -> None:
        raw["variables"]["count"] = {"type": "range", "min": "0", "max": "3", "step": "1"}
        raw["steps"].append(
            {"id": "z", "expr": {"op": "div", "args": [{"num": "1"}, {"ref": "count"}]}}
        )

    def impossible(raw: dict[str, Any]) -> None:
        raw["constraints"] = [{"op": "lt", "args": [{"ref": "price"}, {"num": "0"}]}]

    for change in (division, impossible):
        with pytest.raises(ExerciseCheckError):
            check_model(parse_model(_with(change)), exercise_id="test")


@pytest.mark.parametrize(
    ("score", "keys_right", "verdict"),
    [
        ("1", True, Verdict.SUCCESS),
        ("0.8", True, Verdict.HOLD),
        ("0.8", False, Verdict.RELEARN),
        ("0.79", True, Verdict.RELEARN),
        ("0.5", True, Verdict.RELEARN),
        ("0.49", True, Verdict.FAILURE),
    ],
)
def test_partial_credit_thresholds(score: str, keys_right: bool, verdict: Verdict) -> None:
    assert verdict_for(Decimal(score), keys_right=keys_right) is verdict


class _Clock:
    def now(self) -> datetime:
        return datetime(2026, 12, 28, 9, tzinfo=UTC)


def _move(state: str, verdict: Verdict, **extra: Any) -> dict[str, Any]:
    clock = _Clock()
    policy = ReviewPolicyV1(clock=clock)
    before = {
        "state": state,
        "mastery": 0.5,
        "box": 5 if state in {"review", "leech"} else 0,
        "seen_count": 6,
        "verified_correct_count": 3,
        "verified_wrong_count": 1,
        "self_known_count": 0,
        "self_review_count": 0,
        "first_seen_at_utc": "2026-11-01T09:00:00+00:00",
        "last_seen_at_utc": "2026-12-01T09:00:00+00:00",
        "last_verified_at_utc": "2026-12-01T09:00:00+00:00",
        "last_result": "correct",
        "next_due_at_utc": "2026-12-28T08:00:00+00:00",
        "streak_correct": 0,
        "leech_score": 0.0,
        "difficulty_factor": 1.0,
        "verified_success_since_box": 0,
        "user_state": "active",
        "suspend_until_utc": None,
        "card_key": "card",
        "profile_id": "profile",
        "track_id": "track",
        **extra,
    }
    return apply_partial_credit(
        before,
        verdict=verdict,
        decision=exercise_decision(verdict, written=True, hint_used=False),
        hint_used=False,
        learning=LearningStateMachine(clock=clock),
        signals=SignalPolicy(policy),
    ).post_state


def test_a_partial_answer_keeps_the_box() -> None:
    assert _move("review", Verdict.SUCCESS)["box"] == 6
    held = _move("review", Verdict.HOLD)
    assert (held["state"], held["box"], held["last_result"]) == ("review", 5, "partial")
    again = _move("review", Verdict.RELEARN)
    assert (again["state"], again["box"], again["last_result"]) == ("relearning", 5, "partial")
    failed = _move("review", Verdict.FAILURE)
    assert (failed["state"], failed["box"], failed["last_result"]) == ("relearning", 3, "wrong")


def test_a_held_short_step_is_asked_again() -> None:
    held = _move("learning", Verdict.HOLD, streak_correct=1)
    assert (held["state"], held["streak_correct"]) == ("learning", 1)
    assert held["next_due_at_utc"] > "2026-12-28T09:00:00+00:00"
    assert _move("learning", Verdict.SUCCESS, streak_correct=0)["streak_correct"] == 1
    assert _move("learning", Verdict.FAILURE, streak_correct=1)["streak_correct"] == 0


def test_a_hint_or_an_empty_answer_weakens_the_signal() -> None:
    def quality(verdict: Verdict, written: bool, hint: bool) -> SignalQuality:
        return exercise_decision(verdict, written=written, hint_used=hint).signal_quality

    assert quality(Verdict.SUCCESS, True, False) is SignalQuality.STRONG
    assert quality(Verdict.SUCCESS, False, False) is SignalQuality.MEDIUM
    assert quality(Verdict.SUCCESS, True, True) is SignalQuality.WEAK
    assert quality(Verdict.IDK, False, False) is SignalQuality.MEDIUM
