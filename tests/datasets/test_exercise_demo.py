"""The demonstration Pack, from its source to a studied card (ADR-0073)."""

from __future__ import annotations

import json
import re
from collections.abc import AsyncIterator
from pathlib import Path
from types import SimpleNamespace
from typing import cast

import pytest
from aiohttp import web
from homeassistant.components.http.const import KEY_HASS_USER
from homeassistant.helpers.http import KEY_HASS

from custom_components.locklearn import profile_transfer_http
from custom_components.locklearn.asset_http import PackAssetView
from custom_components.locklearn.const import DATA_RUNTIME, DOMAIN
from custom_components.locklearn.core.practice import PracticeDeckService
from custom_components.locklearn.core.presentation import CardPresentationService
from custom_components.locklearn.core.profiles import ProfileService
from custom_components.locklearn.core.quiz import QuizEngine
from custom_components.locklearn.core.quiz_sessions import QuizSessionService
from custom_components.locklearn.core.tracks import TrackService, TrackValidationError
from custom_components.locklearn.storage import SQLiteStorage
from custom_components.locklearn.storage import content as content_module
from datasets.pipeline import DatasetBuildError
from scripts import generate_case_fixture, generate_exercise_fixture, generate_lesson_fixture
from scripts.add_development_dataset import add_dataset

from .authored_helpers import (
    COMPONENT,
    DEMO_CONFIG,
    DEMO_PACK_VERSION,
    DEMO_SOURCE,
    build_pack,
    demo_assets,
    install_bundled,
    manager_for,
    open_storage,
    staged_component,
)

RECORDS = [json.loads(line) for line in DEMO_SOURCE.read_text(encoding="utf-8").splitlines()]
# A retired notion stays in the Pack and is no longer studied.
NOTIONS = [
    record["payload"]
    for record in RECORDS
    if record["kind"] == "notion"
    and record["payload"].get("validity", {}).get("after_end") != "retire"
]


@pytest.fixture
async def installed(tmp_path: Path) -> AsyncIterator[SQLiteStorage]:
    """An installation with the starter Pack and the demonstration Pack."""
    result = build_pack(tmp_path)
    component, row = staged_component(tmp_path)
    add_dataset(component, result.archive_path, row)
    async with open_storage(tmp_path) as storage:
        await install_bundled(storage, component)
        yield storage


async def _track(storage: SQLiteStorage, language: str = "fr") -> tuple[str, str]:
    profile = await ProfileService(storage.repositories.profiles).async_create_profile(
        name="Reader", preset="standard", timezone="UTC", owner_ha_user_ids=("reader",)
    )
    track = await TrackService(storage.repositories.tracks).async_create_track(
        profile_id=str(profile["profile_id"]),
        name="Workshop",
        pack_version_id=DEMO_PACK_VERSION,
        source_language=language,
        target_language=None,
    )
    assert track["source_language"] == language
    assert track["target_language"] is None
    return str(profile["profile_id"]), str(track["track_id"])


def test_the_build_config_matches_the_source() -> None:
    config = json.loads(DEMO_CONFIG.read_text(encoding="utf-8"))
    assert config["added_count"] == len(RECORDS) - 1
    named = {notion["image"]["asset_id"] for notion in NOTIONS if "image" in notion}
    assert named == {asset.asset_id for asset in demo_assets()}


async def test_a_pack_without_direction_is_studied_in_one_language(
    installed: SQLiteStorage,
) -> None:
    packs = {pack["pack_id"]: pack for pack in await installed.async_pack_inventory()}
    assert packs["locklearn:pack:exercise-demo"]["languages"] == ["en", "fr"]
    assert packs["locklearn:pack:exercise-demo"]["directions"] == []
    assert packs["locklearn:pack:japanese-starter"]["languages"] == []

    profile_id, track_id = await _track(installed)
    deck = await PracticeDeckService(installed).async_deck(profile_id=profile_id, track_id=track_id)
    asked = {(card["prompt"]["text"], card["answer"]["text"]) for card in deck}
    expected = {(notion["ask"]["fr"], notion["answer"]["fr"]) for notion in NOTIONS}
    expected |= {
        (notion["answer"]["fr"], notion["ask"]["fr"])
        for notion in NOTIONS
        if notion.get("both_ways")
    }
    assert asked == expected


async def test_a_card_never_shows_the_other_language_or_its_answer_as_a_question(
    installed: SQLiteStorage,
) -> None:
    profile_id, track_id = await _track(installed)
    presentation = CardPresentationService(installed)
    by_question = {notion["ask"]["fr"]: notion for notion in NOTIONS}
    pictures = 0
    for card in await PracticeDeckService(installed).async_deck(
        profile_id=profile_id, track_id=track_id
    ):
        view = await presentation.async_for_card(track_id=track_id, card_key=card["card_key"])
        assert view["content_type"] == "notion"
        [prompt], [answer] = view["prompt"]["blocks"], view["answer"]["blocks"]
        assert prompt["payload"]["text"] == card["prompt"]["text"]
        assert answer["payload"]["text"] == card["answer"]["text"]
        texts = json.dumps(view["introduction_blocks"], ensure_ascii=False)
        notion = by_question.get(card["prompt"]["text"]) or by_question[card["answer"]["text"]]
        assert notion["answer"]["en"] not in texts
        for block in view["example_blocks"]:
            if block["kind"] == "image":
                pictures += 1
                assert block["payload"]["alt"] == notion["image"]["alt"]["fr"]
    assert pictures == 4


async def test_a_quiz_offers_answers_of_the_same_language(installed: SQLiteStorage) -> None:
    _profile_id, track_id = await _track(installed)
    quiz = QuizSessionService.__new__(QuizSessionService)
    quiz._storage = installed
    quiz._quiz = QuizEngine()
    catalog = await quiz._load_catalog(track_id)
    # A retired notion is no longer asked, but its answer may still be a wrong choice.
    notions = [record["payload"] for record in RECORDS if record["kind"] == "notion"]
    french = {text for notion in notions for text in (notion["ask"]["fr"], notion["answer"]["fr"])}
    for index, meta in enumerate(catalog.values()):
        assert len(meta.answer_terms) == 1
        question = quiz._build_choice_question(
            meta,
            catalog=catalog,
            state="review",
            presentation={"prompt": {"blocks": [{"payload": {"text": "?"}}]}},
            cloze_prompt=None,
            quiz_format="mcq",
            option_count=4,
            presentation_index=index,
        )
        assert {option.display_text for option in question.options} <= french


async def test_a_pack_with_directions_still_needs_one(installed: SQLiteStorage) -> None:
    profile = await ProfileService(installed.repositories.profiles).async_create_profile(
        name="Reader", preset="standard", timezone="UTC", owner_ha_user_ids=("reader",)
    )
    tracks = TrackService(installed.repositories.tracks)
    starter = next(
        pack
        for pack in await installed.async_pack_inventory()
        if pack["pack_id"] == "locklearn:pack:japanese-starter"
    )
    with pytest.raises(TrackValidationError):
        await tracks.async_create_track(
            profile_id=str(profile["profile_id"]),
            name="Nothing",
            pack_version_id=starter["pack_version_id"],
            source_language="fr",
            target_language=None,
        )
    with pytest.raises(TrackValidationError):
        await tracks.async_create_track(
            profile_id=str(profile["profile_id"]),
            name="Nothing",
            pack_version_id=DEMO_PACK_VERSION,
            source_language="fr",
            target_language="en",
        )


async def test_only_a_user_who_studies_the_pack_reads_its_pictures(
    installed: SQLiteStorage,
) -> None:
    asset_id = demo_assets()[0].asset_id
    assert not await installed.async_user_reads_asset("reader", asset_id)
    await _track(installed)
    assert await installed.async_user_reads_asset("reader", asset_id)
    assert not await installed.async_user_reads_asset("someone-else", asset_id)
    assert not await installed.async_user_reads_asset("reader", "locklearn:asset:unknown")


def _changed(tmp_path: Path, change: dict[str, object]) -> Path:
    rows = [dict(record) for record in RECORDS]
    rows[1] = {**rows[1], "payload": {**rows[1]["payload"], **change}}
    path = tmp_path / "changed.jsonl"
    path.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    return path


@pytest.mark.parametrize(
    ("change", "message"),
    [
        ({"ask": {"en": "Only English"}}, "one trimmed text for each"),
        ({"answer": {"en": "Perimeter", "fr": "Périmètre"}}, "are the same text"),
        ({"tags": ["unknown"]}, "unknown tag"),
        ({"after": ["unknown"]}, "unknown record in after"),
        ({"html": "<b>no</b>"}, "unknown fields"),
    ],
)
def test_a_faulty_notion_is_refused(
    tmp_path: Path, change: dict[str, object], message: str
) -> None:
    with pytest.raises(DatasetBuildError, match=message):
        build_pack(tmp_path, source=_changed(tmp_path, change))


def test_the_browser_tests_show_what_the_engine_sends() -> None:
    for script in (generate_case_fixture, generate_exercise_fixture, generate_lesson_fixture):
        saved = json.loads(script.TARGET.read_text(encoding="utf-8"))
        assert saved == json.loads(json.dumps(script.build()))
    saved = json.loads(generate_case_fixture.PAPER_TARGET.read_text(encoding="utf-8"))
    assert saved == json.loads(json.dumps(generate_case_fixture.build_papers()))


def test_the_engine_knows_no_subject() -> None:
    """The words of a subject live in Packs, never in the code that runs them."""
    words = {
        word.casefold()
        for notion in NOTIONS
        for text in notion["ask"].values()
        for word in re.findall(r"[^\W\d_]{6,}", text)
    }
    assert "perimeter" in words
    code = "\n".join(
        path.read_text(encoding="utf-8").casefold() for path in (COMPONENT / "core").rglob("*.py")
    )
    found = {word for word in words if re.search(rf"\b{word}\b", code)}
    # Ordinary programming words are not a subject.
    assert found <= {"percentage", "volume", "average", "median"}


async def _starter_deck(storage: SQLiteStorage, track: tuple[str, str]) -> list[str]:
    deck = await PracticeDeckService(storage).async_deck(profile_id=track[0], track_id=track[1])
    return sorted(json.dumps(card, sort_keys=True) for card in deck)


async def test_a_catalog_of_the_previous_schema_accepts_the_new_types(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The closed lists of a copied catalog are widened; the other Packs keep everything."""
    component, row = staged_component(tmp_path)
    # Only the tables of schema v2: the later ones did not exist.
    older, mark, newer = content_module.CONTENT_SCHEMA.partition(
        "CREATE TABLE IF NOT EXISTS facet_terms"
    )
    older = re.sub(r",\s*'(notion|lesson)',[^)]*(?=\s*\))", "", older)
    narrow = f"{older}{mark}{newer}"
    assert "'exercise'" not in narrow.split("CREATE TABLE IF NOT EXISTS facets")[0]
    with monkeypatch.context() as previous:
        previous.setattr(content_module, "CONTENT_SCHEMA", narrow)
        previous.setattr(content_module, "CONTENT_SCHEMA_VERSION", 2)
        async with open_storage(tmp_path) as storage:
            await install_bundled(storage, component)
            assert _schema_version(storage) == 2
            profile = await ProfileService(storage.repositories.profiles).async_create_profile(
                name="Reader", preset="standard", timezone="UTC", owner_ha_user_ids=("reader",)
            )
            [pack] = await storage.async_pack_inventory()
            track = await TrackService(storage.repositories.tracks).async_create_track(
                profile_id=str(profile["profile_id"]),
                name="Japanese",
                pack_version_id=pack["pack_version_id"],
                source_language=pack["directions"][0]["source_language"],
                target_language=pack["directions"][0]["target_language"],
            )
            ids = (str(profile["profile_id"]), str(track["track_id"]))
            before = await _starter_deck(storage, ids)
            assert before

    add_dataset(component, build_pack(tmp_path).archive_path, row)
    async with open_storage(tmp_path) as storage:
        assert await _starter_deck(storage, ids) == before
        await install_bundled(storage, component)
        assert _schema_version(storage) == 3
        assert await _starter_deck(storage, ids) == before
        assert len(await storage.async_pack_inventory()) == 2


def _schema_version(storage: SQLiteStorage) -> int:
    active = storage.content_generations.active_metadata
    assert active is not None
    return active.content_schema_version


async def test_the_picture_route_hides_what_a_user_does_not_study(
    installed: SQLiteStorage, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(profile_transfer_http, "LockLearnRuntime", SimpleNamespace)
    manager = manager_for(installed, tmp_path / "locklearn")
    runtime = SimpleNamespace(storage=installed, datasets=manager)
    hass = SimpleNamespace(data={DOMAIN: {DATA_RUNTIME: runtime}})

    def request_for(user_id: str | None) -> web.Request:
        user = None if user_id is None else SimpleNamespace(id=user_id)
        return cast(
            web.Request,
            SimpleNamespace(
                app={KEY_HASS: hass}, get=lambda key: user if key == KEY_HASS_USER else None
            ),
        )

    view = PackAssetView()
    assert view.requires_auth is True
    asset = demo_assets()[0]
    with pytest.raises(web.HTTPUnauthorized):
        await view.get(request_for(None), asset.asset_id)
    await _track(installed)
    for user, asset_id in (("someone-else", asset.asset_id), ("reader", "locklearn:asset:none")):
        with pytest.raises(web.HTTPNotFound):
            await view.get(request_for(user), asset_id)
    response = await view.get(request_for("reader"), asset.asset_id)
    assert isinstance(response, web.FileResponse)
    assert b"<svg" in response._path.read_bytes()
    assert response.headers["Content-Type"] == "image/svg+xml"
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert "sandbox" in response.headers["Content-Security-Policy"]
