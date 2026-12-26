"""Tests for the development playground of the drawing engine."""

from __future__ import annotations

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
