// Run against the installed tarball in the same offline harness as Studio.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const playwright = require('playwright');
const root = process.env.THEME_PACKAGE_ROOT || path.resolve(__dirname, '../..');
const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];

for (const engine of engines) test(engine + ' · abyss effects', async t => {
  const browser = await playwright[engine].launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://theme.test') return route.abort();
    return route.fulfill({ path: path.join(root, url.pathname) });
  });
  await page.goto('https://theme.test/examples/abyss-effects.html');
  assert.equal(await page.textContent('#play'), 'Play');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.evaluate(async () => {
    const { ABYSS_EFFECTS, createAbyssEffect } = await import('/src/lib/abyss-effects.js');
    const check = (pass, message) => { if (!pass) throw new Error(message); };
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.translate(128, 128);
    ctx.setLineDash([7, 11]);
    ctx.beginPath();
    ctx.rect(0, 0, 4, 4);
    const draw = (effect, ms) => {
      ctx.clearRect(-128, -128, 256, 256);
      ctx.fillStyle = 'red';
      ctx.fillRect(-128, -128, 1, 1);
      effect.draw(ctx, ms);
      check(ctx.isPointInPath(129, 129) && !ctx.isPointInPath(120, 120), 'lost caller path');
      check(ctx.globalAlpha === 1 && ctx.getLineDash().join(',') === '7,11' &&
        ctx.getTransform().e === 128 && ctx.getTransform().a === 1, 'changed caller state');
      const { data } = ctx.getImageData(0, 0, 256, 256);
      check(data[0] === 255 && data[3] === 255, 'cleared background');
      return data;
    };
    const blank = data => !data.subarray(4).some(Boolean);
    for (const name of ABYSS_EFFECTS) {
      const fx = createAbyssEffect(name, { size: 108, seed: 33 });
      const still = fx.duration * .4;
      const first = draw(fx, still);
      check(!blank(first) && first[7] === 0, name + ' missing or opaque');
      draw(fx, fx.duration * .81);
      const second = draw(fx, still);
      check(first.every((value, index) => value === second[index]), name + ' seek mismatch');
      check(blank(draw(fx, -1)) && blank(draw(fx, fx.duration)), name + ' leaked past endpoint');
    }

    // Fixed camera and seed. Measure the composited result, independent of
    // the internal sprite sizes, against the same frame on each engine.
    const render = document.createElement('canvas');
    render.width = 1440;
    render.height = 864;
    const out = render.getContext('2d');
    out.translate(720, 432);
    const probe = document.createElement('canvas');
    probe.width = 480;
    probe.height = 288;
    const sample = probe.getContext('2d', { willReadFrequently: true });
    const faults = [];
    for (const [name, size, time] of [
      ['crossfall', 736, 810], ['sigil', 780, 960], ['lance', 1080, 640],
      ['feathers', 840, 1130], ['petals', 840, 1130], ['shards', 840, 1130],
    ]) {
      out.clearRect(-720, -432, 1440, 864);
      createAbyssEffect(name, { size, seed: 17 }).draw(out, time);
      sample.clearRect(0, 0, 480, 288);
      sample.drawImage(render, 0, 0, 480, 288);
      const pixels = sample.getImageData(0, 0, 480, 288).data;
      let soft = 0, bright = 0, gold = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2], alpha = pixels[i + 3] / 255;
        if (alpha > .06 && alpha < .45) soft++;
        if (alpha * (.21 * r + .72 * g + .07 * b) > 210) bright++;
        if (alpha > .5 && r > 200 && g > 145 && g > b + 12) gold++;
      }
      const percent = n => n * 400 / pixels.length;
      const scatter = ['feathers', 'petals', 'shards'].includes(name);
      if (scatter && percent(soft) < 2) faults.push(name + ' lost translucent detail');
      if (name === 'crossfall' && percent(soft) < 12) faults.push('missing crossfall wisps');
      if (name === 'sigil' && percent(gold) < .5) faults.push('missing gold engraving');
      if (name === 'lance' && (percent(bright) < .2 || percent(bright) > .9)) faults.push('lance core coverage');
      if (percent(bright) > 3) faults.push(name + ' highlights dominate the frame');
    }
    check(!faults.length, faults.join(', '));

    const source = document.createElement('canvas');
    source.width = 80;
    source.height = 100;
    const ink = source.getContext('2d');
    ink.fillStyle = 'lime';
    ink.fillRect(10, 0, 60, 100);
    const body = createAbyssEffect('vaporize', { source, size: 100 });
    ink.clearRect(0, 0, 80, 100);
    const empty = createAbyssEffect('vaporize', { source });
    check(blank(draw(empty, 390)), 'transparent pixels emitted particles');
    const green = pixels => {
      let top = 0, bottom = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i] === 0 && pixels[i + 1] === 255 && pixels[i + 2] === 0) {
          if (i < pixels.length / 2) top++;
          else bottom++;
        }
      }
      return [top, bottom];
    };
    const start = green(draw(body, 0));
    check(start[0] === 3000 && start[1] === 3000, 'wrong snapshot or aspect ratio');
    const mid = green(draw(body, 340));
    check(mid[0] > 1400 && mid[1] < 200, 'burn should travel upward');
    const tail = draw(body, 670);
    check(!blank(tail) && green(tail).every(n => n === 0), 'swarm should outlive the sprite');
  });
  for (const button of await page.locator('#choices button').all()) {
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    assert.ok((await page.textContent('#snippet')).includes("'" + await button.getAttribute('value') + "'"));
  }
  await page.setInputFiles('#file', path.join(root, 'examples/assets/celeste-avatar.png'));
  await page.locator('#reset').waitFor({ state: 'visible' });
  assert.equal(await page.getAttribute('#choices button[aria-pressed=true]', 'value'), 'vaporize');
  await page.locator('#time').press('ArrowRight');
  const download = page.waitForEvent('download');
  await page.click('#save');
  assert.equal((await download).suggestedFilename(), 'vaporize-393.png');
  await page.click('#reset');
  await page.click('#play');
  await page.waitForFunction(() => document.querySelector('#play').textContent === 'Replay');
  assert.equal(await page.inputValue('#time'), '1550');
  assert.ok(await page.evaluate(() => !document.querySelector('#stage').getContext('2d')
    .getImageData(0, 0, 1440, 864).data.some(Boolean)));
  assert.deepEqual(errors, []);
});
