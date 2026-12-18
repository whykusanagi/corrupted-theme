// Original sample records. A game supplies its own data and art, using this shape.
import { createGamePalette } from '../../src/lib/game-guide.js';
export const palette = createGamePalette();
const celeste = new URL('celeste-avatar.png', import.meta.url).href;
const art = id => new URL('sentinels.svg#' + id, import.meta.url).href;

export const characters = [
  ['Kestrel', 'Striker', ['Ember', 'Solar'], 5, 92, 46, 78, 'Dawn lance', 'Strike the front line with a burst of solar energy.'],
  ['Lumen', 'Support', ['Frost'], 4, 58, 62, 84, 'Cold halo', 'Restore a portion of an ally’s shield.'],
  ['Thorn', 'Guardian', ['Tide'], 4, 64, 90, 45, 'Deep roots', 'Reduce incoming damage for two turns.'],
  ['Halo', 'Support', ['Void', 'Ember'], 5, 72, 58, 86, 'Nightfall', 'Amplify the next attack from an ally.'],
  ['Ember', 'Guardian', ['Solar'], 3, 66, 88, 38, 'Solar wall', 'Absorb damage from the next wave.'],
  ['Mistral', 'Scout', ['Tide', 'Frost'], 4, 74, 36, 96, 'Slipstream', 'Increase movement speed on open ground.'],
  ['Vigil', 'Striker', ['Void'], 3, 85, 48, 59, 'Far sight', 'Increase precision against distant targets.'],
  ['Celeste', 'Scout', ['Frost', 'Void'], 5, 73, 53, 90, 'Ghost trail', 'Improve evasion while scouting.'],
].map(([name, type, elements, tier, Power, Armor, Speed, ability, description]) => {
  const id = name.toLowerCase();
  return { id, name, type, elements, tier, image: celeste, stats: { Power, Armor, Speed },
    skills: [{ name: ability, description, values: [10, 15, 20, 25, 30], unit: '%' }] };
});

export const items = [
  ['ruby', 'Flare lens', 'Optic', 'Ember', 5, 18, 0, 2, 'Focuses light for long-range attacks.'],
  ['ice', 'Mirror coil', 'Core', 'Frost', 4, 5, 10, 3, 'Stores a reserve of shield energy.'],
  ['jade', 'Current drive', 'Drive', 'Tide', 3, 0, 4, 12, 'Boosts the speed of heavier frames.'],
  ['sun', 'Daybreak core', 'Core', 'Solar', 2, 8, 5, 1, 'Balances damage and protection.']
].map(([id, name, type, element, tier, Power, Armor, Speed, description]) =>
  ({ id, name, type, elements: [element], tier, image: art(id), description, stats: { Power, Armor, Speed } }));

const material = (id, name, quantity) => ({ id, name, quantity });
export const recipes = [
  { id: 'ruby', name: 'Flare lens', ingredients: [material('glass', 'Prism glass', 3), material('ore', 'Solar ore', 2)] },
  { id: 'glass', name: 'Prism glass', output: 2, ingredients: [material('sand', 'Iris sand', 4), material('ore', 'Solar ore', 1)] },
  { id: 'ice', name: 'Mirror coil', ingredients: [material('glass', 'Prism glass', 1), material('wire', 'Silver wire', 2)] },
  { id: 'sun', name: 'Daybreak core', ingredients: [material('ice', 'Mirror coil', 1), material('ruby', 'Flare lens', 1)] }
];
