"""Separate the meanings written in one translation (ADR-0069).

"regarder, voir" says two things and "rouge (nom)" says one, with a precision that is
not part of the word. Quizzes need them apart: to accept one of them when typed, and
never to offer two words that mean the same.
"""

from __future__ import annotations

import re

_PRECISION = re.compile(r"\s*\([^()]*\)")
_SEPARATOR = re.compile(r"\s*[,;、]\s*")


def meanings(text: str) -> tuple[str, ...]:
    """Return each meaning of a translation, without its precision in brackets."""
    parts = _SEPARATOR.split(_PRECISION.sub("", text))
    return tuple(dict.fromkeys(" ".join(part.split()) for part in parts if part.strip()))


def typed_answers(text: str, language: str | None) -> tuple[str, ...]:
    """Return what a learner may type for this translation: all of it, or one meaning."""
    parts = meanings(text)
    verbs: tuple[str, ...] = ()
    if language is not None and language.split("-")[0].lower() == "en":
        verbs = tuple(part.removeprefix("to ") for part in parts if part.startswith("to "))
    return tuple(dict.fromkeys((text, *parts, *verbs)))


def meaning_ids(text: str, language: str) -> frozenset[str]:
    """Identify the meanings of a text, to compare two words."""
    return frozenset(f"{language}:{part.casefold()}" for part in meanings(text))
