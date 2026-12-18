import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DataTable } from '@whykusanagi/corrupted-theme/data-table';
import { columns, rows, series } from '../../examples/assets/report-data.js';
import { hostFixture } from './view-fixture.js';

function fixture() {
  const { host, node } = hostFixture();
  const fallback = node('p');
  host.append(fallback);
  const changes = [];
  const table = new DataTable(host, { title: 'Counts', columns, rows, pageSize: 2, onChange: v => changes.push(v) });
  return { host, fallback, table, changes };
}

test('filter and page snapshots preserve observed zero, missing values and the report domain', () => {
  const { table, host, changes } = fixture();
  table.init().init();
  assert.equal(changes.length, 1);
  assert.deepEqual(series(changes[0].matches).map(p => p.value), [14, 6, null, 10]);
  table.setView({ query: 'EAsT', sort: { key: 'count', dir: 'asc' } });
  assert.deepEqual(changes.at(-1).matches.map(r => r.count), [0, 7, 12, null]);
  assert.deepEqual(host.all('td').map(td => td.textContent), ['Jan 2','East','0','Jan 9','East','7']);
  const header = host.all('th')[2];
  assert.equal(header.getAttribute('aria-sort'), 'ascending');
  table.setView({ page: 2 });
  assert.equal(changes.at(-1).total, 8);
  assert.equal(changes.at(-1).matches.length, 4);
  table.setView({ page: 42 });
  assert.equal(changes.length, 3);
  header.all('button')[0].dispatchEvent(new Event('click'));
  assert.equal(header, host.all('th')[2]);
  assert.equal(header.getAttribute('aria-sort'), 'descending');
  assert.equal(changes.at(-1).page, 1);
  assert.deepEqual(changes.at(-1).matches.map(r => r.count), [12, 7, 0, null]);
  table.setView({ query: '', filters: { region: 'West', count: 2 }, sort: null });
  assert.deepEqual(changes.at(-1).matches, [rows[1]]);
});

test('paging with the keyboard keeps focus on an enabled control at either end', () => {
  const { table, host } = fixture();
  table.init();
  const [prev, next] = host.all('button').slice(-2);
  next.focus();
  table.setView({ page: 4 });
  assert.equal(host.ownerDocument.activeElement, prev);
  table.setView({ page: 1 });
  assert.equal(host.ownerDocument.activeElement, next);
});

test('ties retain input order, unlisted fields stay private and updates are atomic', () => {
  const { table, host, changes } = fixture();
  const records = ['<em>', '東京'].map(region => Object.freeze({ region, count: 2, date: 'Jan', secret: 'private' }));
  table.init().setData(records).setView({ sort: { key: 'count', dir: 'desc' } });
  assert.deepEqual(changes.at(-1).matches.map(r => r.region), ['<em>', '東京']);
  assert.ok(!Object.hasOwn(changes.at(-1).matches[0], 'secret'));
  changes.at(-1).matches[0].region = 'test';
  assert.throws(() => table.setData([{ ...records[0], count: NaN }]), TypeError);
  assert.throws(() => table.setData([Object.create(records[0])]), TypeError);
  assert.throws(() => table.setView({ sort: { key: 'secret', dir: 'asc' } }), RangeError);
  assert.throws(() => table.setView({ page: 0 }), RangeError);
  assert.match(host.textContent, /<em>/);
  table.setView({ query: 'private' });
  assert.match(host.textContent, /No matching rows/);
  table.setView({ query: '<em>' });
  assert.equal(changes.at(-1).matches.length, 1);
  table.setData([]);
  assert.match(host.textContent, /No data/);
  assert.doesNotMatch(host.textContent, /of 0/);
});

test('exclusive mounts restore the original nodes and support a new instance', () => {
  const { table, host, fallback, changes } = fixture();
  const other = new DataTable(host, { title: 'Other', columns, rows });
  table.init();
  const detachedSort = host.all('button')[0];
  assert.throws(() => other.init(), /already mounted/);
  table.destroy();
  table.destroy();
  assert.equal(host.childNodes[0], fallback);
  table.init();
  detachedSort.dispatchEvent(new Event('click'));
  assert.equal(changes.length, 2);
  table.destroy();
  other.init().destroy();
  assert.equal(host.childNodes[0], fallback);
  assert.throws(() => new DataTable(host, { title: 'T', columns: [...columns, columns[0]], rows }), RangeError);
});
