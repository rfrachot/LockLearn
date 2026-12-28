"""Authenticated HTTP route for the pictures and sounds of installed Packs (ADR-0070).

Browsers ask for an image without the session token, so the panel gets a short-lived
signed address from Home Assistant first (``auth/sign_path``). The user behind that
signature is the one checked here.
"""

from __future__ import annotations

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant

from .datasets.manager import DatasetInstallError
from .profile_transfer_http import _authenticated_user_id, _runtime_from_request


class PackAssetView(HomeAssistantView):
    """Serve one verified asset to a user who studies its Pack."""

    url = "/api/locklearn/asset/{asset_id}"
    name = "api:locklearn:asset"

    async def get(self, request: web.Request, asset_id: str) -> web.StreamResponse:
        runtime = _runtime_from_request(request)
        user_id = _authenticated_user_id(request)
        # The same answer for a missing asset and a forbidden one: no hint that it exists.
        if not await runtime.storage.async_user_reads_asset(user_id, asset_id):
            raise web.HTTPNotFound
        try:
            asset = await runtime.datasets.async_resolve_public_asset(asset_id)
        except DatasetInstallError as err:
            raise web.HTTPNotFound from err
        if asset is None:
            raise web.HTTPNotFound
        return web.FileResponse(
            asset.path,
            headers={
                "Content-Type": asset.mime_type,
                "Cache-Control": "private, max-age=3600",
                "X-Content-Type-Options": "nosniff",
                # An SVG opened on its own must not run or load anything.
                "Content-Security-Policy": (
                    "default-src 'none'; style-src 'unsafe-inline'; sandbox"
                ),
            },
        )


def register_asset_view(hass: HomeAssistant) -> None:
    """Register the process-lifetime asset route exactly once."""
    hass.http.register_view(PackAssetView())
