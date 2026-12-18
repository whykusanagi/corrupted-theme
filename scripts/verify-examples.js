import { SECURITY_HEADERS } from '../worker/headers.js';
import { readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';
import { navPages, RELEASE_DEMOS, renderNav } from './sync-nav.js';

const root = new URL('../', import.meta.url);
const origin = new URL(process.argv[2]);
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
const failures = [];

async function verify(file) {
  const local = readFileSync(new URL(file, root));
  const ext = extname(file);
  const target = new URL(file, origin);
  const response = await fetch(target, { signal: AbortSignal.timeout(15000) });
  const mime = response.headers.get('content-type')?.split(';')[0].trim();
  if (!response.ok || !media[ext].includes(mime)) {
    throw new Error('HTTP ' + response.status + ' ' + mime);
  }
  for (const [name, expected] of Object.entries(SECURITY_HEADERS)) {
    if (response.headers.get(name) !== expected) throw new Error('Missing or unexpected ' + name);
  }
  const final = new URL(response.url);
  const expected = target.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (final.origin !== origin.origin || final.pathname !== expected) {
    throw new Error('Unexpected destination ' + final.href);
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
if (failures.length) throw new Error(failures.join('\n'));
console.log('Verified ' + pages.length + ' pages and ' + assets.length + ' assets on ' + origin.origin);
