import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABYSS_EFFECTS, createAbyssEffect } from '@whykusanagi/corrupted-theme/abyss-effects';

test('the abyss effects catalog is safe to import without a DOM', () => {
  assert.ok(Object.isFrozen(ABYSS_EFFECTS));
  assert.deepEqual(ABYSS_EFFECTS, [
    'vaporize', 'sigil', 'eclipse', 'crossfall', 'lance', 'feathers', 'petals', 'shards',
  ]);
  assert.throws(() => createAbyssEffect('constructor'), RangeError);
  assert.throws(() => createAbyssEffect('sigil', { source: {} }), TypeError);
  for (const size of [0, -1, NaN, Infinity]) {
    assert.throws(() => createAbyssEffect('vaporize', { size }), RangeError);
  }
});
