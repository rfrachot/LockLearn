"""Read a number as people type it (EXERCISE_MODEL.md, section 5)."""

from __future__ import annotations

import re
from decimal import Decimal

from .expression import MAX_MAGNITUDE

MAX_TYPED_LENGTH = 40
_SPACES = re.compile(r"[\s\u00a0\u2009\u202f]+")
_GROUPED = re.compile(r"[0-9]{1,3}( [0-9]{3})+")
_DECIMAL_COMMA = frozenset({"fr"})


def parse_typed_number(
    text: str, *, language: str = "en", unit: str | None = None
) -> Decimal | None:
    """Return the number, or None when the text cannot be read with certainty."""
    cleaned = _SPACES.sub(" ", text).strip()
    if not cleaned or len(cleaned) > MAX_TYPED_LENGTH:
        return None
    if unit:
        cleaned = _without_unit(cleaned, _SPACES.sub(" ", unit).strip())
    sign = 1
    if cleaned[:1] in {"+", "-", "\u2212"}:
        sign = 1 if cleaned[0] == "+" else -1
        cleaned = cleaned[1:].strip()
    if unit and sign == -1:
        cleaned = _without_unit(cleaned, _SPACES.sub(" ", unit).strip())
    normalized = _normalize(cleaned, decimal_comma=language.split("-", 1)[0] in _DECIMAL_COMMA)
    if normalized is None or re.fullmatch(r"[0-9]+(\.[0-9]+)?", normalized) is None:
        return None
    value = Decimal(normalized)
    if value > MAX_MAGNITUDE:
        return None
    return value * sign if value else Decimal(0)


def _without_unit(text: str, unit: str) -> str:
    folded, wanted = text.casefold(), unit.casefold()
    if folded.endswith(wanted):
        return text[: len(text) - len(unit)].strip()
    if folded.startswith(wanted):
        return text[len(unit) :].strip()
    return text


def _ungroup(whole: str, separator: str) -> str | None:
    """Remove thousands separators, only when every group has three digits."""
    first, *others = whole.split(separator)
    if not 1 <= len(first) <= 3 or not first.isascii() or not first.isdigit():
        return None
    if any(len(group) != 3 or not group.isdigit() for group in others):
        return None
    return first + "".join(others)


def _normalize(text: str, *, decimal_comma: bool) -> str | None:
    grouped = " " in text
    if grouped:
        whole = re.split(r"[.,]", text, maxsplit=1)[0]
        if _GROUPED.fullmatch(whole) is None:
            return None
        text = whole.replace(" ", "") + text[len(whole) :]
    marks = {mark for mark in ".," if mark in text}
    if len(marks) == 2:
        if grouped:
            return None
        decimal = max(marks, key=text.rfind)
        whole, _mark, fraction = text.rpartition(decimal)
        joined = _ungroup(whole, "." if decimal == "," else ",")
        return None if joined is None else f"{joined}.{fraction}"
    if not marks:
        return text
    [mark] = marks
    if text.count(mark) > 1:
        return None if grouped else _ungroup(text, mark)
    whole, _mark, fraction = text.partition(mark)
    ambiguous = (
        not grouped and len(fraction) == 3 and 1 <= len(whole) <= 3 and not whole.startswith("0")
    )
    if ambiguous and decimal_comma != (mark == ","):
        return whole + fraction
    return f"{whole}.{fraction}"
