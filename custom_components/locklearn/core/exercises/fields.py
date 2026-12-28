"""Fields a learner fills: what a Pack may declare, and how an answer is judged.

Each type knows how to be checked, drawn, shown without its answer, and graded. Adding a
type means adding one class to ``FIELD_TYPES`` of ``field_types``.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from decimal import Decimal
from enum import StrEnum
from typing import Any, ClassVar, Protocol, Self

from .blocks import BlockView, decimal_text
from .contents import Content
from .expression import (
    EvaluationError,
    Evaluator,
    Expression,
    ExpressionChecker,
    ExpressionError,
    ValueType,
    check_places,
    parse_decimal,
    parse_text,
    round_places,
)
from .numbers import parse_typed_number


class FieldStatus(StrEnum):
    """Result of one field (ADR-0072), in the order of the checks."""

    BLANK = "blank"
    UNRECOGNIZED = "unrecognized"
    CORRECT = "correct"
    CARRIED = "carried"
    PARTIAL = "partial"
    KNOWN_MISTAKE = "known_mistake"
    WRONG = "wrong"


@dataclass(frozen=True, slots=True)
class Judgement:
    """What one answer is worth before errors are followed."""

    status: FieldStatus
    earned: Decimal = Decimal(0)
    given: Any = None
    details: Mapping[str, Any] | None = None
    message: str | None = None


class Shuffler(Protocol):
    """Order given by the draw, the same each time it is replayed."""

    def shuffled(self, name: str, count: int) -> list[int]: ...


@dataclass(frozen=True, slots=True)
class FieldBase:
    """Common part of every field."""

    field_id: str
    label: Any
    weight: Decimal
    key: bool

    type_name: ClassVar[str] = ""
    written: ClassVar[bool] = False
    # Whether the field may stand inside a sentence or a table.
    inline: ClassVar[bool] = False
    required_keys: ClassVar[frozenset[str]] = frozenset()
    optional_keys: ClassVar[frozenset[str]] = frozenset()

    @classmethod
    def read(cls, raw: dict[str, Any], checker: ExpressionChecker, **common: Any) -> Self:
        """Check the keys of this type."""
        raise NotImplementedError

    def expressions(self) -> tuple[Expression, ...]:
        """Return the trees whose names must stay out of the statement."""
        return ()

    def formulas(self) -> tuple[Expression, ...]:
        """Return the trees an earlier error could change."""
        return ()

    def carried(
        self, evaluator: Evaluator, expected: Mapping[str, Any]
    ) -> Mapping[str, Any] | None:
        """Return what is expected with other values, for a field that follows errors."""
        return None

    @property
    def can_be_placed(self) -> bool:
        """Tell whether the statement may hold this field."""
        return self.inline

    def contents(self) -> tuple[Content, ...]:
        """Return the items shown with the question."""
        return ()

    def expect(self, evaluator: Evaluator, view: BlockView, shuffler: Shuffler) -> dict[str, Any]:
        """Return the expected answer. It never leaves the server before the correction."""
        raise NotImplementedError

    def shown(self, expected: Mapping[str, Any], view: BlockView) -> dict[str, Any]:
        """Return what the learner sees, without the answer."""
        raise NotImplementedError

    def judge(self, expected: Mapping[str, Any], answer: object, *, language: str) -> Judgement:
        """Grade one answer against the expected one."""
        raise NotImplementedError

    def right_answer(self, expected: Mapping[str, Any]) -> object:
        """Return an answer that must earn everything."""
        raise NotImplementedError

    def correction(self, expected: Mapping[str, Any]) -> dict[str, Any]:
        """Return the expected answer as the panel shows it afterwards."""
        raise NotImplementedError

    def common_view(self, view: BlockView) -> dict[str, Any]:
        return {"id": self.field_id, "type": self.type_name, "label": view.text(self.label)}


@dataclass(frozen=True, slots=True)
class NumberField(FieldBase):
    """A number typed by the learner."""

    formula: Expression
    places: int
    unit: Any
    tolerance: Decimal
    bounds: tuple[Decimal | None, Decimal | None]

    type_name = "number"
    written = True
    inline = True
    required_keys = frozenset({"expect", "places"})
    optional_keys = frozenset({"unit", "tolerance", "bounds"})

    @classmethod
    def read(cls, raw: dict[str, Any], checker: ExpressionChecker, **common: Any) -> Self:
        where = str(common["field_id"])
        checker.check(raw["expect"], where, ValueType.NUMBER)
        bounds = raw.get("bounds", {})
        if not isinstance(bounds, dict) or set(bounds) - {"min", "max"}:
            raise ExpressionError(f"{where}: bounds has min and max")
        if "unit" in raw:
            parse_text(raw["unit"], where, common["languages"])
        tolerance = parse_decimal(raw.get("tolerance", "0"), where)
        if tolerance < 0:
            raise ExpressionError(f"{where}: tolerance cannot be negative")
        return cls(
            field_id=where,
            label=common["label"],
            weight=common["weight"],
            key=common["key"],
            formula=raw["expect"],
            places=check_places(raw["places"], where),
            unit=raw.get("unit"),
            tolerance=tolerance,
            bounds=(
                parse_decimal(bounds["min"], where) if "min" in bounds else None,
                parse_decimal(bounds["max"], where) if "max" in bounds else None,
            ),
        )

    def expressions(self) -> tuple[Expression, ...]:
        return (self.formula,)

    def formulas(self) -> tuple[Expression, ...]:
        return (self.formula,)

    def carried(
        self, evaluator: Evaluator, expected: Mapping[str, Any]
    ) -> Mapping[str, Any] | None:
        value = round_places(evaluator.number(self.formula), self.places)
        # A zero says nothing about the method.
        return None if value == 0 else {**expected, "value": decimal_text(value)}

    def expect(self, evaluator: Evaluator, view: BlockView, shuffler: Shuffler) -> dict[str, Any]:
        value = evaluator.number(self.formula)
        if round_places(value, self.places) != value:
            raise EvaluationError(f"{self.field_id}: the expected value is not rounded")
        smallest, largest = self.bounds
        if (smallest is not None and value < smallest) or (largest is not None and value > largest):
            raise EvaluationError(f"{self.field_id}: the expected value is out of bounds")
        return {
            "value": decimal_text(round_places(value, self.places)),
            "places": self.places,
            "unit": None if self.unit is None else view.text(self.unit),
            "tolerance": decimal_text(self.tolerance),
        }

    def shown(self, expected: Mapping[str, Any], view: BlockView) -> dict[str, Any]:
        return {**self.common_view(view), "places": self.places, "unit": expected["unit"]}

    def judge(self, expected: Mapping[str, Any], answer: object, *, language: str) -> Judgement:
        return judge_number(expected, answer, weight=self.weight, language=language)

    def right_answer(self, expected: Mapping[str, Any]) -> object:
        return expected["value"]

    def correction(self, expected: Mapping[str, Any]) -> dict[str, Any]:
        return number_view(expected["value"], expected)


def number_view(value: str, expected: Mapping[str, Any]) -> dict[str, Any]:
    """Return a number as the panel writes it."""
    places = max(int(expected["places"]), len(value.partition(".")[2]))
    return {"type": "number", "value": value, "places": places, "unit": expected["unit"]}


def judge_number(
    expected: Mapping[str, Any], answer: object, *, weight: Decimal, language: str
) -> Judgement:
    """Grade a typed number."""
    if answer is None or (isinstance(answer, str) and not answer.strip()):
        return Judgement(FieldStatus.BLANK)
    typed = (
        parse_typed_number(answer, language=language, unit=expected["unit"])
        if isinstance(answer, str)
        else None
    )
    if typed is None:
        return Judgement(FieldStatus.UNRECOGNIZED)
    given = number_view(decimal_text(typed), expected)
    distance = abs(typed - Decimal(str(expected["value"])))
    if distance <= Decimal(str(expected["tolerance"])):
        return Judgement(FieldStatus.CORRECT, weight, given)
    return Judgement(FieldStatus.WRONG, given=given)
