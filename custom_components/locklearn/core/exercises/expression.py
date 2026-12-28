"""Closed tree of operations: checked when read, computed with ``Decimal``.

There is no text formula, no loop and no way to name a Python object.
"""

from __future__ import annotations

import calendar
import re
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from datetime import date, timedelta
from decimal import (
    ROUND_DOWN,
    ROUND_HALF_EVEN,
    ROUND_HALF_UP,
    ROUND_UP,
    Context,
    Decimal,
    DecimalException,
    DivisionByZero,
    InvalidOperation,
    Overflow,
)
from enum import StrEnum
from typing import Any, cast

MAX_DEPTH = 16
MAX_NODES = 128
MAX_MAGNITUDE = Decimal(10) ** 15
MAX_PLACES = 6
MAX_TEXT_LENGTH = 2000

_DECIMAL_TEXT = re.compile(r"-?(0|[1-9][0-9]{0,15})(\.[0-9]{1,18})?")
_CONTEXT = Context(
    prec=34, rounding=ROUND_HALF_EVEN, traps=[DivisionByZero, InvalidOperation, Overflow]
)
ROUNDINGS = {
    "half_up": ROUND_HALF_UP,
    "half_even": ROUND_HALF_EVEN,
    "up": ROUND_UP,
    "down": ROUND_DOWN,
}


class ExpressionError(ValueError):
    """The tree itself is not acceptable: the Pack is refused."""


class EvaluationError(ArithmeticError):
    """These values give no result: the draw is dropped."""


class ValueType(StrEnum):
    """Types an expression can have."""

    NUMBER = "number"
    TEXT = "text"
    DATE = "date"
    BOOLEAN = "boolean"


@dataclass(frozen=True, slots=True)
class LocalText:
    """A text in one or several languages; ``""`` stands for every language."""

    entries: tuple[tuple[str, str], ...]

    def in_language(self, language: str, default: str) -> str:
        """Return the text of a language, or that of the default one."""
        texts = dict(self.entries)
        for key in (language, language.split("-", 1)[0], default, ""):
            if key in texts:
                return texts[key]
        return self.entries[0][1]


type Value = Decimal | LocalText | date | bool
type Expression = Mapping[str, Any]


@dataclass(frozen=True, slots=True)
class LookupTable:
    """One lookup table of a model."""

    key_type: ValueType
    value_type: ValueType
    rows: Mapping[Value, Value]


def parse_decimal(raw: object, where: str) -> Decimal:
    """Read an exact decimal text. JSON numbers are refused: they may be rounded."""
    if not isinstance(raw, str) or _DECIMAL_TEXT.fullmatch(raw) is None:
        raise ExpressionError(f"{where}: a number is written as a decimal string")
    value = Decimal(raw)
    if abs(value) > MAX_MAGNITUDE:
        raise ExpressionError(f"{where}: number is too large")
    return value


def parse_date(raw: object, where: str) -> date:
    """Read a complete ISO date."""
    if not isinstance(raw, str) or re.fullmatch(r"\d{4}-\d{2}-\d{2}", raw, re.ASCII) is None:
        raise ExpressionError(f"{where}: a date is written as YYYY-MM-DD")
    try:
        return date.fromisoformat(raw)
    except ValueError as err:
        raise ExpressionError(f"{where}: impossible date") from err


def parse_text(raw: object, where: str, languages: tuple[str, ...]) -> LocalText:
    """Read a text, or one text for each language of the document."""
    if isinstance(raw, str):
        entries: tuple[tuple[str, str], ...] = (("", raw),)
    elif isinstance(raw, dict) and set(raw) == set(languages):
        if not all(isinstance(text, str) for text in raw.values()):
            raise ExpressionError(f"{where}: every text is a string")
        entries = tuple(sorted((str(key), str(text)) for key, text in raw.items()))
    else:
        raise ExpressionError(f"{where}: needs a text, or one for each of {list(languages)}")
    for _language, text in entries:
        if not text or len(text) > MAX_TEXT_LENGTH:
            raise ExpressionError(f"{where}: empty or oversized text")
        if any(ord(char) < 32 and char != "\n" for char in text):
            raise ExpressionError(f"{where}: control characters are not allowed")
    return LocalText(entries)


def type_of(value: Value) -> ValueType:
    """Return the type of one value."""
    if isinstance(value, bool):
        return ValueType.BOOLEAN
    if isinstance(value, Decimal):
        return ValueType.NUMBER
    if isinstance(value, date):
        return ValueType.DATE
    return ValueType.TEXT


# --- checks -------------------------------------------------------------------

_N, _T, _D, _B = ValueType.NUMBER, ValueType.TEXT, ValueType.DATE, ValueType.BOOLEAN
# Operation -> (smallest count, largest count, type of every argument, result).
_UNIFORM: dict[str, tuple[int, int, ValueType, ValueType]] = {
    "add": (2, 64, _N, _N),
    "sub": (2, 2, _N, _N),
    "mul": (2, 64, _N, _N),
    "div": (2, 2, _N, _N),
    "neg": (1, 1, _N, _N),
    "abs": (1, 1, _N, _N),
    "min": (1, 64, _N, _N),
    "max": (1, 64, _N, _N),
    "round": (1, 1, _N, _N),
    "and": (2, 64, _B, _B),
    "or": (2, 64, _B, _B),
    "not": (1, 1, _B, _B),
    "days_between": (2, 2, _D, _N),
    "months_between": (2, 2, _D, _N),
    "end_of_month": (1, 1, _D, _D),
}
_COMPARISONS = {"eq", "ne", "lt", "le", "gt", "ge"}
_EXTRA_KEYS = {"round": {"places", "mode"}, "lookup": {"table"}, "days_between": {"basis"}}


class ExpressionChecker:
    """Check trees against the names known so far, and count what they use."""

    def __init__(self, languages: tuple[str, ...], tables: Mapping[str, LookupTable]) -> None:
        self._languages = languages
        self._tables = tables
        self.names: dict[str, ValueType] = {}
        self.nodes = 0

    def check(self, raw: object, where: str, expected: ValueType | None = None) -> ValueType:
        """Return the type of a tree, or refuse it."""
        before = self.nodes
        found = self._check(raw, where, 1)
        if self.nodes - before > MAX_NODES:
            raise ExpressionError(f"{where}: too many nodes")
        if expected is not None and found is not expected:
            raise ExpressionError(f"{where}: expected a {expected}, found a {found}")
        return found

    def _check(self, raw: object, where: str, depth: int) -> ValueType:
        if depth > MAX_DEPTH:
            raise ExpressionError(f"{where}: too many levels")
        self.nodes += 1
        if not isinstance(raw, dict):
            raise ExpressionError(f"{where}: an expression is an object")
        keys = set(raw)
        if keys == {"num"}:
            parse_decimal(raw["num"], where)
            return _N
        if keys == {"text"}:
            parse_text(raw["text"], where, self._languages)
            return _T
        if keys == {"date"}:
            parse_date(raw["date"], where)
            return _D
        if keys == {"ref"}:
            name = raw["ref"]
            if not isinstance(name, str) or name not in self.names:
                raise ExpressionError(f"{where}: unknown name {name!r}")
            return self.names[name]
        operation = raw.get("op")
        if not isinstance(operation, str):
            raise ExpressionError(f"{where}: unknown expression")
        if keys - _EXTRA_KEYS.get(operation, set()) != {"op", "args"}:
            raise ExpressionError(f"{where}: unexpected keys for {operation!r}")
        arguments = raw["args"]
        if not isinstance(arguments, list):
            raise ExpressionError(f"{where}: args is a list")
        types = [self._check(item, where, depth + 1) for item in arguments]
        return self._result(operation, raw, types, where)

    def _result(
        self, operation: str, raw: Mapping[str, Any], types: list[ValueType], where: str
    ) -> ValueType:
        if operation in _UNIFORM:
            least, most, wanted, result = _UNIFORM[operation]
            if not least <= len(types) <= most or any(found is not wanted for found in types):
                raise ExpressionError(f"{where}: wrong arguments for {operation!r}")
            if operation == "round":
                check_places(raw.get("places"), where)
                if raw.get("mode") not in ROUNDINGS:
                    raise ExpressionError(f"{where}: unknown rounding")
            if operation == "days_between" and raw.get("basis", "actual") not in (
                "actual",
                "30e360",
            ):
                raise ExpressionError(f"{where}: unknown day count")
            return result
        if operation in _COMPARISONS:
            if len(types) != 2 or types[0] is not types[1]:
                raise ExpressionError(f"{where}: {operation!r} compares two values of one type")
            if operation not in {"eq", "ne"} and types[0] not in (_N, _D):
                raise ExpressionError(f"{where}: {operation!r} orders numbers or dates")
            return _B
        if operation == "if":
            if len(types) != 3 or types[0] is not _B or types[1] is not types[2]:
                raise ExpressionError(f"{where}: wrong arguments for 'if'")
            return types[1]
        if operation == "lookup":
            table = self._tables.get(str(raw.get("table")))
            if table is None or types != [table.key_type]:
                raise ExpressionError(f"{where}: unknown table, or key of another type")
            return table.value_type
        if operation in {"add_days", "add_months"}:
            if types != [_D, _N]:
                raise ExpressionError(f"{where}: {operation!r} needs a date and a number")
            return _D
        raise ExpressionError(f"{where}: unknown operation {operation!r}")


def check_places(raw: object, where: str) -> int:
    """Check a number of decimals."""
    if isinstance(raw, bool) or not isinstance(raw, int) or not 0 <= raw <= MAX_PLACES:
        raise ExpressionError(f"{where}: places is an integer from 0 to {MAX_PLACES}")
    return raw


def references(raw: object) -> frozenset[str]:
    """Return every name a tree reads."""
    if isinstance(raw, dict):
        if set(raw) == {"ref"}:
            return frozenset({str(raw["ref"])})
        return frozenset().union(*(references(item) for item in raw.values()))
    if isinstance(raw, list):
        return frozenset().union(*(references(item) for item in raw))
    return frozenset()


# --- computation --------------------------------------------------------------


def round_places(value: Decimal, places: int, mode: str = "half_up") -> Decimal:
    """Round to a number of decimals."""
    return bounded(value.quantize(Decimal(1).scaleb(-places), ROUNDINGS[mode], _CONTEXT))


def bounded(value: Decimal) -> Decimal:
    """Refuse a result out of range, and write zero without a sign."""
    if not value.is_finite() or abs(value) > MAX_MAGNITUDE:
        raise EvaluationError("result out of range")
    return abs(value) if value == 0 else value


def _whole(value: Decimal) -> int:
    if value != value.to_integral_value() or abs(value) > 100_000:
        raise EvaluationError("a whole number of days or months is needed")
    return int(value)


def _add_months(start: date, months: int) -> date:
    index = start.year * 12 + start.month - 1 + months
    year, month = divmod(index, 12)
    if not 1 <= year <= 9999:
        raise EvaluationError("date out of range")
    return date(year, month + 1, min(start.day, calendar.monthrange(year, month + 1)[1]))


def _days_30e360(start: date, end: date) -> int:
    first, last = min(start.day, 30), min(end.day, 30)
    return (end.year - start.year) * 360 + (end.month - start.month) * 30 + last - first


def _months_between(start: date, end: date) -> int:
    """Count whole months; negative when the end comes first."""
    if end < start:
        return -_months_between(end, start)
    months = (end.year - start.year) * 12 + end.month - start.month
    return months - 1 if _add_months(start, months) > end else months


def _product(values: list[Decimal]) -> Decimal:
    result = values[0]
    for value in values[1:]:
        result = _CONTEXT.multiply(result, value)
    return result


def _sum(values: list[Decimal]) -> Decimal:
    result = values[0]
    for value in values[1:]:
        result = _CONTEXT.add(result, value)
    return result


_NUMBERS: dict[str, Callable[[list[Decimal]], Decimal]] = {
    "add": _sum,
    "sub": lambda values: _CONTEXT.subtract(values[0], values[1]),
    "mul": _product,
    "div": lambda values: _CONTEXT.divide(values[0], values[1]),
    "neg": lambda values: -values[0],
    "abs": lambda values: abs(values[0]),
    "min": min,
    "max": max,
}


class Evaluator:
    """Compute checked trees for one set of values."""

    def __init__(
        self,
        values: Mapping[str, Value],
        tables: Mapping[str, LookupTable],
        languages: tuple[str, ...],
    ) -> None:
        self.values = dict(values)
        self._tables = tables
        self._languages = languages

    def compute(self, raw: Expression) -> Value:
        """Return the value of a tree, or raise :class:`EvaluationError`."""
        try:
            return self._compute(raw)
        except (DecimalException, OverflowError) as err:
            raise EvaluationError("no result for these values") from err

    def number(self, raw: Expression) -> Decimal:
        """Compute a tree already checked to be a number."""
        return cast(Decimal, self.compute(raw))

    def _compute(self, raw: Expression) -> Value:
        if "num" in raw:
            return bounded(parse_decimal(raw["num"], "number"))
        if "text" in raw:
            return parse_text(raw["text"], "text", self._languages)
        if "date" in raw:
            return parse_date(raw["date"], "date")
        if "ref" in raw:
            try:
                return self.values[str(raw["ref"])]
            except KeyError as err:
                raise EvaluationError("a value is missing") from err
        operation, arguments = str(raw["op"]), cast(list[Expression], raw["args"])
        if operation == "if":
            return self._compute(arguments[1] if self._compute(arguments[0]) else arguments[2])
        if operation in {"and", "or"}:
            stop = operation == "or"
            for item in arguments:
                if bool(self._compute(item)) is stop:
                    return stop
            return not stop
        values = [self._compute(item) for item in arguments]
        if operation in _NUMBERS:
            return bounded(_NUMBERS[operation](cast(list[Decimal], values)))
        if operation == "round":
            return round_places(cast(Decimal, values[0]), int(raw["places"]), str(raw["mode"]))
        if operation == "not":
            return not values[0]
        if operation in _COMPARISONS:
            return _compare(operation, values[0], values[1])
        if operation == "lookup":
            rows = self._tables[str(raw["table"])].rows
            if values[0] not in rows:
                raise EvaluationError("key absent from a table")
            return rows[values[0]]
        return _dates(operation, raw, values)


def _compare(operation: str, left: Any, right: Any) -> bool:
    if operation == "eq":
        return bool(left == right)
    if operation == "ne":
        return bool(left != right)
    if operation == "lt":
        return bool(left < right)
    if operation == "le":
        return bool(left <= right)
    if operation == "gt":
        return bool(left > right)
    return bool(left >= right)


def _dates(operation: str, raw: Expression, values: list[Any]) -> Value:
    start = cast(date, values[0])
    if operation == "end_of_month":
        return start.replace(day=calendar.monthrange(start.year, start.month)[1])
    if operation == "add_days":
        return start + timedelta(days=_whole(values[1]))
    if operation == "add_months":
        return _add_months(start, _whole(values[1]))
    end = cast(date, values[1])
    if operation == "months_between":
        return Decimal(_months_between(start, end))
    if raw.get("basis", "actual") == "30e360":
        return Decimal(_days_30e360(start, end))
    return Decimal((end - start).days)
