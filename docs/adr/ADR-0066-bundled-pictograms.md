# ADR-0066 — Bundled pictograms for the words emoji cannot show

## Status

Accepted on 2026-12-27. The maintainer chose an open pictogram library before their
own images. The library and the technical choices were made with AI assistance and can
be revised. Extends ADR-0065; same approach as ADR-0064.

## Context

Emoji show objects well, but hardly any verb, adjective or position. These are a large
part of beginner vocabulary. A signed Pack with images still waits for the production
key and for the image renderer (P7.3).

## Decision

- LockLearn ships a selection of **Mulberry Symbols** 3.6.1 (© Steve Lee, CC BY-SA 4.0),
  drawn for people who communicate with pictures: one plain idea per drawing.
- `frontend/src/pictograms.json` is the list: symbol → Japanese words. It was written
  by hand for LockLearn, after looking at each drawing. The rules of ADR-0065 hold:
  words with a kanji only, whole text only, no doubtful picture, never before an answer.
- A pictogram replaces the emoji of its word when it is clearer (今日, 食べる, 洗う…).
  Emoji remain for the others: they weigh nothing.
- `frontend/scripts/build-pictograms.mjs` builds the images from the release archive,
  whose SHA-256 is pinned. Chromium draws each SVG as an image, where scripts and links
  are inert; only 256-pixel WebP files ship. No third-party markup reaches the page.
- The files sit in `custom_components/locklearn/frontend/pictograms/` with their licence
  notice, and are served like the fonts. The browser loads one when it is shown.
  `npm run check:bundle` limits them to 24 KiB each and 3 MiB in total.
- "Sources & Licences" shows the attribution.

## Alternatives considered

- **ARASAAC**: larger, but its licence forbids commercial use, which `LICENSING.md`
  excludes.
- **Shipping the SVG files**: sharper, but third-party active content to sanitise.
- **Every symbol of the library**: over 3 000 files, most without a word to illustrate.
- **Loading them from the web**: refused, LockLearn works without third-party servers.

## Consequences

- The integration grows by about 2 MB.
- Some drawings are European: a red letter box, for example. The word stays clear.
- Another version of Chromium may give other bytes for the same drawings.
- 川 and 待つ still have no picture: no symbol shows them plainly.
