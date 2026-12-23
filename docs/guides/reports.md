# Plot an hourly report

Show how many stations checked in each hour. The recorder went offline at 02:00. Use a gap in the line so readers can distinguish that outage from an hour when nobody checked in.

## Plot the observations

Place the host in your page. Run the module once the host exists. If your app already imports the theme, keep that import in one place.

```html
<main class="container">
  <h1>Night shift report</h1>
  <div id="check-ins"></div>
</main>
```

```js
import '@whykusanagi/corrupted-theme';
import { TrendChart } from '@whykusanagi/corrupted-theme/trend-chart';

const points = [0, 6, null, 11, 7].map((value, hour) => ({
  time: Date.UTC(2026, 0, 1, hour),
  value
}));

const chart = new TrendChart(document.querySelector('#check-ins'), {
  title: 'Hourly check-ins',
  unit: 'Stations',
  summary: 'Check-ins peaked at 11 at 03:00 UTC. The 02:00 reading is missing.',
  points
}).init();
```

**Check the result.** The first segment rises from zero to six. The second starts at eleven. Open **Exact values** and compare the five timestamps with your input.

## Prepare real observations

| Input | Rule | Reason |
| --- | --- | --- |
| `time` | UTC epoch milliseconds in strictly increasing order | An unsorted or duplicate timestamp makes the sequence ambiguous. |
| `value` | A finite number or `null` | Zero is a measurement. A missing reading breaks the line. |
| `summary` | A short sentence with the main result and any gaps | Readers can understand the trend without tracing the line. |

If an API omits missing hours entirely, insert a `null` point for each expected gap. Convert Unix seconds to milliseconds before sorting. Decide how to combine duplicate observations before passing them to the chart.

## Update the chart in place

When the recorder comes back online, send the complete corrected series and a fresh summary to the same instance.

```js
const corrected = points.map((point, i) =>
  i === 2 ? { ...point, value: 4 } : point
);
chart.setData(corrected, 'Check-ins rose from 4 at 02:00 to 11 at 03:00 UTC.');
```

The line now connects across 02:00. Call `chart.destroy()` before removing the host in a single-page app.

## Choose a companion view

Use a [sortable table](../../examples/data-table.html) when readers need individual records. Use a [heatmap](../../examples/heatmap.html) to compare hours across several days. The [interactive reports reference](../COMPONENTS_REFERENCE.md#interactive-reports) covers all three APIs.

The line chart renders as SVG. For a shareable image, use the same observations to [draw a separate PNG card](png-export.md).
