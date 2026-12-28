"""WebSocket commands of timed exam papers (ADR-0073)."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api import ActiveConnection
from homeassistant.core import HomeAssistant

from ..core.acl import ProfilePermission
from ..core.exam_documents import MAX_PARTS, ExamPaperError
from ..core.exam_papers import ExamPaperService
from ..core.exercise_draws import ExerciseError
from ..storage.cases import StaleCaseError
from .websocket import (
    ERR_INVALID_REQUEST,
    ERR_NOT_FOUND,
    ERR_STALE_SESSION,
    _require_profile_permission,
    _require_runtime,
)

_ID = vol.All(str, vol.Length(min=1, max=300))
_PART = vol.All(int, vol.Range(min=0, max=MAX_PARTS - 1))


async def _reply(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
    permission: ProfilePermission,
    action: Callable[[ExamPaperService], Awaitable[Any]],
) -> None:
    """Check who asks for an exam or a Track, then answer."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if "attempt_id" in msg:
        profile_id = await runtime.exam_papers.async_owner(msg["attempt_id"])
        if profile_id is None:
            connection.send_error(msg["id"], ERR_NOT_FOUND, "Exam not found")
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
        result = await action(runtime.exam_papers)
    except (ExamPaperError, ExerciseError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    except StaleCaseError:
        connection.send_error(msg["id"], ERR_STALE_SESSION, "The exam is over")
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exam_paper/list",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
    }
)
@websocket_api.async_response
async def ws_paper_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the papers of a Track with the last results."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.READ,
        lambda papers: papers.async_list(msg["track_id"]),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exam_paper/start",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("exam_paper_id"): _ID,
        # Whether the names behind the keys may be looked up. The paper may forbid it.
        vol.Optional("labels", default=True): bool,
        # A number is read as the interface writes it, even if the time runs out.
        vol.Required("language"): vol.All(str, vol.Length(min=2, max=35)),
    }
)
@websocket_api.async_response
async def ws_paper_start(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Start the clock, or go back to the exam under way."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.ANSWER,
        lambda papers: papers.async_start(
            profile_id=msg["profile_id"],
            track_id=msg["track_id"],
            exam_paper_id=msg["exam_paper_id"],
            labels=msg["labels"],
            language=msg["language"],
        ),
    )


@websocket_api.websocket_command(
    {vol.Required("type"): "locklearn/exam_paper/get", vol.Required("attempt_id"): _ID}
)
@websocket_api.async_response
async def ws_paper_get(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return an exam. Its results come only once it is over."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.READ,
        lambda papers: papers.async_state(msg["attempt_id"]),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exam_paper/save",
        vol.Required("attempt_id"): _ID,
        vol.Required("part"): _PART,
        vol.Required("question_key"): _ID,
        vol.Required("answers"): dict,
    }
)
@websocket_api.async_response
async def ws_paper_save(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Keep what is being typed. What is kept at the end is what is corrected."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.ANSWER,
        lambda papers: papers.async_save(
            msg["attempt_id"], msg["part"], msg["question_key"], msg["answers"]
        ),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exam_paper/finish",
        vol.Required("attempt_id"): _ID,
        # Hands in even what cannot be read.
        vol.Optional("force", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_paper_finish(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Hand the paper in before the end."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.ANSWER,
        lambda papers: papers.async_finish(msg["attempt_id"], force=msg["force"]),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exam_paper/reference",
        vol.Required("attempt_id"): _ID,
        vol.Required("part"): _PART,
        vol.Required("field_id"): _ID,
    }
)
@websocket_api.async_response
async def ws_paper_reference(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the names behind the keys, unless this exam goes without them."""
    await _reply(
        hass,
        connection,
        msg,
        ProfilePermission.READ,
        lambda papers: papers.async_reference(msg["attempt_id"], msg["part"], msg["field_id"]),
    )


COMMANDS = (
    ws_paper_list,
    ws_paper_start,
    ws_paper_get,
    ws_paper_save,
    ws_paper_finish,
    ws_paper_reference,
)


def async_register_exam_paper_commands(hass: HomeAssistant) -> None:
    """Register the exam paper commands once per HA process."""
    for command in COMMANDS:
        websocket_api.async_register_command(hass, command)
