import { label, list, measure } from './_view.js';
import { sitePalette } from './_game-palette.js';
import { checkResource, records } from './_guide-controls.js';

const presets = {
  rpg: { roster: 'Characters', type: 'Class', element: 'Element', items: 'Equipment', team: 'Party', slots: 3 },
  tactics: { roster: 'Units', type: 'Role', element: 'Faction', items: 'Loadouts', team: 'Squad', slots: 4 },
  collection: { roster: 'Collection', type: 'Category', element: 'Series', items: 'Items', team: 'Lineup', slots: 0 }
};

export function settings(options = {}) {
  const { preset = 'rpg', labels = {}, slots } = options;
  if (typeof preset !== 'string' || !Object.hasOwn(presets, preset)) throw new RangeError('Unknown guide preset');
  const defaults = { itemType: 'Type', member: 'Member', item: 'Item', tier: 'Rarity', crafting: 'Crafting', ...presets[preset] };
  const names = {};
  for (const key of ['roster', 'type', 'element', 'team', 'items', 'crafting', 'tier', 'itemType', 'member', 'item']) {
    names[key] = label(labels[key] ?? defaults[key]);
  }
  const count = slots ?? defaults.slots;
  if (!Number.isInteger(count) || count < 0 || count > 12) throw new RangeError('Expected 0–12 slots');
  const palette = sitePalette(options);
  const levels = palette.grades.map(grade => grade.label);
  return { preset, names, slots: count, palette, levels };
}

export function catalog(entries, theme) {
  return records(entries).map(entry => {
    checkResource(entry.image);
    checkResource(entry.href);
    const { type, description } = entry;
    const tier = entry.tier == null ? entry.tier : theme.palette.grade(entry.tier).tier;
    if (type != null) label(type);
    if (description != null) label(description);
    const elements = list(entry.elements ?? []).map(label);
    const aliases = list(entry.aliases ?? []).map(label);
    const stats = Object.fromEntries(Object.entries(entry.stats ?? {}).map(([key, value]) => [label(key), measure(value)]));
    const skills = list(entry.skills ?? []).map(skill => ({
      name: label(skill.name), description: label(skill.description),
      values: list(skill.values ?? []).map(measure), unit: String(skill.unit ?? '')
    }));
    return { ...entry, tier, elements, aliases, stats, skills };
  });
}

export function combinedStats(members) {
  const keys = new Set(members.flatMap(row => Object.keys(row.stats ?? {})));
  return Object.fromEntries([...keys].map(key => {
    const values = members.map(({ stats }) => stats && Object.hasOwn(stats, key) ? stats[key] : 0);
    return [key, values.some(v => v == null) ? null : measure(values.reduce((a, b) => a + b, 0))];
  }));
}

export function recipeIndex(recipes) {
  const index = new Map(records(recipes).map(recipe => {
    const { id, name, output = 1 } = recipe;
    if (!Number.isSafeInteger(output) || output < 1) throw new RangeError('Invalid recipe output');
    const ingredients = list(recipe.ingredients).map(({ id, name, quantity }) => {
      if (!Number.isSafeInteger(quantity) || quantity < 1) throw new RangeError('Invalid ingredient quantity');
      return { id: label(id), name: label(name), quantity };
    });
    if (!ingredients.length) throw new RangeError('Expected ingredients');
    return [id, { id, name, output, ingredients }];
  }));
  const visiting = new Set();
  const ordered = [];
  const done = new Set();
  function visit(id) {
    if (visiting.has(id)) throw new RangeError('Circular recipe');
    if (!index.has(id) || done.has(id)) return;
    visiting.add(id);
    for (const part of index.get(id).ingredients) visit(part.id);
    visiting.delete(id);
    done.add(id);
    ordered.push(id);
  }
  for (const id of index.keys()) visit(id);
  // Accumulate demands from all parents before rounding a shared batch.
  const order = ordered.reverse();
  return { index, materials(id, quantity) {
    if (!index.has(id) || !Number.isSafeInteger(quantity) || quantity < 1) throw new RangeError('Invalid request');
    const amounts = new Map([[id, { quantity }]]);
    for (const key of order) {
      if (!amounts.has(key)) continue;
      const recipe = index.get(key);
      const batches = Math.ceil(amounts.get(key).quantity / recipe.output);
      amounts.delete(key);
      for (const part of recipe.ingredients) {
        const total = (amounts.get(part.id)?.quantity ?? 0) + batches * part.quantity;
        if (!Number.isSafeInteger(total)) throw new RangeError('Material count exceeds safe range');
        amounts.set(part.id, { id: part.id, name: part.name, quantity: total });
      }
    }
    return [...amounts.values()];
  }};
}
