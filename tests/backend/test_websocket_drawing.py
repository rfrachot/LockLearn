"""Drawing and practice commands on the bundled Japanese content (UX-R.8)."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.locklearn.const import DATA_RUNTIME, DOMAIN


async def test_drawing_practice_judges_without_changing_any_card(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    runtime = hass.data[DOMAIN][DATA_RUNTIME]
    client = await hass_ws_client(hass)

    async def call(**payload: Any) -> dict[str, Any]:
        await client.send_json_auto_id(payload)
        response: dict[str, Any] = await client.receive_json()
        return response

    profile = await call(
        type="locklearn/profiles/create",
        name="Drawing",
        preset="standard",
        timezone="Europe/Paris",
    )
    profile_id = profile["result"]["profile_id"]
    track = await runtime.tracks.async_create_track(
        profile_id=profile_id,
        name="Japanese",
        pack_version_id="locklearn:pack-version:japanese-starter-1.0.0",
        source_language="ja",
        target_language="ja-Latn",
    )
    scope = {"profile_id": profile_id, "track_id": str(track["track_id"])}

    listed = (await call(type="locklearn/drawing/characters", **scope))["result"]["items"]
    first = next(item for item in listed if item["character"] == "あ")
    assert first["stroke_count"] == 3
    assert first["seen"] is False
    assert first["words"][0]["clue"]["text"] == "a"

    # Games only use cards already met.
    assert (await call(type="locklearn/practice/deck", **scope))["result"]["items"] == []

    reading = (await call(type="locklearn/reading/get", **scope))["result"]
    # The Starter asks for the reading of its words: it has none to show next to them.
    assert reading == {"aid": "auto", "fluent_kana": [], "readings": {}}

    model = (await call(type="locklearn/drawing/model", profile_id=profile_id, character="あ"))[
        "result"
    ]["model"]
    drawing = {
        "type": "locklearn/drawing/evaluate",
        "profile_id": profile_id,
        "character": "あ",
    }
    whole = await call(**drawing, strokes=model["strokes"])
    assert whole["result"]["result"]["grade"] == "A"
    assert whole["result"]["model"] == model
    step = await call(**drawing, strokes=[model["strokes"][1]], stroke_index=1)
    assert step["result"]["verdict"]["accepted"] is True

    for bad in (
        {**drawing, "strokes": [[["x", 0]]]},
        {**drawing, "strokes": model["strokes"], "stroke_index": 0},
        {**drawing, "strokes": [model["strokes"][0]], "stroke_index": 9},
    ):
        assert (await call(**bad))["error"]["code"] == "locklearn/invalid_request"
    unknown = await call(**{**drawing, "character": "z"}, strokes=[])
    assert unknown["error"]["code"] == "locklearn/not_found"

    dashboard = await call(type="locklearn/dashboard/get", profile_id=profile_id)
    assert dashboard["result"]["tracks"][0]["has_drawing"] is True
    states = dashboard["result"]["tracks"][0]["states"]
    assert states.get("new", 0) == sum(states.values())

    sources = (await call(type="locklearn/datasets/list"))["result"]["bundled_sources"]
    assert [source["license_id"] for source in sources] == ["CC-BY-SA-3.0", "CC-BY-SA-4.0"]

    codes = {(await call(**drawing, strokes=[])).get("error", {}).get("code") for _ in range(60)}
    assert "locklearn/too_many_calls" in codes
