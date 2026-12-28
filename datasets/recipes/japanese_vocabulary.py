"""Japanese vocabulary with French and English meanings (ADR-0067)."""

from __future__ import annotations

import json
import re
import sqlite3
from collections.abc import Mapping

from custom_components.locklearn.core.content import (
    derive_card_definition_id,
    derive_card_key,
    make_stable_id,
)
from custom_components.locklearn.core.packs import derive_pack_version_id
from datasets.adapters import NormalizedRecord
from datasets.pipeline import BuildContext, DatasetBuildError

DATASET_ID = "locklearn:dataset:japanese-vocabulary"
PACK_ID = "locklearn:pack:japanese-vocabulary"
PACK_VERSION = "1.0.0"
PACK_VERSION_ID = derive_pack_version_id(PACK_ID, PACK_VERSION)
MINIMUM_WORDS = 500
ATTRIBUTION = "LockLearn contributors — CC BY-SA 4.0"

WORD_CLASSES = {
    "noun": "Noun",
    "pronoun": "Pronoun or question word",
    "number": "Number",
    "verb-godan": "Godan verb",
    "verb-ichidan": "Ichidan verb",
    "verb-irregular": "Irregular verb",
    "adjective-i": "I-adjective",
    "adjective-na": "Na-adjective",
    "adverb": "Adverb",
    "expression": "Expression",
}
MEANINGS = ("fr", "en")
_KANA_RUN = re.compile(r"[\u3041-\u309f\u30a0-\u30ff]+")


def ruby_segments(written: str, reading: str) -> list[dict[str, str]]:
    """Split a word so that the reading sits above its kanji only.

    The kana of the word anchor the reading. When they fit in more than one way,
    the whole reading goes above the whole word: never a doubtful split.
    """
    if written == reading:
        return []
    parts: list[tuple[str, bool]] = []
    position = 0
    for match in _KANA_RUN.finditer(written):
        if match.start() > position:
            parts.append((written[position : match.start()], True))
        parts.append((match.group(), False))
        position = match.end()
    if position < len(written):
        parts.append((written[position:], True))

    splits = []
    for quantifier in ("+", "+?"):
        pattern = "".join(f"(.{quantifier})" if kanji else re.escape(text) for text, kanji in parts)
        found = re.fullmatch(pattern, reading)
        splits.append(None if found is None else found.groups())
    if splits[0] is None or splits[0] != splits[1]:
        return [{"text": written, "reading": reading}]
    readings = iter(splits[0])
    return [
        {"text": text, "reading": next(readings)} if kanji else {"text": text}
        for text, kanji in parts
    ]


class JapaneseVocabularyRecipe:
    """Materialize the everyday vocabulary pack: each word both ways, in two languages."""

    recipe_id = "locklearn:japanese-vocabulary"
    recipe_version = "2"

    def materialize(
        self,
        connection: sqlite3.Connection,
        context: BuildContext,
    ) -> Mapping[str, int]:
        if context.dataset_id != DATASET_ID:
            raise DatasetBuildError("Japanese Vocabulary recipe received the wrong dataset_id")

        pack_record: NormalizedRecord | None = None
        words: list[NormalizedRecord] = []
        for record in context.iter_records("locklearn:original"):
            if record.kind == "pack_metadata":
                pack_record = record
            elif record.kind == "vocabulary":
                words.append(record)
            else:
                raise DatasetBuildError(f"unsupported vocabulary record kind: {record.kind}")
        if pack_record is None:
            raise DatasetBuildError("Japanese Vocabulary source is missing pack metadata")
        _validate_words(words)

        themes = sorted({_text(record, "theme") for record in words})
        connection.executemany(
            "INSERT INTO tags(tag_id, label) VALUES (?, ?)",
            (
                *((_class_tag(key), label) for key, label in WORD_CLASSES.items()),
                *((_theme_tag(theme), theme.capitalize()) for theme in themes),
            ),
        )
        connection.execute(
            "INSERT INTO packs(pack_id, dataset_id, name) VALUES (?, ?, ?)",
            (PACK_ID, DATASET_ID, "Japanese Vocabulary"),
        )
        connection.execute(
            """INSERT INTO pack_versions(
                   pack_version_id, pack_id, version, curation_policy_id
               ) VALUES (?, ?, ?, NULL)""",
            (PACK_VERSION_ID, PACK_ID, PACK_VERSION),
        )
        cards = sum(
            _materialize_word(connection, context, record, position)
            for position, record in enumerate(words)
        )
        context.insert_provenance(
            connection,
            record=pack_record,
            object_type="pack",
            object_id=PACK_ID,
            license_scope="editorial",
            attribution_text=ATTRIBUTION,
        )
        return {"learning_items": len(words), "cards": cards, "packs": 1, "pack_versions": 1}


def _validate_words(words: list[NormalizedRecord]) -> None:
    """Refuse what would give a question two right answers."""
    if len(words) < MINIMUM_WORDS:
        raise DatasetBuildError(f"expected at least {MINIMUM_WORDS} words, got {len(words)}")
    for field in ("written", *MEANINGS):
        seen: set[str] = set()
        for record in words:
            value = _text(record, field).casefold()
            if value in seen:
                raise DatasetBuildError(f"two words share the {field} text {value!r}")
            seen.add(value)
    for record in words:
        if _text(record, "word_class") not in WORD_CLASSES:
            raise DatasetBuildError(f"unknown word class: {record.source_record_id}")
        # The card screen finds a text by its content: twins would be ambiguous.
        texts = [_text(record, field) for field in ("written", *MEANINGS)]
        if len(set(texts)) != len(texts):
            raise DatasetBuildError(f"word with two identical texts: {record.source_record_id}")
        if not _KANA_RUN.fullmatch(_text(record, "reading")):
            raise DatasetBuildError(f"reading is not kana: {record.source_record_id}")


def _materialize_word(
    connection: sqlite3.Connection,
    context: BuildContext,
    record: NormalizedRecord,
    position: int,
) -> int:
    source_id = record.source_record_id
    written = _text(record, "written")
    segments = ruby_segments(written, _text(record, "reading"))
    item_id = make_stable_id("locklearn", "vocabulary-item", source_id)
    concept_id = make_stable_id("locklearn", "vocabulary-concept", source_id)
    sides = [("term", "ja", "Jpan", written)]
    sides += [(f"meaning-{tag}", tag, "Latn", _text(record, tag)) for tag in MEANINGS]

    connection.execute(
        """INSERT INTO concepts(
               concept_id, dataset_id, source_id, source_record_id, source_sense_id, concept_type
           ) VALUES (?, ?, 'locklearn:original', ?, NULL, 'lexical')""",
        (concept_id, DATASET_ID, source_id),
    )
    connection.execute(
        """INSERT INTO learning_items(
               learning_item_id, dataset_id, content_type, register,
               lifecycle_status, superseded_by_learning_item_id
           ) VALUES (?, ?, 'vocabulary', NULL, 'active', NULL)""",
        (item_id, DATASET_ID),
    )
    connection.execute(
        "INSERT INTO learning_item_concepts(learning_item_id, concept_id) VALUES (?, ?)",
        (item_id, concept_id),
    )

    objects = [("concept", concept_id), ("learning_item", item_id)]
    facets: dict[str, str] = {}
    for index, (key, language, script, text) in enumerate(sides):
        term_id = make_stable_id("locklearn", "vocabulary-term", source_id, key)
        facet_id = make_stable_id("locklearn", "vocabulary-facet", source_id, key)
        block_id = make_stable_id("locklearn", "vocabulary-block", source_id, key)
        facets[key] = facet_id
        connection.execute(
            """INSERT INTO terms(
                   term_id, dataset_id, language_tag, script, text,
                   normalized_text, normalization_version
               ) VALUES (?, ?, ?, ?, ?, ?, 1)""",
            (term_id, DATASET_ID, language, script, text, text),
        )
        connection.execute(
            "INSERT INTO concept_terms(concept_id, term_id) VALUES (?, ?)", (concept_id, term_id)
        )
        connection.execute(
            """INSERT INTO facets(
                   facet_id, learning_item_id, kind, facet_key, language_tag, script,
                   lifecycle_status, superseded_by_facet_id
               ) VALUES (?, ?, 'text', ?, ?, ?, 'active', NULL)""",
            (facet_id, item_id, key, language, script),
        )
        payload: dict[str, object] = {"text": text}
        if key == "term" and segments:
            payload["ruby_segments"] = segments
        connection.execute(
            """INSERT INTO content_blocks(
                   content_block_id, learning_item_id, position, kind, role,
                   reveals_answer, mask_strategy, payload_json
               ) VALUES (?, ?, ?, 'text', ?, ?, 'none', ?)""",
            (
                block_id,
                item_id,
                index,
                "prompt" if key == "term" else "answer",
                int(key != "term"),
                json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
            ),
        )
        objects += [("term", term_id), ("content_block", block_id)]

    connection.executemany(
        "INSERT INTO learning_item_tags(learning_item_id, tag_id) VALUES (?, ?)",
        (
            (item_id, _class_tag(_text(record, "word_class"))),
            (item_id, _theme_tag(_text(record, "theme"))),
        ),
    )
    connection.execute(
        "INSERT INTO pack_items(pack_version_id, learning_item_id, position) VALUES (?, ?, ?)",
        (PACK_VERSION_ID, item_id, position),
    )
    pairs = [
        pair
        for tag in MEANINGS
        for pair in (("term", f"meaning-{tag}"), (f"meaning-{tag}", "term"))
    ]
    for prompt, answer in pairs:
        identity = (item_id, facets[prompt], facets[answer])
        card_key = derive_card_key(*identity)
        connection.execute(
            """INSERT INTO card_definitions(
                   card_definition_id, card_key, learning_item_id,
                   prompt_facet_id, answer_facet_id, answer_semantics,
                   grading_policy_kind, grading_policy_version,
                   lifecycle_status, superseded_by_card_definition_id
               ) VALUES (?, ?, ?, ?, ?, 'single_value', ?, 1, 'active', NULL)""",
            (
                derive_card_definition_id(*identity),
                card_key,
                *identity,
                # "to look at, to watch": one of the meanings is a right answer.
                "exact" if answer == "term" else "any_of",
            ),
        )
        connection.execute(
            """INSERT INTO pack_item_card_defaults(
                   pack_version_id, learning_item_id, card_key, enabled_by_default
               ) VALUES (?, ?, ?, 1)""",
            (PACK_VERSION_ID, item_id, card_key),
        )
    for object_type, object_id in objects:
        context.insert_provenance(
            connection,
            record=record,
            object_type=object_type,
            object_id=object_id,
            license_scope="editorial",
            attribution_text=ATTRIBUTION,
        )
    return len(pairs)


def _class_tag(word_class: str) -> str:
    return f"locklearn:tag:word-class-{word_class}"


def _theme_tag(theme: str) -> str:
    return f"locklearn:tag:theme-{theme}"


def _text(record: NormalizedRecord, field: str) -> str:
    value = record.payload.get(field)
    if not isinstance(value, str) or not value or value != value.strip():
        raise DatasetBuildError(f"{record.source_record_id}: {field} must be a trimmed string")
    return value
