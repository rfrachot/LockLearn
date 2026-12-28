"""Grade the fields of an exercise, follow an error, and conclude (ADR-0072)."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from decimal import Decimal
from enum import StrEnum
from typing import Any

from .draw import ExerciseDraw
from .expression import EvaluationError, Evaluator, references
from .fields import FieldBase, FieldStatus, Judgement, NumberField
from .model import ExerciseModel

PARTIAL_CREDIT_VERSION = 1
# First values, to adjust after real use. Changing one makes a new version.
KEEP_BOX_SCORE = Decimal("0.8")
RELEARN_SCORE = Decimal("0.5")


class Verdict(StrEnum):
    """What an exercise means for the review schedule."""

    SUCCESS = "success"
    HOLD = "hold"
    RELEARN = "relearn"
    FAILURE = "failure"
    IDK = "idk"
    UNRECOGNIZED = "unrecognized"

    @property
    def event_result(self) -> str:
        """Return the result written in the review event."""
        return {
            Verdict.SUCCESS: "correct",
            Verdict.HOLD: "partial",
            Verdict.RELEARN: "partial",
            Verdict.FAILURE: "wrong",
            Verdict.IDK: "idk",
            Verdict.UNRECOGNIZED: "unrecognized",
        }[self]


@dataclass(frozen=True, slots=True)
class FieldGrade:
    """Result of one field."""

    field_id: str
    status: FieldStatus
    earned: Decimal
    weight: Decimal
    given: Any = None
    message: str | None = None
    mistake_id: str | None = None
    details: Mapping[str, Any] | None = None

    def as_dict(self) -> dict[str, Any]:
        """Return the result as the panel receives it after the answer."""
        shown: dict[str, Any] = {
            "id": self.field_id,
            "status": self.status.value,
            "earned": float(self.earned),
            "weight": float(self.weight),
            "given": self.given,
            "message": self.message,
        }
        if self.details:
            shown["details"] = dict(self.details)
        return shown


@dataclass(frozen=True, slots=True)
class ExerciseGrade:
    """Result of a whole exercise."""

    fields: tuple[FieldGrade, ...]
    score: Decimal
    verdict: Verdict

    @property
    def unrecognized(self) -> tuple[str, ...]:
        """Return the fields to correct before anything is recorded."""
        return tuple(
            item.field_id for item in self.fields if item.status is FieldStatus.UNRECOGNIZED
        )


def grade_exercise(
    model: ExerciseModel,
    draw: ExerciseDraw,
    answers: Mapping[str, Any],
    *,
    language: str,
    follow_errors: bool = True,
    accept_unreadable: bool = False,
) -> ExerciseGrade:
    """Grade every field.

    ``follow_errors`` is off when the Pack changed since the draw: the stored answers are
    enough to grade, but the calculation cannot be run again. ``accept_unreadable`` is for
    an exam that ends by itself: an unreadable answer is then worth nothing.
    """
    judged: dict[str, Judgement] = {
        item.field_id: item.judge(
            draw.expected[item.field_id], answers.get(item.field_id), language=language
        )
        for item in model.fields
    }
    grades: list[FieldGrade] = []
    for index, item in enumerate(model.fields):
        judgement = judged[item.field_id]
        status, earned = judgement.status, judgement.earned
        message, mistake_id = judgement.message, None
        if status in {FieldStatus.WRONG, FieldStatus.PARTIAL, FieldStatus.KNOWN_MISTAKE}:
            if follow_errors and _is_carried(
                model,
                draw,
                item,
                model.fields[:index],
                judged,
                answer=answers.get(item.field_id),
                language=language,
            ):
                status, earned, message = FieldStatus.CARRIED, item.weight, None
            elif status is FieldStatus.WRONG:
                mistake = _known_mistake(draw, item, judgement)
                if mistake is not None:
                    status = FieldStatus.KNOWN_MISTAKE
                    message, mistake_id = str(mistake["message"]), str(mistake["id"])
        grades.append(
            FieldGrade(
                field_id=item.field_id,
                status=status,
                earned=earned,
                weight=item.weight,
                given=judgement.given,
                message=message,
                mistake_id=mistake_id,
                details=judgement.details,
            )
        )
    return conclude(model, grades, accept_unreadable=accept_unreadable)


def conclude(
    model: ExerciseModel, grades: list[FieldGrade], *, accept_unreadable: bool = False
) -> ExerciseGrade:
    """Give the score and the verdict of some fields of a model."""
    score = sum((grade.earned for grade in grades), Decimal(0)) / sum(
        (grade.weight for grade in grades), Decimal(0)
    )
    return ExerciseGrade(
        tuple(grades), score, _verdict(model, grades, score, accept_unreadable=accept_unreadable)
    )


def _verdict(
    model: ExerciseModel, grades: list[FieldGrade], score: Decimal, *, accept_unreadable: bool
) -> Verdict:
    if not accept_unreadable and any(grade.status is FieldStatus.UNRECOGNIZED for grade in grades):
        return Verdict.UNRECOGNIZED
    if all(grade.status is FieldStatus.BLANK for grade in grades):
        return Verdict.IDK
    return verdict_for(
        score,
        keys_right=all(
            grade.status in {FieldStatus.CORRECT, FieldStatus.CARRIED}
            for grade in grades
            if model.field(grade.field_id).key
        ),
    )


def verdict_for(score: Decimal, *, keys_right: bool) -> Verdict:
    """Apply the thresholds of ``partial_credit``, version 1."""
    if score >= 1:
        return Verdict.SUCCESS
    if score >= KEEP_BOX_SCORE and keys_right:
        return Verdict.HOLD
    return Verdict.RELEARN if score >= RELEARN_SCORE else Verdict.FAILURE


def _is_carried(
    model: ExerciseModel,
    draw: ExerciseDraw,
    item: FieldBase,
    earlier: tuple[FieldBase, ...],
    judged: Mapping[str, Judgement],
    *,
    answer: object,
    language: str,
) -> bool:
    """Tell whether the answer is right for someone who made the earlier errors."""
    formulas = item.formulas()
    if not formulas:
        return False
    # Results written by the learner, by the name of the step they stand for. An empty or
    # zero result carries nothing, otherwise zeros everywhere would earn points.
    replaced: dict[str, Decimal] = {}
    for other in earlier:
        judgement = judged[other.field_id]
        if (
            isinstance(other, NumberField)
            and judgement.status is FieldStatus.WRONG
            and set(other.formula) == {"ref"}
            and Decimal(judgement.given["value"]) != 0
        ):
            replaced[str(other.formula["ref"])] = Decimal(judgement.given["value"])
    if not replaced:
        return False
    names = {name for name, _expression in model.steps}
    evaluator = Evaluator(
        {name: value for name, value in draw.values.items() if name not in names},
        model.tables,
        model.languages,
    )
    touched = set(replaced)
    own = frozenset().union(*(references(formula) for formula in formulas))
    if isinstance(item, NumberField) and set(item.formula) == {"ref"} and own & set(replaced):
        return False
    try:
        for name, expression in model.steps:
            if name in replaced:
                evaluator.values[name] = replaced[name]
                continue
            evaluator.values[name] = evaluator.compute(expression)
            if references(expression) & touched:
                touched.add(name)
        if not own & touched:
            return False
        expected = item.carried(evaluator, draw.expected[item.field_id])
    except EvaluationError:
        return False
    if expected is None:
        return False
    return item.judge(expected, answer, language=language).status is FieldStatus.CORRECT


def _known_mistake(
    draw: ExerciseDraw, item: FieldBase, judgement: Judgement
) -> dict[str, Any] | None:
    if not isinstance(item, NumberField):
        return None
    given = Decimal(judgement.given["value"])
    for mistake in draw.mistakes:
        if (
            mistake["field"] == item.field_id
            and abs(given - Decimal(mistake["value"])) <= item.tolerance
        ):
            return mistake
    return None
