"""Shipped stroke data and the pure rules of drawing practice (UX-R.7, UX-R.8)."""

from __future__ import annotations

import gzip
from pathlib import Path

import pytest

from custom_components.locklearn.core.drawing import Grade, evaluate_character
from custom_components.locklearn.core.practice import CallBudget, drawable_characters
from custom_components.locklearn.core.strokes import (
    RESOURCE_PATH,
    StrokeLibrary,
    StrokeLibraryError,
)


@pytest.fixture(scope="module")
def library() -> StrokeLibrary:
    return StrokeLibrary.load()


def test_shipped_data_states_its_licence_and_covers_kana_and_common_kanji(
    library: StrokeLibrary,
) -> None:
    source = library.source
    assert source["license_id"] == "CC-BY-SA-3.0"
    assert source["attribution"] == "KanjiVG contributors — CC BY-SA 3.0"
    assert source["modified"] is True
    assert source["character_count"] == 3141
    assert all(character in library for character in "あんぁがアンヴ日本学校食曜")
    assert (RESOURCE_PATH.parent / "README.md").is_file()


def test_every_shipped_model_is_valid_and_gets_the_best_grade(library: StrokeLibrary) -> None:
    for character, strokes in (("一", 1), ("日", 4), ("学", 8), ("あ", 3)):
        model = library.model(character)
        assert len(model.strokes) == library.stroke_count(character) == strokes
        assert evaluate_character(model, model.strokes).grade is Grade.A
    for character in library._characters:
        library.model(character)


def test_missing_or_damaged_data_only_disables_drawing(tmp_path: Path) -> None:
    damaged = tmp_path / "strokes.json.gz"
    damaged.write_bytes(gzip.compress(b'{"format": 99}'))
    with pytest.raises(StrokeLibraryError):
        StrokeLibrary.load(damaged)
    for path in (damaged, tmp_path / "absent.json.gz"):
        empty = StrokeLibrary.load_or_empty(path)
        assert "日" not in empty
        with pytest.raises(StrokeLibraryError):
            empty.model("日")


def _card(text: str, clue: str, *, seen: bool) -> dict[str, object]:
    return {
        "prompt": {"text": text, "language": "ja", "script": "Jpan"},
        "answer": {"text": clue, "language": "fr", "script": None},
        "seen": seen,
    }


def test_drawable_characters_put_met_ones_first_and_keep_the_shortest_clue(
    library: StrokeLibrary,
) -> None:
    deck = (_card("日本", "Japon", seen=False), _card("本", "livre", seen=True))
    entries = drawable_characters(deck, library)  # type: ignore[arg-type]
    assert [entry["character"] for entry in entries] == ["本", "日"]
    assert [entry["seen"] for entry in entries] == [True, False]
    assert [word["text"] for word in entries[0]["words"]] == ["本", "日本"]


def test_call_budget_limits_one_caller_without_blocking_the_others() -> None:
    now = [0.0]
    budget = CallBudget(burst=2, per_second=1.0, clock=lambda: now[0])
    assert [budget.allow("a") for _ in range(3)] == [True, True, False]
    assert budget.allow("b")
    now[0] = 1.0
    assert budget.allow("a")
    assert not budget.allow("a")
