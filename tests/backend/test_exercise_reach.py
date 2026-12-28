"""What exercises, lessons, cases and exams leave in the rest of LockLearn (EX.7)."""

from __future__ import annotations

import json
import sqlite3
from typing import Any

import pytest
from homeassistant.const import MATCH_ALL
from homeassistant.core import Event, callback

from custom_components.locklearn.const import DOMAIN
from custom_components.locklearn.diagnostics import async_get_config_entry_diagnostics

from . import test_cases, test_exam_papers
from .exercise_desk import Desk
from .test_cases import introduce, right, whole_pack

TABLES = ("exercise_draws", "lesson_progress", "case_attempts", "case_answers", "paper_attempts")
SECTION = "SELECT section_id FROM content.lesson_sections ORDER BY section_id LIMIT 1"


async def _counts(desk: Desk) -> dict[str, int]:
    return {name: await test_cases._count(desk, name) for name in TABLES}


async def _use_everything(desk: Desk) -> None:
    """Go through one of each: an exercise, a section, a case and an exam."""
    await introduce(desk, "discount")
    state = await desk.start("quiz")
    _row, answers = await desk.draw(state)
    await desk.answer(state, answers)

    def section(connection: sqlite3.Connection) -> str:
        return str(connection.execute(SECTION).fetchone()[0])

    await desk.send(
        "lesson/progress",
        profile_id=desk.profile_id,
        track_id=desk.track_id,
        section_id=await desk.runtime.storage._async_reader(section),
        position=0.5,
    )
    await desk.make_due()
    case = await test_cases.start(desk)
    for key, given in (await right(desk, case)).items():
        await test_cases.answer(desk, case, key, given)
    exam = await test_exam_papers.start(desk)
    await test_exam_papers.fill(desk, exam)
    await desk.send("exam_paper/finish", attempt_id=exam["attempt_id"])


# Names and texts of the Pack that must stay inside the panel.
PACK_WORDS = ("village", "atelier", "workshop-test", "discount", "remise")


@whole_pack
async def test_events_and_diagnostics_hold_no_content(desk: Desk) -> None:
    fired: list[Event[Any]] = []

    @callback
    def keep(event: Event[Any]) -> None:
        if str(event.event_type).startswith(DOMAIN):
            fired.append(event)

    stop = desk.hass.bus.async_listen(MATCH_ALL, keep)
    await _use_everything(desk)
    await desk.hass.async_block_till_done()
    stop()
    assert fired
    said = json.dumps([dict(event.data) for event in fired], default=str).lower()
    # The identifiers of the cards are already in the events of ordinary reviews.
    for word in ("village", "atelier", "seed", "expected", "answers", "statement", "title"):
        assert word not in said
    # A case or an exam is nobody else's business: only reviews are announced.
    assert not [event for event in fired if "exam_paper" in str(event.event_type)]
    assert not [event for event in fired if "case" in str(event.event_type)]

    entry = desk.hass.config_entries.async_entries(DOMAIN)[0]
    diagnostics = await async_get_config_entry_diagnostics(desk.hass, entry)
    database = diagnostics["database"]
    assert database["exercise_draw_count"] >= 2
    assert database["lesson_progress_count"] == 1
    assert database["case_attempt_count"] == 3
    assert database["exam_attempt_count"] == 1
    rendered = json.dumps(diagnostics, default=str).lower()
    assert not [word for word in PACK_WORDS if word in rendered]
    assert desk.track_id not in rendered


@whole_pack
async def test_games_and_writing_leave_exercises_out(desk: Desk) -> None:
    await introduce(desk, "discount")
    deck = await desk.runtime.practice.async_deck(
        profile_id=desk.profile_id, track_id=desk.track_id
    )
    assert "exercise" not in {card["content_type"] for card in deck}
    for command in ("practice/deck", "drawing/characters"):
        reply = await desk.send(command, profile_id=desk.profile_id, track_id=desk.track_id)
        assert "discount" not in json.dumps(reply)


@whole_pack
async def test_the_statistics_count_an_exercise_like_a_card(desk: Desk) -> None:
    await introduce(desk, "discount")
    before = await desk.runtime.storage._async_reader(_reviews)
    state = await desk.start("quiz")
    _row, answers = await desk.draw(state)
    await desk.answer(state, answers)
    assert await desk.runtime.storage._async_reader(_reviews) == before + 1
    stats = await desk.send("stats/get", profile_id=desk.profile_id, track_id=desk.track_id)
    accuracy = stats["recent_verified_accuracy"]
    assert (accuracy["correct"], accuracy["total"]) == (1, 1)


def _reviews(connection: sqlite3.Connection) -> int:
    return int(connection.execute("SELECT count(*) FROM review_events").fetchone()[0])


@whole_pack
@pytest.mark.parametrize("what", ["track", "profile"])
async def test_a_deletion_leaves_nothing_behind(desk: Desk, what: str) -> None:
    await _use_everything(desk)
    assert all((await _counts(desk)).values())
    if what == "track":
        await desk.send("tracks/delete", track_id=desk.track_id)
    else:
        profiles = desk.runtime.storage.repositories.profiles
        assert await profiles.async_archive(
            desk.profile_id, updated_at_utc="2026-12-28T00:00:00+00:00"
        )
        assert await profiles.async_delete(desk.profile_id)
    assert await _counts(desk) == dict.fromkeys(TABLES, 0)
