"""An exam paper: which cases it holds, and how it is marked (ADR-0073)."""

from __future__ import annotations

import json
from dataclasses import dataclass
from decimal import Decimal

from .exercises.expression import ExpressionError, parse_decimal

EXAM_DOCUMENT_FORMAT = 1
MAX_EXAM_BYTES = 16 * 1024
MAX_PARTS = 10
MAX_SCALE = Decimal(1000)
MIN_MINUTES, MAX_MINUTES = 1, 600


class ExamPaperError(ValueError):
    """Raised when a paper cannot be read, or an attempt cannot go on."""


@dataclass(frozen=True, slots=True)
class ExamPaper:
    """One checked paper."""

    cases: tuple[str, ...]
    # The mark is given out of this number. Without it, points are the mark.
    scale: Decimal | None
    # Whether a learner may look the labels of a reference table up during the exam.
    labels: bool


def parse_exam_paper(document: str) -> ExamPaper:
    """Read ``{"format", "cases", "scale"?, "labels"?}``."""
    if len(document.encode("utf-8")) > MAX_EXAM_BYTES:
        raise ExamPaperError("the paper is too large")
    try:
        raw = json.loads(document)
    except (ValueError, RecursionError) as err:
        raise ExamPaperError("the paper is not valid JSON") from err
    if not isinstance(raw, dict) or not (
        {"format", "cases"} <= set(raw) <= {"format", "cases", "scale", "labels"}
    ):
        raise ExamPaperError("a paper has cases, and maybe a scale and labels")
    if raw["format"] != EXAM_DOCUMENT_FORMAT or isinstance(raw["format"], bool):
        raise ExamPaperError(f"unsupported paper format: {raw['format']!r}")
    cases = raw["cases"]
    if (
        not isinstance(cases, list)
        or not 1 <= len(cases) <= MAX_PARTS
        or not all(isinstance(item, str) and item for item in cases)
        or len(set(cases)) != len(cases)
    ):
        raise ExamPaperError(f"a paper has 1 to {MAX_PARTS} different cases")
    scale = None
    if "scale" in raw:
        try:
            scale = parse_decimal(raw["scale"], "scale")
        except ExpressionError as err:
            raise ExamPaperError(str(err)) from err
        if not 0 < scale <= MAX_SCALE:
            raise ExamPaperError(f"scale goes up to {MAX_SCALE}")
    labels = raw.get("labels", True)
    if not isinstance(labels, bool):
        raise ExamPaperError("labels is true or false")
    return ExamPaper(tuple(cases), scale, labels)
