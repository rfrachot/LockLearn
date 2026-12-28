"""Work through a case study: one draw, several questions, one correction (ADR-0073)."""

from __future__ import annotations

import json
from collections import OrderedDict
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from datetime import date
from decimal import ROUND_HALF_UP, Decimal
from typing import Any
from uuid import uuid4

from ..storage.cases import AttemptRecord, QuestionResult, StaleCaseError
from ..storage.database import SQLiteStorage
from ..storage.lessons import LessonScope
from .exercise_draws import RECENT_DRAWS, ExerciseError, fresh_draw, question_view, solved_view
from .exercise_sessions import (
    MAX_ANSWER_CHARS,
    ExerciseSessionService,
    grading_view,
    localized_reference,
)
from .exercises import (
    GENERATOR_VERSION,
    DrawError,
    ExerciseDraw,
    ExerciseModelError,
    Verdict,
    draw_exercise,
    new_seed,
)
from .exercises.balanced_field import BalancedTableField
from .exercises.blocks import BlockView
from .exercises.cases import (
    CaseModel,
    CaseQuestion,
    StoredQuestion,
    grade_question,
    parse_case,
    part_of_draw,
)
from .exercises.draw import draw_document, load_draw
from .exercises.fields import FieldStatus
from .exercises.grading import ExerciseGrade
from .lesson_documents import Validity
from .lessons import LessonService

_CACHED_CASES = 16
CORRECTIONS = ("each", "end")


@dataclass(frozen=True, slots=True)
class LoadedAttempt:
    """One attempt with everything needed to show and grade it."""

    row: dict[str, Any]
    case: CaseModel
    draw: ExerciseDraw
    title: Mapping[str, str]

    @property
    def view(self) -> BlockView:
        return BlockView(self.draw.language, self.case.model.default_language)

    def answer(self, key: str) -> dict[str, Any]:
        for item in self.row["answers"]:
            if item["question_key"] == key:
                found: dict[str, Any] = item
                return found
        raise ExerciseError("unknown question")

    @property
    def open_keys(self) -> list[str]:
        return [item["question_key"] for item in self.row["answers"] if item["status"] == "open"]

    @property
    def corrected(self) -> list[str]:
        """Questions whose right answers were shown while the case goes on."""
        if self.row["correction"] != "each":
            return []
        return [
            item["question_key"] for item in self.row["answers"] if item["status"] == "answered"
        ]

    @property
    def counted(self) -> set[str]:
        """Skills whose card already moved during this attempt."""
        return {
            str(self.case.question(item["question_key"]).skills.get(self.draw.language))
            for item in self.row["answers"]
            if item["review_event_id"] is not None
        }

    @property
    def written(self) -> dict[str, Any]:
        """Everything typed so far, whatever the question."""
        return {
            name: value for item in self.row["answers"] for name, value in item["draft"].items()
        }


def points_of(question: CaseQuestion, score: Decimal) -> float:
    """Return the points of an answer, to the hundredth."""
    return float((question.points * score).quantize(Decimal("0.01"), ROUND_HALF_UP))


class CaseService:
    """List, start, save, grade and replay case studies."""

    def __init__(
        self,
        storage: SQLiteStorage,
        exercises: ExerciseSessionService,
        lessons: LessonService,
        *,
        dataset_generation: Callable[[], str],
        seeds: Callable[[], str] = new_seed,
    ) -> None:
        self._storage = storage
        self._repository = storage.repositories.cases
        self._exercises = exercises
        self._lessons = lessons
        self._dataset_generation = dataset_generation
        self._seeds = seeds
        self._cases: OrderedDict[str, CaseModel] = OrderedDict()

    # --- lists ----------------------------------------------------------------

    async def _scope(self, track_id: str) -> LessonScope:
        scope = await self._repository.async_scope(track_id)
        if scope is None:
            raise ExerciseError("the Track has no Pack")
        return scope

    async def async_has_cases(self, track_id: str) -> bool:
        """Tell whether the screen of cases has something to show for a Track."""
        scope = await self._repository.async_scope(track_id)
        return scope is not None and scope.pack_version_id is not None

    async def async_list(self, track_id: str) -> dict[str, Any]:
        """Return the cases to work on, with the attempt under way and the last result."""
        scope = await self._scope(track_id)
        rows = await self._repository.async_list(scope)

        def name(row: Mapping[str, Any]) -> str:
            raw = row["title_json"]
            texts = json.loads(str(raw))
            return BlockView(scope.language, next(iter(texts))).text(texts)

        titles = {row["case_study_id"]: name(row) for row in rows}
        cases, ended = [], []
        for row in rows:
            validity: Validity | None = row["validity"]
            period = None if validity is None else validity.view(scope.today)
            if validity is not None and _is_retired(validity, scope.today) and row["open"] is None:
                ended.append(
                    {
                        "title": titles[row["case_study_id"]],
                        "validity": period,
                        "replacement": titles.get(str(validity.replacement_id)),
                    }
                )
                continue
            cases.append(
                {
                    "case_id": row["case_study_id"],
                    "title": titles[row["case_study_id"]],
                    "question_count": int(row["question_count"]),
                    "max_points": float(row["max_points"]),
                    "validity": period,
                    "open": row["open"],
                    "last": row["last"],
                }
            )
        return {"track_id": track_id, "language": scope.language, "cases": cases, "ended": ended}

    # --- one attempt ----------------------------------------------------------

    def _parsed(self, source: Mapping[str, Any]) -> CaseModel:
        questions = [StoredQuestion(*item) for item in source["questions"]]
        name = json.dumps([source["document"], source["questions"]])
        case = self._cases.get(name)
        if case is None:
            try:
                case = parse_case(str(source["document"]), questions)
            except ExerciseModelError as err:
                raise ExerciseError("this case cannot be read") from err
            self._cases[name] = case
            if len(self._cases) > _CACHED_CASES:
                self._cases.popitem(last=False)
        else:
            self._cases.move_to_end(name)
        return case

    async def async_start(
        self,
        *,
        profile_id: str,
        track_id: str,
        case_id: str,
        correction: str,
        restart: bool = False,
    ) -> dict[str, Any]:
        """Return the attempt under way, or a new one with values not seen lately."""
        if correction not in CORRECTIONS:
            raise ExerciseError("unknown correction mode")
        if not restart:
            current = await self._repository.async_open_attempt(track_id, case_id)
            if current is not None:
                return await self.async_state(current)
        attempt = await self.async_draw(
            profile_id=profile_id, track_id=track_id, case_id=case_id, correction=correction
        )
        await self._repository.async_create(attempt)
        return await self.async_state(attempt.attempt_id)

    async def async_draw(
        self, *, profile_id: str, track_id: str, case_id: str, correction: str
    ) -> AttemptRecord:
        """Prepare an attempt with values not seen lately. Nothing is stored yet."""
        scope = await self._scope(track_id)
        source = await self._repository.async_source(case_id, scope.pack_version_id or "")
        if source is None:
            raise ExerciseError("this case is not installed")
        case = self._parsed(source)
        language = scope.language or case.model.default_language
        draw = fresh_draw(
            case.model,
            exercise_id=case_id,
            language=language,
            seeds=self._seeds,
            recent=await self._repository.async_recent_fingerprints(
                profile_id=profile_id, case_study_id=case_id, limit=RECENT_DRAWS
            ),
        )
        return AttemptRecord(
            attempt_id=uuid4().hex,
            profile_id=profile_id,
            track_id=track_id,
            case_study_id=case_id,
            correction=correction,
            generator_version=GENERATOR_VERSION,
            model_version=case.model.model_version,
            model_sha256=case.sha256,
            dataset_generation=self._dataset_generation(),
            language=language,
            seed=draw.seed,
            fingerprint=draw.fingerprint,
            document_json=json.dumps(
                {"draw": json.loads(draw_document(draw)), "source": source},
                ensure_ascii=False,
                separators=(",", ":"),
            ),
            max_points=float(case.max_points),
            question_keys=tuple(item.key for item in case.questions),
        )

    async def async_owner(self, attempt_id: str) -> str | None:
        """Return the Profile of an attempt, for the access check.

        A part of an exam under way does not exist here: these commands correct and help.
        """
        row = await self._repository.async_get(attempt_id)
        return None if row is None or row["exam_open"] else str(row["profile_id"])

    async def _load(self, attempt_id: str) -> LoadedAttempt:
        row = await self._repository.async_get(attempt_id)
        if row is None:
            raise ExerciseError("this case is unknown")
        document = json.loads(str(row["document_json"]))
        if "source" in document:
            source = document["source"]
            draw = load_draw(str(row["seed"]), json.dumps(document["draw"]))
            return LoadedAttempt(row, self._parsed(source), draw, source["title"])
        # Imported from an export, which has the seed but no text of the Pack.
        source = await self._repository.async_source(str(row["case_study_id"]))
        case = None if source is None else self._parsed(source)
        if (
            source is None
            or case is None
            or case.sha256 != row["model_sha256"]
            or row["generator_version"] != GENERATOR_VERSION
        ):
            raise ExerciseError("this case changed since it was answered")
        try:
            draw = draw_exercise(
                case.model,
                seed=str(row["seed"]),
                exercise_id=str(row["case_study_id"]),
                language=str(row["language"]),
            )
        except DrawError as err:
            raise ExerciseError("this case cannot be computed again") from err
        return LoadedAttempt(row, case, draw, source["title"])

    async def async_state(self, attempt_id: str) -> dict[str, Any]:
        """Return a case as the panel may see it: nothing expected before its correction."""
        attempt = await self._load(attempt_id)
        row, case, draw = attempt.row, attempt.case, attempt.draw
        skills = await self._skills(attempt)
        text = attempt.view.text
        questions = []
        counted = attempt.counted
        for question in case.questions:
            answer = attempt.answer(question.key)
            item_id = question.skills.get(draw.language)
            answered = answer["status"] == "answered"
            if answered:
                counts = answer["review_event_id"] is not None
            else:
                counts = item_id not in counted and bool(skills.get(str(item_id), {}).get("due"))
                if counts:
                    counted.add(str(item_id))
            questions.append(
                {
                    "key": question.key,
                    "max_points": float(question.points),
                    "points": answer["points"],
                    "status": answer["status"],
                    "counts": counts,
                    "draft": answer["draft"],
                    "saved_at_utc": answer["saved_at_utc"],
                    "exercise": self._question_view(attempt, question, answer, text),
                    "sections": (
                        await self._lessons.async_sections_named(
                            str(row["track_id"]), question.links, item_id
                        )
                        if answered
                        else []
                    ),
                }
            )
        return {
            "attempt_id": attempt_id,
            "profile_id": row["profile_id"],
            "track_id": row["track_id"],
            "case_id": row["case_study_id"],
            "title": text(attempt.title),
            "language": draw.language,
            "status": row["status"],
            "correction": row["correction"],
            "started_at_utc": row["started_at_utc"],
            "finished_at_utc": row["finished_at_utc"],
            "points": row["points"],
            "max_points": row["max_points"],
            "statement": case.intro.of(draw.statement),
            "documents": [
                {
                    "key": item.key,
                    "title": text(item.title),
                    "annex": item.annex,
                    "blocks": item.blocks.of(draw.statement),
                }
                for item in case.documents
            ],
            "questions": questions,
            "current": next(iter(attempt.open_keys), None) if row["status"] == "open" else None,
        }

    @staticmethod
    def _question_view(
        attempt: LoadedAttempt,
        question: CaseQuestion,
        answer: Mapping[str, Any],
        text: Callable[[Any], str],
    ) -> dict[str, Any]:
        part = part_of_draw(attempt.draw, question)
        # The panel shows a question of a case with the same element as an exercise.
        view_id = f"{attempt.row['attempt_id']}/{question.key}"
        title = text(question.title)
        hints_used = int(answer["hints_used"])
        if answer["status"] != "answered":
            return question_view(part, draw_id=view_id, title=title, hints_used=hints_used)
        model = attempt.case.model
        return {
            **solved_view(
                part,
                {
                    field_id: model.field(field_id).correction(part.expected[field_id])
                    for field_id in question.field_ids
                },
                draw_id=view_id,
                title=title,
                hints_used=hints_used,
            ),
            "kind": "correction",
            "hints_used": hints_used,
            "answered_at_utc": answer["answered_at_utc"],
            "grading": answer["grading"],
        }

    async def _skills(self, attempt: LoadedAttempt) -> dict[str, dict[str, Any]]:
        wanted = {
            item
            for question in attempt.case.questions
            if (item := question.skills.get(attempt.draw.language)) is not None
        }
        if not wanted or attempt.row["status"] != "open":
            return {}
        return await self._repository.async_skills(
            profile_id=str(attempt.row["profile_id"]),
            track_id=str(attempt.row["track_id"]),
            learning_item_ids=sorted(wanted),
        )

    # --- answers --------------------------------------------------------------

    @staticmethod
    def _own_answers(
        attempt: LoadedAttempt, question_key: str, answers: Mapping[str, Any]
    ) -> CaseQuestion:
        if len(json.dumps(dict(answers), ensure_ascii=False)) > MAX_ANSWER_CHARS:
            raise ExerciseError("the answer is too long")
        try:
            question = attempt.case.question(question_key)
        except ExerciseModelError as err:
            raise ExerciseError(str(err)) from err
        if set(answers) - set(question.field_ids):
            raise ExerciseError("the answer names an unknown field")
        return question

    async def async_save(
        self, attempt_id: str, question_key: str, answers: Mapping[str, Any]
    ) -> dict[str, Any]:
        """Keep what is being typed. Nothing is graded and nothing is said about it."""
        attempt = await self._load(attempt_id)
        self._own_answers(attempt, question_key, answers)
        return {
            "saved_at_utc": await self._repository.async_save_draft(
                attempt_id, question_key, answers
            )
        }

    async def async_hint(self, attempt_id: str, question_key: str) -> dict[str, Any]:
        """Reveal the next hint of a question."""
        attempt = await self._load(attempt_id)
        question = self._own_answers(attempt, question_key, {})
        count = question.hints.stop - question.hints.start
        if count > 0:
            await self._repository.async_reveal_hint(attempt_id, question_key, count)
        return await self.async_state(attempt_id)

    async def async_reference(self, attempt_id: str, field_id: str) -> dict[str, Any]:
        """Return the table where the keys of one field are looked up."""
        attempt = await self._load(attempt_id)
        for item in attempt.case.model.fields:
            if item.field_id == field_id and isinstance(item, BalancedTableField):
                table = await self._storage.repositories.exercise_draws.async_reference(
                    item.reference
                )
                if table is not None:
                    return localized_reference(
                        table, attempt.draw.language, attempt.case.model.default_language
                    )
        raise ExerciseError("this answer has no reference table")

    async def async_answer(
        self, attempt_id: str, question_key: str, answers: Mapping[str, Any], *, language: str
    ) -> dict[str, Any]:
        """Correct one question at once, in the order of the case."""
        attempt = await self._load(attempt_id)
        question = self._own_answers(attempt, question_key, answers)
        if attempt.row["correction"] != "each":
            raise ExerciseError("this case is corrected at its end")
        stored = attempt.answer(question_key)
        if stored["status"] == "answered":
            if stored["draft"] == dict(answers):
                # The first reply was lost: say the same thing again.
                return {"case": await self.async_state(attempt_id), "unrecognized": {}}
            raise StaleCaseError(attempt_id)
        if attempt.row["status"] != "open" or attempt.open_keys[0] != question_key:
            raise ExerciseError("answer the questions in their order")
        return await self._correct(attempt, {question.key: answers}, language=language)

    async def async_finish(
        self,
        attempt_id: str,
        *,
        language: str,
        accept_unreadable: bool = False,
    ) -> dict[str, Any]:
        """Correct everything that is still open, from what was saved."""
        attempt = await self._load(attempt_id)
        if attempt.row["status"] != "open":
            return {"case": await self.async_state(attempt_id), "unrecognized": {}}
        return await self._correct(
            attempt,
            {key: attempt.answer(key)["draft"] for key in attempt.open_keys},
            language=language,
            accept_unreadable=accept_unreadable,
        )

    async def async_unreadable(self, attempt_id: str, *, language: str) -> dict[str, list[str]]:
        """Return the fields that nobody could grade. Nothing is recorded."""
        attempt = await self._load(attempt_id)
        return _unread(
            self._grades(
                attempt,
                {key: attempt.answer(key)["draft"] for key in attempt.open_keys},
                language=language,
            )
        )

    @staticmethod
    def _grades(
        attempt: LoadedAttempt,
        answers: Mapping[str, Mapping[str, Any]],
        *,
        language: str,
        accept_unreadable: bool = False,
    ) -> dict[str, ExerciseGrade]:
        written = attempt.written
        for given in answers.values():
            written.update(given)
        for question_key in answers:
            for field_id in attempt.case.question(question_key).field_ids:
                if field_id not in answers[question_key]:
                    written.pop(field_id, None)
        return {
            key: grade_question(
                attempt.case,
                attempt.draw,
                attempt.case.question(key),
                written,
                language=language,
                corrected=attempt.corrected,
                accept_unreadable=accept_unreadable,
            )
            for key in answers
        }

    async def _correct(
        self,
        attempt: LoadedAttempt,
        answers: Mapping[str, Mapping[str, Any]],
        *,
        language: str,
        accept_unreadable: bool = False,
    ) -> dict[str, Any]:
        """Grade questions together. One that cannot be read stops everything."""
        attempt_id = str(attempt.row["attempt_id"])
        grades = self._grades(
            attempt, answers, language=language, accept_unreadable=accept_unreadable
        )
        if unread := _unread(grades):
            return {"case": await self.async_state(attempt_id), "unrecognized": unread}

        skills = await self._skills(attempt)
        results, events, used = [], [], attempt.counted
        for key, grade in grades.items():
            question = attempt.case.question(key)
            item_id = str(question.skills.get(attempt.draw.language))
            skill = skills.get(item_id)
            event = None
            # A card moves once in a case, and only if its review was due.
            if skill is not None and skill["due"] and item_id not in used:
                used.add(item_id)
                event = await self._exercises.async_event(
                    {name: value for name, value in skill.items() if name != "due"},
                    grade,
                    hint_used=int(attempt.answer(key)["hints_used"]) > 0,
                    written=any(
                        result.status is not FieldStatus.BLANK
                        and attempt.case.model.field(result.field_id).written
                        for result in grade.fields
                    ),
                )
                events.append(event)
            results.append(
                QuestionResult(
                    question_key=key,
                    answers=answers[key],
                    grading=grading_view(grade, language=language),
                    score=float(grade.score),
                    points=points_of(question, grade.score),
                    event=event,
                )
            )
        await self._repository.async_complete(attempt_id, results)
        for event in events:
            self._exercises.emit(event, None)
        return {"case": await self.async_state(attempt_id), "unrecognized": {}}


def _unread(grades: Mapping[str, ExerciseGrade]) -> dict[str, list[str]]:
    return {
        key: list(grade.unrecognized)
        for key, grade in grades.items()
        if grade.verdict is Verdict.UNRECOGNIZED
    }


def _is_retired(validity: Validity, today: date) -> bool:
    return validity.retired(today)
