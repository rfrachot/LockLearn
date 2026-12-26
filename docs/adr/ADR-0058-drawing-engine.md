# ADR-0058 — Drawing engine: own stroke evaluator on KanjiVG-derived models

## Status

Accepted by the maintainer on 2026-12-26 for the build-or-reuse choice, the five
goals and the authority rule. Numeric thresholds are provisional until they are
calibrated on real drawings.

Normative source: `SPEC_V1.md` §0.2. Study: `docs/ux/redesign/06-moteur-de-dessin.md`.

## Context

The maintainer wants drawing practice for kana and kanji with five goals:

1. a guide (ghost character, stroke numbers);
2. finger, stylus and mouse input on phones and tablets;
3. a dictionary mode that finds a kanji from a free drawing;
4. comparison with the expected character, with the defects shown on the drawing;
5. a grade from A to D.

No library found covers more than two goals, and none covers goals 4 and 5.
Hanzi Writer needs outline data whose Japanese set is experimental and under
licences outside `SPEC_V1.md` §77. KanjiCanvas does not state the origin or
licence of its reference patterns. KanjiVG is already in the source registry.

## Decision

### One engine, five modules

| Module | Role | Runs |
|---|---|---|
| Capture surface | Collects strokes from finger, stylus and mouse | Frontend |
| Stroke model | Ordered strokes of one character as point lists | Built with the dataset |
| Guide | Ghost, stroke numbers, start point, direction | Frontend |
| Evaluator and grader | Compare a drawing with a model, list defects, grade | Backend |
| Free recognition | Rank candidate characters for an unknown drawing | Frontend |

The engine only handles strokes. It contains nothing specific to Japanese.

### Stroke model

A stroke model is the ordered list of the strokes of one character. Each stroke
is a polyline in a unit box, origin top-left, y pointing down. Models are derived
from KanjiVG path data when the dataset is built. The client never receives
third-party SVG.

### Evaluator

The evaluator is deterministic and pure: no I/O, no clock, no randomness. The
same drawing and model always give the same result.

Both sides are resampled by arc length and compared in the model's coordinate
space. The character's overall position and size are tolerated within bounds;
the relative placement of strokes is not.

Closed defect list:

```text
wrong_order
wrong_direction
misplaced
wrong_length
wrong_shape
missing_stroke
extra_stroke
merged_strokes
```

Two modes share the same comparison:

- **stroke mode** checks one stroke against the next expected stroke and is used
  for step-by-step practice;
- **character mode** receives the whole drawing, assigns drawn strokes to model
  strokes and reports every defect at once.

In character mode a drawn stroke is assigned to at most one model stroke and a
model stroke to at most one drawn stroke. As many strokes as possible are
assigned within the profile's match limit; among those assignments the smallest
total distance wins. A drawing shifted as a whole therefore keeps every stroke
assigned to its own model stroke. A stroke too far from every model stroke
stays unassigned and is reported as `extra_stroke`; it does not change how the
other strokes are assigned. A stroke reported as `merged_strokes` only
covers model strokes that no other drawn stroke holds. A tap where a real
stroke is expected counts as a marked shape defect, not only as a short stroke.

Stroke endings (hooks), thick and thin lines and pressure are not judged.

### Grade

| Grade | Rule |
|---|---|
| A | Every stroke present, in order and direction; shape within the fine tolerance. |
| B | Order and direction correct; minor shape, length or placement defects. |
| C | Recognisable, with an order or direction error or marked defects. |
| D | Missing or extra stroke, or not recognisable. |

Tolerances are grouped in a named profile. A wider profile exists for child
Profiles.

### Authority and latency

The backend is the authority. When a drawing can count, the model is not sent
to the client before the attempt ends.

Step-by-step practice is also evaluated by the backend as long as the delay
between the end of a stroke and its feedback stays within this budget on the
reference Home Assistant host over the local network:

```text
median <= 100 ms
95th percentile <= 250 ms
```

If the budget is exceeded, practice, which never counts, may be evaluated in the
client with a port tested against the same vectors. Drawings that count stay on
the backend.

### SRS signal

- A drawing made with the guide visible never promotes a card.
- An unguided drawing may count as verified retrieval on a dedicated writing
  card. This is a per-Track setting, preset by the learning orientation, with a
  configurable minimum grade.
- Every card stays answerable without drawing.

### Input limits

The backend rejects a drawing with more than 64 strokes, a stroke with more than
2 048 points, a coordinate that is not a finite number, or a coordinate beyond
4 unit-box lengths from the origin. The drawing surface keeps what it sends
within -1 and 2.

Evaluation time is therefore bounded, but not negligible for a hostile input:
the largest accepted drawing against a 64-stroke model took 0.2 to 0.4 s on the
development machine, against about 1 ms for a real character. The WebSocket
commands must therefore run the evaluator outside the event loop and limit how
often one connection may call it. They parse what they receive with
`drawing_from_payload` and check that the stroke index is an integer: the
evaluator functions themselves expect well-formed sequences.

### Privacy

Raw stroke coordinates are neither stored nor logged. Only the grade and the
defect codes may be persisted with a practice event.

### Free recognition

Recognition ranks candidates for an unknown drawing and is used only to look a
character up in the library. It runs on the device, with no network call, from
reference patterns generated out of the same stroke models. It never grades an
answer.

## Alternatives considered

- **Hanzi Writer.** Covers the guide and a pass/fail stroke quiz. No defect
  explanation, no grade, no free recognition, and Japanese data under licences
  that would need an audit.
- **KanjiCanvas or Tecack.** Cover free recognition only. Pattern provenance is
  not documented.
- **Both together.** Three descriptions of the same character, two data licences
  to audit, and goals 4 and 5 still to write.
- **Neural recognition.** Model size against the bundle budget, and unverified
  terms for the weights and the training data.
- **Online recognition services.** Incompatible with a local-first product.
- **Evaluator in the client only.** Faster feedback and offline use, but the
  model would be sent before the attempt and the result would be client-claimed.

## Consequences

- The project owns the evaluator and its calibration: a corpus of real drawings
  is needed before a drawing is allowed to count.
- Drawing practice is not available offline while the evaluator is backend-only.
- One data source serves the guide, the evaluator and the recognition patterns.
- The published MIT code of Hanzi Writer and KanjiCanvas may be read as
  reference; any reused code keeps its notice.
