"""P6.8 permanent release-contract gates."""

from __future__ import annotations

import inspect
import json
import re
from pathlib import Path

from custom_components.locklearn.api import cases as cases_api
from custom_components.locklearn.api import exam_papers as exam_papers_api
from custom_components.locklearn.api import lessons as lessons_api

ROOT = Path(__file__).resolve().parents[2]
API_ROOT = ROOT / "custom_components" / "locklearn" / "api"
CORE_ROOT = ROOT / "custom_components" / "locklearn" / "core"
CI_PATH = ROOT / ".github" / "workflows" / "ci.yml"
HACS_PATH = ROOT / "hacs.json"

AUTHENTICATED_COMMANDS = frozenset(
    {
        "locklearn/bootstrap",
        "locklearn/profiles/list",
        "locklearn/profiles/create",
        "locklearn/packs/list",
        "locklearn/datasets/list",
        "locklearn/datasets/attributions",
    }
)
CAPABILITY_COMMANDS = frozenset(
    {
        "locklearn/profiles/import_dry_run",
        "locklearn/profiles/import_apply",
    }
)
PROFILE_GUARDED_COMMANDS = frozenset(
    {
        "locklearn/profiles/update",
        "locklearn/profiles/delete",
        "locklearn/profiles/export",
        "locklearn/profiles/share",
        "locklearn/profiles/members",
        "locklearn/profiles/share_targets",
        "locklearn/orientation/get",
        "locklearn/orientation/preview",
        "locklearn/orientation/apply",
        "locklearn/practice/deck",
        "locklearn/reading/get",
        "locklearn/drawing/characters",
        "locklearn/drawing/model",
        "locklearn/drawing/evaluate",
        "locklearn/tracks/list",
        "locklearn/targets/discover",
        "locklearn/targets/create",
        "locklearn/targets/update",
        "locklearn/targets/test",
        "locklearn/targets/list",
        "locklearn/tracks/create",
        "locklearn/content/report",
        "locklearn/content/report_question",
        "locklearn/progress/set_user_state",
        "locklearn/cards/concerned/list",
        "locklearn/cards/learn_instead",
        "locklearn/calibration/sample",
        "locklearn/stats/get",
        "locklearn/dashboard/get",
        "locklearn/difficulties/list",
        "locklearn/confusions/list",
        "locklearn/annotations/list",
        "locklearn/annotations/create",
        "locklearn/annotations/update",
        "locklearn/annotations/delete",
        "locklearn/leeches/reactivate",
        "locklearn/progress/undo_last",
        "locklearn/notifications/unrecorded_responses",
        "locklearn/reminders/ready/status",
        "locklearn/reminders/ready/arm",
        "locklearn/reminders/ready/cancel",
        "locklearn/scheduler/preview",
        "locklearn/session/availability",
        "locklearn/session/start",
        "locklearn/exam/start",
        "locklearn/exam/history",
        "locklearn/session/start_v04",
        "locklearn/calibration/followup/status",
        "locklearn/calibration/followup/start",
        "locklearn/exercise/replay",
        "locklearn/exercise/reference",
    }
)
# These go through one helper, which checks the Profile and then the Track.
LESSON_COMMANDS = {
    "locklearn/lesson/list": "READ",
    "locklearn/lesson/section": "READ",
    "locklearn/lesson/progress": "ANSWER",
    "locklearn/lesson/search": "READ",
    "locklearn/lesson/for_item": "READ",
}
CASE_COMMANDS = {
    "locklearn/case/list": "READ",
    "locklearn/case/start": "ANSWER",
    "locklearn/case/get": "READ",
    "locklearn/case/save": "ANSWER",
    "locklearn/case/hint": "ANSWER",
    "locklearn/case/answer": "ANSWER",
    "locklearn/case/finish": "ANSWER",
    "locklearn/case/reference": "READ",
}
PAPER_COMMANDS = {
    "locklearn/exam_paper/list": "READ",
    "locklearn/exam_paper/start": "ANSWER",
    "locklearn/exam_paper/get": "READ",
    "locklearn/exam_paper/save": "ANSWER",
    "locklearn/exam_paper/finish": "ANSWER",
    "locklearn/exam_paper/reference": "READ",
}
TRACK_GUARDED_COMMANDS = frozenset(
    {
        "locklearn/tracks/update",
        "locklearn/tracks/delete",
        "locklearn/tracks/integrate_pack_update",
        "locklearn/tracks/preview_pack_update",
        "locklearn/tracks/plan_preview",
        "locklearn/tracks/plan_set",
    }
)
SESSION_GUARDED_COMMANDS = frozenset(
    {
        "locklearn/session/get",
        "locklearn/exam/answer",
        "locklearn/exam/finish",
        "locklearn/exam/result",
        "locklearn/quiz/evaluate",
        "locklearn/quiz/answer",
        "locklearn/session/answer",
        "locklearn/session/pause",
        "locklearn/session/complete",
        "locklearn/session/undo",
        "locklearn/session/subscribe",
        "locklearn/session/answer_v04",
        "locklearn/quiz/answer_v04",
        "locklearn/exercise/answer",
        "locklearn/exercise/hint",
    }
)
ADMIN_GUARDED_COMMANDS = frozenset(
    {
        "locklearn/datasets/refresh",
        "locklearn/datasets/install",
        "locklearn/admin/rebuild_progress",
        "locklearn/admin/rebuild_stats",
        "locklearn/admin/recompute_progress",
        "locklearn/admin/storage/status",
    }
)
OPERATION_GUARDED_COMMANDS = frozenset(
    {
        "locklearn/operations/subscribe",
        "locklearn/operations/cancel",
    }
)

COMMAND_GROUPS = (
    AUTHENTICATED_COMMANDS,
    CAPABILITY_COMMANDS,
    PROFILE_GUARDED_COMMANDS,
    TRACK_GUARDED_COMMANDS,
    SESSION_GUARDED_COMMANDS,
    ADMIN_GUARDED_COMMANDS,
    frozenset(LESSON_COMMANDS),
    frozenset(CASE_COMMANDS),
    frozenset(PAPER_COMMANDS),
    OPERATION_GUARDED_COMMANDS,
)


def _command_blocks() -> dict[str, str]:
    blocks: dict[str, str] = {}
    for path in sorted(API_ROOT.glob("*.py")):
        blocks.update(_module_command_blocks(path.read_text(encoding="utf-8")))
    return blocks


def _module_command_blocks(source: str) -> dict[str, str]:
    blocks: dict[str, str] = {}
    starts = [
        match.start() for match in re.finditer(r"(?=@websocket_api\.websocket_command)", source)
    ]
    starts.append(len(source))
    for index, start in enumerate(starts[:-1]):
        block = source[start : starts[index + 1]]
        command = re.search(r'vol\.Required\("type"\):\s*"([^"]+)"', block)
        if command is not None:
            blocks[command.group(1)] = block
    return blocks


def test_every_websocket_command_has_one_explicit_access_classification() -> None:
    blocks = _command_blocks()
    classified = set().union(*COMMAND_GROUPS)

    assert len(classified) == sum(len(group) for group in COMMAND_GROUPS)
    assert classified == set(blocks)


def test_every_protected_websocket_command_has_the_expected_guard() -> None:
    blocks = _command_blocks()

    for command in PROFILE_GUARDED_COMMANDS:
        assert "_require_profile_permission(" in blocks[command], command
    for module in (lessons_api, cases_api, exam_papers_api):
        reply = inspect.getsource(module._reply)
        assert reply.index("_require_profile_permission(") < reply.index("await action(")
        assert 'str(track["profile_id"]) != profile_id' in reply
    for command, permission in {**LESSON_COMMANDS, **CASE_COMMANDS, **PAPER_COMMANDS}.items():
        assert "await _reply(" in blocks[command], command
        assert f"ProfilePermission.{permission}" in blocks[command], command
    for command in TRACK_GUARDED_COMMANDS:
        assert "_require_track_permission(" in blocks[command], command
    for command in SESSION_GUARDED_COMMANDS:
        assert "_authorized_session(" in blocks[command], command
    for command in ADMIN_GUARDED_COMMANDS:
        block = blocks[command]
        assert "_require_admin(" in block or "@websocket_api.require_admin" in block, command
    for command in OPERATION_GUARDED_COMMANDS:
        assert "_can_access_operation(" in blocks[command], command
    for command in CAPABILITY_COMMANDS:
        block = blocks[command]
        assert "connection.user.id" in block and "owner_user_id" in block, command
    assert "async_resolve_import(" in blocks["locklearn/profiles/import_apply"]


def test_critical_domain_logic_has_no_direct_wall_clock_dependency() -> None:
    forbidden = (
        re.compile(r"\bdatetime\.now\s*\("),
        re.compile(r"\bdatetime\.utcnow\s*\("),
        re.compile(r"\bdate\.today\s*\("),
        re.compile(r"\bdt_util\.now\s*\("),
        re.compile(r"\bdt_util\.utcnow\s*\("),
    )
    violations: list[str] = []
    for path in sorted(CORE_ROOT.rglob("*.py")):
        if path.name == "clock.py":
            continue
        source = path.read_text(encoding="utf-8")
        if any(pattern.search(source) for pattern in forbidden):
            violations.append(str(path.relative_to(ROOT)))

    assert violations == []


def test_ci_release_matrix_contains_every_normative_gate() -> None:
    ci = CI_PATH.read_text(encoding="utf-8")
    required_fragments = (
        "python -m ruff format --check .",
        "python -m ruff check .",
        "python -m mypy custom_components datasets tests",
        "python datasets/tools/validate_resources.py",
        "python datasets/tools/validate_schemas.py",
        "python scripts/generate_docs_contracts.py --check",
        "tests/backend/test_p6_9_documentation_contracts.py",
        "tests/backend/test_p6_8_acl_matrix.py",
        "tests/backend/test_state_foundation.py",
        "tests/backend/test_storage_lifecycle.py",
        "tests/datasets/test_dataset_package.py",
        "tests/datasets/test_build_pipeline.py",
        "npm run lint",
        "npm run typecheck",
        "npm test",
        "npm run test:e2e",
        "home-assistant/actions/hassfest@master",
        "hacs/action@22.5.0",
        'home_assistant: "2026.6.4"',
        'home_assistant: "2026.9.3"',
        "homeassistant==2026.9.4",
        "scripts/p6_8_ha_smoke.py",
        "scripts/p6_8_ci_performance.py",
        "Shared-runner hot-path performance telemetry",
        "--hot-path-report-only",
    )
    missing = [fragment for fragment in required_fragments if fragment not in ci]
    assert missing == []


def test_declared_minimum_home_assistant_matches_hacs_contract() -> None:
    hacs = json.loads(HACS_PATH.read_text(encoding="utf-8"))
    assert hacs["homeassistant"] == "2026.6.0"


def test_shared_runner_performance_is_telemetry_not_reference_gate() -> None:
    script = (ROOT / "scripts" / "p6_8_ci_performance.py").read_text(encoding="utf-8")
    assert '"hosted_runner_is_normative": False' in script
    assert '"normative_hardware": "documented P6.7 reference hardware"' in script
    assert "return 0" in script
