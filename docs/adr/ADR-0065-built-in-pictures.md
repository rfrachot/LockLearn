# ADR-0065 — Pictures for words, first with emoji

## Status

Accepted on 2026-12-27 at the maintainer's request ("add pictures to the kanji"),
written with AI assistance. The choice of emoji for the first version is an
implementation decision and may be revised by the maintainer. Extended by ADR-0066 the
same day: words that emoji cannot show have a bundled pictogram.

## Context

A picture is often easier to remember than a translation. Packs were designed for
images (ADR-0018, `SPEC_V1.md` §12): Assets, image facets and image blocks exist in
the content schema. Nothing renders them yet (P7.3), and a Pack with images must be
signed with the production key, which does not exist yet.

## Decision

- The frontend holds a short list of Japanese words and kanji with an emoji for each
  (`frontend/src/illustrations.ts`). The device draws the emoji: no file, no network
  call and no licence to carry.
- Only words that contain a kanji are listed, matched on the whole text and only for
  Japanese. Kana alone are ambiguous (き is a letter, a tree or a feeling).
- A word without a plain picture has none. A doubtful picture teaches a wrong meaning.
  川 has none: the closest emoji shows mountains, and would be taken for 山.
- A picture never appears before the answer: it would give it away. It is shown when a
  card is introduced, with the answer in Learn and Quiz, and in the writing practice,
  where the meaning is part of the question.
- The Pictures game asks for a word with its picture. Like the other games it changes
  no review. Cards that count and ask with an image stay in P7.3.
- Pictures are hidden from screen readers: the texts next to them say the same.

## Consequences

- The drawing style depends on the device, and an old device may miss some emoji.
- The list only covers concrete words, mostly beginner vocabulary.
- When a Pack brings its own images, they take the place of the emoji for its words.

## Alternatives considered

- Image files in a Pack: the target, blocked by the signing key and by the renderer.
- A bundled set of drawings: heavier, with a licence and attribution to carry, for
  little gain on concrete words.
