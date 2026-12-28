"""Write what the panel receives for the demonstration exercises, for the browser tests.

The browser tests then show real answers of the engine, not a guess of their shape.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from custom_components.locklearn.core.exercise_draws import (  # noqa: E402
    question_view,
    solved_view,
)
from custom_components.locklearn.core.exercise_sessions import localized_reference  # noqa: E402
from custom_components.locklearn.core.exercises import (  # noqa: E402
    ExerciseDraw,
    ExerciseModel,
    draw_exercise,
    grade_exercise,
    parse_model,
)

SOURCE = ROOT / "datasets" / "src" / "exercise_demo" / "pack.jsonl"
TARGET = ROOT / "frontend" / "e2e" / "exercise-data.json"
EXAMPLE_SEED, QUESTION_SEED = "01" * 16, "02" * 16


def _correction(
    model: ExerciseModel, draw: ExerciseDraw, title: str, answers: dict[str, Any]
) -> dict[str, Any]:
    grade = grade_exercise(model, draw, answers, language="en")
    view = solved_view(draw, draw.answers_shown(model), draw_id="draw-question", title=title)
    return {
        **view,
        "kind": "correction",
        "hints_used": 0,
        "answered_at_utc": "2026-12-28T09:00:00+00:00",
        "grading": {
            "verdict": grade.verdict.value,
            "result": grade.verdict.event_result,
            "score": float(grade.score),
            "fields": [item.as_dict() for item in grade.fields],
        },
    }


def _slip(expected: dict[str, Any], kind: str) -> Any:
    """Return a wrong answer that a learner could give to a field without a number."""
    if kind == "text":
        return "?!"
    if kind == "match":
        names, places = zip(*expected["pairs"].items(), strict=True)
        return dict(zip(names, (*places[1:], places[0]), strict=True))
    if kind == "order":
        moved = [*expected["order"][1:], expected["order"][0]]
        # The order offered is not an answer: something has to move.
        offered = [item["id"] for item in expected["items"]]
        return moved if moved != offered else moved[::-1]
    if kind == "reconcile":
        return expected["groups"][:1]
    if kind == "balanced_table":
        rows = [{"key": row["key"], row["side"]: row["amount"]} for row in expected["solutions"][0]]
        # Another key of the same family, then one amount too high.
        return [rows[0], {**rows[1], "key": "202"}, {**rows[2], "right": "99"}, *rows[3:]]
    explained = sorted(expected["messages"])
    others = [item["id"] for item in expected["items"] if item["id"] not in expected["right"]]
    return [(explained or others)[0]]


def build() -> dict[str, Any]:
    """Return every view of every exercise, in both languages."""
    fixture: dict[str, Any] = {}
    records = [json.loads(line) for line in SOURCE.read_text(encoding="utf-8").splitlines()]
    tables = {item["id"]: item["payload"] for item in records if item["kind"] == "reference_table"}
    for record in records:
        if record["kind"] != "exercise":
            continue
        model = parse_model(record["payload"]["model"])
        for language, title in record["payload"]["title"].items():
            example, draw = (
                draw_exercise(model, seed=seed, exercise_id=record["id"], language=language)
                for seed in (EXAMPLE_SEED, QUESTION_SEED)
            )
            right = {
                item.field_id: item.right_answer(draw.expected[item.field_id])
                for item in model.fields
            }
            wrong = dict(right)
            if draw.mistakes:
                mistake = draw.mistakes[0]
                wrong[mistake["field"]] = mistake["value"]
            for item in model.fields:
                if item.type_name != "number":
                    wrong[item.field_id] = _slip(draw.expected[item.field_id], item.type_name)
            fixture.setdefault(record["id"], {})[language] = {
                "example": solved_view(
                    example, example.answers_shown(model), draw_id="draw-example", title=title
                ),
                "question": question_view(draw, draw_id="draw-question", title=title),
                "hinted": question_view(draw, draw_id="draw-question", title=title, hints_used=1),
                "references": {
                    name: localized_reference(tables[name], language, model.default_language)
                    for name in model.reference_keys
                },
                "right": right,
                "wrong": wrong,
                "correct": _correction(model, draw, title, right),
                "mistaken": _correction(model, draw, title, wrong),
                "unknown": _correction(model, draw, title, {}),
            }
    return fixture


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail when the file is out of date")
    check = parser.parse_args().check
    text = json.dumps(build(), ensure_ascii=False, indent=1, sort_keys=True) + "\n"
    if check:
        if TARGET.read_text(encoding="utf-8") != text:
            print(f"{TARGET.relative_to(ROOT)} is out of date: run this script again")
            return 1
        return 0
    TARGET.write_text(text, encoding="utf-8", newline="\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
