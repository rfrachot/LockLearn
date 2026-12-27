# LockLearn licensing policy

This document separates software, original learning content and third-party
data. That separation is intentional and required by `SPEC_V1.md`.

## Software

LockLearn source code, build tooling and machine-readable schemas authored for
this repository are released under the **MIT License** unless a file explicitly
states otherwise. See `LICENSE`.

MIT permits commercial use, modification, redistribution and private use. It is
compatible with HACS distribution, donations, GitHub Sponsors, Ko-fi and future
commercial services built around the project.

## Original LockLearn learning/editorial content

Recommended license: **CC BY-SA 4.0**.

This includes original explanations, mnemonics, curated learning packs and
pedagogical examples where LockLearn owns the copyright. Content must carry an
explicit content license in its manifest; software's MIT license does not
implicitly relicense learning content.

The bundled `Japanese Starter 1.0.0` dataset is first-party editorial content
under this CC BY-SA 4.0 boundary. Its signed package includes the corresponding
license payload and LockLearn contributor attribution.

## Third-party datasets and assets

Third-party material retains its own license. LockLearn must preserve required
attribution, source identity, version/snapshot and modification information.
Official datasets reject:

```text
NonCommercial (NC)
NoDerivatives (ND)
unknown / missing license
commercial-use ambiguity
```

ShareAlike sources are acceptable only when their derived dataset/artifact is
kept in an appropriate licensing boundary. Do not claim MIT over upstream data.

## Initial approved/audit candidates

The machine-readable registry is `datasets/resources/sources.json`.

- EDRDG JMdict: Japanese/English components are covered by EDRDG's CC BY-SA 4.0
  dictionary license; non-English translation components require separate
  source-specific audit before official import.
- KANJIDIC2 / related EDRDG data: CC BY-SA 4.0 baseline, with a strict imported
  field allowlist because some descriptor fields carry additional conditions.
- Wiktionary through Wiktextract/Kaikki: textual Wiktionary content is reusable
  under CC BY-SA 4.0 (and often GFDL); external media can carry different terms
  and is excluded by default.
- Tatoeba: text is CC BY 2.0 FR with attribution; audio licenses vary by
  contributor and audio is excluded by default.
- KanjiVG: CC BY-SA 3.0; keep it as a separately attributed dataset/asset
  boundary rather than pretending it is CC BY-SA 4.0 content.

## Donation / sponsorship compatibility

Receiving donations does not itself make an open-source project incompatible
with MIT or the allowed Creative Commons licenses above. The important
constraint is that official LockLearn distributions must continue to respect
each upstream license, especially attribution and ShareAlike obligations.

Funding channels therefore remain separate from licensing rights.


## Bundled stroke data

`custom_components/locklearn/strokes/kanjivg.json.gz` is derived from **KanjiVG**
(© Ulrich Apel and contributors) and stays under **CC BY-SA 3.0**. It sits in its
own folder with its attribution, is not covered by the MIT licence, and is not merged
with the CC BY-SA 4.0 learning content. "Sources & Licences" shows it. See ADR-0064.

## Bundled pictograms

The images in `custom_components/locklearn/frontend/pictograms/` are derived from
**Mulberry Symbols** 3.6.1 (© 2018-2026 Steve Lee) and stay under **CC BY-SA 4.0**. The
folder carries its attribution and is not covered by the MIT licence. "Sources &
Licences" shows it. See ADR-0066.

## Bundled fonts

Two fonts ship with the integration as reduced WOFF2 subsets, under the
**SIL Open Font License 1.1**. Neither declares a reserved font name. Their licence
texts ship in `custom_components/locklearn/frontend/fonts/`.

| Font | Use | Upstream | Version taken from |
|---|---|---|---|
| Figtree (variable) | titles | <https://github.com/erikdkennedy/figtree> | `google/fonts`, `ofl/figtree` |
| Klee One Regular | Japanese content | <https://github.com/fontworks-fonts/Klee> | `google/fonts`, `ofl/kleeone` |

Files were taken from <https://github.com/google/fonts> on 2026-12-27; their
SHA-256 values are pinned in `scripts/build_fonts.py`, which is also the subsetting
command. The interface refers to them as "LockLearn Display" and
"LockLearn Japanese" so that they never affect Home Assistant.

## Machine-enforced license scopes

P1.7 gives license use an explicit scope:

```text
software
editorial
dataset
asset
```

A license can be valid in more than one content scope, but a source must declare
the scope in which it is actually reused. The official-package policy rejects a
source when its declared scope is not allowed by the registry license.

This prevents the repository's MIT software license from being treated as a
fallback license for LockLearn editorial content or third-party datasets.

Exact source snapshots and per-object provenance retain the source record,
author/language when required, whether LockLearn modified the source material,
and attribution text surfaced by the P5.6 Sources & Licences UI. The product
view derives attribution, modification counts and licence details from the
active signed content generation; it does not treat a hard-coded frontend
catalog as legal truth.


## Public Asset license boundary

P1.11 treats signed dataset media as its own license scope:

```text
license_scope = asset
```

Every public Asset carries an explicit `license_id`, attribution text and
Asset-level provenance back to the exact source snapshot. The signed manifest
binds the media bytes by path, size and SHA-256.

Public dataset Assets are separate from future private user media and
export/import attachments. Private/export media must not inherit an Asset
license merely because it is served by LockLearn, and it must not be inserted
into the signed public `assets_metadata` namespace.


## Explicit official-dataset allow/deny policy

The machine registry is authoritative, but the human policy is:

### Allowed when scope/attribution obligations are satisfied

- CC0 1.0;
- CC BY 4.0;
- CC BY-SA 4.0;
- CC BY 2.0 FR for the reviewed Tatoeba text boundary;
- CC BY-SA 3.0 for the reviewed KanjiVG dataset/asset boundary;
- other licenses only after an explicit registry + audit change demonstrating
  commercial use, derivatives and attribution compatibility.

### Forbidden for official datasets/assets

- NonCommercial (NC);
- NoDerivatives (ND);
- unknown or missing license;
- commercial-use ambiguity;
- a license used outside the scopes allowed by the registry.

MIT is approved for LockLearn software/tooling, not as a fallback dataset or
editorial-content license.

## Documentation and contributions

Project documentation authored in this repository follows the repository software
licensing boundary unless a document states otherwise. Learning/editorial
contributions must carry an explicit content license suitable for their scope.

Contributors must not submit third-party learning data/assets merely because they
are publicly downloadable. Source identity, license, attribution and provenance
must be reviewable and machine-declared before official distribution.

## Commercial compatibility

LockLearn intentionally permits donations, sponsorship and commercial services
around the software. That does not remove attribution or ShareAlike obligations
from third-party datasets/assets. Official distributions must remain commercially
usable under every included source license.
