import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TrendChart } from '@whykusanagi/corrupted-theme/trend-chart';
import { hostFixture } from './view-fixture.js';

const points = [0, 1, 2, 4].map((time, i) => ({ time: time * 86400000, value: [0, -4, null, 8][i] }));
const options = { title: 'Daily <counts>', unit: 'Units', summary: 'One value missing', points };

test('elapsed x spacing, disjoint paths, exact UTC labels and stable disclosures', () => {
  const { host } = hostFixture();
  const chart = new TrendChart(host, options).init();
  const [a, b, c] = host.all('circle').map(n => +n.getAttribute('cx'));
  assert.equal((b - a) / (c - a), .25);
  assert.equal(host.all('path')[0].getAttribute('d').match(/M/g).length, 2);
  assert.match(host.textContent, /1970-01-03T00:00:00.000ZNo data/);
  const button = host.all('button')[0];
  button.dispatchEvent(new Event('click'));
  chart.setData([{ time: 0, value: 0 }], 'Zero');
  assert.equal(button.getAttribute('aria-expanded'), 'true');
  assert.equal(host.all('circle').length, 1);
  assert.ok(Number.isFinite(+host.all('circle')[0].getAttribute('cy')));
  chart.setData([{ time: 0, value: null }]);
  assert.equal(host.all('svg').length, 0);
  assert.match(host.textContent, /No observations/);
  assert.match(host.textContent, /1970/);
  chart.destroy();
  button.dispatchEvent(new Event('click'));
  assert.equal(button.getAttribute('aria-expanded'), 'true');
  assert.equal(host.childNodes.length, 0);
});

test('bad measurements, unordered times and blank summaries leave the last chart intact', () => {
  const { host } = hostFixture();
  const chart = new TrendChart(host, options).init();
  const svg = host.all('svg')[0];
  for (const invalid of [[points[1], points[1]], [points[2], points[0]], [{ time: 9e15, value: 2 }]]) {
    assert.throws(() => chart.setData(invalid), RangeError);
  }
  for (const value of [undefined, Infinity, '3', NaN]) {
    assert.throws(() => chart.setData([{ time: 0, value }]), TypeError);
  }
  assert.throws(() => chart.setData([], ' '), TypeError);
  assert.equal(host.all('svg')[0], svg);
});

test('grid labels round outwards, preserve exact marker values and stay finite at extremes', () => {
  const { host } = hostFixture();
  const chart = new TrendChart(host, { ...options, points: [{ time: 0, value: 3193 }] }).init();
  const labels = () => host.all('text').filter(t => t.getAttribute('y') !== '209').map(t => t.textContent);
  assert.deepEqual(labels(), ['0', '1000', '2000', '3000', '4000']);
  assert.equal(host.all('title')[0].textContent, '1970-01-01T00:00:00.000Z · 3193 Units');
  for (const extent of [Number.MIN_VALUE, Number.MAX_VALUE, .006, 231]) {
    chart.setData([{ time: 0, value: -extent }, { time: 1, value: extent }]);
    assert.ok(labels().includes('0'));
    assert.ok(labels().every(v => !/Infinity|NaN/.test(v)));
    assert.doesNotMatch(host.all('path')[0].getAttribute('d'), /Infinity|NaN/);
  }
});
