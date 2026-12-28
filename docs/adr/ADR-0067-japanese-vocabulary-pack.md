# ADR-0067 — Japanese vocabulary Pack, signed with a development key for one instance

**Status:** Accepted on 2026-12-28. The maintainer asked for a vocabulary of at least
500 words, verbs included, signed with the development key. The word list and the
technical choices were made with AI assistance and can be revised.

## Context

The Starter teaches 100 kana, then the reading of 20 words. It has no verb and no
meaning, so nearly every picture of ADR-0065 and ADR-0066 stayed out of sight. A public
Pack needs the production signing key, which does not exist yet.

## Decision

- A **separate Pack**, `locklearn:pack:japanese-vocabulary`, not a new Starter version:
  words are open from the first day, without going through the kana first, and nobody's
  progress on the Starter moves.
- 622 words, 142 of them verbs, in `datasets/src/japanese_vocabulary.jsonl`. They were
  written for LockLearn (CC BY-SA 4.0), starting from the words that have a picture: 498
  do. Record ids are permanent: append words, never renumber them.
- Each word has a French and an English meaning, both ways: four cards, so four
  directions when a Track is created.
- The reading is shown above the kanji (`ruby_segments`) when a card is learned, not in
  the question of a quiz (changed by ADR-0068). The kana of the word decide where each reading goes; when two
  splits are possible, the reading covers the whole word.
- The recipe refuses two words with the same Japanese, French or English text: a
  question must have one right answer. This is why some meanings carry a precision in
  brackets.
- Writing, reading and word class of every word were compared with JMdict on
  2026-12-28. JMdict was a check only: none of its text is in the Pack.
- **No development key on `main`.** The repository holds the source, the recipe and the
  build config, not the signed file. `scripts/add_development_dataset.py` adds the
  signed file and the public key to a copy of the integration made for one private Home
  Assistant, and refuses to edit the repository.

## Consequences

- The bundled Japanese font grows from one to three kanji slices (549 kanji, about
  160 KB). A browser downloads only the slices a screen needs.
- Installing LockLearn on that instance from `main` needs this step each time. Without
  it the Pack already installed stays, but it could not be installed again.
- The development key is valid until 2027-06-27. To publish the Pack: create the
  production key, change `signing_key_id`, raise the version and build again.
- A Pack of this size showed that two queries read every word for each card: a quiz
  answer took over two seconds. They now follow the keys of the card, and a test reads
  their plans.
- Known limit: quiz choices are picked by content type before tags, so a verb can be
  offered among nouns. Word class and theme are stored as tags for a later correction.
