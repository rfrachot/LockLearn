# UX-R — Complete visual redesign and drawing practice — 1.0 blocker

> Draft work packages for `MASTER_PLAN.md`. `SPEC_V1.md` remains normative.
> Study and mock-ups: `docs/ux/redesign/`. Status: **scope decided by the
> maintainer on 2026-12-26** (`docs/ux/redesign/README.md`). Do not start
> UX-R.1+ before the spec amendment and ADRs of UX-R.0 are merged.

Deliver the work packages in order, each as its own reviewed and merged change.
The whole scope ships before 1.0, but not as one branch.

Each work package is written so that a session with no other context can pick it
up: read `AGENTS.md`, `PROJECT.md`, this file and the files it names.

## UX-R.0 — Decisions, spec amendment and ADRs

### Deliverables
- [x] Visual direction: C "Veilleuse" only for now; A and B are later themes.
- [x] Feature scope for 1.0: everything in this plan.
- [ ] Amend `SPEC_V1.md`: own design system instead of HA theme inheritance;
      guided stroke tracing; §131 wording (tracing against a known model is not
      free handwriting recognition).
- [ ] ADR: design system, theming and font bundling (licences, bundle budget).
- [ ] ADR: drawing practice, stroke validation and its SRS signal (per-Track
      setting, on by default; unguided fully validated drawing counts on a
      dedicated writing card; guided drawing never counts).
- [ ] ADR: one frontend, two entry points (HA panel and standalone app).
- [ ] ADR: offline answering (queue, replay, multi-device conflicts).
- [ ] Spec + ADR: learning orientation (first-use questionnaire, deterministic
      preset table, which settings it drives, child profiles) and the advisory
      long-session notice.
- [ ] Update `docs/REQUIREMENTS_TRACEABILITY.md`.

### Exit criteria
- [ ] No UX-R work package depends on an undecided question.

## UX-R.1 — Design system foundation

**Files:** `frontend/src/`, `frontend/e2e/`, `LICENSING.md`.

### Deliverables
- [ ] Design tokens (colour, type, spacing, radius, motion) as CSS custom
      properties, independent of Home Assistant theme variables.
- [ ] Structure and look taken from mock-up C "Veilleuse", light and dark.
      Colours, fonts and shapes stay in tokens so that themes A and B can be
      added later; they are not built or tested now.
- [ ] Bundled open-licence fonts with recorded licences; Japanese text strategy
      (subset or system fallback) that respects the agreed bundle budget.
- [ ] Shared Lit components: button, card, chip, progress, sheet, navigation.
- [ ] Screenshot-based visual regression in Playwright for light and dark.

### Exit criteria
- [ ] WCAG AA contrast in light and dark; visible focus; `prefers-reduced-motion`.
- [ ] No runtime CDN request; `npm run check:bundle` passes with the new budget.

## UX-R.2 — App shell and navigation

### Deliverables
- [ ] At most five primary destinations; management routes (profiles, tracks,
      packs, sources, settings) behind one secondary entry.
- [ ] Mobile and wide layouts; existing ten routes keep working URLs.
- [ ] A way back to the Home Assistant menu from the panel.

### Exit criteria
- [ ] Keyboard navigation and existing E2E flows pass.

## UX-R.2b — Learning orientation

### Deliverables
- [ ] First-use questionnaire with indirect questions; deterministic mapping to
      an orientation and to preset settings, stored per Profile through
      WebSocket commands with backend ACL.
- [ ] A screen showing what was deduced and why; every setting stays editable
      and the questionnaire can be retaken.
- [ ] Child Profiles get a child-worded questionnaire about the child's own
      goals and tastes, even when an adult enters the answers.
- [ ] Existing Profiles keep their current behaviour until they opt in.

### Exit criteria
- [ ] Same answers always give the same settings; no pedagogical invariant is
      configurable through an orientation.

## UX-R.3 — Home

### Deliverables
- [ ] One primary action from the existing `next-action` logic; due reviews, new
      cards, daily goal and streak (spec streak rules, one grace day).
- [ ] Profile switcher and per-Track summary.

### Exit criteria
- [ ] Every figure shown maps to an existing backend read model; none is invented.

## UX-R.4 — Learn, Quiz and Exam screens

### Deliverables
- [ ] Session screens rebuilt on the design system; readiness explanations kept
      but progressive (short by default, detail on demand).
- [ ] Typed-reading questions surfaced; simple targeted-review filters.

### Exit criteria
- [ ] No pedagogical rule changes: CAS, undo, known-already and exam behaviour
      are covered by the existing backend and E2E tests, all still green.

## UX-R.5 — Progress

### Deliverables
- [ ] Stats presented with hierarchy and charts; exposure stays visibly separate
      from verified retrieval; mastery stays a secondary indicator.

### Exit criteria
- [ ] Empty, small and large data sets render correctly.

## UX-R.6 — Management screens

### Deliverables
- [ ] Profiles, Tracks, Packs, Sources & Licences and Settings on the design
      system, with unchanged dirty-form protection and confirmations.

### Exit criteria
- [ ] No horizontal overflow at 390 px; backend ACL remains authoritative.

## UX-R.7 — Stroke data

**Prerequisite:** signed dataset publication works (signing key configured and
one signed build verified); today it is untested.

### Deliverables
- [ ] KanjiVG stroke asset package for kana and the taught kanji, sanitized at
      build, kept as a separate CC BY-SA 3.0 boundary with attribution.
- [ ] Stable mapping from CardDefinition to stroke asset.

### Exit criteria
- [ ] Sources & Licences shows the attribution; no raw third-party SVG is
      injected into the DOM.

## UX-R.8 — Drawing practice

### Deliverables
- [ ] Pointer-based drawing surface (finger, stylus, mouse) with three guide
      levels: none, outline, outline with stroke numbers.
- [ ] Per-stroke validation against the model (order, direction, position) with
      documented tolerances and a test corpus.
- [ ] Practice events recorded through WebSocket commands with backend ACL; SRS
      effect exactly as decided in the UX-R.0 ADR, behind the per-Track setting.
- [ ] Measured false-acceptance rate of the validator on the test corpus before
      drawing is allowed to count.
- [ ] A non-drawing alternative for every card.

### Exit criteria
- [ ] Works on a phone, a tablet and a desktop; never promotes an SRS box when
      the model was visible.

## UX-R.9 — Standalone app entry point (spike, then build)

### Deliverables
- [x] Harness check of the login and command chain (2026-12-26, recorded in
      `docs/ux/redesign/03-integration.md`).
- [ ] Real-instance and device checks of the remaining points listed there.
- [ ] Entry page and service worker served without the 31-day static cache.
- [ ] Installable standalone entry point that reuses the whole frontend; only the
      connection module differs from the panel. If the spike fails, stop and
      report to the maintainer instead of working around it.

### Exit criteria
- [ ] Security review of browser-side token storage is recorded.

## UX-R.10 — Card and kanji library

### Deliverables
- [ ] Browsable, searchable library of the Track's cards with readings,
      meanings, stroke order and personal progress.

### Exit criteria
- [ ] Backend ACL filters every entry; private annotations stay private.

## UX-R.11 — Mini-games

### Deliverables
- [ ] Practice games on already-introduced cards, playable without a session
      limit, each with a timed and an untimed mode. Proposals and order:
      `docs/ux/redesign/05-mini-jeux.md` (first: Karuta, Jumeaux, Shiritori).
- [ ] End-of-run recap that offers a real targeted review of the missed cards.
- [ ] Advisory long-session notice with a per-Profile threshold; the user can
      always continue.
- [ ] For child Profiles, an optional hard time limit set by the Profile owner
      and enforced by the backend.

### Exit criteria
- [ ] Games record practice events only and never change SRS state.

## UX-R.12 — Offline answering (standalone app only)

### Deliverables
- [ ] Implementation of the UX-R.0 offline ADR: local queue, idempotent replay,
      visible "not yet saved" state.

### Exit criteria
- [ ] The server stays the authority: a replayed answer is applied at most once
      and conflicts are resolved by documented rules.

## UX-R.13 — Content by JLPT level

**Prerequisite:** UX-R.7 prerequisite met; each source audited in
`DATA_SOURCES.md`.

### Deliverables
- [ ] Signed dataset with kanji organised by level.

## UX-R.14 — Qualification and beta

### Deliverables
- [ ] Accessibility, FR/EN, CJK, performance and real Home Assistant checks.
- [ ] Field tests on phones (`docs/BETA_VALIDATION.md`), backup restore drill.
- [ ] Next beta tagged from `main` with green CI.

## UX-R exit gate

- [ ] The maintainer accepts the redesigned beta for stable 1.0.0.

## Explicitly out of UX-R

Leaderboards, purchasable items, XP shop, native apps and free handwriting
recognition.
