# ADR-0068 — Readings next to Japanese words, romaji until the kana are known

**Status:** Accepted on 2026-12-28. The maintainer asked for kana and romaji by default,
and for romaji to go once the kana are known by heart and read quickly. The thresholds
and technical choices were made with AI assistance and can be revised.

## Context

ADR-0067 showed readings above the kanji when a card is learned only. In quizzes and
games the same words had none, and the maintainer had not noticed that readings existed.
A beginner who cannot read kana yet gets no help from kana above a kanji.

## Decision

- **Kana above the kanji, romaji below the whole word**, in Learn, quizzes, games and the
  replay of missed cards. This replaces "not in the question of a quiz" in ADR-0067.
  Exams stay without any help.
- **A Profile setting**, `learning_preferences.reading_aid`: `auto` (default), `both`,
  `kana` or `romaji`. No schema change: Profiles without it follow the default.
- **`auto` removes the romaji of a word when every kana of its reading is fluent.** A kana
  is fluent when its "kana to romaji" card is in review at box 5 or more, which takes a
  right answer a week after the one before, and the median of its last three right
  answers without a hint is 4 seconds or less. That time includes finding the answer on
  screen. "I already know it" counts as fluent.
- Fluency is **worked out from the reviews each time**, over all the Tracks of the
  Profile. A forgotten kana leaves box 5, so its romaji come back.
- The Starter has no card for voiced kana or small ones: が follows か, and ゃ follows や.
- **A reading never gives the answer away.** When both sides of a card are Japanese
  (山 and やま) the kanji show no reading; when one side is romaji (あ and a), no romaji.
- Romaji spell each kana (`gakkou`, `koohii`), so that a learner can match them one by one
  and type them. The greetings こんにちは and こんばんは are written as they are said.
- `locklearn/reading/get` returns the readings of a Track and the fluent kana. Sessions,
  including those already started, are unchanged. If the call fails, words stay plain.

## Consequences

- Someone who never studies kana cards keeps the romaji until they change the setting.
- Romaji are hidden from screen readers, which already read the word.
- Two words written alike with different readings in one Track show no reading.
- The time limit is a first guess, to adjust after real use.
