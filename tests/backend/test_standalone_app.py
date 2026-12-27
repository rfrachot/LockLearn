"""Standalone app entry page (UX-R.9, ADR-0060)."""

from __future__ import annotations

import hashlib
import json
import re
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component

from custom_components.locklearn.const import DOMAIN
from custom_components.locklearn.standalone import _FRONTEND, build_app_shell


def test_shell_addresses_scripts_by_content() -> None:
    """A changed file changes its address and the service worker."""
    shell = build_app_shell()
    digest = hashlib.sha256((_FRONTEND / "locklearn-panel.js").read_bytes()).hexdigest()[:12]
    first_line = shell.service_worker.splitlines()[0]
    config = json.loads(first_line.removeprefix("self.__LOCKLEARN_SHELL__=").removesuffix(";"))

    assert "{{" not in shell.page
    assert all(url in shell.page for url in config["assets"])
    assert any(digest in url for url in config["assets"])
    assert config["page"] == "/locklearn_app/"
    # A classic worker cannot contain module syntax.
    assert not re.search(r"^\s*(import|export)\b", shell.service_worker, re.MULTILINE)


def test_page_policy_forbids_inline_and_foreign_scripts() -> None:
    """The page protects the token kept in the browser."""
    page = build_app_shell().page
    assert "default-src 'none'; script-src 'self';" in page
    assert "unsafe-eval" not in page
    assert re.findall(r"<script(?![^>]*\bsrc=)", page) == []
    assert re.findall(r"https?://", page) == []


async def test_app_documents_are_served_without_long_cache(
    hass: HomeAssistant,
    hass_client_no_auth: Any,
) -> None:
    """Page, manifest and worker are public and revalidated each time."""
    assert await async_setup_component(hass, DOMAIN, {})
    client = await hass_client_no_auth()

    for path, content_type in (
        ("", "text/html"),
        ("stats", "text/html"),
        ("manifest.webmanifest", "application/manifest+json"),
        ("service-worker", "text/javascript"),
    ):
        response = await client.get(f"/locklearn_app/{path}")
        assert response.status == 200, path
        assert response.content_type == content_type
        assert response.headers["Cache-Control"] == "no-cache"
        assert response.headers["X-Content-Type-Options"] == "nosniff"
        assert response.headers["Content-Security-Policy"] == "frame-ancestors 'none'"

    redirect = await client.get("/locklearn_app", allow_redirects=False)
    assert redirect.status == 302
    assert redirect.headers["Location"] == "/locklearn_app/"
    assert (await client.get("/locklearn_app/missing.js")).status == 404
    assert (await client.get("/locklearn_app/a/b")).status == 404

    page = await (await client.get("/locklearn_app/")).text()
    for url in re.findall(r'"(/locklearn_static/[^"]+)"', page):
        assert (await client.get(url)).status == 200, url


async def test_app_client_renews_and_revokes_its_session(
    hass: HomeAssistant,
    hass_client_no_auth: Any,
    hass_admin_user: Any,
) -> None:
    """The two token requests of the app match the Home Assistant endpoints."""
    assert await async_setup_component(hass, DOMAIN, {})
    assert await async_setup_component(hass, "auth", {})
    client = await hass_client_no_auth()
    client_id = str(client.make_url("/locklearn_app/"))
    refresh = await hass.auth.async_create_refresh_token(hass_admin_user, client_id)

    answer = await client.post(
        "/auth/token",
        data={
            "grant_type": "refresh_token",
            "refresh_token": refresh.token,
            "client_id": client_id,
        },
    )
    assert answer.status == 200
    assert (await answer.json())["access_token"]

    assert (await client.post("/auth/revoke", data={"token": refresh.token})).status == 200
    assert hass.auth.async_get_refresh_token(refresh.id) is None
