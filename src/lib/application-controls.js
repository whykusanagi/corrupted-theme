/**
 * Native form controls, accessible results and UTC ranges. Each factory
 * mounts in an empty host and returns a handle with destroy().
 * @module lib/application-controls
 */
import { element, uniqueId } from './_view.js';
import { button, control, field, records, status } from './_control.js';
import { ScrollTicks } from './scroll-ticks.js';

/**
 * Pick, drop or paste one local file. The application owns processing.
 * @param {HTMLElement} host
 * @param {object} options
 * @param {Function} options.onFile - Receives the file and a per-attempt AbortSignal.
 * @param {string[]} [options.types] - Exact MIME types. Empty accepts any type.
 * @param {number} [options.maxBytes] - Maximum accepted size.
 */
export function filePicker(host, { types = [], maxBytes = Infinity, onFile, onClear, label = 'Choose a file' }) {
  return control(host, (root, signal) => {
    const input = field(root, label, 'file');
    input.accept = types.join(',');
    const hint = element(root, 'p', '', 'Drop one file here or focus the picker and paste.');
    hint.id = uniqueId(root.ownerDocument);
    input.setAttribute('aria-describedby', hint.id);
    const live = status(root);
    let current, attempt;
    const clear = button(root, 'Clear', reset);
    const retry = button(root, 'Retry', () => process([current]));
    retry.hidden = clear.hidden = true;
    function reset({ focus = true } = {}) {
      attempt?.abort();
      current = undefined;
      input.value = '';
      retry.hidden = clear.hidden = true;
      live.textContent = 'Selection cleared.';
      if (focus) input.focus();
      onClear?.();
    }
    async function process(files) {
      attempt?.abort();
      if (root.ownerDocument.activeElement === retry) input.focus();
      retry.hidden = true;
      const file = files[0];
      input.value = '';
      if (files.length !== 1 || !file) live.textContent = 'Choose one file.';
      else if (types.length && !types.includes(file.type)) live.textContent = 'Unsupported file type.';
      else if (file.size > maxBytes) live.textContent = 'File is too large.';
      else {
        const request = attempt = new AbortController();
        current = file;
        clear.hidden = false;
        live.textContent = 'Reading ' + current.name;
        try {
          await onFile(current, request.signal);
          if (!request.signal.aborted) live.textContent = current.name;
        } catch {
          if (request.signal.aborted) return;
          live.textContent = 'Could not read ' + current.name;
          retry.hidden = false;
        }
      }
    }
    input.onchange = () => { if (input.files.length) process([...input.files]); };
    root.ondragover = e => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); };
    root.ondrop = e => {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      process([...e.dataTransfer.files]);
    };
    root.onpaste = e => {
      if (root.contains(root.ownerDocument.activeElement) && e.clipboardData?.files.length) {
        e.preventDefault();
        process([...e.clipboardData.files]);
      }
    };
    signal.addEventListener('abort', () => attempt?.abort());
    return { clear: reset };
  });
}

/**
 * Filter a collection using OR within facets and AND between facets.
 * @param {HTMLElement} host
 * @param {object} options
 * @param {object[]} options.items - Records with name and scalar facet fields.
 * @param {string[]} options.facets - Keys in parent-first order.
 * @param {string} [options.collection] - Optional single-choice scope.
 * @param {object} [options.initial] - Facet arrays and an optional collection string keyed by field.
 * @param {boolean} [options.cascade=false] - Count choices against the other active groups.
 * @param {Function} [options.onChange] - Receives matching items and selected values.
 */
export function filterChips(host, { items, facets, collection, cascade = false, initial = {}, onChange }) {
  return control(host, root => {
    const selected = new Map(facets.map(key => [key, new Set()]));
    const scope = collection && element(element(root, 'label', 'ct-control-field', collection), 'select');
    const values = (rows, key) => [...new Set(rows.map(row => String(row[key])))];
    if (scope) for (const key of values(items, collection)) element(scope, 'option', '', key).value = key;
    if (scope && values(items, collection).includes(initial[collection])) scope.value = initial[collection];
    for (const [key, group] of selected) {
      const allowed = new Set(values(items, key));
      if (Array.isArray(initial[key])) for (const value of initial[key]) if (allowed.has(value)) group.add(value);
    }
    const search = field(root, 'Search', 'search');
    const panels = facets.map(key => {
      const group = element(root, 'fieldset');
      element(group, 'legend', '', key);
      return element(group, 'div', 'ct-control-actions');
    });
    button(root, 'Reset filters', reset);
    const live = status(root);
    const scoped = () => scope ? items.filter(row => String(row[collection]) === scope.value) : items;
    const matches = (row, key) => !selected.get(key).size || selected.get(key).has(String(row[key]));
    let results;
    function update(after = -1, notify = true) {
      const rows = scoped();
      // Parent changes prune incompatible descendants. Search never edits selections.
      if ((cascade || scope) && after < facets.length) {
        let valid = rows;
        for (const [i, key] of facets.entries()) {
          const group = selected.get(key);
          if (i > after && group.size) {
            const allowed = new Set(values(valid, key));
            for (const value of group) if (!allowed.has(value)) group.delete(value);
          }
          if (cascade) valid = valid.filter(row => matches(row, key));
        }
      }
      const term = search.value.trim().toLowerCase();
      const visible = rows.filter(row => !term || row.name.toLowerCase().includes(term));
      results = visible.filter(row => facets.every(key => matches(row, key)));
      facets.forEach((key, i) => {
        const counts = new Map();
        for (const row of visible) {
          if (cascade && !facets.every(k => k === key || matches(row, k))) continue;
          const value = String(row[key]);
          counts.set(value, (counts.get(value) || 0) + 1);
        }
        const panel = panels[i];
        const active = panel.contains(root.ownerDocument.activeElement) && root.ownerDocument.activeElement.value;
        panel.replaceChildren();
        for (const value of values(rows, key)) {
          const group = selected.get(key);
          const chip = button(panel, value + ' (' + (counts.get(value) || 0) + ')', () => {
            if (group.has(value)) group.delete(value);
            else group.add(value);
            update(i);
          });
          chip.value = value;
          chip.setAttribute('aria-pressed', String(group.has(value)));
          if (active === value) chip.focus({ preventScroll: true });
        }
      });
      live.textContent = results.length ? results.length + ' results' : 'No results. Change your search or filters.';
      if (notify) onChange?.(results, Object.fromEntries([...selected].map(([k, set]) => [k, [...set]])), scope?.value);
    }
    function reset() {
      for (const group of selected.values()) group.clear();
      search.value = '';
      if (scope) scope.selectedIndex = 0;
      update();
    }
    search.oninput = () => update(facets.length);
    if (scope) scope.onchange = () => update();
    update(-1, false);
    return { reset, get results() { return results; } };
  });
}

/**
 * Mount a labeled inline inspector or modal drawer. Narrow screens use a sheet.
 * @param {HTMLElement} host
 * @param {object} options
 * @param {string} options.title
 * @param {boolean} [options.inline=false]
 * @param {boolean} [options.ticks=false]
 */
export function detailDrawer(host, { title, inline = false, ticks = false }) {
  return control(host, root => {
    const box = element(root, inline ? 'section' : 'dialog', 'ct-inspector');
    const header = element(box, 'header', 'ct-control-actions');
    const heading = element(header, 'h2', '', title);
    heading.id = uniqueId(root.ownerDocument);
    box.setAttribute('aria-labelledby', heading.id);
    const done = button(header, 'Close', close);
    const body = element(element(box, 'div', 'ct-scroll-frame'), 'div', 'ct-scroll-panel');
    body.tabIndex = 0;
    body.setAttribute('role', 'region');
    body.setAttribute('aria-label', title + ' content');
    if (inline) box.hidden = true;
    let source, rail;
    const opened = () => inline ? !box.hidden : box.open;
    function open(trigger = root.ownerDocument.activeElement) {
      if (opened()) return;
      source = trigger;
      if (inline) box.hidden = false;
      else box.showModal();
      rail?.refresh();
      done.focus();
    }
    function close() {
      if (!opened()) return;
      if (inline) box.hidden = true;
      else box.close();
      source?.focus();
    }
    box.oncancel = event => { event.preventDefault(); close(); };
    if (inline) box.onkeydown = event => { if (event.key === 'Escape') close(); };
    return { body, open, close,
      mounted() { if (ticks) rail = new ScrollTicks(body).init(); },
      destroy() { rail?.destroy(); close(); }
    };
  });
}

/**
 * Present loading, empty, no-results, error and ready states in a stable region.
 * @param {HTMLElement} host
 * @param {object} [options]
 * @param {Function} [options.retry]
 */
export function resultRegion(host, { retry, label = 'Results' } = {}) {
  return control(host, root => {
    const live = status(root);
    const panel = element(root, 'section', 'ct-result');
    panel.setAttribute('aria-label', label);
    const loader = element(panel, 'div', 'ct-skeleton');
    loader.setAttribute('aria-hidden', 'true');
    const body = element(panel, 'div');
    const again = button(panel, 'Retry', () => retry?.());
    const names = { loading: 'Loading', empty: 'Nothing here yet', 'no-results': 'No matches', error: 'Unable to load', ready: 'Results ready' };
    function set(state, message) {
      if (!Object.hasOwn(names, state)) throw new TypeError('Unknown result state');
      live.textContent = message ?? names[state];
      loader.hidden = state !== 'loading';
      panel.setAttribute('aria-busy', String(!loader.hidden));
      const hideBody = state !== 'ready';
      const hideRetry = !retry || state !== 'error';
      const active = root.getRootNode().activeElement;
      if ((!body.hidden && hideBody && body.contains(active)) ||
          (!again.hidden && hideRetry && active === again)) {
        panel.tabIndex = -1;
        panel.focus({ preventScroll: true });
      }
      body.hidden = hideBody;
      again.hidden = hideRetry;
    }
    set('empty');
    return { set, body };
  });
}

/**
 * Search fixed choices with native keyboard selection and stable record IDs.
 * @param {HTMLElement} host
 * @param {object} options
 * @param {object[]} options.items - Unique id, name and optional disabled.
 * @param {string} options.label
 * @param {Function} [options.onChange]
 */
export function choiceField(host, { items, label, onChange }) {
  records(items);
  return control(host, root => {
    const search = field(root, 'Search ' + label, 'search');
    const select = element(element(root, 'label', 'ct-control-field', label), 'select');
    select.id = uniqueId(root.ownerDocument);
    search.setAttribute('aria-controls', select.id);
    select.size = 5;
    const live = status(root);
    let selection;
    function filter() {
      const query = search.value.toLowerCase().trim();
      const options = items.filter(item => item.name.toLowerCase().includes(query));
      select.replaceChildren();
      for (const item of options) {
        const option = element(select, 'option', '', item.name);
        option.value = item.id;
        option.disabled = !!item.disabled;
      }
      select.value = selection ?? '';
      live.textContent = options.length ? options.length + ' choices' : 'No choices found';
    }
    select.onchange = () => {
      selection = select.value;
      onChange?.(items.find(item => item.id === selection));
    };
    search.oninput = filter;
    search.onkeydown = event => {
      if (event.key === 'ArrowDown' && select.options.length) {
        event.preventDefault();
        select.focus();
      }
    };
    filter();
    return { get value() { return selection; } };
  });
}

/** Convert inclusive UTC days to a half-open interval. */
export function utcInterval(start, end) {
  const day = value => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Choose both dates');
    const ms = Date.parse(value + 'T00:00:00Z');
    if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) throw new RangeError('Invalid day');
    return ms;
  };
  const from = day(start), until = day(end) + 86400000;
  if (from >= until) throw new RangeError('Start must be on or before end');
  return { from, until };
}

/**
 * Share UTC bounds across charts, tables and heatmaps.
 * @param {HTMLElement} host
 * @param {object} options
 * @param {string} options.start
 * @param {string} options.end
 * @param {object[]} [options.presets] - Named start/end pairs.
 * @param {Function} options.onChange
 */
export function dateRange(host, { start, end, presets = [], onChange }) {
  return control(host, root => {
    const inputs = element(root, 'div', 'ct-control-actions');
    const a = field(inputs, 'Start (UTC)', 'date', start);
    const b = field(inputs, 'End (UTC)', 'date', end);
    const live = status(root);
    function apply() {
      let bounds;
      try { bounds = utcInterval(a.value, b.value); }
      catch (error) { live.textContent = error.message; return; }
      live.textContent = a.value + ' to ' + b.value;
      onChange(bounds);
    }
    a.onchange = b.onchange = apply;
    for (const p of presets) button(inputs, p.name, () => {
      a.value = p.start;
      b.value = p.end;
      apply();
    });
    return { apply, mounted: apply };
  });
}
