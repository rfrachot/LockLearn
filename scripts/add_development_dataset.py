"""Add a dataset signed with a development key to a staged copy of the integration.

A development key must never reach ``main``: every installation would trust it. This
tool edits a copy made for one private Home Assistant instead. It refuses to touch the
repository. It reads the public registry row of the key, never a private key.

``--private`` also adds the registry that lets this copy accept a ``private:`` dataset
(ADR-0070). That file must never reach ``main`` either.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from custom_components.locklearn.const import is_private_dataset  # noqa: E402
from custom_components.locklearn.datasets.policy import (  # noqa: E402
    PRIVATE_REGISTRY_NAME,
    PrivateRegistryPolicy,
)

PRIVATE_FIELDS = ("private", "secret", "seed")


def add_dataset(
    component: Path, archive: Path, public_row: Path, private_registry: Path | None = None
) -> dict[str, object]:
    """Bundle ``archive`` in ``component`` and trust the key of ``public_row`` there."""
    target = component.resolve()
    if target == ROOT or ROOT in target.parents:
        raise ValueError("the integration copy must be outside the repository")
    resources = target / "datasets" / "resources"
    key = json.loads(public_row.read_text(encoding="utf-8"))
    if any(word in field for field in key for word in PRIVATE_FIELDS):
        raise ValueError("the key file must hold the public registry row only")
    with zipfile.ZipFile(archive) as content:
        manifest = json.loads(content.read("manifest.json"))
    if manifest["signing_key_id"] != key["key_id"]:
        raise ValueError("the dataset is not signed with this key")
    is_private = is_private_dataset(str(manifest["dataset_id"]))
    if is_private and private_registry is None:
        raise ValueError("a private dataset needs its registry: use --private")
    if private_registry is not None:
        if not is_private:
            raise ValueError("--private only applies to a private: dataset")
        _add_private_registry(resources, manifest, private_registry)

    keys_path = resources / "signing_keys.json"
    keys = json.loads(keys_path.read_text(encoding="utf-8"))
    keys["keys"] = [row for row in keys["keys"] if row["key_id"] != key["key_id"]] + [key]
    bundled_path = resources / "bundled_datasets.json"
    bundled = json.loads(bundled_path.read_text(encoding="utf-8"))
    row = {
        "dataset_id": manifest["dataset_id"],
        "version": manifest["dataset_version"],
        "path": f"bundled/{archive.name}",
        "sha256": hashlib.sha256(archive.read_bytes()).hexdigest(),
        "size": archive.stat().st_size,
    }
    bundled["datasets"] = [
        known for known in bundled["datasets"] if known["dataset_id"] != row["dataset_id"]
    ] + [row]
    shutil.copyfile(archive, target / "datasets" / "bundled" / archive.name)
    for path, document in ((keys_path, keys), (bundled_path, bundled)):
        path.write_text(json.dumps(document, indent=2) + "\n", encoding="utf-8", newline="\n")
    return row


def _add_private_registry(
    resources: Path, manifest: dict[str, object], private_registry: Path
) -> None:
    """Let this copy accept the dataset, next to the private datasets it already has."""
    source = private_registry.resolve()
    if ROOT in source.parents:
        raise ValueError("the private registry must be outside the repository")
    added = json.loads(source.read_text(encoding="utf-8"))
    listed = {(row["dataset_id"], row["signing_key_id"]) for row in added["datasets"]}
    if (manifest["dataset_id"], manifest["signing_key_id"]) not in listed:
        raise ValueError("the private registry does not list this dataset with this key")
    path = resources / PRIVATE_REGISTRY_NAME
    known = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}
    merged: dict[str, object] = {"schema_version": 1}
    for field, key in (("datasets", "dataset_id"), ("sources", "id"), ("licenses", "id")):
        rows = {row[key]: row for row in [*known.get(field, []), *added[field]]}
        merged[field] = [rows[name] for name in sorted(rows)]
    path.write_text(
        json.dumps(merged, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n"
    )
    PrivateRegistryPolicy.from_file(path)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("component", type=Path, help="staged copy of custom_components/locklearn")
    parser.add_argument("archive", type=Path, help="signed dataset ZIP")
    parser.add_argument("public_row", type=Path, help="public registry row of the key, as JSON")
    parser.add_argument(
        "--private",
        type=Path,
        metavar="REGISTRY",
        help="private registry, kept outside the repository, that lists the dataset",
    )
    args = parser.parse_args()
    try:
        row = add_dataset(args.component, args.archive, args.public_row, args.private)
    except (ValueError, KeyError, OSError) as err:
        print(f"error: {err}", file=sys.stderr)
        return 2
    print(json.dumps(row, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
