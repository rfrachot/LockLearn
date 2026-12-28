"""Add a dataset signed with a development key to a staged copy of the integration.

A development key must never reach ``main``: every installation would trust it. This
tool edits a copy made for one private Home Assistant instead. It refuses to touch the
repository. It reads the public registry row of the key, never a private key.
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
PRIVATE_FIELDS = ("private", "secret", "seed")


def add_dataset(component: Path, archive: Path, public_row: Path) -> dict[str, object]:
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


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("component", type=Path, help="staged copy of custom_components/locklearn")
    parser.add_argument("archive", type=Path, help="signed dataset ZIP")
    parser.add_argument("public_row", type=Path, help="public registry row of the key, as JSON")
    args = parser.parse_args()
    try:
        row = add_dataset(args.component, args.archive, args.public_row)
    except (ValueError, KeyError, OSError) as err:
        print(f"error: {err}", file=sys.stderr)
        return 2
    print(json.dumps(row, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
