"""Read lessons, find a passage, and go between lessons and cards (ADR-0073).

Reading is an exposure: it is remembered, and never changes the schedule of a card.
"""

from __future__ import annotations

from collections.abc import Sequence
from datetime import date
from typing import Any

from ..storage.lessons import LessonScope, LessonsRepository
from .exercises.blocks import BlockView
from .lesson_documents import (
    LessonError,
    Validity,
    parse_section_json,
    search_form,
    snippet,
)

MAX_QUERY = 100
MAX_WORDS = 8
MAX_RESULTS = 30


def _text(raw: dict[str, str], language: str) -> str:
    return BlockView(language, next(iter(raw))).text(raw)


def _retired(validity: Validity | None, today: date) -> bool:
    return validity is not None and validity.retired(today)


class LessonService:
    """Everything the lesson screens need, for one Track."""

    def __init__(self, repository: LessonsRepository) -> None:
        self._repository = repository

    async def _scope(self, track_id: str) -> LessonScope:
        scope = await self._repository.async_scope(track_id)
        if scope is None:
            raise LessonError("the Track has no Pack")
        return scope

    async def _open_lessons(
        self, scope: LessonScope
    ) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
        """Return the lessons to read, and those that are no longer valid."""
        lessons = await self._repository.async_lessons(scope)
        names = {item["lesson_id"]: _text(item["title"], scope.language) for item in lessons}
        shown, ended = [], []
        for lesson in lessons:
            validity: Validity | None = lesson["validity"]
            view = None if validity is None else validity.view(scope.today)
            if validity is not None and _retired(validity, scope.today):
                ended.append(
                    {
                        "title": names[lesson["lesson_id"]],
                        "validity": view,
                        "replacement": names.get(str(validity.replacement_id)),
                    }
                )
                continue
            shown.append(
                {
                    **lesson,
                    "title": names[lesson["lesson_id"]],
                    "validity": view,
                    "sections": [
                        {**item, "title": _text(item["title"], scope.language)}
                        for item in lesson["sections"]
                    ],
                }
            )
        return shown, ended

    async def async_has_lessons(self, track_id: str) -> bool:
        """Tell whether the screen of lessons has something to show for a Track."""
        scope = await self._repository.async_scope(track_id)
        return scope is not None and (
            scope.pack_version_id is not None
            or bool(await self._repository.async_retired_cards(scope))
        )

    async def async_overview(self, track_id: str) -> dict[str, Any]:
        """Return the table of contents, and where the learner stopped."""
        scope = await self._scope(track_id)
        lessons, ended = await self._open_lessons(scope)
        opened = [
            section
            for lesson in lessons
            for section in lesson["sections"]
            if section["opened_at_utc"] is not None
        ]
        last = max(opened, key=lambda item: str(item["opened_at_utc"]), default=None)
        if last is not None and last["read_at_utc"] is not None and last["position"] == 0:
            # Read to its end, with nothing opened since: there is nothing to resume.
            last = None
        return {
            "track_id": track_id,
            "language": scope.language,
            "lessons": [
                {
                    **lesson,
                    "sections": [
                        {
                            "section_id": item["section_id"],
                            "title": item["title"],
                            "level": item["level"],
                            "read": item["read_at_utc"] is not None,
                        }
                        for item in lesson["sections"]
                    ],
                }
                for lesson in lessons
            ],
            "resume": (
                None if last is None else {"section_id": last["section_id"], "title": last["title"]}
            ),
            "ended": [*ended, *await self._repository.async_retired_cards(scope)],
        }

    async def async_section(self, track_id: str, section_id: str) -> dict[str, Any]:
        """Return one section to read, with its neighbours and its cards."""
        scope = await self._scope(track_id)
        lessons, _ended = await self._open_lessons(scope)
        order = [(lesson, item) for lesson in lessons for item in lesson["sections"]]
        place = next(
            (index for index, (_, item) in enumerate(order) if item["section_id"] == section_id),
            None,
        )
        document = await self._repository.async_document(scope, section_id)
        if place is None or document is None:
            raise LessonError("this section is not available")
        lesson, section = order[place]
        cards = await self._repository.async_linked_cards(scope, [section_id])

        def neighbour(index: int) -> dict[str, str] | None:
            if not 0 <= index < len(order):
                return None
            item = order[index][1]
            return {"section_id": item["section_id"], "title": item["title"]}

        return {
            "track_id": track_id,
            "section_id": section_id,
            "language": scope.language,
            "lesson_title": lesson["title"],
            "title": section["title"],
            "validity": lesson["validity"],
            "blocks": parse_section_json(document).blocks(scope.language),
            "read": section["read_at_utc"] is not None,
            "position": section["position"],
            "previous": neighbour(place - 1),
            "next": neighbour(place + 1),
            "cards": cards,
            # A section without its own cards is practised with the rest of its lesson.
            "lesson_cards": (
                []
                if cards
                else await self._repository.async_linked_cards(
                    scope, [item["section_id"] for item in lesson["sections"]]
                )
            ),
        }

    async def async_save_progress(
        self, track_id: str, section_id: str, *, position: float, read: bool
    ) -> None:
        """Remember where the learner is."""
        scope = await self._scope(track_id)
        if await self._repository.async_document(scope, section_id) is None:
            raise LessonError("this section is not available")
        await self._repository.async_save_progress(
            scope, section_id, position=position, read_now=read
        )

    async def async_search(self, track_id: str, query: str) -> list[dict[str, Any]]:
        """Find the sections that hold every word, without case or accents."""
        words = search_form(query[:MAX_QUERY]).split()[:MAX_WORDS]
        if not words:
            return []
        scope = await self._scope(track_id)
        lessons, _ended = await self._open_lessons(scope)
        names = {
            item["section_id"]: (lesson["title"], item["title"])
            for lesson in lessons
            for item in lesson["sections"]
        }
        results: list[dict[str, Any]] = []
        for section_id, document in await self._repository.async_search(
            scope, words, limit=MAX_RESULTS * 4
        ):
            if section_id not in names or len(results) >= MAX_RESULTS:
                continue
            lesson_title, title = names[section_id]
            text = parse_section_json(document).text(scope.language)
            # The words may only be there in the other language of the Pack.
            if all(word in search_form(f"{title} {text}") for word in words):
                results.append(
                    {
                        "section_id": section_id,
                        "lesson_title": lesson_title,
                        "title": title,
                        "snippet": snippet(text, words),
                    }
                )
        # A title says more than a passing mention.
        results.sort(key=lambda item: not all(word in search_form(item["title"]) for word in words))
        return results

    async def async_sections_of(self, track_id: str, learning_item_id: str) -> list[dict[str, str]]:
        """Return the sections to read again after a mistake."""
        scope = await self._scope(track_id)
        return await self._named(
            scope, await self._repository.async_sections_of(scope, learning_item_id)
        )

    async def async_sections_named(
        self, track_id: str, section_ids: Sequence[str], learning_item_id: str | None
    ) -> list[dict[str, str]]:
        """Return the sections a question names, with those of the skill it feeds."""
        scope = await self._scope(track_id)
        wanted = list(section_ids)
        if learning_item_id is not None:
            wanted += await self._repository.async_sections_of(scope, learning_item_id)
        return await self._named(scope, wanted)

    async def _named(self, scope: LessonScope, wanted: Sequence[str]) -> list[dict[str, str]]:
        if not wanted:
            return []
        lessons, _ended = await self._open_lessons(scope)
        return [
            {
                "section_id": item["section_id"],
                "title": item["title"],
                "lesson_title": lesson["title"],
            }
            for lesson in lessons
            for item in lesson["sections"]
            if item["section_id"] in wanted
        ]


def section_search_text(titles: dict[str, str], document: str) -> str:
    """Return what a search reads: the words of a section in all its languages."""
    section = parse_section_json(document)
    return " ".join(
        search_form(f"{_text(titles, language)} {section.text(language)}")
        for language in section.languages
    )
