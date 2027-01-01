// Exercise the same public entry points as the transition player in the installed package.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const playwright = require('playwright');
const root = process.env.THEME_PACKAGE_ROOT || path.resolve(__dirname, '../..');
const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];

for (const engine of engines) test(engine + ' · animated effects', { timeout: 120000 }, async t => {
  const browser = await playwright[engine].launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: 'reduce', deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://theme.test') return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html',
      body: '<main style="position:relative;width:960px;height:540px;margin:30px"></main>' });
    return route.fulfill({ path: path.join(root, url.pathname) });
  });
  await page.goto('https://theme.test/');
  await page.evaluate(async () => {
    const blocks = await import('/src/lib/animation-blocks.js');
    const stage = document.querySelector('main');
    const check = (pass, message) => { if (!pass) throw new Error(message); };
    const progress = new blocks.CircularProgress(stage);
    const done = progress.play();
    const bounds = progress.element.getBoundingClientRect();
    const host = stage.getBoundingClientRect();
    check(bounds.top + bounds.height / 2 === host.top + host.height / 2, 'gauge clipped above stage');
    await done;
    check(progress.element.getAttribute('aria-valuenow') === '100', 'reduced motion progress');
    progress.destroy();

    const pixels = canvas => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    const retained = ['CircularProgress', 'HeartPulse', 'ParticleGrid', 'HexagonGrid'];
    const samples = { ShatterGrid: 517, SpiralVortex: 1750, WaveRipple: 1200, HeartPulse: 1483,
      RadialBurst: 667, ParticleGrid: 533, DataStream: 2283, HexagonGrid: 983,
      CircularProgress: 1883, CorruptionWave: 883 };
    for (const [name, ms] of Object.entries(samples)) {
      const fx = new blocks[name](stage, { seed: 17, color: '#d94f90' });
      await fx.play();
      const canvas = fx.element;
      check(pixels(canvas).some(Boolean) === retained.includes(name), name + ' reduced motion endpoint');
      fx.renderAt(ms);
      const image = pixels(canvas);
      let soft = 0, bright = 0, visible = 0, left = 960, right = 0, top = 540, bottom = 0;
      for (let i = 0; i < image.length; i += 4) {
        const a = image[i + 3];
        if (a > 12 && a < 120) soft++;
        if (a * (.21 * image[i] + .72 * image[i + 1] + .07 * image[i + 2]) > 210 * 255) bright++;
        if (a < 64) continue;
        visible++;
        const x = (i / 4) % 960, y = Math.floor(i / 4 / 960);
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
      check(visible > 250 && soft > 200, name + ' missing detail or opacity falloff');
      check(bright < 960 * 540 * .03, name + ' highlights dominate');
      if (['CircularProgress', 'HexagonGrid'].includes(name)) {
        check(Math.abs(left + right - 959) < 10 && Math.abs(top + bottom - 539) < 10,
          name + ' off center ' + [left, right, top, bottom]);
      }
      fx.renderAt(-1);
      check(!pixels(canvas).some(Boolean), name + ' negative time should clear');
      fx.renderAt(ms);
      // WebKit occasionally rounds a few antialiased edges differently on
      // readback. Bound both the affected area and the composited error.
      const replay = pixels(canvas);
      let changed = 0, maxDelta = 0;
      for (let i = 0; i < image.length; i += 4) {
        const a = image[i + 3], b = replay[i + 3];
        let delta = Math.abs(a - b);
        for (let c = i; c < i + 3; c++) {
          delta = Math.max(delta, Math.abs(image[c] * a - replay[c] * b) / 255);
        }
        if (delta) changed++;
        maxDelta = Math.max(maxDelta, delta);
      }
      check(changed <= 16 && maxDelta <= 12, name + ' seek mismatch ' + [changed, maxDelta]);
      stage.style.width = '320px';
      fx.renderAt(ms);
      check(canvas.width === 320 && pixels(canvas).some(Boolean), name + ' resize');
      stage.style.width = '960px';
      fx.destroy();
      fx.destroy();
      check(!stage.childElementCount, name + ' leaked canvas');
    }
  });
  await page.evaluate(async () => {
    const blocks = await import('/src/lib/animation-blocks.js');
    const scenes = await import('/src/lib/transitions/index.js');
    const stage = document.querySelector('main');
    stage.style.width = '480px';
    stage.style.height = '270px';
    const pixels = el => el.getContext('2d').getImageData(0, 0, 480, 270).data;
    const count = el => {
      const rgba = pixels(el);
      let ink = 0;
      for (let i = 3; i < rgba.length; i += 4) if (rgba[i] > 35) ink++;
      return ink;
    };
    const check = (ok, reason) => { if (!ok) throw new Error(reason); };
    for (const name of ['CircularDotsIndicator', 'RotatingDiamond', 'TypingTextReveal',
      'ChromaticAberrationGlitch', 'RectangularWipe', 'WaveformOscilloscope', 'GridOverlay']) {
      const block = new blocks[name](stage, { duration: 1000, seed: 17, useCorruption: true });
      await block.play();
      const canvas = block.element;
      check(canvas?.width === 480 && canvas.height === 270, name + ' outside host');
      block.renderAt(320);
      const first = count(canvas);
      check(first > 40, name + ' missing');
      block.renderAt(750);
      block.renderAt(320);
      check(Math.abs(first - count(canvas)) < 20, name + ' seek drift');
      block.destroy();
      check(!stage.childElementCount, name + ' not removed');
    }
    for (const direction of ['horizontal', 'vertical']) {
      for (const reverse of [false, true]) {
        const wipe = new blocks.RectangularWipe(stage, { direction, reverse, duration: 1000 });
        wipe.renderAt(150);
        const data = pixels(wipe.element);
        const near = direction === 'horizontal' ? 5 * 480 + 2 : 2 * 480 + 5;
        const far = direction === 'horizontal' ? 5 * 480 + 477 : 267 * 480 + 5;
        check(data[4 * (reverse ? far : near) + 3] === 255 &&
          data[4 * (reverse ? near : far) + 3] === 0, direction + ' wipe direction ' + [reverse, data[4 * near + 3], data[4 * far + 3]]);
        wipe.renderAt(500);
        check(count(wipe.element) === 480 * 270, 'wipe has holes at the cut');
        wipe.renderAt(999);
        check(!count(wipe.element), 'wipe failed to travel off the stage');
        wipe.destroy();
      }
    }
    const crystals = [0, .65, 1].map(terminalMix => {
      const fx = new blocks.ShatterGrid(stage, { seed: 17, gridSize: 12, terminalMix });
      fx.renderAt(517);
      const visible = count(fx.element);
      fx.destroy();
      return visible;
    });
    check(new Set(crystals).size === 3 && Math.min(...crystals) > 1000, 'lost shatter mix');
    const title = new blocks.TitleDecoder(stage, { finalText: 'READY' });
    const transfer = new blocks.DataTransmission(stage);
    await Promise.all([title.play(), transfer.play()]);
    check(stage.textContent.includes('READY'), 'reduced motion left the title scrambled');
    title.destroy();
    transfer.destroy();
    for (const [name, Scene] of Object.entries(scenes)) {
      const item = new Scene(stage);
      let calls = 0;
      item.play({}, () => calls++);
      item.stop();
      item.play({}, () => calls++);
      await Promise.resolve();
      check(calls === 1 && !stage.childElementCount, name + ' reduced motion');
    }
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(async () => {
    const { HeartPulse } = await import('/src/lib/animation-blocks.js');
    const transitions = await import('/src/lib/transitions/index.js');
    const stage = document.querySelector('main');
    const fx = new HeartPulse(stage);
    const first = fx.play();
    const second = fx.start();
    fx.destroy();
    await Promise.all([first, second]);
    // Stopping a pending phase resolves its promise. Its continuation must
    // never start the next phase, including after an immediate replay.
    for (const name of ['AffectionBurst', 'ParticleCascade', 'TerminalMatrix', 'RadialGlitch']) {
      const item = new transitions[name](stage);
      let completed = false;
      for (let i = 0; i < 2; i++) {
        item.play({ duration: 50 }, () => { completed = true; });
        item.stop();
      }
      await new Promise(resolve => setTimeout(resolve, 80));
      if (completed || stage.childElementCount) throw new Error(name + ' resumed after stop');
    }
  });
  // Step the actual timeline and browser frame queue, including short
  // durations, interruption in a later phase, and immediate replay.
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
  await page.evaluate(async () => {
    const { CorruptedTimeline } = await import('/src/lib/corrupted-timeline.js');
    const scenes = await import('/src/lib/transitions/index.js');
    const stage = document.querySelector('main');
    window.runs = Object.entries(scenes).map(([name, Scene]) => {
      const el = document.createElement('div');
      el.style.cssText = 'position:relative;width:480px;height:270px';
      stage.appendChild(el);
      const item = new Scene(el);
      const stats = { name, el, done: 0, next: 0 };
      stats.timeline = new CorruptedTimeline({ onComplete() { stats.done++; } })
        .add(item, 0, { options: { duration: 640, text: 'SIGNAL', customText: 'SIGNAL' } })
        .add(() => { stats.next++; });
      stats.timeline.play();
      return stats;
    });
  });
  await page.clock.runFor(380);
  await page.evaluate(() => {
    for (const run of window.runs) {
      run.timeline.stop();
      if (run.el.childElementCount) throw new Error(run.name + ' did not stop');
      run.timeline.play();
    }
  });
  await page.clock.runFor(580);
  await page.evaluate(() => {
    for (const { name, el, done, next } of window.runs) {
      if (done || next) throw new Error(name + ' completed early');
      if (['AffectionBurst', 'ParticleCascade'].includes(name) && el.querySelector('canvas')) {
        throw new Error(name + ' obscured its title');
      }
      if (name === 'WaveDecode' && !el.querySelector('[aria-label="SIGNAL"]')) {
        throw new Error('missing custom wave title');
      }
    }
  });
  await page.clock.runFor(160);
  await page.clock.fastForward(9000);
  await page.evaluate(() => {
    for (const { name, el, done, next } of window.runs) {
      if (done !== 1 || next !== 1 || el.childElementCount) {
        throw new Error(name + ' leaked a phase or stalled its successor');
      }
    }
  });
  assert.deepEqual(errors, []);
});
