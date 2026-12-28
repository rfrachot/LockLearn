"""Lessons and dated content through the real commands (ADR-0073)."""

from __future__ import annotations

import io
import json
import sqlite3
import zipfile
from datetime import date
from pathlib import Path
from typing import Any

import pytest

from custom_components.locklearn.core.lesson_documents import (
    MAX_SECTION_BYTES,
    LessonError,
    parse_section_json,
    parse_validity,
    search_form,
    snippet,
)
from custom_components.locklearn.storage.content import (
    ContentGenerationValidator,
    ContentValidationError,
)
from tests.datasets.authored_helpers import DEMO_SOURCE, build_pack

from .exercise_desk import EVERY_EXERCISE, Desk, activate

whole_pack = pytest.mark.parametrize("desk", [EVERY_EXERCISE], indirect=True)


async def lesson(desk: Desk, kind: str, *, ok: bool = True, **data: Any) -> Any:
    return await desk.send(
        f"lesson/{kind}", ok=ok, profile_id=desk.profile_id, track_id=desk.track_id, **data
    )


async def _count(desk: Desk, table: str) -> int:
    def read(connection: sqlite3.Connection) -> int:
        return int(connection.execute(f"SELECT count(*) FROM {table}").fetchone()[0])

    return int(await desk.runtime.storage._async_reader(read))


@whole_pack
async def test_a_lesson_is_read_resumed_and_leaves_the_schedule_alone(desk: Desk) -> None:
    overview = await lesson(desk, "list")
    assert overview["lessons"][0]["title"] == "Mesurer des formes et des blocs"
    assert overview["resume"] is None
    sections = [item for part in overview["lessons"] for item in part["sections"]]
    assert not any(item["read"] for item in sections)

    first = await lesson(desk, "section", section_id=sections[0]["section_id"])
    assert first["previous"] is None
    assert first["next"]["section_id"] == sections[1]["section_id"]
    texts = json.dumps(first["blocks"], ensure_ascii=False)
    assert "Le périmètre suit le bord." in texts
    assert "The perimeter follows the edge." not in texts
    assert {"image", "table", "callout", "formula", "heading"} <= {
        block["type"] for block in first["blocks"]
    }
    assert {card["content_type"] for card in first["cards"]} == {"notion", "exercise"}

    before = (await _count(desk, "review_events"), await _count(desk, "progress"))
    await lesson(desk, "progress", section_id=sections[0]["section_id"], position=1, read=True)
    await lesson(desk, "progress", section_id=sections[1]["section_id"], position=0.4)
    assert (await _count(desk, "review_events"), await _count(desk, "progress")) == before

    after = await lesson(desk, "list")
    assert after["resume"]["section_id"] == sections[1]["section_id"]
    assert [item["read"] for item in after["lessons"][0]["sections"]] == [True, False, False]
    second = await lesson(desk, "section", section_id=sections[1]["section_id"])
    assert second["position"] == 0.4
    # Going back to a section read before does not forget it.
    await lesson(desk, "progress", section_id=sections[0]["section_id"], position=0)
    finished = await lesson(desk, "list")
    assert finished["lessons"][0]["sections"][0]["read"] is True
    assert finished["resume"] is None


@whole_pack
async def test_a_section_is_practised_ahead_of_the_schedule(desk: Desk) -> None:
    overview = await lesson(desk, "list")
    sections = [
        await lesson(desk, "section", section_id=item["section_id"])
        for part in overview["lessons"]
        for item in part["sections"]
    ]
    for section in sections:
        # The cards of the whole lesson come only where the section has none.
        assert not (section["cards"] and section["lesson_cards"])
    chosen = next(section for section in sections if section["cards"])
    state = await desk.send(
        "session/start_v04",
        profile_id=desk.profile_id,
        track_id=desk.track_id,
        session_type="quiz",
        settings={"practice": True, "card_keys": [card["card_key"] for card in chosen["cards"]]},
    )
    # A notion has a card in each direction: one of them is enough.
    titles = {card["card_key"]: card["title"] for card in chosen["cards"]}
    asked = [titles[item["card_key"]] for item in state["items"]]
    assert sorted(asked) == sorted(set(titles.values()))


@whole_pack
async def test_a_search_ignores_accents_and_the_other_language(desk: Desk) -> None:
    found = (await lesson(desk, "search", query="METRE carre"))["results"]
    assert found
    assert all("<" not in item["snippet"] for item in found)
    assert (await lesson(desk, "search", query="square metre"))["results"] == []
    assert (await lesson(desk, "search", query="  "))["results"] == []
    assert (await lesson(desk, "search", query="%"))["results"][0]["title"] == (
        "Le tarif à la journée"
    )
    titled = (await lesson(desk, "search", query="volume"))["results"]
    assert titled[0]["title"] == "Du volume à la masse"


@whole_pack
async def test_a_card_leads_to_its_sections_whoever_made_the_link(desk: Desk) -> None:
    named_by_the_exercise = await lesson(
        desk, "for_item", learning_item_id="locklearn:exercise:exercise-demo:mass-balance:fr"
    )
    assert [item["title"] for item in named_by_the_exercise["sections"]] == [
        "Deux totaux égaux",
        "Les familles de matières",
    ]
    named_by_the_lesson = await lesson(
        desk, "for_item", learning_item_id="locklearn:notion:exercise-demo:perimeter:fr"
    )
    assert [item["title"] for item in named_by_the_lesson["sections"]] == [
        "Le contour et la surface"
    ]
    assert (await lesson(desk, "for_item", learning_item_id="unknown"))["sections"] == []


@whole_pack
async def test_a_stranger_reads_nothing(
    desk: Desk, hass_ws_client: Any, hass_read_only_access_token: str
) -> None:
    section_id = (await lesson(desk, "list"))["lessons"][0]["sections"][0]["section_id"]
    stranger = Desk(
        desk.hass,
        await hass_ws_client(desk.hass, hass_read_only_access_token),
        desk.runtime,
        desk.profile_id,
        desk.track_id,
        [],
    )
    await lesson(stranger, "list", ok=False)
    await lesson(stranger, "section", ok=False, section_id=section_id)
    await lesson(stranger, "search", ok=False, query="volume")
    await lesson(stranger, "for_item", ok=False, learning_item_id="x")
    await lesson(stranger, "progress", ok=False, section_id=section_id, position=0)
    await lesson(desk, "section", ok=False, section_id="unknown")
    await lesson(desk, "progress", ok=False, section_id="unknown", position=0)
    await lesson(desk, "progress", ok=False, section_id=section_id, position=2)
    # A Track of somebody else, asked with one's own Profile.
    other = await desk.send(
        "profiles/create", name="Other", preset="standard", timezone="Europe/Paris"
    )
    desk.profile_id = other["profile_id"]
    await lesson(desk, "list", ok=False)


@whole_pack
async def test_retired_content_is_announced_and_no_longer_asked(desk: Desk) -> None:
    ended = (await lesson(desk, "list"))["ended"]
    assert ended == [
        {
            "title": "Tarif à la journée de l\u2019atelier en 2025",
            "validity": {
                "status": "ended",
                "valid_from": "2025-01-01",
                "valid_until": "2025-12-31",
                "edition": "2025",
            },
            "replacement": "Tarif à la journée de l\u2019atelier",
        }
    ]
    rows = await desk.runtime.storage.repositories.tracks.async_session_candidates(
        profile_id=desk.profile_id, track_id=desk.track_id
    )
    items = {str(row["learning_item_id"]) for row in rows}
    assert "locklearn:notion:exercise-demo:daily-fee:fr" in items
    assert "locklearn:notion:exercise-demo:daily-fee-2025:fr" not in items
    snapshot = await desk.runtime.storage.repositories.tracks.async_planning_snapshot(
        track_id=desk.track_id, now_utc=desk.runtime.storage.now().isoformat()
    )
    assert snapshot["selected_cards"] == len(rows)
    current = next(row for row in rows if "daily-fee:" in str(row["learning_item_id"]))
    state = await desk.send(
        "session/start_v04",
        profile_id=desk.profile_id,
        track_id=desk.track_id,
        session_type="learn",
        settings={"requested_cards": 1, "card_keys": [current["card_key"]]},
    )
    assert state["current_question"]["payload"]["validity"]["edition"] == "2026"


def _rows(**changes: Any) -> list[dict[str, Any]]:
    rows = [json.loads(line) for line in DEMO_SOURCE.read_text(encoding="utf-8").splitlines()]
    for row in rows:
        row["payload"].update(changes.get(row["id"].replace("-", "_"), {}))
    return rows


def _pack(target: Path, rows: list[dict[str, Any]], version: str = "1.0.0") -> Path:
    target.mkdir(parents=True, exist_ok=True)
    source = target / "rows.jsonl"
    source.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    return build_pack(target / "built", source=source, version=version).archive_path


@whole_pack
async def test_a_retired_card_keeps_its_progress_and_unlocks_the_next(
    desk: Desk, tmp_path: Path
) -> None:
    tracks = desk.runtime.storage.repositories.tracks
    rows = await tracks.async_session_candidates(profile_id=desk.profile_id, track_id=desk.track_id)
    perimeter = next(row for row in rows if "exercise-demo:perimeter:" in row["learning_item_id"])
    state = await desk.send(
        "session/start_v04",
        profile_id=desk.profile_id,
        track_id=desk.track_id,
        session_type="learn",
        settings={"requested_cards": 1, "card_keys": [perimeter["card_key"]]},
    )
    introduced = state["current_question"]
    await desk.introduce(state)
    assert introduced["card_key"] == perimeter["card_key"]
    old = {"valid_until": "2020-12-31", "after_end": "retire"}
    archive = _pack(
        tmp_path / "next",
        _rows(pack={"version": "1.1.0"}, perimeter={"validity": old}, area={"validity": old}),
        "1.1.0",
    )
    await activate(desk.runtime, archive, tmp_path, "retired")
    assert (await desk.progress(introduced["card_key"]))["state"] == "learning"
    rows = await tracks.async_session_candidates(profile_id=desk.profile_id, track_id=desk.track_id)
    assert introduced["card_key"] not in {row["card_key"] for row in rows}
    # "volume" comes after "area", which nobody can learn any more.
    volume = next(row for row in rows if "notion:exercise-demo:volume" in row["learning_item_id"])
    decision = await desk.runtime.selection.async_evaluate(
        profile_id=desk.profile_id,
        track_id=desk.track_id,
        card_key=volume["card_key"],
        learning_item_id=volume["learning_item_id"],
        state="new",
    )
    assert decision.eligible, decision.reasons


@whole_pack
async def test_a_track_on_the_previous_version_still_reads(desk: Desk, tmp_path: Path) -> None:
    section_id = (await lesson(desk, "list"))["lessons"][0]["sections"][1]["section_id"]
    await lesson(desk, "progress", section_id=section_id, position=0.5, read=True)
    rows = _rows(pack={"version": "1.1.0"})
    await activate(desk.runtime, _pack(tmp_path / "next", rows, "1.1.0"), tmp_path, "next")
    track = await desk.runtime.storage.repositories.tracks.async_get(desk.track_id)
    assert track is not None
    assert str(track["pack_version_id"]).endswith("1.0.0")
    overview = await lesson(desk, "list")
    assert overview["resume"]["section_id"] == section_id
    assert overview["lessons"][0]["sections"][1]["read"] is True
    assert (await lesson(desk, "section", section_id=section_id))["cards"]


@whole_pack
async def test_reading_follows_the_profile_when_it_is_moved_or_deleted(desk: Desk) -> None:
    section_id = (await lesson(desk, "list"))["lessons"][0]["sections"][0]["section_id"]
    await lesson(desk, "progress", section_id=section_id, position=0.5, read=True)
    transfers = desk.runtime.profile_transfers
    profiles = desk.runtime.storage.repositories.profiles
    owner = (await profiles.async_list_members(desk.profile_id))[0]["ha_user_id"]
    transfer = await transfers.async_create_export(
        profile_id=desk.profile_id,
        owner_user_id=owner,
        include_reviews=False,
        include_sessions=False,
    )
    consumed = await transfers.store.async_consume_export(transfer.token, owner)
    assert consumed is not None
    with zipfile.ZipFile(io.BytesIO(consumed[1])) as archive:
        [saved] = json.loads(archive.read("lessons.json"))
    assert saved["section_id"] == section_id
    uploaded = await transfers.store.async_store_import(
        owner_user_id=owner, archive_bytes=consumed[1]
    )
    await transfers.async_apply_import(
        upload_token=uploaded.token, owner_user_id=owner, name_override="Copy"
    )
    assert await _count(desk, "lesson_progress") == 2
    assert await profiles.async_archive(desk.profile_id, updated_at_utc="2026-12-28T00:00:00+00:00")
    assert await profiles.async_delete(desk.profile_id)
    assert await _count(desk, "lesson_progress") == 1


# --- what a Pack may contain --------------------------------------------------


def _section(*children: Any, **changes: Any) -> str:
    return json.dumps(
        {
            "format": 1,
            "languages": ["en"],
            "default_language": "en",
            "children": list(children),
            **changes,
        }
    )


def _paragraph(text: str) -> dict[str, Any]:
    return {"type": "paragraph", "children": [{"type": "text", "text": text}]}


@pytest.mark.parametrize(
    "document",
    [
        "{",
        "[" * 100_000,
        _section({"type": "html", "html": "<script>alert(1)</script>"}),
        _section({**_paragraph("a"), "onclick": "alert(1)"}),
        _section(*[_paragraph("a")] * 2_000),
        _section(_paragraph("a" * 70_000)),
        _section(
            {"type": "paragraph", "children": [{"type": "value", "ref": "x", "format": "text"}]}
        ),
        _section({"type": "paragraph", "children": [{"type": "field", "id": "x"}]}),
        _section({"type": "table", "rows": [[[]] * 13]}),
        _section(_paragraph("a"), format=2),
        _section(_paragraph("a"), default_language="fr"),
        _section(_paragraph("a"), script="x"),
        " " * (MAX_SECTION_BYTES + 1),
    ],
    # The documents themselves are too long to name a test.
    ids=range(13),
)
def test_a_hostile_section_is_refused(document: str) -> None:
    with pytest.raises(LessonError):
        parse_section_json(document)


def test_a_text_that_looks_like_html_stays_a_text() -> None:
    section = parse_section_json(_section(_paragraph("<b>1 < 2</b>")))
    assert section.text("en") == "<b>1 < 2</b>"


@pytest.mark.parametrize(
    ("statement", "message"),
    [
        ("UPDATE lesson_sections SET document_json = '{}'", "invalid section"),
        (
            "UPDATE lesson_sections SET document_json = "
            "replace(document_json, 'exercise-demo:perimeter', 'exercise-demo:other')",
            "unknown image",
        ),
        ("UPDATE lesson_sections SET document_format = 9", "unsupported document format"),
        ("UPDATE lessons SET title_json = '[]'", "has no title"),
        ("UPDATE content_validity SET valid_until = 'soon'", "invalid period"),
        ("UPDATE content_validity SET replacement_id = 'nobody'", "unknown object"),
        ("UPDATE content_validity SET replacement_id = object_id", "cannot replace itself"),
    ],
)
def test_the_installation_checks_again(tmp_path: Path, statement: str, message: str) -> None:
    package = tmp_path / "package.db"
    with zipfile.ZipFile(build_pack(tmp_path / "built").archive_path) as files:
        package.write_bytes(files.read("dataset.db"))
    ContentGenerationValidator().validate_package(package)
    connection = sqlite3.connect(package)
    connection.execute(statement)
    connection.commit()
    connection.close()
    with pytest.raises(ContentValidationError, match=message):
        ContentGenerationValidator().validate_package(package)


@pytest.mark.parametrize(
    ("period", "day", "status", "retired"),
    [
        ({"valid_until": "2026-06-30", "after_end": "retire"}, "2026-06-30", "current", False),
        ({"valid_until": "2026-06-30", "after_end": "retire"}, "2026-07-01", "ended", True),
        ({"valid_until": "2026-06-30", "after_end": "flag"}, "2026-07-01", "ended", False),
        ({"valid_from": "2026-06-30", "after_end": "flag"}, "2026-06-29", "upcoming", False),
        ({"edition": "2026", "after_end": "flag"}, "2036-01-01", "current", False),
    ],
)
def test_the_last_day_counts(period: dict[str, str], day: str, status: str, retired: bool) -> None:
    validity = parse_validity(period)
    assert validity.status(date.fromisoformat(day)) == status
    assert validity.retired(date.fromisoformat(day)) is retired


@pytest.mark.parametrize(
    "period",
    [
        {"after_end": "flag"},
        {"edition": "2026", "after_end": "retire"},
        {"edition": "2026", "after_end": "erase"},
        {"valid_from": "2026-02-01", "valid_until": "2026-01-01", "after_end": "flag"},
        {"valid_from": "20260101", "after_end": "flag"},
        {"valid_from": 2026, "after_end": "flag"},
    ],
)
def test_a_period_without_meaning_is_refused(period: dict[str, Any]) -> None:
    with pytest.raises(LessonError):
        parse_validity(period)


def test_a_snippet_shows_the_word_with_its_accents() -> None:
    text = "mot " * 80 + "Le périmètre suit le bord " + "mot " * 80
    found = snippet(text, [search_form("PERIMETRE")])
    assert "périmètre" in found
    assert found.startswith("… ")
    assert found.endswith(" …")
    assert snippet("Court", ["absent"]) == "Court"
