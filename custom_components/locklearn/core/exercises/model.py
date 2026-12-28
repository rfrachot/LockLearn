"""Read an exercise document (EXERCISE_MODEL.md) and refuse everything unexpected."""

from __future__ import annotations

import hashlib
import json
import re
from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from typing import Any

from ..localization import canonicalize_language_tag
from .balanced_field import BalancedTableField
from .blocks import BlockError, BlockRules, check_blocks, check_inline
from .expression import (
    MAX_MAGNITUDE,
    Expression,
    ExpressionChecker,
    ExpressionError,
    LookupTable,
    Value,
    ValueType,
    parse_date,
    parse_decimal,
    parse_text,
    references,
    type_of,
)
from .field_types import read_field
from .fields import FieldBase

EXERCISE_DOCUMENT_FORMAT = 1
MAX_DOCUMENT_BYTES = 64 * 1024
MAX_MODEL_NODES = 2048
MAX_CHOICES = 200


@dataclass(frozen=True, slots=True)
class ModelLimits:
    """How large each part of a document may be."""

    variables: int = 32
    situations: int = 16
    constraints: int = 16
    tables: int = 8
    steps: int = 64
    fields: int = 64
    mistakes: int = 64
    hints: int = 8
    links: int = 8
    nodes: int = MAX_MODEL_NODES


EXERCISE_LIMITS = ModelLimits()
_LISTS = ("situations", "constraints", "steps", "fields", "mistakes", "hints", "links")
_OBJECTS = ("variables", "tables")
_MAX_TABLE_ROWS = 200
_REQUIRED = {
    "format",
    "model_version",
    "languages",
    "default_language",
    "statement",
    "fields",
    "solution",
}
_OPTIONAL = {
    "variables",
    "situations",
    "constraints",
    "tables",
    "steps",
    "mistakes",
    "hints",
    "links",
}
_NAME = re.compile(r"[a-z][a-z0-9_]{0,39}")


class ExerciseModelError(ValueError):
    """Raised when an exercise document is not acceptable."""


@dataclass(frozen=True, slots=True)
class RangeVariable:
    """Values from ``start``, regularly spaced."""

    start: Decimal
    step: Decimal
    count: int


@dataclass(frozen=True, slots=True)
class ChoiceVariable:
    """One value of a list."""

    values: tuple[Value, ...]


@dataclass(frozen=True, slots=True)
class DateVariable:
    """One day of a period."""

    start: date
    count: int


type Variable = RangeVariable | ChoiceVariable | DateVariable


@dataclass(frozen=True, slots=True)
class Situation:
    """One written variant of the case."""

    situation_id: str
    weight: int
    values: Mapping[str, Value]


@dataclass(frozen=True, slots=True)
class Mistake:
    """A typical error, with what to tell the learner."""

    mistake_id: str
    field_id: str
    formula: Expression
    message: Any


@dataclass(frozen=True, slots=True)
class ExerciseModel:
    """One checked exercise."""

    model_version: int
    languages: tuple[str, ...]
    default_language: str
    variables: Mapping[str, Variable]
    situations: tuple[Situation, ...]
    early_constraints: tuple[Expression, ...]
    late_constraints: tuple[Expression, ...]
    tables: Mapping[str, LookupTable]
    steps: tuple[tuple[str, Expression], ...]
    statement: list[Any]
    fields: tuple[FieldBase, ...]
    mistakes: tuple[Mistake, ...]
    hints: list[Any]
    solution: list[Any]
    links: tuple[str, ...]
    assets: frozenset[str]
    placed: frozenset[str]

    @property
    def reference_keys(self) -> dict[str, frozenset[str]]:
        """Return the reference tables needed, with the keys they must hold."""
        needed: dict[str, frozenset[str]] = {}
        for item in self.fields:
            if isinstance(item, BalancedTableField):
                needed[item.reference] = needed.get(item.reference, frozenset()) | item.fixed_keys
        return needed

    def field(self, field_id: str) -> FieldBase:
        """Return one field."""
        return next(item for item in self.fields if item.field_id == field_id)

    @property
    def combinations(self) -> int:
        """Return how many draws exist, before the constraints."""
        total = max(1, len(self.situations))
        for variable in self.variables.values():
            total *= (
                len(variable.values) if isinstance(variable, ChoiceVariable) else variable.count
            )
        return total


def document_sha256(document: str) -> str:
    """Return the identity of the exact text of a document."""
    return hashlib.sha256(document.encode("utf-8")).hexdigest()


def parse_model_json(document: str) -> ExerciseModel:
    """Read a stored document."""
    if len(document.encode("utf-8")) > MAX_DOCUMENT_BYTES:
        raise ExerciseModelError("exercise document is too large")
    try:
        raw = json.loads(document)
    except (ValueError, RecursionError) as err:
        raise ExerciseModelError("exercise document is not valid JSON") from err
    return parse_model(raw)


def parse_model(raw: object, *, limits: ModelLimits = EXERCISE_LIMITS) -> ExerciseModel:
    """Check a whole document."""
    try:
        return _parse(raw, limits)
    except (ExpressionError, BlockError) as err:
        raise ExerciseModelError(str(err)) from err


def _parse(raw: object, limits: ModelLimits) -> ExerciseModel:
    if not isinstance(raw, dict):
        raise ExerciseModelError("an exercise is an object")
    keys = set(raw)
    if missing := _REQUIRED - keys:
        raise ExerciseModelError(f"missing keys: {sorted(missing)}")
    if unknown := keys - _REQUIRED - _OPTIONAL:
        raise ExerciseModelError(f"unknown keys: {sorted(unknown)}")
    if raw["format"] != EXERCISE_DOCUMENT_FORMAT or isinstance(raw["format"], bool):
        raise ExerciseModelError(f"unsupported exercise format: {raw['format']!r}")
    version = raw["model_version"]
    if isinstance(version, bool) or not isinstance(version, int) or not 1 <= version <= 10**6:
        raise ExerciseModelError("model_version is a positive integer")
    _check_sizes(raw, limits)
    languages = parse_languages(raw["languages"])
    if raw["default_language"] not in languages:
        raise ExerciseModelError("default_language is one of the languages")

    tables = _tables(_mapping(raw, "tables"), languages)
    checker = ExpressionChecker(languages, tables)
    variables = {}
    for name, item in _mapping(raw, "variables").items():
        variables[_new_name(name, checker)] = variable = _variable(item, name, languages)
        checker.names[name] = _variable_type(variable)
    situations = _situations(_sequence(raw, "situations"), checker, languages)
    drawn = frozenset(checker.names)
    steps: list[tuple[str, Expression]] = []
    for index, item in enumerate(_sequence(raw, "steps")):
        where = f"steps[{index}]"
        if not isinstance(item, dict) or set(item) != {"id", "expr"}:
            raise ExerciseModelError(f"{where}: a step has an id and an expr")
        found = checker.check(item["expr"], where)
        checker.names[_new_name(item["id"], checker)] = found
        steps.append((item["id"], item["expr"]))

    constraints = _sequence(raw, "constraints")
    for index, item in enumerate(constraints):
        checker.check(item, f"constraints[{index}]", ValueType.BOOLEAN)

    raw_fields = _sequence(raw, "fields")
    if not raw_fields:
        raise ExerciseModelError("an exercise asks for at least one field")
    fields = tuple(
        read_field(item, checker, languages, index) for index, item in enumerate(raw_fields)
    )
    field_ids = {item.field_id for item in fields}
    if len(field_ids) != len(fields):
        raise ExerciseModelError("two fields have the same id")
    mistakes = _mistakes(_sequence(raw, "mistakes"), checker, fields, languages)

    # Before the answer, nothing may show a name that a field asks for.
    answers = {
        str(formula["ref"])
        for item in fields
        for formula in item.expressions()
        if set(formula) == {"ref"}
    }
    open_names = {name: kind for name, kind in checker.names.items() if name not in answers}
    before = BlockRules(
        languages=languages,
        names=open_names,
        fields=frozenset(item.field_id for item in fields if item.can_be_placed),
    )
    check_blocks(raw["statement"], before, "statement")
    before.fields = frozenset()
    _check_contents(fields, before)
    hints = _sequence(raw, "hints")
    if hints:
        check_blocks(hints, before, "hints")
    after = BlockRules(languages=languages, names=checker.names)
    check_blocks(raw["solution"], after, "solution")
    if checker.nodes + before.nodes + after.nodes > limits.nodes:
        raise ExerciseModelError("the model has too many nodes")
    links = _sequence(raw, "links")
    if not all(isinstance(item, str) and item for item in links):
        raise ExerciseModelError("links are ids of lesson sections")
    return ExerciseModel(
        model_version=version,
        languages=languages,
        default_language=raw["default_language"],
        variables=variables,
        situations=situations,
        # A condition on drawn values alone also protects the steps, from a zero for instance.
        early_constraints=tuple(item for item in constraints if references(item) <= drawn),
        late_constraints=tuple(item for item in constraints if not references(item) <= drawn),
        tables=tables,
        steps=tuple(steps),
        statement=raw["statement"],
        fields=fields,
        mistakes=mistakes,
        hints=hints,
        solution=raw["solution"],
        links=tuple(links),
        assets=frozenset(before.used_assets | after.used_assets),
        placed=frozenset(before.used_fields),
    )


def _check_contents(fields: tuple[FieldBase, ...], rules: BlockRules) -> None:
    """Items are read with the question: they may not give the answer of a written field."""
    written = {
        str(formula["ref"])
        for item in fields
        if item.written
        for formula in item.expressions()
        if set(formula) == {"ref"}
    }
    for item in fields:
        for content in item.contents():
            if content.sentence is not None:
                check_inline(content.sentence, rules, item.field_id, 2)
            elif (
                content.value is not None
                and set(content.value) == {"ref"}
                and content.value["ref"] in written
            ):
                raise ExerciseModelError(f"{item.field_id}: an item gives another answer")


def parse_languages(raw: object) -> tuple[str, ...]:
    """Read the languages of an authored document."""
    if not isinstance(raw, list) or not 1 <= len(raw) <= 8:
        raise ExerciseModelError("languages is a list of 1 to 8 tags")
    for tag in raw:
        try:
            canonical = canonicalize_language_tag(tag) if isinstance(tag, str) else None
        except ValueError:
            canonical = None
        if canonical is None or canonical != tag:
            raise ExerciseModelError(f"not a canonical language tag: {tag!r}")
    if len(set(raw)) != len(raw):
        raise ExerciseModelError("a language is listed twice")
    return tuple(raw)


def _check_sizes(raw: Mapping[str, Any], limits: ModelLimits) -> None:
    for key in _LISTS:
        most = getattr(limits, key)
        if not isinstance(raw.get(key, []), list) or len(raw.get(key, [])) > most:
            raise ExerciseModelError(f"{key} is a list of at most {most}")
    for key in _OBJECTS:
        most = getattr(limits, key)
        if not isinstance(raw.get(key, {}), dict) or len(raw.get(key, {})) > most:
            raise ExerciseModelError(f"{key} is an object with at most {most} names")


def _sequence(raw: Mapping[str, Any], key: str) -> list[Any]:
    value: list[Any] = raw.get(key, [])
    return value


def _mapping(raw: Mapping[str, Any], key: str) -> dict[str, Any]:
    value: dict[str, Any] = raw.get(key, {})
    return value


def _new_name(name: object, checker: ExpressionChecker) -> str:
    if not isinstance(name, str) or _NAME.fullmatch(name) is None:
        raise ExerciseModelError(f"not a valid name: {name!r}")
    if name in checker.names:
        raise ExerciseModelError(f"name defined twice: {name}")
    return name


def _literal(raw: object, where: str, languages: tuple[str, ...]) -> Value:
    """Read a given value: ``num``, ``date``, or a text."""
    if isinstance(raw, dict) and set(raw) == {"num"}:
        return parse_decimal(raw["num"], where)
    if isinstance(raw, dict) and set(raw) == {"date"}:
        return parse_date(raw["date"], where)
    return parse_text(raw, where, languages)


def _tables(raw: Mapping[str, Any], languages: tuple[str, ...]) -> dict[str, LookupTable]:
    tables: dict[str, LookupTable] = {}
    for name, item in raw.items():
        where = f"tables.{name}"
        if _NAME.fullmatch(name) is None or not isinstance(item, dict) or set(item) != {"rows"}:
            raise ExerciseModelError(f"{where}: a table has a valid name and rows")
        rows = item["rows"]
        if not isinstance(rows, list) or not 1 <= len(rows) <= _MAX_TABLE_ROWS:
            raise ExerciseModelError(f"{where}: 1 to {_MAX_TABLE_ROWS} rows")
        found: dict[Value, Value] = {}
        for row in rows:
            if not isinstance(row, list) or len(row) != 2:
                raise ExerciseModelError(f"{where}: a row is a key and a value")
            key = _literal(row[0], where, languages)
            if key in found:
                raise ExerciseModelError(f"{where}: a key is listed twice")
            found[key] = _literal(row[1], where, languages)
        key_types = {type_of(key) for key in found}
        value_types = {type_of(value) for value in found.values()}
        if len(key_types) != 1 or len(value_types) != 1:
            raise ExerciseModelError(f"{where}: keys have one type, and values too")
        tables[name] = LookupTable(key_types.pop(), value_types.pop(), found)
    return tables


def _variable(raw: object, name: str, languages: tuple[str, ...]) -> Variable:
    where = f"variables.{name}"
    kind = raw.get("type") if isinstance(raw, dict) else None
    if not isinstance(raw, dict):
        raise ExerciseModelError(f"{where}: a variable is an object")
    keys = set(raw)
    if kind == "range" and keys == {"type", "min", "max", "step"}:
        low, high, step = (parse_decimal(raw[key], where) for key in ("min", "max", "step"))
        if step <= 0 or high < low:
            raise ExerciseModelError(f"{where}: needs min <= max and a step above 0")
        count = int((high - low) // step) + 1
        if count > MAX_MAGNITUDE:
            raise ExerciseModelError(f"{where}: too many values")
        return RangeVariable(low, step, count)
    if kind == "choice" and {"type", "values"} <= keys <= {"type", "values", "of"}:
        values, of = raw["values"], raw.get("of", "number")
        if not isinstance(values, list) or not 1 <= len(values) <= MAX_CHOICES:
            raise ExerciseModelError(f"{where}: 1 to {MAX_CHOICES} values")
        if of not in {"number", "text"}:
            raise ExerciseModelError(f"{where}: values are numbers or texts")
        read: tuple[Value, ...] = tuple(
            parse_decimal(item, where) if of == "number" else parse_text(item, where, languages)
            for item in values
        )
        if len(set(read)) != len(read):
            raise ExerciseModelError(f"{where}: a value is listed twice")
        return ChoiceVariable(read)
    if kind == "date" and keys == {"type", "min", "max"}:
        first, last = parse_date(raw["min"], where), parse_date(raw["max"], where)
        if last < first:
            raise ExerciseModelError(f"{where}: needs min <= max")
        return DateVariable(first, (last - first).days + 1)
    raise ExerciseModelError(f"{where}: unknown variable")


def _variable_type(variable: Variable) -> ValueType:
    if isinstance(variable, RangeVariable):
        return ValueType.NUMBER
    if isinstance(variable, DateVariable):
        return ValueType.DATE
    return type_of(variable.values[0])


def _situations(
    raw: list[Any], checker: ExpressionChecker, languages: tuple[str, ...]
) -> tuple[Situation, ...]:
    situations: list[Situation] = []
    shape: dict[str, ValueType] | None = None
    for index, item in enumerate(raw):
        where = f"situations[{index}]"
        if not isinstance(item, dict) or not {"id", "set"} <= set(item) <= {"id", "set", "weight"}:
            raise ExerciseModelError(f"{where}: a situation has an id, a set and maybe a weight")
        weight = item.get("weight", 1)
        if isinstance(weight, bool) or not isinstance(weight, int) or not 1 <= weight <= 1000:
            raise ExerciseModelError(f"{where}: weight is an integer from 1 to 1000")
        if not isinstance(item["set"], dict) or len(item["set"]) > EXERCISE_LIMITS.variables:
            raise ExerciseModelError(f"{where}: set gives names and values")
        values = {
            name: _literal(value, f"{where}.{name}", languages)
            for name, value in item["set"].items()
        }
        types = {name: type_of(value) for name, value in values.items()}
        if shape is not None and types != shape:
            raise ExerciseModelError(f"{where}: every situation gives the same names")
        shape = types
        situations.append(Situation(str(item["id"]), weight, values))
    if len({item.situation_id for item in situations}) != len(situations):
        raise ExerciseModelError("two situations have the same id")
    for name, kind in (shape or {}).items():
        checker.names[_new_name(name, checker)] = kind
    return tuple(situations)


def _mistakes(
    raw: list[Any],
    checker: ExpressionChecker,
    fields: tuple[FieldBase, ...],
    languages: tuple[str, ...],
) -> tuple[Mistake, ...]:
    by_id = {item.field_id: item for item in fields}
    mistakes: list[Mistake] = []
    for index, item in enumerate(raw):
        where = f"mistakes[{index}]"
        if not isinstance(item, dict) or set(item) != {"id", "field", "expect", "message"}:
            raise ExerciseModelError(f"{where}: needs id, field, expect and message")
        target = by_id.get(item["field"]) if isinstance(item["field"], str) else None
        if target is None or target.type_name != "number":
            raise ExerciseModelError(f"{where}: names a field that is not a number")
        checker.check(item["expect"], where, ValueType.NUMBER)
        parse_text(item["message"], where, languages)
        if not isinstance(item["id"], str) or _NAME.fullmatch(item["id"]) is None:
            raise ExerciseModelError(f"{where}: not a valid id")
        mistakes.append(Mistake(item["id"], item["field"], item["expect"], item["message"]))
    if len({item.mistake_id for item in mistakes}) != len(mistakes):
        raise ExerciseModelError("two mistakes have the same id")
    return tuple(mistakes)
