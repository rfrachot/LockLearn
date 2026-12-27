# Security review: browser token storage of the standalone app

- **Date:** 2026-12-27. **Scope:** UX-R.9, ADR-0060.
- **Author:** written with AI assistance, by the author of the code. It is not an
  independent review.
- **Status:** awaiting the maintainer's decision. The standalone app must not be
  released before it.

## What is stored

| Data | Where | Until |
| --- | --- | --- |
| Access token (30 minutes) | page memory | the page closes |
| Refresh token, default | page memory | the page closes; revocation is then sent to Home Assistant |
| Refresh token, "Stay signed in" | `localStorage`, `locklearn:refresh-token` | sign-out, or revocation in Home Assistant |
| Sign-in in progress (random state, choice, time) | `sessionStorage` | the return from Home Assistant, 10 minutes at most |
| App shell: page, two scripts, one stylesheet, fonts | Cache Storage | next release |

No password, no user data and no answer is stored.

## Threats

| Threat | Answer in the code | What remains |
| --- | --- | --- |
| Hostile script in the page | `script-src 'self'`, no `eval`, no inline script, dataset text never rendered as HTML | another script on the same origin, see below |
| Another script of the Home Assistant origin (custom card, other integration) reads `localStorage` | none possible: the browser separates origins, not pages | **accepted risk to confirm.** The Home Assistant frontend stores its own tokens the same way, so such a script can already get equivalent access |
| Lost or shared device | off by default, with a warning beside the choice; the session can be revoked from the Home Assistant profile | whoever opens an unlocked device uses the session |
| Forged return address (login CSRF) | random 128-bit `state`, used once, 10 minutes; the code is not exchanged otherwise | none known |
| Token in an address, log or report | tokens are sent in a form body; the one-time code is removed from the address at once; `no-referrer` | the one-time code appears once in the server access log |
| Page framed by another site | `frame-ancestors 'none'` | none known |
| Service worker keeps private data | closed list: the page, versioned scripts, fonts; tested against `/auth`, `/api` and the panel | none known |
| Sign-out without network | everything is cleared locally and the user is told that Home Assistant did not confirm | the token stays valid until it is removed in Home Assistant |
| Wider rights than the user | the token is one of that user; every command keeps its backend ACL | none |

`style-src` accepts inline styles: older Safari versions need them for the
components. No dataset text reaches a style.

## Not verified

- Home Assistant installs its own service worker for the whole origin. It may
  handle the very first visit, before the one of LockLearn takes over. To check on
  the real instance: no `?code=` address in its caches after a first sign-in.
- Revocation when the page closes is a best effort: a phone can stop the browser
  first. The unused token then stays in the Home Assistant profile until it expires
  there or is removed.
- Behaviour behind the maintainer's remote access.

## Decision to take

Accept "Stay signed in" as an explicit choice, off by default, with the shared-origin
risk above; or remove it, and sign in at each opening. **Maintainer:** pending.
