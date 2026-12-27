"""Tests for the deterministic stroke evaluator (ADR-0058)."""

from __future__ import annotations

import json
import math
import random
from pathlib import Path

import pytest

from custom_components.locklearn.core.drawing import (
    CHILD_PROFILE,
    MAX_POINTS_PER_STROKE,
    MAX_STROKES,
    STANDARD_PROFILE,
    Defect,
    DefectKind,
    DrawingError,
    Grade,
    Point,
    Severity,
    StrokeModel,
    ToleranceProfile,
    drawing_from_payload,
    evaluate_character,
    evaluate_stroke,
    tolerance_profile,
)
from custom_components.locklearn.core.strokes import StrokeLibrary

FIXTURE = Path(__file__).resolve().parents[1] / "fixtures" / "kanjivg" / "stroke_models.json"
Drawing = list[list[Point]]


def _models() -> dict[str, StrokeModel]:
    document = json.loads(FIXTURE.read_text(encoding="utf-8"))
    return {
        character: StrokeModel.from_payload(payload)
        for character, payload in document["models"].items()
    }


MODELS = _models()


def _dense(stroke: tuple[Point, ...], count: int = 40) -> list[Point]:
    """Return many points along a model stroke, like a pointer would report."""
    lengths = [math.dist(stroke[i - 1], stroke[i]) for i in range(1, len(stroke))]
    total = sum(lengths)
    points = []
    for step in range(count):
        target = total * step / (count - 1)
        for index, length in enumerate(lengths):
            if target <= length or index == len(lengths) - 1:
                ratio = 0.0 if length == 0 else min(1.0, target / length)
                start, end = stroke[index], stroke[index + 1]
                points.append(
                    (start[0] + (end[0] - start[0]) * ratio, start[1] + (end[1] - start[1]) * ratio)
                )
                break
            target -= length
    return points


def _trace(model: StrokeModel) -> Drawing:
    return [_dense(stroke) for stroke in model.strokes]


def _jitter(drawing: Drawing, amplitude: float, seed: int = 7) -> Drawing:
    generator = random.Random(seed)
    return [
        [
            (
                x + generator.uniform(-amplitude, amplitude),
                y + generator.uniform(-amplitude, amplitude),
            )
            for x, y in stroke
        ]
        for stroke in drawing
    ]


def _transform(drawing: Drawing, scale: float, dx: float, dy: float) -> Drawing:
    return [[(x * scale + dx, y * scale + dy) for x, y in stroke] for stroke in drawing]


def _kinds(defects: tuple[Defect, ...]) -> set[DefectKind]:
    return {defect.kind for defect in defects}


@pytest.mark.parametrize("character", sorted(MODELS))
@pytest.mark.parametrize("guided", [True, False])
def test_tracing_the_model_gets_grade_a(character: str, guided: bool) -> None:
    result = evaluate_character(MODELS[character], _trace(MODELS[character]), guided=guided)

    assert result.grade is Grade.A
    assert result.defects == ()
    assert result.assignments == tuple(range(len(MODELS[character].strokes)))


@pytest.mark.parametrize("character", sorted(MODELS))
def test_pointer_jitter_does_not_create_defects(character: str) -> None:
    drawing = _jitter(_trace(MODELS[character]), 0.01)

    result = evaluate_character(MODELS[character], drawing, guided=True)

    assert result.grade is Grade.A


@pytest.mark.parametrize("character", sorted(MODELS))
def test_free_drawing_tolerates_overall_size_and_position(character: str) -> None:
    drawing = _transform(_trace(MODELS[character]), 0.6, 0.25, 0.3)

    free = evaluate_character(MODELS[character], drawing)
    guided = evaluate_character(MODELS[character], drawing, guided=True)

    assert free.grade is Grade.A
    assert free.alignment.scale == pytest.approx(1 / 0.6, rel=0.02)
    assert guided.grade is not Grade.A


def test_a_reversed_stroke_is_reported_and_caps_the_grade_at_c() -> None:
    model = MODELS["本"]
    drawing = _trace(model)
    drawing[0].reverse()

    result = evaluate_character(model, drawing)

    assert result.grade is Grade.C
    assert [(defect.kind, defect.drawn_index, defect.model_index) for defect in result.defects] == [
        (DefectKind.WRONG_DIRECTION, 0, 0)
    ]


def test_swapped_strokes_are_reported_as_wrong_order() -> None:
    model = MODELS["本"]
    drawing = _trace(model)
    drawing[0], drawing[1] = drawing[1], drawing[0]

    result = evaluate_character(model, drawing)

    assert result.grade is Grade.C
    assert result.assignments == (1, 0, 2, 3, 4)
    assert _kinds(result.defects) == {DefectKind.WRONG_ORDER}
    assert len(result.defects) == 1


def test_missing_and_extra_strokes_give_grade_d() -> None:
    model = MODELS["本"]
    missing = evaluate_character(model, _trace(model)[:-1])
    extra = evaluate_character(model, [*_trace(model), [(0.05, 0.9), (0.3, 0.95)]])

    assert missing.grade is Grade.D
    assert [(d.kind, d.model_index) for d in missing.defects] == [(DefectKind.MISSING_STROKE, 4)]
    assert extra.grade is Grade.D
    assert [(d.kind, d.drawn_index) for d in extra.defects] == [(DefectKind.EXTRA_STROKE, 5)]


def test_an_empty_drawing_misses_every_stroke() -> None:
    result = evaluate_character(MODELS["三"], [])

    assert result.grade is Grade.D
    assert [defect.model_index for defect in result.defects] == [0, 1, 2]


def test_two_strokes_drawn_without_lifting_are_reported_as_merged() -> None:
    model = StrokeModel(strokes=(((0.3, 0.2), (0.3, 0.8)), ((0.3, 0.8), (0.8, 0.8))))
    drawing = [_dense(((0.3, 0.2), (0.3, 0.8), (0.8, 0.8)))]

    result = evaluate_character(model, drawing, guided=True)

    assert result.grade is Grade.C
    assert [(d.kind, d.drawn_index, d.model_index, d.detail) for d in result.defects] == [
        (DefectKind.MERGED_STROKES, 0, 0, "0-1")
    ]


def test_a_short_stroke_is_reported_with_its_direction_of_error() -> None:
    model = MODELS["三"]
    drawing = _trace(model)
    drawing[1] = [(0.4, 0.48), (0.5, 0.48)]

    result = evaluate_character(model, drawing, guided=True)

    length = next(d for d in result.defects if d.kind is DefectKind.WRONG_LENGTH)
    assert (length.severity, length.detail, length.model_index) == (
        Severity.MAJOR,
        "too_short",
        1,
    )
    assert result.grade is Grade.C


def test_another_character_is_never_better_than_d() -> None:
    for drawn_character, drawn_model in MODELS.items():
        for expected_character, expected_model in MODELS.items():
            if drawn_character == expected_character:
                continue
            result = evaluate_character(expected_model, _trace(drawn_model))
            assert result.grade is Grade.D, (drawn_character, expected_character)


def test_child_profile_is_never_stricter_than_the_standard_one() -> None:
    order = [Grade.A, Grade.B, Grade.C, Grade.D]
    for character, model in MODELS.items():
        drawing = _jitter(_trace(model), 0.03, seed=11)
        standard = evaluate_character(model, drawing, profile=STANDARD_PROFILE)
        child = evaluate_character(model, drawing, profile=CHILD_PROFILE)
        assert order.index(child.grade) <= order.index(standard.grade), character
        assert child.profile_id == "child"


def test_evaluation_is_deterministic() -> None:
    model = MODELS["永"]
    drawing = _jitter(_trace(model), 0.03)

    first = evaluate_character(model, drawing).to_payload()
    second = evaluate_character(model, drawing).to_payload()

    assert first == second
    assert json.loads(json.dumps(first)) == first


def test_stroke_mode_accepts_the_expected_stroke() -> None:
    model = MODELS["三"]

    verdict = evaluate_stroke(model, 1, _dense(model.strokes[1]))

    assert verdict.accepted is True
    assert verdict.defects == ()
    assert verdict.matched_index is None


def test_stroke_mode_recognises_a_later_stroke_drawn_too_early() -> None:
    model = MODELS["三"]

    verdict = evaluate_stroke(model, 0, _dense(model.strokes[2]))

    assert verdict.accepted is False
    assert verdict.matched_index == 2
    assert [(d.kind, d.model_index) for d in verdict.defects] == [(DefectKind.WRONG_ORDER, 2)]


def test_stroke_mode_rejects_a_reversed_stroke() -> None:
    model = MODELS["十"]

    verdict = evaluate_stroke(model, 1, _dense(model.strokes[1])[::-1])

    assert verdict.accepted is False
    assert [(d.kind, d.drawn_index, d.model_index) for d in verdict.defects] == [
        (DefectKind.WRONG_DIRECTION, 1, 1)
    ]


def test_stroke_mode_accepts_minor_defects_and_reports_them() -> None:
    model = MODELS["一"]
    stroke = [(x, y + 0.09) for x, y in _dense(model.strokes[0])]

    verdict = evaluate_stroke(model, 0, stroke)

    assert verdict.accepted is True
    assert [(d.kind, d.severity) for d in verdict.defects] == [
        (DefectKind.MISPLACED, Severity.MINOR)
    ]
    assert verdict.to_payload()["defects"][0]["kind"] == "misplaced"


def test_stroke_mode_rejects_an_index_outside_the_model() -> None:
    with pytest.raises(DrawingError, match="expected_index"):
        evaluate_stroke(MODELS["一"], 1, [(0.1, 0.5), (0.9, 0.5)])


def test_drawing_limits_are_enforced() -> None:
    model = MODELS["一"]
    stroke = [(0.1, 0.5), (0.9, 0.5)]

    with pytest.raises(DrawingError, match="strokes"):
        evaluate_character(model, [stroke] * (MAX_STROKES + 1))
    with pytest.raises(DrawingError, match="points"):
        evaluate_character(model, [[(0.1, 0.5)] * (MAX_POINTS_PER_STROKE + 1)])
    with pytest.raises(DrawingError, match="finite"):
        evaluate_character(model, [[(0.1, math.nan), (0.9, 0.5)]])
    with pytest.raises(DrawingError, match="out of range"):
        evaluate_character(model, [[(0.1, 0.5), (90.0, 0.5)]])
    with pytest.raises(DrawingError, match="at least 1 point"):
        evaluate_character(model, [[]])


@pytest.mark.parametrize(
    "payload",
    [
        None,
        "strokes",
        [[0.1, 0.2]],
        [[[0.1]]],
        [[[0.1, "0.2"]]],
        [[[True, 0.2]]],
        [[[0.1, 0.2]] * (MAX_POINTS_PER_STROKE + 1)],
        [[[0.1, 0.2]]] * (MAX_STROKES + 1),
    ],
)
def test_malformed_drawing_payloads_are_rejected(payload: object) -> None:
    with pytest.raises(DrawingError):
        drawing_from_payload(payload)


def test_stroke_model_payload_round_trip_and_validation() -> None:
    model = MODELS["口"]

    assert StrokeModel.from_payload(model.to_payload()) == model
    with pytest.raises(DrawingError, match="at least one stroke"):
        StrokeModel(strokes=())
    with pytest.raises(DrawingError, match="at least 2 point"):
        StrokeModel(strokes=(((0.1, 0.1),),))
    with pytest.raises(DrawingError, match="version"):
        StrokeModel.from_payload({"version": 2, "strokes": [[[0.1, 0.1], [0.2, 0.2]]]})
    with pytest.raises(DrawingError, match="object"):
        StrokeModel.from_payload([])


def test_tolerance_profiles_are_named_and_validated() -> None:
    assert tolerance_profile("standard") is STANDARD_PROFILE
    assert tolerance_profile("child") is CHILD_PROFILE
    with pytest.raises(DrawingError, match="unknown tolerance profile"):
        tolerance_profile("strict")
    with pytest.raises(DrawingError, match="fine <= coarse"):
        ToleranceProfile(
            profile_id="broken",
            shape_fine=0.2,
            shape_coarse=0.1,
            placement_fine=0.07,
            placement_coarse=0.15,
            length_ratio_fine=1.3,
            length_ratio_coarse=1.8,
            length_slack=0.05,
            match_limit=0.22,
        )


def _segment(start: Point, end: Point, count: int = 12) -> list[Point]:
    return [
        (
            start[0] + (end[0] - start[0]) * step / (count - 1),
            start[1] + (end[1] - start[1]) * step / (count - 1),
        )
        for step in range(count)
    ]


def test_a_number_too_large_for_a_float_is_rejected_as_a_drawing_error() -> None:
    huge = 10**400
    with pytest.raises(DrawingError, match="out of range"):
        drawing_from_payload([[[huge, 0.5]]])
    with pytest.raises(DrawingError, match="out of range"):
        StrokeModel.from_payload({"version": 1, "strokes": [[[0, 0], [1, -huge]]]})
    with pytest.raises(DrawingError, match="out of range"):
        evaluate_character(MODELS["一"], [[(huge, 0.5)]])


def test_a_merged_stroke_does_not_hide_a_stroke_drawn_twice() -> None:
    across = _segment((0.2, 0.3), (0.8, 0.3))
    down = _segment((0.8, 0.3), (0.8, 0.8))
    model = StrokeModel(strokes=(tuple(across), tuple(down)))

    result = evaluate_character(model, [across, across + down], guided=True)

    assert result.grade is Grade.D
    assert DefectKind.EXTRA_STROKE in _kinds(result.defects)
    assert DefectKind.MERGED_STROKES not in _kinds(result.defects)


def test_no_two_drawn_strokes_are_ever_assigned_to_the_same_model_stroke() -> None:
    generator = random.Random(11)
    for _ in range(300):
        model = MODELS[generator.choice(sorted(MODELS))]
        drawing: Drawing = []
        for _ in range(generator.randint(0, len(model.strokes) + 3)):
            index = generator.randrange(len(model.strokes))
            stroke = list(model.strokes[index])
            if index + 1 < len(model.strokes) and generator.random() < 0.4:
                stroke += list(model.strokes[index + 1])
            drawing.append(stroke)

        result = evaluate_character(model, _jitter(drawing, 0.02), guided=True)

        assigned = [index for index in result.assignments if index is not None]
        assert len(assigned) == len(set(assigned))


@pytest.mark.parametrize("character", ["一", "く"])
@pytest.mark.parametrize("guided", [True, False])
def test_a_tap_is_not_a_readable_one_stroke_character(character: str, guided: bool) -> None:
    result = evaluate_character(MODELS[character], [[(0.3, 0.3)]], guided=guided)

    assert result.grade is Grade.D


def test_a_tap_is_refused_where_a_real_stroke_is_expected() -> None:
    model = MODELS["十"]
    start = model.strokes[0][0]

    verdict = evaluate_stroke(model, 0, [start])

    assert not verdict.accepted


def test_a_stray_stroke_does_not_change_how_the_others_are_paired() -> None:
    model = StrokeModel(
        strokes=(
            tuple(_segment((0.2, 0.2), (0.8, 0.2))),
            tuple(_segment((0.2, 0.4), (0.8, 0.4))),
        )
    )
    near_the_first = _segment((0.2, 0.28), (0.8, 0.28))
    stray = _segment((0.2, -0.3), (0.8, -0.3))

    result = evaluate_character(model, [near_the_first, stray], guided=True)

    assert result.assignments == (0, None)
    assert [defect.model_index for defect in result.defects if defect.drawn_index is None] == [1]


def _shifted(model: StrokeModel, dx: float, dy: float) -> Drawing:
    return [[(x + dx, y + dy) for x, y in stroke] for stroke in model.strokes]


def test_a_guided_drawing_shifted_as_a_whole_keeps_its_strokes_paired() -> None:
    result = evaluate_character(
        MODELS["三"], _shifted(MODELS["三"], 0.0, 0.18), profile=CHILD_PROFILE, guided=True
    )

    assert result.assignments == (0, 1, 2)
    assert result.grade is Grade.B
    assert _kinds(result.defects) == {DefectKind.MISPLACED}


def test_close_parallel_strokes_shifted_together_are_not_paired_with_their_neighbours() -> None:
    model = StrokeModel(
        strokes=tuple(
            tuple(_segment((0.25, 0.15 + 0.12 * row), (0.75, 0.15 + 0.12 * row)))
            for row in range(4)
        )
    )

    result = evaluate_character(model, _shifted(model, 0.0, 0.10), guided=True)

    assert result.assignments == (0, 1, 2, 3)
    assert result.grade is Grade.B


@pytest.mark.parametrize("character", sorted(MODELS))
@pytest.mark.parametrize("shift", [(0.1, 0.0), (0.0, 0.1), (-0.07, 0.07), (0.0, -0.1)])
def test_a_small_overall_shift_never_loses_a_stroke_in_guided_mode(
    character: str, shift: tuple[float, float]
) -> None:
    model = MODELS[character]

    result = evaluate_character(model, _shifted(model, *shift), guided=True)

    assert result.assignments == tuple(range(len(model.strokes)))
    assert result.grade in {Grade.A, Grade.B}


# Approximate copy of a drawing of 本 made by the maintainer over the guide in
# the playground: the third stroke falls too steeply and the fourth starts too
# far left. It looked loose and was graded A before the fine tolerances changed.
LOOSE_TRACING_OF_HON: Drawing = [
    [(0.174, 0.313), (0.465, 0.298), (0.704, 0.274), (0.842, 0.263)],
    [(0.494, 0.117), (0.518, 0.327), (0.537, 0.566), (0.542, 0.685), (0.496, 0.912)],
    [
        (0.449, 0.286),
        (0.446, 0.375),
        (0.430, 0.458),
        (0.370, 0.613),
        (0.274, 0.697),
        (0.160, 0.742),
    ],
    [(0.449, 0.286), (0.561, 0.339), (0.668, 0.434), (0.752, 0.542), (0.859, 0.609)],
    [(0.315, 0.692), (0.513, 0.692), (0.721, 0.692)],
]


def test_a_visibly_loose_tracing_is_not_graded_a() -> None:
    drawing = [_dense(tuple(stroke)) for stroke in LOOSE_TRACING_OF_HON]

    result = evaluate_character(MODELS["本"], drawing, guided=True)

    assert result.grade is Grade.B
    assert {defect.severity for defect in result.defects} == {Severity.MINOR}
    assert {defect.drawn_index for defect in result.defects} == {2, 3}
    assert DefectKind.WRONG_SHAPE in {
        defect.kind for defect in result.defects if defect.drawn_index == 2
    }


# Copy of a drawing of そ made by the maintainer with a finger over the guide on a
# phone (field trial of 2026-12-27). It follows the model closely, and was graded B
# for its shape by the first version of the evaluator.
CAREFUL_TRACING_OF_SO: list[Point] = [
    (0.341, 0.2),
    (0.406, 0.195),
    (0.496, 0.171),
    (0.574, 0.145),
    (0.625, 0.136),
    (0.647, 0.16),
    (0.625, 0.195),
    (0.561, 0.251),
    (0.47, 0.335),
    (0.393, 0.406),
    (0.315, 0.468),
    (0.257, 0.516),
    (0.235, 0.544),
    (0.276, 0.539),
    (0.38, 0.503),
    (0.496, 0.477),
    (0.612, 0.451),
    (0.716, 0.432),
    (0.8, 0.42),
    (0.69, 0.451),
    (0.587, 0.496),
    (0.522, 0.535),
    (0.477, 0.587),
    (0.453, 0.658),
    (0.464, 0.729),
    (0.496, 0.78),
    (0.535, 0.813),
    (0.593, 0.832),
    (0.645, 0.833),
    (0.716, 0.823),
]


def test_a_careful_tracing_of_a_long_stroke_with_corners_gets_grade_a() -> None:
    model = StrokeLibrary.load().model("そ")

    result = evaluate_character(model, [CAREFUL_TRACING_OF_SO], guided=True)

    assert result.defects == ()
    assert result.grade is Grade.A


def test_every_shipped_kana_can_be_traced_without_defect() -> None:
    library = StrokeLibrary.load()
    kana = [chr(code) for code in (*range(0x3041, 0x3097), *range(0x30A1, 0x30FB))]
    for character in kana:
        if character not in library:
            continue
        model = library.model(character)
        drawing = _jitter(_trace(model), 0.008)
        result = evaluate_character(model, drawing, guided=True)
        assert result.grade is Grade.A, (character, result.defects)


def test_a_loose_stroke_is_still_accepted_step_by_step_with_a_remark() -> None:
    stroke = _dense(tuple(LOOSE_TRACING_OF_HON[2]))

    verdict = evaluate_stroke(MODELS["本"], 2, stroke)

    assert verdict.accepted
    assert verdict.defects


@pytest.mark.parametrize("character", sorted(MODELS))
def test_a_careful_tracing_with_small_stroke_offsets_keeps_grade_a(character: str) -> None:
    model = MODELS[character]
    drawing = [
        [(x + 0.02 * (-1) ** index, y - 0.015 * (-1) ** index) for x, y in _dense(stroke)]
        for index, stroke in enumerate(model.strokes)
    ]

    result = evaluate_character(model, _jitter(drawing, 0.005), guided=True)

    assert result.grade is Grade.A
