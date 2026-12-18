/**
 * Heatmap — an accessible matrix of exact numbers, with a five-step scale and explicit missing values.
 * @module lib/heatmap
 * @version 0.4.0
 * @example
 * import { Heatmap } from '@whykusanagi/corrupted-theme/heatmap';
 * new Heatmap(host, { title: 'Traffic', unit: 'Visits', rowLabels: ['East'],
 *   columnLabels: ['Mon', 'Tue'], values: [[0, null]] }).init();
 */
import { distinct, element, fraction, label, list, measure, mount, tableFrame } from './_view.js';

/**
 * @param {HTMLElement} host - Container to enhance
 * @param {object} options
 * @param {string} options.title - Table caption
 * @param {string} options.unit - Measurement unit
 * @param {string[]} options.rowLabels - Unique row headers
 * @param {string[]} options.columnLabels - Unique column headers
 * @param {Array[]} options.values - Rectangular array of finite numbers or nulls
 */
export class Heatmap {
  constructor(host, options) {
    this.host = host;
    this.title = label(options.title);
    this.unit = label(options.unit);
    this.rowLabels = distinct(list(options.rowLabels));
    this.columnLabels = distinct(list(options.columnLabels));
    this.setData(options.values);
  }

  /** Mount the labelled matrix. */
  init() {
    if (this._release) return this;
    this._release = mount(this.host, fragment => {
      const root = element(fragment, 'div', 'ct-table ct-heatmap');
      this._body = tableFrame(root, this.title + ' · ' + this.unit, [this.unit, ...this.columnLabels]).body;
      this._legend = element(root, 'div', 'ct-legend');
      this._render();
    });
    return this;
  }

  /**
   * Replace the values on the same axes and recompute the scale.
   * @param {Array[]} values - One array per row, or [] for an empty view
   */
  setData(values) {
    const rows = list(values);
    if (rows.length && rows.length !== this.rowLabels.length) throw new RangeError('Wrong row count');
    const next = rows.map(row => {
      const cells = list(row);
      if (cells.length !== this.columnLabels.length) throw new RangeError('Wrong column count');
      return cells.map(measure);
    });
    this.values = next;
    if (this._release) this._render();
    return this;
  }

  _render() {
    let min = Infinity, max = -Infinity;
    for (const row of this.values) {
      for (const v of row) {
        if (v === null) continue;
        min = Math.min(v, min);
        max = Math.max(v, max);
      }
    }
    const fragment = this.host.ownerDocument.createDocumentFragment();
    this.values.forEach((row, i) => {
      const tr = element(fragment, 'tr');
      element(tr, 'th', '', this.rowLabels[i]).scope = 'row';
      for (const v of row) {
        const td = element(tr, 'td', '', v);
        td.dataset.level = v === null ? 'missing' : Math.min(4, Math.floor(fraction(v, min, max) * 5));
      }
    });
    this._body.replaceChildren(fragment);
    const legend = this._legend;
    legend.replaceChildren();
    if (min === Infinity) {
      legend.textContent = 'No observations';
      return;
    }
    element(legend, 'span', '', min === max ? 'All values ' + min : 'Min ' + min);
    const scale = element(legend, 'span', 'ct-heat-scale');
    scale.setAttribute('aria-hidden', 'true');
    for (const bin of min === max ? [2] : [0, 1, 2, 3, 4]) element(scale, 'span').dataset.level = bin;
    if (min !== max) element(legend, 'span', '', 'Max ' + max);
  }

  /** Restore the original content. */
  destroy() {
    this._release?.();
    this._release = this._body = this._legend = null;
  }
}
