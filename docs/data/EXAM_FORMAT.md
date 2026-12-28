# Exam paper format, version 1

How an authored Pack writes a timed exam: case studies of the same Pack, one clock, one mark
(ADR-0073). The recipe is `datasets/recipes/authored_pack.py`; `workshop-test` in
`datasets/src/exercise_demo/pack.jsonl` is an example.

## 1. The record

One record of kind `exam_paper`.

| Field | Required | Content |
|---|---|---|
| `title` | yes | text, per language |
| `minutes` | yes | 1 to 600 |
| `cases` | yes | ids of 1 to 10 different `case_study` records, in order |
| `scale` | no | decimal string up to 1000: the mark is given out of it, such as `"20"` |
| `labels` | no | `false` removes the help that names the keys of a balanced table; `true` by default |
| `validity` | no | see `LESSON_FORMAT.md`, section 3 |

Points belong to the questions of the cases (`CASE_FORMAT.md`). Without a `scale`, the points
are the mark.

## 2. How it runs

- The server keeps the clock. It does not stop when the page is closed, and the exam is
  closed at its end even with no page open, or at the next start of Home Assistant.
- What is typed is saved as it goes. A save that arrives up to five seconds late still counts.
- Nothing is corrected before the end: no hint, no verdict, no answer, in any command.
- When `labels` is `true`, the learner can still turn the names off before starting.
- An answer that cannot be read is shown once when handing in. It can be corrected, or handed
  in as it is, for no point. At the end of the time it earns nothing.
- An error carried from an earlier question of the same case costs once.
- Afterwards, the questions that lost points are listed with their corrections. A card moves
  under the same rule as in a case.
