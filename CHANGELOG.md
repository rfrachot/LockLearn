# Changelog

All notable changes will be documented here.

## [Unreleased]

### Added
- Choose one Track for every screen at the top of the app, when a Profile has several, or
  all of them. The device remembers the choice for each Profile. Reminders do not change.
- Add exercises with new values each time. Learn shows a solved example, then asks the
  same exercise with other values. Hints come one at a time, the correction shows the
  reasoning, and an error carried from an earlier answer costs only once. A partly right
  answer keeps the card in its box or brings it back the same day, according to its score
  (ADR-0071, ADR-0072). The event `locklearn_quiz_partial` is new.
- Add other kinds of answers to exercises: a table or a sentence to complete, one or
  several choices, pairs to match, items to put in order, a line to find that is wrong,
  and two lists to reconcile. Part of an answer earns part of the points.
- Add balanced tables to exercises: rows with an amount on one of two sides, in any order,
  with both totals as one types and a search of the keys by number or by name. Several
  answers can be right, and the correction reads each row.
- Add lessons under Learn, for Packs that have some: contents, search, reading that starts
  again where it stopped, pictures to enlarge, and the cards of each section to practise.
  After a mistake, the lesson that explains it opens over the session. Reading never
  changes a review (ADR-0073).
- Add case studies under Review, for Packs that have some: a statement, documents with drawn
  values beside the answers, and several questions on the same values. What is typed is kept
  on the server and found again on another device. The correction comes after each question
  or all at the end, then the case can be done again with other values (ADR-0073).
- Add timed exams under Review, for Packs that have some: several cases, one clock kept by
  the server, points and a mark, and no correction before the end. The exam closes by itself
  when the time is up, even with no page open. The questions to look at again are listed with
  their corrections. The names behind the numbers in tables can be turned off (ADR-0073).
- Show in a correction only the hints that were asked for.
- Add totals of exercises, lessons, cases and exams to the diagnostics, without content.
- Show the edition and the period of dated content. Content that is no longer valid is
  marked, or no longer asked; its progress is kept and what replaces it is named.
- Accept Packs without a language pair: a Track then has one language, that of its
  content. Notion cards ask and answer in it (ADR-0073).
- Show the pictures of a Pack in Learn, with a description. Only a user who studies the
  Pack can read them (ADR-0070).
- Accept private Packs on an instance prepared by its owner, with a "Private" label. The
  published integration still refuses them (ADR-0070).
- Raise the content schema to version 3 for the coming exercises, lessons, case studies
  and exams. Installed Packs and progress do not change (ADR-0073).
- Accept one meaning of a translation when it is typed in a quiz: "voir" is right for
  "regarder, voir" (ADR-0069).
- Show how Japanese words are read in Learn, quizzes and games: kana above the kanji and
  romaji below. By default the romaji of a word go once its kana are known by heart and
  read quickly; a Profile setting offers both always, kana only or romaji only. A reading
  that would give the answer away is never shown (ADR-0068).
- Add the source of a Japanese vocabulary Pack: 622 everyday words, 142 of them verbs,
  with French and English meanings, readings above the kanji and a picture for 485 of
  them (ADR-0067). It is not in the release: that needs a production signing key.
- Add games under Play, made of the cards already met: Karuta (alone, or two players
  on one screen), Twins for signs that look alike, and Fast fingers to type a
  reading. Each has a quick pace with three lights, a sprint to twenty right answers
  with a best time, and a calm pace without a clock, and every mistake is explained.
  Games never change reviews; the records stay on the device. The cards missed in a
  game can be gone over at once, and reviewed for real when they are due.
- Add pictures to about 570 Japanese words: emoji for objects, and pictograms from
  Mulberry Symbols (CC BY-SA 4.0) for verbs, adjectives, positions and more. They show when a card is introduced, with the answer
  in Learn and Quiz, and in the writing practice. The new Pictures game asks for a word
  with its picture (ADR-0065, ADR-0066).
- Add celebrations: a card taken in Karuta flies away, right answers in a row are
  counted in games and quizzes, and records, whole sprints, games of five answers or
  more without a mistake, faultless quizzes and duel victories bring confetti. Nothing moves when the device asks for reduced motion.
- Import exported Profiles from Manage > Profiles, several files at once. Each one
  becomes a new, active Profile. `scripts/build_test_profiles.py` builds sample ones at
  seven stages of learning.
- Show a new screen once its first data are there, in one fade: cards no longer appear
  one after the other and move.
- Show every screen from its top, also after "back" and at the start or the end of a
  session. Home shows them according to the answer given in "My learning".
- Add writing practice for kana and kanji, under Review and under each new card in
  Learn: follow the model stroke by stroke, or draw from memory, and get a grade from
  A to D with what to improve. It is practice only: reviews never change, and no
  drawing is stored. Stroke data comes from KanjiVG (CC BY-SA 3.0).
- Add the LockLearn design system (ADR-0059): "Veilleuse" colours in light and dark,
  an Appearance choice in the header (same as device, light or dark), bundled
  open-licence fonts for titles and Japanese content, and shared components for the
  coming screens. The panel no longer follows the Home Assistant theme.
- Rebuild the panel navigation: five destinations (Home, Learn, Review, Play,
  Progress), at the bottom on phones and at the top on wide screens. Profiles,
  Tracks, Packs, Sources and Settings move behind "Manage", and existing URLs keep
  working. A button opens the Home Assistant menu when its sidebar is hidden.
- Rebuild Home: one button for the thing to do now (resume, review or learn), the
  goal of the day, the streak and a short summary of each Track. A child Profile
  sees a simpler version. Verified accuracy and retention stay under Progress.
- Rebuild the Learn, Quiz and Exam screens: one clear action, explanations on
  demand, and no menu on phones during a session. After an answer, the right choice
  and your own are shown together. Quiz and exam texts use the font and
  pronunciation of their language, and typed questions name the expected script.
- Rebuild Progress: cards due today and the reviews planned over seven days,
  verified accuracy apart from answers only seen, the state of all cards, the last
  14 days, then difficult and confused cards with their words. Secondary figures are
  folded.
- Rebuild Profiles, Tracks, Packs, Sources & Licences and Settings with plain words.
  "Fine tuning" replaces weights and priorities with "none, less, normal, more" and
  "Main Track".
- Add a trial entry point for the standalone app (ADR-0060) at `/locklearn_app/`: the
  same screens in full screen, with the Home Assistant sign-in and, over HTTPS,
  installation on a phone or tablet. It is not announced in the interface until it is
  checked on real devices.
- Add targeted review to Quiz: difficult cards, cards to work on or acquired cards,
  among those already due.
- Add "My learning" (ADR-0062): a short questionnaire about wishes and habits, in
  child wording for a child Profile, that suggests settings. Every change is shown
  with its reason before it is applied, a setting changed by hand is kept, and
  progress is never touched. Existing Profiles only see an invitation.
- A Track without its own reminder count can follow its Profile, and a Track
  without its own target date follows the exam date of its Profile.
- Add the drawing engine foundation (ADR-0058, spec amendment 0.2): a
  deterministic backend stroke evaluator with a closed defect list and an A to D
  grade, the build-time conversion of KanjiVG paths into stroke models, a
  drawing surface for finger, stylus and mouse, and free recognition for library
  lookup.
- An unfinished quiz, calibration or learning session can be ended from Home, Learn
  or Review. The answers already given are kept.
- Add short animations: a new card slides in, a right or wrong answer is underlined
  by a movement, and a finished session is celebrated. They are off when the device
  asks for reduced motion.

### Changed
- The progress of a session counts cards, not questions, so its total no longer
  moves when a card is asked again. The last answer fills the bar.
- Learn and Review only show a start button when a card is ready. Otherwise they
  offer the Track that has something to do.
- On a wide screen "Manage" opens in the middle instead of at the bottom.
- "My learning" lists the answers in one card, and gathers the choices kept for
  coming functions in one place. Home no longer repeats the Profile name.
- The current day no longer counts as missed in the streak before it is over. The
  streak could show zero in the morning after a forgiven day.
- Remove "Target retention" from the Track form: it had no effect. Stored values are
  kept.
- **Breaking:** raise the minimum Home Assistant version from 2025.2 to 2026.6.
  The dataset signature is now hybrid, Ed25519 plus ML-DSA-65 (FIPS 204), and
  both must verify; Home Assistant 2026.6 is the first release whose
  `cryptography` library can verify ML-DSA (spec amendment 0.4, ADR-0063).
  The bundled starter keeps its Ed25519 signature under a legacy key pinned to
  its exact manifest. Signed publication now needs two secrets in the `dataset-release` environment.
- Frame the interface redesign (spec amendment 0.3, ADR-0059 to ADR-0062): own
  design system with light and dark themes and bundled open-licence fonts; one
  frontend with two entry points, the Home Assistant panel and an installable
  standalone app; offline answering through prepared sessions replayed in order
  with the server as the only authority; a learning orientation questionnaire
  with a fixed preset table; an advisory long-session notice and an enforced
  daily limit for child Profiles. Nothing is implemented yet.

### Fixed
- Never offer two right answers in a quiz: words that share a meaning are kept apart, and
  choices are the same kind of word as the answer, in the same script (ADR-0069).
- Update a bundled dataset already installed when the integration carries a newer one.
- Correct 54 words of the vocabulary Pack after a review, and remove or replace the
  pictures that had to be guessed.
- Answer quizzes and open games quickly with a large Pack: with 622 words, each quiz
  answer took over two seconds.
- A quiz started when no card was ready no longer stays forever as a session to
  resume, and no longer hides the last real one.
- Saving a Track, even only its name, no longer removes sentences, conjugation and
  culture from its sessions. In a Track saved before, set them back to "Normal" under
  "Fine tuning".
- Home now offers the Track with the highest priority first; it did the opposite.
- Stop reloading statistics at every Home Assistant state change, and clear personal
  mnemonics from the screen when the Profile changes.
- Show the real value in lists filled at run time (Profile, Track, languages, Pack,
  exam size). They showed the first entry instead, and saving a Track could then
  silently change its source language.
- Start the drawing engine playground with one command, `npm run playground`,
  which runs the evaluator and the page together. The evaluator no longer needs
  Home Assistant to be installed, and the page says so when it is missing
  instead of showing an empty drawing area.
- Keep the stroke numbers and the start mark of the next stroke visible on the
  drawing surface: they are now drawn above the ink instead of under it, and
  each number sits next to its own stroke, clear of the other strokes, instead
  of piling up where several strokes start.
- Tighten the fine tolerances of the stroke evaluator after a first real
  drawing: a visibly loose tracing no longer gets grade A with no remark.

## [1.0.0-beta.4] - 2026-12-26

### Added
- Add the P7.1 exam experience: representative frozen MCQ questions, server-private
  scoring keys, filtered setup, CAS answers, pause/resume, deferred correction,
  neutral retrieval events, 12-hour automatic-review cooldown and score/error review.
- Add a durable, crash-recoverable Home Assistant event outbox for assessable
  mobile answers, with atomic ReviewEvent intent persistence, deterministic
  historical replay and documented at-least-once delivery semantics.
- Add beta.5 field-polish follow-up: exact calibration remediation sessions, replay-safe resume reconciliation, deterministic per-session ordering variation, blocker copy and final Learn/Quiz UI polish.
- Adopt the validated UX no-dead-end v0.3 contract for beta.5: verified quick calibration, effective availability blockers, one-shot readiness reminders, safe known-already verification/reversal, cross-track alternatives and retry-safe answer UX.
- Add M1–M12 / D1–D2 implementation wireframes and ADRs for known-already semantics, effective selectability and waiting return mechanisms.
- Add a one-shot `known_already` bulk guard at 3 consecutive or 5 total self-known actions in one session, steering experienced learners toward verified quick calibration without changing SRS evidence.

### Changed
- Treat `known_already` as calibration-pending rather than a permanent selection exclusion; only verified retrieval can settle it into normal review/relearning.
- Define `session/availability` as an explainable projection of actual selector eligibility rather than a raw next-due timestamp.
- Keep Learn readiness reminders subscribed across successive `scheduled_step`
  cycles while preserving Quiz's one-shot behavior.


### Fixed
- Fetch the KANJIDIC2 build source from `www.edrdg.org`, whose certificate is
  valid, instead of the mismatched `ftp.edrdg.org` host.
- Keep autonomous notification dispatch recoverable through a six-minute grace
  window across startup, delayed wakes and scheduler materialization.
- Dispatch deferred notification slots by their effective deadline, even when
  their original scheduled timestamp is older than the runtime look-back.
- Record scheduler delivery only after successful transport without re-running
  send-time policy after the notification has already been delivered.
- Keep calibration session starts aligned with their available sample: the shared
  selector now bypasses introduction-order constraints for the calibration
  pre-test, and question preparation accepts new cards for calibration while
  Learn and Quiz continue to enforce their normal rules.
- Return calibration counts when a completed session is committed, so the final
  screen can show known and remaining cards; allow unfinished calibrations to be
  resumed on the Quiz route after reload.
- Resolve older `known_already` cards still in short-step progress states through
  verified Quiz feedback without a long-review state error.
- Make the Learn snackbar Undo reverse a pending `known_already` declaration
  through the canonical card action, restoring an active new card.
- Preserve the newly selected Profile after **Save and leave** when the Track
  save also triggers a slower dashboard refresh.
- Restore the saved Track details and plan values when **Discard changes** is
  used, including fields initialized by Lit property bindings.
- Make Learn and Quiz actions mutually exclusive when an unfinished session exists, with plain-language explanations of Resume vs Start.
- Keep readiness visible even when an older empty session object is still present, including concrete counts and explicit timing/eligibility explanations.
- Rename and explain the Track workload planner, surface the current Track snapshot in previews, translate forecast warnings, and reject misleading zero-card forecasts.
- Explain spaced-repetition states in the Stats view without assuming SRS terminology.
- Keep Learn/Quiz readiness counts and actual session starts on the same
  profile-defined session length; the frontend no longer overrides child,
  standard or intensive Profile defaults with hard-coded 20/10-card values.
- Let `locklearn/session/availability` evaluate the same selection settings as
  `session/start`, including explicit requested-card and content-type filters.
- Show the real next Learn availability after progress mutations and session
  completion, including the next spaced step or the local new-card quota reset.
- Base Quiz readiness copy on persisted Track progress rather than only the
  currently selectable candidate pool, and refresh Quiz automatically when its
  next scheduled card becomes due.
- Show concrete started/new/quota facts before a Learn session starts, and keep
  only the contextual action for an already opened session. Quiz now shows
  started and ready counts whenever no review is due.

## [1.0.0-beta.3] - 2026-09-29

### Changed
- Restructure Track management around essential settings, a collapsed
  **Advanced Track settings** section, separate learning-plan controls and an
  explicit danger zone.
- Display human language names in Track direction selectors, including
  `ja-Latn` as Japanese romaji while preserving the canonical BCP-47 value.
- Explain Profile sharing roles directly in the UI.
- Expose Learn/Quiz availability and next-due timing so an empty session is
  explained before and after launch rather than surfacing an opaque no-card
  state.
- Add an explicit **Continue now** path for safe post-introduction learning
  steps while preserving mandatory cooldowns after failed/relearning attempts.

### Fixed
- Require confirmation before Track deletion and Profile-member removal, with
  Track deletion isolated from nearby notification controls.
- Add a Profile-owner **Test notification** action for configured Companion
  targets.
- Keep early-learning overrides fail-closed: review/relearning and any failed
  learning step cannot be pulled forward before its scheduled due time.

## [1.0.0-beta.2] - 2026-09-29

### Fixed
- Add owner-managed Companion target discovery and configuration through the
  public WebSocket API and Settings panel, closing the beta.1 field-validation
  blocker that prevented real notification setup.
- Keep target identity bound to the Home Assistant Device Registry while
  preserving conservative per-device capability defaults and existing
  scheduler/Track target selection.
- Replace free-form Track language entry with pack-derived valid language
  directions so users can only choose source/target pairs backed by active
  CardDefinitions.
- Render Home Assistant WebSocket object errors as useful messages instead of
  `[object Object]`, including Track-creation validation failures.

## [1.0.0-beta.1] - 2026-09-29

### Fixed
- Load bundled dataset registries through Home Assistant's executor during
  runtime setup, avoiding blocking-call warnings on the HA event loop.

### Added
- P6.11 final V1 acceptance gate with a fresh-install Japanese Starter public-API
  smoke, explicit §129 capability/§133 invariant/§135 scenario evidence map and
  permanent resilience/non-blocker contracts before the 1.0 release.
- P6.10 release readiness with the V1 runtime candidate, isolated
  HACS-payload import/resource smoke, a real v0.0.2 state-schema upgrade
  contract, explicit SemVer/HACS compatibility policy and release-payload gates
  across the supported Home Assistant CI matrix.
- P6.9 documentation architecture with complete root reference docs, generated
  state/content SQLite and WebSocket contracts, CI drift detection, source/
  licensing detail derived from machine registries and reproducible Playwright
  documentation screenshot tooling.
- P6.8 release-gate matrix with explicit negative WebSocket ACL classification,
  deterministic-clock enforcement, machine-readable JSON Schema validation,
  frontend source lint, dataset licence/provenance/reproducibility CI gates,
  verified Home Assistant minimum/current-harness pins and a latest-stable HA
  compatibility smoke when the upstream pytest harness lags a patch release.
- P6.7 performance/scale hardening with bounded aggregate runtime timings,
  a reusable 60,000-card content build/activation gate, a real-schema 1,826-day
  state growth projection, centralized 150 MiB/500 MiB dataset budgets and a
  conservative 2x-generation-plus-margin activation free-space policy. Dataset
  cache over-budget state is a self-clearing warning and no internal metric is
  automatically exposed as a Home Assistant sensor.
- P6.6 security hardening with pre-signing rich-text canonicalization, build-time
  SVG sanitization, strict parameterized Pack content filters, private/static
  asset boundary regressions and a consolidated V1 threat model; runtime now
  rejects raw signed SVGs, and Profile ZIP member reads enforce actual
  decompressed-size bounds.
- P6.5 executable Home Assistant entity/privacy contract: stable Track-UUID
  identity, Profile logical-device grouping, explicit Profile+Track double
  opt-in, aggregate-only/no-attribute defaults, five-minute debounce, Recorder
  guidance and conservative state_class semantics while keeping optional
  private learning sensors out of the 1.0 platform set.
- P6.4 private versioned Profile export/import with authenticated one-shot
  transfers, hostile-archive validation and dry-run mapping, plus archive versus
  strongly confirmed permanent deletion and progress tombstone reconciliation.
- P6.3 Home Assistant Repairs and privacy-redacted diagnostics covering dataset
  freshness/signature/install failures, notification-target resolution,
  migration/integrity failures, scheduler infeasibility and backup-cache
  anomalies without exporting private learning data or raw exception text;
  missing, disabled and unroutable notification targets now all raise the
  target-unavailable Repair.
- P6.2 backup/recovery lifecycle hardening with coherent atomic state snapshots,
  fail-closed read-only integrity validation, explicit snapshot recovery,
  bounded maintenance retention, storage/backup-size visibility, reconstructible
  cache purge/rebuild, and persisted uninstall data-retention choices.
- P5.9 permanent frontend performance/compatibility gates: 500 KiB gzip budget,
  direct-network/permanent-polling audit, Playwright Chromium core-flow smoke,
  minimum/latest Home Assistant compatibility, and reproducible §80 p95
  benchmarks for session answer, next-card selection and scheduler generation.
- P5.8 frontend i18n/accessibility hardening with exact→base→English locale
  fallback, shared safe CJK/ruby rendering for Learn/Quiz, system Japanese font
  stack, readable CJK sizing, focus-visible keyboard affordances and long-text
  containment across panel views.
- P5.7 Stats & difficulties UI backed by the existing private P3.13/P3.11 read
  models, with due/SRS state, trusted verified accuracy and retention,
  metacognitive calibration, leeches, confusions, recent daily activity and an
  explicitly secondary time-decaying mastery estimate. Exposure counts remain
  separate from verified retrieval evidence.
- P5.6 Sources & Licences product UI with installed/available dataset status,
  source freshness and disk-cache visibility, changelog links, persisted
  provenance/attribution details, licence facts and HA-admin-only refresh/install
  actions backed by the existing DatasetManager trust pipeline.
- P5.6 realistic-content qualification recipe and local harness using the
  existing streaming JMdict adapter, signed package pipeline, generation
  activation/rollback path and measured hot-query scale checks.
- P5.2 ACL-protected Home dashboard aggregation for per-Track due counts,
  recent verified retention/accuracy, latest session summary and next notification.
- Profile switcher grouped into owned and shared Profiles using only
  backend-authorized profile discovery, with typed frontend dashboard loading.
- P5.2 ACL-protected Home dashboard aggregation for per-Track due counts,
  recent verified retention/accuracy, latest session summary and next notification.
- Profile switcher grouped into owned and shared Profiles using only
  backend-authorized profile discovery, with typed frontend dashboard loading.
- P5.1 versioned frontend bootstrap handshake, dependency-free panel routing,
  permission-aware navigation visibility and explicit stale-bundle/full-reload UX.
- Lit/Vite shell modules and frontend tests for protocol mismatch, paginated
  Profile bootstrap, routing, navigation visibility and custom-element reuse.
- Panel asset cache-busting by integration version plus committed bundle hash,
  with CI verification that the Vite output matches the bundled HACS artifact.
- P4.9 three importable Home Assistant automation blueprints for correct/wrong
  light feedback, daily-goal scene reward and repeated-failure encouragement with
  optional audited unattended Track pause.
- Home Assistant Blueprint-schema validation plus stable event/service and
  privacy-contract tests for shipped blueprint assets.
- P4.8 native Home Assistant services for session start, immediate scheduler
  request, snooze and Track pause/resume with Profile ACL and audited unattended
  allowlist enforcement.
- Companion action bridge from P4.6 single-use tokens into canonical P3
  LearningStateMachine/SignalPolicy/ReviewEvent/Progress transitions.
- Post-commit privacy-minimal pedagogical events with stable event/interaction
  identifiers, automation counters, clear-event handling and observation-only
  bus semantics.
- P4.8 service metadata, HA action/event documentation and ADR-0043.
- P4.7 capability-aware learning/quiz notification renderers with same-tag
  reveal, direct-exposure fallback, bounded mobile quiz and panel handoff.
- Distinct learning/quiz/relearning channels, private-by-default visibility and
  explicit Profile labeling on shared devices.
- Stable target delivery through dynamic mobile_app route resolution, plain
  direct-exposure fallback and persistent target-unavailable Repairs.
- Private recent-unrecorded-mobile-response warning surface derived only from
  expired action attempts, plus ADR-0042.
- P4.6 persistent single-use notification interactions with cryptographically
  random stage tokens, durable expiry/status and atomic replay-safe consumption.
- Profile ANSWER ACL validation whenever Companion supplies HA user context,
  with token-only correlation fallback for qualified context-less action paths.
- Privacy-minimal audit for consumed, expired, replayed, unknown and forbidden
  notification actions without persisting bearer tokens in audit payloads.
- P4.6 notification protocol documentation and ADR-0041; no state schema bump
  because the reserved V1 interaction table already satisfies the contract.
- P4.5 send-time CardDefinition selection with explicit relearning/review/
  difficult/calibration/teaser priority and idempotent slot binding.
- Default `skip_if_pending`, explicit missed/no-candidate expiry reasons and
  catch-up-free reconciliation.
- Target/Profile adaptive notification backoff from expiry/clear streaks with
  progressive interaction recovery, isolated from SRS state.
- State schema v5 migration for selected CardDefinition identity and slot expiry
  reasons, plus ADR-0040.
- P4.4 send-time Home Assistant `receptive_when` evaluation with bounded,
  pedagogically neutral slot deferral.
- Persistent V1 receptivity samples for local weekday/hour, delivered, cleared,
  answered and delivery-to-action latency without automatic schedule learning.
- Opt-in HA entity hooks for `pre_sleep_consolidation` and
  `morning_first_review` routine slots, preserving P4.3 capacity constraints.
- State schema v4 migration for deferred-slot metadata and receptivity samples,
  plus ADR-0039.
- P4.3 deterministic smooth weighted round-robin allocation of Profile slots
  across active Tracks using Track priority and explicit learning/quiz demand.
- Stable notification-target persistence primitives plus per-target and shared
  physical-device daily/hour/gap capacity enforcement.
- Active-session Track suppression and a three-day persistent-capacity Repair
  with automatic recovery clearing.
- Track scheduler demand configuration through the authenticated Track
  WebSocket CRUD surface and ADR-0038 documenting arbitration boundaries.
- P4.2 explicit civil-time scheduler mapping for DST spring-forward gaps,
  fall-back duplicate hours and cross-midnight active windows.
- Persistent scheduler UTC high-watermark with Config Entry startup/reload,
  backward/forward clock-jump reconciliation and overdue unsent-slot expiry
  without catch-up floods.
- Timezone-change reconciliation that preserves sent/consumed history, cancels
  only future unsent slots from older config versions and regenerates against
  the new Profile timezone.
- ADR-0037 documenting timezone, DST, restart and clock-jump semantics.
- P4.1 deterministic profile-level scheduler previews and materialized generic
  notification slots honoring active days/windows, quiet hours, minimum gaps,
  hourly limits and Profile push budgets.
- Authoritative `scheduled_slots` behavior: existing materialized rows are never
  rewritten by later scheduler config changes, and pedagogical content remains a
  send-time decision.
- Profile-ACL-protected `locklearn/scheduler/preview`, scheduler documentation
  and ADR-0036 defining the P4.1/P4.2+ boundary.
- P3.14 deterministic ~180-day SRS simulation using the production learning,
  review and leech policy primitives across child/standard/intensive presets.
- Sustainability detectors for due-queue explosion, starvation, relearning
  oscillation, over-promotion and unrealistic p95 daily workload, plus an
  explicit negative-control stress scenario.
- Executable `scripts/p3_14_srs_simulation.py` quality gate and deterministic
  backend tests suitable for CI.
- ADR-0035 documenting simulation assumptions, detector thresholds and the rule
  that production defaults are tuned only from measured before/after evidence.

- P3.13 live `stats_daily` materialization on committed ReviewEvents with
  undo-aware per-day repair using the same rebuild primitive.
- Private `locklearn/stats/get` dashboard backend for due-today, current
  learning states, verified retention/accuracy, secondary mastery, daily
  aggregates, frequent confusions and streak state.
- Card-based metacognitive calibration comparing explicit/self-assessed known
  declarations with the first later trusted verified retrieval.
- Due-queue streak semantics with 80% default goal, configurable minimum,
  one grace day and neutral no-due days reconstructed from historical SRS state.
- ADR-0034 documenting dashboard honesty, historical timezone and streak rules.

- P3.12 append-only progress undo using pre-state snapshots, compensating
  ReviewEvents and audited undo targets.
- Explicit admin progress rebuild, independent stats rebuild and target-policy
  recompute operations with observable terminal result/divergence reports.
- Fail-closed policy recompute that excludes undone evidence and refuses to
  replace Progress when historical event semantics cannot be replayed safely.
- ADR-0033 documenting undo, historical rebuild and recompute boundaries.

- P3.11 versioned leech detection using the V1 6-of-10 and 8-relapse
  thresholds over trusted verified retrievals in a 60-day window.
- Profile-private difficulties/confusion/annotation WebSocket surfaces,
  targeted `leeches_only` sessions and manual leech reactivation.
- State schema v3 and explicit v2→v3 migration adding the normative
  `leech` Progress state.
- ADR-0032 documenting leech persistence, reduced automatic frequency,
  derived confusion evidence and mnemonic-first remediation.
- P3.10 user-owned card states for known-already, indefinite suspension,
  timed burial and explicit reactivation without fabricating ReviewEvents.
- Deterministic read-only initial calibration sampling over 20–40 requested
  new cards, with explicit known-already decisions kept outside SRS evidence.
- P3.10 WebSocket boundaries for progress user state and calibration with
  backend MANAGE_PROGRESS ACL enforcement.
- ADR-0031 documenting user-state/SRS/content-lifecycle separation and the
  P3.12 rebuild/recompute preservation boundary.
- P3.9 backend-owned session candidate preparation with due short-step priority,
  Track content-weight interleaving, profile-local new-card quotas and explainable
  selection metadata (PASS).
- Bounded-session final-quarter protection for new cards plus prospective
  sibling/confusable guards across the prepared sequence.
- Advisory fatigue detection from the ten most recent trusted verified
  ReviewEvents, exposing finish/recognition-only/continue without mutating SRS
  history.
- ADR-0030 documenting the P3.5 eligibility/P3.9 ranking boundary, read-only
  selection contract and fatigue evidence policy.
- P3.8 persistent resumable sessions with stored strategy/settings, prepared
  question state, immutable answer attempts and active content-generation pinning
  (PASS, including targeted real-HA qualification through the P3.9 public path).
- Optimistic session CAS across answer/pause/resume/complete/navigation-undo,
  winner-only subscriptions and cross-client WebSocket resume under real Profile ACL.
- ADR-0029 documenting the persistent-session source of truth, CAS token,
  lifecycle transitions and the separation between navigation undo and P3.12 SRS undo.
- P3.7 versioned panel free-text grading for exact, any_of and conservative
  script-gated fuzzy_normalized policies, with explicit correct/wrong/unrecognized
  outcomes and normalization-version propagation (PASS).
- Recoverable "answer should be accepted" content reports persisted as private
  state audit feedback through the authenticated locklearn/content/report API.
- ADR-0028 documenting the grading/report boundary, semantic-diacritic protection
  and the no-false-SRS-failure contract for unrecognized answers.
- P3.6 deterministic panel quiz engine with 4–6 option MCQ, grammar cloze-MCQ,
  explicit IDK, answer-position balancing and deterministic example rotation.
- Safe distractor filtering for same native concept, accepted normalized answers,
  explicit synonyms, sibling answers and unstable confusables, with
  presentation-index resampling instead of corpus-wide random SQL.
- Immediate corrective/contrastive feedback outside exams plus reportable
  question metadata.
- ADR-0027 documenting the quiz/distractor boundary and indexed-pool contract.
- P3.5 deterministic selection constraints for prerequisite unlocks, new/review
  sibling burial and PackVersion-owned confusable introduction spacing (PASS).
- Track-scoped candidate validation plus machine-readable eligibility reasons and
  blocked-until timestamps for later session/scheduler ranking.
- ADR-0026 documenting the eligibility/ranking boundary, bare-prerequisite
  exposure semantics and confusable-distractor stability rule.
- P3.4 normalized signal policy separating exposure, weak post-retrieval
  self-assessment, verified MCQ/free-text/cloze/exam retrieval, IDK and
  unrecognized outcomes.
- Configurable verified-gate enforcement with periodic verified evidence,
  conservative shared-device handling and hint-reduced confidence.
- ADR-0025 documenting the signal/gate boundary and the rule that notification
  response latency never affects SRS strength.
- P3.3 deterministic ReviewPolicy V1 with explicit boxes/intervals, elapsed-time
  adjustment, deterministic jitter, bounded difficulty_factor and relapse demotion.
- Non-terminal time-decaying mastery plus explicit P3.2 short-step graduation
  into the long review queue.
- ADR-0024 documenting reproducibility, overdue-retention floors and the boundary
  between long-review policy and later signal weighting.
- P3.2 explicit introduction state for new cards plus deterministic V1 short
  learning/relearning steps (1/10/60 and 10/60 minutes).
- Positive failure delays that prevent immediate working-memory retests, with
  an explicit graduation handoff to the future long-review policy.
- ADR-0023 documenting the boundary between short-step learning, P3.3 long
  review policy, P3.4 signal weighting and P3.9 interleaving.
- P3.1 canonical ReviewEvent audit service with exact CardDefinition identity,
  policy/dataset/normalization versioning, complete pre/post progress snapshots,
  historical local timezone fields and separate cognitive/delivery latency.
- Atomic ReviewEvent append plus progress materialization, and integrity rebuild
  of progress from historical post-state snapshots.
- ADR-0022 documenting the append-only audit source, rebuild semantics and the
  rule that notification latency never influences cognitive/SRS strength.
- P2.6 authenticated WebSocket bootstrap plus Profile CRUD/share, Track CRUD,
  explicit PackVersion integration and paginated Pack/Dataset catalog surfaces.
- Server-side ACL rechecks for every profile-scoped P2 command, bounded
  limit/cursor pagination and privacy-preserving not-found/forbidden semantics.
- P2.5 learning-plan service with card-based new/review quotas, profile-preset
  new-card defaults, target date/coverage/retention goals and deterministic
  3-week/3-month workload forecasts.
- Machine-readable structural planning warnings plus notification-versus-active
  session capacity estimates bounded by the profile push budget.
- ADR-0021 documenting the explainable success-only forecast model and the
  decision not to invent unspecified review-preset defaults.
- P2.4 Track configuration service with explicit immutable PackVersion pinning,
  direction-to-CardDefinition resolution, explicit card selection, relative
  content weights, deterministic update previews and deliberate pack integration.
- ADR-0020 documenting Track/Pack separation, materialized card rules and the
  no-silent-pack-update contract.
- P2.3 centralized backend profile ACL authority with owner/editor/viewer roles,
  privacy-filtered profile visibility, explicit non-bypass for HA admins, and
  transactional protection against removing or demoting the final owner.
- P2.3 permission/privacy documentation covering backend ACL, HA entity/event
  caveats, shared profiles and local private learning state.
- P2.2 profile service with independent LockLearn profile identity, persistent
  Home Assistant user membership, idempotent personal-profile onboarding and
  child/shared profiles without dedicated HA accounts.
- Mutable child/standard/intensive/custom profile presets with protected internal
  settings markers.
- P2.1 state.db schema v2 covering the V1 profile/track/ACL-ready persistence
  skeleton, progress/review events, sessions, scheduler, notifications,
  annotations, stats and settings with required hot-query indexes.
- Recoverable v1→v2 state migration using a coherent SQLite backup, out-of-place
  candidate build, integrity checks and atomic replacement.
- Application repositories for Profile, Track/PackVersion pinning, lazy Progress
  materialization and settings, with explicit active-content reference validation.
- Cross-domain integrity audit for state references that cannot use SQL foreign
  keys into the independently replaceable content.db.
- ADR-0019 defining the P2.1 state persistence and migration boundary.
- P1.11 media-ready public Asset schema v2 with signed external image/audio
  payloads, strict path/MIME/dimension checks, asset-scope licensing/provenance
  and same-dataset Facet/ContentBlock references.
- Runtime public-asset cache extraction and checksum revalidation without adding
  an image/audio renderer or mixing private/export media into signed content.
- Backward-compatible validation for the already-signed asset-free content
  schema v1 starter package.
- ADR-0018 defining the public-dataset Asset and private/export media boundary.
- P1.10 bundled signed Japanese Starter dataset with 120 LearningItems and 240
  cards, original CC BY-SA 4.0 provenance and a 178478-byte offline artifact.
- First-run offline starter bootstrap through the normal DatasetManager trust,
  validation, immutable-generation activation and rollback path.
- One-purpose deprecated Ed25519 public key for immutable starter 1.0.0
  verification; the ephemeral private key and signing workflow are not retained.
- ADR-0017 defining bundled first-run content and its signing lifecycle.
- P1.9 local DatasetManager for signed prebuilt artifacts, with bounded staging,
  checksum/signature/schema/license/package validation, full-generation activation and rollback.
- Home Assistant UpdateEntity support per official dataset plus privacy-safe
  source age, provenance, license and cache metadata.
- Dataset Repairs for discovery/install failures and stale upstream snapshots.
- Bundled runtime source/license/trust policy and artifact-host allowlists for
  HACS installs, with explicit pack-version removal guards.
- ADR-0016 defining the runtime dataset trust and update boundary.
- P1.8 build-time dataset pipeline separating upstream adapters from pedagogical
  recipes, with bounded fetching, canonical JSONL normalization, semantic
  validation, Ed25519 signing, deterministic package layout and external checksums.
- Streaming adapters for JMdict, KANJIDIC2, Tatoeba text, Wiktextract/Kaikki,
  KanjiVG and repository-authored LockLearn editorial input using synthetic tests only.
- Scheduled/manual dataset GitHub Actions, source freshness/fetch registries and
  a canonical-content publication gate that never commits or releases raw corpora.
- Manifest v2 signed SourceSnapshot metadata including upstream date and adapter version.
- ADR-0015 defining the offline build/release boundary.
- P1.7 normalized source snapshots and per-object provenance retained inside merged content generations, including author/language/modification attribution fields.
- Version-2 source/license registries with explicit software/editorial/dataset/asset license scopes, source field allowlists and required provenance contracts.
- ADR-0014 defining snapshot identity, provenance granularity and license boundaries.
- P1.6 normalized `content.db` schema with stable content/card relationships,
  lifecycle tombstones and PackVersion pre-aggregates.
- Validated immutable content generations built from one attached package at a
  time, atomically activated after reader drain and retained for rollback.
- Stable merge lifecycle history preserving exact IDs and card keys across
  active → removed → active transitions.
- ADR-0013 defining content generation versioning, activation, leases,
  rollback, crash boundaries and the no-ATTACH-fan-out contract.
- P1.5 pack/tag primitives with immutable pack-version pinning, prerequisites,
  unlock thresholds, confusable intro gaps and pack-version diff metadata.
- Data-driven Japanese curation policy keeping isolated ON/KUN cards disabled by
  default and requiring contextualized readings, complete-term production and strong grading defaults.
- LearningItem curation metadata for queryable tags, register and required-item dependencies.
- ADR-0012 defining versioned packs, prerequisite boundaries and data-owned curation.
- P1.4 multilingual locale primitives with BCP 47 canonicalization, ISO 15924
  script metadata, deterministic locale fallback and versioned normalization policies.
- Generic script-aware normalization policy registry with explicit Unicode,
  case, whitespace and punctuation behavior; language-specific choices remain data-driven.
- Versioned `Term.normalized_text` metadata and rebuild guards that reject
  behavior changes without a normalization-version bump.
- ADR-0011 defining multilingual normalization, stable Term identity and fallback rules.
- P1.3 content-block contract with semantic roles, explicit reveal/mask metadata,
  structured reading/furigana/ruby segments and media references.
- Strict bounded rich-text AST that rejects arbitrary HTML, links, remote media
  and unknown attributes/nodes.
- Versioned CardDefinition grading metadata with explicit `unrecognized`
  outcome that is distinct from a definitive wrong answer.
- ADR-0010 defining safe rich text, reveal/mask semantics, structured readings
  and the non-identifying grading contract.
- Strict P1.2 signed dataset package contract with exact-byte Ed25519
  verification, public-key lifecycle policy, transitively hashed payloads,
  registry-backed official licensing, hostile-ZIP defenses and read-only SQLite
  integrity validation.
- ADR-0009 defining the dataset trust envelope, external ZIP checksum boundary
  and historical key semantics.
- Canonical P1.1 content-domain types with deterministic card identities,
  explicit cross-source alignments and released-ID migration mappings.
- ADR-0008 defining stable content/card identity and future migration rules.
- Reproducible HAOS/Supervisor backup-and-restore qualification harness.
- P0.7 real-instance evidence and platform-specific notification decisions.

### Fixed
- Harden content-generation activation against asyncio cancellation and HA unload
  so the reader gate cannot reopen before an executor-side pointer switch has
  finished and in-memory generation state has been reconciled.
- Reject stale generation candidates whose declared parent is no longer active,
  preventing an older build from overwriting a newer activated catalog.
- Add a fsynced switch-intent journal so restart can recover the exact previous
  generation after a crash during forward activation or rollback.
- Validate package-wide dataset ownership and require stable-ID card migrations
  to target the identity derived from the migrated item/facet tuple.

### Changed
- Treat lockscreen visibility as an advisory OS rendering preference rather
  than a confidentiality boundary.
- Separate per-target notification capabilities from pedagogical signal:
  second vibration or stacked post-action reveal no longer implies
  `exposure_only`.

## [0.0.2] - 2026-09-21

### Added
- Secret-safe real-instance qualification harness for Companion notifications.
- Administrator-only, privacy-safe SQLite health diagnostics for restore qualification.

### Fixed
- Resolve actionable Companion notifications through the data-capable
  `notify.mobile_app_*` action instead of the generic notify entity action.
- Parse both current and legacy Home Assistant WebSocket event envelopes in P0 probes.

## [0.0.1] - 2026-09-21

### Added
- Initial LockLearn repository bootstrap.
- Home Assistant integration and frontend skeletons.
- Data source, language and license registries.
- Project licensing and funding foundations.
- P0 HA lifecycle with bundled/versioned panel, clean unload and single-entry tests.
- Thread-confined SQLite state/content foundation, coherent backup hooks and benchmark.
- Persistent session CAS, WebSocket subscriptions and cancellable operation streams.
- Stable notification-target resolution, capability gates and unattended-action boundary.
- HA 2025.2/current compatibility matrix plus HACS and hassfest CI validation.
