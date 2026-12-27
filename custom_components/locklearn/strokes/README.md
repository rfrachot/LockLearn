# Stroke data

`kanjivg.json.gz` holds the stroke order of every kana and of the 2 965 kanji of
JIS X 0208 level 1. It is derived from **KanjiVG**, release `r20260714`.

- Source: <https://kanjivg.tagaini.net/>, © Ulrich Apel and contributors.
- Licence: **Creative Commons Attribution-ShareAlike 3.0**
  (<https://creativecommons.org/licenses/by-sa/3.0/>).
- Changes: paths were flattened into point lists, scaled to a unit box, simplified
  and rounded. No SVG is shipped.

This file is **not** covered by the repository's MIT licence. Any modified version
must keep this attribution and the same licence.

It is built by `datasets/tools/build_stroke_resource.py`. Decision: ADR-0064.
