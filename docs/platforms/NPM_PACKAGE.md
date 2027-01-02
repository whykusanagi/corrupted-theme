# Install Corrupted Theme with npm

Use this setup for an app that imports CSS from JavaScript. For plain HTML, follow the [static page walkthrough](../guides/first-page.md). For hosted files, see the [CDN guide](../CDN_CONSUMPTION.md).

## Upgrading

| Version | Guide |
| --- | --- |
| 0.5.0 | [Character build guides](../guides/game-guide.md#build-guide-for-x), [Abyss effects and terminal animations](../guides/visual-effects.md) |
| 0.4.1 | [Studio, controls and native PNG export](../releases/0.4.1.md) |

## Load the theme once

```sh
npm install @whykusanagi/corrupted-theme
```

In the entry module, import the stylesheet before your own overrides.

```js
import '@whykusanagi/corrupted-theme';
```

The package root supplies CSS. A card, badge or link works without a script. Add the controls module for accordions, dropdowns, tabs and modals.

```js
import '@whykusanagi/corrupted-theme/components-js';
```

Try the [starter card](../../README.md#make-your-first-card) before adding more modules. In React JSX, use `className` in place of `class`.

## Choose imports by task

All paths in this table follow `@whykusanagi/corrupted-theme`. The full stylesheet already includes the component styles listed here except for NIKKE utilities.

| Task | Styles | JavaScript |
| --- | --- | --- |
| Use standard buttons and cards | `/components` | None |
| Toggle an accordion | `/components` | `/components-js` |
| Display notifications | `/toast-css` | `/toast` |
| Plot a report | `/data-views-css` | `/trend-chart`, `/heatmap` or `/data-table` |
| Build a roster | `/game-guide-css` | `/game-guide` |
| Export a character build as a PNG | `/game-guide-css` | `/build-guide` |
| Draw an Abyss effect on a canvas | None | `/abyss-effects` |
| Add NIKKE-specific classes | `/nikke-utilities` | None |

If you already have a base theme, you can choose individual stylesheets. For example, load these layers in order instead of importing the package root.

```js
import '@whykusanagi/corrupted-theme/variables';
import '@whykusanagi/corrupted-theme/typography';
import '@whykusanagi/corrupted-theme/glassmorphism';
import '@whykusanagi/corrupted-theme/components';
```

Override [design tokens](../brand/DESIGN_TOKENS.md) after these imports. For example, set `--panel-padding` on a wrapper to adjust spacing in just one report.

## Framework integration

| App | Where to import CSS | When to create a chart or guide | When to call `destroy()` |
| --- | --- | --- | --- |
| React | App entry | In `useEffect` with a host ref | Effect cleanup |
| Next.js App Router | Root layout | In a client component's effect | Effect cleanup |
| Vue | Main entry | `onMounted` with a template ref | `onBeforeUnmount` |
| Svelte | Root layout or entry | `onMount` | Return a cleanup function from `onMount` |

For example, this React component takes the `points` and `summary` from the [hourly report](../guides/reports.md). Pass a stable points array so unrelated renders skip the effect.

```jsx
import { useEffect, useRef } from 'react';
import { TrendChart } from '@whykusanagi/corrupted-theme/trend-chart';

export function CheckIns({ points, summary }) {
  const host = useRef(null);
  useEffect(() => {
    const chart = new TrendChart(host.current, {
      title: 'Hourly check-ins', unit: 'Stations', points, summary
    }).init();
    return () => chart.destroy();
  }, [points, summary]);
  return <div ref={host} />;
}
```

For frequent updates, keep the instance in a ref and call `setData(points, summary)`. If a module uses browser globals at import time, load it inside the client lifecycle hook.

## Optional DOM capture

The [PNG helper](../guides/png-export.md) accepts a callback that returns a canvas. The helper only imports `html2canvas` at runtime if the callback is missing or null. Automatic capture is deprecated in 0.4.1. To keep using it, install the optional peer in the consuming app.

```sh
npm install html2canvas
```

Some bundlers try to resolve optional imports during the build. If all calls supply a renderer and your bundler still reports a missing peer, mark `html2canvas` as external in that build. For example, esbuild accepts `--external:html2canvas`. An external import still requires a runtime resolver if an automatic capture runs.

## Troubleshoot installation

- **The build cannot find a stylesheet.** Use the published package exports above. The npm package ships source files. The prebuilt distribution files live on the CDN.
- **The accordion appears but does nothing.** Check that `components-js` loaded. For content added after initialization, call `initAccordions()` from that module after inserting the markup.
- **A class looks different after an upgrade.** Check `npm ls @whykusanagi/corrupted-theme`, your lockfile and any separate CDN links. Keep versions aligned and review the [changelog](../../CHANGELOG.md).
