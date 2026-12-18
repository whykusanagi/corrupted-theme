import { element, mount } from './_view.js';
import { button, control, option, picture, viewParams } from './_guide-controls.js';
import { affinities } from './_game-palette.js';
import { catalog, settings } from './_game-model.js';

function surface(parent, tag, name, theme) {
  const node = element(parent, tag, 'ct-game ' + name);
  node.dataset.preset = theme.preset;
  return node;
}

function decorate(node, record, theme, items) {
  const [primary, secondary] = record.elements;
  const tone = value => theme.palette.element(value) ?? 'var(--ct-game-accent)';
  const first = items && record.tier ? theme.palette.grade(record.tier).hex : tone(primary);
  node.style.setProperty('--ct-first', first);
  node.style.setProperty('--ct-second', !items && secondary ? tone(secondary) : first);
}

function identity(parent, record, theme) {
  const meta = element(parent, 'span', 'ct-game-meta');
  if (record.type) element(meta, 'span', '', record.type);
  if (record.elements.length) affinities(meta, record.elements, theme.palette);
  if (record.tier) theme.palette.rarityBadge(meta, record.tier);
}

function skillCard(parent, skill) {
  const tile = element(parent, 'section', 'ct-skill');
  element(tile, 'h4', '', skill.name);
  element(tile, 'p', '', skill.description);
  if (!skill.values.length) return;
  const tools = element(tile, 'div', 'ct-guide-tools');
  const level = control(tools, 'Level');
  level.setAttribute('aria-label', 'Level · ' + skill.name);
  skill.values.forEach((_, i) => option(level, String(i), i + 1));
  const value = element(tools, 'output');
  level.onchange = () => {
    const n = skill.values[Number(level.value)];
    value.textContent = n === null ? 'No data' : n + skill.unit;
  };
  level.value = '0';
  level.onchange();
}

/** A portrait, labelled stats and interactive skill levels. */
export class GameProfile {
  /**
   * @param {HTMLElement} host - Container for this view
   * @param {object} options
   * @param {object} options.record - One character or item with id and name
   * @param {object} [options.maxima] - Upper bounds keyed by stat name
   * @param {boolean} [options.compact=false] - Use a narrow portrait and tighter spacing
   * @param {boolean} [options.items=false] - Show inventory styling
   * @param {object|string} [options.palette] - Shared game palette or preset name
   * @param {string} [options.preset='rpg'] - rpg, tactics or collection
   */
  constructor(host, options) {
    this.host = host;
    this.theme = settings(options);
    this.record = catalog([options.record], this.theme)[0];
    this.maxima = options.maxima ?? {};
    this.compact = options.compact === true;
    this.items = options.items === true;
  }

  init() {
    if (this._release) return this;
    const record = this.record;
    this._release = mount(this.host, fragment => {
      const panel = surface(fragment, 'article', 'ct-game-profile', this.theme);
      if (this.compact) panel.classList.add('ct-profile-compact');
      decorate(panel, record, this.theme, this.items);
      picture(element(panel, 'div', 'ct-game-portrait'), record);
      const info = element(panel, 'div', 'ct-profile-info');
      element(info, 'h3', '', record.name);
      identity(info, record, this.theme);
      if (record.description) element(info, 'p', '', record.description);
      const stats = element(info, 'dl', 'ct-game-stats');
      for (const [key, value] of Object.entries(record.stats)) {
        const row = element(stats, 'div');
        element(row, 'dt', '', key);
        element(row, 'dd', '', value);
        const max = Object.hasOwn(this.maxima, key) ? this.maxima[key] : null;
        if (value !== null && value >= 0 && Number.isFinite(max) && max > 0 && max >= value) {
          const bar = element(row, 'dd', 'ct-game-bar');
          const meter = element(bar, 'meter');
          meter.max = max;
          meter.value = value;
          meter.setAttribute('aria-label', key + ' out of ' + max);
        }
      }
      if (record.skills.length) {
        const skills = element(info, 'div', 'ct-skills');
        for (const skill of record.skills) skillCard(skills, skill);
      }
    });
    return this;
  }

  destroy() {
    this._release?.();
    this._release = null;
  }
}

/** Searchable roster or inventory with shareable profile selection. */
export class GameCatalog {
  /**
   * @param {HTMLElement} host - Container for this view
   * @param {object} options
   * @param {object[]} options.records - Characters or inventory entries with id and name
   * @param {boolean} [options.items=false] - Show inventory styling
   * @param {object|string} [options.palette] - Shared game palette or preset name
   * @param {string} [options.preset='rpg'] - rpg, tactics or collection
   * @param {number} [options.pageSize=24] - Cards per page
   * @param {string} [options.stateKey] - Public URL prefix
   */
  constructor(host, options) {
    this.host = host;
    this.options = options;
    this.theme = settings(options);
    this.rows = catalog(options.records, this.theme);
    this.pageSize = options.pageSize ?? 24;
    if (!Number.isSafeInteger(this.pageSize) || this.pageSize < 1) throw new RangeError('Invalid page size');
    this.maxima = Object.create(null);
    for (const row of this.rows) {
      for (const [key, value] of Object.entries(row.stats)) {
        if (value !== null) this.maxima[key] = Math.max(value, this.maxima[key] ?? 0);
      }
    }
  }

  init() {
    if (this._release) return this;
    const { names, levels } = this.theme;
    const { items, stateKey } = this.options;
    const state = viewParams(this.host, stateKey);
    this._release = mount(this.host, fragment => {
      const root = surface(fragment, 'div', 'ct-game-catalog', this.theme);
      const list = element(root, 'div');
      const tools = element(list, 'div', 'ct-guide-tools');
      const query = control(tools, 'Search', 'search');
      query.placeholder = 'Name or alias';
      query.value = state.get('q') ?? '';
      const menus = [];
      const facet = (key, title, getter, display = v => v) => {
        const values = new Set(this.rows.flatMap(getter));
        if (!values.size) return;
        const menu = control(tools, title);
        option(menu, '', 'All');
        const choices = [...values];
        if (key === 'tier') choices.sort((a, b) => Number(b) - Number(a));
        for (const v of choices) option(menu, v, display(v));
        if (values.has(state.get(key))) menu.value = state.get(key);
        menus.push({ key, menu, getter });
      };
      facet('type', items ? names.itemType : names.type, row => row.type ? [row.type] : []);
      facet('element', names.element, row => row.elements);
      facet('tier', names.tier, row => row.tier ? [String(row.tier)] : [], tier => levels[tier - 1]);
      const order = control(tools, 'Sort by');
      for (const [key, title] of [['original', 'Default'], ['name', 'Name'], ['tier', names.tier]]) option(order, key, title);
      order.value = ['name', 'tier'].includes(state.get('order')) ? state.get('order') : 'original';
      button(tools, 'Reset', () => {
        query.value = '';
        order.value = 'original';
        for (const { menu } of menus) menu.value = '';
        draw(true);
        query.focus();
      });
      const status = element(list, 'p', 'ct-game-count');
      status.setAttribute('role', 'status');
      const grid = element(list, 'div', 'ct-game-grid');
      if (items) grid.classList.add('ct-item-grid');
      const pager = element(list, 'div', 'ct-pager');
      const savedPage = Number(state.get('page'));
      let page = Number.isSafeInteger(savedPage) && savedPage > 0 ? savedPage : 1;
      const changePage = step => {
        page += step;
        draw(true, false);
        grid.querySelector('.ct-game-card')?.focus();
      };
      const previous = button(pager, 'Previous', () => changePage(-1));
      const location = element(pager, 'span');
      const next = button(pager, 'Next', () => changePage(1));
      const detail = element(root, 'div');
      detail.hidden = true;
      let selected;
      const back = button(detail, '← ' + (items ? names.items : names.roster), () => {
        this._profile.destroy();
        this._profile = null;
        detail.hidden = true;
        list.hidden = false;
        state.write({ record: null, page: page === 1 ? null : page });
        selected.focus();
      }, 'btn ghost');
      const target = element(detail, 'div');
      const open = (record, trigger, focus) => {
        selected = trigger;
        this._profile = new GameProfile(target, { ...this.options, record, maxima: this.maxima }).init();
        list.hidden = true;
        detail.hidden = false;
        if (focus) {
          state.write({ record: record.id });
          back.focus();
        }
      };
      const draw = (changed, reset = true) => {
        const needle = query.value.trim().toLowerCase();
        const matches = this.rows.filter(row =>
          [row.name, ...row.aliases].some(text => text.toLowerCase().includes(needle)) &&
          menus.every(({ menu, getter }) => !menu.value || getter(row).includes(menu.value)));
        if (order.value === 'name') matches.sort((a, b) => a.name.localeCompare(b.name));
        if (order.value === 'tier') matches.sort((a, b) => (b.tier ?? 0) - (a.tier ?? 0));
        const pages = Math.max(1, Math.ceil(matches.length / this.pageSize));
        page = changed && reset ? 1 : Math.min(page, pages);
        const initial = changed ? null : state.get('record');
        if (initial !== null) {
          const index = matches.findIndex(row => !row.href && row.id === initial);
          if (index !== -1) page = Math.floor(index / this.pageSize) + 1;
        }
        const start = (page - 1) * this.pageSize;
        const end = Math.min(start + this.pageSize, matches.length);
        previous.disabled = page === 1;
        next.disabled = page === pages;
        pager.hidden = pages === 1;
        location.textContent = 'Page ' + page + ' of ' + pages;
        const range = pages === 1 ? String(matches.length) : (start + 1) + '–' + end;
        status.textContent = matches.length ? range + ' of ' + (pages === 1 ? this.rows.length : matches.length) + ' records' : 'No matching records';
        grid.replaceChildren();
        for (const row of matches.slice(start, end)) {
          const card = row.href ? element(grid, 'a', 'ct-game-card')
            : button(grid, '', () => open(row, card, true), 'ct-game-card');
          if (row.href) card.href = row.href;
          decorate(card, row, this.theme, items);
          const art = element(card, 'span', 'ct-game-portrait');
          picture(art, row);
          const copy = element(card, 'span', 'ct-game-copy');
          element(copy, 'strong', '', row.name);
          identity(copy, row, this.theme);
          if (items && row.description) element(copy, 'span', 'ct-item-description', row.description);
          if (!row.href && initial === row.id) open(row, card, false);
        }
        if (changed) state.write({ q: query.value, order: order.value === 'original' ? null : order.value,
          record: null, page: page === 1 ? null : page, ...Object.fromEntries(menus.map(({ key, menu }) => [key, menu.value])) });
      };
      query.oninput = () => draw(true);
      for (const menu of [order, ...menus.map(entry => entry.menu)]) menu.onchange = () => draw(true);
      draw(false);
    });
    return this;
  }

  destroy() {
    this._profile?.destroy();
    this._profile = null;
    this._release?.();
    this._release = null;
  }
}
