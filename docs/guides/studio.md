# Build a share card

Start with a chart and a fixed-size canvas. The [working studio](../../examples/components/studio.html) adds three formats, a portrait editor and a download button. All three previews use the bundled Celeste portrait and sample stats. If the image fails to load, retry before exporting.

For longer recommendations and a link back to a character, use the [build guide for X](game-guide.md#build-guide-for-x). The existing Studio build card stays at 1200 × 1500.

## Filter a report by UTC day

Give each control its own host. Put this markup before the module. A bundler can import the theme stylesheet once in the entry file.

```html
<div id="range"></div>
<div id="chart"></div>
<canvas id="card" width="320" height="160" data-ct-tone="cyan"
  role="img" aria-label="Night shift"></canvas>
```

```js
import '@whykusanagi/corrupted-theme';
import { dateRange } from '@whykusanagi/corrupted-theme/application-controls';
import { TrendChart } from '@whykusanagi/corrupted-theme/trend-chart';

const rows = [2, 4, 3].map((value, i) => ({ time: Date.UTC(2026, 0, i + 1), value }));
let chart;
const range = dateRange(document.querySelector('#range'), {
  start: '2026-01-01', end: '2026-01-03',
  onChange({ from, until }) {
    chart?.destroy();
    chart = undefined;
    const points = rows.filter(p => p.time >= from && p.time < until);
    if (!points.length) return;
    chart = new TrendChart(document.querySelector('#chart'), {
      title: 'Night shift', unit: 'Visits', points,
      summary: points.reduce((n, p) => n + p.value, 0) + ' visits'
    }).init();
  }
});

export function destroy() {
  range.destroy();
  chart?.destroy();
}
```

The callback runs during setup and after valid changes. Both dates are inclusive. The returned bounds are UTC milliseconds with an exclusive upper bound. Use `utcInterval(start, end)` for the same conversion outside the control. Pass `presets: [{ name, start, end }]` for shortcuts. The [date range example](../../examples/components/date-range.html) updates a chart, table and heatmap together.

## Draw the card

Use the same canvas dimensions for preview and export. Resize its display with CSS. Wait for fonts before measuring text. Recreate the painter for each frame so the same seed produces the same texture.

```js
import { studioPalette, studioPainter } from '@whykusanagi/corrupted-theme/studio-canvas';
import { exportElementAsPng } from '@whykusanagi/corrupted-theme/png-export';

await document.fonts.ready;
const card = document.querySelector('#card');
const ctx = card.getContext('2d');
const palette = studioPalette('cyan', card);
const paint = studioPainter(ctx, { seed: 704, palette });
ctx.fillStyle = palette.surface;
ctx.fillRect(0, 0, card.width, card.height);
paint.texture({ grid: 32, stars: 18, corners: true });
paint.headline('title', 'Night shift', { x: 18, y: 20, width: 284, height: 80 },
  { size: 48, glow: 4, rgb: 1 });
paint.meter('progress', 0.75, { x: 18, y: 116, width: 284, height: 10 });

export function download() {
  return exportElementAsPng(card, {
    filename: 'night-shift.png', scale: 1, renderer: canvas => canvas
  });
}
```

Call `download()` from a button, show failures and allow retry. Update the accessible label when the card changes. For a live editor, copy the canvas into a fresh canvas on click to freeze the selected frame.

Choose `pink`, `purple`, `magenta`, `white`, `night` or `cyan`. Set `data-ct-tone` on the card and pass the same name to `studioPalette(name, card)`. The painter reads the resolved `--ct-art-text`, `--ct-art-accent`, `--ct-art-surface`, `--ct-art-shadow` and `--ct-art-glow` properties. Omit the element for built-in values. Rarity and site element colors remain independent.

Use an unscaled 2D context and positive rectangles in output pixels. `panel(id, rect)` paints a glass surface. `badge(id, label, rect)` adds fitted text. `headline` fits a single line, including CJK when the chosen font covers it. `meter` clamps progress to 0–1. For texture, `grid` is the spacing in pixels, `stars` and `slices` are counts, and `corners` and `scanlines` are switches.

## Check the crop

With the card and painter above, insert this step after drawing the background and before the headline. Run the final check after all overlays have been drawn. The demo serves `examples/assets/celeste-avatar.png` from the package root. In your app, copy the bundled file to that public path or adjust the URL to match where you serve it.

```js
import { frameGeometry, drawPortrait, analyzeRegions } from '@whykusanagi/corrupted-theme/studio-canvas';
import { loadExportImage } from '@whykusanagi/corrupted-theme/png-export';

const portrait = await loadExportImage('/examples/assets/celeste-avatar.png');
const frame = frameGeometry(portrait, { x: 160, y: 0, width: 160, height: 160 },
  { fit: 'cover', zoom: 1.2, panX: 0.1, flip: true });
drawPortrait(ctx, portrait, frame);

// After painting the labels, check each source-pixel rectangle.
const checks = analyzeRegions(frame, [
  { id: 'face', x: 310, y: 300, width: 290, height: 245 }
], paint.overlays);
const warnings = checks.filter(r => r.clipped || r.collisions.length);
```

`trim` uses source pixels. `fit` defaults to `contain`. Pan uses fractions of the viewport, offsets (`offsetX` and `offsetY`) use output pixels. Each result includes `id`, `mapped`, `visible`, `clipped` and colliding overlay IDs in `collisions`. The app decides whether to warn or stop export.

Save a template version, dimensions, seed, chosen fonts, palette, row order and frame settings with each design. Resolve missing fields using that version's defaults. Keep authentication, original files, identifiers, calculations and sharing policy in the app. The example copies only the format and headline.

## Assemble an editor

Mount each function as `name(host, options)`. Call `destroy()` before reusing its host. Follow the example links for complete setup code.

| From `/application-controls` | Options and result |
| --- | --- |
| [filePicker](../../examples/components/file-picker.html) | Set `types` and `maxBytes`. Handle `onFile(file, signal)` and `onClear()`. Check the signal before applying a late result. Validate content in the app before storing it. |
| [filterChips](../../examples/components/filter-chips.html) | Pass `items`, ordered `facets` and an optional `collection` key. Use `cascade: true` to count against the other selections. Restore facet arrays and a collection string with `initial`. Read `results` initially and `onChange(matches, selections, collection)` later. |
| [detailDrawer](../../examples/components/detail-drawer.html) | Supply `title`, optional `inline` and `ticks`. Append controls to `body`. Call `open(trigger)` and `close()` to return focus. |
| [resultRegion](../../examples/components/result-region.html) | Append results to `body`. Call `set(state, message)` with `loading`, `empty`, `no-results`, `error` or `ready`. Supply `retry` for errors. |
| [choiceField](../../examples/components/choice-field.html) | Supply `label` and `items` with unique string IDs, names and optional `disabled`. Read `value` or handle `onChange(item)`. |

| From `/studio-controls` | Options and result |
| --- | --- |
| [portraitSelector](../../examples/components/portrait-selector.html) | Use `items` with `id`, `name` and `preview`. Set `pageSize` from 1 to 48. Provide `loadOriginal(item, signal)` and `onChange(item, original)`. Call `clear()` to discard the selection. |
| [voicePlayer](../../examples/components/voice-player.html) | Supply `clips` with `id`, `name`, `src` and `transcript`. Handle `onPlayback(event, clip)`. Playback starts on user action. |
| [frameControls](../../examples/components/frame-controls.html) | Supply preset names in `colors`. Pass a hex `customColor` to enable an optional `state.accent` override. Use `onChange(state)` for framing and palette, and `reset()` to start over. Treat `compare` as a preview state. |
| [slotRows](../../examples/components/slot-rows.html) | Pass `groups` and `rows` with `id`, `group`, `label`, `value` and optional `icon` and `notes`. Store snapshots from `onChange(rows)`. |

## Export images reliably

Use trusted image URLs. An anonymous cross-origin request needs permission from the image server. A custom renderer can request `images: [url]` and read decoded images in order from its second argument. Set `waitForImages: true` to wait for image elements in the target. Limit input dimensions before decoding where possible. Each list accepts up to 128 images. The URL list, target and any captured clone share a budget of 67,108,864 pixels per export. Each explicit decode reserves its full dimensions, including a second decode in a clone. Dimensions are checked again after decoding. Browser memory use can exceed the size of the final PNG.

For an existing installation with the optional DOM renderer, restrict changes to the clone.

```js
await exportElementAsPng(document.querySelector('#preview'), {
  waitForImages: true, useCORS: true, scale: 1,
  prepareClone(target) {
    target.querySelector('[data-editor]')?.remove();
    target.style.width = '1280px';
  }
});
```

Use a trusted callback. Automatic DOM capture is deprecated. See [PNG export](png-export.md) for renderer contracts, error handling and the optional peer.
