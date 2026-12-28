"""WebSocket commands of generated exercises (ADR-0071, ADR-0072)."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api import ActiveConnection
from homeassistant.core import HomeAssistant

from ..core.acl import ProfilePermission
from ..core.exercise_draws import ExerciseError
from ..core.learning_sessions import LearningSessionError
from ..storage.database import SessionNotFoundError, StaleSessionError
from .websocket import (
    ERR_INVALID_REQUEST,
    ERR_NOT_FOUND,
    ERR_STALE_SESSION,
    _authorized_session,
    _require_profile_permission,
    _require_runtime,
    _with_fatigue_advice,
)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exercise/answer",
        vol.Required("session_id"): str,
        vol.Required("expected_version"): vol.All(int, vol.Range(min=1)),
        vol.Required("question_id"): str,
        # One entry per field. An empty answer says "I don't know".
        vol.Required("answers"): dict,
        # A number is read as the interface writes it: "1,5" or "1.5".
        vol.Required("language"): vol.All(str, vol.Length(min=2, max=35)),
        vol.Optional("force_early", default=False): bool,
        vol.Optional("presentation_to_answer_ms"): vol.All(int, vol.Range(min=0)),
    }
)
@websocket_api.async_response
async def ws_exercise_answer(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Grade one exercise, move its card and return the correction."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _authorized_session(
            runtime, connection, msg["id"], msg["session_id"], ProfilePermission.ANSWER
        )
        is None
    ):
        return
    try:
        result = await runtime.exercise_sessions.async_answer(
            msg["session_id"],
            msg["expected_version"],
            msg["question_id"],
            msg["answers"],
            language=msg["language"],
            force_early=msg["force_early"],
            presentation_to_answer_ms=msg.get("presentation_to_answer_ms"),
        )
    except (ExerciseError, LearningSessionError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    except SessionNotFoundError:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Session not found")
        return
    except StaleSessionError:
        connection.send_error(msg["id"], ERR_STALE_SESSION, "The session changed on another client")
        return
    result["session"] = await _with_fatigue_advice(runtime, result["session"])
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exercise/hint",
        vol.Required("session_id"): str,
        vol.Required("question_id"): str,
    }
)
@websocket_api.async_response
async def ws_exercise_hint(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Reveal the next hint of the current exercise."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _authorized_session(
            runtime, connection, msg["id"], msg["session_id"], ProfilePermission.ANSWER
        )
        is None
    ):
        return
    try:
        state = await runtime.exercise_sessions.async_hint(msg["session_id"], msg["question_id"])
    except ExerciseError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], await _with_fatigue_advice(runtime, state))


@websocket_api.websocket_command(
    {vol.Required("type"): "locklearn/exercise/replay", vol.Required("draw_id"): str}
)
@websocket_api.async_response
async def ws_exercise_replay(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Show an answered exercise again, with its values of that day."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = await runtime.exercise_sessions.async_owner(msg["draw_id"])
    if profile_id is None:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Exercise not found")
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, ProfilePermission.READ
    ):
        return
    try:
        result = await runtime.exercise_sessions.async_correction(msg["draw_id"])
    except ExerciseError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exercise/reference",
        vol.Required("draw_id"): str,
        vol.Required("field_id"): str,
    }
)
@websocket_api.async_response
async def ws_exercise_reference(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the table where the keys of an answer are looked up."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = await runtime.exercise_sessions.async_owner(msg["draw_id"])
    if profile_id is None:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Exercise not found")
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, ProfilePermission.READ
    ):
        return
    try:
        result = await runtime.exercise_sessions.async_reference(msg["draw_id"], msg["field_id"])
    except ExerciseError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


COMMANDS = (ws_exercise_answer, ws_exercise_hint, ws_exercise_replay, ws_exercise_reference)


def async_register_exercise_commands(hass: HomeAssistant) -> None:
    """Register the exercise commands once per HA process."""
    for command in COMMANDS:
        websocket_api.async_register_command(hass, command)
