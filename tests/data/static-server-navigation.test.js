import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPreviewFile } from '../../scripts/static-server.js';

test('preview access rules apply to Windows and POSIX paths', () => {
  for (const sep of ['/', '\\']) {
    const allowed = name => isPreviewFile(name.replaceAll('/', sep), sep);
    assert.ok(allowed('examples/assets/site-nav.js'));
    assert.ok(allowed('docs/COMPONENTS_REFERENCE.md'));
    for (const file of ['docs/Planning/internal.md', 'docs/specs/plan.md', 'examples/.hidden/data.json',
      'docs/rfcs/private.md', 'docs/IMPLEMENTATION_NOTES.md', 'src/../secrets.json',
      'worker/index.js']) assert.equal(allowed(file), false);
  }
});

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

async function startServer() {
  const child = spawn(process.execPath, ['scripts/static-server.js'], {
    cwd: ROOT,
    env: { ...process.env, STATIC_PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  try {
    const [chunk] = await Promise.race([
      once(child.stdout, 'data'),
      once(child, 'exit').then(([code]) => { throw new Error(`Dev server exited: ${code}`); }),
    ]);
    const port = /:(\d+)/.exec(String(chunk))?.[1];
    if (!port) throw new Error(`Dev server did not print a port: ${chunk}`);
    return { child, origin: `http://127.0.0.1:${port}` };
  } catch (error) {
    child.kill();
    throw error;
  }
}

test('the local root serves the root page and its canonical dropdown targets', async () => {
  const { child, origin } = await startServer();
  try {
    for (const internal of ['.npmrc', '.git/config', 'docs/planning/0.4.0/PIPELINE.md',
      '/docs/planning/0.4.0/PIPELINE.md', 'docs/%70lanning/0.4.0/PIPELINE.md',
      'scripts/sync-nav.js', 'worker/index.js', 'node_modules/', 'dist/theme.min.css.map']) {
      const result = await fetch(new URL(internal, origin), { method: 'HEAD' });
      assert.equal(result.status, 404, internal + ' should be private');
    }
    assert.equal((await fetch(origin + '/%zz')).status, 400);
    const response = await fetch(`${origin}/`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'self'/);
    const html = await response.text();
    assert.match(html, /<title>Corrupted Theme - Design System<\/title>/);
    assert.equal(html, readFileSync(path.join(ROOT, 'index.html'), 'utf8'));

    const nav = html.split('<nav class="navbar">')[1].split('</nav>')[0];
    const links = [...nav.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    const internal = [...new Set(links.filter((link) => !/^https?:\/\//.test(link))
      .map((link) => link.split('#')[0]))];
    for (const link of internal) {
      const target = new URL(link, origin);
      const result = await fetch(target);
      assert.equal(result.status, 200, `navbar link ${link} returned ${result.status}`);
    }
    assert.ok(internal.includes('examples/extensions-showcase.html'));
    assert.ok(internal.includes('examples/http-errors.html'));
  } finally {
    child.kill();
    await once(child, 'exit');
  }
});
