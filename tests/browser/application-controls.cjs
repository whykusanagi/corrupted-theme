// Run with Playwright on NODE_PATH. Serve only package assets, including audio byte ranges.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const playwright = require('playwright');

const project = path.resolve(__dirname, '../..');
const root = process.env.THEME_PACKAGE_ROOT || project;
const origin = 'https://theme.test';
const csp = readFileSync(path.join(project, '_headers'), 'utf8').match(/Content-Security-Policy: (.+)/)[1];
const png = readFileSync(path.join(root, 'examples/assets/celeste-avatar.png'));
const clip = readFileSync(path.join(root, 'examples/assets/voice-line.mp3'));

async function open(browser, width, slug, t) {
  const mobile = width === 390;
  const page = await browser.newPage({
    viewport: { width, height: 900 }, hasTouch: mobile, reducedMotion: 'reduce',
    forcedColors: mobile ? 'active' : 'none', timezoneId: 'America/Phoenix',
  });
  t.after(() => page.close());
  const errors = [], images = [];
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== origin || !/^\/(examples|src)\//.test(url.pathname)) return route.abort();
    if (url.pathname.endsWith('voice-line.mp3')) {
      const range = req.headers().range?.match(/^bytes=(\d+)-(\d*)$/);
      if (!range) return route.fulfill({ body: clip, contentType: 'audio/mpeg' });
      const start = Number(range[1]);
      const end = Math.min(Number(range[2] || clip.length - 1), clip.length - 1);
      return route.fulfill({
        status: 206, contentType: 'audio/mpeg', body: clip.subarray(start, end + 1),
        headers: { 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${clip.length}` },
      });
    }
    if (url.pathname.endsWith('celeste-avatar.png')) images.push(url.search);
    return route.fulfill({
      path: path.join(root, url.pathname),
      headers: { 'Content-Security-Policy': csp },
    });
  });
  await page.goto(origin + '/examples/components/' + slug + '.html');
  if (mobile) await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
  const demo = page.locator('#demo');
  assert.deepEqual(errors, []);
  await demo.locator('.ct-control').waitFor({ state: 'attached' });
  return {
    page, demo, mobile, images, errors,
    status: demo.locator('.ct-feedback'),
    button: name => demo.getByRole('button', { name, exact: true }),
  };
}

async function focused(node) {
  assert.ok(await node.evaluate(el => el === document.activeElement), 'expected focus on ' + node);
}

async function picker({ page, demo, status, button }) {
  const input = demo.getByLabel('Choose a file');
  const bytes = page.locator('#bytes');
  const valid = { name: 'card.png', mimeType: 'image/png', buffer: png };
  await input.setInputFiles({ ...valid, mimeType: 'text/plain' });
  assert.match(await status.innerText(), /Unsupported/);
  await input.setInputFiles({ ...valid, buffer: Buffer.alloc(4000001) });
  assert.match(await status.innerText(), /too large/);
  await input.setInputFiles({ ...valid, buffer: Buffer.from('wrong') });
  await button('Retry').press('Enter');
  await status.getByText(/Could not read/).waitFor();
  await input.focus();
  const chooser = page.waitForEvent('filechooser');
  await input.press('Enter');
  await (await chooser).setFiles(valid);
  await bytes.getByText(png.length + ' bytes').waitFor();
  await button('Clear').press('Enter');
  await focused(input);
  assert.equal(await bytes.textContent(), '');
  for (const kind of ['drop', 'paste']) {
    const send = () => input.evaluate((el, kind) => {
      const transfer = new DataTransfer();
      const header = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10);
      transfer.items.add(new File([header], kind + '.png', { type: 'image/png' }));
      const event = new Event(kind, { bubbles: true, cancelable: true });
      Object.defineProperty(event, kind === 'drop' ? 'dataTransfer' : 'clipboardData', { value: transfer });
      return el.dispatchEvent(event);
    }, kind);
    if (kind === 'paste') {
      await input.blur();
      assert.ok(await send(), 'paste outside the focused picker must pass through');
      assert.equal(await bytes.textContent(), '');
      await input.focus();
    }
    assert.equal(await send(), false);
    await bytes.getByText('8 bytes').waitFor();
    await button('Clear').click();
  }
}

async function chips({ page, demo, status, button }) {
  await page.evaluate(() => history.replaceState(null, '', '?view=list'));
  await page.reload();
  const rows = page.locator('#matches');
  const search = demo.getByRole('searchbox');
  const scout = demo.locator('button[value="Scout"]');
  await scout.press('Space');
  await focused(scout);
  assert.equal(await rows.textContent(), 'Mira, Rei');
  await button('Guard (1)').press('Enter');
  await button('Tide (1)').press('Enter');
  assert.equal(await rows.textContent(), 'Mira');
  assert.equal(await demo.locator('[aria-pressed=true]').count(), 3);
  await page.reload();
  assert.equal(new URL(page.url()).searchParams.get('view'), 'list');
  await demo.locator('[aria-pressed=true]').first().waitFor();
  assert.equal(await rows.textContent(), 'Mira');
  await search.fill('missing');
  assert.match(await status.textContent(), /No results/);
  assert.equal(await demo.locator('[aria-pressed=true]').count(), 3);
  await search.fill('');
  await scout.press('Enter');
  assert.equal(await rows.textContent(), 'Sol');
  assert.equal(await demo.locator('[aria-pressed=true]').count(), 1);
  await demo.locator('select').selectOption('Deep');
  assert.equal(await rows.textContent(), 'Iris');
  await button('Reset filters').click();
  assert.equal(await rows.textContent(), 'Mira, Rei, Sol');
}

async function drawer({ page, demo, mobile, button }) {
  const trigger = page.locator('#open');
  await trigger[mobile ? 'tap' : 'click']();
  await focused(button('Close'));
  const dialog = demo.getByRole('dialog', { name: 'Observation log' });
  const bounds = await dialog.boundingBox();
  assert.ok(mobile ? bounds.y > 0 && bounds.width === 390 : bounds.width < 1440);
  const body = dialog.locator('.ct-scroll-panel');
  await body.focus();
  await page.keyboard.press('End');
  await dialog.locator('.ct-scroll-ticks > :last-child.is-active').waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await focused(trigger);
  await trigger.press('Enter');
  await button('Close').press('Space');
  await focused(trigger);
  await page.evaluate(async () => {
    const { detailDrawer } = await import('/src/lib/application-controls.js');
    const host = document.createElement('div');
    document.body.append(host);
    window.inline = detailDrawer(host, { title: 'Details', inline: true, ticks: true });
    window.inline.open(document.getElementById('open'));
  });
  await page.locator('section.ct-inspector .ct-scroll-panel').press('Escape');
  await focused(trigger);
  await page.evaluate(() => window.inline.destroy());
}

async function results({ page, demo, status, button }) {
  for (const [state, message] of [['loading', 'Loading'], ['empty', 'Nothing here yet'],
    ['no-results', 'No matches'], ['error', 'Unable to load']]) {
    await page.locator('#states').getByText(state, { exact: true }).click();
    assert.equal(await status.textContent(), message);
    assert.equal(await demo.locator('.ct-skeleton').isVisible(), state === 'loading');
    assert.equal(await demo.locator('.ct-result').getAttribute('aria-busy'), String(state === 'loading'));
    assert.equal(await button('Retry').isVisible(), state === 'error');
  }
  await button('Retry').press('Enter');
  assert.equal(await status.textContent(), 'Results ready');
  assert.match(await demo.innerText(), /24 stations/);
  await focused(demo.locator('.ct-result'));
  assert.equal(await demo.locator('.ct-result').getAttribute('tabindex'), '-1');

  const transitions = await page.evaluate(async () => {
    const { resultRegion } = await import('/src/lib/application-controls.js');
    const outer = document.body.appendChild(document.createElement('div'));
    const shadow = outer.attachShadow({ mode: 'open' });
    const host = shadow.appendChild(document.createElement('div'));
    const region = resultRegion(host);
    const input = region.body.appendChild(document.createElement('input'));
    const panel = host.querySelector('.ct-result');
    region.set('ready');
    input.focus();
    region.set('ready', 'Updated');
    const retained = shadow.activeElement === input;
    region.set('loading');
    const recovered = shadow.activeElement === panel;
    const outside = document.querySelector('#states button');
    outside.focus();
    region.set('ready');
    region.set('error');
    const untouched = document.activeElement === outside;
    region.destroy();
    outer.remove();
    return { retained, recovered, untouched };
  });
  assert.deepEqual(transitions, { retained: true, recovered: true, untouched: true });
}

async function choice({ page, demo, status }) {
  const search = demo.getByRole('searchbox');
  const list = demo.locator('select');
  assert.equal(await list.locator('option').count(), 120);
  assert.ok(await list.locator('option[value="relay-3"]').isDisabled());
  assert.equal(await search.getAttribute('aria-controls'), await list.getAttribute('id'));
  await search.fill('Station 120');
  await search.press('ArrowDown');
  await focused(list);
  await list.press('End');
  assert.equal(await page.locator('#choice').textContent(), 'relay-119');
  await search.fill('unknown');
  assert.equal(await status.textContent(), 'No choices found');
  await search.press('ArrowDown');
  await focused(search);
  await search.fill('');
  assert.equal(await list.inputValue(), 'relay-119');
}

async function dates({ page, demo, status, button }) {
  const counts = async () => Promise.all(['#line circle', '#table tbody tr', '#matrix tbody td']
    .map(selector => page.locator(selector).count()));
  assert.deepEqual(await counts(), [7, 7, 7]);
  await button('Last three').press('Enter');
  assert.deepEqual(await counts(), [3, 3, 3]);
  assert.match(await page.locator('#line').textContent(), /17 visits/);
  const start = demo.getByLabel('Start (UTC)');
  await start.fill('2026-01-08');
  await start.dispatchEvent('change');
  assert.match(await status.textContent(), /before end/);
  assert.deepEqual(await counts(), [3, 3, 3]);
  await start.fill('2026-01-07');
  await start.dispatchEvent('change');
  assert.deepEqual(await counts(), [1, 1, 1]);
  await button('Full week').click();
  assert.deepEqual(await counts(), [7, 7, 7]);
}

async function portraits({ page, demo, button, images }) {
  const first = demo.locator('[value="look-0"]');
  await first.scrollIntoViewIfNeeded();
  await first.locator('img').evaluate(image => image.decode());
  assert.ok(images.length > 0 && images.every(q => /^\?preview=[0-3]$/.test(q)));
  await page.route('**/*?original=0', route => route.abort(), { times: 1 });
  await first.press('Space');
  await button('Retry portrait').waitFor();
  assert.match(await first.innerText(), /Unavailable/);
  await button('Retry portrait').press('Enter');
  await page.locator('#original img[alt="Preset 1"]').waitFor();
  assert.equal(await first.getAttribute('aria-pressed'), 'true');
  await button('Next page').click();
  await button('Next page').click();
  assert.ok(await demo.locator('[value="look-11"]').isDisabled());
  await button('Previous page').click();
  await button('Previous page').click();
  assert.equal(await first.getAttribute('aria-pressed'), 'true');
  assert.deepEqual(images.filter(q => q.includes('original')), ['?original=0']);
}

async function voice({ page, demo, button }) {
  // The system media backend may initialize or seek asynchronously even
  // with a fully local response. Keep all playback and end-state assertions.
  page.setDefaultTimeout(60000);
  // Observe actual playback of the local MP3 without playing sound to the user.
  await page.evaluate(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.muted = true;
      window.playing = this;
      return play.call(this);
    };
  });
  const output = page.locator('#current');
  assert.match(await demo.innerText(), /Testing\. One, two/);
  assert.ok(await button('Previous clip').isDisabled());
  await button('Next clip').press('Enter');
  assert.equal(await output.textContent(), 'Sign off · change');
  assert.doesNotMatch(await demo.innerText(), /Testing\. One/);
  assert.ok(await button('Next clip').isDisabled());
  await button('Previous clip').press('Space');
  await button('Play').press('Enter');
  await output.getByText('Radio check · play').waitFor();
  await button('Pause').press('Space');
  await output.getByText('Radio check · pause').waitFor();
  await button('Replay').press('Enter');
  await output.getByText('Radio check · play').waitFor();
  await button('Next clip').click();
  assert.equal(await output.textContent(), 'Sign off · change');
  // This clip starts at #t=8.1. Replay and play-after-end must respect the fragment.
  for (const label of ['Play', 'Replay', 'Play']) {
    await button(label).press('Enter');
    await page.waitForFunction(() => window.playing.readyState >= 3 && !window.playing.paused);
    // Wait for an actual playing frame, including the fragment's initial
    // seek. Replay must work after that frame and after a natural end.
    await page.waitForFunction(() => !window.playing.seeking && window.playing.currentTime > 0);
    assert.ok(await page.evaluate(() => window.playing.currentTime >= 8), label + ' must preserve clip offset');
    await page.waitForFunction(() => window.playing.currentTime > 8.15);
    if (label === 'Replay') {
      await output.getByText('Sign off · ended').waitFor();
    }
  }
}

async function framing({ demo, button }) {
  const readout = demo.locator('output');
  await demo.getByLabel('Zoom').press('End');
  await demo.getByLabel('Pan X').press('Home');
  await demo.getByLabel('Pan Y').press('End');
  assert.equal(await readout.textContent(), '400% · X -100% · Y 100%');
  for (const label of ['Flip', 'Cover', 'Compare original', 'cyan']) {
    await button(label).press('Space');
    assert.equal(await button(label).getAttribute('aria-pressed'), 'true');
  }
  await demo.getByLabel('Custom accent').fill('#123456');
  assert.equal(await button('cyan').getAttribute('aria-pressed'), 'false');
  await button('Fit').click();
  assert.equal(await readout.textContent(), '100% · X 0% · Y 0%');
  assert.equal(await button('Flip').getAttribute('aria-pressed'), 'true');
  await button('Reset frame').click();
  assert.equal(await button('Flip').getAttribute('aria-pressed'), 'false');
  assert.equal(await button('pink').getAttribute('aria-pressed'), 'true');
}

async function slots({ page, demo, button, status }) {
  const total = page.locator('#total');
  const row = demo.locator('[data-id="1"]');
  await row.getByRole('button', { name: 'Down' }).press('Enter');
  assert.equal(await status.textContent(), 'Mira moved to Active, position 2');
  assert.equal(await demo.locator('fieldset').first().getAttribute('data-id'), '2');
  await row.getByRole('button', { name: 'Move to Reserve' }).press('Space');
  assert.equal(await total.textContent(), 'Active power · 14');
  await button('Add to Active').press('Enter');
  const added = demo.locator('[data-id="new-1"]');
  await focused(added.getByLabel('Label'));
  await added.getByLabel('Label').fill('夜 星');
  await added.getByLabel('Value').fill('12');
  assert.equal(await total.textContent(), 'Active power · 26');
  assert.equal(await added.locator('.badge').textContent(), '夜星');
  await added.getByRole('button', { name: 'Remove' }).press('Enter');
  assert.equal(await total.textContent(), 'Active power · 14');
  assert.equal(await status.textContent(), '夜 星 removed');
  await row.getByRole('button', { name: 'Remove' }).press('Enter');
  await focused(button('Add to Reserve'));
}

async function lifecycle({ page }) {
  const previews = [];
  page.on('request', request => {
    const id = new URL(request.url()).searchParams.get('item');
    if (id !== null) previews.push(Number(id));
  });
  const observed = await page.evaluate(async () => {
    const app = await import('/src/lib/application-controls.js');
    const studio = await import('/src/lib/studio-controls.js');
    const host = document.createElement('div');
    const fallback = document.createElement('span');
    host.append(fallback);
    document.body.append(host);
    const items = [{ id: 'one', name: 'One' }];
    const states = [];
    for (const [build, options] of [
      [app.filterChips, { items, facets: ['name'] }],
      [app.resultRegion, {}], [app.choiceField, { items, label: 'Test' }],
      [app.detailDrawer, { title: 'Test', ticks: true }],
      [app.dateRange, { start: '2024-02-29', end: '2024-02-29', onChange: value => states.push(value) }],
      [studio.frameControls, { colors: ['pink'], onChange() {} }],
      [studio.voicePlayer, { clips: [{ ...items[0], transcript: 'Hello', src: '../assets/voice-line.mp3' }] }],
    ]) {
      const instance = build(host, options);
      instance.destroy();
      instance.destroy();
      if (host.firstChild !== fallback || host.childNodes.length !== 1) throw Error('Fallback missing');
    }
    let pending;
    const picker = app.filePicker(host, { types: ['text/plain'], onFile(file, signal) { pending = signal; } });
    function select(type) {
      const files = new DataTransfer();
      files.items.add(new File(['draft'], 'draft.txt', { type }));
      const input = host.querySelector('input');
      input.files = files.files;
      input.dispatchEvent(new Event('change'));
    }
    select('text/plain');
    select('image/png');
    await Promise.resolve();
    states.push(pending.aborted, host.querySelector('[role=status]').textContent);
    select('text/plain');
    picker.destroy();
    states.push(pending.aborted);

    const changes = [];
    const many = Array.from({ length: 10001 }, (_, i) => ({
      id: 'saved-' + i, name: '夜間報告 · Station ' + i, preview: '../assets/mark.svg?item=' + i,
    }));
    let release;
    const portraits = studio.portraitSelector(host, {
      items: many, pageSize: 6,
      loadOriginal(item, signal) {
        pending = signal;
        return new Promise(resolve => { release = resolve; });
      },
      onChange(item) { changes.push(item.id); },
    });
    const images = Array.from(host.querySelectorAll('img'));
    states.push(images.length);
    host.scrollIntoView();
    await Promise.all(images.map(image => new Promise((resolve, reject) => {
      if (image.complete && image.naturalWidth) return resolve();
      image.addEventListener('load', resolve, { once: true });
      image.addEventListener('error', () => reject(new Error('Preview unavailable')), { once: true });
    })));
    const choosing = portraits.select('saved-0');
    states.push(host.querySelector('button').getAttribute('aria-busy'));
    portraits.setItems([]);
    release({});
    await choosing;
    states.push(pending.aborted, host.querySelector('.ct-feedback').textContent);
    portraits.setItems([{ ...many.at(-1), preview: '../assets/mark.svg' }]);
    const last = portraits.select('saved-10000');
    portraits.destroy();
    release({});
    await last;
    states.push(pending.aborted, changes.length, host.firstChild === fallback);
    return states;
  });
  assert.deepEqual(previews.sort((a, b) => a - b), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(observed, [
    { from: Date.UTC(2024, 1, 29), until: Date.UTC(2024, 2, 1) },
    true, 'Unsupported file type.', true, 6, 'true', true, 'No portraits', true, 0, true,
  ]);
}

async function savedRows({ page }) {
  const mount = () => page.evaluate(async () => {
    const { slotRows } = await import('/src/lib/studio-controls.js');
    const draft = localStorage.getItem('test-rows');
    const host = document.createElement('div');
    host.id = 'draft';
    document.querySelector('main').prepend(host);
    window.editor = slotRows(host, {
      groups: ['Team', 'Bench'],
      rows: draft ? JSON.parse(draft) : [
        { id: 'new-1', label: 'Previous', group: 'Team', value: '15', notes: 'Keep' },
      ],
      onChange: rows => localStorage.setItem('test-rows', JSON.stringify(rows)),
    });
    return window.editor.rows;
  });
  await mount();
  const draft = page.locator('#draft');
  await draft.getByRole('button', { name: 'Add to Bench' }).click();
  const row = draft.locator('[data-id="new-2"]');
  await row.getByLabel('Label').fill('星空 データ');
  await row.getByLabel('Notes').fill('Read <notes> as text');
  await row.getByRole('button', { name: 'Move to Team' }).press('Enter');
  await row.getByRole('button', { name: 'Up' }).press('Enter');
  const saved = await page.evaluate(() => {
    const copy = window.editor.rows;
    copy[0].label = 'local edit';
    const snapshot = window.editor.rows;
    window.editor.destroy();
    return snapshot;
  });
  assert.deepEqual(saved.map(item => item.id), ['new-2', 'new-1']);
  assert.equal(saved[0].label, '星空 データ');
  assert.equal(saved[0].notes, 'Read <notes> as text');
  assert.equal(await draft.locator('*').count(), 0);
  await page.reload();
  assert.deepEqual(await mount(), saved);
  await draft.getByRole('button', { name: 'Add to Bench' }).click();
  assert.equal(await draft.locator('[data-id="new-3"]').count(), 1);
}

const cases = {
  'file-picker': picker, 'filter-chips': chips, 'detail-drawer': drawer,
  'result-region': results, 'choice-field': choice, 'date-range': dates,
  'portrait-selector': portraits, 'voice-player': voice, 'frame-controls': framing,
  'slot-rows': slots,
};
const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];
for (const name of engines) {
  test(name + ' application controls', async t => {
    const browser = await playwright[name].launch();
    t.after(() => browser.close());
    for (const width of [1440, 390]) {
      for (const [slug, check] of Object.entries(cases)) {
        await t.test(slug + ' at ' + width, async t => {
          const fixture = await open(browser, width, slug, t);
          await check(fixture);
          const { page, demo, errors } = fixture;
          if (width === 1440) await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          assert.ok(await demo.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'demo overflow');
          assert.deepEqual(errors, []);
        });
      }
    }
    for (const check of [lifecycle, savedRows]) {
      await t.test(check.name, { timeout: 12000 }, async t => {
        const fixture = await open(browser, 390, 'slot-rows', t);
        await check(fixture);
        assert.deepEqual(fixture.errors, []);
      });
    }
  });
}
