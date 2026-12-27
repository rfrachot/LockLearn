"""UX-R.2b learning orientation through the authenticated WebSocket API."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.locklearn.const import DOMAIN


async def test_owner_previews_applies_and_reads_back_the_answers(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    client = await hass_ws_client(hass)

    async def call(command: str, **fields: Any) -> dict[str, Any]:
        await client.send_json_auto_id({"type": f"locklearn/{command}", **fields})
        response: dict[str, Any] = await client.receive_json()
        return response

    created = await call("profiles/create", name="Child", preset="child")
    profile_id = created["result"]["profile_id"]

    state = (await call("orientation/get", profile_id=profile_id))["result"]
    assert state["child"] is True
    assert state["stored"] is None
    assert [question["id"] for question in state["questions"]] == ["goal", "time", "play", "level"]

    refused = await call("orientation/preview", profile_id=profile_id, answers={"goal": "exam"})
    assert refused["success"] is False
    assert refused["error"]["code"] == "locklearn/invalid_request"

    answers = {"goal": "explore", "time": "long"}
    preview = await call("orientation/preview", profile_id=profile_id, answers=answers)
    assert preview["success"] is True
    assert (await call("orientation/get", profile_id=profile_id))["result"]["stored"] is None

    applied = await call("orientation/apply", profile_id=profile_id, answers=answers)
    assert applied["success"] is True
    assert applied["result"]["stored"]["answers"] == answers

    profiles = (await call("profiles/list"))["result"]["items"]
    settings = next(item for item in profiles if item["profile_id"] == profile_id)["settings"]
    assert settings["max_new_per_day_cards"] == 3
    assert settings["learning_preferences"]["session_notice_minutes"] == 15
