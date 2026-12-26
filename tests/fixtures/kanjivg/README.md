# KanjiVG-derived test fixture

`stroke_models.json` holds the stroke models of 21 characters, derived from
KanjiVG release `r20260714` by `datasets/tools/stroke_models.py`: paths were
flattened, scaled to a unit box and simplified.

- Source: KanjiVG, <https://github.com/KanjiVG/kanjivg>, © Ulrich Apel and
  contributors.
- Licence: Creative Commons Attribution-ShareAlike 3.0
  (<https://creativecommons.org/licenses/by-sa/3.0/>).

This file is **not** covered by the repository's MIT licence. It is a test
fixture only and is not distributed with the Home Assistant integration.

To regenerate it, download the `main` archive of the release into the ignored
`datasets/downloads/` folder and run:

```text
python -m datasets.tools.stroke_models \
  --kanjivg-zip datasets/downloads/kanjivg/kanjivg-20260714-main.zip \
  --release r20260714 \
  --characters "あいくのアイ一二三十口日木本人大水山川永字" \
  --output tests/fixtures/kanjivg/stroke_models.json
```
