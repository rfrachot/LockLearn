# ADR-0061 — Offline answering: prepared sessions, ordered replay, server authority

## Status

Proposed on 2026-12-27, written with AI assistance. The maintainer decided on
2026-12-26 that offline use ships before 1.0; the rules below are the proposed
way to do it and are open to the maintainer's correction, in particular the
default of the "offline answers count" setting. Limits are provisional.

Normative source: `SPEC_V1.md` §0.3. It amends one sentence of §0.1 ("Aucune
file offline n'est créée") for the case described here and for no other.

## Context

Today every answer is graded and committed by the backend before the interface
moves on (ADR-0046). Nothing is queued. This protects two rules: the frontend
is never a grading authority, and the correction is not available before the
answer is committed.

Offline answering cannot keep the second rule in full: to show any feedback
without a network, the device must hold the correction. The decision is
therefore about how much is given up, for whom, and how the server stays the
only authority over progress.

## Decision

### Where it exists

- Only in the installed standalone app (ADR-0060). The Home Assistant panel
  has no service worker and no offline mode.
- Without a prepared offline session, behaviour is unchanged: no optimistic
  mutation, no queue.

### Prepared offline session

- While online, the user asks for an offline session for one Profile and one
  Track. The backend checks `ANSWER` permission and builds it with the same
  selection rules as an online session.
- It contains reviews of already introduced cards only. New cards, exam
  papers, drawings that may count and two-player games are never included.
- It is bounded: at most 50 cards, valid for 72 hours. One offline session may
  be open per Profile and Track at a time.
- For each card the backend records the card's progress revision at
  preparation time.
- The device receives the questions and the data needed for provisional
  feedback. It is stored in IndexedDB, holds no token, and is deleted after
  synchronisation, at expiry and at sign-out.

### Answering offline

- The device shows feedback marked as provisional.
- Each answer is queued with: a random identifier (UUID v4), its position in
  the session, the raw answer, and the time elapsed since the session was
  opened on the device.
- The last queued answer can be withdrawn before synchronisation.

### Replay

- When the connection returns, or when the app is next opened online, the
  queue is sent in order. It does not depend on browser background
  synchronisation.
- For each answer the backend, in one transaction:
  1. rechecks permission as of now, not as of preparation;
  2. ignores an identifier it has already processed (replay is idempotent);
  3. grades the raw answer itself; the device's provisional result is not
     trusted and not transmitted as a verdict;
  4. applies the result as a verified signal only if the card's progress
     revision is still the one recorded at preparation and the session has not
     expired; otherwise records the answer as practice with no SRS effect.
- The effective review time is the device's elapsed time added to the
  preparation time, clamped between preparation and reception. The device
  clock is never trusted on its own.
- The backend answers per item: `applied`, `practice_conflict`,
  `practice_expired` or `rejected`. The app shows a summary, including any
  provisional result that the backend graded differently.
- A queue is sent in batches of at most 100 answers; raw answers obey the same
  size limits as online answers.

### Several devices

- A prepared session does not lock its cards. The same card can be reviewed
  online elsewhere in the meantime.
- The first committed review wins. A later offline answer for that card is
  kept as practice. Progress is never merged from two sources and never
  overwritten.

### The "offline answers count" setting

- Per Profile, default on: an offline review done properly is a real review.
- When off, every offline answer is recorded as practice.
- Only an owner can change it for a child Profile.

### What is given up, stated plainly

- A user who inspects the storage of their own device can read the corrections
  of the prepared cards before answering. This can only inflate that Profile's
  own progress on at most 50 cards per session. It grants no permission and
  exposes no content the Profile could not already read.
- For this reason exams and counting drawings stay online only, and the
  setting above lets an owner neutralise offline answers entirely.

### Child time limit

A child Profile's daily time limit (ADR-0062) bounds the size of a prepared
session to the remaining allowance. Time spent offline is counted at replay.

## Alternatives considered

- **No offline mode.** Rejected by the maintainer's scope decision.
- **Offline answers never count.** Safest; kept as the "off" value of the
  setting. Rejected as the only behaviour because it makes an honest review on
  a train worthless.
- **Feedback withheld until synchronisation.** Keeps the correction off the
  device, but answering without feedback teaches little.
- **Client-side grading trusted by the server.** Rejected: makes the frontend
  a grading authority.
- **Merging progress from several devices.** Rejected: SRS state is not
  mergeable without inventing evidence; first commit wins is simple and never
  destroys verified data.

## Consequences

- New backend state: prepared sessions, processed answer identifiers, both with
  retention limits. A schema migration is needed (UX-R.12).
- New commands for preparation and replay, with backend ACL and rate limits.
- The app must show pending answers clearly and never suggest that provisional
  feedback is final.
- Tests must cover: duplicate replay, out-of-order replay, expiry, conflict
  with an online review, permission removed between preparation and replay,
  and a hostile payload.
