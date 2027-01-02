# Corrupted Theme

<p align="center">
  <img src="https://s3.whykusanagi.xyz/art/cyber_sailor_moon_trans.png" width="320" alt="Corrupted Theme artwork">
</p>

Corrupted Theme is a CSS design system with optional JavaScript for dark, glass-styled interfaces. Build a page with cards and controls, turn a dataset into an interactive report, or add a game roster to an existing site.

[Live examples](https://corrupted.whykusanagi.xyz/examples/) · [Search the docs](https://corrupted.whykusanagi.xyz/examples/docs) · [npm](https://www.npmjs.com/package/@whykusanagi/corrupted-theme) · [0.5.0 release notes](docs/releases/0.5.0.md)

## What’s new in 0.5.0

| Feature | Try it | Integration |
| --- | --- | --- |
| Character build guides | [Edit a build and export a 2400 px wide PNG](https://corrupted.whykusanagi.xyz/examples/build-guide) | [Use your own portraits, skills and gear](docs/guides/game-guide.md#build-guide-for-x) |
| Eight Abyss effects | [Dissolve a sprite or draw an eclipse](https://corrupted.whykusanagi.xyz/examples/abyss-effects) | [Render a frame on a canvas](docs/RENDER_TO_VIDEO.md#abyss-effects) |
| Terminal animations | [Play Ominous Temple](https://corrupted.whykusanagi.xyz/examples/anime-blocks-advanced) | [Seek and replay animation blocks](docs/RENDER_TO_VIDEO.md#seekable-animation-blocks) |

Upgrading from 0.4.1? Check the [migration guide](docs/guides/visual-effects.md) for canvas selectors, motion preferences and safe phrase defaults.

## Make your first card

Using plain HTML? Start with the [complete static page](docs/guides/first-page.md). For an app that imports CSS, install the package and load the stylesheet once in your entry file.

```sh
npm install @whykusanagi/corrupted-theme
```

```js
import '@whykusanagi/corrupted-theme';
```

Add this markup to the page.

```html
<main class="container">
  <article class="card">
    <span class="badge success">Complete</span>
    <h1>Night shift report</h1>
    <p>All 24 stations checked in before midnight.</p>
    <a class="btn" href="#stations">View stations</a>
  </article>
  <section id="stations">
    <h2>Stations by zone</h2>
    <p>North 10 · Central 8 · South 6</p>
  </section>
</main>
```

You should see a glass panel with a status badge and a link to the breakdown. The `.container` sets the page width. The `.card` adds the surface and padding. This example needs no JavaScript.

## Choose your next step

| Goal | Guide | Example source |
| --- | --- | --- |
| Add a collapsible section and adjust spacing | [First page](docs/guides/first-page.md) | [Controls](examples/interactive-components.html) |
| Plot a time series with missing values | [Reports](docs/guides/reports.md) | [Dashboard](examples/analytics-dashboard.html) |
| Share a character build as a PNG | [Build guide](docs/guides/game-guide.md#build-guide-for-x) | [Export for X](examples/build-guide.html) |
| Filter a roster and inspect characters | [Game guide](docs/guides/game-guide.md) | [Orbit Guard](examples/game-guide.html) |
| Animate a title and respect reduced motion | [Text effects](docs/guides/motion.md) | [Effects](examples/text-effects.html) |
| Frame portraits, edit rows and check a crop | [Share cards](docs/guides/studio.md) | [Still studio](examples/components/studio.html) |
| Dissolve a sprite or layer an effect over video | [Canvas effects](docs/RENDER_TO_VIDEO.md#abyss-effects) | [Abyss effects](examples/abyss-effects.html) |
| Download a canvas or draw a share card | [PNG export](docs/guides/png-export.md) | [Signal card](examples/components/png-export.html) |

## Look up a detail

- **Installation** — [npm and bundlers](docs/platforms/NPM_PACKAGE.md), [CDN and self-hosting](docs/CDN_CONSUMPTION.md), [layout migration](docs/MIGRATION_CONTAINER_0.2.0.md).
- **Design** — [Style guide](docs/STYLE_GUIDE.md), [tokens](docs/brand/DESIGN_TOKENS.md), [colors](docs/brand/COLOR_SYSTEM.md), [typography](docs/brand/TYPOGRAPHY.md).
- **Components** — [Markup and options](docs/COMPONENTS_REFERENCE.md), [setup and cleanup](docs/COMPONENTS_REFERENCE.md#lifecycle-management), [JavaScript API](docs/COMPONENTS_REFERENCE.md#javascript-api), [HTTP error pages](docs/HTTP_ERRORS.md).
- **Publishing** — [Articles and data pages](docs/COMPONENTS_REFERENCE.md#editorial--data-pages), [machine-readable component manifest](docs/CDN_CONSUMPTION.md#esm-modules-agent-surface--global-builds-030).
- **Games and data** — [Palettes](docs/COMPONENTS_REFERENCE.md#game-palettes), [NIKKE team builder](examples/nikke-team-builder.html), [shared JSON data](docs/CROSS_LANGUAGE_CONTRACT.md).
- **Motion and video** — [Stream widgets](examples/stream.html), [video rendering](docs/RENDER_TO_VIDEO.md), [character effects](docs/CHARACTER_LEVEL_CORRUPTION.md). The [phrase library](docs/CORRUPTION_PHRASES.md) includes adult material behind an explicit opt-in.

## Updates and support

Upgrading a PNG integration? [Read the 0.4.1 migration steps](docs/releases/0.4.1.md) before removing `html2canvas`. See the [changelog](CHANGELOG.md) for earlier releases.

[Report a bug](https://github.com/whykusanagi/corrupted-theme/issues) · [Report a security concern privately](SECURITY.md) · [MIT license](LICENSE)
