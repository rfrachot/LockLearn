"""Generic recipe for a Pack written by hand, on any subject (ADR-0071, ADR-0073).

The Pack brings every word. This recipe knows the record kinds, not the subject:

- ``pack_metadata`` (one): ``pack_id``, ``version``, ``name``, ``languages``,
  ``attribution`` and ``tags`` (id to label);
- ``notion``: a question and its answer in each language, with an optional detail and
  picture. Each language gives its own item, so that a Track holds one language only;
- ``exercise``: a ``title`` and a ``model`` whose values change at each question
  (``docs/data/EXERCISE_MODEL.md``). The model is run on many draws before it is written;
- ``reference_table``: a ``title`` and ``entries`` with a key, a label and maybe a parent,
  to look a key up while filling a balanced table;
- ``lesson``: a ``title`` and ``sections``, each with a ``key``, a ``title``, a ``level``,
  its ``blocks`` and ``links`` to the records that practise it. An exercise can name
  sections too, as ``lesson/section`` in the ``links`` of its model;
- ``case_study``: a ``title``, a ``model`` (statement, ``documents``, calculation) and
  ``questions``: ``key``, ``points``, ``skill`` (an exercise), and the body of an exercise;
- ``exam_paper``: a ``title``, ``minutes``, ``cases``, and maybe a ``scale`` and ``labels``.

Every record but the tables may have a ``validity``: ``valid_from``,
``valid_until``, ``edition``, ``after_end`` (``flag`` or ``retire``) and ``replaced_by``, another record.
"""

from __future__ import annotations

import copy
import json
import sqlite3
from collections.abc import Mapping
from dataclasses import dataclass, field

from custom_components.locklearn.core.content import (
    derive_card_definition_id,
    derive_card_key,
    make_stable_id,
)
from custom_components.locklearn.core.exam_documents import (
    EXAM_DOCUMENT_FORMAT,
    MAX_MINUTES,
    ExamPaperError,
    parse_exam_paper,
)
from custom_components.locklearn.core.exercises import (
    EXERCISE_DOCUMENT_FORMAT,
    ExerciseCheckError,
    ExerciseModelError,
    check_model,
    document_sha256,
    parse_model,
)
from custom_components.locklearn.core.exercises.cases import (
    CASE_DOCUMENT_FORMAT,
    StoredQuestion,
    parse_case,
)
from custom_components.locklearn.core.lesson_documents import (
    LESSON_DOCUMENT_FORMAT,
    LessonError,
    parse_section_json,
    parse_validity,
)
from custom_components.locklearn.core.lessons import section_search_text
from custom_components.locklearn.core.localization import canonicalize_language_tag
from custom_components.locklearn.core.packs import derive_pack_version_id
from datasets.adapters import NormalizedRecord
from datasets.pipeline import BuildContext, DatasetBuildError

_METADATA_FIELDS = {"pack_id", "version", "name", "languages", "attribution", "tags"}
_REFERENCE_FIELDS = {"title", "entries"}
MAX_REFERENCE_ENTRIES = 2000
MAX_SECTIONS = 200
_EXERCISE_FIELDS = {"title", "model", "tags", "after", "validity"}
_LESSON_FIELDS = {"title", "sections", "validity"}
_CASE_FIELDS = {"title", "model", "questions", "validity"}
_PAPER_FIELDS = {"title", "minutes", "cases", "scale", "labels", "validity"}
_QUESTION_FIELDS = {"key", "points", "skill"}
_SECTION_FIELDS = {"key", "title", "level", "blocks", "links"}
_VALIDITY_FIELDS = {"valid_from", "valid_until", "edition", "after_end", "replaced_by"}
_NOTION_FIELDS = {
    "ask",
    "answer",
    "detail",
    "image",
    "tags",
    "both_ways",
    "typed",
    "after",
    "validity",
}


@dataclass(slots=True)
class PackDraft:
    """What the records add up to while one Pack is written."""

    connection: sqlite3.Connection
    context: BuildContext
    source_id: str
    pack_id: str
    version: str
    languages: tuple[str, ...]
    attribution: str
    tags: dict[str, str]
    pack_version_id: str
    counts: dict[str, int] = field(default_factory=dict)
    position: int = 0
    item_ids: dict[tuple[str, str], str] = field(default_factory=dict)
    first_cards: dict[tuple[str, str], str] = field(default_factory=dict)
    references: dict[str, frozenset[str]] = field(default_factory=dict)
    sections: dict[str, str] = field(default_factory=dict)
    lesson_ids: dict[str, str] = field(default_factory=dict)
    case_ids: dict[str, str] = field(default_factory=dict)
    paper_ids: dict[str, str] = field(default_factory=dict)
    exercise_links: dict[str, tuple[str, ...]] = field(default_factory=dict)

    @property
    def namespace(self) -> str:
        """Ids of a private dataset stay under ``private:``."""
        return self.context.dataset_id.split(":", 1)[0]

    def stable_id(self, kind: str, *parts: str) -> str:
        """Name an object after the Pack and the record, never after its text."""
        return make_stable_id(self.namespace, kind, self.pack_id.rsplit(":", 1)[-1], *parts)

    def count(self, name: str, amount: int = 1) -> None:
        self.counts[name] = self.counts.get(name, 0) + amount

    def provenance(self, record: NormalizedRecord, object_type: str, object_id: str) -> None:
        """Attach one object to the record it comes from."""
        self.context.insert_provenance(
            self.connection,
            record=record,
            object_type=object_type,
            object_id=object_id,
            license_scope="editorial",
            attribution_text=self.attribution,
        )

    def add_item(self, record: NormalizedRecord, item_id: str, content_type: str) -> None:
        """Insert one LearningItem at the next position of the Pack."""
        self.connection.execute(
            """INSERT INTO learning_items(
                   learning_item_id, dataset_id, content_type, register,
                   lifecycle_status, superseded_by_learning_item_id
               ) VALUES (?, ?, ?, NULL, 'active', NULL)""",
            (item_id, self.context.dataset_id, content_type),
        )
        self.connection.execute(
            "INSERT INTO pack_items(pack_version_id, learning_item_id, position) VALUES (?, ?, ?)",
            (self.pack_version_id, item_id, self.position),
        )
        for tag in _strings(record, "tags"):
            if tag not in self.tags:
                raise DatasetBuildError(f"{record.source_record_id}: unknown tag {tag!r}")
            self.connection.execute(
                "INSERT INTO learning_item_tags(learning_item_id, tag_id) VALUES (?, ?)",
                (item_id, self.stable_id("tag", tag)),
            )
        self.position += 1
        self.count("learning_items")
        self.provenance(record, "learning_item", item_id)

    def add_facet(self, item_id: str, key: str, kind: str, language: str | None) -> str:
        """Insert one side of a card."""
        facet_id = make_stable_id(self.namespace, "facet", *item_id.split(":")[1:], key)
        self.connection.execute(
            """INSERT INTO facets(
                   facet_id, learning_item_id, kind, facet_key, language_tag, script,
                   lifecycle_status, superseded_by_facet_id
               ) VALUES (?, ?, ?, ?, ?, NULL, 'active', NULL)""",
            (facet_id, item_id, kind, key, language),
        )
        return facet_id

    def add_card(
        self, item_id: str, prompt: str, answer: str, *, semantics: str, grading: str
    ) -> str:
        """Insert one card, studied by default."""
        card_key = derive_card_key(item_id, prompt, answer)
        self.connection.execute(
            """INSERT INTO card_definitions(
                   card_definition_id, card_key, learning_item_id,
                   prompt_facet_id, answer_facet_id, answer_semantics,
                   grading_policy_kind, grading_policy_version,
                   lifecycle_status, superseded_by_card_definition_id
               ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 'active', NULL)""",
            (
                derive_card_definition_id(item_id, prompt, answer),
                card_key,
                item_id,
                prompt,
                answer,
                semantics,
                grading,
            ),
        )
        self.connection.execute(
            """INSERT INTO pack_item_card_defaults(
                   pack_version_id, learning_item_id, card_key, enabled_by_default
               ) VALUES (?, ?, ?, 1)""",
            (self.pack_version_id, item_id, card_key),
        )
        self.count("cards")
        return card_key

    def add_block(
        self,
        record: NormalizedRecord,
        item_id: str,
        position: int,
        *,
        kind: str,
        role: str,
        payload: Mapping[str, object],
        reveals_answer: bool = False,
    ) -> None:
        """Insert one piece of what a card shows."""
        block_id = make_stable_id(
            self.namespace, "block", *item_id.split(":")[1:], f"{role}-{position}"
        )
        self.connection.execute(
            """INSERT INTO content_blocks(
                   content_block_id, learning_item_id, position, kind, role,
                   reveals_answer, mask_strategy, payload_json
               ) VALUES (?, ?, ?, ?, ?, ?, 'none', ?)""",
            (block_id, item_id, position, kind, role, int(reveals_answer), _json(payload)),
        )
        self.provenance(record, "content_block", block_id)


class AuthoredPackRecipe:
    """Turn the records of one authored source into one Pack."""

    recipe_id = "locklearn:authored-pack"
    recipe_version = "1"

    def materialize(
        self, connection: sqlite3.Connection, context: BuildContext
    ) -> Mapping[str, int]:
        if len(context.normalized_sources) != 1:
            raise DatasetBuildError("an authored Pack has exactly one source")
        source_id = next(iter(context.normalized_sources))
        records = list(context.iter_records(source_id))
        headers = [record for record in records if record.kind == "pack_metadata"]
        if len(headers) != 1:
            raise DatasetBuildError("an authored Pack needs one pack_metadata record")
        draft = _start(connection, context, headers[0])
        writers = {
            "notion": _write_notion,
            "exercise": _write_exercise,
            "lesson": _write_lesson,
        }
        links: list[NormalizedRecord] = []
        # Exercises name the tables: these come first, wherever they are written.
        for record in records:
            if record.kind == "reference_table":
                _write_reference(draft, record)
        for record in records:
            if record.kind in {"pack_metadata", "reference_table"}:
                continue
            if record.kind == "case_study":
                # Its questions name exercises and other cases: written last.
                key = record.source_record_id
                draft.case_ids[key] = draft.stable_id("case", key)
                links.append(record)
                continue
            if record.kind == "exam_paper":
                key = record.source_record_id
                draft.paper_ids[key] = draft.stable_id("exam", key)
                links.append(record)
                continue
            writer = writers.get(record.kind)
            if writer is None:
                raise DatasetBuildError(f"unsupported record kind: {record.kind}")
            writer(draft, record)
            links.append(record)
        for record in links:
            if record.kind not in {"case_study", "exam_paper"}:
                _write_order(draft, record)
                _write_validity(draft, record)
        _write_links(draft, links)
        for record in links:
            if record.kind == "case_study":
                _write_case(draft, record)
                _write_validity(draft, record)
        for record in links:
            if record.kind == "exam_paper":
                _write_paper(draft, record)
                _write_validity(draft, record)
        if draft.position == 0:
            raise DatasetBuildError("an authored Pack needs at least one item")
        return {**draft.counts, "packs": 1, "pack_versions": 1}


def _start(
    connection: sqlite3.Connection, context: BuildContext, record: NormalizedRecord
) -> PackDraft:
    _only(record, _METADATA_FIELDS)
    pack_id = _text(record, "pack_id")
    version = _text(record, "version")
    if pack_id.split(":", 1)[0] != context.dataset_id.split(":", 1)[0]:
        raise DatasetBuildError("the Pack and its dataset must share their id prefix")
    languages = tuple(canonicalize_language_tag(tag) for tag in _strings(record, "languages"))
    if not languages:
        raise DatasetBuildError("an authored Pack declares its languages")
    raw_tags = record.payload.get("tags", {})
    if not isinstance(raw_tags, dict) or not all(
        isinstance(label, str) and label for label in raw_tags.values()
    ):
        raise DatasetBuildError("pack tags must map an id to a label")
    draft = PackDraft(
        connection=connection,
        context=context,
        source_id=record.source_id,
        pack_id=pack_id,
        version=version,
        languages=languages,
        attribution=_text(record, "attribution"),
        tags=dict(raw_tags),
        pack_version_id=derive_pack_version_id(pack_id, version),
    )
    connection.execute(
        "INSERT INTO packs(pack_id, dataset_id, name) VALUES (?, ?, ?)",
        (pack_id, context.dataset_id, _text(record, "name")),
    )
    connection.execute(
        """INSERT INTO pack_versions(pack_version_id, pack_id, version, curation_policy_id)
           VALUES (?, ?, ?, NULL)""",
        (draft.pack_version_id, pack_id, version),
    )
    connection.executemany(
        "INSERT INTO tags(tag_id, label) VALUES (?, ?)",
        [(draft.stable_id("tag", key), label) for key, label in draft.tags.items()],
    )
    draft.provenance(record, "pack", pack_id)
    return draft


def _write_notion(draft: PackDraft, record: NormalizedRecord) -> None:
    _only(record, _NOTION_FIELDS)
    ask, answer = _texts(draft, record, "ask"), _texts(draft, record, "answer")
    detail = _texts(draft, record, "detail") if "detail" in record.payload else {}
    image = record.payload.get("image")
    alts: dict[str, str] = {}
    if image is not None:
        if not isinstance(image, dict) or set(image) != {"asset_id", "alt"}:
            raise DatasetBuildError(f"{record.source_record_id}: image needs asset_id and alt")
        alts = _per_language(draft, record, image["alt"], "image alt")
    both_ways, typed = _flag(record, "both_ways"), _flag(record, "typed")

    for language in draft.languages:
        key = record.source_record_id
        if ask[language] == answer[language]:
            raise DatasetBuildError(f"{key}: the question and the answer are the same text")
        item_id = draft.stable_id("notion", key, language)
        concept_id = draft.stable_id("notion-concept", key, language)
        draft.item_ids[(key, language)] = item_id
        draft.connection.execute(
            """INSERT INTO concepts(
                   concept_id, dataset_id, source_id, source_record_id, source_sense_id,
                   concept_type
               ) VALUES (?, ?, ?, ?, ?, 'pedagogical')""",
            (concept_id, draft.context.dataset_id, draft.source_id, key, language),
        )
        draft.provenance(record, "concept", concept_id)
        draft.add_item(record, item_id, "notion")
        draft.connection.execute(
            "INSERT INTO learning_item_concepts(learning_item_id, concept_id) VALUES (?, ?)",
            (item_id, concept_id),
        )
        facets: dict[str, str] = {}
        for position, (side, text) in enumerate(
            (("prompt", ask[language]), ("answer", answer[language]))
        ):
            term_id = draft.stable_id("notion-term", key, language, side)
            facets[side] = draft.add_facet(item_id, side, "text", language)
            draft.connection.execute(
                """INSERT INTO terms(
                       term_id, dataset_id, language_tag, script, text,
                       normalized_text, normalization_version
                   ) VALUES (?, ?, ?, NULL, ?, ?, 1)""",
                (term_id, draft.context.dataset_id, language, text, text),
            )
            draft.connection.execute(
                "INSERT INTO concept_terms(concept_id, term_id) VALUES (?, ?)",
                (concept_id, term_id),
            )
            draft.connection.execute(
                "INSERT INTO facet_terms(facet_id, term_id) VALUES (?, ?)", (facets[side], term_id)
            )
            draft.provenance(record, "term", term_id)
            draft.add_block(
                record,
                item_id,
                position,
                kind="text",
                role=side,
                payload={"text": text},
                reveals_answer=side == "answer",
            )
        if image is not None:
            draft.add_block(
                record,
                item_id,
                2,
                kind="image",
                role="example",
                payload={"asset_id": image["asset_id"], "alt": alts[language]},
                reveals_answer=True,
            )
        if detail:
            draft.add_block(
                record,
                item_id,
                3,
                kind="text",
                role="example",
                payload={"text": detail[language]},
                reveals_answer=True,
            )
        # A sentence is recognized among others. Only a short answer can be typed.
        grading = "any_of" if typed else "fuzzy_normalized"
        semantics = "single_value" if typed else "free_text"
        draft.first_cards[(key, language)] = draft.add_card(
            item_id, facets["prompt"], facets["answer"], semantics=semantics, grading=grading
        )
        if both_ways:
            draft.add_card(
                item_id,
                facets["answer"],
                facets["prompt"],
                semantics="single_value",
                grading="any_of",
            )


def _write_reference(draft: PackDraft, record: NormalizedRecord) -> None:
    """Write one table of keys and labels."""
    _only(record, _REFERENCE_FIELDS)
    key = record.source_record_id
    table_id = draft.stable_id("reference", key)
    draft.connection.execute(
        "INSERT INTO reference_tables(reference_table_id, dataset_id, title_json) VALUES (?, ?, ?)",
        (table_id, draft.context.dataset_id, _json(_texts(draft, record, "title"))),
    )
    entries = record.payload.get("entries")
    if not isinstance(entries, list) or not 1 <= len(entries) <= MAX_REFERENCE_ENTRIES:
        raise DatasetBuildError(f"{key}: 1 to {MAX_REFERENCE_ENTRIES} entries")
    known: set[str] = set()
    for position, entry in enumerate(entries):
        if not isinstance(entry, dict) or not {"key", "label"} <= set(entry) <= {
            "key",
            "label",
            "parent",
        }:
            raise DatasetBuildError(f"{key}: an entry has a key, a label and maybe a parent")
        name, parent = entry["key"], entry.get("parent")
        if not isinstance(name, str) or not name or len(name) > 40 or name in known:
            raise DatasetBuildError(f"{key}: missing, long or repeated key {name!r}")
        if parent is not None and parent not in known:
            raise DatasetBuildError(f"{key}: the parent of {name} comes before it")
        known.add(name)
        labels = _per_language(draft, record, entry["label"], "entry label")
        draft.connection.execute(
            """INSERT INTO reference_entries(
                   reference_table_id, entry_key, parent_key, position, label_json, search_text
               ) VALUES (?, ?, ?, ?, ?, ?)""",
            (
                table_id,
                name,
                parent,
                position,
                _json(labels),
                " ".join([name, *labels.values()]).casefold(),
            ),
        )
    draft.references[table_id] = frozenset(known)
    draft.provenance(record, "reference_table", table_id)


def _with_references(draft: PackDraft, raw: object) -> object:
    """Replace the short names of reference tables by their ids."""
    model = copy.deepcopy(raw)
    if isinstance(model, dict) and isinstance(model.get("fields"), list):
        for item in model["fields"]:
            if isinstance(item, dict) and isinstance(item.get("reference"), str):
                item["reference"] = draft.stable_id("reference", item["reference"])
    if isinstance(model, dict) and isinstance(model.get("links"), list):
        model["links"] = [
            _section_id(draft, name) if isinstance(name, str) else name for name in model["links"]
        ]
    return model


def _section_id(draft: PackDraft, name: str) -> str:
    """Turn ``lesson/section`` into the id of the section."""
    return draft.stable_id("section", *name.split("/"))


def _write_exercise(draft: PackDraft, record: NormalizedRecord) -> None:
    """Write one item per language, all with the same model."""
    _only(record, _EXERCISE_FIELDS)
    key = record.source_record_id
    title = _texts(draft, record, "title")
    try:
        raw_model = _with_references(draft, record.payload.get("model"))
        model = parse_model(raw_model)
        if set(model.languages) != set(draft.languages):
            raise ExerciseModelError("the model and the Pack must have the same languages")
        for language in draft.languages:
            check_model(
                model,
                exercise_id=draft.stable_id("exercise", key, language),
                references=draft.references,
            )
    except (ExerciseModelError, ExerciseCheckError) as err:
        raise DatasetBuildError(f"{key}: {err}") from err
    document = _json(raw_model)
    _known_images(draft, key, model.assets)
    draft.exercise_links[key] = model.links
    for language in draft.languages:
        item_id = draft.stable_id("exercise", key, language)
        draft.item_ids[(key, language)] = item_id
        draft.add_item(record, item_id, "exercise")
        draft.connection.execute(
            """INSERT INTO exercise_models(
                   learning_item_id, model_version, document_format, document_sha256,
                   document_json
               ) VALUES (?, ?, ?, ?, ?)""",
            (
                item_id,
                model.model_version,
                EXERCISE_DOCUMENT_FORMAT,
                document_sha256(document),
                document,
            ),
        )
        # The title names the exercise in lists. It is not the question.
        draft.add_block(
            record, item_id, 0, kind="text", role="prompt", payload={"text": title[language]}
        )
        draft.first_cards[(key, language)] = draft.add_card(
            item_id,
            draft.add_facet(item_id, "statement", "structured", language),
            draft.add_facet(item_id, "response", "structured", language),
            semantics="reserved_rule_based",
            grading="rule_based_reserved",
        )


def _known_images(draft: PackDraft, key: str, assets: frozenset[str]) -> None:
    known = {
        str(row[0])
        for row in draft.connection.execute(
            "SELECT asset_id FROM assets_metadata WHERE kind = 'image'"
        )
    }
    if assets - known:
        raise DatasetBuildError(f"{key}: unknown image {sorted(assets - known)}")


def _write_lesson(draft: PackDraft, record: NormalizedRecord) -> None:
    """Write one lesson and its sections, in the order of the source."""
    _only(record, _LESSON_FIELDS)
    key = record.source_record_id
    lesson_id = draft.stable_id("lesson", key)
    draft.connection.execute(
        """INSERT INTO lessons(lesson_id, pack_version_id, lesson_key, position, title_json)
           VALUES (?, ?, ?, ?, ?)""",
        (
            lesson_id,
            draft.pack_version_id,
            key,
            len(draft.lesson_ids),
            _json(_texts(draft, record, "title")),
        ),
    )
    draft.lesson_ids[key] = lesson_id
    draft.count("lessons")
    draft.provenance(record, "lesson", lesson_id)
    sections = record.payload.get("sections")
    if not isinstance(sections, list) or not 1 <= len(sections) <= MAX_SECTIONS:
        raise DatasetBuildError(f"{key}: a lesson has 1 to {MAX_SECTIONS} sections")
    for position, raw in enumerate(sections):
        if not isinstance(raw, dict) or not {"key", "title", "blocks"} <= set(raw) <= (
            _SECTION_FIELDS
        ):
            raise DatasetBuildError(f"{key}: a section has a key, a title and blocks")
        name, level = f"{key}/{raw['key']}", raw.get("level", 1)
        if level not in (1, 2, 3, 4) or isinstance(level, bool):
            raise DatasetBuildError(f"{name}: a section has a level from 1 to 4")
        if name in draft.sections:
            raise DatasetBuildError(f"{name}: two sections have the same key")
        titles = _per_language(draft, record, raw["title"], "section title")
        document = _json(
            {
                "format": LESSON_DOCUMENT_FORMAT,
                "languages": list(draft.languages),
                "default_language": draft.languages[0],
                "children": raw["blocks"],
            }
        )
        try:
            search_text = section_search_text(titles, document)
            _known_images(draft, name, parse_section_json(document).assets)
        except LessonError as err:
            raise DatasetBuildError(f"{name}: {err}") from err
        section_id = _section_id(draft, name)
        draft.sections[name] = section_id
        draft.connection.execute(
            """INSERT INTO lesson_sections(
                   section_id, lesson_id, section_key, position, level, title_json,
                   document_format, document_json, search_text
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                section_id,
                lesson_id,
                raw["key"],
                position,
                level,
                _json(titles),
                LESSON_DOCUMENT_FORMAT,
                document,
                search_text,
            ),
        )


def _write_case(draft: PackDraft, record: NormalizedRecord) -> None:
    """Write one case study, after a thousand draws of the whole of it."""
    _only(record, _CASE_FIELDS)
    key = record.source_record_id
    case_id = draft.case_ids[key]
    raw, raw_questions = record.payload.get("model"), record.payload.get("questions")
    if not isinstance(raw, dict) or not isinstance(raw_questions, list):
        raise DatasetBuildError(f"{key}: a case has a model and questions")
    document = _json({"format": CASE_DOCUMENT_FORMAT, **raw})
    rows: list[tuple[StoredQuestion, str | None]] = []
    for item in raw_questions:
        if not isinstance(item, dict) or not {"key", "points"} <= set(item):
            raise DatasetBuildError(f"{key}: a question has a key and points")
        skill = item.get("skill")
        skills = {
            language: item_id
            for (name, language), item_id in draft.item_ids.items()
            if skill is not None and name == skill
        }
        if skill is not None and not skills:
            raise DatasetBuildError(f"{key}: unknown exercise in skill: {skill!r}")
        body = _with_references(
            draft, {name: value for name, value in item.items() if name not in _QUESTION_FIELDS}
        )
        assert isinstance(body, dict)
        for section_id in body.get("links", []):
            if section_id not in draft.sections.values():
                raise DatasetBuildError(f"{key}: unknown section {section_id!r}")
        rows.append(
            (
                StoredQuestion(
                    str(item["key"]),
                    str(item["points"]),
                    _json({**body, **({"skills": skills} if skills else {})}),
                ),
                skills.get(draft.languages[0]),
            )
        )
    try:
        case = parse_case(document, [row for row, _item in rows])
        if case.model.languages != draft.languages:
            raise ExerciseModelError("a case has the languages of its Pack")
        _known_images(draft, key, case.model.assets)
        check_model(case.model, exercise_id=case_id, references=draft.references)
    except (ExerciseModelError, ExerciseCheckError) as err:
        raise DatasetBuildError(f"{key}: {err}") from err
    draft.connection.execute(
        """INSERT INTO case_studies(
               case_study_id, pack_version_id, case_key, position, title_json,
               model_version, document_format, document_json
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            case_id,
            draft.pack_version_id,
            key,
            list(draft.case_ids).index(key),
            _json(_texts(draft, record, "title")),
            case.model.model_version,
            CASE_DOCUMENT_FORMAT,
            document,
        ),
    )
    draft.connection.executemany(
        """INSERT INTO case_questions(
               case_study_id, question_key, position, points, learning_item_id, document_json
           ) VALUES (?, ?, ?, ?, ?, ?)""",
        [
            (case_id, row.key, position, row.points, item_id, row.document)
            for position, (row, item_id) in enumerate(rows)
        ],
    )
    draft.count("case_studies")
    draft.provenance(record, "case_study", case_id)


def _write_paper(draft: PackDraft, record: NormalizedRecord) -> None:
    """Write one exam: its cases, its time and its scale."""
    _only(record, _PAPER_FIELDS)
    key = record.source_record_id
    names, minutes = record.payload.get("cases"), record.payload.get("minutes")
    if not isinstance(names, list) or not set(map(str, names)) <= set(draft.case_ids):
        raise DatasetBuildError(f"{key}: an exam names cases of the Pack")
    if isinstance(minutes, bool) or not isinstance(minutes, int) or not 1 <= minutes <= MAX_MINUTES:
        raise DatasetBuildError(f"{key}: minutes goes from 1 to {MAX_MINUTES}")
    body: dict[str, object] = {
        "format": EXAM_DOCUMENT_FORMAT,
        "cases": [draft.case_ids[str(name)] for name in names],
    }
    body.update(
        (name, record.payload[name]) for name in ("scale", "labels") if name in record.payload
    )
    document = _json(body)
    try:
        parse_exam_paper(document)
    except ExamPaperError as err:
        raise DatasetBuildError(f"{key}: {err}") from err
    paper_id = draft.paper_ids[key]
    draft.connection.execute(
        """INSERT INTO exam_papers(
               exam_paper_id, pack_version_id, paper_key, position, title_json,
               duration_minutes, document_format, document_json
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            paper_id,
            draft.pack_version_id,
            key,
            list(draft.paper_ids).index(key),
            _json(_texts(draft, record, "title")),
            minutes,
            EXAM_DOCUMENT_FORMAT,
            document,
        ),
    )
    draft.count("exam_papers")
    draft.provenance(record, "exam_paper", paper_id)


def _write_links(draft: PackDraft, records: list[NormalizedRecord]) -> None:
    """Link sections and cards, whichever of the two names the other."""
    known = set(draft.sections.values())
    links: set[tuple[str, str]] = set()
    for record in records:
        if record.kind != "lesson":
            continue
        for raw in record.payload["sections"]:
            section_id = draft.sections[f"{record.source_record_id}/{raw['key']}"]
            for name in raw.get("links", []):
                items = [item for (key, _), item in draft.item_ids.items() if key == name]
                if not items:
                    raise DatasetBuildError(f"{record.source_record_id}: unknown link {name!r}")
                links.update((section_id, item) for item in items)
    for key, sections in draft.exercise_links.items():
        for section_id in sections:
            if section_id not in known:
                raise DatasetBuildError(f"{key}: unknown section {section_id!r}")
            links.update(
                (section_id, item) for (name, _), item in draft.item_ids.items() if name == key
            )
    draft.connection.executemany(
        "INSERT INTO lesson_links(section_id, learning_item_id) VALUES (?, ?)", sorted(links)
    )


def _write_validity(draft: PackDraft, record: NormalizedRecord) -> None:
    """Write when a content applies, and what replaces it."""
    raw = record.payload.get("validity")
    if raw is None:
        return
    key = record.source_record_id
    if not isinstance(raw, dict) or set(raw) - _VALIDITY_FIELDS:
        raise DatasetBuildError(f"{key}: a validity has only {sorted(_VALIDITY_FIELDS)}")
    other = raw.get("replaced_by")

    def ids(name: object) -> dict[str, str]:
        kept = {
            "lesson": draft.lesson_ids,
            "case_study": draft.case_ids,
            "exam_paper": draft.paper_ids,
        }
        if record.kind in kept:
            found = kept[record.kind].get(str(name))
            return {} if found is None else {"": found}
        return {language: item for (at, language), item in draft.item_ids.items() if at == name}

    targets = {} if other is None else ids(other)
    if other is not None and (not targets or other == key):
        raise DatasetBuildError(f"{key}: unknown record in replaced_by: {other!r}")
    values = {name: raw.get(name) for name in ("valid_from", "valid_until", "edition")}
    values["after_end"] = raw.get("after_end", "flag")
    try:
        parse_validity(values)
    except LessonError as err:
        raise DatasetBuildError(f"{key}: {err}") from err
    for language, object_id in ids(key).items():
        draft.connection.execute(
            """INSERT INTO content_validity(
                   dataset_id, object_type, object_id, valid_from, valid_until, edition,
                   after_end, replacement_id
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                draft.context.dataset_id,
                record.kind
                if record.kind in {"lesson", "case_study", "exam_paper"}
                else "learning_item",
                object_id,
                *values.values(),
                targets.get(language),
            ),
        )


def _write_order(draft: PackDraft, record: NormalizedRecord) -> None:
    """Unlock an item after those named in ``after``, once they are known."""
    for before in _strings(record, "after"):
        for (key, language), item_id in draft.item_ids.items():
            if key != record.source_record_id:
                continue
            card_key = draft.first_cards.get((before, language))
            if card_key is None or before == key:
                raise DatasetBuildError(f"{key}: unknown record in after: {before!r}")
            draft.connection.execute(
                """INSERT INTO pack_item_prerequisites(
                       pack_version_id, learning_item_id, prerequisite_card_key
                   ) VALUES (?, ?, ?)""",
                (draft.pack_version_id, item_id, card_key),
            )


def _json(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


def _only(record: NormalizedRecord, allowed: set[str]) -> None:
    if unknown := set(record.payload) - allowed:
        raise DatasetBuildError(f"{record.source_record_id}: unknown fields {sorted(unknown)}")


def _text(record: NormalizedRecord, name: str) -> str:
    value = record.payload.get(name)
    if not isinstance(value, str) or not value or value != value.strip():
        raise DatasetBuildError(f"{record.source_record_id}: {name} must be a trimmed string")
    return value


def _flag(record: NormalizedRecord, name: str) -> bool:
    value = record.payload.get(name, False)
    if not isinstance(value, bool):
        raise DatasetBuildError(f"{record.source_record_id}: {name} must be a boolean")
    return value


def _strings(record: NormalizedRecord, name: str) -> tuple[str, ...]:
    value = record.payload.get(name, [])
    if (
        not isinstance(value, list)
        or not all(isinstance(item, str) and item for item in value)
        or len(set(value)) != len(value)
    ):
        raise DatasetBuildError(f"{record.source_record_id}: {name} must list unique strings")
    return tuple(value)


def _texts(draft: PackDraft, record: NormalizedRecord, name: str) -> dict[str, str]:
    return _per_language(draft, record, record.payload.get(name), name)


def _per_language(
    draft: PackDraft, record: NormalizedRecord, value: object, name: str
) -> dict[str, str]:
    """Read one text per language of the Pack: none missing, none extra."""
    if (
        not isinstance(value, dict)
        or set(value) != set(draft.languages)
        or not all(
            isinstance(text, str) and text and text == text.strip() for text in value.values()
        )
    ):
        raise DatasetBuildError(
            f"{record.source_record_id}: {name} needs one trimmed text for each of "
            f"{list(draft.languages)}"
        )
    return {str(language): str(text) for language, text in value.items()}
