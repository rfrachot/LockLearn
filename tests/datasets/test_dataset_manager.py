"""P1.9 local DatasetManager installation, update, rollback, and removal tests."""

from __future__ import annotations

import hashlib
import shutil
import sqlite3
from collections.abc import Mapping
from datetime import UTC, datetime
from pathlib import Path

import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.asymmetric.mldsa import MLDSA65PrivateKey

from custom_components.locklearn.datasets import (
    KeyStatus,
    OfficialRegistryPolicy,
    TrustedKey,
    TrustStore,
)
from custom_components.locklearn.datasets import manager as manager_module
from custom_components.locklearn.datasets.manager import (
    DatasetDefinition,
    DatasetInstallError,
    DatasetManager,
    DatasetRemovalError,
)
from custom_components.locklearn.datasets.trust import TrustError
from custom_components.locklearn.storage import SQLiteStorage, StoragePaths
from datasets.pipeline import (
    BuildContext,
    DatasetBuildSpec,
    SourceFileInput,
    SourceInput,
    build_dataset,
)
from datasets.signing import DatasetSigner

ROOT = Path(__file__).resolve().parents[2]
_BUILT_AT = datetime(2026, 9, 22, 12, tzinfo=UTC)
_PRIVATE_KEY = Ed25519PrivateKey.from_private_bytes(bytes(range(1, 33)))
_SIGNER = DatasetSigner(
    ed25519=_PRIVATE_KEY,
    ml_dsa_65=MLDSA65PrivateKey.from_seed_bytes(bytes(range(1, 33))),
)
_PUBLIC_KEY = _PRIVATE_KEY.public_key().public_bytes(
    encoding=serialization.Encoding.Raw,
    format=serialization.PublicFormat.Raw,
)
_DATASET_ID = "locklearn:dataset:manager-test"


class PackRecipe:
    """Materialize one versioned pack without introducing P1.10 starter content."""

    recipe_id = "test:manager-pack"
    recipe_version = "1"

    def __init__(self, version: str) -> None:
        self._version = version

    def materialize(
        self,
        connection: sqlite3.Connection,
        context: BuildContext,
    ) -> Mapping[str, int]:
        assert context.dataset_id == _DATASET_ID
        connection.execute(
            "INSERT INTO packs(pack_id, dataset_id, name) VALUES (?, ?, ?)",
            ("locklearn:pack:manager-test", _DATASET_ID, "Manager fixture"),
        )
        connection.execute(
            """INSERT INTO pack_versions(
                   pack_version_id, pack_id, version, curation_policy_id
               ) VALUES (?, ?, ?, NULL)""",
            (
                f"locklearn:pack-version:manager-{self._version}",
                "locklearn:pack:manager-test",
                self._version,
            ),
        )
        return {"packs": 1, "pack_versions": 1}


class FakeTransport:
    """In-memory discovery plus local-file artifact transfer."""

    def __init__(self) -> None:
        self.catalogs: dict[str, object] = {}
        self.artifacts: dict[str, Path] = {}
        self.override_sha256: str | None = None

    async def async_get_json(self, url: str, *, maximum_bytes: int) -> object:
        assert maximum_bytes > 0
        return self.catalogs[url]

    async def async_download(
        self,
        url: str,
        destination: Path,
        *,
        maximum_bytes: int,
    ) -> str:
        source = self.artifacts[url]
        assert source.stat().st_size <= maximum_bytes
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, destination)
        if self.override_sha256 is not None:
            return self.override_sha256
        return hashlib.sha256(source.read_bytes()).hexdigest()


def _raw_editorial(tmp_path: Path, version: str) -> Path:
    path = tmp_path / f"editorial-{version}.jsonl"
    path.write_text(
        '{"id":"fixture:manager","kind":"fixture","payload":{"value":"synthetic"}}\n',
        encoding="utf-8",
    )
    return path


def _artifact(tmp_path: Path, version: str) -> Path:
    raw = _raw_editorial(tmp_path, version)
    result = build_dataset(
        DatasetBuildSpec(
            dataset_id=_DATASET_ID,
            dataset_version=version,
            built_at=_BUILT_AT,
            minimum_locklearn_version="0.0.2",
            build_tool_version="1.0.0",
            signing_key_id="manager-test-2026",
            sources=(
                SourceInput(
                    source_id="locklearn:original",
                    upstream_version="fixture-1",
                    upstream_date="2026-09-22",
                    retrieved_at=_BUILT_AT,
                    files=(
                        SourceFileInput(
                            raw,
                            "https://example.invalid/editorial.jsonl",
                        ),
                    ),
                ),
            ),
            required_free_disk=1024,
        ),
        PackRecipe(version),
        signer=_SIGNER,
        output_directory=tmp_path / f"dist-{version}",
        repository_root=ROOT,
        workspace=tmp_path / f"workspace-{version}",
    )
    return result.archive_path


def _catalog(version_to_artifact: Mapping[str, Path]) -> dict[str, object]:
    releases = []
    for version, artifact in version_to_artifact.items():
        releases.append(
            {
                "version": version,
                "artifact_url": f"https://example.invalid/{version}.zip",
                "artifact_sha256": hashlib.sha256(artifact.read_bytes()).hexdigest(),
                "artifact_size": artifact.stat().st_size,
                "changelog": f"Synthetic {version}",
                "release_url": f"https://example.invalid/releases/{version}",
            }
        )
    return {"schema_version": 1, "dataset_id": _DATASET_ID, "releases": releases}


def _trust_store() -> TrustStore:
    return TrustStore(
        (
            TrustedKey(
                key_id="manager-test-2026",
                public_key=_PUBLIC_KEY,
                ml_dsa_65_public_key=_SIGNER.ml_dsa_65_public_bytes,
                valid_from=datetime(2026, 1, 1, tzinfo=UTC),
                valid_until=datetime(2027, 1, 1, tzinfo=UTC),
                status=KeyStatus.ACTIVE,
            ),
        )
    )


async def _manager(
    tmp_path: Path,
) -> tuple[SQLiteStorage, DatasetManager, FakeTransport]:
    storage = SQLiteStorage(
        StoragePaths(tmp_path / "state" / "state.db", tmp_path / "content" / "current.db")
    )
    await storage.async_open()
    transport = FakeTransport()
    manager = DatasetManager(
        storage=storage,
        transport=transport,
        definitions=(
            DatasetDefinition(
                dataset_id=_DATASET_ID,
                name="Manager fixture",
                catalog_url="https://example.invalid/catalog.json",
                artifact_hosts=frozenset({"example.invalid"}),
            ),
        ),
        trust_store=_trust_store(),
        policy=OfficialRegistryPolicy.from_repository(ROOT),
    )
    return storage, manager, transport


async def test_signed_install_update_and_rollback_keep_pack_versions(tmp_path: Path) -> None:
    storage, manager, transport = await _manager(tmp_path)
    try:
        v1 = _artifact(tmp_path, "1.0.0")
        v2 = _artifact(tmp_path, "1.1.0")
        transport.artifacts["https://example.invalid/1.0.0.zip"] = v1
        transport.artifacts["https://example.invalid/1.1.0.zip"] = v2

        transport.catalogs["https://example.invalid/catalog.json"] = _catalog({"1.0.0": v1})
        await manager.async_refresh()
        first = await manager.async_install(_DATASET_ID)
        assert first.version == "1.0.0"

        first_inventory = await storage.async_dataset_inventory()
        assert first_inventory[0]["version"] == "1.0.0"
        assert first_inventory[0]["pack_version_ids"] == ("locklearn:pack-version:manager-1.0.0",)

        transport.catalogs["https://example.invalid/catalog.json"] = _catalog(
            {"1.0.0": v1, "1.1.0": v2}
        )
        statuses = await manager.async_refresh()
        assert statuses[0].update_available is True
        assert statuses[0].latest is not None
        assert statuses[0].latest.version == "1.1.0"

        second = await manager.async_install(_DATASET_ID)
        assert second.version == "1.1.0"
        second_inventory = await storage.async_dataset_inventory()
        assert second_inventory[0]["version"] == "1.1.0"
        assert second_inventory[0]["pack_version_ids"] == (
            "locklearn:pack-version:manager-1.0.0",
            "locklearn:pack-version:manager-1.1.0",
        )

        rolled_back_generation = await manager.async_rollback()
        assert rolled_back_generation == first.generation_id
        assert (await storage.async_dataset_inventory())[0]["version"] == "1.0.0"
    finally:
        await storage.async_close()


async def test_checksum_failure_never_replaces_active_generation(tmp_path: Path) -> None:
    storage, manager, transport = await _manager(tmp_path)
    try:
        artifact = _artifact(tmp_path, "1.0.0")
        transport.artifacts["https://example.invalid/1.0.0.zip"] = artifact
        transport.catalogs["https://example.invalid/catalog.json"] = _catalog({"1.0.0": artifact})
        await manager.async_refresh()
        active_before = storage.content_generations.active_metadata.generation_id
        transport.override_sha256 = "0" * 64

        with pytest.raises(DatasetInstallError, match="checksum"):
            await manager.async_install(_DATASET_ID)

        assert storage.content_generations.active_metadata.generation_id == active_before
        assert await storage.async_dataset_inventory() == []
    finally:
        await storage.async_close()


async def test_removal_requires_confirmation_and_blocks_active_pack_usage(
    tmp_path: Path,
) -> None:
    storage, manager, transport = await _manager(tmp_path)
    try:
        artifact = _artifact(tmp_path, "1.0.0")
        transport.artifacts["https://example.invalid/1.0.0.zip"] = artifact
        transport.catalogs["https://example.invalid/catalog.json"] = _catalog({"1.0.0": artifact})
        await manager.async_refresh()
        await manager.async_install(_DATASET_ID)

        with pytest.raises(DatasetRemovalError, match="confirmation"):
            await manager.async_remove(_DATASET_ID, confirmed=False)

        with pytest.raises(DatasetRemovalError, match="active tracks"):
            await manager.async_remove(
                _DATASET_ID,
                confirmed=True,
                active_pack_version_ids=frozenset({"locklearn:pack-version:manager-1.0.0"}),
            )

        await manager.async_remove(_DATASET_ID, confirmed=True)
        assert await storage.async_dataset_inventory() == []
    finally:
        await storage.async_close()


async def test_untrusted_catalog_cannot_redirect_artifact_download_to_other_host(
    tmp_path: Path,
) -> None:
    storage, manager, transport = await _manager(tmp_path)
    try:
        artifact = _artifact(tmp_path, "1.0.0")
        catalog = _catalog({"1.0.0": artifact})
        releases = catalog["releases"]
        assert isinstance(releases, list)
        assert isinstance(releases[0], dict)
        releases[0]["artifact_url"] = "https://attacker.invalid/payload.zip"
        transport.catalogs["https://example.invalid/catalog.json"] = catalog
        await manager.async_refresh()

        with pytest.raises(DatasetInstallError, match="host allowlist"):
            await manager.async_install(_DATASET_ID)
    finally:
        await storage.async_close()


async def test_invalid_update_after_valid_install_preserves_installed_version(
    tmp_path: Path,
) -> None:
    storage, manager, transport = await _manager(tmp_path)
    try:
        v1 = _artifact(tmp_path, "1.0.0")
        v2 = _artifact(tmp_path, "1.1.0")
        transport.artifacts["https://example.invalid/1.0.0.zip"] = v1
        transport.artifacts["https://example.invalid/1.1.0.zip"] = v2
        transport.catalogs["https://example.invalid/catalog.json"] = _catalog({"1.0.0": v1})
        await manager.async_refresh()
        await manager.async_install(_DATASET_ID)

        transport.catalogs["https://example.invalid/catalog.json"] = _catalog(
            {"1.0.0": v1, "1.1.0": v2}
        )
        await manager.async_refresh()
        transport.override_sha256 = "0" * 64
        with pytest.raises(DatasetInstallError, match="checksum"):
            await manager.async_install(_DATASET_ID)

        inventory = await storage.async_dataset_inventory()
        assert inventory[0]["version"] == "1.0.0"
    finally:
        await storage.async_close()


async def test_discovery_repair_hook_is_created_and_cleared(tmp_path: Path) -> None:
    storage = SQLiteStorage(
        StoragePaths(tmp_path / "state" / "state.db", tmp_path / "content" / "current.db")
    )
    await storage.async_open()
    transport = FakeTransport()
    created: list[tuple[str, str]] = []
    cleared: list[str] = []

    async def report(issue_id: str, translation_key: str, placeholders: Mapping[str, str]) -> None:
        assert placeholders["dataset_id"] == _DATASET_ID
        created.append((issue_id, translation_key))

    async def clear(issue_id: str) -> None:
        cleared.append(issue_id)

    manager = DatasetManager(
        storage=storage,
        transport=transport,
        definitions=(
            DatasetDefinition(
                dataset_id=_DATASET_ID,
                name="Manager fixture",
                catalog_url="https://example.invalid/catalog.json",
                artifact_hosts=frozenset({"example.invalid"}),
            ),
        ),
        trust_store=_trust_store(),
        policy=OfficialRegistryPolicy.from_repository(ROOT),
        issue_callback=report,
        issue_clear_callback=clear,
    )
    try:
        with pytest.raises(KeyError):
            await transport.async_get_json("https://example.invalid/catalog.json", maximum_bytes=1)
        await manager.async_refresh()
        assert created[0][1] == "dataset_discovery_failed"

        transport.catalogs["https://example.invalid/catalog.json"] = {
            "schema_version": 1,
            "dataset_id": _DATASET_ID,
            "releases": [],
        }
        await manager.async_refresh()
        assert created[0][0] in cleared
    finally:
        await storage.async_close()


async def test_invalid_signature_reports_distinct_repair(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Trust failures are not collapsed into the generic install Repair."""
    storage, manager, transport = await _manager(tmp_path)
    created: list[tuple[str, str]] = []
    cleared: list[str] = []

    async def report(
        issue_id: str,
        translation_key: str,
        placeholders: Mapping[str, str],
    ) -> None:
        assert placeholders["dataset_id"] == _DATASET_ID
        created.append((issue_id, translation_key))

    async def clear(issue_id: str) -> None:
        cleared.append(issue_id)

    manager._issue_callback = report
    manager._issue_clear_callback = clear

    artifact = _artifact(tmp_path, "1.0.0")
    transport.artifacts["https://example.invalid/1.0.0.zip"] = artifact
    transport.catalogs["https://example.invalid/catalog.json"] = _catalog({"1.0.0": artifact})
    await manager.async_refresh()

    def reject_signature(*args, **kwargs):
        del args, kwargs
        raise TrustError("invalid Ed25519 manifest signature")

    monkeypatch.setattr(
        manager_module,
        "validate_dataset_package",
        reject_signature,
    )
    try:
        with pytest.raises(TrustError, match="invalid Ed25519"):
            await manager.async_install(_DATASET_ID)

        assert any(key == "dataset_signature_invalid" for _, key in created)
        assert not any(key == "dataset_install_failed" for _, key in created)
        diagnostics = await manager.async_diagnostic_status()
        assert diagnostics["error_types"] == ("signature_invalid",)
    finally:
        await storage.async_close()


async def test_runtime_free_disk_floor_fails_closed_before_activation(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Runtime recomputes an activation floor for historical manifests."""
    storage, manager, transport = await _manager(tmp_path)
    try:
        artifact = _artifact(tmp_path, "1.0.0")
        transport.artifacts["https://example.invalid/1.0.0.zip"] = artifact
        transport.catalogs["https://example.invalid/catalog.json"] = _catalog({"1.0.0": artifact})
        await manager.async_refresh()
        active_before = storage.content_generations.active_metadata.generation_id

        class DiskUsage:
            total = 1024
            used = 1024
            free = 0

        monkeypatch.setattr(manager_module.shutil, "disk_usage", lambda _path: DiskUsage())
        with pytest.raises(DatasetInstallError, match="insufficient free disk"):
            await manager.async_install(_DATASET_ID)

        assert storage.content_generations.active_metadata.generation_id == active_before
        assert await storage.async_dataset_inventory() == []
    finally:
        await storage.async_close()


async def test_aggregate_dataset_cache_budget_warning_is_created_and_cleared(
    tmp_path: Path,
) -> None:
    """The cache budget warns without blocking already-installed content."""
    storage = SQLiteStorage(
        StoragePaths(
            tmp_path / "state" / "state.db",
            tmp_path / "content" / "current.db",
        )
    )
    await storage.async_open()
    created: list[tuple[str, str, Mapping[str, str]]] = []
    cleared: list[str] = []

    async def report(issue_id: str, translation_key: str, placeholders: Mapping[str, str]) -> None:
        created.append((issue_id, translation_key, placeholders))

    async def clear(issue_id: str) -> None:
        cleared.append(issue_id)

    manager = DatasetManager(
        storage=storage,
        transport=FakeTransport(),
        definitions=(
            DatasetDefinition(
                dataset_id=_DATASET_ID,
                name="Manager fixture",
                catalog_url="https://example.invalid/catalog.json",
                artifact_hosts=frozenset({"example.invalid"}),
            ),
        ),
        trust_store=_trust_store(),
        policy=OfficialRegistryPolicy.from_repository(ROOT),
        issue_callback=report,
        issue_clear_callback=clear,
        cache_warning_bytes=32,
    )
    try:
        manager._packages_root.mkdir(parents=True, exist_ok=True)
        cached = manager._packages_root / "synthetic.db"
        cached.write_bytes(b"x" * 64)

        await manager.async_statuses()
        assert any(
            issue_id == "dataset_cache_budget"
            and key == "dataset_cache_budget_warning"
            and placeholders["cache_bytes"] == "64"
            and placeholders["budget_bytes"] == "32"
            for issue_id, key, placeholders in created
        )
        diagnostics = await manager.async_diagnostic_status()
        assert diagnostics["cache_budget_exceeded"] is True

        cached.unlink()
        await manager.async_statuses()
        assert "dataset_cache_budget" in cleared
        diagnostics = await manager.async_diagnostic_status()
        assert diagnostics["cache_budget_exceeded"] is False
    finally:
        await storage.async_close()
