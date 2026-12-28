"""Timed exams made of case studies, through the real commands (ADR-0073)."""

from __future__ import annotations

import io
import json
import sqlite3
import zipfile
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

import pytest
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.locklearn.const import DB_SCHEMA_VERSION
from custom_components.locklearn.core.exam_documents import ExamPaperError, parse_exam_paper
from custom_components.locklearn.storage import SQLiteStorage, StoragePaths
from custom_components.locklearn.storage.content import (
    ContentGenerationValidator,
    ContentValidationError,
)
from custom_components.locklearn.storage.schema import STATE_SCHEMA
from datasets.pipeline import DatasetBuildError
from tests.datasets.authored_helpers import DEMO_SOURCE, build_pack

from .exercise_desk import Desk
from .test_cases import _count, introduce, right, whole_pack

PAPER_ID = "locklearn:exam:exercise-demo:workshop-test"


async def start(desk: Desk, *, ok: bool = True, **data: Any) -> dict[str, Any]:
    exam: dict[str, Any] = await desk.send(
        "exam_paper/start",
        ok=ok,
        profile_id=desk.profile_id,
        track_id=desk.track_id,
        exam_paper_id=PAPER_ID,
        language="fr",
        **data,
    )
    return exam


async def save(
    desk: Desk, exam: dict[str, Any], part: int, key: str, answers: Any, *, ok: bool = True
) -> Any:
    return await desk.send(
        "exam_paper/save",
        ok=ok,
        attempt_id=exam["attempt_id"],
        part=part,
        question_key=key,
        answers=answers,
    )


async def fill(desk: Desk, exam: dict[str, Any]) -> None:
    for part, case in enumerate(exam["parts"]):
        for key, answers in (await right(desk, case)).items():
            await save(desk, exam, part, key, answers)


async def end_at(desk: Desk, moment: datetime) -> None:
    def write(connection: sqlite3.Connection) -> None:
        connection.execute("UPDATE paper_attempts SET ends_at_utc = ?", (moment.isoformat(),))
        connection.commit()

    await desk.runtime.storage._async_writer(write)


@whole_pack
async def test_an_exam_says_nothing_before_its_end(desk: Desk) -> None:
    await introduce(desk, "discount")
    before = await _count(desk, "review_events")
    whose: dict[str, Any] = {"profile_id": desk.profile_id, "track_id": desk.track_id}
    [paper] = (await desk.send("exam_paper/list", **whose))["papers"]
    assert (paper["title"], paper["duration_minutes"], paper["part_count"]) == (
        "Épreuve de l\u2019atelier",
        45,
        2,
    )
    assert (paper["question_count"], paper["max_points"], paper["scale"]) == (6, 20, 20)

    desk.raw.clear()
    exam = await start(desk)
    assert 44 * 60 < exam["remaining_seconds"] <= 45 * 60
    assert [part["title"] for part in exam["parts"]] == [
        "Des jardinières pour le village",
        "La journée portes ouvertes",
    ]
    assert (await start(desk))["attempt_id"] == exam["attempt_id"]
    await save(desk, exam, 0, "boards", {"boards": "1"})
    # The commands of a case would correct one part, or help.
    part = exam["parts"][0]["attempt_id"]
    for kind, data in (
        ("get", {}),
        ("finish", {"language": "fr"}),
        ("hint", {"question_key": "bill"}),
        ("save", {"question_key": "bill", "answers": {}}),
        ("reference", {"field_id": "balance"}),
        ("answer", {"question_key": "boards", "answers": {}, "language": "fr"}),
    ):
        error = await desk.send(f"case/{kind}", ok=False, attempt_id=part, **data)
        assert error["code"] == "locklearn/not_found"
    sent = "".join(desk.raw)
    for secret in ("expect", "solution", "grading", '"seed"', "mistakes"):
        assert secret not in sent

    await fill(desk, exam)
    done = (await desk.send("exam_paper/finish", attempt_id=exam["attempt_id"]))["exam"]
    assert (done["status"], done["end_reason"]) == ("finished", "handed_in")
    assert (done["points"], done["mark"]) == (20, 20)
    assert done["parts"][0]["questions"][1]["exercise"]["solution"]
    assert done["parts"][0]["questions"][1]["counts"] is True
    assert await _count(desk, "review_events") == before + 1
    # Its parts can be read again, and a case practised on its own is another matter.
    assert (await desk.send("case/get", attempt_id=part))["status"] == "finished"
    cases = (await desk.send("case/list", **whose))["cases"]
    assert all(row["last"] is None and row["open"] is None for row in cases)
    [paper] = (await desk.send("exam_paper/list", **whose))["papers"]
    assert paper["open"] is None
    assert paper["results"][0]["mark"] == 20
    await save(desk, exam, 0, "boards", {}, ok=False)
    assert (await start(desk))["parts"][0]["documents"] != exam["parts"][0]["documents"]


@whole_pack
async def test_what_cannot_be_read_is_shown_before_handing_in(desk: Desk) -> None:
    exam = await start(desk)
    await save(desk, exam, 1, "visitors", {"visitors": "beaucoup"})
    refused = await desk.send("exam_paper/finish", attempt_id=exam["attempt_id"])
    assert refused["unrecognized"] == [
        {"part": 1, "question_key": "visitors", "fields": ["visitors"]}
    ]
    assert refused["exam"]["status"] == "open"
    assert all(
        question["points"] is None
        for part in refused["exam"]["parts"]
        for question in part["questions"]
    )
    done = await desk.send("exam_paper/finish", attempt_id=exam["attempt_id"], force=True)
    assert done["exam"]["points"] == 0
    assert (await desk.send("exam_paper/finish", attempt_id=exam["attempt_id"])) == {
        "exam": done["exam"],
        "unrecognized": [],
    }


@whole_pack
async def test_the_server_ends_the_exam_without_a_page(desk: Desk) -> None:
    exam = await start(desk)
    visitors = (await right(desk, exam["parts"][1]))["visitors"]
    await save(desk, exam, 1, "visitors", visitors)
    # Something that cannot be read must not keep the exam open.
    await save(desk, exam, 1, "result", {"left": "?"})
    await end_at(desk, desk.runtime.storage.now() - timedelta(seconds=6))
    async_fire_time_changed(desk.hass, datetime.now(UTC) + timedelta(minutes=46))
    await desk.hass.async_block_till_done(wait_background_tasks=True)

    def read(connection: sqlite3.Connection) -> Any:
        return connection.execute(
            "SELECT status, end_reason, points FROM paper_attempts"
        ).fetchone()

    assert await desk.runtime.storage._async_reader(read) == ("finished", "time_up", 2.5)


@whole_pack
async def test_an_answer_five_seconds_late_is_kept_and_a_later_one_is_not(desk: Desk) -> None:
    exam = await start(desk)
    now = desk.runtime.storage.now()
    await end_at(desk, now - timedelta(seconds=1))
    await save(desk, exam, 1, "visitors", {"visitors": "3"})
    await end_at(desk, now - timedelta(seconds=30))
    error = await save(desk, exam, 1, "visitors", {"visitors": "4"}, ok=False)
    assert error["code"] == "locklearn/stale_session"
    over = await desk.send("exam_paper/get", attempt_id=exam["attempt_id"])
    assert (over["status"], over["end_reason"], over["remaining_seconds"]) == (
        "finished",
        "time_up",
        0,
    )
    given = over["parts"][1]["questions"][0]["exercise"]["grading"]["fields"][0]["given"]
    assert "3" in json.dumps(given)


@whole_pack
async def test_an_exam_that_ended_during_a_stop_is_closed_at_the_start(desk: Desk) -> None:
    exam = await start(desk)
    await end_at(desk, desk.runtime.storage.now() - timedelta(hours=2))
    assert await desk.runtime.exam_papers.async_close_due() is None
    assert (await desk.send("exam_paper/get", attempt_id=exam["attempt_id"]))["points"] == 0


@whole_pack
async def test_the_names_can_be_left_out(desk: Desk) -> None:
    exam = await start(desk, labels=False)
    where = {"attempt_id": exam["attempt_id"], "part": 0, "field_id": "balance"}
    await desk.send("exam_paper/reference", ok=False, **where)
    await desk.send("exam_paper/finish", attempt_id=exam["attempt_id"], force=True)
    assert (await desk.send("exam_paper/reference", **where))["entries"]
    exam = await start(desk)
    assert (await desk.send("exam_paper/reference", **{**where, "attempt_id": exam["attempt_id"]}))[
        "entries"
    ]


@whole_pack
async def test_a_stranger_reaches_no_exam(
    desk: Desk, hass_ws_client: Any, hass_read_only_access_token: str
) -> None:
    exam = await start(desk)
    stranger = Desk(
        desk.hass,
        await hass_ws_client(desk.hass, hass_read_only_access_token),
        desk.runtime,
        desk.profile_id,
        desk.track_id,
        [],
    )
    where = {"attempt_id": exam["attempt_id"]}
    whose: dict[str, Any] = {"profile_id": desk.profile_id, "track_id": desk.track_id}
    await start(stranger, ok=False)
    await save(stranger, exam, 0, "boards", {}, ok=False)
    await stranger.send("exam_paper/list", ok=False, **whose)
    await stranger.send("exam_paper/get", ok=False, **where)
    await stranger.send("exam_paper/finish", ok=False, **where)
    await stranger.send("exam_paper/reference", ok=False, part=0, field_id="balance", **where)
    assert (await desk.send("exam_paper/get", **where))["status"] == "open"


@whole_pack
async def test_an_exam_follows_its_profile_without_the_text(desk: Desk) -> None:
    exam = await start(desk)
    await fill(desk, exam)
    done = (await desk.send("exam_paper/finish", attempt_id=exam["attempt_id"]))["exam"]
    # One more under way: it stays here.
    await start(desk)
    transfers = desk.runtime.profile_transfers
    profiles = desk.runtime.storage.repositories.profiles
    owner = (await profiles.async_list_members(desk.profile_id))[0]["ha_user_id"]
    transfer = await transfers.async_create_export(
        profile_id=desk.profile_id, owner_user_id=owner, include_reviews=True, include_sessions=True
    )
    consumed = await transfers.store.async_consume_export(transfer.token, owner)
    assert consumed is not None
    with zipfile.ZipFile(io.BytesIO(consumed[1])) as archive:
        assert len(json.loads(archive.read("exam_papers.json"))) == 1
        assert "atelier" not in archive.read("exam_papers.json").decode()
        assert len(json.loads(archive.read("cases.json"))) == 2
    uploaded = await transfers.store.async_store_import(
        owner_user_id=owner, archive_bytes=consumed[1]
    )
    await transfers.async_apply_import(
        upload_token=uploaded.token, owner_user_id=owner, name_override="Copy"
    )

    def imported(connection: sqlite3.Connection) -> str:
        return str(
            connection.execute(
                "SELECT attempt_id FROM paper_attempts WHERE profile_id <> ?", (desk.profile_id,)
            ).fetchone()[0]
        )

    copy_id = await desk.runtime.storage._async_reader(imported)
    copy = await desk.send("exam_paper/get", attempt_id=copy_id)
    assert copy["title"] == done["title"]
    assert [part["documents"] for part in copy["parts"]] == [
        part["documents"] for part in done["parts"]
    ]
    assert await profiles.async_archive(desk.profile_id, updated_at_utc="2026-12-28T00:00:00+00:00")
    assert await profiles.async_delete(desk.profile_id)
    assert await _count(desk, "paper_attempts") == 1
    assert await _count(desk, "case_attempts") == 2


async def test_state_v9_gains_the_exams_and_keeps_its_cases(tmp_path: Path) -> None:
    state_path = tmp_path / "state" / "state.db"
    state_path.parent.mkdir(parents=True)
    connection = sqlite3.connect(state_path)
    connection.executescript(STATE_SCHEMA)
    connection.executescript(
        """DROP INDEX case_attempts_one_open; DROP INDEX case_attempts_paper;
           ALTER TABLE case_attempts DROP COLUMN paper_part;
           ALTER TABLE case_attempts DROP COLUMN paper_attempt_id;
           DROP TABLE paper_attempts;
           CREATE UNIQUE INDEX case_attempts_one_open
           ON case_attempts(track_id, case_study_id) WHERE status = 'open';
           INSERT INTO schema_version(version) VALUES (9);
           INSERT INTO profiles(profile_id, name, preset, timezone, status, settings_json,
                                created_at_utc, updated_at_utc)
           VALUES ('p', 'Kept', 'standard', 'UTC', 'active', '{}', '2026', '2026');"""
    )
    connection.close()
    storage = SQLiteStorage(StoragePaths(state_path, tmp_path / "content" / "current.db"))
    await storage.async_open()
    try:
        check = sqlite3.connect(state_path)
        assert check.execute("SELECT version FROM schema_version").fetchone() == (
            DB_SCHEMA_VERSION,
        )
        assert check.execute("SELECT name FROM profiles").fetchall() == [("Kept",)]
        assert check.execute(
            "SELECT count(paper_attempt_id), count(paper_part) FROM case_attempts"
        ).fetchone() == (0, 0)
        assert "paper_attempt_id IS NULL" in str(
            check.execute(
                "SELECT sql FROM sqlite_master WHERE name = 'case_attempts_one_open'"
            ).fetchone()[0]
        )
        check.close()
    finally:
        await storage.async_close()


@pytest.mark.parametrize(
    "document",
    [
        "{",
        "[" * 20_000,
        "[]",
        '{"format": 1}',
        '{"format": 2, "cases": ["a"]}',
        '{"format": 1, "cases": []}',
        '{"format": 1, "cases": ["a", "a"]}',
        '{"format": 1, "cases": [1]}',
        json.dumps({"format": 1, "cases": [str(index) for index in range(11)]}),
        '{"format": 1, "cases": ["a"], "scale": 20}',
        '{"format": 1, "cases": ["a"], "scale": "0"}',
        '{"format": 1, "cases": ["a"], "labels": 1}',
        '{"format": 1, "cases": ["a"], "script": "x"}',
    ],
    ids=range(13),
)
def test_a_hostile_paper_is_refused(document: str) -> None:
    with pytest.raises(ExamPaperError):
        parse_exam_paper(document)


@pytest.mark.parametrize(
    ("statement", "message"),
    [
        ("UPDATE exam_papers SET document_json = '{}'", "invalid paper"),
        (
            "UPDATE exam_papers SET document_json = replace(document_json, 'open-day', 'x')",
            "unknown case",
        ),
        ("UPDATE exam_papers SET title_json = '{}'", "has no title"),
        ("UPDATE exam_papers SET document_format = 9", "unsupported document format"),
    ],
)
def test_the_installation_checks_a_paper_again(
    tmp_path: Path, statement: str, message: str
) -> None:
    package = tmp_path / "package.db"
    with zipfile.ZipFile(build_pack(tmp_path / "built").archive_path) as files:
        package.write_bytes(files.read("dataset.db"))
    connection = sqlite3.connect(package)
    connection.execute(statement)
    connection.commit()
    connection.close()
    with pytest.raises(ContentValidationError, match=message):
        ContentGenerationValidator().validate_package(package)


@pytest.mark.parametrize("change", [{"cases": ["nobody"]}, {"minutes": 0}, {"scale": 20}])
def test_the_recipe_refuses_a_faulty_paper(tmp_path: Path, change: dict[str, Any]) -> None:
    rows = [json.loads(line) for line in DEMO_SOURCE.read_text(encoding="utf-8").splitlines()]
    next(row for row in rows if row["kind"] == "exam_paper")["payload"].update(change)
    source = tmp_path / "rows.jsonl"
    source.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    with pytest.raises(DatasetBuildError):
        build_pack(tmp_path / "built", source=source)
