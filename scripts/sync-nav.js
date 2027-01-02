#!/usr/bin/env node
/**
 * sync-nav.js — one canonical navbar, stamped into every site page.
 *
 * The site menus drifted because each page carried a hand-copied navbar
 * (owner finding, 0.3.0 release review: root and /examples/ showed
 * different menus). This script owns the single nav definition and
 * rewrites the first <nav class="navbar">…</nav> block in every
 * nav-bearing page, with hrefs computed relative to each page's location
 * and an `active` class on the current page's entry.
 *
 * Run: npm run nav:sync
 * Enforced: tests/data/nav-sync.test.js fails when any page's nav differs
 * from the canonical render, so drift breaks CI instead of shipping.
 *
 * @module scripts/sync-nav
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { groups, renderCatalog } from './example-catalog.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Demos the nav must surface for the CURRENT release — the pages that show
 * off what shipped most recently.
 *
 * **Bump this at every release.** Drop the demos from the release that has
 * aged out and add the new ones; they stay reachable from the gallery at
 * `examples/index.html` either way. Keeping a frozen list here is what let
 * the Examples menu grow to 29 entries — every release appended and nothing
 * was ever removed.
 *
 * Enforced by `tests/data/nav-sync.test.js`.
 */
export const RELEASE_DEMOS = {
  version: '0.5.0',
  pages: ['examples/abyss-effects.html', 'examples/build-guide.html', 'examples/animation-blocks/index.html', 'examples/corrupted-mandala.html', 'examples/stream-overlays.html', 'examples/component-gallery.html'],
};

/** Canonical menu. Targets are site-root-relative; anchors allowed. */
const icons = {
  Components: 'cube', Extensions: 'puzzle-piece', Data: 'chart-line',
  Games: 'gamepad', Effects: 'wand-magic-sparkles', 'Stream & Video': 'broadcast-tower',
};
export const NAV = [
  { label: 'Home', icon: 'fa-home', target: 'index.html' },
  ...Object.entries(groups).map(([label, pages]) => {
    const items = pages.map(([slug, icon, name]) => ({
      label: name, icon: 'fa-' + icon, target: 'examples/' + slug + '.html'
    }));
    // Keep the dropdown short. The overview includes the rest of the group.
    return {
      label: label === 'Stream & Video' ? 'Stream' : label,
      icon: 'fa-' + icons[label], target: items[0].target,
      submenu: label === 'Components'
        ? [...items.slice(0, 9), items.find(item => item.target === 'examples/components/studio.html')]
        : items.slice(0, 10), pages: items.map(item => item.target)
    };
  }),
  { label: 'Docs', icon: 'fa-book', target: 'examples/docs.html' },
];

// Most demos share a slug with their module. Point the rest at the
// corresponding guide, including demos in nested directories.
export function docsSection(page) {
  const slug = page.replace(/^examples\//, '').replace(/\.html$/, '');
  const sections = {
    data: 'interactive-reports', games: 'game-guides', effects: 'animation-blocks', stream: 'stream-ticker',
    gallery: 'gallery-system', lightbox: 'lightbox', 'nsfw-blur': 'nsfw-content-blur',
    'social-links': 'social-links-list', countdown: 'countdown-widget', 'api-docs': 'api-documentation',
    controls: 'interactive-components', 'text-effects': 'corruption-loading-screen',
    index: '', docs: '', button: 'buttons', card: 'cards', form: 'complete-form-example',
    layout: 'columns-and-grid', editorial: 'editorial--data-pages', 'http-errors': 'http-error-pages',
    showcase: 'glass-components', 'showcase-complete': 'standard-components',
    'components/showcase': 'utilities-and-widgets', 'interactive-components': 'interactive-components',
    'extensions-showcase': 'extension-components', 'nikke-team-builder': 'nikke-components',
    'game-guide': 'game-guides', 'build-guide': 'build-guide-for-x', 'component-gallery': 'interactive-reports',
    'analytics-dashboard': 'interactive-reports', 'analytical-article': 'editorial--data-pages',
    'animation-blocks/index': 'animation-blocks', animations: 'animation-blocks',
    'anime-blocks-advanced': 'advanced-animation-blocks', 'basic/corrupted-text': 'corruptedtext',
    'basic/typing-animation': 'typinganimation', 'advanced/decrypt-reveal': 'decryptreveal',
    'advanced/crt-effects': 'crteffects', 'advanced/phrase-cycle': 'phrasecycle',
    'advanced/glsl-vortex': 'corruptedvortex', 'advanced/particles-bg': 'corruptedparticles',
    'advanced/particles-background': 'corruptedparticlesbackground', 'basic/multi-gallery': 'gallery-system',
    'corrupted-flares-in-situ': 'corrupted-flares', 'stream-overlays': 'stream-ticker',
    'components/studio': 'studio-canvas',
    'components/file-picker': 'application-controls',
    'components/filter-chips': 'application-controls',
    'components/detail-drawer': 'application-controls',
    'components/result-region': 'application-controls',
    'components/choice-field': 'application-controls',
    'components/portrait-selector': 'studio-controls',
    'components/voice-player': 'studio-controls',
    'components/frame-controls': 'studio-controls',
    'components/slot-rows': 'studio-controls',
    'components/date-range': 'application-controls',
    'components/scroll-ticks': 'scroll-ticks', 'components/reversible-preview': 'nsfw-reveal',
    'components/png-export': 'pngexport', 'components/websocket-manager': 'websocketmanager',
    'components/utilities': 'utilities-and-widgets',
  };
  return sections[slug] ?? slug;
}

/** Href from a page (root-relative path) to a target (root-relative or URL). */
function hrefFrom(pagePath, target) {
  if (/^https?:/.test(target)) return target;
  const [file, anchor] = target.split('#');
  const rel = path.relative(path.dirname(pagePath), file).split(path.sep).join('/');
  return (rel || '.') + (anchor ? `#${anchor}` : '');
}

/** True when this nav target is the page being rendered. */
function isActive(pagePath, target) {
  return target === pagePath;
}

/**
 * Render the canonical navbar for one page.
 * @param {string} pagePath - Root-relative page path (e.g. 'examples/index.html')
 * @returns {string} nav HTML
 */
export function renderNav(pagePath) {
  const chevron = '<i class="fas fa-chevron-down" style="font-size: 0.7em; margin-left: 4px;"></i>';
  const item = ({ label, icon, target }) =>
    `<a href="${hrefFrom(pagePath, target)}"${isActive(pagePath, target) ? ' class="active" aria-current="page"' : ''}><i class="fas ${icon}"></i> ${label}</a>`;

  const lines = [
    '<nav class="navbar">',
    '    <div class="navbar-content" data-ct-nav data-ct-site>',
    `      <a href="${hrefFrom(pagePath, 'index.html')}" class="navbar-logo">`,
    '        <i class="fas fa-palette"></i> Corrupted Theme',
    '      </a>',
    '      <button type="button" class="navbar-toggle">Menu</button>',
    '      <ul class="navbar-links">',
  ];
  for (const entry of NAV) {
    if (!entry.submenu) {
      const section = entry.target === 'examples/docs.html' && docsSection(pagePath);
      lines.push(`        <li>${item(section ? { ...entry, target: entry.target + '#' + section } : entry)}</li>`);
      continue;
    }
    const active = entry.pages.includes(pagePath);
    lines.push(
      '        <li class="has-submenu">',
      `          <a href="${hrefFrom(pagePath, entry.target)}"${active ? ' class="active"' : ''}>`,
      `            <i class="fas ${entry.icon}"></i> ${entry.label}`,
      `            ${chevron}`,
      '          </a>',
      '          <div class="submenu">',
      ...entry.submenu.map((s) => `            ${item(s)}`),
      '          </div>',
      '        </li>',
    );
  }
  lines.push('      </ul>', '    </div>',
    `    <script type="module" src="${hrefFrom(pagePath, 'examples/assets/site-nav.js')}"></script>`, '  </nav>');
  return lines.join('\n');
}

/** Every site page gets the navbar: root index.html + all of examples/. */
export function navPages() {
  const pages = readdirSync(path.join(ROOT, 'examples'), { recursive: true })
    .map(String)
    .filter((f) => f.endsWith('.html'))
    .map((f) => path.join('examples', f).split(path.sep).join('/'));
  return ['index.html', ...pages].sort();
}

/**
 * Replace the FIRST <nav class="navbar">…</nav> block, or inject the navbar
 * right after <body…> when a page has none (owner rule: the nav is
 * identical on every page). Later inline demo navbars are untouched.
 */
const FA_LINK = '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css" integrity="sha384-blOohCVdhjmtROpu8+CfTnUWham9nkX7P7OZQMst+RUnhtoY/9qemFAkIKOYxDI3" crossorigin="anonymous">';

export function stampNav(source, pagePath) {
  if (pagePath === 'index.html' || pagePath === 'examples/index.html') {
    const prefix = pagePath === 'index.html' ? 'examples/' : '';
    source = source.replace(/<!-- Catalog -->[\s\S]*?<!-- End catalog -->/,
      '<!-- Catalog -->\n' + renderCatalog(prefix, RELEASE_DEMOS) + '\n    <!-- End catalog -->');
  }
  const icon = `<link rel="icon" href="${hrefFrom(pagePath, 'examples/assets/mark.svg')}">`;
  if (source.includes('<link rel="icon"')) {
    source = source.replace(/<link rel="icon"[^>]*>/, icon);
  } else {
    source = source.replace(/^([ \t]*)<title>/m, `$1${icon}\n$1<title>`);
  }
  // Nav icons need Font Awesome — inject the same pinned stylesheet the
  // rest of the site uses when a page lacks it (visual parity everywhere).
  const fontAwesome = /<link[^>]*href="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome\/[^"]+"[^>]*>/;
  if (fontAwesome.test(source)) {
    source = source.replace(fontAwesome, FA_LINK);
  } else {
    source = source.replace(/(<link rel="stylesheet")/, `${FA_LINK}\n$1`);
  }
  const usage = hrefFrom(pagePath, 'examples/assets/usage.css');
  if (!source.includes('href="' + usage + '"')) {
    source = source.replace('</head>', `  <link rel="stylesheet" href="${usage}">\n</head>`);
  }
  const start = source.indexOf('<nav class="navbar">');
  if (start === -1) {
    const bodyOpen = source.match(/<body[^>]*>/);
    if (!bodyOpen) return source;
    const at = source.indexOf(bodyOpen[0]) + bodyOpen[0].length;
    return `${source.slice(0, at)}\n  ${renderNav(pagePath)}\n${source.slice(at)}`;
  }
  const end = source.indexOf('</nav>', start);
  return source.slice(0, start) + renderNav(pagePath) + source.slice(end + '</nav>'.length);
}

function main() {
  let changed = 0;
  for (const f of navPages()) {
    const p = path.join(ROOT, f);
    const before = readFileSync(p, 'utf8');
    const after = stampNav(before, f);
    if (after !== before) {
      writeFileSync(p, after);
      changed++;
    }
  }
  console.log(`nav synced across ${navPages().length} pages (${changed} rewritten)`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}
