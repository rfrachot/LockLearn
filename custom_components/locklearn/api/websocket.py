"""Authenticated LockLearn Home Assistant WebSocket commands."""

from __future__ import annotations

from datetime import UTC, date, datetime
from typing import Any, cast
from uuid import uuid4

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api import ActiveConnection
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr

from ..const import (
    CONF_CREATE_PERSONAL_PROFILE,
    DATA_RUNTIME,
    DOMAIN,
    FRONTEND_PROTOCOL_VERSION,
    INTEGRATION_VERSION,
    PANEL_URL_PATH,
    PICTOGRAM_SOURCE,
    is_private_dataset,
)
from ..core.acl import LastOwnerError, ProfilePermission, ProfileRole
from ..core.content import GradingOutcome, GradingPolicyKind
from ..core.content_reports import ContentReportError
from ..core.dashboard import DashboardServiceError
from ..core.difficulties import DifficultyServiceError
from ..core.drawing import (
    MAX_STROKES,
    DrawingError,
    drawing_from_payload,
    evaluate_character,
    evaluate_stroke,
    tolerance_profile,
)
from ..core.exams import ExamError
from ..core.grading import FreeTextGradingResult
from ..core.integrity import IntegrityServiceError
from ..core.learning_sessions import LearningSessionError
from ..core.operations import OperationContext
from ..core.orientation import OrientationValidationError
from ..core.planning import LearningPlan, LearningPlanValidationError
from ..core.practice import drawable_characters
from ..core.presentation import PresentationError
from ..core.profiles import ProfileValidationError
from ..core.progress_state import ProgressUserStateError
from ..core.quiz_sessions import QuizSessionError
from ..core.reading import reading_aid
from ..core.ready_reminders import ReadyReminderError
from ..core.scheduler import SchedulerValidationError
from ..core.selection import SelectionConstraintError
from ..core.session_selection import SessionSelectionError
from ..core.sessions import SessionQuestion, SessionValidationError
from ..core.stats import StatsServiceError
from ..core.strokes import StrokeLibraryError
from ..core.tracks import TrackValidationError
from ..datasets.manager import DatasetManagerError, DatasetStatus
from ..notifications.delivery import NotificationDeliveryError
from ..notifications.renderers import NotificationRenderMode, RenderedNotification
from ..notifications.targets import TargetUnavailableError, async_resolve_notify_route
from ..profile_transfer import ProfileTransferError
from ..runtime import LockLearnRuntime
from ..storage.database import SessionNotFoundError, StaleSessionError
from ..storage.repositories import (
    CardReference,
    ContentReferenceError,
    NotificationTargetRecord,
    StateRepositoryError,
)

ERR_FORBIDDEN = "locklearn/forbidden"
ERR_NOT_FOUND = "locklearn/not_found"
ERR_INVALID_REQUEST = "locklearn/invalid_request"
ERR_STALE_SESSION = "locklearn/stale_session"
ERR_OPERATION_IN_PROGRESS = "locklearn/operation_in_progress"
ERR_DATASET_UNAVAILABLE = "locklearn/dataset_unavailable"
ERR_TOO_MANY_CALLS = "locklearn/too_many_calls"
ERR_PACK_VERSION_MISMATCH = "locklearn/pack_version_mismatch"

_DEFAULT_PAGE_LIMIT = 50
_MAX_PAGE_LIMIT = 100

_CAPABILITY_STATE = vol.In(("supported", "unsupported", "unknown"))
_TARGET_CAPABILITIES_SCHEMA = vol.Schema(
    {
        vol.Optional("replace_by_tag"): _CAPABILITY_STATE,
        vol.Optional("silent_replace"): _CAPABILITY_STATE,
        vol.Optional("action_data"): _CAPABILITY_STATE,
        vol.Optional("text_input"): _CAPABILITY_STATE,
        vol.Optional("clear_event"): _CAPABILITY_STATE,
        vol.Optional("device_attribution"): _CAPABILITY_STATE,
        vol.Optional("lockscreen_privacy"): _CAPABILITY_STATE,
        vol.Optional("visible_actions"): vol.All(int, vol.Range(min=0, max=8)),
        vol.Optional("expiration"): _CAPABILITY_STATE,
        vol.Optional("channel_importance"): _CAPABILITY_STATE,
        vol.Optional("media"): _CAPABILITY_STATE,
        vol.Optional("tested_app_version"): str,
        vol.Optional("tested_at_utc"): str,
    },
    extra=vol.PREVENT_EXTRA,
)


def _notification_target_payload(target: dict[str, Any]) -> dict[str, Any]:
    """Serialize target configuration for an authorized Profile editor."""
    return {
        "target_id": str(target["target_id"]),
        "profile_id": str(target["profile_id"]),
        "device_registry_id": str(target["device_registry_id"]),
        "platform": str(target["platform"]),
        "capabilities": dict(target.get("capabilities") or {}),
        "friendly_name": str(target["friendly_name"]),
        "shared_device": bool(target["shared_device"]),
        "lockscreen_visibility": str(target["lockscreen_visibility"]),
        "enabled": bool(target["enabled"]),
        "minimum_gap_seconds": target["minimum_gap_seconds"],
        "maximum_notifications_per_hour": target["maximum_notifications_per_hour"],
        "daily_push_budget": target["daily_push_budget"],
    }


async def _mobile_app_candidate(
    hass: HomeAssistant,
    device_registry_id: str,
) -> tuple[dict[str, Any], str | None] | None:
    """Resolve one Device Registry entry to a configurable Companion target."""
    device = dr.async_get(hass).async_get(device_registry_id)
    if device is None or device.disabled:
        return None

    mobile_entry = None
    for config_entry_id in sorted(device.config_entries):
        entry = hass.config_entries.async_get_entry(config_entry_id)
        if entry is not None and entry.domain == "mobile_app":
            mobile_entry = entry
            break
    if mobile_entry is None:
        return None

    os_name = str(mobile_entry.data.get("os_name") or "").strip().lower()
    if "android" in os_name:
        platform = "android"
    elif "ios" in os_name or "ipados" in os_name:
        platform = "ios"
    else:
        platform = "mobile_app"

    configured_name = mobile_entry.data.get("device_name")
    friendly_name = (
        device.name_by_user
        or device.name
        or (configured_name if isinstance(configured_name, str) else None)
        or device_registry_id
    )

    route_service: str | None = None
    supports_platform_data = False
    try:
        route = await async_resolve_notify_route(
            hass,
            device_registry_id,
            require_platform_data=False,
        )
    except TargetUnavailableError:
        route_available = False
    else:
        route_available = True
        route_service = route.service
        supports_platform_data = route.supports_platform_data

    return (
        {
            "device_registry_id": device_registry_id,
            "friendly_name": friendly_name,
            "platform": platform,
            "route_available": route_available,
            "supports_platform_data": supports_platform_data,
        },
        route_service,
    )


def _runtime(hass: HomeAssistant) -> LockLearnRuntime | None:
    domain_data = hass.data.get(DOMAIN, {})
    runtime = domain_data.get(DATA_RUNTIME)
    return runtime if isinstance(runtime, LockLearnRuntime) else None


def _require_runtime(
    hass: HomeAssistant, connection: ActiveConnection, message_id: int
) -> LockLearnRuntime | None:
    runtime = _runtime(hass)
    if runtime is None:
        connection.send_error(message_id, ERR_NOT_FOUND, "LockLearn is not loaded")
    return runtime


def _require_admin(connection: ActiveConnection, message_id: int) -> bool:
    """Require Home Assistant administrator privileges for global dataset mutations."""
    if connection.user.is_admin:
        return True
    connection.send_error(message_id, ERR_FORBIDDEN, "Home Assistant administrator required")
    return False


def _dataset_status_payload(
    status: DatasetStatus,
    inventory: dict[str, dict[str, Any]],
) -> dict[str, Any]:
    """Serialize one global dataset status without exposing private learning state."""
    installed = status.installed
    latest = status.latest
    details = inventory.get(status.definition.dataset_id, {})
    return {
        "dataset_id": status.definition.dataset_id,
        "name": status.definition.name,
        "private": False,
        "state": status.state,
        "installed_version": None if installed is None else installed.version,
        "available_version": None if latest is None else latest.version,
        "update_available": status.update_available,
        "source_age_days": status.source_age_days,
        "stale_sources": list(status.stale_sources),
        "cache_bytes": status.cache_bytes,
        "error": status.error,
        "changelog": None if latest is None else latest.changelog,
        "release_url": None if latest is None else latest.release_url,
        "artifact_size": None if latest is None else latest.artifact_size,
        "built_at_utc": None if installed is None else installed.built_at_utc,
        "dataset_version_id": None if installed is None else installed.dataset_version_id,
        "canonical_content_hash": (None if installed is None else installed.canonical_content_hash),
        "sources": list(details.get("source_details", ())),
        "licenses": list(details.get("license_details", ())),
        "pack_version_ids": ([] if installed is None else list(installed.pack_version_ids)),
    }


async def _dataset_statuses_payload(runtime: LockLearnRuntime) -> list[dict[str, Any]]:
    inventory_rows = await runtime.storage.async_dataset_inventory()
    inventory = {str(item["dataset_id"]): item for item in inventory_rows}
    result = [
        _dataset_status_payload(status, inventory)
        for status in await runtime.datasets.async_statuses()
    ]
    official_ids = {str(item["dataset_id"]) for item in result}
    for dataset_id, details in sorted(inventory.items()):
        if dataset_id in official_ids:
            continue
        result.append(
            {
                "dataset_id": dataset_id,
                "name": ", ".join(details["pack_names"]) or dataset_id,
                "private": is_private_dataset(dataset_id),
                "state": "installed",
                "installed_version": details["version"],
                "available_version": None,
                "update_available": False,
                "source_age_days": None,
                "stale_sources": [],
                "cache_bytes": 0,
                "error": None,
                "changelog": None,
                "release_url": None,
                "artifact_size": None,
                "built_at_utc": details["built_at_utc"],
                "dataset_version_id": details["dataset_version_id"],
                "canonical_content_hash": details["canonical_content_hash"],
                "sources": list(details.get("source_details", ())),
                "licenses": list(details.get("license_details", ())),
                "pack_version_ids": list(details.get("pack_version_ids", ())),
            }
        )
    return sorted(result, key=lambda item: str(item["dataset_id"]))


def _paginate(
    items: tuple[dict[str, Any], ...] | list[dict[str, Any]],
    *,
    limit: int,
    cursor: str | None,
) -> dict[str, Any]:
    """Return one bounded collection page with an offset cursor."""
    try:
        offset = 0 if cursor is None else int(cursor)
    except ValueError as err:
        raise ValueError("invalid cursor") from err
    if offset < 0:
        raise ValueError("invalid cursor")
    page = list(items[offset : offset + limit])
    next_offset = offset + len(page)
    return {
        "items": page,
        "cursor": str(next_offset) if next_offset < len(items) else None,
    }


async def _with_track_management(
    runtime: LockLearnRuntime,
    track: dict[str, Any],
) -> dict[str, Any]:
    """Attach editable Track configuration kept in normalized side tables."""
    enriched = dict(track)
    enriched[
        "content_weights"
    ] = await runtime.storage.repositories.tracks.async_get_content_weights(str(track["track_id"]))
    return enriched


async def _with_fatigue_advice(
    runtime: LockLearnRuntime,
    state: dict[str, Any],
) -> dict[str, Any]:
    """Decorate a session response with non-mutating P3.9 fatigue advice."""
    enriched = dict(state)
    settings = state.get("settings")
    advice = await runtime.session_selection.async_fatigue_advice(
        str(state["id"]),
        settings=dict(settings) if isinstance(settings, dict) else {},
        active=str(state.get("status")) == "active",
    )
    enriched["fatigue_advice"] = advice.as_dict()
    if str(state.get("type")) == "calibration":
        enriched[
            "calibration_summary"
        ] = await runtime.storage.repositories.review_events.async_session_verified_result_counts(
            str(state["id"])
        )
    return enriched


async def _require_profile_permission(
    runtime: LockLearnRuntime,
    connection: ActiveConnection,
    message_id: int,
    profile_id: str,
    permission: ProfilePermission,
) -> bool:
    visible = await runtime.acl.async_get_visible_profile(
        profile_id=profile_id,
        ha_user_id=connection.user.id,
    )
    if visible is None:
        connection.send_error(message_id, ERR_NOT_FOUND, "Profile not found")
        return False
    if not await runtime.acl.async_can(
        profile_id=profile_id,
        ha_user_id=connection.user.id,
        permission=permission,
    ):
        connection.send_error(message_id, ERR_FORBIDDEN, "Profile access denied")
        return False
    return True


async def _require_track_permission(
    runtime: LockLearnRuntime,
    connection: ActiveConnection,
    message_id: int,
    track_id: str,
    permission: ProfilePermission,
) -> dict[str, Any] | None:
    track = await runtime.storage.repositories.tracks.async_get(track_id)
    if track is None:
        connection.send_error(message_id, ERR_NOT_FOUND, "Track not found")
        return None
    if not await _require_profile_permission(
        runtime,
        connection,
        message_id,
        str(track["profile_id"]),
        permission,
    ):
        return None
    return track


def _can_access_operation(connection: ActiveConnection, owner_user_id: str | None) -> bool:
    """Keep user operations private; system operations are admin-only."""
    if owner_user_id is None:
        return connection.user.is_admin
    return owner_user_id == connection.user.id


async def _authorized_session(
    runtime: LockLearnRuntime,
    connection: ActiveConnection,
    message_id: int,
    session_id: str,
    permission: ProfilePermission,
) -> dict[str, Any] | None:
    """Recheck Profile ACL for every persistent-session read or mutation."""
    state = await runtime.sessions.async_get(session_id)
    if state is None:
        connection.send_error(message_id, ERR_NOT_FOUND, "Session not found")
        return None
    if not await _require_profile_permission(
        runtime,
        connection,
        message_id,
        str(state["profile_id"]),
        permission,
    ):
        return None
    return state


@websocket_api.websocket_command({vol.Required("type"): "locklearn/bootstrap"})
@websocket_api.async_response
async def ws_bootstrap(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the minimal protocol handshake without private application data."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    personal_profile: dict[str, Any] | None = None
    entries = hass.config_entries.async_entries(DOMAIN)
    create_personal = bool(entries and entries[0].data.get(CONF_CREATE_PERSONAL_PROFILE, False))
    if create_personal:
        try:
            personal_profile = await runtime.profiles.async_ensure_personal_profile(
                ha_user_id=connection.user.id,
                name=connection.user.name or "Personal",
                timezone=hass.config.time_zone,
            )
        except ProfileValidationError as err:
            connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
            return
    connection.send_result(
        msg["id"],
        {
            "frontend_protocol": FRONTEND_PROTOCOL_VERSION,
            "backend_version": INTEGRATION_VERSION,
            "panel_path": f"/{PANEL_URL_PATH}",
            "authenticated_user_id": connection.user.id,
            "is_admin": connection.user.is_admin,
            "personal_profile": personal_profile,
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/profiles/list",
        vol.Optional("limit", default=_DEFAULT_PAGE_LIMIT): vol.All(
            int, vol.Range(min=1, max=_MAX_PAGE_LIMIT)
        ),
        vol.Optional("cursor"): str,
    }
)
@websocket_api.async_response
async def ws_profiles_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profiles = await runtime.acl.async_list_visible_profiles(connection.user.id)
    try:
        result = _paginate(profiles, limit=msg["limit"], cursor=msg.get("cursor"))
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/profiles/create",
        vol.Required("name"): str,
        vol.Optional("preset", default="standard"): vol.In(
            ("child", "standard", "intensive", "custom")
        ),
        vol.Optional("timezone"): str,
    }
)
@websocket_api.async_response
async def ws_profiles_create(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    try:
        profile = await runtime.profiles.async_create_profile(
            name=msg["name"],
            preset=msg["preset"],
            timezone=msg.get("timezone", hass.config.time_zone),
            owner_ha_user_ids=(connection.user.id,),
        )
    except ProfileValidationError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    profile["role"] = ProfileRole.OWNER.value
    await runtime.scheduler_ha.async_refresh()
    connection.send_result(msg["id"], profile)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/profiles/update",
        vol.Required("profile_id"): str,
        vol.Optional("name"): str,
        vol.Optional("timezone"): str,
        vol.Optional("status"): vol.In(("active", "archived")),
        vol.Optional("settings_patch"): dict,
    }
)
@websocket_api.async_response
async def ws_profiles_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.EDIT_PROFILE,
    ):
        return
    try:
        profile = await runtime.profiles.async_update_profile(
            profile_id=profile_id,
            name=msg.get("name"),
            timezone=msg.get("timezone"),
            status=msg.get("status"),
            settings_patch=msg.get("settings_patch"),
        )
    except ProfileValidationError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    profile["role"] = await runtime.storage.repositories.profiles.async_get_role(
        profile_id, connection.user.id
    )
    await runtime.scheduler_ha.async_refresh()
    connection.send_result(msg["id"], profile)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/profiles/delete",
        vol.Required("profile_id"): str,
        vol.Optional("action", default="archive"): vol.In(("archive", "delete_permanently")),
        vol.Optional("confirmation"): str,
    }
)
@websocket_api.async_response
async def ws_profiles_delete(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Archive by default; permanent deletion requires owner ACL + strong confirmation."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.DELETE,
    ):
        return

    action = msg["action"]
    try:
        if action == "archive":
            changed = await runtime.profiles.async_archive_profile(profile_id)
        else:
            changed = await runtime.profiles.async_delete_profile(
                profile_id,
                confirmation=msg.get("confirmation", ""),
            )
    except ProfileValidationError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return

    if not changed:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Profile not found")
        return
    await runtime.scheduler_ha.async_refresh()
    connection.send_result(
        msg["id"],
        {"profile_id": profile_id, "action": action},
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/profiles/export",
        vol.Required("profile_id"): str,
        vol.Optional("include_reviews", default=True): bool,
        vol.Optional("include_sessions", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_profiles_export(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Start an owner-only private Profile export operation."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.MANAGE_ACL,
    ):
        return
    owner_user_id = connection.user.id

    async def worker(context: OperationContext) -> None:
        await context.async_update("collecting", 0.1)
        context.raise_if_cancelled()
        transfer = await runtime.profile_transfers.async_create_export(
            profile_id=profile_id,
            owner_user_id=owner_user_id,
            include_reviews=msg["include_reviews"],
            include_sessions=msg["include_sessions"],
        )
        context.raise_if_cancelled()
        await context.async_set_result(
            {
                "download_url": f"/api/locklearn/profile-export/{transfer.token}",
                "expires_at_utc": transfer.expires_at.isoformat(),
                "filename": transfer.filename,
                "one_time": True,
            }
        )

    operation_id = runtime.operations.start(
        "profile_export",
        worker,
        cancellable=True,
        owner_user_id=owner_user_id,
    )
    connection.send_result(msg["id"], {"operation_id": operation_id})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/profiles/import_dry_run",
        vol.Required("upload_token"): str,
    }
)
@websocket_api.async_response
async def ws_profiles_import_dry_run(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Validate a private uploaded archive and return its mapping plan."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    try:
        dry_run = await runtime.profile_transfers.async_dry_run_import(
            upload_token=msg["upload_token"],
            owner_user_id=connection.user.id,
        )
    except ProfileTransferError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], dry_run.as_dict())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/profiles/import_apply",
        vol.Required("upload_token"): str,
        vol.Optional("name_override"): str,
        vol.Optional("activate", default=False): bool,
        vol.Optional("wait", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_profiles_import_apply(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Create a new Profile from an uploaded archive: archived, unless asked active.

    ``wait`` answers with the result, for clients that cannot follow an operation.
    """
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    owner_user_id = connection.user.id
    if (
        await runtime.profile_transfers.store.async_resolve_import(
            msg["upload_token"],
            owner_user_id,
        )
        is None
    ):
        connection.send_error(
            msg["id"],
            ERR_INVALID_REQUEST,
            "profile import upload is unavailable or expired",
        )
        return

    async def worker(context: OperationContext) -> None:
        await context.async_update("validating", 0.1)
        context.raise_if_cancelled()
        result = await runtime.profile_transfers.async_apply_import(
            upload_token=msg["upload_token"],
            owner_user_id=owner_user_id,
            name_override=msg.get("name_override"),
            activate=msg["activate"],
        )
        context.raise_if_cancelled()
        await runtime.scheduler_ha.async_refresh()
        await context.async_set_result(result)

    if msg["wait"]:
        try:
            result = await runtime.profile_transfers.async_apply_import(
                upload_token=msg["upload_token"],
                owner_user_id=owner_user_id,
                name_override=msg.get("name_override"),
                activate=msg["activate"],
            )
        except ProfileTransferError as err:
            connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
            return
        await runtime.scheduler_ha.async_refresh()
        connection.send_result(msg["id"], result)
        return

    operation_id = runtime.operations.start(
        "profile_import",
        worker,
        cancellable=True,
        owner_user_id=owner_user_id,
    )
    connection.send_result(msg["id"], {"operation_id": operation_id})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/profiles/share",
        vol.Required("profile_id"): str,
        vol.Required("target_user_id"): str,
        vol.Optional("role", default="viewer"): vol.In(("owner", "editor", "viewer")),
        vol.Optional("remove", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_profiles_share(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.MANAGE_ACL,
    ):
        return
    target_user = await hass.auth.async_get_user(msg["target_user_id"])
    if target_user is None:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, "Home Assistant user not found")
        return
    try:
        if msg["remove"]:
            removed = await runtime.acl.async_remove_member(
                actor_ha_user_id=connection.user.id,
                profile_id=profile_id,
                target_ha_user_id=target_user.id,
            )
            connection.send_result(msg["id"], {"removed": removed})
        else:
            await runtime.acl.async_set_member_role(
                actor_ha_user_id=connection.user.id,
                profile_id=profile_id,
                target_ha_user_id=target_user.id,
                role=msg["role"],
            )
            connection.send_result(
                msg["id"],
                {"ha_user_id": target_user.id, "role": msg["role"]},
            )
    except LastOwnerError:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, "Profile must keep an owner")


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/profiles/members",
        vol.Required("profile_id"): str,
    }
)
@websocket_api.async_response
async def ws_profiles_members(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """List visible Profile members with friendly HA user names."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        msg["profile_id"],
        ProfilePermission.MANAGE_ACL,
    ):
        return
    members = await runtime.storage.repositories.profiles.async_list_members(msg["profile_id"])
    result: list[dict[str, str]] = []
    for member in members:
        user = await hass.auth.async_get_user(member["ha_user_id"])
        result.append(
            {
                **member,
                "name": member["ha_user_id"]
                if user is None
                else (user.name or member["ha_user_id"]),
            }
        )
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/profiles/share_targets",
        vol.Required("profile_id"): str,
    }
)
@websocket_api.async_response
async def ws_profiles_share_targets(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """List active HA users available to an owner for explicit sharing."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        msg["profile_id"],
        ProfilePermission.MANAGE_ACL,
    ):
        return
    users = await hass.auth.async_get_users()
    connection.send_result(
        msg["id"],
        [{"ha_user_id": user.id, "name": user.name or user.id} for user in users if user.is_active],
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/tracks/list",
        vol.Required("profile_id"): str,
        vol.Optional("limit", default=_DEFAULT_PAGE_LIMIT): vol.All(
            int, vol.Range(min=1, max=_MAX_PAGE_LIMIT)
        ),
        vol.Optional("cursor"): str,
    }
)
@websocket_api.async_response
async def ws_tracks_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.READ,
    ):
        return
    tracks = await runtime.storage.repositories.tracks.async_list_for_profile(profile_id)
    configured_tracks = [await _with_track_management(runtime, track) for track in tracks]
    try:
        result = _paginate(
            configured_tracks,
            limit=msg["limit"],
            cursor=msg.get("cursor"),
        )
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/targets/discover",
        vol.Required("profile_id"): str,
        vol.Optional("limit", default=_DEFAULT_PAGE_LIMIT): vol.All(
            int, vol.Range(min=1, max=_MAX_PAGE_LIMIT)
        ),
        vol.Optional("cursor"): str,
    }
)
@websocket_api.async_response
async def ws_targets_discover(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """List mobile_app Device Registry candidates without guessing capabilities."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.EDIT_PROFILE,
    ):
        return

    configured = await runtime.storage.repositories.notification_targets.async_list_for_profile(
        profile_id,
        enabled_only=False,
    )
    configured_by_device = {
        str(target["device_registry_id"]): str(target["target_id"]) for target in configured
    }
    candidates: list[dict[str, Any]] = []
    registry = dr.async_get(hass)
    # Home Assistant 2025.2 exposes registry.devices as a mapping-like object
    # whose iteration yields IDs, while newer releases type it as a collection
    # of DeviceEntry objects. Normalize both supported shapes at this boundary.
    for raw_device in cast(Any, registry.devices):
        device_registry_id = raw_device if isinstance(raw_device, str) else raw_device.id
        resolved = await _mobile_app_candidate(hass, device_registry_id)
        if resolved is None:
            continue
        candidate, _service = resolved
        candidate["configured_target_id"] = configured_by_device.get(device_registry_id)
        candidates.append(candidate)
    candidates.sort(
        key=lambda item: (
            str(item["friendly_name"]).casefold(),
            str(item["device_registry_id"]),
        )
    )
    try:
        result = _paginate(candidates, limit=msg["limit"], cursor=msg.get("cursor"))
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/targets/create",
        vol.Required("profile_id"): str,
        vol.Required("device_registry_id"): str,
        vol.Optional("friendly_name"): str,
        vol.Optional("capabilities"): _TARGET_CAPABILITIES_SCHEMA,
        vol.Optional("shared_device", default=False): bool,
        vol.Optional("lockscreen_visibility", default="private"): vol.In(
            ("public", "private", "secret")
        ),
        vol.Optional("enabled", default=True): bool,
        vol.Optional("minimum_gap_seconds"): vol.Any(None, vol.All(int, vol.Range(min=0))),
        vol.Optional("maximum_notifications_per_hour"): vol.Any(
            None, vol.All(int, vol.Range(min=1))
        ),
        vol.Optional("daily_push_budget"): vol.Any(None, vol.All(int, vol.Range(min=0))),
    }
)
@websocket_api.async_response
async def ws_targets_create(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Create one stable Profile target from a real Companion Device Registry entry."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.EDIT_PROFILE,
    ):
        return

    device_registry_id = msg["device_registry_id"].strip()
    resolved = await _mobile_app_candidate(hass, device_registry_id)
    if resolved is None:
        connection.send_error(
            msg["id"],
            ERR_INVALID_REQUEST,
            "Device is not an enabled Home Assistant Companion mobile_app target",
        )
        return
    candidate, resolved_service = resolved

    configured = await runtime.storage.repositories.notification_targets.async_list_for_profile(
        profile_id,
        enabled_only=False,
    )
    if any(str(target["device_registry_id"]) == device_registry_id for target in configured):
        connection.send_error(
            msg["id"],
            ERR_INVALID_REQUEST,
            "Companion device is already configured for this Profile",
        )
        return

    friendly_name = str(msg.get("friendly_name", candidate["friendly_name"])).strip()
    if not friendly_name:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, "friendly_name must not be empty")
        return

    now = datetime.now(UTC).isoformat()
    target = NotificationTargetRecord(
        target_id=str(uuid4()),
        profile_id=profile_id,
        device_registry_id=device_registry_id,
        platform=str(candidate["platform"]),
        friendly_name=friendly_name,
        capabilities=dict(msg.get("capabilities") or {}),
        last_resolved_notify_service=resolved_service,
        shared_device=msg["shared_device"],
        lockscreen_visibility=msg["lockscreen_visibility"],
        enabled=msg["enabled"],
        minimum_gap_seconds=msg.get("minimum_gap_seconds"),
        maximum_notifications_per_hour=msg.get("maximum_notifications_per_hour"),
        daily_push_budget=msg.get("daily_push_budget"),
        created_at_utc=now,
        updated_at_utc=now,
    )
    try:
        await runtime.storage.repositories.notification_targets.async_insert(target)
    except StateRepositoryError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return

    created = await runtime.storage.repositories.notification_targets.async_get(target.target_id)
    if created is None:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Notification target not found")
        return
    await runtime.scheduler_ha.async_refresh()
    connection.send_result(msg["id"], _notification_target_payload(created))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/targets/update",
        vol.Required("profile_id"): str,
        vol.Required("target_id"): str,
        vol.Optional("friendly_name"): str,
        vol.Optional("capabilities"): _TARGET_CAPABILITIES_SCHEMA,
        vol.Optional("shared_device"): bool,
        vol.Optional("lockscreen_visibility"): vol.In(("public", "private", "secret")),
        vol.Optional("enabled"): bool,
        vol.Optional("minimum_gap_seconds"): vol.Any(None, vol.All(int, vol.Range(min=0))),
        vol.Optional("maximum_notifications_per_hour"): vol.Any(
            None, vol.All(int, vol.Range(min=1))
        ),
        vol.Optional("daily_push_budget"): vol.Any(None, vol.All(int, vol.Range(min=0))),
    }
)
@websocket_api.async_response
async def ws_targets_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Update mutable target configuration while preserving stable device identity."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.EDIT_PROFILE,
    ):
        return

    existing = await runtime.storage.repositories.notification_targets.async_get(msg["target_id"])
    if existing is None or str(existing["profile_id"]) != profile_id:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Notification target not found")
        return

    friendly_name = (
        str(msg["friendly_name"]).strip()
        if "friendly_name" in msg
        else str(existing["friendly_name"])
    )
    if not friendly_name:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, "friendly_name must not be empty")
        return

    def selected(name: str) -> Any:
        return msg[name] if name in msg else existing[name]

    updated_record = NotificationTargetRecord(
        target_id=str(existing["target_id"]),
        profile_id=profile_id,
        device_registry_id=str(existing["device_registry_id"]),
        platform=str(existing["platform"]),
        friendly_name=friendly_name,
        capabilities=(
            dict(msg["capabilities"])
            if "capabilities" in msg
            else dict(existing.get("capabilities") or {})
        ),
        last_resolved_notify_service=(
            None
            if existing["last_resolved_notify_service"] is None
            else str(existing["last_resolved_notify_service"])
        ),
        shared_device=bool(selected("shared_device")),
        lockscreen_visibility=str(selected("lockscreen_visibility")),
        enabled=bool(selected("enabled")),
        minimum_gap_seconds=selected("minimum_gap_seconds"),
        maximum_notifications_per_hour=selected("maximum_notifications_per_hour"),
        daily_push_budget=selected("daily_push_budget"),
        adaptive_backoff=dict(existing.get("adaptive_backoff") or {}),
        created_at_utc=str(existing["created_at_utc"]),
        updated_at_utc=datetime.now(UTC).isoformat(),
    )
    if not await runtime.storage.repositories.notification_targets.async_update(updated_record):
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Notification target not found")
        return

    updated = await runtime.storage.repositories.notification_targets.async_get(msg["target_id"])
    if updated is None:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Notification target not found")
        return
    await runtime.scheduler_ha.async_refresh()
    connection.send_result(msg["id"], _notification_target_payload(updated))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/targets/test",
        vol.Required("profile_id"): str,
        vol.Required("target_id"): str,
    }
)
@websocket_api.async_response
async def ws_targets_test(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Send a privacy-minimal test notification to one configured target."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.EDIT_PROFILE,
    ):
        return

    target = await runtime.storage.repositories.notification_targets.async_get(msg["target_id"])
    if target is None or str(target["profile_id"]) != profile_id:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Notification target not found")
        return
    try:
        route = await runtime.notification_delivery.async_send(
            RenderedNotification(
                profile_id=profile_id,
                target_id=msg["target_id"],
                tag=f"locklearn-test-{msg['target_id']}",
                stage="test",
                mode=NotificationRenderMode.DIRECT_EXPOSURE,
                title="LockLearn",
                message="Notification test successful.",
                data={},
                pedagogical_signal="none",
            )
        )
    except (NotificationDeliveryError, TargetUnavailableError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(
        msg["id"],
        {
            "target_id": msg["target_id"],
            "service": route.service,
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/targets/list",
        vol.Required("profile_id"): str,
        vol.Optional("limit", default=_DEFAULT_PAGE_LIMIT): vol.All(
            int, vol.Range(min=1, max=_MAX_PAGE_LIMIT)
        ),
        vol.Optional("cursor"): str,
    }
)
@websocket_api.async_response
async def ws_targets_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """List privacy-minimal enabled notification targets for Track editing."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.EDIT_TRACK,
    ):
        return
    raw_targets = await runtime.storage.repositories.notification_targets.async_list_for_profile(
        profile_id
    )
    targets = [_notification_target_payload(target) for target in raw_targets]
    try:
        result = _paginate(targets, limit=msg["limit"], cursor=msg.get("cursor"))
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/tracks/create",
        vol.Required("profile_id"): str,
        vol.Required("name"): str,
        vol.Required("pack_version_id"): str,
        vol.Required("source_language"): str,
        vol.Optional("target_language", default=None): vol.Any(str, None),
        vol.Optional("priority", default=1): vol.All(int, vol.Range(min=1)),
        vol.Optional("content_weights"): dict,
        vol.Optional("explicit_card_keys"): [str],
        vol.Optional("scheduler_settings"): dict,
    }
)
@websocket_api.async_response
async def ws_tracks_create(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.EDIT_TRACK,
    ):
        return
    try:
        track = await runtime.tracks.async_create_track(
            profile_id=profile_id,
            name=msg["name"],
            pack_version_id=msg["pack_version_id"],
            source_language=msg["source_language"],
            target_language=msg["target_language"],
            priority=msg["priority"],
            content_weights=msg.get("content_weights"),
            explicit_card_keys=(
                None if "explicit_card_keys" not in msg else tuple(msg["explicit_card_keys"])
            ),
            scheduler_settings=msg.get("scheduler_settings"),
        )
    except ContentReferenceError as err:
        connection.send_error(msg["id"], ERR_DATASET_UNAVAILABLE, str(err))
        return
    except TrackValidationError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(
        msg["id"],
        await _with_track_management(runtime, track),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/tracks/update",
        vol.Required("track_id"): str,
        vol.Optional("name"): str,
        vol.Optional("source_language"): str,
        vol.Optional("target_language"): str,
        vol.Optional("status"): vol.In(("active", "paused", "archived")),
        vol.Optional("priority"): vol.All(int, vol.Range(min=1)),
        vol.Optional("content_weights"): dict,
        vol.Optional("explicit_card_keys"): [str],
        vol.Optional("scheduler_settings"): dict,
    }
)
@websocket_api.async_response
async def ws_tracks_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _require_track_permission(
            runtime,
            connection,
            msg["id"],
            msg["track_id"],
            ProfilePermission.EDIT_TRACK,
        )
        is None
    ):
        return
    try:
        track = await runtime.tracks.async_update_track(
            track_id=msg["track_id"],
            name=msg.get("name"),
            source_language=msg.get("source_language"),
            target_language=msg.get("target_language"),
            status=msg.get("status"),
            priority=msg.get("priority"),
            content_weights=msg.get("content_weights"),
            explicit_card_keys=(
                None if "explicit_card_keys" not in msg else tuple(msg["explicit_card_keys"])
            ),
            scheduler_settings=msg.get("scheduler_settings"),
        )
    except TrackValidationError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(
        msg["id"],
        await _with_track_management(runtime, track),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/tracks/delete",
        vol.Required("track_id"): str,
    }
)
@websocket_api.async_response
async def ws_tracks_delete(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _require_track_permission(
            runtime,
            connection,
            msg["id"],
            msg["track_id"],
            ProfilePermission.EDIT_TRACK,
        )
        is None
    ):
        return
    if not await runtime.tracks.async_delete_track(msg["track_id"]):
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Track not found")
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/tracks/integrate_pack_update",
        vol.Required("track_id"): str,
        vol.Required("pack_version_id"): str,
    }
)
@websocket_api.async_response
async def ws_tracks_integrate_pack_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _require_track_permission(
            runtime,
            connection,
            msg["id"],
            msg["track_id"],
            ProfilePermission.EDIT_TRACK,
        )
        is None
    ):
        return
    try:
        diff = await runtime.tracks.async_integrate_pack_update(
            track_id=msg["track_id"],
            target_pack_version_id=msg["pack_version_id"],
        )
    except ContentReferenceError as err:
        connection.send_error(msg["id"], ERR_DATASET_UNAVAILABLE, str(err))
        return
    except TrackValidationError as err:
        code = (
            ERR_PACK_VERSION_MISMATCH
            if "same Pack" in str(err) or "already integrated" in str(err)
            else ERR_INVALID_REQUEST
        )
        connection.send_error(msg["id"], code, str(err))
        return
    connection.send_result(
        msg["id"],
        {
            "from_pack_version_id": diff.from_pack_version_id,
            "to_pack_version_id": diff.to_pack_version_id,
            "added_learning_item_ids": list(diff.added_learning_item_ids),
            "removed_learning_item_ids": list(diff.removed_learning_item_ids),
            "changed_learning_item_ids": list(diff.changed_learning_item_ids),
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/tracks/preview_pack_update",
        vol.Required("track_id"): str,
        vol.Required("pack_version_id"): str,
    }
)
@websocket_api.async_response
async def ws_tracks_preview_pack_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Preview a pinned PackVersion update without mutating the Track."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _require_track_permission(
            runtime,
            connection,
            msg["id"],
            msg["track_id"],
            ProfilePermission.EDIT_TRACK,
        )
        is None
    ):
        return
    try:
        diff = await runtime.tracks.async_preview_pack_update(
            track_id=msg["track_id"],
            target_pack_version_id=msg["pack_version_id"],
        )
    except ContentReferenceError as err:
        connection.send_error(msg["id"], ERR_DATASET_UNAVAILABLE, str(err))
        return
    except TrackValidationError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(
        msg["id"],
        {
            "from_pack_version_id": diff.from_pack_version_id,
            "to_pack_version_id": diff.to_pack_version_id,
            "added_learning_item_ids": list(diff.added_learning_item_ids),
            "removed_learning_item_ids": list(diff.removed_learning_item_ids),
            "changed_learning_item_ids": list(diff.changed_learning_item_ids),
        },
    )


def _learning_plan_from_message(msg: dict[str, Any]) -> LearningPlan:
    raw_target_date = msg.get("target_date")
    return LearningPlan(
        max_new_per_day_cards=msg["max_new_per_day_cards"],
        max_reviews_per_day_cards=msg["max_reviews_per_day_cards"],
        max_notification_new_teasers=msg["max_notification_new_teasers"],
        target_date=None if raw_target_date is None else date.fromisoformat(raw_target_date),
        target_coverage=msg["target_coverage"],
        target_retention=msg["target_retention"],
    )


def _forecast_payload(forecast: Any) -> dict[str, Any]:
    return {
        "selected_cards": forecast.selected_cards,
        "introduced_cards": forecast.introduced_cards,
        "target_cards": forecast.target_cards,
        "remaining_target_cards": forecast.remaining_target_cards,
        "required_new_per_day": forecast.required_new_per_day,
        "planned_new_per_day": forecast.planned_new_per_day,
        "reviews_per_day_in_3_weeks": forecast.reviews_per_day_in_3_weeks,
        "reviews_per_day_in_3_months": forecast.reviews_per_day_in_3_months,
        "due_now": forecast.due_now,
        "notification_deliverable_in_3_weeks": forecast.notification_deliverable_in_3_weeks,
        "active_session_cards_in_3_weeks": forecast.active_session_cards_in_3_weeks,
        "notification_deliverable_in_3_months": forecast.notification_deliverable_in_3_months,
        "active_session_cards_in_3_months": forecast.active_session_cards_in_3_months,
        "target_date_feasible": forecast.target_date_feasible,
        "review_capacity_feasible_in_3_weeks": forecast.review_capacity_feasible_in_3_weeks,
        "review_capacity_feasible_in_3_months": forecast.review_capacity_feasible_in_3_months,
        "warnings": list(forecast.warnings),
        "assumptions": list(forecast.assumptions),
    }


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/tracks/plan_preview",
        vol.Required("track_id"): str,
        vol.Required("max_new_per_day_cards"): vol.All(int, vol.Range(min=0)),
        vol.Required("max_reviews_per_day_cards"): vol.All(int, vol.Range(min=1)),
        vol.Required("max_notification_new_teasers"): vol.All(int, vol.Range(min=0)),
        vol.Optional("target_date"): vol.Any(str, None),
        vol.Required("target_coverage"): vol.All(vol.Coerce(float), vol.Range(min=0.01, max=1.0)),
        vol.Required("target_retention"): vol.All(vol.Coerce(float), vol.Range(min=0.01, max=1.0)),
    }
)
@websocket_api.async_response
async def ws_tracks_plan_preview(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Preview Track workload before persisting quotas or a target."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _require_track_permission(
            runtime,
            connection,
            msg["id"],
            msg["track_id"],
            ProfilePermission.EDIT_TRACK,
        )
        is None
    ):
        return
    try:
        forecast = await runtime.planning.async_preview_plan(
            track_id=msg["track_id"],
            plan=_learning_plan_from_message(msg),
        )
    except (LearningPlanValidationError, ValueError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], _forecast_payload(forecast))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/tracks/plan_set",
        vol.Required("track_id"): str,
        vol.Required("max_new_per_day_cards"): vol.All(int, vol.Range(min=0)),
        vol.Required("max_reviews_per_day_cards"): vol.All(int, vol.Range(min=1)),
        vol.Required("max_notification_new_teasers"): vol.All(int, vol.Range(min=0)),
        vol.Optional("target_date"): vol.Any(str, None),
        vol.Required("target_coverage"): vol.All(vol.Coerce(float), vol.Range(min=0.01, max=1.0)),
        vol.Required("target_retention"): vol.All(vol.Coerce(float), vol.Range(min=0.01, max=1.0)),
    }
)
@websocket_api.async_response
async def ws_tracks_plan_set(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Persist a Track learning plan after explicit user confirmation."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _require_track_permission(
            runtime,
            connection,
            msg["id"],
            msg["track_id"],
            ProfilePermission.EDIT_TRACK,
        )
        is None
    ):
        return
    try:
        forecast = await runtime.planning.async_set_plan(
            track_id=msg["track_id"],
            plan=_learning_plan_from_message(msg),
        )
    except (LearningPlanValidationError, ValueError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    await runtime.scheduler_ha.async_refresh()
    connection.send_result(msg["id"], _forecast_payload(forecast))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/packs/list",
        vol.Optional("limit", default=_DEFAULT_PAGE_LIMIT): vol.All(
            int, vol.Range(min=1, max=_MAX_PAGE_LIMIT)
        ),
        vol.Optional("cursor"): str,
    }
)
@websocket_api.async_response
async def ws_packs_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    items = await runtime.storage.async_pack_inventory()
    try:
        result = _paginate(items, limit=msg["limit"], cursor=msg.get("cursor"))
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/datasets/list",
        vol.Optional("limit", default=_DEFAULT_PAGE_LIMIT): vol.All(
            int, vol.Range(min=1, max=_MAX_PAGE_LIMIT)
        ),
        vol.Optional("cursor"): str,
    }
)
@websocket_api.async_response
async def ws_datasets_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    items = await _dataset_statuses_payload(runtime)
    try:
        result = _paginate(items, limit=msg["limit"], cursor=msg.get("cursor"))
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    # Data shipped with the integration, outside the signed content (ADR-0064, ADR-0066).
    strokes = [runtime.strokes.source] if runtime.strokes.source else []
    result["bundled_sources"] = [*strokes, PICTOGRAM_SOURCE]
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/datasets/attributions",
        vol.Required("dataset_id"): str,
        vol.Required("source_id"): str,
        vol.Optional("limit", default=_DEFAULT_PAGE_LIMIT): vol.All(
            int, vol.Range(min=1, max=_MAX_PAGE_LIMIT)
        ),
        vol.Optional("cursor"): str,
    }
)
@websocket_api.async_response
async def ws_datasets_attributions(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return bounded public attribution details from the active content generation."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    try:
        offset = 0 if msg.get("cursor") is None else int(msg["cursor"])
        if offset < 0:
            raise ValueError
    except ValueError:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, "invalid cursor")
        return
    items, has_more = await runtime.storage.async_dataset_attributions(
        msg["dataset_id"],
        msg["source_id"],
        limit=msg["limit"],
        offset=offset,
    )
    connection.send_result(
        msg["id"],
        {
            "items": items,
            "cursor": str(offset + len(items)) if has_more else None,
        },
    )


@websocket_api.websocket_command({vol.Required("type"): "locklearn/datasets/refresh"})
@websocket_api.async_response
async def ws_datasets_refresh(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Refresh official release discovery; global network mutations are admin-only."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None or not _require_admin(connection, msg["id"]):
        return
    await runtime.datasets.async_refresh()
    connection.send_result(msg["id"], {"items": await _dataset_statuses_payload(runtime)})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/datasets/install",
        vol.Required("dataset_id"): str,
        vol.Optional("version"): str,
    }
)
@websocket_api.async_response
async def ws_datasets_install(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Install one verified official dataset release for an HA administrator."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None or not _require_admin(connection, msg["id"]):
        return
    try:
        result = await runtime.datasets.async_install(
            msg["dataset_id"],
            version=msg.get("version"),
        )
    except DatasetManagerError as err:
        connection.send_error(msg["id"], ERR_DATASET_UNAVAILABLE, str(err))
        return
    connection.send_result(
        msg["id"],
        {
            "dataset_id": result.dataset_id,
            "version": result.version,
            "generation_id": result.generation_id,
            "previous_generation_id": result.previous_generation_id,
            "statuses": await _dataset_statuses_payload(runtime),
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/content/report",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("card_key"): str,
        vol.Required("learning_item_id"): str,
        vol.Required("prompt_facet_id"): str,
        vol.Required("answer_facet_id"): str,
        vol.Required("submitted_text"): str,
        vol.Optional("normalized_submission"): vol.Any(str, None),
        vol.Required("grading_policy_kind"): vol.In(("exact", "any_of", "fuzzy_normalized")),
        vol.Required("grading_policy_version"): vol.All(int, vol.Range(min=1)),
        vol.Required("normalization_version"): vol.All(int, vol.Range(min=1)),
    }
)
@websocket_api.async_response
async def ws_content_report(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Report a plausible free-text answer that should be accepted."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.ANSWER,
    ):
        return

    track = await runtime.storage.repositories.tracks.async_get(msg["track_id"])
    if track is None or str(track["profile_id"]) != profile_id:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Track not found")
        return

    grade = FreeTextGradingResult(
        outcome=GradingOutcome.UNRECOGNIZED,
        submitted_text=msg["submitted_text"],
        normalized_submission=msg.get("normalized_submission"),
        matched_answer=None,
        grading_policy_kind=GradingPolicyKind(msg["grading_policy_kind"]),
        grading_policy_version=msg["grading_policy_version"],
        normalization_version=msg["normalization_version"],
        reportable=True,
        reason="user_claimed_should_be_accepted",
    )
    try:
        receipt = await runtime.content_reports.async_report_should_be_accepted(
            actor_user_id=connection.user.id,
            profile_id=profile_id,
            track_id=msg["track_id"],
            card=CardReference(
                card_key=msg["card_key"],
                learning_item_id=msg["learning_item_id"],
                prompt_facet_id=msg["prompt_facet_id"],
                answer_facet_id=msg["answer_facet_id"],
            ),
            grade=grade,
            dataset_generation=runtime.storage.content_generations.active_metadata.generation_id,
        )
    except (ContentReportError, ContentReferenceError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(
        msg["id"],
        {
            "report_id": receipt.report_id,
            "grading_result": receipt.grading_result,
            "srs_penalized": receipt.srs_penalized,
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/content/report_question",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("card_key"): str,
        vol.Required("learning_item_id"): str,
        vol.Required("prompt_facet_id"): str,
        vol.Required("answer_facet_id"): str,
        vol.Optional("reason", default="user_reported_question"): str,
        vol.Optional("message"): vol.All(str, vol.Length(max=1000)),
    }
)
@websocket_api.async_response
async def ws_content_report_question(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Report a question/content issue without fabricating an SRS result."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.ANSWER,
    ):
        return
    try:
        receipt = await runtime.content_reports.async_report_question(
            actor_user_id=connection.user.id,
            profile_id=profile_id,
            track_id=msg["track_id"],
            card=CardReference(
                card_key=msg["card_key"],
                learning_item_id=msg["learning_item_id"],
                prompt_facet_id=msg["prompt_facet_id"],
                answer_facet_id=msg["answer_facet_id"],
            ),
            dataset_generation=runtime.storage.content_generations.active_metadata.generation_id,
            reason=msg["reason"],
            message=msg.get("message"),
        )
    except (ContentReportError, ContentReferenceError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(
        msg["id"],
        {"report_id": receipt.report_id, "srs_penalized": receipt.srs_penalized},
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/progress/set_user_state",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("card_key"): str,
        vol.Required("user_state"): vol.In(("active", "suspended", "buried")),
        vol.Optional("suspend_until_utc"): vol.Any(str, None),
    }
)
@websocket_api.async_response
async def ws_progress_set_user_state(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Set user-owned card state without fabricating a ReviewEvent."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.MANAGE_PROGRESS,
    ):
        return
    track = await runtime.storage.repositories.tracks.async_get(msg["track_id"])
    if track is None or str(track["profile_id"]) != profile_id:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Track not found")
        return
    try:
        result = await runtime.progress_state.async_set_user_state(
            actor_user_id=connection.user.id,
            profile_id=profile_id,
            track_id=msg["track_id"],
            card_key=msg["card_key"],
            user_state=msg["user_state"],
            suspend_until_utc=msg.get("suspend_until_utc"),
        )
    except (ProgressUserStateError, ContentReferenceError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/cards/concerned/list",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("filter"): vol.In(
            (
                "known_pending",
                "suspended",
                "buried",
                "prerequisite_support",
                "current_waiting_context",
            )
        ),
        vol.Optional("mode", default="learn"): vol.In(("learn", "quiz")),
    }
)
@websocket_api.async_response
async def ws_cards_concerned_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return a bounded prompt-only view of cards relevant to the current wait."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    track_id = msg["track_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.READ,
    ):
        return
    track = await runtime.storage.repositories.tracks.async_get(track_id)
    if track is None or str(track["profile_id"]) != profile_id:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Track not found")
        return

    rows = await runtime.storage.repositories.tracks.async_session_candidates(
        profile_id=profile_id,
        track_id=track_id,
    )
    selected_keys: set[str] = set()
    filter_name = msg["filter"]
    if filter_name == "known_pending":
        selected_keys = {
            str(row["card_key"])
            for row in rows
            if str(row.get("user_state", "active")) == "known_already"
        }
    elif filter_name == "suspended":
        selected_keys = {
            str(row["card_key"])
            for row in rows
            if str(row.get("user_state", "active")) == "suspended"
        }
    elif filter_name == "buried":
        selected_keys = {
            str(row["card_key"]) for row in rows if str(row.get("user_state", "active")) == "buried"
        }
    else:
        prerequisite_keys: set[str] = set()
        blocked_keys: set[str] = set()
        now = datetime.now(UTC)
        for row in rows:
            card_key = str(row["card_key"])
            user_state = str(row.get("user_state", "active"))
            next_due = row.get("next_due_at_utc")
            if user_state in {"known_already", "suspended", "buried"}:
                blocked_keys.add(card_key)
            if isinstance(next_due, str):
                due_at = datetime.fromisoformat(next_due)
                if due_at.tzinfo is not None and due_at > now:
                    blocked_keys.add(card_key)
            try:
                decision = await runtime.selection.async_evaluate(
                    profile_id=profile_id,
                    track_id=track_id,
                    card_key=card_key,
                    learning_item_id=str(row["learning_item_id"]),
                    state=str(row["state"]),
                )
            except SelectionConstraintError:
                continue
            if decision.eligible:
                continue
            blocked_keys.add(card_key)
            for reason in decision.reasons:
                if reason.startswith("prerequisite_"):
                    parts = reason.split(":")
                    if len(parts) >= 2:
                        prerequisite_keys.add(parts[1])
        selected_keys = prerequisite_keys if filter_name == "prerequisite_support" else blocked_keys

    payload: list[dict[str, Any]] = []
    for row in rows:
        card_key = str(row["card_key"])
        if card_key not in selected_keys:
            continue
        try:
            presentation = await runtime.presentation.async_for_card(
                track_id=track_id,
                card_key=card_key,
            )
        except PresentationError:
            continue
        user_state = str(row.get("user_state", "active"))
        action: str | None = None
        if user_state == "known_already":
            action = "learn_instead"
        elif user_state in {"suspended", "buried"}:
            action = "reactivate"
        horizon = row.get("next_due_at_utc")
        if user_state == "buried" and row.get("suspend_until_utc") is not None:
            horizon = row.get("suspend_until_utc")
        payload.append(
            {
                "card_key": card_key,
                "prompt": presentation["prompt"],
                "state": str(row["state"]),
                "user_state": user_state,
                "horizon_utc": horizon,
                "action": action,
            }
        )
        if len(payload) >= 200:
            break
    connection.send_result(
        msg["id"],
        {
            "profile_id": profile_id,
            "track_id": track_id,
            "filter": filter_name,
            "cards": payload,
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/cards/learn_instead",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("card_key"): str,
    }
)
@websocket_api.async_response
async def ws_cards_learn_instead(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return one pending-known card to the new-card learning path."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        msg["profile_id"],
        ProfilePermission.MANAGE_PROGRESS,
    ):
        return
    try:
        result = await runtime.progress_state.async_learn_instead(
            profile_id=msg["profile_id"],
            track_id=msg["track_id"],
            card_key=msg["card_key"],
        )
    except ProgressUserStateError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/calibration/sample",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Optional("sample_size", default=30): vol.All(int, vol.Range(min=20, max=40)),
    }
)
@websocket_api.async_response
async def ws_calibration_sample(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return a bounded read-only initial calibration sample."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.MANAGE_PROGRESS,
    ):
        return
    track = await runtime.storage.repositories.tracks.async_get(msg["track_id"])
    if track is None or str(track["profile_id"]) != profile_id:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Track not found")
        return
    try:
        sample = await runtime.progress_state.async_calibration_sample(
            profile_id=profile_id,
            track_id=msg["track_id"],
            sample_size=msg["sample_size"],
        )
    except ProgressUserStateError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], sample.as_dict())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/stats/get",
        vol.Required("profile_id"): str,
        vol.Optional("track_id"): str,
        vol.Optional("recent_verified_limit", default=30): vol.All(int, vol.Range(min=1, max=200)),
        vol.Optional("calibration_days", default=7): vol.All(int, vol.Range(min=1, max=90)),
        vol.Optional("confusion_limit", default=10): vol.All(int, vol.Range(min=1, max=100)),
    }
)
@websocket_api.async_response
async def ws_stats_get(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return private pedagogically honest dashboard statistics."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, ProfilePermission.READ
    ):
        return
    try:
        result = await runtime.stats.async_get(
            profile_id=profile_id,
            track_id=msg.get("track_id"),
            recent_verified_limit=msg["recent_verified_limit"],
            calibration_days=msg["calibration_days"],
            confusion_limit=msg["confusion_limit"],
        )
    except StatsServiceError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/dashboard/get",
        vol.Required("profile_id"): str,
    }
)
@websocket_api.async_response
async def ws_dashboard_get(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the P5.2 Home dashboard for one visible Profile."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.READ,
    ):
        return
    try:
        result = await runtime.dashboard.async_get(profile_id=profile_id)
    except DashboardServiceError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/difficulties/list",
        vol.Required("profile_id"): str,
        vol.Optional("track_id"): str,
    }
)
@websocket_api.async_response
async def ws_difficulties_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """List profile-private leeches and remediation context."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, ProfilePermission.READ
    ):
        return
    track_id = msg.get("track_id")
    if track_id is not None:
        track = await runtime.storage.repositories.tracks.async_get(track_id)
        if track is None or str(track["profile_id"]) != profile_id:
            connection.send_error(msg["id"], ERR_NOT_FOUND, "Track not found")
            return
    items = await runtime.difficulties.async_list(
        profile_id=profile_id,
        track_id=track_id,
    )
    connection.send_result(msg["id"], {"items": list(items)})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/confusions/list",
        vol.Required("profile_id"): str,
        vol.Optional("track_id"): str,
        vol.Optional("card_key"): str,
        vol.Optional("limit", default=50): vol.All(int, vol.Range(min=1, max=200)),
    }
)
@websocket_api.async_response
async def ws_confusions_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return a profile-private confusion matrix derived from ReviewEvents."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, ProfilePermission.READ
    ):
        return
    track_id = msg.get("track_id")
    if track_id is not None:
        track = await runtime.storage.repositories.tracks.async_get(track_id)
        if track is None or str(track["profile_id"]) != profile_id:
            connection.send_error(msg["id"], ERR_NOT_FOUND, "Track not found")
            return
    items = await runtime.difficulties.async_list_confusions(
        profile_id=profile_id,
        track_id=track_id,
        card_key=msg.get("card_key"),
        limit=msg["limit"],
    )
    connection.send_result(msg["id"], {"items": list(items)})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/annotations/list",
        vol.Required("profile_id"): str,
        vol.Optional("learning_item_id"): str,
        vol.Optional("card_key"): str,
    }
)
@websocket_api.async_response
async def ws_annotations_list(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """List private/exportable annotations visible through profile ACL."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, ProfilePermission.READ
    ):
        return
    items = await runtime.difficulties.async_list_annotations(
        profile_id=profile_id,
        learning_item_id=msg.get("learning_item_id"),
        card_key=msg.get("card_key"),
    )
    connection.send_result(msg["id"], {"items": list(items)})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/annotations/create",
        vol.Required("profile_id"): str,
        vol.Required("note"): str,
        vol.Optional("learning_item_id"): str,
        vol.Optional("card_key"): str,
    }
)
@websocket_api.async_response
async def ws_annotations_create(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Create one profile-private note or mnemonic."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, ProfilePermission.MANAGE_PROGRESS
    ):
        return
    try:
        item = await runtime.difficulties.async_create_annotation(
            profile_id=profile_id,
            note=msg["note"],
            learning_item_id=msg.get("learning_item_id"),
            card_key=msg.get("card_key"),
        )
    except (DifficultyServiceError, ContentReferenceError, StateRepositoryError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], item)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/annotations/update",
        vol.Required("profile_id"): str,
        vol.Required("annotation_id"): str,
        vol.Required("note"): str,
    }
)
@websocket_api.async_response
async def ws_annotations_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Update one profile-private annotation."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, ProfilePermission.MANAGE_PROGRESS
    ):
        return
    try:
        item = await runtime.difficulties.async_update_annotation(
            profile_id=profile_id,
            annotation_id=msg["annotation_id"],
            note=msg["note"],
        )
    except (DifficultyServiceError, StateRepositoryError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], item)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/annotations/delete",
        vol.Required("profile_id"): str,
        vol.Required("annotation_id"): str,
    }
)
@websocket_api.async_response
async def ws_annotations_delete(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Delete one profile-private annotation."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, ProfilePermission.MANAGE_PROGRESS
    ):
        return
    try:
        await runtime.difficulties.async_delete_annotation(
            profile_id=profile_id,
            annotation_id=msg["annotation_id"],
        )
    except DifficultyServiceError as err:
        connection.send_error(msg["id"], ERR_NOT_FOUND, str(err))
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/leeches/reactivate",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("card_key"): str,
    }
)
@websocket_api.async_response
async def ws_leeches_reactivate(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Reactivate one leech through a canonical non-retrieval ReviewEvent."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime, connection, msg["id"], profile_id, ProfilePermission.MANAGE_PROGRESS
    ):
        return
    try:
        state = await runtime.difficulties.async_reactivate_leech(
            profile_id=profile_id,
            track_id=msg["track_id"],
            card_key=msg["card_key"],
        )
    except DifficultyServiceError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], state)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/progress/undo_last",
        vol.Required("profile_id"): str,
        vol.Optional("track_id"): str,
        vol.Optional("card_key"): str,
    }
)
@websocket_api.async_response
async def ws_progress_undo_last(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Undo the latest admissible progress mutation by compensation."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.MANAGE_PROGRESS,
    ):
        return
    try:
        result = await runtime.integrity.async_undo_last(
            actor_user_id=connection.user.id,
            profile_id=profile_id,
            track_id=msg.get("track_id"),
            card_key=msg.get("card_key"),
        )
    except IntegrityServiceError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


def _admin_integrity_scope(msg: dict[str, Any]) -> tuple[str | None, str | None]:
    profile_id = msg.get("profile_id")
    track_id = msg.get("track_id")
    if track_id is not None and profile_id is None:
        raise IntegrityServiceError("track-scoped operation requires profile_id")
    return profile_id, track_id


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/admin/rebuild_progress",
        vol.Optional("profile_id"): str,
        vol.Optional("track_id"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_admin_rebuild_progress(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Start an explicit historical-snapshot progress rebuild."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    try:
        profile_id, track_id = _admin_integrity_scope(msg)
    except IntegrityServiceError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return

    async def worker(context: Any) -> None:
        await context.async_update("rebuild_progress", 0.1)
        result = await runtime.integrity.async_rebuild_progress(
            profile_id=profile_id,
            track_id=track_id,
        )
        await context.async_set_result(result)
        await context.async_update("rebuild_progress", 0.95)

    operation_id = runtime.operations.start(
        "rebuild_progress",
        worker,
        owner_user_id=connection.user.id,
    )
    connection.send_result(msg["id"], {"operation_id": operation_id})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/admin/rebuild_stats",
        vol.Optional("profile_id"): str,
        vol.Optional("track_id"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_admin_rebuild_stats(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Start an independent stats_daily rebuild."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    try:
        profile_id, track_id = _admin_integrity_scope(msg)
    except IntegrityServiceError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return

    async def worker(context: Any) -> None:
        await context.async_update("rebuild_stats", 0.1)
        result = await runtime.integrity.async_rebuild_stats(
            profile_id=profile_id,
            track_id=track_id,
        )
        await context.async_set_result(result)
        await context.async_update("rebuild_stats", 0.95)

    operation_id = runtime.operations.start(
        "rebuild_stats",
        worker,
        owner_user_id=connection.user.id,
    )
    connection.send_result(msg["id"], {"operation_id": operation_id})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/admin/recompute_progress",
        vol.Required("policy_version"): vol.All(int, vol.Range(min=1)),
        vol.Optional("profile_id"): str,
        vol.Optional("track_id"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_admin_recompute_progress(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Start a deliberate policy-targeted progress recompute."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    try:
        profile_id, track_id = _admin_integrity_scope(msg)
    except IntegrityServiceError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return

    async def worker(context: Any) -> None:
        await context.async_update("recompute_progress", 0.05)
        report = await runtime.integrity.async_recompute_progress(
            target_policy_version=msg["policy_version"],
            profile_id=profile_id,
            track_id=track_id,
        )
        await context.async_set_result(report.as_dict())
        await context.async_update("recompute_progress", 0.95)

    operation_id = runtime.operations.start(
        "recompute_progress",
        worker,
        owner_user_id=connection.user.id,
    )
    connection.send_result(msg["id"], {"operation_id": operation_id})


@websocket_api.websocket_command({vol.Required("type"): "locklearn/admin/storage/status"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_admin_storage_status(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return privacy-safe storage health metadata to administrators."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    connection.send_result(msg["id"], await runtime.storage.async_diagnostic_status())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/session/availability",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("session_type"): str,
        vol.Optional("settings"): dict,
    }
)
@websocket_api.async_response
async def ws_session_availability(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return a privacy-safe availability explanation for one Track/session type."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.READ,
    ):
        return
    try:
        payload = await runtime.session_selection.async_availability(
            profile_id=profile_id,
            track_id=msg["track_id"],
            session_type=msg["session_type"],
            settings=msg.get("settings", {}),
        )
    except SessionSelectionError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], payload)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exam/start",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Optional("requested_cards", default=20): vol.All(int, vol.Range(min=1, max=100)),
        vol.Optional("content_types"): [str],
        vol.Optional("direction", default="any"): vol.In(("any", "forward", "reverse")),
        vol.Optional("pack_id"): str,
        vol.Optional("pack_version_id"): str,
        vol.Optional("levels"): [str],
        vol.Optional("tags"): [str],
        vol.Optional("shuffle", default=True): bool,
        vol.Optional("option_count", default=4): vol.All(int, vol.Range(min=2, max=6)),
    }
)
@websocket_api.async_response
async def ws_exam_start(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        msg["profile_id"],
        ProfilePermission.ANSWER,
    ):
        return
    try:
        result = await runtime.exams.async_start(
            profile_id=msg["profile_id"],
            track_id=msg["track_id"],
            requested_cards=msg["requested_cards"],
            content_types=msg.get("content_types"),
            direction=msg["direction"],
            pack_id=msg.get("pack_id"),
            pack_version_id=msg.get("pack_version_id"),
            levels=msg.get("levels"),
            tags=msg.get("tags"),
            shuffle=msg["shuffle"],
            option_count=msg["option_count"],
        )
    except (ExamError, QuizSessionError, SessionValidationError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exam/history",
        vol.Required("profile_id"): str,
        vol.Optional("limit", default=_DEFAULT_PAGE_LIMIT): vol.All(
            int, vol.Range(min=1, max=_MAX_PAGE_LIMIT)
        ),
        vol.Optional("cursor"): str,
    }
)
@websocket_api.async_response
async def ws_exam_history(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """List prior attempts without returning any active answer key."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        msg["profile_id"],
        ProfilePermission.READ,
    ):
        return
    try:
        result = await runtime.storage.async_list_exam_attempts(
            msg["profile_id"],
            limit=msg["limit"],
            cursor=msg.get("cursor"),
        )
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exam/answer",
        vol.Required("session_id"): str,
        vol.Required("expected_version"): vol.All(int, vol.Range(min=1)),
        vol.Required("question_id"): str,
        vol.Required("selected_answer_id"): vol.Any(str, None),
    }
)
@websocket_api.async_response
async def ws_exam_answer(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _authorized_session(
            runtime,
            connection,
            msg["id"],
            msg["session_id"],
            ProfilePermission.ANSWER,
        )
        is None
    ):
        return
    try:
        result = await runtime.exams.async_answer(
            msg["session_id"],
            msg["expected_version"],
            msg["question_id"],
            msg["selected_answer_id"],
        )
    except ExamError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    except SessionNotFoundError:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Exam session not found")
        return
    except StaleSessionError:
        connection.send_error(msg["id"], ERR_STALE_SESSION, "Exam changed on another client")
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exam/finish",
        vol.Required("session_id"): str,
        vol.Required("expected_version"): vol.All(int, vol.Range(min=1)),
    }
)
@websocket_api.async_response
async def ws_exam_finish(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _authorized_session(
            runtime,
            connection,
            msg["id"],
            msg["session_id"],
            ProfilePermission.ANSWER,
        )
        is None
    ):
        return
    try:
        result = await runtime.exams.async_finish(
            msg["session_id"],
            msg["expected_version"],
        )
    except ExamError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    except SessionNotFoundError:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Exam session not found")
        return
    except StaleSessionError:
        connection.send_error(msg["id"], ERR_STALE_SESSION, "Exam changed on another client")
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/exam/result",
        vol.Required("session_id"): str,
    }
)
@websocket_api.async_response
async def ws_exam_result(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _authorized_session(
            runtime,
            connection,
            msg["id"],
            msg["session_id"],
            ProfilePermission.READ,
        )
        is None
    ):
        return
    try:
        result = await runtime.exams.async_result(msg["session_id"])
    except ExamError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/session/start",
        vol.Required("profile_id"): str,
        vol.Optional("track_id"): str,
        vol.Optional("session_type", default="learn"): str,
        vol.Optional("strategy", default="default"): str,
        vol.Optional("settings", default={}): dict,
    }
)
@websocket_api.async_response
async def ws_session_start(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Start a persistent session owned by a real LockLearn Profile."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.ANSWER,
    ):
        return
    track_id = msg.get("track_id")
    if track_id is not None:
        track = await runtime.storage.repositories.tracks.async_get(track_id)
        if track is None or str(track["profile_id"]) != profile_id:
            connection.send_error(msg["id"], ERR_NOT_FOUND, "Track not found")
            return
    try:
        if msg["session_type"] == "exam":
            raise SessionValidationError("exam sessions require locklearn/exam/start")
        prepared_questions: tuple[SessionQuestion, ...] = ()
        if track_id is not None:
            selected = await runtime.session_selection.async_prepare(
                profile_id=profile_id,
                track_id=track_id,
                session_type=msg["session_type"],
                settings=msg["settings"],
            )
            if msg["session_type"] in {"quiz", "calibration"}:
                prepared_questions = await runtime.quiz_sessions.async_prepare_questions(
                    track_id=track_id,
                    selected=selected,
                    settings=msg["settings"],
                    session_type=msg["session_type"],
                )
            else:
                prepared: list[SessionQuestion] = []
                for position, candidate in enumerate(selected):
                    payload = dict(candidate.payload)
                    if msg["session_type"] == "learn":
                        payload["presentation"] = await runtime.presentation.async_for_card(
                            track_id=track_id,
                            card_key=candidate.card_key,
                        )
                    prepared.append(
                        SessionQuestion(
                            question_id=f"q-{position + 1}-{candidate.card_key}",
                            card_key=candidate.card_key,
                            learning_item_id=candidate.learning_item_id,
                            prompt_facet_id=candidate.prompt_facet_id,
                            answer_facet_id=candidate.answer_facet_id,
                            payload=payload,
                        )
                    )
                prepared_questions = tuple(prepared)
        else:
            runtime.session_selection.validate_session_settings(msg["settings"])

        state = await runtime.sessions.async_start(
            profile_id,
            track_id,
            session_type=msg["session_type"],
            strategy=msg["strategy"],
            settings=msg["settings"],
            questions=prepared_questions,
        )
        state = await _with_fatigue_advice(runtime, state)
    except (
        PresentationError,
        QuizSessionError,
        SessionSelectionError,
        SessionValidationError,
    ) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], state)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/session/get",
        vol.Required("session_id"): str,
    }
)
@websocket_api.async_response
async def ws_session_get(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Get a complete resumable persistent-session snapshot."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    state = await _authorized_session(
        runtime,
        connection,
        msg["id"],
        msg["session_id"],
        ProfilePermission.READ,
    )
    if state is None:
        return
    connection.send_result(msg["id"], await _with_fatigue_advice(runtime, state))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/quiz/evaluate",
        vol.Required("session_id"): str,
        vol.Required("question_id"): str,
        vol.Required("answer"): object,
    }
)
@websocket_api.async_response
async def ws_quiz_evaluate(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Provisionally grade current free text without advancing the session."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _authorized_session(
            runtime,
            connection,
            msg["id"],
            msg["session_id"],
            ProfilePermission.ANSWER,
        )
        is None
    ):
        return
    try:
        feedback = await runtime.quiz_sessions.async_evaluate(
            msg["session_id"],
            msg["question_id"],
            msg["answer"],
        )
    except QuizSessionError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], feedback)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/quiz/answer",
        vol.Required("session_id"): str,
        vol.Required("expected_version"): vol.All(int, vol.Range(min=1)),
        vol.Required("question_id"): str,
        vol.Required("answer"): object,
    }
)
@websocket_api.async_response
async def ws_quiz_answer(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Atomically grade, persist and advance one quiz question."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    state = await _authorized_session(
        runtime,
        connection,
        msg["id"],
        msg["session_id"],
        ProfilePermission.ANSWER,
    )
    if state is None:
        return
    if str(state.get("type")) not in {"quiz", "calibration"}:
        connection.send_error(
            msg["id"],
            ERR_INVALID_REQUEST,
            "Session is not a quiz/calibration session",
        )
        return
    try:
        result = await runtime.quiz_sessions.async_answer(
            msg["session_id"],
            msg["expected_version"],
            msg["question_id"],
            msg["answer"],
        )
    except QuizSessionError as err:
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
        vol.Required("type"): "locklearn/session/answer",
        vol.Required("session_id"): str,
        vol.Required("expected_version"): vol.All(int, vol.Range(min=1)),
        vol.Required("question_id"): str,
        vol.Required("answer"): object,
    }
)
@websocket_api.async_response
async def ws_session_answer(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Apply one current-question answer using session/version CAS."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    authorized = await _authorized_session(
        runtime,
        connection,
        msg["id"],
        msg["session_id"],
        ProfilePermission.ANSWER,
    )
    if authorized is None:
        return
    if str(authorized.get("type")) in {"quiz", "exam"}:
        required_endpoint = (
            "locklearn/exam/answer"
            if str(authorized.get("type")) == "exam"
            else "locklearn/quiz/answer"
        )
        connection.send_error(
            msg["id"],
            ERR_INVALID_REQUEST,
            f"This session must use {required_endpoint}",
        )
        return
    try:
        answer = msg["answer"]
        if isinstance(answer, dict) and answer.get("kind") == "learning":
            state = await runtime.learning_sessions.async_answer(
                msg["session_id"],
                msg["expected_version"],
                msg["question_id"],
                answer,
            )
        else:
            state = await runtime.sessions.async_answer(
                msg["session_id"],
                msg["expected_version"],
                msg["question_id"],
                answer,
            )
    except (LearningSessionError, QuizSessionError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    except SessionNotFoundError:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Session not found")
        return
    except StaleSessionError:
        connection.send_error(msg["id"], ERR_STALE_SESSION, "The session changed on another client")
        return
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], await _with_fatigue_advice(runtime, state))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/session/pause",
        vol.Required("session_id"): str,
        vol.Required("expected_version"): vol.All(int, vol.Range(min=1)),
        vol.Optional("paused", default=True): bool,
    }
)
@websocket_api.async_response
async def ws_session_pause(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Pause or resume a session through one CAS lifecycle command."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _authorized_session(
            runtime,
            connection,
            msg["id"],
            msg["session_id"],
            ProfilePermission.ANSWER,
        )
        is None
    ):
        return
    try:
        if msg["paused"]:
            state = await runtime.sessions.async_pause(msg["session_id"], msg["expected_version"])
        else:
            state = await runtime.sessions.async_resume(msg["session_id"], msg["expected_version"])
    except SessionNotFoundError:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Session not found")
        return
    except StaleSessionError:
        connection.send_error(msg["id"], ERR_STALE_SESSION, "The session changed on another client")
        return
    connection.send_result(msg["id"], state)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/session/complete",
        vol.Required("session_id"): str,
        vol.Required("expected_version"): vol.All(int, vol.Range(min=1)),
    }
)
@websocket_api.async_response
async def ws_session_complete(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Complete a persistent session with CAS."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _authorized_session(
            runtime,
            connection,
            msg["id"],
            msg["session_id"],
            ProfilePermission.ANSWER,
        )
        is None
    ):
        return
    state_before = await runtime.sessions.async_get(msg["session_id"])
    if state_before is not None and state_before.get("type") == "exam":
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, "Use locklearn/exam/finish")
        return
    try:
        state = await runtime.sessions.async_complete(msg["session_id"], msg["expected_version"])
    except SessionNotFoundError:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Session not found")
        return
    except StaleSessionError:
        connection.send_error(msg["id"], ERR_STALE_SESSION, "The session changed on another client")
        return
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], await _with_fatigue_advice(runtime, state))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/session/undo",
        vol.Required("session_id"): str,
        vol.Required("expected_version"): vol.All(int, vol.Range(min=1)),
    }
)
@websocket_api.async_response
async def ws_session_undo(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Undo session navigation only; P3.12 owns ReviewEvent/progress undo."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if (
        await _authorized_session(
            runtime,
            connection,
            msg["id"],
            msg["session_id"],
            ProfilePermission.ANSWER,
        )
        is None
    ):
        return
    snapshot = await runtime.sessions.async_get(msg["session_id"])
    if snapshot is not None and snapshot.get("type") == "exam":
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, "Exam answers cannot be undone")
        return
    try:
        state = await runtime.sessions.async_undo(
            msg["session_id"],
            msg["expected_version"],
            actor_user_id=connection.user.id,
        )
    except SessionNotFoundError:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Session not found")
        return
    except StaleSessionError:
        connection.send_error(msg["id"], ERR_STALE_SESSION, "No admissible session answer to undo")
        return
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], state)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/session/subscribe",
        vol.Required("session_id"): str,
    }
)
@websocket_api.async_response
async def ws_session_subscribe(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Subscribe a client to persistent session mutations."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    state = await _authorized_session(
        runtime,
        connection,
        msg["id"],
        msg["session_id"],
        ProfilePermission.READ,
    )
    if state is None:
        return

    def forward(snapshot: dict[str, Any]) -> None:
        connection.send_event(msg["id"], snapshot)

    connection.subscriptions[msg["id"]] = runtime.sessions.subscribe(
        msg["session_id"],
        forward,
    )
    connection.send_result(msg["id"], state)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/operations/subscribe",
        vol.Required("operation_id"): str,
    }
)
@websocket_api.async_response
async def ws_operation_subscribe(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Subscribe to a long-operation stream."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return

    def forward(snapshot: dict[str, Any]) -> None:
        connection.send_event(msg["id"], snapshot)

    state = runtime.operations.get(msg["operation_id"])
    if state is None:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Operation not found")
        return
    if not _can_access_operation(connection, state.owner_user_id):
        connection.send_error(msg["id"], ERR_FORBIDDEN, "Operation access denied")
        return
    try:
        unsubscribe = runtime.operations.subscribe(msg["operation_id"], forward)
    except KeyError:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Operation not found")
        return
    connection.subscriptions[msg["id"]] = unsubscribe
    connection.send_result(msg["id"], state.as_dict())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/operations/cancel",
        vol.Required("operation_id"): str,
    }
)
@websocket_api.async_response
async def ws_operation_cancel(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Cancel a cancellable long operation."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    state = runtime.operations.get(msg["operation_id"])
    if state is None:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Operation not found")
        return
    if not _can_access_operation(connection, state.owner_user_id):
        connection.send_error(msg["id"], ERR_FORBIDDEN, "Operation access denied")
        return
    if not runtime.operations.cancel(msg["operation_id"]):
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Cancellable operation not found")
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/notifications/unrecorded_responses",
        vol.Required("profile_id"): str,
        vol.Optional("lookback_hours", default=168): vol.All(int, vol.Range(min=1, max=720)),
        vol.Optional("limit", default=20): vol.All(int, vol.Range(min=1, max=100)),
    }
)
@websocket_api.async_response
async def ws_notification_unrecorded_responses(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the private recent-unrecorded-mobile-response warning surface."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.READ,
    ):
        return
    try:
        result = await runtime.notification_warnings.async_recent_unrecorded(
            profile_id=profile_id,
            lookback_hours=msg["lookback_hours"],
            limit=msg["limit"],
        )
    except ValueError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/scheduler/preview",
        vol.Required("profile_id"): str,
        vol.Optional("local_date"): str,
    }
)
@websocket_api.async_response
async def ws_scheduler_preview(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Preview deterministic generic slots without materializing them."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    profile_id = msg["profile_id"]
    if not await _require_profile_permission(
        runtime,
        connection,
        msg["id"],
        profile_id,
        ProfilePermission.READ,
    ):
        return
    try:
        raw_date = msg.get("local_date")
        local_date = None if raw_date is None else date.fromisoformat(raw_date)
        preview = await runtime.scheduler.async_preview(
            profile_id=profile_id,
            local_date=local_date,
        )
    except (SchedulerValidationError, ValueError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], preview)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/reminders/ready/status",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("mode"): vol.In(("learn", "quiz")),
    }
)
@websocket_api.async_response
async def ws_ready_reminder_status(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the current one-shot readiness reminder state."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.READ
    ):
        return
    try:
        result = await runtime.ready_reminders.async_status(
            profile_id=msg["profile_id"],
            track_id=msg["track_id"],
            mode=msg["mode"],
        )
    except ReadyReminderError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/reminders/ready/arm",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("mode"): vol.In(("learn", "quiz")),
        vol.Optional("target_id"): str,
    }
)
@websocket_api.async_response
async def ws_ready_reminder_arm(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Arm one idempotent readiness reminder for profile+track+mode."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.ANSWER
    ):
        return
    try:
        result = await runtime.ready_reminders.async_arm(
            profile_id=msg["profile_id"],
            track_id=msg["track_id"],
            mode=msg["mode"],
            target_id=msg.get("target_id"),
        )
    except (ReadyReminderError, SessionSelectionError) as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/reminders/ready/cancel",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
        vol.Required("mode"): vol.In(("learn", "quiz")),
    }
)
@websocket_api.async_response
async def ws_ready_reminder_cancel(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Cancel the one-shot readiness reminder for profile+track+mode."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.ANSWER
    ):
        return
    result = await runtime.ready_reminders.async_cancel(
        profile_id=msg["profile_id"],
        track_id=msg["track_id"],
        mode=msg["mode"],
    )
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/orientation/get",
        vol.Required("profile_id"): str,
    }
)
@websocket_api.async_response
async def ws_orientation_get(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the learning questionnaire, its answers and their present effect."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.READ
    ):
        return
    try:
        result = await runtime.orientation.async_get(msg["profile_id"])
    except OrientationValidationError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/orientation/preview",
        vol.Required("profile_id"): str,
        vol.Required("answers"): dict,
    }
)
@websocket_api.async_response
async def ws_orientation_preview(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Explain what answers would change, without changing anything."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.EDIT_PROFILE
    ):
        return
    try:
        result = await runtime.orientation.async_preview(msg["profile_id"], msg["answers"])
    except OrientationValidationError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/orientation/apply",
        vol.Required("profile_id"): str,
        vol.Required("answers"): dict,
        vol.Optional("replace", default=list): [str],
    }
)
@websocket_api.async_response
async def ws_orientation_apply(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Apply the answers after an explicit confirmation."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.EDIT_PROFILE
    ):
        return
    try:
        result = await runtime.orientation.async_apply(
            msg["profile_id"], msg["answers"], replace=msg["replace"]
        )
    except OrientationValidationError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    await runtime.scheduler_ha.async_refresh()
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/practice/deck",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
    }
)
@websocket_api.async_response
async def ws_practice_deck(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the cards already met in one Track, as texts for the games."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.READ
    ):
        return
    deck = await runtime.practice.async_deck(profile_id=msg["profile_id"], track_id=msg["track_id"])
    connection.send_result(msg["id"], {"items": [card for card in deck if card["seen"]]})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/reading/get",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
    }
)
@websocket_api.async_response
async def ws_reading_get(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the readings of one Track and how this Profile wants to see them."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.READ
    ):
        return
    profile = await runtime.storage.repositories.profiles.async_get(msg["profile_id"])
    result = await runtime.reading.async_for_track(
        profile_id=msg["profile_id"], track_id=msg["track_id"]
    )
    settings = {} if profile is None else profile["settings"]
    connection.send_result(msg["id"], {"aid": reading_aid(settings), **result})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/drawing/characters",
        vol.Required("profile_id"): str,
        vol.Required("track_id"): str,
    }
)
@websocket_api.async_response
async def ws_drawing_characters(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """List the characters of one Track that can be drawn."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.READ
    ):
        return
    deck = await runtime.practice.async_deck(profile_id=msg["profile_id"], track_id=msg["track_id"])
    items = await hass.async_add_executor_job(drawable_characters, deck, runtime.strokes)
    connection.send_result(msg["id"], {"items": items})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/drawing/model",
        vol.Required("profile_id"): str,
        vol.Required("character"): vol.All(str, vol.Length(min=1, max=8)),
    }
)
@websocket_api.async_response
async def ws_drawing_model(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the strokes of one character, as point lists, for guided practice."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.READ
    ):
        return
    try:
        model = runtime.strokes.model(msg["character"])
    except (StrokeLibraryError, DrawingError) as err:
        connection.send_error(msg["id"], ERR_NOT_FOUND, str(err))
        return
    connection.send_result(msg["id"], {"model": model.to_payload()})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "locklearn/drawing/evaluate",
        vol.Required("profile_id"): str,
        vol.Required("character"): vol.All(str, vol.Length(min=1, max=8)),
        vol.Required("strokes"): list,
        # Step by step: only the stroke at this position is checked.
        vol.Optional("stroke_index"): vol.All(int, vol.Range(min=0, max=MAX_STROKES - 1)),
    }
)
@websocket_api.async_response
async def ws_drawing_evaluate(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Judge a drawing. Nothing is stored or logged, and no card changes (ADR-0058)."""
    runtime = _require_runtime(hass, connection, msg["id"])
    if runtime is None:
        return
    if not await _require_profile_permission(
        runtime, connection, msg["id"], msg["profile_id"], ProfilePermission.READ
    ):
        return
    if not runtime.drawing_budget.allow(connection.user.id):
        connection.send_error(msg["id"], ERR_TOO_MANY_CALLS, "too many drawings, wait a moment")
        return
    profile = await runtime.storage.repositories.profiles.async_get(msg["profile_id"])
    child = profile is not None and profile["preset"] == "child"

    def evaluate() -> dict[str, Any]:
        tolerance = tolerance_profile("child" if child else "standard")
        model = runtime.strokes.model(msg["character"])
        strokes = drawing_from_payload(msg["strokes"])
        index = msg.get("stroke_index")
        if index is None:
            result = evaluate_character(model, strokes, profile=tolerance)
            return {"result": result.to_payload(), "model": model.to_payload()}
        if len(strokes) != 1:
            raise DrawingError("one stroke is expected with stroke_index")
        return {
            "verdict": evaluate_stroke(model, index, strokes[0], profile=tolerance).to_payload()
        }

    try:
        payload = await hass.async_add_executor_job(evaluate)
    except StrokeLibraryError as err:
        connection.send_error(msg["id"], ERR_NOT_FOUND, str(err))
        return
    except DrawingError as err:
        connection.send_error(msg["id"], ERR_INVALID_REQUEST, str(err))
        return
    connection.send_result(msg["id"], payload)


COMMANDS = (
    ws_bootstrap,
    ws_profiles_list,
    ws_profiles_create,
    ws_profiles_update,
    ws_profiles_delete,
    ws_profiles_export,
    ws_profiles_import_dry_run,
    ws_profiles_import_apply,
    ws_profiles_share,
    ws_profiles_members,
    ws_profiles_share_targets,
    ws_orientation_get,
    ws_orientation_preview,
    ws_orientation_apply,
    ws_practice_deck,
    ws_reading_get,
    ws_drawing_characters,
    ws_drawing_model,
    ws_drawing_evaluate,
    ws_tracks_list,
    ws_targets_discover,
    ws_targets_create,
    ws_targets_update,
    ws_targets_test,
    ws_targets_list,
    ws_tracks_create,
    ws_tracks_update,
    ws_tracks_delete,
    ws_tracks_integrate_pack_update,
    ws_tracks_preview_pack_update,
    ws_tracks_plan_preview,
    ws_tracks_plan_set,
    ws_packs_list,
    ws_datasets_list,
    ws_datasets_attributions,
    ws_datasets_refresh,
    ws_datasets_install,
    ws_content_report,
    ws_content_report_question,
    ws_progress_set_user_state,
    ws_cards_concerned_list,
    ws_cards_learn_instead,
    ws_calibration_sample,
    ws_stats_get,
    ws_dashboard_get,
    ws_difficulties_list,
    ws_confusions_list,
    ws_annotations_list,
    ws_annotations_create,
    ws_annotations_update,
    ws_annotations_delete,
    ws_leeches_reactivate,
    ws_progress_undo_last,
    ws_admin_rebuild_progress,
    ws_admin_rebuild_stats,
    ws_admin_recompute_progress,
    ws_admin_storage_status,
    ws_notification_unrecorded_responses,
    ws_ready_reminder_status,
    ws_ready_reminder_arm,
    ws_ready_reminder_cancel,
    ws_scheduler_preview,
    ws_session_availability,
    ws_session_start,
    ws_exam_start,
    ws_exam_history,
    ws_exam_answer,
    ws_exam_finish,
    ws_exam_result,
    ws_session_get,
    ws_quiz_evaluate,
    ws_quiz_answer,
    ws_session_answer,
    ws_session_pause,
    ws_session_complete,
    ws_session_undo,
    ws_session_subscribe,
    ws_operation_subscribe,
    ws_operation_cancel,
)


def async_register_commands(hass: HomeAssistant) -> None:
    """Register LockLearn WebSocket commands once for the HA process lifetime."""
    for command in COMMANDS:
        websocket_api.async_register_command(hass, command)
