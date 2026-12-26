"""Hybrid Ed25519 + ML-DSA-65 dataset signatures (ADR-0063)."""

from __future__ import annotations

import base64
import hashlib
import json
import stat
import subprocess
import sys
import zipfile
from datetime import UTC, datetime
from pathlib import Path

import pytest
from cryptography.hazmat.primitives.asymmetric.mldsa import MLDSA65PrivateKey

from custom_components.locklearn.datasets import ArchiveStructureError
from custom_components.locklearn.datasets.manager import (
    DatasetManagerError,
    load_runtime_trust_store,
)
from custom_components.locklearn.datasets.trust import (
    ML_DSA_65_CONTEXT,
    KeyStatus,
    KeyUsage,
    SignatureAlgorithm,
    TrustedKey,
    TrustError,
    TrustStore,
)
from datasets.signing import DatasetSigner
from datasets.tools import generate_signing_key

from .test_dataset_package import (
    _TEST_PRIVATE_KEY,
    _TEST_PUBLIC_KEY,
    _TEST_SIGNER,
    _components,
    _key,
    _validate,
    _write_zip,
)

ROOT = Path(__file__).resolve().parents[2]
_FROM = datetime(2026, 1, 1, tzinfo=UTC)
_UNTIL = datetime(2027, 1, 1, tzinfo=UTC)
_BUILT_AT = datetime(2026, 9, 22, tzinfo=UTC)


def _legacy_key(manifest: bytes, *, status: KeyStatus = KeyStatus.DEPRECATED) -> TrustedKey:
    return TrustedKey(
        key_id="test-2026",
        public_key=_TEST_PUBLIC_KEY,
        valid_from=_FROM,
        valid_until=_UNTIL,
        status=status,
        pinned_manifest_sha256=frozenset({hashlib.sha256(manifest).hexdigest()}),
    )


def test_hybrid_package_validates(tmp_path: Path) -> None:
    manifest, signature, payloads = _components(tmp_path)
    package = _write_zip(tmp_path / "ok.zip", manifest, signature, list(payloads.items()))
    validated = _validate(package)
    assert validated.signing_key.algorithm is SignatureAlgorithm.HYBRID


def test_hybrid_key_rejects_package_without_ml_dsa_signature(tmp_path: Path) -> None:
    manifest, signature, payloads = _components(tmp_path)
    package = _write_zip(
        tmp_path / "stripped.zip",
        manifest,
        signature,
        list(payloads.items()),
        include_ml_dsa_signature=False,
    )
    with pytest.raises(TrustError, match="requires an ML-DSA-65 signature"):
        _validate(package)


def test_hybrid_key_rejects_forged_ml_dsa_signature(tmp_path: Path) -> None:
    manifest, signature, payloads = _components(tmp_path)
    other = MLDSA65PrivateKey.from_seed_bytes(bytes(32))
    package = _write_zip(
        tmp_path / "forged-pq.zip",
        manifest,
        signature,
        list(payloads.items()),
        ml_dsa_signature=other.sign(manifest, ML_DSA_65_CONTEXT),
    )
    with pytest.raises(TrustError, match="invalid ML-DSA-65"):
        _validate(package)


def test_hybrid_key_rejects_forged_ed25519_signature(tmp_path: Path) -> None:
    manifest, _signature, payloads = _components(tmp_path)
    package = _write_zip(tmp_path / "forged-ed.zip", manifest, bytes(64), list(payloads.items()))
    with pytest.raises(TrustError, match="invalid Ed25519"):
        _validate(package)


def test_ml_dsa_signature_is_bound_to_the_context(tmp_path: Path) -> None:
    manifest, signature, payloads = _components(tmp_path)
    package = _write_zip(
        tmp_path / "context.zip",
        manifest,
        signature,
        list(payloads.items()),
        ml_dsa_signature=_TEST_SIGNER.ml_dsa_65.sign(manifest, b"another-purpose"),
    )
    with pytest.raises(TrustError, match="invalid ML-DSA-65"):
        _validate(package)


def test_ml_dsa_signature_member_must_have_the_exact_size(tmp_path: Path) -> None:
    manifest, signature, payloads = _components(tmp_path)
    package = _write_zip(
        tmp_path / "short.zip",
        manifest,
        signature,
        list(payloads.items()),
        ml_dsa_signature=b"x" * 100,
    )
    with pytest.raises(ArchiveStructureError, match="3309-byte"):
        _validate(package)


def test_legacy_key_accepts_only_its_pinned_manifest(tmp_path: Path) -> None:
    manifest, signature, payloads = _components(tmp_path)
    package = _write_zip(
        tmp_path / "legacy.zip",
        manifest,
        signature,
        list(payloads.items()),
        include_ml_dsa_signature=False,
    )
    assert _validate(package, key=_legacy_key(manifest)).signing_key.algorithm is (
        SignatureAlgorithm.LEGACY_ED25519
    )
    with pytest.raises(TrustError, match="not pinned"):
        _validate(package, key=_legacy_key(b"another manifest"))
    with pytest.raises(TrustError, match="hybrid signing key"):
        _validate(package, key=_legacy_key(manifest), key_usage=KeyUsage.NEW_BUILD)


def test_legacy_key_rejects_a_validly_signed_new_manifest() -> None:
    """Even a correct Ed25519 signature cannot introduce an unpinned manifest."""
    store = TrustStore((_legacy_key(b"pinned manifest"),))
    forged = b"new manifest"
    with pytest.raises(TrustError, match="not pinned"):
        store.verify(
            key_id="test-2026",
            built_at=_BUILT_AT,
            manifest_bytes=forged,
            signature=_TEST_PRIVATE_KEY.sign(forged),
        )


def test_legacy_key_rejects_an_ml_dsa_signature(tmp_path: Path) -> None:
    manifest, signature, payloads = _components(tmp_path)
    package = _write_zip(tmp_path / "extra.zip", manifest, signature, list(payloads.items()))
    with pytest.raises(TrustError, match="cannot carry"):
        _validate(package, key=_legacy_key(manifest))


def test_trusted_key_shape_rules() -> None:
    with pytest.raises(TrustError, match="must pin"):
        TrustedKey("k", _TEST_PUBLIC_KEY, _FROM, _UNTIL, KeyStatus.DEPRECATED)
    with pytest.raises(TrustError, match="cannot be active"):
        _legacy_key(b"m", status=KeyStatus.ACTIVE)
    with pytest.raises(TrustError, match="1952"):
        TrustedKey(
            "k", _TEST_PUBLIC_KEY, _FROM, _UNTIL, KeyStatus.ACTIVE, ml_dsa_65_public_key=b"short"
        )
    with pytest.raises(TrustError, match="must not pin"):
        TrustedKey(
            "k",
            _TEST_PUBLIC_KEY,
            _FROM,
            _UNTIL,
            KeyStatus.ACTIVE,
            ml_dsa_65_public_key=_TEST_SIGNER.ml_dsa_65_public_bytes,
            pinned_manifest_sha256=frozenset({"0" * 64}),
        )
    with pytest.raises(TrustError, match="lowercase SHA-256"):
        TrustedKey(
            "k",
            _TEST_PUBLIC_KEY,
            _FROM,
            _UNTIL,
            KeyStatus.DEPRECATED,
            pinned_manifest_sha256=frozenset({"ABC"}),
        )
    assert _key().algorithm is SignatureAlgorithm.HYBRID


def test_signer_never_shows_private_material() -> None:
    assert repr(_TEST_SIGNER) == "DatasetSigner(<private keys>)"
    with pytest.raises(ValueError, match="32 raw bytes"):
        DatasetSigner.from_raw(ed25519=b"short", ml_dsa_65_seed=bytes(32))
    with pytest.raises(ValueError, match="32 raw bytes"):
        DatasetSigner.from_raw(ed25519=bytes(32), ml_dsa_65_seed=b"short")


def test_bundled_registry_pins_the_bundled_starter() -> None:
    store = load_runtime_trust_store()
    key = store.resolve("locklearn-starter-2026-01")
    assert key.algorithm is SignatureAlgorithm.LEGACY_ED25519
    assert key.status is KeyStatus.DEPRECATED
    bundled = ROOT / "custom_components/locklearn/datasets/bundled/japanese-starter-1.0.0.zip"
    with zipfile.ZipFile(bundled) as archive:
        digest = hashlib.sha256(archive.read("manifest.json")).hexdigest()
    assert key.pinned_manifest_sha256 == frozenset({digest})


def _registry(tmp_path: Path, row: dict[str, object], *, version: int = 2) -> Path:
    (tmp_path / "signing_keys.json").write_text(
        json.dumps({"schema_version": version, "keys": [row]}), encoding="utf-8"
    )
    return tmp_path


def _hybrid_row() -> dict[str, object]:
    return {
        "key_id": "k",
        "algorithm": "ed25519+ml-dsa-65",
        "public_key_b64": base64.b64encode(_TEST_PUBLIC_KEY).decode(),
        "ml_dsa_65_public_key_b64": base64.b64encode(_TEST_SIGNER.ml_dsa_65_public_bytes).decode(),
        "valid_from": "2026-01-01T00:00:00Z",
        "valid_until": "2027-01-01T00:00:00Z",
        "status": "active",
    }


def test_registry_loads_a_hybrid_key(tmp_path: Path) -> None:
    key = load_runtime_trust_store(_registry(tmp_path, _hybrid_row())).resolve("k")
    assert key.algorithm is SignatureAlgorithm.HYBRID


@pytest.mark.parametrize(
    "change",
    [
        {"algorithm": "rsa"},
        {"algorithm": "ed25519"},
        {"ml_dsa_65_public_key_b64": "AAAA"},
        {"pinned_manifest_sha256": ["0" * 64]},
    ],
)
def test_registry_rejects_inconsistent_rows(tmp_path: Path, change: dict[str, object]) -> None:
    with pytest.raises(DatasetManagerError):
        load_runtime_trust_store(_registry(tmp_path, {**_hybrid_row(), **change}))


def test_registry_rejects_the_old_schema_version(tmp_path: Path) -> None:
    with pytest.raises(DatasetManagerError, match="schema_version must be 2"):
        load_runtime_trust_store(_registry(tmp_path, _hybrid_row(), version=1))


def test_key_generation_writes_private_files_and_prints_public_row(tmp_path: Path) -> None:
    secrets_dir = tmp_path / "keys"
    row = generate_signing_key.generate(
        "locklearn-test", "2027-01-01T00:00:00Z", "2029-01-01T00:00:00Z", secrets_dir
    )
    assert stat.S_IMODE(secrets_dir.stat().st_mode) == 0o700
    private_values = []
    for name in ("ed25519.b64", "ml-dsa-65.b64"):
        path = secrets_dir / name
        assert stat.S_IMODE(path.stat().st_mode) == 0o600
        private_values.append(path.read_text(encoding="ascii"))
        assert len(base64.b64decode(private_values[-1], validate=True)) == 32
    assert all(value not in json.dumps(row) for value in private_values)

    signer = DatasetSigner.from_raw(
        ed25519=base64.b64decode(private_values[0]),
        ml_dsa_65_seed=base64.b64decode(private_values[1]),
    )
    key = load_runtime_trust_store(_registry(tmp_path, dict(row))).resolve("locklearn-test")
    manifest = b"manifest"
    signatures = signer.sign(manifest)
    TrustStore((key,)).verify(
        key_id="locklearn-test",
        built_at=datetime(2027, 6, 1, tzinfo=UTC),
        manifest_bytes=manifest,
        signature=signatures["SIGNATURE.ed25519"],
        ml_dsa_65_signature=signatures["SIGNATURE.ml-dsa-65"],
        usage=KeyUsage.NEW_BUILD,
    )


def test_key_generation_refuses_the_repository_and_existing_directories(tmp_path: Path) -> None:
    with pytest.raises(ValueError, match="outside the repository"):
        generate_signing_key.generate(
            "k",
            "2027-01-01T00:00:00Z",
            "2029-01-01T00:00:00Z",
            ROOT / "datasets" / "staging" / "keys",
        )
    with pytest.raises(FileExistsError):
        generate_signing_key.generate("k", "2027-01-01T00:00:00Z", "2029-01-01T00:00:00Z", tmp_path)


def test_key_generation_command_prints_no_private_material(tmp_path: Path) -> None:
    secrets_dir = tmp_path / "keys"
    completed = subprocess.run(
        [
            sys.executable,
            str(ROOT / "datasets" / "tools" / "generate_signing_key.py"),
            "--key-id",
            "locklearn-test",
            "--valid-from",
            "2027-01-01T00:00:00Z",
            "--valid-until",
            "2029-01-01T00:00:00Z",
            "--secrets-dir",
            str(secrets_dir),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    output = completed.stdout + completed.stderr
    for name in ("ed25519.b64", "ml-dsa-65.b64"):
        assert (secrets_dir / name).read_text(encoding="ascii") not in output
    assert json.loads(completed.stdout)["algorithm"] == "ed25519+ml-dsa-65"


def test_release_build_must_use_a_registered_key(tmp_path: Path) -> None:
    from datasets.tools.build_dataset import _require_registered_key

    manifest, signature, payloads = _components(tmp_path)
    package = _write_zip(tmp_path / "unregistered.zip", manifest, signature, list(payloads.items()))
    with pytest.raises(TrustError, match="unknown signing key"):
        _require_registered_key(package)


@pytest.mark.parametrize(
    "name", ["signature.ml-dsa-65", "SIGNATURE.ML-DSA-65", "SIGNATURE.ml-dsa-65/"]
)
def test_ml_dsa_member_name_variants_are_rejected(tmp_path: Path, name: str) -> None:
    manifest, signature, payloads = _components(tmp_path)
    members: list[tuple[str | zipfile.ZipInfo, bytes]] = list(payloads.items())
    members.append((name, b"" if name.endswith("/") else bytes(3309)))
    package = _write_zip(
        tmp_path / "variant.zip", manifest, signature, members, include_ml_dsa_signature=False
    )
    with pytest.raises(ArchiveStructureError):
        _validate(package)


@pytest.mark.filterwarnings("ignore:Duplicate name")
def test_duplicate_ml_dsa_member_is_rejected(tmp_path: Path) -> None:
    manifest, signature, payloads = _components(tmp_path)
    members: list[tuple[str | zipfile.ZipInfo, bytes]] = list(payloads.items())
    members.append(("SIGNATURE.ml-dsa-65", bytes(3309)))
    package = _write_zip(tmp_path / "dup.zip", manifest, signature, members)
    with pytest.raises(ArchiveStructureError, match="duplicate"):
        _validate(package)


def test_registry_rejects_duplicate_key_ids(tmp_path: Path) -> None:
    (tmp_path / "signing_keys.json").write_text(
        json.dumps({"schema_version": 2, "keys": [_hybrid_row(), _hybrid_row()]}),
        encoding="utf-8",
    )
    with pytest.raises(DatasetManagerError):
        load_runtime_trust_store(tmp_path)


def test_key_generation_refuses_an_inverted_validity_window(tmp_path: Path) -> None:
    with pytest.raises(ValueError, match="later than valid_from"):
        generate_signing_key.generate(
            "k", "2029-01-01T00:00:00Z", "2027-01-01T00:00:00Z", tmp_path / "keys"
        )
    assert not (tmp_path / "keys").exists()


def test_release_workflow_requires_both_secrets_and_a_registered_key() -> None:
    workflow = (ROOT / ".github/workflows/datasets.yml").read_text(encoding="utf-8")
    assert 'test -n "$LOCKLEARN_DATASET_SIGNING_KEY_B64"' in workflow
    assert 'test -n "$LOCKLEARN_DATASET_SIGNING_KEY_MLDSA65_B64"' in workflow
    assert "args+=(--require-registered-key)" in workflow
