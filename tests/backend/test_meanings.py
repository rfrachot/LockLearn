"""Meanings written in one translation (ADR-0069)."""

from __future__ import annotations

import pytest

from custom_components.locklearn.core.meanings import meaning_ids, meanings, typed_answers


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("montagne", ("montagne",)),
        ("regarder, voir", ("regarder", "voir")),
        ("rouge (nom)", ("rouge",)),
        ("être là (personne, animal)", ("être là",)),
        ("tourner (en rond), faire le tour", ("tourner", "faire le tour")),
        ("(…)", ()),
    ],
)
def test_meanings_are_told_apart(text: str, expected: tuple[str, ...]) -> None:
    assert meanings(text) == expected


def test_one_meaning_is_enough_when_typed() -> None:
    assert typed_answers("rouge (nom)", "fr") == ("rouge (nom)", "rouge")
    assert typed_answers("to watch, to see", "en") == (
        "to watch, to see",
        "to watch",
        "to see",
        "watch",
        "see",
    )
    assert typed_answers("to eat", "fr") == ("to eat",)


def test_two_words_can_share_a_meaning() -> None:
    assert meaning_ids("rouge (nom)", "fr") & meaning_ids("Rouge (adjectif)", "fr")
    assert not meaning_ids("ouvrir", "fr") & meaning_ids("fermer", "fr")
    assert not meaning_ids("train", "fr") & meaning_ids("train", "en")
