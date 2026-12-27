"""Deterministic stroke evaluation for drawing practice (ADR-0058).

The module is pure: no I/O, no clock and no randomness. It only handles strokes,
that is ordered point lists in a unit box (origin top-left, y pointing down), and
contains nothing specific to one script.

Raw stroke coordinates must never be logged or persisted by callers.
"""

from __future__ import annotations

import math
from collections.abc import Sequence
from dataclasses import dataclass, replace
from enum import StrEnum
from typing import Any

Point = tuple[float, float]
Polyline = tuple[Point, ...]

EVALUATOR_VERSION = 2
STROKE_MODEL_VERSION = 1
MAX_STROKES = 64
MAX_POINTS_PER_STROKE = 2048

_SAMPLES = 24
# The shape is judged on finer samples, each allowed to slide a little along the
# stroke: a small lead or lag at every corner is not a wrong shape.
_SHAPE_SAMPLES = 48
_SHAPE_SLIDE = 4
_SMOOTHING_SAMPLES = 64
_SMOOTHING_REACH = 2
_COORDINATE_LIMIT = 4.0
_TINY_STROKE = 0.08
_TINY_EXTRA_LENGTH = 0.12
_REVERSED_RATIO = 0.6
_MIN_SCALE = 0.4
_MAX_SCALE = 2.5
_MAX_MERGED_RUN = 3
_ORDER_TIE_BREAK = 1e-6
# Cost of leaving a stroke unpaired. It is far above the sum of all real
# distances of a drawing, so pairing as many strokes as possible comes first.
_UNPAIRED_COST = 1000.0


class DrawingError(ValueError):
    """Raised when a stroke model or a submitted drawing is invalid."""


class DefectKind(StrEnum):
    """Closed list of defects the evaluator can report."""

    WRONG_ORDER = "wrong_order"
    WRONG_DIRECTION = "wrong_direction"
    MISPLACED = "misplaced"
    WRONG_LENGTH = "wrong_length"
    WRONG_SHAPE = "wrong_shape"
    MISSING_STROKE = "missing_stroke"
    EXTRA_STROKE = "extra_stroke"
    MERGED_STROKES = "merged_strokes"


_UNREADABLE_KINDS = frozenset(
    {DefectKind.WRONG_SHAPE, DefectKind.MISPLACED, DefectKind.WRONG_LENGTH}
)


class Severity(StrEnum):
    """How much one defect weighs on the grade."""

    MINOR = "minor"
    MAJOR = "major"


class Grade(StrEnum):
    """Grade of a whole character, best first."""

    A = "A"
    B = "B"
    C = "C"
    D = "D"


@dataclass(frozen=True, slots=True)
class Defect:
    """One defect, located on the drawing and on the model."""

    kind: DefectKind
    severity: Severity
    drawn_index: int | None
    model_index: int | None
    detail: str = ""

    def to_payload(self) -> dict[str, Any]:
        """Return the JSON-safe form sent to the client."""
        return {
            "kind": self.kind.value,
            "severity": self.severity.value,
            "drawn_index": self.drawn_index,
            "model_index": self.model_index,
            "detail": self.detail,
        }


@dataclass(frozen=True, slots=True)
class ToleranceProfile:
    """Named tolerances, in unit-box lengths unless stated otherwise."""

    profile_id: str
    shape_fine: float
    shape_coarse: float
    placement_fine: float
    placement_coarse: float
    length_ratio_fine: float
    length_ratio_coarse: float
    length_slack: float
    match_limit: float

    def __post_init__(self) -> None:
        if not self.profile_id:
            raise DrawingError("profile_id must not be empty")
        ordered = (
            0 < self.shape_fine <= self.shape_coarse
            and 0 < self.placement_fine <= self.placement_coarse
            and 1 < self.length_ratio_fine <= self.length_ratio_coarse
            and self.length_slack >= 0
            and self.match_limit > 0
        )
        if not ordered:
            raise DrawingError("tolerances must be positive and fine <= coarse")


# The fine tolerances decide between A and B. They are close to what the eye
# accepts as "on the model": the guide stroke is 0.034 wide.
STANDARD_PROFILE = ToleranceProfile(
    profile_id="standard",
    shape_fine=0.025,
    shape_coarse=0.09,
    placement_fine=0.045,
    placement_coarse=0.15,
    length_ratio_fine=1.2,
    length_ratio_coarse=1.8,
    length_slack=0.05,
    match_limit=0.22,
)
CHILD_PROFILE = ToleranceProfile(
    profile_id="child",
    shape_fine=0.035,
    shape_coarse=0.126,
    placement_fine=0.063,
    placement_coarse=0.21,
    length_ratio_fine=1.35,
    length_ratio_coarse=2.2,
    length_slack=0.07,
    match_limit=0.28,
)
_PROFILES = {profile.profile_id: profile for profile in (STANDARD_PROFILE, CHILD_PROFILE)}


def tolerance_profile(profile_id: str) -> ToleranceProfile:
    """Return a built-in tolerance profile by identifier."""
    try:
        return _PROFILES[profile_id]
    except KeyError as err:
        raise DrawingError(f"unknown tolerance profile: {profile_id}") from err


@dataclass(frozen=True, slots=True)
class StrokeModel:
    """Ordered strokes of one character, as polylines in the unit box."""

    strokes: tuple[Polyline, ...]
    version: int = STROKE_MODEL_VERSION

    def __post_init__(self) -> None:
        if self.version != STROKE_MODEL_VERSION:
            raise DrawingError(f"unsupported stroke model version: {self.version}")
        if not self.strokes:
            raise DrawingError("a stroke model needs at least one stroke")
        _check_strokes(self.strokes, minimum_points=2, label="model")

    def to_payload(self) -> dict[str, Any]:
        """Return the JSON-safe form of the model."""
        return {
            "version": self.version,
            "strokes": [[[x, y] for x, y in stroke] for stroke in self.strokes],
        }

    @classmethod
    def from_payload(cls, value: object) -> StrokeModel:
        """Build a model from its JSON form, rejecting anything malformed."""
        if not isinstance(value, dict):
            raise DrawingError("stroke model must be an object")
        version = value.get("version")
        if isinstance(version, bool) or not isinstance(version, int):
            raise DrawingError("stroke model version must be an integer")
        return cls(strokes=drawing_from_payload(value.get("strokes")), version=version)


@dataclass(frozen=True, slots=True)
class Alignment:
    """Uniform scale and translation mapping a drawing onto its model."""

    scale: float = 1.0
    dx: float = 0.0
    dy: float = 0.0

    def apply(self, stroke: Sequence[Point]) -> list[Point]:
        """Return the stroke expressed in model coordinates."""
        return [(x * self.scale + self.dx, y * self.scale + self.dy) for x, y in stroke]

    def to_payload(self) -> dict[str, float]:
        """Return the JSON-safe form sent to the client."""
        return {"scale": self.scale, "dx": self.dx, "dy": self.dy}


IDENTITY = Alignment()


@dataclass(frozen=True, slots=True)
class StrokeVerdict:
    """Result of checking one stroke against the next expected stroke."""

    accepted: bool
    expected_index: int
    matched_index: int | None
    deviation: float
    defects: tuple[Defect, ...]

    def to_payload(self) -> dict[str, Any]:
        """Return the JSON-safe form sent to the client."""
        return {
            "accepted": self.accepted,
            "expected_index": self.expected_index,
            "matched_index": self.matched_index,
            "deviation": round(self.deviation, 4),
            "defects": [defect.to_payload() for defect in self.defects],
        }


@dataclass(frozen=True, slots=True)
class CharacterResult:
    """Result of checking a whole drawing against a model."""

    grade: Grade
    defects: tuple[Defect, ...]
    assignments: tuple[int | None, ...]
    deviations: tuple[float | None, ...]
    alignment: Alignment
    profile_id: str
    evaluator_version: int = EVALUATOR_VERSION

    def to_payload(self) -> dict[str, Any]:
        """Return the JSON-safe form sent to the client."""
        return {
            "grade": self.grade.value,
            "defects": [defect.to_payload() for defect in self.defects],
            "assignments": list(self.assignments),
            "deviations": [None if value is None else round(value, 4) for value in self.deviations],
            "alignment": self.alignment.to_payload(),
            "profile_id": self.profile_id,
            "evaluator_version": self.evaluator_version,
        }


def drawing_from_payload(value: object) -> tuple[Polyline, ...]:
    """Parse strokes received as nested ``[[[x, y], ...], ...]`` lists."""
    if not isinstance(value, list):
        raise DrawingError("strokes must be a list")
    if len(value) > MAX_STROKES:
        raise DrawingError(f"a drawing may not exceed {MAX_STROKES} strokes")
    strokes: list[Polyline] = []
    for raw_stroke in value:
        if not isinstance(raw_stroke, list):
            raise DrawingError("each stroke must be a list of points")
        if len(raw_stroke) > MAX_POINTS_PER_STROKE:
            raise DrawingError(f"a stroke may not exceed {MAX_POINTS_PER_STROKE} points")
        points: list[Point] = []
        for raw_point in raw_stroke:
            if not isinstance(raw_point, list | tuple) or len(raw_point) != 2:
                raise DrawingError("each point must be an [x, y] pair")
            x, y = raw_point
            points.append((_coordinate(x), _coordinate(y)))
        strokes.append(tuple(points))
    return tuple(strokes)


def validate_drawing(strokes: Sequence[Sequence[Point]]) -> tuple[Polyline, ...]:
    """Return the drawing as immutable polylines after enforcing input limits.

    The strokes must already be sequences of (x, y) pairs. Anything received
    from outside goes through ``drawing_from_payload`` first.
    """
    if len(strokes) > MAX_STROKES:
        raise DrawingError(f"a drawing may not exceed {MAX_STROKES} strokes")
    drawing = tuple(
        tuple((_coordinate(x), _coordinate(y)) for x, y in stroke) for stroke in strokes
    )
    _check_strokes(drawing, minimum_points=1, label="drawing")
    return drawing


def evaluate_stroke(
    model: StrokeModel,
    expected_index: int,
    stroke: Sequence[Point],
    *,
    profile: ToleranceProfile = STANDARD_PROFILE,
) -> StrokeVerdict:
    """Check one drawn stroke against the next expected stroke of the model.

    Coordinates are compared as drawn: step-by-step practice shows a frame or a
    ghost, so the position on the surface is meaningful. Reported defects carry
    ``expected_index`` as the position of the stroke in the drawing.
    """
    if not 0 <= expected_index < len(model.strokes):
        raise DrawingError("expected_index is outside the model")
    (drawn,) = validate_drawing([stroke])
    sampled = _sampled(drawn)
    samples = [_sampled(candidate) for candidate in model.strokes]
    expected = _with_fine_shape(
        _compare(sampled, samples[expected_index]), drawn, model.strokes[expected_index]
    )
    defects = _pair_defects(
        expected, profile, drawn_index=expected_index, model_index=expected_index
    )

    matched_index: int | None = None
    if _has_major(defects, {DefectKind.MISPLACED, DefectKind.WRONG_SHAPE}):
        best_index, best = min(
            ((index, _compare(sampled, sample)) for index, sample in enumerate(samples)),
            key=lambda item: (item[1].distance, item[0]),
        )
        clearly_other = (
            best_index != expected_index
            and best.distance <= profile.placement_fine + profile.shape_fine
            and best.distance < expected.distance
        )
        if clearly_other:
            matched_index = best_index
            defects = [
                Defect(
                    kind=DefectKind.WRONG_ORDER,
                    severity=Severity.MAJOR,
                    drawn_index=expected_index,
                    model_index=best_index,
                )
            ]
    accepted = not any(defect.severity is Severity.MAJOR for defect in defects)
    return StrokeVerdict(
        accepted=accepted,
        expected_index=expected_index,
        matched_index=matched_index,
        deviation=expected.distance,
        defects=tuple(defects),
    )


def evaluate_character(
    model: StrokeModel,
    strokes: Sequence[Sequence[Point]],
    *,
    profile: ToleranceProfile = STANDARD_PROFILE,
    guided: bool = False,
) -> CharacterResult:
    """Check a whole drawing against a model and grade it.

    With ``guided`` the drawing was made over a visible model and is compared as
    drawn. Otherwise its overall position and size are first fitted to the model.
    """
    drawing = validate_drawing(strokes)
    model_samples = [_sampled(stroke) for stroke in model.strokes]
    drawn_samples = [_sampled(stroke) for stroke in drawing]

    alignment = IDENTITY
    if not guided and drawing:
        alignment = _fit_bounding_boxes(drawn_samples, model_samples)
    aligned = [alignment.apply(sample) for sample in drawn_samples]
    pairs = _match(aligned, model_samples, profile)
    if not guided and pairs:
        alignment = _fit_matched(drawn_samples, model_samples, pairs, alignment)
        aligned = [alignment.apply(sample) for sample in drawn_samples]
        pairs = _match(aligned, model_samples, profile)

    assignments: list[int | None] = [None] * len(drawing)
    deviations: list[float | None] = [None] * len(model.strokes)
    defects: list[Defect] = []
    for drawn_index, model_index in sorted(pairs.items()):
        comparison = _with_fine_shape(
            _compare(aligned[drawn_index], model_samples[model_index]),
            alignment.apply(drawing[drawn_index]),
            model.strokes[model_index],
        )
        assignments[drawn_index] = model_index
        deviations[model_index] = comparison.distance
        defects.extend(
            _pair_defects(comparison, profile, drawn_index=drawn_index, model_index=model_index)
        )

    merged = _find_merged(aligned, model_samples, pairs, profile)
    for drawn_index, run in merged.items():
        assignments[drawn_index] = run[0]
        defects = [defect for defect in defects if defect.drawn_index != drawn_index]
        defects.append(
            Defect(
                kind=DefectKind.MERGED_STROKES,
                severity=Severity.MAJOR,
                drawn_index=drawn_index,
                model_index=run[0],
                detail=f"{run[0]}-{run[-1]}",
            )
        )
    covered = {index for run in merged.values() for index in run} | set(pairs.values())

    for drawn_index in _out_of_order(assignments):
        defects.append(
            Defect(
                kind=DefectKind.WRONG_ORDER,
                severity=Severity.MAJOR,
                drawn_index=drawn_index,
                model_index=assignments[drawn_index],
            )
        )
    for drawn_index, assigned in enumerate(assignments):
        if assigned is None:
            defects.append(
                Defect(
                    kind=DefectKind.EXTRA_STROKE,
                    severity=Severity.MAJOR,
                    drawn_index=drawn_index,
                    model_index=None,
                )
            )
    for model_index in range(len(model.strokes)):
        if model_index not in covered:
            defects.append(
                Defect(
                    kind=DefectKind.MISSING_STROKE,
                    severity=Severity.MAJOR,
                    drawn_index=None,
                    model_index=model_index,
                )
            )

    defects.sort(key=_defect_sort_key)
    return CharacterResult(
        grade=_grade(defects, stroke_count=len(model.strokes)),
        defects=tuple(defects),
        assignments=tuple(assignments),
        deviations=tuple(deviations),
        alignment=alignment,
        profile_id=profile.profile_id,
    )


@dataclass(frozen=True, slots=True)
class _Comparison:
    """Measurements of one drawn stroke against one model stroke."""

    distance: float
    reversed_direction: bool
    centroid_offset: float
    drawn_length: float
    model_length: float
    shape_distance: float
    # Same measure with a little slide along the stroke, once two strokes are paired.
    fine_shape_distance: float | None = None


def _coordinate(value: object) -> float:
    """Return one coordinate as a float, refusing anything that is not a number."""
    if isinstance(value, bool) or not isinstance(value, int | float):
        raise DrawingError("coordinates must be numbers")
    try:
        return float(value)
    except OverflowError as err:
        # An integer too large for a float, as JSON allows.
        raise DrawingError("coordinates are out of range") from err


def _check_strokes(strokes: Sequence[Polyline], *, minimum_points: int, label: str) -> None:
    if len(strokes) > MAX_STROKES:
        raise DrawingError(f"a {label} may not exceed {MAX_STROKES} strokes")
    for stroke in strokes:
        if len(stroke) < minimum_points:
            raise DrawingError(f"each {label} stroke needs at least {minimum_points} point(s)")
        if len(stroke) > MAX_POINTS_PER_STROKE:
            raise DrawingError(f"a {label} stroke may not exceed {MAX_POINTS_PER_STROKE} points")
        for x, y in stroke:
            if not (math.isfinite(x) and math.isfinite(y)):
                raise DrawingError(f"{label} coordinates must be finite")
            if abs(x) > _COORDINATE_LIMIT or abs(y) > _COORDINATE_LIMIT:
                raise DrawingError(f"{label} coordinates are out of range")


def _length(points: Sequence[Point]) -> float:
    return sum(math.dist(points[index - 1], points[index]) for index in range(1, len(points)))


def _resample(points: Sequence[Point], count: int) -> list[Point]:
    """Return ``count`` points evenly spaced along the polyline."""
    total = _length(points)
    if total <= 0.0 or len(points) < 2:
        return [points[0]] * count
    step = total / (count - 1)
    result = [points[0]]
    travelled = 0.0
    target = step
    for index in range(1, len(points)):
        start, end = points[index - 1], points[index]
        segment = math.dist(start, end)
        while segment > 0.0 and travelled + segment >= target and len(result) < count - 1:
            ratio = (target - travelled) / segment
            result.append(
                (start[0] + (end[0] - start[0]) * ratio, start[1] + (end[1] - start[1]) * ratio)
            )
            target += step
        travelled += segment
    while len(result) < count:
        result.append(points[-1])
    return result


def _smooth(points: Sequence[Point]) -> list[Point]:
    """Average neighbouring points so that input jitter does not lengthen a stroke."""
    dense = _resample(points, _SMOOTHING_SAMPLES)
    smoothed = [dense[0]]
    for index in range(1, len(dense) - 1):
        reach = min(_SMOOTHING_REACH, index, len(dense) - 1 - index)
        window = dense[index - reach : index + reach + 1]
        smoothed.append(_centroid(window))
    smoothed.append(dense[-1])
    return smoothed


def _sampled(points: Sequence[Point]) -> list[Point]:
    """Prepare a stroke for comparison.

    Drawings and models go through the same steps: smoothing rounds the corners, so
    smoothing only one side would count every sharp corner as an error.
    """
    return _resample(_smooth(points), _SAMPLES)


def _centroid(points: Sequence[Point]) -> Point:
    count = len(points)
    return (sum(x for x, _ in points) / count, sum(y for _, y in points) / count)


def _mean_distance(first: Sequence[Point], second: Sequence[Point]) -> float:
    return sum(math.dist(a, b) for a, b in zip(first, second, strict=True)) / len(first)


def _sliding_distance(first: Sequence[Point], second: Sequence[Point]) -> float:
    """Return the mean distance along the best ordered pairing of two strokes."""
    count = len(first)
    unreachable = (math.inf, 0)
    previous = [unreachable] * count
    for row in range(count):
        current = [unreachable] * count
        for column in range(max(0, row - _SHAPE_SLIDE), min(count, row + _SHAPE_SLIDE + 1)):
            best = previous[column]
            if column > 0:
                best = min(best, previous[column - 1], current[column - 1])
            if row == 0 and column == 0:
                best = (0.0, 0)
            total, steps = best
            current[column] = (total + math.dist(first[row], second[column]), steps + 1)
        previous = current
    total, steps = previous[-1]
    return total / steps


def _compare(drawn: Sequence[Point], model: Sequence[Point]) -> _Comparison:
    """Measure a resampled drawn stroke against a resampled model stroke.

    Direction and shape are judged with both strokes centred and brought to the
    same length, so that a misplaced stroke is not also reported as misshapen.
    """
    drawn_length = _length(drawn)
    model_length = _length(model)
    drawn_centre = _centroid(drawn)
    model_centre = _centroid(model)
    directed = model_length >= _TINY_STROKE and drawn_length >= _TINY_STROKE / 2

    forward_shape = backward_shape = 0.0
    if directed:
        centred, target = _superposed(drawn, model)
        forward_shape = _mean_distance(centred, target)
        backward_shape = _mean_distance(centred[::-1], target)
    elif model_length >= _TINY_STROKE:
        # A tap where a real stroke is expected: the whole model stroke is missing.
        forward_shape = sum(math.dist(point, model_centre) for point in model) / len(model)
    reversed_direction = directed and backward_shape < forward_shape * _REVERSED_RATIO
    oriented = drawn[::-1] if reversed_direction else drawn
    return _Comparison(
        distance=_mean_distance(oriented, model),
        reversed_direction=reversed_direction,
        centroid_offset=math.dist(drawn_centre, model_centre),
        drawn_length=drawn_length,
        model_length=model_length,
        shape_distance=backward_shape if reversed_direction else forward_shape,
    )


def _superposed(drawn: Sequence[Point], model: Sequence[Point]) -> tuple[list[Point], list[Point]]:
    """Centre two strokes and bring the drawn one to the length of the model."""
    scale = min(2.0, max(0.5, _length(model) / _length(drawn)))
    x, y = _centroid(drawn)
    model_x, model_y = _centroid(model)
    return (
        [((px - x) * scale, (py - y) * scale) for px, py in drawn],
        [(px - model_x, py - model_y) for px, py in model],
    )


def _with_fine_shape(
    comparison: _Comparison, drawn: Sequence[Point], model: Sequence[Point]
) -> _Comparison:
    """Add the shape distance that tells a careful stroke from a loose one.

    A marked shape defect is still judged point by point: sliding would make another
    character look closer than it is.
    """
    if comparison.model_length < _TINY_STROKE or comparison.drawn_length < _TINY_STROKE / 2:
        return comparison
    oriented = drawn[::-1] if comparison.reversed_direction else drawn
    centred, target = _superposed(
        _resample(_smooth(oriented), _SHAPE_SAMPLES), _resample(_smooth(model), _SHAPE_SAMPLES)
    )
    return replace(comparison, fine_shape_distance=_sliding_distance(centred, target))


def _severity(value: float, fine: float, coarse: float) -> Severity | None:
    if value <= fine:
        return None
    return Severity.MINOR if value <= coarse else Severity.MAJOR


def _pair_defects(
    comparison: _Comparison,
    profile: ToleranceProfile,
    *,
    drawn_index: int,
    model_index: int,
) -> list[Defect]:
    """Return the defects of one drawn stroke matched to one model stroke."""
    defects: list[Defect] = []

    def add(kind: DefectKind, severity: Severity | None, detail: str = "") -> None:
        if severity is not None:
            defects.append(
                Defect(
                    kind=kind,
                    severity=severity,
                    drawn_index=drawn_index,
                    model_index=model_index,
                    detail=detail,
                )
            )

    if comparison.reversed_direction:
        add(DefectKind.WRONG_DIRECTION, Severity.MAJOR)
    add(
        DefectKind.MISPLACED,
        _severity(comparison.centroid_offset, profile.placement_fine, profile.placement_coarse),
    )
    if comparison.model_length >= _TINY_STROKE:
        longer = comparison.drawn_length >= comparison.model_length
        shortest = min(comparison.drawn_length, comparison.model_length)
        longest = max(comparison.drawn_length, comparison.model_length)
        ratio = math.inf if shortest <= 0.0 else longest / shortest
        severity = _severity(ratio, profile.length_ratio_fine, profile.length_ratio_coarse)
        # A short stroke may differ a lot in proportion and very little on screen.
        difference = longest - shortest
        if difference <= profile.length_slack:
            severity = None
        elif difference <= 2 * profile.length_slack and severity is Severity.MAJOR:
            severity = Severity.MINOR
        add(DefectKind.WRONG_LENGTH, severity, "too_long" if longer else "too_short")
    elif comparison.drawn_length > comparison.model_length + _TINY_EXTRA_LENGTH:
        add(DefectKind.WRONG_LENGTH, Severity.MAJOR, "too_long")
    shape = _severity(comparison.shape_distance, profile.shape_fine, profile.shape_coarse)
    fine_shape = comparison.fine_shape_distance
    if shape is Severity.MINOR and fine_shape is not None and fine_shape <= profile.shape_fine:
        shape = None
    add(DefectKind.WRONG_SHAPE, shape)
    return defects


def _has_major(defects: Sequence[Defect], kinds: set[DefectKind]) -> bool:
    return any(defect.severity is Severity.MAJOR and defect.kind in kinds for defect in defects)


def _bounds(strokes: Sequence[Sequence[Point]]) -> tuple[float, float, float, float]:
    xs = [x for stroke in strokes for x, _ in stroke]
    ys = [y for stroke in strokes for _, y in stroke]
    return min(xs), min(ys), max(xs), max(ys)


def _clamp_scale(scale: float) -> float:
    return min(_MAX_SCALE, max(_MIN_SCALE, scale))


def _fit_bounding_boxes(
    drawn: Sequence[Sequence[Point]], model: Sequence[Sequence[Point]]
) -> Alignment:
    """Fit the drawing's bounding box onto the model's, keeping proportions."""
    left, top, right, bottom = _bounds(drawn)
    model_left, model_top, model_right, model_bottom = _bounds(model)
    extent = max(right - left, bottom - top)
    model_extent = max(model_right - model_left, model_bottom - model_top)
    scale = _clamp_scale(model_extent / extent) if extent > 0.0 else 1.0
    return Alignment(
        scale=scale,
        dx=(model_left + model_right) / 2 - (left + right) / 2 * scale,
        dy=(model_top + model_bottom) / 2 - (top + bottom) / 2 * scale,
    )


def _fit_matched(
    drawn: Sequence[Sequence[Point]],
    model: Sequence[Sequence[Point]],
    pairs: dict[int, int],
    fallback: Alignment,
) -> Alignment:
    """Least-squares uniform scale and translation over the matched strokes."""
    source: list[Point] = []
    target: list[Point] = []
    for drawn_index, model_index in sorted(pairs.items()):
        comparison = _compare(fallback.apply(drawn[drawn_index]), model[model_index])
        stroke = drawn[drawn_index]
        source.extend(stroke[::-1] if comparison.reversed_direction else stroke)
        target.extend(model[model_index])
    source_centre = _centroid(source)
    target_centre = _centroid(target)
    spread = sum((x - source_centre[0]) ** 2 + (y - source_centre[1]) ** 2 for x, y in source)
    if spread <= 1e-9:
        return fallback
    covariance = sum(
        (x - source_centre[0]) * (tx - target_centre[0])
        + (y - source_centre[1]) * (ty - target_centre[1])
        for (x, y), (tx, ty) in zip(source, target, strict=True)
    )
    scale = _clamp_scale(covariance / spread) if covariance > 0.0 else fallback.scale
    return Alignment(
        scale=scale,
        dx=target_centre[0] - source_centre[0] * scale,
        dy=target_centre[1] - source_centre[1] * scale,
    )


def _match(
    drawn: Sequence[Sequence[Point]],
    model: Sequence[Sequence[Point]],
    profile: ToleranceProfile,
) -> dict[int, int]:
    """Pair drawn strokes with model strokes.

    As many strokes as possible are paired within the profile's match limit, and
    among those pairings the smallest total distance wins. A stroke too far from
    every model stroke stays unpaired without changing how the others are paired.
    """
    if not drawn:
        return {}
    limit = profile.match_limit
    size = max(len(drawn), len(model))
    model_centres = [_centroid(candidate) for candidate in model]
    cost = [[_UNPAIRED_COST] * size for _ in range(size)]
    for drawn_index, stroke in enumerate(drawn):
        centre = _centroid(stroke)
        for model_index, candidate in enumerate(model):
            # The mean distance between two strokes is never below the distance
            # between their centres, so far strokes need no full comparison.
            if math.dist(centre, model_centres[model_index]) > limit:
                continue
            distance = _compare(stroke, candidate).distance
            if distance <= limit:
                cost[drawn_index][model_index] = (
                    distance + abs(drawn_index - model_index) * _ORDER_TIE_BREAK
                )
    columns = _assign(cost)
    return {
        drawn_index: model_index
        for drawn_index, model_index in enumerate(columns[: len(drawn)])
        if model_index < len(model) and cost[drawn_index][model_index] < _UNPAIRED_COST
    }


def _assign(cost: Sequence[Sequence[float]]) -> list[int]:
    """Solve the square assignment problem; return the column of each row."""
    size = len(cost)
    row_potential = [0.0] * (size + 1)
    column_potential = [0.0] * (size + 1)
    column_owner = [0] * (size + 1)
    previous = [0] * (size + 1)
    for row in range(1, size + 1):
        column_owner[0] = row
        current = 0
        minimum = [math.inf] * (size + 1)
        used = [False] * (size + 1)
        while True:
            used[current] = True
            owner = column_owner[current]
            delta = math.inf
            following = 0
            for column in range(1, size + 1):
                if used[column]:
                    continue
                reduced = (
                    cost[owner - 1][column - 1] - row_potential[owner] - column_potential[column]
                )
                if reduced < minimum[column]:
                    minimum[column] = reduced
                    previous[column] = current
                if minimum[column] < delta:
                    delta = minimum[column]
                    following = column
            for column in range(size + 1):
                if used[column]:
                    row_potential[column_owner[column]] += delta
                    column_potential[column] -= delta
                else:
                    minimum[column] -= delta
            current = following
            if column_owner[current] == 0:
                break
        while current != 0:
            origin = previous[current]
            column_owner[current] = column_owner[origin]
            current = origin
    result = [0] * size
    for column in range(1, size + 1):
        result[column_owner[column] - 1] = column - 1
    return result


def _find_merged(
    drawn: Sequence[Sequence[Point]],
    model: Sequence[Sequence[Point]],
    pairs: dict[int, int],
    profile: ToleranceProfile,
) -> dict[int, tuple[int, ...]]:
    """Find drawn strokes that cover a run of consecutive model strokes."""
    matched_models = set(pairs.values())
    limit = profile.placement_fine + profile.shape_fine
    candidates: list[tuple[float, int, tuple[int, ...]]] = []
    for start in range(len(model)):
        for size in range(2, _MAX_MERGED_RUN + 1):
            run = tuple(range(start, start + size))
            if run[-1] >= len(model):
                break
            if sum(index not in matched_models for index in run) < size - 1:
                continue
            joined = _sampled([point for index in run for point in model[index]])
            for drawn_index, stroke in enumerate(drawn):
                current = pairs.get(drawn_index)
                if current is not None and current not in run:
                    continue
                # Every stroke of the run must be free or held by this very stroke.
                if any(index in matched_models and index != current for index in run):
                    continue
                comparison = _compare(_resample(stroke, _SAMPLES), joined)
                if comparison.distance > limit or comparison.reversed_direction:
                    continue
                if current is not None:
                    existing = _compare(stroke, model[current]).distance
                    if existing <= comparison.distance:
                        continue
                candidates.append((comparison.distance, drawn_index, run))
    merged: dict[int, tuple[int, ...]] = {}
    taken: set[int] = set()
    for _, drawn_index, run in sorted(candidates):
        if drawn_index in merged or taken.intersection(run):
            continue
        merged[drawn_index] = run
        taken.update(run)
    return merged


def _out_of_order(assignments: Sequence[int | None]) -> list[int]:
    """Return drawn strokes outside the longest correctly ordered subsequence."""
    indexed = [(drawn, model) for drawn, model in enumerate(assignments) if model is not None]
    if not indexed:
        return []
    best = [1] * len(indexed)
    link = [-1] * len(indexed)
    for position in range(len(indexed)):
        for earlier in range(position):
            if indexed[earlier][1] < indexed[position][1] and best[earlier] + 1 > best[position]:
                best[position] = best[earlier] + 1
                link[position] = earlier
    position = max(range(len(indexed)), key=lambda item: (best[item], -item))
    kept: set[int] = set()
    while position != -1:
        kept.add(position)
        position = link[position]
    return [drawn for position, (drawn, _) in enumerate(indexed) if position not in kept]


def _defect_sort_key(defect: Defect) -> tuple[int, int, str]:
    drawn = MAX_STROKES if defect.drawn_index is None else defect.drawn_index
    model = MAX_STROKES if defect.model_index is None else defect.model_index
    return (drawn, model, defect.kind.value)


def _grade(defects: Sequence[Defect], *, stroke_count: int) -> Grade:
    """Turn the defects of a whole character into a grade from A to D."""
    kinds = {defect.kind for defect in defects}
    if kinds & {DefectKind.MISSING_STROKE, DefectKind.EXTRA_STROKE}:
        return Grade.D
    unreadable = {
        defect.model_index
        for defect in defects
        if defect.severity is Severity.MAJOR and defect.kind in _UNREADABLE_KINDS
    }
    if stroke_count > 1 and len(unreadable) * 2 >= stroke_count:
        return Grade.D
    if any(
        defect.severity is Severity.MAJOR and defect.kind is DefectKind.WRONG_SHAPE
        for defect in defects
        if stroke_count == 1
    ):
        return Grade.D
    if any(defect.severity is Severity.MAJOR for defect in defects):
        return Grade.C
    if defects:
        return Grade.B
    return Grade.A
