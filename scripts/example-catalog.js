// The first page of each group is its overview. Both directories list every page.
export const groups = {
  'Components': [
    ['showcase-complete', 'layer-group', 'All Components', 'Try basic controls, headers, cards and layouts.'],
    ['page-header', 'heading', 'Page header', 'Edit the headline and artwork, then copy the markup.'],
    ['button', 'hand-pointer', 'Buttons', 'Compare primary, secondary and grouped actions.'],
    ['card', 'clone', 'Cards', 'Combine content, metrics and actions in panels.'],
    ['form', 'pen-to-square', 'Forms', 'Try inputs, selection controls and validation.'],
    ['layout', 'columns', 'Layouts', 'Arrange columns, grids and responsive content.'],
    ['responsive-nav', 'bars', 'Responsive navigation', 'Try a keyboard menu at desktop and mobile widths.'],
    ['interactive-components', 'sliders', 'Interactive controls', 'Test interface states and event handling.'],
    ['controls', 'sliders', 'Control groups', 'Combine buttons, progress bars, menus, sliders and switches.'],
    ['api-docs', 'code', 'API documentation', 'Present endpoints, parameters and responses.'],
    ['showcase', 'palette', 'Interface essentials', 'Compare typography, colors and common controls.'],
    ["components/studio", "pen-ruler", "Still image studio", "Frame Celeste, edit rows and export a stream thumbnail, recap or build guide."],
    ["components/scroll-ticks", "bars", "Scroll position ticks", "Track reading position inside a scrollable panel."],
    ["components/reversible-preview", "eye", "Reversible preview", "Show and hide a preview with a persistent keyboard control."],
    ["components/file-picker", "file", "File picker", "Choose, drop or paste one PNG while the picker has focus."],
    ["components/filter-chips", "filter", "Filter chips", "Select multiple roles."],
    ["components/detail-drawer", "sliders", "Detail drawer", "Open an inspector and scroll the report."],
    ["components/result-region", "sliders", "Result states", "Switch between loading, empty, filtered, failed and loaded states."],
    ["components/choice-field", "magnifying-glass", "Searchable choices", "Find a station by name."],
    ["components/portrait-selector", "images", "Portrait selector", "Browse four previews at a time."],
    ["components/voice-player", "volume-high", "Voice player", "Play the sample line or jump to the closing excerpt."],
    ["components/frame-controls", "sliders", "Framing and swatches", "Compare a crop with its original."],
    ["components/slot-rows", "list", "Editable slots", "Move a row with the buttons or drag its heading."],
    ["components/date-range", "calendar", "Shared date range", "Filter the chart, table and heatmap together."],
  ],
  'Extensions': [
    ['extensions-showcase', 'layer-group', 'All Extensions', 'Try galleries, content warnings, profiles and countdowns.'],
    ['gallery', 'images', 'Gallery', 'Filter Celeste portraits and choose a grid density.'],
    ['lightbox', 'expand', 'Lightbox', 'Configure a full-screen portrait viewer.'],
    ['nsfw-blur', 'eye-slash', 'NSFW Content Blur', 'Set warning labels, reveal and reset a blurred portrait.'],
    ['social-links', 'share-alt', 'Social links', 'Customize a profile and choose an avatar size.'],
    ['countdown', 'hourglass-half', 'Countdown', 'Set a date and preview six frames for Celeste.'],
    ['basic/multi-gallery', 'images', 'Multiple galleries', 'Run separate image collections on one page.'],
    ['components/showcase', 'th-large', 'Widgets', 'Explore standalone interactive widgets.'],
    ['http-errors', 'triangle-exclamation', 'HTTP Error Pages', 'Preview twenty standalone error screens.'],
    ['components/png-export', 'download', 'PNG export', 'Draw a card with Canvas and save it at different scales.'],
    ['components/utilities', 'wrench', 'Utilities', 'Explore helpers for everyday application code.'],
    ['components/websocket-manager', 'plug', 'WebSocket manager', 'Try connection controls and JSON messages.'],
  ],
  'Data': [
    ['data', 'layer-group', 'All Data', 'Explore tables, heatmaps and charts in one place.'],
    ['component-gallery', 'layer-group', 'Component gallery', 'Filter a live report and inspect individual rows.'],
    ['data-table', 'table', 'Data table', 'Sort, filter and page through records.'],
    ['trend-chart', 'chart-line', 'Trend chart', 'Explore a time series with missing observations.'],
    ['heatmap', 'border-all', 'Heatmap', 'Compare intensity across a grid of values.'],
    ['data-explorer', 'table-list', 'Data explorer', 'Choose columns, share filtered views and inspect records.'],
    ['analytics-dashboard', 'chart-pie', 'Analytics dashboard', 'Compare activity across periods and regions.'],
    ['analytical-article', 'newspaper', 'Report article', 'Read charts and findings in an editorial layout.'],
    ['editorial', 'paragraph', 'Editorial elements', 'Lay out figures, tables and article text.'],
    ['corrupted-graph', 'circle-nodes', 'Network graph', 'Draw connected nodes on a canvas.'],
    ['corrupted-globe', 'globe', 'Globe', 'Explore a rotating world visualization.'],
  ],
  'Games': [
    ['games', 'layer-group', 'All Games', 'Compare guide presets, rarity scales and teams.'],
    ['build-guide', 'id-card', 'Build guide for X', 'Edit character builds and export full-size PNGs for sharing.'],
    ['game-guide', 'gamepad', 'Game guide presets', 'Browse a roster, build a team and plan crafting materials.'],
    ['game-palettes', 'gem', 'Rarity & elements', 'Compare game palettes on characters and equipment.'],
    ['nikke-team-builder', 'users', 'Team builder', 'Build a team with selectable character cards.'],
  ],
  'Effects': [
    ['effects', 'layer-group', 'All Effects', 'Explore illustrations, text animation and particle effects.'],
    ['abyss-effects', 'meteor', 'Abyss effects', 'Dissolve artwork into crosses and export transparent effects.'],
    ['abyssal-seal', 'stamp', 'Abyssal seal', 'Compare animated, ink and gilt versions.'],
    ['corrupted-mandala', 'dharmachakra', 'Mandala', 'Draw a radial, geometric pattern.'],
    ['corrupted-flares', 'sun', 'Flares', 'Adjust light and lens effects.'],
    ['text-effects', 'language', 'Text effects', 'Preview a loading screen and change text intensity.'],
    ['basic/corrupted-text', 'terminal', 'Character corruption', 'Scramble individual letters in a phrase.'],
    ['basic/typing-animation', 'keyboard', 'Typing animation', 'Reveal a message through a changing text buffer.'],
    ['advanced/decrypt-reveal', 'unlock', 'Decrypt reveal', 'Resolve scrambled characters into readable text.'],
    ['advanced/glsl-vortex', 'hurricane', 'GLSL vortex', 'Render a swirling shader in WebGL.'],
    ['advanced/particles-bg', 'atom', 'Particle field', 'Tune particle speed, density and connections.'],
    ['advanced/particles-background', 'wand-magic-sparkles', 'Particle backdrop', 'Apply a particle layer behind a content panel.'],
    ['advanced/phrase-cycle', 'rotate', 'Phrase cycle', 'Rotate through a sequence of messages.'],
    ['scroll-decode', 'arrows-up-down', 'Scroll decode', 'Reveal text as you scroll.'],
    ['glitch-stagger-grid', 'grip', 'Staggered grid', 'Offset glitch transitions across tiles.'],
    ['corrupted-flares-in-situ', 'image', 'Flares in context', 'Compare light effects over a scene.'],
    ['micro-gfx', 'vector-square', 'Poster graphics', 'Explore compact compositions for posters.'],
  ],
  'Stream & Video': [
    ['stream', 'layer-group', 'All Stream & Video', 'Try overlays, animation blocks and video tools.'],
    ['stream-overlays', 'broadcast-tower', 'Stream overlays', 'Preview graphics for a live broadcast.'],
    ['animations', 'film', 'Animation gallery', 'Browse effects side by side.'],
    ['animation-blocks/index', 'cubes', 'Animation blocks', 'Compose scenes from reusable animations.'],
    ['corrupted-timeline', 'stream', 'Timeline', 'Arrange animation events over time.'],
    ['canvas-seek', 'clock-rotate-left', 'Deterministic frames', 'Jump to a specific frame on the canvas.'],
    ['transitions', 'shuffle', 'Canvas transitions', 'Move between scenes with animated wipes.'],
    ['advanced/crt-effects', 'tv', 'CRT effects', 'Simulate an analog display with scan lines.'],
    ['audio-spectrum', 'wave-square', 'Audio spectrum', 'Visualize sound as frequency bands.'],
    ['lipsync', 'microphone-lines', 'Lip sync', 'Pair a voice track with an animated avatar.'],
    ['anime-blocks-advanced', 'microchip', 'Advanced animation blocks', 'Explore complex animated sequences.'],
  ],
};

const reference = [
  ['docs', 'book', 'Documentation', 'Find component markup, module options and setup examples.'],
];

export function renderCatalog(prefix, release) {
  const entries = Object.entries({ ...groups, Reference: reference }).flatMap(([category, pages]) =>
    pages.map(([slug, icon, name, description]) => ({
      category, file: slug + '.html', icon, name, description,
    })));
  const byFile = new Map(entries.map(entry => ['examples/' + entry.file, entry]));
  const featured = release.pages.map(path => byFile.get(path));
  function section(title, pages, current = false) {
    const cards = pages.map(({ file, icon, name, description, category }) => `
        <a href="${prefix}${file}" class="quick-link" data-category="${category}">
          <i class="fas fa-${icon}" aria-hidden="true"></i>
          <div><h3>${name}</h3><p>${description}</p></div>
          <span aria-hidden="true">↗</span>
        </a>`);
    return `    <section class="directory-group"${current ? ' data-release' : ''}>
      <h2>${title}</h2>
      <div class="quick-links">${cards.join('')}
      </div>
    </section>`;
  }
  const categories = Object.keys(groups).concat('Reference');
  const controls = ['All', 'New in ' + release.version, ...categories].map((label, i) =>
    `          <button type="button" class="btn ghost" data-filter="${['all', 'new'][i] ?? label}" aria-pressed="${i === 0}">${label}</button>`);
  const older = categories.map(category => {
    const list = entries.filter(e => e.category === category && !featured.includes(e));
    return list.length ? section(category, list) : '';
  });
  return `    <div class="directory-tools" role="search" aria-label="Examples" hidden>
      <div class="directory-row">
        <label class="directory-search">
          <i class="fas fa-search" aria-hidden="true"></i>
          <input type="search" aria-label="Search examples" placeholder="Search examples" autocomplete="off">
        </label>
        <div role="group" aria-label="Filter examples">
${controls.join('\n')}
        </div>
        <span role="status" aria-live="polite"></span>
      </div>
      <div class="directory-empty" hidden>
        <p>No matching examples. Try another term or category.</p>
        <button class="btn secondary" type="button">Clear filters</button>
      </div>
    </div>
    <!-- Release examples -->
${section(release.version + ' Examples', featured, true)}
${older.join('\n')}`;
}
