/**
 * DataTable — searchable, sortable native table with paged rows and a full filtered snapshot.
 * @module lib/data-table
 * @version 0.4.0
 * @example
 * import { DataTable } from '@whykusanagi/corrupted-theme/data-table';
 * const table = new DataTable(host, {
 *   title: 'Requests', columns: [{ key: 'n', label: 'Count', type: 'number' }],
 *   rows: [{ n: 12 }, { n: 2 }]
 * }).init();
 * table.setView({ sort: { key: 'n', dir: 'asc' } });
 */
import { distinct, element, label, list, measure, mount, tableFrame } from './_view.js';

const collator = new Intl.Collator('en');

function positive(n) {
  if (!Number.isSafeInteger(n) || n < 1) throw new RangeError('Expected a positive integer');
  return n;
}

function field(type, value) {
  if (type === 'number') return measure(value);
  if (value !== null && typeof value !== 'string') throw new TypeError('Expected text or null');
  return value;
}

function sameFields(a, b) {
  return Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(key => Object.hasOwn(b, key) && a[key] === b[key]);
}

/**
 * @param {HTMLElement} host - Container to enhance
 * @param {object} options
 * @param {string} options.title - Table caption
 * @param {object[]} options.columns - Unique key, label and type ('text' or 'number') per column
 * @param {object[]} options.rows - Records with a value or explicit null for every column
 * @param {number} [options.pageSize=25] - Rows per page
 * @param {Function} [options.onInspect] - Add a Details button. Receives a row copy, its button and zero-based match index.
 * @param {Function} [options.onChange] - Receives query, filters, sort, page, total and all matches on mount and change
 */
export class DataTable {
  constructor(host, options) {
    this.host = host;
    this.title = label(options.title);
    this.columns = list(options.columns).map(({ key, label: name, type, format, render }) => {
      if (!['text', 'number'].includes(type)) throw new TypeError('Invalid column type');
      const column = { key, label: label(name), type };
      for (const [prop, fn] of Object.entries({ format, render })) {
        if (fn === undefined) continue;
        if (typeof fn !== 'function') throw new TypeError('Invalid column ' + prop);
        column[prop] = fn;
      }
      return column;
    });
    distinct(this.columns.map(c => c.key));
    this.types = new Map(this.columns.map(c => [c.key, c.type]));
    this.pageSize = positive(options.pageSize === undefined ? 25 : options.pageSize);
    if (options.onChange !== undefined && typeof options.onChange !== 'function') throw new TypeError('Invalid onChange');
    this.onChange = options.onChange;
    if (options.onInspect !== undefined && typeof options.onInspect !== 'function') throw new TypeError('Invalid onInspect');
    this.onInspect = options.onInspect;
    this.visible = new Set(this.types.keys());
    this.view = { query: '', filters: {}, sort: null, page: 1 };
    this.setData(options.rows);
  }

  /** Render the initial view and notify once. */
  init() {
    if (this._release) return this;
    this._release = mount(this.host, fragment => {
      this._events = new AbortController();
      const { signal } = this._events;
      const root = element(fragment, 'div', 'ct-table ct-data-table');
      const headings = this.columns.map(() => '');
      if (this.onInspect) headings.push('Record');
      const { headers, body } = tableFrame(root, this.title, headings);
      this._headers = headers;
      this._body = body;
      this._arrows = this.columns.map(({ key, label, type }, i) => {
        const th = headers[i];
        if (type === 'number') th.className = 'ct-num';
        const button = element(th, 'button', '', label);
        button.type = 'button';
        button.addEventListener('click', () => {
          const current = this.view.sort;
          const dir = current?.key === key && current.dir === 'asc' ? 'desc' : 'asc';
          this.setView({ sort: { key, dir } });
        }, { signal });
        const arrow = element(button, 'span');
        arrow.setAttribute('aria-hidden', 'true');
        return arrow;
      });
      const pager = element(root, 'div', 'ct-pager');
      const control = (text, step) => {
        const button = element(pager, 'button', '', text);
        button.type = 'button';
        button.addEventListener('click', () => this.setView({ page: this.view.page + step }), { signal });
        return button;
      };
      this._prev = control('Previous', -1);
      this._status = element(pager, 'span');
      this._status.setAttribute('role', 'status');
      this._next = control('Next', 1);
      this._render();
    });
    this._notify();
    return this;
  }

  /**
   * Replace the data, retaining criteria and clamping the page.
   * @param {object[]} rows - Records matching the declared columns
   */
  setData(rows) {
    const next = list(rows).map(row => {
      if (!row || typeof row !== 'object' || Array.isArray(row)) throw new TypeError('Invalid row');
      return Object.fromEntries(this.columns.map(({ key, type }) => {
        if (!Object.hasOwn(row, key)) throw new TypeError('Missing field: ' + key);
        return [key, field(type, row[key])];
      }));
    });
    if (this.rows?.length === next.length && next.every((r, i) => sameFields(r, this.rows[i]))) return this;
    this.rows = next;
    this._select();
    return this;
  }

  /**
   * Change search, exact filters, order or one-based page. Reset with '', {}, null and 1.
   * @param {object} patch - Optional query, filters, sort ({key, dir: 'asc' or 'desc'} or null), page
   */
  setView(patch) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch) ||
      Object.keys(patch).some(key => !Object.hasOwn(this.view, key))) throw new TypeError('Invalid view');
    const old = this.view;
    const { query, filters, sort, page } = { ...old, ...patch };
    if (typeof query !== 'string' || !filters || typeof filters !== 'object' ||
        ![Object.prototype, null].includes(Object.getPrototypeOf(filters))) {
      throw new TypeError('Invalid criteria');
    }
    for (const [key, value] of Object.entries(filters)) {
      if (!this.types.has(key)) throw new RangeError('Unknown filter: ' + key);
      field(this.types.get(key), value);
    }
    if (sort !== null && (!this.types.has(sort?.key) || !['asc', 'desc'].includes(sort.dir))) {
      throw new RangeError('Invalid sort');
    }
    const changed = query !== old.query || !sameFields(filters, old.filters) ||
      sort?.key !== old.sort?.key || sort?.dir !== old.sort?.dir;
    const requested = changed && !Object.hasOwn(patch, 'page') ? 1 : positive(page);
    if (!changed && this._clamp(requested) === old.page) return this;
    this.view = { query, filters: { ...filters }, sort: sort && { key: sort.key, dir: sort.dir }, page: requested };
    this._select(changed);
    return this;
  }

  /** Display a nonempty subset of declared keys. Filtering still uses the complete record. */
  setColumns(keys) {
    const next = distinct(list(keys));
    if (next.some(key => !this.types.has(key))) throw new RangeError('Unknown column');
    this.visible = new Set(next);
    if (this._release) this._render();
    return this;
  }

  // Keep numeric sorting and exact filters on the original value.
  _display(column, value) {
    return value !== null && column.format ? String(column.format(value)) : value;
  }

  _cell(node, column, row) {
    const value = row[column.key];
    if (column.render && value !== null) column.render(node, value, { ...row });
    else node.textContent = this._display(column, value) ?? 'No data';
  }

  _clamp(page) {
    return Math.min(page, Math.max(1, Math.ceil(this.matches.length / this.pageSize)));
  }

  _select(recompute = true) {
    const { query, filters, sort } = this.view;
    if (recompute) {
      const needle = query.toLowerCase();
      const fields = Object.entries(filters);
      this.matches = this.rows.filter(row =>
        (!needle || this.columns.some(col =>
          (col.type === 'text' || col.format) && this._display(col, row[col.key])?.toLowerCase().includes(needle))) &&
        fields.every(([key, value]) => row[key] === value));
      if (sort) {
        const { key, dir } = sort;
        const numeric = this.types.get(key) === 'number';
        this.matches.sort((a, b) => {
          const x = a[key], y = b[key];
          if (x === y) return 0;
          if (x === null || y === null) return x === null ? 1 : -1;
          return (dir === 'asc' ? 1 : -1) * (numeric ? x - y : collator.compare(x, y));
        });
      }
    }
    this.view.page = this._clamp(this.view.page);
    if (this._release) {
      this._render();
      this._notify();
    }
  }

  _notify() {
    const { query, filters, sort, page } = this.view;
    this.onChange?.({ query, page, filters: { ...filters }, sort: sort && { ...sort },
      total: this.rows.length, matches: this.matches.map(row => ({ ...row })) });
  }

  _render() {
    const { sort, page } = this.view;
    const n = this.matches.length;
    const start = (page - 1) * this.pageSize;
    this.columns.forEach(({ key }, i) => {
      this._headers[i].hidden = !this.visible.has(key);
      const dir = sort?.key === key ? sort.dir : null;
      if (dir) this._headers[i].setAttribute('aria-sort', dir === 'asc' ? 'ascending' : 'descending');
      else this._headers[i].removeAttribute('aria-sort');
      this._arrows[i].textContent = dir === 'asc' ? ' ↑' : dir === 'desc' ? ' ↓' : ' ↕';
    });
    const fragment = this.host.ownerDocument.createDocumentFragment();
    this._inspectButtons = [];
    for (const [offset, row] of this.matches.slice(start, start + this.pageSize).entries()) {
      const tr = element(fragment, 'tr');
      for (const column of this.columns) {
        if (!this.visible.has(column.key)) continue;
        const td = element(tr, 'td', column.type === 'number' ? 'ct-num' : '');
        this._cell(td, column, row);
      }
      if (this.onInspect) {
        const button = element(element(tr, 'td'), 'button', '', 'Details');
        this._inspectButtons.push(button);
        button.type = 'button';
        button.setAttribute('aria-haspopup', 'dialog');
        const first = this.columns.find(col => this.visible.has(col.key));
        button.setAttribute('aria-label', 'Details · ' + (this._display(first, row[first.key]) ?? 'No data'));
        button.onclick = () => {
          if (this._body?.contains(button)) this.onInspect({ ...row }, button, start + offset);
        };
      }
    }
    this._body.replaceChildren(fragment);
    const focus = this.host.ownerDocument.activeElement;
    this._prev.disabled = page === 1;
    this._next.disabled = start + this.pageSize >= n;
    // Disabled buttons lose focus. Keep keyboard users at the pager.
    if ((focus === this._next || focus === this._prev) && focus.disabled) {
      const other = focus === this._next ? this._prev : this._next;
      (other.disabled ? this._headers.find(th => !th.hidden).querySelector('button') : other).focus();
    }
    this._status.textContent = n
      ? n + ' of ' + this.rows.length + ' rows · Page ' + page + ' of ' + Math.ceil(n / this.pageSize)
      : this.rows.length ? 'No matching rows' : 'No data';
  }

  /** Restore the original content. */
  destroy() {
    this._events?.abort();
    this._events = null;
    this._release?.();
    this._inspectButtons = null;
    this._release = this._headers = this._arrows = this._body = this._prev = this._next = this._status = null;
  }
}
