# AGENT_HANDOFF.md

Earlier mission logs are in the Git history of this file (up to `2a105509`).

## Current state (2026-12-26)

- `main` is at `2a105509` and holds all released work. `v1.0.0-beta.4` is tagged
  on that commit and published as a GitHub pre-release.
- CI is green 8/8 on that commit and the Dataset pipeline is active and green.
- No feature mission is in progress.
- The private HA test instance has run the beta.4 code since 2026-10-11, through
  a manual copy. Its state database is on schema v6. Details and rollback
  constraints: `docs/qualification/1.0.0-beta.4-preflight.md`.
- The maintainer revoked and recreated the HA development token that had been
  disclosed in September. A scan of Git objects, GitHub refs and PR text found
  no token-shaped value.

## Working facts

- Never install code older than beta.4 over the migrated `state.db`.
- `constraints-ha-2026.9.3.txt` pins the packages the HA pytest harness patches.
  Update it together with the harness, otherwise every HA test fails at setup.
- CI runs only on the self-hosted runners: `docs/development/self_hosted_ci.md`.
- Integrate release lines into `main` with a merge commit so tags stay in its
  history.
- History was rewritten before beta.1. Never push a local branch that predates
  the rewrite.

## Pending

- Before stable 1.0.0: encrypted-backup restore drill, install from the published
  HACS pre-release, functional field tests and physical Companion tests
  (`docs/BETA_VALIDATION.md`).
- The maintainer decided on 2026-12-26 that a complete visual redesign, with
  kana/kanji drawing practice, comes before stable 1.0.0. The preparatory study
  is in `docs/ux/redesign/` and the draft plan in `docs/plan/UX-R.md`. Interface
  and phone tests wait for it.
- Signed dataset publication is untested: no signing key is configured.
- The maintainer validated on 2026-12-26 the project's own drawing engine
  (`docs/adr/ADR-0058-drawing-engine.md`, spec amendment 0.2) and asked for it
  to be written now, ahead of the other UX-R packages. The rest of UX-R.0
  (design system, entry points, offline, learning orientation, same-device
  duel) is still to write.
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
  failed once at teardown in CI on the HA minimum job ("Lingering timer", a
  delayed storage write) on a documentation-only change and passed on rerun.
  Treat it as a flaky test to fix, not as a regression.

## Next action

The maintainer's scope decisions are recorded in `docs/ux/redesign/README.md`.
Run work package UX-R.0 (spec amendment and ADRs), then the following packages
in order, one merged change each. The backup restore drill does not
depend on the redesign and can run now.
