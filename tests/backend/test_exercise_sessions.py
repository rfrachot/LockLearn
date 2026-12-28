"""Generated exercises through the real commands: nothing leaks, the card moves (ADR-0071)."""

from __future__ import annotations

import io
import json
import sqlite3
import zipfile
from pathlib import Path
from typing import Any

import pytest

from custom_components.locklearn.const import DB_SCHEMA_VERSION
from custom_components.locklearn.core.exercises.field_types import FIELD_TYPES
from custom_components.locklearn.storage import SQLiteStorage, StoragePaths
from custom_components.locklearn.storage.schema import STATE_SCHEMA
from tests.datasets.authored_helpers import build_pack

from .exercise_desk import EVERY_EXERCISE, LATER, NUMBERS_ONLY, Desk, activate, demo_source

QUESTION_KEYS = {
    "draw_id",
    "kind",
    "title",
    "language",
    "statement",
    "fields",
    "hint_count",
    "hints",
}


async def test_an_exercise_from_its_example_to_a_second_review(desk: Desk) -> None:
    state = await desk.start()
    example = state["current_question"]["payload"]["exercise"]
    assert example["kind"] == "example"
    assert example["solution"]
    assert example["answers"]

    state = await desk.introduce(state)
    question = state["current_question"]["payload"]["exercise"]
    assert set(question) == QUESTION_KEYS
    assert question["draw_id"] != example["draw_id"]
    assert question["statement"] != example["statement"]
    row, right = await desk.draw(state)

    # Too early without asking for it, then an answer nobody could read: nothing moves.
    await desk.answer(state, right, ok=False, force_early=False)
    unread = await desk.answer(state, {**right, next(iter(right)): "beaucoup"})
    assert unread["recorded"] is False
    assert unread["unrecognized_fields"] == [next(iter(right))]
    assert unread["session"]["version"] == state["version"]

    hinted = await desk.send(
        "exercise/hint",
        session_id=state["id"],
        question_id=state["current_question"]["question_id"],
    )
    assert len(hinted["current_question"]["payload"]["exercise"]["hints"]) == 1
    resumed = await desk.send("session/get", session_id=state["id"])
    assert resumed["current_question"] == hinted["current_question"]

    # Everything sent so far, as the browser received it.
    stored = json.loads(row["document_json"])
    sent = "".join(desk.raw)
    for secret in (row["seed"], row["fingerprint"], row["model_sha256"], '"expected"', '"values"'):
        assert secret not in sent
    question_only = json.dumps(resumed["items"][-1], ensure_ascii=False)
    for hidden in (stored["solution"], stored["expected"], stored["mistakes"]):
        assert json.dumps(hidden, ensure_ascii=False) not in question_only
    await desk.send("exercise/replay", draw_id=question["draw_id"], ok=False)

    graded = await desk.answer(state, right)
    correction = graded["correction"]
    assert graded["recorded"] is True
    assert correction["grading"]["result"] == "correct"
    assert correction["grading"]["score"] == 1.0
    assert correction["statement"] == question["statement"]
    assert correction["hints_used"] == 1
    assert len(correction["hints"]) == 1
    card_key = state["current_question"]["card_key"]
    assert (await desk.progress(card_key))["verified_correct_count"] == 1

    # The first reply was lost: the same answer gives the same correction, once.
    repeated = await desk.answer(state, right)
    assert repeated["correction"] == correction
    assert (await desk.progress(card_key))["verified_correct_count"] == 1
    assert await desk.send("exercise/replay", draw_id=question["draw_id"]) == correction

    await desk.make_due()
    later = await desk.start("quiz")
    second = later["current_question"]
    assert second["card_key"] == card_key
    assert second["payload"]["exercise"]["statement"] != question["statement"]
    _row, right = await desk.draw(later)
    await desk.answer(later, right)
    moved = await desk.progress(card_key)
    assert moved["verified_correct_count"] == 2
    # The first question is still what it was.
    assert await desk.send("exercise/replay", draw_id=question["draw_id"]) == correction

    # Rebuilding the progress from the events finds the same card.
    rebuilt = await desk.runtime.integrity.async_recompute_progress(
        profile_id=desk.profile_id,
        track_id=desk.track_id,
        target_policy_version=desk.runtime.review_policy.policy_version,
    )
    # The test moves the due date by hand and events keep their own clock: only times differ.
    times = {"first_seen_at_utc", "last_seen_at_utc", "last_verified_at_utc", "next_due_at_utc"}
    for divergence in rebuilt.divergences:
        assert set(divergence["changed_fields"]) <= times
    after = await desk.progress(card_key)
    for name in ("state", "box", "streak_correct", "verified_correct_count", "last_result"):
        assert after[name] == moved[name]


@pytest.mark.parametrize("desk", [EVERY_EXERCISE], indirect=True)
async def test_every_kind_of_answer_is_asked_graded_and_replayed(desk: Desk) -> None:
    state = await desk.start(cards=20)
    kinds: dict[str, set[str]] = {}
    for _question in range(60):
        current = state["current_question"]
        if current is None:
            break
        exercise = current["payload"]["exercise"]
        if exercise["kind"] == "example":
            state = await desk.introduce(state)
            continue
        assert '"message"' not in json.dumps(exercise)
        kinds.setdefault(exercise["title"], set()).update(
            field["type"] for field in exercise["fields"]
        )
        for field in exercise["fields"]:
            if field["type"] == "balanced_table":
                table = await desk.send(
                    "exercise/reference", draw_id=exercise["draw_id"], field_id=field["id"]
                )
                assert {"key": "101", "parent": "10", "label": "Chêne"} in table["entries"]
        _row, right = await desk.draw(state)
        graded = await desk.answer(state, right)
        correction = graded["correction"]
        assert correction["grading"]["result"] == "correct", exercise["title"]
        assert await desk.send("exercise/replay", draw_id=exercise["draw_id"]) == correction
        state = graded["session"]
    assert len(kinds) == 10
    assert set().union(*kinds.values()) == set(FIELD_TYPES)


async def test_free_practice_asks_new_cards_and_moves_nothing(desk: Desk) -> None:
    candidates = await desk.runtime.storage.repositories.tracks.async_session_candidates(
        profile_id=desk.profile_id, track_id=desk.track_id
    )
    exercises = [row for row in candidates if row["content_type"] == "exercise"]
    keys = [row["card_key"] for row in exercises]
    assert {row["state"] for row in exercises} == {"new"}
    start: dict[str, Any] = {
        "profile_id": desk.profile_id,
        "track_id": desk.track_id,
        "settings": {"practice": True, "card_keys": keys},
    }
    await desk.send("session/start_v04", **start, session_type="learn", ok=False)
    await desk.send(
        "session/start_v04",
        **{**start, "settings": {"practice": True}},
        session_type="quiz",
        ok=False,
    )

    for _again in range(2):
        state = await desk.send("session/start_v04", **start, session_type="quiz")
        assert state["question_count"] == len(keys)
        while state["current_question"] is not None:
            assert state["current_question"]["payload"]["exercise"]["kind"] == "question"
            _row, right = await desk.draw(state)
            graded = await desk.answer(state, right)
            assert graded["correction"]["grading"]["result"] == "correct"
            # The first reply was lost: the same correction comes back.
            assert (await desk.answer(state, right))["correction"] == graded["correction"]
            state = graded["session"]

    def left(connection: sqlite3.Connection) -> tuple[int, int]:
        return (
            int(connection.execute("SELECT count(*) FROM progress").fetchone()[0]),
            int(connection.execute("SELECT count(*) FROM review_events").fetchone()[0]),
        )

    assert await desk.runtime.storage._async_reader(left) == (0, 0)
    # Nothing to draw in a Pack without signs.
    dashboard = await desk.send("dashboard/get", profile_id=desk.profile_id)
    assert dashboard["tracks"][0]["has_drawing"] is False


async def test_dont_know_and_undo(desk: Desk) -> None:
    state = await desk.introduce(await desk.start())
    refused = await desk.send(
        "session/answer",
        ok=False,
        session_id=state["id"],
        expected_version=state["version"],
        question_id=state["current_question"]["question_id"],
        answer={"kind": "learning", "action": "known", "force_early": True},
    )
    assert "graded" in refused["message"]
    empty = await desk.answer(state, {})
    assert empty["correction"]["grading"]["result"] == "idk"
    back = await desk.send(
        "session/undo", session_id=state["id"], expected_version=empty["session"]["version"]
    )
    draw_id = back["current_question"]["payload"]["exercise"]["draw_id"]
    await desk.send("exercise/replay", draw_id=draw_id, ok=False)
    _row, right = await desk.draw(back)
    assert (await desk.answer(back, right))["correction"]["grading"]["result"] == "correct"


async def test_an_unknown_field_or_an_example_cannot_be_answered(desk: Desk) -> None:
    state = await desk.start()
    await desk.answer(state, {}, ok=False)
    state = await desk.introduce(state)
    await desk.answer(state, {"other": "1"}, ok=False)
    await desk.answer(state, {"volume": "1" * 30_000}, ok=False)


async def test_only_the_household_members_allowed_reach_a_draw(
    desk: Desk,
    hass_ws_client: Any,
    hass_read_only_access_token: str,
) -> None:
    state = await desk.introduce(await desk.start())
    _row, right = await desk.draw(state)
    draw_id = state["current_question"]["payload"]["exercise"]["draw_id"]
    stranger = Desk(
        desk.hass,
        await hass_ws_client(desk.hass, hass_read_only_access_token),
        desk.runtime,
        desk.profile_id,
        desk.track_id,
        [],
    )
    await stranger.answer(state, right, ok=False)
    await stranger.send(
        "exercise/hint",
        ok=False,
        session_id=state["id"],
        question_id=state["current_question"]["question_id"],
    )
    await desk.answer(state, right)
    await stranger.send("exercise/replay", ok=False, draw_id=draw_id)
    denied = await stranger.send("exercise/reference", ok=False, draw_id=draw_id, field_id="x")
    assert denied["code"] != "invalid_request"
    await desk.send("exercise/replay", ok=False, draw_id="unknown")


async def test_a_pack_update_between_the_question_and_the_answer(
    desk: Desk, tmp_path: Path
) -> None:
    state = await desk.introduce(await desk.start())
    _row, right = await desk.draw(state)
    rows = [
        json.loads(line)
        for line in demo_source(tmp_path, NUMBERS_ONLY).read_text(encoding="utf-8").splitlines()
    ]
    for row in rows:
        if row["kind"] == "pack_metadata":
            row["payload"]["version"] = "1.1.0"
        if row["kind"] == "exercise":
            row["payload"]["model"]["model_version"] = 2
            row["payload"]["title"]["fr"] += " (2)"
    source = tmp_path / "update.jsonl"
    source.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    await activate(
        desk.runtime,
        build_pack(tmp_path / "update", source=source, version="1.1.0").archive_path,
        tmp_path,
        "update",
    )
    graded = await desk.answer(state, right)
    assert graded["correction"]["grading"]["result"] == "correct"


async def test_an_export_holds_the_seed_but_no_text(desk: Desk) -> None:
    first = await desk.introduce(await desk.start())
    _row, right = await desk.draw(first)
    correction = (await desk.answer(first, right))["correction"]
    await desk.make_due()
    pending = await desk.start("quiz")
    pending_row, _right = await desk.draw(pending)

    transfers = desk.runtime.profile_transfers
    owner = (await desk.runtime.storage.repositories.profiles.async_list_members(desk.profile_id))[
        0
    ]["ha_user_id"]
    transfer = await transfers.async_create_export(
        profile_id=desk.profile_id,
        owner_user_id=owner,
        include_reviews=True,
        include_sessions=True,
    )
    consumed = await transfers.store.async_consume_export(transfer.token, owner)
    assert consumed is not None
    with zipfile.ZipFile(io.BytesIO(consumed[1])) as archive:
        members = {name: archive.read(name).decode() for name in archive.namelist()}
    everything = "".join(members.values())
    assert pending_row["seed"] not in everything
    for field in correction["fields"]:
        assert field["label"] not in everything
    [draw] = json.loads(members["draws.json"])
    assert draw["seed"]
    assert "statement" not in draw["document_json"]

    uploaded = await transfers.store.async_store_import(
        owner_user_id=owner, archive_bytes=consumed[1]
    )
    result = await transfers.async_apply_import(
        upload_token=uploaded.token, owner_user_id=owner, name_override="Copy"
    )

    def read(connection: sqlite3.Connection) -> tuple[str, list[str]]:
        draw_id = connection.execute(
            "SELECT draw_id FROM exercise_draws WHERE profile_id = ?", (result["profile_id"],)
        ).fetchone()[0]
        statuses = connection.execute(
            "SELECT status FROM sessions WHERE profile_id = ?", (result["profile_id"],)
        )
        return draw_id, [str(row[0]) for row in statuses]

    draw_id, statuses = await desk.runtime.storage._async_reader(read)
    assert draw_id != correction["draw_id"]
    assert "active" not in statuses
    copy = await desk.send("exercise/replay", draw_id=draw_id)
    assert {**copy, "draw_id": ""} == {**correction, "draw_id": ""}


async def test_a_report_names_the_values(desk: Desk) -> None:
    state = await desk.introduce(await desk.start())
    question = state["current_question"]
    card = {
        name: question[name]
        for name in ("card_key", "learning_item_id", "prompt_facet_id", "answer_facet_id")
    }
    base = {"profile_id": desk.profile_id, "track_id": desk.track_id, **card}
    draw_id = question["payload"]["exercise"]["draw_id"]
    report = await desk.send("content/report_question", draw_id=draw_id, **base)
    assert report["srs_penalized"] is False
    await desk.send("content/report_question", ok=False, draw_id="someone-else", **base)


async def test_state_v6_gains_the_draws_and_keeps_its_rows(tmp_path: Path) -> None:
    state_path = tmp_path / "state" / "state.db"
    state_path.parent.mkdir(parents=True)
    connection = sqlite3.connect(state_path)
    connection.executescript(STATE_SCHEMA)
    connection.execute("DROP TABLE exercise_draws")
    connection.execute("DROP TABLE lesson_progress")
    connection.execute("DROP TABLE case_answers")
    connection.execute("DROP TABLE case_attempts")
    connection.execute("DROP TABLE paper_attempts")
    for table, column in (
        ("review_events", "draw_id"),
        ("review_events", "score"),
        ("stats_daily", "verified_partial"),
        ("stats_daily", "partial_score"),
    ):
        connection.execute(f"ALTER TABLE {table} DROP COLUMN {column}")
    connection.execute("INSERT INTO schema_version(version) VALUES (6)")
    connection.execute(
        """INSERT INTO profiles(profile_id, name, preset, timezone, status, settings_json,
                                created_at_utc, updated_at_utc)
           VALUES ('p', 'Kept', 'standard', 'UTC', 'active', '{}', ?, ?)""",
        (LATER, LATER),
    )
    connection.commit()
    connection.close()

    storage = SQLiteStorage(StoragePaths(state_path, tmp_path / "content" / "current.db"))
    await storage.async_open()
    try:
        check = sqlite3.connect(state_path)
        assert check.execute("SELECT version FROM schema_version").fetchone() == (
            DB_SCHEMA_VERSION,
        )
        assert check.execute("SELECT name FROM profiles").fetchall() == [("Kept",)]
        assert check.execute("SELECT count(*) FROM exercise_draws").fetchone() == (0,)
        assert check.execute("SELECT count(*) FROM lesson_progress").fetchone() == (0,)
        columns = {row[1] for row in check.execute("PRAGMA table_info(review_events)")}
        assert {"draw_id", "score"} <= columns
        check.close()
        assert state_path.with_name("state.db.pre-migration-v6.bak").is_file()
    finally:
        await storage.async_close()
