import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cancelLoading, resetLoadingTimer, showCorruptionLoading } from '@whykusanagi/corrupted-theme/corruption-loading';

test('manual playback respects the selected interval and reset leaves other settings intact', t => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const saved = new Map([['corruptionLoadingLastPlayed', String(Date.now() - 80 * 3600000)], ['other', 'on']]);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => saved.get(key), removeItem: key => saved.delete(key)
  } });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  assert.equal(showCorruptionLoading({ checkInterval: 96 }), false);
  resetLoadingTimer();
  assert.deepEqual([...saved], [['other', 'on']]);
});

test('cancelLoading removes the rendered screen and stylesheet even after repeated calls', t => {
  const previous = globalThis.document;
  const elements = new Set(['corruption-loading-screen', 'corruption-loading-styles', 'other']);
  globalThis.document = { getElementById: id => elements.has(id) ? { remove: () => elements.delete(id) } : null };
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  cancelLoading();
  cancelLoading();
  assert.deepEqual([...elements], ['other']);
});
