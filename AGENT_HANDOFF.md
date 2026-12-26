# AGENT_HANDOFF.md

## Mission F04 — audit et correction consolidés (2026-10-11)

- Branche : `docs/f04-event-outbox-contract`, PR #16 vers
  `chore/self-hosted-ci`; aucun merge/tag/release effectué.
- Corrections : reprise déterministe au point temporel du `ReviewEvent`,
  capture durable des métadonnées/réglages de livraison, contexte de trigger
  reconstructible, rollback strict si l’intention outbox manque, et tests des
  frontières commit/payload/émission/acquittement/concurrence/migration.
- Validations locales de cette passe : Ruff format/check, mypy (189 fichiers),
  ressources, schémas, contrats docs, release smoke, 561 pytest, frontend
  lint/typecheck, 69 Vitest, no-polling, build, bundle, 10 Playwright E2E et
  capture de documentation — toutes vertes. Les deux scénarios de récupération
  à 205 événements passent, avec et sans contexte initial invalide. Un
  avertissement ZIP du test de profil hostile reste attendu.
- Garantie réelle : persistance atomique de l’intention avec le résultat
  pédagogique et reprise at-least-once ; exactement une fois impossible à
  garantir entre publication HA et acquittement SQLite. Les consommateurs
  doivent dédupliquer par `event_id` + type d’événement.
- Résidu connu : `npm audit` signale une vulnérabilité haute de développement
  dans `source-map-js@1.2.1` via Vite/PostCSS; `npm audit --omit=dev` est propre.
- Prochaine action : créer le commit consolidé, pousser la branche de la PR et
  suivre les huit jobs CI sur le SHA final. Ne pas fusionner.

## Mission and branch

Beta.5 field validation on `feat/beta5-no-dead-end-v03`. The required initial
origin SHA was `6cf8e706350c21988cc34fc4cfe4c37a86ea6470`. The maintainer
authorized push, CI dispatch and deployment to the real HAOS test instance.
No tag, merge or release was created.

## Verified state

- Final local/origin/deployed code SHA: `347d52942db7aef2db446b0028f1e72bfd4e35b6`.
- Local gates: Ruff format/check, mypy, 524 pytest, resource validation,
  frontend lint/typecheck, 66 Vitest, no-polling, build, bundle check and
  10 Playwright E2E all passed. One expected duplicate ZIP warning remains.
- CI run `37132279110` is green 8/8 at the exact final SHA: frontend,
  backend-quality, frontend-e2e, HA latest stable smoke, HA minimum,
  dataset-contracts, home-assistant-validation and HA current-harness.
- Pre-deploy backup: `PRE_BETA5_FIELD_FIX_347D5294`, backup ID `e2de12eb`,
  job ID `d63fb779470c41cba84b571f68e935ba`. HA is 2026.7.4.
- 89 text files were synchronized through the File Editor and SHA-256
  verified; the deployed panel bundle is 298490 bytes and SHA-256
  `3514b64d86a558bbdd915231d4b1a2d9eb2aa7c79e221651aab008d940834c4e`.
  The bundled ZIP presence/size also matched; its binary hash was not
  readable through the File Editor text API.
- One LockLearn config entry is `loaded`; bootstrap is backend
  `1.0.0-beta.3`, frontend protocol 3, panel `/locklearn`; storage reports
  schema 5, WAL, integrity `ok`, zero FK violations and readers off the HA
  event loop. No LockLearn error/critical logs are present.
- Temporary SSH and File Editor add-ons used for synchronization were stopped
  after cleanup.

## Real HA qualification

- Known-already Undo: PASS. The target card moved to review/`known_already`,
  public `locklearn/progress/undo_last` returned target and compensation event
  IDs, restored `new`/box 0/active with all verified counters zero, and removed
  the card from `known_pending`. The session and answer history persisted after
  HA restart.
- Identical concurrent CAS: PASS. Two independent clients submitted the same
  valid Review answer; both returned the canonical version 2 snapshot, while
  session answers and storage answer count increased exactly once.
- Conflicting concurrent CAS: PASS. A `known_already` and an `introduce`
  answer raced from version 1; exactly one won, the other returned
  `locklearn/stale_session`, and the final session contained one answer.
- P3.8 public-API qualification: PASS for bootstrap, card identity/dataset
  pinning, CAS, Undo, reconnect, config-entry reload and storage health.
- Calibration/Quiz smoke: PASS. Real HA returned active sessions with 20 and
  4 questions respectively. Real mobile viewport and browser-console checks
  were not repeated in this deployment; local Playwright E2E remains green.

## Next action

No further code action is required for this mission. Do not tag, merge or
publish. If continuing field work, use the existing QA data and backup above;
do not edit the HA state database directly.

## Mission Luna — self-hosted CI (2026-10-09)

- Branch pushed: `chore/self-hosted-ci`; commits `f4b6cdd` and `c569c03`.
- Workflows migrated to `[self-hosted, locklearn-dev]`; no `pull_request`, no
  `ubuntu-latest`, local pip/npm/Playwright caches, `npm ci`, explicit timeouts,
  unchanged CI checks and HA matrices.
- GitHub run `37980538917` is queued with all 8 jobs and no assigned runner;
  this is intentional fail-closed behavior while the dedicated runner account
  is unavailable.
- GitHub state: public repository, default token read, `main` protected with
  one approving review for non-admin pushes, `dataset-release` environment
  created with protected-branch policy and self-review prevention.
- Local verification before review correction: Ruff, mypy, resource/schema
  validation, 546 pytest, frontend lint/typecheck, 69 Vitest, no-polling,
  build and bundle all pass; expected duplicate ZIP warning remains.
- VM inspection: 12 vCPU, ~64 Gio RAM, four ThermalTwin runners active under
  `tt-runner`, no LockLearn runner installed. Root provisioning is blocked by
  interactive sudo authentication; do not reuse `tt-runner` or the interactive
  maintainer account.
- Dataset signing is NON TESTÉE: no repository/environment signing secret is
  configured. Next action is root installation of `ll-runner` plus two user
  systemd runners, environment secret setup, then rerun the pushed CI and add
  real URLs/resource measurements to `docs/development/self_hosted_ci.md`.

## Mission Luna — review correction (2026-10-09)

- The review correction is prepared locally on `chore/self-hosted-ci`: all
  Python jobs in `ci.yml` and `datasets.yml` create a fresh venv below
  `RUNNER_TEMP` while retaining the `ll-runner` pip cache.
- `scripts/bootstrap-self-hosted-ci.sh` is auditable, idempotent, secret-free
  and pins the runner archive/version checksum. It provisions `ll-runner`,
  rootless Docker on its private user socket, two user-systemd runners and
  system prerequisites without stopping or reconfiguring ThermalTwin.
- Commits `449e3b3` (`fix(ci): isolate self-hosted Docker and Python jobs`),
  `8d8d1ba` (`fix(ci): relax incompatible user runner sandbox`), `3808af2`
  (`fix(ci): allow user runner workspace extraction`), `9fc905b` (`fix(ci):
  reload runner units during bootstrap`), `5d7894d` (`fix(ci): remove
  unsupported user runner namespace`), `295bb9e` (`fix(ci): remove
  incompatible runner seccomp filters`), `447d601` (`fix(ci): repair
  persistent runner ownership`), `49b1eeb` (`fix(ci): isolate frontend caches
  per job`), `4aaccc9` (`fix(ci): use job-local frontend caches`) and
  `8164989` (`fix(ci): pass Playwright cache to E2E`) and `a64b054`
  (`docs(ci): record self-hosted validation`) are pushed to
  `origin/chore/self-hosted-ci`; neither is merged.
- Bootstrap attempt created `ll-runner`, rootless Docker and both runner
  registrations, but the user units failed before `run.sh` with systemd
  `218/CAPABILITIES` because `ProtectKernelTunables/Modules/ControlGroups` are
  incompatible with this unprivileged user manager. Commit `8d8d1ba`
  (`fix(ci): relax incompatible user runner sandbox`) removes only those three
  directives; Docker rootless remained active and ThermalTwin was untouched.
- GitHub run `37996347933` failed during action extraction with tar
  `open/mkdir impossible: Fonction non implantée`, before checkout or project
  checks. Removing `ProtectKernel*`, `ProtectSystem` and `PrivateTmp` was done
  progressively in the pushed commits above; `9fc905b` also makes a bootstrap
  rerun restart active units so updated unit files are applied.
- The bootstrap was rerun with the pre-`5d7894d` script, bringing
  `locklearn-dev-1` and `locklearn-dev-2` online. Run `37997056188` then failed
  with the same tar error, so it is not evidence against the latest unit file:
  the services still contained `PrivateTmp=yes` at that time.
- After fetching `5d7894d`, rerun the same bootstrap command. Existing runner
  registrations are reused and no new registration token should be needed.
- Run `37997974726` after that bootstrap still failed during action extraction;
  the active runner processes showed `Seccomp: 2` with five filters. Commit
  `295bb9e` removes the remaining `RestrictSUIDSGID` and
  `RestrictAddressFamilies` directives; the service must be restarted by the
  bootstrap before the next real validation.
- Run `38007541290` on `295bb9e` passed checkout, rootless Docker actions and
  per-job venv creation, but exposed two persistent-runner regressions:
  root-owned npm cache entries and a shared root-owned `/tmp/locklearn-private`
  namespace. Commit `447d601` repairs cache ownership during bootstrap and
  namespaces private transfer storage by runtime UID. Targeted local tests
  pass (`13 passed`).
- Run `38008800110` on `8164989` is green 8/8. It validates checkout, Docker
  rootless actions, job-local Python environments, pip cache reuse, frontend
  npm/Playwright isolation, E2E, datasets, backend and all three HA lanes.
- Run `38009278189` on `a64b054` is also green 8/8 after the documentation
  update; all normal CI controls remain green on the final branch head.
- Post-correction local checks: Ruff format/check, mypy, resource/schema
  validation, release/documentation contracts, 546 pytest, frontend
  typecheck/tests/no-polling/build/bundle all pass. The expected duplicate ZIP
  warning remains.
- Bootstrap isolation is validated: `ll-runner` has no rootful
  `docker`/`sudo` membership, rootless Docker is active on its private socket,
  both GitHub runners are online, and the full ordinary CI run is green.
  Dataset signing remains NON TESTÉE because the signing key is unavailable.
- No merge, tag or release is authorized or performed. Keep the branch open for
  maintainer review.

## Mission P7.1 — exam mode qualification (2026-10-11)

- Branch `feat/p7-1-exam-before-beta`, target `chore/self-hosted-ci`; pushed
  commits `c8e48b0c970948130f2e68d0b4b9e89f7b3d2db8` and
  `9ff8049de260721fc98fae352e5933d6ab20a252`.
- Consolidated closed-book exam selection, filters, frozen private answer keys,
  CAS/replay protection, pause/resume/history, atomic finalization, neutral
  retrieval events, 12-hour notification cooldown, ACL/privacy/export/delete
  coverage and generated frontend/contracts. No migration was required because
  `exam_attempts` is already in the current state schema; backup/recovery gates
  remain green.
- Local verification: 606 pytest, Ruff format/check, mypy, schema/resource/
  generated-contract validation, 70 Vitest, frontend build/bundle/no-polling,
  11 Playwright E2E (including the exam setup flow), and P6.7/P6.8 performance
  gates passed. Expected duplicate
  ZIP-member warning remains.
- GitHub Actions run `38140458164` is green 8/8 on the final pushed SHA:
  backend-quality, dataset-contracts, frontend, frontend-e2e, HA minimum,
  current-harness, latest stable smoke and home-assistant-validation.
- Pre-existing handoff work was restored after the commit and remains an
  uncommitted maintainer change. No merge, tag, release or production HA action.

## Mission beta.4 — qualification and release preparation (2026-10-11)

- Dedicated branch `chore/beta4-prep`, commit `ab7c1df5` (`chore(release):
  prepare 1.0.0-beta.4 candidate`) pushed without tag, merge or release.
- Candidate version is synchronized in `const.py`, `manifest.json`, release
  docs and release-readiness contract. Changelog and release notes are in
  `CHANGELOG.md` and `docs/release-notes/1.0.0-beta.4.md`.
- Local gates: Ruff, mypy (192 files), resources/schemas/docs contracts,
  release smoke, 606 pytest, frontend lint/typecheck, 70 Vitest, no-polling,
  npm audit (including production), build/bundle, 11 Playwright E2E, P6.7 and
  P6.8 performance. Expected duplicate ZIP warning remains.
- GitHub CI run `38152179342` is green 8/8 on `ab7c1df5`: backend-quality,
  dataset-contracts, frontend, frontend-e2e, HA minimum, current harness,
  latest stable smoke and home-assistant-validation (hassfest/HACS).
- Pre-deploy observation: configured test HA is the private test
  instance, version `2026.9.4`; backup `111d7747` is about 701 MB and
  Supervisor reports the database included. LockLearn was beta.3 and exam
  commands were absent at that point.
- Initial preflight had no file-write path. After the maintainer requested
  deployment, the File Editor ingress API provided a controlled method; the
  current deployment state is recorded below. Do not touch the Tinkerboard.

### Beta.4 test-instance deployment continuation (2026-10-11)

- At the maintainer's explicit request, deployed exact candidate
  `ab7c1df5a17785fc267127c992f245a409237755` to the private HA test instance
  through the File Editor ingress using the documented full-directory
  development-copy approach. All 96 runtime files passed candidate SHA-256
  verification before and after the swap. No merge, tag, release, or push was
  needed; no production HA action occurred.
- Copied beta.3 runtime code to
  `/homeassistant/locklearn_rollback/beta3-before-beta4-20261011/custom_components/locklearn`
  outside `custom_components/`; the pre-swap original and candidate archive are
  also retained outside the active integration directory.
- Restarted Home Assistant Core only. HA `2026.9.4` reconnected with LockLearn
  `1.0.0-beta.4`, one loaded Config Entry, one panel, and matching served-bundle
  SHA-256. State schema migrated 5→6; integrity `ok`, 0 FK violations, WAL,
  session count unchanged at 99, one active pack. Exam `start/history/answer/
  finish/result` commands are registered. No LockLearn error/critical log
  records after startup/stabilization.
- Backup `111d7747` is listed complete by Supervisor, size 668.48 MiB, HA and
  DB included, zero reported backup failures. It is protected/encrypted; outer
  archive parsed and hashed, but inner SecureTar decryption and isolated restore
  were not verified because the recovery key/password and clone are unavailable.
- Functional exam/Learn/Quiz/ACL/notification/scheduler, Repairs registry,
  performance, and physical Companion checks remain pending for maintainer
  execution. See `docs/qualification/1.0.0-beta.4-preflight.md`. Do not publish
  until field acceptance and backup recovery are resolved.

## Mission — backlog audit and integration into `main` (2026-12-26)

- `chore/beta4-prep` is the single integration line for beta.4. PRs #2–#7, #9
  and #11–#13 are superseded by it.
- KANJIDIC2 build source moved to `www.edrdg.org`: the `ftp.edrdg.org`
  certificate mismatch had failed the last ten weekly Dataset pipeline runs.
  Runtime integration code is unchanged from `ab7c1df5`.
- Plan statuses for P5.7, P6 and UX-B5 aligned with recorded evidence.
- Integrate into `main` with a merge commit, not a squash, so beta tags stay in
  the history of `main`.
- CI had drifted through unpinned dependencies (`habluetooth`, mypy, ruff). The
  HA 2026.9.3 versions now live in `constraints-ha-2026.9.3.txt`; update it
  together with the harness.
- The maintainer explicitly approved merging and publishing beta.4 before field
  tests. Still pending: functional field tests, physical Companion tests and the
  encrypted-backup restore drill. Stable 1.0.0 waits for them.
- `chore/ai-agent-model-routing` (10 commits, conflicting) is not integrated and
  needs a maintainer decision.
