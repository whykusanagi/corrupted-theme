import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frameGeometry, analyzeRegions, studioPalette } from '../../src/lib/studio-canvas.js';
import { utcInterval } from '../../src/lib/application-controls.js';
import { exportElementAsPng, loadExportImage } from '../../src/lib/png-export.js';

test('UTC interval includes leap day and rejects missing, normalized and reversed days', () => {
  assert.deepEqual(utcInterval('2024-02-29', '2024-02-29'), { from: Date.UTC(2024, 1, 29), until: Date.UTC(2024, 2, 1) });
  for (const day of ['', '2023-02-29', '2024-04-31', '2024-02-02T01:00Z']) {
    assert.throws(() => utcInterval(day, '2025-01-01'), RangeError);
  }
  assert.throws(() => utcInterval('2026-02-02', '2026-02-01'), RangeError);
});

const rect = (x, y, width, height) => ({ x, y, width, height });
test('source trim, natural size, cover, flip, pan and offset match the output frame', () => {
  const img = { width: 50, height: 40, naturalWidth: 500, naturalHeight: 400 };
  const frame = frameGeometry(img, rect(10, 20, 200, 100), {
    trim: rect(100, 50, 200, 200), fit: 'cover', flip: true, panX: .1, offsetY: 10
  });
  assert.deepEqual(frame.image, rect(30, -20, 200, 200));
  const regions = [
    { id: 'left', ...rect(150, 100, 20, 40) },
    { id: 'right', ...rect(250, 40, 30, 80) },
    { id: 'outside', ...rect(0, 100, 20, 20) },
    { id: 'clear', ...rect(180, 120, 20, 20) }
  ];
  const hits = analyzeRegions(frame, regions, [
    { id: 'title', ...rect(160, 28, 20, 30) }, { id: 'touching', ...rect(180, 30, 10, 10) }
  ]);
  assert.deepEqual(hits.map(h => [h.id, h.clipped, h.collisions]), [
    ['left', false, ['title']], ['right', true, []], ['outside', true, []]
  ]);
  assert.deepEqual(hits[0].mapped, rect(160, 30, 20, 40));
  assert.deepEqual(hits[1].visible, rect(50, 20, 30, 30));
  assert.equal(hits[2].visible, null);
});

test('contain with zoom clips at the viewport and rejects invalid rectangles', () => {
  const src = { width: 200, height: 100 }, view = rect(0, 0, 100, 100);
  assert.deepEqual(frameGeometry(src, view).image, rect(0, 25, 100, 50));
  assert.deepEqual(frameGeometry(src, view, { zoom: 2 }).image, rect(-50, 0, 200, 100));
  for (const o of [{ zoom: 0 }, { trim: rect(-1, 0, 40, 40) }, { panY: Infinity }, { fit: 'stretch' }]) {
    assert.throws(() => frameGeometry(src, view, o), RangeError);
  }
  assert.throws(() => studioPalette('toString'), RangeError);
});

test('image batches preserve order, bound parallelism and never draw a partial set', async t => {
  globalThis.document = { baseURI: 'https://theme.test/' };
  let live = 0, peak = 0, draws = 0;
  let largeDecodes = 0;
  globalThis.Image = class {
    complete = true;
    get naturalWidth() { return this.src.includes('large') ? 6000 : 10; }
    get naturalHeight() { return this.naturalWidth; }
    removeAttribute() { this.cleared = true; }
    async decode() {
      assert.equal(this.crossOrigin, 'anonymous');
      if (this.src.includes('large')) largeDecodes++;
      peak = Math.max(peak, ++live);
      await new Promise(resolve => setTimeout(resolve, 2));
      live--;
      if (this.src.includes('broken')) throw new Error('Missing');
    }
  };
  t.after(() => { delete globalThis.document; delete globalThis.Image; });
  const images = Array.from({ length: 10 }, (_, i) => 'portrait-' + i);
  function renderer(el, options) {
    draws++;
    assert.deepEqual(options.images.map(i => new URL(i.src).pathname.slice(1)), images);
    throw new Error('end probe');
  }
  await assert.rejects(exportElementAsPng({}, { images, renderer }), /end probe/);
  assert.equal(peak, 4);
  for (const batch of [['broken'], ['large', 'large'], Array(129).fill('ok')]) {
    await assert.rejects(exportElementAsPng({}, { images: batch, renderer }), /image/);
  }
  assert.equal(largeDecodes, 1);
  const target = { querySelectorAll: () => [0, 1].map(() => Object.assign(new Image(), {
    src: 'large', crossOrigin: 'anonymous'
  })) };
  await assert.rejects(exportElementAsPng(target, { waitForImages: true, renderer }), /decode image 2/);
  assert.equal(largeDecodes, 2);
  await assert.rejects(exportElementAsPng(target, {
    images: ['large'], waitForImages: true, renderer
  }), /decode image 1/);
  assert.equal(largeDecodes, 3);
  assert.equal(draws, 1);
  await assert.rejects(loadExportImage('file:///missing'), /Unsupported/);
  await assert.rejects(exportElementAsPng({}, { prepareClone() {}, renderer }), /automatic/);
});
