"""Tests for the KanjiVG path to stroke model conversion (ADR-0058)."""

from __future__ import annotations

import json
import zipfile
from pathlib import Path

import pytest

from custom_components.locklearn.core.drawing import StrokeModel
from datasets.tools.stroke_models import (
    StrokePathError,
    flatten_svg_path,
    main,
    simplify,
    stroke_model_from_paths,
    stroke_models_from_kanjivg,
)

FIXTURE = Path(__file__).resolve().parents[1] / "fixtures" / "kanjivg" / "stroke_models.json"


def _svg(*paths: str) -> str:
    body = "".join(f'<path id="s{index}" d="{data}"/>' for index, data in enumerate(paths))
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" xmlns:kvg="http://kanjivg.tagaini.net" '
        f'viewBox="0 0 109 109"><g kvg:element="x">{body}</g></svg>'
    )


def _archive(path: Path, members: dict[str, str]) -> Path:
    with zipfile.ZipFile(path, "w") as archive:
        for name, content in members.items():
            archive.writestr(name, content)
    return path


def test_lines_are_flattened_in_absolute_and_relative_form() -> None:
    assert flatten_svg_path("M10,20 L30,20 30,50") == [(10.0, 20.0), (30.0, 20.0), (30.0, 50.0)]
    assert flatten_svg_path("m10,20 20,0 l0,30") == [(10.0, 20.0), (30.0, 20.0), (30.0, 50.0)]
    assert flatten_svg_path("M10,20H30V50h-5v-5z") == [
        (10.0, 20.0),
        (30.0, 20.0),
        (30.0, 50.0),
        (25.0, 50.0),
        (25.0, 45.0),
        (10.0, 20.0),
    ]


def test_numbers_without_separators_are_read_like_kanjivg_writes_them() -> None:
    points = flatten_svg_path("M20.5,33.5l3.2-0.18,7.22.25")

    assert [pytest.approx(point) for point in points] == [
        (20.5, 33.5),
        (23.7, 33.32),
        (30.92, 33.57),
    ]


def test_cubic_curves_end_where_the_path_says() -> None:
    absolute = flatten_svg_path("M0,0C0,10,10,10,10,0")
    relative = flatten_svg_path("M5,5c0,10,10,10,10,0")

    assert absolute[0] == (0.0, 0.0)
    assert absolute[-1] == pytest.approx((10.0, 0.0))
    assert max(y for _, y in absolute) == pytest.approx(7.5)
    assert relative[-1] == pytest.approx((15.0, 5.0))


def test_smooth_and_quadratic_curves_continue_the_previous_control_point() -> None:
    smooth = flatten_svg_path("M0,0C0,10,10,10,10,0S20,-10,20,0")
    quadratic = flatten_svg_path("M0,0Q5,10,10,0T20,0")

    assert smooth[-1] == pytest.approx((20.0, 0.0))
    assert min(y for _, y in smooth) == pytest.approx(-7.5)
    assert quadratic[-1] == pytest.approx((20.0, 0.0))
    assert max(y for _, y in quadratic) == pytest.approx(5.0)
    assert min(y for _, y in quadratic) == pytest.approx(-5.0)


@pytest.mark.parametrize(
    "data",
    [
        "",
        "10,20 30,40",
        "M10,20",
        "M10,20 L30",
        "M0,0 L1,1 M2,2 L3,3",
        "M0,0 A5,5 0 0 1 10,10",
        "M0,0 L1,1 <script>",
        "M0,0 Z 4,4",
        "L10,10 20,20",
        "C0,10,10,10,10,0 L5,5",
        "Z",
    ],
)
def test_invalid_or_unsupported_paths_are_rejected(data: str) -> None:
    with pytest.raises(StrokePathError):
        flatten_svg_path(data)


def test_simplify_drops_collinear_points_and_keeps_corners() -> None:
    line = [(0.0, 0.0), (0.25, 0.001), (0.5, 0.0), (0.75, -0.001), (1.0, 0.0)]
    corner = [(0.0, 0.0), (0.5, 0.0), (1.0, 0.0), (1.0, 0.5), (1.0, 1.0)]

    assert simplify(line, 0.004) == [(0.0, 0.0), (1.0, 0.0)]
    assert simplify(corner, 0.004) == [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0)]
    assert simplify(line[:2], 0.004) == line[:2]


def test_stroke_model_is_scaled_to_the_unit_box_in_stroke_order() -> None:
    model = stroke_model_from_paths(["M10.9,54.5L98.1,54.5", "M54.5,10.9L54.5,98.1"])

    assert model == StrokeModel(strokes=(((0.1, 0.5), (0.9, 0.5)), ((0.5, 0.1), (0.5, 0.9))))
    with pytest.raises(StrokePathError, match="view_box"):
        stroke_model_from_paths(["M0,0L1,1"], view_box=0)


def test_requested_characters_are_read_from_a_release_archive(tmp_path: Path) -> None:
    archive = _archive(
        tmp_path / "kanjivg.zip",
        {
            "kanji/04e00.svg": _svg("M10.9,54.5L98.1,54.5"),
            "kanji/04e8c.svg": _svg("M21.8,32.7L87.2,32.7", "M10.9,76.3L98.1,76.3"),
            "kanji/readme.txt": "ignored",
        },
    )

    models = stroke_models_from_kanjivg(archive, "一")

    assert models == {"一": StrokeModel(strokes=(((0.1, 0.5), (0.9, 0.5)),))}
    with pytest.raises(StrokePathError, match="not found"):
        stroke_models_from_kanjivg(archive, "一三")


def test_variant_files_are_refused_instead_of_silently_picked(tmp_path: Path) -> None:
    archive = _archive(
        tmp_path / "kanjivg.zip",
        {
            "kanji/04e00.svg": _svg("M10.9,54.5L98.1,54.5"),
            "kanji/04e00-Kaisho.svg": _svg("M10.9,60L98.1,60"),
        },
    )

    with pytest.raises(StrokePathError, match="more than once"):
        stroke_models_from_kanjivg(archive, "一")


def test_command_line_writes_models_with_their_licence(tmp_path: Path) -> None:
    archive = _archive(tmp_path / "kanjivg.zip", {"kanji/04e00.svg": _svg("M10.9,54.5L98.1,54.5")})
    output = tmp_path / "models.json"

    status = main(
        [
            "--kanjivg-zip",
            str(archive),
            "--release",
            "r-test",
            "--characters",
            "一",
            "--output",
            str(output),
        ]
    )

    document = json.loads(output.read_text(encoding="utf-8"))
    assert status == 0
    assert document["source"]["license_id"] == "CC-BY-SA-3.0"
    assert document["source"]["release"] == "r-test"
    assert document["models"] == {"一": {"version": 1, "strokes": [[[0.1, 0.5], [0.9, 0.5]]]}}


def test_committed_fixture_declares_its_source_and_loads() -> None:
    document = json.loads(FIXTURE.read_text(encoding="utf-8"))

    assert document["source"]["source_id"] == "kanjivg:svg"
    assert document["source"]["license_id"] == "CC-BY-SA-3.0"
    assert len(document["models"]) == 21
    for payload in document["models"].values():
        assert StrokeModel.from_payload(payload).strokes
    assert "ShareAlike 3.0" in (FIXTURE.parent / "README.md").read_text(encoding="utf-8")
