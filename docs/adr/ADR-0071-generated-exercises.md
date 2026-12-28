# ADR-0071 — Generated exercises: declarative models, server-side draws

**Status:** Accepted on 2026-12-28 by the maintainer, written with AI assistance.
Format: `docs/data/EXERCISE_MODEL.md`.

## Context

Practising a calculation needs new values each time. The quiz engine cannot do it: it
picks the wrong answers among other cards, wants four to six choices, and keeps blanks
for grammar. `rule_based_reserved` and the `structured` facet were reserved for this.

Two facts found in the code shape the decision:

- **A session sends everything.** `session/get` returns the `payload_json` of every
  question, including those not asked yet. Seed, formulas or expected values stored there
  would reach the client before the answer. Exams already avoid it: their answers are in
  `exam_attempts`, which is never sent.
- **A review event has no room for a draw**, and it must survive the session.

## Decision

- **One engine for every authored question.** A model with no variable is a fixed
  question. It covers two or three choices, the author's wrong choices and blanks in any
  subject. `core/quiz.py` does not change, so the Japanese Packs cannot regress.
- **A closed tree of operations**, `Decimal`, explicit rounding, hard limits. No `eval`,
  no text formula, no loop. The same code checks a Pack at build and at installation.
- **Server only.** The client gets the statement, the fields without their answers, and
  an opaque `draw_id`. Hints come from a command, one at a time: the server knows which
  were used and does not depend on what the client says.
- **`exercise_draws` in `state.db`** (schema v7): seed, exercise id, model version and
  hash, generator version, drawn values, expected answers, statement as shown, and the
  grading. `review_events` gets two nullable columns, `draw_id` and `score`.
- **Two ways to replay.** The stored statement and answers show the question exactly as it
  was, even after a Pack update. Seed and versions allow the calculation to be run again
  to find a fault. A content report carries the `draw_id`.
- **Progress belongs to the card.** Card identity stays
  `(learning_item, prompt_facet, answer_facet)`. A new model version does not touch it. A
  model that tests another skill must be a new exercise.
- **Introduction is a worked example.** A new exercise first shows a draw with its full
  solution, which is an exposure. The first question then uses another draw (invariant 28).
- **Profile export** holds ids, seeds, versions, values, answers and scores, but neither
  statement nor expected text. The existing session payloads of private Packs are
  stripped the same way.

## Alternatives rejected

- *Freeze the draw in `session_items.payload_json`*: leaks, as shown above.
- *Extend the quiz engine*: mixes two sources of wrong answers and puts at risk what works.
- *Text formulas with a parser*: one more language to secure; a tree is already parsed.
- *Generate many fixed questions at build time*: each would be a card, so progress would
  follow values instead of the skill.

## Consequences

- Six places list the verified review modes one by one (`stats`, `leeches`, `integrity`,
  `repositories` more than once, `beta5_polish`). EX.2 first moves them to one constant.
- Generated exercises need the server: they are left out of offline sessions (ADR-0061)
  and, at first, of notifications and games.
- Deleting a Profile deletes its draws; diagnostics report counts only.

## Details settled in EX.2

- An exercise is one LearningItem per language, written from one model that holds them
  all. The languages of the model are those of the Pack.
- A new question avoids the values of the last five draws of the card, within 20 tries.
- An exercise that cannot be drawn is left out of the session, with a warning in the log.
- If a Pack update changes the model while a question is open, the question is graded with
  its stored answers, without looking for carried errors.
- "Undo" opens the same draw again. The server counts the hints.
- "I know it" and "to review" are refused on an exercise: only an answer counts.
- Calibration, the earlier exams, games and notifications leave exercises out.
- The export holds answered draws only. The seed of an open question never leaves the
  server. An imported draw is computed again from its seed, if the model is the same.
