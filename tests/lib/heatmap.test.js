import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Heatmap } from '@whykusanagi/corrupted-theme/heatmap';
import { hostFixture } from './view-fixture.js';
const options = { title: 'Units', unit: 'Sales', rowLabels: ['East','West'],
  columnLabels: ['A','B','C'], values: [[-2, -1, 0], [null, 1, 3]] };

test('bins use the observed extent, exclude missing values and update the legend', () => {
  const { host } = hostFixture();
  const map = new Heatmap(host, options).init();
  assert.deepEqual(host.all('td').map(td => String(td.dataset.level)), ['0','1','2','missing','3','4']);
  assert.deepEqual(host.all('th').map(th => th.scope), ['col','col','col','col','row','row']);
  assert.match(host.textContent, /Min -2Max 3/);
  map.setData([[0,0,0],[0,0,0]]);
  assert.match(host.textContent, /All values 0/);
  map.setData([[null, null, null],[null, null, null]]);
  assert.match(host.textContent, /No observations/);
  assert.equal(host.all('td').length, 6);
  map.setData([]);
  assert.equal(host.all('td').length, 0);
  map.destroy();
});

test('reject duplicate labels, ragged, sparse and nonfinite matrices', () => {
  const { host } = hostFixture();
  assert.throws(() => new Heatmap(host, { ...options, rowLabels: ['a','a'] }), RangeError);
  const map = new Heatmap(host, options).init();
  for (const row of [[1,2], [1,2,Infinity], Array(3)]) {
    assert.throws(() => map.setData([row, [1,2,3]]));
  }
  assert.match(host.textContent, /Min -2Max 3/);
});
