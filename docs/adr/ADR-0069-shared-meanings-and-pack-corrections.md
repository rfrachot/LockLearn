# ADR-0069 — Shared meanings in quizzes, and corrections of a bundled Pack

**Status:** Accepted on 2026-12-28. The maintainer asked to build on a review of the
vocabulary Pack made by another language model. Which proposals to keep, and the rules
below, were decided with AI assistance and can be revised.

## Context

The review of the 622 words of ADR-0067 found imprecise meanings and words that mean the
same. It advised to keep natural translations and to stop quizzes from offering two right
answers. Checking it showed three more problems: a verb was offered among nouns, a typed
answer had to repeat a whole translation ("regarder, voir"), and a bundled Pack already
installed was never updated.

## Decision

- **54 words corrected**, dataset version 1.1.0. Each proposal was checked. Refused, among
  others: "train électrique" for 電車 (nobody says it), "upper-body clothing" for 着る (a
  kimono is worn whole), the same word in French and English (the card screen finds a text
  by its content), and pictures judged by their name only (毛糸 is already a ball of wool).
- **The Pack version stays 1.0.0**: the words and cards are the same, only texts change.
  Tracks keep their pin, their cards and their progress, and show the corrections at once.
- **A translation is a list of meanings**: commas separate them, brackets hold a precision.
  Two words that share a meaning in any language are never offered together in a quiz.
- **Choices are close to the answer**: same language and script when there are enough, then
  the most tags in common (word class, theme). Known confusions still come first.
- **One meaning is enough when typed**, without its brackets, and without "to" in English.
  Cards that ask for the Japanese word still want that word.
- **A newer bundled dataset replaces the installed one** when the integration starts. It
  is part of the version the user chose to install, goes through the same checks, and never
  downgrades. This amends ADR-0017.
- **Pictures that needed guessing are gone or replaced.** All 261 drawings of the Pack were
  looked at: 20 left the bundle, and 角 (street corner) no longer shows horns.

## Consequences

- A Track with very few words may have too few safe choices for a question.
- よい is the only reading of 良い in the Pack: the data has no place for いい yet.
- The Pack still needs a read by someone fluent in Japanese before it is published.
