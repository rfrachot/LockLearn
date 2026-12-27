"""The bundled pictograms match their word list and their attribution (ADR-0066)."""

import json
import re
from pathlib import Path

from custom_components.locklearn.const import PICTOGRAM_SOURCE

ROOT = Path(__file__).resolve().parents[2]
FOLDER = ROOT / "custom_components" / "locklearn" / "frontend" / "pictograms"


def test_every_listed_symbol_ships_as_an_image_and_nothing_else() -> None:
    listed = json.loads((ROOT / "frontend/src/pictograms.json").read_text(encoding="utf-8"))
    expected = {re.sub(r"[^A-Za-z0-9]+", "-", symbol) + ".webp" for symbol in listed["words"]}
    assert {path.name for path in FOLDER.iterdir()} == expected | {"README.md"}
    for name in expected:
        content = (FOLDER / name).read_bytes()
        assert content[:4] == b"RIFF" and content[8:12] == b"WEBP", name
    assert PICTOGRAM_SOURCE["picture_count"] == len(expected)
    assert PICTOGRAM_SOURCE["release"] == listed["release"]


def test_the_licence_travels_with_the_images() -> None:
    notice = (FOLDER / "README.md").read_text(encoding="utf-8")
    assert "Steve Lee" in notice
    assert str(PICTOGRAM_SOURCE["license_url"]) in notice
