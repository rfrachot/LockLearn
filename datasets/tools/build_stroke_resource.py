"""Build the stroke data shipped with the integration (UX-R.7, ADR-0064).

The result is derived from KanjiVG and stays under CC BY-SA 3.0, in its own
folder with its attribution. The same archive always gives the same bytes.

Usage, with the ``main`` archive of a KanjiVG release:

    python -m datasets.tools.build_stroke_resource \
      --kanjivg-zip datasets/downloads/kanjivg/kanjivg-20260714-main.zip \
      --release r20260714
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
from collections.abc import Sequence
from pathlib import Path

from custom_components.locklearn.core.strokes import COORDINATE_SCALE, RESOURCE_PATH
from datasets.adapters.recommended import KanjiVGAdapter
from datasets.tools.stroke_models import KANJIVG_ATTRIBUTION, stroke_models_from_kanjivg

# Fine enough for the evaluator (its finest tolerance is 0.025) and 20 % smaller
# than the test fixture.
EPSILON = 0.006


def shipped_characters() -> str:
    """Return every kana and the kanji of JIS X 0208 level 1 (2 965 characters)."""
    kana = [chr(code) for code in (*range(0x3041, 0x3097), *range(0x30A1, 0x30FB))]
    kanji = []
    for row in range(16, 48):
        for cell in range(1, 95):
            try:
                kanji.append(bytes((0xA0 + row, 0xA0 + cell)).decode("euc_jp"))
            except UnicodeDecodeError:
                continue
    return "".join((*kana, *kanji))


def build(archive: Path, release: str) -> bytes:
    """Return the compressed resource."""
    models = stroke_models_from_kanjivg(archive, shipped_characters(), epsilon=EPSILON)
    document = {
        "format": 1,
        "source": {
            "source_id": KanjiVGAdapter.source_id,
            "name": "KanjiVG",
            "url": "https://kanjivg.tagaini.net/",
            "release": release,
            "archive_sha256": hashlib.sha256(archive.read_bytes()).hexdigest(),
            "license_id": "CC-BY-SA-3.0",
            "license_url": "https://creativecommons.org/licenses/by-sa/3.0/",
            "attribution": KANJIVG_ATTRIBUTION,
            "modified": True,
        },
        "characters": {
            character: ";".join(
                " ".join(
                    str(round(value * COORDINATE_SCALE)) for point in stroke for value in point
                )
                for stroke in models[character].strokes
            )
            for character in sorted(models)
        },
    }
    raw = json.dumps(document, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    return gzip.compress(raw.encode("utf-8"), 9, mtime=0)


def main(argv: Sequence[str] | None = None) -> int:
    """Write the resource read by the Home Assistant integration."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--kanjivg-zip", type=Path, required=True)
    parser.add_argument("--release", required=True, help="KanjiVG release tag, e.g. r20260714")
    parser.add_argument("--output", type=Path, default=RESOURCE_PATH)
    arguments = parser.parse_args(argv)
    arguments.output.write_bytes(build(arguments.kanjivg_zip, arguments.release))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
