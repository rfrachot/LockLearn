"""Timed exams made of case studies. The server keeps the time (ADR-0073)."""

from __future__ import annotations

import asyncio
import json
import logging
from collections.abc import Callable, Mapping
from datetime import datetime, timedelta
from typing import Any
from uuid import uuid4

from ..storage.cases import StaleCaseError
from ..storage.database import SQLiteStorage
from ..storage.exam_papers import PaperAttemptRecord
from ..storage.lessons import LessonScope
from .cases import CaseService
from .exam_documents import ExamPaperError, parse_exam_paper
from .exercises.blocks import BlockView

_LOGGER = logging.getLogger(__name__)
# What was sent just before the end may arrive just after it.
GRACE = timedelta(seconds=5)
RETRY = timedelta(minutes=1)


class ExamPaperService:
    """Start, keep, close and correct exam papers."""

    def __init__(self, storage: SQLiteStorage, cases: CaseService) -> None:
        self._storage = storage
        self._repository = storage.repositories.exam_papers
        self._cases = cases
        # An answer and the end of the time never cross.
        self._lock = asyncio.Lock()
        # Called when the next end may have changed. Home Assistant wakes us up then.
        self.on_change: Callable[[], None] | None = None

    # --- lists ----------------------------------------------------------------

    async def _scope(self, track_id: str) -> LessonScope:
        scope = await self._repository.async_scope(track_id)
        if scope is None:
            raise ExamPaperError("the Track has no Pack")
        return scope

    async def async_has_papers(self, track_id: str) -> bool:
        """Tell whether a Track has a paper to sit."""
        scope = await self._repository.async_scope(track_id)
        return scope is not None and scope.pack_version_id is not None

    async def async_list(self, track_id: str) -> dict[str, Any]:
        """Return the papers of a Track with the last results."""
        scope = await self._scope(track_id)
        papers = []
        for row in await self._repository.async_list(scope):
            attempts = [
                {**item, "mark": _mark(item["points"], item["max_points"], item["scale"])}
                for item in row["attempts"]
            ]
            under_way = next((item for item in attempts if item["status"] == "open"), None)
            validity = row["validity"]
            if validity is not None and validity.retired(scope.today) and under_way is None:
                continue
            paper = parse_exam_paper(str(row["document_json"]))
            texts = json.loads(str(row["title_json"]))
            papers.append(
                {
                    "exam_paper_id": row["exam_paper_id"],
                    "title": BlockView(scope.language, next(iter(texts))).text(texts),
                    "duration_minutes": row["duration_minutes"],
                    "part_count": len(paper.cases),
                    "question_count": row["question_count"],
                    "max_points": row["max_points"],
                    "scale": None if paper.scale is None else float(paper.scale),
                    "labels": paper.labels,
                    "validity": None if validity is None else validity.view(scope.today),
                    "open": under_way,
                    "results": [item for item in attempts if item["status"] == "finished"][:5],
                }
            )
        return {"track_id": track_id, "language": scope.language, "papers": papers}

    # --- one attempt ----------------------------------------------------------

    async def async_owner(self, attempt_id: str) -> str | None:
        """Return the Profile of an attempt, for the access check."""
        row = await self._repository.async_get(attempt_id)
        return None if row is None else str(row["profile_id"])

    async def _load(self, attempt_id: str) -> dict[str, Any]:
        row = await self._repository.async_get(attempt_id)
        if row is None:
            raise ExamPaperError("this exam is unknown")
        return row

    async def async_start(
        self, *, profile_id: str, track_id: str, exam_paper_id: str, labels: bool, language: str
    ) -> dict[str, Any]:
        """Draw every case and start the clock, or go back to the exam under way."""
        scope = await self._scope(track_id)
        async with self._lock:
            current = await self._repository.async_open_attempt(track_id, exam_paper_id)
            if current is None:
                stored = await self._repository.async_paper(
                    exam_paper_id, scope.pack_version_id or ""
                )
                if stored is None:
                    raise ExamPaperError("this paper is not installed")
                paper = parse_exam_paper(str(stored["document_json"]))
                parts = [
                    await self._cases.async_draw(
                        profile_id=profile_id, track_id=track_id, case_id=case_id, correction="end"
                    )
                    for case_id in paper.cases
                ]
                now = self._storage.now()
                current = uuid4().hex
                await self._repository.async_create(
                    PaperAttemptRecord(
                        attempt_id=current,
                        profile_id=profile_id,
                        track_id=track_id,
                        exam_paper_id=exam_paper_id,
                        title_json=str(stored["title_json"]),
                        language=parts[0].language,
                        answer_language=language,
                        labels=labels and paper.labels,
                        scale=None if paper.scale is None else float(paper.scale),
                        max_points=round(sum(part.max_points for part in parts), 2),
                        started_at_utc=now.isoformat(),
                        ends_at_utc=(
                            now + timedelta(minutes=int(stored["duration_minutes"]))
                        ).isoformat(),
                    ),
                    parts,
                )
                self._changed()
        return await self.async_state(current)

    async def async_state(self, attempt_id: str) -> dict[str, Any]:
        """Return an exam as the panel may see it: no result before its end."""
        row = await self._load(attempt_id)
        if row["status"] == "open" and self._is_over(row):
            async with self._lock:
                await self._close(attempt_id, "time_up")
            row = await self._load(attempt_id)
        under_way = row["status"] == "open"
        parts = [await self._cases.async_state(part) for part in row["parts"]]
        if under_way:
            for part in parts:
                for question in part["questions"]:
                    # Neither help nor a word about the schedule during an exam.
                    question["exercise"]["hint_count"] = 0
                    question["counts"] = False
        left = datetime.fromisoformat(row["ends_at_utc"]) - self._storage.now()
        return {
            "attempt_id": attempt_id,
            "profile_id": row["profile_id"],
            "track_id": row["track_id"],
            "exam_paper_id": row["exam_paper_id"],
            "title": await self._title(row),
            "language": row["language"],
            "status": row["status"],
            "end_reason": row["end_reason"],
            "labels": row["labels"],
            "started_at_utc": row["started_at_utc"],
            "ends_at_utc": row["ends_at_utc"],
            "finished_at_utc": row["finished_at_utc"],
            # The clock of a tablet may be wrong: the panel counts from this.
            "remaining_seconds": max(0, round(left.total_seconds())) if under_way else 0,
            "points": row["points"],
            "max_points": row["max_points"],
            "scale": row["scale"],
            "mark": _mark(row["points"], row["max_points"], row["scale"]),
            "parts": parts,
        }

    async def _title(self, row: dict[str, Any]) -> str:
        texts = self._repository.title_of(row)
        if not texts:
            stored = await self._repository.async_paper(str(row["exam_paper_id"]))
            texts = {} if stored is None else json.loads(str(stored["title_json"]))
        return BlockView(str(row["language"]), next(iter(texts))).text(texts) if texts else ""

    def _is_over(self, row: Mapping[str, Any]) -> bool:
        return self._storage.now() > datetime.fromisoformat(str(row["ends_at_utc"])) + GRACE

    async def _open_part(self, attempt_id: str, part: int) -> str:
        """Return a part that may still be written, or close an exam that is over."""
        row = await self._load(attempt_id)
        if row["status"] != "open":
            raise StaleCaseError(attempt_id)
        if self._is_over(row):
            await self._close(attempt_id, "time_up")
            raise StaleCaseError(attempt_id)
        if not 0 <= part < len(row["parts"]):
            raise ExamPaperError("unknown part")
        return str(row["parts"][part])

    async def async_save(
        self, attempt_id: str, part: int, question_key: str, answers: Mapping[str, Any]
    ) -> dict[str, Any]:
        """Keep what is being typed. Nothing is graded and nothing is said about it."""
        async with self._lock:
            return await self._cases.async_save(
                await self._open_part(attempt_id, part), question_key, answers
            )

    async def async_reference(self, attempt_id: str, part: int, field_id: str) -> dict[str, Any]:
        """Return the names behind the keys, unless this exam goes without them."""
        row = await self._load(attempt_id)
        if row["status"] == "open" and not row["labels"]:
            raise ExamPaperError("this exam goes without the names")
        if not 0 <= part < len(row["parts"]):
            raise ExamPaperError("unknown part")
        return await self._cases.async_reference(str(row["parts"][part]), field_id)

    async def async_finish(self, attempt_id: str, *, force: bool = False) -> dict[str, Any]:
        """Hand the paper in. What cannot be read is shown once, before anything is recorded."""
        async with self._lock:
            row = await self._load(attempt_id)
            unread: list[dict[str, Any]] = []
            if row["status"] == "open" and not force and not self._is_over(row):
                for part, case_attempt_id in enumerate(row["parts"]):
                    unread.extend(
                        {"part": part, "question_key": key, "fields": fields}
                        for key, fields in (
                            await self._cases.async_unreadable(
                                case_attempt_id, language=str(row["answer_language"])
                            )
                        ).items()
                    )
            if row["status"] == "open" and not unread:
                await self._close(attempt_id, "time_up" if self._is_over(row) else "handed_in")
        return {"exam": await self.async_state(attempt_id), "unrecognized": unread}

    async def _close(self, attempt_id: str, reason: str) -> None:
        """Correct every part, then the whole. Interrupted, it goes on where it stopped."""
        row = await self._load(attempt_id)
        if row["status"] != "open":
            return
        for part in row["parts"]:
            await self._cases.async_finish(
                part, language=str(row["answer_language"]), accept_unreadable=True
            )
        await self._repository.async_close(attempt_id, end_reason=reason)
        self._changed()

    # --- the clock ------------------------------------------------------------

    def _changed(self) -> None:
        if self.on_change is not None:
            self.on_change()

    async def async_close_due(self) -> datetime | None:
        """Close what is over, with or without a page open. Return when to come back."""
        next_end: datetime | None = None
        for attempt_id, ends_at in await self._repository.async_open_ends():
            end = datetime.fromisoformat(ends_at) + GRACE
            if end < self._storage.now():
                try:
                    async with self._lock:
                        await self._close(attempt_id, "time_up")
                    continue
                except Exception:
                    # One broken exam must not keep the others open.
                    _LOGGER.exception("An exam could not be closed")
                    end = self._storage.now() + RETRY
            next_end = end if next_end is None else min(next_end, end)
        return next_end


def _mark(points: float | None, max_points: float, scale: float | None) -> float | None:
    """Return the mark out of the scale of the paper, to the hundredth."""
    if points is None or scale is None or not max_points:
        return None
    return round(points / max_points * scale + 1e-9, 2)
