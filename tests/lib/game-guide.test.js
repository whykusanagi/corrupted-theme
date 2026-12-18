import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameCatalog, GameGuide, GameProfile, RecipeBook, TeamBuilder, GuideTabs, DataExplorer, gameInventory } from '@whykusanagi/corrupted-theme/game-guide';
import { DataExplorer as Standalone } from '@whykusanagi/corrupted-theme/data-explorer';
import { DataTable } from '@whykusanagi/corrupted-theme/data-table';
import { characters, items, recipes } from '../../examples/assets/guide-data.js';
import { combinedStats, settings } from '../../src/lib/_game-model.js';
import { viewParams } from '../../src/lib/_guide-controls.js';
import { hostFixture } from './view-fixture.js';

test('the guide and dedicated entry points load without browser globals', () => {
  assert.equal(DataExplorer, Standalone);
  for (const C of [GameCatalog, GameGuide, GameProfile, RecipeBook, TeamBuilder, GuideTabs, DataExplorer]) {
    assert.equal(typeof C.prototype.init, 'function');
    assert.equal(typeof C.prototype.destroy, 'function');
  }
  assert.deepEqual(['rpg', 'tactics', 'collection'].map(preset => settings({ preset }).slots), [3, 4, 0]);
  const custom = settings({ preset: 'tactics', labels: { team: 'Flight' }, slots: 5 });
  assert.equal(custom.names.team, 'Flight');
  assert.equal(custom.names.element, 'Faction');
  assert.equal(custom.slots, 5);
  assert.throws(() => settings({ slots: -1 }), RangeError);
  assert.throws(() => settings({ preset: 'constructor' }), RangeError);
  assert.throws(() => settings({ tiers: [] }), RangeError);
  assert.throws(() => settings({ tiers: ['Rare', 'Rare'] }), RangeError);
  assert.deepEqual(settings({ tiers: ['R', 'SR', 'SSR'] }).levels, ['R', 'SR', 'SSR']);
  assert.throws(() => settings({ colors: { Ice: 'red; margin: 2px' } }), TypeError);
});

test('catalog rejects invalid records and computes independent stat ceilings', () => {
  const row = { name: 'Iris', id: 'iris', image: './art.webp', stats: { hit: 0, bonus: null } };
  const grid = new GameCatalog(null, { records: [row, { ...row, id: 'other', stats: { hit: 5 } }] });
  assert.equal(grid.maxima.hit, 5);
  assert.equal(grid.maxima.bonus, undefined);
  for (const patch of [{ image: 'data:text/plain,marker' }, { href: 'javascript:void(0)' },
    { tier: 7 }, { stats: { hit: NaN } }, { elements: [null] }, { aliases: 'single' }]) {
    assert.throws(() => new GameCatalog(null, { records: [{ ...row, ...patch }] }));
  }
  const extended = { records: [{ ...row, tier: 6 }], tiers: ['I', 'II', 'III', 'IV', 'V', 'VI'] };
  assert.equal(new GameCatalog(null, extended).rows[0].tier, 6);
  assert.throws(() => new GameCatalog(null, { ...extended, tiers: ['R', 'SR', 'SSR'] }), RangeError);
  assert.throws(() => new GameCatalog(null, { records: [row, row] }), RangeError);
  assert.throws(() => new GameCatalog(null, { records: [row], pageSize: 0 }), RangeError);
});

test('party totals preserve missing measurements, zeros and item eligibility', () => {
  const localArt = row => ({ ...row, image: './' + row.image.split('/').pop() });
  const builder = new TeamBuilder(null, {
    characters: characters.map(localArt),
    items: [...items.map(localArt), { id: 'extra', name: 'Extra', equippable: false }]
  });
  assert.equal(builder.items.length, items.length);
  assert.deepEqual(combinedStats([characters[0], items[0]]), { Power: 110, Armor: 46, Speed: 80 });
  assert.deepEqual(combinedStats([{ stats: { hp: 0, sp: 3 } }, { stats: { hp: 0, sp: null } }]), { hp: 0, sp: null });
  const members = characters.map(localArt);
  assert.throws(() => new TeamBuilder(null, { characters: members, calculate: true }), /calculator/);
  assert.throws(() => new TeamBuilder(null, { characters: members, canEquip: true }), /equipment rule/);
});

test('nested crafting combines shared dependencies before rounding batch counts', () => {
  const planner = new RecipeBook(null, { recipes });
  const totals = (id, n) => Object.fromEntries(planner.materials(id, n).map(r => [r.id, r.quantity]));
  assert.deepEqual(totals('sun', 1), { sand: 8, ore: 4, wire: 2 });
  assert.deepEqual(totals('ruby', 1), { sand: 8, ore: 4 });
  assert.deepEqual(totals('ruby', 2), { sand: 12, ore: 7 });
  for (const n of [0, -1, 0.1, Infinity, Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => planner.materials('sun', n), RangeError);
  }
  const cyclic = ['a', 'b'].map((id, i) => ({ name: id, id, ingredients: [{ name: 'part', id: i ? 'a' : 'b', quantity: 1 }] }));
  assert.throws(() => new RecipeBook(null, { recipes: cyclic }), /Circular recipe/);
});

test('state is off by default and only writes namespaced keys without losing hashes or history state', () => {
  const { host } = hostFixture();
  const win = host.ownerDocument.defaultView;
  win.location = { href: 'https://guide.example/?page=9#info' };
  win.history = { state: { tab: 1 }, replaceState(data, title, url) {
    assert.equal(data, this.state);
    win.location.href = url.href;
  } };
  viewParams(host).write({ page: 2 });
  assert.equal(win.location.href, 'https://guide.example/?page=9#info');
  const state = viewParams(host, 'units');
  state.write({ page: 2, show: ['stars', 'hp'], q: '風 + ice' });
  assert.deepEqual(state.all('show'), ['stars', 'hp']);
  assert.equal(state.get('q'), '風 + ice');
  state.write({ page: null, q: '', show: [] });
  assert.equal(win.location.href, 'https://guide.example/?page=9#info');
  assert.throws(() => viewParams(host, 'invalid.key'), TypeError);
});

const columns = [{ key: 'name', label: 'Name', type: 'text' }, { key: 'hp', label: 'HP', type: 'number' }];
const rows = [{ name: 'Iris', hp: 0, private: 'internal' }, { name: 'Iris', hp: null }];

test('team sums preserve unrelated gear stats, explicit zero and unknown values', () => {
  assert.deepEqual(combinedStats([
    { stats: { HP: 100, DEF: null, Speed: 0 } },
    { stats: { ATK: 5, DEF: 1, constructor: 2 } }, {}
  ]), { HP: 100, ATK: 5, DEF: null, Speed: 0, constructor: 2 });
});

function sharedView(search) {
  const { host } = hostFixture();
  const win = host.ownerDocument.defaultView;
  win.location = { href: 'https://guide.example/?' + search };
  win.history = { replaceState(_, title, url) { win.location.href = url.href; } };
  return host;
}

test('a shared profile uses the page of the matching record after sorting and filtering', () => {
  const host = sharedView('units.record=b&units.order=name&units.page=1&units.q=unit');
  const records = [{ id: 'b', name: 'Unit B' }, { id: 'a', name: 'Unit A' }, { id: 'c', name: 'Other' }];
  const grid = new GameCatalog(host, { records, pageSize: 1, stateKey: 'units' }).init();
  assert.equal(host.all('h3')[0].textContent, 'Unit B');
  host.all('button').find(b => b.textContent.startsWith('←')).onclick();
  const state = viewParams(host, 'units');
  assert.equal(state.get('page'), '2');
  assert.equal(state.get('record'), null);
  assert.match(host.ownerDocument.activeElement.textContent, /Unit B/);
  grid.destroy();
  const filtered = sharedView('units.record=c&units.q=unit');
  new GameCatalog(filtered, { records, stateKey: 'units' }).init();
  assert.equal(filtered.all('h3').length, 0);
});

test('a restored explorer returns focus to the right Details button alongside custom controls', () => {
  const host = sharedView('exp.record=D');
  const explorer = new DataExplorer(host, {
    title: 'Inventory', rowKey: 'name', pageSize: 2, stateKey: 'exp',
    columns: [{ ...columns[0], render(cell) { cell.append(cell.ownerDocument.createElement('button')); } }],
    rows: ['A', 'B', 'C', 'D'].map(name => ({ name }))
  }).init();
  assert.equal(explorer.table.view.page, 2);
  explorer.dialog.close();
  assert.equal(host.ownerDocument.activeElement.getAttribute('aria-label'), 'Details · D');
  explorer.destroy();
});

test('column selection is atomic and inspection distinguishes duplicate display labels', () => {
  const { host } = hostFixture();
  let selected;
  const table = new DataTable(host, { title: 'Stats', columns, rows,
    onInspect: (record, button, index) => { selected = { record, index }; } }).init();
  table.setColumns(['name']);
  assert.deepEqual(host.all('td').map(cell => cell.textContent), ['Iris', 'Details', 'Iris', 'Details']);
  assert.throws(() => table.setColumns([]), RangeError);
  assert.throws(() => table.setColumns(['private']), RangeError);
  assert.deepEqual([...table.visible], ['name']);
  const inspect = host.all('button').filter(btn => btn.textContent === 'Details');
  inspect[1].onclick();
  assert.deepEqual(selected, { record: { name: 'Iris', hp: null }, index: 1 });
  table.destroy();
  inspect[0].onclick();
  assert.equal(selected.index, 1);
  assert.throws(() => new DataExplorer(host, { title: 'Stats', rows, columns, rowKey: 'name' }), /unique/);
  assert.throws(() => new DataExplorer(host, { title: 'Stats', rows, columns, facets: ['private'] }), /facet/);
});

test('invalid presets and failed mounts preserve content and release ownership', () => {
  const { host, node } = hostFixture();
  const fallback = node('div');
  host.append(fallback);
  assert.throws(() => new GameGuide(host, {}).init(), /Provide/);
  assert.throws(() => new GameGuide(host, { characters, slots: 13 }), RangeError);
  assert.equal(host.childNodes[0], fallback);
  const table = new DataTable(host, { title: 'Stats', columns, rows }).init();
  table.destroy();
  assert.equal(host.childNodes[0], fallback);
});

test('game inventory derives a typed table with distinct IDs and only declared public fields', () => {
  const base = { id: 'a', name: 'Duplicate', internal: 'private', href: '/units/a' };
  const result = gameInventory({
    characters: [{ ...base, stats: { Power: 0, Armor: null } }],
    items: [{ ...base, stats: { name: 3, Power: 4 } }]
  });
  const [a, b] = result.rows;
  assert.notEqual(a.id, b.id);
  assert.equal(a['stat:Power'], 0);
  assert.equal(a['stat:Armor'], null);
  assert.equal(b['stat:Armor'], null);
  assert.equal(b['stat:name'], 3);
  assert.equal(b.name, 'Duplicate');
  assert.ok(!Object.hasOwn(a, 'internal') && !Object.hasOwn(a, 'href'));
  const explorer = new DataExplorer(null, result);
  assert.equal(explorer.table.rows.length, 2);
  assert.equal(explorer.table.types.get('stat:Power'), 'number');
});

test('profiles keep markup literal and label unknown stats without drawing a meter', () => {
  const { host } = hostFixture();
  const record = { name: '<em>Unit</em>', id: 'u', stats: { Damage: 0, Speed: null } };
  const profile = new GameProfile(host, { record, maxima: { Damage: 10, Speed: 12 } });
  profile.init().init();
  assert.equal(host.all('h3')[0].textContent, record.name);
  assert.equal(host.all('em').length, 0);
  assert.deepEqual(host.all('meter').map(m => m.value), [0]);
  assert.ok(host.all('dd').some(node => node.textContent === 'No data'));
  profile.destroy();
  assert.equal(host.childNodes.length, 0);
});

test('the demo uses the unframed Celeste image for characters and keeps distinct equipment art', () => {
  const avatar = new URL('../../examples/assets/celeste-avatar.png', import.meta.url).href;
  assert.ok(characters.every(record => record.image === avatar && !record.portrait));
  assert.ok(items.every(record => record.image.endsWith('sentinels.svg#' + record.id) && !record.portrait));
  const { host } = hostFixture();
  const record = { ...characters[0], image: './celeste-avatar.png' };
  const profile = new GameProfile(host, { record }).init();
  assert.equal(host.all('img')[0].src, record.image);
  assert.notEqual(host.all('img')[0].className, 'profile-avatar');
  profile.destroy();
});

test('a circular portrait requires an explicit avatar style', () => {
  const { host } = hostFixture();
  const record = { id: 'a', name: 'A', image: './avatar.png', portrait: 'avatar' };
  const profile = new GameProfile(host, { record }).init();
  assert.equal(host.all('img')[0].className, 'profile-avatar');
  profile.destroy();
});

test('compact profile layout is opt-in and works for both character and gear records', () => {
  for (const inventory of [true, false]) {
    for (const compact of [undefined, true]) {
      const { host } = hostFixture();
      const record = { ...(inventory ? items : characters)[0], image: './sample.png' };
      const view = new GameProfile(host, { record, items: inventory, compact }).init();
      assert.equal(host.all('article')[0].classList.contains('ct-profile-compact'), !!compact);
      assert.equal(host.all('h3')[0].textContent, record.name);
      view.destroy();
    }
  }
});
