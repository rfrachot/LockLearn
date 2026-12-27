# ADR-0064 — Stroke data ships with the integration

## Status

Accepted on 2026-12-27 as an implementation choice, written with AI assistance. The
maintainer asked to start drawing practice now; this choice removes the wait for the
production signing key and can be reversed without touching user data.

Normative source: `SPEC_V1.md` §0.2 (stroke models derived at build, separate licence
boundary, point lists only). Related: ADR-0058, ADR-0063.

## Context

UX-R.7 planned stroke data as a signed content package. Signed publication needs the
production key, which only the maintainer can create. A development key must never be
trusted by installations, so it cannot deliver anything to users.

## Decision

- The stroke models are a resource file of the integration, in
  `custom_components/locklearn/strokes/`, next to its licence notice. It has the same
  origin and the same trust as the code: whoever can change it can change the code.
- It is built by `datasets/tools/build_stroke_resource.py` from a pinned KanjiVG
  release. The same archive gives the same bytes. The file states its source, release,
  archive digest, licence and attribution.
- It covers every kana and the 2 965 kanji of JIS X 0208 level 1: about 430 kB
  compressed.
- It is read once at start, outside the event loop, and each character is decoded when
  it is needed. If the file is missing or damaged, only drawing is unavailable.
- It stays under CC BY-SA 3.0, apart from the MIT code and the CC BY-SA 4.0 content.
  "Sources & Licences" shows the attribution carried by the file.
- Cards are linked to strokes by the characters of their texts, so existing Packs need
  no change.

## Alternatives considered

- **Wait for the signed package.** Correct, but it blocks a feature on an unrelated
  manual step.
- **Trust the development key.** Refused: every key in the registry is trusted by every
  installation.
- **All KanjiVG characters.** Twice the size for kanji that no planned content teaches.

## Consequences

- An update of the stroke data follows a release of the integration.
- Kanji outside JIS level 1 cannot be drawn yet. If content teaches one, extend the
  character list or publish a signed package.
- Drawing evaluation is limited per Home Assistant user instead of per connection
  (ADR-0058): a stricter limit that a second tab cannot avoid.
