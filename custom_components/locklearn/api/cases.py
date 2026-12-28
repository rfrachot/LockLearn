"""WebSocket commands of case studies (ADR-0073)."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api import ActiveConnection
from homeassistant.core import HomeAssistant

from ..core.acl import ProfilePermission
from ..core.cases import CORRECTIONS, CaseService
from ..core.exercise_draws import ExerciseError
from ..core.lesson_documents import LessonError
from ..storage.cases import StaleCaseError
from .websocket import (
    ERR_INVALID_REQUEST,
    ERR_NOT_FOUND,
    ERR_STALE_SESSION,
    _require_profile_permission,
    _require_runtime,
)

_ID = vol.All(str, vol.Length(min=1, max=300))
# A number is read as the interface writes it: "1,5" or "1.5".
_LANGUAGE = vol.All(str, vol.Length(min=2, max=35))


async def _reply(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
    permission: ProfilePermission,
    action: Callable[[CaseService], Awaitable[Any]],
) -> None:
    """Check who asks for an attempt or a Track, then answer."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if "attempt_id" in msg:
        profile_id = await runtime.cases.async_owner(msg["attempt_id"])
        if profile_id is None:
            connection.send_error(msg["id"], ERR_NOT_FOUND, "Case not found")
            return
    else:
        profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, permission
    ):
        return
    if "track_id" in msg:
        track = await runtime.storage.repositories.tracks.async_get(msg["track_id"])
        if track is None or str(track["profile_id"]) != profile_id:
            connection.send_error(msg["id"], ERR_NOT_FOUND, "Track not found")
            return
    try:
        result = await action(runtime.cases)
    except (ExerciseError, LessonError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    except StaleCaseError:
        connection.send_error(msg["id"], ERR_STALE_SESSION, "The case changed on another client")
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/case/list",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
    }
)
@websocket_api.async_response
async def ws_case_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the cases of a Track, with the attempt under way and the last result."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.READ,
        lambda cases: cases.async_list(msg["track_id"]),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/case/start",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("case_id"): _ID,
        vol.Optional("correction", default="each"): vol.In(CORRECTIONS),
        # Leaves the attempt under way, for other values.
        vol.Optional("restart", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_case_start(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Resume the attempt under way, or draw a new one."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.ANSWER,
        lambda cases: cases.async_start(
            profile_id=msg["profile_id"],
            track_id=msg["track_id"],
            case_id=msg["case_id"],
            correction=msg["correction"],
            restart=msg["restart"],
        ),
    )


@websocket_api.websocket_command(
    {vol.Required("type"): "locklearn/case/get", vol.Required("attempt_id"): _ID}
)
@websocket_api.async_response
async def ws_case_get(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return an attempt: under way on another device, or finished."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.READ,
        lambda cases: cases.async_state(msg["attempt_id"]),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/case/save",
        vol.Required("attempt_id"): _ID,
        vol.Required("question_key"): _ID,
        vol.Required("answers"): dict,
    }
)
@websocket_api.async_response
async def ws_case_save(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Keep what is being typed. Nothing is graded."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.ANSWER,
        lambda cases: cases.async_save(msg["attempt_id"], msg["question_key"], msg["answers"]),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/case/hint",
        vol.Required("attempt_id"): _ID,
        vol.Required("question_key"): _ID,
    }
)
@websocket_api.async_response
async def ws_case_hint(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Reveal the next hint of a question."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.ANSWER,
        lambda cases: cases.async_hint(msg["attempt_id"], msg["question_key"]),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/case/answer",
        vol.Required("attempt_id"): _ID,
        vol.Required("question_key"): _ID,
        # An empty answer says "I don't know".
        vol.Required("answers"): dict,
        vol.Required("language"): _LANGUAGE,
    }
)
@websocket_api.async_response
async def ws_case_answer(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Correct one question at once."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.ANSWER,
        lambda cases: cases.async_answer(
            msg["attempt_id"], msg["question_key"], msg["answers"], language=msg["language"]
        ),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/case/finish",
        vol.Required("attempt_id"): _ID,
        vol.Required("language"): _LANGUAGE,
    }
)
@websocket_api.async_response
async def ws_case_finish(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Correct every question that is still open."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.ANSWER,
        lambda cases: cases.async_finish(msg["attempt_id"], language=msg["language"]),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/case/reference",
        vol.Required("attempt_id"): _ID,
        vol.Required("field_id"): _ID,
    }
)
@websocket_api.async_response
async def ws_case_reference(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the table where the keys of an answer are looked up."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.READ,
        lambda cases: cases.async_reference(msg["attempt_id"], msg["field_id"]),
    )


COMMANDS = (
    ws_case_list,
    ws_case_start,
    ws_case_get,
    ws_case_save,
    ws_case_hint,
    ws_case_answer,
    ws_case_finish,
    ws_case_reference,
)


def async_register_case_commands(hass: HomeAssistant) -> None:
    """Register the case commands once per HA process."""
    for command in COMMANDS:
        websocket_api.async_register_command(hass, command)
