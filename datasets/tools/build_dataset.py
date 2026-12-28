"""CLI wrapper for the P1.8 build pipeline."""

from __future__ import annotations

import argparse
import base64
import importlib
import json
import os
import zipfile
from datetime import datetime
from pathlib import Path
from typing import cast

from custom_components.locklearn.const import is_private_dataset
from custom_components.locklearn.core.assets import AssetKind
from custom_components.locklearn.datasets import parse_manifest
from custom_components.locklearn.datasets.manager import load_runtime_trust_store
from custom_components.locklearn.datasets.trust import KeyUsage
from datasets.pipeline import (
    BuildAssetInput,
    DatasetBuildSpec,
    DatasetRecipe,
    SourceFileInput,
    SourceInput,
    build_dataset,
    fetch_snapshot,
    should_publish,
)
from datasets.signing import DatasetSigner


def _timestamp(value: str) -> datetime:
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise ValueError("timestamps must be timezone-aware")
    return parsed


def _load_recipe(reference: str) -> DatasetRecipe:
    module_name, separator, attribute_name = reference.partition(":")
    if not separator or not module_name or not attribute_name:
        raise ValueError("recipe must use module:attribute syntax")
    value = getattr(importlib.import_module(module_name), attribute_name)
    recipe = value() if isinstance(value, type) else value
    if not hasattr(recipe, "materialize"):
        raise ValueError("recipe object must implement materialize()")
    return cast(DatasetRecipe, recipe)


_ED25519_ENV = "LOCKLEARN_DATASET_SIGNING_KEY_B64"
_ML_DSA_65_ENV = "LOCKLEARN_DATASET_SIGNING_KEY_MLDSA65_B64"


def _secret(name: str) -> bytes:
    encoded = os.environ.get(name)
    if not encoded:
        raise ValueError(f"{name} is required")
    try:
        raw = base64.b64decode(encoded, validate=True)
    except ValueError:
        # Never chain the original error: its message may quote the secret.
        raise ValueError(f"{name} is not valid base64") from None
    if len(raw) != 32:
        raise ValueError(f"{name} must decode to exactly 32 raw bytes")
    return raw


def _signer() -> DatasetSigner:
    return DatasetSigner.from_raw(
        ed25519=_secret(_ED25519_ENV),
        ml_dsa_65_seed=_secret(_ML_DSA_65_ENV),
    )


def _previous_manifest(path: Path | None):
    if path is None:
        return None
    with zipfile.ZipFile(path) as archive:
        return parse_manifest(archive.read("manifest.json"))


def _source_build_rows(repository_root: Path) -> dict[str, dict[str, object]]:
    document = json.loads(
        (repository_root / "datasets" / "resources" / "source_builds.json").read_text(
            encoding="utf-8"
        )
    )
    rows = document.get("sources")
    if not isinstance(rows, list):
        raise ValueError("source build registry sources must be an array")
    result: dict[str, dict[str, object]] = {}
    for raw in rows:
        if not isinstance(raw, dict) or not isinstance(raw.get("source_id"), str):
            raise ValueError("invalid source build registry row")
        result[str(raw["source_id"])] = dict(raw)
    return result


def _validate_fetch_url(row: dict[str, object], fetch_url: str) -> int:
    mode = row.get("fetch_mode")
    registered_url = row.get("download_url")
    if mode == "local":
        raise ValueError("local source cannot be fetched from the network")
    if mode == "direct" and fetch_url != registered_url:
        raise ValueError("direct source fetch_url must match the registered download_url")
    if mode == "template":
        if not isinstance(registered_url, str) or "{language}" not in registered_url:
            raise ValueError("template source has an invalid registered download_url")
        prefix, suffix = registered_url.split("{language}", 1)
        if not fetch_url.startswith(prefix) or not fetch_url.endswith(suffix):
            raise ValueError("template source fetch_url does not match its registered pattern")
    if mode == "recipe_url" and not fetch_url.startswith("https://"):
        raise ValueError("recipe_url sources require an explicit HTTPS fetch_url")
    maximum = row.get("maximum_bytes")
    if isinstance(maximum, bool) or not isinstance(maximum, int) or maximum < 1:
        raise ValueError("source build registry has an invalid maximum_bytes")
    return maximum


def _load_config(
    path: Path,
    *,
    workspace: Path,
    repository_root: Path,
    source_root: Path | None = None,
) -> tuple[DatasetBuildSpec, DatasetRecipe]:
    document = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(document, dict):
        raise ValueError("build config root must be an object")
    private = is_private_dataset(str(document["dataset_id"]))
    if private and repository_root in path.parents:
        raise ValueError("the build config of a private dataset must be outside the repository")
    base = path.parent if source_root is None else source_root
    sources: list[SourceInput] = []
    source_build_rows = {} if private else _source_build_rows(repository_root)
    for raw_source in document.get("sources", []):
        if not isinstance(raw_source, dict):
            raise ValueError("source config must be an object")
        source_id = str(raw_source["source_id"])
        source_build_row = source_build_rows.get(source_id)
        if source_build_row is None and not private:
            raise ValueError(f"unknown source build ID: {source_id}")
        files: list[SourceFileInput] = []
        for index, raw_file in enumerate(raw_source.get("files", [])):
            if not isinstance(raw_file, dict):
                raise ValueError("source file config must be an object")
            source_url = str(raw_file["source_url"])
            local_path_value = raw_file.get("path")
            fetch_url = raw_file.get("fetch_url")
            if local_path_value is None:
                if source_build_row is None:
                    raise ValueError("a private source is read from a local path only")
                if not isinstance(fetch_url, str) or not fetch_url:
                    raise ValueError("source file requires path or fetch_url")
                registered_maximum = _validate_fetch_url(source_build_row, fetch_url)
                requested_maximum = raw_file.get("maximum_bytes", registered_maximum)
                if (
                    isinstance(requested_maximum, bool)
                    or not isinstance(requested_maximum, int)
                    or requested_maximum < 1
                    or requested_maximum > registered_maximum
                ):
                    raise ValueError(
                        f"source file maximum_bytes exceeds registry limit for {source_id}"
                    )
                filename = str(raw_file.get("filename") or f"{source_id}-{index}.raw")
                local_path = workspace / "downloads" / filename
                fetch_snapshot(fetch_url, local_path, maximum_bytes=requested_maximum)
            else:
                local_path = (base / str(local_path_value)).resolve()
            files.append(SourceFileInput(local_path, source_url))
        sources.append(
            SourceInput(
                source_id=source_id,
                upstream_version=str(raw_source["upstream_version"]),
                upstream_date=(
                    None
                    if raw_source.get("upstream_date") is None
                    else str(raw_source["upstream_date"])
                ),
                retrieved_at=_timestamp(str(raw_source["retrieved_at"])),
                files=tuple(files),
                snapshot_url=(
                    None
                    if raw_source.get("snapshot_url") is None
                    else str(raw_source["snapshot_url"])
                ),
            )
        )
    assets: list[BuildAssetInput] = []
    for raw_asset in document.get("assets", []):
        if not isinstance(raw_asset, dict):
            raise ValueError("asset config must be an object")
        local_path = (base / str(raw_asset["path"])).resolve()
        raw_kind = raw_asset["kind"]
        if not isinstance(raw_kind, str):
            raise ValueError("asset kind must be a string")
        assets.append(
            BuildAssetInput(
                asset_id=str(raw_asset["asset_id"]),
                source_id=str(raw_asset["source_id"]),
                source_record_id=str(raw_asset["source_record_id"]),
                path=local_path,
                archive_path=str(raw_asset["archive_path"]),
                kind=AssetKind(raw_kind),
                mime_type=str(raw_asset["mime_type"]),
                attribution=str(raw_asset.get("attribution", "")),
                license_id=(
                    None if raw_asset.get("license_id") is None else str(raw_asset["license_id"])
                ),
                width=(None if raw_asset.get("width") is None else int(raw_asset["width"])),
                height=(None if raw_asset.get("height") is None else int(raw_asset["height"])),
                author=(None if raw_asset.get("author") is None else str(raw_asset["author"])),
                modified_from_source=bool(raw_asset.get("modified_from_source", False)),
            )
        )

    spec = DatasetBuildSpec(
        dataset_id=str(document["dataset_id"]),
        dataset_version=str(document["dataset_version"]),
        built_at=_timestamp(str(document["built_at"])),
        minimum_locklearn_version=str(document["minimum_locklearn_version"]),
        build_tool_version=str(document["build_tool_version"]),
        signing_key_id=str(document["signing_key_id"]),
        sources=tuple(sources),
        assets=tuple(assets),
        added_count=int(document.get("added_count", 0)),
        changed_count=int(document.get("changed_count", 0)),
        removed_count=int(document.get("removed_count", 0)),
        required_free_disk=int(document.get("required_free_disk", 0)),
    )
    return spec, _load_recipe(str(document["recipe"]))


def _require_registered_key(archive_path: Path) -> None:
    """Refuse a build that no installed integration could verify."""
    with zipfile.ZipFile(archive_path) as archive:
        manifest_bytes = archive.read("manifest.json")
        try:
            signature = archive.read("SIGNATURE.ed25519")
            ml_dsa_65_signature = archive.read("SIGNATURE.ml-dsa-65")
        except KeyError as err:
            raise ValueError("the built archive does not carry both signatures") from err
    manifest = parse_manifest(manifest_bytes)
    load_runtime_trust_store().verify(
        key_id=manifest.signing_key_id,
        built_at=manifest.built_at,
        manifest_bytes=manifest_bytes,
        signature=signature,
        ml_dsa_65_signature=ml_dsa_65_signature,
        usage=KeyUsage.NEW_BUILD,
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("config", type=Path)
    parser.add_argument("--output", type=Path, default=Path("datasets/dist"))
    parser.add_argument("--workspace", type=Path, default=Path("datasets/staging/build"))
    parser.add_argument("--previous", type=Path)
    parser.add_argument("--repository-root", type=Path, default=Path.cwd())
    parser.add_argument(
        "--source-root",
        type=Path,
        help="folder of the source and asset paths; the folder of the config by default",
    )
    parser.add_argument(
        "--private-registry",
        type=Path,
        help="registry of a private: dataset, kept outside the repository (ADR-0070)",
    )
    parser.add_argument(
        "--require-registered-key",
        action="store_true",
        help="fail unless the bundled key registry accepts the new signatures",
    )
    args = parser.parse_args()

    args.workspace.mkdir(parents=True, exist_ok=True)
    repository_root = args.repository_root.resolve()
    spec, recipe = _load_config(
        args.config.resolve(),
        workspace=args.workspace.resolve(),
        repository_root=repository_root,
        source_root=None if args.source_root is None else args.source_root.resolve(),
    )
    result = build_dataset(
        spec,
        recipe,
        signer=_signer(),
        output_directory=args.output.resolve(),
        repository_root=repository_root,
        workspace=args.workspace.resolve(),
        private_registry=args.private_registry,
    )
    if args.require_registered_key:
        _require_registered_key(result.archive_path)
    publish = should_publish(_previous_manifest(args.previous), result.manifest)
    print(
        json.dumps(
            {
                "archive": str(result.archive_path),
                "canonical_content_hash": result.canonical_content_hash,
                "checksum": str(result.archive_sha256_path),
                "publish": publish,
            },
            sort_keys=True,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
