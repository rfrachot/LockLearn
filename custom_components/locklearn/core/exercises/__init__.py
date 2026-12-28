"""Generated exercises: a declarative model, a draw, a correction (ADR-0071, ADR-0072).

The model comes from a Pack and is data only. Nothing here knows the subject taught,
reads a database or calls Home Assistant.
"""

from .checks import CheckReport, ExerciseCheckError, check_model
from .draw import GENERATOR_VERSION, DrawError, ExerciseDraw, draw_exercise, new_seed
from .grading import ExerciseGrade, FieldGrade, Verdict, grade_exercise
from .model import (
    EXERCISE_DOCUMENT_FORMAT,
    ExerciseModel,
    ExerciseModelError,
    document_sha256,
    parse_model,
    parse_model_json,
)

__all__ = [
    "EXERCISE_DOCUMENT_FORMAT",
    "GENERATOR_VERSION",
    "CheckReport",
    "DrawError",
    "ExerciseCheckError",
    "ExerciseDraw",
    "ExerciseGrade",
    "ExerciseModel",
    "ExerciseModelError",
    "FieldGrade",
    "Verdict",
    "check_model",
    "document_sha256",
    "draw_exercise",
    "grade_exercise",
    "new_seed",
    "parse_model",
    "parse_model_json",
]
