/**
 * TrendChart — one time series on an elapsed UTC axis, with gaps and an exact-value table.
 * @module lib/trend-chart
 * @version 0.4.0
 * @example
 * import { TrendChart } from '@whykusanagi/corrupted-theme/trend-chart';
 * new TrendChart(host, { title: 'Traffic', unit: 'Visits', summary: 'Two visits recorded.',
 *   points: [{ time: Date.UTC(2026, 0, 1), value: 2 }] }).init();
 */
import { element, fraction, label, list, measure, mount, tableFrame, uniqueId } from './_view.js';

function svg(parent, tag, attributes, text) {
  const node = parent.ownerDocument.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

function tick(value) {
  if (Number.isInteger(value) && Math.abs(value) < 1e6) return String(value);
  if (Math.abs(value) >= 1e6 || Math.abs(value) < 1e-3) return value.toExponential(2);
  return String(Number(value.toPrecision(4)));
}

// Put grid lines at readable multiples, including zero. At floating-point
// extremes a rounded outer bound can overflow, so retain the true endpoints.
function gridValues(lo, hi) {
  const spacing = hi / 4 - lo / 4;
  const magnitude = 10 ** Math.floor(Math.log10(spacing));
  const step = [1, 2, 2.5, 5, 10].map(k => k * magnitude).find(s => s >= spacing);
  const low = Math.floor(lo / step), high = Math.ceil(hi / step);
  if (!step || !Number.isFinite(low * step) || !Number.isFinite(high * step)) {
    return [...new Set([lo, 0, hi])];
  }
  return Array.from({ length: high - low + 1 }, (_, i) => (low + i) * step);
}

/**
 * @param {HTMLElement} host - Container to enhance
 * @param {object} options
 * @param {string} options.title - Figure title
 * @param {string} options.unit - Measurement unit
 * @param {string} options.summary - Plain-language description of the series
 * @param {object[]} options.points - Increasing UTC epoch milliseconds (time) and number or null (value)
 */
export class TrendChart {
  constructor(host, options) {
    this.host = host;
    this.title = label(options.title);
    this.unit = label(options.unit);
    this.setData(options.points, label(options.summary));
  }

  /** Mount a responsive chart with an expandable table. */
  init() {
    if (this._release) return this;
    const doc = this.host.ownerDocument;
    this._release = mount(this.host, fragment => {
      const figure = element(fragment, 'figure', 'ct-chart ct-trend');
      const caption = element(figure, 'figcaption');
      element(caption, 'strong', '', this.title);
      element(caption, 'span', '', this.unit + ' · UTC');
      this._plot = element(figure, 'div', 'ct-plot');
      this._summary = element(figure, 'p', 'ct-chart-cap');
      this._summary.id = uniqueId(doc);
      const button = element(figure, 'button', '', 'Exact values');
      button.type = 'button';
      const panel = element(figure, 'div', 'ct-table');
      panel.id = uniqueId(doc);
      panel.hidden = true;
      button.setAttribute('aria-controls', panel.id);
      button.setAttribute('aria-expanded', 'false');
      this._events = new AbortController();
      button.addEventListener('click', () => {
        panel.hidden = !panel.hidden;
        button.setAttribute('aria-expanded', String(!panel.hidden));
      }, { signal: this._events.signal });
      this._body = tableFrame(panel, this.title, ['Date and time (UTC)', this.unit]).body;
      this._render();
    });
    const Resize = doc.defaultView?.ResizeObserver;
    if (Resize) {
      this._observer = new Resize(entries => {
        const width = Math.round(entries[0].contentRect.width);
        // Drawing changes the SVG height. Defer it past observer delivery to
        // avoid a resize loop and coalesce rapid container width changes.
        if (this._frame != null) doc.defaultView.cancelAnimationFrame(this._frame);
        if (this._release && width && width !== this._width) {
          this._frame = doc.defaultView.requestAnimationFrame(() => {
            this._frame = null;
            if (this._release) this._draw(width);
          });
        }
      });
      this._observer.observe(this._plot);
    }
    return this;
  }

  /**
   * Replace the series and optionally its narrative in one update.
   * @param {object[]} points - Increasing {time, value} pairs. Null breaks the line.
   * @param {string} [summary] - New accessible description
   */
  setData(points, summary = this.summary) {
    label(summary);
    let last = -Infinity;
    const next = list(points).map(({ time, value }) => {
      if (!Number.isInteger(time)) throw new TypeError('Time must be integer milliseconds');
      if (time <= last || Math.abs(time) > 8640000000000000) throw new RangeError('Invalid or unordered timestamp');
      last = time;
      return { time, value: measure(value) };
    });
    this.points = next;
    this.summary = summary;
    if (this._release) this._render();
    return this;
  }

  _render() {
    this._summary.textContent = this.summary;
    const rows = this.host.ownerDocument.createDocumentFragment();
    for (const { time, value } of this.points) {
      const tr = element(rows, 'tr');
      element(tr, 'td', '', new Date(time).toISOString());
      element(tr, 'td', 'ct-num', value);
    }
    this._body.replaceChildren(rows);
    this._draw(this._width || 600);
  }

  _draw(width) {
    this._width = width;
    const points = this.points;
    if (!points.some(p => p.value !== null)) {
      this._plot.textContent = 'No observations';
      return;
    }
    const first = points[0].time, last = points.at(-1).time;
    let lo = 0, hi = 0;
    for (const { value } of points) {
      if (value === null) continue;
      lo = Math.min(lo, value);
      hi = Math.max(hi, value);
    }
    if (lo === hi) hi = 1;
    const ticks = gridValues(lo, hi);
    lo = ticks[0];
    hi = ticks.at(-1);
    const w = Math.max(240, width);
    const left = Math.max(36, 12 + 8 * Math.max(...ticks.map(v => tick(v).length)));
    const right = w - 12;
    const x = t => left + fraction(t, first, last) * (right - left);
    const y = v => 184 - 166 * fraction(v, lo, hi);
    const fragment = this.host.ownerDocument.createDocumentFragment();
    const chart = svg(fragment, 'svg', { viewBox: '0 0 ' + w + ' 220', role: 'img',
      'aria-label': this.title + ' · ' + this.unit + ' by time (UTC)', 'aria-describedby': this._summary.id });
    const grid = svg(chart, 'g', { class: 'ct-plot-grid' });
    const baseline = y(0);
    for (const v of ticks) {
      svg(grid, 'line', { x1: left, x2: right, y1: y(v), y2: y(v) });
      svg(grid, 'text', { x: left - 9, y: y(v) + 4, 'text-anchor': 'end' }, tick(v));
    }
    svg(grid, 'line', { x1: left, x2: right, y1: baseline, y2: baseline, class: 'ct-zero' });
    const interval = last - first;
    // Label actual observation times. Never round intermediate ticks to a
    // different date, or join a gap just because its label did not fit.
    const dateFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC',
      ...(interval > 0 && interval < 86400000 ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        ...(interval < 60000 ? { second: '2-digit' } : {}),
        ...(interval < 1000 ? { fractionalSecondDigits: 3 } : {}) }
        : { month: 'short', day: 'numeric', ...(interval >= 31536000000 ? { year: 'numeric' } : {}) }) });
    const startLabel = dateFormat.format(first);
    const endLabel = dateFormat.format(last);
    let nextX = left;
    for (const { time } of points) {
      const text = dateFormat.format(time);
      const anchor = first === last ? 'middle' : time === first ? 'start' : time === last ? 'end' : 'middle';
      const halfWidth = text.length * 4;
      if (time !== first && time !== last &&
          (text === startLabel || text === endLabel || x(time) - halfWidth < nextX ||
           x(time) + halfWidth > right - endLabel.length * 8 - 8)) continue;
      if (time === last && time !== first && right - 2 * halfWidth < nextX) continue;
      svg(grid, 'text', { x: x(time), y: 209, 'text-anchor': anchor }, text);
      nextX = x(time) + (anchor === 'start' ? 2 : 1) * halfWidth + 8;
    }

    const line = svg(chart, 'path', { class: 'ct-plot-line', fill: 'none' });
    const markers = svg(chart, 'g', { class: 'ct-plot-points' });
    let path = '', join = false;
    for (const { time, value } of points) {
      if (value === null) { join = false; continue; }
      const cx = x(time), cy = y(value);
      path += (join ? 'L' : 'M') + cx + ' ' + cy;
      join = true;
      const dot = svg(markers, 'circle', { cx, cy, r: points.length > w / 12 ? 1.6 : 4 });
      svg(dot, 'title', {}, new Date(time).toISOString() + ' · ' + value + ' ' + this.unit);
    }
    line.setAttribute('d', path);
    this._plot.replaceChildren(fragment);
  }

  /** Disconnect sizing and restore the original content. */
  destroy() {
    this._events?.abort();
    this._events = null;
    this._observer?.disconnect();
    if (this._frame != null) this.host.ownerDocument.defaultView.cancelAnimationFrame(this._frame);
    this._frame = null;
    this._release?.();
    this._release = this._observer = this._plot = this._body = this._summary = null;
  }
}
