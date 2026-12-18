/**
 * GameGuide — configurable game sites with an interactive roster, equipment, teams and crafting.
 * @module lib/game-guide
 * @version 0.4.0
 * @example
 * import { GameGuide } from '@whykusanagi/corrupted-theme/game-guide';
 * new GameGuide(host, { preset: 'rpg', characters: [{ id: 'r', name: 'Rune', tier: 3 }] }).init();
 */
import { element, label, distinct, mount, uniqueId } from './_view.js';
import { button, viewParams } from './_guide-controls.js';
import { affinities, paletteFor } from './_game-palette.js';
import { catalog, settings } from './_game-model.js';
import { GameCatalog } from './_game-catalog.js';
import { TeamBuilder, RecipeBook } from './_game-tools.js';

export { GameCatalog, GameProfile } from './_game-catalog.js';
export { TeamBuilder, RecipeBook } from './_game-tools.js';
export { DataExplorer } from './data-explorer.js';

/**
 * Create a reusable site palette with independent rarity and element presets.
 * @param {object|string} options - Preset name or preset, rarity, elements, tiers and colors
 * @returns {object} Frozen palette with grade, element, rarityBadge and elementBadge helpers
 */
export function createGamePalette(options) {
  return paletteFor(options);
}

/** Render only sections supplied by the title. */
export class GameGuide {
  /**
   * @param {HTMLElement} host - Container with optional fallback content
   * @param {object} options
   * @param {string} [options.preset='rpg'] - rpg, tactics or collection
   * @param {object[]} [options.characters] - Members with stable id, name and optional stats
   * @param {object[]} [options.items] - Inventory cards
   * @param {object[]} [options.recipes] - Craftable outputs
   * @param {number} [options.pageSize=24] - Cards per page
   * @param {number} [options.slots] - Override team capacity, zero hides the team builder
   * @param {object} [options.labels] - Override individual section or field labels
   * @param {object|string} [options.palette] - Shared game palette or preset name
   * @param {object} [options.colors] - Element names mapped to six-digit hex colors
   * @param {Array} [options.tiers] - Ordered labels or custom label and color pairs
   * @param {Function} [options.canEquip] - Test whether a character can use an item
   * @param {string} [options.resultTitle] - Heading for calculated team measurements
   * @param {Function} [options.calculate] - Return named team measurements from selected slots
   * @param {string} [options.stateKey] - Opt into public, shareable query parameters
   */
  constructor(host, options) {
    this.host = host;
    this.options = options;
    this.theme = settings(options);
  }

  init() {
    if (this._release) return this;
    const { options, theme } = this;
    const children = [];
    const cleanup = () => children.reverse().forEach(child => child.destroy());
    try {
      this._release = mount(this.host, fragment => {
        const root = element(fragment, 'div', 'ct-game ct-game-guide');
        root.dataset.preset = theme.preset;
        const add = (id, Component, props = {}) => {
          const panel = element(root, 'div', 'ct-guide-panel');
          panel.dataset.section = id;
          panel.dataset.label = theme.names[id];
          const stateKey = options.stateKey === undefined ? undefined : options.stateKey + '-' + id;
          const child = new Component(panel, { ...options, ...props, stateKey });
          children.push(child);
          child.init();
        };
        if (options.characters?.length) add('roster', GameCatalog, { records: options.characters, items: false });
        if (options.items?.length) add('items', GameCatalog, { records: options.items, items: true });
        if (theme.slots && options.characters?.length) add('team', TeamBuilder);
        if (options.recipes?.length) add('crafting', RecipeBook);
        if (!children.length) throw new RangeError('Provide characters, items or recipes');
        if (children.length > 1) children.push(new GuideTabs(root, { stateKey: options.stateKey }).init());
      });
      this._cleanup = cleanup;
    } catch (error) {
      cleanup();
      throw error;
    }
    return this;
  }

  destroy() {
    this._cleanup?.();
    this._release?.();
    this._release = this._cleanup = null;
  }
}

/** Enhance direct children with data-section and data-label. Original panels remain readable without JS. */
export class GuideTabs {
  /**
   * @param {HTMLElement} host - Container for this view
   * @param {object} options
   * @param {string} [options.title='Guide sections'] - Accessible name of the tab list
   * @param {string} [options.stateKey] - Public URL prefix
   */
  constructor(host, options = {}) {
    this.host = host;
    this.options = options;
  }

  init() {
    if (this._release) return this;
    const panels = [...this.host.children].filter(node => node.hasAttribute('data-section'));
    const ids = distinct(panels.map(panel => panel.dataset.section));
    const labels = panels.map(panel => label(panel.dataset.label));
    const state = viewParams(this.host, this.options.stateKey);
    const original = panels.map(node => ['id', 'role', 'aria-labelledby', 'tabindex', 'hidden']
      .map(name => [name, node.getAttribute(name)]));
    const tablist = this.host.ownerDocument.createElement('div');
    tablist.className = 'ct-guide-tabs';
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', this.options.title ?? 'Guide sections');
    const activate = (active, focus) => {
      panels.forEach((panel, i) => {
        tabs[i].tabIndex = active === i ? 0 : -1;
        tabs[i].setAttribute('aria-selected', String(active === i));
        panel.hidden = active !== i;
      });
      if (focus) {
        state.write({ section: ids[active] });
        tabs[active].focus();
      }
    };
    const tabs = panels.map((panel, i) => {
      const tab = button(tablist, labels[i], () => activate(i, true), 'ct-guide-tab');
      tab.id = uniqueId(this.host.ownerDocument);
      if (!panel.id) panel.id = uniqueId(this.host.ownerDocument);
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      tab.onkeydown = event => {
        const last = tabs.length - 1;
        const keys = { Home: 0, End: last, ArrowLeft: i ? i - 1 : last, ArrowRight: i === last ? 0 : i + 1 };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        activate(keys[event.key], true);
      };
      return tab;
    });
    this.host.prepend(tablist);
    activate(Math.max(0, ids.indexOf(state.get('section'))), false);
    this._release = () => {
      tablist.remove();
      panels.forEach((panel, i) => {
        for (const [key, value] of original[i]) {
          if (value === null) panel.removeAttribute(key);
          else panel.setAttribute(key, value);
        }
      });
    };
    return this;
  }

  destroy() {
    this._release?.();
    this._release = null;
  }
}

/** Derive DataExplorer options from a guide without exposing routes, skill text or extra fields. */
export function gameInventory(options) {
  const theme = settings(options);
  const { names } = theme;
  const groups = [
    ['character', names.member, catalog(options.characters ?? [], theme)],
    ['item', names.item, catalog(options.items ?? [], theme)]
  ];
  const stats = new Set(groups.flatMap(([, , rows]) => rows.flatMap(row => Object.keys(row.stats))));
  const affinitiesById = new Map(groups.flatMap(([prefix, , entries]) =>
    entries.map(row => [prefix + ':' + row.id, row.elements])));
  const columns = [
    { key: 'name', label: 'Name', type: 'text' },
    { key: 'category', label: 'Category', type: 'text' },
    { key: 'type', label: names.itemType, type: 'text' },
    { key: 'elements', label: names.element, type: 'text',
      render: (node, value, row) => affinities(node, affinitiesById.get(row.id) ?? [value], theme.palette) },
    { key: 'tier', label: names.tier, type: 'number',
      format: tier => theme.palette.grade(tier).label,
      render: (node, tier) => theme.palette.rarityBadge(node, tier) },
    ...Array.from(stats, key => ({ key: 'stat:' + key, label: key, type: 'number' })),
    { key: 'id', label: 'Record ID', type: 'text' }
  ];
  const rows = groups.flatMap(([prefix, category, entries]) => entries.map(row => ({
    id: prefix + ':' + row.id, name: row.name, category, type: row.type ?? null,
    elements: row.elements.join(' + ') || null, tier: row.tier ?? null,
    ...Object.fromEntries(Array.from(stats, key => ['stat:' + key, Object.hasOwn(row.stats, key) ? row.stats[key] : null]))
  })));
  return { title: 'Inventory', columns, rows, facets: ['category', 'type', 'tier'], rowKey: 'id' };
}
