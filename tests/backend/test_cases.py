"""Case studies through the real commands (ADR-0073)."""

from __future__ import annotations

import io
import json
import sqlite3
import zipfile
from decimal import Decimal
from pathlib import Path
from typing import Any

import pytest

from custom_components.locklearn.const import DB_SCHEMA_VERSION
from custom_components.locklearn.core.exercises import ExerciseModelError
from custom_components.locklearn.core.exercises.cases import (
    MAX_CASE_BYTES,
    StoredQuestion,
    parse_case,
)
from custom_components.locklearn.storage import SQLiteStorage, StoragePaths
from custom_components.locklearn.storage.content import (
    ContentGenerationValidator,
    ContentValidationError,
)
from custom_components.locklearn.storage.schema import STATE_SCHEMA
from datasets.pipeline import DatasetBuildError
from tests.datasets.authored_helpers import DEMO_SOURCE, build_pack

from .exercise_desk import EVERY_EXERCISE, Desk, activate

whole_pack = pytest.mark.parametrize("desk", [EVERY_EXERCISE], indirect=True)
QUESTIONS = ["boards", "bill", "weights", "delivery"]
CASE_ID = "locklearn:case:exercise-demo:village-planters"


async def start(desk: Desk, **data: Any) -> dict[str, Any]:
    case: dict[str, Any] = await desk.send(
        "case/start",
        profile_id=desk.profile_id,
        track_id=desk.track_id,
        case_id=CASE_ID,
        **data,
    )
    return case


async def answer(desk: Desk, case: dict[str, Any], key: str, answers: Any, **extra: Any) -> Any:
    return await desk.send(
        "case/answer",
        attempt_id=case["attempt_id"],
        question_key=key,
        answers=answers,
        language="fr",
        **extra,
    )


async def right(desk: Desk, case: dict[str, Any]) -> dict[str, dict[str, Any]]:
    """Return the right answers of each question, read from the server."""
    attempt = await desk.runtime.cases._load(case["attempt_id"])
    model = attempt.case.model
    return {
        question.key: {
            name: model.field(name).right_answer(attempt.draw.expected[name])
            for name in question.field_ids
        }
        for question in attempt.case.questions
    }


def number(value: object) -> Decimal:
    assert isinstance(value, Decimal)
    return value


async def introduce(desk: Desk, exercise: str) -> str:
    """Learn one exercise, then make its review due."""
    rows = await desk.runtime.storage.repositories.tracks.async_session_candidates(
        profile_id=desk.profile_id, track_id=desk.track_id
    )
    card = next(row for row in rows if f":{exercise}:" in str(row["learning_item_id"]))
    state = await desk.send(
        "session/start_v04",
        profile_id=desk.profile_id,
        track_id=desk.track_id,
        session_type="learn",
        settings={"requested_cards": 1, "card_keys": [card["card_key"]]},
    )
    await desk.introduce(state)
    await desk.make_due()
    return str(card["card_key"])


async def _count(desk: Desk, table: str) -> int:
    def read(connection: sqlite3.Connection) -> int:
        return int(connection.execute(f"SELECT count(*) FROM {table}").fetchone()[0])

    return int(await desk.runtime.storage._async_reader(read))


@whole_pack
async def test_a_case_is_worked_through_question_by_question(desk: Desk) -> None:
    card_key = await introduce(desk, "discount")
    before = await _count(desk, "review_events")
    listed = await desk.send("case/list", profile_id=desk.profile_id, track_id=desk.track_id)
    row = listed["cases"][0]
    assert (row["title"], row["question_count"], row["max_points"]) == (
        "Des jardinières pour le village",
        4,
        12.5,
    )
    assert row["open"] is None

    case = await start(desk)
    assert [item["key"] for item in case["questions"]] == QUESTIONS
    assert [item["key"] for item in case["documents"] if item["annex"]] == ["prices", "habits"]
    assert case["current"] == "boards"
    # Only the card already learned and due will move.
    assert [item["counts"] for item in case["questions"]] == [False, True, False, False]
    expected = await right(desk, case)

    # The order is kept, and a field of another question is refused.
    await answer(desk, case, "bill", expected["bill"], ok=False)
    await answer(desk, case, "boards", expected["bill"], ok=False)
    unread = await answer(desk, case, "boards", {"boards": "beaucoup"})
    assert unread["unrecognized"] == {"boards": ["boards"]}
    assert unread["case"]["current"] == "boards"

    first = (await answer(desk, case, "boards", expected["boards"]))["case"]
    assert first["questions"][0]["points"] == 2
    assert first["questions"][0]["exercise"]["kind"] == "correction"
    assert first["current"] == "bill"
    hinted = await desk.send("case/hint", attempt_id=case["attempt_id"], question_key="bill")
    assert len(hinted["questions"][1]["exercise"]["hints"]) == 1
    second = (await answer(desk, case, "bill", expected["bill"]))["case"]
    assert second["questions"][1]["counts"] is True
    assert second["questions"][1]["points"] == 4
    reference = await desk.send("case/reference", attempt_id=case["attempt_id"], field_id="balance")
    assert reference["title"] == "Matières de l\u2019atelier"
    await answer(desk, case, "weights", expected["weights"])
    last = (await answer(desk, case, "delivery", {}))["case"]
    assert (last["status"], last["points"], last["current"]) == ("finished", 11, None)
    assert last["questions"][2]["sections"][0]["title"] == "Deux totaux égaux"

    assert await _count(desk, "review_events") == before + 1
    assert (await desk.progress(card_key))["next_due_at_utc"] > "2026"
    # The same answer sent twice says the same thing, another one is refused.
    again = await answer(desk, case, "bill", expected["bill"])
    assert again["case"]["questions"][1] == last["questions"][1]
    await answer(desk, case, "bill", {}, ok=False)
    assert await _count(desk, "review_events") == before + 1
    row = (await desk.send("case/list", profile_id=desk.profile_id, track_id=desk.track_id))[
        "cases"
    ][0]
    assert row["open"] is None
    assert row["last"]["points"] == 11

    # Again with other values. The finished one is read as it was.
    other = await start(desk)
    assert other["attempt_id"] != case["attempt_id"]
    assert other["documents"] != case["documents"]
    assert not any(item["counts"] for item in other["questions"])
    assert await desk.send("case/get", attempt_id=case["attempt_id"]) == last


@whole_pack
async def test_nothing_expected_leaves_before_the_correction(desk: Desk) -> None:
    desk.raw.clear()
    case = await start(desk)
    await desk.send(
        "case/save", attempt_id=case["attempt_id"], question_key="boards", answers={"boards": "3"}
    )
    await desk.send("case/get", attempt_id=case["attempt_id"])
    row = await desk.runtime.storage.repositories.cases.async_get(case["attempt_id"])
    assert row is not None
    sent = "".join(desk.raw)
    for secret in (row["seed"], row["fingerprint"], "expect", "solution", '"op"', "mistakes"):
        assert secret not in sent
    expected = await right(desk, case)
    corrected = (await answer(desk, case, "boards", {}))["case"]
    later = json.dumps(corrected["questions"][1:], ensure_ascii=False)
    assert "solution" not in later
    assert "expected" not in later
    assert corrected["questions"][0]["exercise"]["solution"]
    assert expected["boards"]["boards"] in json.dumps(corrected["questions"][0])


@whole_pack
async def test_a_draft_waits_on_another_device(
    desk: Desk, hass_ws_client: Any, tmp_path: Path
) -> None:
    case = await start(desk)
    where = {"attempt_id": case["attempt_id"], "question_key": "bill"}
    await desk.send("case/save", **where, answers={"gross": "12,5", "net": "?"})
    await desk.send("case/save", **where, answers={"another": "1"}, ok=False)
    await desk.send("case/save", **where, answers={"gross": "9" * 100_000}, ok=False)

    # The Pack changes meanwhile: the case goes on as it began.
    rows = [json.loads(line) for line in DEMO_SOURCE.read_text(encoding="utf-8").splitlines()]
    rows = [row for row in rows if row["kind"] not in {"case_study", "exam_paper"}]
    rows[0]["payload"]["version"] = "1.1.0"
    source = tmp_path / "next.jsonl"
    source.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    archive = build_pack(tmp_path / "built", source=source, version="1.1.0").archive_path
    await activate(desk.runtime, archive, tmp_path, "next")

    tablet = Desk(
        desk.hass, await hass_ws_client(desk.hass), desk.runtime, desk.profile_id, desk.track_id, []
    )
    resumed = await start(tablet)
    assert resumed["attempt_id"] == case["attempt_id"]
    assert resumed["documents"] == case["documents"]
    assert resumed["questions"][1]["draft"] == {"gross": "12,5", "net": "?"}
    expected = await right(desk, case)
    await answer(tablet, case, "boards", expected["boards"])
    # The first device still shows the question that the other one answered.
    error = await answer(desk, case, "boards", {"boards": "1"}, ok=False)
    assert error["code"] == "locklearn/stale_session"
    error = await desk.send(
        "case/save",
        ok=False,
        attempt_id=case["attempt_id"],
        question_key="boards",
        answers={"boards": "1"},
    )
    assert error["code"] == "locklearn/stale_session"


@whole_pack
async def test_a_case_corrected_at_its_end_forgives_a_carried_error(desk: Desk) -> None:
    case = await start(desk, correction="end")
    expected = await right(desk, case)
    await answer(desk, case, "boards", expected["boards"], ok=False)
    attempt = await desk.runtime.cases._load(case["attempt_id"])
    values = attempt.draw.values
    boards = number(values["boards"]) + 1
    gross = boards * number(values["board_price"])
    drafts: dict[str, dict[str, Any]] = {
        "boards": {"boards": str(boards)},
        # The method is right, from a wrong number of boards.
        "bill": {"gross": f"{gross:.2f}".replace(".", ",")},
        "delivery": {"pace": "vite"},
    }
    for key, answers in drafts.items():
        await desk.send(
            "case/save", attempt_id=case["attempt_id"], question_key=key, answers=answers
        )
    finish = {"attempt_id": case["attempt_id"], "language": "fr"}
    refused = await desk.send("case/finish", **finish)
    assert refused["unrecognized"] == {"delivery": ["pace"]}
    assert refused["case"]["status"] == "open"
    assert all(item["points"] is None for item in refused["case"]["questions"])
    await desk.send(
        "case/save",
        attempt_id=case["attempt_id"],
        question_key="delivery",
        answers=expected["delivery"],
    )
    done = (await desk.send("case/finish", **finish))["case"]
    assert done["status"] == "finished"
    statuses = {
        field["id"]: field["status"]
        for item in done["questions"]
        for field in item["exercise"]["grading"]["fields"]
    }
    assert statuses["boards"] == "wrong"
    assert statuses["gross"] == "carried"
    assert statuses["pace"] == "correct"
    assert done["points"] == pytest.approx(sum(item["points"] for item in done["questions"]))
    assert (await desk.send("case/finish", **finish))["case"] == done


@whole_pack
async def test_a_shown_correction_excuses_nothing(desk: Desk) -> None:
    case = await start(desk)
    attempt = await desk.runtime.cases._load(case["attempt_id"])
    values = attempt.draw.values
    boards = number(values["boards"]) + 1
    await answer(desk, case, "boards", {"boards": str(boards)})
    gross = f"{boards * number(values['board_price']):.2f}".replace(".", ",")
    graded = (await answer(desk, case, "bill", {"gross": gross}))["case"]
    fields = graded["questions"][1]["exercise"]["grading"]["fields"]
    assert next(item["status"] for item in fields if item["id"] == "gross") == "wrong"


@whole_pack
async def test_a_restart_leaves_the_case_under_way(desk: Desk) -> None:
    case = await start(desk)
    other = await start(desk, restart=True)
    assert other["attempt_id"] != case["attempt_id"]
    assert (await desk.send("case/get", attempt_id=case["attempt_id"]))["status"] == "abandoned"
    await answer(desk, case, "boards", {}, ok=False)
    assert (await start(desk))["attempt_id"] == other["attempt_id"]


@whole_pack
async def test_only_the_members_of_a_profile_open_its_cases(
    desk: Desk, hass_ws_client: Any, hass_read_only_access_token: str
) -> None:
    case = await start(desk)
    stranger = Desk(
        desk.hass,
        await hass_ws_client(desk.hass, hass_read_only_access_token),
        desk.runtime,
        desk.profile_id,
        desk.track_id,
        [],
    )
    where = {"attempt_id": case["attempt_id"]}
    question = {**where, "question_key": "boards"}
    whose = {"profile_id": desk.profile_id, "track_id": desk.track_id}
    for kind, data in (
        ("list", whose),
        ("start", {**whose, "case_id": CASE_ID}),
        ("get", where),
        ("save", {**question, "answers": {}}),
        ("hint", question),
        ("answer", {**question, "answers": {}, "language": "fr"}),
        ("finish", {**where, "language": "fr"}),
        ("reference", {**where, "field_id": "balance"}),
    ):
        await stranger.send(f"case/{kind}", ok=False, **data)
    assert (await desk.send("case/get", **where))["questions"][0]["status"] == "open"
    await desk.send("case/get", ok=False, attempt_id="unknown")
    # A Track of somebody else, asked with one's own Profile.
    other = await desk.send(
        "profiles/create", name="Other", preset="standard", timezone="Europe/Paris"
    )
    await desk.send("case/list", ok=False, profile_id=other["profile_id"], track_id=desk.track_id)


@whole_pack
async def test_results_follow_the_profile_without_the_text(desk: Desk) -> None:
    case = await start(desk, correction="end")
    expected = await right(desk, case)
    await desk.send(
        "case/save",
        attempt_id=case["attempt_id"],
        question_key="boards",
        answers=expected["boards"],
    )
    done = (await desk.send("case/finish", attempt_id=case["attempt_id"], language="fr"))["case"]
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
        text = archive.read("cases.json").decode()
    [saved] = json.loads(text)
    assert saved["attempt_id"] == case["attempt_id"]
    assert "jardini" not in text
    uploaded = await transfers.store.async_store_import(
        owner_user_id=owner, archive_bytes=consumed[1]
    )
    await transfers.async_apply_import(
        upload_token=uploaded.token, owner_user_id=owner, name_override="Copy"
    )

    def imported(connection: sqlite3.Connection) -> str:
        return str(
            connection.execute(
                "SELECT attempt_id FROM case_attempts WHERE profile_id <> ?", (desk.profile_id,)
            ).fetchone()[0]
        )

    copy = await desk.send(
        "case/get", attempt_id=await desk.runtime.storage._async_reader(imported)
    )
    # Drawn again from the seed.
    assert copy["documents"] == done["documents"]
    assert copy["points"] == done["points"]
    assert await profiles.async_archive(desk.profile_id, updated_at_utc="2026-12-28T00:00:00+00:00")
    assert await profiles.async_delete(desk.profile_id)
    assert await _count(desk, "case_attempts") == 1
    assert await _count(desk, "case_answers") == 4


async def test_state_v8_gains_the_cases_and_keeps_its_rows(tmp_path: Path) -> None:
    state_path = tmp_path / "state" / "state.db"
    state_path.parent.mkdir(parents=True)
    connection = sqlite3.connect(state_path)
    connection.executescript(STATE_SCHEMA)
    connection.executescript(
        """DROP TABLE case_answers; DROP TABLE case_attempts; DROP TABLE paper_attempts;
           INSERT INTO schema_version(version) VALUES (8);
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
        assert check.execute("SELECT count(*) FROM case_attempts").fetchone() == (0,)
        assert check.execute("SELECT count(*) FROM case_answers").fetchone() == (0,)
        check.close()
    finally:
        await storage.async_close()


# --- what a Pack may contain --------------------------------------------------


def _paragraph(*children: Any) -> dict[str, Any]:
    return {"type": "paragraph", "children": list(children)}


def _shown(ref: str) -> dict[str, Any]:
    return _paragraph({"type": "value", "ref": ref, "format": "number", "places": 0})


def _case(**changes: Any) -> str:
    return json.dumps(
        {
            "format": 1,
            "model_version": 1,
            "languages": ["en"],
            "default_language": "en",
            "variables": {"a": {"type": "range", "min": "1", "max": "9", "step": "1"}},
            "steps": [
                {"id": name, "expr": {"op": "mul", "args": [{"ref": "a"}, {"num": factor}]}}
                for name, factor in (("two", "2"), ("three", "3"))
            ],
            "statement": [_shown("a")],
            **changes,
        }
    )


def _question(key: str, ref: str, points: str = "1", **changes: Any) -> StoredQuestion:
    return StoredQuestion(
        key,
        points,
        json.dumps(
            {
                "title": "Q",
                "statement": [_paragraph({"type": "text", "text": "?"})],
                "fields": [
                    {"id": key, "type": "number", "expect": {"ref": ref}, "places": 0, "label": "N"}
                ],
                "solution": [_shown(ref)],
                **changes,
            }
        ),
    )


def _pair(**changes: Any) -> list[StoredQuestion]:
    return [_question("one", "two", **changes), _question("other", "three")]


def test_an_ordinary_case_is_read() -> None:
    case = parse_case(_case(), _pair())
    assert case.max_points == 2
    assert case.question("other").field_ids == ("other",)


@pytest.mark.parametrize(
    ("document", "questions", "message"),
    [
        ("{", _pair(), "not valid JSON"),
        ("[" * 100_000, _pair(), "not valid JSON"),
        (_case(padding="a"), _pair(), "a case has"),
        (_case(statement=[_paragraph()] * MAX_CASE_BYTES), _pair(), "too large"),
        (_case(format=2), _pair(), "unsupported"),
        (_case(), [], "1 to"),
        (_case(), [_question(f"q{index}", "two") for index in range(41)], "1 to"),
        (_case(), [_question("one", "two"), _question("one", "three")], "same"),
        (_case(), [_question("one", "two", "0")], "points"),
        (_case(), [_question("one", "two", "0.001")], "points"),
        # An answer in the common part, in a document, in another question, too early.
        (_case(statement=[_shown("three")]), _pair(), "three"),
        (
            _case(documents=[{"key": "d", "title": "D", "blocks": [_shown("three")]}]),
            _pair(),
            "three",
        ),
        (_case(), _pair(statement=[_shown("three")]), "three"),
        (_case(), _pair(hints=[_shown("three")]), "three"),
        (_case(), _pair(solution=[_shown("three")]), "later answer"),
        (_case(statement=[_paragraph({"type": "field", "id": "one"})]), _pair(), "has fields"),
        (_case(), _pair(statement=[_paragraph({"type": "field", "id": "other"})]), "another"),
        (_case(), _pair(script="x"), "needs"),
        (_case(), _pair(statement=[{"type": "html", "html": "<script>"}]), ""),
        (_case(), _pair(skills={"fr": "x"}), "unknown language"),
        (_case(), _pair(links="x"), "links"),
    ],
    ids=range(21),
)
def test_a_hostile_case_is_refused(
    document: str, questions: list[StoredQuestion], message: str
) -> None:
    with pytest.raises(ExerciseModelError, match=message):
        parse_case(document, questions)


@pytest.mark.parametrize(
    ("statement", "message"),
    [
        ("UPDATE case_studies SET document_json = '{}'", "case"),
        ("UPDATE case_studies SET document_format = 9", "unsupported document format"),
        ("UPDATE case_studies SET title_json = '[]'", "has no title"),
        ("UPDATE case_studies SET model_version = 7", "version"),
        ("UPDATE case_questions SET points = '-1' WHERE position = 0", ""),
        ("DELETE FROM case_questions", ""),
    ],
)
def test_the_installation_checks_a_case_again(tmp_path: Path, statement: str, message: str) -> None:
    package = tmp_path / "package.db"
    with zipfile.ZipFile(build_pack(tmp_path / "built").archive_path) as files:
        package.write_bytes(files.read("dataset.db"))
    connection = sqlite3.connect(package)
    try:
        connection.execute(statement)
        connection.commit()
    except sqlite3.IntegrityError:
        return
    finally:
        connection.close()
    with pytest.raises(ContentValidationError, match=message):
        ContentGenerationValidator().validate_package(package)


@pytest.mark.parametrize(
    ("change", "message"),
    [
        ({"skill": "nobody"}, "unknown exercise"),
        ({"links": ["measuring-shapes/nothing"]}, "section"),
        ({"points": None}, "decimal string"),
    ],
)
def test_the_recipe_refuses_an_unknown_name(
    tmp_path: Path, change: dict[str, Any], message: str
) -> None:
    rows = [json.loads(line) for line in DEMO_SOURCE.read_text(encoding="utf-8").splitlines()]
    case = next(row for row in rows if row["id"] == "village-planters")
    case["payload"]["questions"][0].update(change)
    source = tmp_path / "rows.jsonl"
    source.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    with pytest.raises(DatasetBuildError, match=message):
        build_pack(tmp_path / "built", source=source)
