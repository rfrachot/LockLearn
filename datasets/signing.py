"""Build-side hybrid signer for dataset manifests.

The signer holds private keys, so it lives with the build tools and is never
imported by the integration. The integration only knows public keys
(``custom_components/locklearn/datasets/trust.py``).
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.asymmetric.mldsa import MLDSA65PrivateKey

from custom_components.locklearn.datasets.trust import (
    ML_DSA_65_CONTEXT,
    KeyStatus,
    TrustedKey,
)

ED25519_SIGNATURE_MEMBER = "SIGNATURE.ed25519"
ML_DSA_65_SIGNATURE_MEMBER = "SIGNATURE.ml-dsa-65"
_KEY_MATERIAL_BYTES = 32


@dataclass(frozen=True, slots=True, repr=False)
class DatasetSigner:
    """Ed25519 and ML-DSA-65 private keys that sign one manifest together."""

    ed25519: Ed25519PrivateKey
    ml_dsa_65: MLDSA65PrivateKey

    def __repr__(self) -> str:
        return "DatasetSigner(<private keys>)"

    @classmethod
    def from_raw(cls, *, ed25519: bytes, ml_dsa_65_seed: bytes) -> DatasetSigner:
        """Build a signer from a raw Ed25519 private key and an ML-DSA-65 seed."""
        if len(ed25519) != _KEY_MATERIAL_BYTES:
            raise ValueError("Ed25519 private key must be exactly 32 raw bytes")
        if len(ml_dsa_65_seed) != _KEY_MATERIAL_BYTES:
            raise ValueError("ML-DSA-65 seed must be exactly 32 raw bytes")
        return cls(
            ed25519=Ed25519PrivateKey.from_private_bytes(ed25519),
            ml_dsa_65=MLDSA65PrivateKey.from_seed_bytes(ml_dsa_65_seed),
        )

    @property
    def ed25519_public_bytes(self) -> bytes:
        """Return the raw Ed25519 public key."""
        return self.ed25519.public_key().public_bytes(
            serialization.Encoding.Raw, serialization.PublicFormat.Raw
        )

    @property
    def ml_dsa_65_public_bytes(self) -> bytes:
        """Return the raw ML-DSA-65 public key."""
        return self.ml_dsa_65.public_key().public_bytes_raw()

    def sign(self, manifest_bytes: bytes) -> dict[str, bytes]:
        """Return both detached signatures, keyed by archive member name.

        The ML-DSA-65 signature is randomized: two builds of the same manifest
        give different bytes for that member. Reproducibility is judged on the
        manifest and its canonical content hash, not on the signature bytes.
        """
        return {
            ED25519_SIGNATURE_MEMBER: self.ed25519.sign(manifest_bytes),
            ML_DSA_65_SIGNATURE_MEMBER: self.ml_dsa_65.sign(manifest_bytes, ML_DSA_65_CONTEXT),
        }

    def trusted_key(
        self,
        key_id: str,
        *,
        valid_from: datetime,
        valid_until: datetime,
        status: KeyStatus = KeyStatus.ACTIVE,
    ) -> TrustedKey:
        """Return the public registry entry matching this signer."""
        return TrustedKey(
            key_id=key_id,
            public_key=self.ed25519_public_bytes,
            valid_from=valid_from,
            valid_until=valid_until,
            status=status,
            ml_dsa_65_public_key=self.ml_dsa_65_public_bytes,
        )
