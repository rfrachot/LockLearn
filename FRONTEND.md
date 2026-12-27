# Frontend

The LockLearn panel is TypeScript + Lit, bundled by Vite and served locally by the
Home Assistant custom integration.

## Architecture

`locklearn-panel.ts` owns the application shell, Profile switcher, routing and
initial bootstrap. Feature views are split into Learn, Quiz, Stats, dataset/source
and management components. Pure model/helpers are unit-tested separately.

Routes:

```text
/locklearn
/locklearn/learn
/locklearn/quiz
/locklearn/exam
/locklearn/play
/locklearn/stats
/locklearn/learning
/locklearn/profiles
/locklearn/tracks
/locklearn/packs
/locklearn/sources
/locklearn/settings
```

The main navigation has five destinations (`navigation.ts`): Home, Learn, Review
(quiz and exam), Play and Progress. The other routes are behind "Manage", with the
Appearance choice. The layout is wide from 960 px of panel width, measured on the
panel because the Home Assistant sidebar takes room; below that the navigation is
at the bottom. A sticky element at the bottom of a view must add
`var(--ll-bottom-inset, 0px)` to its offset.

Learn, Quiz and Exam share `session-ui.ts` (styles, progress row, radio choices,
explanations). A view sends `locklearn-session-active` when a question is on screen,
so that the shell hides the phone menu, and `locklearn-session-left` when the user
leaves. Render dataset text with `contentText(text, language)` so that it gets its
`lang` and its font.

Home (`home-view.ts`) shows one action chosen by `home-model.ts` from the session
availability of each Track; its figures come from `locklearn/dashboard/get`. It is
read again each time the learner comes back to it.

Progress (`stats-view.ts`, figures in `stats-model.ts`) reads `locklearn/stats/get`
and `locklearn/difficulties/list`. Daily counts use `ll-bars` (`bar-chart.ts`): one
series, one tab stop, arrow keys between days, and the chosen day written below.
Card state colours are the `--ll-srs-*` tokens, in a fixed order; text never uses
them. The harness has `?progress=empty` and `?progress=large` data sets.

Management screens and Sources share `manage-ui.ts`. Their buttons are native because
a shadow root button cannot submit a form. `tuning-model.ts` turns stored weights and
priorities into words; it sends the weights only when one changed, for all content
types, because a missing type counts zero.

"My learning" (`orientation-view.ts`, route `learning`) shows the questions that the
backend sends and explains the settings it returns. The mapping is in the backend
only (`core/orientation.py`, ADR-0062); the frontend owns the wording. A new
question or answer needs its keys in `i18n.ts`, with a `.child` variant when a child
reads it.

## Two entry points

The panel and the standalone app (ADR-0060) show the same `locklearn-panel` element.
Only the object given as `hass` differs, behind `HomeAssistantLike` (`protocol.ts`).

- `standalone.py` serves `/locklearn_app/`: page, manifest and service worker,
  without the 31-day cache of the static files. Script addresses carry the hash of
  their content.
- `locklearn-app.ts`: sign-in screen, then the panel. `ha-auth.ts` holds the tokens,
  `ha-connection.ts` the WebSocket. It opens when a command needs it, and never sends
  a command twice.
- The service worker address has no `.js`: Cloudflare caches by extension for hours
  and rewrites `Cache-Control`, seen on the real instance.
- `service-worker.ts` keeps the app shell only (rules in `shell-cache.ts`). It must
  export nothing. A new release waits until the user agrees to reload.
- `router.ts` keeps routes under the entry point that is open.
- `e2e/standalone-server.ts` imitates the integration and the Home Assistant sign-in
  for `npm run dev`; change it together with `standalone.py`.

The app is a trial: do not link to it or announce it before the device checks
(`docs/ux/redesign/03-integration.md`) and the decision on
`docs/security/standalone-token-storage.md`.

## State management

There is no global third-party state framework. Lit component state plus backend
authoritative WebSocket responses form the state model. Long-lived session changes
use backend subscriptions rather than polling.

## WebSocket interface

All application calls use Home Assistant `hass.callWS`. The panel has no direct
database or runtime HTTP API. The standalone app sends the same commands through its
own WebSocket, and uses HTTP only for the Home Assistant sign-in.

Protocol mismatch is fail-visible: frontend/backend protocol version is compared
and an older loaded custom element triggers a hard-reload overlay instead of
silently running mixed contracts.

See `API.md`.

## Rendering and sanitization

Dataset HTML is never injected. Content rendering supports text, ruby and the
strict rich-text AST using Lit escaping and an explicit node allowlist. Frontend
CI forbids `unsafeHTML`, `eval`, dynamic Function and direct `innerHTML=`.

Public dataset assets are resolved from the verified local cache; no runtime CDN
is required.

## Responsive design and themes

LockLearn has its own design system (ADR-0059). Home Assistant theme variables are
not read; a unit test enforces it.

- `theme.ts`: every `--ll-*` token, light and dark. The panel host declares them
  and they inherit into every shadow root. Contrast is unit-tested from the same
  values. Use `edge` for control borders (3:1) and `line` for separators.
- `color-scheme.ts`: follows the device by default; the header lets the user force
  light or dark. The choice stays in this browser's storage.
- `fonts.ts`: titles use Figtree. Learned-language content uses a registry keyed by
  `lang`, with system fonts for characters outside the bundled slices. Slices load
  only when needed.
- `design-system.ts`: `ll-button`, `ll-card`, `ll-chip`, `ll-progress`, `ll-sheet`,
  `ll-nav`. They join the panel bundle when the first screen imports them. In a
  form, keep a native submit button.
- Gallery of all components: `npm run dev`, then `/e2e/design.html`.

Rebuild the font slices with `scripts/build_fonts.py` when published content teaches
new characters; `fonts.test.ts` fails if one is missing.

## Accessibility

Interactive controls have visible `:focus-visible` outlines. E2E tests exercise
keyboard focus, core routes and CJK ruby rendering. Semantic headings/roles and
native buttons/selects are preferred.

## Home Assistant internals

The panel minimizes dependence on undocumented HA frontend internals; it primarily
uses standard custom elements/CSS and the public `hass` object/WebSocket boundary.
The sidebar button is isolated in `ha-menu.ts`: the `narrow`, `dockedSidebar` and
`kioskMode` properties and the `hass-toggle-menu` event, checked in the Home
Assistant frontend of both supported lanes. Compatibility lanes and Playwright protect the integration from frontend drift.

## Build

```bash
cd frontend
npm run lint
npm run typecheck
npm test
npm run check:no-polling
npm run build
npm run check:bundle
npm run test:e2e
```

The committed production bundles are `locklearn-panel.js`, `locklearn-app.js` and
`locklearn-sw.js` in `custom_components/locklearn/frontend/`.
