import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGamePalette, GameCatalog, GameProfile, RecipeBook, gameInventory } from '@whykusanagi/corrupted-theme/game-guide';
import { DataTable } from '@whykusanagi/corrupted-theme/data-table';
import games from '@whykusanagi/corrupted-theme/data/game-palettes.json' with { type: 'json' };
import core from '@whykusanagi/corrupted-theme/data/colors.json' with { type: 'json' };
import inline from '../../src/data/game-palettes.data.js';
import { hostFixture } from './view-fixture.js';

const scale = ['gray', 'green', 'blue', 'purple', 'gold', 'orange', 'magenta'];
const expected = ['#c3c9d6', '#74d79a', '#70baff', '#bc98ff', '#ffda64', '#ff944d', '#ff78df'];

test('all rarity labels have one owner and all seven colors meet AA on game surfaces', () => {
  assert.deepEqual(inline, games);
  const labels = Object.values(games.grades).flatMap(g => g.labels.map(label => label.toLowerCase()));
  assert.equal(new Set(labels).size, labels.length);
  const luminance = hex => hex.slice(1).match(/../g).map(n => parseInt(n, 16) / 255)
    .map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4)
    .reduce((sum, n, i) => sum + n * [.2126, .7152, .0722][i], 0);
  for (const [i, color] of scale.entries()) {
    assert.equal(games.grades[color].hex, expected[i]);
    for (const bg of Object.values(core.surfaces)) {
      assert.ok((luminance(expected[i]) + .05) / (luminance(bg) + .05) >= 4.5, color + ' on ' + bg);
    }
  }
  for (const rarity of ['loot', 'gacha']) {
    const palette = createGamePalette({ rarity });
    assert.deepEqual(palette.grades.map(g => g.hex), expected);
    assert.deepEqual(palette.grades.map(g => g.color), scale);
  }
});

test('short scales, sparse scales and future grades never shift existing rarity colors', () => {
  const nikke = createGamePalette('nikke');
  assert.deepEqual(nikke.grades.map(g => g.label), ['R', 'SR', 'SSR']);
  assert.deepEqual(nikke.grades.map(g => g.hex), expected.slice(2, 5));
  assert.throws(() => nikke.grade('EX'), RangeError);
  assert.equal(nikke.grade(3), nikke.grade(' ssr '));
  assert.equal(nikke.grade(3).hex, createGamePalette('promilia').grade(5).hex);
  const sparse = createGamePalette({ tiers: ['Epic', 'Legendary', { label: 'Divine', color: 'magenta' }] });
  assert.equal(sparse.grade(1).hex, nikke.grade('SR').hex);
  assert.equal(sparse.grade(3).hex, expected[6]);
  const expanded = createGamePalette({ preset: 'nikke', tiers: ['R', 'SR', 'SSR', 'EX', 'MMR'] });
  assert.deepEqual(expanded.grades.map(g => g.hex), expected.slice(2));
  const legacy = new GameCatalog(null, { tiers: ['R', 'SR', 'SSR'], records: [{ id: 'a', name: 'A', tier: 3 }] });
  assert.equal(legacy.theme.palette.grade(legacy.rows[0].tier).color, 'gold');
});

test('a site can extend its element map without mutating other sites or rarity colors', () => {
  const nikke = createGamePalette('nikke');
  for (const [name, hex] of Object.entries(core.elementalColors)) assert.equal(nikke.element(name), hex);
  const other = createGamePalette({ rarity: 'nikke', elements: 'promilia', colors: { Aether: '#e6ceff' } });
  assert.equal(other.element('Wind'), '#f9a865');
  assert.equal(other.element('aether'), '#e6ceff');
  assert.equal(nikke.element('Wind'), '#22c55e');
  assert.equal(nikke.element('Aether'), undefined);
  assert.equal(nikke.grade('SSR').hex, other.grade('SSR').hex);
  assert.equal(createGamePalette({ preset: 'nikke', colors: { Wind: '#123456' } }).element('wind'), '#123456');
  assert.throws(() => { nikke.grades[0].hex = '#fff'; }, TypeError);
  assert.throws(() => { nikke.colors.Wind = 'pink'; }, TypeError);
});

test('invalid colors, contradictory rarity mappings and ambiguous names fail early', () => {
  for (const settings of ['constructor', { elements: '__proto__' }, { rarity: 'toString' },
    { colors: { Fire: 'url(example)' } }, { tiers: ['SR', ' sr '] },
    { tiers: [{ label: 'SSR', color: 'blue' }] }, { tiers: [{ label: 'Extra', color: 'invalid' }] }]) {
    assert.throws(() => createGamePalette(settings));
  }
  const palette = createGamePalette('nikke');
  for (const value of [0, 1.1, NaN, 4, 'Gold', 'constructor', null]) assert.throws(() => palette.grade(value));
  assert.throws(() => new GameCatalog(null, { palette, tiers: ['R'], records: [] }), /shared palette/);
});

test('characters, equipment, crafting and inventory use the same site grades and elements', () => {
  const palette = createGamePalette('nikke');
  const row = { name: 'Iris', id: 'iris', tier: 'SSR', elements: ['Wind'] };
  for (const items of [true, false]) {
    const { host } = hostFixture();
    const profile = new GameProfile(host, { palette, record: row, items }).init();
    assert.equal(host.all('article')[0].style['--ct-first'], items ? expected[4] : '#22c55e');
    const badge = host.all('span').find(node => node.dataset.rarity);
    assert.equal(badge.style['--ct-tier-color'], expected[4]);
    assert.equal(badge.textContent, 'SSR');
    profile.destroy();
  }
  const recipes = [{ id: 'iris', name: 'Iris', ingredients: [{ id: 'ore', name: 'Ore', quantity: 3, tier: 'R' }] }];
  const book = new RecipeBook(null, { palette, items: [row], recipes });
  assert.equal(book.grades.get('iris'), 3);
  assert.equal(book.grades.get('ore'), 1);
  assert.throws(() => new RecipeBook(null, { palette, items: [row], recipes: [{ ...recipes[0], tier: 'R' }] }), /Conflicting/);
  const { host } = hostFixture();
  const options = gameInventory({ palette, characters: [row], items: [row, { ...row, id: 'b', tier: 'R' }] });
  const table = new DataTable(host, options).init();
  table.setView({ sort: { key: 'tier', dir: 'asc' } });
  assert.deepEqual(host.all('span').filter(n => n.dataset.rarity).map(n => n.textContent), ['R', 'SSR', 'SSR']);
  table.setView({ query: 'ssr' });
  assert.equal(table.matches.length, 2);
  assert.ok(table.matches.every(r => r.tier === 3));
  assert.equal(host.all('span').filter(n => n.style['--ct-element-color'] === '#22c55e').length, 2);
  table.destroy();
});
