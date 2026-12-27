# ADR-0060 — One frontend, two entry points: Home Assistant panel and standalone app

## Status

Accepted by the maintainer on 2026-12-26 for the principle (panel and
installable standalone app, one engine, one code base). Written on 2026-12-27
with AI assistance. The token-storage rules were accepted by the maintainer on
2026-12-27, after the recorded review `docs/security/standalone-token-storage.md`.

Normative source: `SPEC_V1.md` §0.3. Study and harness check:
`docs/ux/redesign/03-integration.md`.

## Context

The Home Assistant panel frames LockLearn inside the Home Assistant shell. The
maintainer wants an application that is pleasant to open on its own, without
maintaining two applications.

The harness check of 2026-12-26 (Home Assistant 2026.9.3) showed that a page
served by the integration can run the standard Home Assistant login, obtain an
access token and a refresh token, open the WebSocket API and call
`locklearn/bootstrap` exactly as the panel does. It also showed that
integration static files are served with a 31-day cache.

Not verified yet: installation on Android and iPad, remote access, behaviour
inside the Home Assistant mobile app, and the security of keeping a refresh
token in browser storage.

## Decision

### One application

- There is one backend (the integration) and one frontend code base.
- Screens, components, themes, state handling and WebSocket commands are
  shared. Nothing is written twice.
- A `Connection` interface is the only seam. It provides: an authenticated
  WebSocket message channel, the current Home Assistant user, connection state
  events, and sign-out. Home Assistant frontend internals stay behind it.

| | Panel entry | Standalone entry |
|---|---|---|
| Loaded by | Home Assistant custom panel | A page served by the integration |
| Connection | The `hass` object given by Home Assistant | Own module: Home Assistant login flow, then WebSocket |
| Navigation | Inside the Home Assistant shell, with a way back to its menu | Full screen, installable (web app manifest) |
| Service worker | None | Yes, for the app shell and offline sessions (ADR-0061) |

### Authentication in the standalone entry

- Authentication is the standard Home Assistant authorization-code flow. The
  client identifier is the URL of the page on the same Home Assistant origin.
  LockLearn creates no account, no password and no token of its own.
- The access token is kept in memory only.
- The refresh token is kept in browser storage only when the user chooses to
  stay signed in on this device; otherwise it lives in memory and the user
  signs in again next time.
- Signing out revokes the refresh token at Home Assistant and clears all
  LockLearn browser storage, including offline data.
- Tokens never appear in a URL after the code exchange, in logs, in
  diagnostics or in error reports.
- The backend checks every command exactly as it does for the panel. A token
  gives the rights of its Home Assistant user and nothing else.

### Page hardening

- The entry page and everything it loads come from the Home Assistant origin.
  No third-party script, style, font or image.
- The entry page sets a restrictive Content-Security-Policy: scripts from the
  same origin only, no inline script, no `eval`.
- Dataset content is rendered as text, never as HTML (existing rule). With a
  token in browser storage, this rule also protects the session.

### Caching

- JavaScript, CSS and font files keep long caching and are addressed by a
  content hash in their URL.
- The entry page, the web app manifest and the service worker script are
  served with `Cache-Control: no-cache`, outside the 31-day static rule.
- The service worker caches the app shell only. It never caches WebSocket
  traffic or authentication responses. Its cache name carries the release
  version, and an old cache is deleted on activation.
- The app tells the user when a new version is ready and reloads on consent,
  never in the middle of a question.

### Order of work

UX-R.9 starts with the unverified points. If one of them fails on real devices,
work stops and the maintainer decides; the panel entry keeps working alone.

## Alternatives considered

- **Panel only, restyled.** Simplest, but keeps the Home Assistant frame the
  maintainer wants to leave.
- **Standalone only.** Loses the sidebar entry existing users rely on.
- **Native Android/iOS app.** Out of scope (`SPEC_V1.md` §131): a second code
  base and store distribution.
- **Long-lived access token pasted by the user.** Rejected: it invites users
  to copy a credential by hand and cannot be scoped or expired easily.
- **LockLearn's own accounts.** Rejected: a second authentication system and a
  second place to get authorization wrong.

## Consequences

- One extra module (standalone connection), one service worker and one extra
  end-to-end test series to maintain.
- A refresh token in browser storage is readable by any script running on the
  Home Assistant origin. The Home Assistant frontend makes the same trade-off;
  the hardening rules above limit the exposure. The security review must
  confirm this before release.
- Static file serving needs a second rule for the non-cached files.
- Remote access works only as far as the user's own Home Assistant remote
  access does; LockLearn adds no relay and no cloud service.
