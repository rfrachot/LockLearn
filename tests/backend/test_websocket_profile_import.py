"""Import of an exported Profile through the public API, as the Profiles screen does."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.locklearn.const import DATA_RUNTIME, DOMAIN
from custom_components.locklearn.profile_transfer import _build_archive, _export_profile_rows


async def test_an_exported_profile_comes_back_active(
    hass: HomeAssistant, hass_ws_client: Any, hass_client: Any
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

    created = await call(
        type="locklearn/profiles/create",
        name="Exported",
        preset="standard",
        timezone="Europe/Paris",
    )
    profile_id = created["result"]["profile_id"]
    await runtime.tracks.async_create_track(
        profile_id=profile_id,
        name="Japanese",
        pack_version_id="locklearn:pack-version:japanese-starter-1.0.0",
        source_language="ja",
        target_language="ja-Latn",
    )
    payload = await runtime.storage._async_reader(
        lambda connection: _export_profile_rows(
            connection, profile_id, include_reviews=True, include_sessions=True
        )
    )
    http = await hass_client()
    response = await http.post("/api/locklearn/profile-import", data=_build_archive(payload))
    assert response.status == 201
    token = (await response.json())["upload_token"]

    imported = await call(
        type="locklearn/profiles/import_apply", upload_token=token, activate=True, wait=True
    )
    assert imported["success"] is True
    assert imported["result"]["status"] == "active"
    dashboard = await call(
        type="locklearn/dashboard/get", profile_id=imported["result"]["profile_id"]
    )
    assert [track["name"] for track in dashboard["result"]["tracks"]] == ["Japanese"]

    # An upload serves once.
    again = await call(
        type="locklearn/profiles/import_apply", upload_token=token, activate=True, wait=True
    )
    assert again["error"]["code"] == "locklearn/invalid_request"
