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
- `chore/ai-agent-model-routing` is superseded by the agent profiles described in
  `AGENTS.md` section 11 and can be deleted.

## Next action

The maintainer's scope decisions are recorded in `docs/ux/redesign/README.md`.
Run work package UX-R.0 (spec amendment and ADRs), then the following packages
in order, one merged change each. The backup restore drill does not
depend on the redesign and can run now.
