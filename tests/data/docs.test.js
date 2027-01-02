import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { renderDocs } from '../../scripts/generate-docs.js';
import { navPages, docsSection } from '../../scripts/sync-nav.js';

const root = new URL('../../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const html = read('examples/docs.html');
const ids = new Set([...html.matchAll(/<h[23] id="([^"]+)"/g)].map(match => match[1]));

test('the static reference renders all JavaScript modules and keeps example HTML inert', () => {
  assert.ok(html === renderDocs(), 'Regenerate the documentation with npm run manifest:generate');
  const modules = JSON.parse(read('dist/manifest.json')).exports.filter(item => item.type === 'js');
  const rendered = [...html.matchAll(/<h3 [^>]*><code>([^<]+)<\/code><\/h3>/g)].map(match => match[1]);
  assert.deepEqual(rendered, modules.map(item => item.export.slice(2)));
  assert.ok(html.includes('&lt;button type=&quot;button&quot; class=&quot;btn secondary&quot;'));
  assert.doesNotMatch(html, /^### |^```|docs\/(?:specs|planning)|MANIFEST:|Plan #6/m);
  assert.equal(html.match(/<script\b/g).length, 2);
  assert.match(html, /id="ref-source" href="https:\/\/github\.com\/whykusanagi\/corrupted-theme\/blob\/main\/docs\/COMPONENTS_REFERENCE\.md"/);
});

test('each demo points at a real section of the local reference', () => {
  assert.equal(ids.size, html.match(/<h[23] id=/g).length);
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (href.startsWith('#')) assert.ok(ids.has(href.slice(1)), href);
    else if (!href.startsWith('https://')) assert.ok(existsSync(new URL(href, new URL('examples/docs.html', root))), href);
  }
  for (const file of navPages()) {
    const page = read(file);
    const topic = docsSection(file);
    const local = path.posix.relative(path.posix.dirname(file), 'examples/docs.html');
    if (file !== 'examples/docs.html') {
      assert.doesNotMatch(page, /href="[^"]*COMPONENTS_REFERENCE\.md|href="[^"]*#readme"/i);
      if (!file.endsWith('index.html') || file.includes('animation-blocks')) assert.ok(topic, file);
      assert.ok(page.includes('href="' + local + (topic ? '#' + topic : '') + '"><i class="fas fa-book"></i> Docs'), file);
    }
    for (const [, url, id] of page.matchAll(/href="([^"]*docs\.html)#([^"]+)"/g)) {
      assert.equal(url, local, file);
      assert.ok(ids.has(id), file + ' links to #' + id);
    }
  }
});

const guides = readdirSync(new URL('docs/guides/', root)).filter(name => name.endsWith('.md'))
  .map(name => 'guides/' + name).concat('platforms/NPM_PACKAGE.md');

test('each walkthrough is searchable, linked and available in the static reference', () => {
  for (const file of guides) {
    const start = [...html.matchAll(/<a href="#([^"]+)" class="ref-h2" data-guide="([^"]+)">/g)]
      .find(match => match[2] === file);
    assert.ok(start, file);
    assert.ok(html.includes('<a href="#' + start[1] + '">'), 'No link to ' + file);
    assert.ok(read('README.md').includes('](docs/' + file + ')'), file);
  }
  assert.ok(html.includes('href="components/png-export.html"'));
  assert.ok(html.includes('href="#optional-dom-capture"'));
  assert.doesNotMatch(html, /href="[^"]*guides\/guides\//);
});

test('named JavaScript imports in the public reference resolve to package exports', async () => {
  const markdown = ['COMPONENTS_REFERENCE.md', ...guides, 'releases/0.5.0.md', 'releases/0.4.1.md']
    .map(file => read('docs/' + file)).join('\n');
  const imports = markdown.matchAll(/import\s+\{([^{}]+)\}\s+from ['"](@whykusanagi\/corrupted-theme\/[^'"]+)['"]/g);
  for (const [, names, specifier] of imports) {
    const api = await import(specifier);
    for (const name of names.split(',').map(s => s.trim().split(' ')[0]).filter(Boolean)) {
      assert.ok(Object.hasOwn(api, name), specifier + ' has no export ' + name);
    }
  }
});
