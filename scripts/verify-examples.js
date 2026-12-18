import { SECURITY_HEADERS } from '../worker/headers.js';
import { appendFileSync, readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';
import { navPages, RELEASE_DEMOS, renderNav } from './sync-nav.js';

const root = new URL('../', import.meta.url);
const origin = new URL(process.argv[2]);
const preview = process.argv[3] === '--static';
if (preview && (origin.protocol !== 'http:' || origin.hostname !== '127.0.0.1')) {
  throw new Error('Static preview mode requires a loopback server');
}
const media = {
  '.css': ['text/css'], '.js': ['application/javascript', 'text/javascript'],
  '.json': ['application/json'], '.png': ['image/png'], '.mp3': ['audio/mpeg', 'audio/mp3'],
  '.svg': ['image/svg+xml'], '.html': ['text/html']
};
const pages = navPages();
const assets = ['src/', 'examples/assets/'].flatMap(dir =>
  readdirSync(new URL(dir, root), { recursive: true })
    .map(path => dir + path.replaceAll('\\', '/'))
    .filter(file => media[extname(file)]));
const queue = [...pages, ...assets];
const total = queue.length;
const failures = [];
const blocked = [];

// Log request identifiers for the site operator. Never log response bodies,
// cookies or arbitrary header values from the public origin.
function requestDetails(response) {
  const details = ['HTTP ' + response.status];
  const ray = response.headers.get('cf-ray');
  if (ray && /^[a-f0-9]{8,32}-[a-z]{3}$/i.test(ray)) details.push('cf-ray=' + ray);
  if (response.headers.get('cf-mitigated') === 'challenge') details.push('cf-mitigated=challenge');
  return details.join(' ');
}

async function verify(file) {
  const local = readFileSync(new URL(file, root));
  const ext = extname(file);
  const target = new URL(file, origin);
  const response = await fetch(target, { signal: AbortSignal.timeout(15000) });
  const mime = response.headers.get('content-type')?.split(';')[0].trim();
  if (!response.ok || !media[ext].includes(mime)) {
    await response.body?.cancel();
    if (response.status === 403 || response.status === 401) {
      blocked.push(file + ' — ' + requestDetails(response));
      return;
    }
    throw new Error(requestDetails(response) + (response.ok ? ' unexpected MIME type' : ''));
  }
  for (const [name, expected] of Object.entries(SECURITY_HEADERS)) {
    const value = preview && name === 'Cache-Control' ? 'no-cache' : expected;
    if (response.headers.get(name) !== value) throw new Error('Missing or unexpected ' + name);
  }
  const final = new URL(response.url);
  const expected = preview ? target.pathname : target.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (final.origin !== origin.origin || final.pathname !== expected) {
    throw new Error('Unexpected destination for ' + target.pathname);
  }
  if (ext === '.html') {
    // Edge services may append scripts. Compare the page identity and menu
    // separately so a stale page or a catch-all HTML fallback still fails.
    const html = await response.text();
    const title = local.toString().match(/<title[^>]*>[\s\S]*?<\/title>/i)?.[0];
    if (!title || !html.includes(title) || !html.includes(renderNav(file))) {
      throw new Error('Wrong page title or outdated navigation');
    }
    if (['index.html', 'examples/index.html'].includes(file)
        && !html.includes('v' + RELEASE_DEMOS.version + ' —')) {
      throw new Error('Expected the ' + RELEASE_DEMOS.version + ' badge');
    }
    const main = local.toString().match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
    if (main && !html.includes(main)) throw new Error('Stale example markup');
    const header = local.toString().match(/<header\b[^>]*>[\s\S]*?<\/header>/gi)
      ?.find(block => block.includes('class="ct-page-header"'));
    if (header && !html.includes(header)) throw new Error('Stale page header');
    for (const [link] of local.toString().matchAll(/<link rel="(?:stylesheet|icon)" href="[^"]*assets\/[^"]+">/g)) {
      if (!html.includes(link)) throw new Error('Missing example stylesheet or icon');
    }
  } else if (!local.equals(Buffer.from(await response.arrayBuffer()))) {
    throw new Error('Content differs from the release');
  }
}

async function consume() {
  while (queue.length) {
    const file = queue.shift();
    try { await verify(file); }
    catch (error) { failures.push(file + ' — ' + error.message); }
  }
}
await Promise.all(Array.from({ length: 4 }, consume));
const summary = (preview ? 'Local' : 'Public') + ' examples — ' +
  (total - blocked.length - failures.length) + ' verified, ' +
  blocked.length + ' access denied, ' + failures.length + ' other failures';
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
if (blocked.length) console.error('Access denied\n' + blocked.sort().join('\n'));
if (failures.length) console.error('Verification errors\n' + failures.sort().join('\n'));
if (blocked.length || failures.length) process.exitCode = 1;
else console.log('Verified ' + pages.length + ' pages and ' + assets.length + ' assets on ' + origin.origin);
