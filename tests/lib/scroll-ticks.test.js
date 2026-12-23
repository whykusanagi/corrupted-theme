import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { ScrollTicks } from '../../src/lib/scroll-ticks.js';

test('a rail needs two endpoints and bounds its number of marks', () => {
  for (const count of [1, 2.5, 101, Infinity, NaN]) {
    assert.throws(() => new ScrollTicks(null, { count }), RangeError);
  }
  const ticks = new ScrollTicks(null);
  assert.equal(ticks.count, 13);
  assert.equal(ticks.init(), ticks);
  ticks.destroy();
});

test('overscroll clamps to the first and last marks without touching native scrollTop', () => {
  const panel = { clientHeight: 100, scrollHeight: 300, scrollTop: -25 };
  const ticks = new ScrollTicks(panel, { count: 5 });
  const children = Array.from({ length: 5 }, () => {
    const classes = new Set();
    return { classes, classList: { add: c => classes.add(c), remove: c => classes.delete(c) } };
  });
  ticks._rail = { children };
  for (const [offset, index] of [[-25, 0], [0, 0], [100, 2], [200, 4], [215, 4]]) {
    panel.scrollTop = offset;
    ticks.refresh();
    assert.equal(panel.scrollTop, offset);
    assert.deepEqual(children.filter(el => el.classes.has('is-active')), [children[index]]);
  }
  panel.scrollHeight = 100;
  ticks.refresh();
  assert.equal(ticks._rail.hidden, true);
  panel.clientHeight = 0;
  ticks.refresh();
  assert.equal(ticks._rail.hidden, true);
});
