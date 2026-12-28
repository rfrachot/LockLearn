"""Build importable Profiles at different stages of learning, to try the interface.

Each learner is played day by day by the real engine, with a simulated clock, in a
throwaway database. The result is an ordinary Profile export, to import under
Manage > Profiles. No personal data is read, and Home Assistant is not needed.

    python scripts/build_test_profiles.py --output test-profiles
"""

from __future__ import annotations

import argparse
import asyncio
import random
import sqlite3
import sys
import tempfile
import types
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from functools import partial
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]


def _use_core_without_home_assistant() -> None:
    """The package's own ``__init__`` needs Home Assistant; its core does not."""
    sys.path.insert(0, str(ROOT))
    for name, path in (
        ("custom_components", ROOT / "custom_components"),
        ("custom_components.locklearn", ROOT / "custom_components" / "locklearn"),
    ):
        module = types.ModuleType(name)
        module.__path__ = [str(path)]
        sys.modules.setdefault(name, module)


STARTER = "locklearn:pack:japanese-starter"
VOCABULARY = "locklearn:pack:japanese-vocabulary"


@dataclass(frozen=True)
class Learner:
    file: str
    name: str
    preset: str
    days: int
    accuracy: float
    new_per_day: int
    pause_days: int = 0
    words_only: bool = False
    pack: str = STARTER
    rounds: int = 1


LEARNERS = (
    Learner("1-debutant", "Test 1 · Débutant", "standard", 4, 0.8, 6),
    Learner("2-intermediaire", "Test 2 · Intermédiaire", "standard", 30, 0.88, 5),
    Learner("3-avance", "Test 3 · Avancé", "intensive", 45, 0.96, 20, rounds=2),
    Learner("4-retour-de-pause", "Test 4 · Retour de pause", "standard", 25, 0.9, 6, pause_days=30),
    Learner("5-enfant", "Test 5 · Enfant", "child", 14, 0.85, 3),
    Learner("6-difficultes", "Test 6 · Difficultés", "standard", 35, 0.5, 5),
    Learner("7-mots-images", "Test 7 · Mots et images", "standard", 14, 0.93, 6, words_only=True),
    Learner("8-vocabulaire", "Test 8 · Vocabulaire", "standard", 25, 0.88, 12, pack=VOCABULARY),
)


class SimulatedTime:
    def __init__(self, start: datetime) -> None:
        self.current = start

    def tick(self, seconds: float) -> None:
        self.current += timedelta(seconds=seconds)


@contextmanager
def simulated_clock(start: datetime) -> Iterator[SimulatedTime]:
    from custom_components.locklearn.core.clock import SystemClock

    time = SimulatedTime(start)
    original = SystemClock.now
    setattr(SystemClock, "now", lambda _self: time.current)  # noqa: B010
    try:
        yield time
    finally:
        setattr(SystemClock, "now", original)  # noqa: B010


class Engine:
    """The services a session needs, wired as in ``LockLearnRuntime``."""

    def __init__(self, storage: Any) -> None:
        from custom_components.locklearn.core.grading import FreeTextGrader
        from custom_components.locklearn.core.learning_sessions import LearningSessionService
        from custom_components.locklearn.core.presentation import CardPresentationService
        from custom_components.locklearn.core.profiles import ProfileService
        from custom_components.locklearn.core.quiz import QuizEngine
        from custom_components.locklearn.core.quiz_sessions import QuizSessionService
        from custom_components.locklearn.core.review_policy import ReviewPolicyV1
        from custom_components.locklearn.core.reviews import ReviewEventService
        from custom_components.locklearn.core.selection import SelectionConstraintService
        from custom_components.locklearn.core.session_selection import SessionSelectionService
        from custom_components.locklearn.core.sessions import SessionService
        from custom_components.locklearn.core.signals import SignalPolicy
        from custom_components.locklearn.core.tracks import TrackService

        repositories = storage.repositories
        policy = ReviewPolicyV1()
        signals = SignalPolicy(policy)
        reviews = ReviewEventService(repositories.review_events, repositories.profiles)

        def generation() -> str:
            return str(storage.content_generations.active_metadata.generation_id)

        self.storage = storage
        self.sessions = SessionService(storage)
        self.presentation = CardPresentationService(storage)
        self.profiles = ProfileService(repositories.profiles)
        self.tracks = TrackService(repositories.tracks)
        self.selection = SessionSelectionService(
            repositories.tracks,
            repositories.profiles,
            repositories.review_events,
            SelectionConstraintService(repositories.tracks),
        )
        self.learning = LearningSessionService(
            storage, self.sessions, reviews, policy, signals, dataset_generation=generation
        )
        self.quiz = QuizSessionService(
            storage,
            self.sessions,
            self.presentation,
            reviews,
            policy,
            signals,
            QuizEngine(),
            FreeTextGrader(),
            dataset_generation=generation,
            event_emitter=lambda _event, _data: None,
        )

    async def start(self, profile_id: str, track_id: str, kind: str) -> dict[str, Any] | None:
        from custom_components.locklearn.core.session_selection import SessionSelectionError
        from custom_components.locklearn.core.sessions import SessionQuestion

        settings: dict[str, Any] = {"quiz_format": "mcq"} if kind == "quiz" else {}
        try:
            selected = await self.selection.async_prepare(
                profile_id=profile_id, track_id=track_id, session_type=kind, settings=settings
            )
        except SessionSelectionError:
            return None
        if kind == "quiz":
            questions = await self.quiz.async_prepare_questions(
                track_id=track_id, selected=selected, settings=settings, session_type=kind
            )
        else:
            questions = tuple(
                [
                    SessionQuestion(
                        question_id=f"q-{position + 1}-{candidate.card_key}",
                        card_key=candidate.card_key,
                        learning_item_id=candidate.learning_item_id,
                        prompt_facet_id=candidate.prompt_facet_id,
                        answer_facet_id=candidate.answer_facet_id,
                        payload={
                            **candidate.payload,
                            "presentation": await self.presentation.async_for_card(
                                track_id=track_id, card_key=candidate.card_key
                            ),
                        },
                    )
                    for position, candidate in enumerate(selected)
                ]
            )
        if not questions:
            return None
        return await self.sessions.async_start(
            profile_id, track_id, session_type=kind, settings=settings, questions=questions
        )

    async def play(
        self, state: dict[str, Any], learner: Learner, time: SimulatedTime, chance: random.Random
    ) -> None:
        while (question := state.get("current_question")) is not None:
            latency = chance.randint(1500, 7000)
            time.tick(latency / 1000 + 2)
            right = chance.random() < learner.accuracy
            if state["type"] == "quiz":
                answered = await self.quiz.async_answer(
                    state["id"],
                    state["version"],
                    question["question_id"],
                    await self._choice(state, question, right, latency),
                )
                state = answered["session"]
                continue
            payload = question["payload"]
            available = payload.get("available_at_utc")
            if available is not None:
                time.current = max(time.current, datetime.fromisoformat(available))
            introduction = payload["selection"]["progress_state"] == "new"
            action = "introduce" if introduction else "known" if right else "review"
            state = await self.learning.async_answer(
                state["id"],
                state["version"],
                question["question_id"],
                {
                    "kind": "learning",
                    "action": action,
                    "presentation_to_answer_ms": latency,
                },
            )
        if state.get("status") == "active":
            await self.sessions.async_complete(state["id"], state["version"])

    async def _choice(
        self, state: dict[str, Any], question: dict[str, Any], right: bool, latency: int
    ) -> dict[str, Any]:
        """The right choice, or a wrong one, judged by the engine itself."""
        answer: dict[str, Any] = {"kind": "quiz", "presentation_to_answer_ms": latency}
        for option in question["payload"]["quiz"]["options"]:
            answer["selected_answer_id"] = option["answer_id"]
            feedback = await self.quiz._evaluate_current(state, question["question_id"], answer)
            if (feedback["result"] == "correct") is right:
                break
        return answer


async def _learn(engine: Engine, learner: Learner, end: datetime) -> str:
    chance = random.Random(learner.file)
    start = end - timedelta(days=learner.days + learner.pause_days)
    with simulated_clock(start) as time:
        profile = await engine.profiles.async_create_profile(
            name=learner.name,
            preset=learner.preset,
            timezone="Europe/Paris",
            owner_ha_user_ids=("test-profile-builder",),
        )
        profile_id = str(profile["profile_id"])
        await engine.profiles.async_update_profile(
            profile_id=profile_id,
            settings_patch={"max_new_per_day_cards": learner.new_per_day},
        )
        pack, cards = await engine.storage._async_reader(
            lambda connection: (
                str(
                    connection.execute(
                        "SELECT pack_version_id FROM content.pack_versions WHERE pack_id = ?",
                        (learner.pack,),
                    ).fetchone()[0]
                ),
                [
                    str(row[0])
                    for row in connection.execute(
                        """SELECT card_key FROM content.card_definitions AS card
                           JOIN content.learning_items AS item USING (learning_item_id)
                           WHERE item.learning_item_id LIKE '%word%'"""
                    ).fetchall()
                ],
            )
        )
        track = await engine.tracks.async_create_track(
            profile_id=profile_id,
            name="Japonais",
            pack_version_id=pack,
            source_language="ja",
            target_language="fr" if learner.pack == VOCABULARY else "ja-Latn",
            explicit_card_keys=tuple(cards) if learner.words_only else None,
        )
        for day in range(learner.days):
            # The last evening is yesterday: some cards are due today.
            time.current = start + timedelta(days=day)
            for kind in ("quiz", "learn") * learner.rounds:
                state = await engine.start(profile_id, str(track["track_id"]), kind)
                if state is not None:
                    await engine.play(state, learner, time, chance)
    return profile_id


async def build(output: Path, only: str | None, component: Path | None = None) -> None:
    from custom_components.locklearn.datasets.manager import (
        DatasetManager,
        load_runtime_bundled_datasets,
        load_runtime_dataset_definitions,
        load_runtime_trust_store,
    )
    from custom_components.locklearn.datasets.policy import OfficialRegistryPolicy
    from custom_components.locklearn.profile_transfer import _build_archive, _export_profile_rows
    from custom_components.locklearn.storage import SQLiteStorage, StoragePaths

    def export(profile_id: str, connection: sqlite3.Connection) -> dict[str, Any]:
        return _export_profile_rows(
            connection, profile_id, include_reviews=True, include_sessions=True
        )

    resources = None if component is None else component / "datasets" / "resources"
    output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        storage = SQLiteStorage(StoragePaths.from_config_dir(folder))
        await storage.async_open()
        try:
            datasets = DatasetManager(
                storage=storage,
                transport=None,  # type: ignore[arg-type]
                definitions=load_runtime_dataset_definitions(resources),
                trust_store=load_runtime_trust_store(resources),
                policy=OfficialRegistryPolicy.from_runtime(),
            )
            for bundled in load_runtime_bundled_datasets(resources):
                await datasets.async_install_bundled(bundled)
            packs = await storage._async_reader(
                lambda connection: {
                    str(row[0]) for row in connection.execute("SELECT pack_id FROM content.packs")
                }
            )
            engine = Engine(storage)
            end = datetime.now(UTC).replace(minute=0, second=0, microsecond=0)
            for learner in LEARNERS:
                if only not in (None, learner.file):
                    continue
                if learner.pack not in packs:
                    print(f"{learner.file}: skipped, {learner.pack} is not installed", flush=True)
                    continue
                profile_id = await _learn(engine, learner, end)
                payload = await storage._async_reader(partial(export, profile_id))
                states: dict[str, int] = {}
                due = 0
                for row in payload["progress"]:
                    states[row["state"]] = states.get(row["state"], 0) + 1
                    due += bool(
                        row["next_due_at_utc"] and row["next_due_at_utc"] <= end.isoformat()
                    )
                path = output / f"locklearn-test-{learner.file}.zip"
                path.write_bytes(_build_archive(payload))
                print(
                    f"{path.name}: {len(payload['reviews'])} answers, {states}, {due} due",
                    flush=True,
                )
        finally:
            await storage.async_close()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("test-profiles"))
    parser.add_argument("--only", choices=[learner.file for learner in LEARNERS])
    parser.add_argument(
        "--component",
        type=Path,
        help="copy of the integration whose Packs are used, for a development Pack",
    )
    arguments = parser.parse_args()
    _use_core_without_home_assistant()
    asyncio.run(build(arguments.output, arguments.only, arguments.component))


if __name__ == "__main__":
    main()
