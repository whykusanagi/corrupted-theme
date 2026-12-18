import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const script = fileURLToPath(new URL('../../scripts/verify-examples.js', import.meta.url));
const verify = (...args) => run(process.execPath, [script, ...args], {
  env: { ...process.env, GITHUB_STEP_SUMMARY: '' },
});

test('static preview exceptions cannot apply to the public site', async () => {
  await assert.rejects(verify('https://example.test', '--static'), /requires a loopback server/);
});

test('access denials fail verification and report only safe diagnostic fields', async t => {
  const server = createServer((req, res) => {
    res.writeHead(403, {
      'cf-ray': '12345678abcdef01-PHX',
      'cf-mitigated': 'challenge',
      'set-cookie': 'private-cookie',
    });
    res.end('private-body');
  });
  server.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  await assert.rejects(verify('http://127.0.0.1:' + server.address().port), error => {
    assert.equal(error.code, 1);
    assert.match(error.stdout, /0 verified, [1-9]\d* access denied, 0 other failures/);
    assert.match(error.stderr, /examples\/index\.html — HTTP 403 cf-ray=12345678abcdef01-PHX cf-mitigated=challenge/);
    assert.doesNotMatch(error.stderr, /private-cookie|private-body/);
    return true;
  });
});
