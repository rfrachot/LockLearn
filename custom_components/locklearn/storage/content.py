"""Immutable content generations, validation, activation, and reader leases."""

from __future__ import annotations

import asyncio
import contextlib
import hashlib
import json
import os
import re
import sqlite3
import uuid
from collections.abc import Iterable
from concurrent.futures import Executor
from dataclasses import dataclass
from pathlib import Path
from typing import Any, TypeVar

from ..const import CONTENT_SCHEMA_VERSION, SUPPORTED_CONTENT_SCHEMA_VERSIONS
from ..core.assets import Asset, AssetKind
from ..core.content import derive_card_definition_id, derive_card_key, validate_stable_id
from ..core.content_blocks import (
    ContentBlock,
    ContentBlockKind,
    ContentPayload,
    ContentRole,
    MaskStrategy,
    MediaReference,
    RubySegment,
    TextContent,
    parse_rich_text_ast,
)
from ..core.exam_documents import EXAM_DOCUMENT_FORMAT, ExamPaperError, parse_exam_paper
from ..core.exercises import (
    EXERCISE_DOCUMENT_FORMAT,
    ExerciseModelError,
    document_sha256,
    parse_model_json,
)
from ..core.exercises.cases import CASE_DOCUMENT_FORMAT, StoredQuestion, parse_case
from ..core.lesson_documents import (
    LESSON_DOCUMENT_FORMAT,
    LessonError,
    parse_section_json,
    parse_validity,
)
from .schema import (
    CONTENT_REQUIRED_INDEXES,
    CONTENT_REQUIRED_INDEXES_V1,
    CONTENT_REQUIRED_INDEXES_V2,
    CONTENT_REQUIRED_TABLES,
    CONTENT_REQUIRED_TABLES_V1,
    CONTENT_REQUIRED_TABLES_V2,
    CONTENT_SCHEMA,
    CONTENT_TABLES_ADDED_IN_V3,
)

_GENERATION_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$")
_T = TypeVar("_T")
_REQUIRED_OBJECTS = {
    1: (CONTENT_REQUIRED_TABLES_V1, CONTENT_REQUIRED_INDEXES_V1),
    2: (CONTENT_REQUIRED_TABLES_V2, CONTENT_REQUIRED_INDEXES_V2),
    3: (CONTENT_REQUIRED_TABLES, CONTENT_REQUIRED_INDEXES),
}
# Tables whose closed list grew in v3: a copied catalog keeps its old CHECK.
_TABLES_WIDENED_IN_V3 = ("learning_items", "provenance_records")
# Tables with a JSON body, and the body formats this version can check. A package
# with another format is refused: nothing unchecked reaches the catalog.
_DOCUMENT_FORMATS: dict[str, frozenset[int]] = {
    "exercise_models": frozenset({EXERCISE_DOCUMENT_FORMAT}),
    "lesson_sections": frozenset({LESSON_DOCUMENT_FORMAT}),
    "case_studies": frozenset({CASE_DOCUMENT_FORMAT}),
    "exam_papers": frozenset({EXAM_DOCUMENT_FORMAT}),
}


class ContentGenerationError(RuntimeError):
    """Base error for generated content catalogs."""


class ContentValidationError(ContentGenerationError):
    """Raised when a package or candidate generation is not safe to use."""


class ContentActivationError(ContentGenerationError):
    """Raised when a generation cannot be activated atomically."""


@dataclass(frozen=True, slots=True)
class GenerationMetadata:
    """Immutable identity and build facts stored inside one generation."""

    generation_id: str
    content_schema_version: int
    built_at_utc: str
    parent_generation_id: str | None
    package_count: int
    package_set_hash: str


@dataclass(frozen=True, slots=True)
class PackageMetadata:
    """The one dataset package declared by a package database."""

    package_id: str
    dataset_id: str
    dataset_version_id: str
    built_at_utc: str
    canonical_content_hash: str
    content_schema_version: int
    path: Path


@dataclass(frozen=True, slots=True)
class ContentBuildResult:
    """Observable result of a complete validated generation build."""

    path: Path
    metadata: GenerationMetadata
    active_item_count: int
    active_card_count: int
    max_database_count: int


def _read_only_uri(path: Path, *, immutable: bool = False) -> str:
    query = "mode=ro"
    if immutable:
        query += "&immutable=1"
    return f"{path.resolve().as_uri()}?{query}"


def initialize_content_database(path: Path) -> None:
    """Create an empty normalized package/catalog database for build tooling."""
    path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(path)
    try:
        connection.execute("PRAGMA foreign_keys = ON")
        connection.executescript(CONTENT_SCHEMA)
        connection.execute(
            "INSERT OR REPLACE INTO schema_version(singleton, version) VALUES (1, ?)",
            (CONTENT_SCHEMA_VERSION,),
        )
        connection.commit()
    finally:
        connection.close()


class ContentGenerationValidator:
    """Validate schema, integrity, lifecycle, and stable card identities."""

    def validate_package(self, path: Path) -> PackageMetadata:
        """Validate one normalized prebuilt dataset package."""
        with sqlite3.connect(_read_only_uri(path, immutable=True), uri=True) as connection:
            schema_version = self._validate_common(connection, path)
            if connection.execute("SELECT COUNT(*) FROM generation_metadata").fetchone()[0] != 0:
                raise ContentValidationError("a dataset package cannot declare generation metadata")
            rows = connection.execute(
                """SELECT package_id, dataset_id, dataset_version_id, built_at_utc,
                          canonical_content_hash
                   FROM dataset_packages"""
            ).fetchall()
            if len(rows) != 1:
                raise ContentValidationError("a package database must declare exactly one dataset")
            row = rows[0]
            dataset_id = str(row[1])
            declared_datasets = {
                str(dataset_row[0])
                for dataset_row in connection.execute("SELECT dataset_id FROM datasets")
            }
            if declared_datasets != {dataset_id}:
                raise ContentValidationError(
                    "a package database must contain exactly its declared dataset"
                )
            dataset_scoped_tables: tuple[str, ...] = (
                "dataset_sources",
                "dataset_licenses",
                "dataset_versions",
                "provenance_records",
                "concepts",
                "terms",
                "learning_items",
                "packs",
                "stable_id_migrations",
                "tombstones",
            )
            if schema_version >= 2:
                dataset_scoped_tables += ("assets_metadata",)
            if schema_version >= 3:
                dataset_scoped_tables += ("reference_tables", "content_validity")
            for table in dataset_scoped_tables:
                mismatched = connection.execute(
                    f"SELECT COUNT(*) FROM {table} WHERE dataset_id != ?",
                    (dataset_id,),
                ).fetchone()[0]
                if mismatched:
                    raise ContentValidationError(
                        f"package rows in {table} must belong to its declared dataset"
                    )
            self._validate_cards(connection)
            self._validate_stable_ids(connection)
            self._validate_id_migrations(connection, require_card_coverage=False)
            self._validate_content_blocks(connection, schema_version=schema_version)
            self._validate_assets(connection, schema_version=schema_version)
            self._validate_provenance(connection, schema_version=schema_version)
            self._validate_facet_terms(connection, schema_version=schema_version)
            self._validate_documents(connection, schema_version=schema_version)
            self._validate_tombstones(connection)
            return PackageMetadata(
                package_id=str(row[0]),
                dataset_id=dataset_id,
                dataset_version_id=str(row[2]),
                built_at_utc=str(row[3]),
                canonical_content_hash=str(row[4]),
                content_schema_version=schema_version,
                path=path,
            )

    def validate_generation(
        self, path: Path, *, expected_generation_id: str | None = None
    ) -> GenerationMetadata:
        """Validate a complete candidate before it may become active."""
        with sqlite3.connect(_read_only_uri(path, immutable=True), uri=True) as connection:
            schema_version = self._validate_common(connection, path)
            rows = connection.execute(
                """SELECT generation_id, content_schema_version, built_at_utc,
                          parent_generation_id, package_count, package_set_hash
                   FROM generation_metadata"""
            ).fetchall()
            if len(rows) != 1:
                raise ContentValidationError("a generated catalog needs one metadata row")
            row = rows[0]
            metadata = GenerationMetadata(
                generation_id=str(row[0]),
                content_schema_version=int(row[1]),
                built_at_utc=str(row[2]),
                parent_generation_id=None if row[3] is None else str(row[3]),
                package_count=int(row[4]),
                package_set_hash=str(row[5]),
            )
            _validate_generation_id(metadata.generation_id)
            if (
                expected_generation_id is not None
                and metadata.generation_id != expected_generation_id
            ):
                raise ContentValidationError("candidate generation_id does not match its target")
            if metadata.content_schema_version != schema_version:
                raise ContentValidationError(
                    "generation metadata schema version does not match its database"
                )
            package_count = connection.execute("SELECT COUNT(*) FROM dataset_packages").fetchone()[
                0
            ]
            if package_count != metadata.package_count:
                raise ContentValidationError("generation package_count does not match its catalog")
            package_rows = connection.execute(
                """SELECT dataset_id, dataset_version_id, canonical_content_hash
                   FROM dataset_packages ORDER BY dataset_id"""
            ).fetchall()
            if _package_rows_hash(package_rows) != metadata.package_set_hash:
                raise ContentValidationError(
                    "generation package_set_hash does not match its catalog"
                )
            self._validate_cards(connection)
            self._validate_stable_ids(connection)
            self._validate_id_migrations(connection, require_card_coverage=True)
            self._validate_content_blocks(connection, schema_version=schema_version)
            self._validate_assets(connection, schema_version=schema_version)
            self._validate_provenance(connection, schema_version=schema_version)
            self._validate_facet_terms(connection, schema_version=schema_version)
            self._validate_documents(connection, schema_version=schema_version)
            self._validate_tombstones(connection)
            self._validate_preaggregates(connection)
            return metadata

    @staticmethod
    def _validate_common(connection: sqlite3.Connection, path: Path) -> int:
        try:
            integrity = [str(row[0]) for row in connection.execute("PRAGMA integrity_check")]
        except sqlite3.DatabaseError as err:
            raise ContentValidationError(f"invalid SQLite content database: {path}") from err
        if integrity != ["ok"]:
            raise ContentValidationError(f"content integrity_check failed: {integrity!r}")
        foreign_keys = connection.execute("PRAGMA foreign_key_check").fetchall()
        if foreign_keys:
            raise ContentValidationError("content database has foreign-key violations")
        row = connection.execute(
            "SELECT version FROM schema_version WHERE singleton = 1"
        ).fetchone()
        if row is None:
            raise ContentValidationError("content database has no schema version")
        schema_version = int(row[0])
        if schema_version not in SUPPORTED_CONTENT_SCHEMA_VERSIONS:
            raise ContentValidationError(f"unsupported content schema version: {schema_version!r}")
        objects = connection.execute(
            "SELECT type, name FROM sqlite_master WHERE type IN ('table', 'index')"
        ).fetchall()
        tables = {str(name) for object_type, name in objects if object_type == "table"}
        indexes = {str(name) for object_type, name in objects if object_type == "index"}
        required_tables, required_indexes = _REQUIRED_OBJECTS[schema_version]
        if missing := required_tables - tables:
            raise ContentValidationError(f"content database is missing tables: {sorted(missing)!r}")
        if missing := required_indexes - indexes:
            raise ContentValidationError(
                f"content database is missing indexes: {sorted(missing)!r}"
            )
        return schema_version

    @staticmethod
    def _validate_cards(connection: sqlite3.Connection) -> None:
        rows = connection.execute(
            """SELECT card_definition_id, card_key, learning_item_id,
                      prompt_facet_id, answer_facet_id
               FROM card_definitions"""
        )
        for card_id, card_key, item_id, prompt_id, answer_id in rows:
            if str(card_key) != derive_card_key(str(item_id), str(prompt_id), str(answer_id)):
                raise ContentValidationError(f"invalid stable card_key: {card_key}")
            if str(card_id) != derive_card_definition_id(
                str(item_id), str(prompt_id), str(answer_id)
            ):
                raise ContentValidationError(f"invalid card_definition_id: {card_id}")
        cross_item = connection.execute(
            """SELECT COUNT(*)
               FROM card_definitions AS card
               JOIN facets AS prompt ON prompt.facet_id = card.prompt_facet_id
               JOIN facets AS answer ON answer.facet_id = card.answer_facet_id
               WHERE prompt.learning_item_id != card.learning_item_id
                  OR answer.learning_item_id != card.learning_item_id"""
        ).fetchone()[0]
        if cross_item:
            raise ContentValidationError("card facets must belong to their LearningItem")

    @staticmethod
    def _validate_stable_ids(connection: sqlite3.Connection) -> None:
        fields: tuple[tuple[str, str], ...] = (
            ("sources", "source_id"),
            ("datasets", "dataset_id"),
            ("dataset_versions", "dataset_version_id"),
            ("dataset_packages", "package_id"),
            ("source_snapshots", "snapshot_id"),
            ("provenance_records", "provenance_id"),
            ("provenance_records", "object_id"),
            ("concepts", "concept_id"),
            ("terms", "term_id"),
            ("learning_items", "learning_item_id"),
            ("facets", "facet_id"),
            ("card_definitions", "card_definition_id"),
            ("card_definitions", "card_key"),
            ("content_blocks", "content_block_id"),
            ("tags", "tag_id"),
            ("packs", "pack_id"),
            ("pack_versions", "pack_version_id"),
            ("confusable_groups", "confusable_group_id"),
            ("stable_id_migrations", "old_id"),
            ("stable_id_migrations", "new_id"),
        )
        if connection.execute(
            "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'assets_metadata'"
        ).fetchone():
            fields += (("assets_metadata", "asset_id"),)
        if connection.execute(
            "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'lessons'"
        ).fetchone():
            fields += (
                ("reference_tables", "reference_table_id"),
                ("lessons", "lesson_id"),
                ("lesson_sections", "section_id"),
                ("case_studies", "case_study_id"),
                ("exam_papers", "exam_paper_id"),
            )
        for table, column in fields:
            for (value,) in connection.execute(f"SELECT {column} FROM {table}"):
                try:
                    validate_stable_id(str(value), field=column)
                except ValueError as err:
                    raise ContentValidationError(
                        f"invalid stable ID in {table}.{column}: {value!r}"
                    ) from err

    @staticmethod
    def _validate_id_migrations(
        connection: sqlite3.Connection, *, require_card_coverage: bool
    ) -> None:
        targets = {
            "concept": ("concepts", "concept_id"),
            "term": ("terms", "term_id"),
            "learning_item": ("learning_items", "learning_item_id"),
            "facet": ("facets", "facet_id"),
            "card_definition": ("card_definitions", "card_definition_id"),
            "card_key": ("card_definitions", "card_key"),
        }
        rows = connection.execute(
            "SELECT object_type, old_id, new_id FROM stable_id_migrations"
        ).fetchall()
        edges: dict[tuple[str, str], str] = {}
        for raw_type, raw_old, raw_new in rows:
            object_type, old_id, new_id = str(raw_type), str(raw_old), str(raw_new)
            table, column = targets[object_type]
            if (
                connection.execute(
                    f"SELECT 1 FROM {table} WHERE {column} = ?", (new_id,)
                ).fetchone()
                is None
            ):
                raise ContentValidationError(
                    f"ID migration target does not exist for {object_type}: {new_id}"
                )
            edges[(object_type, old_id)] = new_id
        for object_type, old_id in edges:
            visited = {old_id}
            current = old_id
            while (object_type, current) in edges:
                current = edges[(object_type, current)]
                if current in visited:
                    raise ContentValidationError(
                        f"cyclic stable ID migration for {object_type}: {old_id}"
                    )
                visited.add(current)

        if not require_card_coverage:
            return

        def resolve(object_type: str, stable_id: str) -> str:
            current = stable_id
            while (object_type, current) in edges:
                current = edges[(object_type, current)]
            return current

        rows = connection.execute(
            """SELECT card_definition_id, card_key, learning_item_id,
                      prompt_facet_id, answer_facet_id
               FROM card_definitions"""
        ).fetchall()
        for raw_card_id, raw_card_key, raw_item_id, raw_prompt_id, raw_answer_id in rows:
            card_id = str(raw_card_id)
            card_key = str(raw_card_key)
            item_id = str(raw_item_id)
            prompt_id = str(raw_prompt_id)
            answer_id = str(raw_answer_id)
            resolved_item = resolve("learning_item", item_id)
            resolved_prompt = resolve("facet", prompt_id)
            resolved_answer = resolve("facet", answer_id)
            if (resolved_item, resolved_prompt, resolved_answer) == (
                item_id,
                prompt_id,
                answer_id,
            ):
                continue
            expected_card_id = derive_card_definition_id(
                resolved_item, resolved_prompt, resolved_answer
            )
            expected_card_key = derive_card_key(resolved_item, resolved_prompt, resolved_answer)
            if (
                resolve("card_definition", card_id) != expected_card_id
                or resolve("card_key", card_key) != expected_card_key
            ):
                raise ContentValidationError(
                    "LearningItem/Facet ID migrations must map every affected card "
                    "to the card identity derived from their migrated tuple"
                )

    @staticmethod
    def _validate_content_blocks(connection: sqlite3.Connection, *, schema_version: int) -> None:
        rows = connection.execute(
            """SELECT content_block_id, learning_item_id, position, kind, role,
                      reveals_answer, mask_strategy, payload_json
               FROM content_blocks"""
        )
        for row in rows:
            block_id, item_id, position, raw_kind, raw_role, reveals, raw_mask, raw_payload = row
            try:
                payload_data = json.loads(str(raw_payload))
                if not isinstance(payload_data, dict):
                    raise ValueError("content payload must be an object")
                kind = ContentBlockKind(str(raw_kind))
                payload: ContentPayload
                if kind is ContentBlockKind.TEXT:
                    allowed = {"text", "reading", "furigana", "ruby_segments"}
                    if not set(payload_data) <= allowed or "text" not in payload_data:
                        raise ValueError("invalid text payload fields")
                    if not isinstance(payload_data["text"], str):
                        raise ValueError("text payload text must be a string")
                    for optional_field in ("reading", "furigana"):
                        optional_value = payload_data.get(optional_field)
                        if optional_value is not None and not isinstance(optional_value, str):
                            raise ValueError(f"{optional_field} must be a string or null")
                    raw_segments = payload_data.get("ruby_segments", [])
                    if not isinstance(raw_segments, list):
                        raise ValueError("ruby_segments must be an array")
                    segments = tuple(
                        RubySegment(
                            text=segment["text"],
                            reading=segment.get("reading"),
                        )
                        for segment in raw_segments
                        if isinstance(segment, dict)
                        and set(segment) <= {"text", "reading"}
                        and "text" in segment
                        and isinstance(segment["text"], str)
                        and (
                            segment.get("reading") is None
                            or isinstance(segment.get("reading"), str)
                        )
                    )
                    if len(segments) != len(raw_segments):
                        raise ValueError("invalid ruby segment fields")
                    payload = TextContent(
                        text=payload_data["text"],
                        reading=payload_data.get("reading"),
                        furigana=payload_data.get("furigana"),
                        ruby_segments=segments,
                    )
                elif kind is ContentBlockKind.RICH_TEXT:
                    payload = parse_rich_text_ast(payload_data)
                else:
                    allowed = {"asset_id"} if schema_version < 3 else {"asset_id", "alt"}
                    if not set(payload_data) <= allowed or not isinstance(
                        payload_data.get("asset_id"), str
                    ):
                        raise ValueError("media payload must contain only asset_id and alt")
                    payload = MediaReference(payload_data["asset_id"], payload_data.get("alt"))
                    if schema_version >= 2:
                        asset = connection.execute(
                            """SELECT asset.kind
                               FROM assets_metadata AS asset
                               JOIN learning_items AS item
                                 ON item.learning_item_id = ?
                                AND item.dataset_id = asset.dataset_id
                               WHERE asset.asset_id = ?""",
                            (str(item_id), payload.asset_id),
                        ).fetchone()
                        if asset is None or str(asset[0]) != kind.value:
                            raise ValueError(
                                "media content block must reference a same-dataset asset "
                                "of matching kind"
                            )
                ContentBlock(
                    content_block_id=str(block_id),
                    learning_item_id=str(item_id),
                    position=int(position),
                    kind=kind,
                    role=ContentRole(str(raw_role)),
                    reveals_answer=bool(reveals),
                    mask_strategy=MaskStrategy(str(raw_mask)),
                    payload=payload,
                )
            except (KeyError, TypeError, ValueError, json.JSONDecodeError) as err:
                raise ContentValidationError(f"invalid content block payload: {block_id}") from err

    @staticmethod
    def _validate_provenance(connection: sqlite3.Connection, *, schema_version: int) -> None:
        """Require reproducible source snapshots and coherent provenance boundaries."""
        for snapshot_id, sha256 in connection.execute(
            "SELECT snapshot_id, sha256 FROM source_snapshots"
        ):
            if not re.fullmatch(r"[0-9a-f]{64}", str(sha256)):
                raise ContentValidationError(f"source snapshot has invalid SHA-256: {snapshot_id}")

        missing_snapshot = connection.execute(
            """SELECT dataset_source.dataset_id, dataset_source.source_id
               FROM dataset_sources AS dataset_source
               WHERE NOT EXISTS (
                   SELECT 1
                   FROM provenance_records AS provenance
                   JOIN source_snapshots AS snapshot
                     ON snapshot.snapshot_id = provenance.source_snapshot_id
                   WHERE provenance.dataset_id = dataset_source.dataset_id
                     AND snapshot.source_id = dataset_source.source_id
               )
               LIMIT 1"""
        ).fetchone()
        if missing_snapshot is not None:
            raise ContentValidationError(
                f"dataset source has no provenance-backed source snapshot: {missing_snapshot[1]}"
            )

        undeclared_source = connection.execute(
            """SELECT provenance.provenance_id
               FROM provenance_records AS provenance
               JOIN source_snapshots AS snapshot
                 ON snapshot.snapshot_id = provenance.source_snapshot_id
               WHERE NOT EXISTS (
                   SELECT 1 FROM dataset_sources
                   WHERE dataset_sources.dataset_id = provenance.dataset_id
                     AND dataset_sources.source_id = snapshot.source_id
               )
               LIMIT 1"""
        ).fetchone()
        if undeclared_source is not None:
            raise ContentValidationError(
                f"provenance uses an undeclared dataset source: {undeclared_source[0]}"
            )

        references = {
            "dataset": ("datasets", "dataset_id", "dataset_id"),
            "concept": ("concepts", "concept_id", "dataset_id"),
            "term": ("terms", "term_id", "dataset_id"),
            "learning_item": ("learning_items", "learning_item_id", "dataset_id"),
            "pack": ("packs", "pack_id", "dataset_id"),
            "reference_table": ("reference_tables", "reference_table_id", "dataset_id"),
        }
        pack_children = {
            "lesson": ("lessons", "lesson_id"),
            "case_study": ("case_studies", "case_study_id"),
            "exam_paper": ("exam_papers", "exam_paper_id"),
        }
        rows = connection.execute(
            """SELECT provenance_id, dataset_id, object_type, object_id
               FROM provenance_records"""
        ).fetchall()
        for raw_provenance_id, raw_dataset_id, raw_type, raw_object_id in rows:
            provenance_id = str(raw_provenance_id)
            dataset_id = str(raw_dataset_id)
            object_type = str(raw_type)
            object_id = str(raw_object_id)
            if object_type == "asset":
                if schema_version < 2:
                    continue
                match = connection.execute(
                    """SELECT 1 FROM assets_metadata
                       WHERE asset_id = ? AND dataset_id = ?""",
                    (object_id, dataset_id),
                ).fetchone()
            elif object_type == "content_block":
                match = connection.execute(
                    """SELECT 1
                       FROM content_blocks AS block
                       JOIN learning_items AS item
                         ON item.learning_item_id = block.learning_item_id
                       WHERE block.content_block_id = ? AND item.dataset_id = ?""",
                    (object_id, dataset_id),
                ).fetchone()
            elif object_type in pack_children:
                table, id_column = pack_children[object_type]
                match = connection.execute(
                    f"""SELECT 1
                        FROM {table} AS object
                        JOIN pack_versions AS version
                          ON version.pack_version_id = object.pack_version_id
                        JOIN packs AS pack ON pack.pack_id = version.pack_id
                        WHERE object.{id_column} = ? AND pack.dataset_id = ?""",
                    (object_id, dataset_id),
                ).fetchone()
            else:
                table, id_column, dataset_column = references[object_type]
                match = connection.execute(
                    f"SELECT 1 FROM {table} WHERE {id_column} = ? AND {dataset_column} = ?",
                    (object_id, dataset_id),
                ).fetchone()
            if match is None:
                raise ContentValidationError(
                    f"provenance target does not exist in its dataset: {provenance_id}"
                )

    @staticmethod
    def _validate_facet_terms(connection: sqlite3.Connection, *, schema_version: int) -> None:
        """A facet may only name a text of its own item, in its own language."""
        if schema_version < 3:
            return
        row = connection.execute(
            """SELECT link.facet_id
               FROM facet_terms AS link
               JOIN facets AS facet ON facet.facet_id = link.facet_id
               JOIN terms AS term ON term.term_id = link.term_id
               WHERE facet.kind != 'text'
                  OR facet.language_tag IS NOT term.language_tag
                  OR NOT EXISTS (
                      SELECT 1 FROM learning_item_concepts AS item_concept
                      JOIN concept_terms AS relation
                        ON relation.concept_id = item_concept.concept_id
                      WHERE item_concept.learning_item_id = facet.learning_item_id
                        AND relation.term_id = link.term_id
                  )
               LIMIT 1"""
        ).fetchone()
        if row is not None:
            raise ContentValidationError(f"facet names a text that is not its own: {row[0]}")

    @staticmethod
    def _validate_documents(connection: sqlite3.Connection, *, schema_version: int) -> None:
        """Refuse a JSON body whose format this version cannot check (ADR-0073)."""
        if schema_version < 3:
            return
        for table, formats in _DOCUMENT_FORMATS.items():
            for (document_format,) in connection.execute(
                f"SELECT DISTINCT document_format FROM {table}"
            ):
                if int(document_format) not in formats:
                    raise ContentValidationError(
                        f"unsupported document format in {table}: {document_format}"
                    )
        for item_id, version, sha256, document in connection.execute(
            """SELECT learning_item_id, model_version, document_sha256, document_json
               FROM exercise_models"""
        ):
            try:
                model = parse_model_json(str(document))
            except ExerciseModelError as err:
                raise ContentValidationError(f"invalid exercise {item_id}: {err}") from err
            if model.model_version != int(version) or document_sha256(str(document)) != sha256:
                raise ContentValidationError(f"exercise {item_id} does not match its version")
            known = {
                str(row[0])
                for row in connection.execute(
                    """SELECT asset.asset_id FROM assets_metadata AS asset
                       JOIN learning_items AS item ON item.dataset_id = asset.dataset_id
                       WHERE item.learning_item_id = ? AND asset.kind = 'image'""",
                    (item_id,),
                )
            }
            if model.assets - known:
                raise ContentValidationError(f"exercise {item_id} shows an unknown image")
            for table_id, keys in model.reference_keys.items():
                entries = {
                    str(row[0])
                    for row in connection.execute(
                        """SELECT entry.entry_key FROM reference_entries AS entry
                           JOIN reference_tables AS source USING (reference_table_id)
                           JOIN learning_items AS item ON item.dataset_id = source.dataset_id
                           WHERE entry.reference_table_id = ? AND item.learning_item_id = ?""",
                        (table_id, item_id),
                    )
                }
                if not entries or keys - entries:
                    raise ContentValidationError(f"exercise {item_id} needs an unknown key")
        orphan = connection.execute(
            """SELECT item.learning_item_id FROM learning_items AS item
               LEFT JOIN exercise_models AS model USING (learning_item_id)
               WHERE item.lifecycle_status = 'active'
                 AND (item.content_type = 'exercise') != (model.learning_item_id IS NOT NULL)
               LIMIT 1"""
        ).fetchone()
        if orphan is not None:
            raise ContentValidationError(f"exercise and model do not match: {orphan[0]}")
        ContentGenerationValidator._validate_lessons(connection)
        ContentGenerationValidator._validate_cases(connection)
        ContentGenerationValidator._validate_exam_papers(connection)
        ContentGenerationValidator._validate_periods(connection)

    @staticmethod
    def _validate_lessons(connection: sqlite3.Connection) -> None:
        """Refuse a section that the panel could not draw."""
        for section_id, dataset_id, document in connection.execute(
            """SELECT section.section_id, pack.dataset_id, section.document_json
               FROM lesson_sections AS section
               JOIN lessons AS lesson USING (lesson_id)
               JOIN pack_versions AS version USING (pack_version_id)
               JOIN packs AS pack USING (pack_id)"""
        ):
            try:
                section = parse_section_json(str(document))
            except LessonError as err:
                raise ContentValidationError(f"invalid section {section_id}: {err}") from err
            known = {
                str(row[0])
                for row in connection.execute(
                    "SELECT asset_id FROM assets_metadata WHERE dataset_id = ? AND kind = 'image'",
                    (dataset_id,),
                )
            }
            if section.assets - known:
                raise ContentValidationError(f"section {section_id} shows an unknown image")
        for table, column in (
            ("lessons", "lesson_id"),
            ("lesson_sections", "section_id"),
            ("case_studies", "case_study_id"),
            ("exam_papers", "exam_paper_id"),
        ):
            for object_id, title in connection.execute(f"SELECT {column}, title_json FROM {table}"):
                try:
                    texts = json.loads(str(title))
                except ValueError:
                    texts = None
                if (
                    not isinstance(texts, dict)
                    or not texts
                    or not all(isinstance(text, str) and text for text in texts.values())
                ):
                    raise ContentValidationError(f"{object_id} has no title")

    @staticmethod
    def _validate_cases(connection: sqlite3.Connection) -> None:
        """Refuse a case that could not be drawn, or that names something unknown."""
        for case_id, dataset_id, version, document in connection.execute(
            """SELECT study.case_study_id, pack.dataset_id, study.model_version,
                      study.document_json
               FROM case_studies AS study
               JOIN pack_versions AS version USING (pack_version_id)
               JOIN packs AS pack USING (pack_id)"""
        ).fetchall():
            rows = connection.execute(
                """SELECT question_key, points, document_json, learning_item_id
                   FROM case_questions WHERE case_study_id = ? ORDER BY position""",
                (case_id,),
            ).fetchall()
            try:
                case = parse_case(
                    str(document),
                    [StoredQuestion(str(row[0]), str(row[1]), str(row[2])) for row in rows],
                )
            except ExerciseModelError as err:
                raise ContentValidationError(f"invalid case {case_id}: {err}") from err
            if case.model.model_version != version:
                raise ContentValidationError(f"case {case_id} has two versions")
            named = {
                (table, column, name, filters)
                for table, column, names, filters in (
                    ("assets_metadata", "asset_id", case.model.assets, "AND kind = 'image'"),
                    (
                        "reference_tables",
                        "reference_table_id",
                        frozenset(case.model.reference_keys),
                        "",
                    ),
                    (
                        "learning_items",
                        "learning_item_id",
                        frozenset(
                            item for question in case.questions for item in question.skills.values()
                        ),
                        "AND content_type = 'exercise'",
                    ),
                )
                for name in names
            }
            for table, column, name, filters in sorted(named):
                if (
                    connection.execute(
                        f"SELECT 1 FROM {table} WHERE {column} = ? AND dataset_id = ? {filters}",
                        (name, dataset_id),
                    ).fetchone()
                    is None
                ):
                    raise ContentValidationError(f"case {case_id} names an unknown object: {name}")

    @staticmethod
    def _validate_exam_papers(connection: sqlite3.Connection) -> None:
        """Refuse a paper whose cases are not in the same Pack."""
        for paper_id, pack_version_id, document in connection.execute(
            "SELECT exam_paper_id, pack_version_id, document_json FROM exam_papers"
        ).fetchall():
            try:
                paper = parse_exam_paper(str(document))
            except ExamPaperError as err:
                raise ContentValidationError(f"invalid paper {paper_id}: {err}") from err
            for case_id in paper.cases:
                if (
                    connection.execute(
                        """SELECT 1 FROM case_studies
                           WHERE case_study_id = ? AND pack_version_id = ?""",
                        (case_id, pack_version_id),
                    ).fetchone()
                    is None
                ):
                    raise ContentValidationError(f"paper {paper_id} names an unknown case")

    @staticmethod
    def _validate_periods(connection: sqlite3.Connection) -> None:
        """Refuse a period without meaning, or that names something unknown."""
        targets = {
            "learning_item": ("learning_items", "learning_item_id"),
            "lesson": ("lessons", "lesson_id"),
            "case_study": ("case_studies", "case_study_id"),
            "exam_paper": ("exam_papers", "exam_paper_id"),
        }
        for row in connection.execute(
            """SELECT object_type, object_id, valid_from, valid_until, edition, after_end,
                      replacement_id
               FROM content_validity"""
        ).fetchall():
            try:
                validity = parse_validity(
                    dict(
                        zip(
                            ("valid_from", "valid_until", "edition", "after_end", "replacement_id"),
                            row[2:],
                            strict=True,
                        )
                    )
                )
            except LessonError as err:
                raise ContentValidationError(f"invalid period of {row[1]}: {err}") from err
            table, column = targets[str(row[0])]
            for object_id in (row[1], validity.replacement_id):
                if object_id is not None and (
                    connection.execute(
                        f"SELECT 1 FROM {table} WHERE {column} = ?", (object_id,)
                    ).fetchone()
                    is None
                ):
                    raise ContentValidationError(f"the period of {row[1]} names an unknown object")
            if validity.replacement_id == row[1]:
                raise ContentValidationError(f"{row[1]} cannot replace itself")

    @staticmethod
    def _validate_assets(connection: sqlite3.Connection, *, schema_version: int) -> None:
        if schema_version < 2:
            return
        rows = connection.execute(
            """SELECT asset_id, dataset_id, kind, path, sha256, byte_size,
                      mime_type, license_id, attribution, width, height
               FROM assets_metadata"""
        ).fetchall()
        for row in rows:
            try:
                Asset(
                    asset_id=str(row[0]),
                    dataset_id=str(row[1]),
                    kind=AssetKind(str(row[2])),
                    path=str(row[3]),
                    sha256=str(row[4]),
                    byte_size=int(row[5]),
                    mime_type=str(row[6]),
                    license_id=str(row[7]),
                    attribution=str(row[8]),
                    width=None if row[9] is None else int(row[9]),
                    height=None if row[10] is None else int(row[10]),
                )
            except (TypeError, ValueError) as err:
                raise ContentValidationError(f"invalid asset metadata: {row[0]}") from err

        invalid_facets = connection.execute(
            """SELECT facet.facet_id
               FROM facets AS facet
               JOIN learning_items AS item
                 ON item.learning_item_id = facet.learning_item_id
               LEFT JOIN facet_assets AS link ON link.facet_id = facet.facet_id
               LEFT JOIN assets_metadata AS asset ON asset.asset_id = link.asset_id
               WHERE (facet.kind IN ('image', 'audio')
                      AND (
                          asset.asset_id IS NULL
                          OR asset.kind != facet.kind
                          OR asset.dataset_id != item.dataset_id
                      ))
                  OR (facet.kind NOT IN ('image', 'audio') AND link.asset_id IS NOT NULL)
               LIMIT 1"""
        ).fetchone()
        if invalid_facets is not None:
            raise ContentValidationError(
                f"facet asset reference is missing or has wrong kind: {invalid_facets[0]}"
            )

        missing_provenance = connection.execute(
            """SELECT asset.asset_id
               FROM assets_metadata AS asset
               WHERE NOT EXISTS (
                   SELECT 1 FROM provenance_records AS provenance
                   WHERE provenance.object_type = 'asset'
                     AND provenance.object_id = asset.asset_id
                     AND provenance.dataset_id = asset.dataset_id
                     AND provenance.license_id = asset.license_id
                     AND provenance.license_scope = 'asset'
               )
               LIMIT 1"""
        ).fetchone()
        if missing_provenance is not None:
            raise ContentValidationError(
                f"asset is missing asset-scope provenance: {missing_provenance[0]}"
            )

    @staticmethod
    def _validate_tombstones(connection: sqlite3.Connection) -> None:
        missing = connection.execute(
            """SELECT tombstone.object_type, tombstone.stable_id
               FROM tombstones AS tombstone
               LEFT JOIN learning_items AS item
                 ON tombstone.object_type = 'learning_item'
                AND item.learning_item_id = tombstone.stable_id
               LEFT JOIN facets AS facet
                 ON tombstone.object_type = 'facet' AND facet.facet_id = tombstone.stable_id
               LEFT JOIN card_definitions AS card
                 ON tombstone.object_type = 'card_definition'
                AND card.card_definition_id = tombstone.stable_id
               WHERE item.learning_item_id IS NULL
                 AND facet.facet_id IS NULL
                 AND card.card_definition_id IS NULL"""
        ).fetchone()
        if missing is not None:
            raise ContentValidationError(f"tombstone has no preserved identity row: {missing!r}")
        inconsistent = connection.execute(
            """SELECT COUNT(*) FROM (
                   SELECT tombstone.stable_id
                   FROM tombstones AS tombstone
                   JOIN learning_items AS item
                     ON tombstone.object_type = 'learning_item'
                    AND item.learning_item_id = tombstone.stable_id
                   WHERE item.lifecycle_status != tombstone.lifecycle_status
                      OR item.superseded_by_learning_item_id IS NOT tombstone.replacement_id
                   UNION ALL
                   SELECT tombstone.stable_id
                   FROM tombstones AS tombstone
                   JOIN facets AS facet
                     ON tombstone.object_type = 'facet' AND facet.facet_id = tombstone.stable_id
                   WHERE facet.lifecycle_status != tombstone.lifecycle_status
                      OR facet.superseded_by_facet_id IS NOT tombstone.replacement_id
                   UNION ALL
                   SELECT tombstone.stable_id
                   FROM tombstones AS tombstone
                   JOIN card_definitions AS card
                     ON tombstone.object_type = 'card_definition'
                    AND card.card_definition_id = tombstone.stable_id
                   WHERE card.lifecycle_status != tombstone.lifecycle_status
                      OR card.superseded_by_card_definition_id IS NOT tombstone.replacement_id
               )"""
        ).fetchone()[0]
        if inconsistent:
            raise ContentValidationError("tombstone lifecycle does not match its identity row")
        missing_tombstone = connection.execute(
            """SELECT stable_id FROM (
                   SELECT 'learning_item' AS object_type,
                          learning_item_id AS stable_id FROM learning_items
                   WHERE lifecycle_status != 'active'
                   UNION ALL
                   SELECT 'facet', facet_id FROM facets WHERE lifecycle_status != 'active'
                   UNION ALL
                   SELECT 'card_definition', card_definition_id FROM card_definitions
                   WHERE lifecycle_status != 'active'
               ) AS inactive
               WHERE NOT EXISTS (
                   SELECT 1 FROM tombstones
                   WHERE tombstones.object_type = inactive.object_type
                     AND tombstones.stable_id = inactive.stable_id
               ) LIMIT 1"""
        ).fetchone()
        if missing_tombstone is not None:
            raise ContentValidationError(
                f"inactive identity has no tombstone: {missing_tombstone[0]}"
            )

    @staticmethod
    def _validate_preaggregates(connection: sqlite3.Connection) -> None:
        expected = connection.execute(
            """SELECT pack.pack_version_id,
                      COUNT(DISTINCT CASE WHEN item.lifecycle_status = 'active'
                                          THEN item.learning_item_id END),
                      COUNT(DISTINCT CASE WHEN item.lifecycle_status = 'active'
                                               AND card.lifecycle_status = 'active'
                                          THEN card.card_key END)
               FROM pack_versions AS pack
               LEFT JOIN pack_items AS member ON member.pack_version_id = pack.pack_version_id
               LEFT JOIN learning_items AS item
                 ON item.learning_item_id = member.learning_item_id
               LEFT JOIN card_definitions AS card
                 ON card.learning_item_id = item.learning_item_id
               GROUP BY pack.pack_version_id"""
        ).fetchall()
        actual = connection.execute(
            "SELECT pack_version_id, total_items, total_cards FROM pack_version_stats"
        ).fetchall()
        if sorted(expected) != sorted(actual):
            raise ContentValidationError("pack pre-aggregates do not match active content")
        expected_types = connection.execute(
            """SELECT member.pack_version_id, item.content_type,
                      COUNT(DISTINCT item.learning_item_id)
               FROM pack_items AS member
               JOIN learning_items AS item ON item.learning_item_id = member.learning_item_id
               WHERE item.lifecycle_status = 'active'
               GROUP BY member.pack_version_id, item.content_type"""
        ).fetchall()
        actual_types = connection.execute(
            """SELECT pack_version_id, content_type, item_count
               FROM pack_version_content_type_counts"""
        ).fetchall()
        expected_tags = connection.execute(
            """SELECT member.pack_version_id, tagged.tag_id,
                      COUNT(DISTINCT item.learning_item_id)
               FROM pack_items AS member
               JOIN learning_items AS item ON item.learning_item_id = member.learning_item_id
               JOIN learning_item_tags AS tagged
                 ON tagged.learning_item_id = item.learning_item_id
               WHERE item.lifecycle_status = 'active'
               GROUP BY member.pack_version_id, tagged.tag_id"""
        ).fetchall()
        actual_tags = connection.execute(
            "SELECT pack_version_id, tag_id, item_count FROM pack_version_tag_counts"
        ).fetchall()
        if sorted(expected_types) != sorted(actual_types):
            raise ContentValidationError("content-type pre-aggregates do not match active content")
        if sorted(expected_tags) != sorted(actual_tags):
            raise ContentValidationError("tag pre-aggregates do not match active content")


@dataclass(frozen=True, slots=True)
class _TableMerge:
    name: str
    key_columns: tuple[str, ...]
    update_columns: tuple[str, ...] = ()


_MERGES = (
    _TableMerge(
        "licenses",
        ("license_id",),
        (
            "spdx_or_internal_id",
            "name",
            "version",
            "commercial_use_allowed",
            "derivatives_allowed",
            "share_alike",
            "attribution_required",
            "source_url",
            "notes",
        ),
    ),
    _TableMerge(
        "sources",
        ("source_id",),
        (
            "name",
            "provider",
            "homepage",
            "license_id",
            "attribution_template",
            "adapter_id",
            "refresh_policy",
            "commercial_compatible",
            "notes",
        ),
    ),
    _TableMerge("source_snapshots", ("snapshot_id",)),
    _TableMerge("datasets", ("dataset_id",)),
    _TableMerge("dataset_sources", ("dataset_id", "source_id")),
    _TableMerge("dataset_licenses", ("dataset_id", "license_id", "license_scope")),
    _TableMerge("dataset_versions", ("dataset_version_id",)),
    _TableMerge(
        "dataset_packages",
        ("package_id",),
        ("dataset_id", "dataset_version_id", "built_at_utc", "canonical_content_hash"),
    ),
    _TableMerge(
        "provenance_records",
        ("provenance_id",),
        (
            "dataset_id",
            "object_type",
            "object_id",
            "source_snapshot_id",
            "license_id",
            "license_scope",
            "source_record_id",
            "author",
            "language_tag",
            "modified_from_source",
            "attribution_text",
        ),
    ),
    _TableMerge(
        "concepts",
        ("concept_id",),
        ("source_record_id", "source_sense_id", "concept_type"),
    ),
    _TableMerge(
        "terms",
        ("term_id",),
        ("language_tag", "script", "text", "normalized_text", "normalization_version"),
    ),
    _TableMerge("concept_terms", ("concept_id", "term_id")),
    _TableMerge("tags", ("tag_id",), ("label",)),
    _TableMerge(
        "learning_items",
        ("learning_item_id",),
        ("content_type", "register", "lifecycle_status", "superseded_by_learning_item_id"),
    ),
    _TableMerge("learning_item_concepts", ("learning_item_id", "concept_id")),
    _TableMerge("learning_item_requirements", ("learning_item_id", "required_learning_item_id")),
    _TableMerge("learning_item_tags", ("learning_item_id", "tag_id")),
    _TableMerge(
        "facets",
        ("facet_id",),
        (
            "kind",
            "facet_key",
            "language_tag",
            "script",
            "lifecycle_status",
            "superseded_by_facet_id",
        ),
    ),
    _TableMerge(
        "assets_metadata",
        ("asset_id",),
        (
            "dataset_id",
            "kind",
            "path",
            "sha256",
            "byte_size",
            "mime_type",
            "width",
            "height",
            "license_id",
            "license_scope",
            "attribution",
        ),
    ),
    _TableMerge("facet_assets", ("facet_id",), ("asset_id",)),
    _TableMerge(
        "card_definitions",
        ("card_definition_id",),
        (
            "card_key",
            "answer_semantics",
            "grading_policy_kind",
            "grading_policy_version",
            "lifecycle_status",
            "superseded_by_card_definition_id",
        ),
    ),
    _TableMerge("card_context_hints", ("card_definition_id", "facet_id"), ("position",)),
    _TableMerge(
        "content_blocks",
        ("content_block_id",),
        (
            "learning_item_id",
            "position",
            "kind",
            "role",
            "reveals_answer",
            "mask_strategy",
            "payload_json",
        ),
    ),
    _TableMerge("packs", ("pack_id",), ("name",)),
    _TableMerge("pack_versions", ("pack_version_id",)),
    _TableMerge("pack_items", ("pack_version_id", "learning_item_id"), ("position",)),
    _TableMerge(
        "pack_item_prerequisites",
        ("pack_version_id", "learning_item_id", "prerequisite_card_key"),
    ),
    _TableMerge(
        "pack_item_unlock_conditions",
        ("pack_version_id", "learning_item_id", "position"),
        ("metric", "minimum"),
    ),
    _TableMerge(
        "pack_item_card_defaults",
        ("pack_version_id", "learning_item_id", "card_key"),
        ("enabled_by_default",),
    ),
    _TableMerge("confusable_groups", ("confusable_group_id",), ("min_intro_gap_days",)),
    _TableMerge("confusable_group_items", ("confusable_group_id", "learning_item_id")),
    _TableMerge("stable_id_migrations", ("object_type", "old_id")),
    # Emptied before each build: every installed package brings its own rows again.
    _TableMerge("facet_terms", ("facet_id", "term_id")),
    _TableMerge("exercise_models", ("learning_item_id",)),
    _TableMerge("reference_tables", ("reference_table_id",)),
    _TableMerge("reference_entries", ("reference_table_id", "entry_key")),
    _TableMerge("lessons", ("lesson_id",)),
    _TableMerge("lesson_sections", ("section_id",)),
    _TableMerge("lesson_links", ("section_id", "learning_item_id")),
    _TableMerge("case_studies", ("case_study_id",)),
    _TableMerge("case_questions", ("case_study_id", "question_key")),
    _TableMerge("exam_papers", ("exam_paper_id",)),
    _TableMerge("content_validity", ("object_type", "object_id")),
)


class ContentGenerationBuilder:
    """Build a complete catalog while attaching at most one package at a time."""

    def __init__(self, validator: ContentGenerationValidator | None = None) -> None:
        self.validator = validator or ContentGenerationValidator()

    def build(
        self,
        packages: Iterable[Path],
        destination: Path,
        *,
        generation_id: str,
        built_at_utc: str,
        previous_generation: Path | None = None,
    ) -> ContentBuildResult:
        """Build and validate a generation without changing the active pointer."""
        _validate_generation_id(generation_id)
        package_metadata = sorted(
            (self.validator.validate_package(path) for path in packages),
            key=lambda package: package.dataset_id,
        )
        dataset_ids = [package.dataset_id for package in package_metadata]
        if len(dataset_ids) != len(set(dataset_ids)):
            raise ContentValidationError("a generation may contain one package per dataset")
        if previous_generation is not None:
            previous = self.validator.validate_generation(previous_generation)
            parent_generation_id = previous.generation_id
        else:
            parent_generation_id = None

        destination.parent.mkdir(parents=True, exist_ok=True)
        work = destination.with_name(f".{destination.name}.{uuid.uuid4().hex}.building")
        max_database_count = 1
        try:
            if previous_generation is None:
                initialize_content_database(work)
            else:
                _copy_database(previous_generation, work)
                os.chmod(work, 0o600)
                if previous.content_schema_version < 3:
                    _widen_closed_lists(work)
            # uri=True is required on Python 3.13's sqlite3 connection for URI
            # query parameters on later ATTACH statements to be honored.
            with sqlite3.connect(work, uri=True) as connection:
                connection.execute("PRAGMA foreign_keys = ON")
                if package_metadata or previous_generation is not None:
                    connection.executescript(CONTENT_SCHEMA)
                    connection.execute(
                        "INSERT OR REPLACE INTO schema_version(singleton, version) VALUES (1, ?)",
                        (CONTENT_SCHEMA_VERSION,),
                    )
                self._prepare_previous_lifecycle(connection)
                for merge in reversed(_MERGES):
                    if merge.name in CONTENT_TABLES_ADDED_IN_V3:
                        connection.execute(f"DELETE FROM {merge.name}")
                connection.execute("DELETE FROM generation_metadata")
                connection.execute("DELETE FROM dataset_packages")
                connection.execute("DELETE FROM pack_version_stats")
                connection.execute("DELETE FROM pack_version_content_type_counts")
                connection.execute("DELETE FROM pack_version_tag_counts")
                connection.commit()
                for package in package_metadata:
                    connection.execute(
                        "ATTACH DATABASE ? AS package",
                        (_read_only_uri(package.path, immutable=True),),
                    )
                    try:
                        database_count = [
                            row
                            for row in connection.execute("PRAGMA database_list").fetchall()
                            if row[1] != "temp"
                        ]
                        max_database_count = max(max_database_count, len(database_count))
                        if len(database_count) > 2:
                            raise ContentGenerationError(
                                "content merge attached more than one package database"
                            )
                        self._validate_stable_conflicts(connection)
                        self._merge_attached_package(connection, generation_id)
                        connection.commit()
                    except Exception:
                        connection.rollback()
                        raise
                    finally:
                        connection.execute("DETACH DATABASE package")
                self._synchronize_lifecycle(connection, generation_id)
                connection.execute(
                    """DELETE FROM source_snapshots
                       WHERE NOT EXISTS (
                           SELECT 1 FROM provenance_records
                           WHERE provenance_records.source_snapshot_id = source_snapshots.snapshot_id
                       )"""
                )
                self._build_preaggregates(connection)
                package_set_hash = _package_set_hash(package_metadata)
                connection.execute(
                    """INSERT INTO generation_metadata(
                           singleton, generation_id, content_schema_version, built_at_utc,
                           parent_generation_id, package_count, package_set_hash
                       ) VALUES (1, ?, ?, ?, ?, ?, ?)""",
                    (
                        generation_id,
                        CONTENT_SCHEMA_VERSION,
                        built_at_utc,
                        parent_generation_id,
                        len(package_metadata),
                        package_set_hash,
                    ),
                )
                foreign_keys = connection.execute("PRAGMA foreign_key_check").fetchall()
                if foreign_keys:
                    raise ContentValidationError(
                        f"merged generation has foreign-key violations: {foreign_keys[:3]!r}"
                    )
                connection.commit()
            metadata = self.validator.validate_generation(
                work, expected_generation_id=generation_id
            )
            with sqlite3.connect(_read_only_uri(work, immutable=True), uri=True) as connection:
                active_items = int(
                    connection.execute(
                        "SELECT COUNT(*) FROM learning_items WHERE lifecycle_status = 'active'"
                    ).fetchone()[0]
                )
                active_cards = int(
                    connection.execute(
                        "SELECT COUNT(*) FROM card_definitions WHERE lifecycle_status = 'active'"
                    ).fetchone()[0]
                )
            os.replace(work, destination)
            _fsync_directory(destination.parent)
            return ContentBuildResult(
                path=destination,
                metadata=metadata,
                active_item_count=active_items,
                active_card_count=active_cards,
                max_database_count=max_database_count,
            )
        except Exception:
            work.unlink(missing_ok=True)
            raise

    @staticmethod
    def _prepare_previous_lifecycle(connection: sqlite3.Connection) -> None:
        connection.execute(
            """CREATE TEMP TABLE previous_lifecycle(
                   object_type TEXT NOT NULL,
                   stable_id TEXT NOT NULL,
                   lifecycle_status TEXT NOT NULL,
                   replacement_id TEXT,
                   PRIMARY KEY(object_type, stable_id)
               )"""
        )
        connection.execute(
            """INSERT INTO previous_lifecycle
               SELECT 'learning_item', learning_item_id, lifecycle_status,
                      superseded_by_learning_item_id FROM learning_items
               UNION ALL
               SELECT 'facet', facet_id, lifecycle_status, superseded_by_facet_id FROM facets
               UNION ALL
               SELECT 'card_definition', card_definition_id, lifecycle_status,
                      superseded_by_card_definition_id FROM card_definitions"""
        )
        connection.execute(
            """UPDATE learning_items SET lifecycle_status = 'removed',
                   superseded_by_learning_item_id = NULL WHERE lifecycle_status = 'active'"""
        )
        connection.execute(
            """UPDATE facets SET lifecycle_status = 'removed',
                   superseded_by_facet_id = NULL WHERE lifecycle_status = 'active'"""
        )
        connection.execute(
            """UPDATE card_definitions SET lifecycle_status = 'removed',
                   superseded_by_card_definition_id = NULL WHERE lifecycle_status = 'active'"""
        )

    @staticmethod
    def _validate_stable_conflicts(connection: sqlite3.Connection) -> None:
        checks = (
            (
                "licenses",
                "license_id",
                (
                    "spdx_or_internal_id",
                    "commercial_use_allowed",
                    "derivatives_allowed",
                    "share_alike",
                    "attribution_required",
                    "source_url",
                ),
            ),
            (
                "sources",
                "source_id",
                ("homepage", "license_id", "attribution_template", "adapter_id"),
            ),
            (
                "source_snapshots",
                "snapshot_id",
                ("source_id", "upstream_version", "source_url", "sha256", "adapter_version"),
            ),
            ("concepts", "concept_id", ("dataset_id", "source_id")),
            ("terms", "term_id", ("dataset_id",)),
            ("learning_items", "learning_item_id", ("dataset_id",)),
            ("facets", "facet_id", ("learning_item_id",)),
            (
                "assets_metadata",
                "asset_id",
                ("dataset_id", "kind", "path", "sha256", "license_id"),
            ),
            (
                "card_definitions",
                "card_definition_id",
                ("card_key", "learning_item_id", "prompt_facet_id", "answer_facet_id"),
            ),
            ("packs", "pack_id", ("dataset_id",)),
            ("pack_versions", "pack_version_id", ("pack_id", "version")),
            (
                "dataset_versions",
                "dataset_version_id",
                ("dataset_id", "version", "canonical_content_hash"),
            ),
        )
        for table, key, immutable_columns in checks:
            package_has_table = connection.execute(
                "SELECT 1 FROM package.sqlite_master WHERE type = 'table' AND name = ?",
                (table,),
            ).fetchone()
            if package_has_table is None:
                continue
            differences = " OR ".join(
                f"target.{column} IS NOT incoming.{column}" for column in immutable_columns
            )
            row = connection.execute(
                f"""SELECT incoming.{key} FROM package.{table} AS incoming
                    JOIN main.{table} AS target ON target.{key} = incoming.{key}
                    WHERE {differences} LIMIT 1"""
            ).fetchone()
            if row is not None:
                raise ContentValidationError(f"stable identity conflict in {table} for {row[0]!r}")

    @staticmethod
    def _merge_attached_package(connection: sqlite3.Connection, generation_id: str) -> None:
        dataset_row = connection.execute(
            "SELECT dataset_id FROM package.dataset_packages"
        ).fetchone()
        if dataset_row is None:
            raise ContentValidationError("attached package does not declare its dataset")
        dataset_id = str(dataset_row[0])
        connection.execute("DELETE FROM provenance_records WHERE dataset_id = ?", (dataset_id,))
        connection.execute(
            """DELETE FROM facet_assets
               WHERE asset_id IN (
                   SELECT asset_id FROM assets_metadata WHERE dataset_id = ?
               )""",
            (dataset_id,),
        )
        connection.execute("DELETE FROM assets_metadata WHERE dataset_id = ?", (dataset_id,))
        connection.execute("DELETE FROM dataset_sources WHERE dataset_id = ?", (dataset_id,))
        connection.execute("DELETE FROM dataset_licenses WHERE dataset_id = ?", (dataset_id,))

        for merge in _MERGES:
            package_has_table = connection.execute(
                "SELECT 1 FROM package.sqlite_master WHERE type = 'table' AND name = ?",
                (merge.name,),
            ).fetchone()
            if package_has_table is None:
                continue
            columns = tuple(
                str(row[1]) for row in connection.execute(f"PRAGMA main.table_info({merge.name})")
            )
            column_list = ", ".join(columns)
            conflict = ", ".join(merge.key_columns)
            if merge.update_columns:
                assignments = ", ".join(
                    f"{column} = excluded.{column}" for column in merge.update_columns
                )
                action = f"DO UPDATE SET {assignments}"
            else:
                action = "DO NOTHING"
            connection.execute(
                f"""INSERT INTO main.{merge.name}({column_list})
                    SELECT {column_list} FROM package.{merge.name} WHERE true
                    ON CONFLICT({conflict}) {action}"""
            )

        package_tombstones = connection.execute(
            """SELECT object_type, stable_id, dataset_id, lifecycle_status, replacement_id
               FROM package.tombstones"""
        ).fetchall()
        for object_type, stable_id, dataset_id, status, replacement_id in package_tombstones:
            connection.execute(
                """INSERT INTO tombstones(
                       object_type, stable_id, dataset_id, lifecycle_status,
                       replacement_id, status_since_generation_id
                   ) VALUES (?, ?, ?, ?, ?, ?)
                   ON CONFLICT(object_type, stable_id) DO UPDATE SET
                       dataset_id = excluded.dataset_id,
                       lifecycle_status = excluded.lifecycle_status,
                       replacement_id = excluded.replacement_id,
                       status_since_generation_id = CASE
                           WHEN tombstones.lifecycle_status = excluded.lifecycle_status
                            AND tombstones.replacement_id IS excluded.replacement_id
                           THEN tombstones.status_since_generation_id
                           ELSE excluded.status_since_generation_id
                       END""",
                (object_type, stable_id, dataset_id, status, replacement_id, generation_id),
            )
            _apply_tombstone_to_identity(
                connection, str(object_type), str(stable_id), str(status), replacement_id
            )

    @staticmethod
    def _synchronize_lifecycle(connection: sqlite3.Connection, generation_id: str) -> None:
        lifecycle_sources = (
            (
                "learning_item",
                "learning_items",
                "learning_item_id",
                "superseded_by_learning_item_id",
                "dataset_id",
            ),
            (
                "facet",
                "facets",
                "facet_id",
                "superseded_by_facet_id",
                "(SELECT dataset_id FROM learning_items WHERE learning_item_id = facets.learning_item_id)",
            ),
            (
                "card_definition",
                "card_definitions",
                "card_definition_id",
                "superseded_by_card_definition_id",
                "(SELECT dataset_id FROM learning_items WHERE learning_item_id = card_definitions.learning_item_id)",
            ),
        )
        for (
            object_type,
            table,
            id_column,
            replacement_column,
            dataset_expression,
        ) in lifecycle_sources:
            connection.execute(
                f"""DELETE FROM tombstones
                    WHERE object_type = ? AND stable_id IN (
                        SELECT {id_column} FROM {table} WHERE lifecycle_status = 'active'
                    )""",
                (object_type,),
            )
            inactive = connection.execute(
                f"""SELECT {id_column}, {dataset_expression}, lifecycle_status,
                            {replacement_column}
                     FROM {table} WHERE lifecycle_status != 'active'"""
            ).fetchall()
            for stable_id, dataset_id, status, replacement_id in inactive:
                previous_tombstone = connection.execute(
                    """SELECT lifecycle_status, replacement_id, status_since_generation_id
                       FROM tombstones WHERE object_type = ? AND stable_id = ?""",
                    (object_type, stable_id),
                ).fetchone()
                status_since = generation_id
                if previous_tombstone is not None and (
                    previous_tombstone[0],
                    previous_tombstone[1],
                ) == (status, replacement_id):
                    status_since = str(previous_tombstone[2])
                connection.execute(
                    """INSERT INTO tombstones(
                           object_type, stable_id, dataset_id, lifecycle_status,
                           replacement_id, status_since_generation_id
                       ) VALUES (?, ?, ?, ?, ?, ?)
                       ON CONFLICT(object_type, stable_id) DO UPDATE SET
                           dataset_id = excluded.dataset_id,
                           lifecycle_status = excluded.lifecycle_status,
                           replacement_id = excluded.replacement_id,
                           status_since_generation_id = excluded.status_since_generation_id""",
                    (
                        object_type,
                        stable_id,
                        dataset_id,
                        status,
                        replacement_id,
                        status_since,
                    ),
                )
            connection.execute(
                f"""INSERT INTO content_lifecycle_history(
                       object_type, stable_id, generation_id, lifecycle_status, replacement_id
                   )
                   SELECT ?, current.{id_column}, ?, current.lifecycle_status,
                          current.{replacement_column}
                   FROM {table} AS current
                   LEFT JOIN previous_lifecycle AS previous
                     ON previous.object_type = ? AND previous.stable_id = current.{id_column}
                   WHERE previous.stable_id IS NULL
                      OR previous.lifecycle_status != current.lifecycle_status
                      OR previous.replacement_id IS NOT current.{replacement_column}""",
                (object_type, generation_id, object_type),
            )

    @staticmethod
    def _build_preaggregates(connection: sqlite3.Connection) -> None:
        connection.execute(
            """INSERT INTO pack_version_stats(pack_version_id, total_items, total_cards)
               SELECT pack.pack_version_id,
                      COUNT(DISTINCT CASE WHEN item.lifecycle_status = 'active'
                                          THEN item.learning_item_id END),
                      COUNT(DISTINCT CASE WHEN item.lifecycle_status = 'active'
                                               AND card.lifecycle_status = 'active'
                                          THEN card.card_key END)
               FROM pack_versions AS pack
               LEFT JOIN pack_items AS member ON member.pack_version_id = pack.pack_version_id
               LEFT JOIN learning_items AS item
                 ON item.learning_item_id = member.learning_item_id
               LEFT JOIN card_definitions AS card
                 ON card.learning_item_id = item.learning_item_id
               GROUP BY pack.pack_version_id"""
        )
        connection.execute(
            """INSERT INTO pack_version_content_type_counts(
                   pack_version_id, content_type, item_count
               )
               SELECT member.pack_version_id, item.content_type, COUNT(DISTINCT item.learning_item_id)
               FROM pack_items AS member
               JOIN learning_items AS item ON item.learning_item_id = member.learning_item_id
               WHERE item.lifecycle_status = 'active'
               GROUP BY member.pack_version_id, item.content_type"""
        )
        connection.execute(
            """INSERT INTO pack_version_tag_counts(pack_version_id, tag_id, item_count)
               SELECT member.pack_version_id, tagged.tag_id,
                      COUNT(DISTINCT item.learning_item_id)
               FROM pack_items AS member
               JOIN learning_items AS item ON item.learning_item_id = member.learning_item_id
               JOIN learning_item_tags AS tagged
                 ON tagged.learning_item_id = item.learning_item_id
               WHERE item.lifecycle_status = 'active'
               GROUP BY member.pack_version_id, tagged.tag_id"""
        )


def _apply_tombstone_to_identity(
    connection: sqlite3.Connection,
    object_type: str,
    stable_id: str,
    status: str,
    replacement_id: Any,
) -> None:
    mappings = {
        "learning_item": (
            "learning_items",
            "learning_item_id",
            "superseded_by_learning_item_id",
        ),
        "facet": ("facets", "facet_id", "superseded_by_facet_id"),
        "card_definition": (
            "card_definitions",
            "card_definition_id",
            "superseded_by_card_definition_id",
        ),
    }
    try:
        table, id_column, replacement_column = mappings[object_type]
    except KeyError as err:
        raise ContentValidationError(f"unsupported tombstone object type: {object_type}") from err
    cursor = connection.execute(
        f"""UPDATE {table} SET lifecycle_status = ?, {replacement_column} = ?
            WHERE {id_column} = ?""",
        (status, replacement_id, stable_id),
    )
    if cursor.rowcount != 1:
        raise ContentValidationError(f"tombstone identity is not preserved: {stable_id}")


class ContentReaderLease:
    """A generation pin held until one reader has closed its SQLite connection."""

    def __init__(self, manager: ContentGenerationManager, path: Path, generation_id: str) -> None:
        self._manager = manager
        self.path = path
        self.generation_id = generation_id
        self._released = False

    async def __aenter__(self) -> ContentReaderLease:
        return self

    async def __aexit__(self, *_args: object) -> None:
        await self.release()

    async def release(self) -> None:
        """Release this lease exactly once."""
        if not self._released:
            self._released = True
            await self._manager._release_reader(self.generation_id)


class ContentGenerationManager:
    """Serialize validated activation with reader drain and one-step rollback."""

    def __init__(self, current_path: Path, executor: Executor) -> None:
        self.current_path = current_path
        self.root = current_path.parent
        self.generations_dir = self.root / "generations"
        self.staging_dir = self.root / "staging"
        self.catalog_path = self.root / "catalog.json"
        self.switch_journal_path = self.root / "switch-journal.json"
        self._executor = executor
        self._validator = ContentGenerationValidator()
        self._condition = asyncio.Condition()
        self._leases: dict[str, int] = {}
        self._active: GenerationMetadata | None = None
        self._active_path: Path | None = None
        self._previous_id: str | None = None
        self._switching = False
        self._closed = False

    @property
    def active_metadata(self) -> GenerationMetadata:
        """Return the validated active generation."""
        if self._active is None:
            raise ContentGenerationError("content generation manager is not open")
        return self._active

    @property
    def active_path(self) -> Path:
        """Return the immutable active generation path, not the mutable pointer."""
        if self._active_path is None:
            raise ContentGenerationError("content generation manager is not open")
        return self._active_path

    @property
    def previous_generation_id(self) -> str | None:
        """Return the retained rollback generation, if one exists."""
        return self._previous_id

    async def async_open(self, *, built_at_utc: str) -> None:
        """Discover a valid active generation or create an empty bootstrap one."""
        loop = asyncio.get_running_loop()
        active, active_path, previous_id = await loop.run_in_executor(
            self._executor, self._open_sync, built_at_utc
        )
        self._active = active
        self._active_path = active_path
        self._previous_id = previous_id

    def _open_sync(self, built_at_utc: str) -> tuple[GenerationMetadata, Path, str | None]:
        self.generations_dir.mkdir(parents=True, exist_ok=True)
        self.staging_dir.mkdir(parents=True, exist_ok=True)
        legacy_kind: str | None = None
        if self.current_path.exists():
            if _is_p0_content_database(self.current_path):
                legacy_kind = "p0"
            elif _is_pre_p1_7_content_database(self.current_path):
                legacy_kind = "p1-6"
        if legacy_kind is not None:
            legacy = self.staging_dir / f"legacy-{legacy_kind}-{uuid.uuid4().hex}.db"
            os.replace(self.current_path, legacy)
            try:
                active = self._create_bootstrap_sync(built_at_utc)
            except Exception:
                os.replace(legacy, self.current_path)
                raise
            legacy.unlink()
            return active
        if not self.current_path.exists():
            return self._create_bootstrap_sync(built_at_utc)

        metadata = self._validator.validate_generation(self.current_path)
        generation_path = self.generations_dir / f"{metadata.generation_id}.db"
        if not generation_path.exists():
            os.link(self.current_path, generation_path)
        previous_id = self._read_switch_journal_previous(metadata.generation_id)
        if previous_id is None:
            previous_id = self._read_catalog_previous(metadata.generation_id)
        if previous_id is None:
            previous_id = metadata.parent_generation_id
        if previous_id is not None:
            previous_path = self.generations_dir / f"{previous_id}.db"
            try:
                self._validator.validate_generation(
                    previous_path, expected_generation_id=previous_id
                )
            except (ContentGenerationError, OSError):
                previous_id = None
        os.chmod(generation_path, 0o444)
        catalog_written = False
        try:
            self._write_catalog(metadata.generation_id, previous_id)
            catalog_written = True
        except OSError:
            pass
        if catalog_written:
            with contextlib.suppress(OSError):
                self._clear_switch_journal()
        return metadata, generation_path, previous_id

    def _create_bootstrap_sync(
        self, built_at_utc: str
    ) -> tuple[GenerationMetadata, Path, str | None]:
        generation_id = f"bootstrap-{uuid.uuid4().hex}"
        candidate = self.staging_dir / "content.next.db"
        result = ContentGenerationBuilder(self._validator).build(
            (), candidate, generation_id=generation_id, built_at_utc=built_at_utc
        )
        return self._activate_sync(result.path, previous_id=None)

    async def acquire_reader(self) -> ContentReaderLease:
        """Wait out a switch and pin the currently active immutable file."""
        async with self._condition:
            while self._switching and not self._closed:
                await self._condition.wait()
            if self._closed:
                raise ContentGenerationError("content generation manager is closed")
            metadata = self.active_metadata
            path = self.active_path
            self._leases[metadata.generation_id] = self._leases.get(metadata.generation_id, 0) + 1
            return ContentReaderLease(self, path, metadata.generation_id)

    async def _release_reader(self, generation_id: str) -> None:
        async with self._condition:
            count = self._leases.get(generation_id, 0)
            if count <= 1:
                self._leases.pop(generation_id, None)
            else:
                self._leases[generation_id] = count - 1
            self._condition.notify_all()

    @staticmethod
    async def _await_switch_future(future: asyncio.Future[_T]) -> tuple[_T, bool]:
        """Finish an atomic filesystem switch before propagating task cancellation."""
        cancelled = False
        while True:
            try:
                return await asyncio.shield(future), cancelled
            except asyncio.CancelledError:
                cancelled = True

    async def async_activate(self, candidate: Path) -> GenerationMetadata:
        """Drain readers, validate again, then atomically switch current.db."""
        async with self._condition:
            if self._closed:
                raise ContentActivationError("content generation manager is closed")
            while self._switching:
                await self._condition.wait()
                if self._closed:
                    raise ContentActivationError("content generation manager is closed")
            self._switching = True
            while self._leases:
                await self._condition.wait()
        old_active = self.active_metadata
        cancelled = False
        try:
            loop = asyncio.get_running_loop()
            future = loop.run_in_executor(
                self._executor,
                self._activate_sync,
                candidate,
                old_active.generation_id,
            )
            (metadata, path, previous_id), cancelled = await self._await_switch_future(future)
            self._active = metadata
            self._active_path = path
            self._previous_id = previous_id
            if cancelled:
                raise asyncio.CancelledError
            return metadata
        finally:
            async with self._condition:
                self._switching = False
                self._condition.notify_all()

    async def async_rollback(self) -> GenerationMetadata:
        """Atomically reactivate the retained validated previous generation."""
        async with self._condition:
            if self._closed:
                raise ContentActivationError("content generation manager is closed")
            while self._switching:
                await self._condition.wait()
                if self._closed:
                    raise ContentActivationError("content generation manager is closed")
            if self._previous_id is None:
                raise ContentActivationError("no previous generation is available")
            self._switching = True
            while self._leases:
                await self._condition.wait()
        rolled_away = self.active_metadata.generation_id
        target_id = self._previous_id
        target = self.generations_dir / f"{target_id}.db"
        cancelled = False
        try:
            loop = asyncio.get_running_loop()
            future = loop.run_in_executor(
                self._executor, self._switch_existing_sync, target, rolled_away
            )
            metadata, cancelled = await self._await_switch_future(future)
            self._active = metadata
            self._active_path = target
            self._previous_id = rolled_away
            if cancelled:
                raise asyncio.CancelledError
            return metadata
        finally:
            async with self._condition:
                self._switching = False
                self._condition.notify_all()

    def _activate_sync(
        self, candidate: Path, previous_id: str | None
    ) -> tuple[GenerationMetadata, Path, str | None]:
        metadata = self._validator.validate_generation(candidate)
        if metadata.parent_generation_id != previous_id:
            raise ContentActivationError(
                "candidate parent generation does not match the active generation"
            )
        target = self.generations_dir / f"{metadata.generation_id}.db"
        if target.exists():
            raise ContentActivationError(f"generation already exists: {metadata.generation_id}")
        os.replace(candidate, target)
        os.chmod(target, 0o444)
        _fsync_directory(self.generations_dir)
        self._switch_generation_sync(target, metadata, previous_id)
        return metadata, target, previous_id

    def _switch_existing_sync(self, target: Path, previous_id: str) -> GenerationMetadata:
        metadata = self._validator.validate_generation(target)
        self._switch_generation_sync(target, metadata, previous_id)
        return metadata

    def _switch_generation_sync(
        self,
        target: Path,
        metadata: GenerationMetadata,
        previous_id: str | None,
    ) -> None:
        """Commit one pointer switch with a crash-recoverable intent journal."""
        self._write_switch_journal(previous_id, metadata.generation_id)
        try:
            self._replace_current_link(target)
        except Exception:
            with contextlib.suppress(OSError):
                self._clear_switch_journal()
            raise

        catalog_written = False
        try:
            self._write_catalog(metadata.generation_id, previous_id)
            catalog_written = True
        except OSError:
            pass
        if catalog_written:
            with contextlib.suppress(OSError):
                self._clear_switch_journal()
        with contextlib.suppress(OSError):
            self._cleanup_generations({metadata.generation_id, previous_id})

    def _replace_current_link(self, target: Path) -> None:
        temporary = self.root / f".current.{uuid.uuid4().hex}.tmp"
        try:
            os.link(target, temporary)
            os.replace(temporary, self.current_path)
            _fsync_directory(self.root)
        finally:
            temporary.unlink(missing_ok=True)

    def _cleanup_generations(self, retained: set[str | None]) -> None:
        retained.discard(None)
        for path in self.generations_dir.glob("*.db"):
            if path.stem not in retained:
                path.unlink()
        _fsync_directory(self.generations_dir)

    def _write_catalog(self, active_id: str, previous_id: str | None) -> None:
        temporary = self.root / f".catalog.{uuid.uuid4().hex}.tmp"
        payload = json.dumps(
            {
                "catalog_version": 1,
                "active_generation_id": active_id,
                "previous_generation_id": previous_id,
            },
            sort_keys=True,
            separators=(",", ":"),
        )
        try:
            with temporary.open("w", encoding="utf-8") as stream:
                stream.write(payload)
                stream.flush()
                os.fsync(stream.fileno())
            os.replace(temporary, self.catalog_path)
            _fsync_directory(self.root)
        finally:
            temporary.unlink(missing_ok=True)

    def _read_catalog_previous(self, active_id: str) -> str | None:
        try:
            data = json.loads(self.catalog_path.read_text(encoding="utf-8"))
        except (FileNotFoundError, json.JSONDecodeError, OSError):
            return None
        if data.get("catalog_version") != 1 or data.get("active_generation_id") != active_id:
            return None
        previous = data.get("previous_generation_id")
        return previous if isinstance(previous, str) else None

    def _write_switch_journal(self, previous_id: str | None, target_id: str) -> None:
        temporary = self.root / f".switch-journal.{uuid.uuid4().hex}.tmp"
        payload = json.dumps(
            {
                "journal_version": 1,
                "from_generation_id": previous_id,
                "to_generation_id": target_id,
            },
            sort_keys=True,
            separators=(",", ":"),
        )
        try:
            with temporary.open("w", encoding="utf-8") as stream:
                stream.write(payload)
                stream.flush()
                os.fsync(stream.fileno())
            os.replace(temporary, self.switch_journal_path)
            _fsync_directory(self.root)
        finally:
            temporary.unlink(missing_ok=True)

    def _read_switch_journal_previous(self, active_id: str) -> str | None:
        try:
            data = json.loads(self.switch_journal_path.read_text(encoding="utf-8"))
        except (FileNotFoundError, json.JSONDecodeError, OSError):
            return None
        if data.get("journal_version") != 1 or data.get("to_generation_id") != active_id:
            return None
        previous = data.get("from_generation_id")
        return previous if isinstance(previous, str) else None

    def _clear_switch_journal(self) -> None:
        self.switch_journal_path.unlink(missing_ok=True)
        _fsync_directory(self.root)

    async def async_close(self) -> None:
        """Prevent new readers, wait out a switch, and drain every in-flight lease."""
        async with self._condition:
            self._closed = True
            while self._switching:
                await self._condition.wait()
            self._switching = True
            while self._leases:
                await self._condition.wait()
            self._condition.notify_all()


def _copy_database(source_path: Path, target_path: Path) -> None:
    target_path.unlink(missing_ok=True)
    source = sqlite3.connect(_read_only_uri(source_path, immutable=True), uri=True)
    target = sqlite3.connect(target_path)
    try:
        source.backup(target)
    finally:
        target.close()
        source.close()


def _widen_closed_lists(path: Path) -> None:
    """Recreate the tables whose CHECK grew in v3, keeping every row (ADR-0073).

    ``CREATE TABLE IF NOT EXISTS`` leaves the old constraint in a copied catalog. This
    runs on the working copy only: a published generation never changes.
    """
    with contextlib.closing(sqlite3.connect(":memory:")) as model:
        model.executescript(CONTENT_SCHEMA)
        definitions = {
            table: str(
                model.execute(
                    "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?", (table,)
                ).fetchone()[0]
            )
            for table in _TABLES_WIDENED_IN_V3
        }
    with contextlib.closing(sqlite3.connect(path)) as connection:
        # Foreign keys stay off while a referenced table is replaced; the builder
        # checks them all before the generation is published.
        connection.execute("PRAGMA foreign_keys = OFF")
        connection.execute("BEGIN IMMEDIATE")
        for table, definition in definitions.items():
            columns = ", ".join(
                str(row[1]) for row in connection.execute(f"PRAGMA table_info({table})")
            )
            connection.execute(definition.replace(table, f"{table}_v3", 1))
            connection.execute(f"INSERT INTO {table}_v3({columns}) SELECT {columns} FROM {table}")
            connection.execute(f"DROP TABLE {table}")
            connection.execute(f"ALTER TABLE {table}_v3 RENAME TO {table}")
        connection.commit()


def _is_p0_content_database(path: Path) -> bool:
    """Recognize only the unreleased three-column P0 benchmark cache."""
    try:
        with sqlite3.connect(_read_only_uri(path, immutable=True), uri=True) as connection:
            schema_columns = [
                str(row[1]) for row in connection.execute("PRAGMA table_info(schema_version)")
            ]
            card_columns = [
                str(row[1]) for row in connection.execute("PRAGMA table_info(card_definitions)")
            ]
            generation_table = connection.execute(
                "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'generation_metadata'"
            ).fetchone()
    except sqlite3.DatabaseError:
        return False
    return (
        schema_columns == ["version"]
        and card_columns == ["card_key", "pack_version_id", "ordinal"]
        and generation_table is None
    )


def _is_pre_p1_7_content_database(path: Path) -> bool:
    """Recognize the unreleased P1.6 schema that predates provenance tables."""
    try:
        with sqlite3.connect(_read_only_uri(path, immutable=True), uri=True) as connection:
            schema_row = connection.execute(
                "SELECT version FROM schema_version WHERE singleton = 1"
            ).fetchone()
            generation_columns = [
                str(row[1]) for row in connection.execute("PRAGMA table_info(generation_metadata)")
            ]
            license_columns = [
                str(row[1]) for row in connection.execute("PRAGMA table_info(licenses)")
            ]
            source_columns = [
                str(row[1]) for row in connection.execute("PRAGMA table_info(sources)")
            ]
            dataset_license_columns = [
                str(row[1]) for row in connection.execute("PRAGMA table_info(dataset_licenses)")
            ]
            source_snapshots = connection.execute(
                "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'source_snapshots'"
            ).fetchone()
            provenance_records = connection.execute(
                "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'provenance_records'"
            ).fetchone()
    except sqlite3.DatabaseError:
        return False

    return (
        schema_row == (1,)
        and generation_columns
        == [
            "singleton",
            "generation_id",
            "content_schema_version",
            "built_at_utc",
            "parent_generation_id",
            "package_count",
            "package_set_hash",
        ]
        and license_columns == ["license_id"]
        and source_columns == ["source_id", "name", "provider", "license_id"]
        and dataset_license_columns == ["dataset_id", "license_id"]
        and source_snapshots is None
        and provenance_records is None
    )


def _package_set_hash(packages: Iterable[PackageMetadata]) -> str:
    return _package_rows_hash(
        [
            (package.dataset_id, package.dataset_version_id, package.canonical_content_hash)
            for package in packages
        ]
    )


def _package_rows_hash(rows: Iterable[tuple[Any, Any, Any]]) -> str:
    digest = hashlib.sha256()
    for dataset_id, dataset_version_id, canonical_content_hash in rows:
        digest.update(str(dataset_id).encode())
        digest.update(b"\x1f")
        digest.update(str(dataset_version_id).encode())
        digest.update(b"\x1f")
        digest.update(str(canonical_content_hash).encode())
        digest.update(b"\n")
    return digest.hexdigest()


def _validate_generation_id(generation_id: str) -> None:
    if not _GENERATION_ID_RE.fullmatch(generation_id):
        raise ContentValidationError(f"invalid generation_id: {generation_id!r}")


def _fsync_directory(path: Path) -> None:
    descriptor = os.open(path, os.O_RDONLY)
    try:
        os.fsync(descriptor)
    finally:
        os.close(descriptor)
