"""Generate a hybrid dataset signing key (Ed25519 + ML-DSA-65).

Private material is written to two files in a new directory outside the
repository, readable by the current user only. It is never printed. Standard
output only carries the public registry row to add to
``custom_components/locklearn/datasets/resources/signing_keys.json``.
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import secrets
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from datasets.signing import DatasetSigner  # noqa: E402

ED25519_SECRET_FILE = "ed25519.b64"
ML_DSA_65_SECRET_FILE = "ml-dsa-65.b64"


def _timestamp(value: str) -> str:
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        raise argparse.ArgumentTypeError("timestamp must include a UTC offset, for example Z")
    return value


def _write_secret(path: Path, raw: bytes) -> None:
    descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(descriptor, "wb") as handle:
        handle.write(base64.b64encode(raw))


def generate(key_id: str, valid_from: str, valid_until: str, secrets_dir: Path) -> dict[str, str]:
    """Create the key files and return the public registry row."""
    if datetime.fromisoformat(valid_until.replace("Z", "+00:00")) <= datetime.fromisoformat(
        valid_from.replace("Z", "+00:00")
    ):
        raise ValueError("valid_until must be later than valid_from")
    target = secrets_dir.resolve()
    if target == ROOT or ROOT in target.parents:
        raise ValueError("the secrets directory must be outside the repository")
    target.mkdir(mode=0o700, parents=False, exist_ok=False)
    ed25519 = secrets.token_bytes(32)
    ml_dsa_65_seed = secrets.token_bytes(32)
    signer = DatasetSigner.from_raw(ed25519=ed25519, ml_dsa_65_seed=ml_dsa_65_seed)
    try:
        _write_secret(target / ED25519_SECRET_FILE, ed25519)
        _write_secret(target / ML_DSA_65_SECRET_FILE, ml_dsa_65_seed)
    except OSError:
        # Never leave half a key behind.
        for name in (ED25519_SECRET_FILE, ML_DSA_65_SECRET_FILE):
            (target / name).unlink(missing_ok=True)
        target.rmdir()
        raise
    return {
        "key_id": key_id,
        "algorithm": "ed25519+ml-dsa-65",
        "public_key_b64": base64.b64encode(signer.ed25519_public_bytes).decode("ascii"),
        "ml_dsa_65_public_key_b64": base64.b64encode(signer.ml_dsa_65_public_bytes).decode("ascii"),
        "valid_from": valid_from,
        "valid_until": valid_until,
        "status": "active",
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--key-id", required=True)
    parser.add_argument("--valid-from", required=True, type=_timestamp)
    parser.add_argument("--valid-until", required=True, type=_timestamp)
    parser.add_argument(
        "--secrets-dir",
        required=True,
        type=Path,
        help="new directory outside the repository; it must not exist yet",
    )
    args = parser.parse_args()
    try:
        row = generate(args.key_id, args.valid_from, args.valid_until, args.secrets_dir)
    except (ValueError, OSError) as err:
        print(f"error: {err}", file=sys.stderr)
        return 2
    print(json.dumps(row, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
