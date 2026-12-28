# UX-R — Complete visual redesign and drawing practice — 1.0 blocker

> Draft work packages for `MASTER_PLAN.md`. `SPEC_V1.md` remains normative.
> Study and mock-ups: `docs/ux/redesign/`. Status: **scope decided by the
> maintainer on 2026-12-26** (`docs/ux/redesign/README.md`). UX-R.0 is
> written (spec amendment 0.3, ADR-0059 to ADR-0062); UX-R.1+ may start once it
> is merged.

Deliver the work packages in order, each as its own reviewed and merged change.
The whole scope ships before 1.0, but not as one branch.

Each work package is written so that a session with no other context can pick it
up: read `AGENTS.md`, `PROJECT.md`, this file and the files it names.

## UX-R.0 — Decisions, spec amendment and ADRs

### Deliverables
- [x] Visual direction: C "Veilleuse" only for now; A and B are later themes.
- [x] Feature scope for 1.0: everything in this plan.
- [x] Navigation: "Play" replaces "Draw" in the five-entry bar; drawing is
      reached from Learn, Review and Play.
- [x] Same-device two-player Karuta is in scope; networked multiplayer is not.
- [x] Content: large expansion from licence-compatible sources, with one
      mnemonic per character where possible (`docs/ux/redesign/07-contenu.md`).
- [x] Drawing engine goals: guide (ghost character, stroke numbers), touch and
      stylus, draw-to-search, highlighted stroke defects, A to D grade.
- [x] Drawing engine: own engine on KanjiVG data, written now, ahead of the
      other packages (`docs/adr/ADR-0058-drawing-engine.md`).
- [x] Stroke evaluation runs on the backend unless the measured delay is too
      high; then practice may be evaluated in the client.
- [x] Mnemonics are reviewed by another language model; vocabulary and mnemonic
      proposals are exported in an exchange format.
- [x] Amend `SPEC_V1.md` (amendment 0.3): own design system instead of HA
      theme inheritance; two entry points; offline answering; learning
      orientation; time spent; a same-device two-player game enters the scope
      and networked multiplayer stays out. Drawing and free recognition are
      already covered by amendment 0.2.
- [x] ADR-0059: design system, theming and font bundling (licences, budgets).
- [x] ADR-0058 and spec amendment 0.2: drawing practice, stroke validation and
      its SRS signal (per-Track setting; unguided drawing may count on a
      dedicated writing card; guided drawing never counts), where the evaluator
      runs, the defect list and the A to D grade.
- [x] ADR-0060: one frontend, two entry points (HA panel and standalone app).
- [x] ADR-0061: offline answering (prepared session, ordered idempotent
      replay, first commit wins between devices).
- [x] Spec + ADR-0062: learning orientation (first-use questionnaire,
      deterministic preset table, which settings it drives, child profiles),
      the advisory long-session notice and the enforced child daily limit.
- [x] Update `docs/REQUIREMENTS_TRACEABILITY.md` (section 2b).

### Exit criteria
- [x] No UX-R work package depends on an undecided question. Values marked
      proposed or provisional in ADR-0059 to ADR-0062 have a default and a
      named package that confirms them; the maintainer may still adjust them:
      font list and font caps (UX-R.1), token storage review (UX-R.9), offline
      limits and the default of "offline answers count" (UX-R.12), question
      list and preset table version 1 (UX-R.2b).

## UX-R.1 — Design system foundation

**Files:** `frontend/src/`, `frontend/e2e/`, `LICENSING.md`.

### Deliverables
- [x] Design tokens (colour, type, spacing, radius, motion) as CSS custom
      properties, independent of Home Assistant theme variables.
- [x] Look taken from mock-up C "Veilleuse", light and dark; the screen
      structure follows in UX-R.2 to UX-R.6.
      Colours, fonts and shapes stay in tokens so that themes A and B can be
      added later; they are not built or tested now.
- [x] Bundled open-licence fonts with recorded licences; Japanese text strategy
      (subset or system fallback) that respects the agreed bundle budget.
- [x] Shared Lit components: button, card, chip, progress, sheet, navigation.
- [x] Screenshot-based visual regression in Playwright for light and dark, with
      Windows and Linux references (`TESTING.md`).

### Exit criteria
- [x] WCAG AA contrast in light and dark; visible focus; `prefers-reduced-motion`.
- [x] No runtime CDN request; `npm run check:bundle` passes with the new budget.

## UX-R.2 — App shell and navigation

### Deliverables
- [x] At most five primary destinations, "Play" among them and no "Draw"
      entry; management routes (profiles, tracks, packs, sources, settings)
      behind one secondary entry.
- [x] Mobile and wide layouts; existing ten routes keep working URLs. Quiz and exam
      share the "Review" destination. `/locklearn/play` is new and leads to Learn
      and Review until UX-R.11.
- [x] A way back to the Home Assistant menu from the panel.

### Exit criteria
- [x] Keyboard navigation and existing E2E flows pass.

## UX-R.2b — Learning orientation

### Deliverables
- [x] First-use questionnaire with indirect questions; deterministic mapping to
      an orientation and to preset settings, stored per Profile through
      WebSocket commands with backend ACL.
- [x] A screen showing what was deduced and why; every setting stays editable
      and the questionnaire can be retaken.
- [x] Child Profiles get a child-worded questionnaire about the child's own
      goals and tastes, even when an adult enters the answers.
- [x] Existing Profiles keep their current behaviour until they opt in.
- [x] "My learning" shows each answer with its effect in plain words, and each
      answer can be changed alone. The exam date shows the pace it needs.
- [x] Reminders reach Tracks that have no count of their own; the "target
      retention" field, which had no effect, leaves the Track form.

### Exit criteria
- [x] Same answers always give the same settings; no pedagogical invariant is
      configurable through an orientation.

## UX-R.3 — Home

### Deliverables
- [x] One primary action from the existing `next-action` logic; due reviews, new
      cards, daily goal and streak (spec streak rules, one grace day). The order is:
      an unfinished session, due reviews, learning, then the next known time.
- [x] Profile switcher (in the header since UX-R.2) and per-Track summary. A child
      Profile sees one choice and the goal, without the list of Tracks.
- [x] The current day no longer breaks the streak or uses the grace day before it
      is over.

### Exit criteria
- [x] Every figure shown maps to an existing backend read model; none is invented.
      The study's "about 6 minutes" is left out: the backend has no such estimate.

## UX-R.4 — Learn, Quiz and Exam screens

### Deliverables
- [x] Session screens rebuilt on the design system; readiness explanations kept
      but progressive (short by default, detail on demand). On phones the main
      menu steps aside during a session and a "leave" button stays; a left session
      can be resumed.
- [x] Quiz and exam prompts, options and corrections carry the `lang` of their
      content. The language is stated per option, because one question can mix two.
      Sessions stored before this change have no language and stay plain text.
- [x] Typed-reading questions surfaced: "Type the answer" is a visible choice, and
      the question names the expected script or language.
- [x] Targeted review in Quiz: difficult (`leech`), to work on (`learning`,
      `relearning`), acquired (`review`). The `review_focus` setting only narrows
      cards that are already due (ADR-0030).

### Exit criteria
- [x] No pedagogical rule changes: CAS, undo, known-already and exam behaviour
      are covered by the existing backend and E2E tests, all still green. E2E
      tests changed only where a label or a layout changed.

### Found, not changed here
- Wrong choices are not filtered by language. In a Track with both directions, an
  English answer can be offered next to Japanese choices, which gives it away.

## UX-R.5 — Progress

### Deliverables
- [x] Stats presented with hierarchy and charts; exposure stays visibly separate
      from verified retrieval; mastery stays a secondary indicator. The order is:
      due today with the reviews already scheduled over seven days, verified
      accuracy, card states, last 14 days, difficult cards, confusions. Mastery and
      calibration are folded under "More figures".
- [x] Difficult cards and confusions show the words, in their language, instead of
      internal identifiers.
- [x] The figures load when the screen opens, no longer at every Home Assistant
      state change, and nothing of a Profile stays on screen for the next one.

### Exit criteria
- [x] Empty, small and large data sets render correctly
      (`frontend/e2e/tests/progress.spec.ts`).

### Choices
- The seven-day forecast counts only cards that already have a date. New cards and
  the effect of future answers are not guessed.
- "Review the difficult cards" starts one session for a whole Track. The mock-up has
  a button for each card, but no session exists for a single card.

## UX-R.6 — Management screens

### Deliverables
- [x] "Fine tuning": the technical settings are folded and reworded (content
      weights as none, less, normal, more; priority as the main Track). Settings
      open with a link to "My learning" (ADR-0062). A number typed by hand earlier is
      kept and shown as "Custom".
- [x] Profiles, Tracks, Packs, Sources & Licences and Settings on the design
      system, with unchanged dirty-form protection and confirmations. Save and
      discard only appear once something changed.
- [x] Three defects fixed on the way: saving a Track, even only its name, gave a zero
      weight to sentences, conjugation and culture; Home put the Track with the
      highest priority last, against SPEC_V1 section 27 and ADR-0038; Sources
      reloaded at every Home Assistant state change.

### Exit criteria
- [x] No horizontal overflow at 390 px, sections unfolded
      (`frontend/e2e/tests/management.spec.ts`); backend ACL remains authoritative.

### Known limit
- Tracks saved with an earlier version may already have a zero weight for some types.
  It cannot be told apart from a choice, so nothing is changed automatically: "Fine
  tuning" shows these types as "None" and the user can bring them back.

## UX-R.7 — Stroke data

The prerequisite of a signed dataset was lifted by ADR-0064: the stroke data ships
with the integration, like the fonts, so that drawing does not wait for the production
signing key.

### Deliverables
- [x] KanjiVG stroke resource for all kana and the 2 965 kanji of JIS X 0208 level 1
      (`custom_components/locklearn/strokes/`), converted at build, kept as a separate CC BY-SA 3.0 boundary with attribution. Strokes
      are converted to point lists; the same data yields the reference patterns
      for draw-to-search. Built by `datasets/tools/build_stroke_resource.py`.
- [ ] Component breakdown used by mnemonics (needed by UX-R.13).
- [x] Mapping from cards to strokes: by the characters of the card texts
      (`core/practice.py`, `drawable_characters`), so every Pack benefits.

### Exit criteria
- [x] Sources & Licences shows the attribution; no raw third-party SVG is
      injected into the DOM.

## UX-R.8 — Drawing practice

Study and recommendation: `docs/ux/redesign/06-moteur-de-dessin.md`.

### Deliverables
- [x] Pointer-based drawing surface (finger, stylus, mouse) with three guide
      levels: none, outline, outline with stroke numbers. Stylus pressure only
      changes ink width; palm contact is ignored while a stylus is in use, and
      a stylus takes over from a palm that landed first
      (`frontend/src/draw-surface.ts`).
- [x] Backend stroke evaluator, in stroke mode and whole-character mode.
      Reported defects: order, direction, position, length, shape, missing,
      extra and merged strokes (`custom_components/locklearn/core/drawing.py`).
- [x] A to D grade computed from the defects by a deterministic rule, with a
      wider tolerance profile for child Profiles.
- [x] Development playground to try the engine with real input
      (`DEVELOPMENT.md`).
- [ ] Trial with real drawings (finger and stylus, adults and children) and
      with the real Home Assistant host: defects, thresholds and per-stroke
      delay against the ADR-0058 budget. The maintainer accepts the results
      before a drawing is allowed to count.
- [x] WebSocket commands for stroke and character evaluation with backend ACL.
      The evaluator runs outside the event loop, calls are rate-limited per
      Home Assistant user, and received strokes are parsed with `drawing_from_payload`
      (ADR-0058, input limits).
- [x] Drawing practice in Review ("Writing": with the model or from memory), under a
      new card in Learn, and on Home when the learning choices put it forward.
- [ ] Writing cards and practice events: not in the first version, where nothing is
      stored and no card changes. Practice events recorded through WebSocket commands with backend ACL; SRS
      effect exactly as decided in the UX-R.0 ADR, behind the per-Track setting.
- [ ] Measured false-acceptance rate of the validator on the test corpus before
      drawing is allowed to count.
- [x] A non-drawing alternative: no card asks for a drawing, and each drawing can be
      skipped.

### Exit criteria
- [ ] Works on a phone, a tablet and a desktop; never promotes an SRS box when
      the model was visible.

## Field feedback on UX-R.2 to UX-R.6 (2026-12-27)

First trial on a real Home Assistant by the maintainer. Decisions:

- a session prepared without any card is never offered again and does not hide the
  last real one (`async_latest_session_summary` ignores `question_count = 0`);
- an unfinished session can be ended. It uses the existing
  `locklearn/session/complete`, so the answers given are kept; exams keep their own
  "finish and see score";
- progress counts cards (`sessionProgress`): Learn adds questions for a card asked
  again, which moved the total. Cards begun but not finished are half lit;
- no start button without a ready card: the ready alternative becomes the main one;
- from 700 px, `ll-sheet` is a centred window; phones keep the bottom sheet;
- animations only use the motion tokens of `theme.ts`, which are 0 under
  `prefers-reduced-motion`;
- the Profile name on Home stays as a page title for screen readers only.

The maintainer expected games and drawing in this trial: they are UX-R.11 and
UX-R.7/8, not built yet.

## UX-R.9 — Standalone app entry point (spike, then build)

### Deliverables
- [x] Harness check of the login and command chain (2026-12-26, recorded in
      `docs/ux/redesign/03-integration.md`).
- [x] Real-instance and device checks of the remaining points listed there
      (2026-12-27).
- [x] Entry page and service worker served without the 31-day static cache.
- [x] Installable standalone entry point that reuses the whole frontend; only the
      connection module differs from the panel. If the spike fails, stop and
      report to the maintainer instead of working around it.

### Exit criteria
- [x] Security review of browser-side token storage is recorded
      (`docs/security/standalone-token-storage.md`), accepted by the maintainer on
      2026-12-27.

## UX-R.10 — Card and kanji library

### Deliverables
- [ ] Browsable, searchable library of the Track's cards with readings,
      meanings, stroke order, mnemonic and personal progress.
- [ ] Draw-to-search: the user draws an unknown kanji and picks it from a short
      candidate list. Recognition runs on the device, with no network call. The
      recogniser exists (`frontend/src/draw-recognizer.ts`); the screen and the
      delivery of reference patterns remain.
- [ ] Personal mnemonic stored as a private annotation.

### Exit criteria
- [ ] Backend ACL filters every entry; private annotations stay private.

## UX-R.11 — Mini-games

### Deliverables
- [x] Practice games on already-introduced cards, playable without a session
      limit, each with a timed and an untimed mode. Proposals and order:
      `docs/ux/redesign/05-mini-jeux.md`. First games: Karuta, Jumeaux (Twins) and
      Frappe (Fast fingers); Calligraphe is the writing practice of UX-R.8.
- [ ] Shiritori, once Packs hold enough words (UX-R.13), then the other proposals.
- [x] End-of-run recap with the missed cards and a way to Review.
- [x] Review of exactly the missed cards (`settings.card_keys`, ADR-0030).
- [x] Karuta for two players on one device, with no network exchange.
- [ ] Advisory long-session notice with a per-Profile threshold; the user can
      always continue.
- [ ] For child Profiles, an optional hard time limit set by the Profile owner
      and enforced by the backend.

### Exit criteria
- [x] Games never change SRS state (they only call the read-only
      `locklearn/practice/deck`).
- [ ] Practice events are recorded, for the notice and the time limit above.

### Field feedback (2026-12-27)
First trial of the drawing and the games by the maintainer, on a phone:

- the evaluator was too severe on そ. Only the drawing was smoothed, not the model,
  and a small lead at each corner added up. Both sides are now smoothed, and the
  fine shape limit (A or B) lets samples slide a little along the stroke
  (evaluator version 2). The limits did not change, and marked defects are still
  judged point by point: otherwise 水 was accepted as a rough 木;
- a minor defect is worded softly ("shape slightly off");
- the quick pace starts and ends faster, and a third pace, "Sprint", measures the
  time to twenty right answers. Pauses between questions are not counted and a
  mistake adds three seconds, so times are comparable;
- touch screens kept the last card touched highlighted: hover styles of answer
  buttons now need a real pointer;
- in a duel the reading is shown in both directions;
- a taken Karuta card left a dashed square: it now flies away and leaves an empty
  place. The other cards do not move, since remembering places is part of Karuta;
- more celebration, with `--ll-motion-party`, 0 under reduced motion like the others;
- the card taken in Karuta looked like a frame that appeared and vanished: it stayed in
  place for half its flight and faded at once. It now rises over the others and only
  fades at the end (`--ll-motion-flight`);
- confetti were too rare to be seen: also after a whole sprint and after a game of five
  answers or more without a mistake;
- a new screen stays hidden until its first answers, 600 ms at most (`settle.ts`):
  measured, its height changed once or twice after it was shown, and no longer does;
- test profiles: the maintainer is a beginner and cannot see every screen.
  `scripts/build_test_profiles.py` plays seven learners with the real engine and writes
  ordinary exports, imported in Manage > Profiles;
- the only content has 20 words and no verb: 16 show an emoji and 3 a pictogram. The
  other pictograms wait for a vocabulary Pack, so for the production signing key;
- screens open at their top (`scroll.ts`); the browser's own scroll restoration is off
  only while LockLearn is shown;
- pictures for words and kanji: emoji (ADR-0065) and bundled pictograms (ADR-0066);
  the user's own images next, images from Packs later;
- missed cards: "Go over these cards" is practice and takes them all. "Review for
  real" only takes those due now: an early review would spoil their schedule;
- without a language from Home Assistant, every component follows the browser
  (`interfaceLanguage`): some drawing texts were in English.

### Decisions (2026-12-27)
- Frappe replaces Shiritori in the first set: the starter Pack has too few words
  for a chain to last.
- The calm pace is the default for a child Profile. A duel has no clock.
- In a duel a wrong card gives the point to the other player, as on a real mat.
- The best score counts for the quick pace only. It is kept in the browser, per
  Profile, Track and game: it is not learning data and is not synchronised.
- A game asks for a minimum number of cards already met and says so otherwise.

## UX-R.12 — Offline answering (standalone app only)

### Deliverables
- [ ] Implementation of ADR-0061: prepared offline session, local queue, idempotent replay,
      visible "not yet saved" state.

### Exit criteria
- [ ] The server stays the authority: a replayed answer is applied at most once
      and conflicts are resolved by documented rules.

## UX-R.13 — Content expansion and mnemonics

**Prerequisite:** UX-R.7 prerequisite met; each source audited in
`DATA_SOURCES.md`. Plan and sources: `docs/ux/redesign/07-contenu.md`.

This package changes the dataset pipeline, not the interface. It can run in
parallel with the interface packages once UX-R.0 is merged.

### Deliverables
- [ ] Complete kana, then kanji by Japanese school year with their components,
      common words grouped by the kanji they use, and example sentences limited
      to known words.
- [ ] French meanings from an audited source or written by the project.
- [ ] Original mnemonics under CC BY-SA 4.0 for kana, components and kanji, each
      carrying a review state; an unreviewed text is labelled as such.
- [ ] Export and re-import of vocabulary and mnemonic proposals as CSV and
      JSONL, in the format of `docs/ux/redesign/07-contenu.md`, for review by
      another language model.
- [ ] Kanji by JLPT level, labelled as an estimate, once a list has passed the
      licence audit.
- [ ] Signed dataset published level by level.

### Exit criteria
- [ ] Sources & Licences lists every source; no content comes from a source
      outside the audited registry.
- [ ] Showing a mnemonic before the answer still prevents SRS promotion.

## UX-R.14 — Qualification and beta

### Deliverables
- [ ] Accessibility, FR/EN, CJK, performance and real Home Assistant checks.
- [ ] Field tests on phones (`docs/BETA_VALIDATION.md`), backup restore drill.
- [ ] Next beta tagged from `main` with green CI.

## UX-R exit gate

- [ ] The maintainer accepts the redesigned beta for stable 1.0.0.

## Explicitly out of UX-R

Leaderboards, purchasable items, XP shop, native apps and networked
multiplayer.
