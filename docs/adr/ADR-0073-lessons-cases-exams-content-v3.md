# ADR-0073 — Lessons, case studies, timed exams, dated content: content schema v3

**Status:** Accepted on 2026-12-28 by the maintainer, written with AI assistance.

## Context

Lessons, exercises, cases and exam papers need new content. Every closed list in
`content.db` is a SQL `CHECK`, and each content schema version must be read for ever,
because signed Packs carry it. Seven packages each adding tables would mean seven versions.

## Decision

### One schema change, documents inside

Content schema v3 is defined once, in EX.1. The new tables hold identity, order and links;
the body is a JSON document with its own `format` number, checked by the backend at build
and at installation. Later packages add document formats, not SQL.

| New table | Content |
|---|---|
| `exercise_models` | exercise item, model version, hash, document |
| `reference_tables`, `reference_entries` | key, label, parent, search text |
| `lessons`, `lesson_sections` | order, level, title, body, plain text for search |
| `lesson_links` | section to item, both ways |
| `case_studies`, `case_questions` | shared draw and documents; question, points, skill |
| `exam_papers` | parts, scale, duration |
| `content_validity` | period, edition, what replaces it |
| `facet_terms` | text of a facet when language and script do not tell it |

Two existing lists grow: `learning_items.content_type` gets `notion` and `exercise`;
`provenance_records.object_type` gets `lesson`, `case_study`, `exam_paper` and
`reference_table`. `answer_semantics`, `grading_policy_kind` and `facets.kind` do not
change: `reserved_rule_based`, `rule_based_reserved` and `structured` were waiting for this.

**The upgrade is not automatic.** A new generation starts as a copy of the previous one,
then runs `CREATE TABLE IF NOT EXISTS`, which leaves the old `CHECK` in place. Tried on
2026-12-28: an `exercise` item is refused in a copied v2 catalog, and accepted after the
table is rebuilt in the working copy, with no broken foreign key. The builder will
rebuild both tables when the previous generation is older than v3. v1 and v2 Packs are
still accepted, and an active v2 generation still opens: it just has no exercise.

### Lessons

- A closed AST of its own: heading, paragraph, ordered and plain list, table, callout,
  formula (fraction, exponent, index), image with alternative text and caption, simple
  diagram (steps or tree). The AST of cards does not change.
- Limits per section †: 2 048 nodes, 64 KiB of text, tables of 12 by 100. No HTML, no
  Markdown at display time.
- Reading is an exposure. It writes `lesson_progress`, never a review event.

### Case studies

- A case has its own variables and steps, in the exercise format, drawn once. Documents
  and questions share the draw.
- A question names the exercise whose skill it feeds. It counts for that card only if the
  card is introduced and due; otherwise it is practice, as an early review would spoil
  the schedule. The learner sees which.
- Correction comes after each question, or at the end if the learner prefers. Errors are
  carried between questions only while no correction was shown.
- Typing is saved on the server (`case_answers`), so that a case resumes on another device.

### Exams

- `exam_papers` gives parts, points and duration. The server fixes the end time when the
  exam starts; pausing does not stop it. A late answer is refused after five seconds † and
  the exam is closed by the server, even if no page is open.
- Drafts saved before the end are graded. No correction and no field result is sent before.

### Dated content

- `content_validity` has `valid_from`, `valid_until`, an edition label, and `flag` or
  `retire`. The local date of the Profile decides.
- `flag` shows a notice. `retire` stops new cards and reviews and keeps the progress: it
  is worked out at each selection, not written into it. The replacement is proposed.

### Tracks without direction

`tracks.source_language` and `target_language` already accept NULL. A Pack that declares no
direction gives a Track with its content language as source and no target; its cards are
those enabled by default. Tracks with a direction do not change.

### State schema

Each package adds only what it uses: v7 in EX.2 (`exercise_draws`, two columns), v8 in EX.5
(`lesson_progress`), v9 in EX.6 (`case_attempts`, `case_answers`), v10 in EX.7
(`paper_attempts`, two columns). Each has its migration and its test from v6.

### Added while building EX.1

- `facet_terms` was not planned. Until now the text of a facet was found by its language and
  script, which cannot separate a question from an answer in the same language.
- A notion gives one LearningItem per language, because a Track holds one language.
- Images are open to a user who has a Track on a Pack of the same dataset. A refused and a
  missing image get the same answer.
- New tables are merged again from every installed package at each build, and an empty one
  is left out of the content hash.

### Added while building EX.5

- The format of lessons and periods is in `docs/data/LESSON_FORMAT.md`.
- The catalog keeps the lessons of the installed Pack version only. A Track that has not
  taken this version yet reads them too; its cards do not change.
- The place is the first visible block, not a scroll offset: it holds on another screen
  width. The panel watches blocks, because Home Assistant decides which element scrolls.
- The panel links a card to its lesson only once the correction is shown, and opens it over
  the session. It would give the answer away before.
- A user who may only look at a Profile reads its lessons and leaves no trace.
- Retired items are left out of the selection, the counts and the prerequisites.

### Added while building EX.6

- The format is in `docs/data/CASE_FORMAT.md`.
- For the engine, a case is one exercise model: one calculation, one list of fields. Each
  question is a slice of it. Carried errors work across questions without a new rule, and
  "nothing before the answer may show it" is checked for the whole case.
- Drafts live with the answers (`case_answers`), not in a separate `session_drafts`: a case
  is not a session.
- An attempt keeps the text and the draw it started with. A new version of the Pack never
  breaks a case under way.
- Two corrections: after each question, or all at the end. In the first one, answers that
  were shown stop excusing later errors.
- A question moves the card of its exercise only when its review is due, once in a case.
  Repeating a case would otherwise push the same card up several times in one evening.
- One attempt is open per Track and case. Starting over leaves it without a result.
- An export holds finished cases only, with their seed and no text of the Pack.

### Added while building EX.7

- The format is in `docs/data/EXAM_FORMAT.md`.
- An exam is a list of cases corrected at the end, under one clock. Each part is a case
  attempt, so drawing, drafts, grading and carried errors have no second version. The
  commands of cases do not find a part while its exam is open.
- The table is `paper_attempts`: `exam_attempts` already holds the exams made of cards.
- The server closes an exam: a Home Assistant timer, a check at startup, and a check at each
  reading. A lock keeps a late save and the closing apart. There is no pause.
- Five seconds of grace cover the last save of a slow phone.
- Cases and exams fire no Home Assistant event of their own. Only the review of a card does,
  as anywhere else, and it holds no text.
- Diagnostics count draws, sections read, cases and exams, and name none.
- Notifications leave exercises out, and games and writing hold simple pairs only.
- The standalone app keeps its shell only: exercises, cases and exams need the server. If
  UX-R.12 adds offline cards, it has to leave them out.

### Added while building EX.9

- Free practice is a quiz session with `practice: true` and the list of its cards. The
  session keeps the answers and the draws; no `ReviewEvent` is written, so schedule,
  statistics and streak do not see it. No schema change.
- Prerequisites and daily limits protect the schedule. Practice leaves it alone, so only a
  suspended or retired card stays out. A skill with a card in each direction is asked once.
- The dashboard tells whether a Track has signs to draw (`has_drawing`), from the script of
  its facets.

## Consequences

- A Pack built for v3 is refused by an older LockLearn, with the existing message.
- Search inside lessons is a plain search on normalized text: enough for a few hundred
  sections. SQLite full-text search can come later without changing Packs.
