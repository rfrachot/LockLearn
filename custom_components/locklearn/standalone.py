"""Entry page of the standalone app (ADR-0060).

The page, the web app manifest and the service worker are public, like the static
panel files: they hold no user data. Every command still goes through the
authenticated WebSocket API and its ACL. Unlike the static files, they are served
without a long cache, so that a new release is seen at once.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass
from pathlib import Path

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant

from .const import APP_URL_PATH, INTEGRATION_VERSION, STATIC_URL_PATH

_FRONTEND = Path(__file__).parent / "frontend"
_HEADERS = {
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    # The rest of the policy is in the page itself; this part only works here.
    "Content-Security-Policy": "frame-ancestors 'none'",
}


@dataclass(frozen=True)
class AppShell:
    """The three generated documents of the app."""

    page: str
    manifest: str
    service_worker: str


def _asset_url(name: str) -> str:
    digest = hashlib.sha256((_FRONTEND / name).read_bytes()).hexdigest()[:12]
    return f"{STATIC_URL_PATH}/{name}?v={INTEGRATION_VERSION}-{digest}"


def build_app_shell() -> AppShell:
    """Read the bundled files and address each script by the hash of its content."""
    app_url = _asset_url("locklearn-app.js")
    panel_url = _asset_url("locklearn-panel.js")
    css_url = _asset_url("app.css")
    page = (
        (_FRONTEND / "app.html")
        .read_text(encoding="utf-8")
        .replace("{{APP_URL}}", app_url)
        .replace("{{PANEL_URL}}", panel_url)
        .replace("{{CSS_URL}}", css_url)
    )
    worker = (_FRONTEND / "locklearn-sw.js").read_text(encoding="utf-8")
    shell = {
        "version": f"{INTEGRATION_VERSION}-{hashlib.sha256(page.encode()).hexdigest()[:12]}",
        "page": f"{APP_URL_PATH}/",
        "assets": [app_url, panel_url, css_url],
        "fonts": f"{STATIC_URL_PATH}/fonts/",
    }
    manifest = {
        "id": f"{APP_URL_PATH}/",
        "name": "LockLearn",
        "short_name": "LockLearn",
        "start_url": f"{APP_URL_PATH}/",
        "scope": f"{APP_URL_PATH}/",
        "display": "standalone",
        "background_color": "#08141b",
        "theme_color": "#0f1f29",
        "icons": [
            {
                "src": f"{STATIC_URL_PATH}/icon-{size}.png",
                "sizes": f"{size}x{size}",
                "type": "image/png",
                "purpose": purpose,
            }
            for size in (192, 512)
            for purpose in ("any", "maskable")
        ],
    }
    return AppShell(
        page=page,
        manifest=json.dumps(manifest),
        service_worker=f"self.__LOCKLEARN_SHELL__={json.dumps(shell)};\n{worker}",
    )


class StandaloneAppView(HomeAssistantView):
    """Serve the app under its own address, for every route of the frontend."""

    url = f"{APP_URL_PATH}/{{path:.*}}"
    name = "locklearn:app"
    requires_auth = False

    def __init__(self, shell: AppShell) -> None:
        """Keep the documents in memory: they only change with a restart."""
        self.extra_urls = [APP_URL_PATH]
        self._shell = shell

    async def get(self, request: web.Request, path: str | None = None) -> web.Response:
        """Return the document at this path; frontend routes all get the page."""
        if path is None:
            # The installed app covers `/locklearn_app/` only, with its slash.
            raise web.HTTPFound(f"{APP_URL_PATH}/")
        # No `.js` in this address: a CDN in front of Home Assistant (Cloudflare) caches
        # by extension for hours, whatever the headers say, and would hide a release.
        if path == "service-worker":
            return self._document(self._shell.service_worker, "text/javascript")
        if path == "manifest.webmanifest":
            return self._document(self._shell.manifest, "application/manifest+json")
        if "." in path or "/" in path:
            raise web.HTTPNotFound
        return self._document(self._shell.page, "text/html")

    @staticmethod
    def _document(text: str, content_type: str) -> web.Response:
        return web.Response(text=text, content_type=content_type, charset="utf-8", headers=_HEADERS)


async def async_register_standalone_app(hass: HomeAssistant) -> None:
    """Register the app page once per Home Assistant process."""
    shell = await hass.async_add_executor_job(build_app_shell)
    hass.http.register_view(StandaloneAppView(shell))
