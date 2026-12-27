"""Stroke models shipped with the integration (UX-R.7, ADR-0064).

The file is read once, outside the event loop. Each character is kept as one short
string, strokes separated by ``;`` and coordinates by spaces, and only decoded when
it is asked for.
"""

from __future__ import annotations

import gzip
import json
import logging
from pathlib import Path
from typing import Any

from .drawing import StrokeModel

_LOGGER = logging.getLogger(__name__)

RESOURCE_PATH = Path(__file__).resolve().parents[1] / "strokes" / "kanjivg.json.gz"
RESOURCE_FORMAT = 1
COORDINATE_SCALE = 1000


class StrokeLibraryError(ValueError):
    """Raised when the shipped stroke data cannot be used."""


class StrokeLibrary:
    """Read-only stroke models, by character."""

    def __init__(self, source: dict[str, Any], characters: dict[str, str]) -> None:
        self._source = source
        self._characters = characters

    @classmethod
    def load(cls, path: Path = RESOURCE_PATH) -> StrokeLibrary:
        """Read the resource. Blocking: call it from an executor."""
        try:
            document = json.loads(gzip.decompress(path.read_bytes()))
        except (OSError, EOFError, ValueError) as err:
            raise StrokeLibraryError(f"stroke data cannot be read: {err}") from err
        if not isinstance(document, dict) or document.get("format") != RESOURCE_FORMAT:
            raise StrokeLibraryError("unsupported stroke data format")
        return cls(document["source"], document["characters"])

    @classmethod
    def load_or_empty(cls, path: Path = RESOURCE_PATH) -> StrokeLibrary:
        """Read the resource; without it LockLearn works, only drawing is empty."""
        try:
            return cls.load(path)
        except StrokeLibraryError as err:
            _LOGGER.error("Drawing practice is unavailable: %s", err)
            return cls({}, {})

    @property
    def source(self) -> dict[str, Any]:
        """Return the origin, licence and attribution of the data."""
        return {**self._source, "character_count": len(self._characters)}

    def __contains__(self, character: object) -> bool:
        return character in self._characters

    def stroke_count(self, character: str) -> int:
        """Return how many strokes the character has."""
        return self._encoded(character).count(";") + 1

    def model(self, character: str) -> StrokeModel:
        """Return the validated stroke model of one character."""
        strokes = []
        for stroke in self._encoded(character).split(";"):
            values = [int(value) / COORDINATE_SCALE for value in stroke.split()]
            strokes.append(tuple(zip(values[::2], values[1::2], strict=True)))
        return StrokeModel(strokes=tuple(strokes))

    def _encoded(self, character: str) -> str:
        try:
            return self._characters[character]
        except KeyError as err:
            raise StrokeLibraryError("no stroke data for this character") from err
