# UX-R — Complete visual redesign and drawing practice — 1.0 blocker

> Draft work packages for `MASTER_PLAN.md`. `SPEC_V1.md` remains normative.
> Study and mock-ups: `docs/ux/redesign/`. Status: **DRAFT — waiting for the
> maintainer decisions listed in UX-R.0**. Do not start UX-R.1+ before UX-R.0.

Each work package is written so that a session with no other context can pick it
up: read `AGENTS.md`, `PROJECT.md`, this file and the files it names.

## UX-R.0 — Decisions, spec amendment and ADRs

### Deliverables
- [ ] Record the chosen visual direction from `docs/ux/redesign/04-propositions.md`.
- [ ] Record the feature scope for 1.0 from `docs/ux/redesign/02-fonctionnalites.md`.
- [ ] Amend `SPEC_V1.md`: own design system instead of HA theme inheritance;
      guided stroke tracing; §131 wording (tracing against a known model is not
      free handwriting recognition).
- [ ] ADR: design system, theming and font bundling (licences, bundle budget).
- [ ] ADR: drawing practice, stroke validation and its SRS signal (default:
      practice only, no box promotion).
- [ ] Update `docs/REQUIREMENTS_TRACEABILITY.md`.

### Exit criteria
- [ ] No UX-R work package depends on an undecided question.

## UX-R.1 — Design system foundation

**Files:** `frontend/src/`, `frontend/e2e/`, `LICENSING.md`.

### Deliverables
- [ ] Design tokens (colour, type, spacing, radius, motion) as CSS custom
      properties, light and dark, independent of Home Assistant theme variables.
- [ ] Bundled open-licence fonts with recorded licences; Japanese text strategy
      (subset or system fallback) that respects the agreed bundle budget.
- [ ] Shared Lit components: button, card, chip, progress, sheet, navigation.
- [ ] Screenshot-based visual regression in Playwright for both themes.

### Exit criteria
- [ ] WCAG AA contrast in both themes; visible focus; `prefers-reduced-motion`.
- [ ] No runtime CDN request; `npm run check:bundle` passes with the new budget.

## UX-R.2 — App shell and navigation

### Deliverables
- [ ] At most five primary destinations; management routes (profiles, tracks,
      packs, sources, settings) behind one secondary entry.
- [ ] Mobile and wide layouts; existing ten routes keep working URLs.
- [ ] A way back to the Home Assistant menu from the panel.

### Exit criteria
- [ ] Keyboard navigation and existing E2E flows pass.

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
      effect exactly as decided in the UX-R.0 ADR.
- [ ] A non-drawing alternative for every card.

### Exit criteria
- [ ] Works on a phone, a tablet and a desktop; never promotes an SRS box when
      the model was visible.

## UX-R.9 — Standalone app shell (spike, then decision)

### Deliverables
- [ ] Real-instance spike of the points listed in
      `docs/ux/redesign/03-integration.md`, with recorded evidence.
- [ ] ADR accepting or rejecting the standalone/PWA entry point; implementation
      work packages added only if accepted.

### Exit criteria
- [ ] Security review of browser-side token storage is recorded.

## UX-R.10 — Qualification and beta

### Deliverables
- [ ] Accessibility, FR/EN, CJK, performance and real Home Assistant checks.
- [ ] Field tests on phones (`docs/BETA_VALIDATION.md`), backup restore drill.
- [ ] Next beta tagged from `main` with green CI.

## UX-R exit gate

- [ ] The maintainer accepts the redesigned beta for stable 1.0.0.

## Explicitly out of UX-R

Leaderboards, purchasable items, XP shop, native apps, offline answering, free
handwriting recognition and timed mini-games. Mini-games and a card library are
post-1.0 candidates (`docs/plan/P7.md`).
