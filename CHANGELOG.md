# Changelog

All notable changes to the Corrupted Theme project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.5.0] - 2027-01-02

[Release notes](docs/releases/0.5.0.md)

[Visual changes and migration steps](docs/guides/visual-effects.md)

### Added

- [Build guide for X](examples/build-guide.html) adds responsive character pages and opaque 2400-pixel-wide PNG exports. The new `./build-guide` module supports host-supplied portraits, skill targets, recommendations and profile links. The classic Studio preset keeps its original dimensions.
- [Abyss effects](examples/abyss-effects.html) adds eight seekable Canvas 2D overlays. Dissolve a sprite into rising inverted crosses, draw a rune circle, summon an eclipse or falling crosses, fire a lightning lance, or scatter feathers, petals and shards. The preview accepts local artwork and exports transparent PNGs.

### Changed

- Neural Deserializer adds a rotating ring and cyan glyphs. Spectrum Terminal gives the waveform its own space alongside or below the files. Corrupted Particles resumes drifting after pointer input. Corrupted Globe now defaults to `radius: 0.38` and `arc.trail: 0.68`. Set both to `0.42` for the previous framing and trail.
- Countdown keeps all four units together and scales the heart to the portrait. Carousel slides crossfade, filtered gallery items move into place immediately, and lightbox images and captions enter together. Alerts and both toast styles use a continuous, status-colored outline with no left stripe. Toasts retain their entrance motion and dismissal timing.
- Ominous Temple replaces the original silhouette with a three-tiered shrine drawn from terminal characters. Inverted crosses mark the spire, roof tiers and windows. Its gate opens in shaded blocks under a dithered eclipse, with corruption confined to individual rows. Use `seed` and `renderAt(ms)` for repeatable captures. The scene adapts to the host during playback.
- Seventeen [animation blocks](docs/RENDER_TO_VIDEO.md#seekable-animation-blocks) now use transparent canvases with seeded motion, bounded highlights and a reduced-motion end state. Circular Progress and Hexagon Grid stay centered in their host. Data Stream stays visible through the middle of playback. Shatter Grid and Combat Shatter blend reflective fragments with scanline tears and corrupted glyphs. Set `terminalMix: 0` to retain the glass-only look.
- All 12 composite transitions scale their phases to the requested duration, cancel pending layers on stop, and release the next timeline entry on completion. Reduced motion skips the scene. Titles in Affection Burst, Particle Cascade and Wave Decode now have their own space.
- Terminal, progress and image blocks fit embedded stages. Diagnostic lines accept `plainText: true` for untrusted strings. The two transitions that display custom diagnostic text enable it automatically.
- The loading screen keeps the headline separate from background phrases, defaults to the safe vocabulary and skips animation for reduced motion. Pass `nsfw: true` to opt into the previous explicit phrase pool.
- Corrupted Mandala scales its lettering, stars and frame together. Whole phrases stay within their rings during rotation. Multiple instances use independent SVG paths and gradients.
- Glitch Title Card keeps its magenta monospace lettering and centered glow at every stage of the reveal.
- Stream overlays reserve title space, restore ticker content on any seek and separate bright and dim tokens. Loading bars and surface shimmers use separate keyframes.
- Flares, spectrum meters and data views use fine highlights and stronger depth cues. The three cable scenes use lighter strokes and reduce motion when requested.

### Fixed

- Gallery and standalone lightboxes coordinate keyboard focus and restore the opener. Narrow galleries keep one column through 480 px. Countdown hearts respect custom fills and borders. Reinitializing a carousel keeps one set of controls and navigation buttons work inside forms.
- Both toast APIs share a live region and stack without overlapping. Destroying managed components leaves standalone messages intact.
- Particle backgrounds respect reduced motion and keep their pixel ratio local. Replaying a title, terminal prompt or character flow releases the previous layer. Sequences accept blocks with `play()` and pausing a timeline lets running items finish. Character Flow holds each glyph glitch for at least 100 ms while the glyph moves.
- AudioSpectrum reconnects when the source changes and preserves other audio connections on teardown.
- The API manifest includes Ominous Temple and inherited playback controls for animation blocks and transitions.

### Subresource Integrity

Use these SHA-384 hashes with the pinned `@0.5.0` files on `cdn.whykusanagi.xyz` or `cdn.nikkers.cc`. The [CDN guide](docs/CDN_CONSUMPTION.md) includes copyable tags for both hosts.

| File | Integrity |
| --- | --- |
| `dist/clipboard-helpers.global.js` | `sha384-UuSlpAWcN5KD5lAax35jyrpHK8Napkyph12QjqPdUgtDoUOiw9fnluFSSTih2f3M` |
| `dist/corrupted-text.global.js` | `sha384-ZmIUrUDZwYbVZZyR+fpULdesDuttEbnz8/3G/pHzsiEB6nv/CxS5iEvww6n7RICd` |
| `dist/game-guide.global.js` | `sha384-sv4HvcWuMbgjY/xfxtvTxk4nZXSydwusCObEd36xYYsgRUJrxHgF//E06PCEC7eu` |
| `dist/nikke-utilities.css` | `sha384-aYAIidAmD+/sH0dPsgxuNlUcNOMOk/oUDpYQbua9hOYYXBi8pUh9WSQQZ7kC32oi` |
| `dist/theme.min.css` | `sha384-LNxBLYk5qF64i4J9r1EVC3TE56bq85r6LKWKLF0tHf+AF00B0g0qm+UMKTIlzTFp` |
| `dist/timer-registry.global.js` | `sha384-IiU5Z1bTQXBlf9+GN1QAGf9iYAZAJk/LPo2wDktaxKEqZ6H507QZ+EKe9TUzGh+G` |
| `dist/toast.global.js` | `sha384-yw+pcn5vklSYiAdrAedXgyvJ1Xe6e+E5mS5BV/iq5Cp6+sFsJLc1YBoHqdJ+5c0+` |

## [0.4.1] - 2026-12-25

[Release notes and migration steps](docs/releases/0.4.1.md)

### Added

- [Application controls](docs/guides/studio.md#assemble-an-editor) cover files, filters, drawers, result states, searchable choices and UTC date ranges.
- The [still studio](examples/components/studio.html) lets you frame Celeste and edit rows in three card formats. A separate [portrait selector](examples/components/portrait-selector.html) demonstrates paging through a collection. Optional modules add voice playback, seeded Canvas drawing, theme palettes and crop checks.
- [ScrollTicks](examples/components/scroll-ticks.html) tracks overflowing panels. [Reversible previews](examples/components/reversible-preview.html) add a persistent keyboard control while keeping one-way reveal as the default.
- PNG export can wait for images, pass decoded assets to a renderer and prepare a clone for automatic capture.
- [Six walkthroughs](README.md#choose-your-next-step) cover a static page, time series, roster filters, reduced motion, share cards and PNG export. The searchable reference and npm package include the guides.
- The [extensions showcase](examples/extensions-showcase.html#png) saves a transparent waveform directly from a canvas. The [signal card](examples/components/png-export.html) draws text, a gradient and wrapping badges at the requested scale.

### Changed

- `exportElementAsPng` uses PNG blobs for downloads. It checks automatic capture dimensions before loading the renderer and again after fonts settle. All output canvases are limited to 32,767 pixels per side and 67,108,864 pixels total.
- Renderer loading, font readiness and PNG encoding each have a 15-second timeout. Asynchronous drawing has a 60-second timeout.
- The example site requests unmodified responses and allows scripts only from its own origin or inline. The PNG demo no longer loads a third-party script.

### Fixed

- Text effects stop when the reader enables reduced motion and show the final text.
- Empty or invalid PNG results reject the export promise. A result that arrives after a timeout cannot trigger a late download.
- Documentation links resolve relative to their source guide, including when switching between nested guides and the component reference.

### Deprecated

- Automatic DOM capture with a missing or null `renderer` still uses the optional `html2canvas` peer. For new exports, [return or draw a canvas](docs/guides/png-export.md).

### Subresource Integrity

Use these SHA-384 hashes with the pinned `@0.4.1` files on `cdn.whykusanagi.xyz` or `cdn.nikkers.cc`. The [CDN guide](docs/CDN_CONSUMPTION.md) includes copyable tags for both hosts.

| File | Integrity |
| --- | --- |
| `dist/clipboard-helpers.global.js` | `sha384-UuSlpAWcN5KD5lAax35jyrpHK8Napkyph12QjqPdUgtDoUOiw9fnluFSSTih2f3M` |
| `dist/corrupted-text.global.js` | `sha384-ZmIUrUDZwYbVZZyR+fpULdesDuttEbnz8/3G/pHzsiEB6nv/CxS5iEvww6n7RICd` |
| `dist/game-guide.global.js` | `sha384-sv4HvcWuMbgjY/xfxtvTxk4nZXSydwusCObEd36xYYsgRUJrxHgF//E06PCEC7eu` |
| `dist/nikke-utilities.css` | `sha384-aYAIidAmD+/sH0dPsgxuNlUcNOMOk/oUDpYQbua9hOYYXBi8pUh9WSQQZ7kC32oi` |
| `dist/theme.min.css` | `sha384-pTUFZK/RIdaJHy9jhf4gAvAJS7anOlXBDDKhCn/mTt2s5oeK7vDHOKCOAMPtEdUw` |
| `dist/timer-registry.global.js` | `sha384-IiU5Z1bTQXBlf9+GN1QAGf9iYAZAJk/LPo2wDktaxKEqZ6H507QZ+EKe9TUzGh+G` |
| `dist/toast.global.js` | `sha384-E6pgdAS3p1sh+1jLBw3pUw07jUbpNPFFHo0o+D/CWY7yqSDB7T51x/Zr2dTJmpI4` |

## [0.4.0] - 2026-12-17

### Added

- Six [example categories](examples/index.html) with live overviews, section links
  and copyable Usage panels. Dedicated examples cover gallery filters, warning
  labels, portrait viewers, social profiles and countdown configuration.

- [Custom header artwork](docs/COMPONENTS_REFERENCE.md#custom-header-artwork)
  with a persistent visual slot, `mountHeaderSeal` and copyable HTML and JavaScript.
- [Example compositions](docs/COMPONENTS_REFERENCE.md#example-compositions) covering
  compact game profiles, chart panels, print styles and `resumeAnimations`.

- [On-site documentation](examples/docs.html) with searchable topics, copyable
  examples and links to the source guides. Open **Docs** in any demo to read
  the relevant section alongside the current example.
- [Rarity and element palettes](examples/game-palettes.html) keep grades
  consistent across characters, gear, crafting and inventory. Select a
  site palette or combine a grade scale with independent element colors.

- [Game guide presets](examples/game-guide.html) for RPGs, tactics games and
  collections. Use the roster, profiles, team builder, recipe planner or tabs
  separately, or load them together through `GameGuide`. Static sites can use
  `dist/game-guide.global.js`.
- The [data explorer](examples/data-explorer.html) adds column selection,
  record details, filters and optional shareable URLs. `gameInventory` converts
  guide records into table options. `DataTable` also accepts `onInspect` and
  supports `setColumns(keys)` for custom interfaces.

- [PageHeader](examples/page-header.html) includes responsive orbit artwork,
  a CSS-only layout and an optional JavaScript renderer with editable text.
- `ResponsiveNav` gives existing links a mobile toggle, keyboard disclosures,
  Escape handling and focus recovery when the viewport changes.
- `DataTable` supports typed sorting, search, exact filters and pagination.
  Its change callback provides all selected rows to linked views.
- `TrendChart` shows gaps in time series and includes a printable values table.
  `Heatmap` displays labelled matrices with explicit zeros and missing readings.
- A [component gallery](examples/component-gallery.html) with interactive
  regional rankings, trend previews and a downloadable SVG summary. The package
  includes the landing page, standalone demos, dashboard and article.
- `AbyssalSeal` print palettes `ink` and `gilt`, and palette-independent
  `flat: true` for full-opacity still seals without a halo or plate fill and
  with an immediate English motto, no typing cursor, and unchanged glow.

### Changed

- The [example directory](examples/index.html) groups demos by use case and
  supports search, shared filter links and keyboard navigation.
- PNG export accepts a trusted renderer for standalone browser use.
- The data gallery now uses the library's primary and secondary buttons, button
  groups and cards. Selected periods, pagination and filters share a tinted
  selection state. Status labels use compact markers and readable text.
- The [button example](examples/button.html) exports the selected period as CSV.
- Cards, controls, navigation, dialogs and extensions share the data gallery's
  typography, surface colors and focus indicators. Primary actions use a solid
  pink background with dark text. The existing class names still work.
- The [component library](examples/showcase-complete.html) links to individual
  examples. Try the report preview on the [controls page](examples/controls.html).
- Dropdowns support arrow keys and Escape. Dialogs return focus to the opener
  and support `data-ct-dismiss="modal"` on footer buttons.

### Fixed

- Gallery warnings now reveal with a click, Enter or Space. A second activation
  opens the viewer. Filters stay scoped and navigation skips covered items.
  Standalone warnings clear their overlay on reveal.
- CSS bundlers can load the full theme without supplying a placeholder tile.
- The countdown example now shows its actual configuration for six shapes.
  Playback controls use `resetLoadingTimer()` and respect `checkInterval`.

- The mobile menu stays open when a click inside it moves focus to the page.
  Keyboard focus cycles through visible modal controls, including selection
  fields and text areas.
- Shared catalog links open the correct profile across pages. Restored record
  dialogs return focus to the matching Details button even with custom cells.
  Gear can add just the stats it affects. Explicitly unknown values stay unknown.
- Alert examples and the older `.alert-success`, `.alert-info`,
  `.alert-warning` and `.alert-error` modifiers now show the intended states.
- Button and badge examples use the shipped modifier classes. Sliders, tables,
  long labels and animation controls fit narrow screens.
- The seal's six law stars and two rim stars retain their tips at minimum brightness.
- The seal demo keeps the selected frame through resizes and palette changes.
- Trend charts use rounded grid intervals and show exact values on hover.
  Wide heatmaps keep row labels visible during horizontal scrolling.
- The component catalog includes required options. Navigation now checks
  the demo version against the package. CSS examples use supported package paths.
- Countdown titles preserve literal percent signs. The standalone PNG
  example uses its integrity-checked renderer.

### Security

- WebSocket logs omit connection URLs and error details. Optional event
  tracking remembers the latest 1,024 numeric or short string IDs (up to 256
  characters). Older IDs can be delivered again after eviction.
- The socket example reads connection state from the transport. Floating
  card placeholders use text nodes. The example site applies its security
  policy to static assets and error pages.
- Node.js 26 hosts should [update to 26.15.1 or later](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability)
  before parsing external JSON. The package cannot patch the host runtime.

### Subresource Integrity

These SHA-384 hashes cover the files at `@0.4.0` on both
`cdn.whykusanagi.xyz` and `cdn.nikkers.cc`.

| File | Integrity |
|------|-----------|
| `dist/clipboard-helpers.global.js` | `sha384-UuSlpAWcN5KD5lAax35jyrpHK8Napkyph12QjqPdUgtDoUOiw9fnluFSSTih2f3M` |
| `dist/corrupted-text.global.js` | `sha384-bXckiUuAkcNxO6ME8+HGze7OfgazJk5p7AoYOUqp0a3ycZZmvxPGCy6vgcx1EA94` |
| `dist/game-guide.global.js` | `sha384-sv4HvcWuMbgjY/xfxtvTxk4nZXSydwusCObEd36xYYsgRUJrxHgF//E06PCEC7eu` |
| `dist/manifest.json` | `sha384-e7AEaWLT4izpAZ/UfyDjcayB7V/4SoYnEjW6QVDQ0fjWrI5CSYYxIlSA5jpdlk0T` |
| `dist/nikke-utilities.css` | `sha384-aYAIidAmD+/sH0dPsgxuNlUcNOMOk/oUDpYQbua9hOYYXBi8pUh9WSQQZ7kC32oi` |
| `dist/theme.min.css` | `sha384-QGXe3A+InCX/x1cMDJ6w0KqqQ/iDVk9ZQUG1TqoNCAwoqtErX3s7bqXYnlzzI3IO` |
| `dist/timer-registry.global.js` | `sha384-IiU5Z1bTQXBlf9+GN1QAGf9iYAZAJk/LPo2wDktaxKEqZ6H507QZ+EKe9TUzGh+G` |
| `dist/toast.global.js` | `sha384-E6pgdAS3p1sh+1jLBw3pUw07jUbpNPFFHo0o+D/CWY7yqSDB7T51x/Zr2dTJmpI4` |

## [0.3.6] - 2026-11-09

### Added

- `AbyssalSeal` (`./abyssal-seal`, `./abyssal-seal-css`): a procedural SVG seal
  of office in the CorruptedMandala visual language (#99, #100). A rotating tick
  dial, chromatic-fringe legend, two rotating data bands, a mandorla halo, six law
  stars, a sigil image slot (`sigilHref`, a 4-point star when unset), talons and a
  terminal motto plate. The bottom motto types in Latin, holds, then resolves into
  English. `seek(t)` is a pure function of `t`; pair it with `seekAnimations` for
  frame-locked video export. Demo: `examples/abyssal-seal.html`.
- `SEAL_PALETTES` and `options.palette` (`abyss` | `gold` | `crimson`), locked
  by RFC-0001 (`docs/rfcs/`, the first RFC). Unknown names throw `RangeError`.
  Every hex is pinned in the tests and declared in the colour sweep.
- `mottoState(t, motto, typing)` and `mottoCycle(typing)`: the motto timeline as
  pure functions.

### Fixed

- Generated docs: options-table types containing `|` (e.g. `string|null`) split
  into extra columns. Pipes and backslashes are now escaped (75 rows across all
  components).

### Security

- `minimatch` forced to `^11.0.1` via `overrides` (GHSA, Dependabot alert #6):
  eslint 10.x still requests minimatch 10. Dev-only; nothing ships in the tarball.

### Subresource Integrity

SHA-384 hashes for the CDN artifacts at `@0.3.6`, as served by
`cdn.whykusanagi.xyz` and `cdn.nikkers.cc`. Regenerate with
`npm run generate-sri`.

| File | Integrity |
|------|-----------|
| `dist/clipboard-helpers.global.js` | `sha384-UuSlpAWcN5KD5lAax35jyrpHK8Napkyph12QjqPdUgtDoUOiw9fnluFSSTih2f3M` |
| `dist/corrupted-text.global.js` | `sha384-bXckiUuAkcNxO6ME8+HGze7OfgazJk5p7AoYOUqp0a3ycZZmvxPGCy6vgcx1EA94` |
| `dist/manifest.json` | `sha384-vFnvAIDSvEjDNE0s0vZPgfh6kLOmun+EsiLn4aiwYFdrQv3GIf/qiMp+HY3KezNq` |
| `dist/nikke-utilities.css` | `sha384-7Oftp6ruWTxn3PbIvsY9Mkjl2uoLUd4WpboYEmsOkE75w09A6BoKoatSGkbEer0G` |
| `dist/theme.min.css` | `sha384-kIMpzxf5yLsippKKW1QWDaxNEXnGPzVvYwsgWsOZr8zEK8wijVch27X+WwtYlTzd` |
| `dist/timer-registry.global.js` | `sha384-IiU5Z1bTQXBlf9+GN1QAGf9iYAZAJk/LPo2wDktaxKEqZ6H507QZ+EKe9TUzGh+G` |
| `dist/toast.global.js` | `sha384-E6pgdAS3p1sh+1jLBw3pUw07jUbpNPFFHo0o+D/CWY7yqSDB7T51x/Zr2dTJmpI4` |

`dist/llms.txt` carries no hash: nothing loads it with a `<script>` or `<link>`.

## [0.3.5] - 2026-10-22

### Added

- Shared HTTP error page styles, status-code copy, static pages, and a preview gallery (#88).
  Static assets live at `errors/<code>.html`; site-specific navigation belongs in
  each site's handler. See `docs/HTTP_ERRORS.md` for deployment and usage.

### Subresource Integrity

SHA-384 hashes for the CDN artifacts at `@0.3.5`, as served by
`cdn.whykusanagi.xyz` and `cdn.nikkers.cc`. Regenerate with
`npm run generate-sri`.

| File | Integrity |
|------|-----------|
| `dist/clipboard-helpers.global.js` | `sha384-UuSlpAWcN5KD5lAax35jyrpHK8Napkyph12QjqPdUgtDoUOiw9fnluFSSTih2f3M` |
| `dist/corrupted-text.global.js` | `sha384-bXckiUuAkcNxO6ME8+HGze7OfgazJk5p7AoYOUqp0a3ycZZmvxPGCy6vgcx1EA94` |
| `dist/manifest.json` | `sha384-mLflnyDPwTiiNPrjkY9UMG3eEDTwxPk15RUSh5Jr7vRqluiHc9A+zNb+j0UCJxuX` |
| `dist/nikke-utilities.css` | `sha384-7Oftp6ruWTxn3PbIvsY9Mkjl2uoLUd4WpboYEmsOkE75w09A6BoKoatSGkbEer0G` |
| `dist/theme.min.css` | `sha384-kIMpzxf5yLsippKKW1QWDaxNEXnGPzVvYwsgWsOZr8zEK8wijVch27X+WwtYlTzd` |
| `dist/timer-registry.global.js` | `sha384-IiU5Z1bTQXBlf9+GN1QAGf9iYAZAJk/LPo2wDktaxKEqZ6H507QZ+EKe9TUzGh+G` |
| `dist/toast.global.js` | `sha384-E6pgdAS3p1sh+1jLBw3pUw07jUbpNPFFHo0o+D/CWY7yqSDB7T51x/Zr2dTJmpI4` |

`dist/llms.txt` carries no hash: nothing loads it with a `<script>` or `<link>`.

## [0.3.4] - 2026-10-08

### Added

- **Editorial & data-page primitives** (`src/css/editorial.css`, bundled in
  `theme.css`, exported as `./editorial`) — #76. The article masthead, prose
  blocks (sections, tables, figures, callouts, quotes, columns, card grids,
  media, attribute strips, entity cards), bar sparklines and
  award rows that consumer sites had each been re-deriving by hand, so one
  copy ships in the theme. +19.4 KB minified / +3.6 KB gzipped on
  `dist/theme.min.css` — more than #76 estimated, because the scope grew to
  every class a post or data page uses, which is what lets a site delete its
  own stylesheet for post content rather than keep a shrinking one.
  - Every class is `ct-`-prefixed, because the sheet ships in the global
    bundle and generic names like `.tile` or `.spark` would restyle any
    consumer element that shares them.
  - Colour is tokens only. Callout tones are accent, violet (`ct-info`, was
    cyan downstream) and red (`ct-warn`, was an off-palette amber); a card's
    direction lives in its text, not in green.
  - Small labels use `--text-secondary`: `--text-muted` measures 3.7–4.2:1 on
    these surfaces, under AA for text that size.
  - Sparkline bars take a unitless `--v` (0–1) instead of inline `height:%`.
  - Award rows and the sparkline axis follow the original season-recap
    styles: roomier rows, a glowing category label, tighter winner type and a
    fluid stat column with tabular figures.
  - The vocabulary covers a whole page, not just an article: bylines, a
    masthead fact block, labelled dividers, section metadata, chip and
    numbered lists, badge variants, rank badges, meters, dense ruled rows,
    inline key/value facts, chart frames with legends, compact numeric
    tables, callout icons and asides, galleries, and the post index, nav and
    footer. One card shape (`.ct-card`) and one small label (`.ct-label`)
    serve all of them.
  - Rank badges use a sanctioned off-palette standard rank scale, quarantined
    in the one `editorial.css` rank-scale block and guarded by the colour
    sweep. The corrupted rank map stays on theme tokens; step 5 uses
    `--text-secondary` instead of the spec's `--text-muted` because the latter
    is below AA on these surfaces.
  - Fixes bugs the downstream copies carried: `.ct-cols` never going
    multi-column, empty sparkline bars never rendering as empty, the global
    `footer` rule drawing a divider inside every quote attribution, and a
    long handle in an entity card overflowing a phone screen.
  - `docs/CDN_CONSUMPTION.md` covers the `style-src-attr` a strict CSP
    needs for the inline `--v` / `--ct-*` custom properties.
  - Spec 1.4: Browser Compatibility lists `color-mix()`.
  - Demo: `examples/editorial.html`, which `tests/data/editorial.test.js`
    requires to exercise every class the module defines.
- **`--font-mono`** token. `components.css` has referenced it since 0.2.x but
  it was never declared, so `.event-bar`, `.logo-banner` and `.clock-widget`
  text fell back to Courier New; they now get the declared monospace stack.


- **`fitTitle(title, available, opts)`** — new export from `./micro-gfx`. Fits a
  card title between the rails: shrinks from 44px to a 28px floor so the whole
  title survives, then clips on a word boundary with an ellipsis only when the
  floor is still too narrow. Fullwidth code points (CJK, kana, Hangul) cost a
  full em; Latin costs the 0.6 monospace advance.
- **CSS exports describe themselves in the agent surface.** Every `type: "css"`
  entry in `dist/manifest.json` now carries `classes`, `modifiers` and `knobs`
  (name → default); `./editorial` reports 86 classes, 15 modifiers and 48 knobs
  where it previously reported its path and nothing else. `dist/llms.txt`
  carries a dense one-line summary per sheet and points at the manifest for the
  full inventory. Both blind agents in this release's docs validation reported
  the gap independently: given only the machine surface, neither could answer a
  single question about the vocabulary.
- **Lipsync example** (`examples/lipsync.html`) — the envelope maths (`rms`,
  `smoothRms`, `mouthTarget`, `approach`) driving a mouth, on a synthetic source
  by default with an opt-in microphone. Nothing is recorded: each frame is read
  and dropped, and the capture is released when you switch away.
- **`npm run audit:provenance`** — release gate E4 as a script. It greps the
  shipped files *and* the published GitHub release notes, and fails loudly
  rather than reporting clean when it cannot see a surface.

### Changed

- **Build toolchain majors** (dev-only; consumers unaffected): `cssnano` 8 → 9,
  `postcss-cli` 11 → 12, `postcss-import` 16 → 17. All three now require Node
  22 to *build* — cssnano 9 specifically `^22.22.3 || ^24.15.0 || >=26`. CI
  already builds on 22; `engines` stays `>=18` because it constrains consumers,
  who never run the build. `dist/theme.min.css` output is equivalent: the only
  differences are `calc(var(--z-modal) - 1)` minifying as
  `calc(-1 + var(--z-modal))`, and the `.ratio-*` custom properties keeping a
  `calc()` wrapper.
- **`npm test` works on a fresh clone.** `pretest` now also runs
  `manifest:generate`; `documented-defaults.test.js` imports
  `dist/manifest.json`, which only `prepublishOnly` used to create, so a
  contributor's first `npm test` died before running a single test.
  CONTRIBUTING.md's Node prerequisite goes from 14 to the 22.22.3 the build
  toolchain actually needs.
- **CI actions**: `actions/setup-node` v6 → v7.0.0 and
  `gitleaks/gitleaks-action` v2 → v3.0.0. The gitleaks bump is a fix, not
  housekeeping — v2 ran on the Node 20 Actions runtime, which GitHub removed on
  2026-09-16. Both remain SHA-pinned.

### Fixed

- **An interrupted decode no longer leaves text unreadable.** `DecryptReveal`'s
  `stop()`, `cleanup(id)` and `destroy()` now write the final text before
  cancelling, and `decodeText()`'s returned cleanup does the same for a live
  animation. **This is a behaviour change on a public API**: the old doc comment
  promised the opposite ("does not restore the final text"). A heading decoding
  in a tab the visitor switched away from used to stay frozen on scrambled
  glyphs — directly against spec Core Tenet 2, "the final state must be
  readable" — and the consuming site papered over it with a re-run on
  `visibilitychange`. That workaround can now be deleted.
  - The record was also retired on a `duration + 50` timeout while the interval
    writes its final text on the 21st tick, at `21 × floor(duration/20)`. For
    every duration over 1000ms that lands *after* the deletion, so a `stop()` in
    that window found an empty map, settled nothing, then killed the live
    interval. Retirement now happens in the branch that writes the text.
- **Long card titles are fitted instead of overrunning the frame.** `MicroGfx`
  drew the title at a fixed 44px from a fixed origin, so anything past ~41
  characters ran through the right rail and off the canvas — every og:image for
  a long post. Titles at or under that length render byte-identically; longer
  ones now shrink, and ellipsise only if 28px is still too narrow.
- **The agent surface published truncated knob defaults.** The `var()` fallback
  pattern stopped at the first `)`, so `--ct-tone` reached consumers as
  `var(--accent`, `--glass` as `rgba(20, 12, 40, 0.6`, and a `var()` nested
  inside a fallback was swallowed whole — which hid `--ct-cols`, the
  column-count knob, entirely. An `@import` target was also published as a
  class, so the root export claimed a class named `css`.
- **Editorial, from the browser pass and the external review** (all on classes
  that ship first in this release, so no published markup changes):
  `.ct-badge.ct-rank` now outranks the badge default, which was painting every
  rank badge with an accent border and no fill; `.ct-card.is-muted` mutes by
  tone rather than `opacity`, which composited its own labels down to 2.9:1;
  badge ink on a raised card lightens to clear AA at 4.50:1 exactly; the
  masthead reserves a column for its fact block instead of overlapping any
  title longer than the demo's; `.ct-rows` reflows below 560px instead of
  collapsing its title column to an ellipsis; `.ct-section-meta` wraps on a
  phone instead of being `display: none`, which removed it from the
  accessibility tree too; the chart scanline clears under
  `prefers-reduced-motion` like the callout's always did; `.ct-divider` carries
  `aria-hidden`; `.ct-detail` and `.ct-chart-cap` zero the inherited paragraph
  margin, which added 16px of dead space to every card built from the
  reference; `.ct-list.is-grid` and `.ct-gallery` read their own `--ct-chip-min`
  and `--ct-thumb-min` instead of inheriting `--ct-grid-min` from a card grid
  they sit inside; `<ul class="ct-rows">`, `.ct-grid` and `.ct-badges` reset the
  theme's list indent and marker, so the documented list markup works as
  documented; and the rank ink mixes go through `--corrupted-white` rather than
  the `white` keyword, which no colour guard could see.

### Fixed (review follow-ups)

- **A second `decode()` on the same element now supersedes the first.** Settling
  on `cleanup()` fixed a freeze but opened a worse case: with both animations
  registered, retiring the loser wrote its stale final text over the winner's.
- **`fitTitle()` never returns text wider than the rail it was given.** One
  fullwidth glyph at the 28px floor plus the ellipsis is 44.8px, so a narrow rail
  had no room for either — and the truncation path forced the glyph through
  anyway. It now returns the ellipsis alone.
- **The lipsync demo releases a microphone stream that arrives late.** Choosing
  "Synthetic speech" while the permission prompt is open used to leave the
  resolved stream live and silently switch the page back to microphone input.
  Source changes now carry a generation, and a stale resolution stops its tracks.
- **That demo also honours a reduced-motion preference turned on after load**,
  rather than only at first paint.
- **Copying the install command twice within two seconds** no longer leaves the
  checkmark stuck: the second call used to capture `fa-check` as the icon to
  restore.
- **`describeStylesheet()` no longer reads quoted attribute values as selectors** —
  `[data-label=".secret"]` was publishing a class called `secret` — and a paren
  inside a quoted fallback no longer truncates it, so `var(--x, "a)b")` keeps
  its string.
- **The lipsync demo releases a microphone that resolves after `pagehide`.**
  Invalidating pending requests on a source change left the page-exit path out:
  a stream arriving after the visitor left was installed on a hidden or cached
  document. Every release now invalidates what is in flight.
- **`audit:provenance` checks every published release**, not the newest twenty;
  the two that needed rewriting were the oldest.

### Removed

- **The Celeste widget and its proxy are gone**, along with the portfolio-site
  container setup they belonged to: `src/lib/celeste-widget.js`,
  `src/lib/celeste-proxy.js`, `scripts/celeste-proxy-server.js`, `Dockerfile`,
  `docker-entrypoint.sh` and `examples/.env.example` (which configured nothing
  else). The `dev:proxy` script and README's widget section went with them —
  that section pointed at a `celeste_widget_pack/` directory which has not
  existed for some time. 1,794 lines out.

  None of it was ever in `exports`, so no `import` can break: with an `exports`
  map declared, Node refuses deep paths that aren't listed. **The one reachable
  surface was the CDN** — `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/celeste-widget.js`
  returned 200 and will 404 from 0.3.4 on. Pinned versions are immutable, so
  `@0.3.3` keeps serving it. Nothing on whykusanagi.xyz or
  corrupted.whykusanagi.xyz referenced it (checked before removal — the
  portfolio has its own Celeste implementation and loads only
  `dist/theme.min.css` from this package).

  Why remove rather than export it: a browser chat widget for one site's AI
  agent is not part of a corruption-aesthetic theme. It carried credentials
  handling, a backend proxy and a Docker runtime into a package whose job is
  CSS and animation primitives.

### Security

- **The published tarball no longer carries the portfolio site's container setup.**
  `package.json`'s `files` whitelist named `Dockerfile` and `docker-entrypoint.sh`
  explicitly, so every release up to 0.3.3 shipped them. Both describe
  whykusanagi.xyz rather than this package, and their `ENTRYPOINT` runs `scripts/`
  files the tarball excludes — so a consumer's copy could never build or run. No
  credentials were exposed (both read them from the environment), but the layout
  and service names of an unrelated project were.
- **`tests/data/package-contents.test.js` now asserts what ships**: no `*.sh`
  anywhere, nothing at the tarball root but documentation and manifests, and no
  `tests/`, `scripts/` or `docs/planning/`. Nothing previously checked the
  tarball's contents, which is why the two files rode along for four releases.
- **`scripts/static-server.js` binds `127.0.0.1` by default** instead of `0.0.0.0`.
  The dev server has no authentication and serves the repository root, so the old
  default exposed the working tree — including any untracked `.env` — to everyone
  on the same network. Set `HOST=0.0.0.0` to opt back in.
- **The same server's traversal guard is no longer a prefix test.** `startsWith(ROOT_DIR)`
  without a trailing separator admits a sibling directory that shares the prefix
  (`<root>-secrets/`). Replaced with a resolved-path check, exported as
  `isInsideRoot()` and covered by tests.
- **GitHub Actions hardening.** `checks.yml` and `gitleaks.yml` now set
  `persist-credentials: false` (neither pushes), and `dependabot-automerge.yml`
  declares `permissions: {}` at the workflow level with write scopes on the one
  job that merges.
- **`index.html`'s copy button swaps an icon class** instead of saving and
  restoring `innerHTML`.
- **`package-lock.json` is now committed, and CI installs with `npm ci`.** It was
  gitignored, so every CI run re-resolved the eight dependency ranges from
  scratch — a transitive release moved the build's Node floor once with nothing
  in this repo changing. It also left the security scanner with no dependency
  tree to read at all: it could see eight caret ranges where the resolved graph
  has 203 packages, so transitive vulnerabilities were invisible repository-wide.
  The lockfile is still absent from the tarball — npm never publishes one, and it
  would not affect consumers in any case, since this package has no runtime
  dependencies. Its version is asserted against `package.json` by
  `tests/data/version-consistency.test.js`, in both places lockfileVersion 3
  records it.
- **`npm run build` produced one of the eight artifacts the CDN serves.** It
  emitted `theme.min.css` alone. The three rollup globals came from `build:umd`,
  a script that existed but was wired into nothing; `nikke-utilities.css` came
  from an unscripted `postcss` invocation; and `corrupted-text.global.js` was
  maintained by hand and had drifted from its source — it predated the
  `typeof document !== 'undefined'` guard and still used CommonJS `exports.`.
  Caught while publishing: `@0.3.3` serves all eight, so moving `@latest` would
  have 404'd five paths for every no-build consumer. `build` now produces the
  full set, `corrupted-text.global.js` is generated from source by
  `scripts/build-globals.js`, and `tests/data/package-contents.test.js` fails if
  `dist/` is missing any of them. Three of the five reconstructed files hash
  byte-identically to `@0.3.3`.
- **Two high-severity advisories were waiting behind that blind spot**, found by
  `npm audit` within a minute of the lockfile existing: `fast-uri` 3.1.2 (eight
  advisories — host confusion, SSRF, authority injection) via `ajv`, and
  `brace-expansion` 5.0.7 via `eslint` → `minimatch`. Both are transitive
  devDependencies, so neither ever reached a consumer, and both took a patch
  bump inside the existing ranges — `package.json` is unchanged. `npm audit` now
  reports zero.

### Subresource Integrity

SHA-384 hashes for the CDN artifacts at `@0.3.4`, as served by
`cdn.whykusanagi.xyz` and `cdn.nikkers.cc`. Regenerate with
`npm run generate-sri`.

| File | Integrity |
|------|-----------|
| `dist/clipboard-helpers.global.js` | `sha384-UuSlpAWcN5KD5lAax35jyrpHK8Napkyph12QjqPdUgtDoUOiw9fnluFSSTih2f3M` |
| `dist/corrupted-text.global.js` | `sha384-bXckiUuAkcNxO6ME8+HGze7OfgazJk5p7AoYOUqp0a3ycZZmvxPGCy6vgcx1EA94` |
| `dist/manifest.json` | `sha384-IuGRhuhnGlp4/5tx/xjpFjXuDOgUON/zMpOITNHIeqG3yWh33XSARBVnxc9/nv42` |
| `dist/nikke-utilities.css` | `sha384-7Oftp6ruWTxn3PbIvsY9Mkjl2uoLUd4WpboYEmsOkE75w09A6BoKoatSGkbEer0G` |
| `dist/theme.min.css` | `sha384-n6QGagDxyf0NChCNdoh2/bkFwThczp5UH8oY6nY4cudJDTAVbfkm2DZe4YvBy7Cy` |
| `dist/timer-registry.global.js` | `sha384-IiU5Z1bTQXBlf9+GN1QAGf9iYAZAJk/LPo2wDktaxKEqZ6H507QZ+EKe9TUzGh+G` |
| `dist/toast.global.js` | `sha384-E6pgdAS3p1sh+1jLBw3pUw07jUbpNPFFHo0o+D/CWY7yqSDB7T51x/Zr2dTJmpI4` |

`dist/llms.txt` carries no hash: nothing loads it with a `<script>` or `<link>`.

## [0.3.3] - 2026-08-25

> One new component and one correction that runs deeper than it looks: the
> palette rules the spec has stated since v1.1 now have a guard that can
> actually enforce them. Additive — no export removed or renamed.

### Added

- **Spec Pattern 6: Ambient Mark Decay** — non-textual geometric marks, each
  decaying on its own clock, composited over content the theme does not own.
  `CorruptedFlares` is its reference implementation. Spec is now at 1.3.
- **`corrupted-flares`** — a library of 25 short geometric flare loops
  (sparkles, rings, reticles, bursts) plus a 5×5 showcase board. The primary
  surface is `CorruptedFlares.draw(ctx, name, t, opts)` and its frame-locked
  twin `drawAt(ctx, name, clock, opts)`: single flares composited onto a canvas
  you own, painting no background and restoring the context, so they drop
  straight onto video, artwork or a transparent OBS layer.
  - Colour comes from each cell's **own** corruption age — violet at the
    corruption event, magenta mid-decay, white once settled — reusing Pattern
    4's exact ramp. Colour is a state signal (Core Tenet 4), not a hue cycle.
  - `loops` (default 3) gives the readable endpoint Core Tenet 2 requires:
    after N cycles a cell freezes white and the rAF loop stops, so a settled
    board costs nothing. `loops: Infinity` restores the decorative variant.
  - `plate: false` makes the board fully transparent and compositable.
  - `toPNG({ scale })` repaints at the target resolution and returns a
    `Promise<Blob>` with alpha preserved, without disturbing the live canvas.
  - `settle()` / `restart()` / `isSettled` / `isRunning` are public. Reduced
    motion paints the settled end state rather than a random frame.
  - The spec's 100ms flicker floor is enforced inside `snap()` from the
    effective loop duration, rather than left to whoever picks the options.
- **Surface tokens** — `--surface`, `--surface-elevated` and `--checker` join
  `--bg` and `--bg-secondary` as one four-step dark ramp, declared in
  `variables.css` and mirrored in `colors.json` under `surfaces`. Eleven
  one-off darks existed across demo pages, which is why panels never matched.
  `toast.css` already referenced `--surface-elevated`, a token that did not
  exist.
- **`elementalColors`** is now first class in `colors.json` (schemaVersion
  1.1) and documented in the spec: the five NIKKE element hexes are a
  published compatibility surface, and they are game data, never corruption
  state.
- **`tests/data/color-sweep.test.js`** + `npm run audit:colors` — a repo-wide
  colour guard over every `src/` and `examples/` source. It reads `rgb()` and
  `rgba()` as well as hex, and element hexes are legal only in the files that
  own the element system, so theme chrome borrowing game data now fails the
  build. `palette-compliance.test.js` only ever checked the JSON plus six
  named files, which is how everything below shipped.
- **`RELEASE_DEMOS`** in `scripts/sync-nav.js`, enforced by
  `tests/data/nav-sync.test.js` — the demos the nav must surface for the
  current release. Bump it each release instead of appending forever.

### Changed

- **Status chrome no longer borrows element or Tailwind hexes.** `.badge`,
  `.alert`, `.progress-bar`, `.api-method`, `.text-highlight` and the demo
  status pills mapped to a parallel Tailwind palette — `.badge.error` was
  literally the fire element, `.badge.success` was wind. All remapped:
  success → green (system), warning → magenta2 (corrupting), error → red
  (alarm), info → violet, GET → cyan (accent).
- **Cyan is no longer settled text in the examples.** The 0.3.2 correction
  swept `src/` but not `examples/`; `scroll-decode` rendered decoded output in
  cyan and `glitch-stagger-grid` settled cells in it. Both settle white now.
- **Navigation restructured.** The Examples menu had grown to 29 entries
  because every release appended and nothing was removed. It is now Effects
  and Stream & Video, each capped with a "Browse all →" into the gallery.
- **Navbar chrome is isolated from page styles.** The bar lives inside `<body>`
  on every demo, so a page's `font-family`, `display: grid` or body padding
  reached it — 10 of 40 pages rendered the nav in Courier New, and some
  centred it mid-page. Each leak is re-declared on `nav.navbar`.
- `TacticalTerrainMap`, `NeuralDeserializer`, `SpectrumTerminal`,
  `TitleDecoder` and `initCountdown` had off-palette warning oranges, a blue
  RGB-split channel and a grey text default; all mapped onto the palette.
- `gearNotch` gave way to `dataStrip` in the flare set — barcode ticks with
  deterministic dropouts. The gear read as mechanical/steampunk rather than
  data corruption.

### Fixed

- The `--glass` fallback in `components.css` had drifted off the token it
  stands in for, so a page loading `components.css` without `variables.css`
  got a different purple.
- `examples/card.html` status pills coloured themselves with
  `--color-success` / `--color-warning`, which are defined nowhere in the
  package — they rendered with no colour at all.

### Subresource Integrity

SHA-384 hashes for the CDN artifacts, verified against what
`cdn.whykusanagi.xyz` and `cdn.nikkers.cc` actually serve at `@0.3.3`.

| File | Integrity |
|------|-----------|
| `dist/clipboard-helpers.global.js` | `sha384-UuSlpAWcN5KD5lAax35jyrpHK8Napkyph12QjqPdUgtDoUOiw9fnluFSSTih2f3M` |
| `dist/corrupted-text.global.js` | `sha384-bqSoNlkNdxHXdCQK9u5r1T0AdxckV/Dme1PbZiIUenfYiUtkDKBeoQEG1Lrs2HY6` |
| `dist/manifest.json` | `sha384-vsxvBJClXOusq1PXmpwQFDngXFc7uMeSpFlOGmLQ5SH/O19G1PTrs6L8NFRQvI70` |
| `dist/nikke-utilities.css` | `sha384-dxF1Y2qQTqxNRq1OIO+kiY6OzW4XORs5xEqDnywJYmnRSssdhb/2Sx2ijTxhja/G` |
| `dist/theme.min.css` | `sha384-04q9N4dM+0xRBPkMGZYUR1OEIBS0j3gc0fFj1XRSmQqNTgNmv7bJg+0PazCmcNX1` |
| `dist/timer-registry.global.js` | `sha384-IiU5Z1bTQXBlf9+GN1QAGf9iYAZAJk/LPo2wDktaxKEqZ6H507QZ+EKe9TUzGh+G` |
| `dist/toast.global.js` | `sha384-E6pgdAS3p1sh+1jLBw3pUw07jUbpNPFFHo0o+D/CWY7yqSDB7T51x/Zr2dTJmpI4` |

```html
<link rel="stylesheet"
      href="https://cdn.nikkers.cc/corrupted-theme/@0.3.3/dist/theme.min.css"
      integrity="sha384-04q9N4dM+0xRBPkMGZYUR1OEIBS0j3gc0fFj1XRSmQqNTgNmv7bJg+0PazCmcNX1"
      crossorigin="anonymous">
```

## [0.3.2] - 2026-07-27

> Six new components for data and generative visuals, plus the palette
> correction the spec has called for since v1.1. Additive: no export was
> removed or renamed, and no existing caller's output changes.

### Added

- **`corrupted-globe`** — orthographic globe with animated great-circle arcs.
  Canvas 2D, zero dependencies, no map data: the sphere is a graticule rather
  than a coastline. Arcs slerp between lat/lon pairs and lift off the surface
  in 3D so limb occlusion stays correct as they cross the edge.
- **`corrupted-graph`** — node-and-edge graph with an in-package force layout
  (spring/repulsion integrator, no d3). Nodes render as katakana glyphs stable
  per node id, edges sag like cables, and selecting a node lights its edges as
  glowing cables. `layout: 'bipartite'` gives fixed two-column placement.
  Renders to canvas and builds no HTML — node metadata reaches you through
  `onSelect`, so untrusted graph data cannot become markup.
- **`micro-gfx`** — seeded generative instrument graphics, implementing
  `CORRUPTED_THEME_SPEC.md` **Pattern 5: Static Material Degradation**.
  Composes labelled instrument modules into card/banner/poster/portrait/square
  frames across five layout archetypes, then degrades the surface with warp,
  erode and grain SVG filters. Every filter seeds from the composition seed,
  so the same seed regenerates byte-identical artwork. `polarity: 'paper'`
  inverts the field while keeping magenta and violet carrying structure.
- **`audio-spectrum`** — the first genuinely audio-driven visual in the
  package: a real `AnalyserNode` rather than a `Math.sin` stand-in. `.levels`
  exposes bass/mid/treble/rms for driving other components.
- **`canvas-seek`** — frame-deterministic canvas rendering. `seekAnimations`
  frame-locks CSS animations; this is the canvas equivalent, deriving
  randomness from (seed, frame, key) so any frame renders byte-identically in
  isolation. Also `createDissolve`: the reveal → hold → dissolve envelope,
  where settled glyphs re-corrupt and fade back out.
- **`lipsync`** — RMS → smoothing → clamped 0..1 amplitude envelope. Pure
  functions, no DOM or Web Audio; drives any audio-reactive property.
  Algorithm derived from [aituber-onair](https://github.com/shinshin86/aituber-onair) (MIT).
- **`corruptTextSemantic`** now honours its `context` argument, which it has
  ignored since v0.2.0. Six contexts (`loading`, `processing`, `analyzing`,
  `corrupting`, `watching`, `connecting`) bias substitutions toward related
  glyphs. `SEMANTIC_CONTEXTS` is exported.

### Changed: palette

`CORRUPTED_THEME_SPEC.md` has specified white-as-stable since v1.1
(2026-01-15), but the change only ever reached the palette table. This release
applies it across the library and restructures the palette into two tiers:

- **Theme colours — magenta, violet, white.** These are the aesthetic and they
  encode corruption state. Settled, decoded and revealed text is white;
  corruption is magenta and violet.
- **Accents — cyan and red.** Highlights and legibility, not state signals.
  Red still suits alarm because it reads that way, but is no longer *reserved*
  for it.
- `src/data/colors.json` gains `white` and `black`, declares first-class
  `themeColors` and `accents` arrays, and corrects `semanticUse` (`decoded`
  was `cyan`, `accent` was `magenta`). **Accent colours no longer carry any
  semantic role.**
- Cyan is deliberately retained where it is genuinely an accent: RGB-split
  channels (it pairs with `#ff0000` in chromatic aberration), glass borders and
  glows, the opt-in `.corrupted-ghost-cyan` / `.glass-container-cyan` variants,
  and structural grid chrome.

**Migration:** none required. Components that took a `color` option still do;
only the *defaults* moved. Pass `color: '#00ffff'` to keep the previous look.
`corruptTextSemantic` with `context: 'default'` (or any unrecognised context)
produces output byte-identical to before — enforced by test.

### Spec

- `CORRUPTED_THEME_SPEC.md` → **1.2**: adds **Pattern 5: Static Material
  Degradation**, the first non-temporal corruption pattern; splits the palette
  into theme colours and accents; and corrects Patterns 3 and 4, core tenet 2
  and the SFW phrase guidance, which had contradicted the palette table.

### Security

- SHA-pinned the remaining GitHub Actions (`actions/checkout`,
  `actions/setup-node`). CodeQL's `actions/unpinned-tag` query only flags
  third-party actions, so these sat on mutable tags unflagged.
- `micro-gfx` builds SVG as a DOM tree — `createElementNS` for elements,
  `textContent` for every caller string. No markup is concatenated, so caller
  text cannot become elements or event handlers, and no external references
  are emitted so the PNG canvas cannot taint.
- `corrupted-graph` caps nodes and edges, validates every edge endpoint before
  render, and truncates over-cap input with a counted warning rather than
  silently.
- `audio-spectrum` never calls `getUserMedia`; obtaining a `MediaStream`
  remains the caller's explicit decision.
- Release gate re-verified: 0 open code-scanning, Dependabot and
  secret-scanning alerts.


## [0.3.1] - 2026-07-10

> Adds nine advanced animation-block classes, completing the advanced-blocks set. Everything is additive; every block defaults to `nsfw: false` (`lewdMode`/`includeLewd` are deprecated aliases that warn).

### Added: advanced animation blocks

- **9 new classes** re-exported from `./animation-blocks` (single import surface): `FloatingCardStack`, `ImageGallerySlideshow`, `DataVisualizationDashboard`, `SegmentedProgressBar`, `ModuleLoadingList`, `TacticalTerrainMap`, `OminousTemple`, `CorruptedTextOverlay`, and `CharacterFlowParticles`.
- `CharacterFlowParticles` targets any character element via the `target` option (element or selector for character-edge detection), with `scaleWrapper` for scaled layouts and canvas sizing from the passed `container`.
- New example page `examples/anime-blocks-advanced.html`: a Run/Stop selector that demos each of the nine classes live (most are full-viewport effects), reporting each one's resolved `nsfw` value.

### Changed

- All classes that carry NSFW phrase pools source phrases from the `corruption-phrases` library behind `nsfw: false` (default). `CorruptedTextOverlay` additionally drops suggestive kanji from its default glyph set (override via `kanjiSymbols`) and exposes `intensity` (with `lewdIntensity` as a deprecated alias) for particle count.
- The machine-readable agent surface (`dist/manifest.json` + `dist/llms.txt`) now enumerates every `animation-blocks` class — the generator follows the re-export barrels — including per-class constructor options for the newly-added components.

### Security

- Hardened every `innerHTML` write in the HTML-building classes with the repo's audited `escapeHtml` sanitizer (consumer-supplied text is now escaped), satisfying the `no-unsanitized` CI rule.
- **`CountdownWidget`**: the `eventName` used to build the config-fetch URL is now validated against a strict allowlist (`^[A-Za-z0-9_-]+$`) before the request, preventing path traversal and request forgery. **Behavior note:** event names containing `.`, `/`, or other characters now throw — use hyphen/underscore slugs.
- Resolved all open code-scanning findings: file-system races in build-time scripts (no runtime/shipped impact) and pinned CI actions to commit SHAs. No open CodeQL, Dependabot, or secret-scanning alerts remain.

### Subresource Integrity (SRI)

For pinned CDN `<link>` / `<script>` tags. Regenerate with `npm run generate-sri`.

| Artifact | `integrity` |
|---|---|
| `dist/theme.min.css` | `sha384-09dUKj6tRy5MnkBu0SKlxr9OrybBI7f7YMjySOnY4t1yBHZ377Mwb1NMDktEv6Xd` |
| `dist/toast.global.js` | `sha384-E6pgdAS3p1sh+1jLBw3pUw07jUbpNPFFHo0o+D/CWY7yqSDB7T51x/Zr2dTJmpI4` |
| `dist/clipboard-helpers.global.js` | `sha384-UuSlpAWcN5KD5lAax35jyrpHK8Napkyph12QjqPdUgtDoUOiw9fnluFSSTih2f3M` |
| `dist/timer-registry.global.js` | `sha384-IiU5Z1bTQXBlf9+GN1QAGf9iYAZAJk/LPo2wDktaxKEqZ6H507QZ+EKe9TUzGh+G` |
| `dist/corrupted-text.global.js` | `sha384-bqSoNlkNdxHXdCQK9u5r1T0AdxckV/Dme1PbZiIUenfYiUtkDKBeoQEG1Lrs2HY6` |
| `dist/nikke-utilities.css` | `sha384-dxF1Y2qQTqxNRq1OIO+kiY6OzW4XORs5xEqDnywJYmnRSssdhb/2Sx2ijTxhja/G` |
| `dist/manifest.json` | `sha384-zBD+jqDIYPK7ek2ZqErj8cknZMWEehStPv5VpRGA0JvodcOsyd7+ifItG8VFUbXc` |

## [0.3.0] - 2026-07-09

> Adds a large set of animation, overlay, and transition components, plus orchestration helpers modeled on anime.js v4 APIs (zero dependencies) and a machine-readable agent surface. Everything is additive. `lewdMode` becomes a deprecated alias for `nsfw` and logs a console.warn.

### Added: new components

- **Stream overlay suite:** `./chromatic-pulse` (ChromaticPulse), `./binary-particles` (BinaryParticles: continuous or beat-synced), `./glitch-title-card` (GlitchTitleCard intro/outro), `./terminal-takeover` (TerminalTakeover), `./stream-ticker` (StreamTicker) + `./stream-overlays-css`. Every component has a live rAF mode AND a deterministic `renderFrame(frameIdx, fps)` + `seed` mode for video export.
- **`./corrupted-mandala`** (CorruptedMandala + `./corrupted-mandala-css`): procedural SVG sacred-geometry background: rotating phrase rings, phase-staggered star pulses, mandorla halo, ornamental frame.
- **Canvas transitions:** `./abyssal-cables` (AbyssalCableSystem), `./geometric-morpher`, `./neural-deserializer`, `./spectrum-terminal`.
- **Animation blocks:** 17 new classes re-exported from `./animation-blocks` (TypingTextReveal, CircularDotsIndicator, RectangularWipe, ChromaticAberrationGlitch, RotatingDiamond, GridOverlay, WaveformOscilloscope, ParticleGrid, HeartPulse, ShatterGrid, WaveRipple, SpiralVortex, CircularProgress, RadialBurst, DataStream, HexagonGrid, CorruptionWave) + **12 composite transitions** via the `./transitions` barrel (GlitchCascade, RadialGlitch, GridCorruption, TerminalMatrix, WaveDecode, DiamondMorph, AffectionBurst, CombatShatter, ParticleCascade, SystemBoot, DataTransfer, DiagnosticScan).
- **`./terminal-vocab`**: terminal-UI vocabulary + charset generators (generateHex/Katakana/Hiragana, corruption blocks, CODE_BLOCKS/TERMINAL_* pools). Every pool split SFW/NSFW; getters take `nsfw = false`.

### Added: anime.js-derived components (design reference only, zero dependencies)

- **`./scroll-decode`** (ScrollDecode): text decodes entering the viewport: once, re-arming on exit, or scrubbed by scroll position (`progress: true`).
- **`./corrupted-timeline`** (CorruptedTimeline): scene orchestrator with absolute / `'+=N'` completion-driven / label offsets; drives every package animation contract. Built for OBS scene sequences.
- **`./glitch-stagger-grid`** (GlitchStaggerGrid): spec **Pattern 4: Staggered Grid Corruption** (new canonical pattern): ripple from center/index/[x,y], purple → magenta → cyan ramp, ≤4s settle, ≤12 concurrent, reduced-motion fallback.
- **`./corruption-easings`**: EASINGS.{glitchSnap, decayEase, terminalStep} + STAGGER ripple helpers; mirrored as additive `--ease-*` CSS tokens in variables.css.

### Added: deterministic render-to-video

- `seededRandom(seed)` (mulberry32) in `./random-utils`; `seekAnimations(root, t)` in `./time-utils` (preserves authored `animation-delay` stagger; idempotent). Recipe: `docs/RENDER_TO_VIDEO.md`.

### Added: agent surface & tooling

- `npm run manifest:generate` emits `dist/manifest.json` (all 60 exports with JSDoc-parsed option schemas + `@composes` hints) and `dist/llms.txt` (dense LLM surface): published on the CDN so any LLM session builds on-brand from one fetch. Auto-refreshes the reference table in `docs/COMPONENTS_REFERENCE.md`.
- Browser-global builds `dist/toast.global.js` (`window.Toast`) and `dist/clipboard-helpers.global.js` (`window.ClipboardHelpers`) for no-build CDN consumers (SRI hashes in the 0.2.1 section table).
- Dependabot (weekly, grouped, capped) + auto-merge workflow for green patch/minor updates; dev static-server now sends `Cache-Control: no-cache`.

### Changed

- **NSFW option canonicalized**: `lewdMode` → `nsfw` everywhere (deprecated alias accepted with a one-time console.warn). NeuralDeserializer defaults to `nsfw: false`: pass `nsfw: true` explicitly for 18+ vocabularies.
- TypingTextReveal: phrase pools sourced from the `corruption-phrases` library; DOM built via `textContent` (XSS-safe).
- Persona strings exposed as options across all components (`labelTop`/`labelBottom`, `logoText`/`logoSrc`, `title`/`messages`; the terminal prompt defaults to `system@abyss:~$`).

### Internal

- Spec: CORRUPTED_THEME_SPEC.md gains Pattern 4 (Staggered Grid Corruption).
- Test suite 166 → 207 (node --test; mock-timer scheduler tests, SFW-pool purity guards, determinism assertions).
- devDependencies: rollup 4.62, postcss 8.5.16, cssnano 8.

### SRI hashes for CDN dist objects (published 2026-07-09)

Pin `@0.3.0` (never `@latest`) in production and add the matching `integrity` attribute:

| File | SRI `integrity` |
|---|---|
| `dist/theme.min.css` | `sha384-09dUKj6tRy5MnkBu0SKlxr9OrybBI7f7YMjySOnY4t1yBHZ377Mwb1NMDktEv6Xd` |
| `dist/corrupted-text.global.js` | `sha384-bqSoNlkNdxHXdCQK9u5r1T0AdxckV/Dme1PbZiIUenfYiUtkDKBeoQEG1Lrs2HY6` |
| `dist/toast.global.js` | `sha384-E6pgdAS3p1sh+1jLBw3pUw07jUbpNPFFHo0o+D/CWY7yqSDB7T51x/Zr2dTJmpI4` |
| `dist/clipboard-helpers.global.js` | `sha384-UuSlpAWcN5KD5lAax35jyrpHK8Napkyph12QjqPdUgtDoUOiw9fnluFSSTih2f3M` |
| `dist/timer-registry.global.js` | `sha384-KEG+XQpvQzne1xE9Rdr1iTWHikjW6G0pcfqvwOTst1Ufn78lgbbzGhy9k5cERDCU` |
| `dist/nikke-utilities.css` | `sha384-dxF1Y2qQTqxNRq1OIO+kiY6OzW4XORs5xEqDnywJYmnRSssdhb/2Sx2ijTxhja/G` |
| `dist/manifest.json` | `sha384-/56zbAVRIvLxZMNIC4jJ53s++ugCUXfoejgB8A7SLRRfEvp55Ekwe7DBfrrOKpHF` |

`dist/manifest.json` and `dist/llms.txt` (the agent surface) plus the full `src/{css,lib,core,data}` ES-module tree are published per-version and at `@latest`. SRI applies to version-pinned URLs only — `@latest` content changes by design.

---

## [0.2.1] - 2026-05-25

> **Bundle-fix + hardening patch.** Restores foundational class styling (`.card`, `.btn`, `.glass-container*`, etc.) on CDN consumers, fixes a silent browser-compat regression in five JS modules, and addresses CodeQL findings in shipped sources. No source API changes — drop-in replacement for 0.2.0.

### Fixed

- **`dist/theme.min.css` now bundles all partials.** 0.2.0 shipped a build that preserved `@import './variables.css'` etc. verbatim, so CDN consumers of `dist/theme.min.css` got an effectively empty stylesheet (all of `glassmorphism`, `components`, `utilities`, `typography`, `extensions` 404'd). Added `postcss-import` to the postcss pipeline so dist is a real single-file bundle (3.9 kB → 79.5 kB). Symptom: `.card` lost its glassmorphism on `@latest` even though the source CSS was unchanged.
- **`toast.css` and `seamless-background.css` are now reachable from the main bundle.** They shipped in 0.2.0 only as deep-import endpoints; anyone using `<div class="corrupted-toast">` or `.seamless-bg-host` after loading the main stylesheet got unstyled markup. Both are now `@import`ed by `src/css/theme.css`.
- **JSON imports replaced with codegen ES modules.** Five JS modules used `import x from '../data/foo.json' with { type: 'json' }`, which only parses in Chromium 123+. Safari and Firefox raised SyntaxError on `<script type="module">` loads. Affected: `corruption-charsets.js`, `corruption-phrases.js`, `typing-animation.js`, `corruption-loading.js`, `character-corruption.js`. The canonical JSON in `src/data/` stays the source of truth; a build step (`scripts/inline-data.js`, wired via `prebuild`/`pretest`/`prepublishOnly`) emits sibling `*.data.js` modules that re-export the parsed JSON via plain `export default`. Cross-language consumers (Go CLI, etc.) continue to read the JSON files unchanged.

### Added

- `npm run data:generate` — regenerates `src/data/*.data.js` from canonical JSON. Runs automatically before `build`, `test`, and `publish`.
- `prepublishOnly` script — guarantees codegen + build + tests pass before any `npm publish` attempt.

### Security

- **`celeste-widget.js` session IDs now use `crypto.randomUUID()`** instead of `Math.random().toString(36)`. The session ID isn't an auth token (backend validates credentials server-side), but the upgrade removes a predictable-token surface and silences the `js/insecure-randomness` CodeQL warning. Backward-compatible: callers see the same string-typed `sessionId` field.
- **Example pages hardened.** `examples/components/websocket-manager.html` now builds log entries with `textContent` instead of `innerHTML` so incoming WebSocket frames can't inject markup. `examples/components/png-export.html` pins its CDN-loaded `html2canvas` with an SRI `integrity` hash, matching the guidance in `docs/CDN_CONSUMPTION.md`. Both close CodeQL findings (`js/xss-through-dom`, `js/functionality-from-untrusted-source`).

### CDN dist objects added post-release (2026-05-31 / 2026-07-02)

Browser-global (IIFE) builds published to `@0.2.1/dist/` (+ `@latest`) for no-build
CDN consumers. Toast styles are already included in `theme.min.css` (`theme.css`
@imports `toast.css` since this release) — no extra stylesheet link needed.

| File | Exposes | SRI `integrity` |
|---|---|---|
| `dist/toast.global.js` | `window.Toast` → `{ Toast: { show, success, error, info } }` | `sha384-E6pgdAS3p1sh+1jLBw3pUw07jUbpNPFFHo0o+D/CWY7yqSDB7T51x/Zr2dTJmpI4` |
| `dist/clipboard-helpers.global.js` | `window.ClipboardHelpers` → `{ copyWithFeedback }` | `sha384-UuSlpAWcN5KD5lAax35jyrpHK8Napkyph12QjqPdUgtDoUOiw9fnluFSSTih2f3M` |
| `dist/corrupted-text.global.js` | `window.CorruptedText` + `.corrupted-multilang` auto-scan | `sha384-bqSoNlkNdxHXdCQK9u5r1T0AdxckV/Dme1PbZiIUenfYiUtkDKBeoQEG1Lrs2HY6` |
| `dist/nikke-utilities.css` | nikke utility classes (second `<link>`, not bundled in theme.min.css) | `sha384-dxF1Y2qQTqxNRq1OIO+kiY6OzW4XORs5xEqDnywJYmnRSssdhb/2Sx2ijTxhja/G` |

### Internal

- Added `postcss-import@^16.1.1` to devDependencies.
- `src/data/charsets.data.js`, `colors.data.js`, `phrases.data.js` are committed generated artifacts; do not hand-edit (header comment notes this).
- CI workflow (`.github/workflows/checks.yml`) now declares least-privilege `permissions: contents: read`.
- Enabled GitHub secret scanning, secret-scanning push protection, Dependabot security updates, and CodeQL default setup (JS/TS + GitHub Actions). One CodeQL finding (`js/tainted-format-string` in `countdown-widget.js`) dismissed as false-positive — JS template literals aren't printf-style format strings.

---

## [0.2.0] - 2026-05-18

> **Significant release.** Reframes corrupted-theme as a durable foundation. Canonical JSON source of truth, CDN distribution, 14 new base components, and a `.container` redesign that is a breaking change.

### Added — New base components (sub-project #6)

**Widgets (7 classes):**
- **`Toast`** — singleton notification helper (`Toast.show/success/error/info`); replaces the inline toast in components.js with a standalone module and export.
- **`WebSocketManager`** — auto-reconnect (exponential backoff capped at 30 s), event-ID dedup, visibility-aware pause/resume, ACK support.
- **`ClockWidget`** — cycling multi-timezone clock using `Intl.DateTimeFormat` for DST correctness.
- **`Lightbox`** — extracted from `gallery.js` as a standalone export; `gallery.js` re-exports for backward compat.
- **`EventBar`** — scrolling event-ticker banner with configurable speed and pause-on-hover.
- **`LogoBanner`** — animated logo/title banner with corruption flicker on mount.
- **`NsfwReveal`** — age-gate overlay (session-persistent opt-in) wrapping any content block.

**Core utilities (5 modules):**
- **`random-utils`** — `randomPick`, `randomInt`, `randomFloat`, `randomVariance`, `shuffle`, `randomSample`.
- **`time-utils`** — `formatTime24h`/`12h`, `formatDate`, `formatDateTime`, `timeAgo`, `formatDuration`.
- **`clipboard-helpers`** — `copyWithFeedback(button, text, options)` with visual confirmation.
- **`url-state`** — `serializeFormToParams`, `applyParamsToForm`, `buildShareUrl`.
- **`PngExport`** — `exportElementAsPng()` with **optional** `html2canvas` peer dep (base install stays dep-free).

**CSS:**
- **`.scrollbar-corrupted`** utility (Firefox + WebKit).
- **`seamless-background.css`** — multi-layer parallax tiled background scoped to `.seamless-bg-host`.
- **`glassmorphism.css`** — merged dark/subtle/gradient variants with cyan/magenta/purple modifier classes and `@supports backdrop-filter` fallback.

**Infrastructure:**
- UMD/global build: `dist/timer-registry.global.js` (consumable from IIFE contexts without a bundler).
- `TimerManager` API merged additively into existing `timer-registry.js`.

### Added — Corruption animation components (sub-project #2)

- **`CorruptionCharsets`** — named registry backed by `src/data/charsets.json` (standard/soft/intense/all computed sets).
- **`DecryptReveal`** — fixed-length decryption animation (`@whykusanagi/corrupted-theme/decrypt-reveal`). Renamed from CorruptionManager during 0.2.0 development to distinguish from TypingAnimation's streaming-typed pattern. Provides `.decode(element, finalText, opts)` for the chaos-buffer → resolved-text effect.
- **`PhraseCycle`** — discrete phrase-state cycling (`@whykusanagi/corrupted-theme/phrase-cycle`). Replaces the entire element's text with phrase A, then phrase B, etc., at a fixed interval, then settles on `finalText`. Optional `loop: true` cycles forever. Use for loading screens, boot sequences, and "decrypting" preambles. Recovers the `.flicker` pattern that was dropped from `CorruptionManager` during the `DecryptReveal` rename (PR #23); completes the 3-way distinction: TypingAnimation (streaming/typed) | DecryptReveal (fixed-length char scramble) | PhraseCycle (discrete phrase cycling).
- **`CRTEffects`** — CRT post-processing layer (scanlines, chromatic aberration, flicker, screen shake, RGB split).
- **`animation-blocks`** — 10 classes: `TitleDecoder`, `ProgressBar`, `ScanlineSweep`, `TerminalBoot`, `GlitchPulse`, `ASCIIBorder`, `SystemDiagnostic`, `LoadingBarMulti`, `DataTransmission`, `TerminalPrompt`.
- **`corrupted-particles-background`** — auto-injector for behind-blur particles with DPR=1 performance mode.
- Kanji charset (deep-corruption variant) added to the charset registry.

### Added — Canonical data layer (sub-project #1)

- Canonical JSON source of truth: `src/data/{phrases,charsets,colors}.json` with AJV schemas.
- Context-aware phrase API: `getPhraseByContext(word, nsfw)` with 6 pools (data/system/status/void/memory/glitch).
- Romaji–kanji pairing convention in phrase library.
- Cross-language contract docs for celeste-cli (Go `go:embed` consumption).
- `npm run validate-data` — AJV schema validation available in CI.

### Added — CDN distribution (sub-project #3)

- Same-origin loads from `cdn.whykusanagi.xyz` AND `cdn.nikkers.cc` (both bound to shared R2 bucket).
- Floating `@latest` route via Cloudflare Worker with KV version pointer.
- `npm run publish-cdn` — uploads `dist/` + `src/data/` to R2, bumps KV pointer.
- `npm run generate-sri` — SRI hash generation for consumer hardening.
- `docs/CDN_CONSUMPTION.md` — same-origin rule, pinned vs `@latest` modes, CSP guidance.

### Added — Live site and security headers (shipped on main post-0.1.9)

- **Live example site** — `examples/` deployed to Cloudflare Workers Static Assets at [corrupted.whykusanagi.xyz](https://corrupted.whykusanagi.xyz/). Auto-deploys on every merge to `main`.
- **Worker security-response headers** (`worker/index.js` + `wrangler.jsonc`) — HSTS, CSP, X-Frame-Options DENY, X-Content-Type-Options, Referrer-Policy, Permissions-Policy on all live-site responses.
- **`SECURITY.md`** — threat model, vulnerability reporting address, hardening controls, CDN Distribution Threat Model section.

### Changed

- **NSFW option canonicalized to `nsfw`** across all components. `includeLewd` (corrupted-particles) and `lewdMode` (animation-blocks) are deprecated aliases with a one-time `console.warn`; scheduled for removal in 0.3.x.
- Internal data harmonization: `corrupted-particles.js`, `corruption-loading.js`, `character-corruption.js`, `typing-animation.js` now consume `src/data/*.json` instead of inline arrays.
- `Lightbox` extracted from `gallery.js` as a standalone export; `gallery.js` re-exports it for backward compat.

### Breaking

- **`.container` redesigned.** Default is now structural-only (max-width + horizontal center). Opinionated layouts (`grid-2col`, `grid-3col`, `transparent`, `with-bg`, `fullscreen`, `centered`) are opt-in via modifier classes. See [`docs/MIGRATION_CONTAINER_0.2.0.md`](docs/MIGRATION_CONTAINER_0.2.0.md) for a migration guide. Pre-1.0 status permits this without a major version bump; pin to `^0.1.9` if you cannot migrate yet.

### Security

- `npm audit` clean (0 vulnerabilities).
- Dependencies refreshed to current minor/patch (`cssnano` ^7.1.2 → ^7.1.9, `postcss` ^8.4.0 → ^8.5.14).

### Documentation

- New: `docs/MIGRATION_CONTAINER_0.2.0.md`
- New: `docs/CROSS_LANGUAGE_CONTRACT.md` (Go consumers via `go:embed`)
- New: `docs/CDN_CONSUMPTION.md`
- Updated: `docs/COMPONENTS_REFERENCE.md` (28+ entries for new modules)
- Updated: `docs/governance/VERSION_MANAGEMENT.md` (CDN publish step in release checklist)

### First optional peer dependency

- `html2canvas` is an optional peer dep for `png-export`. Base install remains dep-free; install only if you use PNG export.

### SRI Hashes for CDN consumers

For consumers loading 0.2.0 from `cdn.whykusanagi.xyz` / `cdn.nikkers.cc` with `integrity="..."` for production hardening:

```
dist/theme.min.css
  integrity="sha384-yVLRYDitu5uQvdKPs8s6MuPdAY2xyxl8nxoJC6G6+LzbMVsBo3d8+dKpIIae8eSq"

dist/timer-registry.global.js
  integrity="sha384-KEG+XQpvQzne1xE9Rdr1iTWHikjW6G0pcfqvwOTst1Ufn78lgbbzGhy9k5cERDCU"
```

Regenerate at any time via `npm run generate-sri`.

---

## [0.1.9] - 2026-04-19

### Changed
- **Deduplicate `CorruptedText`** - `src/core/corrupted-text.js` was an orphaned, better-documented copy of `src/lib/corrupted-text.js` (not exported by `package.json`, but still shipped). Promoted the documented version into `src/lib/corrupted-text.js` and removed the duplicate. Fixes #7.
- **TypingAnimation buffer redesign** - `src/core/typing-animation.js` now shows a continuous, always-on buffer phrase to the right of the revealed text (flickering every 100ms on an independent timer) instead of the previous probabilistic 8%-per-tick flash. Added `duration`, `loop`, `loopDelay`, `bufferEnabled`, and `bufferFlickerSpeed` options. Default `typingSpeed` lowered from 40 → 12 chars/sec for readability in no-network demo contexts. `glitchChance` deprecated as a no-op (emits a one-time `console.warn` with migration note). All existing method signatures (`start`, `stop`, `restart`, `settle`) unchanged; new public `destroy()` added for full teardown. Refs #9.
- **Consolidated NSFW examples** - `examples/advanced/nsfw-corruption.html` removed; its scope is now a checkbox toggle at the top of `examples/basic/typing-animation.html` (resets per page-load, no localStorage — explicit per-visit opt-in per the corrupted-theme content-rating policy).
- **Updated example pages** - `examples/basic/typing-animation.html` migrated to the new TypingAnimation API (dropped `glitchChance`, added `loop: true, loopDelay: 2000` so demos auto-restart). Removed the now-nonfunctional "Corruption" slider.

### Added
- **CI workflow** (`.github/workflows/checks.yml`) - First automated checks for the repo: `npm run build`, `node --check` on every JS file, `dist/theme.min.css` validation, `package.json` `exports` resolution check.

### Removed
- `src/core/corrupted-text.js` (duplicate file; behavior preserved at `src/lib/corrupted-text.js`)
- `src/css/theme.css` `.container` rule - The unused hero-grid layout (display: grid, 1fr 1fr, min-height: 100vh) that collided with every example page's single-column layout. No page in the repo used the hero behavior; removing the rule fixes 8 previously-broken example pages with zero regression. Closes #9.
- `examples/advanced/nsfw-corruption.html` - Consolidated into the toggle on `examples/basic/typing-animation.html` (see Changed above).
- `docs/ROADMAP.md`, `docs/FUTURE_WORK.md` - Orphaned CelesteCLI documents that referenced Go packages, AWS Bedrock, Vertex AI, etc. — entirely irrelevant to this CSS+JS theme package. Also dropped `docs/ROADMAP.md` from `package.json` `files` so future publishes won't ship it.

### Deprecated
- **`TypingAnimation` option `glitchChance`** - Ignored with a one-time `console.warn`. Behavior is now governed by `bufferEnabled: true` (default). Pass `bufferEnabled: false` for a clean typewriter with no buffer.

### Documentation
- `README.md`: updated script tag to point at `src/lib/corrupted-text.js`; removed `nsfw-corruption.html` from the file-tree listing; cross-reference now points at the typing-animation toggle.
- `examples/basic/corrupted-text.html`: updated script tag and inline reference.
- `CLAUDE.md` "Current Version" updated from stale 0.1.4 → 0.1.9.
- `docs/governance/VERSION_REFERENCES.md` "One-Command Version Bump" template restructured as forward-looking (NEW=0.1.10 OLD=0.1.9) so future sed runs leave the template intact.

---

## [0.1.7] - 2026-02-07

### Security
- **XSS hardening in celeste-widget.js** - `addMessage()` now uses `textContent` via safe DOM construction instead of `innerHTML` interpolation
- **HTML injection fix in countdown-widget.js** - `config.popup.message` now rendered with `textContent` instead of `innerHTML`
- **XSS hardening in components.js** - `showToast()` rebuilt with safe DOM methods (`createElement`/`textContent`) instead of `innerHTML` template

### Added
- **Lifecycle utilities** - New `TimerRegistry` and `EventTracker` classes (`src/core/`) for consistent timer/listener cleanup across all components
- **Modal JS** - `ModalManager` with open/close, overlay click-to-close, Escape key, body scroll lock, and `modal:open`/`modal:close` custom events
- **Dropdown JS** - `DropdownManager` with toggle behavior and click-outside-to-close
- **Tab JS** - `TabManager` with panel switching via `data-ct-target` attributes
- **Collapse auto-init** - Existing `toggleCollapse()` wired to `data-ct-toggle="collapse"` data attributes
- **Carousel component** - New `src/lib/carousel.js` with autoplay, prev/next controls, dot indicators, touch/swipe, keyboard navigation, and pause on hover. CSS added to `components.css`
- **Unified auto-init** - All interactive components auto-initialize via `data-ct-*` attributes on DOMContentLoaded
- **`destroyComponents()`** - Tears down all component managers (modal, dropdown, tab, toast) at once
- **`destroyAllAutoCorruption()`** - Stops all active character corruption intervals
- **Multi-gallery example** - `examples/basic/multi-gallery.html` demonstrates two independent galleries
- **Interactive components example** - `examples/interactive-components.html` demonstrates Modal, Dropdown, Tabs, Collapse, Accordion, Carousel, and Toast
- **`"./carousel"` package export** - Carousel available via `@whykusanagi/corrupted-theme/carousel`

### Fixed
- **Memory leak: celeste-widget.js** - Added `destroy()` method, tracked all event listeners, popstate handler now calls `updateContext()` instead of re-initializing
- **Memory leak: gallery.js** - Refactored from singleton to `Gallery` class with per-instance `EventTracker` and `TimerRegistry`. Each instance gets a unique lightbox. `destroy()` removes all listeners and DOM
- **Memory leak: corruption-loading.js** - All `setTimeout`/`setInterval` calls tracked; added `cancelLoading()` to stop mid-animation
- **Memory leak: corrupted-text.js** - Tracked `_startDelayId`, `_animateTimeoutId`, `_corruptTimeoutId`; added `destroy()` method
- **Memory leak: components.js** - Toast auto-dismiss timeout stored on element, cleared on early dismiss; added `destroy()` to `ToastManager`
- **Memory leak: character-corruption.js** - Replaced unreliable `dataset` string storage with `WeakMap` for interval ID tracking
- **Memory leak: countdown-widget.js** - Popup `setTimeout` calls tracked in state, cleared in `destroyCountdown()`

### Changed
- **Dev dependency updates** - Updated `cssnano` ^6 to ^7, `postcss-cli` ^10 to ^11
- **Node.js engine requirement** - Bumped minimum from >=14.0.0 to >=18.0.0
- **Gallery multi-instance** - `initGallery()` now returns a `Gallery` instance; backward-compatible `destroyGallery()` still works for default instance
- **COMPONENTS_REFERENCE.md** - Updated Interactive Components section with `data-ct-*` usage, added Carousel and Lifecycle Management sections

---

## [0.1.6] - 2026-01-16

### Changed
- **Package Cleanup** - Removed internal documentation from NPM package
  - Created `docs/planning/` directory for internal planning documents
  - Moved `COMPONENT_INTEGRATION_PLAN.md` to `docs/planning/`
  - Moved `CONTENT_CLASSIFICATION_NORMALIZATION.md` to `docs/planning/`
  - Moved `TERMINOLOGY_CLARIFICATION.md` to `docs/planning/`
  - Updated `.npmignore` to exclude `docs/planning/` directory
  - Added `CORRUPTED_THEME_SPEC.md` and `CORRUPTION_BUFFER_IMPLEMENTATIONS.md` to `.npmignore`
  - No functional changes - purely package cleanup
  - **Note:** v0.1.5 contained internal planning docs and should not be used. Please upgrade to 0.1.6.

---

## [0.1.5] - 2026-01-15

### Fixed
- **Corruption Example Styling** - Aligned all three corruption examples with theme.css design system
  - examples/basic/corrupted-text.html - Now uses CSS variables and glassmorphism
  - examples/basic/typing-animation.html - Consistent button and component styling
  - examples/advanced/nsfw-corruption.html - Proper navbar and design system integration
- **Documentation Links** - Fixed broken markdown links across all 12 HTML example files
  - Updated "Docs" navigation to point to showcase-complete.html instead of .md files
  - Ensures all documentation is accessible in browser

### Changed
- **Corruption Examples** - Replaced custom inline styles with theme.css design system
  - Now uses CSS variables (--accent, --bg, --glass, --spacing-*, etc.)
  - Added proper navbar component matching other examples
  - Applied consistent .example-group sections with glassmorphism
  - Added Font Awesome icons throughout
  - All corruption functionality and interactivity preserved

---

## [0.1.4] - 2025-12-15

### Fixed
- **Navigation Consistency** - Moved index.html to root, fixed all navigation paths
- **Asset Loading** - Corrected CSS and documentation paths for root-level index

### Added
- **Complete Corruption Phrase Library** - Added 67 official phrases to character-corruption.js
  - 30 technical phrases (6 categories: loading, processing, analyzing, corrupting, watching, void)
  - 30 personality phrases (English, Japanese, Romaji)
  - `getRandomPhrase()` helper function
- **Animation Utilities Showcase** - Added comprehensive examples for all 21+ animation classes
- **VERSION_REFERENCES.md** - Complete version tracking documentation for future releases

### Changed
- **npm Package** - Excluded 7 internal docs from npm release (IMPLEMENTATION_VALIDATION, FUTURE_WORK, CAPABILITIES, PERSONALITY, ROUTING, LLM_PROVIDERS, CLI_IMPLEMENTATION)
- **Documentation** - Extended CORRUPTION_PHRASES.md with Celeste demon/succubus personality phrases

### Documentation
- Added 33 governance, brand, component, and platform documentation files
- All version references updated consistently across project

---

## [0.1.3] - 2025-12-15

### Added

#### Character-Level Corruption System (`src/lib/character-corruption.js`)
**NEW: CLI Brand Parity** - Matches Celeste CLI's translation-failure aesthetic

- `corruptTextJapanese(text, intensity)` - Character-level Japanese mixing
  - Mixes Japanese characters INTO English (e.g., "USAGE ANALYTICS" → "US使AGE ANア統LYTICS")
  - Semantic character selection (Katakana 50%, Kanji 25%, Hiragana 10%, insertions 15%)
  - Intensity constants: `INTENSITY.MINIMAL` (15%), `INTENSITY.LOW` (25%), `INTENSITY.MEDIUM` (35%), `INTENSITY.HIGH` (45%)
  - Maximum 45% intensity for accessibility (WCAG AA compliance)
- `corruptTextSemantic(text, context, intensity)` - Context-aware corruption (future enhancement)
- `initAutoCorruption()` - Auto-corrupt elements with `.auto-corrupt` class
- `createCorruptedElement(text, options)` - Programmatically create corrupted elements
- `stopAutoCorruption(element)`, `restartAutoCorruption(element)` - Control helpers

**Use Cases:**
- Dashboard titles and headers (recommended: 35% intensity)
- Section labels and navigation
- UI text matching CLI branding
- Randomizes on interval to show dynamic corruption

#### Bootstrap-Equivalent Components (680+ lines added to `components.css`)
**GOAL: 1:1 Bootstrap Parity** - Build sites without writing custom CSS

**Accordion/Collapse:**
- `.accordion`, `.accordion-item` - Collapsible panels with glassmorphism
- `.accordion-header`, `.accordion-body` - Header/content areas
- `.collapse`, `.collapse.show` - Standalone collapsible utility
- Auto +/− indicators on active state

**Toast Notifications:**
- `.toast-container` - Fixed position container (bottom-right)
- `.toast` with variants: `.success`, `.warning`, `.error`, `.info`
- `.toast-header`, `.toast-body`, `.toast-close` - Toast structure
- Slide-in/slide-out animations (300ms)
- Auto-dismiss support
- JavaScript API for programmatic toasts

**Button Groups:**
- `.btn-group` - Horizontal button clusters (no gaps, merged borders)
- `.btn-group-vertical` - Vertical button stacks
- `.btn-toolbar` - Toolbar layout with proper spacing
- `.btn.active` state for grouped buttons

**Input Groups:**
- `.input-group` - Combined input + button/text addons
- `.input-group-text` - Prepend/append text labels
- `.input-group-prepend`, `.input-group-append` - Positioning helpers
- Seamless border merging with glassmorphism

**Form Enhancements:**
- `.form-check`, `.form-check-input`, `.form-check-label` - Custom checkboxes/radios
  - Styled with accent gradient on :checked
  - ✓ checkmark and ● radio indicators
- `.form-switch`, `.form-switch-input`, `.form-switch-label` - Toggle switches
  - Animated slide transition (150ms)
  - Accent gradient when active
- `.form-range` - Custom range slider with accent styling
- `.form-select` - Styled select dropdown with custom arrow
- `.form-floating` - Material Design-style floating labels
- `.form-file`, `.form-file-label` - Custom file upload button

**Utility Classes:**
- `.btn-close` - Standardized close button (× symbol)
- `.visually-hidden` - Screen reader only content (WCAG)
- `.text-truncate` - Overflow ellipsis
- `.ratio`, `.ratio-1x1`, `.ratio-4x3`, `.ratio-16x9`, `.ratio-21x9` - Aspect ratio containers

#### Component JavaScript Helpers (`src/lib/components.js`)
Interactive functionality for new components:

- `initAccordions()` - Auto-initialize all accordions (click to toggle)
- `toggleCollapse(element)`, `showCollapse(element)`, `hideCollapse(element)` - Collapse controls
- `showToast(options)` - Display toast notifications programmatically
- `toast.success(message, title, duration)` - Convenience method
- `toast.warning(message, title, duration)` - Convenience method
- `toast.error(message, title, duration)` - Convenience method
- `toast.info(message, title, duration)` - Convenience method
- `toast.dismiss(toastEl, callback)`, `toast.dismissAll()` - Dismissal methods
- Auto-initialization on DOMContentLoaded

#### Package Exports
```javascript
'@whykusanagi/corrupted-theme/character-corruption'  // character-corruption.js
'@whykusanagi/corrupted-theme/components-js'         // components.js
```

### Changed

**Component Coverage:** Now 95%+ Bootstrap parity (up from 62%)
- 40+ existing components (v0.1.2)
- 25+ new components added (v0.1.3)
- **Total: 65+ components** - True 1:1 Bootstrap equivalent

**Philosophy:** "Build sites without writing custom CSS"
- All common UI patterns available as classes
- No need for bespoke styles in most cases
- Matches Bootstrap's utility-first approach

### Documentation

#### Branding Standards Integration
- Character-level corruption matches `docs/brand/TRANSLATION_FAILURE_AESTHETIC.md`
- Implements CLI's `CorruptTextJapanese()` function in JavaScript
- Dual corruption systems:
  - **`corrupted-text.js`** (existing) - Multilingual cycling for loading animations
  - **`character-corruption.js`** (new) - Character-level mixing for UI text
- Non-breaking: Both systems coexist for different use cases

#### Usage Guidelines
- Corruption intensity levels documented (15%, 25%, 35%, 45%)
- Anti-patterns explicitly banned (leet speak, over-corruption, word replacement)
- Accessibility compliance maintained (WCAG AA contrast, max 45% intensity)
- Responsive considerations for new form components

### Performance

- Form components use CSS-only where possible (no JS required)
- Accordion animations use `max-height` transitions (GPU-accelerated)
- Toast system reuses single container (no DOM thrashing)
- Auto-corruption uses `requestAnimationFrame` for smooth updates

### Browser Support

- All new components tested in Chrome 90+, Firefox 88+, Safari 14+
- Custom form controls use `appearance: none` with fallbacks
- Range slider styled for both WebKit and Firefox
- Aspect ratio containers use modern `aspect-ratio` property with padding fallback

---

## [0.1.2] - 2025-11-26

### Added

#### Extension Components (`src/css/extensions.css`)
Production-tested components from whykusanagi.xyz, now part of the core package:

- **Gallery System**
  - `.gallery-container` - Responsive grid layout with variants (compact, large)
  - `.gallery-item` - Image cards with aspect ratio options (square, portrait, landscape)
  - `.filter-bar` and `.filter-btn` - Category filtering with animated transitions
  - `gallery.js` - JavaScript module for filtering, lightbox, and NSFW handling

- **Lightbox Component**
  - `.lightbox` - Fullscreen image viewer overlay
  - `.lightbox-image`, `.lightbox-close`, `.lightbox-prev`, `.lightbox-next`
  - `.lightbox-caption`, `.lightbox-counter`
  - Keyboard navigation (Arrow keys, Escape)
  - Touch gesture support for mobile

- **NSFW Content Blur**
  - `.nsfw-content` - Click-to-reveal blur overlay
  - Custom warning text via `data-warning` attribute
  - `.revealed` state for toggling visibility
  - Auto-reveal in lightbox mode

- **Social Links List**
  - `.social-links-container` - Link-in-bio layout
  - `.profile-avatar` - Circular avatar with glow (sm, default, lg sizes)
  - `.profile-name`, `.profile-bio` - Profile text components
  - `.link-list`, `.link-item` - Styled link buttons
  - Platform-specific hover colors (twitter, instagram, youtube, github, discord, twitch)

- **Countdown Widget**
  - `.countdown-container`, `.shape-container` - Event countdown layout
  - Shape variants: diamond, circle, heart, star, hexagon, octagon
  - `.countdown-box`, `.countdown-timer` - Timer display
  - `.countdown-popup` - Animated popup messages
  - `.countdown-character`, `.countdown-overlay-wrapper` - Image support
  - `countdown-widget.js` - JavaScript module with JSON config support

#### New JavaScript Modules (`src/lib/`)
- `gallery.js` - Gallery system with filtering, lightbox, and NSFW handling
- `countdown-widget.js` - Countdown widget with JSON configuration

#### New Package Exports
```javascript
'@whykusanagi/corrupted-theme/extensions' // extensions.css
'@whykusanagi/corrupted-theme/gallery'    // gallery.js
'@whykusanagi/corrupted-theme/countdown'  // countdown-widget.js
```

#### Example Pages
- `examples/extensions-showcase.html` - Interactive demo for all extension components
- `examples/index.html` - Central landing hub for the design system with categorized navigation
- `examples/assets/celeste-avatar.png` - Local avatar image for demos

#### Design System Architecture
- **Central Landing Hub** (`examples/index.html`)
  - Hero section with quick install instructions
  - Categorized cards linking to Core Components, Extensions, Glass Components, API Docs, Nikke, Animations
  - Quick links for common component pages
  - Professional Netflix/Meta-level information architecture

- **Global Navigation System**
  - Consistent navigation bar across all 9 example pages
  - Home, Components (dropdown), Extensions (dropdown), Examples (dropdown), Docs links
  - Section anchors in dropdowns for quick navigation
  - Proper active state highlighting

### Fixed

#### Chrome White Background Flash
- **Added:** `background-color: var(--bg)` to both `html` and `body` in `typography.css`
- **Why:** Chrome browsers showed white flash before CSS variables loaded
- **Impact:** Consistent dark background across all browsers immediately on load

#### Navigation Consistency
- **Updated:** All 9 example pages now have identical global navigation
- **Why:** Some pages (button.html, card.html, form.html, layout.html) had minimal "Back" links only
- **Impact:** Users can navigate the entire design system from any page

#### Dead Links Fixed
- **Fixed:** "Customization" links pointed to non-existent `CUSTOMIZATION.md`
- **Changed to:** `COMPONENTS_REFERENCE.md#customization`
- **Fixed:** Backgrounds section link added to Components dropdown

#### Image Hotlinking
- **Removed:** All Unsplash hotlinks (9 instances)
- **Replaced with:** Local `assets/celeste-avatar.png` and `placehold.co` placeholders
- **Why:** External hotlinks may break, cause CORS issues, or violate terms
- **Impact:** All demo images load reliably in any environment

### Changed

#### Documentation Updates
- **README.md** - Added "Extension Components" section with usage examples
- **COMPONENTS_REFERENCE.md** - Added full documentation for all extension components
- Updated table of contents in both files

#### CSS Architecture
- `theme.css` now imports `extensions.css` automatically
- Cleaned up duplicate NSFW styles (now in extensions.css only)
- Added explicit background color to `html` element for faster paint

#### Example Page Updates
- All example pages updated with consistent global navigation
- `showcase-complete.html` - Added `id="backgrounds"` anchor and dropdown link
- `index.html` - Transformed into design system landing hub
- Layouts page added to Examples dropdown across all pages

### Files Added
- `src/css/extensions.css`
- `src/lib/gallery.js`
- `src/lib/countdown-widget.js`
- `examples/extensions-showcase.html`
- `examples/assets/celeste-avatar.png`

---

## [0.1.1] - 2025-11-26

### Fixed

#### Navbar Z-Index Issue
- **Changed:** `--z-navbar` from `500` to `1000` in `variables.css`
- **Why:** Navbar was appearing behind content when using video backgrounds with `.app-shell` structure
- **Impact:** Navbar now always renders above all content layers

#### Navbar Styles Not Available with Modular Imports
- **Moved:** All navbar styles (`nav.navbar`, `.navbar-content`, `.navbar-logo`, `.navbar-links`) from `theme.css` to `components.css`
- **Why:** When using modular imports (as documented), navbar styles were missing because they only existed in `theme.css`
- **Impact:** Navbar now works correctly with both single-file and modular import methods

### Changed

#### Documentation Improvements
- **Added:** "Video Backgrounds with Navigation" section to README
  - Proper navbar placement outside `.app-shell` for z-index stacking
  - Complete z-index hierarchy table with all tokens
  - HTML structure example for video backgrounds with navigation

- **Added:** "HTML Import Methods" section to README
  - Method 1: Single file import (recommended)
  - Method 2: Modular imports with correct dependency order
  - CSS `@import` syntax examples
  - HTML `<link>` tag syntax examples
  - Explanation of why import order matters

#### CSS Architecture
- Navbar responsive styles consolidated in `components.css`
- Removed duplicate navbar styles from `theme.css`
- Z-index values now use CSS custom properties consistently (`var(--z-negative)`, `var(--z-background)`, etc.)

### Files Modified
- `src/css/variables.css` - Z-index value change
- `src/css/components.css` - Added navbar base styles and responsive styles
- `src/css/theme.css` - Removed navbar styles (now imported via components.css)
- `README.md` - Enhanced documentation

---

## [0.1.0] - 2025-11-23

### Added

#### CSS Modular Architecture
- `src/css/variables.css` - Foundation with 50+ CSS custom properties
  - Color system (accent, background, text, glass, borders, gradients)
  - Spacing scale (6 levels from 4px to 48px)
  - Border radius scale (5 levels)
  - Transition timing (fast, normal, slow)
  - Z-index layering system
  - Font variables and typography scale
  - Shadow system

- `src/css/typography.css` - Complete font hierarchy
  - Heading styles (h1-h6) with responsive sizing
  - Body text and paragraph styles
  - Links with hover effects
  - Code blocks and pre-formatted text
  - Blockquotes and emphasis styles
  - Text utilities (text colors, sizing, weights)
  - Line clamping utilities
  - Responsive breakpoints (1200px, 1024px, 768px)

- `src/css/glassmorphism.css` - Frosted glass effects
  - `.glass` and `.glass-container` components
  - `.frosted-card` with complete styling
  - Backdrop-filter blur effects
  - Opacity variants (30%-80%)
  - Glass shadows with accent colors
  - Specialized glass components (glass-btn, glass-navbar, glass-modal, glass-overlay)
  - Blur utility classes (blur-sm through blur-2xl)

- `src/css/animations.css` - Motion and animation system
  - Keyframe animations (fadeIn, slideIn, slideInLeft/Right, scaleIn, glitchShift, pulse, breathe, float, shimmer)
  - Animation utility classes with duration/delay options
  - Fast, normal, and slow animation variants
  - `prefers-reduced-motion` support for accessibility
  - Hover lift effects (.lift, .lift-sm, .lift-lg)
  - Animation-specific cursor utilities

- `src/css/components.css` - Pre-styled UI components
  - Button system (.btn) with variants:
    - Secondary, ghost, sm, lg, block, disabled
    - Icon support with proper spacing
  - Card system (.card) with sizes (sm, lg)
  - Badge system (.badge) with semantic colors
  - Form elements (input, textarea, select) with focus states
  - Navigation components (navbar with active states)
  - Alert boxes with semantic colors (success, warning, error, info)
  - Link styling with animated underlines
  - Tag and badge components
  - Code block styling
  - Divider component

- `src/css/utilities.css` - Utility-first classes
  - Spacing utilities (margin, padding - all 6 scale levels)
  - Display utilities (block, flex, grid, hidden)
  - Text utilities (alignment, sizing, weight, color, casing)
  - Sizing utilities (width, height, max-width, container sizes)
  - Position utilities (relative, absolute, fixed, sticky, inset)
  - Border utilities (all sides, colors)
  - Responsive utilities with mobile breakpoint (768px)
  - Opacity and background utilities
  - Overflow and text-clipping utilities

- `src/css/theme.css` - Master stylesheet
  - Imports all module files in order
  - Responsive grid system (.grid, .grid-2, .grid-3, .grid-4)
  - Section and container layouts
  - Additional responsive components
  - Responsive breakpoints management

#### Package Configuration
- `package.json` - npm package metadata
  - Named entry point and conditional exports for modular imports
  - Build scripts for PostCSS minification
  - Project metadata (name, version, keywords, author)
  - Files array specifying what gets published

- `README.md` - Main package documentation
  - Feature highlights
  - Quick start for multiple installation methods
  - File structure explanation
  - CSS variable overview with examples
  - Component examples and usage
  - Browser support matrix
  - Accessibility notes
  - Links to detailed documentation

#### Documentation Suite

- `docs/COLOR_PALETTE.md` - Complete color system reference (570+ lines)
  - Primary accent colors with hex/RGB values
  - Background colors and semantics
  - Text colors with WCAG contrast ratios
  - Glass morphism colors with opacity
  - Border colors
  - Gradient definitions
  - Semantic colors (success, warning, error, info)
  - Color combination table with contrast data
  - Customization examples
  - Dark mode/light mode setup
  - Opacity levels guide
  - Hex color quick reference

- `docs/COMPONENTS.md` - Full component library (600+ lines)
  - Button component variations with examples
  - Card component with sizes and glass variants
  - Badge system with semantic colors
  - Form elements (input, textarea, select, labels)
  - Navigation navbar with active states
  - Typography examples (h1-h6, emphasis, colors)
  - Alert boxes with all semantic variants
  - Link component with animations
  - Code blocks and syntax highlighting
  - Glass effect variations
  - Grid layouts (2, 3, 4 column)
  - Animation examples (fade, slide, scale, glitch, float, pulse)
  - Accessibility notes for each component

- `docs/CUSTOMIZATION.md` - Extensive customization guide (700+ lines)
  - Quick customization examples (accent colors, backgrounds, text)
  - Spacing and border-radius customization
  - Transition speed adjustment
  - Complete theme overrides
  - Partial imports for tree-shaking
  - Custom component creation methods
  - Typography customization (fonts, sizes, line heights)
  - Shadow customization with depth levels
  - Glass effect customization (blur, opacity, variants)
  - Animation customization and disabling
  - Dark mode + light mode setup
  - Semantic color system
  - Variable inheritance patterns
  - Testing checklist for customizations

- `docs/INSTALLATION.md` - Installation and setup guide
  - Four installation methods (npm, CDN, local, git submodule)
  - Basic HTML setup with complete example
  - CSS preprocessing setup (PostCSS, SASS)
  - File structure reference
  - Partial import examples
  - Browser support matrix
  - Verification test file
  - Troubleshooting section
  - Framework integration (React, Vue, Next.js, Svelte)
  - Next steps and resource links

- `docs/ACCESSIBILITY.md` - WCAG compliance guide (800+ lines)
  - Color contrast ratios and WCAG levels
  - Keyboard navigation support
  - Focus indicator documentation
  - Motion and animation accessibility
  - Text readability standards
  - Color blindness support and testing
  - Semantic HTML best practices
  - ARIA attributes guide
  - Form accessibility
  - Component accessibility patterns
  - Testing checklist
  - Automated testing tools
  - Screen reader testing guidance
  - WCAG principles (POUR)
  - Learning resources and tools

- `docs/VARIABLES_REFERENCE.md` - Complete CSS variables reference
  - Color variables (accent, background, text, glass, borders, gradients)
  - Spacing scale documentation
  - Border radius scale
  - Transition timing variables
  - Z-index layering system
  - Shadow variables
  - Font variables
  - Creating custom variables
  - Variable inheritance patterns
  - Responsive variables example
  - Browser support for CSS variables
  - Performance notes
  - JavaScript API for accessing variables
  - Migration guide from hardcoded values

#### License & Metadata
- `LICENSE` - MIT license for open-source distribution
- `.gitignore` entry - Prevents theme folder pollution (corrupted-theme/ is in repo root .gitignore)

### Features

#### Design System Foundation
- **Complete Color System:** 50+ color values with WCAG AA/AAA contrast compliance
- **Spacing Scale:** Consistent 6-level spacing system (4px to 48px)
- **Typography:** Full font hierarchy with responsive sizing
- **Border Radius:** 5-level rounding scale for consistency
- **Shadows:** 4-level shadow system for depth
- **Z-Index:** Organized layering system (9 levels: -1 to 500)

#### Component Library
- **Buttons:** Multiple variants (primary, secondary, ghost) and sizes (sm, lg)
- **Cards:** Base card with size variants and glass effect
- **Forms:** Styled inputs, textareas, selects with focus states
- **Navigation:** Navbar with active link indicators
- **Alerts:** Semantic alert boxes (success, warning, error, info)
- **Badges:** Color-coded badges for tagging and labeling
- **Typography:** Complete heading and text styles

#### Effects & Animations
- **Glassmorphism:** Frosted glass effects with backdrop-filter blur
- **Animations:** 10+ keyframe animations with variants
- **Transitions:** Smooth state changes with timing utilities
- **Accessibility:** Respects prefers-reduced-motion for motion sensitivity

#### Utilities
- **Spacing:** Margin and padding utilities for all spacing levels
- **Sizing:** Width, height, and max-width utilities
- **Display:** Flex, grid, and display mode utilities
- **Typography:** Text color, size, weight, and alignment utilities
- **Positioning:** Relative, absolute, fixed, sticky utilities
- **Responsive:** Mobile-first responsive design (768px breakpoint)

#### Documentation
- **60+ documentation pages** covering every aspect of the theme
- **Code examples** for every component and utility
- **Installation guides** for multiple methods
- **Accessibility guide** with WCAG 2.1 AA compliance
- **Customization guide** for theme adaptation
- **Complete variable reference** for CSS custom properties
- **Color palette guide** with contrast ratios and WCAG levels

### Browser Support
- Chrome 76+
- Firefox 55+
- Safari 9.1+
- Edge 79+
- Opera 63+
- iOS Safari 10.3+
- Android Browser 62+

### Accessibility
- WCAG 2.1 Level AA compliant (exceeds in many areas)
- Color contrast ratios documented and tested
- Keyboard navigation support
- Screen reader compatible semantic HTML
- Animation prefers-reduced-motion support
- Clear focus indicators
- Semantic component structure

### Version Information
- **Package Name:** @whykusanagi/corrupted-theme
- **Version:** 0.1.0 (Initial Release)
- **License:** MIT
- **Status:** Stable for use, ready for feedback

---

## Versioning Strategy

This project follows [Semantic Versioning](https://semver.org/):

- **MAJOR** version for incompatible API changes
- **MINOR** version for backwards-compatible new features
- **PATCH** version for backwards-compatible bug fixes

### Pre-release Versions
- Alpha: `0.1.0-alpha.1` - Early development, expect breaking changes
- Beta: `0.1.0-beta.1` - Feature complete, testing phase
- Release Candidate: `0.1.0-rc.1` - Ready for release, final testing

---

## Future Releases

### Roadmap

**v0.2.0** (Planned)
- Extended component library (tables, modals, dropdowns, tooltips)
- Additional color palette presets (blue, green, monochrome)
- Storybook integration for interactive component showcase
- Performance optimizations

**v0.3.0** (Planned)
- Figma design system (components library)
- SCSS/SASS version for advanced customization
- CSS-in-JS library bindings
- Dark mode + light mode automatic theme switcher

**v1.0.0** (Planned)
- Official stable release
- Full API stability guarantee
- CDN distribution
- Complete migration guides

---

## Contributing

See CONTRIBUTING.md (coming soon) for guidelines on:
- Reporting bugs
- Requesting features
- Submitting pull requests
- Code style standards
- Testing requirements

---

## Support

- **GitHub Issues:** Report bugs and feature requests
- **Discussions:** Ask questions and share ideas
- **Documentation:** Check docs/ folder for detailed guides
- **Email:** Contact maintainers for support

---

**Last Updated:** 2025-11-23
**Maintained By:** whykusanagi
**Repository:** https://github.com/whykusanagi/corrupted-theme (coming soon)
