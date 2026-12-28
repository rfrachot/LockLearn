# Case study format, version 1

How an authored Pack writes a case study: one statement, documents to read, several
questions that share the same drawn values (ADR-0073). The recipe is
`datasets/recipes/authored_pack.py`; `village-planters` in
`datasets/src/exercise_demo/pack.jsonl` uses everything on this page. Blocks, variables,
steps and fields are those of `EXERCISE_MODEL.md`.

## 1. The record

One record of kind `case_study`.

| Field | Required | Content |
|---|---|---|
| `title` | yes | text, per language |
| `model` | yes | the common part, see section 2 |
| `questions` | yes | 1 to 40 questions, in order, see section 3 |
| `validity` | no | see `LESSON_FORMAT.md`, section 3 |

## 2. The common part

| Field | Required | Content |
|---|---|---|
| `model_version` | yes | integer, raised when the calculation changes |
| `languages`, `default_language` | yes | those of the Pack |
| `statement` | yes | what the case is about |
| `documents` | no | up to 20 papers: `key`, `title`, `blocks`, and `annex` |
| `variables`, `situations`, `constraints`, `tables`, `steps` | no | one calculation for the whole case |

A document with `"annex": true` starts folded. All of them stay beside the answers, or one
touch away on a phone.

## 3. A question

| Field | Required | Content |
|---|---|---|
| `key` | yes | name, unique in the case; keep it when the text changes |
| `points` | yes | decimal string, 0.01 to 1000 |
| `title`, `statement`, `fields`, `solution` | yes | as in an exercise |
| `mistakes`, `hints` | no | as in an exercise |
| `links` | no | lesson sections, as `lesson/section` |
| `skill` | no | id of the exercise whose card this question feeds |

Names of fields and mistakes are unique in the whole case.

## 4. What is refused

- A value that any question asks for, shown in the statement, a document, a hint or
  another question. It may appear in a `solution`, unless a later question asks for it.
- A field shown outside its own question.
- More than 256 KiB, 256 fields, 256 steps or 8192 nodes for the whole case.
- A model that fails on one of the 1000 draws of the build, as for an exercise.

The installation checks the case again, without the draws. A case can also be a part of a
timed exam: see `EXAM_FORMAT.md`.

## 5. How it is graded

- **After each question** (default): questions are corrected in order. The right answers
  are then known, so an old error excuses nothing any more.
- **All at the end**: an error carried from an earlier question costs once.

The points of a question are its share of right answers, to the hundredth. A question
moves the card of its `skill` only when that card was already learned and its review is
due, once at most in a case. Otherwise it is practice.
