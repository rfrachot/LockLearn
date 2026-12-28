"""Registry-backed dataset license and provenance policies.

``OfficialRegistryPolicy`` governs everything LockLearn may share. A ``private:`` dataset
goes to ``PrivateRegistryPolicy`` instead, which only accepts what a file added to one
prepared copy of the integration lists by name (ADR-0070).
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Protocol

from ..const import is_private_dataset
from .manifest import DatasetManifest


class LicensePolicyError(ValueError):
    """Raised when signed declarations fail the local official-data policy."""


PRIVATE_REGISTRY_NAME = "private_datasets.json"
_ALLOWED_LICENSE_SCOPES = frozenset({"software", "editorial", "dataset", "asset"})


@dataclass(frozen=True, slots=True)
class LicensePolicyRecord:
    """Acceptance facts owned by LockLearn rather than by a package."""

    license_id: str
    commercial_use_allowed: bool
    derivatives_allowed: bool
    official_dataset_allowed: bool
    allowed_scopes: frozenset[str] = frozenset({"dataset", "editorial", "asset"})
    attribution_required: bool = False
    share_alike: bool = False


@dataclass(frozen=True, slots=True)
class SourcePolicyRecord:
    """Known source and the audited import/provenance contract attached to it."""

    source_id: str
    license_id: str
    license_scope: str = "dataset"
    commercial_compatible: bool = True
    required_provenance: tuple[str, ...] = ()
    field_allowlist: frozenset[str] | None = None
    excluded_fields: frozenset[str] = frozenset()


class OfficialRegistryPolicy:
    """Official-package policy loaded from the canonical project registries."""

    def __init__(
        self,
        *,
        licenses: tuple[LicensePolicyRecord, ...],
        sources: tuple[SourcePolicyRecord, ...],
    ) -> None:
        self._licenses = {record.license_id: record for record in licenses}
        self._sources = {record.source_id: record for record in sources}
        if len(self._licenses) != len(licenses):
            raise LicensePolicyError("duplicate license ID in registry")
        if len(self._sources) != len(sources):
            raise LicensePolicyError("duplicate source ID in registry")
        for license_record in licenses:
            if not license_record.allowed_scopes:
                raise LicensePolicyError(
                    f"license has no allowed usage scope: {license_record.license_id}"
                )
            if not license_record.allowed_scopes <= _ALLOWED_LICENSE_SCOPES:
                raise LicensePolicyError(
                    f"license has unknown usage scope: {license_record.license_id}"
                )
        for source in sources:
            if source.license_scope not in _ALLOWED_LICENSE_SCOPES - {"software"}:
                raise LicensePolicyError(f"source has invalid license scope: {source.source_id}")
            if source.field_allowlist is not None and (
                source.field_allowlist & source.excluded_fields
            ):
                raise LicensePolicyError(
                    f"source allowlist overlaps excluded fields: {source.source_id}"
                )

    @classmethod
    def from_repository(cls, root: Path | None = None) -> OfficialRegistryPolicy:
        """Load canonical build-time registries, falling back to bundled runtime copies."""
        repository_root = root or Path(__file__).resolve().parents[3]
        resources = repository_root / "datasets" / "resources"
        if not resources.is_dir():
            resources = Path(__file__).resolve().parent / "resources"
        return cls.from_resource_directory(resources)

    @classmethod
    def from_runtime(cls) -> OfficialRegistryPolicy:
        """Load source/license policy bundled with the installed integration."""
        return cls.from_resource_directory(Path(__file__).resolve().parent / "resources")

    @classmethod
    def from_resource_directory(cls, resources: Path) -> OfficialRegistryPolicy:
        """Load one canonical source/license registry directory."""
        licenses_document = _load_object(resources / "licenses.json")
        sources_document = _load_object(resources / "sources.json")
        licenses = tuple(
            LicensePolicyRecord(
                license_id=_required_string(row, "id"),
                commercial_use_allowed=_required_bool(row, "commercial_use_allowed"),
                derivatives_allowed=_required_bool(row, "derivatives_allowed"),
                official_dataset_allowed=_required_bool(row, "official_dataset_allowed"),
                allowed_scopes=frozenset(_required_string_list(row, "allowed_scopes")),
                attribution_required=_required_bool(row, "attribution_required"),
                share_alike=_required_bool(row, "share_alike"),
            )
            for row in _rows(licenses_document, "licenses")
        )
        sources = tuple(
            SourcePolicyRecord(
                source_id=_required_string(row, "id"),
                license_id=_required_string(row, "license_id"),
                license_scope=_required_string(row, "license_scope"),
                commercial_compatible=_required_bool(row, "commercial_compatible"),
                required_provenance=tuple(_optional_string_list(row, "required_provenance")),
                field_allowlist=(
                    None
                    if row.get("field_allowlist") is None
                    else frozenset(_optional_string_list(row, "field_allowlist"))
                ),
                excluded_fields=frozenset(_optional_string_list(row, "excluded_by_default")),
            )
            for row in _rows(sources_document, "sources")
        )
        return cls(licenses=licenses, sources=sources)

    def validate(self, manifest: DatasetManifest) -> None:
        """Reject unknown, NC, ND, ambiguous, or scope-incompatible declarations."""
        if is_private_dataset(manifest.dataset_id):
            raise LicensePolicyError("a private dataset cannot be an official dataset")
        declared_license_ids = {record.license_id for record in manifest.licenses}
        for license_id in declared_license_ids:
            record = self._licenses.get(license_id)
            if record is None:
                raise LicensePolicyError(f"unknown official dataset license: {license_id}")
            if not record.commercial_use_allowed:
                raise LicensePolicyError(f"license forbids commercial use: {license_id}")
            if not record.derivatives_allowed:
                raise LicensePolicyError(f"license forbids derivatives: {license_id}")
            if not record.official_dataset_allowed:
                raise LicensePolicyError(
                    f"license is not approved for official datasets: {license_id}"
                )

        required_license_ids: set[str] = set()
        for source in manifest.sources:
            registry_source = self._sources.get(source.source_id)
            if registry_source is None:
                raise LicensePolicyError(f"unknown official dataset source: {source.source_id}")
            if not registry_source.commercial_compatible:
                raise LicensePolicyError(
                    f"source is not commercially compatible: {source.source_id}"
                )
            license_record = self._licenses.get(registry_source.license_id)
            if license_record is None:
                raise LicensePolicyError(
                    f"source registry references unknown license: {registry_source.source_id}"
                )
            if registry_source.license_scope not in license_record.allowed_scopes:
                raise LicensePolicyError(
                    f"license scope is not allowed for source: {registry_source.source_id}"
                )
            required_license_ids.add(registry_source.license_id)
        missing = required_license_ids - declared_license_ids
        if missing:
            raise LicensePolicyError(
                f"source registry licenses are not declared: {sorted(missing)}"
            )

    def validate_import_fields(self, source_id: str, fields: set[str]) -> None:
        """Enforce audited field boundaries before a future adapter emits official data."""
        source = self._source(source_id)
        if source.field_allowlist is not None:
            disallowed = fields - source.field_allowlist
            if disallowed:
                raise LicensePolicyError(
                    f"source fields are not allowlisted for {source_id}: {sorted(disallowed)}"
                )
        excluded = fields & source.excluded_fields
        if excluded:
            raise LicensePolicyError(
                f"source fields are excluded by policy for {source_id}: {sorted(excluded)}"
            )

    def validate_provenance_fields(self, source_id: str, fields: set[str]) -> None:
        """Require source-specific attribution/provenance fields at import time."""
        source = self._source(source_id)
        missing = set(source.required_provenance) - fields
        if missing:
            raise LicensePolicyError(
                f"required provenance is missing for {source_id}: {sorted(missing)}"
            )

    def _source(self, source_id: str) -> SourcePolicyRecord:
        try:
            return self._sources[source_id]
        except KeyError as err:
            raise LicensePolicyError(f"unknown official dataset source: {source_id}") from err


@dataclass(frozen=True, slots=True)
class PrivateDatasetGrant:
    """One private dataset that a prepared copy of the integration accepts."""

    dataset_id: str
    signing_key_id: str
    source_ids: frozenset[str]
    license_ids: frozenset[str]


class PrivateRegistryPolicy:
    """Accept only the private datasets listed by the owner of one installation.

    The license facts are not judged here, since nothing is shared: the dataset, its key,
    its sources and its licenses must each be named. Signature, archive, limits,
    provenance and content checks stay the same as for an official dataset.
    """

    def __init__(self, grants: tuple[PrivateDatasetGrant, ...]) -> None:
        self._grants = {grant.dataset_id: grant for grant in grants}
        if len(self._grants) != len(grants):
            raise LicensePolicyError("duplicate private dataset ID in registry")
        for grant in grants:
            if not is_private_dataset(grant.dataset_id):
                raise LicensePolicyError(
                    f"private registry lists a dataset without the private: prefix: "
                    f"{grant.dataset_id}"
                )
            for source_id in grant.source_ids:
                if not is_private_dataset(source_id):
                    raise LicensePolicyError(f"private registry lists a public source: {source_id}")
            if not grant.source_ids or not grant.license_ids:
                raise LicensePolicyError(
                    f"private dataset needs sources and licenses: {grant.dataset_id}"
                )

    @classmethod
    def from_file(cls, path: Path) -> PrivateRegistryPolicy:
        """Load one private registry document."""
        document = _load_object(path)
        if document.get("schema_version") != 1:
            raise LicensePolicyError("private registry schema_version must be 1")
        licenses = {_required_string(row, "id") for row in _rows(document, "licenses")}
        if len(licenses) != len(_rows(document, "licenses")):
            raise LicensePolicyError("duplicate license ID in private registry")
        sources: dict[str, str] = {}
        for row in _rows(document, "sources"):
            source_id = _required_string(row, "id")
            license_id = _required_string(row, "license_id")
            if source_id in sources:
                raise LicensePolicyError("duplicate source ID in private registry")
            if license_id not in licenses:
                raise LicensePolicyError(f"private source has an unknown license: {source_id}")
            sources[source_id] = license_id
        return cls(
            tuple(
                PrivateDatasetGrant(
                    dataset_id=_required_string(row, "dataset_id"),
                    signing_key_id=_required_string(row, "signing_key_id"),
                    source_ids=frozenset(sources),
                    license_ids=frozenset(licenses),
                )
                for row in _rows(document, "datasets")
            )
        )

    @property
    def dataset_ids(self) -> frozenset[str]:
        """Return the accepted private dataset ids."""
        return frozenset(self._grants)

    def validate(self, manifest: DatasetManifest) -> None:
        """Reject whatever the owner did not list by name."""
        grant = self._grants.get(manifest.dataset_id)
        if grant is None:
            raise LicensePolicyError(f"private dataset is not accepted: {manifest.dataset_id}")
        if manifest.signing_key_id != grant.signing_key_id:
            raise LicensePolicyError(
                f"private dataset is signed with an unexpected key: {manifest.dataset_id}"
            )
        sources = {source.source_id for source in manifest.sources}
        if unknown := sources - grant.source_ids:
            raise LicensePolicyError(f"unknown private dataset source: {sorted(unknown)}")
        licenses = {record.license_id for record in manifest.licenses}
        if unknown := licenses - grant.license_ids:
            raise LicensePolicyError(f"unknown private dataset license: {sorted(unknown)}")

    def validate_import_fields(self, source_id: str, fields: set[str]) -> None:
        """A private source is authored here: there is no upstream field to filter."""
        self._require_source(source_id)

    def validate_provenance_fields(self, source_id: str, fields: set[str]) -> None:
        """A private source needs no attribution beyond its declared template."""
        self._require_source(source_id)

    def _require_source(self, source_id: str) -> None:
        if not any(source_id in grant.source_ids for grant in self._grants.values()):
            raise LicensePolicyError(f"unknown private dataset source: {source_id}")


class RuntimeRegistryPolicy:
    """Send each dataset to the official or to the private policy, by its id."""

    def __init__(
        self, official: OfficialRegistryPolicy, private: PrivateRegistryPolicy | None
    ) -> None:
        self._official = official
        self._private = private

    @classmethod
    def from_runtime(cls, resources: Path | None = None) -> RuntimeRegistryPolicy:
        """Load the bundled registries, and the private one when this copy has it."""
        root = resources or Path(__file__).resolve().parent / "resources"
        private = root / PRIVATE_REGISTRY_NAME
        return cls(
            OfficialRegistryPolicy.from_resource_directory(root),
            PrivateRegistryPolicy.from_file(private) if private.is_file() else None,
        )

    def validate(self, manifest: DatasetManifest) -> None:
        """Apply the only policy that may accept this dataset."""
        if not is_private_dataset(manifest.dataset_id):
            self._official.validate(manifest)
        elif self._private is None:
            raise LicensePolicyError("this installation accepts no private dataset")
        else:
            self._private.validate(manifest)


class DatasetPolicy(Protocol):
    """What package validation asks of a policy."""

    def validate(self, manifest: DatasetManifest) -> None:
        """Raise ``LicensePolicyError`` when the dataset must be refused."""


def _load_object(path: Path) -> dict[str, Any]:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as err:
        raise LicensePolicyError(f"cannot load registry: {path}") from err
    if not isinstance(value, dict):
        raise LicensePolicyError(f"registry root must be an object: {path}")
    return value


def _rows(document: dict[str, Any], field: str) -> list[dict[str, Any]]:
    value = document.get(field)
    if not isinstance(value, list) or any(not isinstance(row, dict) for row in value):
        raise LicensePolicyError(f"registry {field} must be an array of objects")
    return value


def _required_string(row: dict[str, Any], field: str) -> str:
    value = row.get(field)
    if not isinstance(value, str) or not value:
        raise LicensePolicyError(f"registry field {field} must be a non-empty string")
    return value


def _required_bool(row: dict[str, Any], field: str) -> bool:
    value = row.get(field)
    if not isinstance(value, bool):
        raise LicensePolicyError(f"registry field {field} must be a boolean")
    return value


def _required_string_list(row: dict[str, Any], field: str) -> list[str]:
    if field not in row:
        raise LicensePolicyError(f"registry field {field} is required")
    return _optional_string_list(row, field)


def _optional_string_list(row: dict[str, Any], field: str) -> list[str]:
    value = row.get(field, [])
    if (
        not isinstance(value, list)
        or any(not isinstance(item, str) or not item for item in value)
        or len(value) != len(set(value))
    ):
        raise LicensePolicyError(
            f"registry field {field} must be an array of unique non-empty strings"
        )
    return value
