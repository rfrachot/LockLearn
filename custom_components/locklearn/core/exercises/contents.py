"""Small pieces of content an item field shows: an option, a line, one side of a pair."""

from __future__ import annotations

import json
from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from typing import Any

from .blocks import BlockView, decimal_text
from .expression import (
    EvaluationError,
    Evaluator,
    Expression,
    ExpressionChecker,
    ExpressionError,
    ValueType,
    check_places,
    parse_text,
    round_places,
)

_KINDS = ("text", "value", "children")


@dataclass(frozen=True, slots=True)
class Content:
    """A text, a computed value, or a sentence with values."""

    text: Any = None
    value: Expression | None = None
    places: int = 0
    unit: Any = None
    sentence: list[Any] | None = None

    def resolve(self, evaluator: Evaluator, view: BlockView) -> list[dict[str, Any]]:
        """Return the pieces of sentence to show."""
        if self.sentence is not None:
            return view.blocks(self.sentence)
        if self.value is None:
            return [{"type": "text", "text": view.text(self.text)}]
        value = evaluator.compute(self.value)
        if isinstance(value, Decimal):
            if round_places(value, self.places) != value:
                raise EvaluationError("a value of the answer would be shown rounded")
            shown: dict[str, Any] = {
                "type": "value",
                "format": "number",
                "places": self.places,
                "value": decimal_text(round_places(value, self.places)),
            }
            if self.unit is not None:
                shown["unit"] = view.text(self.unit)
            return [shown]
        if isinstance(value, date):
            return [{"type": "value", "format": "date", "value": value.isoformat()}]
        assert not isinstance(value, bool)
        return [
            {"type": "text", "text": value.in_language(view.language, view.default_language)},
        ]


def read_content(
    raw: Mapping[str, Any], checker: ExpressionChecker, where: str, languages: tuple[str, ...]
) -> Content:
    """Read the content keys of an item. The caller checks the other keys."""
    kinds = [kind for kind in _KINDS if kind in raw]
    if len(kinds) != 1:
        raise ExpressionError(f"{where}: needs one of text, value and children")
    if kinds != ["value"] and {"places", "unit"} & set(raw):
        raise ExpressionError(f"{where}: only a value has places and a unit")
    if "text" in raw:
        parse_text(raw["text"], where, languages)
        return Content(text=raw["text"])
    if "children" in raw:
        # The names and the pieces are checked with those of the statement.
        if not isinstance(raw["children"], list):
            raise ExpressionError(f"{where}: children is a list")
        return Content(sentence=raw["children"])
    found = checker.check(raw["value"], where)
    if found is ValueType.BOOLEAN:
        raise ExpressionError(f"{where}: a condition cannot be shown")
    if found is not ValueType.NUMBER and {"places", "unit"} & set(raw):
        raise ExpressionError(f"{where}: only a number has places and a unit")
    if "unit" in raw:
        parse_text(raw["unit"], where, languages)
    return Content(
        value=raw["value"],
        places=check_places(raw.get("places", 0), where),
        unit=raw.get("unit"),
    )


CONTENT_KEYS = frozenset({*_KINDS, "places", "unit"})


def content_key(content: object) -> str:
    """Tell two contents apart by what is seen."""
    return json.dumps(content, ensure_ascii=False, sort_keys=True)
