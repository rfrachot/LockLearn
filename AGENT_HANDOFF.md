# AGENT_HANDOFF.md

Earlier mission logs are in the Git history of this file (up to `2a105509`).

## Current state (2026-12-27)

- `v1.0.0-beta.4` is tagged on `2a105509` and published as a GitHub
  pre-release. It is still the latest release.
- `main` is ahead of that tag with unreleased work only: the redesign study
  (`docs/ux/redesign/`), the plan `docs/plan/UX-R.md`, the drawing engine
  foundation, the UX-R.0 framing and the hybrid dataset signature (pull
  requests #24 to #34). CI is green 8/8 on `main` (`1dfb044e`).
- Only `main` exists on GitHub. Six old local branches predate the history
  rewrite and must stay local.
- UX-R.1 (design system, #36), UX-R.2 (app shell, #37) and UX-R.2b (learning
  orientation, #38) and UX-R.3 (home, #39) are merged. UX-R.4 (Learn, Quiz and
  Exam, #40) is merged. UX-R.5 (Progress, #41) is merged. UX-R.6
  (management, #42) is merged. The maintainer tried them on a real Home Assistant on
  2026-12-27; the corrections (#44) are merged (decisions in
  `docs/plan/UX-R.md`, "Field feedback"). Still to
  check there: the menu button opens the sidebar, reminders arrive after the
  questionnaire.
- UX-R.7/8 (writing practice, ADR-0064, #45) and UX-R.11 (first games, #46) are
  merged. What remains of both is listed in
  `docs/plan/UX-R.md`: writing cards that count, practice events, long-session notice and child time limit.
- UX-R.9 (standalone app, #43) is merged: the maintainer reported every device trial
  as good on 2026-12-27. The test instance runs `22f74b3` (#54)
  since 2026-12-28, plus the vocabulary Pack and the public development key
  (ADR-0067); the previous code (`011eb34`) is kept next to it in
  `/config/.locklearn-previous-readings-011eb34`. Every later installation there
  needs `scripts/add_development_dataset.py` first.
- That version brings the replay of missed cards and celebrations (#48), emoji pictures
  and the Pictures game (ADR-0065, #49) and bundled pictograms (ADR-0066, #50). The
  maintainer tried it on 2026-12-28: replay and scrolling are good, the flying card,
  confetti and screen loading are corrected (#51, installed on 2026-12-28), with the
  import of Profiles and `scripts/build_test_profiles.py`. Pictures
  cannot be judged: the Starter has 20 words and no verb. A vocabulary Pack of 622
  words is ready (ADR-0067), signed with the development key at the maintainer's request.
  It must be added to the copy sent to their instance with
  `scripts/add_development_dataset.py`, never to `main`. Next for pictures: the user's
  own images on their cards.
- Feedback of 2026-12-28 on the vocabulary Pack: flying card, confetti, page changes and
  quiz speed are good. Some pictures are hard to understand: review the drawings, verbs
  first. Readings now show in quizzes and games, with romaji until the kana are known
  (ADR-0068). The maintainer has the word list exported for a review by another language
  model; check each correction it returns before applying it.
- A page left open during an installation loads the new panel next to the old one and logs
  "locklearn-concerned-cards has already been used": reloading the page is enough. Not
  fixed: hiding the error would mix two versions; the page should offer to reload.
- The review of the word list is applied (ADR-0069, dataset 1.1.0, Pack version still
  1.0.0), with the quiz choices and the pictures. The installed Pack updates by itself when
  the copy sent to the instance carries the new signed file.
- A development signing key, `locklearn-dev-2026-12`, was generated on 2026-12-27 at
  the maintainer's request, on their Windows PC, outside the repository. It is valid
  until 2027-06-27, serves local dataset builds only, and is not registered in the repository.
  The rule below on development keys applies to it.
- `custom_components/locklearn/brand/icon.png` is damaged: its lower third does not
  decode. The app icons (`frontend/icon-*.png`) are a redrawn copy of the same design.
- The maintainer accepted on 2026-12-27 the longer questionnaire (six to eight
  questions) as a first version. Values marked † in ADR-0062 were chosen during
  implementation and may still be adjusted.
- Quiz and exam wrong choices are in the language and script of the answer (ADR-0069).
- UX-R.2 also fixes a data bug: saving a Track could change its source language to
  the first one of its Pack. Releases up to beta.4 are affected; check the languages
  of Tracks edited with them.
- The maintainer authorized on 2026-12-27, for every UX-R package: push, open the
  pull request, and merge it when CI is entirely green.
- The private HA test instance has run the beta.4 code since 2026-10-11, through
  a manual copy. Its state database is on schema v6. Details and rollback
  constraints: `docs/qualification/1.0.0-beta.4-preflight.md`.
- The maintainer revoked and recreated the HA development token that had been
  disclosed in September. A scan of Git objects, GitHub refs and PR text found
  no token-shaped value.

- EX (lessons and exercises, `docs/plan/EX.md`): EX.0 was validated by the maintainer on
  2026-12-28, who asked to chain the packages and to stop only for a critical question.
  Local branches only: the push and merge authorization of UX-R does not cover EX.
- EX.1 is done on the local branch `feat/ex1-private-packs`, stacked on
  `docs/ex0-exercise-mechanics`. A state made by `22f74b3` was opened by the new code: same
  100 Japanese cards. Not run yet: CI on Linux, and a trial on a real Home Assistant.
- EX.2 is done on the local branch `feat/ex2-generated-exercise`, stacked on EX.1: state
  schema v7, generated exercises with number fields, partial score, replay, export. An
  instance that ran it cannot go back to older code. Same checks left as for EX.1.
- EX.3 is done on the local branch `feat/ex3-answer-types`, stacked on EX.2: every other
  kind of answer except the balanced table. No schema change.
- EX.4 is done on the local branch `feat/ex4-balanced-table`, stacked on EX.3: balanced
  table, reference search, list and T views. No schema change.
- EX.5 is done on the local branch `feat/ex5-lessons`, stacked on EX.4: lessons and dated
  content, state schema v8 (`lesson_progress`). An instance that ran it cannot go back to
  older code. Same checks left.
- EX.6 is done on the local branch `feat/ex6-case-studies`, stacked on EX.5: case studies
  under Review, state schema v9 (no way back to older code). Format:
  `docs/data/CASE_FORMAT.md`; browser data: `scripts/generate_case_fixture.py`.
- EX.7 is done on the local branch `feat/ex7-exams`, stacked on EX.6: timed exams made of
  cases, state schema v10 (no way back to older code), and the full pass over the new data.
  Format: `docs/data/EXAM_FORMAT.md`; `scripts/generate_case_fixture.py` also writes
  `frontend/e2e/paper-data.json`. All EX packages are now built. Left: CI on Linux, a trial
  on a real Home Assistant on a phone and a computer, then push and merge in order from
  EX.0, once the maintainer agrees.
- EX.8 is done on `feat/ex8-course-switch`, stacked on EX.7: one choice of Track for every
  screen (`frontend/src/course-choice.ts`). The maintainer asked on 2026-12-28 to push this
  branch, wait for CI and install it on their test instance. Merging was not asked.
  CI was green on `4fcb96d`, the first Linux run of all EX packages, and the test instance
  runs that commit since 2026-12-28 with the vocabulary Pack: schema 6 to 10, integrity ok,
  same counts of Profiles, Tracks, cards and reviews. The previous code is in
  `/config/.locklearn-previous-22f74b3` and its databases in
  `/config/.locklearn-rollback-22f74b3`: go back with both or not at all. The
  demonstration Pack, signed with the development key at the maintainer's request, is
  installed there too, so later copies need both signed files. A private Pack
  of the maintainer, built and signed outside this repository, is bundled there as well:
  keep every file of `datasets/bundled/` of the instance when copying. Rollback before it:
  `/config/.locklearn-previous-demo` and `/config/.locklearn-rollback-before-compta`.
  Left: the trials.
- `frontend/e2e/exercise-data.json` and `lesson-data.json` come from
  `scripts/generate_exercise_fixture.py` and `scripts/generate_lesson_fixture.py`:
  run both again after a change of the demonstration Pack or of the engine.
- Private course material never enters this repository, tests and commits included. A
  local folder under `docs/` is excluded by `.git/info/exclude` only: never force-add it.

## Working facts

- Never install code older than beta.4 over the migrated `state.db`.
- `constraints-ha-2026.9.3.txt` and `constraints-ha-2026.6.4.txt` pin the
  packages the HA pytest harness patches, one file per CI lane. Update each
  together with its harness, otherwise every HA test fails at setup.
- CI runs only on the self-hosted runners: `docs/development/self_hosted_ci.md`.
- Integrate release lines into `main` with a merge commit so tags stay in its
  history.
- History was rewritten before beta.1. Never push a local branch that predates
  the rewrite.
- `gh pr edit` fails on this repository with a "Projects (classic)" error. Edit
  a pull request with `gh api -X PATCH repos/<owner>/<repo>/pulls/<n>`.
- The maintainer runs dev servers from this working tree on the same machine.
  Check whether a port is already in use before starting a server, and stop
  only the processes you started, by their PID.

- The self-hosted CI runners share this machine, and the `frontend-e2e` job uses
  port 4173: never leave a local server on that port.
- Maintainer's standing rules for agents: work autonomously and write every
  decision in the repository; merge a pull request yourself only when CI is
  green on its exact head commit
  (`gh pr merge <n> --merge --admin --match-head-commit <sha>`), with a merge
  commit, never a squash. Pushing a tag or publishing a release still needs an
  explicit request.
- Signing keys: tests use the fixed test keys written in the test files. A
  throwaway key for a local end-to-end trial may be generated with
  `datasets/tools/generate_signing_key.py` outside the repository and then
  destroyed. Never add a development key to
  `custom_components/locklearn/datasets/resources/signing_keys.json` on `main`
  and never put one in GitHub secrets: every key in that registry is trusted by
  every installation. Creating the production key and registering its public
  part is the maintainer's task. Never open, print or copy a private key file.
- The private HA test instance must run Home Assistant 2026.6 or newer before
  code from `main` is copied to it (ADR-0063); its version was not rechecked
  after the floor was raised.

- Since 2026-12-27 the maintainer also works from a personal Windows PC. It has
  Python 3.14 and a portable Node 24.20.0 in
  `%LOCALAPPDATA%\Programs\node-v24.20.0` (not on `PATH`), and `gh`, but no
  `.venv` or Docker. WSL cannot start until virtualization is enabled in the
  firmware. Home Assistant tests need Linux: they run in CI meanwhile.
- Check new screens in French too: labels are longer than in English.

## Pending

- Before stable 1.0.0: encrypted-backup restore drill, install from the published
  HACS pre-release, functional field tests and physical Companion tests
  (`docs/BETA_VALIDATION.md`).
- The maintainer decided on 2026-12-26 that a complete visual redesign, with
  kana/kanji drawing practice, comes before stable 1.0.0. The preparatory study
  is in `docs/ux/redesign/` and the draft plan in `docs/plan/UX-R.md`. Interface
  and phone tests wait for it.
- Signed dataset publication is untested: no signing key is configured.
- Since 2026-12-27 the dataset signature is hybrid, Ed25519 plus ML-DSA-65, both
  required (spec amendment 0.4, ADR-0063), and the Home Assistant floor is
  2026.6. The maintainer asked for it after two preprints of December 2026
  claimed a faster attack on elliptic curves; the claim was unverified when the
  decision was taken. The starter key is now a legacy key pinned to the starter
  manifest. ADR-0063 is security content written with AI assistance and still
  needs a qualified review before a production key is created.
- The maintainer validated on 2026-12-26 the project's own drawing engine
  (`docs/adr/ADR-0058-drawing-engine.md`, spec amendment 0.2) and asked for it
  to be written now, ahead of the other UX-R packages.
- UX-R.0 was completed on 2026-12-27: spec amendment 0.3 and ADR-0059 (design
  system, themes, fonts), ADR-0060 (panel and standalone app, one frontend),
  ADR-0061 (offline answering) and ADR-0062 (learning orientation, long-session
  notice, child daily limit). The principles are the maintainer's decisions of
  2026-12-26. The detailed values are proposals with defaults, each confirmed
  by a named package: font list and caps (UX-R.1), browser token storage review
  (UX-R.9), offline limits and the default of "offline answers count"
  (UX-R.12). The question list and preset table were settled in UX-R.2b.
- Drawing engine state: evaluator, KanjiVG converter, drawing surface, free
  recognition and a development playground are written and tested. Nothing is
  reachable from the panel yet. Remaining work and first measurements:
  `docs/ux/redesign/06-moteur-de-dessin.md` and UX-R.7, UX-R.8, UX-R.10 in
  `docs/plan/UX-R.md`. Tolerances were first tuned on simulated drawings. The
  maintainer tried the playground on 2026-12-26, found the grading too kind,
  and accepted the tightened fine tolerances (A against B) the same day; the
  coarse ones are unchanged. No drawing may count for SRS before the trial
  with finger and stylus, adults and children. The playground starts with
  `npm run playground` from `frontend` (`DEVELOPMENT.md`).
  When the evaluator is exposed over WebSocket it must run outside the event
  loop and be rate-limited: the largest accepted drawing takes 0.2 to 0.4 s
  (ADR-0058, input limits).
- `tests/backend/test_config_flow.py::test_options_flow_persists_explicit_uninstall_policy`
  failed twice on 2026-12-26 at teardown in CI on the HA minimum job
  ("Lingering timer", a delayed storage write), once on a documentation-only
  pull request and once on `main`, and passed on rerun both times. Treat it as
  a flaky test to fix, not as a regression.

## Next action

The next session starts without the earlier conversations: this file,
`AGENTS.md`, `PROJECT.md` and `docs/plan/UX-R.md` are the starting point. The
maintainer's scope decisions are recorded in `docs/ux/redesign/README.md`.

1. Record the results of the UX-R.9 device checks, then merge it or stop, as the
   maintainer decides.
2. UX-R.7 (stroke data) can be developed with the development key; its published
   dataset still needs the production key. UX-R.8 needs UX-R.7. Then the other
   packages, one merged change each. UX-R.13 (content) may run in parallel.

Waiting on the maintainer: the dataset signing key, now two secrets created
with `datasets/tools/generate_signing_key.py` (`DATA_UPDATES.md`, "Signing
key"; it blocks UX-R.7 and UX-R.13), the qualified review of ADR-0063 before that
key is created, the trial of the drawing engine with finger and stylus, and
the backup restore drill, which does not depend on the redesign and can run now.
