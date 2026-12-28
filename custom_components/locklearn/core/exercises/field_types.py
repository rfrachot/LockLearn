"""The closed list of fields a Pack may use."""

from __future__ import annotations

import re

from .balanced_field import BalancedTableField
from .expression import ExpressionChecker, ExpressionError, parse_decimal, parse_text
from .fields import FieldBase, NumberField
from .item_fields import (
    ChoiceField,
    MatchField,
    OrderField,
    ReconcileField,
    SpotErrorField,
    TextField,
)

_FIELD_ID = re.compile(r"[a-z][a-z0-9_]{0,39}")
FIELD_TYPES: dict[str, type[FieldBase]] = {
    kind.type_name: kind
    for kind in (
        NumberField,
        TextField,
        ChoiceField,
        MatchField,
        OrderField,
        SpotErrorField,
        ReconcileField,
        BalancedTableField,
    )
}


def read_field(
    raw: object, checker: ExpressionChecker, languages: tuple[str, ...], index: int
) -> FieldBase:
    """Read one field of a model."""
    where = f"fields[{index}]"
    if not isinstance(raw, dict):
        raise ExpressionError(f"{where}: a field is an object")
    kind = FIELD_TYPES.get(str(raw.get("type")))
    if kind is None:
        raise ExpressionError(f"{where}: unknown field type {raw.get('type')!r}")
    keys = set(raw) - {"id", "type", "label", "weight", "key"}
    if not kind.required_keys <= keys or keys - kind.required_keys - kind.optional_keys:
        raise ExpressionError(f"{where}: wrong keys {sorted(keys)}")
    field_id = raw.get("id")
    if not isinstance(field_id, str) or _FIELD_ID.fullmatch(field_id) is None:
        raise ExpressionError(f"{where}: id is made of small letters, digits and _")
    parse_text(raw.get("label"), field_id, languages)
    weight = parse_decimal(raw.get("weight", "1"), field_id)
    if not 0 < weight <= 1000:
        raise ExpressionError(f"{field_id}: weight must be above 0 and at most 1000")
    key = raw.get("key", False)
    if not isinstance(key, bool):
        raise ExpressionError(f"{field_id}: key is true or false")
    return kind.read(
        raw,
        checker,
        field_id=field_id,
        label=raw["label"],
        weight=weight,
        key=key,
        languages=languages,
    )
