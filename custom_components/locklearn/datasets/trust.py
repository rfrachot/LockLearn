"""Dataset signing trust registry and historical-key semantics.

New datasets carry a hybrid signature: Ed25519 and ML-DSA-65 (FIPS 204) over the
same manifest bytes, and both must verify. A key that only has an Ed25519 part
is a legacy key: it is accepted only for manifests whose SHA-256 is pinned in
the registry, so a forged Ed25519 signature cannot introduce new content.
"""

from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum

from cryptography.exceptions import InvalidSignature, UnsupportedAlgorithm
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

try:
    from cryptography.hazmat.primitives.asymmetric.mldsa import MLDSA65PublicKey
except ImportError as err:  # cryptography < 48, shipped before Home Assistant 2026.6
    raise ImportError(
        "LockLearn requires Home Assistant 2026.6 or newer: dataset signatures need "
        "ML-DSA support from cryptography 48"
    ) from err

ED25519_PUBLIC_KEY_BYTES = 32
ED25519_SIGNATURE_BYTES = 64
ML_DSA_65_PUBLIC_KEY_BYTES = 1952
ML_DSA_65_SIGNATURE_BYTES = 3309
# Domain separation for the ML-DSA part (FIPS 204 context string).
ML_DSA_65_CONTEXT = b"locklearn/dataset-manifest/v1"

_SHA256_HEX = re.compile(r"[0-9a-f]{64}")


class TrustError(ValueError):
    """Raised when a signing key or signature is not trusted."""


class KeyStatus(StrEnum):
    """Lifecycle state for a trusted public signing key."""

    ACTIVE = "active"
    DEPRECATED = "deprecated"
    REVOKED = "revoked"


class SignatureAlgorithm(StrEnum):
    """Signature scheme a trusted key requires."""

    HYBRID = "ed25519+ml-dsa-65"
    LEGACY_ED25519 = "ed25519"


class KeyUsage(StrEnum):
    """Whether validating an historical artifact or authorizing a new build."""

    HISTORICAL = "historical"
    NEW_BUILD = "new_build"


@dataclass(frozen=True, slots=True)
class TrustedKey:
    """One public signing key and its signed-build validity interval.

    ``public_key`` is the Ed25519 part. A hybrid key also has
    ``ml_dsa_65_public_key``. A key without it is a legacy key and must list the
    manifests it may still vouch for in ``pinned_manifest_sha256``.
    """

    key_id: str
    public_key: bytes
    valid_from: datetime
    valid_until: datetime
    status: KeyStatus
    ml_dsa_65_public_key: bytes | None = None
    pinned_manifest_sha256: frozenset[str] = frozenset()

    def __post_init__(self) -> None:
        if not self.key_id:
            raise TrustError("key_id is required")
        if len(self.public_key) != ED25519_PUBLIC_KEY_BYTES:
            raise TrustError("Ed25519 public keys must contain exactly 32 raw bytes")
        if self.ml_dsa_65_public_key is None:
            if not self.pinned_manifest_sha256:
                raise TrustError("an Ed25519-only key must pin the manifests it may vouch for")
            if self.status is KeyStatus.ACTIVE:
                raise TrustError("an Ed25519-only key cannot be active")
        else:
            if len(self.ml_dsa_65_public_key) != ML_DSA_65_PUBLIC_KEY_BYTES:
                raise TrustError("ML-DSA-65 public keys must contain exactly 1952 raw bytes")
            if self.pinned_manifest_sha256:
                raise TrustError("a hybrid key must not pin manifests")
        if any(not _SHA256_HEX.fullmatch(digest) for digest in self.pinned_manifest_sha256):
            raise TrustError("pinned manifest digests must be lowercase SHA-256")
        if self.valid_from.tzinfo is None or self.valid_until.tzinfo is None:
            raise TrustError("key validity timestamps must be timezone-aware")
        if self.valid_until <= self.valid_from:
            raise TrustError("key valid_until must be later than valid_from")

    @property
    def algorithm(self) -> SignatureAlgorithm:
        """Return the signature scheme this key requires."""
        if self.ml_dsa_65_public_key is None:
            return SignatureAlgorithm.LEGACY_ED25519
        return SignatureAlgorithm.HYBRID


class TrustStore:
    """Immutable-by-construction registry containing public keys only."""

    def __init__(self, keys: tuple[TrustedKey, ...]) -> None:
        self._keys = {key.key_id: key for key in keys}
        if len(self._keys) != len(keys):
            raise TrustError("duplicate signing key_id")

    def resolve(self, key_id: str) -> TrustedKey:
        """Resolve a public key without treating manifest data as trust material."""
        try:
            return self._keys[key_id]
        except KeyError as err:
            raise TrustError(f"unknown signing key: {key_id}") from err

    def verify(
        self,
        *,
        key_id: str,
        built_at: datetime,
        manifest_bytes: bytes,
        signature: bytes,
        ml_dsa_65_signature: bytes | None = None,
        usage: KeyUsage = KeyUsage.HISTORICAL,
    ) -> TrustedKey:
        """Verify exact manifest bytes and enforce status at the signed build time.

        The scheme comes from the trusted key, never from the artifact: a hybrid
        key requires both signatures, so removing one cannot downgrade the check.
        """
        key = self.resolve(key_id)
        if len(signature) != ED25519_SIGNATURE_BYTES:
            raise TrustError("SIGNATURE.ed25519 must contain exactly 64 raw bytes")
        try:
            Ed25519PublicKey.from_public_bytes(key.public_key).verify(signature, manifest_bytes)
        except InvalidSignature as err:
            raise TrustError("invalid Ed25519 manifest signature") from err
        if key.ml_dsa_65_public_key is None:
            if ml_dsa_65_signature is not None:
                raise TrustError("an Ed25519-only key cannot carry an ML-DSA-65 signature")
            if usage is KeyUsage.NEW_BUILD:
                raise TrustError("new builds require a hybrid signing key")
            if hashlib.sha256(manifest_bytes).hexdigest() not in key.pinned_manifest_sha256:
                raise TrustError("manifest is not pinned for this Ed25519-only key")
        else:
            if ml_dsa_65_signature is None:
                raise TrustError("this signing key requires an ML-DSA-65 signature")
            if len(ml_dsa_65_signature) != ML_DSA_65_SIGNATURE_BYTES:
                raise TrustError("SIGNATURE.ml-dsa-65 must contain exactly 3309 raw bytes")
            try:
                MLDSA65PublicKey.from_public_bytes(key.ml_dsa_65_public_key).verify(
                    ml_dsa_65_signature, manifest_bytes, ML_DSA_65_CONTEXT
                )
            except (InvalidSignature, ValueError) as err:
                raise TrustError("invalid ML-DSA-65 manifest signature") from err
            except UnsupportedAlgorithm as err:
                raise TrustError("ML-DSA-65 is not supported by this installation") from err
        if key.status is KeyStatus.REVOKED:
            raise TrustError(f"signing key is revoked: {key_id}")
        if usage is KeyUsage.NEW_BUILD and key.status is not KeyStatus.ACTIVE:
            raise TrustError("new builds require an active signing key")
        if not key.valid_from <= built_at < key.valid_until:
            raise TrustError("signing key was not valid at manifest built_at")
        return key
