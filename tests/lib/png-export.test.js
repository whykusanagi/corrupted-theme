import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { drawSignalCard } from '../../examples/components/png-card.js';
import { exportElementAsPng } from '../../src/lib/png-export.js';

test('exportElementAsPng is a function', () => {
  assert.equal(typeof exportElementAsPng, 'function');
});

test('exportElementAsPng throws on null element', async () => {
  await assert.rejects(
    () => exportElementAsPng(null),
    /element is required/
  );
});

test('exportElementAsPng throws on undefined element', async () => {
  await assert.rejects(
    () => exportElementAsPng(undefined),
    /element is required/
  );
});

test('exportElementAsPng throws in Node (no document)', async () => {
  // In Node environment, document is undefined
  const fakeEl = { tagName: 'DIV' };
  await assert.rejects(
    () => exportElementAsPng(fakeEl),
    /browser environment/
  );
});

function browser(t) {
  const events = [];
  const link = {
    click() { events.push(['click', this.download, this.href]); },
    remove() { events.push('remove'); },
  };
  const previous = globalThis.document;
  globalThis.document = {
    createElement(tag) { assert.equal(tag, 'a'); return link; },
    body: { appendChild(node) { assert.equal(node, link); events.push('append'); } },
  };
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(URL, 'createObjectURL', blob => {
    assert.equal(blob.type, 'image/png');
    events.push('create');
    return 'blob:png';
  });
  t.mock.method(URL, 'revokeObjectURL', url => events.push(['revoke', url]));
  return { link, events };
}

function canvas() {
  return {
    width: 4200, height: 4096,
    toBlob(done, type) {
      assert.equal(type, 'image/png');
      done(new Blob(['png'], { type }));
    },
  };
}

test('uses the final canvas unchanged, requests one download and revokes after handoff', async t => {
  const { events } = browser(t);
  const element = {};
  const output = canvas();
  await exportElementAsPng(element, {
    renderer(el, options) {
      assert.equal(el, element);
      assert.deepEqual(options, { scale: 2, backgroundColor: null });
      return output;
    },
  });
  assert.deepEqual([output.width, output.height], [4200, 4096]);
  assert.deepEqual(events, ['create', 'append', ['click', 'export.png', 'blob:png'], 'remove']);
  t.mock.timers.tick(1000);
  assert.deepEqual(events.slice(4), [['revoke', 'blob:png']]);
});

test('snapshots options before fonts load and prevents overlapping exports of the same card', async t => {
  const { events } = browser(t);
  const card = {};
  let ready;
  document.fonts = { ready: new Promise(resolve => { ready = resolve; }) };
  const options = {
    filename: 'signal.png', backgroundColor: '#000', scale: 3,
    async renderer(el, opts) {
      events.push('draw');
      assert.deepEqual(opts, { scale: 3, backgroundColor: '#000' });
      return canvas();
    },
  };
  const first = exportElementAsPng(card, options);
  options.filename = 'changed.png';
  options.scale = 1;
  await assert.rejects(exportElementAsPng(card, options), /in progress/);
  assert.deepEqual(events, []);
  ready();
  await first;
  assert.deepEqual(events, ['draw', 'create', 'append', ['click', 'signal.png', 'blob:png'], 'remove']);
});

test('rejects invalid scale, invalid callbacks and unusable canvases before encoding', async t => {
  const { events } = browser(t);
  const card = {};
  for (const scale of [NaN, Infinity, -1, 0, '2']) {
    await assert.rejects(exportElementAsPng(card, { scale, renderer: canvas }), /scale/);
  }
  await assert.rejects(exportElementAsPng(card, { renderer: 'invalid' }), /renderer/);
  await assert.rejects(exportElementAsPng(card, { renderer: () => null }), /canvas/);
  for (const dimension of [0, -1, Infinity, NaN, 0.2]) {
    for (const side of ['width', 'height']) {
      const renderer = () => ({ ...canvas(), [side]: dimension });
      await assert.rejects(exportElementAsPng(card, { renderer }), /dimensions/);
    }
  }
  assert.deepEqual(events, []);
});

test('the demo refuses oversized allocations before creating a canvas', () => {
  for (const [width, height] of [[0, 1], [1, 4097], [4097, 1], [2049, 2048]]) {
    const card = { getBoundingClientRect: () => ({ width, height }) };
    assert.throws(() => drawSignalCard(card, { scale: 2 }), /dimensions/);
  }
});

test('surfaces a rejected renderer or failed encoding without fallback and allows retry', async t => {
  const { events } = browser(t);
  const card = {};
  const problem = new Error('Draw failed');
  await assert.rejects(exportElementAsPng(card, { renderer: async () => { throw problem; } }), problem);
  for (const blob of [null, new Blob([], { type: 'image/png' }), new Blob(['wrong type'])]) {
    const renderer = () => ({ ...canvas(), toBlob: done => done(blob) });
    await assert.rejects(exportElementAsPng(card, { renderer }), /encoding failed/);
  }
  const tainted = () => ({ ...canvas(), toBlob() { throw new Error('Tainted canvas'); } });
  await assert.rejects(exportElementAsPng(card, { renderer: tainted }), /Tainted canvas/);
  assert.deepEqual(events, []);
  await exportElementAsPng(card, { renderer: canvas });
  assert.ok(events.includes('append'));
});

test('font and encoding timeouts release the lock and ignore a late PNG', async t => {
  const { events } = browser(t);
  const card = {};
  document.fonts = { ready: new Promise(() => {}) };
  const waiting = exportElementAsPng(card, { renderer: canvas });
  t.mock.timers.tick(15000);
  await assert.rejects(waiting, /font loading timed out/);
  delete document.fonts;
  let finish;
  const renderer = () => ({ ...canvas(), toBlob(done) { finish = done; } });
  const encoding = exportElementAsPng(card, { renderer });
  await Promise.resolve();
  t.mock.timers.tick(15000);
  await assert.rejects(encoding, /encoding timed out/);
  finish(new Blob(['late'], { type: 'image/png' }));
  assert.deepEqual(events, []);
  await exportElementAsPng(card, { renderer: canvas });
});

test('a failed click immediately releases the object URL and temporary link', async t => {
  const { link, events } = browser(t);
  link.click = () => { throw new Error('Download denied'); };
  await assert.rejects(exportElementAsPng({}, { renderer: canvas }), /Download denied/);
  assert.deepEqual(events, ['create', 'append', ['revoke', 'blob:png'], 'remove']);
});
