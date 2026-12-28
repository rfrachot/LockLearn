"""Answers made of a text or of items: choose, match, put in order, find errors, group.

Items are shown in a drawn order, with ids that are only their place in it.
"""

from __future__ import annotations

import unicodedata
from collections import Counter
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from decimal import Decimal
from itertools import pairwise
from typing import Any, ClassVar, Self

from .blocks import BlockView
from .contents import CONTENT_KEYS, Content, content_key, read_content
from .expression import (
    EvaluationError,
    Evaluator,
    Expression,
    ExpressionChecker,
    ExpressionError,
    LocalText,
    ValueType,
    parse_text,
)
from .fields import FieldBase, FieldStatus, Judgement, Shuffler

MAX_TYPED_TEXT = 500


def _items(raw: object, where: str, least: int, most: int) -> list[dict[str, Any]]:
    if (
        not isinstance(raw, list)
        or not least <= len(raw) <= most
        or not all(isinstance(item, dict) for item in raw)
    ):
        raise ExpressionError(f"{where}: needs {least} to {most} items")
    return raw


def _read_item(
    raw: Mapping[str, Any],
    checker: ExpressionChecker,
    where: str,
    languages: tuple[str, ...],
    extra: frozenset[str] = frozenset(),
) -> Content:
    if unknown := set(raw) - CONTENT_KEYS - extra:
        raise ExpressionError(f"{where}: wrong keys {sorted(unknown)}")
    return read_content(raw, checker, where, languages)


def _common(common: Mapping[str, Any]) -> dict[str, Any]:
    return {key: common[key] for key in ("field_id", "label", "weight", "key")}


def _placed(
    contents: list[Any], order: list[int], ids: dict[int, str] | None = None
) -> list[dict[str, Any]]:
    """Return items in a drawn order; ``ids`` receives the id of each original index."""
    shown = []
    for place, index in enumerate(order, start=1):
        if ids is not None:
            ids[index] = str(place)
        shown.append({"id": str(place), "content": contents[index]})
    return shown


def _ids(raw: object, known: Iterable[str]) -> list[str] | None:
    """Read a list of ids, or None when it is not one."""
    allowed = set(known)
    if (
        not isinstance(raw, list)
        or not all(isinstance(item, str) and item in allowed for item in raw)
        or len(set(raw)) != len(raw)
    ):
        return None
    return raw


def _known(items: Iterable[Mapping[str, Any]]) -> list[str]:
    return [str(item["id"]) for item in items]


def _shared(weight: Decimal, right: int, total: int, given: Any, message: Any = None) -> Judgement:
    """Give a part of the weight."""
    if right >= total:
        return Judgement(FieldStatus.CORRECT, weight, given)
    if right <= 0:
        status = FieldStatus.WRONG if message is None else FieldStatus.KNOWN_MISTAKE
        return Judgement(status, given=given, message=message)
    return Judgement(FieldStatus.PARTIAL, weight * right / total, given, message=message)


def normalized(text: str) -> str:
    """Leave case, spaces and punctuation out of a comparison. Accents count."""
    folded = unicodedata.normalize("NFKC", text).casefold()
    return " ".join(
        "".join(
            " " if unicodedata.category(char).startswith("P") else char for char in folded
        ).split()
    )


def _exact(text: str) -> str:
    return " ".join(unicodedata.normalize("NFC", text).replace("\u2019", "'").split())


@dataclass(frozen=True, slots=True)
class TextField(FieldBase):
    """A word or a short text typed by the learner."""

    accept: tuple[Any, ...]
    normal: bool

    type_name = "text"
    written = True
    inline = True
    required_keys = frozenset({"accept"})
    optional_keys = frozenset({"grading"})

    @classmethod
    def read(cls, raw: dict[str, Any], checker: ExpressionChecker, **common: Any) -> Self:
        where, languages = common["field_id"], common["languages"]
        accept, grading = raw["accept"], raw.get("grading", "normalized")
        if not isinstance(accept, list) or not 1 <= len(accept) <= 20:
            raise ExpressionError(f"{where}: accept is a list of 1 to 20 texts")
        if grading not in ("exact", "normalized"):
            raise ExpressionError(f"{where}: grading is exact or normalized")
        for item in accept:
            if isinstance(item, dict) and set(item) == {"ref"}:
                checker.check(item, where, ValueType.TEXT)
                continue
            for _language, text in parse_text(item, where, languages).entries:
                if not normalized(text) or len(text) > MAX_TYPED_TEXT:
                    raise ExpressionError(f"{where}: an accepted text is empty or too long")
        return cls(**_common(common), accept=tuple(accept), normal=grading == "normalized")

    def expressions(self) -> tuple[Expression, ...]:
        return tuple(
            item for item in self.accept if isinstance(item, dict) and set(item) == {"ref"}
        )

    def expect(self, evaluator: Evaluator, view: BlockView, shuffler: Shuffler) -> dict[str, Any]:
        texts = []
        for item in self.accept:
            if isinstance(item, dict) and set(item) == {"ref"}:
                value = evaluator.compute(item)
                assert isinstance(value, LocalText)
                texts.append(value.in_language(view.language, view.default_language))
            else:
                texts.append(view.text(item))
        return {"texts": texts, "normal": self.normal}

    def shown(self, expected: Mapping[str, Any], view: BlockView) -> dict[str, Any]:
        return self.common_view(view)

    def judge(self, expected: Mapping[str, Any], answer: object, *, language: str) -> Judgement:
        if answer is None or (isinstance(answer, str) and not answer.strip()):
            return Judgement(FieldStatus.BLANK)
        if not isinstance(answer, str) or len(answer) > MAX_TYPED_TEXT:
            return Judgement(FieldStatus.UNRECOGNIZED)
        form = normalized if expected["normal"] else _exact
        given = {"type": "text", "text": answer.strip()}
        if form(answer) in {form(str(text)) for text in expected["texts"]}:
            return Judgement(FieldStatus.CORRECT, self.weight, given)
        return Judgement(FieldStatus.WRONG, given=given)

    def right_answer(self, expected: Mapping[str, Any]) -> object:
        return expected["texts"][0]

    def correction(self, expected: Mapping[str, Any]) -> dict[str, Any]:
        return {"type": "text", "text": expected["texts"][0]}


@dataclass(frozen=True, slots=True)
class _MarkField(FieldBase):
    """Items to mark, some of them right. The base of a choice and of a search for errors."""

    items: tuple[Content, ...]
    right: frozenset[int]
    messages: Mapping[int, Any]

    shown_key: ClassVar[str] = "options"

    def contents(self) -> tuple[Content, ...]:
        return self.items

    @classmethod
    def _read_items(
        cls,
        raw: object,
        checker: ExpressionChecker,
        common: Mapping[str, Any],
        mark: str,
        most: int,
    ) -> dict[str, Any]:
        where, languages = str(common["field_id"]), common["languages"]
        contents, right, messages = [], set(), {}
        for index, item in enumerate(_items(raw, where, 2, most)):
            contents.append(
                _read_item(item, checker, where, languages, frozenset({mark, "message"}))
            )
            marked = item.get(mark, False)
            if not isinstance(marked, bool):
                raise ExpressionError(f"{where}: {mark} is true or false")
            if marked:
                right.add(index)
            if "message" in item:
                if marked:
                    raise ExpressionError(f"{where}: a message explains a wrong choice")
                parse_text(item["message"], where, languages)
                messages[index] = item["message"]
        if not right:
            raise ExpressionError(f"{where}: no item is {mark}")
        return {"items": tuple(contents), "right": frozenset(right), "messages": messages}

    def expressions(self) -> tuple[Expression, ...]:
        values = (self.items[index].value for index in sorted(self.right))
        return tuple(value for value in values if value is not None)

    def _drawn(
        self, evaluator: Evaluator, view: BlockView, order: list[int], contents: list[Any]
    ) -> dict[str, Any]:
        ids: dict[int, str] = {}
        return {
            "items": _placed(contents, order, ids),
            "right": sorted((ids[index] for index in self.right if index in ids), key=int),
            "messages": {
                ids[index]: view.text(message)
                for index, message in self.messages.items()
                if index in ids
            },
        }

    def shown(self, expected: Mapping[str, Any], view: BlockView) -> dict[str, Any]:
        return {**self.common_view(view), self.shown_key: expected["items"]}

    def judge(self, expected: Mapping[str, Any], answer: object, *, language: str) -> Judgement:
        if answer is None or answer in ("", []):
            return Judgement(FieldStatus.BLANK)
        picked = _ids(answer, _known(expected["items"]))
        if picked is None:
            return Judgement(FieldStatus.UNRECOGNIZED)
        return self._judge_picked(expected, picked)

    def _judge_picked(self, expected: Mapping[str, Any], picked: list[str]) -> Judgement:
        right = set(expected["right"])
        false = [item for item in picked if item not in right]
        hits = len(picked) - len(false)
        # A false mark costs what a right one gives: marking everything earns nothing.
        messages = [expected["messages"][item] for item in false if item in expected["messages"]]
        return _shared(
            self.weight,
            hits - len(false),
            len(right),
            {"type": "items", "ids": picked},
            messages[0] if messages else None,
        )

    def right_answer(self, expected: Mapping[str, Any]) -> object:
        return list(expected["right"])

    def correction(self, expected: Mapping[str, Any]) -> dict[str, Any]:
        return {"type": "items", "ids": list(expected["right"])}


@dataclass(frozen=True, slots=True)
class ChoiceField(_MarkField):
    """One or several options."""

    multiple: bool

    type_name = "choice"
    required_keys = frozenset({"options"})
    optional_keys = frozenset({"multiple"})

    @classmethod
    def read(cls, raw: dict[str, Any], checker: ExpressionChecker, **common: Any) -> Self:
        where, multiple = common["field_id"], raw.get("multiple", False)
        if not isinstance(multiple, bool):
            raise ExpressionError(f"{where}: multiple is true or false")
        read = cls._read_items(raw["options"], checker, common, "correct", 6)
        if not multiple and len(read["right"]) != 1:
            raise ExpressionError(f"{where}: a single choice has one correct option")
        return cls(**_common(common), **read, multiple=multiple)

    @property
    def can_be_placed(self) -> bool:
        return not self.multiple

    def expect(self, evaluator: Evaluator, view: BlockView, shuffler: Shuffler) -> dict[str, Any]:
        contents = [item.resolve(evaluator, view) for item in self.items]
        # Right options first, so that a wrong one with the same value is the one that goes.
        seen: set[str] = set()
        kept = []
        for index in sorted(range(len(contents)), key=lambda item: (item not in self.right, item)):
            if (key := content_key(contents[index])) not in seen:
                seen.add(key)
                kept.append(index)
        if len(kept) < 2:
            raise EvaluationError(f"{self.field_id}: fewer than two different options")
        kept.sort()
        order = [kept[place] for place in shuffler.shuffled(self.field_id, len(kept))]
        return self._drawn(evaluator, view, order, contents)

    def shown(self, expected: Mapping[str, Any], view: BlockView) -> dict[str, Any]:
        return {**_MarkField.shown(self, expected, view), "multiple": self.multiple}

    def judge(self, expected: Mapping[str, Any], answer: object, *, language: str) -> Judgement:
        if not self.multiple and isinstance(answer, list) and len(answer) > 1:
            return Judgement(FieldStatus.UNRECOGNIZED)
        return _MarkField.judge(self, expected, answer, language=language)


@dataclass(frozen=True, slots=True)
class SpotErrorField(_MarkField):
    """Lines in their own order, some of them wrong: the learner marks these."""

    type_name = "spot_error"
    shown_key = "lines"
    required_keys = frozenset({"lines"})

    @classmethod
    def read(cls, raw: dict[str, Any], checker: ExpressionChecker, **common: Any) -> Self:
        return cls(**_common(common), **cls._read_items(raw["lines"], checker, common, "wrong", 12))

    def expect(self, evaluator: Evaluator, view: BlockView, shuffler: Shuffler) -> dict[str, Any]:
        contents = [item.resolve(evaluator, view) for item in self.items]
        return self._drawn(evaluator, view, list(range(len(contents))), contents)

    def expressions(self) -> tuple[Expression, ...]:
        return ()


@dataclass(frozen=True, slots=True)
class MatchField(FieldBase):
    """Each item of a list goes with one of another list."""

    left: tuple[Content, ...]
    right: tuple[Content, ...]

    type_name = "match"
    required_keys = frozenset({"pairs"})
    optional_keys = frozenset({"extra"})

    @classmethod
    def read(cls, raw: dict[str, Any], checker: ExpressionChecker, **common: Any) -> Self:
        where, languages = common["field_id"], common["languages"]
        left, right = [], []
        for pair in _items(raw["pairs"], where, 2, 10):
            if set(pair) != {"left", "right"} or not all(isinstance(pair[k], dict) for k in pair):
                raise ExpressionError(f"{where}: a pair has a left and a right")
            left.append(_read_item(pair["left"], checker, where, languages))
            right.append(_read_item(pair["right"], checker, where, languages))
        for item in _items(raw.get("extra", []), where, 0, 5):
            right.append(_read_item(item, checker, where, languages))
        return cls(**_common(common), left=tuple(left), right=tuple(right))

    def contents(self) -> tuple[Content, ...]:
        return (*self.left, *self.right)

    def expect(self, evaluator: Evaluator, view: BlockView, shuffler: Shuffler) -> dict[str, Any]:
        left = [item.resolve(evaluator, view) for item in self.left]
        right = [item.resolve(evaluator, view) for item in self.right]
        if len({content_key(item) for item in left}) != len(left):
            raise EvaluationError(f"{self.field_id}: two items are the same")
        # Several items may go with the same one: it is offered once.
        different = {content_key(item): item for item in right}
        if len(different) < 2:
            raise EvaluationError(f"{self.field_id}: only one possible match")
        left_ids: dict[int, str] = {}
        right_ids: dict[int, str] = {}
        shown_left = _placed(left, shuffler.shuffled(f"{self.field_id}:left", len(left)), left_ids)
        shown_right = _placed(
            list(different.values()),
            shuffler.shuffled(f"{self.field_id}:right", len(different)),
            right_ids,
        )
        places = {key: right_ids[index] for index, key in enumerate(different)}
        return {
            "left": shown_left,
            "right": shown_right,
            "pairs": {left_ids[i]: places[content_key(right[i])] for i in range(len(left))},
        }

    def shown(self, expected: Mapping[str, Any], view: BlockView) -> dict[str, Any]:
        return {**self.common_view(view), "left": expected["left"], "right": expected["right"]}

    def judge(self, expected: Mapping[str, Any], answer: object, *, language: str) -> Judgement:
        if answer is None or answer in ("", {}):
            return Judgement(FieldStatus.BLANK)
        known = set(_known(expected["right"]))
        if not isinstance(answer, dict) or not all(
            name in expected["pairs"] and isinstance(item, str) and item in known
            for name, item in answer.items()
        ):
            return Judgement(FieldStatus.UNRECOGNIZED)
        right = sum(answer.get(name) == item for name, item in expected["pairs"].items())
        given = {"type": "pairs", "pairs": dict(answer)}
        return _shared(self.weight, right, len(expected["pairs"]), given)

    def right_answer(self, expected: Mapping[str, Any]) -> object:
        return dict(expected["pairs"])

    def correction(self, expected: Mapping[str, Any]) -> dict[str, Any]:
        return {"type": "pairs", "pairs": dict(expected["pairs"])}


@dataclass(frozen=True, slots=True)
class OrderField(FieldBase):
    """Items to put in order. The Pack writes them in the right one."""

    items: tuple[Content, ...]

    type_name = "order"
    required_keys = frozenset({"items"})

    @classmethod
    def read(cls, raw: dict[str, Any], checker: ExpressionChecker, **common: Any) -> Self:
        where = common["field_id"]
        items = tuple(
            _read_item(item, checker, where, common["languages"])
            for item in _items(raw["items"], where, 3, 10)
        )
        return cls(**_common(common), items=items)

    def contents(self) -> tuple[Content, ...]:
        return self.items

    def expect(self, evaluator: Evaluator, view: BlockView, shuffler: Shuffler) -> dict[str, Any]:
        contents = [item.resolve(evaluator, view) for item in self.items]
        if len({content_key(item) for item in contents}) != len(contents):
            raise EvaluationError(f"{self.field_id}: two items are the same")
        order = shuffler.shuffled(self.field_id, len(contents))
        if order == sorted(order):
            # Never offer the answer itself.
            order = [*order[1:], order[0]]
        ids: dict[int, str] = {}
        return {
            "items": _placed(contents, order, ids),
            "order": [ids[index] for index in range(len(contents))],
        }

    def shown(self, expected: Mapping[str, Any], view: BlockView) -> dict[str, Any]:
        return {**self.common_view(view), "items": expected["items"]}

    def judge(self, expected: Mapping[str, Any], answer: object, *, language: str) -> Judgement:
        if answer is None or answer in ("", []):
            return Judgement(FieldStatus.BLANK)
        right = list(expected["order"])
        order = _ids(answer, right)
        if order is None or len(order) != len(right):
            return Judgement(FieldStatus.UNRECOGNIZED)
        # What counts is who follows whom: one item out of place does not spoil the rest.
        follows = set(pairwise(right))
        kept = sum(pair in follows for pair in pairwise(order))
        return _shared(self.weight, kept, len(right) - 1, {"type": "items", "ids": order})

    def right_answer(self, expected: Mapping[str, Any]) -> object:
        return list(expected["order"])

    def correction(self, expected: Mapping[str, Any]) -> dict[str, Any]:
        return {"type": "items", "ids": list(expected["order"])}


type _Group = tuple[tuple[int, ...], tuple[int, ...]]


@dataclass(frozen=True, slots=True)
class ReconcileField(FieldBase):
    """Two lists, and the entries of one that explain those of the other."""

    left: tuple[Content, ...]
    right: tuple[Content, ...]
    left_label: Any
    right_label: Any
    groups: tuple[_Group, ...]

    type_name = "reconcile"
    required_keys = frozenset({"left", "right", "left_label", "right_label", "groups"})

    @classmethod
    def read(cls, raw: dict[str, Any], checker: ExpressionChecker, **common: Any) -> Self:
        where, languages = common["field_id"], common["languages"]
        sides: dict[str, tuple[Content, ...]] = {}
        places: dict[str, dict[str, int]] = {}
        for side in ("left", "right"):
            parse_text(raw[f"{side}_label"], where, languages)
            items = _items(raw[side], where, 1, 12)
            names = [item.get("id") for item in items]
            if not all(isinstance(name, str) and name for name in names) or len(
                {str(name) for name in names}
            ) != len(names):
                raise ExpressionError(f"{where}: every entry has its own id")
            places[side] = {str(name): index for index, name in enumerate(names)}
            sides[side] = tuple(
                _read_item(item, checker, where, languages, frozenset({"id"})) for item in items
            )
        groups: list[_Group] = []
        used: set[tuple[str, str]] = set()
        for group in _items(raw["groups"], where, 1, 12):
            if set(group) != {"left", "right"}:
                raise ExpressionError(f"{where}: a group has a left and a right")
            found = []
            for side in ("left", "right"):
                names = group[side]
                if (
                    not isinstance(names, list)
                    or not names
                    or not all(isinstance(name, str) and name in places[side] for name in names)
                ):
                    raise ExpressionError(f"{where}: a group names entries of both lists")
                for name in names:
                    if (side, name) in used:
                        raise ExpressionError(f"{where}: an entry is in two groups")
                    used.add((side, name))
                found.append(tuple(places[side][name] for name in names))
            groups.append((found[0], found[1]))
        return cls(
            **_common(common),
            left=sides["left"],
            right=sides["right"],
            left_label=raw["left_label"],
            right_label=raw["right_label"],
            groups=tuple(groups),
        )

    def contents(self) -> tuple[Content, ...]:
        return (*self.left, *self.right)

    def expect(self, evaluator: Evaluator, view: BlockView, shuffler: Shuffler) -> dict[str, Any]:
        shown = {}
        ids: dict[str, dict[int, str]] = {"left": {}, "right": {}}
        for side, items in (("left", self.left), ("right", self.right)):
            contents = [item.resolve(evaluator, view) for item in items]
            order = shuffler.shuffled(f"{self.field_id}:{side}", len(contents))
            shown[side] = _placed(contents, order, ids[side])
        return {
            **shown,
            "groups": [
                {
                    "left": sorted((ids["left"][index] for index in left), key=int),
                    "right": sorted((ids["right"][index] for index in right), key=int),
                }
                for left, right in self.groups
            ],
        }

    def shown(self, expected: Mapping[str, Any], view: BlockView) -> dict[str, Any]:
        return {
            **self.common_view(view),
            "left": expected["left"],
            "right": expected["right"],
            "left_label": view.text(self.left_label),
            "right_label": view.text(self.right_label),
        }

    def judge(self, expected: Mapping[str, Any], answer: object, *, language: str) -> Judgement:
        if answer is None or answer in ("", []):
            return Judgement(FieldStatus.BLANK)
        groups = self._read_groups(expected, answer)
        if groups is None:
            return Judgement(FieldStatus.UNRECOGNIZED)
        # Two entries that look the same can stand for each other.
        looks = {
            side: {str(item["id"]): content_key(item["content"]) for item in expected[side]}
            for side in ("left", "right")
        }

        def seen(items: Iterable[Mapping[str, Any]]) -> Counter[tuple[tuple[str, ...], ...]]:
            return Counter(
                tuple(
                    tuple(sorted(looks[side][name] for name in item[side]))
                    for side in ("left", "right")
                )
                for item in items
            )

        wanted, found = seen(expected["groups"]), seen(groups)
        right = (wanted & found).total()
        false = len(groups) - right
        given = {"type": "groups", "groups": groups}
        return _shared(self.weight, right - false, len(expected["groups"]), given)

    @staticmethod
    def _read_groups(expected: Mapping[str, Any], answer: object) -> list[dict[str, Any]] | None:
        if not isinstance(answer, list) or len(answer) > 12:
            return None
        used: dict[str, list[str]] = {"left": [], "right": []}
        groups = []
        for group in answer:
            if not isinstance(group, dict) or set(group) != {"left", "right"}:
                return None
            for side in ("left", "right"):
                if not isinstance(group[side], list) or not group[side]:
                    return None
                used[side].extend(group[side])
            groups.append({"left": list(group["left"]), "right": list(group["right"])})
        if any(_ids(used[side], _known(expected[side])) is None for side in used):
            return None
        return groups

    def right_answer(self, expected: Mapping[str, Any]) -> object:
        return [dict(group) for group in expected["groups"]]

    def correction(self, expected: Mapping[str, Any]) -> dict[str, Any]:
        return {"type": "groups", "groups": [dict(group) for group in expected["groups"]]}
