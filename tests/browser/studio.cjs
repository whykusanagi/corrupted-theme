// Exercise the three cards in both supported export paths without network access.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const playwright = require('playwright');
const root = process.env.THEME_PACKAGE_ROOT || path.resolve(__dirname, '../..');
const base = 'https://theme.test';
const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];
const formats = { stream: [1280, 720], recap: [1080, 1350], guide: [1200, 1500] };

async function setup(browser, width, stallFonts = false) {
  const page = await browser.newPage({ viewport: { width, height: 870 }, hasTouch: width === 390 });
  page.setDefaultTimeout(8000);
  const errors = [];
  let failPortrait = width === 390;
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== base) return route.abort();
    if (url.pathname === '/peer.js') return route.fulfill({ path: require.resolve('html2canvas/dist/html2canvas.esm.js') });
    if (!/^\/(src|examples)\//.test(url.pathname)) return route.abort();
    if (failPortrait && url.pathname === '/examples/assets/celeste-avatar.png') {
      failPortrait = false;
      return route.abort();
    }
    const local = path.join(root, url.pathname);
    if (url.pathname.endsWith('studio.html')) {
      const html = readFileSync(local, 'utf8').replace('<head>',
        '<head><script type="importmap">{"imports":{"html2canvas":"/peer.js"}}</script>');
      return route.fulfill({ contentType: 'text/html', body: html });
    }
    return route.fulfill({ path: local });
  });
  if (stallFonts) {
    await page.clock.install();
    await page.addInitScript(() => {
      const pending = new Promise(resolve => { window.releaseFonts = resolve; });
      Object.defineProperty(document.fonts, 'ready', { configurable: true, value: pending });
      const decode = HTMLImageElement.prototype.decode;
      HTMLImageElement.prototype.decode = async function () {
        await decode.call(this);
        if (this.src.endsWith('/celeste-avatar.png')) window.portraitDecoded = true;
      };
    });
  }
  await page.goto(base + '/examples/components/studio.html');
  if (stallFonts) {
    await page.waitForFunction(() => window.portraitDecoded);
    await page.clock.fastForward(15001);
    await page.waitForSelector('#retry:visible');
    assert.match(await page.textContent('#notice'), /font/i);
    for (const id of ['format', 'edit', 'share', 'reset', 'export']) {
      assert.equal(await page.isDisabled('#' + id), true);
    }
    await page.evaluate(() => { delete document.fonts.ready; });
    await page.locator('#retry').press('Enter');
  }
  if (width === 390) {
    await page.waitForSelector('#retry:visible');
    assert.equal(await page.isDisabled('#export'), true);
    assert.equal(await page.isDisabled('#edit'), true);
    await page.locator('#retry').press('Enter');
  }
  await page.waitForFunction(() => !document.querySelector('#export').disabled);
  assert.equal(await page.isVisible('#retry'), false);
  if (width === 390 || stallFonts) assert.equal(await page.evaluate(() => document.activeElement.id), 'format');
  return { page, errors };
}

async function capture(page, mode, dimensions) {
  const [file] = await Promise.all([page.waitForEvent('download'),
    mode === 'direct' ? page.click('#export') : page.evaluate(async () => {
      const { exportElementAsPng } = await import('/src/lib/png-export.js');
      const board = document.querySelector('#board');
      const wrapper = document.createElement('div');
      const picture = document.createElement('img');
      picture.src = board.toDataURL();
      picture.style.width = '64px';
      const tools = document.createElement('button');
      tools.textContent = 'Editor only';
      wrapper.style.cssText = 'position:absolute;top:0;left:0;width:128px';
      wrapper.append(tools, picture);
      document.body.append(wrapper);
      try {
        await exportElementAsPng(wrapper, {
          filename: 'clone.png', scale: 1, useCORS: true, waitForImages: true,
          prepareClone(target) {
            target.querySelector('button').remove();
            target.style.width = board.width + 'px';
            target.style.height = board.height + 'px';
            target.querySelector('img').style.cssText = 'display:block;width:100%;height:100%';
          }
        });
        if (!tools.isConnected || picture.style.width !== '64px') throw new Error('Changed the live editor');
      } finally { wrapper.remove(); }
    })]);
  const bytes = readFileSync(await file.path());
  await file.delete();
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], dimensions);
  const stats = await page.evaluate(async b64 => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + b64;
    await image.decode();
    const board = document.querySelector('#board');
    const copy = document.createElement('canvas');
    copy.width = board.width; copy.height = board.height;
    const ctx = copy.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const pixels = node => node.getContext('2d').getImageData(0, 0, board.width, board.height).data;
    const a = pixels(board), b = pixels(copy);
    let changed = 0, transparent = 0, letters = 0;
    for (let i = 0; i < a.length; i += 4) {
      const x = (i / 4) % board.width, y = i / 4 / board.width;
      if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 9) changed++;
      if (b[i + 3] !== 255) transparent++;
      if (x < board.width / 2 && y > 140 && y < 345 && b[i] > 215 && b[i + 1] > 215) letters++;
    }
    // Compare opaque points across the bundled artwork, ignoring the card underneath.
    const celeste = new Image();
    celeste.src = '/examples/assets/celeste-avatar.png';
    await celeste.decode();
    const stream = board.width === 1280;
    const side = stream ? 480 : board.width / 2;
    const x = board.width - side - 60;
    const y = (stream ? 510 : Math.round(board.height * .48)) - side;
    ctx.clearRect(x, y, side, side);
    ctx.drawImage(celeste, x, y, side, side);
    const expected = pixels(copy);
    let samples = 0, matches = 0;
    for (let row = y + 5; row < y + side - 2; row += 9) {
      for (let col = x + 5; col < x + side - 2; col += 9) {
        const i = (row * board.width + col) * 4;
        if (expected[i + 3] !== 255) continue;
        samples++;
        if ([0, 1, 2].every(c => Math.abs(expected[i + c] - b[i + c]) <= 3)) matches++;
      }
    }
    return { changed, transparent, letters, matches, samples };
  }, bytes.toString('base64'));
  assert.equal(stats.transparent, 0);
  assert.ok(stats.letters > 300 && stats.samples > 1000 && stats.matches > stats.samples * .98, JSON.stringify(stats));
  assert.ok(stats.changed < dimensions[0] * dimensions[1] * .001, JSON.stringify(stats));
}

async function interaction(page) {
  await page.click('#cues summary');
  await page.selectOption('#cue-choice select', 'end');
  assert.match(await page.textContent('#cue-preview'), /Celeste, out/);
  await page.click('#cues summary');
  await page.waitForFunction(() => !document.querySelector('#cue-choice select'));
  await page.click('#edit');
  const dialog = page.locator('dialog');
  await dialog.locator('input[type=range]').first().fill('400');
  await page.waitForFunction(() => document.querySelector('#safety').textContent.includes('Review framing'));
  await page.getByText('Reset frame', { exact: true }).click();
  const compare = dialog.getByText('Compare original', { exact: true });
  await compare.click();
  assert.equal(await page.isDisabled('#export'), true);
  await compare.click();
  await page.locator('#headline').fill('    ');
  assert.equal(await page.isEnabled('#export'), true);
  assert.ok(await page.evaluate(() => {
    const board = document.querySelector('#board'), mirror = document.querySelector('#mirror');
    return Math.abs(mirror.height - board.height * mirror.width / board.width) <= 0.5;
  }));
  await page.locator('#headline').fill('深夜放送 · Midnight signal · 交代勤務 · CELESTE');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'edit');
  assert.match(await page.textContent('#alternate'), /深夜/);
  await page.click('#reset');
  assert.doesNotMatch(await page.textContent('#alternate'), /深夜/);
  assert.match(await page.textContent('#alternate'), /Portrait of Celeste/);
  assert.match(await page.textContent('#safety'), /face and hands are in frame/);
  const output = await page.evaluate(async () => {
    const { studioPalette, studioPainter, analyzeRegions, frameGeometry } = await import('/src/lib/studio-canvas.js');
    const { exportElementAsPng } = await import('/src/lib/png-export.js');
    const surface = document.createElement('canvas');
    document.body.append(surface);
    for (const key of ['pink', 'purple', 'magenta', 'white', 'night', 'cyan']) {
      surface.dataset.ctTone = key;
      if (JSON.stringify(studioPalette(key, surface)) !== JSON.stringify(studioPalette(key))) throw new Error('CSS drift ' + key);
    }
    const ctx = surface.getContext('2d');
    const painter = studioPainter(ctx);
    const full = { x: 0, y: 0, width: 300, height: 150 };
    const bounds = painter.headline('title', 'Test', full, { glow: 5 });
    const hits = analyzeRegions(frameGeometry(surface, full),
      [{ ...bounds, width: 3, id: 'edge' }], painter.overlays);
    const before = surface.toDataURL();
    try { painter.badge('bad', '', full); } catch { /* validate the failed draw below */ }
    if (before !== surface.toDataURL() || painter.overlays.length !== 1) throw new Error('Partial badge');
    const failures = [];
    for (const src of ['/missing.png', 'https://blocked.test/portrait.png']) {
      try { await exportElementAsPng(surface, { images: [src], renderer: () => surface }); }
      catch (error) { failures.push(error.message); }
    }
    surface.remove();
    return { collisions: hits[0]?.collisions, failures };
  });
  assert.deepEqual(output, { collisions: ['title'], failures: ['Failed to load image 1', 'Failed to load image 1'] });
}

for (const engine of engines) test(engine + ' still studio', async t => {
  const browser = await playwright[engine].launch();
  t.after(() => browser.close());
  await t.test('font timeout, keyboard retry and expired startup', async t => {
    const { page, errors } = await setup(browser, 1440, true);
    t.after(() => page.close());
    await page.click('#edit');
    await page.fill('#headline', 'After retry');
    await page.evaluate(() => window.releaseFonts());
    assert.equal(await page.inputValue('#headline'), 'After retry');
    assert.equal(await page.isEnabled('#export'), true);
    assert.deepEqual(errors, []);
  });
  for (const width of [1440, 390]) {
    const { page, errors } = await setup(browser, width);
    for (const [name, dimensions] of Object.entries(formats)) {
      await page.selectOption('#format', name);
      for (const mode of ['direct', 'clone']) await t.test(name + ' ' + mode + ' at ' + width, async () => {
        await capture(page, mode, dimensions);
      });
    }
    await t.test('edit, framing and asset failures at ' + width, () => interaction(page));
    assert.deepEqual(errors, []);
    await page.close();
  }
});
