"""A case study: one draw shared by documents and several questions (ADR-0073).

The whole case is one exercise model for the engine: one calculation, one list of fields.
This module keeps which part of it belongs to which document and to which question.
"""

from __future__ import annotations

import json
from collections.abc import Iterable, Iterator, Mapping
from dataclasses import dataclass, replace
from decimal import Decimal
from typing import Any

from .draw import ExerciseDraw
from .expression import ExpressionError, parse_decimal, parse_text
from .grading import ExerciseGrade, conclude, grade_exercise
from .model import ExerciseModel, ExerciseModelError, ModelLimits, document_sha256, parse_model

CASE_DOCUMENT_FORMAT = 1
MAX_CASE_BYTES = 256 * 1024
MAX_DOCUMENTS = 20
MAX_QUESTIONS = 40
MAX_POINTS = Decimal(1000)
CASE_LIMITS = ModelLimits(
    variables=64,
    constraints=32,
    tables=16,
    steps=256,
    fields=256,
    mistakes=256,
    hints=128,
    links=0,
    nodes=8192,
)
_CALCULATION = {"variables", "situations", "constraints", "tables", "steps"}
_REQUIRED = {"format", "model_version", "languages", "default_language", "statement"}
_QUESTION_REQUIRED = {"title", "statement", "fields", "solution"}
_QUESTION_OPTIONAL = {"mistakes", "hints", "links", "skills"}


@dataclass(frozen=True, slots=True)
class Slice:
    """A run of blocks inside the common list."""

    start: int
    stop: int

    def of(self, blocks: list[Any]) -> list[Any]:
        return blocks[self.start : self.stop]


@dataclass(frozen=True, slots=True)
class CaseDocument:
    """A paper to consult: part of the case, or an annex kept beside the answers."""

    key: str
    title: Any
    annex: bool
    blocks: Slice


@dataclass(frozen=True, slots=True)
class CaseQuestion:
    """One question, and the skill it feeds in each language."""

    key: str
    title: Any
    points: Decimal
    statement: Slice
    hints: Slice
    solution: Slice
    field_ids: tuple[str, ...]
    links: tuple[str, ...]
    skills: Mapping[str, str]


@dataclass(frozen=True, slots=True)
class CaseModel:
    """One checked case."""

    model: ExerciseModel
    sha256: str
    intro: Slice
    documents: tuple[CaseDocument, ...]
    questions: tuple[CaseQuestion, ...]

    @property
    def max_points(self) -> Decimal:
        return sum((item.points for item in self.questions), Decimal(0))

    def question(self, key: str) -> CaseQuestion:
        """Return one question."""
        for item in self.questions:
            if item.key == key:
                return item
        raise ExerciseModelError(f"unknown question: {key}")


@dataclass(frozen=True, slots=True)
class StoredQuestion:
    """One question as the catalog keeps it."""

    key: str
    points: str
    document: str


def parse_case(document: str, questions: Iterable[StoredQuestion]) -> CaseModel:
    """Check a whole case: its common part and its questions."""
    stored = tuple(questions)
    whole = "\0".join(
        [document, *(f"{item.key}\0{item.points}\0{item.document}" for item in stored)]
    )
    if len(whole.encode("utf-8")) > MAX_CASE_BYTES:
        raise ExerciseModelError("the case is too large")
    try:
        common = json.loads(document)
        parts = [json.loads(item.document) for item in stored]
    except (ValueError, RecursionError) as err:
        raise ExerciseModelError("the case is not valid JSON") from err
    try:
        return _parse(common, parts, stored, document_sha256(whole))
    except ExpressionError as err:
        raise ExerciseModelError(str(err)) from err


def _parse(
    common: object, parts: list[Any], stored: tuple[StoredQuestion, ...], sha256: str
) -> CaseModel:
    if not isinstance(common, dict) or not (
        _REQUIRED <= set(common) <= _REQUIRED | _CALCULATION | {"documents"}
    ):
        raise ExerciseModelError(f"a case has {sorted(_REQUIRED)}, documents and a calculation")
    if common["format"] != CASE_DOCUMENT_FORMAT or isinstance(common["format"], bool):
        raise ExerciseModelError(f"unsupported case format: {common['format']!r}")
    if not 1 <= len(parts) <= MAX_QUESTIONS:
        raise ExerciseModelError(f"a case has 1 to {MAX_QUESTIONS} questions")
    raw_documents = common.get("documents", [])
    if not isinstance(raw_documents, list) or len(raw_documents) > MAX_DOCUMENTS:
        raise ExerciseModelError(f"a case has at most {MAX_DOCUMENTS} documents")
    if _placed([common["statement"], raw_documents]):
        raise ExerciseModelError("only a question has fields")

    statement: list[Any] = []
    hints: list[Any] = []
    solution: list[Any] = []
    fields: list[Any] = []
    mistakes: list[Any] = []

    def add(to: list[Any], blocks: object, where: str) -> Slice:
        if not isinstance(blocks, list):
            raise ExerciseModelError(f"{where} is a list of blocks")
        start = len(to)
        to.extend(blocks)
        return Slice(start, len(to))

    intro = add(statement, common["statement"], "statement")
    documents = []
    for index, raw in enumerate(raw_documents):
        where = f"documents[{index}]"
        if not isinstance(raw, dict) or not (
            {"key", "title", "blocks"} <= set(raw) <= {"key", "title", "blocks", "annex"}
        ):
            raise ExerciseModelError(f"{where}: a document has a key, a title and blocks")
        annex = raw.get("annex", False)
        if not isinstance(annex, bool) or not isinstance(raw["key"], str) or not raw["key"]:
            raise ExerciseModelError(f"{where}: annex is true or false, key is a name")
        documents.append(
            CaseDocument(raw["key"], raw["title"], annex, add(statement, raw["blocks"], where))
        )
    questions = []
    for raw, item in zip(parts, stored, strict=True):
        where = f"question {item.key}"
        if not isinstance(raw, dict) or not (
            _QUESTION_REQUIRED <= set(raw) <= _QUESTION_REQUIRED | _QUESTION_OPTIONAL
        ):
            raise ExerciseModelError(f"{where}: needs {sorted(_QUESTION_REQUIRED)}")
        own = raw["fields"]
        if (
            not isinstance(own, list)
            or not own
            or not all(
                isinstance(field, dict) and isinstance(field.get("id"), str) for field in own
            )
        ):
            raise ExerciseModelError(f"{where}: asks for at least one field")
        ids = tuple(str(field["id"]) for field in own)
        if not _placed(raw["statement"]) <= set(ids):
            raise ExerciseModelError(f"{where}: shows a field of another question")
        own_mistakes = raw.get("mistakes", [])
        if not isinstance(own_mistakes, list) or not all(
            isinstance(mistake, dict) and mistake.get("field") in ids for mistake in own_mistakes
        ):
            raise ExerciseModelError(f"{where}: a mistake names one of its fields")
        links = raw.get("links", [])
        if not isinstance(links, list) or not all(isinstance(link, str) for link in links):
            raise ExerciseModelError(f"{where}: links are ids of lesson sections")
        skills = raw.get("skills", {})
        if not isinstance(skills, dict) or not all(isinstance(v, str) for v in skills.values()):
            raise ExerciseModelError(f"{where}: skills give one item for each language")
        points = parse_decimal(item.points, where)
        if not 0 < points <= MAX_POINTS or points != round(points, 2):
            raise ExerciseModelError(f"{where}: points go from 0.01 to {MAX_POINTS}")
        fields.extend(own)
        mistakes.extend(own_mistakes)
        questions.append(
            CaseQuestion(
                key=item.key,
                title=raw["title"],
                points=points,
                statement=add(statement, raw["statement"], where),
                hints=add(hints, raw.get("hints", []), where),
                solution=add(solution, raw["solution"], where),
                field_ids=ids,
                links=tuple(links),
                skills=dict(skills),
            )
        )
    for name, keys in (
        ("documents", [item.key for item in documents]),
        ("questions", [item.key for item in questions]),
    ):
        if len(set(keys)) != len(keys):
            raise ExerciseModelError(f"two {name} have the same key")

    model = parse_model(
        {
            **{key: common[key] for key in _CALCULATION if key in common},
            "format": 1,
            "model_version": common["model_version"],
            "languages": common["languages"],
            "default_language": common["default_language"],
            "statement": statement,
            "fields": fields,
            "mistakes": mistakes,
            "hints": hints,
            "solution": solution,
        },
        limits=CASE_LIMITS,
    )
    for name, title in [
        *((item.key, item.title) for item in documents),
        *((item.key, item.title) for item in questions),
    ]:
        parse_text(title, f"title of {name}", model.languages)
    for question in questions:
        if set(question.skills) - set(model.languages):
            raise ExerciseModelError(f"question {question.key}: a skill in an unknown language")
    _check_order(model, questions)
    return CaseModel(model, sha256, intro, tuple(documents), tuple(questions))


def _check_order(model: ExerciseModel, questions: list[CaseQuestion]) -> None:
    """A correction comes before the next questions: it may not give their answers."""
    asked = [
        {
            str(formula["ref"])
            for field_id in question.field_ids
            for formula in model.field(field_id).expressions()
            if set(formula) == {"ref"}
        }
        for question in questions
    ]
    known: set[str] = set()
    for index, question in enumerate(questions):
        known |= asked[index]
        later = set().union(*asked[index + 1 :]) - known
        if early := _shown(question.solution.of(model.solution)) & later:
            raise ExerciseModelError(
                f"question {question.key}: its correction gives a later answer: {sorted(early)}"
            )


def _shown(raw: object) -> set[str]:
    """Return the names whose value a text shows. The blocks were checked before."""
    if isinstance(raw, dict):
        own = {str(raw["ref"])} if raw.get("type") == "value" else set()
        return own.union(*(_shown(item) for item in raw.values()))
    if isinstance(raw, list):
        return set().union(*(_shown(item) for item in raw))
    return set()


def _placed(raw: object, depth: int = 0) -> set[str]:
    """Return the fields shown inside sentences and tables."""
    if depth > 64:
        raise ExerciseModelError("the case is nested too deeply")
    found: set[str] = set()
    items: Iterator[Any] | list[Any] = []
    if isinstance(raw, dict):
        if raw.get("type") == "field":
            found.add(str(raw.get("id")))
        items = list(raw.values())
    elif isinstance(raw, list):
        items = raw
    for item in items:
        found |= _placed(item, depth + 1)
    return found


def grade_question(
    case: CaseModel,
    draw: ExerciseDraw,
    question: CaseQuestion,
    answers: Mapping[str, Any],
    *,
    language: str,
    corrected: Iterable[str] = (),
    follow_errors: bool = True,
    accept_unreadable: bool = False,
) -> ExerciseGrade:
    """Grade one question with what the learner wrote before it.

    ``answers`` holds the fields of every question. Those of ``corrected`` questions were
    shown to the learner since: the right values count from there on, and an old error
    excuses nothing.
    """
    shown = {
        field_id
        for key in corrected
        if key != question.key
        for field_id in case.question(key).field_ids
    }
    known = {field_id: value for field_id, value in answers.items() if field_id not in shown}
    grade = grade_exercise(case.model, draw, known, language=language, follow_errors=follow_errors)
    own = [item for item in grade.fields if item.field_id in question.field_ids]
    return conclude(case.model, own, accept_unreadable=accept_unreadable)


def part_of_draw(draw: ExerciseDraw, question: CaseQuestion) -> ExerciseDraw:
    """Return the draw as if the question were alone, to show it like an exercise."""
    return replace(
        draw,
        statement=question.statement.of(draw.statement),
        fields=[item for item in draw.fields if item["id"] in question.field_ids],
        hints=question.hints.of(draw.hints),
        solution=question.solution.of(draw.solution),
    )
