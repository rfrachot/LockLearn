"""Draw the values of an exercise from a seed, always the same way (ADR-0071)."""

from __future__ import annotations

import hashlib
import json
import secrets
from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, timedelta
from decimal import Decimal
from typing import Any

from .blocks import BlockView, decimal_text
from .expression import EvaluationError, Evaluator, LocalText, Value, round_places
from .model import ChoiceVariable, DateVariable, ExerciseModel, RangeVariable, Variable

GENERATOR_VERSION = 1
MAX_ATTEMPTS = 200
_SPACE = 2**256


class DrawError(ValueError):
    """Raised when a model gives no valid draw for a seed."""


@dataclass(frozen=True, slots=True)
class ExerciseDraw:
    """One set of values, with everything shown and expected, in one language."""

    seed: str
    attempt: int
    language: str
    values: dict[str, Value]
    expected: dict[str, dict[str, Any]]
    mistakes: tuple[dict[str, Any], ...]
    statement: list[dict[str, Any]]
    fields: list[dict[str, Any]]
    hints: list[dict[str, Any]]
    solution: list[dict[str, Any]]

    @property
    def fingerprint(self) -> str:
        """Identify the drawn values, to avoid showing the same ones again."""
        return hashlib.sha256(_json(store_values(self.values)).encode()).hexdigest()

    def answers_shown(self, model: ExerciseModel) -> dict[str, Any]:
        """Return the expected answers in the form the panel shows."""
        return {
            item.field_id: item.correction(self.expected[item.field_id]) for item in model.fields
        }


def new_seed() -> str:
    """Return 128 random bits."""
    return secrets.token_hex(16)


class SeededSource:
    """Numbers derived from SHA-256: the algorithm is part of the contract."""

    def __init__(self, *, seed: str, exercise_id: str, model_version: int, attempt: int) -> None:
        self._prefix = "\0".join(
            (
                "locklearn-exercise",
                str(GENERATOR_VERSION),
                seed,
                exercise_id,
                str(model_version),
                str(attempt),
            )
        )

    def below(self, name: str, count: int) -> int:
        """Return a number from 0 to ``count - 1``, without bias."""
        limit = _SPACE - _SPACE % count
        counter = 0
        while True:
            digest = hashlib.sha256(f"{self._prefix}\0{name}\0{counter}".encode()).digest()
            number = int.from_bytes(digest, "big")
            if number < limit:
                return number % count
            counter += 1

    def shuffled(self, name: str, count: int) -> list[int]:
        """Return the indexes in a drawn order."""
        order = list(range(count))
        for last in range(count - 1, 0, -1):
            other = self.below(f"@order:{name}:{last}", last + 1)
            order[last], order[other] = order[other], order[last]
        return order


def draw_exercise(
    model: ExerciseModel,
    *,
    seed: str,
    exercise_id: str,
    language: str,
    max_attempts: int = MAX_ATTEMPTS,
    strict: bool = False,
) -> ExerciseDraw:
    """Return the first valid draw of a seed.

    ``strict`` is for the checks of a Pack: a calculation that fails is a fault of the
    model there, while a constraint that is not met is normal.
    """
    for attempt in range(max_attempts):
        source = SeededSource(
            seed=seed, exercise_id=exercise_id, model_version=model.model_version, attempt=attempt
        )
        try:
            values = _values(model, source)
            if values is None:
                continue
            return _complete(model, values, source, seed=seed, attempt=attempt, language=language)
        except EvaluationError as err:
            if strict:
                raise DrawError(str(err)) from err
    raise DrawError(f"no valid draw within {max_attempts} attempts")


def _values(model: ExerciseModel, source: SeededSource) -> dict[str, Value] | None:
    values: dict[str, Value] = {
        name: _pick(variable, name, source) for name, variable in model.variables.items()
    }
    if model.situations:
        mark = source.below("@situation", sum(item.weight for item in model.situations))
        for situation in model.situations:
            if mark < situation.weight:
                values.update(situation.values)
                break
            mark -= situation.weight
    evaluator = Evaluator(values, model.tables, model.languages)
    if not all(evaluator.compute(item) for item in model.early_constraints):
        return None
    for name, expression in model.steps:
        evaluator.values[name] = evaluator.compute(expression)
    if not all(evaluator.compute(item) for item in model.late_constraints):
        return None
    return evaluator.values


def _pick(variable: Variable, name: str, source: SeededSource) -> Value:
    if isinstance(variable, RangeVariable):
        return variable.start + variable.step * source.below(name, variable.count)
    if isinstance(variable, DateVariable):
        return variable.start + timedelta(days=source.below(name, variable.count))
    assert isinstance(variable, ChoiceVariable)
    return variable.values[source.below(name, len(variable.values))]


def _complete(
    model: ExerciseModel,
    values: dict[str, Value],
    source: SeededSource,
    *,
    seed: str,
    attempt: int,
    language: str,
) -> ExerciseDraw:
    view = BlockView(language, model.default_language, values)
    evaluator = Evaluator(values, model.tables, model.languages)
    expected = {item.field_id: item.expect(evaluator, view, source) for item in model.fields}
    mistakes = []
    for mistake in model.mistakes:
        wanted = expected[mistake.field_id]
        try:
            value = round_places(evaluator.number(mistake.formula), int(wanted["places"]))
        except EvaluationError:
            continue
        # On some values an error gives the right answer: then it is not one.
        if abs(value - Decimal(wanted["value"])) > Decimal(wanted["tolerance"]):
            mistakes.append(
                {
                    "id": mistake.mistake_id,
                    "field": mistake.field_id,
                    "value": decimal_text(value),
                    "message": view.text(mistake.message),
                }
            )
    return ExerciseDraw(
        seed=seed,
        attempt=attempt,
        language=language,
        values=values,
        expected=expected,
        mistakes=tuple(mistakes),
        statement=view.blocks(model.statement),
        fields=[
            {
                **item.shown(expected[item.field_id], view),
                **({"placed": True} if item.field_id in model.placed else {}),
            }
            for item in model.fields
        ],
        hints=view.blocks(model.hints),
        solution=view.blocks(model.solution),
    )


# --- storage ------------------------------------------------------------------


def _json(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


def store_values(values: Mapping[str, Value]) -> dict[str, Any]:
    """Write drawn values as JSON."""
    stored: dict[str, Any] = {}
    for name, value in values.items():
        if isinstance(value, bool):
            stored[name] = value
        elif isinstance(value, Decimal):
            stored[name] = {"num": decimal_text(value)}
        elif isinstance(value, date):
            stored[name] = {"date": value.isoformat()}
        else:
            stored[name] = {"text": dict(value.entries)}
    return stored


def load_values(stored: Mapping[str, Any]) -> dict[str, Value]:
    """Read values written by :func:`store_values`."""
    values: dict[str, Value] = {}
    for name, value in stored.items():
        if isinstance(value, bool):
            values[name] = value
        elif "num" in value:
            values[name] = Decimal(value["num"])
        elif "date" in value:
            values[name] = date.fromisoformat(value["date"])
        else:
            values[name] = LocalText(tuple(sorted(value["text"].items())))
    return values


def draw_document(draw: ExerciseDraw) -> str:
    """Return what the server keeps of a draw, besides its seed."""
    return _json(
        {
            "attempt": draw.attempt,
            "language": draw.language,
            "values": store_values(draw.values),
            "expected": draw.expected,
            "mistakes": list(draw.mistakes),
            "statement": draw.statement,
            "fields": draw.fields,
            "hints": draw.hints,
            "solution": draw.solution,
        }
    )


def load_draw(seed: str, document: str) -> ExerciseDraw:
    """Read a draw kept by the server."""
    raw = json.loads(document)
    return ExerciseDraw(
        seed=seed,
        attempt=int(raw["attempt"]),
        language=str(raw["language"]),
        values=load_values(raw["values"]),
        expected=raw["expected"],
        mistakes=tuple(raw["mistakes"]),
        statement=raw["statement"],
        fields=raw["fields"],
        hints=raw["hints"],
        solution=raw["solution"],
    )
