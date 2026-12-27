# ADR-0059 — Own design system, light and dark themes, bundled fonts

## Status

Accepted by the maintainer on 2026-12-26 for the direction (own design system,
"Veilleuse" as the 1.0 look, fonts bundled under open licences). Written on
2026-12-27 with AI assistance. The font list, the font licences and the size
caps are provisional until UX-R.1 measures them and checks each licence at its
source.

Normative source: `SPEC_V1.md` §0.3. Study: `docs/ux/redesign/04-propositions.md`
and `docs/ux/redesign/03-integration.md`.

## Context

The panel inherits Home Assistant theme variables and system fonts. The
maintainer judges the result unattractive and no longer wants LockLearn limited
by the Home Assistant look. Mock-up C "Veilleuse" was chosen; A and B may come
later as themes.

Constraints that do not move:

- no runtime CDN request (`.claude/rules/typescript.md`, `SPEC_V1.md` §91);
- the JavaScript bundle budget of 500 KiB gzip;
- accessibility rules of `SPEC_V1.md` §79;
- the core is not specific to Japanese.

The mock-up uses three Japanese-capable font families (Shippori Mincho, Klee
One, Zen Kaku Gothic New). A complete Japanese font weighs several megabytes,
so shipping whole files is not an option.

## Decision

### Tokens

- Every colour, font, size, spacing, radius, shadow and motion value is a CSS
  custom property in the `--ll-*` namespace, defined by LockLearn.
- Components read `--ll-*` tokens only. They do not read Home Assistant theme
  variables, in the panel or in the standalone app.
- A theme is one set of token values. 1.0 ships "Veilleuse" in light and dark.
  Adding a theme later must not require a component change.
- The active scheme follows `prefers-color-scheme` by default. The user can
  force light or dark; the choice is a device preference kept in browser
  storage, not profile data.
- Inside the Home Assistant panel, LockLearn styles stay inside its own shadow
  roots and never restyle the Home Assistant sidebar or header.

### Fonts

- Interface text (labels, body, numbers) uses a system font stack. It costs
  nothing to load and renders every interface language.
- One display family for titles is bundled as a WOFF2 subset limited to the
  Latin range needed by the shipped interface languages and to kana.
- Learned-language content is rendered through a font registry keyed by the
  BCP 47 `lang` tag of the content. A registry entry names a bundled family,
  its `unicode-range` slices and a system fallback stack. The registry is a
  generic mechanism; the Japanese entry is the first one, and the core knows
  nothing about it.
- For Japanese, the glyph family is split into `unicode-range` slices. The
  browser downloads only the slices a screen needs. Slices cover kana and the
  kanji actually taught by the published datasets; they are regenerated when
  that set grows.
- Any character outside the bundled slices falls back to the system Japanese
  fonts. The `lang` attribute is mandatory on such content so that the system
  picks Japanese glyph shapes rather than Chinese ones.
- Fonts are separate static files served by the integration. They are never
  inlined in the JavaScript bundle and never fetched from another origin.
- `font-display: swap` is used: text is readable before a font arrives.

### Licences

- Only fonts under SIL OFL 1.1 or Apache 2.0 are accepted.
- Each bundled font is recorded in `LICENSING.md` with its name, version,
  source, licence and the subsetting command. Its licence text ships with the
  integration. Subsetting keeps the font's reserved-name rules.
- The three mock-up families are candidates, not commitments. UX-R.1 confirms
  each licence at the font's own source before any file is committed.

### Budgets

| Budget | Cap | Checked by |
|---|---|---|
| JavaScript bundle | 500 KiB gzip (unchanged) | `npm run check:bundle` |
| Fonts needed by the first screen | 200 KiB | `npm run check:bundle` |
| Any single font slice | 120 KiB | `npm run check:bundle` |
| All font files shipped in the integration | 4 MiB | `npm run check:bundle` |

The font caps are first values. UX-R.1 measures real subsets and may lower
them; raising one needs a change to this ADR.

### Accessibility and tests

- WCAG AA contrast is checked for both schemes.
- Visible focus and `prefers-reduced-motion` are part of the tokens.
- Playwright keeps reference screenshots for light and dark.

## Confirmation by UX-R.1 (2026-12-27)

- Fonts kept: Figtree for titles and Klee One Regular for Japanese content, both
  OFL 1.1 without a reserved font name, checked at their source. Zen Kaku Gothic
  New and Shippori Mincho are not bundled. Figtree has no kana: kana in a title
  uses system fonts, unless it is marked learned-language content.
- Measured: 18 KB for titles, 21 KB for hiragana and punctuation, 14 KB for
  katakana, 4 KB for the 20 kanji taught today; 57 KiB in total. The caps are
  unchanged, because the kanji set will grow.
- Colours are those of mock-up C. All tested text pairs reach 4.5:1 and control
  edges 3:1 in both schemes.
- Tokens are written as two explicit blocks rather than with `light-dark()`, which
  older tablets do not support.
- Reference screenshots are kept per operating system, since text rendering differs.

## Alternatives considered

- **Keep Home Assistant theme inheritance.** Rejected by the maintainer: it is
  the cause of the current look.
- **Ship complete Japanese fonts.** Rejected: several megabytes per family, in
  the repository and on every install.
- **System fonts only.** Kept as the fallback. Rejected as the only answer
  because the chosen look depends on its title and glyph faces, and because a
  desktop without Japanese fonts would show no usable glyph.
- **Fonts delivered inside dataset packs.** Cleaner for language independence,
  but it changes the pack format and the signing surface. May be revisited
  after 1.0; the registry keyed by `lang` keeps that door open.

## Consequences

- The panel no longer follows a user's Home Assistant theme. This is intended.
- The repository gains binary font files, up to the 4 MiB cap.
- `check:bundle` has to learn the font caps (UX-R.1).
- A new published kanji level means regenerating font slices.
- Themes A and B are possible later at the cost of token values only.
