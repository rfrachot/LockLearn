"""Prepare the draws of generated exercises and what the panel may see of them."""

from __future__ import annotations

from collections import OrderedDict
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any
from uuid import uuid4

from ..storage.database import SQLiteStorage
from ..storage.exercise_draws import DrawRecord
from .exercises import (
    GENERATOR_VERSION,
    DrawError,
    ExerciseDraw,
    ExerciseModel,
    ExerciseModelError,
    draw_exercise,
    new_seed,
    parse_model_json,
)
from .exercises.draw import draw_document

EXERCISE_CONTENT_TYPE = "exercise"
RECENT_DRAWS = 5
FRESH_DRAW_TRIES = 20
_CACHED_MODELS = 64


class ExerciseError(ValueError):
    """Raised when an exercise cannot be asked, answered or shown."""


@dataclass(frozen=True, slots=True)
class LoadedExercise:
    """One exercise of the installed catalog."""

    model: ExerciseModel
    sha256: str
    language: str
    title: str


@dataclass(frozen=True, slots=True)
class PreparedDraw:
    """A draw to store, and the only part of it that travels to the panel."""

    record: DrawRecord
    view: dict[str, Any]


def question_view(
    draw: ExerciseDraw, *, draw_id: str, title: str, hints_used: int = 0
) -> dict[str, Any]:
    """Return a question without its answers, its values or its seed."""
    return {
        "draw_id": draw_id,
        "kind": "question",
        "title": title,
        "language": draw.language,
        "statement": draw.statement,
        "fields": draw.fields,
        "hint_count": len(draw.hints),
        "hints": draw.hints[:hints_used],
    }


def solved_view(
    draw: ExerciseDraw,
    model_answers: dict[str, Any],
    *,
    draw_id: str,
    title: str,
    hints_used: int = 0,
) -> dict[str, Any]:
    """Return a whole exercise with its answers: a worked example, or an old question."""
    return {
        **question_view(draw, draw_id=draw_id, title=title, hints_used=hints_used),
        "kind": "example",
        "answers": model_answers,
        "solution": draw.solution,
    }


def fresh_draw(
    model: ExerciseModel,
    *,
    exercise_id: str,
    language: str,
    seeds: Callable[[], str],
    recent: frozenset[str],
) -> ExerciseDraw:
    """Draw values that were not shown lately."""
    draw: ExerciseDraw | None = None
    for _attempt in range(FRESH_DRAW_TRIES):
        try:
            draw = draw_exercise(model, seed=seeds(), exercise_id=exercise_id, language=language)
        except DrawError:
            continue
        if draw.fingerprint not in recent:
            return draw
    if draw is None:
        raise ExerciseError("this exercise gives no valid values")
    # A model with few combinations has to show one of them again.
    return draw


class ExerciseDrawService:
    """Read models, draw values never seen lately, and build the views."""

    def __init__(
        self,
        storage: SQLiteStorage,
        *,
        dataset_generation: Callable[[], str],
        seeds: Callable[[], str] = new_seed,
    ) -> None:
        self._storage = storage
        self._dataset_generation = dataset_generation
        self._seeds = seeds
        # The exact text of a document names it, so that an entry is never out of date.
        self._models: OrderedDict[str, ExerciseModel] = OrderedDict()

    async def async_load(self, learning_item_id: str) -> LoadedExercise:
        """Return one exercise of the active catalog."""
        row = await self._storage.repositories.exercise_draws.async_model(learning_item_id)
        if row is None:
            raise ExerciseError("this exercise is not installed")
        sha256 = str(row["sha256"])
        model = self._models.get(sha256)
        if model is None:
            try:
                model = parse_model_json(str(row["document"]))
            except ExerciseModelError as err:
                raise ExerciseError("this exercise cannot be read") from err
            self._models[sha256] = model
            if len(self._models) > _CACHED_MODELS:
                self._models.popitem(last=False)
        else:
            self._models.move_to_end(sha256)
        return LoadedExercise(model, sha256, str(row["language"]), str(row["title"]))

    async def async_prepare(
        self,
        *,
        profile_id: str,
        track_id: str,
        card_key: str,
        learning_item_id: str,
        example: bool,
        avoid: frozenset[str] = frozenset(),
    ) -> PreparedDraw:
        """Draw an exercise, avoiding the values this card showed lately."""
        exercise = await self.async_load(learning_item_id)
        recent = avoid | await self._storage.repositories.exercise_draws.async_recent_fingerprints(
            profile_id=profile_id, card_key=card_key, limit=RECENT_DRAWS
        )
        draw = fresh_draw(
            exercise.model,
            exercise_id=learning_item_id,
            language=exercise.language,
            seeds=self._seeds,
            recent=recent,
        )
        draw_id = uuid4().hex
        record = DrawRecord(
            draw_id=draw_id,
            profile_id=profile_id,
            track_id=track_id,
            card_key=card_key,
            learning_item_id=learning_item_id,
            purpose="example" if example else "question",
            generator_version=GENERATOR_VERSION,
            model_version=exercise.model.model_version,
            model_sha256=exercise.sha256,
            dataset_generation=self._dataset_generation(),
            seed=draw.seed,
            fingerprint=draw.fingerprint,
            document_json=draw_document(draw),
        )
        view = (
            solved_view(
                draw, draw.answers_shown(exercise.model), draw_id=draw_id, title=exercise.title
            )
            if example
            else question_view(draw, draw_id=draw_id, title=exercise.title)
        )
        return PreparedDraw(record, view)
