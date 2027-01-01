import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import MarkdownIt from 'markdown-it';
import { stampNav } from './sync-nav.js';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const github = 'https://github.com/whykusanagi/corrupted-theme/blob/main/';
const files = [
  'COMPONENTS_REFERENCE.md',
  'guides/first-page.md', 'guides/reports.md', 'guides/game-guide.md',
  'guides/motion.md', 'guides/visual-effects.md', 'guides/png-export.md', 'guides/studio.md', 'platforms/NPM_PACKAGE.md',
  'CDN_CONSUMPTION.md', 'HTTP_ERRORS.md'
];
const md = new MarkdownIt({ html: false });
const escape = md.utils.escapeHtml;

// Only public guides are inputs. Keep markup samples inert and translate
// cross-guide links to fragments within the same static document.
md.renderer.rules.link_open = (tokens, i, options, env, renderer) => {
  const link = tokens[i];
  const href = link.attrGet('href');
  const [file, hash] = href.split('#');
  if (file && !/^(?:[a-z]+:|\/)/i.test(file)) {
    const target = path.posix.join(path.posix.dirname(env.file), file);
    const fromRoot = path.posix.join('docs', target);
    const fragment = hash ? '#' + hash : '';
    if (files.includes(target)) link.attrSet('href', '#' + (hash || env.roots.get(target)));
    else if (fromRoot.startsWith('examples/') && target.endsWith('.html')) {
      link.attrSet('href', path.posix.relative('examples', fromRoot) + fragment);
    } else link.attrSet('href', github + fromRoot + fragment);
  }
  if (/^https:/.test(link.attrGet('href'))) {
    link.attrSet('target', '_blank');
    link.attrSet('rel', 'noopener noreferrer');
  }
  return renderer.renderToken(tokens, i, options);
};
md.renderer.rules.table_open = () => '<div class="ref-table" tabindex="0"><table>\n';
md.renderer.rules.table_close = () => '</table></div>\n';
md.renderer.rules.fence = (tokens, i) => {
  const { info, content } = tokens[i];
  return '<div class="ref-example"><div class="ref-language">' + escape(info || 'Example') +
    '</div><pre tabindex="0"><code>' + escape(content.trimEnd()) + '</code></pre></div>\n';
};

export function renderDocs() {
  const version = JSON.parse(read('package.json')).version;
  const headings = [];
  const used = new Set();
  const env = { roots: new Map() };
  const sources = files.map((file, index) => {
    let source = read('docs/' + file);
    if (index === 0) {
      source = source.replace(/^# .*\n/, '')
        .replace(/^## Table of Contents\n[\s\S]*?(?=^## )/m, '')
        .replace(/^<!-- MANIFEST:(?:START|END) -->$/gm, '');
    }
    const tokens = md.parse(source, env);
    for (const [i, token] of tokens.entries()) {
      if (token.type !== 'heading_open') continue;
      const name = tokens[i + 1].children.map(part => part.content).join('');
      const base = name.toLowerCase().replace(/[^\p{Letter}\d _-]/gu, '').replaceAll(' ', '-');
      let id = base;
      for (let n = 1; used.has(id); n++) id = base + '-' + n;
      used.add(id);
      if (!env.roots.has(file)) env.roots.set(file, id);
      // The supplementary guides start at h1. Nest them beneath the page title.
      if (index) token.tag = tokens[i + 2].tag = 'h' + (Number(token.tag[1]) + 1);
      token.attrSet('id', id);
      token.attrSet('tabindex', '-1');
      headings.push({ name, id, file, level: token.tag });
    }
    return tokens;
  });
  const content = sources.map((tokens, index) =>
    md.renderer.render(tokens, md.options, { ...env, file: files[index] })).join('\n');
  const entries = headings.map(({ name, id, file, level }) =>
    `<a href="#${id}" class="ref-${level}" data-guide="${file}">${escape(name)}</a>`).join('\n');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Documentation · Corrupted Theme</title>
  <link rel="stylesheet" href="../src/css/theme.css">
  <link rel="stylesheet" href="assets/docs.css">
  <script type="module" src="assets/docs.js"></script>
</head>
<body class="reference">
  <main>
    <header class="ref-header">
      <div>
        <span class="ref-version">Corrupted Theme / v${escape(version)}</span>
        <h1>Guides and <em>reference</em></h1>
      </div>
    </header>
    <div class="ref-layout">
      <aside aria-label="Find documentation">
        <div class="ref-bar">
          <button class="btn secondary" type="button" aria-controls="ref-links" aria-expanded="false" hidden>Topics</button>
          <a id="ref-source" href="${github}docs/COMPONENTS_REFERENCE.md" target="_blank" rel="noopener noreferrer"><i class="fab fa-github" aria-hidden="true"></i> GitHub · main</a>
        </div>
        <div class="ref-search" hidden>
          <label for="ref-query">Find a topic</label>
          <input id="ref-query" type="search" placeholder="Search topics…" autocomplete="off" aria-controls="ref-links">
          <span role="status"></span>
        </div>
        <nav id="ref-links" aria-label="Reference topics">
${entries}
        </nav>
      </aside>
      <article>
        <nav class="ref-shortcuts" aria-label="Popular topics">
          <a href="#build-your-first-page">First page</a>
          <a href="#export-a-png">PNG export</a>
          <a href="#game-guides">Game guides</a>
          <a href="#interactive-reports">Reports</a>
          <a href="#javascript-api">JavaScript API</a>
          <a href="#cdn-consumption-guide">CDN</a>
        </nav>
${content}      </article>
    </div>
  </main>
</body>
</html>
`;
  return stampNav(html, 'examples/docs.html');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('examples/docs.html', root), renderDocs());
}
