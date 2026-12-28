"""Run a model many times before a Pack is signed (EXERCISE_MODEL.md, section 8)."""

from __future__ import annotations

import hashlib
from collections.abc import Iterator, Mapping
from dataclasses import dataclass
from decimal import Decimal
from typing import Any

from .balanced_field import BalancedTableField
from .blocks import decimal_text
from .draw import DrawError, ExerciseDraw, draw_exercise
from .fields import FieldStatus
from .grading import Verdict, grade_exercise
from .model import ExerciseModel

CHECKED_SEEDS = 1000
CHECK_ATTEMPTS = 50
FEW_DRAWS = 20
MAX_IGNORED_MISTAKES = Decimal("0.05")


class ExerciseCheckError(ValueError):
    """Raised when one of the draws of a model is faulty."""


@dataclass(frozen=True, slots=True)
class CheckReport:
    """What to read by eye before publishing."""

    ranges: Mapping[str, tuple[str, str]]
    different_draws: int
    warnings: tuple[str, ...]


def fixed_seeds(count: int = CHECKED_SEEDS) -> tuple[str, ...]:
    """Return the same seeds at each build."""
    return tuple(
        hashlib.sha256(f"locklearn-check:{index}".encode()).hexdigest()[:32]
        for index in range(count)
    )


def check_model(
    model: ExerciseModel,
    *,
    exercise_id: str,
    seeds: int = CHECKED_SEEDS,
    references: Mapping[str, frozenset[str]] | None = None,
) -> CheckReport:
    """Refuse a model as soon as one draw is faulty, and report the extreme values.

    ``references`` holds the keys of the reference tables of the Pack.
    """
    for table, keys in model.reference_keys.items():
        if references is not None and (table not in references or keys - references[table]):
            raise ExerciseCheckError(f"unknown reference table, or keys absent from it: {table}")
    language = model.default_language
    lowest: dict[str, Decimal] = {}
    highest: dict[str, Decimal] = {}
    found: dict[str, int] = {mistake.mistake_id: 0 for mistake in model.mistakes}
    fingerprints: set[str] = set()
    for seed in fixed_seeds(seeds):
        try:
            draw = draw_exercise(
                model,
                seed=seed,
                exercise_id=exercise_id,
                language=language,
                max_attempts=CHECK_ATTEMPTS,
                strict=True,
            )
        except DrawError as err:
            raise ExerciseCheckError(f"seed {seed}: {err}") from err
        fingerprints.add(draw.fingerprint)
        for name, value in draw.values.items():
            if isinstance(value, Decimal):
                lowest[name] = min(value, lowest.get(name, value))
                highest[name] = max(value, highest.get(name, value))
        _check_shown_values(model, draw, seed)
        _check_own_grading(model, draw, seed)
        if references is not None:
            _check_drawn_keys(model, draw, seed, references)
        for mistake in draw.mistakes:
            found[mistake["id"]] += 1

    for mistake_id, count in found.items():
        if Decimal(seeds - count) / seeds > MAX_IGNORED_MISTAKES:
            raise ExerciseCheckError(
                f"mistake {mistake_id} gives the right answer in {seeds - count} of {seeds} draws"
            )
    warnings = []
    if model.variables and len(fingerprints) < FEW_DRAWS:
        warnings.append(f"only {len(fingerprints)} different draws")
    return CheckReport(
        ranges={name: (decimal_text(lowest[name]), decimal_text(highest[name])) for name in lowest},
        different_draws=len(fingerprints),
        warnings=tuple(warnings),
    )


def _check_drawn_keys(
    model: ExerciseModel, draw: ExerciseDraw, seed: str, references: Mapping[str, frozenset[str]]
) -> None:
    for item in model.fields:
        if isinstance(item, BalancedTableField):
            for rows in draw.expected[item.field_id]["solutions"]:
                for row in rows:
                    if row["key"] not in references[item.reference]:
                        raise ExerciseCheckError(f"seed {seed}: unknown key {row['key']}")


def _value_nodes(raw: object) -> Iterator[Mapping[str, Any]]:
    if isinstance(raw, dict):
        if raw.get("type") == "value":
            yield raw
        for item in raw.values():
            yield from _value_nodes(item)
    elif isinstance(raw, list):
        for item in raw:
            yield from _value_nodes(item)


def _check_shown_values(model: ExerciseModel, draw: ExerciseDraw, seed: str) -> None:
    """A given number must be shown whole, or nobody could find the expected result."""
    sentences = [content.sentence for item in model.fields for content in item.contents()]
    for node in _value_nodes([model.statement, model.hints, sentences]):
        value = draw.values[str(node["ref"])]
        if isinstance(value, Decimal) and value != round(value, int(node.get("places", 0))):
            raise ExerciseCheckError(f"seed {seed}: {node['ref']} is shown rounded")


def _check_own_grading(model: ExerciseModel, draw: ExerciseDraw, seed: str) -> None:
    right = {
        item.field_id: item.right_answer(draw.expected[item.field_id]) for item in model.fields
    }
    grade = grade_exercise(model, draw, right, language="en")
    if grade.verdict is not Verdict.SUCCESS:
        raise ExerciseCheckError(f"seed {seed}: the expected answers are not all accepted")
    for mistake in draw.mistakes:
        wrong = {**right, mistake["field"]: mistake["value"]}
        grades = grade_exercise(model, draw, wrong, language="en").fields
        status = next(item for item in grades if item.field_id == mistake["field"])
        if status.status is not FieldStatus.KNOWN_MISTAKE or status.message != mistake["message"]:
            raise ExerciseCheckError(f"seed {seed}: mistake {mistake['id']} is not recognized")
