# CDN Consumption Guide

Corrupted Theme is available from two CDN hosts.

- `https://cdn.whykusanagi.xyz/`
- `https://cdn.nikkers.cc/`

Both hosts serve the same files under `/corrupted-theme/`. The tags below use
the published **0.4.0** release. The example site also previews changes from
`main`. Use [local files](guides/first-page.md) to try unreleased features.

## Pinned version with integrity checks

Place the stylesheet in the page head. Include the optional script only if
you use the `.corrupted-multilang` text effect. Choose the host that accepts
your page's [origin](#cross-origin-embedding-third-parties).

```html
<link rel="stylesheet" href="https://cdn.whykusanagi.xyz/corrupted-theme/@0.4.0/dist/theme.min.css"
  integrity="sha384-QGXe3A+InCX/x1cMDJ6w0KqqQ/iDVk9ZQUG1TqoNCAwoqtErX3s7bqXYnlzzI3IO"
  crossorigin="anonymous">
<script defer src="https://cdn.whykusanagi.xyz/corrupted-theme/@0.4.0/dist/corrupted-text.global.js"
  integrity="sha384-bXckiUuAkcNxO6ME8+HGze7OfgazJk5p7AoYOUqp0a3ycZZmvxPGCy6vgcx1EA94"
  crossorigin="anonymous"></script>
```

## Choosing a host

A CDN subdomain is a separate origin from your application. Check the
application’s content policy and the CDN response for your requesting origin,
especially for JavaScript modules and JSON.

| Your site's root | CDN URL to use |
|---|---|
| `nikkers.cc` | `https://cdn.nikkers.cc/...` |
| `whykusanagi.xyz` | `https://cdn.whykusanagi.xyz/...` |
| Third-party / external | [Self-host the source files](guides/first-page.md) or check CORS access below |

## HTTP Error Pages (0.3.5)

The package includes `errors/<code>.html` for 20 selected 4xx/5xx codes,
`./http-errors` for SSR and Workers, and `./error-pages-css` for reusable
styling. Generated HTML pages embed the theme tokens and styles; consuming just
the CSS export also requires importing `./variables` first. See
[HTTP_ERRORS.md](HTTP_ERRORS.md) for host wiring and status-code handling.

The CDN serves `dist/` and `src/`. The static `errors/` pages are package-only. Load static error pages from the npm package into your site's assets;
for no-build sites, use the CDN copy of `src/core/http-errors.js` and
`src/css/error-pages.css` with `src/css/variables.css`.

## Navigation and interactive reports

Load the full theme stylesheet and import each controller as an ES module from the same version.
Use `src/lib/responsive-nav.js`, `src/lib/data-table.js`,
`src/lib/trend-chart.js` or `src/lib/heatmap.js`. When self-hosting, preserve
the adjacent `src/lib/_view.js` helper so relative imports resolve.
See [Interactive reports](COMPONENTS_REFERENCE.md#interactive-reports).

## Game guides on static sites

Pin the theme and guide script together. If you already load the theme, skip the first tag.
The script exposes the [guide components](COMPONENTS_REFERENCE.md#game-guides)
and `DataExplorer` through `window.CorruptedGuide`. Share
[a palette](COMPONENTS_REFERENCE.md#game-palettes) across the site with
`window.CorruptedGuide.createGamePalette('nikke')` or a custom configuration.

```html
<link rel="stylesheet" href="https://cdn.whykusanagi.xyz/corrupted-theme/@0.4.0/dist/theme.min.css"
  integrity="sha384-QGXe3A+InCX/x1cMDJ6w0KqqQ/iDVk9ZQUG1TqoNCAwoqtErX3s7bqXYnlzzI3IO"
  crossorigin="anonymous">
<div id="guide"></div>
<script defer src="https://cdn.whykusanagi.xyz/corrupted-theme/@0.4.0/dist/game-guide.global.js"
  integrity="sha384-sv4HvcWuMbgjY/xfxtvTxk4nZXSydwusCObEd36xYYsgRUJrxHgF//E06PCEC7eu"
  crossorigin="anonymous"></script>
<script defer src="/guide.js"></script>
```

In your site's `/guide.js`, pass the records and preset.

```js
new window.CorruptedGuide.GameGuide(document.querySelector('#guide'), {
  preset: 'tactics',
  characters: [{ id: 'iris', name: 'Iris', type: 'Scout', stats: { Speed: 85 } }]
}).init();
```

When self-hosting ES modules, preserve the relative imports in `src/lib/`,
including the underscore-prefixed helpers.

## Subresource Integrity (SRI)

For a page on `nikkers.cc`, use the same hashes with its CDN host.

```html
<link rel="stylesheet" href="https://cdn.nikkers.cc/corrupted-theme/@0.4.0/dist/theme.min.css"
  integrity="sha384-QGXe3A+InCX/x1cMDJ6w0KqqQ/iDVk9ZQUG1TqoNCAwoqtErX3s7bqXYnlzzI3IO"
  crossorigin="anonymous">
<script defer src="https://cdn.nikkers.cc/corrupted-theme/@0.4.0/dist/corrupted-text.global.js"
  integrity="sha384-bXckiUuAkcNxO6ME8+HGze7OfgazJk5p7AoYOUqp0a3ycZZmvxPGCy6vgcx1EA94"
  crossorigin="anonymous"></script>
```

When upgrading, change the version and the hash together. Check the file
path in the [0.4.0 integrity table](https://github.com/whykusanagi/corrupted-theme/blob/56fe4bb094e650055a880b5d027ef6b8ba263974/CHANGELOG.md#subresource-integrity).
A global bundle and its source module have different bytes and need different hashes.
Keep `crossorigin="anonymous"` on both tags. If the host denies your origin,
[self-host the files](guides/first-page.md).

The `@latest` alias can change with each release. Use it for discovery only.
A browser will block a changed file if its contents no longer match a fixed hash.

## Content-Security-Policy

Include the CDN host you use in the applicable directives. A site that uses both hosts might include the following entries.

```
script-src 'self' https://cdn.whykusanagi.xyz https://cdn.nikkers.cc;
style-src  'self' https://cdn.whykusanagi.xyz https://cdn.nikkers.cc;
connect-src 'self' https://cdn.whykusanagi.xyz https://cdn.nikkers.cc;
```

**Inline `style` attributes.** Some documented `editorial.css` patterns use a
`style` attribute:

- sparkline bar heights (`<span class="ct-spark-bar" style="--v:.42">`);
- the `--ct-cols`, `--ct-grid-min` and `--ct-tone` knobs;
- per-step rank colours, if you override `--ct-rank-N` on an element.

Number-column alignment is **not** one of them: use the `.ct-num` class the
theme ships, on the `<th>` and the `<td>`.

A policy without `'unsafe-inline'` for styles blocks all of these. You have
three options, in order of preference:

1. **A class in your own same-origin stylesheet.** This covers knobs and
   alignment, and needs no JS: `.three-up { --ct-cols: 3; }` and
   `.num { text-align: right; }`.
2. **A CSSOM write from an external script.** Inline `<script>` is blocked
   too. This suits per-element data such as bar heights:

   ```js
   // app.js, loaded with <script src>. CSSOM writes are not blocked by style-src-attr.
   document.querySelectorAll('[data-v]').forEach((bar) => bar.style.setProperty('--v', bar.dataset.v));
   ```

3. **Allow attributes narrowly** with `style-src-attr 'unsafe-inline'`.
   This keeps style *elements* locked down.

## Cross-Origin Embedding (Third Parties)

The R2 bucket has a curated CORS allowlist for cross-origin embeds.
Currently allowed origins:

- `https://whykusanagi.xyz` (and `www.`)
- `https://nikkers.cc`
- `https://github.com`, `camo.githubusercontent.com`,
  `raw.githubusercontent.com`
- `https://myoshi.co`, `https://oshi.to`

For other origins, [serve the files alongside your page](guides/first-page.md).
Cross-origin module scripts, JSON requests and assets with integrity checks require CORS permission.
A working classic script tag alone does not establish access for these requests.

## JSON Data Consumption

The canonical phrases/charsets/colors are available as JSON:

```javascript
fetch('https://cdn.whykusanagi.xyz/corrupted-theme/@latest/data/phrases.json')
  .then(r => r.json())
  .then(phrases => { /* use */ });
```

See the [data contract](CROSS_LANGUAGE_CONTRACT.md) for the JSON schema.

## Cache Behavior

| Path | Cache-Control |
|---|---|
| `/corrupted-theme/@<version>/...` | R2 default (typically `public, max-age=14400`) |
| `/corrupted-theme/@latest/...` | `public, max-age=300, must-revalidate` (5 min) |

The Worker that handles `@latest` sets the short max-age explicitly so
KV pointer updates propagate within ~5 minutes globally.

## ESM Modules, Agent Surface & Global Builds (0.3.0+)

As of 0.3.0 the CDN also serves the full ESM module tree (mirrors package.json
exports, so npm and CDN import paths stay symmetrical):

```html
<script type="module">
  import { ScrollDecode } from
    'https://cdn.whykusanagi.xyz/corrupted-theme/@0.4.0/src/lib/scroll-decode.js';
  new ScrollDecode(document.querySelector('h1')).start();
</script>
```

An inline module import does not inherit SRI from a separate script tag. Serve the page over HTTP and check the [cross-origin requirements](#cross-origin-embedding-third-parties) before using module imports.

**Machine-readable documentation.** For tools that generate pages, resolve these paths relative to the CDN's `/corrupted-theme/` prefix. Replace `@latest` with the version your app uses to get the corresponding API.

| URL | What it is |
|---|---|
| `@latest/dist/manifest.json` | Component map: every export with its import path, CDN URL, constructor option schema, and composition hints. A **CSS** export also carries `classes`, `modifiers` (its `is-*`/`has-*` states) and `knobs` (custom property → default), so a stylesheet's vocabulary is readable without fetching the sheet (0.3.4+) |
| `@latest/dist/llms.txt` | Package conventions and one line per export, sized for a prompt. A stylesheet's line summarises its counts and names its knobs; the full class list lives in `manifest.json` |

**Browser-global (IIFE) builds** for no-build sites. SRI hashes live in CHANGELOG.md:

| File | Exposes |
|---|---|
| `dist/corrupted-text.global.js` | `window.CorruptedText` + `.corrupted-multilang` auto-scan |
| `dist/game-guide.global.js` | `window.CorruptedGuide` with game guide components, `gameInventory` and `DataExplorer` |
| `dist/timer-registry.global.js` | `window.TimerRegistry` |
| `dist/toast.global.js` | `window.Toast` → `{ Toast: { show, success, error, info } }` |
| `dist/clipboard-helpers.global.js` | `window.ClipboardHelpers` → `{ copyWithFeedback }` |

The demo site (`corrupted.whykusanagi.xyz`) deploys from `main` and serves
the same `src/` tree at HEAD. Use it for previews. Pin production to a
versioned CDN path, because the demo site changes with every merge.
