"""One learner in front of the demonstration Pack, through the real commands."""

from __future__ import annotations

import json
import sqlite3
import zipfile
from collections.abc import AsyncIterator
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.locklearn.const import DATA_RUNTIME, DOMAIN
from custom_components.locklearn.core.exercises import parse_model_json
from custom_components.locklearn.core.exercises.draw import load_draw
from custom_components.locklearn.runtime import LockLearnRuntime
from tests.datasets.authored_helpers import DEMO_PACK_VERSION, DEMO_SOURCE, build_pack

NUMBERS_ONLY = frozenset({"discount", "block-mass"})
EVERY_EXERCISE: frozenset[str] = frozenset()
LATER = "2020-01-01T00:00:00+00:00"


@dataclass(slots=True)
class Desk:
    """One learner in front of the demonstration exercises."""

    hass: HomeAssistant
    client: Any
    runtime: LockLearnRuntime
    profile_id: str
    track_id: str
    raw: list[str]

    async def send(self, kind: str, *, ok: bool = True, **data: Any) -> Any:
        await self.client.send_json_auto_id({"type": f"locklearn/{kind}", **data})
        reply = await self.client.receive_json()
        self.raw.append(json.dumps(reply, ensure_ascii=False))
        assert reply["success"] is ok, reply
        return reply["result"] if ok else reply["error"]

    async def start(self, session_type: str = "learn", *, cards: int = 1) -> dict[str, Any]:
        state: dict[str, Any] = await self.send(
            "session/start_v04",
            profile_id=self.profile_id,
            track_id=self.track_id,
            session_type=session_type,
            settings={"requested_cards": cards, "content_types": ["exercise"]},
        )
        return state

    async def introduce(self, state: dict[str, Any]) -> dict[str, Any]:
        introduced: dict[str, Any] = await self.send(
            "session/answer",
            session_id=state["id"],
            expected_version=state["version"],
            question_id=state["current_question"]["question_id"],
            answer={"kind": "learning", "action": "introduce"},
        )
        return introduced

    async def answer(
        self, state: dict[str, Any], answers: dict[str, Any], *, ok: bool = True, **extra: Any
    ) -> Any:
        return await self.send(
            "exercise/answer",
            ok=ok,
            session_id=state["id"],
            expected_version=state["version"],
            question_id=state["current_question"]["question_id"],
            answers=answers,
            **{"language": "fr", "force_early": True, **extra},
        )

    async def draw(self, state: dict[str, Any]) -> tuple[dict[str, Any], dict[str, Any]]:
        """Return the stored draw of the current question and its right answers."""
        draw_id = state["current_question"]["payload"]["exercise"]["draw_id"]
        row = await self.runtime.storage.repositories.exercise_draws.async_get(draw_id)
        assert row is not None
        draw = load_draw(row["seed"], row["document_json"])
        stored = await self.runtime.storage.repositories.exercise_draws.async_model(
            row["learning_item_id"]
        )
        assert stored is not None
        model = parse_model_json(stored["document"])
        return row, {
            item.field_id: item.right_answer(draw.expected[item.field_id]) for item in model.fields
        }

    async def make_due(self) -> None:
        def write(connection: sqlite3.Connection) -> None:
            connection.execute("UPDATE progress SET next_due_at_utc = ?", (LATER,))
            connection.commit()

        await self.runtime.storage._async_writer(write)

    async def progress(self, card_key: str) -> dict[str, Any]:
        row = await self.runtime.storage.repositories.progress.async_get(
            profile_id=self.profile_id, track_id=self.track_id, card_key=card_key
        )
        assert row is not None
        return row


async def activate(runtime: LockLearnRuntime, archive: Path, target: Path, name: str) -> None:
    package = target / f"{name}-package.db"
    with zipfile.ZipFile(archive) as files:
        package.write_bytes(files.read("dataset.db"))
    candidate = runtime.storage.paths.content_staging_dir / f"generation-{name}.db"
    await runtime.storage.async_build_content_generation(
        (package,), candidate, generation_id=f"generation-{name}"
    )
    await runtime.storage.async_activate_content_generation(candidate)


def demo_source(target: Path, kept: frozenset[str]) -> Path:
    """Write the demonstration Pack with some of its exercises, all open at once."""
    rows = [json.loads(line) for line in DEMO_SOURCE.read_text(encoding="utf-8").splitlines()]
    left = {row["id"] for row in rows if row["kind"] != "exercise" or not kept or row["id"] in kept}
    source = target / "source.jsonl"
    with source.open("w", encoding="utf-8") as file:
        for row in rows:
            if row["kind"] in {"case_study", "exam_paper"} and kept:
                continue
            if row["kind"] == "exercise":
                if kept and row["id"] not in kept:
                    continue
                row["payload"].pop("after", None)
            for section in row["payload"].get("sections", []) if row["kind"] == "lesson" else []:
                section["links"] = [name for name in section.get("links", []) if name in left]
            file.write(json.dumps(row) + "\n")
    return source


@pytest.fixture
async def desk(
    hass: HomeAssistant, hass_ws_client: Any, tmp_path: Path, request: pytest.FixtureRequest
) -> AsyncIterator[Desk]:
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    runtime = hass.data[DOMAIN][DATA_RUNTIME]
    source = demo_source(tmp_path, getattr(request, "param", NUMBERS_ONLY))
    await activate(runtime, build_pack(tmp_path, source=source).archive_path, tmp_path, "demo")
    seat = Desk(hass, await hass_ws_client(hass), runtime, "", "", [])
    profile = await seat.send(
        "profiles/create", name="Reader", preset="intensive", timezone="Europe/Paris"
    )
    seat.profile_id = profile["profile_id"]
    track = await seat.send(
        "tracks/create",
        profile_id=seat.profile_id,
        name="Workshop",
        pack_version_id=DEMO_PACK_VERSION,
        source_language="fr",
        target_language=None,
    )
    seat.track_id = track["track_id"]
    yield seat
    await hass.config_entries.async_unload(entry.entry_id)
