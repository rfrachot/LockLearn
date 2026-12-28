"""Write what the panel receives for the demonstration cases and exam, for the browser tests.

The real service draws, keeps and corrects. Only its database is replaced.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
from collections.abc import Mapping, Sequence
from dataclasses import asdict
from datetime import date, datetime
from pathlib import Path
from types import SimpleNamespace
from typing import Any, cast

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from custom_components.locklearn.core.cases import CaseService  # noqa: E402
from custom_components.locklearn.core.exam_papers import ExamPaperService  # noqa: E402
from custom_components.locklearn.core.exercise_sessions import localized_reference  # noqa: E402
from custom_components.locklearn.storage.cases import AttemptRecord, QuestionResult  # noqa: E402
from custom_components.locklearn.storage.exam_papers import (  # noqa: E402
    ExamPapersRepository,
    PaperAttemptRecord,
)
from custom_components.locklearn.storage.lessons import LessonScope  # noqa: E402

SOURCE = ROOT / "datasets" / "src" / "exercise_demo" / "pack.jsonl"
TARGET = ROOT / "frontend" / "e2e" / "case-data.json"
PAPER_TARGET = ROOT / "frontend" / "e2e" / "paper-data.json"
NOW = "2026-12-28T09:00:00+00:00"
SEEDS = {"each": "03" * 16, "end": "04" * 16}
_APART = {"key", "points", "skill"}


class _Repository:
    """Some cases and their attempts, in memory."""

    def __init__(self, records: list[dict[str, Any]], language: str) -> None:
        self._records = {record["id"]: record for record in records}
        self._language = language
        self.attempts: dict[str, dict[str, Any]] = {}

    async def async_scope(self, track_id: str) -> LessonScope:
        return LessonScope(
            "profile-e2e", track_id, self._language, "pack", "pack", date(2026, 12, 28)
        )

    async def async_list(self, scope: LessonScope) -> list[dict[str, Any]]:
        return [
            {
                "case_study_id": case_id,
                "title_json": json.dumps(record["payload"]["title"]),
                "question_count": len(record["payload"]["questions"]),
                "max_points": sum(float(item["points"]) for item in record["payload"]["questions"]),
                "validity": None,
                "open": None,
                "last": None,
            }
            for case_id, record in self._records.items()
        ]

    async def async_source(
        self, case_study_id: str, pack_version_id: str | None = None
    ) -> dict[str, Any]:
        payload = self._records[case_study_id]["payload"]
        return {
            "title": payload["title"],
            "document": json.dumps({"format": 1, **payload["model"]}),
            "questions": [
                [
                    item["key"],
                    item["points"],
                    json.dumps(
                        {name: value for name, value in item.items() if name not in _APART}
                        | {
                            "skills": {
                                name: item["skill"] for name in ("en", "fr") if "skill" in item
                            }
                        }
                    ),
                ]
                for item in payload["questions"]
            ],
        }

    async def async_recent_fingerprints(self, **_: Any) -> frozenset[str]:
        return frozenset()

    async def async_open_attempt(self, track_id: str, case_study_id: str) -> None:
        return None

    async def async_create(self, attempt: AttemptRecord) -> None:
        self.attempts[attempt.attempt_id] = {
            **asdict(attempt),
            "status": "open",
            "points": None,
            "started_at_utc": NOW,
            "finished_at_utc": None,
            "answers": [
                {
                    "question_key": key,
                    "status": "open",
                    "draft": {},
                    "hints_used": 0,
                    "grading": None,
                    "points": None,
                    "review_event_id": None,
                    "saved_at_utc": None,
                    "answered_at_utc": None,
                }
                for key in attempt.question_keys
            ],
        }

    async def async_get(self, attempt_id: str) -> dict[str, Any]:
        return self.attempts[attempt_id]

    def _answer(self, attempt_id: str, key: str) -> dict[str, Any]:
        rows = self.attempts[attempt_id]["answers"]
        return next(row for row in rows if row["question_key"] == key)

    async def async_save_draft(
        self, attempt_id: str, question_key: str, answers: Mapping[str, Any]
    ) -> str:
        self._answer(attempt_id, question_key).update(draft=dict(answers), saved_at_utc=NOW)
        return NOW

    async def async_reveal_hint(self, attempt_id: str, question_key: str, count: int) -> None:
        self._answer(attempt_id, question_key)["hints_used"] = 1

    async def async_complete(self, attempt_id: str, results: Sequence[QuestionResult]) -> None:
        for result in results:
            self._answer(attempt_id, result.question_key).update(
                status="answered",
                draft=dict(result.answers),
                grading=dict(result.grading),
                points=result.points,
                review_event_id=None if result.event is None else "review",
                answered_at_utc=NOW,
            )
        attempt = self.attempts[attempt_id]
        if all(row["status"] == "answered" for row in attempt["answers"]):
            total = round(sum(row["points"] for row in attempt["answers"]), 2)
            attempt.update(status="finished", points=total, finished_at_utc=NOW)

    async def async_skills(
        self, *, learning_item_ids: Sequence[str], **_: Any
    ) -> dict[str, dict[str, Any]]:
        # Only the discount was learned before, and its review is due.
        return {name: {"due": name == "discount"} for name in learning_item_ids}


class _Papers:
    """One paper and its attempts, in memory."""

    title_of = staticmethod(ExamPapersRepository.title_of)

    def __init__(self, record: dict[str, Any], cases: _Repository, language: str) -> None:
        self._record = record
        self._cases = cases
        self.async_scope = cases.async_scope
        self.attempts: dict[str, dict[str, Any]] = {}

    async def async_paper(
        self, exam_paper_id: str, pack_version_id: str | None = None
    ) -> dict[str, Any]:
        payload = self._record["payload"]
        return {
            "title_json": json.dumps(payload["title"]),
            "duration_minutes": payload["minutes"],
            "document_json": json.dumps(
                {"format": 1, "cases": payload["cases"], "scale": payload["scale"]}
            ),
        }

    async def async_list(self, scope: LessonScope) -> list[dict[str, Any]]:
        questions = [
            item
            for case_id in self._record["payload"]["cases"]
            for item in self._cases._records[case_id]["payload"]["questions"]
        ]
        return [
            {
                "exam_paper_id": self._record["id"],
                **await self.async_paper(self._record["id"]),
                "validity": None,
                "question_count": len(questions),
                "max_points": sum(float(item["points"]) for item in questions),
                "attempts": list(self.attempts.values()),
            }
        ]

    async def async_open_attempt(self, track_id: str, exam_paper_id: str) -> None:
        return None

    async def async_create(
        self, attempt: PaperAttemptRecord, parts: Sequence[AttemptRecord]
    ) -> None:
        for part in parts:
            await self._cases.async_create(part)
        self.attempts[attempt.attempt_id] = {
            **asdict(attempt),
            "status": "open",
            "end_reason": None,
            "points": None,
            "finished_at_utc": None,
            "parts": [part.attempt_id for part in parts],
        }

    async def async_get(self, attempt_id: str) -> dict[str, Any]:
        return self.attempts[attempt_id]

    async def async_close(self, attempt_id: str, *, end_reason: str) -> None:
        row = self.attempts[attempt_id]
        points = sum(self._cases.attempts[part]["points"] for part in row["parts"])
        row.update(status="finished", end_reason=end_reason, points=points, finished_at_utc=NOW)


class _Lessons:
    """The titles of the sections that a question names."""

    def __init__(self, rows: list[dict[str, Any]], language: str) -> None:
        self._sections = {
            f"{row['id']}/{item['key']}": {
                "section_id": f"{row['id']}/{item['key']}",
                "title": item["title"][language],
                "lesson_title": row["payload"]["title"][language],
            }
            for row in rows
            if row["kind"] == "lesson"
            for item in row["payload"]["sections"]
        }

    async def async_sections_named(
        self, track_id: str, names: Sequence[str], item_id: str | None
    ) -> list[dict[str, Any]]:
        return [self._sections[name] for name in names]


class _Exercises:
    async def async_event(self, *_: Any, **__: Any) -> object:
        return object()

    def emit(self, *_: Any) -> None:
        return None


async def _views(rows: list[dict[str, Any]], language: str) -> dict[str, Any]:
    record = next(row for row in rows if row["kind"] == "case_study")
    repository = _Repository([record], language)
    seeds = {"value": SEEDS["each"]}
    service = CaseService(
        cast(Any, SimpleNamespace(repositories=SimpleNamespace(cases=repository))),
        cast(Any, _Exercises()),
        cast(Any, _Lessons(rows, language)),
        dataset_generation=lambda: "e2e",
        seeds=lambda: seeds["value"],
    )

    async def start(mode: str) -> dict[str, Any]:
        seeds["value"] = SEEDS[mode]
        return await service.async_start(
            profile_id="profile-e2e", track_id="track-ja", case_id=record["id"], correction=mode
        )

    async def right(attempt_id: str) -> dict[str, dict[str, Any]]:
        attempt = await service._load(attempt_id)
        model = attempt.case.model
        return {
            question.key: {
                name: model.field(name).right_answer(attempt.draw.expected[name])
                for name in question.field_ids
            }
            for question in attempt.case.questions
        }

    first = await start("each")
    each = first["attempt_id"]
    answers = await right(each)
    # One wrong line of the bill, then nothing for the last question.
    given = {**answers, "bill": {**answers["bill"], "net": "1"}, "delivery": {}}
    unread = await service.async_answer(each, "boards", {"boards": "many"}, language="en")
    steps = {}
    hinted = await service.async_hint(each, "bill")
    for key in answers:
        reply = await service.async_answer(each, key, given[key], language="en")
        steps[key] = reply["case"]
    together = await start("end")
    end = together["attempt_id"]
    right_end = await right(end)
    for key, value in right_end.items():
        await service.async_save(end, key, value)
    finished_end = (await service.async_finish(end, language="en"))["case"]
    table = next(row for row in rows if row["kind"] == "reference_table")
    views = {
        "list": await service.async_list("track-ja"),
        "start": first,
        "unread": unread,
        "hinted": hinted,
        "second": steps["boards"],
        "steps": steps,
        "finished": steps["delivery"],
        "given": given,
        "start_end": together,
        "finished_end": finished_end,
        "right_end": right_end,
        "reference": localized_reference(table["payload"], language, "en"),
    }
    text = json.dumps(views, ensure_ascii=False)
    fixed: dict[str, Any] = json.loads(text.replace(each, "attempt-1").replace(end, "attempt-2"))
    return fixed


async def _exam_views(rows: list[dict[str, Any]], language: str) -> dict[str, Any]:
    cases = _Repository([row for row in rows if row["kind"] == "case_study"], language)
    papers = _Papers(next(row for row in rows if row["kind"] == "exam_paper"), cases, language)
    storage = cast(
        Any,
        SimpleNamespace(
            repositories=SimpleNamespace(cases=cases, exam_papers=papers),
            now=lambda: datetime.fromisoformat(NOW),
        ),
    )
    service = CaseService(
        storage,
        cast(Any, _Exercises()),
        cast(Any, _Lessons(rows, language)),
        dataset_generation=lambda: "e2e",
        seeds=lambda: SEEDS["each"],
    )
    exams = ExamPaperService(storage, service)
    listed = await exams.async_list("track-ja")
    start = await exams.async_start(
        profile_id="profile-e2e",
        track_id="track-ja",
        exam_paper_id="workshop-test",
        labels=True,
        language="en",
    )
    exam_id = start["attempt_id"]
    given: list[dict[str, Any]] = []
    for part in papers.attempts[exam_id]["parts"]:
        attempt = await service._load(part)
        model = attempt.case.model
        given.append(
            {
                question.key: {
                    name: model.field(name).right_answer(attempt.draw.expected[name])
                    for name in question.field_ids
                }
                for question in attempt.case.questions
            }
        )
    # Something to look at again: one wrong number, two questions left.
    given[0]["bill"]["net"] = "1"
    given[0]["delivery"] = {}
    given[1]["result"] = {}
    await exams.async_save(exam_id, 1, "visitors", {"visitors": "many"})
    unread = await exams.async_finish(exam_id)
    for index, answers in enumerate(given):
        for key, value in answers.items():
            await exams.async_save(exam_id, index, key, value)
    finished = (await exams.async_finish(exam_id))["exam"]
    table = next(row for row in rows if row["kind"] == "reference_table")
    text = json.dumps(
        {
            "list": listed,
            "start": start,
            "unread": unread,
            "given": given,
            "finished": finished,
            "listed_after": await exams.async_list("track-ja"),
            "reference": localized_reference(table["payload"], language, "en"),
        },
        ensure_ascii=False,
    ).replace(exam_id, "exam-1")
    for index, part in enumerate(papers.attempts[exam_id]["parts"]):
        text = text.replace(part, f"part-{index + 1}")
    fixed: dict[str, Any] = json.loads(text)
    return fixed


def build_papers() -> dict[str, Any]:
    """Return the answers of the exam commands, in both languages."""
    rows = [json.loads(line) for line in SOURCE.read_text(encoding="utf-8").splitlines()]
    return {language: asyncio.run(_exam_views(rows, language)) for language in ("en", "fr")}


def build() -> dict[str, Any]:
    """Return the answers of the case commands, in both languages."""
    rows = [json.loads(line) for line in SOURCE.read_text(encoding="utf-8").splitlines()]
    return {language: asyncio.run(_views(rows, language)) for language in ("en", "fr")}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail when the file is out of date")
    check = parser.parse_args().check
    late = 0
    for target, make in ((TARGET, build), (PAPER_TARGET, build_papers)):
        text = json.dumps(make(), ensure_ascii=False, indent=1, sort_keys=True) + "\n"
        if not check:
            target.write_text(text, encoding="utf-8", newline="\n")
        elif target.read_text(encoding="utf-8") != text:
            print(f"{target.relative_to(ROOT)} is out of date: run this script again")
            late = 1
    return late


if __name__ == "__main__":
    raise SystemExit(main())
