// Run with Playwright on NODE_PATH. Serve the actual pages entirely from disk.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const playwright = require('playwright');

const project = path.resolve(__dirname, '../..');
const root = process.env.THEME_PACKAGE_ROOT || project;
const origin = 'https://theme.test';
const csp = readFileSync(path.join(project, '_headers'), 'utf8').match(/Content-Security-Policy: (.+)/)[1];

async function open(browser, width, options = {}) {
  const page = await browser.newPage({
    viewport: { width, height: 900 }, hasTouch: width === 390, reducedMotion: 'reduce', ...options,
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !/^\/(examples|src)\//.test(url.pathname)) return route.abort();
    return route.fulfill({
      path: path.join(root, url.pathname),
      headers: { 'Content-Security-Policy': csp },
    });
  });
  return { page, errors };
}

async function reader(page, touch) {
  await page.goto(origin + '/examples/components/scroll-ticks.html');
  const panel = page.locator('#chapter');
  const rail = page.locator('.ct-scroll-ticks');
  const active = async index => page.waitForFunction(i => {
    const ticks = document.querySelector('.ct-scroll-ticks');
    const panel = document.querySelector('#chapter');
    // The nearest mark can light up while native keyboard scrolling is
    // still moving. Wait for the scroll limit before reversing direction.
    if (i === 0 && panel.scrollTop > 1) return false;
    if (i === 12 && panel.scrollHeight - panel.clientHeight - panel.scrollTop > 1) return false;
    return !ticks.hidden && ticks.children[i].classList.contains('is-active');
  }, index);
  await active(0);
  assert.equal(await rail.locator('span').count(), 13);
  assert.equal(await rail.getAttribute('aria-hidden'), 'true');
  assert.ok(await rail.evaluate(el => getComputedStyle(el).pointerEvents === 'none' &&
    !el.querySelector('[tabindex], button, a') && el.children[0].offsetWidth > el.children[1].offsetWidth));
  await panel.focus();
  async function pressLimit(key, index) {
    await panel.evaluate(el => {
      window.reachedLimit = !('onscrollend' in el);
      el.addEventListener('scrollend', () => { window.reachedLimit = true; }, { once: true });
    });
    await page.keyboard.press(key);
    await active(index);
    await page.waitForFunction(() => window.reachedLimit);
  }
  await pressLimit('End', 12);
  assert.ok(await panel.evaluate(el => document.activeElement === el && getComputedStyle(el).outlineStyle !== 'none'));
  await pressLimit('Home', 0);
  if (!touch) {
    await panel.hover();
    await page.mouse.wheel(0, 1000);
    await active(12);
  }
  await panel.evaluate(el => { el.scrollTop = (el.scrollHeight - el.clientHeight) / 2; });
  await active(6);
  const controls = page.locator('.reader button');
  await controls.last()[touch ? 'tap' : 'click']();
  await rail.waitFor({ state: 'hidden' });
  await controls.first().click();
  await active(0);
  await page.emulateMedia({ forcedColors: 'active' });
  await page.evaluate(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.style.zoom = '2';
  });
  await page.waitForFunction(() => {
    const el = document.querySelector('.ct-scroll-ticks');
    const rect = el.getBoundingClientRect();
    const panel = el.previousElementSibling.getBoundingClientRect();
    return rect.right <= panel.left && rect.left >= 0 &&
      el.children[0].offsetWidth > el.children[1].offsetWidth;
  });
  await panel.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await active(12);
  await page.evaluate(async () => {
    const { ScrollTicks } = await import('/src/lib/scroll-ticks.js');
    const frame = document.createElement('div');
    frame.className = 'ct-scroll-frame';
    frame.hidden = true;
    frame.id = 'extra';
    const panel = document.createElement('div');
    panel.className = 'ct-scroll-panel';
    panel.style.height = '120px';
    frame.append(panel);
    document.body.append(frame);
    window.indicator = new ScrollTicks(panel, { count: 7 }).init().init();
    panel.append(document.createElement('div'));
    panel.firstChild.style.height = '300px';
    frame.hidden = false;
  });
  const extra = page.locator('#extra .ct-scroll-ticks');
  await extra.waitFor({ state: 'visible' });
  assert.equal(await extra.locator('span').count(), 7);
  await page.locator('#extra .ct-scroll-panel').evaluate(el => el.replaceChildren());
  await extra.waitFor({ state: 'hidden' });
  await page.locator('#extra .ct-scroll-panel').evaluate(el => {
    const img = new Image();
    el.append(img);
    img.src = '/examples/assets/celeste-avatar.png';
  });
  await extra.waitFor({ state: 'visible' });
  await page.evaluate(() => {
    window.indicator.destroy();
    window.indicator.init().destroy();
    document.fonts.dispatchEvent(new Event('loadingdone'));
    window.dispatchEvent(new Event('resize'));
  });
  assert.equal(await extra.count(), 0);
  await active(12);
}

async function previewRecovery(page) {
  await page.route('**/celeste-avatar.png', route => route.abort(), { times: 1 });
  await page.goto(origin + '/examples/components/reversible-preview.html');
  const card = page.locator('[data-preview="zoom"]');
  const toggle = card.locator('.ct-preview-toggle');
  const play = card.getByRole('button', { name: 'Play' });
  const feedback = card.locator('#zoom [role=status]');
  const still = card.locator('.still img[src*="mark.svg"]');
  await toggle.press('Enter');
  await play.press('Enter');
  await feedback.filter({ hasText: /retry/i }).waitFor();
  assert.equal(await still.isVisible(), true);
  assert.equal(await play.isEnabled(), true);
  await play.press('Enter');
  await card.locator('.still img[src*="celeste-avatar"]').waitFor();
  assert.equal(await feedback.textContent(), '');

  // Hold a decoded image across hide and re-open. Checking revealed alone
  // would let the previous request replace the still in the new session.
  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode;
    window.pendingDecodes = [];
    HTMLImageElement.prototype.decode = async function () {
      await decode.call(this);
      await new Promise((resolve, reject) => window.pendingDecodes.push({ resolve, reject }));
    };
  });
  await play.press('Enter');
  await page.waitForFunction(() => window.pendingDecodes.length === 1);
  assert.equal(await still.isVisible(), true);
  await toggle.press('Enter');
  await toggle.press('Enter');
  await page.evaluate(() => window.pendingDecodes[0].resolve());
  assert.equal(await still.isVisible(), true);
  assert.equal(await feedback.textContent(), '');

  // A late failure must not replace a more recent successful Play.
  await play.press('Enter');
  await page.waitForFunction(() => window.pendingDecodes.length === 2);
  await play.press('Enter');
  await page.waitForFunction(() => window.pendingDecodes.length === 3);
  await page.evaluate(() => window.pendingDecodes[2].resolve());
  const portrait = card.locator('.still img[src*="celeste-avatar"]');
  await portrait.waitFor();
  await page.evaluate(() => window.pendingDecodes[1].reject(new Error('Late failure')));
  assert.equal(await portrait.isVisible(), true);
  assert.equal(await feedback.textContent(), '');
}

async function previews(page, touch) {
  const requests = [];
  page.on('request', req => { if (req.url().includes('celeste-avatar.png')) requests.push(req.url()); });
  await page.goto(origin + '/examples/components/reversible-preview.html');
  const first = page.locator('[data-preview="zoom"]');
  const toggle = first.locator('.ct-preview-toggle');
  const second = page.locator('[data-preview="fade"] .ct-preview-toggle');
  await toggle.focus();
  await page.keyboard.press('Enter');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(await first.locator(':scope > [role=status]').innerText(), 'Zoom ready to play');
  assert.deepEqual(requests, []);
  await page.keyboard.press('Space');
  assert.ok(await toggle.evaluate(el => document.activeElement === el && el.textContent === 'Reveal Zoom'));
  await toggle[touch ? 'tap' : 'click']();
  await first.getByRole('button', { name: 'Play' }).click();
  await first.locator('img[src*="celeste-avatar"]').evaluate(image => image.decode());
  assert.equal(requests.length, 1);
  assert.equal(await first.locator('img').evaluate(image => image.getAnimations().length), 0);
  await second.click();
  assert.equal(await first.locator('img[src*="celeste-avatar"]').count(), 1);
  await page.locator('#exclusive').check();
  assert.equal(await second.getAttribute('aria-expanded'), 'false');
  await second.click();
  assert.equal(await first.locator('img[src*="mark.svg"]').count(), 1);
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(await first.locator('a').count(), 1);
  await page.emulateMedia({ forcedColors: 'active' });
  await page.evaluate(() => { document.documentElement.dir = 'rtl'; document.documentElement.style.zoom = '2'; });
  await toggle.click();
  assert.equal(await second.getAttribute('aria-expanded'), 'false');
  assert.ok(await toggle.evaluate(el => {
    const r = el.getBoundingClientRect();
    return r.left >= 0 && r.right <= innerWidth;
  }));
  assert.deepEqual(await page.evaluate(async () => {
    const { NsfwReveal } = await import('/src/lib/nsfw-reveal.js');
    const host = document.createElement('div');
    const target = document.createElement('div');
    target.hidden = true;
    const child = document.createElement('button');
    target.append(child);
    document.body.append(host);
    host.append(target);
    const changes = [];
    const options = { reversible: true, onChange: (state, el) => changes.push(state && el === target) };
    const item = new NsfwReveal(target, options);
    item.reveal();
    item.reveal();
    child.focus();
    item.hide();
    item.hide();
    const focused = document.activeElement === host.firstElementChild;
    item.reveal();
    child.focus();
    item.destroy();
    const focusReturned = document.activeElement === host;
    item.destroy();
    new NsfwReveal(target, options).destroy();
    const restored = target.hidden && host.children.length === 1;
    target.hidden = false;
    const legacy = new NsfwReveal(target);
    child.focus();
    const concealed = target.inert && document.activeElement !== child;
    host.querySelector('button').focus();
    host.querySelector('button').click();
    legacy.hide();
    const oneWay = document.activeElement === target && focusReturned && concealed && !target.inert && legacy.revealed && host.firstElementChild === target;
    legacy.destroy();
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.append(target);
    target.hidden = true;
    const nested = new NsfwReveal(target, { reversible: true });
    nested.reveal();
    child.focus();
    nested.hide();
    if (shadow.activeElement !== shadow.firstElementChild) throw new Error('Shadow toggle focus');
    nested.destroy();
    if (document.activeElement !== host) throw new Error('Shadow host focus');
    return { focused, changes, restored, oneWay };
  }), { focused: true, changes: [true, false, true, false], restored: true, oneWay: true });
}

async function motion(page) {
  await page.goto(origin + '/examples/basic/corrupted-text.html');
  await page.waitForFunction(() => document.getElementById('example3').textContent === 'System Online');
  assert.equal(await page.locator('#multilang .corrupted-multilang').innerText(), 'Hello World');
  await page.goto(origin + '/examples/scroll-decode.html');
  assert.deepEqual(await page.locator('.decode-line').allTextContents(),
    ['THE SIGNAL FINDS YOU', 'NOTHING STAYS DECODED', 'SCROLL IS THE TIMELINE']);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(async () => {
    const { ScrollDecode } = await import('/src/lib/scroll-decode.js');
    const box = document.createElement('div');
    box.style.cssText = 'height:100px;overflow:auto';
    const el = document.createElement('div');
    el.style.cssText = 'margin:200px 0;height:20px';
    el.textContent = 'HELLO';
    box.append(el);
    document.body.append(box);
    window.nested = new ScrollDecode(el, { progress: true, charset: 'X' }).start();
    if (el.textContent !== 'XXXXX') throw new Error('Nested text outside the scrollport');
    box.scrollTop = 225;
  });
  await page.waitForFunction(() => window.nested.element.textContent === 'HELLO');
  await page.evaluate(() => window.nested.destroy());
  for (const reduced of [true, false]) {
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const initial = await page.evaluate(async reduced => {
      const { CorruptedText } = await import('/src/lib/corrupted-text.js');
      const { ScrollDecode } = await import('/src/lib/scroll-decode.js');
      const terms = ['Night shift 夜間報告', 'Signal \u{1f307}', 'Café'];
      const targets = terms.map(text => {
        const heading = document.createElement('h2');
        heading.tabIndex = 0;
        heading.setAttribute('aria-label', text);
        const label = document.createElement('em');
        label.textContent = text;
        heading.append(label);
        return heading;
      });
      document.body.replaceChildren(...targets);
      targets[0].focus();
      window.instances = [new CorruptedText(targets[0]), new ScrollDecode(targets[1], { charset: 'X' }).start(),
        new ScrollDecode(targets[2], { progress: true }).start()];
      window.readable = () => targets.every((el, i) => el.textContent === terms[i] &&
        el.getAttribute('aria-label') === terms[i] && (!reduced || el.firstElementChild?.tagName === 'EM'));
      return window.readable();
    }, reduced);
    assert.equal(initial, reduced);
    if (!reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => window.readable());
    assert.ok(await page.evaluate(() => {
      window.instances.forEach(item => item.destroy());
      return window.readable() && document.activeElement === document.body.firstChild;
    }));
  }
}

const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];
for (const name of engines) {
  test(name + ' reader controls', async t => {
    const browser = await playwright[name].launch();
    t.after(() => browser.close());
    for (const width of [1440, 390]) {
      for (const check of [reader, previews, motion]) {
        await t.test(check.name + ' at ' + width, async t => {
          const { page, errors } = await open(browser, width);
          t.after(() => page.close());
          await check(page, width === 390);
          assert.deepEqual(errors, []);
        });
      }
    }
    await t.test('preview failure, retry and late decode', async t => {
      const { page, errors } = await open(browser, 390);
      t.after(() => page.close());
      await previewRecovery(page);
      assert.deepEqual(errors, []);
    });
    await t.test('script-free preview', async t => {
      const { page } = await open(browser, 390, { javaScriptEnabled: false });
      t.after(() => page.close());
      await page.goto(origin + '/examples/components/reversible-preview.html');
      assert.equal(await page.locator('.still img:visible').count(), 2);
      assert.equal(await page.locator('.previews button:visible').count(), 0);
      assert.equal(await page.locator('.previews a:visible').count(), 2);
    });
  });
}
