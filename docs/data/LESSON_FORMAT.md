# Lesson and dated content format, version 1

How an authored Pack writes its lessons and says how long a content is valid (ADR-0073).
The recipe is `datasets/recipes/authored_pack.py`; the demonstration Pack
(`datasets/src/exercise_demo/pack.jsonl`) uses everything on this page.

## 1. Lesson

One record of kind `lesson`, in reading order.

| Field | Required | Content |
|---|---|---|
| `title` | yes | text, per language |
| `sections` | yes | the parts to read, in order |
| `validity` | no | see section 3 |

A section is what the reader shows at once.

| Field | Required | Content |
|---|---|---|
| `key` | yes | name, unique in the lesson; keep it when the text changes |
| `title` | yes | text, per language |
| `level` | no | 1 to 4, place in the contents; 1 by default |
| `blocks` | yes | the body |
| `links` | no | ids of the notions and exercises that practise it |

An exercise can make the same link from its side: `links` of its model holds
`lesson/section`. Both ways give the list of cards under a section, and the way back to
the section after a mistake.

The reading position belongs to the key of the section. A section with a new key is a new
section, not read yet.

## 2. Blocks

The blocks of `EXERCISE_MODEL.md` §4 without drawn values, and two more.

| Block | Fields |
|---|---|
| `heading` | `level` 2 to 4, `children` |
| `paragraph` | `children` |
| `list` | `ordered`, `items` |
| `table` | `caption`, `header`, `rows` |
| `two_sided` | `layout` `list` or `t`, three column names, `rows`, `total` |
| `callout` | `tone`, `title`, `children` |
| `formula` | `children`: text, fraction, power, index |
| `image` | `asset_id`, `alt` (required), `caption` |
| `diagram` | `layout` `steps` or `tree`, `nodes` of `label`, `detail`, `children` |

The list is closed: an unknown block, an unknown field, HTML or Markdown is refused when the
Pack is built and again when it is installed. A text that looks like HTML is shown as a text.

## 3. Validity

`validity` is accepted on a notion, an exercise and a lesson.

| Field | Content |
|---|---|
| `valid_from`, `valid_until` | dates as `2026-12-31`, both included |
| `edition` | short label shown to the learner |
| `after_end` | `flag` (default) or `retire` |
| `replaced_by` | id of a record of the same kind of object |

At least one date or an edition is needed, and `retire` needs `valid_until`. The local
date of the Profile decides.

- `flag`: the content stays, with a notice.
- `retire`: a card gets no more new questions or reviews, and a lesson leaves the contents.
  Progress and history stay. The lesson screen lists what ended and what replaces it. A card
  that needed a retired card is no longer blocked by it.

A retired answer may still be a wrong choice of a quiz.
