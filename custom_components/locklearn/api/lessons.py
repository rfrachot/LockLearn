"""WebSocket commands of lessons (ADR-0073)."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api import ActiveConnection
from homeassistant.core import HomeAssistant

from ..core.acl import ProfilePermission
from ..core.lesson_documents import LessonError
from ..core.lessons import MAX_QUERY, LessonService
from .websocket import (
    ERR_NOT_FOUND,
    _require_profile_permission,
    _require_runtime,
)

_ID = vol.All(str, vol.Length(min=1, max=300))


async def _reply(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
    permission: ProfilePermission,
    action: Callable[[LessonService], Awaitable[Any]],
) -> None:
    """Check who asks for a Track, then answer."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, permission
    ):
        return
    track = await runtime.storage.repositories.tracks.async_get(msg["track_id"])
    if track is None or str(track["profile_id"]) != profile_id:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Track not found")
        return
    try:
        result = await action(runtime.lessons)
    except LessonError as err:
        connection.send_error(msg["id"], ERR_NOT_FOUND, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/lesson/list",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
    }
)
@websocket_api.async_response
async def ws_lesson_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the lessons of a Track and where the learner stopped."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.READ,
        lambda lessons: lessons.async_overview(msg["track_id"]),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/lesson/section",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("section_id"): _ID,
    }
)
@websocket_api.async_response
async def ws_lesson_section(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return one section to read."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.READ,
        lambda lessons: lessons.async_section(msg["track_id"], msg["section_id"]),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/lesson/progress",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("section_id"): _ID,
        # Share of the section already scrolled, for a later resume.
        vol.Required("position"): vol.All(vol.Coerce(float), vol.Range(min=0, max=1)),
        vol.Optional("read", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_lesson_progress(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Remember where the learner is. The schedule of the cards does not change."""

    async def save(lessons: LessonService) -> dict[str, bool]:
        await lessons.async_save_progress(
            msg["track_id"], msg["section_id"], position=msg["position"], read=msg["read"]
        )
        return {"saved": True}

    await _reply(hass, connection, msg, ProfilePermission.ANSWER, save)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/lesson/search",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("query"): vol.All(str, vol.Length(max=MAX_QUERY)),
    }
)
@websocket_api.async_response
async def ws_lesson_search(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Find the sections that hold every word."""

    async def search(lessons: LessonService) -> dict[str, Any]:
        return {"results": await lessons.async_search(msg["track_id"], msg["query"])}

    await _reply(hass, connection, msg, ProfilePermission.READ, search)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/lesson/for_item",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("learning_item_id"): _ID,
    }
)
@websocket_api.async_response
async def ws_lesson_for_item(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the sections that explain a card."""

    async def sections(lessons: LessonService) -> dict[str, Any]:
        return {
            "sections": await lessons.async_sections_of(msg["track_id"], msg["learning_item_id"])
        }

    await _reply(hass, connection, msg, ProfilePermission.READ, sections)


COMMANDS = (
    ws_lesson_list,
    ws_lesson_section,
    ws_lesson_progress,
    ws_lesson_search,
    ws_lesson_for_item,
)


def async_register_lesson_commands(hass: HomeAssistant) -> None:
    """Register the lesson commands once per HA process."""
    for command in COMMANDS:
        websocket_api.async_register_command(hass, command)
