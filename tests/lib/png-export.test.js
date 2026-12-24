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
  t.mock.timers.tick(39_999);
  assert.equal(events.length, 4);
  t.mock.timers.tick(1);
  assert.deepEqual(events.slice(4), [['revoke', 'blob:png']]);
});

test('overlapping exports snapshot options and can finish in either order', async t => {
  const { events } = browser(t);
  const card = {};
  let fontsReady;
  document.fonts = { ready: new Promise(resolve => { fontsReady = resolve; }) };
  let complete;
  const slow = new Promise(resolve => { complete = resolve; });
  const draws = [];
  const options = {
    filename: 'first.png', scale: 2,
    renderer(el, opts) {
      assert.equal(el, card);
      draws.push(opts);
      return opts.scale === 2 ? slow : canvas();
    },
  };
  const first = exportElementAsPng(card, options);
  options.filename = 'second.png';
  options.scale = 3;
  options.backgroundColor = '#000';
  const second = exportElementAsPng(card, options);
  assert.deepEqual(draws, []);
  fontsReady();
  await second;
  assert.deepEqual(draws, [
    { scale: 2, backgroundColor: null },
    { scale: 3, backgroundColor: '#000' },
  ]);
  const files = () => events.filter(e => e[0] === 'click').map(e => e[1]);
  assert.deepEqual(files(), ['second.png']);
  complete(canvas());
  await first;
  assert.deepEqual(files(), ['second.png', 'first.png']);
});

test('a stalled draw permits retry, times out independently and cannot download late', async t => {
  const { events } = browser(t);
  const card = {};
  let finish;
  const pending = exportElementAsPng(card, { renderer: () => new Promise(resolve => { finish = resolve; }) });
  t.mock.timers.tick(59_999);
  await exportElementAsPng(card, { renderer: canvas });
  t.mock.timers.tick(1);
  await assert.rejects(pending, /rendering timed out/);
  finish(canvas());
  await exportElementAsPng(card, { renderer: canvas });
  assert.equal(events.filter(e => e[0] === 'click').length, 2);
});

test('automatic capture rejects oversized elements and documents before loading the peer', async t => {
  const { events } = browser(t);
  const card = { getBoundingClientRect: () => ({ width: 4096.1, height: 4096 }) };
  await assert.rejects(exportElementAsPng(card), /export limit/);
  const body = { getBoundingClientRect: () => ({ width: 100, height: 100 }),
    scrollWidth: 100, offsetWidth: 100, clientWidth: 100,
    scrollHeight: 16384, offsetHeight: 100, clientHeight: 100 };
  body.ownerDocument = { body };
  await assert.rejects(exportElementAsPng(body), /export limit/);
  assert.deepEqual(events, []);
  // Callback output dimensions are independent of the source element.
  await exportElementAsPng(card, { renderer: canvas });
});

test('checks actual output dimensions before calling the encoder', async t => {
  const { events } = browser(t);
  for (const [width, height] of [[32768, 1], [1, 32768], [8192, 8193]]) {
    const renderer = () => ({ width, height, toBlob() { assert.fail('encoded oversized output'); } });
    await assert.rejects(exportElementAsPng({}, { renderer }), /export limit/);
  }
  assert.deepEqual(events, []);
  await exportElementAsPng({}, { renderer: () => ({ ...canvas(), width: 8192, height: 8192 }) });
});

test('compatibility scales use numeric form input or the element window DPR', async t => {
  browser(t);
  const card = { ownerDocument: { defaultView: { devicePixelRatio: 1.5 } } };
  for (const [scale, expected] of [['2', 2], ['1.25', 1.25], [null, 1.5], [undefined, 2]]) {
    await exportElementAsPng(card, {
      scale,
      renderer(el, opts) {
        assert.equal(opts.scale, expected);
        return canvas();
      },
    });
  }
});

test('rejects invalid scale, invalid callbacks and unusable canvases before encoding', async t => {
  const { events } = browser(t);
  const card = {};
  for (const scale of [NaN, Infinity, -1, 0, '', '0', '2x', 'Infinity', true, [2]]) {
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

test('font and encoding timeouts permit retry and ignore a late PNG', async t => {
  const { events } = browser(t);
  const card = {};
  document.fonts = { ready: new Promise(() => {}) };
  const waiting = exportElementAsPng(card, { renderer: canvas });
  t.mock.timers.tick(15000);
  await assert.rejects(waiting, /font loading timed out/);
  delete document.fonts;
  let finish;
  let entered;
  const started = new Promise(resolve => { entered = resolve; });
  const renderer = () => ({ ...canvas(), toBlob(done) { finish = done; entered(); } });
  const encoding = exportElementAsPng(card, { renderer });
  await started;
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
