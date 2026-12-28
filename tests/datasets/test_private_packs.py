"""Private Packs: accepted by one prepared copy, by nothing else (ADR-0070)."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path
from typing import Any

import pytest

from custom_components.locklearn.datasets import (
    LicensePolicyError,
    OfficialRegistryPolicy,
    PrivateRegistryPolicy,
    RuntimeRegistryPolicy,
)
from custom_components.locklearn.datasets.manager import DatasetDefinition, DatasetManagerError
from datasets.pipeline import DatasetBuildError
from datasets.tools import validate_resources
from scripts.add_development_dataset import add_dataset

from .authored_helpers import (
    COMPONENT,
    KEY_ID,
    ROOT,
    build_pack,
    install_bundled,
    open_storage,
    staged_component,
)

DATASET = "private:dataset:knots"
SOURCE = "private:source:knots"


def _registry(target: Path, **changes: Any) -> Path:
    document: dict[str, Any] = {
        "schema_version": 1,
        "datasets": [{"dataset_id": DATASET, "signing_key_id": KEY_ID}],
        "sources": [
            {
                "id": SOURCE,
                "name": "Knots",
                "provider": "Household",
                "homepage": "urn:private",
                "license_id": "LicenseRef-Private-Use",
                "license_scope": "editorial",
                "attribution_template": "Private use only",
                "adapter_id": "locklearn_editorial",
                "refresh_policy": "none",
                "commercial_compatible": False,
            }
        ],
        "licenses": [
            {
                "id": "LicenseRef-Private-Use",
                "spdx_or_internal_id": "LicenseRef-Private-Use",
                "name": "Private use",
                "version": "",
                "commercial_use_allowed": False,
                "derivatives_allowed": False,
                "share_alike": False,
                "attribution_required": False,
                "official_dataset_allowed": False,
                "allowed_scopes": ["editorial", "asset"],
                "source_url": "urn:private",
                "notes": "",
            }
        ],
        **changes,
    }
    path = target / "registry.json"
    path.write_text(json.dumps(document), encoding="utf-8")
    return path


def _records(target: Path) -> Path:
    rows: list[dict[str, Any]] = [
        {
            "id": "pack",
            "kind": "pack_metadata",
            "payload": {
                "pack_id": "private:pack:knots",
                "version": "1.0.0",
                "name": "Knots",
                "languages": ["fr"],
                "attribution": "Private use only",
            },
        }
    ]
    rows += [
        {"id": key, "kind": "notion", "payload": {"ask": {"fr": ask}, "answer": {"fr": answer}}}
        for key, ask, answer in (
            ("bowline", "Nœud de chaise", "Une boucle qui ne serre pas"),
            ("clove", "Nœud de cabestan", "Il tient une corde sur un poteau"),
            ("reef", "Nœud plat", "Il joint deux cordes de même taille"),
            ("figure-eight", "Nœud en huit", "Il arrête une corde"),
        )
    ]
    path = target / "pack.jsonl"
    path.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    return path


def _build(target: Path, registry: Path | None, **changes: Any) -> Any:
    options: dict[str, Any] = {
        "source": _records(target),
        "dataset_id": DATASET,
        "source_id": SOURCE,
        "assets": (),
        "private_registry": registry,
        **changes,
    }
    return build_pack(target, **options)


async def test_a_prepared_copy_installs_a_private_pack(tmp_path: Path) -> None:
    registry = _registry(tmp_path)
    result = _build(tmp_path, registry)
    component, row = staged_component(tmp_path)
    for _ in range(2):  # Running the tool again changes nothing.
        add_dataset(component, result.archive_path, row, registry)

    async with open_storage(tmp_path) as storage:
        await install_bundled(storage, component)
        packs = {pack["pack_id"]: pack for pack in await storage.async_pack_inventory()}
        assert packs["private:pack:knots"]["private"] is True
        assert packs["private:pack:knots"]["languages"] == ["fr"]
        assert packs["private:pack:knots"]["directions"] == []
        assert packs["locklearn:pack:japanese-starter"]["private"] is False


async def test_the_official_integration_refuses_it(tmp_path: Path) -> None:
    registry = _registry(tmp_path)
    result = _build(tmp_path, registry)
    component, row = staged_component(tmp_path)
    add_dataset(component, result.archive_path, row, registry)
    (component / "datasets" / "resources" / "private_datasets.json").unlink()

    async with open_storage(tmp_path) as storage:
        with pytest.raises(LicensePolicyError, match="accepts no private dataset"):
            await install_bundled(storage, component)
        assert all(not pack["private"] for pack in await storage.async_pack_inventory())


@pytest.mark.parametrize(
    ("changes", "message"),
    [
        (
            {"datasets": [{"dataset_id": "private:dataset:other", "signing_key_id": KEY_ID}]},
            "is not accepted",
        ),
        ({"datasets": [{"dataset_id": DATASET, "signing_key_id": "other"}]}, "unexpected key"),
        (
            {"sources": [{"id": "private:source:other", "license_id": "LicenseRef-Private-Use"}]},
            "unknown private dataset source",
        ),
    ],
)
def test_only_what_the_owner_named_is_accepted(
    tmp_path: Path, changes: dict[str, Any], message: str
) -> None:
    manifest = _build(tmp_path, _registry(tmp_path)).manifest
    policy = PrivateRegistryPolicy.from_file(_registry(tmp_path, **changes))
    with pytest.raises(LicensePolicyError, match=message):
        policy.validate(manifest)


def test_the_official_policy_never_softens(tmp_path: Path) -> None:
    manifest = _build(tmp_path, _registry(tmp_path)).manifest
    with pytest.raises(LicensePolicyError, match="cannot be an official dataset"):
        OfficialRegistryPolicy.from_runtime().validate(manifest)
    with pytest.raises(LicensePolicyError, match="accepts no private dataset"):
        RuntimeRegistryPolicy.from_runtime().validate(manifest)
    with pytest.raises(LicensePolicyError, match="without the private: prefix"):
        PrivateRegistryPolicy.from_file(
            _registry(
                tmp_path,
                datasets=[{"dataset_id": "locklearn:dataset:x", "signing_key_id": KEY_ID}],
            )
        )
    with pytest.raises(DatasetManagerError, match="public catalog"):
        DatasetDefinition(
            dataset_id=DATASET,
            name="Knots",
            catalog_url="https://example.invalid/catalog.json",
            artifact_hosts=frozenset({"example.invalid"}),
        )


def test_the_build_keeps_private_files_out_of_the_repository(tmp_path: Path) -> None:
    registry = _registry(tmp_path)
    with pytest.raises(DatasetBuildError, match="requires a private registry"):
        _build(tmp_path, None)
    with pytest.raises(DatasetBuildError, match="outside the repository"):
        _build(tmp_path, registry, source=ROOT / "datasets" / "src" / "japanese_starter.jsonl")
    with pytest.raises(DatasetBuildError, match="outside the repository"):
        build_pack(
            ROOT / "datasets" / "staging" / "never-created",
            source=_records(tmp_path),
            dataset_id=DATASET,
            source_id=SOURCE,
            assets=(),
            private_registry=registry,
        )
    assert not (ROOT / "datasets" / "staging" / "never-created").exists()
    with pytest.raises(DatasetBuildError, match="only applies to a private"):
        build_pack(tmp_path, private_registry=registry)


def test_the_tool_asks_for_the_registry_and_never_edits_the_repository(tmp_path: Path) -> None:
    registry = _registry(tmp_path)
    archive = _build(tmp_path, registry).archive_path
    component, row = staged_component(tmp_path)
    with pytest.raises(ValueError, match="needs its registry"):
        add_dataset(component, archive, row)
    with pytest.raises(ValueError, match="outside the repository"):
        add_dataset(COMPONENT, archive, row, registry)
    other = _registry(tmp_path, datasets=[])
    with pytest.raises(ValueError, match="does not list this dataset"):
        add_dataset(component, archive, row, other)
    assert not (component / "datasets" / "resources" / "private_datasets.json").exists()


def test_the_tool_runs_from_the_command_line() -> None:
    result = subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "add_development_dataset.py"), "--help"],
        capture_output=True,
        text=True,
        check=True,
        cwd=ROOT.parent,
    )
    assert "--private" in result.stdout


def test_main_accepts_no_private_dataset() -> None:
    assert not (COMPONENT / "datasets" / "resources" / "private_datasets.json").exists()
    validate_resources.validate()
