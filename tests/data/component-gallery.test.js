import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { report, sites } from '../../examples/assets/gallery-data.js';
import { RELEASE_DEMOS } from '../../scripts/sync-nav.js';

const read = file => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
const sum = values => values.reduce((n, value) => n + (value ?? 0), 0);

test('gallery periods reconcile the daily series, regional totals, matrix and unpaged log', () => {
  for (const period of [7, 14, 28]) {
    const { rows, points, matrix, ranking, total } = report(period);
    assert.equal(points.length, period);
    assert.equal(rows.length, sites.length * period);
    assert.equal(sum(rows.map(r => r.requests)), total);
    assert.equal(sum(points.map(p => p.value)), total);
    assert.equal(sum(matrix.flat()), total);
    assert.equal(sum(ranking.map(r => r.total)), total);
    for (const [i, r] of ranking.entries()) {
      if (i) assert.ok(ranking[i - 1].total >= r.total);
      assert.equal(r.total, sum(matrix[sites.indexOf(r.name)]));
      assert.equal(r.total, sum(r.points.map(p => p.value)));
    }
    assert.equal(points.find(p => p.time === Date.UTC(2026, 5, 24)).value, null);
    assert.equal(matrix[sites.indexOf('Seoul')][2], null);
    if (period >= 14) assert.equal(rows.find(r => r.date === 'Jun 21' && r.region === 'London').requests, 0);
  }
  assert.throws(() => report(0), RangeError);
});

test('the gallery links every release example without relying on the global menu', () => {
  const gallery = 'examples/component-gallery.html';
  const main = read(gallery).split('<main')[1].split('</main>')[0];
  assert.ok(RELEASE_DEMOS.pages.includes(gallery));
  assert.ok(main.includes('v' + RELEASE_DEMOS.version + '</p>'), 'Stale gallery version');
  for (const page of RELEASE_DEMOS.pages) {
    if (page !== gallery) assert.ok(main.includes('href="' + page.slice('examples/'.length) + '"'), page);
    for (const prefix of ['', 'examples/']) {
      const links = read(prefix + 'index.html').split('<!-- Release examples -->')[1].split('</section>')[0];
      assert.ok(links.includes('href="' + page.slice(prefix.length) + '"'), page + ' missing in ' + prefix + 'index.html');
    }
  }
});

test('the examples site excludes local credentials, release plans and development state', () => {
  const excluded = new Set(read('.assetsignore').split(/\r?\n/));
  for (const item of ['.npmrc','.dev.vars','.dev.vars.*','.wrangler/','docs/planning/','docs/specs/','docs/rfcs/','docs/IMPLEMENTATION_NOTES.md']) {
    assert.ok(excluded.has(item), item);
  }
});
