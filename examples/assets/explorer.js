import { DataExplorer, gameInventory } from '../../src/lib/game-guide.js';
import { characters, items, palette } from './guide-data.js';

// A measured zero and one unknown stat, shown side by side.
const beacon = { id: 'beacon', name: 'Survey beacon', type: 'Prototype', elements: ['Tide'],
  tier: 2, stats: { Power: 0, Armor: null, Speed: 5 } };

new DataExplorer(document.querySelector('#guide'), {
  ...gameInventory({ palette, characters, items: [...items, beacon], labels: { member: 'Unit' } }),
  title: 'Unit and item attributes', pageSize: 6, stateKey: 'inventory'
}).init();
