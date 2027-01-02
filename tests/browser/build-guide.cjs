// Exercise the actual download from the installed package. No CDN or capture peer.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const playwright = require('playwright');
const root = process.env.THEME_PACKAGE_ROOT || path.resolve(__dirname, '../..');
const origin = 'https://theme.test';

async function capture(page, save) {
  const [download] = await Promise.all([page.waitForEvent('download'), save()]);
  const bytes = readFileSync(await download.path());
  const stats = await page.evaluate(async source => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + source;
    await image.decode();
    const canvas = document.createElement('canvas');
    const width = canvas.width = image.naturalWidth;
    const height = canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let transparent = 0, header = 0, footer = 0, body = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] !== 255) transparent++;
      if (pixels[i] > 180 && pixels[i + 1] > 110) {
        if (i < width * 4 * 490) header++;
        else if (i > width * 4 * (height - 125)) footer++;
        else body++;
      }
    }
    return { width, height, transparent, header, footer, body };
  }, bytes.toString('base64'));
  assert.equal(stats.width, 2400);
  assert.equal(stats.transparent, 0);
  assert.ok(stats.header > 800 && stats.footer > 300 && stats.body > 4000, JSON.stringify(stats));
  assert.equal(await page.locator('[data-poster]').count(), 0);
  return stats;
}

for (const engine of ['chromium', 'firefox', 'webkit']) test(engine + ' build guides', async t => {
  const browser = await playwright[engine].launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(12000);
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async text => { window.shared = text; } }
  }));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !/^\/(src|examples)\//.test(url.pathname)) return route.abort();
    return route.fulfill({ path: path.join(root, url.pathname) });
  });
  await page.goto(origin + '/examples/build-guide.html');
  await page.waitForSelector('.ct-build');
  const save = () => page.click('#export');
  const desktop = await capture(page, save);
  assert.equal(desktop.height, 1800);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#edit');
  assert.ok(await page.isVisible('#editor'));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const mobile = await capture(page, save);
  assert.deepEqual(mobile, desktop);
  assert.ok(await page.isVisible('#editor'));
  await page.fill('[name=headline]', '<b>雪</b> + Star');
  await page.fill('[name=gear]', '雪星 **Target** and ==rank==. '.repeat(56));
  await page.click('#share');
  const link = await page.evaluate(() => shared);
  await page.goto(link);
  assert.equal(await page.textContent('#build h1'), '<b>雪</b> + Star');
  assert.equal(await page.locator('#build h1 b').count(), 0);
  assert.equal(await page.locator('#build section:first-child .ct-build-gold').count(), 56);
  assert.ok((await capture(page, save)).height > 1800);
  await page.selectOption('#preset', 'rpg');
  assert.equal(await page.locator('#build h2').first().textContent(), 'Relic sets');
  const checks = await page.evaluate(async () => {
    const { BuildGuide } = await import('/src/lib/build-guide.js');
    const host = document.createElement('div');
    host.textContent = 'Fallback';
    document.body.append(host);
    const data = {
      title: 'Caster', credit: 'Build by Orbit', targets: [{ label: 'Power', value: 0 }],
      sections: [{ title: 'Relics' }, { title: 'Rotation' }, {
        title: 'Analysis', bullets: ['First', ['Next ', { text: 'attack' }]],
        link: { href: '/characters', label: 'Full roster' }
      }]
    };
    const guide = new BuildGuide(host, data).init().init();
    const results = [host.querySelector('dd strong').textContent, host.querySelectorAll('li').length];
    try { guide.update({ ...data, profile: { href: 'javascript:void(0)' } }); }
    catch (error) { results.push(error.name, host.querySelector('h1').textContent); }
    guide.update({ ...data, portrait: { src: '/missing.png' } });
    try { await guide.exportPng(); }
    catch { results.push(document.querySelectorAll('[data-poster]').length); }
    guide.destroy();
    guide.destroy();
    results.push(host.textContent);
    return results;
  });
  assert.deepEqual(checks, ['0', 2, 'TypeError', 'Caster', 0, 'Fallback']);
  assert.equal((await capture(page, save)).height, 1800);
  assert.deepEqual(errors, []);
});
