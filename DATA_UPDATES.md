# Data update model

Official content follows the V1 pipeline:

```text
upstream source
→ CI adapter
→ normalized intermediate data
→ semantic + license validation
→ prebuilt SQLite dataset package
→ manifest + canonical content hash + hybrid signature (Ed25519 + ML-DSA-65)
→ release artifact
→ LockLearn DatasetManager staging
→ local validation
→ merged content.next.db
→ atomic generation switch
```

Home Assistant does **not** parse the large raw upstream corpora during normal
updates. Runtime uses a single active generated `content.db` plus `state.db`.

A future `locklearn-data` repository should host adapters, scheduled builds and
official dataset release artifacts. Until that repository exists, this repo
contains only schemas, registries, tiny fixtures and validation tooling.


## P1.8 implementation

The repository now contains the build engine and source adapters, but **not**
the real upstream corpora.

Build-time layout:

```text
datasets/resources/sources.json
  legal/provenance/freshness policy

datasets/resources/source_builds.json
  discovery/fetch metadata and download ceilings

datasets/adapters/
  streaming source-native parsers

datasets/pipeline.py
  normalize → recipe → validate → sign → package

datasets/tools/build_dataset.py
  explicit build CLI

.github/workflows/datasets.yml
  weekly source check + manual signed build/release
```

Raw source files belong only in ignored `datasets/downloads/`,
`datasets/staging/` or temporary workspaces. Generated ZIPs live under ignored
`datasets/dist/`. GitHub Releases may contain only the signed LockLearn
artifact and its external SHA-256 file.

The source adapters deliberately do not decide which cards should exist.
A DatasetRecipe materializes normalized source records into the LockLearn
content model. The first reviewed production recipe/build config is P1.10.

### Release decision

A source refresh may change checksums or provenance without changing the
semantic learning content. Publication is therefore based on
`canonical_content_hash`, a deterministic ordered export of semantic tables.

```text
same canonical_content_hash → no release
different canonical_content_hash → release eligible
```

The signed manifest still records the exact new SourceSnapshots even when a
local/test rebuild is not published.

### Signing key

Production signing uses two secrets of the `dataset-release` environment
(ADR-0063). Each holds exactly 32 raw bytes encoded as base64:

| Secret | Content |
|---|---|
| `LOCKLEARN_DATASET_SIGNING_KEY_B64` | Ed25519 private key |
| `LOCKLEARN_DATASET_SIGNING_KEY_MLDSA65_B64` | ML-DSA-65 seed |

The private values are never stored in repository files or in the Home
Assistant integration, and are never printed.

To create a production key, on a trusted machine:

```bash
.venv/bin/python datasets/tools/generate_signing_key.py \
  --key-id locklearn-datasets-2027-01 \
  --valid-from 2027-01-01T00:00:00Z --valid-until 2029-01-01T00:00:00Z \
  --secrets-dir "$HOME/locklearn-signing-key"

gh secret set LOCKLEARN_DATASET_SIGNING_KEY_B64 --env dataset-release \
  < "$HOME/locklearn-signing-key/ed25519.b64"
gh secret set LOCKLEARN_DATASET_SIGNING_KEY_MLDSA65_B64 --env dataset-release \
  < "$HOME/locklearn-signing-key/ml-dsa-65.b64"
shred -u "$HOME/locklearn-signing-key"/*.b64 && rmdir "$HOME/locklearn-signing-key"
```

The tool prints the public registry row only. Add it to
`custom_components/locklearn/datasets/resources/signing_keys.json` through a
reviewed pull request; a dataset can be published only by an integration
release that already contains the key. Do not open, display or copy the two
`.b64` files. Whether an offline copy is kept is the maintainer's decision: if
the secrets are lost, a new key and a new integration release are needed.

A release build passes `--require-registered-key` and fails if the bundled
registry does not accept the new signatures.


## P1.9 runtime update path

Home Assistant consumes only prebuilt LockLearn artifacts:

```text
bundled official dataset definition
        ↓
untrusted release catalog
        ↓
bounded ZIP download
        ↓
external SHA-256 + size
        ↓
hybrid manifest signature trust
        ↓
source/license/schema/package validation
        ↓
cached normalized dataset.db
        ↓
full content.next.db generation
        ↓
reader drain + atomic switch
        ↓
one-generation rollback
```

The release catalog is discovery metadata, not trust material. Artifact URLs are
restricted to HTTPS hosts bundled with the integration. Public verification keys
are bundled; private signing keys are never runtime data.

The package cache is reconstructible and validated against the active dataset
identity before every full-generation rebuild.

Dataset updates retain historical PackVersions. A Track remains pinned until an
explicit later integration action. Destructive dataset removal requires
confirmation and is rejected when persistent track state references one of its
PackVersions.

An UpdateEntity exists for each official dataset definition and exposes
installed/latest version, source freshness, disk cache size, sources, licenses
and release notes. Installed content remains usable when discovery is offline.

## P5.6 product surface

The panel exposes the same runtime truth through the authenticated WebSocket
boundary. The Sources & Licences view shows official update state together with
all currently installed datasets, including datasets outside the official
discovery registry. It reads provenance and licence facts from the active
content generation rather than reconstructing attribution from frontend
constants.

Checking release catalogs and installing an official dataset are global Home
Assistant mutations and therefore require a Home Assistant administrator in the
backend. Read-only source/licence metadata remains available to authenticated
LockLearn panel users. Installing still delegates to DatasetManager, so the UI
cannot bypass host allowlists, checksum/signature checks, schema/licence
validation, staging, atomic generation activation or rollback.


## P1.10 bundled first-run dataset

The HACS payload includes a tiny signed `Japanese Starter 1.0.0` artifact.
It is built from repository-authored CC BY-SA 4.0 editorial JSONL through the
same P1.8 recipe/signing pipeline as other official content.

```text
120 LearningItems
240 CardDefinitions
1 PackVersion
178478-byte signed ZIP
0 network requests required for first install
```

At runtime the bundle registry supplies only the expected local path, version,
size and external SHA-256. DatasetManager still verifies the signed manifest,
public-key trust, source/license policy, SQLite package and generation before
activation.

The starter signing key `locklearn-starter-2026-01` is retained as a
**deprecated, Ed25519-only public key**, pinned to the SHA-256 of the starter
1.0.0 manifest: it cannot vouch for anything else (ADR-0063). Its ephemeral private key was destroyed after
the immutable 1.0.0 artifact was generated. Future builds must use new reviewed
signing material and a new dataset version.

The source/recipe/build config remain reviewable in:

```text
datasets/src/japanese_starter.jsonl
datasets/recipes/japanese_starter.py
datasets/manifests/japanese-starter-1.0.0.json
```


## Development Pack on a private instance

The Japanese vocabulary Pack (ADR-0067) is built from repository-authored content and
is not published. To try it, build it with a development key, then add it to a copy of
the integration outside the repository:

```bash
python -m datasets.tools.build_dataset datasets/configs/japanese-vocabulary-1.0.0.json
python scripts/add_development_dataset.py <copy of custom_components/locklearn> \
  datasets/dist/locklearn-dataset-japanese-vocabulary-1.0.0.zip <public registry row>
```

Never add a development key to `signing_keys.json` in the repository.

The demonstration Pack (`datasets/configs/exercise-demo-1.0.0.json`) follows the same path.

### Private Pack

A Pack that may not be distributed (ADR-0070) keeps its sources, config, registry and
output outside the repository; the tools refuse anything else.

```bash
python -m datasets.tools.build_dataset <private folder>/pack.json \
  --source-root <private folder> --private-registry <private folder>/registry.json \
  --output <private folder>/dist
python scripts/add_development_dataset.py <copy of custom_components/locklearn> \
  <archive> <public registry row> --private <private folder>/registry.json
```

The registry names what this household accepts:

```json
{
  "schema_version": 1,
  "datasets": [{ "dataset_id": "private:dataset:name", "signing_key_id": "key-id" }],
  "sources": [],
  "licenses": []
}
```

`sources` and `licenses` have the rows of the public registries. Source ids start with
`private:`. The tool writes this file as `private_datasets.json` in the copy; it must never
exist in the repository, and `validate_resources.py` checks that. Every update of the
instance needs the tool again, or its private Packs are refused.

## P1.11 signed public media assets

Content schema v2 can package public image/audio assets without storing large
binary payloads as SQLite BLOBs.

The signed package keeps bytes under `assets/`, while `dataset.db` stores
only immutable metadata:

```text
asset_id
dataset_id
kind
path
sha256
byte_size
mime_type
width / height
license_id
attribution
```

The build pipeline derives byte size and SHA-256 from the exact media bytes,
adds each file to the signed manifest with `role=asset`, writes Asset-level
provenance and enforces `license_scope=asset`.

Package validation requires the signed manifest Asset payload set to match the
SQLite Asset metadata exactly. Image/audio Facets and ContentBlocks reference
stable `asset_id` values and must resolve to a same-dataset Asset of matching
media kind.

At install time Asset payloads are extracted into the reconstructible public
content cache. Runtime resolution rechecks size and SHA-256 before returning a
local path.

This is explicitly a **public signed dataset** boundary. Private user uploads,
annotations and export/import attachments remain future state/private-storage
concerns and are not exposed through the public Asset resolver. P1.11 adds no
image/audio renderer; that remains later scope.
