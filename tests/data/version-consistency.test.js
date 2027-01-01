// tests/data/version-consistency.test.js — one version, asserted everywhere.
//
// CLAUDE.md §5 says version numbers must be synchronised, and
// docs/governance/VERSION_REFERENCES.md keeps a hand-maintained table of every
// file that carries one. That table drifts: its line numbers date from the
// 0.1.x era, and it never listed examples/anime-blocks-advanced.html at all, so
// nine HTML footers still advertised v0.3.2 after the 0.3.3 bump — along with
// four CDN pins and two npm install examples that would have handed readers the
// previous release.
//
// A checklist cannot enforce itself. This can.
//
// The rule is narrow on purpose: only strings that ASSERT THE CURRENT VERSION
// are checked. Historical references — CHANGELOG entries, `@version` module
// headers recording when a file last changed, "new in 0.3.1" feature labels,
// version-history table rows — are release history and must never be rewritten.
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const VERSION = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

// The example site can preview unreleased code. Copyable CDN URLs must
// stay on the most recent published version with verified hashes.
const releases = readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8').split(/^## \[/m).slice(1);
const published = releases.find(section => /^\d+\.\d+\.\d+\] - \d{4}-\d\d-\d\d/.test(section));
const CDN_VERSION = published.split(']')[0];

function integrityTable(section) {
  return new Map([...section.matchAll(/\x60(dist\/[^\x60]+)\x60 \| \x60(sha384-[A-Za-z0-9+/]{64})\x60/g)]
    .map(([, file, hash]) => [file, hash]));
}

/**
 * Compare source claims with package.json and CDN pins with the published release.
 */
const CLAIMS = [
  ['page footer', /Corrupted Theme<\/strong>\s*v(\d+\.\d+\.\d+)/g],
  ['page footer', /Corrupted Theme v(\d+\.\d+\.\d+)/g],
  ['hero badge', />v(\d+\.\d+\.\d+)\s*(?:—|-|&mdash;)/g],
  ['CDN pin', /corrupted-theme\/@(\d+\.\d+\.\d+)\//g, CDN_VERSION],
  ['npm install pin', /@whykusanagi\/corrupted-theme@[\^~]?(\d+\.\d+\.\d+)/g],
  ['package metadata', /\*\*Package\*\*:\s*`@whykusanagi\/corrupted-theme`\s+(\d+\.\d+\.\d+)/g],
  ['export badge', /data-package-version>(\d+\.\d+\.\d+)</g],
  ['gallery header', /Corrupted Theme \/ v(\d+\.\d+\.\d+)/g],
  ['examples heading', /<h2>(\d+\.\d+\.\d+) Examples<\/h2>/g],
  ['package guide version', /\*\*Package Version\*\*:\s*(\d+\.\d+\.\d+)/g],
  ['current-version line', /[Cc]urrent [Vv]ersion\**:?\s*\**\s*(\d+\.\d+\.\d+)/g],
];

/**
 * Files whose version strings are illustrative, not live. Both are called out
 * in VERSION_REFERENCES.md's "What to Leave Alone" section: they show what a
 * release note or an `npm list` output looks like, using an arbitrary version.
 */
const ILLUSTRATIVE = new Set([
  'docs/governance/DESIGN_SYSTEM_GOVERNANCE.md',
  'docs/governance/VERSION_MANAGEMENT.md',
]);

/** Release history — every past version legitimately appears here. */
const HISTORY = (rel) => rel === 'CHANGELOG.md'
  || rel.includes('docs/planning/')
  || /^docs\/specs\/RELEASE_[^/]*\.md$/.test(rel);

function docsAndPages() {
  const out = [];
  (function walk(dir) {
    if (!existsSync(path.join(ROOT, dir))) return;
    for (const e of readdirSync(path.join(ROOT, dir))) {
      if (e === 'node_modules' || e === '.git') continue;
      const rel = path.join(dir, e);
      if (statSync(path.join(ROOT, rel)).isDirectory()) { walk(rel); continue; }
      if (/\.(md|html)$/.test(e) && !e.includes('.min.')) out.push(rel);
    }
  })('docs');
  (function walk(dir) {
    for (const e of readdirSync(path.join(ROOT, dir))) {
      const rel = path.join(dir, e);
      if (statSync(path.join(ROOT, rel)).isDirectory()) { walk(rel); continue; }
      if (e.endsWith('.html')) out.push(rel);
    }
  })('examples');
  out.push('index.html', 'README.md');
  return out.filter((f) => !HISTORY(f) && !ILLUSTRATIVE.has(f));
}

test('source and CDN version claims match their releases', () => {
  const stale = [];
  for (const rel of docsAndPages()) {
    const src = readFileSync(path.join(ROOT, rel), 'utf8');
    for (const [kind, rx, expected = VERSION] of CLAIMS) {
      for (const m of src.matchAll(rx)) {
        if (m[1] !== expected) stale.push(`${rel}: ${kind} says ${m[1]}, expected ${expected}`);
      }
    }
  }
  assert.deepEqual([...new Set(stale)], [], 'stale source or published version');
});

test('copyable CDN tags pin the published bytes and allow anonymous CORS', () => {
  const hashes = integrityTable(published);
  for (const file of ['index.html', 'examples/index.html', 'docs/CDN_CONSUMPTION.md']) {
    const html = readFileSync(path.join(ROOT, file), 'utf8').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
    assert.ok(html.includes('CDN · ' + CDN_VERSION) || html.includes('published **' + CDN_VERSION + '**'), file);
    const tags = html.match(/<(?:link|script)\b[^>]*https:\/\/cdn\.[^>]*>/g) ?? [];
    const assets = new Set();
    for (const tag of tags) {
      const url = new URL(tag.match(/(?:src|href)="([^"]+)"/)[1]);
      const prefix = '/corrupted-theme/@' + CDN_VERSION + '/';
      assert.ok(url.pathname.startsWith(prefix), tag);
      const asset = url.pathname.slice(prefix.length);
      assert.ok(hashes.has(asset), asset);
      assert.ok(tag.includes('integrity="' + hashes.get(asset) + '"'), tag);
      assert.match(tag, /crossorigin="anonymous"/);
      assets.add(asset);
    }
    assert.ok(assets.has('dist/theme.min.css') && assets.has('dist/corrupted-text.global.js'), file);
    if (file.endsWith('.md')) assert.ok(assets.has('dist/game-guide.global.js'));
  }
});

test('built styles and scripts match their pinned release or explicitly unreleased hash', () => {
  const hashes = integrityTable(releases.find(section => section.startsWith(VERSION + ']')));
  // The package stays at its published version during visual review. Never
  // change a released hash to match an unpublished build. On a version bump
  // the release must carry its own complete integrity table.
  const preview = integrityTable(releases.find(s => s.startsWith('Unreleased]')) || '');
  for (const [file, hash] of preview) {
    assert.equal(VERSION, CDN_VERSION, 'move preview hashes into the new release table');
    assert.ok(hashes.has(file), file);
    assert.notEqual(hash, hashes.get(file), 'redundant preview hash for ' + file);
    assert.ok(existsSync(path.join(ROOT, file)), file);
    hashes.set(file, hash);
  }
  for (const name of readdirSync(path.join(ROOT, 'dist')).filter(name => /\.(css|js)$/.test(name))) {
    const file = 'dist/' + name;
    const hash = createHash('sha384').update(readFileSync(path.join(ROOT, file))).digest('base64');
    assert.equal(hashes.get(file), 'sha384-' + hash, file);
  }
});

test('the committed lockfile carries the same version as package.json', () => {
  // CLAUDE.md §5 names package-lock.json as a file that must stay in sync, and
  // lockfileVersion 3 writes the version TWICE — once at the root and once in
  // packages[""]. A bump that misses either leaves `npm ci` installing a tree
  // labelled with the previous release.
  const lock = JSON.parse(readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8'));
  assert.equal(lock.version, VERSION, 'package-lock.json root version');
  assert.equal(lock.packages[''].version, VERSION, 'package-lock.json packages[""].version');
  assert.equal(lock.name, '@whykusanagi/corrupted-theme', 'package-lock.json name');
});

test('the governance checklist records the current version', () => {
  const p = path.join(ROOT, 'docs/governance/VERSION_REFERENCES.md');
  if (!existsSync(p)) return;   // untracked, local-only; skip where absent
  const m = /\*\*Current Version\*\*:\s*(\d+\.\d+\.\d+)/.exec(readFileSync(p, 'utf8'));
  assert.ok(m, 'VERSION_REFERENCES.md must state a Current Version');
  assert.equal(m[1], VERSION);
});

test('the spec header matches its own newest Version History entry', () => {
  // The header said 1.2 while the history already recorded 1.3 — the spec
  // contradicting itself about what version it is.
  const src = readFileSync(path.join(ROOT, 'CORRUPTED_THEME_SPEC.md'), 'utf8');
  const header = /^\*\*Version:\*\*\s*(\d+\.\d+)/m.exec(src);
  assert.ok(header, 'spec must declare a **Version:**');
  const newest = /^- \*\*(\d+\.\d+)\*\*\s*\(/m.exec(src.slice(src.indexOf('## Version History')));
  assert.ok(newest, 'spec must have a Version History');
  assert.equal(header[1], newest[1],
    'spec header and the top Version History entry disagree');
});

test('the landing page hero states numbers that are actually true', () => {
  // It claimed "50+ Components" and "100+ CSS Variables": one stale low, the
  // other simply wrong, both above the fold on the demo site. A claim that
  // cannot rot beats a claim that happens to be right today.
  const manifestPath = path.join(ROOT, 'dist/manifest.json');
  assert.ok(existsSync(manifestPath),
    'dist/manifest.json is missing — run `npm run manifest:generate`');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  // Labelled "JS Modules", not "Components": the count is every JS export, so
  // it includes utilities like random-utils and time-utils that nobody would
  // call a component. Pinning the number and then mislabelling it is still a
  // false claim above the fold.
  const modules = manifest.exports.filter((e) => e.type === 'js').length;
  const tokens = new Set(
    readdirSync(path.join(ROOT, 'src/css'))
      .filter((f) => f.endsWith('.css'))
      .flatMap((f) => [...readFileSync(path.join(ROOT, 'src/css', f), 'utf8')
        .matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((m) => m[1])),
  ).size;

  const html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const stat = (label) => {
    const re = new RegExp(`<span class="stat-value">([^<]+)</span>\\s*<span class="stat-label">${label}</span>`);
    const m = re.exec(html);
    assert.ok(m, `no hero stat labelled ${label}`);
    return m[1].trim();
  };
  assert.equal(stat('JS Modules'), String(modules));
  assert.equal(stat('CSS Variables'), String(tokens));
});
