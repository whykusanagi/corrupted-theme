// tests/data/example-pages.test.js — every example page's script tags are
// loadable: no ES module pulled in via a classic <script src> (the bug class
// behind the broken particles-bg page, owner-reported 2026-07-05), and no
// script src pointing at a missing file.
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const pages = ['index.html',
  ...readdirSync(path.join(ROOT, 'examples'), { recursive: true })
    .map(String).filter((f) => f.endsWith('.html'))
    .map((f) => path.join('examples', f).split(path.sep).join('/'))];

test('the landing pages and showcases use the exported header without a script', () => {
  for (const page of ['index', 'examples/index', 'examples/extensions-showcase',
    'examples/showcase', 'examples/showcase-complete', 'examples/page-header']) {
    const html = readFileSync(path.join(ROOT, page + '.html'), 'utf8');
    assert.match(html, /class="ct-page-header"[\s\S]*<h1 class="ct-header-title">/, page);
    assert.doesNotMatch(html, /catalog-hero/, page);
  }
});

test('report actions and period selectors use the public button classes', () => {
  for (const page of ['button', 'component-gallery']) {
    const html = readFileSync(path.join(ROOT, 'examples', page + '.html'), 'utf8');
    assert.match(html, /class="btn-group[^"]*" role="group" aria-label="Reporting period"/);
    const controls = html.match(/<button [^>]*data-period[^>]+>/g);
    assert.equal(controls.length, 3);
    assert.equal(controls.filter(c => c.includes('aria-pressed="true"')).length, 1);
    for (const control of controls) assert.match(control, /class="btn"/);
  }
});

test('live controls and copyable snippets use the shipped button and badge modifiers', () => {
  for (const page of pages) {
    const html = readFileSync(path.join(ROOT, page), 'utf8');
    assert.doesNotMatch(html, /class="[^"]*\bbtn-(?:primary|secondary|ghost|sm|lg|block)\b/, page);
    assert.doesNotMatch(html, /class="[^"]*\bbadge-(?:primary|secondary|success|warning|error|info)\b/, page);
  }
});

test('local example stylesheets, icons and catalog jump links resolve from each page', () => {
  for (const page of pages) {
    const html = readFileSync(path.join(ROOT, page), 'utf8');
    const links = html.matchAll(/<link rel="(?:stylesheet|icon)" href="([^"]+)"/g);
    for (const [, href] of links) {
      if (/^https?:/.test(href)) continue;
      assert.ok(existsSync(path.resolve(ROOT, path.dirname(page), href)), page + ' missing ' + href);
    }
    for (const [, href] of html.matchAll(/<a\b[^>]*href="#([^"]+)"/g)) {
      assert.ok(html.includes('id="' + href + '"'), page + ' missing #' + href);
    }
  }
});

test('the release landing pages feature the current release and keep the HTTP error gallery', () => {
  const { version } = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  for (const [page, prefix] of [['index.html', 'examples/'], ['examples/index.html', '']]) {
    const html = readFileSync(path.join(ROOT, page), 'utf8');
    assert.ok(html.includes(`<h2>${version} Examples</h2>`), `${page} has no "${version} Examples" release block`);
    assert.match(html, /<h3>HTTP Error Pages<\/h3>/);
    for (const href of [`${prefix}http-errors.html`, `${prefix}abyssal-seal.html`]) {
      assert.ok(html.includes(`href="${href}" class="quick-link"`), `${page} is missing its quick link to ${href}`);
      assert.ok(existsSync(path.join(ROOT, path.dirname(page), href)), `${page} links to missing page ${href}`);
    }
  }
});

test('no classic <script src> loads an ES module; all script srcs resolve', () => {
  const problems = [];
  for (const page of pages) {
    const s = readFileSync(path.join(ROOT, page), 'utf8');
    for (const m of s.matchAll(/<script\s+([^>]*)src="([^"]+)"([^>]*)>/g)) {
      const attrs = m[1] + m[3];
      if (/type="module"/.test(attrs)) continue;
      const src = m[2];
      if (/^https?:/.test(src)) continue;
      const target = path.join(ROOT, path.dirname(page), src.split('?')[0]);
      if (!existsSync(target)) { problems.push(`${page}: missing src ${src}`); continue; }
      if (/^\s*(import|export)\s/m.test(readFileSync(target, 'utf8'))) {
        problems.push(`${page}: classic <script> loads ES module ${src} — add type="module"`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

test('external scripts and stylesheets require integrity metadata and anonymous CORS', () => {
  for (const page of pages) {
    const html = readFileSync(path.join(ROOT, page), 'utf8');
    const resources = html.match(/<(?:script\b|link rel="stylesheet")[^>]*?(?:href|src)="https:\/\/[^"]+"[^>]*>/g) ?? [];
    assert.ok(resources.length, page + ' should include navigation icons');
    for (const tag of resources) {
      assert.match(tag, / integrity="sha384-[A-Za-z0-9+/]{64}"/, page);
      assert.match(tag, / crossorigin="anonymous"/, page);
    }
  }
});

test('the socket demo derives status from the transport and renders text only', () => {
  const html = readFileSync(path.join(ROOT, 'examples/components/websocket-manager.html'), 'utf8');
  assert.match(html, /ws\.getStatus\(\)/);
  assert.doesNotMatch(html, /\.innerHTML\s*=|setStatus\(msg\./);
});

const sources = [...pages, ...readdirSync(path.join(ROOT, 'examples/assets'))
  .filter(file => /\.(css|js)$/.test(file)).map(file => 'examples/assets/' + file)];
const read = file => readFileSync(path.join(ROOT, file), 'utf8');

test('example modules and copied imports only reach public library entry points', async () => {
  const pkg = JSON.parse(read('package.json'));
  const entries = new Map(Object.entries(pkg.exports).map(([key, entry]) =>
    [path.normalize(entry.import ?? entry), pkg.name + key.slice(1)]));
  for (const file of sources) {
    const source = read(file);
    assert.doesNotMatch(source, /\.__ct\w+|\b(?:includeLewd|lewdMode)\s*:|&lt;script src="(?:src\/lib\/|corruption-loading)/, file);
    for (const match of source.matchAll(/\bimport\s*(?:\{([^{}]+)\}\s*from\s*|\(\s*)?['"]([^'"]+)['"]/g)) {
      const [, names, specifier] = match;
      let target = specifier;
      if (/^(?:\.\.?\/)*src\/(?:core|lib)\//.test(specifier)) {
        assert.ok(specifier.startsWith('.'), file + ' uses a bare source path ' + specifier);
        // A self-hosted recipe is copied next to the package's src directory.
        const base = specifier.startsWith('./src/') ? '.' : path.dirname(file);
        target = entries.get(path.normalize(path.join(base, specifier)));
        assert.ok(target, file + ' uses a private or missing module ' + specifier);
      } else if (!specifier.startsWith(pkg.name)) continue;
      assert.ok(Object.hasOwn(pkg.exports, '.' + target.slice(pkg.name.length)), file + ' missing export ' + target);
      if (!names) continue;
      const api = await import(target);
      for (const part of names.split(',')) {
        const name = part.trim().split(/\s+/)[0];
        if (name) assert.ok(Object.hasOwn(api, name), file + ' expects ' + name + ' from ' + target);
      }
    }
  }
});

test('example theme overrides have a shipped definition and a public reference', () => {
  const dir = 'src/css';
  const reference = read('docs/COMPONENTS_REFERENCE.md');
  const sheets = readdirSync(path.join(ROOT, dir)).filter(file => file.endsWith('.css'));
  const css = sheets.map(file => read(dir + '/' + file)).join('\n');
  for (const file of sources) {
    if (file === 'examples/docs.html') continue;
    for (const [, key] of read(file).matchAll(/(--ct-[\w-]+)(?:\s*:|['"]\s*,)/g)) {
      assert.ok(css.includes(key) && reference.includes('`' + key + '`'), file + ' uses ' + key);
    }
  }
  // CSS bundlers resolve even unused url() fallbacks when importing the theme.
  for (const file of sheets) {
    const styles = read(dir + '/' + file).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, url] of styles.matchAll(/url\(\s*['"]?(\.\.?\/[^'")]+)['"]?\s*\)/g)) {
      assert.ok(existsSync(path.resolve(ROOT, dir, url.split(/[?#]/)[0])), file + ' missing ' + url);
    }
  }
});

test('the live gallery and editors share public styling and artwork with copied examples', () => {
  const gallery = read('examples/component-gallery.html');
  const editor = read('examples/assets/page-header.js');
  assert.match(gallery, /ct-page-header ct-header-custom/);
  assert.match(gallery, /href="page-header\.html\?artwork=seal"/);
  assert.match(read('examples/assets/gallery.js'), /mountHeaderSeal\(/);
  assert.match(editor, /mountHeaderSeal\(header\.visual/);
  assert.match(editor, /corrupted-theme\/abyssal-seal-css/);
  assert.match(gallery, /class="ct-data-compact"/);
  assert.doesNotMatch(read('examples/assets/gallery.css'), /\.ct-(?:chart-cap|trend|pager|heatmap|table-scroll)\b/);
  assert.doesNotMatch(read('examples/assets/game-palettes.css'), /\.ct-(?:game-|profile-)/);
  assert.match(read('examples/assets/game-palettes.js'), /compact: true/);
});

test('countdown choices have matching frames and use the same configuration as the preview', () => {
  assert.match(read('examples/extensions-showcase.html'), /id="countdown"[\s\S]*?href="countdown\.html"/);
  const html = read('examples/countdown.html');
  const selector = html.split('id="countdown-shape">')[1].split('</select>')[0];
  const shapes = [...selector.matchAll(/<option value="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(shapes.sort(), ['circle', 'diamond', 'heart', 'hexagon', 'octagon', 'star']);
  const css = read('src/css/extensions.css');
  for (const shape of shapes) assert.ok(css.includes('.shape-container.' + shape + ' {'), shape);
  assert.match(html, /type: shape\.value/);
  assert.match(html, /widget\.getConfig\(\)/);
  assert.doesNotMatch(html, /(?:basicMessage|detailedMessage|includeLewd):|message: '[^']*<strong>/);
});

test('non-game galleries, warning cards and standalone viewers use the supplied Celeste portrait', () => {
  for (const file of sources) {
    if (['examples/docs.html', 'examples/assets/guide-data.js', 'examples/games.html'].includes(file)) continue;
    const source = read(file);
    assert.doesNotMatch(source, /sentinels\.svg|picsum\.photos/, file);
    for (const [, img] of source.matchAll(/<div class="gallery-item\b[^>]*>\s*<img\b([^>]+)>/g)) {
      assert.match(img, /src="(?:\.\.\/)?assets\/celeste-avatar\.png"/, file);
    }
  }
  assert.match(read('examples/components/showcase.html'), /<img id="nsfw-target" src="\.\.\/assets\/celeste-avatar\.png"/);
});

test('every demo uses the shared Usage disclosure and copy controls', () => {
  for (const page of pages) {
    if (['index.html', 'examples/index.html', 'examples/docs.html'].includes(page)) continue;
    const html = read(page);
    assert.match(html, /href="(?:\.\.\/)?assets\/usage\.css"/, page);
    assert.match(html, /<details class="usage"[^>]*>\s*<summary>Usage<\/summary>/, page);
    const outside = html.replace(/<details class="usage"[^>]*>[\s\S]*?<\/details>/g, '');
    // Two components explicitly demonstrate how code and API responses are styled.
    if (!['examples/showcase.html', 'examples/api-docs.html'].includes(page)) {
      assert.doesNotMatch(outside, /<pre\b/, page);
    }
  }
});

test('copied overview samples match live markup, scripts and exported styles', async () => {
  const { groups } = await import('../../scripts/example-catalog.js');
  const pkg = JSON.parse(read('package.json'));
  const normalize = text => text.trim().replace(/\n[ \t]*/g, '\n');
  for (const [[slug]] of Object.values(groups)) {
    const html = read('examples/' + slug + '.html');
    const sections = html.split('<section class="overview-sample').slice(1);
    assert.ok(sections.length, slug);
    for (const section of sections) {
      const name = slug + ' ' + section.match(/<h2>([^<]+)/)[1];
      const live = section.match(/<div class="overview-demo">([\s\S]*?)<\/div>\s*<details class="usage">/)[1];
      const script = section.match(/<script type="module">[\s\S]*?<\/script>/)?.[0] || '';
      const code = section.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/)[1]
        .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
        .replace(/'@whykusanagi\/corrupted-theme\/([^']+)'/g, (_, subpath) => {
          const target = pkg.exports['./' + subpath];
          assert.ok(target, name + ' missing ' + subpath);
          return "'." + target + "'";
        })
        .replace(/import '([^']+\.css)';\s*/g, (_, file) => {
          assert.ok(html.includes('href="' + file + '"'), name + ' missing ' + file);
          return '';
        });
      assert.equal(normalize(code), normalize(live.trim() + (script ? '\n\n' + script : '')), name);
    }
  }
});

test('seal and mandala previews anchor their absolute SVGs to sized frames', () => {
  const overview = read('examples/effects.html');
  for (const [id, page] of [['seal', 'abyssal-seal'], ['mandala', 'corrupted-mandala']]) {
    const demo = overview.split('id="' + id + '">')[1].split('</section>')[0];
    const snippet = read('examples/' + page + '.html').split('<pre><code>')[1].split('</code></pre>')[0];
    for (const sample of [demo, snippet.replaceAll('&lt;', '<').replaceAll('&gt;', '>')]) {
      const frame = sample.match(/<div style="([^"]+)">\s*<svg\b/)?.[1];
      assert.ok(frame, id + ' needs a local SVG frame');
      assert.match(frame, /position:\s*relative/);
      assert.match(frame, /aspect-ratio:\s*[\d.]+/);
      assert.match(frame, /width:\s*min\(100%,/);
    }
  }
});
