"""Answers other than numbers: texts, choices, pairs, orders, errors, groups (ADR-0072)."""

from __future__ import annotations

import copy
import json
from typing import Any

import pytest

from custom_components.locklearn.core.exercises import (
    ExerciseCheckError,
    ExerciseModelError,
    Verdict,
    check_model,
    draw_exercise,
    grade_exercise,
    parse_model,
)
from custom_components.locklearn.core.exercises.draw import draw_document, load_draw


def _text(text: str, **more: Any) -> dict[str, Any]:
    return {"text": text, **more}


CHOICE = {
    "type": "choice",
    "options": [
        _text("red", correct=True),
        _text("blue", message="Blue is cold."),
        _text("green"),
    ],
}
MULTIPLE = {
    "type": "choice",
    "multiple": True,
    "options": [_text("2", correct=True), _text("3", correct=True), _text("4"), _text("6")],
}
MATCH = {
    "type": "match",
    "pairs": [
        {"left": _text("cat"), "right": _text("animal")},
        {"left": _text("oak"), "right": _text("plant")},
        {"left": _text("dog"), "right": _text("animal")},
    ],
    "extra": [_text("stone")],
}
ORDER = {"type": "order", "items": [_text(str(number)) for number in range(1, 6)]}
SPOT = {
    "type": "spot_error",
    "lines": [
        _text("1 + 1 = 2"),
        _text("2 + 2 = 5", wrong=True),
        _text("5 - 1 = 4", message="No."),
    ],
}
GROUPS = {
    "type": "reconcile",
    "left_label": "Coins",
    "right_label": "Sums",
    "left": [{"id": name, "text": text} for name, text in zip("abcd", "1215", strict=True)],
    "right": [{"id": "x", "text": "3"}, {"id": "y", "text": "1"}, {"id": "z", "text": "9"}],
    "groups": [{"left": ["a", "b"], "right": ["x"]}, {"left": ["c"], "right": ["y"]}],
}
WORD = {"type": "text", "accept": ["Médiane", "valeur du milieu"]}


def _model(field: dict[str, Any], **more: Any) -> dict[str, Any]:
    return {
        "format": 1,
        "model_version": 1,
        "languages": ["en"],
        "default_language": "en",
        "statement": [{"type": "paragraph", "children": [{"type": "text", "text": "?"}]}],
        "fields": [{"id": "f", "label": "Answer", **field}],
        "solution": [{"type": "paragraph", "children": [{"type": "text", "text": "!"}]}],
        **more,
    }


def _open(field: dict[str, Any], seed: int = 0) -> tuple[Any, Any, dict[str, Any]]:
    model = parse_model(_model(field))
    draw = draw_exercise(model, seed=f"{seed:032x}", exercise_id="t", language="en")
    assert load_draw(draw.seed, draw_document(draw)) == draw
    return model, draw, draw.fields[0]


def _grade(model: Any, draw: Any, answer: Any) -> tuple[str, float, str | None]:
    grade = grade_exercise(model, draw, {"f": answer}, language="en")
    [field] = grade.fields
    return field.status.value, round(float(grade.score), 3), field.message


def _named(items: list[dict[str, Any]]) -> dict[str, str]:
    """Return ids by the text shown. The first one wins for two equal texts."""
    names: dict[str, str] = {}
    for item in items:
        names.setdefault(item["content"][0]["text"], item["id"])
    return names


TABLE: dict[str, Any] = {
    "type": "balanced_table",
    "reference": "t",
    "key_label": "Key",
    "left_label": "In",
    "right_label": "Out",
    "places": 2,
    "key_match": {"type": "prefix", "min_length": 2},
    "aggregate": True,
    "solutions": [
        [
            {"key": "101", "side": "left", "amount": {"num": "30"}},
            {"key": "20", "side": "left", "amount": {"num": "6"}},
            {"key": "30", "side": "right", "amount": {"num": "36"}},
        ],
        [
            {"key": "50", "side": "left", "amount": {"num": "36"}},
            {"key": "30", "side": "right", "amount": {"num": "36"}},
            {"key": "60", "side": "right", "amount": {"num": "0"}},
        ],
    ],
}


def _rows(*rows: str) -> list[dict[str, str]]:
    """Write ``"101 < 30"`` for the left side and ``"30 > 36"`` for the right one."""
    read = []
    for row in rows:
        key, side, amount = row.split(" ", 2)
        read.append({"key": key, "left" if side == "<" else "right": amount})
    return read


@pytest.mark.parametrize(
    ("answer", "status", "score", "marks"),
    [
        (["101 < 30", "20 < 6", "30 > 36"], "correct", 1, ["right"] * 3),
        # Any order, a detailed key, a parent, two rows for one, another typing.
        (["30 > 36,00", "2011 < 6", "10 < 12.5", "101 < 17,5"], "correct", 1, ["right"] * 4),
        (["30 > 36", "50 < 36"], "correct", 1, ["right"] * 2),
        (["101 < 30", "20 < 5", "30 > 36"], "partial", 0.714, ["right", "amount", "right"]),
        (["101 < 30", "77 < 6", "30 > 36"], "partial", 0.714, ["right", "key", "right"]),
        (["101 < 30", "20 < 6"], "partial", 0.571, ["right"] * 2),
        (
            ["101 < 30", "20 < 6", "30 > 36", "80 < 1", "80 > 1"],
            "partial",
            0.429,
            ["right"] * 3 + ["extra"] * 2,
        ),
        (["1 < 30", "2 < 6", "3 > 36"], "wrong", 0, ["key"] * 3),
        (["101 > 30", "20 > 6", "30 < 36"], "wrong", 0, ["key"] * 3),
    ],
)
def test_a_balanced_table_is_read_row_by_row(
    answer: list[str], status: str, score: float, marks: list[str]
) -> None:
    model, draw, _shown = _open(TABLE)
    assert _grade(model, draw, _rows(*answer))[:2] == (status, score)
    [field] = grade_exercise(model, draw, {"f": _rows(*answer)}, language="en").fields
    assert field.details is not None
    assert field.details["rows"] == marks
    assert field.details["turned"] is (answer[0] == "101 > 30")


def test_an_incomplete_row_is_given_back_but_counts_in_an_exam() -> None:
    model, draw, _shown = _open(TABLE)
    for row in (
        {"key": "30"},
        {"left": "4"},
        {"key": "30", "left": "4", "right": "4"},
        {"key": "30", "right": "-36"},
        {"key": "30", "right": "a lot"},
        {"key": "30", "right": "36", "note": "x"},
    ):
        answer = [*_rows("101 < 30", "20 < 6"), {"key": "", "left": ""}, row]
        grade = grade_exercise(model, draw, {"f": answer}, language="en")
        assert grade.unrecognized == ("f",)
        details = grade.fields[0].details
        assert details is not None
        assert details["unread"] == [3]
        late = grade_exercise(model, draw, {"f": answer}, language="en", accept_unreadable=True)
        assert late.verdict is Verdict.RELEARN
    assert _grade(model, draw, [{"key": " ", "left": "", "right": ""}])[0] == "blank"


def test_a_table_follows_an_earlier_error() -> None:
    raw = _model(
        {"type": "number", "expect": {"ref": "total"}, "places": 0},
        variables={"n": {"type": "range", "min": "2", "max": "9", "step": "1"}},
        steps=[{"id": "total", "expr": {"op": "mul", "args": [{"ref": "n"}, {"num": "3"}]}}],
    )
    solution = [
        {"key": "1", "side": "left", "amount": {"ref": "total"}},
        {"key": "2", "side": "right", "amount": {"ref": "total"}},
    ]
    table = {**TABLE, "id": "g", "label": "Table", "solutions": [solution]}
    model = parse_model({**raw, "fields": [*raw["fields"], table]})
    draw = draw_exercise(model, seed="0" * 32, exercise_id="t", language="en")
    grade = grade_exercise(
        model, draw, {"f": "100", "g": _rows("1 < 100", "2 > 100")}, language="en"
    )
    assert [item.status.value for item in grade.fields] == ["wrong", "carried"]


def test_the_build_refuses_a_solution_that_does_not_balance_or_an_unknown_key() -> None:
    raw = copy.deepcopy(TABLE)
    model = parse_model(_model(raw))
    keys = {"t": frozenset({"101", "20", "30", "50", "60"})}
    check_model(model, exercise_id="t", seeds=5, references=keys)
    for references in ({}, {"t": frozenset({"101"})}):
        with pytest.raises(ExerciseCheckError, match="reference"):
            check_model(model, exercise_id="t", seeds=5, references=references)
    raw["solutions"][0][0]["amount"] = {"num": "31"}
    with pytest.raises(ExerciseCheckError, match="balanced"):
        check_model(parse_model(_model(raw)), exercise_id="t", seeds=5)


ALL = {
    "choice": CHOICE,
    "multiple": MULTIPLE,
    "match": MATCH,
    "order": ORDER,
    "spot_error": SPOT,
    "reconcile": GROUPS,
    "text": WORD,
    "table": TABLE,
}


@pytest.mark.parametrize("field", ALL.values(), ids=ALL.keys())
def test_the_question_holds_no_answer(field: dict[str, Any]) -> None:
    check_model(parse_model(_model(field)), exercise_id="t", seeds=50)
    _, _, shown = _open(field)
    raw = json.dumps(shown)
    for word in (
        "correct",
        "wrong",
        "message",
        "pairs",
        "groups",
        "accept",
        "texts",
        "solutions",
        "Blue is",
    ):
        assert word not in raw
    if field["type"] == "text":
        assert "diane" not in raw


@pytest.mark.parametrize("field", ALL.values(), ids=ALL.keys())
@pytest.mark.parametrize(
    "answer",
    [5, True, "99", ["99"], [["1"]], [1], {"1": 1}, {"1": "99"}, ["1", "1"], [{"left": ["1"]}]],
)
def test_an_answer_of_any_shape_is_never_right(field: dict[str, Any], answer: Any) -> None:
    model, draw, _shown = _open(field)
    status, score, _message = _grade(model, draw, answer)
    assert status in {"unrecognized", "wrong"}
    assert score == 0


@pytest.mark.parametrize("field", ALL.values(), ids=ALL.keys())
def test_an_empty_answer_is_blank(field: dict[str, Any]) -> None:
    model, draw, _shown = _open(field)
    for empty in (None, ""):
        assert _grade(model, draw, empty)[0] == "blank"
    assert grade_exercise(model, draw, {}, language="en").verdict is Verdict.IDK


def test_options_come_in_a_drawn_order_with_ids_that_say_nothing() -> None:
    places = set()
    for seed in range(30):
        _, _, shown = _open(CHOICE, seed)
        assert [item["id"] for item in shown["options"]] == ["1", "2", "3"]
        places.add(_named(shown["options"])["red"])
    assert places == {"1", "2", "3"}


def test_a_wrong_option_explains_itself() -> None:
    model, draw, shown = _open(CHOICE)
    ids = _named(shown["options"])
    assert _grade(model, draw, [ids["red"]]) == ("correct", 1, None)
    assert _grade(model, draw, [ids["blue"]]) == ("known_mistake", 0, "Blue is cold.")
    assert _grade(model, draw, [ids["green"]]) == ("wrong", 0, None)
    assert _grade(model, draw, [ids["red"], ids["blue"]])[0] == "unrecognized"


def test_marking_everything_earns_nothing() -> None:
    model, draw, shown = _open(MULTIPLE)
    ids = _named(shown["options"])
    assert _grade(model, draw, [ids["2"], ids["3"]])[:2] == ("correct", 1)
    assert _grade(model, draw, [ids["2"]])[:2] == ("partial", 0.5)
    assert _grade(model, draw, [ids["2"], ids["4"]])[:2] == ("wrong", 0)
    assert _grade(model, draw, list(ids.values()))[:2] == ("wrong", 0)


def test_two_items_may_go_with_the_same_one() -> None:
    model, draw, shown = _open(MATCH)
    left, right = _named(shown["left"]), _named(shown["right"])
    assert len(shown["right"]) == 3
    answer = {left["cat"]: right["animal"], left["dog"]: right["animal"]}
    assert _grade(model, draw, answer)[:2] == ("partial", 0.667)
    answer[left["oak"]] = right["plant"]
    assert _grade(model, draw, answer)[:2] == ("correct", 1)


def test_one_item_out_of_place_keeps_part_of_the_order() -> None:
    for seed in range(40):
        model, draw, shown = _open(ORDER, seed)
        offered = [item["id"] for item in shown["items"]]
        assert _grade(model, draw, offered)[0] != "correct"
    ids = _named(shown["items"])
    assert _grade(model, draw, [ids[text] for text in "12345"])[:2] == ("correct", 1)
    assert _grade(model, draw, [ids[text] for text in "51234"])[:2] == ("partial", 0.75)
    assert _grade(model, draw, [ids[text] for text in "54321"])[:2] == ("wrong", 0)


def test_a_line_that_repeats_an_error_is_explained() -> None:
    model, draw, shown = _open(SPOT)
    assert shown["lines"][0]["content"][0]["text"] == "1 + 1 = 2"
    assert _grade(model, draw, ["2"])[:2] == ("correct", 1)
    assert _grade(model, draw, ["3"]) == ("known_mistake", 0, "No.")


def test_two_entries_that_look_the_same_can_stand_for_each_other() -> None:
    model, draw, shown = _open(GROUPS)
    ones = [item["id"] for item in shown["left"] if item["content"][0]["text"] == "1"]
    left, right = _named(shown["left"]), _named(shown["right"])
    for first, second in (ones, reversed(ones)):
        groups = [
            {"left": [left["2"], first], "right": [right["3"]]},
            {"left": [second], "right": [right["1"]]},
        ]
        assert _grade(model, draw, groups)[:2] == ("correct", 1)
    assert _grade(model, draw, groups[:1])[:2] == ("partial", 0.5)
    groups.append({"left": [left["5"]], "right": [right["9"]]})
    assert _grade(model, draw, groups)[:2] == ("partial", 0.5)
    # An entry cannot be used twice.
    assert _grade(model, draw, [groups[0], groups[0]])[0] == "unrecognized"


@pytest.mark.parametrize(
    ("typed", "status"),
    [
        ("médiane", "correct"),
        ("  MÉDIANE. ", "correct"),
        ("me\u0301diane", "correct"),
        ("Valeur  du-milieu", "correct"),
        ("mediane", "wrong"),
        ("moyenne", "wrong"),
        ("!", "wrong"),
        ("x" * 501, "unrecognized"),
    ],
)
def test_case_spaces_and_punctuation_do_not_matter(typed: str, status: str) -> None:
    model, draw, _shown = _open(WORD)
    assert _grade(model, draw, typed)[0] == status
    exact, exact_draw, _shown = _open({**WORD, "grading": "exact"})
    assert _grade(exact, exact_draw, "médiane")[0] == "wrong"
    assert _grade(exact, exact_draw, " Médiane ")[0] == "correct"


def test_equal_options_leave_the_draw() -> None:
    raw = _model(
        {
            "type": "choice",
            "options": [
                {"value": {"ref": "double"}, "correct": True},
                {"value": {"ref": "square"}},
                {"text": "nothing"},
            ],
        },
        variables={"n": {"type": "range", "min": "2", "max": "4", "step": "1"}},
        steps=[
            {"id": "double", "expr": {"op": "mul", "args": [{"ref": "n"}, {"num": "2"}]}},
            {"id": "square", "expr": {"op": "mul", "args": [{"ref": "n"}, {"ref": "n"}]}},
        ],
    )
    sizes = {}
    model = parse_model(raw)
    for seed in range(20):
        draw = draw_exercise(model, seed=f"{seed:032x}", exercise_id="t", language="en")
        sizes[str(draw.values["n"])] = len(draw.fields[0]["options"])
    assert sizes == {"2": 2, "3": 3, "4": 3}

    raw["fields"][0]["options"].pop()
    with pytest.raises(ExerciseCheckError, match="fewer than two"):
        check_model(parse_model(raw), exercise_id="t")


def _place(name: str) -> list[dict[str, Any]]:
    return [{"type": "paragraph", "children": [{"type": "field", "id": name}]}]


def test_only_short_answers_stand_in_a_sentence() -> None:
    model = parse_model(_model(CHOICE, statement=_place("f")))
    draw = draw_exercise(model, seed="0" * 32, exercise_id="t", language="en")
    assert draw.fields[0]["placed"] is True
    parse_model(_model(WORD, statement=_place("f")))
    for field in (MULTIPLE, MATCH, ORDER, SPOT, GROUPS, TABLE):
        with pytest.raises(ExerciseModelError):
            parse_model(_model(field, statement=_place("f")))


def _changed(field: dict[str, Any], **change: Any) -> dict[str, Any]:
    return {**copy.deepcopy(field), **change}


FAULTY = {
    "no right option": _changed(CHOICE, options=[_text("a"), _text("b")]),
    "two right options": _changed(
        CHOICE, options=[_text("a", correct=True), _text("b", correct=True)]
    ),
    "one option": _changed(CHOICE, options=[_text("a", correct=True)]),
    "message on the right option": _changed(
        CHOICE, options=[_text("a", correct=True, message="x"), _text("b")]
    ),
    "option with HTML": _changed(CHOICE, options=[{"html": "<b>"}, _text("b", correct=True)]),
    "option without content": _changed(CHOICE, options=[{"correct": True}, _text("b")]),
    "hidden unknown name": _changed(
        CHOICE, options=[{"value": {"ref": "x"}, "correct": True}, _text("b")]
    ),
    "sentence with a field": _changed(
        SPOT,
        lines=[{"children": [{"type": "field", "id": "f"}], "wrong": True}, _text("b")],
    ),
    "too many items": _changed(ORDER, items=[_text(str(number)) for number in range(50)]),
    "entry in two groups": _changed(GROUPS, groups=[GROUPS["groups"][0]] * 2),
    "group of unknown entries": _changed(GROUPS, groups=[{"left": ["q"], "right": ["x"]}]),
    "table with a strange side": _changed(
        TABLE, solutions=[[{"key": "1", "side": "up", "amount": {"num": "1"}}] * 2]
    ),
    "table with a strange key": _changed(
        TABLE, solutions=[[{"key": "<b>", "side": "left", "amount": {"num": "1"}}] * 2]
    ),
    "accepts only punctuation": _changed(WORD, accept=["…"]),
}


@pytest.mark.parametrize("field", FAULTY.values(), ids=FAULTY.keys())
def test_a_faulty_field_is_refused(field: dict[str, Any]) -> None:
    with pytest.raises(ExerciseModelError):
        parse_model(_model(field))


def test_an_item_cannot_give_the_answer_of_a_typed_field() -> None:
    raw = _model(
        {"type": "number", "expect": {"ref": "n"}, "places": 0},
        variables={"n": {"type": "range", "min": "2", "max": "9", "step": "1"}},
    )
    for item in (
        {"value": {"ref": "n"}},
        {"children": [{"type": "value", "ref": "n", "format": "number", "places": 0}]},
    ):
        second = {"id": "g", "label": "Line", "type": "spot_error"}
        raw["fields"] = [raw["fields"][0], {**second, "lines": [item, _text("b", wrong=True)]}]
        with pytest.raises(ExerciseModelError):
            parse_model(raw)
