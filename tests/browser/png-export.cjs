// Run with the test-only NODE_PATH from the PNG checks job. No live server or CDN.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const playwright = require('playwright');

const project = path.resolve(__dirname, '../..');
const root = process.env.THEME_PACKAGE_ROOT || project;
const origin = 'https://theme.test';
const csp = readFileSync(path.join(project, '_headers'), 'utf8').match(/Content-Security-Policy: (.+)/)[1];

async function openPage(browser, width, consumer = false) {
  const page = await browser.newPage({
    viewport: { width, height: 900 }, deviceScaleFactor: width === 390 ? 2 : 1,
  });
  page.setDefaultTimeout(10_000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== origin) {
      if (req.resourceType() === 'script') errors.push(req.url());
      return route.abort();
    }
    if (consumer && url.pathname === '/consumer') {
      return route.fulfill({ contentType: 'text/html', body: [
        '<!doctype html>',
        '<script type="importmap">{"imports":{"html2canvas":"/peer.js"}}</script>',
        '<div id="card" style="width:100px;height:50px;background:#00ffff"><b>Hello</b>',
        '<div style="height:30px;background:linear-gradient(90deg,red,blue)"></div></div>',
      ].join('') });
    }
    if (consumer && url.pathname === '/peer.js') {
      return route.fulfill({ path: require.resolve('html2canvas/dist/html2canvas.esm.js') });
    }
    if (!/^\/(examples|src)\//.test(url.pathname)) return route.abort();
    return route.fulfill({
      path: path.join(root, url.pathname),
      headers: { 'Content-Security-Policy': csp },
    });
  });
  await page.goto(origin + (consumer ? '/consumer' : '/examples/components/png-export.html'));
  await page.evaluate(() => document.fonts.ready.then(() => true));
  return { page, errors };
}

async function download(page, trigger, filename) {
  const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
  assert.equal(file.suggestedFilename(), filename);
  const png = readFileSync(await file.path());
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  await file.delete();
  return png;
}

// Compare bright glyphs inside the live text boxes, excluding the badge outlines.
// Same-engine references avoid font-specific snapshots and tolerate antialiasing.
async function measure({ source, scale, shift = 0 }) {
  const image = new Image();
  image.src = 'data:image/png;base64,' + source;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, shift * scale, 0);
  const card = document.querySelector('#export-target');
  const box = card.getBoundingClientRect();
  const text = [...card.querySelectorAll('h4, p, .badge')].map(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rect = range.getBoundingClientRect();
    // Allow the message to move past its expected bounds so clipping in
    // the measurement window cannot conceal an offset in the output.
    const pad = el.matches('p') ? 12 : 0;
    const x = Math.round((rect.left - box.left - pad) * scale);
    const y = Math.round((rect.top - box.top) * scale);
    const width = Math.round((rect.width + 2 * pad) * scale);
    const height = Math.round(rect.height * scale);
    const data = ctx.getImageData(x, y, width, height).data;
    let count = 0, sumX = 0, sumY = 0, left = width, right = -1;
    for (let i = 0; i < width * height; i++) {
      if (data[i * 4 + 1] > 135 && data[i * 4 + 2] > 135) {
        count++;
        left = Math.min(left, i % width);
        right = Math.max(right, i % width);
        sumX += i % width;
        sumY += Math.floor(i / width);
      }
    }
    // The mixed-script line has different ink density across fallback
    // fonts and scales. Check both ends of that line independently.
    const positions = el.matches('p')
      ? [left / scale - pad, (right + 1) / scale - pad]
      : [sumX / count / scale];
    return { top: rect.top, count, positions, y: sumY / count / scale };
  });
  return {
    size: [image.width, image.height],
    corner: [...ctx.getImageData(0, 0, 1, 1).data],
    text,
  };
}

function aligned(actual, expected) {
  return actual.count > 0 && expected.count > 0 &&
    actual.positions.every((x, i) => Math.abs(x - expected.positions[i]) < 5) &&
    Math.abs(actual.y - expected.y) < 3;
}

async function verifyCard(browser, width) {
  const { page, errors } = await openPage(browser, width);
  try {
    const card = page.locator('#export-target');
    const box = await card.boundingBox();
    const shot = await card.screenshot({ scale: 'device', animations: 'disabled' });
    const ref = await page.evaluate(measure, { source: shot.toString('base64'), scale: width === 390 ? 2 : 1 });
    assert.equal(ref.text.length, 5);
    const shifted = await page.evaluate(measure, {
      source: shot.toString('base64'), scale: width === 390 ? 2 : 1, shift: 6
    });
    assert.ok(shifted.text[1].count > 0 && !aligned(shifted.text[1], ref.text[1]),
      'the comparison must reject a six-pixel shift of the message');
    const rows = new Set(ref.text.slice(2).map(t => Math.round(t.top)));
    assert.equal(rows.size > 1, width === 390, 'badges wrap on the narrow card');
    const files = [];
    page.on('download', file => files.push(file.suggestedFilename()));
    await page.evaluate(() => {
      const draw = CanvasRenderingContext2D.prototype.fillText;
      window.labels = [];
      CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
        window.labels.push(text);
        return draw.call(this, text, ...args);
      };
    });
    // Force one failed export. The page must restore the controls for retry.
    await page.evaluate(() => {
      const encode = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = function (done) {
        HTMLCanvasElement.prototype.toBlob = encode;
        done(null);
      };
    });
    await page.click('#btn-export');
    await page.locator('#export-status').filter({ hasText: 'try again' }).waitFor();
    assert.equal(await page.locator('.controls button:disabled').count(), 0);
    assert.deepEqual(files, []);

    for (const [suffix, scale, file] of [
      ['', 2, 'corrupted-card.png'],
      ['-retina', 3, 'corrupted-card-3x.png'],
      ['-bg', 2, 'corrupted-card-bg.png'],
    ]) {
      const png = await download(page, () => page.evaluate(id => {
        window.labels = [];
        const button = document.querySelector(id);
        button.click();
        button.click();
      }, '#btn-export' + suffix), file);
      const actual = await page.evaluate(measure, { source: png.toString('base64'), scale });
      assert.deepEqual(actual.size, [Math.ceil(box.width * scale), Math.ceil(box.height * scale)]);
      assert.deepEqual(actual.corner, [0, 0, 0, suffix === '-bg' ? 255 : 0]);
      assert.match(await page.evaluate(() => window.labels.join(' ')), /アイウエオ/);
      actual.text.forEach((label, i) => {
        const expected = ref.text[i];
        assert.ok(aligned(label, expected), file + ' text ' + i + ': ' + JSON.stringify({ label, expected }));
      });
    }
    assert.equal(files.length, 3);
    // No peer registered on this page. The normal callback path still works after rejection.
    const result = await page.evaluate(async () => {
      const { exportElementAsPng } = await import('/src/lib/png-export.js');
      const { drawSignalCard } = await import('/examples/components/png-card.js');
      const card = document.querySelector('#export-target');
      const message = await exportElementAsPng(card).then(() => '', error => error.message);
      delete CanvasRenderingContext2D.prototype.letterSpacing;
      window.labels = [];
      const canvas = drawSignalCard(card, { scale: 2 });
      return { message, labels: window.labels, alpha: canvas.getContext('2d').getImageData(0, 0, 1, 1).data[3] };
    });
    assert.match(result.message, /npm install html2canvas/);
    assert.equal(result.alpha, 0);
    assert.ok(result.labels.includes('C') && result.labels.join('').includes('CORRUPTED'));
    assert.ok(result.labels.some(label => label.includes('アイウエオ')));
    await download(page, () => page.click('#btn-export'), 'corrupted-card.png');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

async function verifyLoadTimeout(browser) {
  const { page } = await openPage(browser, 390, true);
  try {
    await page.clock.install();
    await page.route('**/peer.js', route => route.fulfill({
      contentType: 'text/javascript',
      body: 'await new Promise(() => {}); export default function draw() {}',
    }));
    const requested = page.waitForRequest('**/peer.js');
    await page.evaluate(async () => {
      const { exportElementAsPng } = await import('/src/lib/png-export.js');
      window.result = exportElementAsPng(document.getElementById('card')).catch(e => e.message);
    });
    await requested;
    await page.clock.fastForward(15_001);
    assert.match(await page.evaluate(() => window.result), /renderer loading timed out/);
    await download(page, () => page.evaluate(async () => {
      const { exportElementAsPng } = await import('/src/lib/png-export.js');
      const canvas = document.createElement('canvas');
      await exportElementAsPng(canvas, { renderer: el => el });
    }), 'export.png');
  } finally {
    await page.close();
  }
}

async function verifyConsumer(browser, width) {
  const { page, errors } = await openPage(browser, width, true);
  try {
    const abandoned = await page.evaluate(async () => {
      const { exportElementAsPng } = await import('/src/lib/png-export.js');
      for (let i = 0; i < 2; i++) {
        try {
          await exportElementAsPng(document.querySelector('#card'), {
            prepareClone() { throw new Error('test hook'); }
          });
          throw new Error('Expected rejection');
        } catch (error) { if (error.message !== 'test hook') throw error; }
      }
      return document.querySelectorAll('iframe.html2canvas-container').length;
    });
    assert.equal(abandoned, 0);
    const dpr = await page.evaluate(() => devicePixelRatio);
    assert.equal(dpr, width === 390 ? 2 : 1);
    // Hold the first anchor past the previous 1 s revocation deadline. Dispatch
    // a real browser download only after the helper has removed its link.
    if (width === 1440) {
      await page.evaluate(() => {
        const click = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
          HTMLAnchorElement.prototype.click = click;
          setTimeout(() => {
            document.body.append(this);
            click.call(this);
            this.remove();
          }, 1300);
        };
      });
    }
    for (const [options, scale] of [[{}, 2], [{ scale: '3' }, 3], [{ scale: null, renderer: null }, dpr]]) {
      const png = await download(page, () => page.evaluate(async opts => {
        const { exportElementAsPng } = await import('/src/lib/png-export.js');
        await exportElementAsPng(document.getElementById('card'), { filename: 'my-card.png', ...opts });
      }, options), 'my-card.png');
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [100 * scale, 50 * scale]);
      // A correctly sized file could still be missing part of the card.
      const [base, left, right] = await page.evaluate(async ({ source, scale }) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + source;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0);
        const pixel = (x, y) => [...ctx.getImageData(x * scale, y * scale, 1, 1).data];
        return [pixel(90, 4), pixel(10, 35), pixel(90, 35)];
      }, { source: png.toString('base64'), scale });
      assert.deepEqual(base, [0, 255, 255, 255]);
      assert.ok(left[0] > 200 && right[2] > 200 && left[2] < 60 && right[0] < 60,
        'automatic capture must preserve the nested gradient');
    }
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];
for (const engine of engines) {
  test(engine + ' PNG export', async t => {
    const browser = await playwright[engine].launch();
    t.after(() => browser.close());
    await t.test('stalled peer import and independent retry', { timeout: 20000 }, () => verifyLoadTimeout(browser));
    for (const width of [1440, 390]) {
      await t.test('native card at ' + width, () => verifyCard(browser, width));
      await t.test('automatic HTML capture at ' + width, () => verifyConsumer(browser, width));
    }
  });
}
