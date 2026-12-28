# ADR-0070 — Private Packs, accepted only by a prepared copy

**Status:** Proposed on 2026-12-28 (EX.0), written with AI assistance. The maintainer
decided that a private Pack lives in a separate private repository and is signed with the
development key. The mechanism below awaits validation.

## Context

`OfficialRegistryPolicy` refuses every unknown source and every NC, ND or ambiguous
license. That is invariant 12 and it must stay. Yet a household may own material it can
study but not share, and wants to study it here.

Content that a Pack declares "private" by itself would open a way around the policy: any
signed Pack could claim it. `scripts/add_development_dataset.py` already solves the same
problem for the development key: the trust is added to the copy of the integration made
for one instance, never to `main`.

## Decision

- **A second policy, not a softer one.** `PrivateRegistryPolicy` sits next to
  `OfficialRegistryPolicy`, which does not change except to refuse the reserved prefix
  `private:`. A dataset goes to one policy or the other according to its id.
- **The permission is a file absent from `main`:** `resources/private_datasets.json`. It
  lists the accepted datasets, each with its `private:` id, its signing key, and the
  sources and licenses it may declare. No file, no private dataset. A test on `main`
  fails if the file exists, or if `signing_keys.json` holds a development key.
- `scripts/add_development_dataset.py` gets a `--private <registry.json>` option which
  writes that file in the staged copy. It still refuses to edit the repository.
- A private Pack passes every other check: hybrid signature, hostile archive, limits,
  provenance, content validation. Its license id is `LicenseRef-Private-Use`.
- **Never in a published registry.** A `private:` id is refused by the release catalog,
  by the bundled registry of `main` and by the publication workflow. It has no catalog
  address, so the instance never asks the network about it.
- The interface shows "Private" on the Pack, its Tracks and in Sources & Licences.
- **Sources outside the repository.** The build takes `--source-root` and `--output`, and
  refuses, for a private dataset, any input or output path inside the repository.
- **Images need a signed-in user.** Pack assets have no HTTP address today. A view
  requiring Home Assistant authentication will serve them, to users who may read a
  Profile with a Track on a Pack that holds the asset. The page gets short-lived signed
  addresses. This serves every Pack asset, private or not: one path, one rule.

### Key validity, checked on 2026-12-28

`TrustStore.verify` compares the key dates with `built_at`, which is signed, and never
with today's date. Tried with a throwaway key carrying the same dates:

| Pack | After 2027-06-27 |
|---|---|
| Built before that date | still accepted, also for a new installation |
| Built after that date | refused, at build and at installation |

After that date a new Pack version needs a new development key, added to the copy next to
the old one. Setting `built_at` back is technically possible for whoever holds the key;
it is forbidden, since it would make the expiry pointless.

## Consequences

- An installation from `main` without the preparation step keeps the private Pack already
  installed but cannot install it again, as with ADR-0067.
- Home Assistant backups and `state.db` hold private text. A Profile export will not: see
  ADR-0071.
- Every Home Assistant user who can create a Track sees the private Pack in the list.
  Restricting a Pack to some Profiles is not planned.
