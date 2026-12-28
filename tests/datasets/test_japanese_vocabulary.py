"""Japanese vocabulary pack (ADR-0067)."""

from __future__ import annotations

import base64
import json
import shutil
import sqlite3
from collections.abc import Callable
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import pytest

from custom_components.locklearn.core.practice import PracticeDeckService
from custom_components.locklearn.core.profiles import ProfileService
from custom_components.locklearn.core.quiz import QuizEngine
from custom_components.locklearn.core.quiz_sessions import QuizSessionService
from custom_components.locklearn.core.reading import ReadingAidService
from custom_components.locklearn.core.tracks import TrackService
from custom_components.locklearn.datasets import OfficialRegistryPolicy
from custom_components.locklearn.datasets.manager import (
    DatasetManager,
    load_runtime_bundled_datasets,
    load_runtime_dataset_definitions,
    load_runtime_trust_store,
)
from custom_components.locklearn.storage import SQLiteStorage, StoragePaths
from datasets.pipeline import (
    DatasetBuildResult,
    DatasetBuildSpec,
    SourceFileInput,
    SourceInput,
    build_dataset,
)
from datasets.recipes.japanese_vocabulary import (
    DATASET_ID,
    PACK_VERSION_ID,
    JapaneseVocabularyRecipe,
    ruby_segments,
)
from datasets.signing import DatasetSigner
from scripts.add_development_dataset import add_dataset

ROOT = Path(__file__).resolve().parents[2]
COMPONENT = ROOT / "custom_components" / "locklearn"
SOURCE = ROOT / "datasets" / "src" / "japanese_vocabulary.jsonl"
CONFIG = ROOT / "datasets" / "configs" / "japanese-vocabulary-1.1.0.json"
BUILT_AT = datetime(2026, 12, 28, tzinfo=UTC)
KEY_ID = "vocabulary-test"
# Fixed test key, never used outside the tests.
SIGNER = DatasetSigner.from_raw(ed25519=bytes(range(32)), ml_dsa_65_seed=bytes(range(32)))
WORDS = [
    row["payload"]
    for row in map(json.loads, SOURCE.read_text(encoding="utf-8").splitlines())
    if row["kind"] == "vocabulary"
]


def _build(tmp_path: Path, *, version: str = "1.1.0", source: Path = SOURCE) -> DatasetBuildResult:
    return build_dataset(
        DatasetBuildSpec(
            dataset_id=DATASET_ID,
            dataset_version=version,
            built_at=BUILT_AT,
            minimum_locklearn_version="0.0.2",
            build_tool_version="1.0.0",
            signing_key_id=KEY_ID,
            sources=(
                SourceInput(
                    source_id="locklearn:original",
                    upstream_version=f"japanese-vocabulary-source-{version}",
                    upstream_date="2026-12-28",
                    retrieved_at=BUILT_AT,
                    files=(SourceFileInput(source, "https://example.invalid/words.jsonl"),),
                ),
            ),
            added_count=len(WORDS),
            required_free_disk=1024,
        ),
        JapaneseVocabularyRecipe(),
        signer=SIGNER,
        output_directory=tmp_path / f"dist-{version}",
        repository_root=ROOT,
        workspace=tmp_path / f"workspace-{version}",
    )


def test_the_pack_has_at_least_500_words_and_many_verbs(tmp_path: Path) -> None:
    result = _build(tmp_path)
    verbs = [word for word in WORDS if word["word_class"].startswith("verb-")]
    assert len(WORDS) >= 500
    assert len(verbs) >= 100
    assert json.loads(CONFIG.read_text(encoding="utf-8"))["dataset_version"] == "1.1.0"
    assert result.manifest.item_counts["learning_items"] == len(WORDS)
    assert result.manifest.item_counts["cards"] == 4 * len(WORDS)
    with sqlite3.connect(tmp_path / "workspace-1.1.0" / "dataset.db") as connection:
        directions = connection.execute(
            """SELECT prompt.language_tag, answer.language_tag, COUNT(*)
               FROM card_definitions AS card
               JOIN facets AS prompt ON prompt.facet_id = card.prompt_facet_id
               JOIN facets AS answer ON answer.facet_id = card.answer_facet_id
               GROUP BY 1, 2 ORDER BY 1, 2"""
        ).fetchall()
    assert directions == [
        ("en", "ja", len(WORDS)),
        ("fr", "ja", len(WORDS)),
        ("ja", "en", len(WORDS)),
        ("ja", "fr", len(WORDS)),
    ]


@pytest.mark.parametrize(
    ("written", "reading", "expected"),
    [
        ("テレビ", "テレビ", []),
        ("山", "やま", [("山", "やま")]),
        ("食べる", "たべる", [("食", "た"), ("べる", None)]),
        ("男の子", "おとこのこ", [("男", "おとこ"), ("の", None), ("子", "こ")]),
        ("お茶", "おちゃ", [("お", None), ("茶", "ちゃ")]),
        # Two ways to cut it: the whole word carries the reading.
        ("間い間", "あいいま", [("間い間", "あいいま")]),
    ],
)
def test_readings_sit_above_the_kanji(
    written: str, reading: str, expected: list[tuple[str, str | None]]
) -> None:
    segments = ruby_segments(written, reading)
    assert [(segment["text"], segment.get("reading")) for segment in segments] == expected


def test_every_reading_is_kept_whole() -> None:
    for word in WORDS:
        segments = ruby_segments(word["written"], word["reading"])
        if segments:
            assert "".join(part["text"] for part in segments) == word["written"]
            spoken = "".join(part.get("reading", part["text"]) for part in segments)
            assert spoken == word["reading"]


def _staged(tmp_path: Path) -> tuple[Path, Path]:
    component = tmp_path / "locklearn"
    shutil.copytree(COMPONENT / "datasets" / "resources", component / "datasets" / "resources")
    shutil.copytree(COMPONENT / "datasets" / "bundled", component / "datasets" / "bundled")
    row = tmp_path / "public-row.json"
    row.write_text(
        json.dumps(
            {
                "key_id": KEY_ID,
                "algorithm": "ed25519+ml-dsa-65",
                "public_key_b64": base64.b64encode(SIGNER.ed25519_public_bytes).decode(),
                "ml_dsa_65_public_key_b64": base64.b64encode(
                    SIGNER.ml_dsa_65_public_bytes
                ).decode(),
                "valid_from": "2026-12-27T00:00:00Z",
                "valid_until": "2027-06-27T00:00:00Z",
                "status": "active",
            }
        ),
        encoding="utf-8",
    )
    return component, row


async def _assert_words_are_not_all_read_for_each_card(storage: SQLiteStorage) -> None:
    """Quizzes and games start from a card's own terms, not from its whole language."""
    profile = await ProfileService(storage.repositories.profiles).async_create_profile(
        name="Reader", preset="standard", timezone="UTC", owner_ha_user_ids=("reader",)
    )
    track = await TrackService(storage.repositories.tracks).async_create_track(
        profile_id=str(profile["profile_id"]),
        name="Words",
        pack_version_id=PACK_VERSION_ID,
        source_language="ja",
        target_language="fr",
    )
    plans: list[str] = []

    class Recorder:
        """Run each query, and keep how SQLite reads it."""

        def __init__(self, connection: sqlite3.Connection) -> None:
            self._connection = connection

        def execute(self, query: str, parameters: Any = ()) -> sqlite3.Cursor:
            plan = self._connection.execute(f"EXPLAIN QUERY PLAN {query}", parameters)
            plans.extend(str(row[3]) for row in plan)
            return self._connection.execute(query, parameters)

    class RecordedStorage:
        def now(self) -> datetime:
            return storage.now()

        async def _async_reader(self, operation: Callable[[Any], Any]) -> Any:
            return await storage._async_reader(lambda connection: operation(Recorder(connection)))

    recorded: Any = RecordedStorage()
    track_id = str(track["track_id"])
    quiz = QuizSessionService.__new__(QuizSessionService)
    quiz._storage = recorded
    assert len(await quiz._load_catalog(track_id)) == len(WORDS)
    assert not [step for step in plans if "terms_language_normalized" in step]
    plans.clear()
    deck = await PracticeDeckService(recorded).async_deck(
        profile_id=str(profile["profile_id"]), track_id=track_id
    )
    assert len(deck) == len(WORDS)
    whole_pack = ("terms_language_normalized", "card_definitions_status_key")
    assert plans
    assert not [step for step in plans if any(index in step for index in whole_pack)]
    plans.clear()
    reading = await ReadingAidService(recorded).async_for_track(
        profile_id=str(profile["profile_id"]), track_id=track_id
    )
    assert reading["fluent_kana"] == []
    assert reading["readings"]["食べる"] == [{"text": "食", "reading": "た"}, {"text": "べる"}]
    assert "テレビ" not in reading["readings"]
    assert plans
    assert not [step for step in plans if any(index in step for index in whole_pack)]


async def _assert_quizzes_have_one_right_answer(storage: SQLiteStorage) -> None:
    """Choices are the same kind of word, and never mean the same as the answer."""
    profile = await ProfileService(storage.repositories.profiles).async_create_profile(
        name="Player", preset="standard", timezone="UTC", owner_ha_user_ids=("player",)
    )
    track = await TrackService(storage.repositories.tracks).async_create_track(
        profile_id=str(profile["profile_id"]),
        name="Words",
        pack_version_id=PACK_VERSION_ID,
        source_language="fr",
        target_language="ja",
    )
    quiz = QuizSessionService.__new__(QuizSessionService)
    quiz._storage = storage
    quiz._quiz = QuizEngine()
    catalog = await quiz._load_catalog(str(track["track_id"]))
    kinds = {word["written"]: word["word_class"].split("-")[0] for word in WORDS}
    by_answer = {meta.canonical_answer.text: meta for meta in catalog.values()}
    assert by_answer["赤"].meaning_ids & by_answer["赤い"].meaning_ids
    presentation = {"prompt": {"blocks": [{"payload": {"text": "?"}}]}}
    for index, meta in enumerate(catalog.values()):
        if index % 7 and meta.canonical_answer.text not in {"赤", "寝る", "戸", "足"}:
            continue
        question = quiz._build_choice_question(
            meta,
            catalog=catalog,
            state="review",
            presentation=presentation,
            cloze_prompt=None,
            quiz_format="mcq",
            option_count=4,
            presentation_index=index,
        )
        words = [option.display_text for option in question.options]
        right = words[question.correct_index]
        assert {kinds[word] for word in words} == {kinds[right]}, words
        for word in words:
            assert word == right or not by_answer[word].meaning_ids & meta.meaning_ids, words


async def _assert_corrections_reach_a_track(tmp_path: Path) -> None:
    """A newer bundled version replaces the texts and keeps the Track as it is."""
    corrected = tmp_path / "corrected.jsonl"
    text = SOURCE.read_text(encoding="utf-8")
    corrected.write_text(text.replace('"fr":"montagne"', '"fr":"mont"'), encoding="utf-8")
    storage = SQLiteStorage(
        StoragePaths(tmp_path / "s2" / "state.db", tmp_path / "c2" / "current.db")
    )
    await storage.async_open()
    try:
        first = _build(tmp_path)
        second = _build(tmp_path, version="1.2.0", source=corrected)
        cards: list[set[str]] = []
        for result in (first, second, first):
            component = tmp_path / f"update-{len(cards)}"
            component.mkdir()
            staged, row = _staged(component)
            add_dataset(staged, result.archive_path, row)
            resources = staged / "datasets" / "resources"
            manager = DatasetManager(
                storage=storage,
                transport=None,  # type: ignore[arg-type]
                definitions=load_runtime_dataset_definitions(resources),
                trust_store=load_runtime_trust_store(resources),
                policy=OfficialRegistryPolicy.from_runtime(),
            )
            bundled = load_runtime_bundled_datasets(resources)[-1]
            installed = await manager.async_install_bundled(bundled)
            assert (installed is not None) is (len(cards) < 2)
            if not cards:
                profile = await ProfileService(storage.repositories.profiles).async_create_profile(
                    name="Reader", preset="standard", timezone="UTC", owner_ha_user_ids=("r",)
                )
                track = await TrackService(storage.repositories.tracks).async_create_track(
                    profile_id=str(profile["profile_id"]),
                    name="Words",
                    pack_version_id=PACK_VERSION_ID,
                    source_language="ja",
                    target_language="fr",
                )
            deck = await PracticeDeckService(storage).async_deck(
                profile_id=str(profile["profile_id"]), track_id=str(track["track_id"])
            )
            mountain = next(card for card in deck if card["prompt"]["text"] == "山")
            assert mountain["answer"]["text"] == ("mont" if cards else "montagne")
            cards.append({card["card_key"] for card in deck})
        assert len(cards[0]) == len(WORDS)
        assert cards[0] == cards[1] == cards[2]
    finally:
        await storage.async_close()


async def test_corrections_reach_tracks_without_losing_a_card(tmp_path: Path) -> None:
    await _assert_corrections_reach_a_track(tmp_path)


async def test_a_private_copy_installs_the_pack_next_to_the_starter(tmp_path: Path) -> None:
    result = _build(tmp_path)
    component, row = _staged(tmp_path)
    for _ in range(2):  # Running the tool again changes nothing.
        add_dataset(component, result.archive_path, row)
    resources = component / "datasets" / "resources"
    storage = SQLiteStorage(
        StoragePaths(tmp_path / "state" / "state.db", tmp_path / "content" / "current.db")
    )
    await storage.async_open()
    try:
        manager = DatasetManager(
            storage=storage,
            transport=None,  # type: ignore[arg-type]
            definitions=load_runtime_dataset_definitions(resources),
            trust_store=load_runtime_trust_store(resources),
            policy=OfficialRegistryPolicy.from_runtime(),
        )
        bundled = load_runtime_bundled_datasets(resources)
        assert len(bundled) == 2
        for dataset in bundled:
            assert await manager.async_install_bundled(dataset) is not None
        packs = {
            pack
            for row in await storage.async_dataset_inventory()
            for pack in row["pack_version_ids"]
        }
        assert PACK_VERSION_ID in packs
        assert len(packs) == 2
        await _assert_words_are_not_all_read_for_each_card(storage)
        await _assert_quizzes_have_one_right_answer(storage)
    finally:
        await storage.async_close()


def test_the_tool_never_edits_the_repository(tmp_path: Path) -> None:
    result = _build(tmp_path)
    _component, row = _staged(tmp_path)
    with pytest.raises(ValueError, match="outside the repository"):
        add_dataset(COMPONENT, result.archive_path, row)


def test_main_trusts_no_development_key() -> None:
    document = json.loads(
        (COMPONENT / "datasets" / "resources" / "signing_keys.json").read_text(encoding="utf-8")
    )
    assert not [row["key_id"] for row in document["keys"] if "dev" in row["key_id"]]
