"""A table with two sides whose totals must be equal (EXERCISE_MODEL.md, section 7).

The Pack brings every word: what a key is, the names of the two sides, and how far a key
may be subdivided.
"""

from __future__ import annotations

import re
from collections.abc import Mapping
from dataclasses import dataclass
from decimal import Decimal
from typing import Any, Self

from .blocks import BlockView, decimal_text
from .expression import (
    EvaluationError,
    Evaluator,
    Expression,
    ExpressionChecker,
    ExpressionError,
    LocalText,
    ValueType,
    check_places,
    parse_decimal,
    parse_text,
    round_places,
)
from .fields import FieldBase, FieldStatus, Judgement, Shuffler
from .numbers import parse_typed_number

SIDES = ("left", "right")
MAX_ROWS = 40
MAX_SOLUTIONS = 8
MAX_KEY_LENGTH = 40
_KEY = re.compile(r"[0-9A-Za-z][0-9A-Za-z._-]{0,39}")


@dataclass(frozen=True, slots=True)
class SolutionRow:
    """One accepted row. A row whose amount is zero is left out of the draw."""

    key: str | Expression
    side: str
    amount: Expression


@dataclass(frozen=True, slots=True)
class _Typed:
    key: str
    side: str
    amount: Decimal
    place: int


@dataclass(frozen=True, slots=True)
class BalancedTableField(FieldBase):
    """Rows with a key and an amount on one of two sides."""

    reference: str
    solutions: tuple[tuple[SolutionRow, ...], ...]
    names: Mapping[str, Any]
    places: int
    unit: Any
    tolerance: Decimal
    # 0 for an exact key, else the shortest key that may stand for a longer one.
    prefix: int
    aggregate: bool

    type_name = "balanced_table"
    written = True
    required_keys = frozenset(
        {"reference", "solutions", "key_label", "left_label", "right_label", "places"}
    )
    optional_keys = frozenset({"unit", "tolerance", "key_match", "aggregate"})

    @classmethod
    def read(cls, raw: dict[str, Any], checker: ExpressionChecker, **common: Any) -> Self:
        where, languages = common["field_id"], common["languages"]
        names = {name: raw[f"{name}_label"] for name in ("key", *SIDES)}
        for text in (*names.values(), *([raw["unit"]] if "unit" in raw else ())):
            parse_text(text, where, languages)
        if not isinstance(raw["reference"], str) or not raw["reference"]:
            raise ExpressionError(f"{where}: reference is the id of a reference table")
        match, prefix = raw.get("key_match", "exact"), 0
        if isinstance(match, dict) and set(match) == {"type", "min_length"}:
            prefix = match["min_length"]
            if match["type"] != "prefix" or isinstance(prefix, bool) or prefix not in range(1, 21):
                raise ExpressionError(f"{where}: a prefix has a min_length from 1 to 20")
        elif match != "exact":
            raise ExpressionError(f"{where}: key_match is exact or a prefix")
        aggregate = raw.get("aggregate", False)
        if not isinstance(aggregate, bool):
            raise ExpressionError(f"{where}: aggregate is true or false")
        tolerance = parse_decimal(raw.get("tolerance", "0"), where)
        if tolerance < 0:
            raise ExpressionError(f"{where}: tolerance cannot be negative")
        solutions = raw["solutions"]
        if not isinstance(solutions, list) or not 1 <= len(solutions) <= MAX_SOLUTIONS:
            raise ExpressionError(f"{where}: 1 to {MAX_SOLUTIONS} solutions")
        return cls(
            **{key: common[key] for key in ("field_id", "label", "weight", "key")},
            reference=raw["reference"],
            solutions=tuple(cls._read_solution(item, checker, where) for item in solutions),
            names=names,
            places=check_places(raw["places"], where),
            unit=raw.get("unit"),
            tolerance=tolerance,
            prefix=prefix,
            aggregate=aggregate,
        )

    @staticmethod
    def _read_solution(
        raw: object, checker: ExpressionChecker, where: str
    ) -> tuple[SolutionRow, ...]:
        if not isinstance(raw, list) or not 2 <= len(raw) <= MAX_ROWS:
            raise ExpressionError(f"{where}: a solution has 2 to {MAX_ROWS} rows")
        rows = []
        for item in raw:
            if not isinstance(item, dict) or set(item) != {"key", "side", "amount"}:
                raise ExpressionError(f"{where}: a row has a key, a side and an amount")
            key = item["key"]
            if isinstance(key, dict):
                checker.check(key, where, ValueType.TEXT)
            elif not isinstance(key, str) or _KEY.fullmatch(key) is None:
                raise ExpressionError(f"{where}: not a valid key: {key!r}")
            if item["side"] not in SIDES:
                raise ExpressionError(f"{where}: a side is left or right")
            checker.check(item["amount"], where, ValueType.NUMBER)
            rows.append(SolutionRow(key, item["side"], item["amount"]))
        return tuple(rows)

    @property
    def fixed_keys(self) -> frozenset[str]:
        """Return the keys known without a draw."""
        return frozenset(
            row.key for rows in self.solutions for row in rows if isinstance(row.key, str)
        )

    def formulas(self) -> tuple[Expression, ...]:
        return tuple(row.amount for rows in self.solutions for row in rows)

    def _rows(self, evaluator: Evaluator, rows: tuple[SolutionRow, ...]) -> list[dict[str, Any]]:
        found: dict[tuple[str, str], Decimal] = {}
        for row in rows:
            amount = evaluator.number(row.amount)
            if round_places(amount, self.places) != amount:
                raise EvaluationError(f"{self.field_id}: an amount is not rounded")
            if amount < 0:
                raise EvaluationError(f"{self.field_id}: an amount is negative")
            if amount == 0:
                continue
            key = row.key
            if not isinstance(key, str):
                value = evaluator.compute(key)
                assert isinstance(value, LocalText)
                key = value.entries[0][1]
                if _KEY.fullmatch(key) is None:
                    raise EvaluationError(f"{self.field_id}: not a valid key: {key!r}")
            if (key, row.side) in found and not self.aggregate:
                raise EvaluationError(f"{self.field_id}: two rows have the same key and side")
            found[(key, row.side)] = found.get((key, row.side), Decimal(0)) + amount
        totals = {
            side: sum((v for (_key, s), v in found.items() if s == side), Decimal(0))
            for side in SIDES
        }
        if not found or totals["left"] != totals["right"]:
            raise EvaluationError(f"{self.field_id}: a solution is not balanced")
        return [
            {
                "key": key,
                "side": side,
                "amount": decimal_text(round_places(amount, self.places)),
            }
            for (key, side), amount in found.items()
        ]

    def expect(self, evaluator: Evaluator, view: BlockView, shuffler: Shuffler) -> dict[str, Any]:
        return {
            "solutions": [self._rows(evaluator, rows) for rows in self.solutions],
            "places": self.places,
            "unit": None if self.unit is None else view.text(self.unit),
        }

    def carried(
        self, evaluator: Evaluator, expected: Mapping[str, Any]
    ) -> Mapping[str, Any] | None:
        return {**expected, "solutions": [self._rows(evaluator, rows) for rows in self.solutions]}

    def shown(self, expected: Mapping[str, Any], view: BlockView) -> dict[str, Any]:
        return {
            **self.common_view(view),
            **{f"{name}_label": view.text(text) for name, text in self.names.items()},
            "reference": self.reference,
            "places": self.places,
            "unit": expected["unit"],
        }

    # --- grading ---------------------------------------------------------------

    def judge(self, expected: Mapping[str, Any], answer: object, *, language: str) -> Judgement:
        if answer is None or answer in ("", []):
            return Judgement(FieldStatus.BLANK)
        if not isinstance(answer, list) or len(answer) > MAX_ROWS:
            return Judgement(FieldStatus.UNRECOGNIZED)
        typed: list[_Typed] = []
        shown: list[dict[str, Any]] = []
        unread: list[int] = []
        for place, row in enumerate(answer):
            read = self._read_row(row, place, expected["unit"], language)
            if isinstance(read, _Typed):
                typed.append(read)
                shown.append(
                    {"key": read.key, "side": read.side, "amount": decimal_text(read.amount)}
                )
            elif read:
                unread.append(place)
        if not typed and not unread:
            return Judgement(FieldStatus.BLANK)
        best = max(
            (
                self._judge_solution(rows, typed, index)
                for index, rows in enumerate(expected["solutions"])
            ),
            key=lambda item: item[0],
        )
        share, details = best
        given = {"type": "rows", "rows": shown}
        if unread:
            # What was read still counts when an exam ends by itself.
            return Judgement(
                FieldStatus.UNRECOGNIZED, self.weight * share, given, {**details, "unread": unread}
            )
        if share == 1:
            return Judgement(FieldStatus.CORRECT, self.weight, given, details)
        status = FieldStatus.PARTIAL if share > 0 else FieldStatus.WRONG
        return Judgement(status, self.weight * share, given, details)

    @staticmethod
    def _read_row(row: object, place: int, unit: str | None, language: str) -> _Typed | bool:
        """Return a row, False when it is empty, True when it cannot be read."""
        if not isinstance(row, dict) or set(row) - {"key", *SIDES}:
            return True
        cells = {name: row.get(name) or "" for name in ("key", *SIDES)}
        if not all(isinstance(cell, str) for cell in cells.values()):
            return True
        key = cells["key"].strip()
        filled = [side for side in SIDES if cells[side].strip()]
        if not key and not filled:
            return False
        if len(key) > MAX_KEY_LENGTH or not key or len(filled) != 1:
            return True
        amount = parse_typed_number(cells[filled[0]], language=language, unit=unit)
        if amount is None or amount <= 0:
            return True
        return _Typed(key, filled[0], amount, place)

    def _accepts(self, wanted: str, key: str) -> bool:
        if key.casefold() == wanted.casefold():
            return True
        # Both ways: the Pack may expect a detailed key and accept its parent.
        short, long = sorted((wanted.casefold(), key.casefold()), key=len)
        return bool(self.prefix) and len(short) >= self.prefix and long.startswith(short)

    def _judge_solution(
        self, rows: list[dict[str, Any]], typed: list[_Typed], index: int
    ) -> tuple[Decimal, dict[str, Any]]:
        """Score rows against one solution: key and side, then amount, then equal totals."""
        groups: dict[int, list[_Typed]] = {}
        loose: list[_Typed] = []
        for row in typed:
            places = [
                place
                for place, wanted in enumerate(rows)
                if wanted["side"] == row.side and self._accepts(str(wanted["key"]), row.key)
            ]
            # The nearest key first, then the row whose amount is the same.
            places.sort(
                key=lambda place: (
                    -len(str(rows[place]["key"])),
                    Decimal(rows[place]["amount"]) != row.amount,
                )
            )
            free = [place for place in places if place not in groups]
            if self.aggregate and places:
                groups.setdefault(places[0], []).append(row)
            elif free:
                groups[free[0]] = [row]
            else:
                loose.append(row)
        marks = {row.place: "extra" for row in loose}
        points = 0
        for place, found in groups.items():
            points += 1
            total = sum((row.amount for row in found), Decimal(0))
            right = abs(total - Decimal(rows[place]["amount"])) <= self.tolerance
            points += right
            for row in found:
                marks[row.place] = "right" if right else "amount"
        # A row written instead of another only loses it. More rows than needed cost twice.
        missing = len(rows) - len(groups)
        for row in loose[:missing]:
            marks[row.place] = "key"
        points -= 2 * max(0, len(loose) - missing)
        totals = {
            side: sum((row.amount for row in typed if row.side == side), Decimal(0))
            for side in SIDES
        }
        balanced = totals["left"] == totals["right"]
        # Equal totals say nothing when no row is right.
        points += balanced and bool(groups)
        turned = bool(typed) and not groups and self._turned(rows, typed)
        share = Decimal(max(0, points)) / (2 * len(rows) + 1)
        return share, {
            "solution": index,
            "rows": [marks[row.place] for row in typed],
            "balanced": balanced,
            "turned": turned,
        }

    def _turned(self, rows: list[dict[str, Any]], typed: list[_Typed]) -> bool:
        """Tell whether every row is right but on the other side."""
        if len(rows) != len(typed):
            return False
        left = list(rows)
        for row in typed:
            for wanted in left:
                if (
                    wanted["side"] != row.side
                    and self._accepts(str(wanted["key"]), row.key)
                    and Decimal(wanted["amount"]) == row.amount
                ):
                    left.remove(wanted)
                    break
            else:
                return False
        return True

    def right_answer(self, expected: Mapping[str, Any]) -> object:
        return [{"key": row["key"], row["side"]: row["amount"]} for row in expected["solutions"][0]]

    def correction(self, expected: Mapping[str, Any]) -> dict[str, Any]:
        return {"type": "rows", "solutions": expected["solutions"]}
