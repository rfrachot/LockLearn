# ADR-0062 — Learning orientation, long-session notice and child time limit

## Status

Principle accepted by the maintainer on 2026-12-26 (indirect questions, fixed
table, everything editable, child-worded questionnaire, advisory notice, owner
hard limit for a child). Written on 2026-12-27 with AI assistance. The question
list and the table below are **proposed version 1** and are the maintainer's to
adjust before UX-R.2b implements them.

Normative source: `SPEC_V1.md` §0.3. Study: `docs/ux/redesign/02-fonctionnalites.md`.

## Context

Learners do not share one goal. The maintainer's example: for kanji, reading
matters more than writing at first for some, the reverse for others. One
default for everyone is wrong for most. `SPEC_V1.md` §18 already has presets
(`child`, `standard`, `intensive`, `custom`) that set pace only.

Mini-games may be played without limit. `SPEC_V1.md` §53.1 already says that
fatigue must not be turned into artificial failures.

## Decision

### Questionnaire

Three questions, asked at first use of a Profile. Wording lives in the
translation catalog; identifiers are stable.

| Id | Question (adult wording, indicative) | Answers |
|---|---|---|
| `goal` | What would you like to be able to do in three months? | `read`, `write`, `exam`, `explore` |
| `time` | How much time do you have on a normal day? | `short` (about 5 min), `medium` (about 15 min), `long` (30 min or more) |
| `play` | Do you enjoy learning through games? | `yes`, `sometimes`, `no` |

A child Profile gets the same identifiers with child wording, and `goal`
without `exam`. The questions are about the child's own wishes, whoever types.

### Orientation

The orientation is the `goal` answer:

| `goal` | Orientation |
|---|---|
| `read` | `reading_first` |
| `write` | `reading_and_writing` |
| `exam` | `exam_preparation` |
| `explore` | `discovery` |

### Preset table, version 1

| Setting | `reading_first` | `reading_and_writing` | `exam_preparation` | `discovery` |
|---|---|---|---|---|
| Recognition and reading cards | on | on | on | on |
| Writing cards (unguided drawing that counts, ADR-0058) | off | on | off | off |
| Guided drawing | available | featured | available | featured |

| Setting | `short` | `medium` | `long` |
|---|---|---|---|
| Pace preset (§18) | 3 new cards a day, short session | `standard` | `standard`; `intensive` when the orientation is `exam_preparation` |
| Long-session notice threshold | 20 min | 30 min | 45 min |

| Setting | `yes` | `sometimes` | `no` |
|---|---|---|---|
| Mini-games on the home screen | featured | listed | not shown on home, still reachable from Play |

For a child Profile, whatever the answers: the pace never exceeds the `child`
preset and the notice threshold is 15 minutes.

### Rules

- The mapping is a pure function in the backend core: same answers and same
  table version, same settings. No AI model, no randomness, no history.
- It drives preferences only. It cannot change a permission, an invariant of
  `SPEC_V1.md` §133, or the rule that a visible answer never promotes a card.
- The app shows the orientation, each setting it chose and the answer that led
  to it, before applying. Applying is an explicit action.
- Every setting stays editable afterwards. A setting the user edited is no
  longer overwritten when the questionnaire is retaken, unless the user asks.
- Retaking the questionnaire never changes existing progress, review history
  or card state. Turning writing cards off suspends their scheduling; it does
  not delete their progress.
- Stored per Profile: the answers, the orientation, the table version and the
  date. Nothing else is inferred or tracked.
- A later table version is never applied silently to an existing Profile; it
  is offered as a suggestion.
- Existing Profiles keep their settings and see an invitation, not a forced
  questionnaire.
- Reading and writing these values goes through WebSocket commands with the
  backend ACL used for Profile settings.

### Long-session notice (advisory)

- Shown once per sitting when continuous activity passes the Profile's
  threshold, between two questions or two game rounds, never during one.
- It offers to stop or to continue. Continuing has no penalty and the notice
  does not come back in that sitting before the same duration has passed again.
- It is advice only, so the interface measures it; no backend state is needed.

### Daily time limit for a child Profile (enforced)

- Optional, set by an owner of a Profile that uses the child preset, between
  10 and 240 minutes a day. Only an owner can change or remove it.
- The backend measures activity from the events it records: session answers
  and practice or game rounds. Mini-games therefore report their rounds as
  practice events.
- When the allowance is used up, the backend refuses to start a session, to
  serve a next question or to start a game round, with the code
  `daily_time_limit` and the time of the next reset. The question in progress
  can still be answered.
- The day resets at midnight in the Profile's time zone.
- The interface shows the remaining time and a calm end-of-day screen. It is
  not the enforcement.
- This is a family rule, not a security boundary: it does not claim to resist
  a person who controls the device or the Home Assistant account.

## Alternatives considered

- **Ask directly for each setting.** Rejected: a beginner cannot judge
  "writing cards on or off".
- **Infer the orientation from behaviour or with a model.** Rejected: opaque,
  not reproducible, and AI at run time is out of scope.
- **Orientation as a hidden mode.** Rejected: the user must see and be able to
  change every consequence.
- **Hard limit for everyone.** Rejected by the maintainer: adults decide for
  themselves.
- **Limit enforced by the interface only.** Rejected: any other client or tab
  would bypass it.

## Consequences

- A small pure module and its table tests in the backend core; a schema
  addition for the stored answers and for the child limit.
- The table is documentation and code at once: a change is a new version, a
  changelog entry and a test update.
- Mini-games need practice events even though they never change SRS.
- The questionnaire must stay short; a fourth question needs a new version of
  this ADR.
