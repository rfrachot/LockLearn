"""Tests for the development playground of the drawing engine."""

from __future__ import annotations

import json
from http import HTTPStatus

import pytest

from custom_components.locklearn.core.drawing import DrawingError
from scripts.drawing_playground import DEFAULT_MODELS, Playground


@pytest.fixture(scope="module")
def playground() -> Playground:
    return Playground(DEFAULT_MODELS)


def test_playground_evaluates_one_stroke(playground: Playground) -> None:
    stroke = playground.payloads["一"]["strokes"][0]

    verdict = playground.stroke({"character": "一", "index": 0, "stroke": stroke})

    assert verdict["accepted"] is True
    assert verdict["defects"] == []


def test_playground_grades_a_whole_character(playground: Playground) -> None:
    strokes = playground.payloads["十"]["strokes"]

    result = playground.character(
        {"character": "十", "strokes": strokes, "guided": True, "profile": "child"}
    )
    swapped = playground.character({"character": "十", "strokes": strokes[::-1]})

    assert (result["grade"], result["profile_id"]) == ("A", "child")
    assert swapped["grade"] == "C"
    assert [defect["kind"] for defect in swapped["defects"]] == ["wrong_order"]


@pytest.mark.parametrize(
    "body",
    [
        {"character": "?", "index": 0, "stroke": [[0.1, 0.5], [0.9, 0.5]]},
        {"character": "一", "index": "0", "stroke": [[0.1, 0.5], [0.9, 0.5]]},
        {"character": "一", "index": True, "stroke": [[0.1, 0.5], [0.9, 0.5]]},
        {"character": "一", "index": 3, "stroke": [[0.1, 0.5], [0.9, 0.5]]},
        {"character": "一", "index": 0, "stroke": "line"},
        {"character": "一", "index": 0, "stroke": [[0.1, 0.5]], "profile": "strict"},
    ],
)
def test_playground_rejects_invalid_requests(playground: Playground, body: dict) -> None:
    with pytest.raises(DrawingError):
        playground.stroke(body)


def test_playground_answers_a_post_request(playground: Playground) -> None:
    stroke = playground.payloads["一"]["strokes"][0]
    raw = json.dumps({"character": "一", "index": 0, "stroke": stroke}).encode()

    status, answer = playground.post("/stroke", raw)

    assert status is HTTPStatus.OK
    assert answer["result"]["accepted"] is True
    assert playground.post("/unknown", raw)[0] is HTTPStatus.NOT_FOUND


def _character_body(strokes: str) -> bytes:
    return ('{"character": "一", "strokes": ' + strokes + "}").encode()


@pytest.mark.parametrize(
    "raw",
    [
        b"not json",
        b"[]",
        _character_body("[[[1" + "0" * 400 + ", 0.5]]]"),
        _character_body("[" * 200_000 + "]" * 200_000),
    ],
    ids=["not-json", "not-an-object", "huge-integer", "deep-nesting"],
)
def test_playground_answers_a_malformed_body_with_a_client_error(
    playground: Playground, raw: bytes
) -> None:
    status, answer = playground.post("/character", raw)

    assert status is HTTPStatus.BAD_REQUEST
    assert set(answer) == {"error"}
