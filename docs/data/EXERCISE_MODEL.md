# Exercise model format, version 1

**Status:** accepted on 2026-12-28 (EX.0). The decisions
behind it are in ADR-0071 (generation) and ADR-0072 (answers and grading). Values marked
† are first guesses, to adjust after real use.

An exercise model is one JSON document stored in a Pack. The backend draws values from
it, computes the expected answers and grades. A model is data: it holds no code, no
free-form expression and no HTML. The engine knows nothing about the subject taught.

One model belongs to one LearningItem of type `exercise`, which has one CardDefinition
(facets `statement` and `response`). Progress belongs to that card, never to a draw.

## 1. Document

| Key | Required | Content |
|---|---|---|
| `format` | yes | `1` |
| `model_version` | yes | integer, raised at each change of the model |
| `languages`, `default_language` | yes | BCP 47 tags of the texts |
| `variables` | no | what is drawn (section 2) |
| `situations` | no | written variants of the case (section 2) |
| `constraints` | no | conditions a draw must meet |
| `tables` | no | lookup tables: name, then key and value rows |
| `steps` | no | ordered named calculations (section 3) |
| `statement` | yes | blocks shown to the learner (section 4) |
| `fields` | yes | what the learner must answer (section 5) |
| `mistakes` | no | typical errors and their message (section 6) |
| `hints` | no | ordered blocks, each revealed on request |
| `solution` | yes | blocks shown after the answer, with the drawn values |
| `links` | no | lesson sections to go back to after a mistake (`LESSON_FORMAT.md`) |

Unknown keys are refused. Every number is a **decimal string** (`"0.2"`), never a JSON
number, so that no binary rounding can happen.

A model without variables is valid. This is how a Pack writes a fixed question with its
own wrong choices, or a sentence with blanks, on any subject.

## 2. Draw

```text
range    {"type": "range", "min": "2", "max": "12", "step": "0.5"}
choice   {"type": "choice", "values": ["5", "10", "20"]}
date     {"type": "date", "min": "2026-01-01", "max": "2026-12-31"}
```

A `choice` holds numbers, or texts with `"of": "text"`. A situation has an `id`, an
optional `weight`, and `set`: the names and values it gives, which statements, steps and
fields can then use. A name is defined once, by a variable, a situation or a step.

- The seed is 128 random bits, made by the backend. It is never sent to the client.
- Each variable is derived from SHA-256 over: generator version, seed, exercise id,
  model version, attempt number, variable name. Bias is removed by rejection. Python's
  `random` is not used: its output is not a contract between versions.
- A draw that breaks a constraint is dropped and the attempt number goes up, 200 times
  at most. After that the card is left out of the session and the failure is logged
  without content.
- A draw equal to one of the last five † of the same card is drawn again, 20 times at
  most. A model with few combinations therefore still works.

## 3. Calculation

An expression is a tree of objects:

```text
{"num": "0.2"}   {"text": "abc"}   {"date": "2026-01-31"}   {"ref": "name"}
{"op": "mul", "args": [ ... ]}
{"op": "round", "args": [x], "places": 2, "mode": "half_up"}
{"op": "lookup", "table": "rates", "args": [key]}
```

| Family | Operations |
|---|---|
| Arithmetic | `add` `sub` `mul` `div` `neg` `abs` `min` `max` |
| Rounding | `round` with `places` 0 to 6 and `half_up`, `half_even`, `up` or `down` |
| Comparison | `eq` `ne` `lt` `le` `gt` `ge` |
| Logic | `and` `or` `not` `if` (only the chosen branch is computed) |
| Table | `lookup` in a table of the same model; an absent key is an error |
| Dates | `days_between` (`actual` or `30e360`), `months_between`, `add_days`, `add_months`, `end_of_month` |

Types are number, text, date and boolean. They are checked when the Pack is built.
Numbers are `Decimal`, 34 digits. A step can only refer to names defined before it, so
there is no loop and no recursion.

A value written directly in `situations.set` or in a table is a literal: `{"num": "5"}`,
`{"date": "2026-01-31"}`, a text or a text per language. A lookup table is
`{"rows": [[key, value], ...]}`. A constraint may read steps: it is checked after them.

### Limits

| Limit | Value † |
|---|---|
| Document | 64 KiB |
| Variables / situations / constraints | 32 / 16 / 16 |
| Steps / fields | 64 / 64 |
| Expression depth / nodes | 16 / 128 |
| Nodes in the whole model | 2 048 |
| Rows of a lookup table | 200 |
| Absolute value of any result | 10^15 |

The build and the installation both enforce them. Going over 10^15, dividing by zero or
missing a table key makes the draw invalid; it never raises to the caller.

## 4. Texts

A text is a string, or an object with one string per language. Blocks are those of the
lesson AST (ADR-0073): paragraph, list, table, two-sided table, callout, image, formula. A
drawn value is a node, never a piece of text to substitute:

```json
{"type": "value", "ref": "price", "format": "number", "places": 2, "unit": "€"}
```

The client receives the value and its format and writes it in the interface language.
A statement may only show variables, situation values and steps that are not the answer of
a field. The build refuses the others, and a value with more decimals than it shows.

A `two_sided` block shows rows with an amount on the left or on the right, read-only:
`layout` is `list` (one row after the other) or `t` (each side in its own column), then
`key_label`, `left_label`, `right_label`, `rows` of `{label, key, left, right}`, and an
optional `title` and `total`.

## 5. Fields

Every field has an `id`, a `type`, a `label`, and optionally `weight` (default `"1"`) and
`key: true` for a result that must be right for the exercise to count as succeeded. A
number may have `bounds` (`min`, `max`), used by the build checks only.

| Type | Expected answer | Learner's answer |
|---|---|---|
| `number` | `expect`, `places`, `unit`, `tolerance` | text as typed |
| `choice` | 2 to 6 `options`, each with `correct`; `multiple` allows several | option ids |
| `text` | `accept` list, `grading` `exact` or `normalized` | text |
| `match` | pairs of two lists | pairs of ids |
| `order` | items in the right order | ordered ids |
| `spot_error` | lines, one or more `wrong` | line ids |
| `reconcile` | two lists and the groups that belong together | groups of ids |
| `balanced_table` | see section 7 | rows |

A `table` block may place `number`, `choice` and `text` fields in its cells. A paragraph
may place them inside a sentence: that is the sentence with blanks.

The client gets options and items in an order chosen by the backend, with ids that only
say their place on the screen. Lines of `spot_error` keep the order of the Pack, and an
`order` field never offers the right order.

### Items

Options, lines, entries and both sides of a pair are items. An item has exactly one of:

```text
"text"       a text
"value"      an expression, with "places" and "unit" when it is a number
"children"   a sentence with drawn values, like that of a paragraph
```

```text
choice       "options": [{"text": "...", "correct": true}, {"value": {...}, "message": "..."}]
match        "pairs": [{"left": item, "right": item}], "extra": [item]
order        "items": [item, item, item], in the right order
spot_error   "lines": [{"children": [...], "wrong": true}, {"text": "...", "message": "..."}]
reconcile    "left": [{"id": "a", ...}], "right": [...], "left_label", "right_label",
             "groups": [{"left": ["a", "b"], "right": ["x"]}]
text         "accept": ["...", {"ref": "a_text"}], "grading": "normalized"
```

| Type | Number of items |
|---|---|
| `choice` | 2 to 6 |
| `match` | 2 to 10 pairs, 5 `extra` at most |
| `order` | 3 to 10 |
| `spot_error` | 2 to 12 |
| `reconcile` | 1 to 12 on each side; an entry may belong to no group |

- A `message` on a wrong option or line explains it when the learner picks it.
- Options equal to the right one, or to each other, are removed from the draw. The build
  checks that at least two remain.
- Several pairs may share the same right side: it is offered once.
- Items may not show the answer of a `number` or `text` field.
- `normalized` leaves out case, spaces and punctuation. Accents count: add the form
  without accent to `accept` when it should be right.

### Part of the points

| Type | Points earned |
|---|---|
| `choice` with `multiple`, `spot_error` | right marks minus false ones, over the right ones |
| `match` | right pairs over all pairs |
| `order` | neighbours kept in the right order, over all neighbours |
| `reconcile` | right groups minus false ones, over the expected groups |

They never go below zero: marking everything earns nothing.

### Reading a number

Accepted: `1234,56`, `1 234,56`, `1.234,56`, `1,234.56`, normal, no-break and narrow
no-break spaces, `+`, `-` and `−`, and the unit of the field after or before the number.
A single separator followed by exactly three digits (`1,234`) follows the interface
language: a decimal comma in French, a thousands separator in English. Anything else is
`unrecognized`: the learner is asked to correct it, nothing is graded and nothing is
recorded.

A number is right when its distance to the expected value is at most `tolerance`,
`"0"` by default. The expected value must already be rounded to `places`; the build
refuses a model that forgets it.

## 6. Mistakes

```json
{"id": "rate_on_total", "field": "discount", "expect": {"ref": "wrong_discount"},
 "message": {"en": "The rate applies to the price before tax."}}
```

A mistake is looked for only when the answer is neither right nor carried (ADR-0072). On
a draw where it gives the right answer it is ignored; the build refuses a model where
this happens on more than 5 % † of the draws.

## 7. Balanced table

A list of rows, each with a key and an amount on one of two sides, whose totals must be
equal. The Pack gives every word shown: names of the key and of both sides.

```text
reference    id of a reference table of the Pack: key, label, parent
key_match    exact, or {"type": "prefix", "min_length": n}
solutions    1 to 8 accepted sets of rows: {key, side, amount}
aggregate    true: several rows with the same key and side are added together
```

- The order of rows is free. The solution that gives the best score is used.
- With `prefix`, a longer key that starts with the expected one is accepted, and so is a
  shorter one that begins it, from `min_length` characters.
- A row is worth one part for its key and side, one for its amount. A row too many takes
  two parts back, down to zero; a wrong key written instead of the right one earns
  nothing and takes nothing back. Equal totals are worth one more part, as soon as one row
  is right.
- An empty row is ignored. A row without a key, or without one amount above zero, stops the
  answer: nothing is recorded and the row is shown.
- A row of a solution whose amount is zero leaves the draw.
- An unbalanced table can be submitted: seeing the difference is part of the exercise.
- Every solution must balance on every draw, and every fixed key must exist in the
  reference table. The build checks both.

The reference table is a record `reference_table` of the source, with a `title` and
`entries` of `{key, label, parent}`. `locklearn/exercise/reference` sends it for a field of
a draw of the user, to search a key by number or by label.

## 8. Checks at build time

Each model is run on 1 000 fixed seeds. The Pack is refused if one of them:

- finds no valid draw within 50 attempts, divides by zero or goes over a limit;
- gives an expected number that is not rounded, or outside the `bounds` of its field;
- leaves fewer than two options, no right option, or two equal options;
- gives an unbalanced solution;
- shows an answer in the statement;
- fails its own grading: the expected answers must score 100 %, and each mistake must be
  recognized with its message.

The report lists the smallest and largest value of every step, to spot an absurd one by
eye. A model that can produce fewer than 20 † different draws is a warning.

## 9. Example

```json
{
  "format": 1,
  "model_version": 1,
  "languages": ["en", "fr"],
  "default_language": "en",
  "variables": {
    "price": {"type": "range", "min": "40", "max": "400", "step": "5"},
    "count": {"type": "range", "min": "2", "max": "9", "step": "1"},
    "rate": {"type": "choice", "values": ["5", "10", "15"]}
  },
  "situations": [
    {"id": "lamps", "set": {"thing": {"en": "lamps", "fr": "lampes"}}},
    {"id": "stools", "set": {"thing": {"en": "stools", "fr": "tabourets"}}}
  ],
  "constraints": [
    {"op": "le", "args": [{"op": "mul", "args": [{"ref": "price"}, {"ref": "count"}]}, {"num": "2000"}]}
  ],
  "steps": [
    {"id": "gross", "expr": {"op": "mul", "args": [{"ref": "price"}, {"ref": "count"}]}},
    {"id": "discount", "expr": {"op": "round", "places": 2, "mode": "half_up", "args": [
      {"op": "div", "args": [{"op": "mul", "args": [{"ref": "gross"}, {"ref": "rate"}]}, {"num": "100"}]}]}},
    {"id": "net", "expr": {"op": "sub", "args": [{"ref": "gross"}, {"ref": "discount"}]}},
    {"id": "one_only", "expr": {"op": "round", "places": 2, "mode": "half_up", "args": [
      {"op": "div", "args": [{"op": "mul", "args": [{"ref": "price"}, {"ref": "rate"}]}, {"num": "100"}]}]}}
  ],
  "statement": [
    {"type": "paragraph", "children": [
      {"type": "text", "text": {"en": "A workshop buys ", "fr": "Un atelier achète "}},
      {"type": "value", "ref": "count", "format": "number", "places": 0},
      {"type": "text", "text": " "},
      {"type": "value", "ref": "thing", "format": "text"},
      {"type": "text", "text": {"en": " at ", "fr": " à "}},
      {"type": "value", "ref": "price", "format": "number", "places": 2, "unit": "€"},
      {"type": "text", "text": {"en": " each, with a discount of ", "fr": " pièce, avec une remise de "}},
      {"type": "value", "ref": "rate", "format": "number", "places": 0, "unit": "%"},
      {"type": "text", "text": "."}
    ]}
  ],
  "fields": [
    {"id": "gross", "type": "number", "expect": {"ref": "gross"}, "places": 2, "unit": "€",
     "label": {"en": "Total before discount", "fr": "Total avant remise"}},
    {"id": "discount", "type": "number", "expect": {"ref": "discount"}, "places": 2, "unit": "€",
     "label": {"en": "Discount", "fr": "Remise"}},
    {"id": "net", "type": "number", "expect": {"ref": "net"}, "places": 2, "unit": "€", "key": true,
     "label": {"en": "To pay", "fr": "À payer"}}
  ],
  "mistakes": [
    {"id": "one_only", "field": "discount", "expect": {"ref": "one_only"},
     "message": {"en": "The discount was computed on one piece only.",
                 "fr": "La remise a été calculée sur une seule pièce."}}
  ],
  "hints": [
    {"type": "paragraph", "children": [
      {"type": "text", "text": {"en": "Start with the total before discount.",
                                "fr": "Commencez par le total avant remise."}}]}
  ],
  "solution": [
    {"type": "paragraph", "children": [
      {"type": "value", "ref": "gross", "format": "number", "places": 2},
      {"type": "text", "text": " − "},
      {"type": "value", "ref": "discount", "format": "number", "places": 2},
      {"type": "text", "text": " = "},
      {"type": "value", "ref": "net", "format": "number", "places": 2, "unit": "€"}
    ]}
  ]
}
```

A learner who finds a wrong total, then takes the right share of that wrong total, has
made one mistake, not two: `discount` and `net` are recognized as carried.
