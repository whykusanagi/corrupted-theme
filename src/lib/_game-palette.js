import core from '../data/colors.data.js';
import games from '../data/game-palettes.data.js';
import { element, label, list } from './_view.js';

const keyOf = value => label(value).trim().toLowerCase();
const known = new Map();
for (const [color, grade] of Object.entries(games.grades)) {
  for (const name of grade.labels) known.set(keyOf(name), color);
}
const elements = {
  ...games.elements,
  nikke: Object.fromEntries(Object.entries(core.elementalColors)
    .map(([key, hex]) => [key[0].toUpperCase() + key.slice(1), hex]))
};

function lookup(values, name) {
  if (typeof name !== 'string' || !Object.hasOwn(values, name)) throw new RangeError('Unknown game palette entry');
  return values[name];
}

// The label selects a permanent color. The index only selects a local tier and its sort order.
function gradeFor(entry, index) {
  const text = label(typeof entry === 'string' ? entry : entry.label).trim();
  const fixed = known.get(keyOf(text));
  const color = typeof entry === 'string' ? fixed : entry.color;
  if (fixed && color !== fixed) throw new RangeError('Cannot change a reserved rarity color');
  if (typeof entry !== 'string' && !color) throw new TypeError('Expected a rarity color key');
  // Older lists of arbitrary string labels remain usable without inventing a grade for them.
  const swatch = lookup(games.grades, color ?? 'gray');
  return Object.freeze({ tier: index + 1, label: text, color: color ?? 'gray', name: swatch.name, hex: swatch.hex });
}

const presets = {
  corrupted: { rarity: 'standard', elements: 'corrupted' },
  promilia: { rarity: 'standard', elements: 'promilia' },
  nikke: { rarity: 'nikke', elements: 'nikke' }
};

export function paletteFor(options = {}) {
  if (typeof options === 'string') options = { preset: options };
  if (!options || typeof options !== 'object' || Array.isArray(options)) throw new TypeError('Expected palette options');
  const defaults = lookup(presets, options.preset ?? 'corrupted');
  const scale = lookup(games.scales, options.rarity ?? defaults.rarity);
  const grades = Object.freeze(list(options.tiers ?? scale).map(gradeFor));
  const byName = new Map(grades.map(grade => [keyOf(grade.label), grade]));
  if (!grades.length || byName.size !== grades.length) throw new RangeError('Expected distinct tier names');

  const colors = new Map();
  const base = lookup(elements, options.elements ?? defaults.elements);
  for (const source of [base, options.colors ?? {}]) {
    if (typeof source !== 'object' || Array.isArray(source)) throw new TypeError('Expected element colors');
    for (const [name, hex] of Object.entries(source)) {
      if (typeof hex !== 'string' || !/^#[\da-f]{6}$/i.test(hex)) throw new TypeError('Use six-digit hex colors');
      colors.set(keyOf(name), Object.freeze({ name: name.trim(), hex }));
    }
  }

  function grade(value) {
    const match = typeof value === 'string' ? byName.get(keyOf(value))
      : Number.isInteger(value) ? grades[value - 1] : undefined;
    if (!match) throw new RangeError('Unknown tier');
    return match;
  }
  const tone = name => name == null ? undefined : colors.get(keyOf(name))?.hex;
  return Object.freeze({
    grades,
    colors: Object.freeze(Object.fromEntries(Array.from(colors.values(), ({ name, hex }) => [name, hex]))),
    grade,
    element: tone,
    rarityBadge(parent, value) {
      const { label, color, hex } = grade(value);
      const badge = element(parent, 'span', 'ct-game-tier', label);
      badge.dataset.rarity = color;
      badge.style.setProperty('--ct-tier-color', hex);
      return badge;
    },
    elementBadge(parent, name) {
      const hex = tone(name);
      const badge = element(parent, 'span', 'ct-game-element', label(name));
      if (hex) badge.style.setProperty('--ct-element-color', hex);
      return badge;
    }
  });
}

export function sitePalette({ palette, tiers, colors }) {
  if (palette === undefined || typeof palette === 'string') return paletteFor({ preset: palette, tiers, colors });
  if (tiers !== undefined || colors !== undefined) throw new TypeError('Set tiers and colors on the shared palette');
  if (!palette || !Array.isArray(palette.grades) || typeof palette.grade !== 'function' ||
    typeof palette.element !== 'function' || typeof palette.rarityBadge !== 'function' ||
    typeof palette.elementBadge !== 'function') throw new TypeError('Use createGamePalette for a shared palette');
  return palette;
}

export function affinities(parent, names, palette) {
  const group = element(parent, 'span', 'ct-game-elements');
  for (const name of names) palette.elementBadge(group, name);
}
