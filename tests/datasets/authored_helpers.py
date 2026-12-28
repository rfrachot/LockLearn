"""Shared helpers: build and install an authored Pack with a fixed test key."""

from __future__ import annotations

import base64
import json
import shutil
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from pathlib import Path

from custom_components.locklearn.core.assets import AssetKind
from custom_components.locklearn.datasets.manager import (
    DatasetManager,
    load_runtime_bundled_datasets,
    load_runtime_dataset_definitions,
    load_runtime_trust_store,
)
from custom_components.locklearn.datasets.policy import RuntimeRegistryPolicy
from custom_components.locklearn.storage import SQLiteStorage, StoragePaths
from datasets.pipeline import (
    BuildAssetInput,
    DatasetBuildResult,
    DatasetBuildSpec,
    SourceFileInput,
    SourceInput,
    build_dataset,
)
from datasets.recipes.authored_pack import AuthoredPackRecipe
from datasets.signing import DatasetSigner

ROOT = Path(__file__).resolve().parents[2]
COMPONENT = ROOT / "custom_components" / "locklearn"
DEMO_CONFIG = ROOT / "datasets" / "configs" / "exercise-demo-1.0.0.json"
DEMO_SOURCE = ROOT / "datasets" / "src" / "exercise_demo" / "pack.jsonl"
DEMO_DATASET = "locklearn:dataset:exercise-demo"
DEMO_PACK_VERSION = "locklearn:pack:exercise-demo:version:1.0.0"
BUILT_AT = datetime(2026, 12, 28, tzinfo=UTC)
KEY_ID = "authored-test"
# Fixed test key, never used outside the tests.
SIGNER = DatasetSigner.from_raw(ed25519=bytes(range(32)), ml_dsa_65_seed=bytes(range(32)))


def demo_assets() -> tuple[BuildAssetInput, ...]:
    """Read the pictures declared by the demonstration build config."""
    rows = json.loads(DEMO_CONFIG.read_text(encoding="utf-8"))["assets"]
    return tuple(
        BuildAssetInput(
            **{
                **row,
                "path": (DEMO_CONFIG.parent / row["path"]).resolve(),
                "kind": AssetKind(row["kind"]),
            }
        )
        for row in rows
    )


def build_pack(
    target: Path,
    *,
    source: Path = DEMO_SOURCE,
    dataset_id: str = DEMO_DATASET,
    source_id: str = "locklearn:original",
    version: str = "1.0.0",
    key_id: str = KEY_ID,
    assets: tuple[BuildAssetInput, ...] | None = None,
    private_registry: Path | None = None,
) -> DatasetBuildResult:
    """Build and sign one authored Pack under ``target``."""
    return build_dataset(
        DatasetBuildSpec(
            dataset_id=dataset_id,
            dataset_version=version,
            built_at=BUILT_AT,
            minimum_locklearn_version="0.0.2",
            build_tool_version="1.0.0",
            signing_key_id=key_id,
            sources=(
                SourceInput(
                    source_id=source_id,
                    upstream_version=version,
                    retrieved_at=BUILT_AT,
                    files=(SourceFileInput(source, "https://example.invalid/pack.jsonl"),),
                ),
            ),
            assets=demo_assets() if assets is None else assets,
            required_free_disk=1024,
        ),
        AuthoredPackRecipe(),
        signer=SIGNER,
        output_directory=target / "dist",
        repository_root=ROOT,
        workspace=target / "workspace",
        private_registry=private_registry,
    )


def staged_component(target: Path) -> tuple[Path, Path]:
    """Copy what a prepared installation needs, and write the public row of the test key."""
    component = target / "locklearn"
    shutil.copytree(COMPONENT / "datasets" / "resources", component / "datasets" / "resources")
    shutil.copytree(COMPONENT / "datasets" / "bundled", component / "datasets" / "bundled")
    row = target / "public-row.json"
    row.write_text(
        json.dumps(
            {
                "key_id": KEY_ID,
                "algorithm": "ed25519+ml-dsa-65",
                "public_key_b64": base64.b64encode(SIGNER.ed25519_public_bytes).decode(),
                "ml_dsa_65_public_key_b64": base64.b64encode(
                    SIGNER.ml_dsa_65_public_bytes
                ).decode(),
                "valid_from": "2026-12-27T00:00:00Z",
                "valid_until": "2027-06-27T00:00:00Z",
                "status": "active",
            }
        ),
        encoding="utf-8",
    )
    return component, row


@asynccontextmanager
async def open_storage(target: Path) -> AsyncIterator[SQLiteStorage]:
    """Open an empty installation."""
    storage = SQLiteStorage(
        StoragePaths(target / "state" / "state.db", target / "content" / "current.db")
    )
    await storage.async_open()
    try:
        yield storage
    finally:
        await storage.async_close()


def manager_for(storage: SQLiteStorage, component: Path) -> DatasetManager:
    """Return the manager a prepared copy of the integration would create."""
    resources = component / "datasets" / "resources"
    return DatasetManager(
        storage=storage,
        transport=None,  # type: ignore[arg-type]
        definitions=load_runtime_dataset_definitions(resources),
        trust_store=load_runtime_trust_store(resources),
        policy=RuntimeRegistryPolicy.from_runtime(resources),
    )


async def install_bundled(storage: SQLiteStorage, component: Path) -> DatasetManager:
    """Install every dataset of a prepared copy, as a start of Home Assistant does."""
    manager = manager_for(storage, component)
    for bundled in load_runtime_bundled_datasets(component / "datasets" / "resources"):
        await manager.async_install_bundled(bundled)
    return manager
