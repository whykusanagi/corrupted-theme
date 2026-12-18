/**
 * DataExplorer — filter and inspect tabular records with shareable views.
 * @module lib/data-explorer
 * @version 0.4.0
 * @example
 * new DataExplorer(host, { title: 'Inventory', columns, rows, facets: ['type'], stateKey: 'inventory' }).init();
 */
import { DataTable } from './data-table.js';
import { distinct, element, list, mount, uniqueId } from './_view.js';
import { button, control, option, viewParams } from './_guide-controls.js';

/**
 * @param {HTMLElement} host - Container for the controls and native table
 * @param {object} options
 * @param {string} options.title - Table caption
 * @param {object[]} options.columns - Declared DataTable columns, including all inspectable fields
 * @param {object[]} options.rows - Ordered records with text, numbers or null
 * @param {string[]} [options.facets] - Exact filter keys
 * @param {string} [options.stateKey] - Unique public query parameter prefix
 * @param {string} [options.rowKey] - Unique public field to share an open record
 * @param {number} [options.pageSize=25] - Rows per page
 */
export class DataExplorer {
  constructor(host, options) {
    this.host = host;
    this.stateKey = options.stateKey;
    this.table = new DataTable(null, {
      title: options.title, columns: options.columns, rows: options.rows, pageSize: options.pageSize,
      onChange: snapshot => { this.results = snapshot.matches; this._save(); },
      onInspect: (_, trigger, index) => this._inspect(index, trigger)
    });
    this.rowKey = options.rowKey;
    if (this.rowKey !== undefined) {
      if (!this.table.types.has(this.rowKey)) throw new RangeError('Unknown row key');
      const ids = this.table.rows.map(row => row[this.rowKey]);
      if (ids.some(id => id === null || id === '') || new Set(ids).size !== ids.length) {
        throw new RangeError('Expected unique nonempty record identifiers');
      }
    }
    this.facets = list(options.facets ?? []);
    if (this.facets.length) distinct(this.facets);
    if (this.facets.some(key => !this.table.types.has(key))) throw new RangeError('Unknown facet');
  }

  init() {
    if (this._release) return this;
    const table = this.table;
    const state = this._state = viewParams(this.host, this.stateKey);
    this._release = mount(this.host, fragment => {
      const root = element(fragment, 'div', 'ct-explorer');
      const tools = element(root, 'div', 'ct-guide-tools');
      const query = control(tools, 'Search', 'search');
      query.placeholder = 'Search text fields';
      query.value = state.get('q') ?? '';
      query.oninput = () => table.setView({ query: query.value });
      const menus = this.facets.map(key => {
        const column = table.columns.find(c => c.key === key);
        const menu = control(tools, column.label);
        option(menu, '', 'All');
        const values = new Map();
        for (const value of new Set(table.rows.map(row => row[key]))) {
          // Prefix the value so zero, null and an empty string remain distinct.
          const token = value === null ? '-' : '=' + value;
          values.set(token, value);
          option(menu, token, value === '' ? 'Empty text' : table._display(column, value));
        }
        const initial = state.get('f-' + key);
        if (values.has(initial)) menu.value = initial;
        menu.onchange = () => table.setView({ filters: filters() });
        return { menu, key, values };
      });
      this._menus = menus;
      const filters = () => Object.fromEntries(menus.filter(m => m.menu.value)
        .map(m => [m.key, m.values.get(m.menu.value)]));
      button(tools, 'Reset', () => {
        query.value = '';
        for (const { menu } of menus) menu.value = '';
        for (const box of checks) box.checked = true;
        updateColumns();
        table.setView({ query: '', filters: {}, sort: null, page: 1 });
        query.focus();
      });
      const picker = element(root, 'details', 'ct-column-picker');
      const summary = element(picker, 'summary');
      const choices = element(picker, 'div');
      const saved = new Set(state.all('show').filter(key => table.types.has(key)));
      const checks = table.columns.map(({ key, label }) => {
        const field = element(choices, 'label');
        const input = element(field, 'input');
        input.type = 'checkbox';
        input.value = key;
        input.checked = !saved.size || saved.has(key);
        element(field, 'span', '', label);
        input.onchange = () => updateColumns();
        return input;
      });
      const updateColumns = () => {
        const visible = checks.filter(box => box.checked).map(box => box.value);
        for (const box of checks) box.disabled = box.checked && visible.length === 1;
        summary.textContent = 'Columns · ' + visible.length + ' of ' + checks.length;
        table.setColumns(visible);
        if (table.view.sort && !table.visible.has(table.view.sort.key)) table.setView({ sort: null });
        this._save();
      };
      updateColumns();
      const key = state.get('sort');
      const page = Number(state.get('page'));
      table.setView({
        query: query.value, filters: filters(), page: Number.isSafeInteger(page) && page > 0 ? page : 1,
        sort: table.visible.has(key) ? { key, dir: state.get('dir') === 'desc' ? 'desc' : 'asc' } : null
      });
      table.host = element(root, 'div');
      table.init();
      this.dialog = element(root, 'dialog', 'ct-record-drawer');
      const id = uniqueId(root.ownerDocument);
      this.dialog.setAttribute('aria-labelledby', id);
      const bar = element(this.dialog, 'div', 'ct-record-bar');
      this._title = element(bar, 'h2');
      this._title.id = id;
      const close = button(bar, 'Close', () => this.dialog.close());
      close.autofocus = true;
      this._fields = element(this.dialog, 'dl');
      const steps = element(this.dialog, 'div', 'ct-record-bar');
      this._prev = button(steps, 'Previous row', () => this._move(-1));
      this._next = button(steps, 'Next row', () => this._move(1));
      this._title.setAttribute('aria-live', 'polite');
      this.dialog.onclose = () => {
        if (this.rowKey) state.write({ record: null });
        this._trigger?.focus();
      };
    });
    if (this.rowKey && state.get('record') !== null) {
      const id = state.get('record');
      const index = this.results.findIndex(row => String(row[this.rowKey]) === id);
      if (index >= 0) {
        table.setView({ page: Math.floor(index / table.pageSize) + 1 });
        this._inspect(index, table._inspectButtons[index % table.pageSize]);
      }
    }
    return this;
  }

  _save() {
    if (!this._release) return;
    const { query, page, sort } = this.table.view;
    const entries = this._menus.map(({ menu, key }) => ['f-' + key, menu.value]);
    this._state.write({ ...Object.fromEntries(entries), q: query, page: page === 1 ? null : page,
      sort: sort?.key, dir: sort?.dir, show: this.table.visible.size === this.table.columns.length ? [] : [...this.table.visible] });
  }

  _inspect(index, trigger) {
    this._trigger = trigger;
    this._index = index;
    this._move(0);
    this.dialog.showModal();
  }

  _move(step) {
    this._index += step;
    if (this.rowKey) this._state.write({ record: this.results[this._index][this.rowKey] });
    this._title.textContent = 'Record ' + (this._index + 1) + ' of ' + this.results.length;
    this._fields.replaceChildren();
    for (const column of this.table.columns) {
      element(this._fields, 'dt', '', column.label);
      this.table._cell(element(this._fields, 'dd'), column, this.results[this._index]);
    }
    this._prev.disabled = this._index === 0;
    this._next.disabled = this._index === this.results.length - 1;
    if (step && (step < 0 ? this._prev : this._next).disabled) (step < 0 ? this._next : this._prev).focus();
    this.dialog.scrollTop = 0;
  }

  destroy() {
    if (this.dialog) this.dialog.onclose = null;
    if (this.dialog?.open) this.dialog.close();
    this.table.destroy();
    this._release?.();
    this._release = this._menus = this._trigger = this.results = this.dialog = null;
  }
}
