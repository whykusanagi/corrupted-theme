import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../worker/index.js';

test('the example Worker serves the packaged 404 with a real 404 status', async () => {
  const urls = [];
  const env = {
    ASSETS: {
      fetch: async (request) => {
        const url = new URL(request.url);
        urls.push(url.pathname);
        if (url.pathname === '/errors/404.html') {
          return new Response('<h1>Page Not Found</h1>', {
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        }
        return new Response('Not found', { status: 404 });
      },
    },
  };
  const response = await worker.fetch(new Request('https://example.test/missing'), env);
  assert.deepEqual(urls, ['/missing', '/errors/404.html']);
  assert.equal(response.status, 404);
  assert.match(await response.text(), /Page Not Found/);
  assert.match(response.headers.get('content-security-policy'), /default-src/);
});

test('the example Worker leaves successful assets and missing fallback alone', async () => {
  for (const status of [200, 404]) {
    const env = { ASSETS: { fetch: async () => new Response('Asset', { status }) } };
    const response = await worker.fetch(new Request('https://example.test/asset'), env);
    assert.equal(response.status, status);
    assert.equal(await response.text(), 'Asset');
  }
});

test('static assets and Worker fallbacks share the same security policy', async () => {
  const { readFileSync } = await import('node:fs');
  const { SECURITY_HEADERS } = await import('../../worker/headers.js');
  const rules = readFileSync(new URL('../../_headers', import.meta.url), 'utf8');
  const lines = Object.entries(SECURITY_HEADERS).map(([name, value]) => '  ' + name + ': ' + value);
  assert.equal(rules, ['/*', ...lines, ''].join('\n'));
  assert.equal(SECURITY_HEADERS['X-Content-Type-Options'], 'nosniff');
  assert.equal(SECURITY_HEADERS['X-Frame-Options'], 'SAMEORIGIN');
  const csp = SECURITY_HEADERS['Content-Security-Policy'];
  assert.match(csp, /(?:^|; )script-src 'self' 'unsafe-inline';/);
  assert.match(csp, /frame-ancestors 'self';/);
  assert.match(csp, /object-src 'none'/);
  assert.doesNotMatch(csp, /unsafe-eval|cloudflareinsights/);
  const directives = SECURITY_HEADERS['Cache-Control'].split(/,\s*/);
  assert.ok(directives.includes('no-transform'));
  assert.ok(directives.includes('must-revalidate'));
  assert.ok(directives.includes('max-age=0'));
  const env = { ASSETS: { fetch: async () => new Response('missing', { status: 404 }) } };
  const response = await worker.fetch(new Request('https://example.test/absent'), env);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    assert.equal(response.headers.get(name), value);
  }
});
