"""Kana that no longer need romaji (ADR-0068)."""

from __future__ import annotations

import sqlite3

import pytest

from custom_components.locklearn.core.profiles import (
    ProfileValidationError,
    _validate_profile_settings,
)
from custom_components.locklearn.core.reading import FLUENT_ANSWER_MS, _fluent_kana, reading_aid

QUICK = FLUENT_ANSWER_MS - 1000
SLOW = FLUENT_ANSWER_MS + 1000


def _database() -> sqlite3.Connection:
    connection = sqlite3.connect(":memory:")
    connection.executescript(
        """ATTACH ':memory:' AS content;
           CREATE TABLE progress(profile_id, track_id, card_key, learning_item_id,
               prompt_facet_id, answer_facet_id, state, box, user_state);
           CREATE TABLE review_events(id, card_key, profile_id, track_id, retrieval_occurred,
               hint_used, result, presentation_to_answer_ms, created_at_utc);
           CREATE TABLE content.facets(facet_id, language_tag);
           CREATE TABLE content.learning_item_concepts(learning_item_id, concept_id);
           CREATE TABLE content.concept_terms(concept_id, term_id);
           CREATE TABLE content.terms(term_id, language_tag, text);
           INSERT INTO content.facets VALUES ('kana', 'ja'), ('romaji', 'ja-Latn'), ('fr', 'fr');"""
    )
    return connection


def _card(
    connection: sqlite3.Connection,
    kana: str,
    *times: int,
    profile: str = "me",
    state: str = "review",
    box: int = 5,
    user_state: str = "active",
    sides: tuple[str, str] = ("kana", "romaji"),
    result: str = "correct",
    hint: int = 0,
) -> None:
    connection.execute(
        "INSERT INTO progress VALUES (?, 'track', ?, ?, ?, ?, ?, ?, ?)",
        (profile, kana, kana, *sides, state, box, user_state),
    )
    connection.execute("INSERT INTO content.learning_item_concepts VALUES (?, ?)", (kana, kana))
    connection.execute("INSERT INTO content.concept_terms VALUES (?, ?)", (kana, kana))
    connection.execute("INSERT INTO content.terms VALUES (?, 'ja', ?)", (kana, kana))
    connection.executemany(
        "INSERT INTO review_events VALUES (?, ?, ?, 'track', 1, ?, ?, ?, ?)",
        [
            (f"{kana}{index}", kana, profile, hint, result, time, f"2026-12-{index + 1:02}")
            for index, time in enumerate(times)
        ],
    )


def test_a_kana_must_be_known_and_read_quickly() -> None:
    connection = _database()
    _card(connection, "あ", SLOW, SLOW, QUICK, QUICK, QUICK)  # Only the last answers count.
    _card(connection, "い", QUICK, SLOW, QUICK)
    _card(connection, "う", QUICK, SLOW, SLOW)
    _card(connection, "え", QUICK, QUICK)
    _card(connection, "お", QUICK, QUICK, QUICK, box=4)
    _card(connection, "か", QUICK, QUICK, QUICK, state="relearning")
    _card(connection, "き", QUICK, QUICK, QUICK, result="wrong")
    _card(connection, "く", QUICK, QUICK, QUICK, hint=1)
    _card(connection, "け", state="new", box=0, user_state="known_already")
    _card(connection, "こ", QUICK, QUICK, QUICK, profile="other")
    _card(connection, "さ", QUICK, QUICK, QUICK, sides=("romaji", "kana"))
    _card(connection, "山", QUICK, QUICK, QUICK, sides=("kana", "fr"))
    assert _fluent_kana(connection, "me") == ["あ", "い", "け"]


def test_the_choice_of_a_profile_is_checked() -> None:
    assert reading_aid({}) == "auto"
    assert reading_aid({"learning_preferences": {"reading_aid": "kana"}}) == "kana"
    assert reading_aid({"learning_preferences": {"reading_aid": "odd"}}) == "auto"
    _validate_profile_settings({"learning_preferences": {"reading_aid": "romaji"}})
    with pytest.raises(ProfileValidationError, match="reading_aid"):
        _validate_profile_settings({"learning_preferences": {"reading_aid": "odd"}})
