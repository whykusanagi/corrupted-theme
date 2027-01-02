/**
 * What actually ends up in the published tarball, and the dev server's
 * containment check.
 *
 * Both exist because of real escapes: the portfolio site's `Dockerfile` and
 * `docker-entrypoint.sh` shipped to npm in every release up to 0.3.3 (they
 * named another project and ran `scripts/` files the tarball excludes, so a
 * consumer's copy could never even build — both files were deleted in 0.3.4),
 * and the dev server's traversal guard was a bare startsWith().
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isInsideRoot } from '../../scripts/static-server.js';
import { httpErrors } from '../../src/core/http-errors.js';
import { renderErrorPage } from '../../scripts/generate-error-pages.js';
import { navPages } from '../../scripts/sync-nav.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('the build produces every artifact the CDN serves', () => {
  // publish-to-cdn.sh uploads whatever is in dist/, so a file the build stops
  // producing silently disappears from the next @version — and from @latest the
  // moment the pointer moves. That is how 0.3.4 nearly shipped: `npm run build`
  // emitted theme.min.css alone, while @0.3.3 served eight files. The three
  // rollup globals came from `build:umd`, which existed but was wired into
  // nothing; nikke-utilities.css came from an unscripted postcss invocation; and
  // corrupted-text.global.js was maintained by hand and had drifted from source.
  //
  // This list is the CDN's contract. Removing an entry is a breaking change for
  // no-build consumers and belongs in a major version with a migration note.
  const CDN_ARTIFACTS = [
    'game-guide.global.js',
    'clipboard-helpers.global.js',
    'corrupted-text.global.js',
    'llms.txt',
    'manifest.json',
    'nikke-utilities.css',
    'theme.min.css',
    'timer-registry.global.js',
    'toast.global.js',
  ];
  const dist = path.join(ROOT, 'dist');
  const missing = CDN_ARTIFACTS.filter((f) => !existsSync(path.join(dist, f)));
  assert.deepEqual(
    missing,
    [],
    `dist/ is missing ${missing.join(', ')} — run \`npm run build\`. These paths are already live on the CDN; dropping one 404s every pinned consumer that loads it.`,
  );
});

test('the package includes every generated HTTP error page with safe HTML', () => {
  const out = execFileSync('npm', ['pack', '--dry-run', '--json'], {
    cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore']
  });
  const files = JSON.parse(out)[0].files.map((f) => f.path);
  for (const [code, copy] of Object.entries(httpErrors)) {
    const page = `errors/${code}.html`;
    assert.ok(files.includes(page), `tarball is missing ${page}`);
    assert.equal(readFileSync(path.join(ROOT, page), 'utf8'), renderErrorPage(code, copy),
      `${page} is stale — run npm run errors:generate`);
  }
  assert.ok(files.includes('src/core/http-errors.js'));
  assert.ok(files.includes('src/css/error-pages.css'));
});

test('isInsideRoot rejects a sibling that merely shares the root prefix', () => {
  assert.equal(isInsideRoot('/srv/site/index.html', '/srv/site'), true);
  assert.equal(isInsideRoot('/srv/site', '/srv/site'), true);
  // The bug: a prefix test passes these, because '/srv/site' is a prefix of both.
  assert.equal(isInsideRoot('/srv/site-secrets/.env', '/srv/site'), false);
  assert.equal(isInsideRoot('/srv/sitex', '/srv/site'), false);
  assert.equal(isInsideRoot('/srv/site/../../etc/passwd', '/srv/site'), false);
  assert.equal(isInsideRoot('/etc/passwd', '/srv/site'), false);
});

test('the npm guide uses real package exports and avoids unavailable dist paths', () => {
  const guide = readFileSync(path.join(ROOT, 'docs/platforms/NPM_PACKAGE.md'), 'utf8');
  const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.doesNotMatch(guide, /@whykusanagi\/corrupted-theme(?:@[^/\s]+)?\/dist\//);
  const imports = [...guide.matchAll(/(?:import|from)\s+['"]@whykusanagi\/corrupted-theme([^'"]*)['"]/g)];
  assert.ok(imports.length);
  for (const [, suffix] of imports) assert.ok(pkg.exports['.' + suffix], 'Unknown export ' + suffix);
});

test('the tarball carries package files only — no container, shell or dev strays', () => {
  const out = execFileSync('npm', ['pack', '--dry-run', '--json'], {
    cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore']
  });
  const files = JSON.parse(out)[0].files.map((f) => f.path);
  assert.ok(files.length > 50, `expected a populated tarball, got ${files.length} entries`);
  for (const module of ['_view', 'page-header', 'responsive-nav', 'data-table', 'trend-chart', 'heatmap']) {
    assert.ok(files.includes(`src/lib/${module}.js`), 'Missing module ' + module);
  }
  for (const file of [
    ...readdirSync(path.join(ROOT, 'docs/guides')).map(file => 'docs/guides/' + file),
    'docs/releases/0.5.0.md', 'docs/releases/0.4.1.md', ...navPages(), 'examples/assets/docs.js', 'examples/assets/docs.css', 'examples/assets/docs-panel.css',
    'src/css/data-views.css', 'src/css/editorial.css',
    'examples/assets/catalog.css', 'examples/assets/home.css', 'examples/assets/home.js', 'examples/assets/guide-data.js', 'examples/assets/guide.js',
    'examples/assets/game-palettes.css', 'examples/assets/game-palettes.js',
    'src/lib/_game-palette.js', 'src/data/game-palettes.json', 'src/data/game-palettes.data.js',
    'examples/assets/explorer.js', 'examples/assets/guide.css', 'examples/assets/sentinels.svg', 'examples/assets/celeste-avatar.png',
    'src/css/game-guide.css', 'src/lib/game-guide.js', 'src/lib/data-explorer.js', 'examples/assets/studio.css',
    'examples/assets/library.js', 'src/css/page-header.css', 'examples/assets/page-header.js',
    'examples/assets/mark.svg', 'examples/assets/buttons.js',
    'examples/assets/gallery.js', 'examples/assets/gallery-data.js', 'examples/assets/gallery.css',
    'examples/assets/report-data.js', 'examples/assets/report.css', 'examples/assets/site-nav.js']) {
    assert.ok(files.includes(file), 'Missing consumer asset ' + file);
  }

  const theme = readFileSync(path.join(ROOT, 'dist/theme.min.css'), 'utf8');
  assert.match(theme, /\.ct-page-header::?after\s*\{[^}]*data:image\/svg\+xml/);
  assert.doesNotMatch(theme, /orbit\.svg/);

  const shell = files.filter((f) => f.endsWith('.sh'));
  assert.deepEqual(shell, [], `shell scripts must not ship: ${shell.join(', ')}`);

  // The Home link in every example points to this one landing page.
  const strays = files.filter(
    (f) => !f.includes('/') && !/\.(md|json)$/i.test(f) && !['LICENSE', 'index.html'].includes(f)
  );
  assert.deepEqual(strays, [], `unexpected root-level files: ${strays.join(', ')}`);

  for (const dir of ['tests/', 'scripts/', 'docs/planning/', 'docs/specs/', 'docs/governance/']) {
    const leaked = files.filter((f) => f.startsWith(dir));
    assert.deepEqual(leaked, [], `${dir} must not ship: ${leaked.join(', ')}`);
  }
});

test('every generated data module still has its canonical JSON source', () => {
  // `npm run data:generate` writes a .data.js per src/data/*.json and never
  // removes anything. Deleting a canonical .json therefore leaves its module
  // behind, still shipping the data it inlined — and the CI staleness check
  // stays clean, because regeneration simply doesn't touch the orphan.
  const dir = path.join(ROOT, 'src/data');
  const orphans = readdirSync(dir)
    .filter((f) => f.endsWith('.data.js'))
    .filter((f) => !existsSync(path.join(dir, `${f.slice(0, -'.data.js'.length)}.json`)));
  assert.deepEqual(orphans, [], `generated module(s) with no source: ${orphans.join(', ')}`);
});
