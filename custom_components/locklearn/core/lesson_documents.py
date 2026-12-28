"""Format of a lesson section and of a period of validity (ADR-0073).

A section is a closed tree of blocks, checked at build and again at installation. Nothing
here knows the subject taught, reads a database or calls Home Assistant.
"""

from __future__ import annotations

import json
import unicodedata
from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date
from typing import Any

from .exercises.blocks import BlockError, BlockRules, BlockView, check_blocks, plain_text
from .exercises.model import ExerciseModelError, parse_languages

LESSON_DOCUMENT_FORMAT = 1
MAX_SECTION_BYTES = 512 * 1024
_KEYS = {"format", "languages", "default_language", "children"}
SNIPPET_LENGTH = 160


class LessonError(ValueError):
    """Raised when a lesson cannot be read, or an authored one is not acceptable."""


@dataclass(frozen=True, slots=True)
class SectionDocument:
    """One checked section."""

    languages: tuple[str, ...]
    default_language: str
    children: list[Any]
    assets: frozenset[str]

    def blocks(self, language: str) -> list[dict[str, Any]]:
        """Return the blocks to draw, in one language."""
        return BlockView(language, self.default_language).blocks(self.children)

    def text(self, language: str) -> str:
        """Return the words of the section, in one language."""
        return plain_text(self.blocks(language))


def parse_section_json(document: str) -> SectionDocument:
    """Read a stored section, whoever wrote it."""
    if len(document.encode("utf-8")) > MAX_SECTION_BYTES:
        raise LessonError("the section is too large")
    try:
        raw = json.loads(document)
    except (ValueError, RecursionError) as err:
        raise LessonError("the section is not valid JSON") from err
    if not isinstance(raw, dict) or set(raw) != _KEYS:
        raise LessonError(f"a section has exactly {sorted(_KEYS)}")
    if raw["format"] != LESSON_DOCUMENT_FORMAT or isinstance(raw["format"], bool):
        raise LessonError(f"unsupported section format: {raw['format']!r}")
    try:
        languages = parse_languages(raw["languages"])
        if raw["default_language"] not in languages:
            raise LessonError("default_language is one of the languages")
        rules = BlockRules(languages=languages, headings=True)
        check_blocks(raw["children"], rules, "children")
    except (BlockError, ExerciseModelError) as err:
        raise LessonError(str(err)) from err
    return SectionDocument(
        languages=languages,
        default_language=raw["default_language"],
        children=raw["children"],
        assets=frozenset(rules.used_assets),
    )


def _folded(text: str) -> tuple[str, list[int]]:
    """Write a text without case or accents, with the place each letter comes from."""
    letters: list[str] = []
    places: list[int] = []
    for place, letter in enumerate(text):
        for part in unicodedata.normalize("NFKD", letter).casefold():
            if not unicodedata.combining(part):
                letters.append(part)
                places.append(place)
    return "".join(letters), places


def search_form(text: str) -> str:
    """Write a text the way a search compares it."""
    return _folded(text)[0]


def snippet(text: str, words: list[str]) -> str:
    """Return the part of a text around the first word found."""
    folded, places = _folded(text)
    found = [at for word in words if (at := folded.find(word)) >= 0]
    start = max(0, places[min(found)] - SNIPPET_LENGTH // 3) if found else 0
    if start > 0:
        start = text.find(" ", start) + 1
    part = text[start : start + SNIPPET_LENGTH].strip()
    before = "… " if start > 0 else ""
    after = " …" if start + SNIPPET_LENGTH < len(text) else ""
    return f"{before}{part}{after}"


@dataclass(frozen=True, slots=True)
class Validity:
    """When a content applies, and what happens afterwards."""

    valid_from: date | None
    valid_until: date | None
    edition: str | None
    after_end: str
    replacement_id: str | None

    def status(self, today: date) -> str:
        """Compare the period with the local date of the learner."""
        if self.valid_until is not None and today > self.valid_until:
            return "ended"
        if self.valid_from is not None and today < self.valid_from:
            return "upcoming"
        return "current"

    def retired(self, today: date) -> bool:
        """Tell whether the content is no longer offered."""
        return self.after_end == "retire" and self.status(today) == "ended"

    def view(self, today: date) -> dict[str, Any]:
        """Return what the panel shows."""
        return {
            "status": self.status(today),
            "valid_from": None if self.valid_from is None else self.valid_from.isoformat(),
            "valid_until": None if self.valid_until is None else self.valid_until.isoformat(),
            "edition": self.edition,
        }


def parse_validity(raw: Mapping[str, Any]) -> Validity:
    """Check a period: a stored row or an authored record."""

    def day(name: str) -> date | None:
        value = raw.get(name)
        if value is None:
            return None
        try:
            found = date.fromisoformat(value)
        except (TypeError, ValueError) as err:
            raise LessonError(f"{name} is a date like 2026-12-31") from err
        if found.isoformat() != value:
            raise LessonError(f"{name} is a date like 2026-12-31")
        return found

    first, last, edition = day("valid_from"), day("valid_until"), raw.get("edition")
    if first is not None and last is not None and first > last:
        raise LessonError("the period ends before it starts")
    if edition is not None and (
        not isinstance(edition, str) or not edition.strip() or len(edition) > 60
    ):
        raise LessonError("edition is a short text")
    if first is None and last is None and edition is None:
        raise LessonError("a validity has a date or an edition")
    after_end = raw.get("after_end")
    if after_end not in {"flag", "retire"}:
        raise LessonError("after_end is flag or retire")
    if after_end == "retire" and last is None:
        raise LessonError("retire needs valid_until")
    replacement = raw.get("replacement_id")
    return Validity(first, last, edition, str(after_end), replacement)
