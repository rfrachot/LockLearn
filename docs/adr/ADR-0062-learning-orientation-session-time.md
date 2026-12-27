# ADR-0062 — Learning orientation, long-session notice and child time limit

## Status

Principle accepted by the maintainer on 2026-12-26 (indirect questions, fixed
table, everything editable, child-worded questionnaire, advisory notice, owner
hard limit for a child). Written on 2026-12-27 with AI assistance.

Version 2 of this ADR, 2026-12-27: the maintainer asked for more questions, so
that the questionnaire replaces settings that were hard to understand, and
accepted the list below as a first version. It replaces the first draft, which
had three questions. The numbers marked † were chosen during implementation
(UX-R.2b) and stay the maintainer's to adjust.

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

Six to eight questions for an adult, four for a child. Each can be skipped.
Wording lives in the translation catalog; identifiers are stable.

| Id | Question (adult wording, indicative) | Answers |
|---|---|---|
| `goal` | What would you like to be able to do in three months? | `read`, `write`, `exam`, `explore` |
| `exam_date` | When is your exam? (only after `exam`) | a date |
| `time` | How much time do you have on a normal day? | `short` (about 5 min), `medium` (about 15 min), `long` (30 min or more) |
| `play` | Do you enjoy learning through games? | `yes`, `sometimes`, `no` |
| `level` | Where are you now? | `beginner`, `basics`, `comfortable` |
| `answer_mode` | How do you prefer to answer? | `choose`, `type`, `mix` |
| `reminder_time` | When would you like a reminder? | `morning`, `day`, `evening`, `never` |
| `reminder_amount` | How often? (not after `never`) | `light`, `regular`, `sustained` |

A child Profile gets `goal` (without `exam`), `time`, `play` and `level` with
child wording. Reminders stay an adult's decision. The questions are about the
child's own wishes, whoever types.

Not asked: a "learning style", which has no solid evidence behind it, and any
memory-algorithm setting.

### Orientation

The orientation is the `goal` answer; it is empty when `goal` is skipped:

| `goal` | Orientation |
|---|---|
| `read` | `reading_first` |
| `write` | `reading_and_writing` |
| `exam` | `exam_preparation` |
| `explore` | `discovery` |

### Preset table, version 1

| Setting | `reading_first` | `reading_and_writing` | `exam_preparation` | `discovery` |
|---|---|---|---|---|
| Writing cards (unguided drawing that counts, ADR-0058) | off | on | off | off |
| Guided drawing | available | featured | available | featured |

Recognition and reading cards are always on: this is not a setting.

| Setting | `short` | `medium` | `long` |
|---|---|---|---|
| New cards a day / cards per session | 3 / 10 † | `standard` preset | `standard`; `intensive` when the goal is `exam` |
| The same for a child | 2 / 5 † | `child` preset | `child` preset |
| Long-session notice threshold | 20 min | 30 min | 45 min |

| Setting | `yes` | `sometimes` | `no` |
|---|---|---|---|
| Mini-games on the home screen | featured | listed | not shown on home, still reachable from Play |

| `answer_mode` | `choose` | `type` | `mix` |
|---|---|---|---|
| Quiz format offered first | multiple choice | typed answer | mixed |

| `reminder_time` | `morning` | `day` | `evening` | `never` |
|---|---|---|---|---|
| Active hours † | 07:00–12:00 | 09:00–18:00 | 17:00–22:00 | unchanged |
| Quiet hours † | 21:00–07:00 | 21:00–08:00 | 22:00–08:00 | unchanged |

| `reminder_amount` | `light` | `regular` (also when skipped) | `sustained` |
|---|---|---|---|
| Reminders a day † | 1 | 3 | 5 |

Reminders stop at five because the scheduler sends at most one an hour and the
shortest active hours last five. `never` sets the daily budget to zero.

`level` changes no setting: `basics` and `comfortable` offer the existing level
test. For a child Profile, whatever the answers, the pace never exceeds the
`child` preset and the notice threshold is 15 minutes.

### Effects outside the Profile

- **Reminders.** A daily budget alone sends nothing: a Track also needs a count.
  A Track without its own count now follows a default count of its Profile,
  which only the questionnaire sets. A Track with its own count keeps it, zero
  included. Existing Profiles have no default count, so nothing changes for them.
- **Exam date.** It is stored on the Profile. A Track without its own target date
  follows it in the load forecast, and "My learning" shows the new cards needed
  each day. It never raises a quota by itself.

### Rules

- The mapping is a pure function in the backend core: same answers and same
  table version, same settings. No AI model, no randomness, no history.
- It drives preferences only. It cannot change a permission, an invariant of
  `SPEC_V1.md` §133, or the rule that a visible answer never promotes a card.
- The app shows the orientation, each setting it chose and the answer that led
  to it, before applying. Applying is an explicit action.
- Every setting stays editable afterwards. A setting the user edited is no
  longer overwritten when the questionnaire is retaken, unless the user asks
  for that setting. "Edited" means that the value is neither the one last
  applied by the questionnaire nor, the first time, the one of the preset.
- A skipped question leaves its settings as they are.
- A setting that no screen reads yet is stored and labelled as not used yet:
  writing cards, guided drawing, games on the home screen and the notice.
- Retaking the questionnaire never changes existing progress, review history
  or card state. Turning writing cards off suspends their scheduling; it does
  not delete their progress.
- Stored per Profile: the answers, the orientation, the table version, the
  date and the values last applied. Nothing else is inferred or tracked.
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

- A small pure module and its table tests in the backend core. The answers live
  in the JSON settings of the Profile under a reserved key that normal Profile
  editing refuses, so there is no database migration.
- The table is documentation and code at once: a change is a new version, a
  changelog entry and a test update.
- Mini-games need practice events even though they never change SRS.
- The questionnaire must stay short: eight questions at most, and a new question
  needs a new version of this ADR.
- "Target retention" has no effect on any calculation. It leaves the Track form;
  its stored value is kept.
- The remaining technical settings are folded and reworded with the management
  screens (UX-R.6).
