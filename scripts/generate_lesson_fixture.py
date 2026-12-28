"""Write what the panel receives for the demonstration lessons, for the browser tests.

The real service answers, from the source of the Pack instead of a database.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
from collections.abc import Sequence
from datetime import date
from pathlib import Path
from typing import Any, cast

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from custom_components.locklearn.core.lesson_documents import parse_validity  # noqa: E402
from custom_components.locklearn.core.lessons import (  # noqa: E402
    LessonService,
    section_search_text,
)
from custom_components.locklearn.storage.lessons import (  # noqa: E402
    LessonScope,
    LessonsRepository,
)

SOURCE = ROOT / "datasets" / "src" / "exercise_demo" / "pack.jsonl"
TARGET = ROOT / "frontend" / "e2e" / "lesson-data.json"
TODAY = date(2026, 12, 28)
QUERIES = {"en": "volume", "fr": "metre carre"}


class _Source:
    """The lessons of the source file, read the way the repository reads the catalog."""

    def __init__(self, language: str) -> None:
        rows = [json.loads(line) for line in SOURCE.read_text(encoding="utf-8").splitlines()]
        self._language = language
        self._cards = {row["id"]: row for row in rows if row["kind"] in {"notion", "exercise"}}
        self._lessons = [row for row in rows if row["kind"] == "lesson"]
        self._documents = {
            f"{row['id']}/{item['key']}": json.dumps(
                {
                    "format": 1,
                    "languages": ["en", "fr"],
                    "default_language": "en",
                    "children": item["blocks"],
                }
            )
            for row in self._lessons
            for item in row["payload"]["sections"]
        }
        self._titles = {
            f"{row['id']}/{item['key']}": item["title"]
            for row in self._lessons
            for item in row["payload"]["sections"]
        }
        self._links = {
            f"{row['id']}/{item['key']}": list(item.get("links", []))
            for row in self._lessons
            for item in row["payload"]["sections"]
        }
        for name, row in self._cards.items():
            for section in row["payload"].get("model", {}).get("links", []):
                self._links[section].append(name)

    async def async_scope(self, track_id: str) -> LessonScope:
        return LessonScope("profile-e2e", track_id, self._language, "pack", "pack", TODAY)

    async def async_lessons(self, scope: LessonScope) -> list[dict[str, Any]]:
        return [
            {
                "lesson_id": row["id"],
                "title": row["payload"]["title"],
                "validity": self._validity(row),
                "sections": [
                    {
                        "section_id": f"{row['id']}/{item['key']}",
                        "title": item["title"],
                        "level": item.get("level", 1),
                        "read_at_utc": None,
                        "opened_at_utc": None,
                        "position": 0.0,
                    }
                    for item in row["payload"]["sections"]
                ],
            }
            for row in self._lessons
        ]

    @staticmethod
    def _validity(row: dict[str, Any]) -> Any:
        raw = row["payload"].get("validity")
        return None if raw is None else parse_validity({"after_end": "flag", **raw})

    async def async_document(self, scope: LessonScope, section_id: str) -> str | None:
        return self._documents.get(section_id)

    async def async_search(
        self, scope: LessonScope, words: list[str], *, limit: int
    ) -> list[tuple[str, str]]:
        return [
            (name, document)
            for name, document in self._documents.items()
            if all(word in section_search_text(self._titles[name], document) for word in words)
        ][:limit]

    def _title(self, row: dict[str, Any]) -> str:
        payload = row["payload"]
        return str(payload["title" if row["kind"] == "exercise" else "ask"][self._language])

    async def async_linked_cards(
        self, scope: LessonScope, section_ids: Sequence[str]
    ) -> list[dict[str, Any]]:
        return [
            {
                "card_key": f"card-{name}",
                "title": self._title(self._cards[name]),
                "content_type": self._cards[name]["kind"],
                "state": "new",
                "next_due_at_utc": None,
            }
            for name in dict.fromkeys(
                link for section_id in section_ids for link in self._links[section_id]
            )
        ]

    async def async_sections_of(self, scope: LessonScope, learning_item_id: str) -> list[str]:
        return [name for name, links in self._links.items() if learning_item_id in links]

    async def async_retired_cards(self, scope: LessonScope) -> list[dict[str, Any]]:
        return [
            {
                "title": self._title(row),
                "validity": validity.view(TODAY),
                "replacement": self._title(self._cards[row["payload"]["validity"]["replaced_by"]]),
            }
            for row in self._cards.values()
            if (validity := self._validity(row)) is not None and validity.retired(TODAY)
        ]


async def _views(language: str) -> dict[str, Any]:
    service = LessonService(cast(LessonsRepository, _Source(language)))
    overview = await service.async_overview("track-ja")
    names = [item["section_id"] for lesson in overview["lessons"] for item in lesson["sections"]]
    return {
        "overview": overview,
        "sections": {name: await service.async_section("track-ja", name) for name in names},
        "query": QUERIES[language],
        "results": await service.async_search("track-ja", QUERIES[language]),
        "for_block_mass": await service.async_sections_of("track-ja", "block-mass"),
    }


def build() -> dict[str, Any]:
    """Return the answers of the lesson commands, in both languages."""
    return {language: asyncio.run(_views(language)) for language in ("en", "fr")}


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
