# EX — Lessons and exercises — not a 1.0 blocker

> Draft work packages for `MASTER_PLAN.md`. `SPEC_V1.md` remains normative.
> Status: **EX.0 validated by the maintainer on 2026-12-28.** The following packages may be
> chained; each stays a local branch until the maintainer asks for a push.

Lets a learner read illustrated lessons, practise with values that change each time, fill
balanced tables, work through case studies and sit timed exams. The engine knows no
subject; Packs bring it. The demonstration Pack uses invented texts only.

One package, one branch, one merged change, with something usable at the end. Read
`AGENTS.md`, `PROJECT.md`, this file and the ADRs named by the package.

## Rules for every package

- No text, picture, figure or company name from a private source in this repository:
  code, tests, screenshots, commits and pull requests included.
- The words of the demonstration subjects appear in Packs and fixtures, never in
  `core/`. A test looks for them.
- No answer, formula or seed in anything sent before the answer. The test reads the raw
  messages of `session/get`, subscriptions, export and diagnostics.
- New screens: French and English, phone and computer, keyboard only, both themes.
- The Japanese Packs keep their questions and progress: a test compares them before and
  after migration.

## EX.0 — Decisions

- [x] Spec amendment 0.5, ADR-0070 to ADR-0073, exercise format, this plan.
- [x] Validation by the maintainer on 2026-12-28 (end of this file).

## EX.1 — Private Packs, content v3, Track without direction

**ADR:** 0070, 0073.

- [x] `private_datasets.json`, `PrivateRegistryPolicy`, `--private` in the staging script,
      `--source-root` and `--output` in the build, "Private" in the interface.
- [x] Content schema v3, rebuild of the two tables with a closed list, v1 and v2 accepted.
- [x] Authenticated address for Pack images.
- [x] Track without direction; orientation and texts that do not assume a language.
- [x] Demonstration Pack `locklearn:pack:exercise-demo`, first version: simple notions.
- **Usable at the end:** a private Pack of simple cards, with images, studied in French only.

## EX.2 — One generated exercise, from Pack to screen

**ADR:** 0071, 0072.

- [x] One constant for the verified review modes, before anything else.
- [x] Formula tree, limits, draw, build checks on 1 000 seeds.
- [x] State schema v7, prepared session, hint command, grading of one number, SRS signal,
      replay, content report.
- [x] Number typed the French way; worked example as introduction.
- **Usable at the end:** the exercise of the format document, new values each time.

## EX.3 — Other answers, partial score, carried errors

**ADR:** 0072.

- [x] Table to fill, single and multiple choice, matching, ordering, sentence with blanks,
      spot the error, reconciling two lists.
- [x] Partial score rule version 1, "hold" step, known mistakes, SRS simulation.
- [x] Statistics and difficulties with partial results.

## EX.4 — Balanced table

- [x] Component, equivalent solutions, key rule, reference search by number or label.
- [x] Read-only list view and T view. Numeric keypad on phones, full keyboard use.
- **Usable at the end:** the exercise `mass-balance` of the demonstration Pack.

## EX.5 — Lessons and dated content

**ADR:** 0073.

- [x] Lesson AST and reader, image zoom, search, resume, links both ways.
- [x] State schema v8. Validity period, edition label, flag and retire.
- [ ] Trial on a real Home Assistant, on a phone and a computer.

## EX.6 — Case studies

- [x] Shared draw, documents with drawn values, annexes beside the answer.
- [x] State schema v9, drafts on the server, resume on another device.
- [x] Step-by-step correction, "Again with other values".
- **Usable at the end:** the case `village-planters` of the demonstration Pack.
- [ ] Trial on a real Home Assistant, on a phone and a computer.

## EX.7 — Exams and finishing

- [x] Exam papers, points, server timer, automatic closing, error review. Schema v10.
- [x] Labels help that can be turned off in an exam.
- [x] Export, deletion, statistics, diagnostics, events: full pass over the new data.
- [x] Notifications limited to short questions, games to simple pairs.
- **Usable at the end:** the exam `workshop-test` of the demonstration Pack.
- [ ] Trial on a real Home Assistant, on a phone and a computer.

## EX.8 — One Track for every screen

Asked for by the maintainer on 2026-12-28, before the first trial: with two subjects in one
Profile, the Track chosen on a screen was forgotten on the next one.

- [x] One choice next to the Profile, "All" or one Track, for every learning screen.
- [x] Kept on the device for each Profile, like the colours: no schema change. Hidden with a
  single Track, on the management pages and during a session.
- [x] The panel hands the screens a dashboard with this Track alone, so none has its own rule.
- Reminders do not follow it: they keep the priority and the pause of each Track.
- [ ] Trial on a real Home Assistant, on a phone and a computer.

## EX.9 — Practise ahead, and games that fit the cards

Asked for by the maintainer on 2026-12-28, after a first look at a whole course: the button
of a section followed the reviews planned for the Profile, and every game was offered to
every Pack.

- [x] Free practice of a section: its cards at once, met or not, without date, limit of the
  day or prerequisite, as often as wanted. It makes no review and moves no card.
- [x] A section without its own cards offers those of its whole lesson.
- [x] Adding the cards to the reviews stays a second, separate button. When the day has no
  room for them, the reader stays on the section and is told why.
- [x] Each game says which cards it needs: signs, words with a translation, or questions
  answered in their own language. The cards decide, never the name of a Pack.
- [x] Quick answers, a game for questions. Writing shows only where there are signs.
- Games still use the cards already met, and free practice does not make a card met.
- [ ] Trial on a real Home Assistant, on a phone and a computer.

## Exit criteria

Those of section 7 of the mission: the demonstration Pack covers every mechanic from the
signed build to installation; two draws differ, both can be replayed, and both move the
same card; hostile model, answer leak, rounding, French typing, equivalent tables, carried
errors, access rights, migration and resume are tested; `AGENTS.md` §8 passes.

## Place next to UX-R and 1.0

EX is a separate line that does not block 1.0. UX-R.12, UX-R.13 and UX-R.14 stay
the way to 1.0. EX packages are merged between them, one at a time. Without a Pack that
uses them, the only visible changes are the Track without direction and the label
"Private". Two points of contact:

- each EX package migrates `state.db`, so the instance cannot go back to older code;
- UX-R.12 (offline) must leave exercises out: whichever comes second adds the test.

## Findings that changed the brief

- `session_items.payload_json` is not a safe place for a draw: `session/get` sends it for
  every question of the session. Draws get their own table.
- Two known defects named in the brief are already fixed by #54 (ADR-0069): wrong choices
  filter by language and script, and rank by shared tags before content type.
- The quiz engine does not need to change. Two or three choices, blanks for any subject
  and the author's own wrong choices are exercises without variables.
- `CREATE TABLE IF NOT EXISTS` does not widen a `CHECK` in a copied catalog: the builder
  must rebuild the tables (ADR-0073).
- `tracks` already accepts a missing language; only the service refuses it.
- Pack images have no HTTP address yet, so no public path has to be closed.

## Validated on 2026-12-28

1. **Spec amendment 0.5**, in particular the end of "dynamic generation is V2+" for
   declarative models, and blanks for any subject through exercises.
2. **Content schema**: one version (v3) for all packages, documents inside.
3. **Partial score**: 80 % keeps the box, 50 to 80 % relearns today without going down,
   under 50 % is a failure.
4. **Place**: separate line, not a 1.0 blocker, merged between UX-R packages.
