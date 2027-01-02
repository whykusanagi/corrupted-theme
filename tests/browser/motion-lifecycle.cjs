// Run with the same Playwright installation as animated-effects.cjs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const playwright = require('playwright');
const root = process.env.THEME_PACKAGE_ROOT || path.resolve(__dirname, '../..');
const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];

for (const engine of engines) test(engine + ' · motion lifecycle', async t => {
  const browser = await playwright[engine].launch();
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 480, height: 360 }, deviceScaleFactor: 2, reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://theme.test') return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: `
      <!doctype html><main class="glass-backdrop" style="position:relative;width:360px;height:300px"></main>
      <canvas width="160" height="80"></canvas>` });
    return route.fulfill({ path: path.join(root, url.pathname) });
  });
  await page.goto('https://theme.test/');
  const initial = await page.evaluate(async () => {
    const { CorruptedParticlesBackground } = await import('/src/lib/corrupted-particles-background.js');
    const { CorruptedParticles } = await import('/src/lib/corrupted-particles.js');
    const dprGetter = () => Object.getOwnPropertyDescriptor(window, 'devicePixelRatio')?.get;
    const original = dprGetter();
    const field = new CorruptedParticles(document.querySelector('canvas'));
    const background = window.background = new CorruptedParticlesBackground();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const canvas = background._canvas;
    const result = {
      unchanged: dprGetter() === original && window.devicePixelRatio === 2,
      foreground: [field.canvas.clientWidth, field.canvas.width],
      backing: canvas.width,
      painted: canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some(v => v),
      running: background._particles._isRunning,
    };
    field.destroy();
    return result;
  });
  assert.deepEqual(initial, {
    unchanged: true, foreground: [160, 320], backing: 480, painted: true, running: false,
  });
  await page.setViewportSize({ width: 520, height: 360 });
  await page.waitForFunction(() => window.background._canvas.width === 520);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(() => window.background._particles._isRunning);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => !window.background._particles._isRunning);
  await page.evaluate(() => window.background.stop());
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  assert.equal(await page.evaluate(() => window.background._particles._isRunning), false);
  await page.evaluate(() => window.background.destroy());

  const leaks = await page.evaluate(async () => {
    const blocks = await import('/src/lib/animation-blocks.js');
    const stage = document.querySelector('main');
    const failures = [];
    for (const name of ['TitleDecoder', 'ProgressBar', 'ScanlineSweep', 'TerminalBoot', 'GlitchPulse',
      'ASCIIBorder', 'SystemDiagnostic', 'LoadingBarMulti', 'DataTransmission', 'TerminalPrompt',
      'CharacterFlowParticles']) {
      const block = new blocks[name](stage, { target: stage });
      const first = block.play();
      block.stop();
      const second = block.play();
      if (stage.childElementCount !== 1) failures.push(name + ' replay');
      block.destroy();
      await Promise.all([first, second]);
      if (stage.childElementCount !== 0) failures.push(name + ' teardown');
      stage.replaceChildren();
    }
    return failures;
  });
  assert.deepEqual(leaks, []);
  assert.deepEqual(errors, []);
});
