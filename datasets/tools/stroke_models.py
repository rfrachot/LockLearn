"""Convert KanjiVG stroke paths into LockLearn stroke models (ADR-0058).

Build-time only: the Home Assistant runtime never parses SVG. The result is
derived from KanjiVG and stays under CC BY-SA 3.0 with attribution.
"""

from __future__ import annotations

import argparse
import json
import math
import re
from collections.abc import Sequence
from pathlib import Path

from custom_components.locklearn.core.drawing import Point, StrokeModel
from datasets.adapters.recommended import KanjiVGAdapter

KANJIVG_VIEW_BOX = 109.0
KANJIVG_ATTRIBUTION = "KanjiVG contributors — CC BY-SA 3.0"
DEFAULT_EPSILON = 0.004

_CURVE_STEPS = 12
_COMMAND_RE = re.compile(r"[A-Za-z]")
_NUMBER_RE = re.compile(r"[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?")
_TOKEN_RE = re.compile(rf"{_COMMAND_RE.pattern}|{_NUMBER_RE.pattern}")
_ARITY = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "T": 2, "Z": 0}


class StrokePathError(ValueError):
    """Raised when an SVG path cannot be turned into one continuous stroke."""


def flatten_svg_path(data: str) -> list[Point]:
    """Return the polyline of one SVG path made of a single subpath.

    Lines and Bézier curves are supported, in absolute or relative form.
    Elliptical arcs are rejected: KanjiVG does not use them.
    """
    leftover = _TOKEN_RE.sub("", data).replace(",", "").strip()
    if leftover:
        raise StrokePathError(f"unexpected characters in path data: {leftover[:20]!r}")
    tokens = _TOKEN_RE.findall(data)
    points: list[Point] = []
    current = (0.0, 0.0)
    start = (0.0, 0.0)
    control: Point | None = None
    previous_kind = ""
    position = 0
    command = ""
    while position < len(tokens):
        token = tokens[position]
        if _COMMAND_RE.fullmatch(token):
            command = token
            position += 1
        elif not command:
            raise StrokePathError("path data must start with a command")
        kind = command.upper()
        if kind not in _ARITY:
            raise StrokePathError(f"unsupported path command: {command}")
        relative = command.islower()
        arity = _ARITY[kind]
        raw = tokens[position : position + arity]
        if len(raw) != arity or any(_COMMAND_RE.fullmatch(item) for item in raw):
            raise StrokePathError(f"command {command} needs {arity} numbers")
        values = [float(item) for item in raw]
        position += arity
        base = current if relative else (0.0, 0.0)
        if kind != "M" and not points:
            raise StrokePathError("path data must start with a move command")

        if kind == "M":
            if points:
                raise StrokePathError("a stroke must be a single subpath")
            current = (base[0] + values[0], base[1] + values[1])
            start = current
            points.append(current)
            command = "l" if relative else "L"
        elif kind == "Z":
            current = start
            points.append(current)
        elif kind in {"L", "H", "V"}:
            if kind == "H":
                current = (base[0] + values[0], current[1])
            elif kind == "V":
                current = (current[0], base[1] + values[0])
            else:
                current = (base[0] + values[0], base[1] + values[1])
            points.append(current)
        else:
            absolute = [
                (base[0] + values[index], base[1] + values[index + 1])
                for index in range(0, arity, 2)
            ]
            reflected = (
                (2 * current[0] - control[0], 2 * current[1] - control[1])
                if control is not None
                else current
            )
            if kind == "C":
                first, second, end = absolute
            elif kind == "S":
                first = reflected if previous_kind in {"C", "S"} else current
                second, end = absolute
            else:
                quadratic = (
                    absolute[0]
                    if kind == "Q"
                    else (reflected if previous_kind in {"Q", "T"} else current)
                )
                end = absolute[-1]
                first = _towards(current, quadratic)
                second = _towards(end, quadratic)
                control = quadratic
            points.extend(_cubic(current, first, second, end))
            if kind in {"C", "S"}:
                control = second
            current = end
        if kind not in {"C", "S", "Q", "T"}:
            control = None
        previous_kind = kind
        if arity == 0:
            command = ""
    if len(points) < 2:
        raise StrokePathError("a stroke needs at least two points")
    return points


def simplify(points: Sequence[Point], epsilon: float) -> list[Point]:
    """Drop points closer than ``epsilon`` to the line joining their neighbours."""
    if len(points) < 3:
        return list(points)
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    pending = [(0, len(points) - 1)]
    while pending:
        first, last = pending.pop()
        farthest = 0.0
        index = -1
        for candidate in range(first + 1, last):
            distance = _distance_to_segment(points[candidate], points[first], points[last])
            if distance > farthest:
                farthest = distance
                index = candidate
        if index != -1 and farthest > epsilon:
            keep[index] = True
            pending.append((first, index))
            pending.append((index, last))
    return [point for point, kept in zip(points, keep, strict=True) if kept]


def stroke_model_from_paths(
    paths: Sequence[str],
    *,
    view_box: float = KANJIVG_VIEW_BOX,
    epsilon: float = DEFAULT_EPSILON,
) -> StrokeModel:
    """Build a stroke model from SVG paths listed in stroke order."""
    if view_box <= 0:
        raise StrokePathError("view_box must be positive")
    strokes = []
    for data in paths:
        scaled = [(x / view_box, y / view_box) for x, y in flatten_svg_path(data)]
        strokes.append(tuple((round(x, 4), round(y, 4)) for x, y in simplify(scaled, epsilon)))
    return StrokeModel(strokes=tuple(strokes))


def stroke_models_from_kanjivg(
    archive: Path, characters: str, *, epsilon: float = DEFAULT_EPSILON
) -> dict[str, StrokeModel]:
    """Read the requested characters from a KanjiVG ``main`` release archive."""
    wanted = set(characters)
    models: dict[str, StrokeModel] = {}
    for record in KanjiVGAdapter().normalize(archive):
        character = record.payload["character"]
        if character not in wanted:
            continue
        if character in models:
            raise StrokePathError(
                f"{character!r} appears more than once: use the 'main' release archive"
            )
        models[character] = stroke_model_from_paths(record.payload["stroke_paths"], epsilon=epsilon)
    missing = sorted(wanted - set(models))
    if missing:
        raise StrokePathError(f"characters not found in the archive: {''.join(missing)}")
    return models


def _towards(point: Point, quadratic_control: Point) -> Point:
    """Return the cubic control point equivalent to a quadratic one."""
    return (
        point[0] + (quadratic_control[0] - point[0]) * 2 / 3,
        point[1] + (quadratic_control[1] - point[1]) * 2 / 3,
    )


def _cubic(start: Point, first: Point, second: Point, end: Point) -> list[Point]:
    points = []
    for step in range(1, _CURVE_STEPS + 1):
        t = step / _CURVE_STEPS
        u = 1 - t
        points.append(
            (
                u**3 * start[0]
                + 3 * u * u * t * first[0]
                + 3 * u * t * t * second[0]
                + t**3 * end[0],
                u**3 * start[1]
                + 3 * u * u * t * first[1]
                + 3 * u * t * t * second[1]
                + t**3 * end[1],
            )
        )
    return points


def _distance_to_segment(point: Point, start: Point, end: Point) -> float:
    span = (end[0] - start[0], end[1] - start[1])
    squared = span[0] ** 2 + span[1] ** 2
    if squared == 0.0:
        return math.dist(point, start)
    ratio = ((point[0] - start[0]) * span[0] + (point[1] - start[1]) * span[1]) / squared
    ratio = min(1.0, max(0.0, ratio))
    return math.dist(point, (start[0] + span[0] * ratio, start[1] + span[1] * ratio))


def main(argv: Sequence[str] | None = None) -> int:
    """Write the stroke models of a few characters as one JSON document."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--kanjivg-zip", type=Path, required=True)
    parser.add_argument("--release", required=True, help="KanjiVG release tag, e.g. r20260714")
    parser.add_argument("--characters", required=True)
    parser.add_argument("--output", type=Path, required=True)
    arguments = parser.parse_args(argv)

    models = stroke_models_from_kanjivg(arguments.kanjivg_zip, arguments.characters)
    document = {
        "source": {
            "source_id": KanjiVGAdapter.source_id,
            "release": arguments.release,
            "license_id": "CC-BY-SA-3.0",
            "attribution": KANJIVG_ATTRIBUTION,
            "modified": "paths flattened, scaled to a unit box and simplified",
        },
        "models": {character: models[character].to_payload() for character in sorted(models)},
    }
    arguments.output.write_text(
        json.dumps(document, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + "\n",
        encoding="utf-8",
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
