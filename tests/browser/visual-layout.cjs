// Exercise the same public entry points as the transition player in the installed package.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const playwright = require('playwright');
const root = process.env.THEME_PACKAGE_ROOT || path.resolve(__dirname, '../..');
const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];

for (const engine of engines) test(engine + ' · visual layout', { timeout: 120000 }, async t => {
  const browser = await playwright[engine].launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "no-preference", deviceScaleFactor: 1 });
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
  await page.addStyleTag({ url: '/src/css/theme.css' });
  await page.addStyleTag({ url: '/src/css/stream-overlays.css' });
  await page.addStyleTag({ url: '/src/css/corrupted-mandala.css' });
  const failures = await page.evaluate(async () => {
    const { StreamTicker } = await import('/src/lib/stream-ticker.js');
    const { TerminalTakeover } = await import('/src/lib/terminal-takeover.js');
    const { ImageGallerySlideshow, FloatingCardStack, TacticalTerrainMap } = await import('/src/lib/animation-blocks.js');
    const stage = document.querySelector('main'), failures = [];
    const check = (ok, title) => { if (!ok) failures.push(title); };
    const inside = el => {
      const box = el.getBoundingClientRect(), host = stage.getBoundingClientRect();
      return box.width && box.height && box.top >= host.top - 1 && box.left >= host.left - 1 &&
        box.right <= host.right + 1 && box.bottom <= host.bottom + 1;
    };
    const shimmer = stage.appendChild(document.createElement('div'));
    shimmer.className = 'shimmer';
    const frames = shimmer.getAnimations()[0].effect.getKeyframes();
    check(frames.every(frame => !frame.transform), 'shimmer moved the entire surface');
    shimmer.remove();
    const ticker = new StreamTicker(stage, { seed: 17 });
    ticker.renderFrame(0);
    const initial = stage.textContent;
    ticker.renderFrame(45);
    const direct = stage.textContent;
    ticker.renderFrame(30);
    ticker.renderFrame(45);
    check(initial !== direct && direct === stage.textContent, 'ticker skipped a window');
    ticker.renderFrame(1);
    check(initial === stage.textContent, 'ticker reverse seek');
    ticker.destroy();
    const { GlitchTitleCard } = await import('/src/lib/glitch-title-card.js');
    const { CorruptedMandala } = await import('/src/lib/corrupted-mandala.js');
    const makeSvg = () => stage.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
    const first = new CorruptedMandala(makeSvg(), { seed: 17 }).init().setActive(true);
    const second = new CorruptedMandala(makeSvg(), {
      seed: 7, starDensity: 'high', textScale: 4,
      ringPhrases: { outer: ['信号 LOST'], inner: ['ARCHIVE '.repeat(14)] },
    }).init().setActive(true);
    for (const [w, h] of [[960, 540], [390, 844], [480, 270], [1920, 1080]]) {
      stage.style.width = w + 'px';
      stage.style.height = h + 'px';
      const svg = first.resize(w, h).svg;
      second.resize(h, w);
      for (const item of [svg, second.svg]) {
        const ctx = item.viewBox.baseVal;
        const scale = Math.min(w / ctx.width, h / ctx.height);
        const tracks = [...item.querySelectorAll('.mandala-grp-text text')];
        check(tracks.length === 3, 'mandala text bands');
        for (const [index, track] of tracks.entries()) {
          const arc = document.getElementById(track.firstChild.getAttribute('href').slice(1));
          check(item.contains(arc), 'mandala reused a different SVG path');
          check(track.getComputedTextLength() <= arc.getTotalLength(), 'mandala clipped phrase ' + index);
          const [lo, hi] = [[.90, 1.02], [.71, .85], [.51, .65]][index];
          const size = parseFloat(getComputedStyle(track).fontSize);
          const box = stage.getBoundingClientRect();
          for (const time of [0, 9500, 31200]) {
            const spin = track.parentNode.getAnimations()[0];
            spin.pause();
            spin.currentTime = time;
            const transform = track.getScreenCTM();
            // A glyph's baseline and cap height must both fit in its band,
            // including when the CSS host differs from the SVG aspect ratio.
            const radius = 432 * scale;
            let contained = true;
            for (let i = 0; i < track.getNumberOfChars(); i++) {
              const pos = track.getStartPositionOfChar(i).matrixTransform(transform);
              const r = Math.hypot(pos.x - box.x - w / 2, pos.y - box.y - h / 2);
              if (r < radius * lo - 1 || r + size * scale * .85 > radius * hi + 1) contained = false;
            }
            check(contained, 'mandala band ' + index + ' at ' + w + ' / ' + time);
          }
        }
      }
    }
    first.destroy();
    second.destroy();
    stage.replaceChildren();
    const images = Array(4).fill('data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=');
    for (const [w,h] of [[960,540],[390,844],[480,270]]) {
      stage.style.width = w + 'px';
      stage.style.height = h + 'px';
      const title = new GlitchTitleCard(stage, { text: 'SYSTEM ONLINE' });
      for (const progress of [0.35, 1]) {
        title.renderProgress(progress);
        const main = stage.querySelector('.title-main');
        const style = getComputedStyle(main);
        check(inside(main) && style.color === 'rgb(255, 0, 255)' && style.fontWeight === '400',
          'magenta terminal title ' + w);
        check(!style.textShadow.includes('rgb(0, 255, 255)'), 'cyan title offset');
      }
      title.destroy();
      const card = new TerminalTakeover(stage, { title: 'SIGNAL LOST', seed: 17 });
      card.renderFrame(1);
      const banner = stage.firstElementChild.lastElementChild;
      check(inside(banner) && banner.textContent.includes('SIGNAL LOST'), 'banner outside ' + w);
      card.destroy();
      const gallery = new ImageGallerySlideshow(stage, { images, staggerDelay: 1 });
      await gallery.play();
      check(stage.children.length === 4 && [...stage.children].every(inside), 'gallery outside ' + w);
      gallery.destroy();
    }
    const stack = new FloatingCardStack(stage, { images, corruptedText: false });
    check(!stack.corruptedText, 'stack ignored false');
    const count = document.head.querySelectorAll('style').length;
    const map = new TacticalTerrainMap(stage);
    map.play();
    map.destroy();
    check(document.head.querySelectorAll('style').length === count, 'map leaked style');
    // An offset, scaled stage must not produce viewport-relative emission.
    const { CharacterFlowParticles, SegmentedProgressBar, DataVisualizationDashboard,
      CorruptedTextOverlay, OminousTemple, ModuleLoadingList, SystemDiagnostic,
      TerminalPrompt, LoadingBarMulti } = await import('/src/lib/animation-blocks.js');
    // A bright, open doorway must remain inside the dark facade at both aspect ratios.
    const shrine = new OminousTemple(stage, { seed: 17, showCorruptedText: false });
    shrine.play();
    for (const [w,h] of [[480,270], [390,844]]) {
      stage.style.width = w + 'px';
      stage.style.height = h + 'px';
      shrine.renderAt(3200);
      const c = stage.querySelector('canvas');
      check(c.width === w && c.height === h, 'temple size ' + w);
      const pixels = c.getContext('2d').getImageData(w / 2 - 3, Math.floor(h * .59), 6, 4).data;
      check(pixels.some((red, i) => i % 4 === 0 && red > 200), 'temple entrance lost ' + w);
    }
    const frame = () => {
      const canvas = stage.querySelector('canvas');
      return canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    };
    // The shrine is a sparse terminal drawing. It must retain black space
    // between the glyphs even with the text overlay switched off.
    const opened = frame();
    const dark = opened.reduce((n, v, i) =>
      n + (i % 4 === 0 && v < 12 && opened[i + 1] < 12 && opened[i + 2] < 12), 0);
    check(dark > opened.length / 4 * .6, 'temple lost terminal negative space');
    shrine.renderAt(0);
    const closed = frame();
    shrine.renderAt(3200);
    const repeated = frame();
    const changes = pixels => pixels.reduce((n, v, i) => n + (Math.abs(v - opened[i]) > 8), 0);
    check(changes(closed) > 1000, 'temple timeline frozen');
    check(changes(repeated) < opened.length * .001, 'temple seek depends on frame history');
    // At full scale the widest white stroke belongs below the midpoint of
    // each cross, including the small ones flanking the door.
    stage.style.width = '960px';
    stage.style.height = '540px';
    shrine.renderAt(3200);
    const facade = frame();
    function inverted(x, y, width, height) {
      let upper = 0, lower = 0;
      for (let row = 0; row < height; row++) {
        let ink = 0;
        for (let col = 0; col < width; col++) {
          const i = ((y + row) * 960 + x + col) * 4;
          if (Math.min(facade[i], facade[i + 1], facade[i + 2]) > 160) ink++;
        }
        if (row < height / 2) upper = Math.max(upper, ink);
        else lower = Math.max(lower, ink);
      }
      return upper > 0 && lower > upper * 2;
    }
    check(inverted(464, 59, 32, 40), 'spire cross orientation');
    for (const offset of [-120, -88, -56, 56, 88, 120]) {
      check(inverted(480 + offset - 6, 283, 12, 20), 'window cross orientation ' + offset);
    }
    shrine.destroy();
    stage.style.width = '390px';
    stage.style.height = '844px';
    const brief = new OminousTemple(stage, { duration: 400, seed: 17, showCorruptedText: false });
    brief.renderAt(400);
    const center = (Math.floor(844 * .59) * 390 + 195) * 4;
    check(frame()[center] > 180, 'brief temple ended before gate decoded');
    brief.destroy();
    stage.style.width = '480px';
    stage.style.height = '270px';
    stage.style.transform = 'scale(.75)';
    const target = stage.appendChild(document.createElement('div'));
    target.style.cssText = 'position:absolute;top:30px;left:160px;width:80px;height:120px';
    const particles = new CharacterFlowParticles(stage, { target });
    await particles.play();
    const bounds = particles.getCharacterBounds();
    check(Math.abs(bounds.centerX - 200) < 1 && Math.abs(bounds.centerY - 90) < 1, 'particle origin');
    particles.destroy();
    target.remove();
    stage.style.transform = '';
    for (const Block of [ImageGallerySlideshow, SegmentedProgressBar, FloatingCardStack,
      DataVisualizationDashboard, CorruptedTextOverlay, OminousTemple, ModuleLoadingList, TacticalTerrainMap]) {
      const block = new Block(stage, { images, duration: 2000 });
      let done = false;
      block.play().then(() => { done = true; });
      block.stop();
      block.destroy();
      await Promise.resolve();
      check(done && !stage.childElementCount && block._timers.getCount().total === 0, Block.name + ' leaked work');
    }
    const diagnostic = new SystemDiagnostic(stage, { lines: ['<b>literal</b>', 'OK'], plainText: true, duration: 100 });
    await diagnostic.play();
    check(!stage.querySelector('b') && stage.textContent === '<b>literal</b>OK', 'diagnostic text');
    diagnostic.destroy();
    const prompt = new TerminalPrompt(stage, { commands: ['', 'READY'], fitDuration: true, duration: 100 });
    await prompt.play();
    check(stage.textContent === 'READY', 'prompt lost a line');
    prompt.destroy();
    const bars = new LoadingBarMulti(stage, { duration: 100, showPercentage: true });
    await bars.play();
    check(bars._barElements.every(b => b.percent.textContent === '100%'), 'incomplete bars');
    bars.destroy();
    document.documentElement.setAttribute('data-no-corruption-loading', '');
    const { showCorruptionLoading, cancelLoading } = await import('/src/lib/corruption-loading.js');
    const loader = showCorruptionLoading({ duration: 1250, force: true });
    await new Promise(resolve => setTimeout(resolve, 1100));
    check(loader.querySelector('.progress-fill').textContent === 'CORRUPTED', 'loader missed its hold');
    cancelLoading();
    check(!document.querySelector('#corruption-loading-screen, #corruption-loading-styles'), 'loader leaked styles');
    return failures;
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const skipped = await page.evaluate(async () => {
    const stage = document.querySelector('main');
    const { showCorruptionLoading } = await import('/src/lib/corruption-loading.js');
    if (showCorruptionLoading({ force: true })) return false;
    const { OminousTemple } = await import('/src/lib/animation-blocks.js');
    const temple = new OminousTemple(stage);
    await temple.play();
    if (!stage.querySelector('canvas') || temple._timers.getCount().total) return false;
    temple.destroy();
    let completed = 0;
    for (const [module, name] of [['neural-deserializer','NeuralDeserializer'],
      ['spectrum-terminal','SpectrumTerminal'], ['geometric-morpher','GeometricMorpher']]) {
      const C = (await import('/src/lib/' + module + '.js'))[name];
      new C(stage).play({}, () => completed++);
    }
    return completed === 3 && !stage.childElementCount;
  });
  assert.equal(skipped, true);
  assert.deepEqual([...failures, ...errors], []);
});
