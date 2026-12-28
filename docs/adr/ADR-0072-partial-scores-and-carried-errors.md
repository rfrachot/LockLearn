# ADR-0072 — Answers with several fields: partial score, carried errors, SRS signal

**Status:** Accepted on 2026-12-28 by the maintainer, written with AI assistance. The
thresholds † were accepted and may be adjusted after real use.

## Context

The SRS knows right, wrong, "I don't know" and unrecognized. An exercise may have ten
fields, nine of them right. Counting it as wrong sends a nearly mastered skill back two
boxes; counting it as right hides the gap.

## Decision

### Result of a field

Checked in this order:

1. `blank`, or `unrecognized` when the text cannot be read. An unrecognized answer blocks
   the submission: the learner corrects it, and nothing is recorded. In an exam that ends
   by itself, it is worth zero and is shown as unreadable, not as wrong.
2. `correct`.
3. `carried`: wrong value, right method. The calculation is run again with the learner's
   own earlier wrong results in place of the expected ones; the answer matches. It earns
   the full weight. A blank or zero earlier result cannot be carried, otherwise writing 0
   everywhere would earn points.
4. `known_mistake`: matches a mistake described by the Pack, and shows its message.
5. `partial`: part of a field made of items is right (`EXERCISE_MODEL.md`, section 5).
6. `wrong`.

The score is the weight earned divided by the total weight. An earlier error always costs
its own field, so an exercise with a carried error never reaches 100 %.

### From score to SRS — rule `partial_credit`, version 1

| Case | Event result | Long review | Short steps |
|---|---|---|---|
| 100 % | `correct` | success, next box | step passed |
| ≥ 80 % † and every `key` field correct or carried | `partial` | success, **same box**, no easier | same step again |
| ≥ 50 % † otherwise | `partial` | relearning today, **box kept** | first step again |
| < 50 % † | `wrong` | relearning, two boxes down | first step again |
| All blank, or "I don't know" | `idk` | as today | as today |

- `review_success(promote_box=False)` and `review_failure(demote=False)` already do what
  the two middle rows need. Short steps need one new outcome, "hold".
- The rule version and the score are stored with the event. Changing a threshold makes
  version 2; past events are not judged again unless a recompute is asked for.
- The signal is `verified_exercise`: strong if at least one field is written by the
  learner, medium if everything is a choice. A hint reduces it, as today.
- Statistics count `partial` apart. The success rate counts it as its score.
- An exam still does not change boxes (SPEC §3.4).

## Alternatives considered

- *All or nothing*: simple, but discourages long exercises and distorts intervals.
- *Interval proportional to the score*: finer, but hard to explain, and the simulation of
  ADR-0035 would have to be redone.
- *One card per field*: fields of one exercise are not separate skills, and a single
  answer would move ten cards.

## Consequences

- A Pack author who marks no `key` field accepts that 80 % is enough.
- The SRS simulation has a profile with partial scores, `standard_exercises`: 66 % right,
  16 % held, 10 % learned again. It stays sustainable over 180 days.
