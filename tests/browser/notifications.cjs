// Both toast APIs may run on the same consumer page.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const playwright = require('playwright');
const root = process.env.THEME_PACKAGE_ROOT || path.resolve(__dirname, '../..');
const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];

for (const engine of engines) test(engine + ' · mixed toast stacks', async t => {
  const browser = await playwright[engine].launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://theme.test') return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body:
      '<!doctype html><link rel="stylesheet" href="/src/css/theme.css">' });
    return route.fulfill({ path: path.join(root, url.pathname) });
  });

  for (const standaloneFirst of [true, false]) {
    await page.goto('https://theme.test/');
    const result = await page.evaluate(async first => {
      const { showToast, destroyComponents } = await import('/src/lib/components.js');
      const { Toast } = await import('/src/lib/toast.js');
      const standalone = () => Toast.success('Saved', { duration: 8000 });
      const component = () => showToast({ message: 'Long'.repeat(30), duration: 0 });
      const [a, b] = first ? [standalone(), component()] : [component(), standalone()];
      await Promise.all([a, b].flatMap(el => el.getAnimations().map(anim => anim.finished)));
      const stack = a.parentNode;
      const bounds = [a, b].map(el => el.getBoundingClientRect());
      const shared = stack === b.parentNode && stack.matches('[role=status][aria-live=polite][aria-atomic=false]');
      destroyComponents();
      return {
        shared,
        inView: bounds.every(r => r.left >= 0 && r.right <= innerWidth && r.height > 0),
        separated: bounds[0].bottom <= bounds[1].top,
        remaining: stack.children.length === 1 && stack.firstChild?.textContent === 'Saved' && stack.isConnected
      };
    }, standaloneFirst);
    assert.deepEqual(result, { shared: true, inView: true, separated: true, remaining: true });
  }
});
