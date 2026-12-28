"""Closed tree of blocks for authored texts: exercises, lessons, cases (ADR-0073).

A Pack writes the tree, the backend checks it and fills in the drawn values, the panel
draws each kind of node itself. There is no HTML and no Markdown anywhere.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, field
from datetime import date
from decimal import Decimal
from typing import Any

from .expression import (
    ExpressionError,
    LocalText,
    Value,
    ValueType,
    check_places,
    parse_text,
    round_places,
)

MAX_BLOCK_DEPTH = 12
_TEXT_KEYS = frozenset(
    {
        "text",
        "alt",
        "caption",
        "title",
        "label",
        "detail",
        "key_label",
        "left_label",
        "right_label",
    }
)
TONES = frozenset({"info", "tip", "warning", "example", "definition"})
_VALUE_FORMATS = {
    "number": ValueType.NUMBER,
    "text": ValueType.TEXT,
    "date": ValueType.DATE,
}


class BlockError(ValueError):
    """Raised when an authored block is not acceptable."""


@dataclass(slots=True)
class BlockRules:
    """What one kind of document may contain, and what was found in it."""

    languages: tuple[str, ...]
    names: Mapping[str, ValueType] = field(default_factory=dict)
    fields: frozenset[str] = frozenset()
    headings: bool = False
    max_nodes: int = 2048
    max_text: int = 65_536
    max_rows: int = 100
    max_columns: int = 12
    nodes: int = 0
    text_length: int = 0
    used_names: set[str] = field(default_factory=set)
    used_fields: list[str] = field(default_factory=list)
    used_assets: set[str] = field(default_factory=set)

    def node(self, where: str, depth: int) -> None:
        self.nodes += 1
        if self.nodes > self.max_nodes or depth > MAX_BLOCK_DEPTH:
            raise BlockError(f"{where}: too many nodes")

    def text(self, raw: object, where: str) -> LocalText:
        try:
            text = parse_text(raw, where, self.languages)
        except ExpressionError as err:
            raise BlockError(str(err)) from err
        self.text_length += max(len(value) for _language, value in text.entries)
        if self.text_length > self.max_text:
            raise BlockError(f"{where}: too much text")
        return text


def _keys(raw: object, where: str, required: set[str], optional: set[str]) -> dict[str, Any]:
    if not isinstance(raw, dict):
        raise BlockError(f"{where}: a node is an object")
    keys = set(raw)
    if not required <= keys or keys - required - optional - {"type"}:
        raise BlockError(f"{where}: wrong keys {sorted(keys)}")
    return raw


def _list(raw: object, where: str, *, most: int = 512) -> list[Any]:
    if not isinstance(raw, list) or not raw or len(raw) > most:
        raise BlockError(f"{where}: needs a list of 1 to {most} nodes")
    return raw


def check_blocks(raw: object, rules: BlockRules, where: str, *, depth: int = 1) -> None:
    """Refuse a list of blocks that the panel could not draw."""
    for index, block in enumerate(_list(raw, where)):
        _check_block(block, rules, f"{where}[{index}]", depth)


def _check_block(raw: object, rules: BlockRules, where: str, depth: int) -> None:
    rules.node(where, depth)
    kind = raw.get("type") if isinstance(raw, dict) else None
    if kind == "paragraph":
        check_inline(_keys(raw, where, {"children"}, set())["children"], rules, where, depth + 1)
    elif kind == "heading" and rules.headings:
        node = _keys(raw, where, {"level", "children"}, set())
        if node["level"] not in (2, 3, 4) or isinstance(node["level"], bool):
            raise BlockError(f"{where}: a heading has level 2, 3 or 4")
        check_inline(node["children"], rules, where, depth + 1)
    elif kind == "list":
        node = _keys(raw, where, {"items"}, {"ordered"})
        if not isinstance(node.get("ordered", False), bool):
            raise BlockError(f"{where}: ordered is true or false")
        for index, item in enumerate(_list(node["items"], where, most=100)):
            check_inline(item, rules, f"{where}.items[{index}]", depth + 1)
    elif kind == "table":
        _check_table(_keys(raw, where, {"rows"}, {"header", "caption"}), rules, where, depth)
    elif kind == "callout":
        node = _keys(raw, where, {"tone", "children"}, {"title"})
        if node["tone"] not in TONES:
            raise BlockError(f"{where}: unknown tone")
        if "title" in node:
            rules.text(node["title"], where)
        check_blocks(node["children"], rules, where, depth=depth + 1)
    elif kind == "image":
        node = _keys(raw, where, {"asset_id", "alt"}, {"caption"})
        if not isinstance(node["asset_id"], str) or not node["asset_id"]:
            raise BlockError(f"{where}: an image needs an asset")
        rules.used_assets.add(node["asset_id"])
        rules.text(node["alt"], where)
        if "caption" in node:
            rules.text(node["caption"], where)
    elif kind == "formula":
        node = _keys(raw, where, {"children"}, set())
        _check_formula(node["children"], rules, where, depth + 1)
    elif kind == "diagram":
        _check_diagram(_keys(raw, where, {"layout", "nodes"}, {"caption"}), rules, where, depth)
    elif kind == "two_sided":
        _check_two_sided(raw, rules, where, depth)
    else:
        raise BlockError(f"{where}: unknown block {kind!r}")


def _check_two_sided(raw: object, rules: BlockRules, where: str, depth: int) -> None:
    """Check rows with an amount on one of two sides, shown as a list or as a T."""
    labels = {"key_label", "left_label", "right_label"}
    node = _keys(raw, where, {"layout", "rows", *labels}, {"title", "total"})
    if node["layout"] not in ("list", "t"):
        raise BlockError(f"{where}: the layout is list or t")
    for name in (*sorted(labels), *(("title",) if "title" in node else ())):
        rules.text(node[name], where)
    rows = list(_list(node["rows"], where, most=rules.max_rows))
    total = [node["total"]] if "total" in node else []
    for row in (*rows, *total):
        rules.node(where, depth + 1)
        entry = _keys(row, where, {"label"}, {"key", "left", "right"})
        rules.text(entry["label"], where)
        if not isinstance(entry.get("key", ""), str) or len(entry.get("key", "")) > 40:
            raise BlockError(f"{where}: a key is a short text")
        for side in ("left", "right"):
            if side in entry:
                check_inline(entry[side], rules, where, depth + 1)


def _check_table(node: dict[str, Any], rules: BlockRules, where: str, depth: int) -> None:
    rows = _list(node["rows"], where, most=rules.max_rows)
    if "caption" in node:
        rules.text(node["caption"], where)
    if "header" in node:
        rows = [node["header"], *rows]
    widths = set()
    for index, row in enumerate(rows):
        cells = _list(row, f"{where}.rows[{index}]", most=rules.max_columns)
        widths.add(len(cells))
        for cell in cells:
            if cell != []:  # An empty cell is an empty list.
                check_inline(cell, rules, f"{where}.rows[{index}]", depth + 1)
    if len(widths) != 1:
        raise BlockError(f"{where}: every row has the same number of cells")


def _check_diagram(node: dict[str, Any], rules: BlockRules, where: str, depth: int) -> None:
    if node["layout"] not in {"steps", "tree"}:
        raise BlockError(f"{where}: a diagram is made of steps or is a tree")
    if "caption" in node:
        rules.text(node["caption"], where)

    def visit(raw: object, level: int) -> None:
        rules.node(where, depth + level)
        entry = _keys(raw, where, {"label"}, {"detail", "children"})
        rules.text(entry["label"], where)
        if "detail" in entry:
            rules.text(entry["detail"], where)
        if "children" in entry:
            if node["layout"] != "tree" or level >= 5:
                raise BlockError(f"{where}: only a tree has children, on five levels at most")
            for child in _list(entry["children"], where, most=12):
                visit(child, level + 1)

    for entry in _list(node["nodes"], where, most=24):
        visit(entry, 1)


def check_inline(raw: object, rules: BlockRules, where: str, depth: int) -> None:
    """Check the pieces of one sentence."""
    for item in _list(raw, where):
        rules.node(where, depth)
        kind = item.get("type") if isinstance(item, dict) else None
        if kind == "text":
            rules.text(_keys(item, where, {"text"}, set())["text"], where)
        elif kind in {"strong", "emphasis"}:
            node = _keys(item, where, {"children"}, set())
            check_inline(node["children"], rules, where, depth + 1)
        elif kind == "line_break":
            _keys(item, where, set(), set())
        elif kind == "value":
            _check_value(item, rules, where)
        elif kind == "field":
            name = _keys(item, where, {"id"}, set())["id"]
            if name not in rules.fields or name in rules.used_fields:
                raise BlockError(f"{where}: unknown or repeated field {name!r}")
            rules.used_fields.append(name)
        else:
            raise BlockError(f"{where}: unknown piece of text {kind!r}")


def _check_value(raw: object, rules: BlockRules, where: str) -> None:
    node = _keys(raw, where, {"ref", "format"}, {"places", "unit"})
    wanted = _VALUE_FORMATS.get(str(node["format"]))
    name = node["ref"]
    if wanted is None or not isinstance(name, str) or rules.names.get(name) is not wanted:
        raise BlockError(f"{where}: {name!r} is unknown or is not a {node['format']}")
    if node["format"] == "number":
        try:
            check_places(node.get("places", 0), where)
        except ExpressionError as err:
            raise BlockError(str(err)) from err
        if "unit" in node:
            rules.text(node["unit"], where)
    elif "places" in node or "unit" in node:
        raise BlockError(f"{where}: only a number has places and a unit")
    rules.used_names.add(name)


def _check_formula(raw: object, rules: BlockRules, where: str, depth: int) -> None:
    for item in _list(raw, where, most=64):
        rules.node(where, depth)
        kind = item.get("type") if isinstance(item, dict) else None
        if kind == "text":
            rules.text(_keys(item, where, {"text"}, set())["text"], where)
        elif kind == "value":
            _check_value(item, rules, where)
        elif kind in {"fraction", "power", "index"}:
            names = {
                "fraction": ("top", "bottom"),
                "power": ("base", "exponent"),
                "index": ("base", "index"),
            }[kind]
            node = _keys(item, where, set(names), set())
            for name in names:
                _check_formula(node[name], rules, where, depth + 1)
        else:
            raise BlockError(f"{where}: unknown piece of formula {kind!r}")


# --- what the panel receives --------------------------------------------------


@dataclass(frozen=True, slots=True)
class BlockView:
    """Fill checked blocks with values, in one language."""

    language: str
    default_language: str
    values: Mapping[str, Value] = field(default_factory=dict)

    def text(self, raw: object) -> str:
        """Return one authored text in the language of the view."""
        if isinstance(raw, str):
            return raw
        assert isinstance(raw, dict)
        entries = tuple((str(key), str(value)) for key, value in raw.items())
        return LocalText(entries).in_language(self.language, self.default_language)

    def blocks(self, raw: list[Any]) -> list[dict[str, Any]]:
        """Return the blocks to send."""
        return [self._node(block) for block in raw]

    def _node(self, node: Mapping[str, Any]) -> dict[str, Any]:
        if node["type"] == "value":
            return self._value(node)
        shown: dict[str, Any] = {}
        for key, item in node.items():
            if key in _TEXT_KEYS:
                shown[key] = self.text(item)
            elif isinstance(item, list):
                shown[key] = self._items(item)
            elif isinstance(item, dict):
                shown[key] = self._diagram_or_node(item)
            else:
                shown[key] = item
        return shown

    def _items(self, items: list[Any]) -> list[Any]:
        return [
            self._items(item) if isinstance(item, list) else self._diagram_or_node(item)
            for item in items
        ]

    def _diagram_or_node(self, item: Mapping[str, Any]) -> dict[str, Any]:
        return self._node(item if "type" in item else {"type": "node", **item})

    def _value(self, node: Mapping[str, Any]) -> dict[str, Any]:
        value = self.values[str(node["ref"])]
        if isinstance(value, LocalText):
            return {
                "type": "text",
                "text": value.in_language(self.language, self.default_language),
            }
        if isinstance(value, date):
            return {"type": "value", "format": "date", "value": value.isoformat()}
        assert isinstance(value, Decimal)
        shown: dict[str, Any] = {
            "type": "value",
            "format": "number",
            "places": int(node.get("places", 0)),
        }
        shown["value"] = decimal_text(round_places(value, shown["places"]))
        if "unit" in node:
            shown["unit"] = self.text(node["unit"])
        return shown


def decimal_text(value: Decimal) -> str:
    """Write a decimal without exponent."""
    return format(value, "f")


_INLINE = frozenset(
    {"text", "strong", "emphasis", "line_break", "value", "fraction", "power", "index"}
)


def plain_text(blocks: list[Any]) -> str:
    """Return the words of resolved blocks, for a search or a list."""

    def read(item: object) -> str:
        if isinstance(item, list):
            # Pieces of one sentence follow each other: they hold their own spaces.
            inline = all(isinstance(child, dict) and child.get("type") in _INLINE for child in item)
            return ("" if inline else " ").join(read(child) for child in item)
        if not isinstance(item, dict):
            return ""
        if item.get("type") == "line_break":
            return " "
        return ("" if item.get("type") in {"power", "index"} else " ").join(
            child if isinstance(child, str) else read(child)
            for key, child in item.items()
            if isinstance(child, (list, dict))
            or (isinstance(child, str) and key in _TEXT_KEYS - {"alt"})
        )

    return " ".join(read(blocks).split())
