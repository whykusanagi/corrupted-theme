# Corrupted Theme component reference

## Getting started

Choose a walkthrough to see the markup, imports and expected result together.

- [Build a static page with an accordion](guides/first-page.md) or [set up a bundler](platforms/NPM_PACKAGE.md).
- [Plot an hourly report](guides/reports.md) or [build a filterable roster](guides/game-guide.md).
- [Build a share card](guides/studio.md) or [add scroll indicators](../examples/components/scroll-ticks.html).
- [Upgrade visual effects](guides/visual-effects.md) from 0.4.1 to 0.5.0.
- [Animate a title once](guides/motion.md) or [export a PNG](guides/png-export.md).

For an app that imports CSS, install the package once.

```sh
npm install @whykusanagi/corrupted-theme
```

Import the theme once in your application entry point. Add the controls
module if you use interactive menus, modals, tabs or accordions.

```js
import '@whykusanagi/corrupted-theme';
import '@whykusanagi/corrupted-theme/components-js';
```

For a secondary button, put both CSS classes on the same element.

```html
<button type="button" class="btn secondary">Compare builds</button>
```

For hosted assets, follow the [CDN guide](CDN_CONSUMPTION.md#choosing-a-host).
Match the stylesheet and module versions. The npm and CDN defaults track
the published release, which may differ from a local preview.

## Table of Contents

1. [Glass Components](#glass-components)
2. [Standard Components](#standard-components)
   - [Page header](#page-header) | [Cards](#cards) | [Buttons](#buttons) | [Badges](#badges)
3. [Interactive Components](#interactive-components)
   - [Modals](#modals) | [Tooltips](#tooltips) | [Dropdowns](#dropdowns) | [Tabs](#tabs) | [Collapse](#collapse) | [Carousel](#carousel)
4. [Lifecycle Management](#lifecycle-management)
5. [Data Display](#data-display)
   - [Game guides](#game-guides) | [Rarity and elements](#game-palettes)
   - [Interactive reports](#interactive-reports)
   - [Editorial & Data Pages](#editorial--data-pages)
6. [Navigation](#navigation)
7. [API Documentation](#api-documentation)
8. [Nikke Components](#nikke-components)
9. [Background & Images](#background--images)
10. [Extension Components](#extension-components)
    - [Gallery System](#gallery-system)
    - [Lightbox](#lightbox)
    - [NSFW Content Blur](#nsfw-content-blur)
    - [Social Links List](#social-links-list)
    - [Countdown Widget](#countdown-widget)
11. [JavaScript Corruption Components](#javascript-corruption-components)
    - [CorruptedText](#corruptedtext) | [CorruptedParticles](#corruptedparticles) | [CorruptedVortex](#corruptedvortex) | [Character Corruption](#character-corruption) | [Corruption Loading Screen](#corruption-loading-screen)
12. [Corruption character sets](#corruptioncharsets)
    - [TypingAnimation](#typinganimation) | [DecryptReveal](#decryptreveal) | [PhraseCycle](#phrasecycle) | [CRTEffects](#crteffects) | [Animation Blocks](#animation-blocks)
13. [Utilities and widgets](#utilities-and-widgets)
14. [JavaScript API](#javascript-api)

## Glass Components

The [component library](../examples/showcase-complete.html) shows these controls
in a working report. Override `--panel-glass`, `--panel-edge` and `--field-edge`
to change surface and input contrast. Use `--shadow-panel` for cards and
`--shadow-float` for popovers. `--gradient-title` sets the title gradient.

### Glass Card

Primary container component with enhanced glass effect.

```html
<div class="glass-card" style="padding: 1.5rem;">
  <h3>Card Title</h3>
  <p>Card content goes here</p>
</div>
```

**Features:**
- Backdrop blur effect
- Subtle shadow and a border that responds to hover and focus within the card
- Linked cards use a brighter surface on hover and keyboard focus

### Glass Input

Form input fields with glass styling.

```html
<input type="text" class="glass-input" placeholder="Enter text...">
<textarea class="glass-input"></textarea>
<select class="glass-input">
  <option>Option 1</option>
</select>
```

**Features:**
- Lighter glass effect for better visibility
- Accent color focus state
- Works with input, textarea, and select elements

### Glass Button

Primary actions use dark text on a solid pink surface. Use `.glass-btn` for a
translucent secondary action.

```html
<button class="glass-button">Click Me</button>
<a href="#" class="glass-button">Link Button</a>
<button class="glass-button" disabled>Disabled</button>
```

**Features:**
- Default minimum height of `2.75rem`, adjustable with `--control-height`
- Visible keyboard focus and a brighter fill on hover

### Glass Code

Code block display component.

```html
<pre class="glass-code">const example = "Hello, World!";</pre>
<code class="glass-code">inline code</code>
```

**Features:**
- Monospace font
- Darker glass background
- Horizontal scroll for long code

---

## Standard Components

### Page header

Try the [header editor](../examples/page-header.html) to copy HTML or JavaScript.
The full theme includes the header. For a smaller import, load
`@whykusanagi/corrupted-theme/variables` and
`@whykusanagi/corrupted-theme/page-header-css`. Load `/components` as well
if you use buttons. The orbit is an embedded decorative SVG mask.

```html
<header class="ct-page-header">
  <div class="ct-header-content">
    <div class="ct-header-kicker">Reports / June</div>
    <h1 class="ct-header-title">Regional <em>activity</em></h1>
    <p class="ct-header-description">Explore requests across five regions.</p>
    <div class="ct-header-actions">
      <a class="btn" href="/reports">Open report</a>
    </div>
  </div>
</header>
```

Use any heading level with `.ct-header-title`. The label, emphasis, description
and actions are optional. Add `.ct-header-plain` to the outer element to hide
the orbit. Set `--ct-header-image` to a CSS `url(...)` for a custom mask.
At 780px of available width or less the artwork fades behind the copy.

For dynamic content, start with `<header id="intro"></header>`.

```js
import { PageHeader } from '@whykusanagi/corrupted-theme/page-header';

const intro = new PageHeader(document.querySelector('#intro'), {
  kicker: 'Reports / June',
  title: 'Regional',
  accent: 'activity',
  description: 'Explore requests across five regions.',
  level: 1,
  artwork: true
}).init();

const link = document.createElement('a');
link.className = 'btn';
link.href = '/reports';
link.textContent = 'Open report';
intro.actions.append(link);
intro.setContent({ kicker: 'Reports / July' });
```

`title` requires nonempty text. The renderer treats all strings as plain text.
`level` defaults to 1 and accepts integers from 1 to 6. `artwork` defaults to
`true`. Use an empty string to remove optional copy. `setContent()` preserves
the action elements and their focus. Call `intro.destroy()` when unmounting to
restore the host's original children.

### Custom header artwork

Open the [seal editor](../examples/page-header.html?artwork=seal) or choose **Use this header**
in the [component gallery](../examples/component-gallery.html) to bring over its palette
and motion setting. Choose **HTML** for a self-hosted page or **JavaScript** for a
bundler that loads CSS. Start with `<header id="intro"></header>` for JavaScript.

```js
import '@whykusanagi/corrupted-theme';
import '@whykusanagi/corrupted-theme/abyssal-seal-css';
import { PageHeader } from '@whykusanagi/corrupted-theme/page-header';
import { mountHeaderSeal } from '@whykusanagi/corrupted-theme/abyssal-seal';

const header = new PageHeader(document.querySelector('#intro'), {
  title: 'Component', accent: 'gallery', artwork: 'custom'
}).init();
const art = mountHeaderSeal(header.visual, { palette: 'gold' });

// On teardown, call art.destroy() before header.destroy().
```

`artwork: true` shows the orbit. `false` removes it. `'custom'` shows
`header.visual` beside the copy and below it at widths up to 780px.
`header.setContent()` keeps both `header.actions` and `header.visual`, including
their children. Hiding a visual keeps it mounted. Destroy a running visual when
you replace it. The default orbit accepts a mask via `--ct-header-image`.
Use `--ct-header-gutter` to set the side inset.

`mountHeaderSeal(host, options)` also accepts an empty child of the visual slot
so controls can sit beside the art. It accepts AbyssalSeal options and returns
`{ seal, destroy }`. The gallery defaults are seed 7, size 0.93 and the legend
“CORRUPTED THEME”. Choose `abyss`, `gold`, `crimson`, `ink` or `gilt`.
Omit `flat` to respect reduced motion at mount and keep ink and gilt still by
default. Set `flat: true` for a static seal or `flat: false` for motion.
`art.destroy()` stops the seal and restores the host's original children.

For an image, skip the seal imports and append an `img` with an appropriate
`alt` to `header.visual`. This static equivalent only needs the theme CSS.

```html
<header class="ct-page-header ct-header-custom">
  <div class="ct-header-content">
    <div class="ct-header-copy">
      <h1 class="ct-header-title">Atlas</h1>
    </div>
    <div class="ct-header-visual">
      <img src="art/atlas.svg" alt="">
    </div>
  </div>
</header>
```

Keep the two columns directly inside `.ct-header-content`. For a self-hosted seal,
copy the editor's HTML including the extra stylesheet and module script. Serve the
package's `src` directory alongside the page with its relative imports intact.
Replace example image paths with files on your own site.

### Cards

Use `.card` for an opaque panel and `.glass-card` for a frosted overlay.
Override `--panel-radius` and `--panel-padding` for panels, `--control-radius`
for buttons and fields, and `--label-radius` for tags and badges. Their default
corner radii are 8px, 4px and 2px respectively.

```html
<div class="card">
  <h3>Card Title</h3>
  <p>Card content</p>
</div>

<div class="card sm">Small Card</div>
<div class="card lg">Large Card</div>
```

### Buttons

```html
<button class="btn">Primary</button>
<button class="btn secondary">Secondary</button>
<button class="btn ghost">Ghost</button>
<button class="btn sm">Small</button>
<button class="btn lg">Large</button>
<button class="btn" disabled>Disabled</button>
```

The [period selector](../examples/button.html) uses a button group. Mark the
current choice with `aria-pressed="true"` and update each button when the
selection changes. The same styles apply to `.btn-group-vertical`.

```html
<div class="btn-group" role="group" aria-label="Reporting period">
  <button type="button" class="btn" aria-pressed="true">7 days</button>
  <button type="button" class="btn" aria-pressed="false">14 days</button>
</div>
```

### Badges

```html
<span class="badge">Default</span>
<span class="badge primary">Primary</span>
<span class="badge success">Success</span>
<span class="badge warning">Warning</span>
<span class="badge info">Info</span>
<span class="badge error">Error</span>

<!-- API Method Badges -->
<span class="badge badge-method">API</span>
<span class="badge badge-get">GET</span>
<span class="badge badge-post">POST</span>
```

### Alerts

```html
<div class="alert success"><strong>Saved</strong> Your settings are up to date.</div>
<div class="alert info"><strong>Info</strong> Preview uses sample data.</div>
<div class="alert warning"><strong>Warning</strong> One record is missing.</div>
<div class="alert error"><strong>Error</strong> Check the file and retry.</div>
```

### Links

```html
<a href="#" class="link">Link with underline animation</a>
```

---

## Interactive Components

All interactive components support **data-attribute initialization** via `data-ct-*` attributes and **programmatic control** via JS imports. Import the components module:

```javascript
import { openModal, closeModal, destroyComponents } from '@whykusanagi/corrupted-theme/components-js';
```

### Modals

```html
<!-- Trigger via data attribute -->
<button class="btn" data-ct-toggle="modal" data-ct-target="#my-modal">Open Modal</button>

<!-- Modal overlay -->
<div class="modal-overlay" id="my-modal" role="dialog" aria-modal="true" aria-labelledby="my-title">
  <div class="modal">
    <div class="modal-header">
      <h3 class="modal-title" id="my-title">Modal Title</h3>
      <button class="modal-close" aria-label="Close dialog">&times;</button>
    </div>
    <div class="modal-body">
      <p>Modal content goes here</p>
    </div>
    <div class="modal-footer">
      <button class="btn secondary" data-ct-dismiss="modal">Cancel</button>
      <button class="btn" data-ct-dismiss="modal">Confirm</button>
    </div>
  </div>
</div>
```

**Features:**
- Close with `.modal-close` or `data-ct-dismiss="modal"`
- Tab cycles through the dialog controls. Closing returns focus to the opener.
- Click overlay background to close
- Escape key closes active modals
- Body scroll lock while open
- Custom events: `modal:open`, `modal:close`

**Programmatic API:**
```javascript
openModal('#my-modal');
closeModal('#my-modal');
```

### Tooltips

```html
<span class="tooltip">
  <button class="btn secondary" aria-describedby="tip">Details</button>
  <span class="tooltip-content top" id="tip" role="tooltip">Tooltip text</span>
</span>

<!-- Positions: top, bottom, left, right -->
<span class="tooltip-content bottom">Bottom tooltip</span>
<span class="tooltip-content left">Left tooltip</span>
<span class="tooltip-content right">Right tooltip</span>
```

### Dropdowns

```html
<div class="dropdown">
  <button class="dropdown-toggle" data-ct-toggle="dropdown">
    Dropdown
  </button>
  <div class="dropdown-menu">
    <a href="#" class="dropdown-item">Action 1</a>
    <a href="#" class="dropdown-item">Action 2</a>
    <div class="dropdown-divider"></div>
    <a href="#" class="dropdown-item">Separated Action</a>
  </div>
</div>
```

**Features:**
- Click toggle to open/close
- Use Up or Down to move between items and Escape to return to the toggle
- Click outside to close
- Multiple dropdowns don't conflict

### Tabs

```html
<div class="tabs">
  <button class="tab active" data-ct-target="#panel-1">Tab 1</button>
  <button class="tab" data-ct-target="#panel-2">Tab 2</button>
</div>

<div id="panel-1" class="tab-content active">Tab 1 content</div>
<div id="panel-2" class="tab-content">Tab 2 content</div>
```

### Collapse

```html
<button class="btn" data-ct-toggle="collapse" data-ct-target="#details">
  Toggle Details
</button>
<div class="collapse" id="details">
  <p>Collapsible content here.</p>
</div>
```

### Carousel

Choose one initialization method per carousel. For manual control, use the markup and JavaScript below. Importing the module also starts any `.carousel[data-ct-autoplay]` it finds when the DOM is ready. For automatic setup, add `data-ct-autoplay data-ct-interval="5000"` to the outer element and skip the `initCarousel()` call on that element.

```html
<div class="carousel" id="featured-slides">
  <div class="carousel-inner">
    <div class="carousel-slide active">
      <img src="slide1.jpg" alt="Slide 1">
    </div>
    <div class="carousel-slide">
      <img src="slide2.jpg" alt="Slide 2">
    </div>
    <div class="carousel-slide">
      <img src="slide3.jpg" alt="Slide 3">
    </div>
  </div>
</div>
```

**Programmatic API:**
```javascript
import { initCarousel, destroyCarousel } from '@whykusanagi/corrupted-theme/carousel';

const carousel = initCarousel('#featured-slides', {
  autoplay: true,
  interval: 5000,
  indicators: true,
  controls: true,
  keyboard: true,
  touch: true,
  pauseOnHover: true
});

// Controls can call carousel.next(), carousel.prev() or carousel.goTo(2).
// When removing the carousel, call destroyCarousel(carousel).
```

**Features:**
- Autoplay with pause on hover
- Prev/next controls (glassmorphic)
- Dot indicators
- Touch/swipe support
- Keyboard navigation (arrow keys)

---

## Lifecycle Management

Keep an instance for each gallery and carousel you mount. Destroy it before removing its host. Use `destroyComponents()` only when the whole page is finished with the shared controls.

### Init / Destroy Pattern

```javascript
import { initGallery, destroyGallery } from '@whykusanagi/corrupted-theme/gallery';
import { initCarousel, destroyCarousel } from '@whykusanagi/corrupted-theme/carousel';
import { destroyComponents } from '@whykusanagi/corrupted-theme/components-js';

// Before importing, put data-ct-gallery-manual on the gallery host
// and leave data-ct-autoplay off the carousel host.
const gallery = initGallery('#my-gallery');
const carousel = initCarousel('.my-carousel', { autoplay: true });

// Tear down individual components
destroyGallery(gallery);
destroyCarousel(carousel);

// Separately release page-wide controls such as modals and tabs
destroyComponents();
```

### Multi-Instance Support

Gallery and Carousel support multiple independent instances on the same page:

```javascript
const gallery1 = initGallery('#gallery-1', { filterBarSelector: '#filter-bar-1' });
const gallery2 = initGallery('#gallery-2', { filterBarSelector: '#filter-bar-2' });
// Each has independent filters, lightbox, and state

gallery1.destroy(); // Only destroys gallery1
```

---

## Game guides

[BuildGuide](guides/game-guide.md#build-guide-for-x) renders a character and exports an opaque 2400-pixel-wide PNG. Load the theme stylesheet or `@whykusanagi/corrupted-theme/game-guide-css`. Add `<div id="build"></div>` and a separate `<button id="save">Export PNG</button>`. See the [complete example](#build-guide) or [edit a build](../examples/build-guide.html).

- Pass a nonempty `title` and a nonempty `sections` array. Each section needs a `title` and can contain `picks: [{ name, icon }]`, `lines`, `bullets`, `note` and `link: { href, label }`. Icons are optional. Write each line or bullet as text or an array of text and emphasis runs such as `['Prioritize ', { text: 'ATK', tone: 'gold' }]`.
- Optional header fields include `portrait: { src, alt, focus }` (vertical focus from 0 to 1), `traits: [{ name, icon }]`, `rank` and `targets: [{ label, value, name }]`. Use a local image URL or a server that permits anonymous CORS requests. The footer accepts `profile: { href, label }` and `credit`.
- Call `guide.update(nextBuild)` with the full record after edits, `await guide.exportPng('build.png')` to download and `guide.destroy()` to restore the host's original contents.

Use the [Orbit Guard demo](../examples/game-guide.html) to try all three presets.
The [inventory explorer](../examples/data-explorer.html) reads the same
[sample records](../examples/assets/guide-data.js). Each site supplies its own data,
art, routes and game rules. The components handle rendering, navigation and filtering.

| Preset | Roster filters | Team | Inventory |
|---|---|---|---|
| `rpg` (default) | Class, element, rarity | Party of three | Equipment |
| `tactics` | Role, faction, rarity | Squad of four | Loadouts |
| `collection` | Category, series, rarity | Hidden | Items |

Load the full theme once. Provide a host for each view, such as
`<div id="guide"></div>` and `<div id="inventory"></div>`.
Sites using a classic script can use the same API through
[`window.CorruptedGuide`](CDN_CONSUMPTION.md#game-guides-on-static-sites).

```js
import '@whykusanagi/corrupted-theme';
import { GameGuide, gameInventory, DataExplorer } from '@whykusanagi/corrupted-theme/game-guide';

const data = {
  preset: 'rpg',
  colors: { Tide: '#00ffff' },
  characters: [{
    id: 'iris', name: 'Iris', type: 'Scout', tier: 4, elements: ['Tide'],
    stats: { Power: 32, Armor: 0 },
    skills: [{ name: 'Surge', description: 'Boost speed.', values: [5, 8, 12], unit: '%' }]
  }],
  items: [{ id: 'lens', name: 'Lens', type: 'Optic', stats: { Power: 3, Armor: 0 } }],
  recipes: [{ id: 'lens', name: 'Lens', ingredients: [{ id: 'glass', name: 'Glass', quantity: 2 }] }]
};

const guide = new GameGuide(document.querySelector('#guide'), data).init();
const inventory = new DataExplorer(document.querySelector('#inventory'), {
  ...gameInventory(data), stateKey: 'stock'
}).init();
```

Only populated sections appear. Each instance supports `destroy()` to restore the host's original content.
Use a separate host per instance. The optional `/game-guide-css` stylesheet includes
`/data-views-css` for sites already loading the theme variables and components.

### Game palettes

[Compare rarity and element presets](../examples/game-palettes.html). Share one
palette across every page of a site. A character's outline shows its first two
elements. An equipment outline uses its grade. Both show the same rarity label
and color for a given grade. The labels remain visible without color.

```js
// site-palette.js
import { createGamePalette } from '@whykusanagi/corrupted-theme/game-guide';

export const palette = createGamePalette('nikke');
```

```js
import { palette } from './site-palette.js';
import { GameGuide, DataExplorer, gameInventory } from '@whykusanagi/corrupted-theme/game-guide';

const data = {
  palette,
  characters: [{ id: 'iris', name: 'Iris', elements: ['Wind'], tier: 'SSR' }],
  items: [{ id: 'lens', name: 'Lens', tier: 'SSR' }]
};
new GameGuide(document.querySelector('#guide'), data).init();
new DataExplorer(document.querySelector('#inventory'), gameInventory(data)).init();
```

Static sites can call `window.CorruptedGuide.createGamePalette` from the
[classic script](CDN_CONSUMPTION.md#game-guides-on-static-sites). The palette is
immutable and local to the views you pass it to. It leaves the document's theme
and other guides untouched. Import the same settings on each page.

| Swatch | Color key | Loot | Extended gacha | NIKKE |
|---|---|---|---|---|
| Pearl | `gray` | Common | N | — |
| Jade | `green` | Uncommon | HN | — |
| Sapphire | `blue` | Rare | R | R |
| Amethyst | `purple` | Epic | SR | SR |
| Gold | `gold` | Legendary | SSR | SSR |
| Amber | `orange` | Mythic | EX | — |
| Orchid | `magenta` | Ascendant | MMR | — |

Use `palette: 'nikke'` for three grades and the five existing NIKKE elements.
Use `palette: 'promilia'` for the standard five grades and the ten elements on
the [Promilia site](https://promilia.abysscodex.com/site.css). Wind is green
in NIKKE and amber-orange on that site. The default `corrupted` palette pairs
the standard grades with Ember, Frost, Tide, Void, Solar and Wind.

You can select `rarity` (`standard`, `loot`, `nikke`, `gacha`) independently
of `elements` (`corrupted`, `nikke`, `promilia`). Standard ends at Legendary.
EX and MMR are library conventions for the extended example. UR also maps to
orange when included in a custom scale.

```js
const palette = createGamePalette({
  elements: 'promilia',
  colors: { Aether: '#00ffff' },
  tiers: ['R', 'SR', 'SSR', 'EX', { label: 'Celestial', color: 'magenta' }]
});
```

- Use `tiers` in ascending order to replace the selected scale. A record's
  `tier` accepts a listed label or a one-based position. Prefer labels when
  the scale may grow. The numeric position controls sorting. The label controls
  color, so omitting grades leaves the other colors intact. Matching ignores
  case and surrounding whitespace. Unmapped legacy string labels use Pearl.
  Give new labels an explicit color key. Reserved labels reject conflicting colors.
- Use `colors` to add or override elements with six-digit hex values. Set
  `tiers` and `colors` when creating the palette. A shared palette and a second
  set of overrides on an individual component would be ambiguous.
- `palette.grade('SSR')` returns the local tier number, label, color key,
  swatch name and hex value. `palette.element('Wind')` returns a hex value
  or `undefined`. Use `palette.grades` and `palette.colors` to build legends.
  For custom markup, `palette.rarityBadge(parent, 'SSR')` and
  `palette.elementBadge(parent, 'Wind')` append and return labeled spans.
- Use the same `palette` with standalone catalogs, profiles, teams and recipes.
  Recipes inherit equipment grades by item ID. Explicit grades on a recipe
  or ingredient must agree with any other grade for the same ID.
  Inventory filters and details show labels while sorting by numeric tier.

### Adapting a game

- **Records** need a unique string `id` within their group and a `name`. Optional fields include
  `aliases` for localized search, `description`, `type`, `elements`, `tier`, `stats`, `skills`,
  `image` and `href`. Use relative or HTTP(S) URLs. A card with an `href` goes to that page.
  Other cards open an inline profile. Use `portrait: 'avatar'` with an image to
  reuse the circular `.profile-avatar` style on cards, profiles and team slots.
  Omit `image` to show initials.
- **Appearance** uses a shared [game palette](#game-palettes). Set `--ct-guide-top`
  to the height of a fixed header.
- **Labels** can override any of `roster`, `type`, `element`, `tier`, `team`, `items`,
  `crafting`, `itemType`, `member` and `item` through the `labels` object.
  Set `pageSize` to change the default of 24 cards. Set `slots` from 0 to 12.
  Zero hides the team builder.
- **Measurements** accept finite numbers or `null` for unknown values. A skill needs a
  name and description. Add a `values` array for the level selector and an optional `unit`.
- **Team rules** allow one item per distinct member. Set `equippable: false` to keep an
  item in the catalog only. Use `canEquip(character, item)` to restrict gear by class or
  other game rules. By default the builder sums each stat across the selected characters
  and gear. Omit stats that a piece does not affect. For example, a character with
  `{ HP: 100 }` and gear with `{ ATK: 5 }` yield both totals. Use `null` for an
  unknown contribution, which makes that stat's total unknown. For a custom formula, supply
  `calculate(selection)` and optional `resultTitle`. Each selected slot contains
  `{ index, character, item }` with a zero-based index and an optional item. Return an
  object of named measurements. The hook can read extra fields from your records.
- **Recipes** use a stable output ID and name, a positive integer `output` per batch
  (default 1) and an `ingredients` array. Each ingredient has an ID, name and positive
  whole quantity. Reuse a recipe ID to reference a craftable ingredient. Shared inputs
  are combined before rounding batches. Cycles and unsafe integer totals are rejected.

### Using a single component

Import any of these from `@whykusanagi/corrupted-theme/game-guide`.

| Component | Options and behavior |
|---|---|
| `GameCatalog` | Supply `records` for a searchable grid. Add `items: true` for inventory cards. |
| `GameProfile` | Supply `record` and optional per-stat `maxima` for the meters. Use `compact: true` for side-by-side profiles and `items: true` for equipment. |
| `TeamBuilder` | Supply `characters`, optional `items` and at least one slot. |
| `RecipeBook` | Supply `recipes`. Call `materials(id, quantity)` for the list of raw inputs, even before mounting. |
| `GuideTabs` | Give direct child panels unique `data-section` values and a `data-label` each. All panels can remain readable before enhancement. Arrow keys, Home and End change sections. |
| `DataExplorer` | Supply `title`, typed `columns`, `rows`, optional exact filter keys in `facets`, and optional `pageSize` (default 25). Also exported from `/data-explorer`. |

See [game palettes](../examples/game-palettes.html) for matching character and item
profiles with copyable records. Set `--ct-game-min` on the guide host for the
default minimum card width (14rem). Tactics, collection, item grids and narrow
screens have their own sizes.

`gameInventory(data)` returns explorer options for a guide. It includes public record IDs,
names, categories, types, elements, tiers and the union of all stat fields. Stat keys
start with `stat:` to avoid collisions. Missing measurements become `null`.
The generic explorer also works with unrelated datasets. It shows **every declared field**
in the details panel, including columns hidden in the table. Only pass public data.

**Sharing is optional.** Set a unique `stateKey` starting with a letter and using letters,
digits, underscores or hyphens to store view state in the URL. Searches, selections
and IDs can then appear in copied links, logs and browser history. Leave this option
out for private views. To share an open explorer record, name a unique, nonempty
declared column in `rowKey`. The inventory helper supplies this automatically.

## Interactive reports

### Example compositions

Start with [Components](../examples/showcase-complete.html), [Extensions](../examples/extensions-showcase.html),
[Data](../examples/data.html), [Games](../examples/games.html), [Effects](../examples/effects.html)
or [Stream and Video](../examples/stream.html). Each category opens with a working overview.
Jump to a section, expand **Usage** for the code or follow **Explore** for variations and controls.
For example, [change the header artwork](../examples/page-header.html?artwork=seal),
[configure the warning](../examples/nsfw-blur.html) or [filter a gallery](../examples/gallery.html).

Load the theme CSS first. The snippets use package imports with a bundler or an import map.
Replace example image paths with your own assets. Layout files and example scripts belong
to the site. Keep your own data, controls and routes in your app.

| Example | Supported library features | Page-specific choices |
|---|---|---|
| [Component gallery](../examples/component-gallery.html) | [Header visual slot and seal](#custom-header-artwork), TrendChart, Heatmap, DataTable, ResponsiveNav | [Ranking buttons, region dialog, periods and SVG export](../examples/assets/gallery.js), [grid and controls](../examples/assets/gallery.css) |
| [Dashboard](../examples/analytics-dashboard.html) and [article](../examples/analytical-article.html) | Chart and table views, print colors | [Column widths, print layout and page links](../examples/assets/report.css) |
| [Palette comparison](../examples/game-palettes.html) | Shared palette and compact GameProfile for characters and gear | [Swatches, selection links and preview records](../examples/assets/game-palettes.js) |
| [Game guide](../examples/game-guide.html) | GuideTabs, GameCatalog, TeamBuilder and RecipeBook | [Layout](../examples/assets/guide.css), game records and navigation |
| [Button toolbar](../examples/button.html#variables) | `.btn`, `.secondary`, `--accent-light`, `--control-height` and `--control-radius` | The toolbar's local padding and links |
| [Blur and lightbox](../examples/extensions-showcase.html#nsfw) | [Reveal, hide and scoped filters](#nsfw-content-blur) | Warning copy, sample images and reset button |
| [Mandala](../examples/corrupted-mandala.html) | [Seek and restore CSS animations](#time-utils) | Scrubber and preset controls |

For guide controls, group labels with `.ct-guide-tools` and put
`.ct-guide-field` on each label around its text and input. The game pages
use those classes for preset menus and set their flex widths locally.

For the gallery's chart panels, heatmap spacing and denser rows, put
`class="ct-data-compact"` on the container you pass to **each** view.
It adapts to the container width. Add `ct-data-print` to the report wrapper
to print dark table text on a transparent background and keep trends together.
Both classes ship in the theme and `/data-views-css`. No selectors inside the
generated views are needed.

```html
<div id="traffic" class="ct-data-compact"></div>
<div id="weekday" class="ct-data-compact"></div>
<div id="log" class="ct-data-compact"></div>
```

Try the [component gallery](../examples/component-gallery.html) to compare the
same date range in the chart, ranking and heatmap. Select a region to see its
readings and filter the log. **Export SVG** saves the all-region summary for
the selected period. These interactions are implemented in the example.

Load the full theme once or use `/variables` with `/components` for navigation
and `/data-views-css` for reports. Each controller owns one container. Call
`init()` to mount it and `destroy()` to restore the original markup. Provide
a static summary or table inside the container for readers without JavaScript.

### Connect a table to a trend

Give the page a `<div id="readings"></div>` and a `<div id="trend"></div>`.
Each row below has a unique date. Sorting by count changes the table order.
The chart keeps chronological order and includes every matching page.

```js
import { DataTable } from '@whykusanagi/corrupted-theme/data-table';
import { TrendChart } from '@whykusanagi/corrupted-theme/trend-chart';

const chart = new TrendChart(document.getElementById('trend'), {
  title: 'Daily traffic', unit: 'Visits', summary: 'Waiting for readings.', points: []
}).init();

const table = new DataTable(document.getElementById('readings'), {
  title: 'Log', pageSize: 2,
  columns: [
    { key: 'day', label: 'UTC date', type: 'text' },
    { key: 'count', label: 'Visits', type: 'number' }
  ],
  rows: [
    { day: '2026-01-01', count: 12 }, { day: '2026-01-02', count: 0 },
    { day: '2026-01-05', count: null }, { day: '2026-01-09', count: 7 }
  ],
  onChange({ matches }) {
    const points = matches.map(row => ({ time: Date.parse(row.day), value: row.count }))
      .sort((a, b) => a.time - b.time);
    const observed = points.filter(p => p.value !== null).length;
    chart.setData(points, observed + ' of ' + points.length + ' days measured.');
  }
}).init();

table.setView({ sort: { key: 'count', dir: 'asc' } });
```

- [DataTable](#data-table) searches declared text fields with a case-insensitive
  substring query. Filters match all specified fields exactly. Sorting uses
  English collation for text and numeric order for numbers. Ties preserve input
  order and nulls stay last. `total` counts all input rows. `matches` is a copy
  of the filtered records before pagination. Call `table.setColumns(keys)` with
  a nonempty subset of keys to change visibility. Pass `onInspect(row, button, index)`
  to add a Details button. The index is a zero-based position in the full set of matches.
  A column may supply `format(value)` for the searchable text and filter label,
  and `render(node, value, row)` to populate nonempty cells and detail fields.
  Use trusted callbacks and text nodes. Missing values keep their “No data” label.
  Reset the query with
  `table.setView({ query: '', filters: {}, sort: null, page: 1 })`.
- [TrendChart](#trend-chart) expects strictly increasing UTC epoch milliseconds.
  A finite value of zero draws a point. An explicit `null` breaks the line.
  The **Exact values** control reveals the underlying UTC table.
- [Heatmap](#heatmap) accepts unique row and column labels and a rectangular
  array such as `[[0, null], [4, 8]]`. Supply a unit. Missing cells are labelled
  and excluded from the scale. Use `setData(values)` for new measurements on
  the same axes. Create a new instance when the axes change.

The [dashboard](../examples/analytics-dashboard.html) aggregates two regions
by date. The [article](../examples/analytical-article.html) presents the same
observations with a printable table.

### Enhance a navigation menu

```html
<nav class="navbar" aria-label="Reports">
  <div class="navbar-content" data-ct-nav>
    <button type="button" class="navbar-toggle">Menu</button>
    <ul class="navbar-links">
      <li class="has-submenu">
        <a href="/reports">Reports</a>
        <div class="submenu"><a href="/reports/daily">Daily</a></div>
      </li>
    </ul>
  </div>
</nav>
```

```js
import { ResponsiveNav } from '@whykusanagi/corrupted-theme/responsive-nav';
const menu = new ResponsiveNav(document.querySelector('nav.navbar')).init();
```

The `data-ct-nav` wrapper keeps links available before enhancement. Each
parent link retains its destination and gets a separate submenu button.
Escape closes the innermost disclosure and returns focus to its button.
See the [two-menu example](../examples/responsive-nav.html).

## Data Display

### Loading & Progress

**Spinners:**
```html
<div class="spinner sm"></div>
<div class="spinner"></div>
<div class="spinner lg"></div>
```

**Loading Bar:**
```html
<div class="loading-bar">
  <div class="loading-bar-fill"></div>
</div>
```

**Progress Bars:**
```html
<div class="progress">
  <div class="progress-bar" style="width: 50%;">50%</div>
</div>

<div class="progress-bar success" style="width: 75%;">75%</div>
<div class="progress-bar warning" style="width: 60%;">60%</div>
<div class="progress-bar error" style="width: 30%;">30%</div>
```

### Tables

```html
<table class="table">
  <thead>
    <tr>
      <th>Name</th>
      <th>Email</th>
      <th>Role</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>John Doe</td>
      <td>john@example.com</td>
      <td>Admin</td>
    </tr>
  </tbody>
</table>

<!-- Striped Table -->
<table class="table table-striped">
  <!-- ... -->
</table>
```

### List Groups

```html
<div class="list-group">
  <div class="list-group-item">Item 1</div>
  <div class="list-group-item active">Active Item</div>
  <div class="list-group-item disabled">Disabled Item</div>
</div>
```

---

## Editorial & Data Pages

`src/css/editorial.css`, bundled in `theme.css` — which is what builds into the
`dist/theme.min.css` the CDN serves — and exported as `./editorial`, from
**0.3.4**. A `theme.min.css` pinned to 0.3.3 or earlier — on the CDN, or copied
into your own site — doesn't contain these classes. These are long-form article and recap-page
primitives: a masthead, prose blocks, card grids, entity cards, rank badges,
bar sparklines, meters, ruled rows, chart frames, award rows and the post
index. Every class is `ct-`-prefixed. A *state* is an `is-*` or `has-*` modifier on a
`ct-` element (`.ct-card.is-raised`, `.ct-card.has-tick`); a named *variant*
with vocabulary of its own keeps a `ct-` name (`.ct-warn`, `.ct-callout-aside`,
`.ct-ranks-corrupted`). Live demo: [`examples/editorial.html`](../examples/editorial.html).

The **markup is the contract**, not just the class list. Several blocks only
style correctly in the wrapper shown here, as noted below. Put `.ct-article`
in a width-limited wrapper such as the theme's `.container`. It needs no body
class: the blocks paint their own surfaces over the theme's page background,
which `typography.css` sets on `html` and `body` (bundled in `theme.css`; if
you import `./editorial` on its own, that background is yours to set).

**Knobs.** These are custom properties with defaults. Set them on any ancestor,
inline, or in your own stylesheet (`.my-3-up { --ct-cols: 3; }`). Under a
strict Content-Security-Policy, inline `style` attributes are blocked. Use a
class in your stylesheet instead, or see
[Content-Security-Policy](CDN_CONSUMPTION.md#content-security-policy).

| Property | Default | Controls |
|---|---|---|
| `--ct-measure` | `47rem` | Width of running text inside `.ct-body` |
| `--ct-measure-wide` | `62rem` | Width of the wide tier inside `.ct-body` (see below) |
| `--ct-cols` | `2` | Column count of `.ct-cols` |
| `--ct-cols-tracks` | unset | Explicit `.ct-cols` tracks, such as `1.55fr 1fr` |
| `--ct-grid-min` | `260px` | Minimum cell width of `.ct-grid` |
| `--ct-chip-min` | `150px` | Minimum chip width of `.ct-list.is-grid` |
| `--ct-thumb-min` | `180px` | Minimum thumbnail width of `.ct-gallery` |
| `--ct-row-cols` | `auto minmax(0, 1fr) auto` | Dense `.ct-row` tracks |
| `--ct-spark-h` | `72px` | Height of `.ct-spark` |
| `--ct-tone` | `var(--accent)` | Tone colour: callout and card tick, avatar frame, badge, meter fill, legend swatch, `.ct-kv` value |
| `--ct-value-size` | `1.5rem` | Size of `.ct-value` |
| `--ct-avatar-size` | `64px` | Size of `.ct-avatar` |
| `--v` | `0` | Unitless sparkline bar or meter value, 0 to 1 |
| `--ct-rank-0` … `--ct-rank-5` | the standard map | Rank step edge colour (border, and background at 15%) |
| `--ct-rank-0-ink` … `--ct-rank-5-ink` | the standard map | Rank step text colour |

### How wide each block is

A direct child of `.ct-body` is clamped to the measure — the comfortable line
length for running text — and centred. Wider blocks opt out, in two steps:

| Width | Blocks |
|---|---|
| `--ct-measure` (47rem), the default for everything else | `.ct-p`, `.ct-list`, `.ct-h3`, `.ct-callout`, `.ct-quote`, `.ct-media`, `.ct-meter`, `.ct-kv` |
| `--ct-measure-wide` (62rem) | `.ct-table`, `.ct-rows`, `.ct-chart`, `.ct-gallery`, `.ct-post-list`, `.ct-divider` |
| full width of the wrapper | `.ct-figure`, `.ct-section-h`, `.ct-cols`, `.ct-grid`, `.ct-spark-wrap`, `.ct-awards`, `.ct-attrs` |

Only **direct children** of `.ct-body` are affected; a block nested inside a
card or a column fills its parent, and `.ct-post-nav` / `.ct-post-foot` sit
outside `.ct-body` entirely, so they span the wrapper. The wrapper you put `.ct-article` in sets
the outer limit — the theme's `.container` caps at 1200px, so the measure
applies inside that, and the full-width tier means "as wide as the wrapper
allows", not the viewport.

### Article frame

```html
<article class="ct-article">
  <header class="ct-masthead">
    <div class="ct-masthead-aside">41 streams<br>13 weeks</div>
    <div class="ct-kicker"><span class="ct-kicker-dot" aria-hidden="true"></span>Patch notes</div>
    <h1 class="ct-title">Season recap</h1>
    <p class="ct-dek">One-line standfirst.</p>
    <time class="ct-dateline" datetime="2026-09-24">2026.09.24</time>
    <div class="ct-byline">By the editorial desk</div>
  </header>
  <div class="ct-body">
    <!-- blocks below -->
  </div>
</article>
```

The kicker dot pulses only when the reader hasn't asked for reduced motion.
`.ct-title` is gradient text with a forced-colours fallback.
`.ct-masthead-aside` is a right-aligned facts block for issue counts, season
stats or recap metadata. `.ct-byline` is also the end-of-log sign-off style.

```html
<div class="ct-divider" data-label="Developer log" aria-hidden="true"></div>
```

The divider label is decorative text from `data-label`; put a real heading
after it when the split starts a new section.

### Prose and numbered sections

Direct children of `.ct-body` are clamped to `--ct-measure`. Tables widen to
`--ct-measure-wide`. Figures, section headings, columns, grids, sparklines
and awards run full width.

```html
<div class="ct-section-h">
  <span class="ct-section-n" aria-hidden="true">01</span>
  <h2 class="ct-section-t">What changed</h2>
  <div class="ct-section-meta">Us vs region</div>
</div>
<p class="ct-p">Body text with <strong>emphasis</strong> and a <span class="ct-hi">highlight</span>.</p>
<ul class="ct-list"><li>List item</li></ul>
<ul class="ct-list is-grid" style="--ct-chip-min:150px"><li>Chip item</li><li>Chip item</li></ul>
<ol class="ct-list is-numbered"><li>First step.</li><li>Second step.</li></ol>
<h3 class="ct-h3">Sub-heading</h3>
```

- **A section heading is the `.ct-section-h` wrapper.** A bare `<h2>` in
  `.ct-body` gets no section styling at all.
- The number goes in a sibling span **outside** the `<h2>`, so the heading's
  accessible name is just its title.
- The number is optional. An unnumbered section keeps the wrapper and drops
  the span:
  `<div class="ct-section-h"><h2 class="ct-section-t">Heading</h2></div>`.
- Adding `decode-on-scroll` to `.ct-section-t` or `.ct-h3` hooks them into
  `scroll-decode.js`. It is optional, and nothing in the CSS depends on it.

### Table

```html
<figure class="ct-table is-compact">
  <div class="ct-table-scroll" tabindex="0" role="region" aria-label="Unit changes">
    <table>
      <thead><tr><th scope="col">Unit</th><th scope="col" class="ct-num">Δ</th></tr></thead>
      <tbody><tr class="is-self"><td>Example</td><td class="ct-num">+4%</td></tr></tbody>
    </table>
  </div>
  <figcaption>Caption.</figcaption>
</figure>
```

The scroll wrapper stops a wide table from pushing the page sideways. It needs
`tabindex`, `role` and a label so keyboard users can scroll it. Header cells
start-align by default. Use `.ct-num` on the `<th>` and the `<td>` of a figures
column for tabular right-aligned numbers,
`.is-compact` for tighter tables, and `tr.is-self` for the reader's own row.
Row headers (`<th scope="row">`) are fine.

### Figure

```html
<figure class="ct-figure"><img src="…" alt="…"><figcaption>Caption.</figcaption></figure>
```

### Callout

```html
<aside class="ct-callout ct-info">
  <div class="ct-callout-title"><span class="ct-slash" aria-hidden="true">//</span> Note</div>
  <span class="ct-callout-icon" aria-hidden="true">!</span>
  <p>Body.</p>
</aside>

<aside class="ct-callout ct-warn ct-callout-aside">
  <div>
    <div class="ct-callout-title"><span class="ct-slash" aria-hidden="true">//</span> Maintenance</div>
    <p>Exports are paused while the archive reindexes.</p>
  </div>
  <time datetime="2026-09-22T03:00">03:00 UTC</time>
</aside>
```

`.ct-callout-aside` is a two-column grid: a content wrapper, then the `<time>`.
An icon goes **inside that wrapper**, after the title and before the body text,
not beside it — a direct child becomes a grid item and takes a column of its
own. The glyph is yours: the class only sets the size, the tone colour and the
float. A two-ended window is two `<time>`
elements in one wrapper, so the grid still sees a single cell:

```html
<span><time datetime="2026-09-22T02:00">02:00</time>–<time datetime="2026-09-22T04:00">04:00 UTC</time></span>
```

Tones: `ct-key` (accent), `ct-info` (violet), `ct-warn` (red). The colour
only tints the corner tick, the scanline and the title. The title's *words*
carry the meaning, so red here is emphasis, not an error state. With no tone
class, a callout uses the accent. Override with `--ct-tone`. The title is a
styled `<div>`, not a heading, so it doesn't add to the page outline.

### Quote

```html
<blockquote class="ct-quote">
  <div class="ct-quote-text">Quoted text.</div>
  <footer class="ct-quote-attr">— Name</footer>
</blockquote>
```

### Columns and grid

```html
<div class="ct-cols" style="--ct-cols:3">
  <div class="ct-col">…</div><div class="ct-col">…</div><div class="ct-col">…</div>
</div>

<div class="ct-cols" style="--ct-cols-tracks:1.55fr 1fr">
  <div class="ct-col">…</div><div class="ct-col">…</div>
</div>

<div class="ct-grid" style="--ct-grid-min:220px">
  <div class="ct-card has-tick">
    <div class="ct-label">Eyebrow</div>
    <h4 class="ct-card-title">Title</h4>
    <div class="ct-badges">
      <span class="ct-badge is-outline">Tag</span>
      <span class="ct-badge is-solid">Solid</span>
      <span class="ct-badge is-dashed">Dashed</span>
    </div>
    <p class="ct-p">Any blocks.</p>
  </div>
</div>
```

A chip list and a gallery have knobs of their own (`--ct-chip-min`,
`--ct-thumb-min`) precisely so a card grid can set `--ct-grid-min` without
squeezing a list nested inside one of its cards.

**Which to use:** `.ct-cols` is for a fixed arrangement you are composing — two
columns of prose, a 1.55fr/1fr split. `.ct-grid` is for a set of like things
whose count you do not control, such as a row of cards; it fits as many per row
as `--ct-grid-min` allows and wraps. `.ct-cols` stacks to one column at 720px
and below; a grid needs no breakpoint because it is already fluid. `.ct-card-title` is shown as `<h4>`, but
the style is on the class, so use whichever heading level fits your outline
(an `<h3>` under a section's `<h2>`).

### Cards

```html
<div class="ct-grid">
  <div class="ct-card is-raised">
    <div class="ct-card-corner">01</div>
    <div class="ct-label">Peak viewers</div>
    <div class="ct-value" style="--ct-value-size:1.7rem">3,410</div>
    <div class="ct-delta is-up">▲ 12% vs last season</div>
    <p class="ct-detail">Optional context.</p>
  </div>
</div>
```

`.ct-card` is the one card surface. Add `.has-tick` for the corner tick,
`.is-raised` for the lighter tile-style surface, or `.is-muted` for inactive
entries. The delta's **text** carries the direction (`▲ 12%`, `▼ 3%`, `+4`).
**A fall is a plain `.ct-delta`** and a rise adds `.is-up`, which brightens it;
there is no `.is-down`, because the neutral default already is "down" and
colour never carries the meaning. Green is not used at all — the palette
reserves it for "system".

### Bar sparkline

```html
<figure class="ct-spark-wrap">
  <figcaption class="ct-label" id="viewers-cap">Viewers per stream</figcaption>
  <div class="ct-spark" role="img" aria-labelledby="viewers-cap" aria-describedby="viewers-data">
    <span class="ct-spark-bar" style="--v:.42"></span>
    <span class="ct-spark-bar is-empty" style="--v:0"></span>
    <span class="ct-spark-bar" style="--v:1"></span>
  </div>
  <div class="ct-spark-axis"><span>Jul</span><span>Sep</span></div>
  <p class="visually-hidden" id="viewers-data">Jul 420, Aug none, Sep 1000.</p>
</figure>
```

- Bar height is a unitless `--v` from 0 to 1, as a fraction of the chart's
  largest value (the largest bar is `1`). You normalise your own data, which
  means **two sparklines on a page are not comparable bar for bar** — each is
  scaled to its own maximum. Say the maximum in the caption if that matters.
  From JS, use `bar.style.setProperty('--v', n)`.
- The last bar is full accent, because it's read as "now". `.is-flat` dims
  every bar when there's no "now". `.is-empty` is a 2px stub and needs no
  `--v`. An empty last bar still reads as empty.
- The axis spreads its `<span>`s edge to edge. Two (first and last) is the
  usual form, and more are spaced evenly.
- `.visually-hidden` is the theme's screen-reader-only utility
  (`components.css`, bundled in `theme.css`).
- The bars carry nothing for assistive tech, so the chart needs `role="img"`
  and a text alternative.
- **CSP:** the inline `style` attribute needs `style-src-attr 'unsafe-inline'`.
  Under a strict policy, set `--v` through the CSSOM instead.

### Ranks and badges

```html
<div class="ct-badges">
  <span class="ct-badge ct-rank" data-rank="0">S</span>
  <span class="ct-badge ct-rank" data-rank="1">A</span>
  <span class="ct-badge ct-rank" data-rank="2">B</span>
  <span class="ct-badge ct-rank" data-rank="3">C</span>
  <span class="ct-badge ct-rank" data-rank="4">D</span>
  <span class="ct-badge ct-rank" data-rank="5">Archived</span>
</div>

<div class="ct-ranks-corrupted">
  <span class="ct-badge ct-rank" data-rank="0">Hot</span>
  <span class="ct-badge ct-rank" data-rank="5">Cold</span>
</div>
```

`.ct-rank` is a `.ct-badge` whose colour comes from its step, so it goes
wherever a badge goes — a `.ct-badges` row, a `.ct-row`, or a `<td>` in a
ranked table.

**The two maps.** The default is the familiar tier-list rainbow, step 0 to 5:
red, orange, yellow, green, blue, neutral grey. It is the one place this
package uses colours outside its palette, because a tier list that reads as a
tier list anywhere is worth more here than palette purity. Put
`.ct-ranks-corrupted` on any ancestor and the same six steps run hot to cold
through the theme instead: red, magenta, magenta2, violet, cyan, neutral. That
map is palette tokens throughout, so overriding `--accent` cannot move one of
its steps off the palette.

**Each step is two custom properties** — `--ct-rank-N` for the edge (border,
and the background at 15%) and `--ct-rank-N-ink` for the text. Override them
on any ancestor for a third map of your own:

```css
.my-grades {
  --ct-rank-0: var(--corrupted-purple);
  --ct-rank-0-ink: color-mix(in srgb, var(--corrupted-purple) 55%, var(--corrupted-white));
}
```

That mix is how the corrupted map derives every ink: it keeps the text light
enough to clear 4.5:1 against the step's own 15% background.

**There are exactly six steps.** `data-rank="6"` and anything else unknown
falls back to step 5's colours rather than failing visibly, so a scale with
more than six tiers has to map its tiers onto these six — in data, not by
adding a step.

### Meter, rows and inline values

```html
<div class="ct-meter" style="--v:.72" role="img" aria-label="72 percent"></div>

<div class="ct-rows" style="--ct-row-cols:4rem minmax(0, 1fr) 8rem 5rem">
  <div class="ct-row is-self">
    <span class="ct-badge ct-rank" data-rank="2">B</span>
    <span title="Full row label for truncated layouts">Full row label for truncated layouts</span>
    <div class="ct-meter" style="--v:.72;--ct-tone:var(--corrupted-purple)" role="img" aria-label="72 percent"></div>
    <span>72%</span>
  </div>
</div>

<span class="ct-kv">sync <strong>660</strong></span>
```

Rows ellipsise their second cell. When the text may truncate, put the full
value in `title`.

`.ct-rows` is presentational: it gives you ruled rows, not semantics. A ranked
ladder that a screen reader should be able to navigate is a `.ct-table`. If the
rows are a list rather than a table, say so — `<ul class="ct-rows">` with
`<li class="ct-row">` works as it stands, and nothing in the CSS depends on the
element being a `<div>`. The same is true of `.ct-grid` and `.ct-badges`.

At 560px and below a row reflows: the lead and the text share the first line, a
middle cell such as a meter takes a line of its own, and the trailing figure
goes to the end of the last line. The `--ct-row-cols` tracks apply above that width.

`.ct-delta` is shown inside a card because that is where it usually goes, but it
is a standalone line of type — it works next to a table, a sparkline or a
heading just as well.

### Chart and legend

```html
<figure class="ct-chart">
  <svg viewBox="0 0 320 120" role="img" aria-labelledby="chart-title">
    <title id="chart-title">Viewer trend</title>
    <polyline points="0,90 80,70 160,44 240,20 320,34" fill="none" stroke="currentColor" stroke-width="4"></polyline>
  </svg>
  <div class="ct-chart-cap">Caption below the chart.</div>
  <div class="ct-legend">
    <span class="ct-legend-item">Average viewers</span>
    <span class="ct-legend-item" style="--ct-tone:var(--corrupted-purple)">Raid nights</span>
  </div>
  <div class="ct-legend is-key">
    <span class="ct-legend-item"><span class="ct-label">S</span><span>Top tier.</span></span>
    <span class="ct-legend-item"><span class="ct-label">B</span><span>Solid performer.</span></span>
  </div>
</figure>
```

`--ct-tone` colours a legend swatch; it does **not** reach inside the `<svg>`.
Set each series' `stroke` or `fill` yourself and use the same value on its
legend item, so the two agree:

```html
<polyline stroke="var(--corrupted-purple)" …></polyline>
<span class="ct-legend-item" style="--ct-tone:var(--corrupted-purple)">Raid nights</span>
```

A single-series chart can leave the polyline on `currentColor`, which inherits
the frame's text colour — note that an un-toned legend swatch is `--accent`
instead, so give that series a colour on both if they need to agree. The `.ct-chart` frame styles any `<svg>` or `<canvas>`
to fill its width; what you draw inside it is yours.

### Award rows

```html
<div class="ct-awards">
  <div class="ct-award">
    <div class="ct-award-cat">Most chat messages</div>
    <div class="ct-award-winner">handle_here</div>
    <div class="ct-award-detail">One line on why.</div>
    <div class="ct-award-stat">2,981</div>
  </div>
</div>
```

The stat spans the right column, and moves under the detail at 560px and
below.

### Media, attribute strip and entity card

```html
<figure class="ct-media ct-media-wide"><img class="ct-media-img" src="…" alt="…"></figure>

<div class="ct-grid">
  <div class="ct-card has-tick ct-entity">
    <div class="ct-entity-head">
      <figure class="ct-media ct-avatar is-round" style="--ct-avatar-size:68px"><img class="ct-media-img" src="…" alt=""></figure>
      <div class="ct-entity-id">
        <div class="ct-label">Role</div>
        <h4 class="ct-card-title">Name</h4>
        <div class="ct-badges"><span class="ct-badge">Tag</span></div>
      </div>
    </div>
    <div class="ct-attrs">
      <div class="ct-attr">
        <div class="ct-attr-l">Label</div>
        <img class="ct-attr-icon" src="…" alt="">
        <div class="ct-attr-v">Value</div>
      </div>
    </div>
    <p class="ct-p">Any blocks.</p>
  </div>
</div>
```

- `.ct-avatar` is a fixed square that never shrinks, so a long
  title wraps beside it instead of squeezing it. That includes unbroken
  handles and IDs: titles wrap anywhere. `.ct-media-wide` fills its column.
- Use `.ct-media` for images inside cards and grids. Use `.ct-figure` for an
  article image with a caption that breaks out of the text measure.
- `alt=""` is right when the name or value sits next to the image, as in the
  entity head and the attribute strip. Otherwise, describe the image.
- The entity card's arrangement is fixed on purpose, so two authors writing
  the same card get the same card. Without `.ct-entity`, a `.ct-card` stacks
  whatever it's given.
- `.ct-attr-icon` is optional. It's a plain URL that the calling page
  resolves, so the block knows nothing about what the values mean.

### Gallery

```html
<div class="ct-gallery" style="--ct-thumb-min:140px">
  <a href="full-size-1.jpg"><img src="thumb-1.jpg" alt="Description"></a>
  <a href="full-size-2.jpg"><img src="thumb-2.jpg" alt="Description"></a>
</div>
```

Gallery thumbnails link to their full-size images. The theme does not include
a lightbox.

### Post index and post chrome

`.ct-post-nav` and `.ct-post-foot` go inside `.ct-article`, after `.ct-body`;
the nav may also be repeated before it. `.ct-post-list` is an index page's
content, so it sits inside `.ct-body` like any other block.

The nav's links are in reading order — back to the index, then the previous
post, then the next — and the order is yours to change; nothing in the CSS
depends on it. `.ct-post-title` is shown as `<h3>` because an index usually has
an `<h2>` above the list; use whatever level keeps the page's outline in order.

```html
<nav class="ct-post-nav" aria-label="Post navigation">
  <a href="/posts/">Back to index</a>
  <a href="/posts/previous/">Previous</a>
  <a href="/posts/next/">Next</a>
</nav>

<div class="ct-post-list">
  <a class="ct-card ct-post-card" href="/posts/season-3/">
    <time class="ct-post-date" datetime="2026-09-24">2026.09.24</time>
    <h3 class="ct-post-title">Signal Decay, Season 3</h3>
    <p class="ct-post-excerpt">Recap, awards and ranked segments.</p>
  </a>
</div>

<footer class="ct-post-foot">
  <span class="ct-byline">Filed by the archive bot.</span>
</footer>
```

### Accessibility, in one place

Each example below carries these inline; this is the summary.

| Element | What the markup must carry |
|---|---|
| `.ct-kicker-dot`, `.ct-section-n`, `.ct-slash`, `.ct-callout-icon` | `aria-hidden="true"` — they are decoration, and are announced as noise otherwise |
| `.ct-divider` | `aria-hidden="true"` on the element: its label is drawn from `data-label` by CSS, and a real heading follows it |
| `.ct-table-scroll` | `tabindex="0"`, `role="region"` and an `aria-label`, so the sideways scroll is reachable by keyboard |
| `.ct-spark`, `.ct-meter` | `role="img"` and a text alternative — the bars carry nothing for assistive tech. A `.ct-meter` that reports a number can instead be `role="progressbar"` with `aria-valuenow`/`aria-valuemin`/`aria-valuemax` |
| `.ct-row` with ellipsised text | the full value in `title` on the cell that truncates |
| dates | `<time datetime="YYYY-MM-DD">` |
| images | `alt`; empty `alt=""` for a decorative portrait beside a name that is already text |
| `.ct-rank` | the step in the text (`S`, `B`, `Rank 2`), never colour alone |
| `.ct-delta` | the direction in the text (`▲`, `▼`, `+`, `−`), never colour alone |

Nothing here needs a `role` or label on `.ct-callout` itself: it is a styled
block, and its title carries the meaning.

### Label contrast

**Use `--text-secondary` for small text in these blocks, never `--text-muted`.**
That covers card labels, the sparkline caption and axis, figcaptions, the
kicker and quote attribution — and it is what the shipped classes already do,
so this only matters if you are writing your own rules alongside them.

The measurement, on `--surface-elevated`, the *lightest* surface these blocks
sit on and so the worst case for light text:

| Token | Pair | Ratio |
|---|---|---|
| `--text-secondary` | `#b8afc8` on `#1a1a24` | 8.2:1, used |
| `--text-muted` | `#7a7085` on `#1a1a24` | 3.7:1, below AA for small text, so not used |

### Migrating from a hand-copied version

Compare your article markup with the [editorial example](../examples/editorial.html).
Load the theme first and keep site overrides in a separate stylesheet. Remove
duplicate rules one block at a time, checking narrow screens and keyboard focus.

---

## Navigation

### Navbar (Desktop)

```html
<nav class="navbar">
  <div class="navbar-content">
    <a href="/" class="navbar-logo">
      <i class="fas fa-palette"></i> Corrupted Theme
    </a>
    <ul class="navbar-links">
      <li><a href="#glass" class="active"><i class="fas fa-cube"></i> Glass</a></li>
      <li><a href="#components"><i class="fas fa-shapes"></i> Components</a></li>
      <li><a href="#navigation"><i class="fas fa-bars"></i> Navigation</a></li>
    </ul>
  </div>
</nav>
```

### Navbar with Submenu

```html
<ul class="navbar-links">
  <li><a href="#home">Home</a></li>
  <li class="has-submenu">
    <a href="#products">
      <i class="fas fa-folder"></i> Products
      <i class="fas fa-chevron-down"></i>
    </a>
    <div class="submenu">
      <a href="#item-1"><i class="fas fa-box"></i> Product 1</a>
      <a href="#item-2"><i class="fas fa-box"></i> Product 2</a>
      <a href="#item-3"><i class="fas fa-box"></i> Product 3</a>
    </div>
  </li>
  <li><a href="#about">About</a></li>
</ul>
```

### Mobile Navbar Toggle

```html
<button class="navbar-toggle" onclick="toggleNavbar(this)">
  <span class="icon">
    <span></span>
    <span></span>
    <span></span>
  </span>
</button>

<ul class="navbar-links">
  <!-- links -->
</ul>
```

```html
<script>
function toggleNavbar(button) {
  const menu = document.querySelector('.navbar-links');
  menu.classList.toggle('active');
  button.classList.toggle('active');
}
</script>
```

### Pagination

```html
<nav class="pagination">
  <ul class="page-item">
    <a href="#" class="page-link"><i class="fas fa-chevron-left"></i></a>
  </ul>
  <ul class="page-item">
    <a href="#" class="page-link">1</a>
  </ul>
  <ul class="page-item active">
    <a href="#" class="page-link">2</a>
  </ul>
  <ul class="page-item">
    <a href="#" class="page-link"><i class="fas fa-chevron-right"></i></a>
  </ul>
</nav>
```

### Breadcrumbs

```html
<nav class="breadcrumb">
  <div class="breadcrumb-item">
    <a href="#">Home</a>
  </div>
  <div class="breadcrumb-item">
    <a href="#">Category</a>
  </div>
  <div class="breadcrumb-item active">
    Current Page
  </div>
</nav>
```

---

## API Documentation

Complete API documentation components for building readable API docs.

### API Endpoint

```html
<div class="api-endpoint">
  <div style="display: flex; align-items: center; margin-bottom: 1rem;">
    <span class="api-method get">GET</span>
    <code class="api-path">/api/v1/units</code>
  </div>
  <p class="api-description">
    Retrieve a list of all available units.
  </p>

  <div class="api-params">
    <h4 style="color: var(--accent);">Query Parameters</h4>
    <div class="api-param">
      <span class="api-param-name">element</span>
      <span class="api-param-type">string</span>
      <span class="api-param-required">optional</span>
      <p class="api-param-description">Filter by element type</p>
    </div>
  </div>

  <div class="api-response">
    <div class="api-response-title">Response (200 OK)</div>
    <pre class="api-response-code">{
  "data": [...]
}</pre>
  </div>
</div>
```

**API Method Badges:**
- `.api-method.get` - GET requests (blue)
- `.api-method.post` - POST requests (green)
- `.api-method.put` - PUT requests (yellow)
- `.api-method.delete` - DELETE requests (red)
- `.api-method.patch` - PATCH requests (purple)

---

## Nikke Components

Game-specific components for Nikke applications.

### Element Badges

```html
<span class="element-badge element-water">Water</span>
<span class="element-badge element-wind">Wind</span>
<span class="element-badge element-iron">Iron</span>
<span class="element-badge element-electric">Electric</span>
<span class="element-badge element-fire">Fire</span>

<!-- Solid variant -->
<span class="element-badge solid element-fire">Fire</span>

<!-- Outline variant -->
<span class="element-badge outline element-water">Water</span>
```

### Element Pills

```html
<div class="element-pills">
  <button class="element-pill water">Water</button>
  <button class="element-pill wind active">Wind</button>
  <button class="element-pill iron">Iron</button>
  <button class="element-pill electric">Electric</button>
  <button class="element-pill fire">Fire</button>
</div>
```

### Team Position Cards

```html
<div class="team-position-cards">
  <div class="position-card filled">
    <div class="position-header">
      <span class="position-number">1</span>
      <span class="position-label">Front Left</span>
    </div>
    <div class="position-content">
      <div class="unit-display">
        <div class="unit-name">Scarlet Priest Abe</div>
      </div>
      <button class="remove-unit" aria-label="Remove unit">×</button>
    </div>
  </div>
  <!-- Repeat for positions 2-5 -->
</div>
```

**States:**
- `.position-card` - Empty slot
- `.position-card.filled` - Unit assigned
- `.position-card.selected` - Currently selected

### Unit Selection

```html
<div class="available-units">
  <button class="unit-btn">Scarlet Priest Abe</button>
  <button class="unit-btn selected">Soldier A Rapi</button>
  <button class="unit-btn" disabled>Disabled Unit</button>
</div>
```

---

## Background & Images

### Background Image with Overlay

```html
<div class="bg-image" style="background-image: url('image.jpg'); min-height: 400px;">
  <div class="glass-card" style="padding: 2rem;">
    <h3>Content Over Image</h3>
    <p>This content is displayed over a background image with automatic overlay.</p>
  </div>
</div>
```

### Background Overlay Utilities

```html
<!-- Light overlay -->
<div class="bg-overlay bg-overlay-light" style="background-image: url('image.jpg');">
  <h3>Content with light overlay</h3>
</div>

<!-- Dark overlay -->
<div class="bg-overlay bg-overlay-dark" style="background-image: url('image.jpg');">
  <h3>Content with dark overlay</h3>
</div>
```

---

## Component Combinations

### Complete Form Example

```html
<div class="glass-card" style="padding: 2rem;">
  <h2>Contact Form</h2>
  <form>
    <label for="name">Name</label>
    <input type="text" id="name" class="glass-input" required>

    <label for="email">Email</label>
    <input type="email" id="email" class="glass-input" required>

    <label for="message">Message</label>
    <textarea id="message" class="glass-input" rows="4"></textarea>

    <button type="submit" class="glass-button">Submit</button>
  </form>
</div>
```

### Dashboard Card Example

```html
<div class="card">
  <div class="flex-between mb-md">
    <h3>Statistics</h3>
    <span class="badge success">Active</span>
  </div>
  <div class="progress">
    <div class="progress-bar" style="width: 75%;">75%</div>
  </div>
  <div class="flex-between mt-md">
    <span class="text-secondary">Progress</span>
    <button class="btn sm">View Details</button>
  </div>
</div>
```

### API Documentation Page

```html
<div class="api-endpoint">
  <div style="display: flex; align-items: center;">
    <span class="api-method get">GET</span>
    <code class="api-path">/api/v1/endpoint</code>
  </div>
  <p class="api-description">Endpoint description</p>
  <!-- Parameters and response -->
</div>
```

---

## Responsive Design

All components are fully responsive and adapt to different screen sizes:

- **Desktop (1024px+)**: Full layout with all features
- **Tablet (768px-1023px)**: Adjusted spacing and grid columns
- **Mobile (<768px)**: Stacked layouts, simplified navigation

---

## Browser Support

- Chrome/Edge 76+
- Firefox 55+
- Safari 9+
- Mobile browsers (iOS 13+, Android 10+)

**Note:** CSS Variables and `backdrop-filter` require modern browser support. Older browsers will see graceful fallbacks.

---

## Accessibility

All components follow accessibility best practices:

- Semantic HTML elements
- ARIA labels where needed
- Keyboard navigation support
- Focus indicators
- WCAG AA color contrast ratios
- Reduced motion support

---

## Customization

All components use CSS variables for easy customization. See `src/css/variables.css` for the complete variable list.

```css
:root {
  --accent: #your-color;
  --glass: rgba(20, 12, 40, 0.7);
  --text: #your-text-color;
}
```

---

## Extension Components

Production-tested components from whykusanagi.xyz for galleries, social links, countdowns, and more. Import via `extensions.css` (included in `theme.css`) or individually.

### Gallery System

Importing the gallery module enhances `.gallery-container` automatically. For
explicit setup, add `data-ct-gallery-manual` to the container before importing.
Each [independent gallery](../examples/basic/multi-gallery.html) can select a
filter bar or its buttons. Use `filterBarSelector: null` for no filters.
Automatic setup looks for a preceding filter bar. A single gallery can also
use page-wide filter buttons. Call `gallery.refresh()` after adding cards and
`gallery.destroy()` on teardown. Reinitializing a root replaces its listeners.

**Filter Bar:**
```html
<div class="filter-bar" id="my-filters">
  <button class="filter-btn active" data-filter="all">All</button>
  <button class="filter-btn" data-filter="photos">Photos</button>
  <button class="filter-btn" data-filter="art">Art</button>
</div>
```

**Gallery Container:**
```html
<div class="gallery-container" id="my-gallery" data-ct-gallery-manual>
  <div class="gallery-item" data-tags="photos">
    <img src="image.jpg" alt="Description">
    <div class="gallery-caption">
      <div class="title">Image Title</div>
      <div class="meta">Category • Date</div>
    </div>
  </div>
</div>
```

**Variants:**
- `.gallery-container.compact` - Smaller grid items (200px min)
- `.gallery-container.large` - Larger grid items (350px min)
- `.gallery-item.square` - 1:1 aspect ratio
- `.gallery-item.portrait` - 3:4 aspect ratio
- `.gallery-item.landscape` - 16:9 aspect ratio
- `.filter-bar.left` - Left-aligned filters
- `.filter-bar.right` - Right-aligned filters

**JavaScript Integration:**
```javascript
import { initGallery } from '@whykusanagi/corrupted-theme/gallery';

const gallery = initGallery('#my-gallery', {
  filterBarSelector: '#my-filters',
  enableLightbox: true,
  enableNsfw: true,
  filterAnimation: true,
  onFilter: (filter) => console.log('Filtered:', filter)
});

// Manual filter
gallery.filter('photos');
```

---

### Lightbox

Fullscreen image viewer with keyboard navigation and touch gestures.

```html
<!-- Lightbox is auto-created by gallery.js -->
<!-- Manual creation (if needed): -->
<div class="lightbox" id="my-lightbox">
  <button class="lightbox-close">&times;</button>
  <button class="lightbox-prev"><i class="fas fa-chevron-left"></i></button>
  <img class="lightbox-image" src="" alt="">
  <button class="lightbox-next"><i class="fas fa-chevron-right"></i></button>
  <div class="lightbox-caption"></div>
  <div class="lightbox-counter"></div>
</div>
```

**Features:**
- Keyboard navigation (Arrow keys, Escape)
- Touch swipe gestures on mobile
- Click outside to close
- Image counter display
- Automatic caption display

**JavaScript API:**
```javascript
const gallery = initGallery('#gallery');

// Open specific image
gallery.openLightbox(0);

// Close lightbox
gallery.closeLightbox();
```

---

### NSFW Content Blur

Try the [warning gallery](../examples/nsfw-blur.html). Click, press
Enter or press Space once to reveal an image and again to open the lightbox.
Previous and Next skip covered images. The browser downloads the image before
reveal. Blur is a visual warning and provides no access control.

```html
<div class="gallery-container" id="warning-gallery" data-ct-gallery-manual>
  <div class="gallery-item nsfw-content" data-warning="Sensitive · Reveal">
    <img src="image.jpg" alt="Mountain landscape">
  </div>
</div>
```

```js
import { initGallery } from '@whykusanagi/corrupted-theme/gallery';

const gallery = initGallery('#warning-gallery', {
  enableNsfw: true, filterBarSelector: null, nsfwWarning: 'Click to view'
});
const card = document.querySelector('#warning-gallery .nsfw-content');
// In your own controls, call gallery.revealNsfw(card) or gallery.hideNsfw(card).
```

`data-warning` overrides `nsfwWarning` per item. The gallery adds `.revealed` and
calls `onNsfwReveal(element)` once per reveal. Hiding the card closes its viewer.
Use [NsfwReveal](#nsfwreveal) for a single target outside a gallery.

---

### Social Links List

Link-in-bio style layout for social profiles.

```html
<div class="social-links-container">
  <img src="avatar.jpg" alt="Profile" class="profile-avatar">
  <h1 class="profile-name">@username</h1>
  <p class="profile-bio">Your bio text here.</p>

  <div class="link-list">
    <!-- Platform-specific hover colors -->
    <a href="#" class="link-item twitter">
      <i class="fab fa-twitter"></i> Twitter
    </a>
    <a href="#" class="link-item instagram">
      <i class="fab fa-instagram"></i> Instagram
    </a>
    <a href="#" class="link-item youtube">
      <i class="fab fa-youtube"></i> YouTube
    </a>
    <a href="#" class="link-item github">
      <i class="fab fa-github"></i> GitHub
    </a>
    <a href="#" class="link-item discord">
      <i class="fab fa-discord"></i> Discord
    </a>
    <a href="#" class="link-item twitch">
      <i class="fab fa-twitch"></i> Twitch
    </a>
    <!-- Default accent color -->
    <a href="#" class="link-item">
      <i class="fas fa-globe"></i> Website
    </a>
  </div>
</div>
```

**Avatar Sizes:**
- `.profile-avatar.sm` - 100px diameter
- `.profile-avatar` - 140px diameter (default)
- `.profile-avatar.lg` - 180px diameter

**Platform Classes:**
Each platform class applies branded hover colors:
- `.twitter` - Twitter blue
- `.instagram` - Instagram gradient
- `.youtube` - YouTube red
- `.github` - GitHub dark
- `.discord` - Discord purple
- `.twitch` - Twitch purple

---

### Countdown Widget

Event countdown with configurable shapes and animations.

**HTML Container:**
```html
<div id="countdown-widget"></div>
```

**JavaScript Initialization:**
```javascript
import { initCountdown } from '@whykusanagi/corrupted-theme/countdown';

// Inline configuration
initCountdown({
  config: {
    title: 'Product Launch',
    eventDate: new Date(new Date().getFullYear() + 1, 0, 1).toISOString(),
    completedMessage: 'Now Available!',
    character: {
      image: 'character.png',
      rotation: 0,
      background: {
        type: 'diamond',
        color: 'radial-gradient(circle, rgba(54, 83, 161, 0.6), rgba(217, 79, 144, 0.6))',
        borderColor: '#4c2967'
      },
      overlay: {
        image: 'overlay.png',
        position: 'behind',
        animation: 'float'
      }
    },
    popup: {
      message: 'Pre-order now!',
      frequency: 15000,
      duration: 5000
    }
  }
});
```

Try the [shape selector](../examples/countdown.html) for a
live configuration. For JSON, replace the inline call with
`initCountdown({ event: 'new-year' })` and serve `data/countdown/new-year.json`
relative to your page. A bare `initCountdown()` reads `?event=new-year`.
URL parameters `title` and `date` override the corresponding fields. Popup
messages take plain text. `popup.colors` controls the popup alone. Initializing
another countdown replaces the current one. Call `destroyCountdown()` on teardown.

**Shape Types:**
- `diamond` - Rotated square (default)
- `circle` - Round container
- `heart` - Heart shape
- `star` - 5-point star
- `hexagon` - 6-sided polygon
- `octagon` - 8-sided polygon

**Configuration Schema:**
```javascript
{
  title: string,              // Display title
  eventDate: string,          // ISO 8601 date
  completedMessage: string,   // Message when countdown ends
  character: {
    image: string,            // Image URL
    rotation: number,         // Degrees (0-360)
    objectPosition: string,   // CSS object-position
    background: {
      type: string,           // Shape type
      color: string,          // CSS background
      borderColor: string     // Hex color
    },
    overlay: {
      image: string,          // Overlay image URL
      position: 'behind'|'front',
      animation: 'float'|null,
      rotation: number
    }
  },
  popup: {
    message: string,          // Plain text
    frequency: number,        // Ms between popups
    duration: number,         // Ms popup visible
    colors: {
      bg: string,
      border: string,
      text: string
    }
  }
}
```

**CSS Classes:**
- `.countdown-container` - Main wrapper (600×600px)
- `.shape-container` - Shape wrapper (375×375px)
- `.shape-container.diamond|circle|heart|star|hexagon|octagon`
- `.countdown-box` - Timer display
- `.countdown-popup` - Popup message
- `.countdown-character` - Character image
- `.countdown-overlay-wrapper` - Overlay container

---

## JavaScript Corruption Components

Full API reference for all JavaScript corruption modules. All canvas-based components (CorruptedParticles, CorruptedVortex) auto-start on construction and use `ResizeObserver` + `IntersectionObserver` for responsive sizing and visibility-based lifecycle.

### CorruptedText

Multi-language glitch animation that cycles through character variants with corruption effects.

**Source:** `src/lib/corrupted-text.js`
**Demo:** `examples/basic/corrupted-text.html`
**Import:** `@whykusanagi/corrupted-theme/corrupted-text`

```js
const ct = new CorruptedText(element, options);
```

**Constructor Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number | `3000` | Total animation duration (ms) |
| `cycleDelay` | number | `100` | Delay between character corruption steps (ms) |
| `startDelay` | number | `0` | Initial delay before animation starts (ms) |
| `loop` | boolean | `true` | Loop animation or settle on final text |
| `finalText` | string\|null | `null` | Text to settle on when not looping (null = english variant) |

**Data Attributes** (read from element):

| Attribute | Description |
|-----------|-------------|
| `data-english` | English text (defaults to `element.textContent`) |
| `data-romaji` | Romaji (romanized Japanese) |
| `data-hiragana` | Hiragana text |
| `data-katakana` | Katakana text |
| `data-kanji` | Kanji text |

**Methods:**

| Method | Description |
|--------|-------------|
| `start()` | Begin animation (no-op if already running) |
| `stop()` | Pause animation and clear all timers |
| `animate()` | Cycle to next text variant with corruption effect |
| `corruptToText(targetText, callback)` | Corrupt display to target text over 20 steps |
| `restart()` | Reset to first variant and restart animation |
| `settle(finalText)` | Stop and settle to final text with corruption transition |
| `destroy()` | Cleanup and remove element reference |

**Auto-Initialization:**

```js
import { initCorruptedText } from '@whykusanagi/corrupted-theme/corrupted-text';
initCorruptedText(); // inits all .corrupted-multilang elements
```

Also auto-called on `DOMContentLoaded`.

---

### CorruptedParticles

Canvas 2D floating Japanese phrase background with three depth layers, mouse interaction, and connection lines.

**Source:** `src/lib/corrupted-particles.js`
**Demo:** `examples/advanced/particles-bg.html`
**Import:** `@whykusanagi/corrupted-theme/corrupted-particles`

```js
const particles = new CorruptedParticles(canvas, options);
```

**Constructor Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `count` | number | `60` | Number of particles to render |
| `speed` | number | `1.0` | Global speed multiplier for particle movement |
| `lineDistance` | number | `150` | Max distance between particles for connection lines (px) |
| `nsfw` | boolean | `false` | Enable 18+ phrase mode |

> **Deprecated option:** `includeLewd` is a deprecated alias for `nsfw`. It is forwarded automatically with a one-time console warning. Use `nsfw: true` instead.

**Methods:**

| Method | Description |
|--------|-------------|
| `init()` | Initialize animation system, event listeners, observers (called automatically) |
| `start()` | Begin animation loop via `requestAnimationFrame` |
| `stop()` | Pause animation (preserves state) |
| `destroy()` | Full teardown: remove listeners, clear particles, disconnect observers |

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| `canvas` | HTMLCanvasElement | Reference to canvas element |
| `ctx` | CanvasRenderingContext2D | Canvas rendering context |
| `particles` | Array | Currently active particle objects |
| `mouse` | Object | `{x, y}` cursor position (updated on mousemove) |

**Behaviors:**
- Hover: particles repel from cursor
- Click: burst of 6 particles at click location
- Three depth layers with different speeds and opacity
- Auto-starts/stops based on viewport intersection
- Adjusts particle count for mobile viewports

---

### CorruptedVortex

WebGL1 raymarched black hole accretion disk shader with corona and depth-driven color cycling.

**Source:** `src/lib/corrupted-vortex.js`
**Demo:** `examples/advanced/glsl-vortex.html`
**Import:** `@whykusanagi/corrupted-theme/corrupted-vortex`

```js
const vortex = new CorruptedVortex(canvas, options);
```

**Constructor Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `speed` | number | `1.0` | Animation speed multiplier |
| `intensity` | number | `1.0` | Brightness/glow intensity multiplier |
| `rotationRate` | number | `1.0` | Rotation speed of vortex spiral |
| `hue` | number\|null | `null` | `null` = quasar mode (depth-driven yellow→magenta), `0-1` = fixed hue |

**Methods:**

| Method | Description |
|--------|-------------|
| `init()` | Initialize WebGL context, compile shaders, set up buffer (called automatically) |
| `start()` | Begin render loop (throttled to ~30fps) |
| `stop()` | Pause rendering |
| `destroy()` | Delete GL program/buffer, disconnect observers |

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| `canvas` | HTMLCanvasElement | Reference to canvas element |
| `gl` | WebGLRenderingContext\|null | WebGL context (null if unsupported) |
| `program` | WebGLProgram | Compiled shader program |
| `options` | Object | Configuration (can be modified at runtime) |

**Notes:**
- Renders at half-resolution for GPU efficiency
- DPR capped at 2.0
- Falls back gracefully if WebGL unavailable

---

### Character Corruption

Auto-corruption module for replacing English characters with Japanese characters at configurable intensity levels.

**Source:** `src/lib/character-corruption.js`
**Import:** `@whykusanagi/corrupted-theme/character-corruption`

**Intensity Constants:**

| Constant | Value | Use Case |
|----------|-------|----------|
| `INTENSITY.NONE` | `0.0` | No corruption |
| `INTENSITY.MINIMAL` | `0.15` | Subtle effect |
| `INTENSITY.LOW` | `0.25` | Section headers |
| `INTENSITY.MEDIUM` | `0.35` | Dashboards (recommended) |
| `INTENSITY.HIGH` | `0.45` | Maximum readable |
| `INTENSITY.MAX_READABLE` | `0.45` | Alias for HIGH |

**Functions:**

| Function | Description |
|----------|-------------|
| `corruptTextJapanese(text, intensity?)` | Replace English chars with Japanese (50% Katakana, 25% Kanji, 15% Keep+Insert, 10% Hiragana). Default intensity: `0.3` |
| `corruptTextSemantic(text, context?, intensity?)` | Context-aware corruption (currently falls back to `corruptTextJapanese`) |
| `initAutoCorruption()` | Init all `.auto-corrupt` elements. Reads `data-text`, `data-intensity`, `data-interval`. Auto-called on `DOMContentLoaded` |
| `stopAutoCorruption(element)` | Stop re-corruption interval for a specific element |
| `restartAutoCorruption(element)` | Stop and restart corruption cycle for element |
| `destroyAllAutoCorruption()` | Stop all active corruption intervals |
| `createCorruptedElement(text, options?)` | Create new element with auto-corruption. Options: `intensity`, `interval`, `className`, `tag` |
| `getRandomPhrase(category, subcategory?)` | Random phrase from library. Categories: `loading`, `processing`, `analyzing`, `corrupting`, `watching`, `void`. Personality subcategories: `english`, `japanese`, `romaji` |

**Exported Objects:**

| Object | Description |
|--------|-------------|
| `CORRUPTION_PHRASES` | Technical UI phrases grouped by category |
| `PERSONALITY_PHRASES` | Personality/demon phrases in English, Japanese, Romaji |

---

### Corruption Loading Screen

Full-screen cinematic loading curtain with dramatic corruption animation.

**Source:** `src/lib/corruption-loading.js`

Importing `@whykusanagi/corrupted-theme/corruption-loading` in a browser
plays the intro once per 72 hours. Set `data-no-corruption-loading` on
`<html>` before the module loads for a [manual preview](../examples/text-effects.html#play-intro).

```js
import { showCorruptionLoading, cancelLoading, resetLoadingTimer }
  from '@whykusanagi/corrupted-theme/corruption-loading';

document.querySelector('#play-intro').onclick = () => showCorruptionLoading({ force: true });
document.querySelector('#reset-intro').onclick = resetLoadingTimer;
```

`duration` is in milliseconds (default 8000). `checkInterval` sets the waiting
period in hours for a manual call. `force: true` bypasses that check.
`cancelLoading()` removes the active intro. `resetLoadingTimer()` clears the
saved playback time for this origin, leaving other site storage intact.

---

## Related Documentation

- [README.md](../README.md) - Main documentation and quick start guide
- [Variables Reference](#customization) - CSS variables for customization (see Customization section above)
- [Nikke Components](#nikke-components) - Game-specific components (see section above)

---

## CorruptionCharsets

**Module:** `@whykusanagi/corrupted-theme/corruption-charsets`
**Source:** `src/core/corruption-charsets.js`
**Type:** Static registry (plain object with getters)
**Since:** 0.2.0

Named registry over the canonical `src/data/charsets.json`. All getters read through to that JSON so updates to the data file are reflected automatically. Provides five named sets plus four computed convenience sets.

```js
import { CorruptionCharsets } from '@whykusanagi/corrupted-theme/corruption-charsets';

// Named sets (maps directly to charsets.json)
CorruptionCharsets.katakana;  // Full-width Katakana glyphs (primary corruption)
CorruptionCharsets.hiragana;  // Hiragana glyphs (softer corruption)
CorruptionCharsets.kanji;     // Kanji set (deep/heavy corruption, 0.2.0+)
CorruptionCharsets.symbols;   // Decorative symbols
CorruptionCharsets.blocks;    // Block-drawing characters (█▓▒░ etc.)

// Computed convenience sets
CorruptionCharsets.standard;  // katakana + symbols  (matrix-style glitch)
CorruptionCharsets.soft;      // hiragana            (gentle / intimate degradation)
CorruptionCharsets.intense;   // kanji + blocks      (heavy data-loss look)
CorruptionCharsets.all;       // union of every set
```

**Available sets:** `katakana`, `hiragana`, `kanji`, `symbols`, `blocks`, `standard`, `soft`, `intense`, `all`.

All getters return a `string` — index directly with `Math.random()` or pass as `charset` to `DecryptReveal` / animation block options.

---

## TypingAnimation

**Module:** `@whykusanagi/corrupted-theme/typing-animation`
**Source:** `src/core/typing-animation.js`
**Since:** 0.1.x (export added in 0.2.0)

Streaming / typed reveal. The string **grows over time**, character-by-character, with a continuous phrase-buffer flicker visible to the right of the revealed text (the "neural network decoding" effect). Settles on the final character once typed.

The cursor advances independently of the flicker timer, so the changing character buffer stays visible while typing.

**Distinct from DecryptReveal and PhraseCycle:**
- **TypingAnimation** = streaming/typed reveal — string length GROWS over time
- **DecryptReveal** = fixed-length decryption — string is at final length but scrambled, resolves left-to-right
- **PhraseCycle** = discrete phrase cycling — entire element text replaced each tick

Pulls phrase content from canonical `src/data/phrases.json` (SFW/NSFW × Japanese/Romaji/English × 6 context pools). Symbol and block characters from `src/data/charsets.json`.

```js
import { TypingAnimation } from '@whykusanagi/corrupted-theme/typing-animation';

// SFW (default)
const typing = new TypingAnimation(element, {
  duration: 2000,         // 2s total, regardless of text length
  bufferEnabled: true,    // continuous flicker to the right of typed text
  loop: true,
  loopDelay: 1500,
});
typing.start('Neural corruption detected...');

// NSFW (explicit opt-in)
const lewd = new TypingAnimation(element, { nsfw: true });
lewd.start('Pleasure protocols loading...');

typing.stop();         // pause; current visual preserved
typing.restart();      // restart with same content
typing.settle('READY'); // stop and write final text immediately
typing.destroy();      // full teardown; instance not reusable
```

**Constructor Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number\|null | `null` | Total ms for one typing pass. When set, char interval = `max(33, duration/length)`. Takes priority over `typingSpeed` |
| `typingSpeed` | number | `12` | Chars/sec; used only when `duration` is null |
| `bufferEnabled` | boolean | `true` | Show always-on phrase-buffer to the right of typed text |
| `bufferFlickerSpeed` | number | `100` | ms between buffer phrase swaps (independent of char-advance) |
| `loop` | boolean | `false` | Auto-restart after `loopDelay` ms |
| `loopDelay` | number | `1500` | ms between loops when `loop: true` |
| `nsfw` | boolean | `false` | Use NSFW phrase pools for buffer (18+ content) |
| `glitchChance` | number | — | **Deprecated**: pre-1.0 probabilistic glitch; now a no-op (one-time `console.warn`) |

**Methods:**

| Method | Description |
|--------|-------------|
| `start(content)` | Begin typing `content` (string). Resets state if already running |
| `stop()` | Pause animation; current visual preserved |
| `restart()` | Stop and start with the most recent content |
| `settle(finalText)` | Stop and write `finalText` immediately (skip remaining type-out) |
| `destroy()` | Full teardown — clears timers, releases element reference. Instance not reusable |

**Static accessors** (read from canonical JSON, returned as frozen arrays):

- `TypingAnimation.SFW_JAPANESE`, `NSFW_JAPANESE`
- `TypingAnimation.SFW_ROMAJI`, `NSFW_ROMAJI`
- `TypingAnimation.SFW_ENGLISH`, `NSFW_ENGLISH`
- `TypingAnimation.SYMBOLS`, `BLOCKS`

These are the same pools used internally; exposed for callers who want to build custom buffer behaviors.

**Related:** see [DecryptReveal](#decryptreveal) and [PhraseCycle](#phrasecycle) for the other two text-reveal patterns.

---

## DecryptReveal

**Module:** `@whykusanagi/corrupted-theme/decrypt-reveal`
**Source:** `src/core/decrypt-reveal.js`
**Since:** 0.2.0

Fixed-length decryption animation. The target string is shown at its final length from frame 1, scrambled with random characters from a charset, and progressively resolves left-to-right to the target text (chaos → order).

**Distinct from TypingAnimation:** TypingAnimation grows the string over time (streaming/typed reveal with a phrase-buffer flicker in the not-yet-revealed tail). DecryptReveal keeps the string at final length and scrambles unrevealed positions. Use DecryptReveal for code reveals, passwords, and terminal boot sequences.

Tracks every active timer via `TimerRegistry` so a single `stop()` / `destroy()` call cleans up everything. Auto-stops when `document.hidden` becomes `true` (Visibility API).

```js
import {
  DecryptReveal,
  decodeText,
} from '@whykusanagi/corrupted-theme/decrypt-reveal';

const dr = new DecryptReveal({ charset: CorruptionCharsets.standard });

// Fixed-length decrypt — text shown scrambled at full length, resolves left-to-right
const id1 = dr.decode(el, 'SYSTEM READY', { duration: 2000 });

// Override charset per-call
const id2 = dr.decode(el, 'アクセス許可', { duration: 3000, charset: CorruptionCharsets.kanji });

dr.cleanup(id1);  // cancel one animation early
dr.stop();        // cancel all animations (Visibility API auto-calls this)
dr.start();       // resume hook (intentional no-op — re-queue animations explicitly)
dr.destroy();     // full teardown; instance not reusable after this
```

**Constructor Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `charset` | string | `CorruptionCharsets.standard` | Default charset for decode operations; overridable per call |

**Methods:**

| Method | Returns | Description |
|--------|---------|-------------|
| `decode(element, content, opts?)` | `number` | Start decryption animation. `opts`: `duration` (ms), `charset` |
| `cleanup(id)` | `void` | Cancel one animation by its return ID |
| `stop()` | `void` | Cancel all active animations; element text preserved as-is |
| `start()` | `void` | No-op resume hook; re-queue animations explicitly |
| `destroy()` | `void` | stop() + remove Visibility listener + mark destroyed |
| `getActiveCount()` | `number` | Number of tracked animations (may include finished ones not yet auto-removed) |
| `isAnimating(id)` | `boolean` | Whether animation `id` is still running |
| `cleanupAll()` | `void` | **Deprecated** — alias for `stop()`. |

**Standalone one-shot export** (no manager instance needed — returns a cleanup `Function`):

| Export | Signature |
|--------|-----------|
| `decodeText` | `(element, finalText, opts?) → Function` |

---

## PhraseCycle

**Module:** `@whykusanagi/corrupted-theme/phrase-cycle`
**Source:** `src/lib/phrase-cycle.js`
**Since:** 0.2.0

Discrete phrase-state cycling. Replaces the entire element's text with each phrase in sequence at a fixed interval, then settles on `finalText`. Optional `loop: true` cycles forever without settling.

**3-way conceptual distinction:**
- **TypingAnimation** (`src/lib/typing-animation.js`) — streaming/typed reveal: the string *grows* over time, character-by-character, with a phrase-buffer flicker in the not-yet-revealed tail.
- **DecryptReveal** (`src/core/decrypt-reveal.js`) — fixed-length decryption: the string is always at its *final length* but scrambled; random charset characters fill unrevealed positions and resolve left-to-right.
- **PhraseCycle** (this module) — discrete phrase cycling: the *entire element text* is replaced each tick. String length may vary between phrases. No character scrambling.

Recovers the `.flicker` pattern that was dropped from `CorruptionManager` during the `DecryptReveal` rename (PR #23).

```js
import { PhraseCycle } from '@whykusanagi/corrupted-theme/phrase-cycle';

// Settling cycle — one full pass, then write finalText
const cycle = new PhraseCycle(element, {
  phrases:   ['Initializing...', 'Connecting...', 'Authenticating...'],
  interval:  400,        // ms between phrase swaps
  finalText: 'Ready.',   // text written after settle; null = leave last phrase visible
});
cycle.start();

// Custom duration: settle after 1200ms regardless of phrase count
const fast = new PhraseCycle(element, {
  phrases:  ['BIOS check OK', 'Loading kernel...', 'Mounting filesystems...'],
  interval: 400,
  duration: 1200,
  finalText: 'WELCOME.',
});
fast.start();

// Looping: cycle forever, no settle
const spinner = new PhraseCycle(element, {
  phrases:  ['Loading.', 'Loading..', 'Loading...'],
  interval: 300,
  loop:     true,
});
spinner.start();
spinner.stop();    // pause; last phrase stays visible; reusable after stop()
spinner.destroy(); // teardown + release element reference; not reusable after destroy()
```

**Constructor Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `phrases` | string[] | `[]` | Ordered array of phrases to cycle through |
| `interval` | number | `200` | ms between phrase swaps |
| `duration` | number \| null | `null` | Total ms before settling. `null` = `phrases.length × interval` (one full pass) |
| `finalText` | string \| null | `null` | Text written to element after cycle ends. `null` = leave last-shown phrase visible |
| `loop` | boolean | `false` | If `true`, cycle forever — `duration` and `finalText` are ignored |

**Methods:**

| Method | Returns | Description |
|--------|---------|-------------|
| `start()` | `this` | Start the cycle. Idempotent — no-op if already running |
| `stop()` | `void` | Pause timers; last phrase stays visible. Instance is reusable |
| `destroy()` | `void` | `stop()` + release element reference. Instance not reusable after this. Idempotent |
| `isRunning()` | `boolean` | Whether the cycle is currently running |

**Notes:**
- `start()` immediately writes `phrases[0]` before the first interval tick, so there is no initial blank-state flash.
- `stop()` + `start()` restarts from `phrases[0]`.
- Safe to construct with `element = null` (useful for testing in Node/SSR).
- No external dependencies beyond `TimerRegistry` (bundled in core).

---

## CRTEffects

**Module:** `@whykusanagi/corrupted-theme/crt-effects`
**Source:** `src/lib/crt-effects.js`
**Since:** 0.2.0

CRT post-processing layer — scanlines, vignette, chromatic aberration, opacity flicker, pixel distortion, phosphor trail, RGB split animation, and screen shake.

```js
import { CRTEffects, applyCRTGlow, injectCRTStyles } from '@whykusanagi/corrupted-theme/crt-effects';

const crt = new CRTEffects(containerEl, {
  autoStart:         false,
  scanlines:         true,
  vignette:          true,
  vignetteIntensity: 0.3,
  flicker:           false,
  flickerIntensity:  0.05,
  flickerFrequency:  100,
});

crt.start();    // attach overlay nodes; begin flicker if enabled
crt.stop();     // pause flicker; overlays remain
crt.destroy();  // full teardown: remove overlays, reset styles, mark destroyed

// Effect primitives (callable on the instance directly):
crt.createScanlines();
crt.applyChromaticAberration(el, intensity);  // default intensity: 2 (px offset)
crt.startFlicker(el, intensity, frequency);   // default: 0.05, 100ms
crt.stopFlicker(el);
crt.applyPixelDistortion(canvas);             // glitch-slice horizontal rows
crt.applyCRTGlow(el, color, intensity);       // phosphor glow via drop-shadow filter
crt.addPhosphorTrail(canvas, color);          // semi-transparent fill overlay
crt.applyVignette(el, intensity);             // radial-gradient overlay node
crt.animateRGBSplit(el, duration);            // rAF-driven RGB split (default 200ms)
crt.screenShake(el, duration, intensity);     // transform-shake (default 300ms, 5px)
crt.cleanup();                                // alias for destroy() — upstream compat
```

**Constructor Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `autoStart` | boolean | `false` | Call `start()` on construction |
| `scanlines` | boolean | `true` | Attach scanline overlay div |
| `vignette` | boolean | `true` | Attach vignette overlay div |
| `vignetteIntensity` | number | `0.3` | Vignette opacity at edges (0–1) |
| `flicker` | boolean | `false` | Enable opacity flicker loop |
| `flickerIntensity` | number | `0.05` | Max opacity reduction per flicker tick |
| `flickerFrequency` | number | `100` | Base interval in ms between flicker ticks |

**Standalone exports:**

| Export | Description |
|--------|-------------|
| `applyCRTGlow(el, color?, intensity?)` | Apply phosphor glow to any element without a CRTEffects instance. Default color: `#d94f90`, intensity: `20` |
| `injectCRTStyles()` | Inject `.crt-screen`, `.crt-phosphor-glow`, `.crt-text`, `.chromatic-aberration` rules. Called automatically by `start()` |

**CSS classes injected by `injectCRTStyles()`:**

| Class | Description |
|-------|-------------|
| `.crt-screen` | `position: relative; overflow: hidden; background: #000` |
| `.crt-phosphor-glow` | Multi-layer drop-shadow glow using spec colors |
| `.crt-text` | Monospace font + phosphor text-shadow + letter-spacing |
| `.chromatic-aberration` | CSS `::before`/`::after` pseudo red/cyan split (requires `data-text` attribute) |

---

## Animation Blocks

**Module:** `@whykusanagi/corrupted-theme/animation-blocks`
**Source:** `src/lib/animation-blocks.js`
**Since:** 0.2.0

Ten modular animation components that compose into full transition scenes. All classes share the same API contract:

```js
import {
  TitleDecoder, ProgressBar, ScanlineSweep, TerminalBoot, GlitchPulse,
  ASCIIBorder, SystemDiagnostic, LoadingBarMulti, DataTransmission, TerminalPrompt,
  playParallel, playSequence, playStaggered,
} from '@whykusanagi/corrupted-theme/animation-blocks';

const block = new ClassName(containerElement, options);
await block.start();   // returns Promise<void> that resolves when animation completes
block.play();          // alias for start()
block.stop();          // cancel in-progress animation; leaves DOM in place
block.destroy();       // cancel + remove all DOM nodes created by this block
```

> **Note on `lewdMode`:** The `lewdMode` option is a deprecated alias for `nsfw`. It is forwarded with a one-time `console.warn` per class. Use `nsfw: true` instead.

**Composition helpers:**

| Helper | Description |
|--------|-------------|
| `playParallel(blocks)` | Run all blocks concurrently; calls `destroy()` on each when all finish |
| `playSequence(blocks)` | Run blocks one after another; calls `destroy()` on each as it finishes |
| `playStaggered(blocks, staggerDelay?)` | Start each block `staggerDelay` ms after the previous (default: 200ms) |

### TitleDecoder

Character-by-character decode from corruption to readable text.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `finalText` | string | `'SYSTEM READY'` | Target text to decode to |
| `duration` | number | `2000` | Animation duration in ms |
| `nsfw` | boolean | `false` | Use `CorruptionCharsets.all` instead of `standard` for the chaos buffer |
| `color` | string | `'#00ffff'` | Text and glow color |
| `fontSize` | string | `'48px'` | CSS font-size |

### ProgressBar

Horizontal loading bar with glitch flicker effect. Fills left-to-right over `duration`.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number | `2000` | Fill duration in ms |
| `color` | string | `'#00ffff'` | Bar and glow color |
| `height` | number | `4` | Bar height in px |
| `position` | string | `'bottom'` | `'top'` or `'bottom'` of container |
| `glitch` | boolean | `true` | Random magenta glow burst |

### ScanlineSweep

CRT-style horizontal scan line that sweeps top-to-bottom for `sweeps` passes over `duration`.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number | `1500` | Total animation duration in ms |
| `color` | string | `'#00ffff'` | Scan line color |
| `sweeps` | number | `2` | Number of vertical passes |

### TerminalBoot

Typewriter-style terminal boot log — reveals lines sequentially with a blinking cursor.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number | `3000` | Total duration in ms |
| `lines` | string[] | `['> INITIALIZING...', ...]` | Trusted HTML only. For untrusted logs use SystemDiagnostic with `plainText: true`. |
| `color` | string | `'#00ffff'` | Text and glow color |
| `fontSize` | string | `'16px'` | CSS font-size |

### GlitchPulse

Full-screen corruption pulse — semi-transparent horizontal glitch bars flash at random positions.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number | `1000` | Pulse duration in ms |
| `intensity` | number | `0.5` | Max bar opacity |
| `color` | string | `'#ff00ff'` | Bar fill color |

### ASCIIBorder

Terminal-style box border built from Unicode box-drawing characters. Supports four border styles and three draw orders.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number | `1500` | Draw animation duration in ms |
| `color` | string | `'#ff8c00'` | Border and glow color |
| `style` | string | `'double'` | `'single'`, `'double'`, `'heavy'`, `'rounded'` |
| `padding` | number | `20` | Inset from container edges in px |
| `drawOrder` | string | `'clockwise'` | `'clockwise'`, `'simultaneous'`, `'corners-first'` |

**Static property:** `ASCIIBorder.CHARS` — object mapping style name → `{ h, v, tl, tr, br, bl }` character sets.

### SystemDiagnostic

Scrolling diagnostic log that fades in lines one at a time with an optional blinking cursor.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number | `3000` | Total duration in ms |
| `lines` | string[] | `['> INITIALIZING NEURAL CORE...', ...]` | Log lines rendered as HTML by default. Only supply trusted markup in this mode. |
| `plainText` | boolean | `false` | Set to `true` for untrusted strings. Angle brackets and other characters display literally. |
| `color` | string | `'#00ff00'` | Text and glow color |
| `position` | string | `'left'` | `'left'`, `'right'`, `'center'` |
| `fontSize` | string | `'16px'` | CSS font-size |
| `scrollSpeed` | number | `1.0` | Line reveal speed multiplier (0.5 = slow, 2.0 = fast) |
| `showCursor` | boolean | `true` | Show blinking block cursor on active line |

### LoadingBarMulti

Multiple labelled loading bars with individual speeds, scanline shimmer, and optional glitch stutter.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number | `3000` | Base duration in ms |
| `bars` | Array | `[{ label, speed, color }, ...]` | Bar configs; defaults to 4 bars (NEURAL CORE, MEMORY BANKS, CORRUPTION MODULE, REALITY MATRIX) |
| `width` | number | `400` | Bar width in px |
| `height` | number | `20` | Bar height in px |
| `position` | string | `'center'` | `'center'`, `'top'`, `'bottom'` |
| `showPercentage` | boolean | `true` | Show `XX%` label inside each bar |
| `glitchEffect` | boolean | `true` | Random opacity flicker stutter |

Each bar config: `{ label: string, speed: number, color: string }` — `speed` multiplies base progress (e.g. `1.2` = finishes 20% faster than base).

### DataTransmission

Streaming data-packet animation — light pulses traverse the container horizontally or vertically with a live data-rate counter.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number | `2500` | Animation duration in ms |
| `color` | string | `'#00ffff'` | Packet and glow color |
| `direction` | string | `'horizontal'` | `'horizontal'` or `'vertical'` |
| `packetCount` | number | `20` | Number of simultaneous packets |
| `packetSize` | number | `6` | Packet cross-axis size in px |
| `showDataRate` | boolean | `true` | Display live `DATA RATE: X KB/s` counter |

### TerminalPrompt

Character-by-character typewriter of command strings with a blinking block cursor. Renders in a styled terminal-box overlay.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `duration` | number | `2000` | Total typing time in ms when `fitDuration` is enabled |
| `fitDuration` | boolean | `false` | Fit all commands into `duration`. By default the character count and `typingSpeed` determine the length. |
| `commands` | string[] | `['celeste@abyss:~$ sudo init neural_core', ...]` | Lines to type |
| `color` | string | `'#00ff00'` | Text and glow color |
| `position` | string | `'bottom-left'` | `'bottom-left'`, `'top-left'`, `'center'` |
| `fontSize` | string | `'16px'` | CSS font-size |
| `typingSpeed` | number | `50` | Ms per character |

---

## Advanced animation blocks

**Module:** `@whykusanagi/corrupted-theme/animation-blocks` (same import surface as the ten blocks above)
**Since:** Added across 0.3.0–0.3.1. Available from the same `animation-blocks` import surface.

In the browser, construct a block with `new ClassName(container, options)`, then call `play()` to start, `stop()` to interrupt or `destroy()` to release the layer. Blocks with phrase pools use safe text by default. Use `nsfw: true` only after explicit opt-in. The older `lewdMode` and `includeLewd` options are deprecated.

The **Since** column dates the public class. The **Renders** column describes this checkout. The first 17 blocks in the table now draw into one transparent canvas per instance. Replace selectors targeting individual child nodes with block options. Set `seed` and call `renderAt(elapsedMs)` for [frame capture](RENDER_TO_VIDEO.md#seekable-animation-blocks). Without a `duration`, CircularDotsIndicator, RotatingDiamond, GridOverlay and WaveformOscilloscope keep playing after their playback promise resolves. Call `destroy()` on teardown.

**Import** (all blocks are named exports of the same module, over both npm and the CDN ES-module URL):

```js
// npm
import { CorruptedTextOverlay, CharacterFlowParticles } from '@whykusanagi/corrupted-theme/animation-blocks';

// For the published CDN version, replace the import above with
// import { CorruptedTextOverlay, CharacterFlowParticles }
//   from 'https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/animation-blocks.js';
```

**Container contract:** `container` must be a **DOM `Element`** (not a selector string). Canvas/overlay blocks create their own `<canvas>`/wrapper positioned `absolute` inside it and size to it (or to explicit `width`/`height` where offered) — give the container `position: relative` and a size, and for `CorruptedTextOverlay`/`CharacterFlowParticles` overlaying existing content, make the container the positioned ancestor that overlaps what you want particles to emit from.

| Class | Since | Renders | Purpose |
|-------|-------|---------|---------|
| `TypingTextReveal` | 0.3.0 | Canvas | Typewriter reveal with optional phrase flicker |
| `CircularDotsIndicator` | 0.3.0 | Canvas | Loading dots |
| `RectangularWipe` | 0.3.0 | Canvas | Screen wipe transition |
| `ChromaticAberrationGlitch` | 0.3.0 | Canvas | RGB channel-split glitch |
| `RotatingDiamond` | 0.3.0 | Canvas | Spinning diamond accent |
| `GridOverlay` | 0.3.0 | Canvas | Wireframe grid pattern |
| `WaveformOscilloscope` | 0.3.0 | Canvas | Audio-style waveform |
| `ParticleGrid` | 0.3.0 | Canvas | Staggered grid of particles |
| `HeartPulse` | 0.3.0 | Canvas | Pulsing heart with particle bursts |
| `ShatterGrid` | 0.3.0 | Canvas | Shards with scanline tears and glyphs |
| `WaveRipple` | 0.3.0 | Canvas | Expanding concentric waves |
| `SpiralVortex` | 0.3.0 | Canvas | Spiral of light trails and dust |
| `CircularProgress` | 0.3.0 | Canvas | Circular progress gauge |
| `RadialBurst` | 0.3.0 | Canvas | Streaks radiating from a bright center |
| `DataStream` | 0.3.0 | Canvas | Scrolling columns of glyphs |
| `HexagonGrid` | 0.3.0 | Canvas | Staggered hexagonal cells |
| `CorruptionWave` | 0.3.0 | Canvas | Moving band of digital distortion |
| `FloatingCardStack` | **0.3.1** | DOM | Floating cards that decode corrupted labels |
| `ImageGallerySlideshow` | **0.3.1** | DOM | Staggered image reveal with parallax |
| `DataVisualizationDashboard` | **0.3.1** | Canvas | Terminal dashboard: chart + coordinate table |
| `SegmentedProgressBar` | **0.3.1** | DOM | Segmented loading bar |
| `ModuleLoadingList` | **0.3.1** | DOM | Boot-style module load list |
| `TacticalTerrainMap` | **0.3.1** | Canvas | Rotating wireframe terrain with waypoints |
| `OminousTemple` | **0.3.1** | Canvas | Terminal shrine drawn from box characters and shaded blocks |
| `CorruptedTextOverlay` | **0.3.1** | Canvas | Full-frame corruption overlay (phrases + kanji + glitch particles) |
| `CharacterFlowParticles` | **0.3.1** | Canvas | Code/phrase particles flowing off a character's edges |

### CorruptedTextOverlay

Full-frame transparent corruption overlay: drifting phrase particles + large pulsing kanji + glitch specks. Primary consumer: thumbnail/overlay compositing.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `nsfw` | boolean | `false` | Source phrases from the NSFW pool. `lewdMode`/`includeLewd` are deprecated aliases |
| `intensity` | string | `'medium'` | `'low'`/`'medium'`/`'high'` — phrase-particle count (10/15/20). `lewdIntensity` is a deprecated alias |
| `kanjiCount` | number | `8` | Number of large pulsing kanji |
| `kanjiSymbols` | string[] | `['堕','闇','虚','滅','魔','壊','蝕','歪']` | Override the kanji glyph set |
| `particleCount` | number | `80` | Small glitch-speck count |
| `includeGrain` | boolean | `false` | Add film-grain noise pass |
| `opacity` | number | *(unset)* | Canvas opacity; only applied when set |
| `background` | string | `'#000000'` | Wrapper background; use `'transparent'` to overlay existing content |
| `width` / `height` | number | `1920` / `1080` | Canvas pixel dimensions |

Call `play()` to start. To resize, call `destroy()` and create a new instance with the updated dimensions.

### CharacterFlowParticles

Emits corrupted code/phrase particles that flow outward from a character element's body. Decoupled from any specific page in 0.3.1 — point it at your character element with `target`.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `nsfw` | boolean | `false` | Source the deep-phrase tier from the NSFW pool. `lewdMode`/`includeLewd` deprecated aliases |
| `density` | number | `50` | Particle density 0–100% |
| `speed` | number | `50` | Particle speed 0–100% |
| `enabled` | boolean | `true` | If `false`, `play()` is a no-op until `enable()` |
| `glowColor` | string | `'purple'` | One of `purple`/`magenta`/`black`/`cyan`/`yellow`/`red` |
| `target` | Element \| string | `null` | Character element (or CSS selector) whose edges emit particles. When absent, particles spawn from the container center |
| `scaleWrapper` | Element \| string | `null` | Element (or selector) applying a CSS `scale()` transform, so bounds math stays correct |

Canvas is sized from the passed `container`. Lifecycle: `play()`, `stop()`, `destroy()`, plus `enable()`/`disable()`, `setDensity()`, `setSpeed()`, `setGlowColor()`, `getState()`, and `updateCharacterBounds()` (call after the character element moves/changes).

### FloatingCardStack

Floating card elements whose labels decode from corruption to readable text.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `nsfw` | boolean | `false` | NSFW phrase pool for label corruption. `lewdMode`/`includeLewd` deprecated aliases |
| `cardCount` | number | — | Number of cards |
| `cardWidth` / `cardHeight` | number | — | Card dimensions |
| `images` | string[] | — | Optional image URLs for card faces |
| `corruptedText` | boolean | — | Decode card labels from corruption |
| `decodeDuration` | number | — | Label decode duration (ms) |
| `tarotMode` | boolean | — | Tarot-style card presentation |
| `randomSeed` | number | — | Seed for deterministic layout |
| `color` | string | — | Accent color |

### DataVisualizationDashboard

Terminal-style dashboard: animated chart plus a coordinate data table.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `nsfw` | boolean | `false` | NSFW pool for label corruption. `lewdMode`/`includeLewd` deprecated aliases |
| `title` / `subtitle` | string | — | Header text |
| `dataPoints` | number | — | Rows/points to plot |
| `duration` | number | — | Animation duration (ms) |
| `position` | string | — | Placement within container |

### ModuleLoadingList

Boot-sequence module list that streams in with corruption flicker.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `nsfw` | boolean | `false` | NSFW pool for corruption flicker. `lewdMode`/`includeLewd` deprecated aliases |
| `modules` | string[] | — | Module names to list |
| `loadSpeed` | number | — | Ms between module reveals |
| `color` / `highlightColor` | string | — | Text and active-row colors |
| `fontSize` | string | — | CSS font-size |
| `width` / `height` | number | — | List dimensions |
| `position` | string | — | Placement within container |
| `duration` | number | — | Total animation duration (ms) |

### TacticalTerrainMap

Rotating wireframe terrain grid with waypoints and a decoding title.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `nsfw` | boolean | `false` | NSFW pool for the decoding title buffer. `lewdMode`/`includeLewd` deprecated aliases |
| `title` / `subtitle` | string | — | Header text |
| `gridWidth` / `gridDepth` | number | — | Terrain grid resolution |
| `terrainScale` | number | — | Height scale |
| `rotationSpeed` | number | — | Rotation rate |
| `particleCount` | number | — | Floating particle count |
| `showWaypoints` / `showCoordinates` | boolean | — | Toggle overlays |
| `duration` | number | — | Animation duration (ms) |

### Play a composite transition

Give the stage a nonzero size and `position: relative`. Use the completion callback to advance the scene. Reduced motion completes immediately. Calling `stop()` on unmount cancels the callback.

```js
import { GlitchCascade } from '@whykusanagi/corrupted-theme/transitions';

const scene = new GlitchCascade(document.querySelector('#stage'));
scene.play({ duration: 1800 }, () => console.log('Transition complete'));
```

### OminousTemple

A terminal draws the shrine row by row under a dithered eclipse. The gate opens in shaded blocks and the signal tears along character rows. Call `play()` for timed playback or `renderAt(elapsedMs)` to seek. Both `stop()` and `destroy()` remove the scene. Reduced motion shows a still frame.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `nsfw` | boolean | `false` | Use the explicit phrase pool for the peripheral text trails. The older `lewdMode` and `includeLewd` aliases are deprecated. |
| `templeSize` | string or number | `'large'` | `'small'`, `'medium'`, `'large'` or a scale from 0.5 to 1 |
| `showCorruptedText` | boolean | `true` | Show the prompt, seal lettering and text trails. The shrine itself always uses box characters. |
| `showRitualMarkers` | boolean | `true` | Show the rotating glyphs, hanging markers and side seals |
| `duration` | number | `10000` | Animation in milliseconds, followed by a 500 ms hold during playback |
| `seed` | number | `0` | Reproduce the same landscape, text trails, particles and glitch rows |

### SegmentedProgressBar

Segmented loading bar (no phrase content — SFW by construction).

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `segmentCount` | number | — | Number of segments |
| `segmentGap` | number | — | Gap between segments (px) |
| `showPercentage` | boolean | — | Show numeric percentage |
| `width` / `height` | number | — | Bar dimensions |
| `color` | string | — | Fill color |
| `position` | string | — | Placement within container |
| `duration` | number | — | Fill duration (ms) |

### ImageGallerySlideshow

Staggered image reveal with parallax (no phrase content — SFW by construction).

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `images` | string[] | — | Image URLs to show |
| `imageWidth` / `imageHeight` | number | — | Per-image dimensions |
| `layout` | string | — | Arrangement |
| `staggerDelay` | number | — | Ms between image reveals |
| `color` | string | — | Accent color |

---

## CorruptedParticlesBackground

**Module:** `@whykusanagi/corrupted-theme/corrupted-particles-background`
**Source:** `src/lib/corrupted-particles-background.js`
**Since:** 0.2.0

Auto-injects a `CorruptedParticles` canvas as a fixed full-viewport background layer behind a target element. Handles `DOMContentLoaded` timing, forces DPR=1 on the background canvas (the canvas sits behind `backdrop-filter: blur()` so retina resolution is invisible but costly), and pauses rendering on `document.hidden`.

```js
import { CorruptedParticlesBackground } from '@whykusanagi/corrupted-theme/corrupted-particles-background';

const bg = new CorruptedParticlesBackground({
  targetSelector: '.glass-backdrop',  // canvas inserted as sibling immediately before this element
  nsfw:           false,
  count:          25,
  speed:          0.5,
  lineDistance:   100,
  canvasId:       'particles-bg',
});

bg.start();    // resume after stop()
bg.stop();     // pause rendering (canvas stays in DOM)
bg.destroy();  // stop + remove canvas + remove listeners; instance not reusable
```

**Constructor Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `targetSelector` | string | `'.glass-backdrop'` | CSS selector for the element the canvas is inserted before |
| `nsfw` | boolean | `false` | Enable NSFW phrase mode (forwarded to CorruptedParticles) |
| `count` | number | `25` | Particle count (lower than `CorruptedParticles` default because the canvas sits behind blur) |
| `speed` | number | `0.5` | Particle speed multiplier |
| `lineDistance` | number | `100` | Max connection line distance in px |
| `canvasId` | string | `'particles-bg'` | `id` attribute on the injected `<canvas>` |

**Behavior notes:**
- Canvas is `position: fixed; inset: 0; z-index: 0` — it sits below page content but above most backgrounds.
- `window.devicePixelRatio` is temporarily shadowed to `1` during `CorruptedParticles` construction and immediately restored so other components (vortex, main canvas) use the real DPR.
- Constructor is safe to call before `DOMContentLoaded` — initialization is deferred automatically.
- Node.js / SSR: constructor is a no-op when `document` is undefined.

---

---

## Utilities and widgets

Import individual widgets and utilities from the package paths below.

---

### Toast

**Module:** `@whykusanagi/corrupted-theme/toast`
**CSS:** `@whykusanagi/corrupted-theme/toast-css`
**Source:** `src/lib/toast.js` + `src/css/toast.css`
**Type:** Singleton (named export `Toast`)
**Since:** 0.2.0

Auto-mounts a DOM container on first use. Queues toasts with enter/exit transitions. Import the CSS separately.

```js
import { Toast } from '@whykusanagi/corrupted-theme/toast';

Toast.show('Saved');
Toast.success('Submitted!', { duration: 3000 });
Toast.error('Upload failed');
Toast.info('Loading…');
```

| Method | Options | Description |
|--------|---------|-------------|
| `show(message, opts)` | `{ duration: 2000 }` | Default (neutral) variant |
| `success(message, opts)` | `{ duration: 2000 }` | Green success variant |
| `error(message, opts)` | `{ duration: 2000 }` | Red error variant |
| `info(message, opts)` | `{ duration: 2000 }` | Blue info variant |

---

### ClockWidget

**Module:** `@whykusanagi/corrupted-theme/clock-widget`
**Source:** `src/lib/clock-widget.js`
**Type:** Class
**Since:** 0.2.0

Renders date + time + timezone label, rotating through a list of IANA timezone strings on a configurable interval. Delegates all timers to `TimerRegistry`. Applies `aria-live="polite"` on `start()`.

```js
import { ClockWidget } from '@whykusanagi/corrupted-theme/clock-widget';

const widget = new ClockWidget(document.getElementById('clock'), {
  timezones: ['America/Los_Angeles', 'America/New_York', 'Europe/London'],
  cycleMs:   10000,
  format:    '12h',
  showDate:  true,
});
widget.start();
widget.stop();    // pause without destroying
widget.destroy(); // full cleanup
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `timezones` | string[] | `['America/Los_Angeles']` | IANA timezone names |
| `cycleMs` | number | `10000` | ms between timezone rotations |
| `format` | `'12h'` \| `'24h'` | `'12h'` | Time format |
| `showDate` | boolean | `true` | Render the date line |

---

### EventBar

**Module:** `@whykusanagi/corrupted-theme/event-bar`
**Source:** `src/lib/event-bar.js`
**Type:** Class
**Since:** 0.2.0

Horizontal status rows with label + content + optional icon. Designed for stream overlays and "recent event" dashboards. Supports live updates via `update()`.

```js
import { EventBar } from '@whykusanagi/corrupted-theme/event-bar';

const eb = new EventBar(document.getElementById('events'), {
  items: [
    { label: 'Latest Follow', content: '@user1' },
    { label: 'Latest Sub',    content: '@user2' },
  ],
});

eb.update([{ label: 'Latest Tip', content: '$10.00', icon: '✦' }]);
eb.destroy();
```

Each item: `{ label: string, content: string, icon?: string }`.

CSS classes applied: `.event-bar`, `.event-bar__row`, `.event-bar__icon`, `.event-bar__label`, `.event-bar__content`.

---

### LogoBanner

**Module:** `@whykusanagi/corrupted-theme/logo-banner`
**Source:** `src/lib/logo-banner.js`
**Type:** Class
**Since:** 0.2.0

Positioned logo with optional subtitle and reveal animation. Accepts arbitrary `src` — not hardcoded to any brand. Five position presets, three size presets, three animation modes.

```js
import { LogoBanner } from '@whykusanagi/corrupted-theme/logo-banner';

const banner = new LogoBanner(document.getElementById('logo'), {
  src:      '/assets/logo.png',
  subtitle: 'CORRUPTED STREAM',
  size:     'normal',
  position: 'top-right',
  animation:'fade',
});
banner.show();
banner.hide();
banner.update({ position: 'center' });
banner.destroy();
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `src` | string | `''` | Image src (empty = subtitle only) |
| `subtitle` | string | `''` | Subtitle text |
| `showSubtitle` | boolean | `true` | Render subtitle element |
| `size` | `'small'`\|`'normal'`\|`'large'` | `'normal'` | Dimensions preset |
| `animation` | `'fade'`\|`'slide'`\|`'none'` | `'fade'` | Reveal animation |
| `position` | `'top-left'`\|`'top-right'`\|`'top-center'`\|`'center'`\|`'bottom-left'`\|`'bottom-right'` | `'top-right'` | Absolute position |
| `zIndex` | number | `250` | CSS z-index |

---

### Lightbox (standalone)

**Module:** `@whykusanagi/corrupted-theme/lightbox`
**Source:** `src/lib/lightbox.js`
**Type:** Class
**Since:** 0.2.0 (also re-exported from `gallery.js` for backward compat)

Fullscreen image viewer with prev/next navigation, keyboard (Escape / ←→), and touch-swipe support. Extracted from `gallery.js` so consumers who want only the viewer don't need the full gallery system.

**Note:** `Lightbox` is also re-exported from `@whykusanagi/corrupted-theme/gallery` — existing gallery users do not need to change their imports.

```js
import { Lightbox } from '@whykusanagi/corrupted-theme/lightbox';

const lb = new Lightbox(null, {
  onOpen:  (img, index) => console.log('opened', index),
  onClose: () => console.log('closed'),
});

lb.setImages([
  { src: 'a.jpg', alt: 'Image A', caption: 'Caption A', isNsfw: false },
]);
lb.open(0);
lb.close();
lb.destroy();
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `lightboxId` | string | `'corrupted-lightbox-N'` | DOM id for the lightbox element |
| `onOpen` | function | `null` | Called with `(imageData, index)` on open |
| `onClose` | function | `null` | Called with no args on close |
| `enableKeyboard` | boolean | `true` | Keyboard navigation |

---

### NsfwReveal

**Module:** `@whykusanagi/corrupted-theme/nsfw-reveal`
**Source:** `src/lib/nsfw-reveal.js`
**Type:** Class
**Since:** 0.2.0

Places a warning button over a standalone target inside a positioned parent
(usually `position: relative`). Click, Enter or Space removes the blur.
`destroy()` restores the original filter and classes. See the
[standalone example](../examples/components/showcase.html#nsfw-stage).

```js
import { NsfwReveal } from '@whykusanagi/corrupted-theme/nsfw-reveal';

const nr = new NsfwReveal(document.getElementById('img'), {
  warning: 'NSFW — click to reveal',
  blurPx:  20,
});
nr.reveal();   // programmatic reveal
nr.destroy();  // restore original state
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `warning` | string | `'NSFW — click to reveal'` | Overlay label text |
| `blurPx` | number | `20` | Blur radius in px |

---

### Reversible previews

Keep a still or text fallback outside the hidden wrapper. This keeps the preview concealed if the module fails to load. Keep navigation links outside the toggle. In 0.4.1, opt into a persistent button with `reversible: true`.

```html
<p>Still image available. Play the clip to hear the cue.</p>
<div id="preview" hidden><button type="button">Play clip</button></div>
```

```js
import { NsfwReveal } from '@whykusanagi/corrupted-theme/nsfw-reveal';

const preview = new NsfwReveal(document.querySelector('#preview'), {
  reversible: true, warning: 'Show clip', hideLabel: 'Hide clip',
  revealedText: 'Clip available', hiddenText: 'Clip hidden',
  onChange(visible, target) {
    if (!visible) target.querySelector('video')?.pause();
  }
});
```

Use `reveal()`, `hide()` and `revealed` to coordinate instances. Use `destroy()` to restore the initial state. The [preview example](../examples/components/reversible-preview.html) loads media only on Play and restores the still on hide.

### PngExport

**Module:** `@whykusanagi/corrupted-theme/png-export`
**Source:** `src/lib/png-export.js`
**Type:** Pure function (`exportElementAsPng`)
**Since:** 0.2.0

Use `exportElementAsPng(element, options)` in a browser. The helper waits for fonts, calls your renderer, encodes the resulting canvas as a PNG blob and requests a download.

```js
import { exportElementAsPng } from '@whykusanagi/corrupted-theme/png-export';

await exportElementAsPng(document.querySelector('canvas#chart'), {
  filename: 'chart.png',
  scale: 1,
  renderer: canvas => canvas
});
```

| Option | Default | Behavior |
| --- | --- | --- |
| `filename` | `'export.png'` | Suggested file name |
| `scale` | `2` | Positive finite number. Numeric strings are accepted. Use `null` for the element's device pixel ratio. |
| `backgroundColor` | `null` | Passed to the renderer. The renderer decides how to fill the background. |
| `renderer` | Automatic capture (deprecated) | Trusted `(element, { scale, backgroundColor })` function returning a final-size canvas or a promise for one |

**Output.** The helper encodes the pixels you return without resizing. Check dimensions before allocating a canvas. Each side must be a positive integer up to 32,767 pixels, with at most 67,108,864 pixels total. The [signal card demo](../examples/components/png-export.html) uses a smaller budget of 8,192 per side and 16,777,216 total.

**Images.** Set `waitForImages` to wait for image elements, or supply `images` for an injected renderer to receive decoded images in its second argument. Use `loadExportImage(url, signal)` to load an individual image anonymously. Automatic DOM capture accepts `useCORS` and a trusted `prepareClone(target)` hook. See [image handling](guides/studio.md#export-images-reliably).

**Timing.** Image preparation, renderer loading, font readiness and encoding each have a 15-second timeout. An asynchronous render has 60 seconds. Timing out rejects the request and discards a late result. It cannot interrupt synchronous drawing or cancel work inside your callback.

**Downloads.** The promise resolves when the browser receives the request. Encoding errors, empty blobs and unexpected MIME types reject it. Calls on the same element run independently. See [PNG export](guides/png-export.md) for click handling and higher-resolution drawing.

**Compatibility.** A null or omitted renderer loads the [optional html2canvas peer](platforms/NPM_PACKAGE.md#optional-dom-capture). Automatic capture checks the scaled element dimensions before loading the peer and again after fonts settle. All renderers have their output dimensions checked before encoding.

---

### WebSocketManager

**Module:** `@whykusanagi/corrupted-theme/websocket-manager`
**Source:** `src/core/websocket-manager.js`
**Type:** Class
**Since:** 0.2.0

Auto-reconnecting WebSocket wrapper with exponential backoff, event-ID deduplication, ACK support, and page-visibility auto-disconnect.

**Note:** Pass `autoConnect: false` to prevent connection on construction — useful for test environments or deferred setup.

```js
import { WebSocketManager } from '@whykusanagi/corrupted-theme/websocket-manager';

const ws = new WebSocketManager({
  url:           'wss://your-server.example.com/ws',
  autoConnect:   false,  // connect only when ws.connect() is called
  trackEvents:   true,   // deduplicate by message.event_id
  enableAck:     true,   // auto-ACK messages with requires_ack
});

ws.on((msg) => console.log(msg));
ws.connect();
ws.send({ type: 'ping' });
ws.disconnect();
ws.destroy();
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `url` | string | `''` | WebSocket URL (required) |
| `clientId` | string | `null` | Sent as `{ type: 'register', client_id }` on connect |
| `maxAttempts` | number | `10` | Max reconnect attempts |
| `baseDelay` | number | `2000` | Base reconnect delay in ms |
| `maxDelay` | number | `30000` | Maximum reconnect delay cap in ms |
| `useExponentialBackoff` | boolean | `true` | Exponential growth: 2s, 4s, 8s, 16s, capped at 30s |
| `autoReconnect` | boolean | `true` | Reconnect on unexpected close |
| `trackEvents` | boolean | `false` | Deduplicate by `message.event_id` |
| `enableAck` | boolean | `false` | Auto-send ACK for `requires_ack` messages |
| `handleVisibilityChange` | boolean | `true` | Disconnect when page is hidden |
| `autoConnect` | boolean | `true` | Connect immediately on construction |

Methods: `connect()`, `disconnect()`, `send(msg)`, `on(handler)`, `off(handler)`, `onMessage(handler)`, `offMessage(handler)`, `getStatus()`, `isConnected()`, `destroy()`.

---

### random-utils

**Module:** `@whykusanagi/corrupted-theme/random-utils`
**Source:** `src/core/random-utils.js`
**Type:** Pure function module
**Since:** 0.2.0

Centralized random selection and variance helpers. All functions are pure — no side effects, no DOM dependency.

```js
import {
  randomPick, randomInt, randomFloat,
  randomVariance, shuffle, randomSample,
} from '@whykusanagi/corrupted-theme/random-utils';

randomPick(['a','b','c']);         // 'b'  (random element)
randomInt(1, 100);                 // 42   (inclusive)
randomFloat(0, 1);                 // 0.618…
randomVariance(50, 0.2);           // 50 ± 20%
shuffle(['a','b','c']);            // mutates in place, returns same array
randomSample(['a','b','c','d'], 2);// ['c','a']  (no replacement)
```

| Function | Signature | Description |
|----------|-----------|-------------|
| `randomPick` | `(array) → element` | Random element from array |
| `randomInt` | `(min, max) → number` | Random integer, inclusive |
| `randomFloat` | `(min, max) → number` | Random float |
| `randomVariance` | `(base, variance=0.2) → number` | base ± variance % |
| `shuffle` | `(array) → array` | Fisher-Yates in-place shuffle |
| `randomSample` | `(array, count) → array` | N elements without replacement |

---

### time-utils

**Module:** `@whykusanagi/corrupted-theme/time-utils`
**Source:** `src/core/time-utils.js`
**Type:** Formatting and animation helpers
**Since:** 0.2.0

The formatting helpers work without a DOM. To scrub the [mandala](../examples/corrupted-mandala.html),
seek its SVG descendants in seconds. Repeated seeks preserve the starting delays.
Resume restores the inline delay and play state from before the first seek.
An animation that was paused stays paused.

```js
import { seekAnimations, resumeAnimations } from '@whykusanagi/corrupted-theme/time-utils';

const svg = document.querySelector('#mandala-svg');
seekAnimations(svg, 1.25);
resumeAnimations(svg);
```

**Note:** `formatDuration` accepts **seconds**, not milliseconds.

```js
import {
  formatTime24h, formatTime12h, formatDate,
  formatDateTime, timeAgo, formatDuration, parseTimestamp,
} from '@whykusanagi/corrupted-theme/time-utils';

formatTime24h();           // "14:32"
formatTime12h();           // "02:32 PM"
formatDate();              // "May 18, 2026"
formatDateTime();          // "May 18, 2026 14:32"
timeAgo(new Date(Date.now() - 300_000));  // "5m ago"
formatDuration(3661);      // "1h 1m 1s"
parseTimestamp('2026-05-18T14:32:00Z');   // Date object
```

---

### clipboard-helpers

**Module:** `@whykusanagi/corrupted-theme/clipboard-helpers`
**Source:** `src/core/clipboard-helpers.js`
**Type:** Pure function module (async)
**Since:** 0.2.0

Clipboard utilities. Guards against missing `navigator.clipboard` for SSR/Node compat. Replaces the repeated 5-line clipboard pattern in examples.

```js
import { copyWithFeedback } from '@whykusanagi/corrupted-theme/clipboard-helpers';

const btn = document.getElementById('copy-btn');
const ok  = await copyWithFeedback(btn, 'text to copy', {
  successLabel: 'COPIED!',
  durationMs:   1200,
});
// Button label temporarily changes to "COPIED!" then reverts
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `successLabel` | string | `'COPIED'` | Label shown after successful copy |
| `durationMs` | number | `1200` | Duration of success label in ms |

Returns `Promise<boolean>` — `true` if copy succeeded.

---

### url-state

**Module:** `@whykusanagi/corrupted-theme/url-state`
**Source:** `src/core/url-state.js`
**Type:** Pure function module
**Since:** 0.2.0

Round-trips HTML form state through `URLSearchParams` to produce "share this view" links. Handles text inputs, checkboxes, and radio buttons. Guards against missing DOM globals for Node compat.

```js
import {
  serializeFormToParams,
  applyParamsToForm,
  buildShareUrl,
} from '@whykusanagi/corrupted-theme/url-state';

const form = document.getElementById('settings-form');

// Serialize form → URL
const url = buildShareUrl(form, 'https://example.com/embed');
// → "https://example.com/embed?username=alice&dark=1&sounds=1"

// Apply URL params back to form
const params = new URLSearchParams(window.location.search);
applyParamsToForm(form, params);
```

| Function | Signature | Description |
|----------|-----------|-------------|
| `serializeFormToParams` | `(formEl) → URLSearchParams` | Serialize all named fields |
| `applyParamsToForm` | `(formEl, params) → void` | Apply params back to form fields |
| `buildShareUrl` | `(formEl, baseUrl?) → string` | Full absolute URL with form state |

---

### seamless-background.css

**Module:** `@whykusanagi/corrupted-theme/seamless-background`
**Source:** `src/css/seamless-background.css`
**Type:** CSS-only utility
**Since:** 0.2.0

Multi-layer parallax tiled background with depth opacity, blur, and brightness filters.

**Without `.seamless-bg-host` on a parent element, this file has no effect — safe to import even if not currently using.**

```html
<head>
  <link rel="stylesheet" href="node_modules/@whykusanagi/corrupted-theme/dist/seamless-background.css">
</head>
<body class="seamless-bg-host" style="--seamless-background-image: url('/path/to/tile.png');">
  <div class="seamless-background seamless-background-mid"></div>
  <!-- your content -->
</body>
```

**CSS variables**

| Variable | Default | Purpose |
|---|---|---|
| `--seamless-background-image` | `none` | Supply a tile with `url(...)` from your site |

**Layer classes** (apply to `.seamless-background` elements)

| Class | Opacity | Filter | Speed |
|---|---|---|---|
| `.seamless-background-base` | 0.15 | blur(2px) brightness(0.7) | 120s |
| `.seamless-background-mid` | 0.25 | blur(1px) brightness(0.8) | 90s |
| `.seamless-background-front` | 0.35 | brightness(0.9) | 60s |

**Context-specific presets**

| Class | Use Case |
|---|---|
| `.gaming-seamless` | Sidebar area only (clip-path, overlay blend) |
| `.break-seamless` | Full-screen break overlay (very subtle) |
| `.ending-seamless` | Ending overlay (slow, moderate visibility) |

**Modifier classes**

| Class | Effect |
|---|---|
| `.seamless-static` | Disables scroll animation |
| `.seamless-reverse` | Reverses scroll direction |
| `.seamless-fast` | 30s animation duration |
| `.seamless-slow` | 240s animation duration |
| `.seamless-frozen` | Pauses animation |
| `.seamless-large` | 768px tile size |
| `.seamless-small` | 384px tile size |
| `.seamless-tiny` | 256px tile size |
| `.seamless-multiply` | multiply blend mode |
| `.seamless-screen` | screen blend mode |
| `.seamless-overlay` | overlay blend mode |
| `.seamless-sidebar-only` | Mask to right 22.4% of viewport |
| `.seamless-game-area` | Mask to left 77.6% (game capture area) |
| `.seamless-parallax` | Enable parallax perspective on container |
| `.seamless-vignette` | Fixed radial vignette overlay (z-index 16) |
| `.seamless-tint-purple` | Diagonal purple/magenta tint overlay (z-index 17) |

---

## Application controls and share cards

The [studio guide](guides/studio.md) covers `application-controls`, `studio-controls` and `studio-canvas`. Each control takes a host and options. Call `destroy()` when the host is removed. Import the painter separately for fixed-size images.

### ScrollTicks

The native scroll panel needs an accessible name and a height limit. Wrap it in a frame for the decorative rail.

```html
<div class="ct-scroll-frame">
  <section class="ct-scroll-panel" aria-label="Chapter" tabindex="0" style="max-height:18rem">
    <p>Chapter text goes here.</p>
  </section>
</div>
```

```js
import { ScrollTicks } from '@whykusanagi/corrupted-theme/scroll-ticks';
const rail = new ScrollTicks(document.querySelector('.ct-scroll-panel'), { count: 13 }).init();
```

The [scroll example](../examples/components/scroll-ticks.html) shows the rail only when content overflows. Layout changes normally refresh it automatically. Use `refresh()` after a custom layout change and `destroy()` when unmounting.

### Connect a date range and a canvas

The two examples below assume `#range` and `#chart` containers and a 320 × 160 canvas with `id="card"` and `data-ct-tone="cyan"`. Import the theme stylesheet in the application entry point.

```js
import { dateRange } from '@whykusanagi/corrupted-theme/application-controls';
import { TrendChart } from '@whykusanagi/corrupted-theme/trend-chart';

const chart = new TrendChart(document.querySelector('#chart'), {
  title: 'Traffic', unit: 'Visits', points: [], summary: 'Choose a range'
}).init();
const rows = [1, 2, 3].map((value, i) => ({ time: Date.UTC(2026, 0, i + 1), value }));
const range = dateRange(document.querySelector('#range'), {
  start: '2026-01-01', end: '2026-01-03',
  onChange({ from, until }) {
    const points = rows.filter(p => p.time >= from && p.time < until);
    chart.setData(points, points.reduce((n, p) => n + p.value, 0) + ' visits');
  }
});
```

`onChange` runs on mount and on valid date changes. Call `range.destroy()` and `chart.destroy()` on teardown. Dates are inclusive UTC days. The upper millisecond bound is exclusive.

```js
import { studioPainter, studioPalette } from '@whykusanagi/corrupted-theme/studio-canvas';

await document.fonts.ready;
const card = document.querySelector('#card');
const ctx = card.getContext('2d');
const palette = studioPalette('cyan', card);
ctx.fillStyle = palette.surface;
ctx.fillRect(0, 0, card.width, card.height);
const painter = studioPainter(ctx, { palette, seed: 1 });
painter.headline('title', 'Traffic', { x: 16, y: 16, width: 288, height: 80 }, { size: 48 });
painter.meter('progress', 0.75, { x: 16, y: 120, width: 288, height: 8 });
```

<!-- MANIFEST:START -->
## JavaScript API

Full manifest: `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/dist/manifest.json` · LLM surface: `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/dist/llms.txt`
Version 0.5.0 · 66 JavaScript exports

Container expectations: overlay-suite and block components position themselves
absolutely inside their container, so give the container `position: relative`
and a size. The full-viewport canvas transitions render `position: fixed` and
ignore container geometry. Every option below is parsed from the source JSDoc.

Canvas components (`corrupted-globe`, `corrupted-graph`, `audio-spectrum`) take
a `<canvas>` and size their backing store for the display. Give the canvas a
size in CSS; a bare `<canvas width="600">` with no CSS size also works, but its
layout box is then pinned to that first measurement rather than staying
responsive.

The CDN URLs below resolve against the published `@latest`. Working from a
checkout of this repo, or against a version that is not published yet, import
from the local tree instead — e.g.
`import { CorruptedGlobe } from '../src/lib/corrupted-globe.js'`.

| Import | API | Purpose |
|---|---|---|
| `@whykusanagi/corrupted-theme/gallery` | initGallery, destroyGallery | gallery.js — Gallery System with Lightbox and NSFW Support |
| `@whykusanagi/corrupted-theme/lightbox` | Lightbox | lightbox.js — Standalone Lightbox for the Corrupted Theme |
| `@whykusanagi/corrupted-theme/countdown` | initCountdown, destroyCountdown | countdown-widget.js — Event Countdown Widget with Configurable Shapes |
| `@whykusanagi/corrupted-theme/typing-animation` | — | Typing Animation with Buffer Corruption |
| `@whykusanagi/corrupted-theme/corrupted-text` | — | Corrupted Text Animation |
| `@whykusanagi/corrupted-theme/corruption-loading` | resetLoadingTimer, showCorruptionLoading, cancelLoading | Corruption Loading Animation A dramatic loading screen with corrupted text, glyphs, and multi-language phrases |
| `@whykusanagi/corrupted-theme/character-corruption` | corruptTextJapanese, corruptTextSemantic, initAutoCorruption, stopAutoCorruption | Character-Level Japanese Corruption Matches Celeste CLI's CorruptTextJapanese() implementation |
| `@whykusanagi/corrupted-theme/components-js` | initAccordions, toggleCollapse, showCollapse, hideCollapse | Component Helpers JavaScript utilities for interactive Bootstrap-equivalent components |
| `@whykusanagi/corrupted-theme/carousel` | initCarousel, destroyCarousel | Carousel / Slideshow Component |
| `@whykusanagi/corrupted-theme/corrupted-globe` | CorruptedGlobe | CorruptedGlobe — orthographic wireframe globe with great-circle arcs. |
| `@whykusanagi/corrupted-theme/corrupted-graph` | CorruptedGraph | CorruptedGraph — node-and-edge graph on canvas, in the corrupted aesthetic. |
| `@whykusanagi/corrupted-theme/micro-gfx` | fitTitle, MicroGfx | MicroGfx — seeded generative instrument graphics. |
| `@whykusanagi/corrupted-theme/corrupted-flares` | CorruptedFlares, FLARE_RECIPES, FLARE_GRID | CorruptedFlares — geometric micro-VFX flares that decay on their own clock, for compositing over video, artwork or a transparent overlay layer. |
| `@whykusanagi/corrupted-theme/abyss-effects` | createAbyssEffect, ABYSS_EFFECTS | Seekable Canvas 2D effects for transparent overlays and sprite dissolves. |
| `@whykusanagi/corrupted-theme/canvas-seek` | createFrameClock, createDissolve | Frame-deterministic canvas rendering. |
| `@whykusanagi/corrupted-theme/lipsync` | rms, smoothRms, mouthTarget, approach | Audio amplitude envelope — RMS → smoothing → clamped 0..1 target. |
| `@whykusanagi/corrupted-theme/audio-spectrum` | AudioSpectrum | AudioSpectrum — canvas spectrum driven by real audio. |
| `@whykusanagi/corrupted-theme/corrupted-vortex` | — | src/lib/corrupted-vortex.js |
| `@whykusanagi/corrupted-theme/corrupted-particles` | CorruptedParticles | src/lib/corrupted-particles.js |
| `@whykusanagi/corrupted-theme/corruption-charsets` | CorruptionCharsets | CorruptionCharsets |
| `@whykusanagi/corrupted-theme/decrypt-reveal` | DecryptReveal, decodeText | DecryptReveal |
| `@whykusanagi/corrupted-theme/crt-effects` | CRTEffects, injectCRTStyles, applyCRTGlow | src/lib/crt-effects.js |
| `@whykusanagi/corrupted-theme/animation-blocks` | TitleDecoder, ProgressBar, ScanlineSweep, TerminalBoot | Animation Building Blocks ========================= Ten modular animation components that compose into full transition scenes |
| `@whykusanagi/corrupted-theme/corrupted-particles-background` | CorruptedParticlesBackground | src/lib/corrupted-particles-background.js |
| `@whykusanagi/corrupted-theme/random-utils` | randomPick, randomInt, randomFloat, randomVariance | Random utility functions |
| `@whykusanagi/corrupted-theme/time-utils` | formatTime24h, formatTime12h, formatDate, formatDateTime | Time utility functions |
| `@whykusanagi/corrupted-theme/clipboard-helpers` | copyWithFeedback | Clipboard helper utilities. |
| `@whykusanagi/corrupted-theme/url-state` | serializeFormToParams, applyParamsToForm, buildShareUrl | URL state serialization helpers. |
| `@whykusanagi/corrupted-theme/websocket-manager` | WebSocketManager | WebSocketManager — auto-reconnecting WebSocket wrapper. |
| `@whykusanagi/corrupted-theme/toast` | Toast | Toast — singleton notification helper. |
| `@whykusanagi/corrupted-theme/responsive-nav` | ResponsiveNav | ResponsiveNav — keyboard and mobile disclosure controls for a labelled navbar with real links. |
| `@whykusanagi/corrupted-theme/page-header` | PageHeader | PageHeader — optional renderer for the CSS page header. |
| `@whykusanagi/corrupted-theme/build-guide` | BuildGuide | BuildGuide — a responsive character sheet and a fixed-width PNG for sharing |
| `@whykusanagi/corrupted-theme/game-guide` | GameGuide, GuideTabs, GameCatalog, GameProfile | GameGuide — configurable game sites with an interactive roster, equipment, teams and crafting. |
| `@whykusanagi/corrupted-theme/data-explorer` | DataExplorer | DataExplorer — filter and inspect tabular records with shareable views. |
| `@whykusanagi/corrupted-theme/data-table` | DataTable | DataTable — searchable, sortable native table with paged rows and a full filtered snapshot. |
| `@whykusanagi/corrupted-theme/trend-chart` | TrendChart | TrendChart — one time series on an elapsed UTC axis, with gaps and an exact-value table. |
| `@whykusanagi/corrupted-theme/heatmap` | Heatmap | Heatmap — an accessible matrix of exact numbers, with a five-step scale and explicit missing values. |
| `@whykusanagi/corrupted-theme/http-errors` | getHttpError, httpErrors, defaultHttpError | Return the copy for a status code, or the generic fallback for an unlisted code. |
| `@whykusanagi/corrupted-theme/clock-widget` | ClockWidget | ClockWidget — cycling multi-timezone clock display. |
| `@whykusanagi/corrupted-theme/event-bar` | EventBar | EventBar — horizontal status row with label + content + optional icon. |
| `@whykusanagi/corrupted-theme/logo-banner` | LogoBanner | LogoBanner — positioned logo with optional subtitle and reveal animation. |
| `@whykusanagi/corrupted-theme/scroll-ticks` | ScrollTicks | ScrollTicks — a decorative position rail beside a native vertical scroller. |
| `@whykusanagi/corrupted-theme/application-controls` | filePicker, filterChips, detailDrawer, resultRegion | Native form controls, accessible results and UTC ranges |
| `@whykusanagi/corrupted-theme/studio-controls` | portraitSelector, voicePlayer, frameControls, slotRows | Studio inputs for portraits, clips, framing and repeatable rows |
| `@whykusanagi/corrupted-theme/studio-canvas` | studioPalette, frameGeometry, drawPortrait, analyzeRegions | Opt-in still graphics for posters and cards |
| `@whykusanagi/corrupted-theme/png-export` | exportElementAsPng, loadExportImage | Export a DOM element to a PNG file. |
| `@whykusanagi/corrupted-theme/nsfw-reveal` | NsfwReveal | NsfwReveal — blur-until-clicked overlay. |
| `@whykusanagi/corrupted-theme/phrase-cycle` | PhraseCycle | PhraseCycle — discrete phrase-state cycling primitive. |
| `@whykusanagi/corrupted-theme/chromatic-pulse` | ChromaticPulse | ChromaticPulse — RGB-split chromatic-aberration pulse on any element. |
| `@whykusanagi/corrupted-theme/binary-particles` | BinaryParticles | BinaryParticles — rising binary/hex/phrase token field. |
| `@whykusanagi/corrupted-theme/glitch-title-card` | GlitchTitleCard | GlitchTitleCard — █▓▒░ buffer-fill intro/outro title cards. |
| `@whykusanagi/corrupted-theme/terminal-takeover` | TerminalTakeover | TerminalTakeover — container-filling "system corrupted" terminal card (size the container to the viewport for a full-screen takeover). |
| `@whykusanagi/corrupted-theme/stream-ticker` | StreamTicker | StreamTicker — ambient corner logo + scrolling corruption ticker. |
| `@whykusanagi/corrupted-theme/corrupted-mandala` | CorruptedMandala | CorruptedMandala — procedural SVG sacred-geometry background. |
| `@whykusanagi/corrupted-theme/abyssal-seal` | AbyssalSeal, mottoState, mottoCycle, mountHeaderSeal | AbyssalSeal — procedural SVG "seal of office" in CorruptedMandala's visual language. |
| `@whykusanagi/corrupted-theme/terminal-vocab` | generateHex, generateKatakana, generateHiragana, getRandomCharacter | Terminal vocabulary + charset generators for transition effects. |
| `@whykusanagi/corrupted-theme/abyssal-cables` | AbyssalCableSystem | Abyssal Cables - Tentacle/Cable System for Neural Corruption Transitions |
| `@whykusanagi/corrupted-theme/geometric-morpher` | GeometricMorpher | Geometric Morpher Transition - ENHANCED WITH BUILDING BLOCKS |
| `@whykusanagi/corrupted-theme/neural-deserializer` | NeuralDeserializer | Neural Deserializer Transition - ENHANCED |
| `@whykusanagi/corrupted-theme/spectrum-terminal` | SpectrumTerminal | Spectrum Terminal Transition - ENHANCED WITH BUILDING BLOCKS |
| `@whykusanagi/corrupted-theme/transitions` | GlitchCascade, RadialGlitch, GridCorruption, TerminalMatrix | Composite transitions barrel — 12 thin scene transitions composed from animation-blocks building blocks |
| `@whykusanagi/corrupted-theme/scroll-decode` | ScrollDecode | ScrollDecode — text decodes as it scrolls into view. |
| `@whykusanagi/corrupted-theme/corrupted-timeline` | CorruptedTimeline | CorruptedTimeline — sequence animation blocks into one orchestrated scene. |
| `@whykusanagi/corrupted-theme/glitch-stagger-grid` | GlitchStaggerGrid | GlitchStaggerGrid — Pattern 4: staggered grid corruption. |
| `@whykusanagi/corrupted-theme/corruption-easings` | EASINGS, STAGGER | Corruption easing + stagger presets. |

### `gallery`

gallery.js — Gallery System with Lightbox and NSFW Support

- npm: `import { initGallery } from '@whykusanagi/corrupted-theme/gallery'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/gallery.js`
- Functions:
  - `initGallery(selector = '.gallery-container', options = {})` → `Gallery` — Initializes a gallery instance
    - `selector` (default `'.gallery-container'`): `string|HTMLElement` — Gallery container selector or element
    - `options` (default `{}`): `Object` — Configuration options
    - returns: Gallery instance with filter, openLightbox, closeLightbox, destroy, etc.
  - `destroyGallery(instance)` — Destroys a gallery instance. If no instance is passed, destroys the default instance.
    - `instance`: `Gallery` — Gallery instance to destroy

### `lightbox`

lightbox.js — Standalone Lightbox for the Corrupted Theme

- npm: `import { Lightbox } from '@whykusanagi/corrupted-theme/lightbox'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/lightbox.js`
- Constructor: `new Lightbox(_unused, options = {})`
- Methods:
  - `setImages(images)` — Replace the image list. Accepts the same shape gallery.js produces: `{ src, alt, caption, isNsfw, [element], [originalIndex] }`
    - `images`: `Array<object>`
  - `open(index)` — Open the lightbox at the given index.
    - `index`: `number`
  - `close()` — Close the lightbox.
  - `navigate(direction)` — Navigate to the next (+1) or previous (-1) image.
    - `direction`: `number` — 1 or -1
  - `destroy()` — Remove DOM element, cancel all event listeners, and release state.

### `countdown`

countdown-widget.js — Event Countdown Widget with Configurable Shapes

- npm: `import { initCountdown } from '@whykusanagi/corrupted-theme/countdown'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/countdown-widget.js`
- Properties:
  - `title`: `string` — Title displayed above countdown
  - `eventDate`: `string` — ISO 8601 date string for target time
  - `[completedMessage]`: `string` — Message shown when countdown ends
  - `[character]`: `CharacterConfig` — Character image configuration
  - `[popup]`: `PopupConfig` — Popup message configuration
  - `image`: `string` — Character image URL or path
  - `[rotation=0]`: `number` — Image rotation in degrees
  - `[objectPosition]`: `string` — CSS object-position value
  - `[background]`: `BackgroundConfig` — Shape background config
  - `[overlay]`: `OverlayConfig` — Overlay image config
  - `[type='diamond']`: `string` — Shape type
  - `[color]`: `string` — CSS background value
  - `[borderColor]`: `string` — Hex color for border
  - `[image]`: `string` — Overlay image URL
  - `[position='behind']`: `string` — 'behind' or 'front'
  - `[animation]`: `string` — Animation type ('float' or null)
  - `[rotation]`: `number` — Overlay rotation
  - `message`: `string` — Plain text for popup
  - `[frequency=10000]`: `number` — Ms between popups
  - `[duration=5000]`: `number` — Ms popup stays visible
  - `[colors]`: `Object` — Popup color overrides
- Functions:
  - `initCountdown(options = {})` → `Promise<Object>` — Initializes the countdown widget
    - `options`: `Object` — Initialization options
    - `options.event`: `string` — Event name to load config from JSON
    - `options.config`: `CountdownConfig` — Inline configuration
    - `options.containerId`: `string` — Container element ID
    - `options.configPath`: `string` — Path to config JSON files
    - `options.assetBasePath`: `string` — Base path for assets
    - returns: Widget API
  - `destroyCountdown()` — Destroys the countdown widget and cleans up resources

| Option | Type | Default | Description |
|---|---|---|---|
| `event` | `string` |  | Event name to load config from JSON |
| `config` | `CountdownConfig` |  | Inline configuration |
| `containerId` | `string` |  | Container element ID |
| `configPath` | `string` |  | Path to config JSON files |
| `assetBasePath` | `string` |  | Base path for assets |

### `typing-animation`

Typing Animation with Buffer Corruption

- npm: `import * as component from '@whykusanagi/corrupted-theme/typing-animation'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/typing-animation.js`

_SFW Mode (Default)_

```javascript
const element = document.querySelector('.typing-text');
const typing = new TypingAnimation(element, {
  duration: 2000,         // 2s total regardless of text length
  loop: true,
  loopDelay: 1500,
  // nsfw: false (default - SFW phrases only)
});

typing.start('Neural corruption detected...');
```

_NSFW Mode (Explicit Opt-in)_

```javascript
// Adults only (18+)
const typing = new TypingAnimation(element, {
  nsfw: true  // Explicit opt-in for NSFW phrases
});
```

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number\|null` | `null` | Total ms for one typing pass. When set, char interval = max(33, duration/length). Takes priority over typingSpeed. |
| `typingSpeed` | `number` | `12` | Chars/sec; used only when duration is null. |
| `bufferEnabled` | `boolean` | `true` | Show always-on buffer corruption phrase. Set false for a clean typewriter effect with no buffer. |
| `bufferFlickerSpeed` | `number` | `100` | ms between buffer phrase swaps (independent of char-advance rate). |
| `loop` | `boolean` | `false` | Automatically restart after loopDelay ms. |
| `loopDelay` | `number` | `1500` | ms to hold settled text before restarting. |
| `nsfw` | `boolean` | `false` | Enable NSFW phrases (explicit opt-in required) |
| `onComplete` | `Function` | `null` | Callback when typing completes |
| `glitchChance` | `number` |  | DEPRECATED. Ignored; buffer is always-on. Fires a one-time console.warn per page load. Use bufferEnabled: false to disable buffer. |

### `corrupted-text`

Corrupted Text Animation

- npm: `import * as component from '@whykusanagi/corrupted-theme/corrupted-text'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/corrupted-text.js`
- Browser-only: touches `document` at import time (do not import in Node/SSR)

_Basic Usage (Auto-initialization via data attributes)_

```html
<span class="corrupted-multilang"
      data-english="Hello World"
      data-romaji="konnichiwa"
      data-hiragana="こんにちは"
      data-katakana="コンニチハ"
      data-kanji="今日は">
</span>
```

_Manual Initialization_

```javascript
const element = document.querySelector('.my-text');
const corrupted = new CorruptedText(element, {
  duration: 3000,
  cycleDelay: 100,
  loop: true
});

// Control playback
corrupted.start();
corrupted.stop();
corrupted.restart();
corrupted.settle('Final Text');
```

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `3000` | Total animation duration in milliseconds |
| `cycleDelay` | `number` | `100` | Delay between character corruption steps (ms) |
| `startDelay` | `number` | `0` | Initial delay before animation starts (ms) |
| `loop` | `boolean` | `true` | Whether to loop through variants continuously |
| `finalText` | `string\|null` | `null` | Text to settle on after cycle (if loop=false) |

### `corruption-loading`

Corruption Loading Animation A dramatic loading screen with corrupted text, glyphs, and multi-language phrases

- npm: `import { resetLoadingTimer } from '@whykusanagi/corrupted-theme/corruption-loading'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/corruption-loading.js`
- Functions:
  - `resetLoadingTimer()` — Allow the next unforced call to play, without changing other site storage.
  - `showCorruptionLoading(options = {})` — Show the loading screen, or return false if the playback interval has not elapsed.
    - `options`: `object` — Playback settings
    - `options.nsfw` (default `false`): `boolean` — Opt in to explicit background phrases
    - `options.force` (default `false`): `boolean` — Play even during the waiting period
    - `options.duration` (default `8000`): `number` — Milliseconds before fading
    - `options.checkInterval` (default `72`): `number` — Hours between unforced plays
  - `cancelLoading()` — Stop all pending animation timers and remove the loading screen and its styles.

| Option | Type | Default | Description |
|---|---|---|---|
| `nsfw` | `boolean` | `false` | Opt in to explicit background phrases |
| `force` | `boolean` | `false` | Play even during the waiting period |
| `duration` | `number` | `8000` | Milliseconds before fading |
| `checkInterval` | `number` | `72` | Hours between unforced plays |

### `character-corruption`

Character-Level Japanese Corruption Matches Celeste CLI's CorruptTextJapanese() implementation

- npm: `import { corruptTextJapanese } from '@whykusanagi/corrupted-theme/character-corruption'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/character-corruption.js`
- Functions:
  - `corruptTextJapanese(text, intensity = 0.3)` → `string` — Corrupt text with character-level Japanese mixing
    - `text`: `string` — English text to corrupt
    - `intensity` (default `0.3`): `number` — Corruption intensity (0.0-0.45)
    - returns: Corrupted text with Japanese characters mixed in
  - `corruptTextSemantic(text, context = 'default', intensity = 0.3)` → `string` — Semantic corruption with context-aware character selection.
    - `text`: `string` — Text to corrupt
    - `context` (default `'default'`): `string` — One of SEMANTIC_CONTEXTS, or 'default'
    - `intensity` (default `0.3`): `number` — Corruption intensity, 0..1
    - returns: Contextually corrupted text
  - `initAutoCorruption()` — Auto-corrupt DOM elements with data attributes
  - `stopAutoCorruption(element)` — Stop auto-corruption for a specific element
    - `element`: `HTMLElement` — Element to stop corrupting
  - `restartAutoCorruption(element)` — Restart auto-corruption for a specific element
    - `element`: `HTMLElement` — Element to restart corruption
  - `destroyAllAutoCorruption()` — Stop all active auto-corruption intervals
  - `createCorruptedElement(text, options = {})` → `HTMLElement` — Utility: Create a corrupted text element
    - `text`: `string` — Original text
    - `options` (default `{}`): `Object` — Configuration options
    - `options.intensity` (default `0.35`): `number` — Corruption intensity
    - `options.interval` (default `3000`): `number` — Re-corruption interval (0 = no repeat)
    - `options.className` (default `''`): `string` — Additional CSS classes
    - `options.tag` (default `'span'`): `string` — HTML tag to create
    - returns: Created element with auto-corruption
  - `getRandomPhrase(category, subcategory = null)` → `string` — Get a random phrase from a specific category
    - `category`: `string` — Category from CORRUPTION_PHRASES or PERSONALITY_PHRASES
    - `subcategory`: `string` — Subcategory (for PERSONALITY_PHRASES: 'english', 'japanese', 'romaji')
    - returns: Random phrase from the category

| Option | Type | Default | Description |
|---|---|---|---|
| `intensity` | `number` | `0.35` | Corruption intensity |
| `interval` | `number` | `3000` | Re-corruption interval (0 = no repeat) |
| `className` | `string` | `''` | Additional CSS classes |
| `tag` | `string` | `'span'` | HTML tag to create |

### `components-js`

Component Helpers JavaScript utilities for interactive Bootstrap-equivalent components

- npm: `import { initAccordions } from '@whykusanagi/corrupted-theme/components-js'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/components.js`
- Functions:
  - `initAccordions()` — Initialize all accordions on the page Auto-called on DOMContentLoaded
  - `toggleCollapse(element)` — Toggle a collapse element
    - `element`: `HTMLElement|string` — Element or selector
  - `showCollapse(element)` — Show a collapse element
    - `element`: `HTMLElement|string` — Element or selector
  - `hideCollapse(element)` — Hide a collapse element
    - `element`: `HTMLElement|string` — Element or selector
  - `showToast(options)` → `HTMLElement` — Show a toast notification
    - `options`: `Object` — Toast configuration
    - returns: Toast element
  - `openModal(selector)` — Open a modal by selector
    - `selector`: `string|HTMLElement`
  - `closeModal(selector)` — Close a modal by selector
    - `selector`: `string|HTMLElement`
  - `destroyComponents()` — Destroy all component managers and clean up listeners. Removes all tracked listeners from auto-initialization and managers.

| Option | Type | Default | Description |
|---|---|---|---|
| `type` | `string` | `'info'` | Toast type (success, warning, error, info) |
| `duration` | `number` | `5000` | Auto-dismiss duration (0 = no auto-dismiss) |
| `onClose` | `Function` |  | Callback when toast is closed |

### `carousel`

Carousel / Slideshow Component

- npm: `import { initCarousel } from '@whykusanagi/corrupted-theme/carousel'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/carousel.js`
- Functions:
  - `initCarousel(selector = '.carousel', options = {})` → `Carousel` — Initialize a carousel instance
    - `selector` (default `'.carousel'`): `string|HTMLElement` — Carousel container
    - `options` (default `{}`): `Object` — Configuration options
    - returns: Carousel instance
  - `destroyCarousel(instance)` — Destroy a carousel instance
    - `instance`: `Carousel` — Instance to destroy (default: first created)

| Option | Type | Default | Description |
|---|---|---|---|
| `autoplay` | `boolean` | `false` | Auto-advance slides |
| `interval` | `number` | `5000` | Autoplay interval in ms |
| `indicators` | `boolean` | `true` | Show dot indicators |
| `controls` | `boolean` | `true` | Show prev/next controls |
| `keyboard` | `boolean` | `true` | Enable keyboard navigation |
| `touch` | `boolean` | `true` | Enable touch/swipe |
| `pauseOnHover` | `boolean` | `true` | Pause autoplay on hover |

### `corrupted-globe`

CorruptedGlobe — orthographic wireframe globe with great-circle arcs.

- npm: `import { CorruptedGlobe } from '@whykusanagi/corrupted-theme/corrupted-globe'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/corrupted-globe.js`
- Constructor: `new CorruptedGlobe(canvas, options = {})`
- Methods:
  - `init()`
  - `start()` → `this` — Start the animation loop. Idempotent. Under reduced motion this paints one settled, readable frame instead of looping — the accessibility contract is a stable end state, not no output.
  - `stop()` — Stop the animation loop. Reusable.
  - `destroy()` — Tear down and release references. Not reusable after.
  - `setPoints(points)` → `this` — Replace the static marker set. Invalid coordinates are dropped with a warning rather than silently, so bad data is visible in the console.
    - `points`: `Array<{lat:number,lon:number,weight?:number,color?:string}>`
  - `fire(from, opts = {})` → `this` — Launch an arc. Travels `from` → `to` (defaults to `options.origin`).
    - `from`: `{lat:number,lon:number}`
    - `opts`: `object`
    - `opts.to`: `{lat:number,lon:number}` — Endpoint; defaults to origin
    - `opts.weight`: `number` — 0..1, drives width and ramp colour
    - `opts.color`: `string` — Explicit colour, overrides the ramp
  - `rampColor(weight)` → `string` — Map a normalised weight onto the palette ramp.
    - `weight`: `number` — 0..1
    - returns: rgba colour
  - `proj(lat, lon, r = 1)` → `{x:number,y:number,vis:boolean,z:number}` — Project lat/lon onto the canvas.
    - `lat`: `number`
    - `lon`: `number`
    - `r`: `number` — Radius multiplier; > 1 lifts the point off the surface
  - `CorruptedGlobe.greatCircle(lat1, lon1, lat2, lon2, t)` → `[number, number]` _(static — call on the class, not an instance)_ — Great-circle interpolation via slerp on unit vectors.
    - `lat1`: `number`
    - `lat2`: `number`
    - `t`: `number` — 0..1
    - returns: [lat, lon]

_Traffic converging on one location_

```js
import { CorruptedGlobe } from '@whykusanagi/corrupted-theme/corrupted-globe';
const globe = new CorruptedGlobe(canvasEl, {
  origin: { lat: 37.77, lon: -122.42 },
  points: [{ lat: 51.5, lon: -0.13, weight: 0.8 }],
});
globe.start();
globe.fire({ lat: 51.5, lon: -0.13 }, { weight: 0.8 });
```

| Option | Type | Default | Description |
|---|---|---|---|
| `origin` | `{lat:number,lon:number}` | `{lat:0,lon:0}` | Default arc endpoint |
| `points` | `Array<{lat:number,lon:number,weight?:number,color?:string}>` | `[]` | Static markers |
| `spin` | `number` | `0.0009` | Rotation in radians per ms; 0 = static |
| `tilt` | `number` | `-18` | Axial tilt in degrees |
| `radius` | `number` | `0.38` | Globe radius as a fraction of min(w, h) |
| `graticule` | `{parallels:number,meridians:number}\|false` |  | Grid step in degrees |
| `arc` | `{lift:number, duration:number, trail:number, steps:number, impactRing:boolean}` |  | arc flight behaviour; see the arc.* entries below |
| `palette` | `object` |  | Colour overrides; see DEFAULT_PALETTE |
| `maxArcs` | `number` | `200` | Cap on queued arcs; the oldest is dropped past it |
| `interactive` | `{drag:boolean}` |  | Pointer drag to rotate |
| `reducedMotion` | `boolean\|'auto'` | `'auto'` | Honour prefers-reduced-motion |

### `corrupted-graph`

CorruptedGraph — node-and-edge graph on canvas, in the corrupted aesthetic.

- npm: `import { CorruptedGraph } from '@whykusanagi/corrupted-theme/corrupted-graph'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/corrupted-graph.js`
- Constructor: `new CorruptedGraph(canvas, options = {})`
- Methods:
  - `init()`
  - `setData({ nodes = [], edges = [] } = {})` → `this` — Replace the graph. Layout runs synchronously here, not per frame.
    - `data`: `{nodes:Array, edges:Array}`
  - `layout()` → `this` — Recompute node positions. Called by setData; call again after changing `options.layout`.
  - `start()` — Start the render loop. Idempotent.
  - `stop()` — Stop the render loop. Reusable.
  - `destroy()` — Tear down and release references. Not reusable after.
  - `setFilter(fn)` — Dim everything the predicate rejects. `null` clears.
    - `fn`: `((node:object)=>boolean)|null`
  - `search(query)` — Convenience filter over id and type. Empty string clears.
    - `query`: `string`
  - `focus(id)` — Centre the view on a node by id.
  - `fit()` — Reset pan and zoom so the whole graph is in frame.
  - `nodeAt(x, y)` — The node under a canvas-space point, or null.
  - `reheat(alpha = 0.4)` — Reheat so the graph responds to an interaction.

_Bipartite — accounts on the left, shared attributes on the right_

```js
import { CorruptedGraph } from '@whykusanagi/corrupted-theme/corrupted-graph';
const g = new CorruptedGraph(canvasEl, {
  nodes: [{ id: 'a1', type: 'account' }, { id: 'ip:1.2.3.4', type: 'ip' }],
  edges: [{ source: 'a1', target: 'ip:1.2.3.4' }],
  layout: 'bipartite',
  bipartite: { leftTypes: ['account'] },
});
g.start();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `nodes` | `Array<{id:string,type?:string,weight?:number,x?:number,y?:number}>` | `[]` |  |
| `edges` | `Array<{source:string\|number,target:string\|number,weight?:number}>` | `[]` |  |
| `layout` | `'force'\|'bipartite'\|'fixed'` | `'force'` |  |
| `force` | `{charge:number, linkDistance:number, linkStrength:number, gravity:number, damping:number, alphaMin:number, maxTicks:number}` |  | charge is negative (repulsion, default -120); linkDistance is the spring rest length in layout units (default 40) |
| `bipartite` | `{leftTypes:string[], gap:number, sort:'degree'\|'weight'\|'id'}` |  | leftTypes are node `type` values placed in the left column; gap is column separation as a fraction of width (default 0.6); sort orders each column (default 'degree') |
| `nodeShape` | `'glyph'\|'circle'` | `'glyph'` |  |
| `glyphSet` | `string` | `'katakana'` | CorruptionCharsets key |
| `nodeColors` | `Object<string,string>` |  | node type → colour |
| `edgeStyle` | `'line'\|'cable'` | `'cable'` |  |
| `labels` | `'none'\|'hover'\|'always'` | `'hover'` |  |
| `labelDecode` | `boolean` | `true` | decode labels out of corruption on hover |
| `idleGlitch` | `number` | `0.02` | per-frame chance a glyph re-rolls |
| `interactive` | `{pan:boolean, zoom:boolean, hover:boolean, select:boolean, drag:boolean}` |  | all default true; drag applies to force layout only |
| `padding` | `number\|{top:number,right:number,bottom:number,left:number}` | `26` | inset from the canvas edge |
| `maxNodes` | `number` | `2000` | hard cap; excess is dropped with a warning |
| `maxEdges` | `number` | `8000` | hard cap; excess is dropped with a warning |
| `reducedMotion` | `boolean\|'auto'` | `'auto'` |  |
| `onSelect` | `Function\|null` |  | (node\|null) => void; caller owns any HTML |
| `onHover` | `Function\|null` |  | (node\|null) => void |

### `micro-gfx`

MicroGfx — seeded generative instrument graphics.

- npm: `import { fitTitle } from '@whykusanagi/corrupted-theme/micro-gfx'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/micro-gfx.js`
- Properties:
  - `formats`: `object` — Named pixel sizes for the `format` option: `card` 1200x630, `banner` 1500x500, `poster` 1080x1350, `portrait` 1080x1920, `square` 1080x1080. Pass `{w, h}` for anything else.
  - `themes`: `string[]` — Valid `theme` values: magenta, violet, mono, void. All four are dark grounds; use `polarity: 'paper'` for a pale one.
  - `primitives`: `string[]` — Valid `primitives` entries: barcode, dotMatrix, gaugeStack, histogram, coordReadout, dimension, sparkline, keyValue, qr.
- Functions:
  - `fitTitle(title, available, opts = {})` → `{ size: number, text: string }` — Fit a title to the width available inside the frame rails.
    - `title`: `string`
    - `available`: `number` — px between the rails
    - `opts`: `object`
    - `opts.max` (default `44`): `number` — starting font-size
    - `opts.min` (default `28`): `number` — floor; below this the card reads as a caption
    - `opts.advance` (default `0.6`): `number` — Latin advance as a fraction of size;
- `MicroGfx` methods:
  - `MicroGfx.generate(options = {})` → `{svg:string, node:SVGSVGElement, seed:number, width:number, height:number}` — Build one artwork.
    - `options` (default `{}`): `object`
    - `options.seed` (default `null`): `number|null` — null picks one; the seed used is returned
    - `options.format` (default `'card'`): `'card'|'banner'|'poster'|'portrait'|'square'|{w:number,h:number}` — see MicroGfx.formats for pixel sizes
    - `options.theme` (default `'magenta'`): `'magenta'|'violet'|'mono'|'void'|object` — colour set; all four are dark grounds, use polarity for a pale one
    - `options.polarity`: `'dark'|'paper'` — 'paper' gives a pale ground with dark ink; omit to let the seed choose
    - `options.layers`: `object` — base, halftone, rails, scanlines, glyphs
    - `options.primitives`: `string[]` — which instrument primitives to place
    - `options.density` (default `0.5`): `number` — 0..1, how much of the frame primitives fill
    - `options.degrade`: `{warp:number,erode:number,grain:number}` — Pattern 5 knobs, each 0..1
    - `options.text`: `{title:string,eyebrow:string,serial:string,nameplate:string}` — each field independently optional; caller strings are set as element text, never parsed as markup
    - `options.nsfw` (default `false`): `boolean` — allow NSFW phrases in the glyph layer
  - `MicroGfx.mount(element, result)` — Append the artwork to an element, replacing anything already there. This is the only supported DOM path — it appends nodes, never markup.
    - `element`: `Element`
    - `result`: `{node:SVGSVGElement}` — from generate()
  - `MicroGfx.toPNG(result, opts = {})` → `Promise<Blob>` — Rasterise to PNG.
    - `result`: `{node:SVGSVGElement,width:number,height:number}` — from generate()
    - `opts` (default `{}`): `object`
    - `opts.scale` (default `1`): `number` — resolution multiplier; 2 renders a 1200x630 card as a 2400x1260 PNG. The vector artwork is re-rasterised at the larger size, so it stays sharp rather than being upscaled.

```js
import { MicroGfx } from '@whykusanagi/corrupted-theme/micro-gfx';
const art = MicroGfx.generate({ seed: 1234, format: 'poster' });
MicroGfx.mount(document.querySelector('#stage'), art);
const blob = await MicroGfx.toPNG(art, { scale: 2 });
```

| Option | Type | Default | Description |
|---|---|---|---|
| `seed` | `number\|null` | `null` | null picks one; the seed used is returned |
| `format` | `'card'\|'banner'\|'poster'\|'portrait'\|'square'\|{w:number,h:number}` | `'card'` | see MicroGfx.formats for pixel sizes |
| `theme` | `'magenta'\|'violet'\|'mono'\|'void'\|object` | `'magenta'` | colour set; all four are dark grounds, use polarity for a pale one |
| `polarity` | `'dark'\|'paper'` |  | 'paper' gives a pale ground with dark ink; omit to let the seed choose |
| `layers` | `object` |  | base, halftone, rails, scanlines, glyphs |
| `primitives` | `string[]` |  | which instrument primitives to place |
| `density` | `number` | `0.5` | 0..1, how much of the frame primitives fill |
| `degrade` | `{warp:number,erode:number,grain:number}` |  | Pattern 5 knobs, each 0..1 |
| `text` | `{title:string,eyebrow:string,serial:string,nameplate:string}` |  | each field independently optional; caller strings are set as element text, never parsed as markup |
| `nsfw` | `boolean` | `false` | allow NSFW phrases in the glyph layer |

### `corrupted-flares`

CorruptedFlares — geometric micro-VFX flares that decay on their own clock, for compositing over video, artwork or a transparent overlay layer.

- npm: `import { CorruptedFlares } from '@whykusanagi/corrupted-theme/corrupted-flares'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/corrupted-flares.js`
- Constructor: `new CorruptedFlares(container, options = {})`
- Methods:
  - `start()` → `this` — Start the live loop. Idempotent. @returns {this}
  - `settle()` → `this` — Jump straight to the settled end state: every cell white and static. This is the readable endpoint Core Tenet 2 requires, and the static fallback the accessibility guidance asks for.
  - `restart()` → `this` — Rewind to the corruption event and run again.
  - `renderFrame(frameIdx, fps = 60)` — Deterministic frame for video export.
    - `frameIdx`: `number`
    - `fps`: `number`
  - `renderAt(clock)` — Render the frame a `createFrameClock` is sitting on. Lets an offline exporter drive the board off the same clock as everything else in the composition, so a scrubbed preview and a captured frame agree.
    - `clock`: `{frame: number, fps: number}`
  - `toPNG(opts = {})` → `Promise<Blob>` — Export the current frame as a PNG blob. Transparent wherever nothing was drawn when `plate: false`, so the result composites directly.
    - `opts`: `object`
    - `opts.scale`: `number` — Multiplier on the board's CSS size
  - `stop()` — Stop the loop; leaves last frame visible.
  - `destroy()` — Stop and remove the canvas. Not reusable.
  - `CorruptedFlares.draw(ctx, name, t, opts = {})` _(static — call on the class, not an instance)_ — Draw one recipe into an existing context, origin at the current transform (translate first to place it). **This is the API for compositing** — it touches nothing but the pixels it draws, leaves the context exactly as it found it, and never paints a background, so the result drops straight onto video, artwork or a transparent OBS layer.
    - `ctx`: `CanvasRenderingContext2D`
    - `name`: `string` — Recipe key in FLARE_RECIPES
    - `t`: `number` — Loop progress 0..1
    - `opts`: `object`
    - `opts.size`: `number`
    - `opts.color`: `string` — Or `rampColorAt(t)` for a corruption-age tint matching the grid
    - `opts.index`: `number`
    - `opts.rng`: `() => number`
    - `opts.loopMs`: `number` — Real loop duration, so the flicker floor is measured against your playback rate rather than assumed
  - `CorruptedFlares.drawAt(ctx, name, clock, opts = {})` _(static — call on the class, not an instance)_ — Frame-locked `draw()` for offline export. Derives loop position from the clock's playback time and takes its randomness from `clock.rngFor`, so a given frame index always produces identical pixels — which is what a frame-cached capture pipeline needs to skip re-rendering unchanged frames.
    - `ctx`: `CanvasRenderingContext2D`
    - `name`: `string`
    - `clock`: `{frame: number, time: number, rngFor: Function}`
    - `opts`: `object` — As `draw()`, plus:
    - `opts.loopMs`: `number` — Duration of one flare loop
    - `opts.offsetMs`: `number` — Shift this flare's phase
    - `opts.ramp`: `boolean` — Tint by corruption age instead of `opts.color`
  - `CorruptedFlares.rampColorAt(t)` → `string` _(static — call on the class, not an instance)_ — Colour for a corruption age, for callers compositing single flares who want the grid's violet → magenta → white ramp.
    - `t`: `number` — Loop progress 0..1
    - returns: hex colour
- `FLARE_RECIPES` methods:
  - `FLARE_RECIPES.starBurst(ctx, t, r, color)`
  - `FLARE_RECIPES.ringPulse(ctx, t, r, color)`
  - `FLARE_RECIPES.reticleSpin(ctx, t, r, color)`
  - `FLARE_RECIPES.glitchStar(ctx, t, r, color, opts)`
  - `FLARE_RECIPES.dualRing(ctx, t, r, color)`
  - `FLARE_RECIPES.xPop(ctx, t, r, color)`
  - `FLARE_RECIPES.sparkCross(ctx, t, r, color)`
  - `FLARE_RECIPES.brokenArc(ctx, t, r, color, opts)`
  - `FLARE_RECIPES.diamondPulse(ctx, t, r, color)`
  - `FLARE_RECIPES.orbitDots(ctx, t, r, color)`
  - `FLARE_RECIPES.dashedRingSpin(ctx, t, r, color)`
  - `FLARE_RECIPES.voidHole(ctx, t, r, color)`
  - `FLARE_RECIPES.chromaticBurst(ctx, t, r, color)`
  - `FLARE_RECIPES.glyphFlash(ctx, t, r, color, opts)`
  - `FLARE_RECIPES.scanSlash(ctx, t, r, color)`
  - `FLARE_RECIPES.pixelShatter(ctx, t, r, color)`
  - `FLARE_RECIPES.targetLock(ctx, t, r, color)`
  - `FLARE_RECIPES.sparkleField(ctx, t, r, color)`
  - `FLARE_RECIPES.hexCorrupt(ctx, t, r, color)`
  - `FLARE_RECIPES.signalLost(ctx, t, r, color, opts)`
  - `FLARE_RECIPES.bloomDot(ctx, t, r, color)`
  - `FLARE_RECIPES.dataStrip(ctx, t, r, color, opts)` — Barcode ticks with segments dropping out — the instrument-panel register MicroGfx works in, degraded. Replaced `gearNotch`, which read as mechanical/steampunk rather than data corruption.
  - `FLARE_RECIPES.shardBurst(ctx, t, r, color)`
  - `FLARE_RECIPES.rippleDecay(ctx, t, r, color)`
  - `FLARE_RECIPES.staticFlash(ctx, t, r, color, opts)`

_VFX pass over artwork — the common case_

```js
import { CorruptedFlares } from '@whykusanagi/corrupted-theme/corrupted-flares';
ctx.save();
ctx.translate(x, y);
CorruptedFlares.draw(ctx, 'glitchStar', 0.4, { size: 80 });
ctx.restore();
```

_Frame-locked for offline capture_

```js
import { createFrameClock } from '@whykusanagi/corrupted-theme/canvas-seek';
const clock = createFrameClock({ fps: 30, seed: 42 });
clock.seek(frameIdx);
CorruptedFlares.drawAt(ctx, 'starBurst', clock, { size: 80, ramp: true });
```

_Transparent board for an overlay_

```js
const flares = new CorruptedFlares(stage, { seed: 42, plate: false });
flares.start();
const png = await flares.toPNG({ scale: 2 });
```

| Option | Type | Default | Description |
|---|---|---|---|
| `cols` | `number` | `5` |  |
| `rows` | `number` | `5` |  |
| `cellSize` | `number` | `112` | CSS px per cell |
| `gap` | `number` | `10` |  |
| `loopMs` | `number` | `1400` | Duration of one recipe loop |
| `loops` | `number` | `3` | Corruption cycles before a cell settles to a static, readable white mark. `Infinity` keeps the board corrupting forever — decorative, but it never reaches the readable end state Core Tenet 2 requires, so prefer a finite count for content surfaces. |
| `speed` | `number` | `1` |  |
| `seed` | `number\|null` | `null` |  |
| `recipes` | `string[]` |  | Override grid recipe list |
| `ramp` | `{wavefront: string, mid: string, settled: string}` |  | Override the corruption-age colour ramp |
| `rounded` | `boolean` | `true` | Round cell corners via clip |
| `plate` | `boolean` | `true` | Draw the dark cell tile and its border. Set `false` for a fully transparent board you can composite over video, artwork or an OBS scene — this also drops the per-cell clip, so glow bleeds between cells the way an overlay should. |
| `onSettled` | `() => void` |  | Fired each time the whole board reaches its settled end state. Re-arms across `restart()`, so a caller flipping a button between Pause and Replay gets the event every cycle, not only the first. Not fired by `settle()`, which is a direct jump rather than the animation arriving there. |

### `abyss-effects`

Seekable Canvas 2D effects for transparent overlays and sprite dissolves.

- npm: `import { createAbyssEffect } from '@whykusanagi/corrupted-theme/abyss-effects'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/abyss-effects.js`
- Functions:
  - `createAbyssEffect(name, options = {})` → `{duration:number, draw:(ctx:CanvasRenderingContext2D, elapsedMs:number)=>void}` — Prepare a one-shot effect. Draw at any elapsed millisecond or clock.time. Place it with the context transform. The effect never clears the canvas.
    - `name`: `string` — vaporize, sigil, eclipse, crossfall, lance, feathers, petals or shards
    - `options` (default `{}`): `object`
    - `options.seed` (default `0`): `number` — Repeatable particle layout
    - `options.size` (default `256`): `number` — Nominal span in user units, or longest source edge
    - `options.source`: `HTMLImageElement|HTMLCanvasElement|OffscreenCanvas|ImageBitmap` — Origin-clean sprite for vaporize
    - returns: Duration in milliseconds and a centered renderer.

| Option | Type | Default | Description |
|---|---|---|---|
| `seed` | `number` | `0` | Repeatable particle layout |
| `size` | `number` | `256` | Nominal span in user units, or longest source edge |
| `source` | `HTMLImageElement\|HTMLCanvasElement\|OffscreenCanvas\|ImageBitmap` |  | Origin-clean sprite for vaporize |

### `canvas-seek`

Frame-deterministic canvas rendering.

- npm: `import { createFrameClock } from '@whykusanagi/corrupted-theme/canvas-seek'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/canvas-seek.js`
- Functions:
  - `createFrameClock(options = {})` → `{ fps:number, frame:number, time:number, seek:(frame:number)=>number, advance:(dtMs:number)=>number, reset:()=>void, rngAt:(key?:string)=>()=>number, rngFor:(frame:number,key?:string)=>()=>number, frameAt:(timeMs:number)=>number }` — A seekable frame counter with per-frame deterministic randomness.
    - `options` (default `{}`): `object`
    - `options.fps` (default `30`): `number`
    - `options.seed` (default `0`): `number`
    - returns: `seek` and `advance` both return the NEW frame index, so you can use either as an expression. `frame` and `time` are live getters — `time` is milliseconds. `rngAt(key)` gives a PRNG for whatever frame the clock is on right now; `rngFor(frame, key)` gives one for any frame without moving the clock, which is what an offline exporter wants. The `key` namespaces independent streams so two effects on the same frame don't share numbers.
  - `createDissolve(options = {})` → `{total:number, at:(tMs:number)=>{phase:'reveal'|'hold'|'dissolve'|'gone', progress:number, revealed:number}}` — Reveal → hold → dissolve envelope.
    - `options` (default `{}`): `object`
    - `options.revealMs` (default `800`): `number`
    - `options.holdMs` (default `1200`): `number`
    - `options.dissolveMs` (default `800`): `number`
    - returns: `at(tMs)` reports the envelope at an elapsed time. `phase` is one of `reveal`, `hold`, `dissolve`, `gone`. `progress` is 0..1 WITHIN the current phase. `revealed` is 0..1 across the whole envelope and is the value that drives a text reveal: it rises 0→1 during reveal, stays 1 through hold, falls 1→0 during dissolve, and is 0 once gone. To render it, take `Math.floor(revealed * text.length)` — it is a fraction, not a count — and show that many characters from the START of the string, replacing the rest with corruption glyphs. Left-to-right is the convention the package's decode primitives use; nothing here enforces it.

_Deterministic capture_

```js
import { createFrameClock } from '@whykusanagi/corrupted-theme/canvas-seek';
const clock = createFrameClock({ fps: 30, seed: 1234 });
clock.seek(400);
const rng = clock.rngAt('particles');   // same values every time
```

| Option | Type | Default | Description |
|---|---|---|---|
| `fps` | `number` | `30` |  |
| `seed` | `number` | `0` |  |
| `revealMs` | `number` | `800` |  |
| `holdMs` | `number` | `1200` |  |
| `dissolveMs` | `number` | `800` |  |

### `lipsync`

Audio amplitude envelope — RMS → smoothing → clamped 0..1 target.

- npm: `import { rms } from '@whykusanagi/corrupted-theme/lipsync'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/lipsync.js`
- Functions:
  - `rms(buffer)` → `number` — Root-mean-square amplitude of a time-domain buffer.
    - `buffer`: `Float32Array|number[]` — samples in -1..1, i.e. exactly what
    - returns: roughly 0..1
  - `smoothRms(prevSmoothed, rawRms, factor = LIPSYNC.SMOOTH_FACTOR)` — Exponential moving average of the raw RMS.
    - `prevSmoothed`: `number`
    - `rawRms`: `number`
    - `factor` (default `0.5`): `number` — higher holds the previous value longer
  - `mouthTarget(smoothed, ceiling = LIPSYNC.RMS_CEILING)` — Map a smoothed RMS onto a clamped 0..1 target.
    - `smoothed`: `number`
    - `ceiling` (default `0.06`): `number` — amplitude treated as fully open
  - `approach(current, target, step = LIPSYNC.INTERP)` — One step of linear interpolation from `current` toward `target`.
    - `current`: `number`
    - `target`: `number`
    - `step` (default `0.35`): `number`

_Drive a corruption intensity from an analyser_

```js
import { rms, smoothRms, mouthTarget, approach } from
  '@whykusanagi/corrupted-theme/lipsync';
let smoothed = 0, weight = 0;
function frame(buffer) {
  smoothed = smoothRms(smoothed, rms(buffer));
  weight = approach(weight, mouthTarget(smoothed));
}
```

### `audio-spectrum`

AudioSpectrum — canvas spectrum driven by real audio.

- npm: `import { AudioSpectrum } from '@whykusanagi/corrupted-theme/audio-spectrum'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/audio-spectrum.js`
- Constructor: `new AudioSpectrum(canvas, options = {})`
- Methods:
  - `init()`
  - `resume()` → `Promise<void>` — Resume the AudioContext. Browsers start it suspended until a user gesture, so call this from a click or keypress handler.
  - `setSource(source)` — Replace the audio source. Accepts a media element, a MediaStream the caller already obtained, or an existing AudioNode.
    - `source`: `HTMLMediaElement|MediaStream|AudioNode|null`
  - `start()` — Start drawing. Idempotent.
  - `stop()` — Stop drawing. The audio graph stays connected. Reusable.
  - `destroy()` — Tear down. Only closes the AudioContext if this instance created it.
- Properties:
  - `levels`: `{bass:number, mid:number, treble:number, rms:number}` — Read fresh every frame while running, each 0..1. Feed to any component or helper that takes a normalised level; pairs with the `lipsync` module.

```js
import { AudioSpectrum } from '@whykusanagi/corrupted-theme/audio-spectrum';
const spectrum = new AudioSpectrum(canvas, { source: audioEl });
await spectrum.resume();   // browsers require a user gesture
spectrum.start();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `source` | `HTMLMediaElement\|MediaStream\|AudioNode\|null` | `null` |  |
| `fftSize` | `number` | `256` | power of two, 32..32768 |
| `bands` | `number` | `48` | drawn bars |
| `smoothing` | `number` | `0.8` | AnalyserNode smoothing, 0..1 |
| `style` | `'bars'\|'mirror'\|'terminal'` | `'bars'` |  |
| `palette` | `string[]` |  | low → high colour ramp |
| `reconnectDestination` | `boolean` | `true` | keep audio audible |
| `reducedMotion` | `boolean\|'auto'` | `'auto'` |  |

### `corrupted-vortex`

src/lib/corrupted-vortex.js

- npm: `import * as component from '@whykusanagi/corrupted-theme/corrupted-vortex'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/corrupted-vortex.js`

### `corrupted-particles`

src/lib/corrupted-particles.js

- npm: `import { CorruptedParticles } from '@whykusanagi/corrupted-theme/corrupted-particles'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/corrupted-particles.js`
- Constructor: `new CorruptedParticles(canvas, options = {})`
- Methods:
  - `init()`
  - `start()`
  - `stop()`
  - `destroy()`

### `corruption-charsets`

CorruptionCharsets

- npm: `import { CorruptionCharsets } from '@whykusanagi/corrupted-theme/corruption-charsets'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/corruption-charsets.js`

### `decrypt-reveal`

DecryptReveal

- npm: `import { DecryptReveal } from '@whykusanagi/corrupted-theme/decrypt-reveal'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/decrypt-reveal.js`
- Constructor: `new DecryptReveal(options = {})`
- Methods:
  - `decode(element, content, opts = {})` → `number` — Start a fixed-length decryption animation. The element is set to `content` length from frame 1 (scrambled), then resolves left-to-right.
    - `element`: `object` — DOM element with .textContent
    - `content`: `string` — Final readable text to decrypt to
    - `opts`: `object`
    - `opts.duration`: `number`
    - `opts.charset`: `string` — Overrides manager-level default
    - returns: Animation ID (pass to cleanup() to cancel early)
  - `stop()` — Cancel all active animations and clear their timers. Each element is left showing its finished text: a decode interrupted by the tab hiding would otherwise stay frozen on scrambled glyphs and never resume, because start() is deliberately a no-op. Called automatically when document.hidden becomes true.
  - `start()` — Resume hook — called automatically when document becomes visible again. Intentional no-op: animations must be re-queued explicitly by callers. Included to satisfy the symmetric start/stop API surface.
  - `cleanup(id)` — Cancel a single animation by its ID. No-op if id is unknown or already cleaned up.
    - `id`: `number` — Return value from decode()
  - `cleanupAll()`
  - `destroy()` — Tear down the manager completely. Cancels all animations, removes the visibilitychange listener, and marks the instance non-reusable.
  - `getActiveCount()` → `number`
    - returns: Count of animations currently tracked (some may have completed naturally but not yet auto-removed).
  - `isAnimating(id)` → `boolean`
    - `id`: `number`
    - returns: true while the animation is still running
- Functions:
  - `decodeText(element, finalText, opts = {})` → `Function` — Convenience: decode a single element without a manager. Returns a cleanup function.
    - `element`: `object`
    - `finalText`: `string`
    - `opts`: `object`
    - returns: cleanup — call to cancel early

| Option | Type | Default | Description |
|---|---|---|---|
| `charset` | `string` |  | Default charset for decode operations. Overridable per-call. Defaults to CorruptionCharsets.standard. |

### `crt-effects`

src/lib/crt-effects.js

- npm: `import { CRTEffects } from '@whykusanagi/corrupted-theme/crt-effects'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/crt-effects.js`
- Constructor: `new CRTEffects(container, options = {})`
- Methods:
  - `start()` — Attach overlay DOM nodes and begin configured effects.
  - `stop()` — Pause flicker; leave DOM overlays in place.
  - `destroy()` — Full teardown — removes overlays, resets styles, marks destroyed.
  - `createScanlines()` — Append a scanline overlay div to `this.container`.
  - `applyChromaticAberration(element, intensity = 2)` — Apply RGB-split chromatic aberration filter to an element.
    - `element`: `HTMLElement`
    - `intensity`: `number` — pixel offset
  - `startFlicker(element, intensity = 0.05, frequency = 100)` — Start random-interval opacity flicker on an element.
    - `element`: `HTMLElement`
    - `intensity`: `number` — max opacity reduction
    - `frequency`: `number` — base interval in ms
  - `stopFlicker(element)` — Stop opacity flicker and restore element opacity.
    - `element`: `HTMLElement`
  - `applyPixelDistortion(canvas)` — Apply random horizontal pixel-row displacement to a canvas (glitch slice).
    - `canvas`: `HTMLCanvasElement`
  - `applyCRTGlow(element, color = CORRUPTED_MAGENTA2, intensity = 20)` — Apply phosphor glow filter to an element (instance method variant).
    - `element`: `HTMLElement`
    - `color`: `string`
    - `intensity`: `number`
  - `applyVignette(element, intensity = 0.3)` → `HTMLElement|null` — Append a radial-gradient vignette overlay to `container`.
    - `element`: `HTMLElement` — container to append overlay to
    - `intensity`: `number`
    - returns: the vignette node
  - `animateRGBSplit(element, duration = 200)` — Animate RGB split for a short duration at ~60fps using rAF.
    - `element`: `HTMLElement`
    - `duration`: `number` — ms
  - `screenShake(element, duration = 300, intensity = 5)` — Shake element via random transform offsets for a fixed duration.
    - `element`: `HTMLElement`
    - `duration`: `number` — ms
    - `intensity`: `number` — max px displacement
  - `cleanup()` — Remove all injected overlays and reset container styles. Alias for destroy() — kept for upstream API compatibility.
- Functions:
  - `injectCRTStyles()`
  - `applyCRTGlow(element, color = CORRUPTED_MAGENTA2, intensity = 20)` — Apply a phosphor glow filter to any element without needing a CRTEffects instance.
    - `element`: `HTMLElement`
    - `color` (default `'#d94f90'`): `string` — glow color (default: --corrupted-magenta2)
    - `intensity` (default `20`): `number` — drop-shadow blur radius in px

| Option | Type | Default | Description |
|---|---|---|---|
| `autoStart` | `boolean` | `false` | call start() on construction |
| `scanlines` | `boolean` | `true` | include scanline overlay |
| `vignette` | `boolean` | `true` | include vignette overlay |
| `vignetteIntensity` | `number` | `0.3` |  |
| `flicker` | `boolean` | `false` | enable opacity flicker |
| `flickerIntensity` | `number` | `0.05` |  |
| `flickerFrequency` | `number` | `100` | ms base interval |

### `animation-blocks`

Animation Building Blocks ========================= Ten modular animation components that compose into full transition scenes. Each block follows the package-canonical API:

- npm: `import { TitleDecoder } from '@whykusanagi/corrupted-theme/animation-blocks'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/animation-blocks.js`
- Functions:
  - `playParallel(blocks)` → `Promise<void>` — Play multiple animation blocks in parallel. Calls destroy() on each block when all complete.
    - `blocks`: `Array`
  - `playSequence(blocks)` → `Promise<void>` — Play multiple animation blocks sequentially. Calls destroy() on each block as it completes.
    - `blocks`: `Array`
  - `playStaggered(blocks, staggerDelay = 200)` → `Promise<void>` — Play blocks with staggered start times.
    - `blocks`: `Array`
    - `staggerDelay` (default `200`): `number` — ms between each block start

**TitleDecoder** options (methods: `start()`, `play()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `finalText` | `string` | `'SYSTEM READY'` | Target text |
| `duration` | `number` | `2000` | ms |
| `nsfw` | `boolean` | `false` | include NSFW chars |
| `color` | `string` | `'#ffffff'` |  |
| `fontSize` | `string` | `'48px'` |  |

**ProgressBar** options (methods: `start()`, `play()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `2000` |  |
| `color` | `string` | `'#ffffff'` |  |
| `height` | `number` | `4` | px |
| `position` | `string` | `'bottom'` | 'top'\|'bottom' |
| `glitch` | `boolean` | `true` |  |

**ScanlineSweep** options (methods: `start()`, `play()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `1500` |  |
| `color` | `string` | `'#ffffff'` |  |
| `sweeps` | `number` | `2` | number of vertical passes |

**TerminalBoot** options (methods: `start()`, `play()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `3000` |  |
| `lines` | `string[]` |  | array of boot log lines. Security warning. Rendered as raw HTML via innerHTML. Pass static/author- controlled content only. If lines could contain user input, escape HTML entities (`&`, `<`, `>`, `"`) before passing. |
| `color` | `string` | `'#ffffff'` |  |
| `fontSize` | `string` | `'16px'` |  |

**GlitchPulse** options (methods: `start()`, `play()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `1000` |  |
| `intensity` | `number` | `0.5` | max bar opacity |
| `color` | `string` | `'#ff00ff'` | CSS color value; values outside the safe color charset fall back to the default (the string is assigned to a CSS gradient) |

**ASCIIBorder** options (methods: `start()`, `play()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `1500` |  |
| `color` | `string` | `'#ff8c00'` |  |
| `thickness` | `number` | `2` | unused in current impl (visual scale) |
| `style` | `string` | `'double'` | 'single'\|'double'\|'heavy'\|'rounded' |
| `padding` | `number` | `20` |  |
| `drawOrder` | `string` | `'clockwise'` | 'clockwise'\|'simultaneous'\|'corners-first' |

**SystemDiagnostic** options (methods: `start()`, `play()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `3000` |  |
| `lines` | `string[]` |  | array of diagnostic log lines. Security warning. Rendered as raw HTML via innerHTML. Pass static/author- controlled content only. If lines could contain user input, escape HTML entities (`&`, `<`, `>`, `"`) before passing. |
| `color` | `string` | `'#00ff00'` |  |
| `position` | `string` | `'left'` | 'left'\|'right'\|'center' |
| `fontSize` | `string` | `'16px'` |  |
| `scrollSpeed` | `number` | `1.0` | multiplier (0.5=slow, 2.0=fast) |
| `plainText` | `boolean` | `false` | render lines literally, including angle brackets |
| `showCursor` | `boolean` | `true` |  |

**LoadingBarMulti** options (methods: `start()`, `play()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `3000` |  |
| `bars` | `Array` |  | array of { label, speed, color } |
| `width` | `number` | `400` |  |
| `height` | `number` | `20` |  |
| `position` | `string` | `'center'` | 'center'\|'bottom'\|'top' |
| `showPercentage` | `boolean` | `true` |  |
| `glitchEffect` | `boolean` | `true` |  |

**DataTransmission** options (methods: `start()`, `play()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `2500` |  |
| `color` | `string` | `'#ffffff'` |  |
| `direction` | `string` | `'horizontal'` | 'horizontal'\|'vertical' |
| `packetCount` | `number` | `20` |  |
| `packetSize` | `number` | `6` | px |
| `showDataRate` | `boolean` | `true` |  |

**TerminalPrompt** options (methods: `start()`, `play()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `2000` | total typing time when fitDuration is enabled |
| `fitDuration` | `boolean` | `false` | scale the command sequence to duration |
| `commands` | `string[]` |  | lines to type |
| `color` | `string` | `'#00ff00'` |  |
| `position` | `string` | `'bottom-left'` | 'bottom-left'\|'top-left'\|'center' |
| `fontSize` | `string` | `'16px'` |  |
| `typingSpeed` | `number` | `50` | ms per character |

**CorruptedTextOverlay** options (methods: `initPhraseParticles()`, `initCorruptionSymbols()`, `initGlitchParticles()`, `play()`, `drawCorruptionSymbols()`, `drawPhraseParticles()`, `drawGlitchParticles()`, `drawGrainTexture()`, `stop()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `nsfw` | `boolean` | `false` | Source phrases from the NSFW pool (lewdMode/includeLewd are deprecated aliases). |
| `intensity` | `string` | `medium` | 'low'\|'medium'\|'high' — phrase-particle count 10/15/20 (lewdIntensity is a deprecated alias). |
| `kanjiCount` | `number` | `8` | Number of large pulsing kanji. |
| `kanjiSymbols` | `string[]` |  | Override the default (neutral) kanji glyph set. |
| `particleCount` | `number` | `80` | Small glitch-speck count. |
| `includeGrain` | `boolean` | `false` | Add a film-grain noise pass. |
| `opacity` | `number` |  | Canvas opacity; only applied when set. |
| `background` | `string` | `#000000` | Wrapper background; use 'transparent' to overlay existing content. |
| `width` | `number` | `1920` | Canvas pixel width. |
| `height` | `number` | `1080` | Canvas pixel height. |

**CharacterFlowParticles** options (methods: `play()`, `animate()`, `updateParticles()`, `render()`, `stop()`, `destroy()`, `debounce()`, `handleResize()`, `setDensity()`, `setSpeed()`, `setGlowColor()`, `enable()`, `disable()`, `getState()`, `getCharacterBounds()`, `updateCharacterBounds()`, `getEdgeSpawnPoint()`, `createParticle()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `nsfw` | `boolean` | `false` | Source the deep-phrase tier from the NSFW pool (lewdMode/includeLewd are deprecated aliases). |
| `density` | `number` | `50` | Particle density, 0–100%. |
| `speed` | `number` | `50` | Particle speed, 0–100%. |
| `enabled` | `boolean` | `true` | When false, play() is a no-op until enable(). |
| `glowColor` | `string` | `purple` | One of purple\|magenta\|black\|cyan\|yellow\|red. |
| `target` | `HTMLElement\|string` |  | Character element (or CSS selector) whose edges emit particles; spawns from container center when absent. |
| `scaleWrapper` | `HTMLElement\|string` |  | Element (or selector) applying a CSS scale() transform, so bounds math stays correct. |

### `corrupted-particles-background`

src/lib/corrupted-particles-background.js

- npm: `import { CorruptedParticlesBackground } from '@whykusanagi/corrupted-theme/corrupted-particles-background'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/corrupted-particles-background.js`
- Constructor: `new CorruptedParticlesBackground(options = {})`
- Methods:
  - `start()` — Manually start (or resume after stop()). No-op if not yet initialised or destroyed.
  - `stop()` — Pause rendering without tearing down. Resumes on start().
  - `destroy()` — Tear down completely: stop animation, remove canvas from DOM, remove listeners. After destroy() this instance cannot be reused.

| Option | Type | Default | Description |
|---|---|---|---|
| `targetSelector` | `string` | `'.glass-backdrop'` | CSS selector for the element the canvas is inserted before. |
| `nsfw` | `boolean` | `false` | Passed through as nsfw to CorruptedParticles. |
| `count` | `number` | `25` | Particle count (default lower than CorruptedParticles default because the canvas sits behind blur). |
| `speed` | `number` | `0.5` | Particle speed multiplier. |
| `lineDistance` | `number` | `100` | Max distance for connection lines. |
| `canvasId` | `string` | `'particles-bg'` | id attribute on the injected canvas. |

### `random-utils`

Random utility functions. Centralized random selection and variance helpers.

- npm: `import { randomPick } from '@whykusanagi/corrupted-theme/random-utils'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/random-utils.js`
- Functions:
  - `randomPick(array)` → `` — Select a random element from an array.
    - `array`: `Array` — Array to select from
    - returns: Random element
  - `randomInt(min, max)` → `number` — Generate a random integer between min and max (inclusive).
    - `min`: `number` — Minimum value
    - `max`: `number` — Maximum value
    - returns: Random integer
  - `randomFloat(min, max)` → `number` — Generate a random float between min and max.
    - `min`: `number` — Minimum value
    - `max`: `number` — Maximum value
    - returns: Random float
  - `randomVariance(base, variance = 0.2)` → `number` — Add random variance to a base value.
    - `base`: `number` — Base value
    - `variance` (default `0.2`): `number` — Variance as decimal (0.2 = ±20%)
    - returns: Value with random variance applied
  - `shuffle(array)` → `Array` — Shuffle array in place using the Fisher-Yates algorithm.
    - `array`: `Array` — Array to shuffle (mutated in place)
    - returns: The same array reference, shuffled
  - `randomSample(array, count)` → `Array` — Select N random elements from an array without replacement.
    - `array`: `Array` — Source array (not mutated)
    - `count`: `number` — Number of elements to select
    - returns: Array of selected elements
  - `seededRandom(seed)` → `() => number` — Create a deterministic pseudo-random generator (mulberry32). Same seed → same sequence, across runs and engines. Seed a generator with a frame index to make any animation renderable to video with identical output per frame. mulberry32 PRNG.
    - `seed`: `number` — Any number; coerced to uint32
    - returns: Generator returning floats in [0, 1)

### `time-utils`

Time utility functions. Centralized date/time formatting helpers.

- npm: `import { formatTime24h } from '@whykusanagi/corrupted-theme/time-utils'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/time-utils.js`
- Functions:
  - `formatTime24h(date = new Date()` → `string` — Format time in 24-hour format.
    - `date` (default `new Date()`): `Date` — Date to format
    - returns: Time as "HH:MM"
  - `formatTime12h(date = new Date()` → `string` — Format time in 12-hour format.
    - `date` (default `new Date()`): `Date` — Date to format
    - returns: Time as "HH:MM AM/PM"
  - `formatDate(date = new Date()` → `string` — Format date.
    - `date` (default `new Date()`): `Date` — Date to format
    - returns: Date as "Mon DD, YYYY"
  - `formatDateTime(date = new Date()` → `string` — Format date and time combined.
    - `date` (default `new Date()`): `Date` — Date to format
    - returns: DateTime as "Mon DD, YYYY HH:MM"
  - `timeAgo(date)` → `string` — Format relative time (e.g., "5s ago", "3m ago").
    - `date`: `Date` — Date to compare against now
    - returns: Relative time string
  - `formatDuration(seconds)` → `string` — Format duration in seconds to a human-readable string.
    - `seconds`: `number` — Duration in seconds (NOT milliseconds)
    - returns: Duration as "Xh Ym Zs" (omits zero units, except "0s" for zero-length durations)
  - `parseTimestamp(timestamp)` → `Date` — Parse an ISO 8601 timestamp string to a Date.
    - `timestamp`: `string` — ISO 8601 timestamp
    - returns: Parsed date
  - `seekAnimations(root, timeSeconds)` — Freeze every CSS animation under a root at an absolute time. Pauses each animated element and seeks it via negative animation-delay; each animation resolves to its own phase (t mod duration), so one call correctly seeks a 60s ring, a 40s ring, and a 3.2s pulse alike. Combine with seededRandom() to render CSS-animated components to video frames deterministically (recipe: docs/RENDER_TO_VIDEO.md).
    - `root`: `Element|Document` — Container whose descendants get frozen
    - `timeSeconds`: `number` — Absolute animation time to seek to (>= 0)
  - `resumeAnimations(root)` — Restore each descendant's inline delay and play state from before the first seek.
    - `root`: `Element|Document` — Previously passed to seekAnimations

### `clipboard-helpers`

Clipboard helper utilities.

- npm: `import { copyWithFeedback } from '@whykusanagi/corrupted-theme/clipboard-helpers'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/clipboard-helpers.js`
- Functions:
  - `copyWithFeedback(buttonEl, text, options = {})` → `Promise<boolean>` — Copy text to clipboard and briefly swap a button's label to confirm success.
    - `buttonEl`: `Element|null` — Button element whose label to swap (required)
    - `text`: `string` — Text to copy (required, non-empty)
    - `options`: `object`
    - `options.successLabel` (default `'COPIED'`): `string` — Label shown on the button after copy
    - `options.durationMs` (default `1200`): `number` — How long to show the success label (ms)
    - returns: True if copy succeeded, false otherwise

| Option | Type | Default | Description |
|---|---|---|---|
| `successLabel` | `string` | `'COPIED'` | Label shown on the button after copy |
| `durationMs` | `number` | `1200` | How long to show the success label (ms) |

### `url-state`

URL state serialization helpers.

- npm: `import { serializeFormToParams } from '@whykusanagi/corrupted-theme/url-state'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/url-state.js`
- Functions:
  - `serializeFormToParams(formEl)` → `URLSearchParams` — Serialize all named form fields to URLSearchParams.
    - `formEl`: `Element|null` — Form (or any container with [name] children)
    - returns: Serialized parameters (empty if formEl is falsy or has no fields)
  - `applyParamsToForm(formEl, searchParams)` → `void` — Apply URLSearchParams back to a form's fields.
    - `formEl`: `Element|null` — Form (or any container with [name] children)
    - `searchParams`: `URLSearchParams` — Parameters to apply
  - `buildShareUrl(formEl, baseUrl)` → `string` — Build a full "share" URL by encoding a form's current state into the search string of the given base URL.
    - `formEl`: `Element|null` — Form to serialize (null produces a clean URL)
    - `baseUrl`: `string` — Base URL to attach params to.
    - returns: Absolute URL string with serialized form state as query params

### `websocket-manager`

WebSocketManager — auto-reconnecting WebSocket wrapper.

- npm: `import { WebSocketManager } from '@whykusanagi/corrupted-theme/websocket-manager'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/websocket-manager.js`
- Constructor: `new WebSocketManager(options = {})`
- Methods:
  - `connect()` — Open the WebSocket connection. Safe to call even if already connected (closes previous socket first).
  - `disconnect()` — Close the connection and cancel any pending reconnect.
  - `send(message)` → `boolean` — Send a JSON-serialisable message.
    - `message`: `Object`
    - returns: true if sent
  - `on(handler)` — Register a message handler.
    - `handler`: `Function` — Called with each incoming message object.
  - `off(handler)` — Remove a previously registered handler.
    - `handler`: `Function`
  - `onMessage(handler)` — Legacy aliases kept for compatibility with callers using onMessage/offMessage.
  - `offMessage(handler)`
  - `destroy()` — Clean up all resources, remove DOM listeners, and prevent reconnection.
  - `getStatus()` → `'open'|'connecting'|'closing'|'closed'|'disconnected'`
  - `isConnected()` → `boolean`

```js
import { WebSocketManager } from '@whykusanagi/corrupted-theme/websocket-manager';

const ws = new WebSocketManager({ url: 'wss://example.com/ws' });
ws.on((msg) => console.log(msg));
ws.connect();
ws.send({ type: 'ping' });
ws.destroy();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `url` | `string` | Required | WebSocket URL (required) |
| `clientId` | `string` |  | Client identifier for auto-registration |
| `maxAttempts` | `number` | `10` | Max reconnect attempts |
| `baseDelay` | `number` | `2000` | Base reconnect delay (ms) |
| `maxDelay` | `number` | `30000` | Maximum reconnect delay cap (ms) |
| `useExponentialBackoff` | `boolean` | `true` |  |
| `autoReconnect` | `boolean` | `true` |  |
| `trackEvents` | `boolean` | `false` | Deduplicate the most recent 1,024 IDs (numbers or strings up to 256 characters) |
| `enableAck` | `boolean` | `false` | Send ACK for events with requires_ack |
| `handleVisibilityChange` | `boolean` | `true` | Disconnect on page-hidden |
| `autoConnect` | `boolean` | `true` | Connect immediately on construction |

### `toast`

Toast — singleton notification helper.

- npm: `import { Toast } from '@whykusanagi/corrupted-theme/toast'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/toast.js`
- Requires stylesheet: `./toast-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/toast.css`
- `Toast` methods:
  - `Toast.show(message, options)`
  - `Toast.success(message, options)`
  - `Toast.error(message, options)`
  - `Toast.info(message, options)`

```js
import { Toast } from '@whykusanagi/corrupted-theme/toast';
Toast.show('Saved');
Toast.success('OK', { duration: 3000 });
Toast.error('Failed');
Toast.info('Loading...');
```

### `responsive-nav`

ResponsiveNav — keyboard and mobile disclosure controls for a labelled navbar with real links.

- npm: `import { ResponsiveNav } from '@whykusanagi/corrupted-theme/responsive-nav'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/responsive-nav.js`
- Requires stylesheet: `./components` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/components.css`
- Constructor: `new ResponsiveNav(nav)`
- Methods:
  - `init()` — Attach disclosure buttons without replacing existing links.
  - `destroy()` — Remove generated controls and restore the original panel and toggle attributes.

```js
import { ResponsiveNav } from '@whykusanagi/corrupted-theme/responsive-nav';
const menu = new ResponsiveNav(document.querySelector('nav.navbar')).init();
```

### `page-header`

PageHeader — optional renderer for the CSS page header.

- npm: `import { PageHeader } from '@whykusanagi/corrupted-theme/page-header'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/page-header.js`
- Constructor: `new PageHeader(host, options)`
- Methods:
  - `init()` — Mount once. Append links to actions and your own artwork to visual. Both nodes survive setContent().
  - `setContent(changes)` — Update only the supplied fields, preserving action nodes and their focus.
  - `destroy()` — Restore the original nodes, including any listeners on the fallback.

```js
new PageHeader(host, { title: 'Theme', accent: 'extensions' }).init();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | Required | Required plain text. |
| `accent` | `string` |  | Highlighted suffix, separated by a space. |
| `kicker` | `string` |  | Small label above the heading. |
| `description` | `string` |  | Supporting copy below the heading. |
| `level` | `number` | `1` | Heading level from 1 to 6. |
| `artwork` | `boolean\|'custom'` | `true` | Show the orbit, hide it with false, or use the visual slot with 'custom'. |

### `build-guide`

BuildGuide — a responsive character sheet and a fixed-width PNG for sharing. Pass a nonempty title and sections (one or more objects with title, optional picks [{name, icon?}], lines or bullets of text, and note). Optional portrait {src, alt, focus}, targets [{label, value, name}], traits [{name, icon?}], rank, profile {href, label} and credit.

- npm: `import { BuildGuide } from '@whykusanagi/corrupted-theme/build-guide'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/build-guide.js`
- Requires stylesheet: `./game-guide-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/game-guide.css`
- Constructor: `new BuildGuide(host, data)`
- Methods:
  - `init()`
  - `update(data)` — Replace the current build without touching the host's other controls.
  - `exportPng(filename = 'build-guide.png')` — Download a 2400px-wide opaque poster. Long recommendations extend its height.
  - `destroy()`

```js
// Load the theme stylesheet. Place the save button outside the guide.
import { BuildGuide } from '@whykusanagi/corrupted-theme/build-guide';
const guide = new BuildGuide(document.querySelector('#build'), {
  title: 'Celeste',
  portrait: { src: '/examples/assets/celeste-avatar.png', alt: 'Celeste', focus: 0.4 },
  targets: [{ label: 'Skill target', value: 7, name: 'Signal relay' }],
  sections: [{
    title: 'Equipment',
    picks: [{ name: 'Relay' }, { name: 'Shield' }],
    lines: ['Use the relay for sustained attacks.', 'Switch to the shield for survival.'],
    note: 'Keep the same team when testing both options.'
  }]
}).init();
document.querySelector('#save').onclick = () => guide.exportPng('celeste.png');
```

### `game-guide`

GameGuide — configurable game sites with an interactive roster, equipment, teams and crafting.

- npm: `import { GameGuide } from '@whykusanagi/corrupted-theme/game-guide'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/game-guide.js`
- Requires stylesheet: `./game-guide-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/game-guide.css`
- Functions:
  - `createGamePalette(options)` → `object` — Create a reusable site palette with independent rarity and element presets.
    - `options`: `object|string` — Preset name or preset, rarity, elements, tiers and colors
    - returns: Frozen palette with grade, element, rarityBadge and elementBadge helpers
  - `gameInventory(options)` — Derive DataExplorer options from a guide without exposing routes, skill text or extra fields.

```js
import { GameGuide } from '@whykusanagi/corrupted-theme/game-guide';
new GameGuide(host, { preset: 'rpg', characters: [{ id: 'r', name: 'Rune', tier: 3 }] }).init();
```

**GameGuide** options (methods: `init()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `preset` | `string` | `'rpg'` | rpg, tactics or collection |
| `characters` | `object[]` |  | Members with stable id, name and optional stats |
| `items` | `object[]` |  | Inventory cards |
| `recipes` | `object[]` |  | Craftable outputs |
| `pageSize` | `number` | `24` | Cards per page |
| `slots` | `number` |  | Override team capacity, zero hides the team builder |
| `labels` | `object` |  | Override individual section or field labels |
| `palette` | `object\|string` |  | Shared game palette or preset name |
| `colors` | `object` |  | Element names mapped to six-digit hex colors |
| `tiers` | `Array` |  | Ordered labels or custom label and color pairs |
| `canEquip` | `Function` |  | Test whether a character can use an item |
| `resultTitle` | `string` |  | Heading for calculated team measurements |
| `calculate` | `Function` |  | Return named team measurements from selected slots |
| `stateKey` | `string` |  | Opt into public, shareable query parameters |

**GuideTabs** options (methods: `init()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | `'Guide sections'` | Accessible name of the tab list |
| `stateKey` | `string` |  | Public URL prefix |

**GameCatalog** options (methods: `init()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `records` | `object[]` | Required | Characters or inventory entries with id and name |
| `items` | `boolean` | `false` | Show inventory styling |
| `palette` | `object\|string` |  | Shared game palette or preset name |
| `preset` | `string` | `'rpg'` | rpg, tactics or collection |
| `pageSize` | `number` | `24` | Cards per page |
| `stateKey` | `string` |  | Public URL prefix |

**GameProfile** options (methods: `init()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `record` | `object` | Required | One character or item with id and name |
| `maxima` | `object` |  | Upper bounds keyed by stat name |
| `compact` | `boolean` | `false` | Use a narrow portrait and tighter spacing |
| `items` | `boolean` | `false` | Show inventory styling |
| `palette` | `object\|string` |  | Shared game palette or preset name |
| `preset` | `string` | `'rpg'` | rpg, tactics or collection |

**TeamBuilder** options (methods: `init()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `characters` | `object[]` | Required | Selectable members |
| `items` | `object[]` |  | Available equipment |
| `slots` | `number` |  | One to twelve slots, default from preset |
| `canEquip` | `Function` |  | Test a character and item pair |
| `calculate` | `Function` |  | Return named measurements from selected slots |
| `resultTitle` | `string` |  | Heading for the results |
| `preset` | `string` | `'rpg'` | rpg, tactics or collection |
| `palette` | `object\|string` |  | Shared game palette or preset name |
| `stateKey` | `string` |  | Public URL prefix |

**RecipeBook** options (methods: `materials()`, `init()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `items` | `object[]` |  | Inventory grades shared by output and ingredient ID |
| `recipes` | `object[]` | Required | Output records with id, name, optional batch output and ingredients |
| `palette` | `object\|string` |  | Shared game palette or preset name |
| `stateKey` | `string` |  | Public URL prefix |

**DataExplorer** options (methods: `init()`, `destroy()`):

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | Required | Table caption |
| `columns` | `object[]` | Required | Declared DataTable columns, including all inspectable fields |
| `rows` | `object[]` | Required | Ordered records with text, numbers or null |
| `facets` | `string[]` |  | Exact filter keys |
| `stateKey` | `string` |  | Unique public query parameter prefix |
| `rowKey` | `string` |  | Unique public field to share an open record |
| `pageSize` | `number` | `25` | Rows per page |

### `data-explorer`

DataExplorer — filter and inspect tabular records with shareable views.

- npm: `import { DataExplorer } from '@whykusanagi/corrupted-theme/data-explorer'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/data-explorer.js`
- Requires stylesheet: `./data-views-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/data-views.css`
- Constructor: `new DataExplorer(host, options)`
- Methods:
  - `init()`
  - `destroy()`

```js
new DataExplorer(host, { title: 'Inventory', columns, rows, facets: ['type'], stateKey: 'inventory' }).init();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | Required | Table caption |
| `columns` | `object[]` | Required | Declared DataTable columns, including all inspectable fields |
| `rows` | `object[]` | Required | Ordered records with text, numbers or null |
| `facets` | `string[]` |  | Exact filter keys |
| `stateKey` | `string` |  | Unique public query parameter prefix |
| `rowKey` | `string` |  | Unique public field to share an open record |
| `pageSize` | `number` | `25` | Rows per page |

### `data-table`

DataTable — searchable, sortable native table with paged rows and a full filtered snapshot.

- npm: `import { DataTable } from '@whykusanagi/corrupted-theme/data-table'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/data-table.js`
- Requires stylesheet: `./data-views-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/data-views.css`
- Constructor: `new DataTable(host, options)`
- Methods:
  - `init()` — Render the initial view and notify once.
  - `setData(rows)` — Replace the data, retaining criteria and clamping the page.
    - `rows`: `object[]` — Records matching the declared columns
  - `setView(patch)` — Change search, exact filters, order or one-based page. Reset with '', {}, null and 1.
    - `patch`: `object` — Optional query, filters, sort ({key, dir: 'asc' or 'desc'} or null), page
  - `setColumns(keys)` — Display a nonempty subset of declared keys. Filtering still uses the complete record.
  - `destroy()` — Restore the original content.

```js
import { DataTable } from '@whykusanagi/corrupted-theme/data-table';
const table = new DataTable(host, {
  title: 'Requests', columns: [{ key: 'n', label: 'Count', type: 'number' }],
  rows: [{ n: 12 }, { n: 2 }]
}).init();
table.setView({ sort: { key: 'n', dir: 'asc' } });
```

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | Required | Table caption |
| `columns` | `object[]` | Required | Unique key, label and type ('text' or 'number') per column |
| `rows` | `object[]` | Required | Records with a value or explicit null for every column |
| `pageSize` | `number` | `25` | Rows per page |
| `onInspect` | `Function` |  | Add a Details button. Receives a row copy, its button and zero-based match index. |
| `onChange` | `Function` |  | Receives query, filters, sort, page, total and all matches on mount and change |

### `trend-chart`

TrendChart — one time series on an elapsed UTC axis, with gaps and an exact-value table.

- npm: `import { TrendChart } from '@whykusanagi/corrupted-theme/trend-chart'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/trend-chart.js`
- Requires stylesheet: `./data-views-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/data-views.css`
- Constructor: `new TrendChart(host, options)`
- Methods:
  - `init()` — Mount a responsive chart with an expandable table.
  - `setData(points, summary = this.summary)` — Replace the series and optionally its narrative in one update.
    - `points`: `object[]` — Increasing {time, value} pairs. Null breaks the line.
    - `summary`: `string` — New accessible description
  - `destroy()` — Disconnect sizing and restore the original content.

```js
import { TrendChart } from '@whykusanagi/corrupted-theme/trend-chart';
new TrendChart(host, { title: 'Traffic', unit: 'Visits', summary: 'Two visits recorded.',
  points: [{ time: Date.UTC(2026, 0, 1), value: 2 }] }).init();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | Required | Figure title |
| `unit` | `string` | Required | Measurement unit |
| `summary` | `string` | Required | Plain-language description of the series |
| `points` | `object[]` | Required | Increasing UTC epoch milliseconds (time) and number or null (value) |

### `heatmap`

Heatmap — an accessible matrix of exact numbers, with a five-step scale and explicit missing values.

- npm: `import { Heatmap } from '@whykusanagi/corrupted-theme/heatmap'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/heatmap.js`
- Requires stylesheet: `./data-views-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/data-views.css`
- Constructor: `new Heatmap(host, options)`
- Methods:
  - `init()` — Mount the labelled matrix.
  - `setData(values)` — Replace the values on the same axes and recompute the scale.
    - `values`: `Array[]` — One array per row, or [] for an empty view
  - `destroy()` — Restore the original content.

```js
import { Heatmap } from '@whykusanagi/corrupted-theme/heatmap';
new Heatmap(host, { title: 'Traffic', unit: 'Visits', rowLabels: ['East'],
  columnLabels: ['Mon', 'Tue'], values: [[0, null]] }).init();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | Required | Table caption |
| `unit` | `string` | Required | Measurement unit |
| `rowLabels` | `string[]` | Required | Unique row headers |
| `columnLabels` | `string[]` | Required | Unique column headers |
| `values` | `Array[]` | Required | Rectangular array of finite numbers or nulls |

### `http-errors`

Return the copy for a status code, or the generic fallback for an unlisted code.

- npm: `import { getHttpError } from '@whykusanagi/corrupted-theme/http-errors'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/http-errors.js`
- Functions:
  - `getHttpError(code)` — Return the copy for a status code, or the generic fallback for an unlisted code.

### `clock-widget`

ClockWidget — cycling multi-timezone clock display.

- npm: `import { ClockWidget } from '@whykusanagi/corrupted-theme/clock-widget'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/clock-widget.js`
- Constructor: `new ClockWidget(element, options = {})`
- Methods:
  - `start()` — Start ticking and (if multiple timezones) rotating.
  - `stop()` — Pause all timers without destroying the instance.
  - `destroy()` — Stop timers, remove ARIA attribute, and mark instance as destroyed.

```js
const widget = new ClockWidget(document.getElementById('clock'), {
  timezones: ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles'],
  cycleMs:   10000,
  format:    '12h',
  showDate:  true,
});
widget.start();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `timezones` | `string[]` | `['America/Los_Angeles']` | IANA timezone names |
| `cycleMs` | `number` | `10000` | ms between timezone rotations |
| `format` | `'12h'\|'24h'` | `'12h'` | Time format |
| `showDate` | `boolean` | `true` | Whether to render the date line |

### `event-bar`

EventBar — horizontal status row with label + content + optional icon.

- npm: `import { EventBar } from '@whykusanagi/corrupted-theme/event-bar'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/event-bar.js`
- Constructor: `new EventBar(element, options = {})`
- Methods:
  - `update(items)` — Replace the displayed items with a new list. No-op after destroy().
    - `items`: `Array<{label: string, content: string, icon?: string}>|null`
  - `destroy()` — Remove all rendered content and mark instance as destroyed.

```js
new EventBar(document.getElementById('events'), {
  items: [
    { label: 'Latest Follow', content: '@user1' },
    { label: 'Latest Sub',    content: '@user2' },
    { label: 'Latest Tip',    content: '$5.00' },
  ]
});
```

| Option | Type | Default | Description |
|---|---|---|---|
| `items` | `Array<{label: string, content: string, icon?: string}>` | `[]` |  |

### `logo-banner`

LogoBanner — positioned logo with optional subtitle and reveal animation.

- npm: `import { LogoBanner } from '@whykusanagi/corrupted-theme/logo-banner'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/logo-banner.js`
- Constructor: `new LogoBanner(element, options = {})`
- Methods:
  - `show()` — Reveal the banner using the configured animation.
  - `hide()` — Hide the banner (CSS transition handles the fade).
  - `update(options)` — Merge new options and re-render. No-op after destroy().
    - `options`: `Partial<typeof this.options>`
  - `destroy()` — Remove rendered content and mark instance as destroyed.

```js
const banner = new LogoBanner(document.getElementById('logo'), {
  src:         '/assets/logo.png',
  subtitle:    'CORRUPTED STREAM',
  size:        'normal',
  animation:   'fade',
  position:    'top-left',
  showSubtitle: true,
});
banner.show();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `src` | `string` | `''` | Image src (empty = no image) |
| `subtitle` | `string` | `''` | Subtitle text |
| `showSubtitle` | `boolean` | `true` | Whether to render subtitle |
| `size` | `'small'\|'normal'\|'large'` | `'normal'` |  |
| `animation` | `'fade'\|'slide'\|'none'` | `'fade'` |  |
| `position` | `'top-left'\|'top-right'\|'top-center'\|'center'\|'bottom-left'\|'bottom-right'` | `'top-right'` |  |
| `zIndex` | `number` | `250` |  |

### `scroll-ticks`

ScrollTicks — a decorative position rail beside a native vertical scroller.

- npm: `import { ScrollTicks } from '@whykusanagi/corrupted-theme/scroll-ticks'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/scroll-ticks.js`
- Constructor: `new ScrollTicks(panel, { count = 13 } = {})`
- Methods:
  - `init()` → `this` — Attach the marks and start observing the panel. Idempotent. @returns {this}
  - `refresh()` — Recompute overflow and the nearest mark after a manual layout change.
  - `destroy()` — Remove the marks, listeners and observers. Call init() to attach again.

```js
import { ScrollTicks } from '@whykusanagi/corrupted-theme/scroll-ticks';
const ticks = new ScrollTicks(document.querySelector('.ct-scroll-panel')).init();
// Before removing the panel:
ticks.destroy();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `count` | `number` | `13` | Number of marks, from 2 through 100 |

### `application-controls`

Native form controls, accessible results and UTC ranges. Each factory mounts in an empty host and returns a handle with destroy().

- npm: `import { filePicker } from '@whykusanagi/corrupted-theme/application-controls'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/application-controls.js`
- Functions:
  - `filePicker(host, { types = [], maxBytes = Infinity, onFile, onClear, label = 'Choose a file' })` — Pick, drop or paste one local file. The application owns processing.
    - `host`: `HTMLElement`
    - `options`: `object`
    - `options.onFile`: `Function` — Receives the file and a per-attempt AbortSignal.
    - `options.types`: `string[]` — Exact MIME types. Empty accepts any type.
    - `options.maxBytes`: `number` — Maximum accepted size.
  - `filterChips(host, { items, facets, collection, cascade = false, initial = {}, onChange })` — Filter a collection using OR within facets and AND between facets.
    - `host`: `HTMLElement`
    - `options`: `object`
    - `options.items`: `object[]` — Records with name and scalar facet fields.
    - `options.facets`: `string[]` — Keys in parent-first order.
    - `options.collection`: `string` — Optional single-choice scope.
    - `options.initial`: `object` — Facet arrays and an optional collection string keyed by field.
    - `options.cascade` (default `false`): `boolean` — Count choices against the other active groups.
    - `options.onChange`: `Function` — Receives matching items and selected values.
  - `detailDrawer(host, { title, inline = false, ticks = false })` — Mount a labeled inline inspector or modal drawer. Narrow screens use a sheet.
    - `host`: `HTMLElement`
    - `options`: `object`
    - `options.title`: `string`
    - `options.inline` (default `false`): `boolean`
    - `options.ticks` (default `false`): `boolean`
  - `resultRegion(host, { retry, label = 'Results' } = {})` — Present loading, empty, no-results, error and ready states in a stable region.
    - `host`: `HTMLElement`
    - `options`: `object`
    - `options.retry`: `Function`
  - `choiceField(host, { items, label, onChange })` — Search fixed choices with native keyboard selection and stable record IDs.
    - `host`: `HTMLElement`
    - `options`: `object`
    - `options.items`: `object[]` — Unique id, name and optional disabled.
    - `options.label`: `string`
    - `options.onChange`: `Function`
  - `utcInterval(start, end)` — Convert inclusive UTC days to a half-open interval.
  - `dateRange(host, { start, end, presets = [], onChange })` — Share UTC bounds across charts, tables and heatmaps.
    - `host`: `HTMLElement`
    - `options`: `object`
    - `options.start`: `string`
    - `options.end`: `string`
    - `options.presets`: `object[]` — Named start/end pairs.
    - `options.onChange`: `Function`

| Option | Type | Default | Description |
|---|---|---|---|
| `types` | `string[]` |  | Exact MIME types. Empty accepts any type. |
| `maxBytes` | `number` |  | Maximum accepted size. |
| `collection` | `string` |  | Optional single-choice scope. |
| `initial` | `object` |  | Facet arrays and an optional collection string keyed by field. |
| `cascade` | `boolean` | `false` | Count choices against the other active groups. |
| `onChange` | `Function` |  | Receives matching items and selected values. |
| `inline` | `boolean` | `false` |  |
| `ticks` | `boolean` | `false` |  |
| `retry` | `Function` |  |  |
| `presets` | `object[]` |  | Named start/end pairs. |

### `studio-controls`

Studio inputs for portraits, clips, framing and repeatable rows. The host owns persistence, originals and upload policy.

- npm: `import { portraitSelector } from '@whykusanagi/corrupted-theme/studio-controls'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/studio-controls.js`
- Functions:
  - `portraitSelector(host, { items, pageSize = 12, loadOriginal, onChange })` — Page through a large index without assigning URLs to off-page records.
    - `host`: `HTMLElement`
    - `options`: `object`
    - `options.items`: `object[]` — id, name, preview and optional disabled.
    - `options.pageSize` (default `12`): `number` — At most 48 records per page.
    - `options.loadOriginal`: `Function` — Receives record and AbortSignal on demand.
    - `options.onChange`: `Function` — Receives the record and loaded original.
  - `voicePlayer(host, { clips, onPlayback })` — Play a host-supplied list of transcript clips. No automatic playback.
    - `host`: `HTMLElement`
    - `options`: `object`
    - `options.clips`: `object[]` — id, name, src and transcript.
    - `options.onPlayback`: `Function` — Receives event type and clip.
  - `frameControls(host, { colors, customColor, onChange })` — Frame a source with relative offsets and named colors. Comparison is transient.
    - `host`: `HTMLElement`
    - `options`: `object`
    - `options.colors`: `string[]` — Preset names.
    - `options.customColor`: `string` — Initial hex value for the optional accent picker.
    - `options.onChange`: `Function`
  - `slotRows(host, { rows, groups, onChange })` — Edit grouped slots. Move buttons and pointer drops share the same move operation.
    - `host`: `HTMLElement`
    - `options`: `object`
    - `options.rows`: `object[]` — Records with id, label, value, group, optional icon and notes.
    - `options.groups`: `string[]`
    - `options.onChange`: `Function`

| Option | Type | Default | Description |
|---|---|---|---|
| `pageSize` | `number` | `12` | At most 48 records per page. |
| `onChange` | `Function` |  | Receives the record and loaded original. |
| `onPlayback` | `Function` |  | Receives event type and clip. |
| `customColor` | `string` |  | Initial hex value for the optional accent picker. |

### `studio-canvas`

Opt-in still graphics for posters and cards. Geometry and drawing share a pixel coordinate system. Use the same seed, inputs and fonts on export.

- npm: `import { studioPalette } from '@whykusanagi/corrupted-theme/studio-canvas'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/studio-canvas.js`
- Functions:
  - `studioPalette(name = 'pink', element)` — Read the resolved CSS roles or use the default palette off the DOM.
  - `frameGeometry(source, viewport, options = {})` — Project a source-pixel trim into an output viewport. Pan moves the image by a fraction of the viewport. Offsets are output pixels.
    - `source`: `object` — width and height of the untrimmed image
    - `viewport`: `object` — x, y, width, height
    - `options`: `object`
    - `options.trim`: `object` — Source-pixel crop
    - `options.fit` (default `'contain'`): `string`
    - `options.zoom` (default `1`): `number`
    - `options.flip` (default `false`): `boolean`
  - `drawPortrait(ctx, source, frame)` — Draw the projected crop and clip it to the viewport.
  - `analyzeRegions(frame, regions, overlays)` — Return clipped or obstructed source regions with their visible intersection and overlay IDs.
  - `studioPainter(ctx, { seed = 1, palette = studioPalette()` — Create a painter for a finished-size 2D context. The overlay list records content bounds for analyzeRegions. Background marks are decorative.
    - `ctx`: `CanvasRenderingContext2D`
    - `options`: `object`
    - `options.seed` (default `1`): `number`
    - `options.palette`: `object`

| Option | Type | Default | Description |
|---|---|---|---|
| `trim` | `object` |  | Source-pixel crop |
| `fit` | `string` | `'contain'` |  |
| `zoom` | `number` | `1` |  |
| `flip` | `boolean` | `false` |  |
| `seed` | `number` | `1` |  |
| `palette` | `object` |  |  |

### `png-export`

Export a DOM element to a PNG file.

- npm: `import { exportElementAsPng } from '@whykusanagi/corrupted-theme/png-export'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/png-export.js`
- Functions:
  - `exportElementAsPng(el, options = {})` → `Promise<void>` — Export a DOM element to a PNG file.
    - `el`: `HTMLElement` — The element to export
    - `options`: `object`
    - `options.filename` (default `'export.png'`): `string` — Download filename
    - `options.scale` (default `2`): `number` — Render scale (1 = 1:1, 2 = retina)
    - `options.backgroundColor` (default `null`): `string|null` — Optional background fill (transparent if null)
    - `options.renderer`: `Function` — Trusted (element, { scale, backgroundColor }) callback returning a final-size canvas or a promise for one. Omission uses the deprecated optional html2canvas peer.
    - `options.images`: `string[]` — URLs to load anonymously and pass to a custom renderer in order.
    - `options.waitForImages` (default `false`): `boolean` — Require the target's image elements to decode successfully.
    - `options.prepareClone`: `Function` — Trusted automatic capture hook for the cloned target only.
    - `options.useCORS` (default `false`): `boolean` — Use anonymous cross-origin loading during automatic capture.
  - `loadExportImage(src, signal)` → `Promise<HTMLImageElement>` — Load a drawable image. Cross-origin servers must permit anonymous reads.
    - `src`: `string` — Host-selected HTTP(S), blob or image data URL.
    - `signal`: `AbortSignal`

```js
const { exportElementAsPng } = await import('@whykusanagi/corrupted-theme/png-export');
await exportElementAsPng(document.querySelector('canvas#chart'), {
  filename: 'chart.png',
  scale: 1,
  renderer: element => element
});
```

| Option | Type | Default | Description |
|---|---|---|---|
| `filename` | `string` | `'export.png'` | Download filename |
| `scale` | `number` | `2` | Render scale (1 = 1:1, 2 = retina) |
| `backgroundColor` | `string\|null` | `null` | Optional background fill (transparent if null) |
| `renderer` | `Function` |  | Trusted (element, { scale, backgroundColor }) callback returning a final-size canvas or a promise for one. Omission uses the deprecated optional html2canvas peer. |
| `images` | `string[]` |  | URLs to load anonymously and pass to a custom renderer in order. |
| `waitForImages` | `boolean` | `false` | Require the target's image elements to decode successfully. |
| `prepareClone` | `Function` |  | Trusted automatic capture hook for the cloned target only. |
| `useCORS` | `boolean` | `false` | Use anonymous cross-origin loading during automatic capture. |

### `nsfw-reveal`

NsfwReveal — blur-until-clicked overlay.

- npm: `import { NsfwReveal } from '@whykusanagi/corrupted-theme/nsfw-reveal'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/nsfw-reveal.js`
- Constructor: `new NsfwReveal(target, options = {})`
- Methods:
  - `reveal()` — Reveal the target. Calling again has no effect.
  - `hide()` — Conceal a reversible preview. One-way reveals remain visible.
  - `destroy()` — Restore the element to its pre-NsfwReveal state and remove all references. Safe to call multiple times.

```js
import { NsfwReveal } from '@whykusanagi/corrupted-theme/nsfw-reveal';

const nr = new NsfwReveal(imgEl, { warning: 'NSFW — click to reveal' });
// later:
nr.destroy();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `warning` | `string` | `'NSFW — click to reveal'` |  |
| `blurPx` | `number` | `20` | Blur radius in the default one-way mode |
| `reversible` | `boolean` | `false` | Toggle visibility with a persistent button |
| `hideLabel` | `string` | `'Hide preview'` | Button label while visible |
| `revealedText` | `string` | `'Preview visible'` | Announcement after reveal |
| `hiddenText` | `string` | `'Preview hidden'` | Announcement after hiding |
| `onChange` | `Function` |  | Called with (revealed, target) after a state change. Pause or unload host media on hide. |

### `phrase-cycle`

PhraseCycle — discrete phrase-state cycling primitive.

- npm: `import { PhraseCycle } from '@whykusanagi/corrupted-theme/phrase-cycle'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/phrase-cycle.js`
- Constructor: `new PhraseCycle(element, options = {})`
- Methods:
  - `start()` → `this` — Start the cycle. Idempotent: calling start() while already running is a no-op. Calling start() after stop() restarts from the first phrase.
  - `stop()` — Stop the cycle without settling. Leaves the last-shown phrase visible in the element. The instance is reusable: calling start() again restarts from the first phrase.
  - `destroy()` — Tear down and release the element reference. Idempotent. The instance is NOT reusable after destroy().
  - `isRunning()` → `boolean` — Whether the cycle is currently running.

_Basic settling cycle_

```js
import { PhraseCycle } from '@whykusanagi/corrupted-theme/phrase-cycle';
const cycle = new PhraseCycle(element, {
  phrases: ['Initializing...', 'Connecting...', 'Authenticating...'],
  interval: 400,
  finalText: 'Ready.',
});
cycle.start();
```

_Looping (no settle)_

```js
new PhraseCycle(loaderEl, {
  phrases: ['Loading.', 'Loading..', 'Loading...'],
  interval: 300,
  loop: true,
}).start();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `phrases` | `string[]` | `[]` | Ordered array of phrases to cycle through |
| `interval` | `number` | `200` | ms between phrase swaps |
| `duration` | `number\|null` | `null` | Total ms before settling. null = phrases.length × interval (one full pass) |
| `finalText` | `string\|null` | `null` | Text written after cycle ends. null = leave last-shown phrase visible |
| `loop` | `boolean` | `false` | If true, cycle forever; ignore duration + finalText |

### `chromatic-pulse`

ChromaticPulse — RGB-split chromatic-aberration pulse on any element.

- npm: `import { ChromaticPulse } from '@whykusanagi/corrupted-theme/chromatic-pulse'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/chromatic-pulse.js`
- Requires stylesheet: `./stream-overlays-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/stream-overlays.css`
- Constructor: `new ChromaticPulse(element, options = {})`
- Methods:
  - `start()` → `this` — Start the live pulse loop. Idempotent.
  - `renderFrame(frameIdx, fps = 60)` — Render one deterministic frame (video export). Pulses fire at a fixed period = mean of options.interval; each occupies the first pulseMs.
    - `frameIdx`: `number` — Frame number (0-based)
    - `fps`: `number` — Frames per second of the export
  - `stop()` — Stop pulsing and restore the element's original text-shadow.
  - `destroy()` — Tear down and release the element reference. Not reusable after.

_Live (random cadence)_

```js
import { ChromaticPulse } from '@whykusanagi/corrupted-theme/chromatic-pulse';
const pulse = new ChromaticPulse(logoEl, { intensity: 1 });
pulse.start();
```

_Deterministic frame rendering (video export)_

```js
const pulse = new ChromaticPulse(logoEl, { seed: 42 });
pulse.renderFrame(frameIdx, 60);   // same frame → same pixels
```

| Option | Type | Default | Description |
|---|---|---|---|
| `intensity` | `number` | `1` | Fringe offset multiplier (1 = up to 4px) |
| `interval` | `number[]` | `[2000,6000]` | [min,max] ms between pulse starts (live mode) |
| `pulseMs` | `number` | `150` | Duration of one pulse |
| `seed` | `number\|null` | `null` | Seed for deterministic cadence (null = Math.random) |

### `binary-particles`

BinaryParticles — rising binary/hex/phrase token field.

- npm: `import { BinaryParticles } from '@whykusanagi/corrupted-theme/binary-particles'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/binary-particles.js`
- Requires stylesheet: `./stream-overlays-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/stream-overlays.css`
- Constructor: `new BinaryParticles(container, options = {})`
- Methods:
  - `start()` → `this` — Start live playback (rAF-driven). Idempotent.
  - `renderFrame(frameIdx, fps = 60)` — Render one deterministic frame. Same (frameIdx, seed) → identical DOM. ponytail: rebuilds the particle layer every frame (source-faithful, one reflow via single-child swap); switch to per-particle transform updates if profiling ever shows this over the 5ms budget.
    - `frameIdx`: `number` — Frame number (0-based)
    - `fps`: `number` — Frames per second (used for beat sync)
  - `stop()` — Stop live playback and remove the particle layer. Reusable.
  - `destroy()` — Tear down and release references. Not reusable after.

_Ambient field_

```js
import { BinaryParticles } from '@whykusanagi/corrupted-theme/binary-particles';
new BinaryParticles(stageEl, { count: 30, charset: 'mixed' }).start();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `count` | `number` | `24` | Particles alive at any moment |
| `charset` | `'binary'\|'hex'\|'phrases'\|'mixed'` | `'mixed'` | Token pool |
| `speed` | `number` | `1` | Rise-speed multiplier |
| `opacity` | `number` | `0.3` | Peak particle opacity |
| `beats` | `number[]\|null` | `null` | Beat times (s) for burst emission; null = continuous |
| `nsfw` | `boolean` | `false` | Include NSFW phrases (opt-in) |
| `seed` | `number\|null` | `null` | Base seed (null = random per instance) |

### `glitch-title-card`

GlitchTitleCard — █▓▒░ buffer-fill intro/outro title cards.

- npm: `import { GlitchTitleCard } from '@whykusanagi/corrupted-theme/glitch-title-card'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/glitch-title-card.js`
- Requires stylesheet: `./stream-overlays-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/stream-overlays.css`
- Constructor: `new GlitchTitleCard(container, options = {})`
- Methods:
  - `start(onComplete)` → `this` — Play the card. Intro reveals then settles readable and stays until stop(); outro shows immediately and fires onComplete after duration. Idempotent while running.
    - `onComplete`: `Function` — Called once the card settles
  - `renderFrame(frameIdx, fps = 60)` — Render one deterministic frame (video export).
    - `frameIdx`: `number` — Frame number (0-based)
    - `fps`: `number` — Frames per second of the export
  - `renderProgress(progress)` — Render the card at an absolute progress position.
    - `progress`: `number` — 0..1 through the reveal
  - `stop()` — Stop and remove the card. Reusable.
  - `destroy()` — Tear down and release references. Not reusable after.

_Stream intro card_

```js
import { GlitchTitleCard } from '@whykusanagi/corrupted-theme/glitch-title-card';
new GlitchTitleCard(stageEl, { text: 'ABYSS ONLINE', mode: 'intro' })
  .start(() => console.log('settled'));
```

| Option | Type | Default | Description |
|---|---|---|---|
| `text` | `string` | `''` | Title text |
| `mode` | `'intro'\|'outro'` | `'intro'` | Card behavior |
| `duration` | `number` | `3000` | Reveal duration ms (intro) / hold ms before onComplete (outro) |
| `subtitle` | `string\|null` | `null` | Outro sub-line (null = seeded corruption phrase) |
| `nsfw` | `boolean` | `false` | Include NSFW phrases in seeded subtitle (opt-in) |
| `seed` | `number\|null` | `null` | Seed for deterministic subtitle/buffer |

### `terminal-takeover`

TerminalTakeover — container-filling "system corrupted" terminal card (size the container to the viewport for a full-screen takeover).

- npm: `import { TerminalTakeover } from '@whykusanagi/corrupted-theme/terminal-takeover'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/terminal-takeover.js`
- Requires stylesheet: `./stream-overlays-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/stream-overlays.css`
- Constructor: `new TerminalTakeover(container, options = {})`
- Methods:
  - `start(onComplete)` → `this` — Show the takeover; auto-clears after options.duration. Idempotent.
    - `onComplete`: `Function` — Called after the card clears
  - `renderFrame(frameIdx, fps = 60)` — Render one deterministic frame (video export): visible for the first duration-worth of frames, cleared after.
    - `frameIdx`: `number` — Frame number (0-based)
    - `fps`: `number` — Frames per second of the export
  - `stop()` — Clear the card immediately. Reusable.
  - `destroy()` — Tear down and release references. Not reusable after.

_Beat-drop takeover_

```js
import { TerminalTakeover } from '@whykusanagi/corrupted-theme/terminal-takeover';
new TerminalTakeover(stageEl, { title: 'SIGNAL LOST', duration: 800 }).start();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | `'SIGNAL LOST'` | Banner line |
| `messages` | `string[]\|null` | `null` | Fixed lines; null = seeded corruption phrases |
| `lines` | `number` | `18` | Line count when messages is null |
| `duration` | `number` | `4000` | ms visible before auto-clear |
| `nsfw` | `boolean` | `false` | Include NSFW phrases (opt-in) |
| `seed` | `number\|null` | `null` | Seed for deterministic line picks |

### `stream-ticker`

StreamTicker — ambient corner logo + scrolling corruption ticker.

- npm: `import { StreamTicker } from '@whykusanagi/corrupted-theme/stream-ticker'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/stream-ticker.js`
- Requires stylesheet: `./stream-overlays-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/stream-overlays.css`
- Constructor: `new StreamTicker(container, options = {})`
- Methods:
  - `start()` → `this` — Mount the layers and start the live loop. Idempotent.
  - `renderFrame(frameIdx, fps = 60)` — Render one deterministic frame. Ticker phrases refresh every 30 frames; logo glow pulses on a 240-frame (4s) cycle — matching the source.
    - `frameIdx`: `number` — Frame number (0-based)
    - `fps`: `number` — Unused; present for suite API consistency
  - `stop()` — Stop the loop and unmount both layers. Reusable.
  - `destroy()` — Tear down and release references. Not reusable after.

_Branded stream overlay_

```js
import { StreamTicker } from '@whykusanagi/corrupted-theme/stream-ticker';
new StreamTicker(stageEl, {
  logoText: 'mychannel',
  label: 'LIVE',
  logoSrc: '/assets/logo.png',
}).start();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `logoText` | `string` | `''` | Corner badge text ('' = hidden) |
| `logoSrc` | `string\|null` | `null` | Corner logo image URL (null = none) |
| `label` | `string` | `''` | Small label under the badge text |
| `items` | `string[]\|null` | `null` | Ticker items; null = seeded corruption phrases |
| `speed` | `number` | `120` | Ticker scroll speed, px/s |
| `nsfw` | `boolean` | `false` | Include NSFW phrases (opt-in) |
| `seed` | `number\|null` | `null` | Seed for deterministic phrase picks |

### `corrupted-mandala`

CorruptedMandala — procedural SVG sacred-geometry background.

- npm: `import { CorruptedMandala } from '@whykusanagi/corrupted-theme/corrupted-mandala'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/corrupted-mandala.js`
- Requires stylesheet: `./corrupted-mandala-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/corrupted-mandala.css`
- Constructor: `new CorruptedMandala(svgElement, options = {})`
- Methods:
  - `init()` → `this` — Build the composition at the current size. Call once after construction (kept as a separate step for source API compatibility).
  - `setActive(active)` → `this` — Show/hide the composition (display toggle; rebuild state is kept).
    - `active`: `boolean`
  - `resize(w, h)` → `this` — Resize the composition. Full rebuild — resize is infrequent and the geometry is cheap (source approach).
    - `w`: `number` — Canvas width in px
    - `h`: `number` — Canvas height in px
  - `setLabels(top, bottom)` — Update the frame labels without a rebuild.
    - `top`: `string` — New top label (undefined = keep)
    - `bottom`: `string` — New bottom label (undefined = keep)
  - `destroy()` — Clear the SVG and release references. Not reusable after.

_Responsive ambient background_

```js
import { CorruptedMandala } from '@whykusanagi/corrupted-theme/corrupted-mandala';
import '@whykusanagi/corrupted-theme/corrupted-mandala-css';
// The SVG fills its positioned parent. Match the frame to the drawing's aspect ratio.
// <div style="position:relative;width:100%;aspect-ratio:16/9"><svg id="mandala"></svg></div>
const svgEl = document.querySelector('#mandala');
const mandala = new CorruptedMandala(svgEl, { labelTop: 'MY.CHANNEL' });
mandala.init().resize(1920, 1080).setActive(true);
```

_Deterministic video export_

```js
// CSS-only animation: freeze any frame via seekAnimations
import { seekAnimations } from '@whykusanagi/corrupted-theme/time-utils';
seekAnimations(svgEl, frameIdx / 60);
```

| Option | Type | Default | Description |
|---|---|---|---|
| `labelTop` | `string` | `'CORRUPTED'` | Frame top label |
| `labelBottom` | `string` | `'ARCHIVE.SYS'` | Frame bottom label |
| `starDensity` | `'low'\|'medium'\|'high'` | `'medium'` | Star ring density |
| `mandorla` | `boolean` | `true` | true = vesica-piscis halo, false = circle |
| `ringPhrases` | `object\|null` | `null` | {outer, middle, inner} phrase arrays; null = seeded picks from corruption-phrases |
| `rotationSpeed` | `number` | `1` | Ring rotation multiplier (1 = 60s/40s cycles) |
| `textScale` | `number` | `2.0` | Ring text size multiplier, capped to fit each band |
| `elements` | `object` |  | Visibility: {frame, mandorla, arcs, rings, text, stars} |
| `colors` | `object` |  | Override artwork tints (see DEFAULT_COLORS) |
| `nsfw` | `boolean` | `false` | Include NSFW phrases in seeded picks (opt-in) |
| `seed` | `number\|null` | `null` | Seed for deterministic phrase picks |

### `abyssal-seal`

AbyssalSeal — procedural SVG "seal of office" in CorruptedMandala's visual language.

- npm: `import { AbyssalSeal } from '@whykusanagi/corrupted-theme/abyssal-seal'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/abyssal-seal.js`
- Requires stylesheet: `./abyssal-seal-css` → `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/css/abyssal-seal.css`
- Constructor: `new AbyssalSeal(svgElement, options = {})`
- Methods:
  - `init()` → `this` — Build at the current size. @returns {this}
  - `setActive(active)` → `this` — Show/hide (display toggle). @returns {this}
  - `resize(w, h)` → `this` — Resize; full rebuild. @returns {this}
  - `seek(t)` → `this` — Render the typed motto as it is at time t (seconds). Deterministic: the same t always draws the same frame. Pair with seekAnimations(svg, t) for a full frame.
  - `play()` → `this` — Drive seek() from requestAnimationFrame (live use). @returns {this}
  - `stop()` → `this` — Stop the live loop. @returns {this}
  - `destroy()` — Clear the SVG and release references. Not reusable after.
- Functions:
  - `mottoState(t, motto, typing = DEFAULT_TYPING)` → `{phase:string, text:string, buffer:string|null, bufferHot:boolean, cursorOn:boolean|null, start:number}` — State of the typed motto at time t (seconds). Pure: no DOM, no clock.
    - `t`: `number`
    - `motto`: `{latin:string, english:string}` — already wrapped (e.g. '◈ … ◈')
    - `typing`: `{type:number, holdLatin:number, resolve:number, holdEnglish:number}`
  - `mottoCycle(typing = DEFAULT_TYPING)` — Total length of one motto cycle in seconds.
  - `mountHeaderSeal(host, options = {})` → `object` — Mount the gallery's decorative seal and engraved lines in a PageHeader visual slot. Load the theme and abyssal-seal-css. Destroy this view before destroying its header.
    - `host`: `HTMLElement` — The visual slot, or an empty child of it when controls share the slot
    - `options`: `object` — AbyssalSeal options. Omit flat to respect reduced motion and use still print palettes.
    - returns: The seal instance and an idempotent destroy() that restores the host

_Background seal_

```js
import { AbyssalSeal } from '@whykusanagi/corrupted-theme/abyssal-seal';
import '@whykusanagi/corrupted-theme/abyssal-seal-css';
// The SVG fills its positioned parent. Give the parent a size before mounting.
// <div style="position:relative;width:min(100%,15rem);aspect-ratio:1"><svg id="seal"></svg></div>
const svgEl = document.querySelector('#seal');
const seal = new AbyssalSeal(svgEl, { legendTop: 'SEAL OF THE ARCHIVE', palette: 'gold', seed: 7 });
seal.init().setActive(true).play();
```

_Deterministic video export (frame-locked)_

```js
import { seekAnimations } from '@whykusanagi/corrupted-theme/time-utils';
// CDN: import { seekAnimations } from '…/corrupted-theme/@<ver>/src/core/time-utils.js';
seal.init().resize(1920, 1080).setActive(true);   // no play() when exporting
seal.seek(t);               // typed motto: a pure function of t
seekAnimations(svgEl, t);   // rings, twinkles, cable flow: CSS animations
// seek(t) + seekAnimations(svg, t) is the whole frame: same t, same pixels.
```

| Option | Type | Default | Description |
|---|---|---|---|
| `legendTop` | `string` | `'SEAL OF THE CORRUPTED ARCHIVE'` | Top legend arc |
| `motto` | `{latin:string, english:string}` | `{latin:'EX STREPITU ORDO', english:'FROM NOISE, ORDER'}` | Bottom legend, plain text: types Latin, resolves to English. The component adds the ◈ … ◈ wrapping |
| `plate` | `string` | `'> SIGNAL VERIFIED'` | Terminal motto plate text |
| `tagline` | `string` | `'SIG.VERIFIED // ARCHIVE.AUTHORITY'` | Line under the plate |
| `dataRing` | `string\|null` | `null` | Outer rotating band; null = seeded SFW phrases |
| `hiddenRing` | `string\|null` | `null` | Inner rotating band (repeated x3); null = seeded tokens |
| `lawLabels` | `string[]` | `['LAW 0','LAW I','LAW II','LAW III','LAW IV','LAW V']` | Labels for the six arc stars (first six used) |
| `sigilHref` | `string\|null` | `null` | Centre image (tinted via its alpha); null = a 4-point star |
| `sigilColor` | `string\|null` | `null` | Sigil tint; null = colors.pink |
| `talons` | `boolean` | `true` | Rosary+key (left) and lightning cables (right) |
| `palette` | `'abyss'\|'gold'\|'crimson'\|'ink'\|'gilt'` | `'abyss'` | Built-in palette, exact hexes are exported as SEAL_PALETTES. Unknown names throw RangeError |
| `flat` | `boolean` | `false` | Still print mode with any palette: no halo or plate fill, full opacity, no animations, and an immediate English motto without a cursor. Glow filters are unchanged |
| `colors` | `object` |  | One-off tint overrides applied on top of the palette |
| `size` | `number` | `0.96` | Seal diameter as a fraction of min(W,H) |
| `rotationSpeed` | `number` | `1` | Ring rotation multiplier |
| `typing` | `object` | `{type:2.2, holdLatin:2.6, resolve:1.4, holdEnglish:4}` | Motto phase lengths in seconds (one cycle = their sum, 10.2s) |
| `seed` | `number\|null` | `null` | Seed for the default ring text. null = a new random seed per instance, so set one for reproducible renders |

### `terminal-vocab`

Terminal vocabulary + charset generators for transition effects.

- npm: `import { generateHex } from '@whykusanagi/corrupted-theme/terminal-vocab'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/terminal-vocab.js`
- Functions:
  - `generateHex(length = 16)` — Random `0x…` hex token of `length` digits.
  - `generateKatakana(length = 10)` — Random katakana run.
  - `generateHiragana(length = 10)` — Random hiragana run.
  - `getRandomCharacter(includeSymbols = false)` — Random single character from the kana pool (matrix-rain style).
  - `generateCorruptionBlock(lines = 5, charsPerLine = 40)` — Multi-line kana/hex/block corruption blob.
  - `getRandomCodeBlock(nsfw = false)`
  - `getRandomMenuIt(nsfw = false)`
  - `getRandomStatus(nsfw = false)`
  - `getRandomHeader(nsfw = false)`
  - `getRandomLoadingMessage(nsfw = false)`

### `abyssal-cables`

Abyssal Cables - Tentacle/Cable System for Neural Corruption Transitions

- npm: `import { AbyssalCableSystem } from '@whykusanagi/corrupted-theme/abyssal-cables'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/abyssal-cables.js`
- Constructor: `new AbyssalCableSystem(ctx, width, height)`
- Methods:
  - `createCable(startX, startY, endX, endY, options = {})`
  - `generateControlPoints(startX, startY, endX, endY, options)`
  - `calculateBezierPoints(cable)`
  - `cubicBezier(p0, p1, p2, p3, t)`
  - `initializeTextParticles(cable)`
  - `getRandomCorruptionChar(nsfw)`
  - `update(deltaTime)`
  - `getCableById(id)`
  - `render(progress = 1.0)`
  - `renderCable(cable, progress)`
  - `drawCurvePath(cable)`
  - `renderTextParticle(particle, progress)`
  - `connectPoints(points, options = {})`
  - `createRadialCables(centerX, centerY, count, radius, options = {})`
  - `clear()`
  - `removeCable(cableId)`

### `geometric-morpher`

Geometric Morpher Transition - ENHANCED WITH BUILDING BLOCKS

- npm: `import { GeometricMorpher } from '@whykusanagi/corrupted-theme/geometric-morpher'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/geometric-morpher.js`
- Constructor: `new GeometricMorpher(container)`
- Methods:
  - `play(options = {}, callback)`
  - `setupCanvas()`
  - `animateSequence(duration, color, finalShape, customText, callback)`
  - `drawLayeredBackground(progress)`
  - `getProgressiveColor(progress)`
  - `initParticles(centerX, centerY, count)`
  - `createParticleCables(centerX, centerY)`
  - `updateParticles(centerX, centerY, progress)`
  - `drawParticles()`
  - `drawShapeWithBloom(shapeType, x, y, size, rotation, color, shapeProgress, globalProgress)`
  - `drawShapeGeometry(shapeType, size, progress)`
  - `drawCircle(size)`
  - `drawPentagram(size, progress)`
  - `drawHexagon(size)`
  - `drawTriangleGrid(size, progress)`
  - `drawMetatronsCube(size, progress)`
  - `drawSphereWireframe(size, progress)`
  - `initNuclearStrikes(centerX, centerY)`
  - `drawGlobeWithStrikes(centerX, centerY, size, shapeProgress, globalProgress)`
  - `drawSphericalEarth(size, rotation, progress)`
  - `drawGlobeGrid(size, rotation, progress)`
  - `drawSphericalContinents(size, rotation, progress)`
  - `drawContinentMercator(size, rotation, progress)`
  - `latLonToScreenSpherical(lat, lon, radius, rotation)`
  - `getSimplifiedContinents()`
  - `updateNuclearStrikes(size, rotation, globalProgress)`
  - `drawSignalLostMarkers(size, rotation)`
  - `drawHexagonMarker(x, y, size, color)`
  - `drawCorruptedDecodeText()`
  - `generateCorruptedText(finalText, progress)`
  - `drawCorruptionEffect(centerX, centerY, size, progress)`
  - `interpolateColor(color1, color2, factor)`
  - `hexToRgb(hex)`
  - `stop()`
  - `cleanup()`

### `neural-deserializer`

Neural Deserializer Transition - ENHANCED

- npm: `import { NeuralDeserializer } from '@whykusanagi/corrupted-theme/neural-deserializer'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/neural-deserializer.js`
- Constructor: `new NeuralDeserializer(container)`
- Methods:
  - `play(options = {}, callback)`
  - `setupCanvas()`
  - `initializeColumns()`
  - `initializeGlitchStructures()`
  - `generatePixelBlocks(count)`
  - `initializeCharacterSphere()`
  - `createObservationCables(centerX, centerY, nsfw)`
  - `createRitualCircles(centerX, centerY, nsfw)`
  - `connectSphereToRain(centerX, centerY, nsfw)`
  - `animateSequence(duration, nsfw, customText, callback)`
  - `renderLayeredMatrixRain(intensity)`
  - `renderGlitchStructures(intensity)`
  - `renderCharacterSphere(intensity, rotation, centerX, centerY)`
  - `renderCorruptionPhrase(text, alpha, progress)`
  - `renderTerminalHeader(headerText, progress)`
  - `renderCodeBlocks(elapsed, phaseProgress)`
  - `renderPixelExplosion(progress, centerX, centerY)`
  - `stop()`
  - `cleanup()`

### `spectrum-terminal`

Spectrum Terminal Transition - ENHANCED WITH BUILDING BLOCKS

- npm: `import { SpectrumTerminal } from '@whykusanagi/corrupted-theme/spectrum-terminal'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/spectrum-terminal.js`
- Constructor: `new SpectrumTerminal(container)`
- Methods:
  - `play(options = {}, callback)`
  - `setupCanvas()`
  - `initializeUI()`
  - `createBootSequenceCables(centerX, centerY, maxDepth = 3)`
  - `createCommandHierarchy(headerY, sidebarX)`
  - `drawFracturedClock(centerX, centerY, repairProgress)`
  - `animateSequence(duration, headerText, customText, callback)`
  - `renderScanLine(progress)`
  - `renderBorder(progress)`
  - `renderHeaderTyping(text, progress)`
  - `renderSidebar(progress)`
  - `renderMesh(fadeProgress, elapsed)`
  - `renderLoadingDialog(progress)`
  - `renderToolbar(progress)`
  - `renderFinalPulse(progress)`
  - `stop()`
  - `cleanup()`

### `transitions`

Composite transitions barrel — 12 thin scene transitions composed from animation-blocks building blocks. Added in 0.3.0.

- npm: `import { GlitchCascade } from '@whykusanagi/corrupted-theme/transitions'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/transitions/index.js`

### `scroll-decode`

ScrollDecode — text decodes as it scrolls into view.

- npm: `import { ScrollDecode } from '@whykusanagi/corrupted-theme/scroll-decode'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/scroll-decode.js`
- Constructor: `new ScrollDecode(element, options = {})`
- Methods:
  - `start()` → `this` — Arm the viewport lifecycle. Idempotent.
  - `stop()` — Detach observers/listeners and cancel any running decode. Reusable.
  - `destroy()` — Stop, restore the readable text, release references. Not reusable.
  - `ScrollDecode.scramble(text, progress, charset, rng = Math.random)` → `string` _(static — call on the class, not an instance)_ — Pattern-1 scramble at a fixed reveal fraction. Pure aside from rng.
    - `text`: `string` — Target text
    - `progress`: `number` — 0..1 revealed fraction (clamped)
    - `charset`: `string` — Corruption charset
    - `rng`: `() => number` — Injectable for deterministic tests
    - returns: Scrambled string, same length as text
  - `ScrollDecode.viewportProgress(rect, viewportH)` → `number` _(static — call on the class, not an instance)_ — Element's traversal progress through the viewport: 0 when its top edge is at the viewport bottom, 1 when its bottom edge reaches 25% depth.
    - `rect`: `DOMRect` — element.getBoundingClientRect()
    - `viewportH`: `number` — window.innerHeight
    - returns: 0..1

_Portfolio section reveals_

```js
import { ScrollDecode } from '@whykusanagi/corrupted-theme/scroll-decode';
document.querySelectorAll('.decode-on-scroll').forEach((el) =>
  new ScrollDecode(el).start());
```

_Scroll-scrubbed decode_

```js
new ScrollDecode(headline, { progress: true }).start();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `rearm` | `boolean` | `false` | Re-corrupt on viewport exit, decode on re-entry |
| `progress` | `boolean` | `false` | Bind decode fraction to scroll position (overrides rearm) |
| `threshold` | `number` | `0.1` | IntersectionObserver threshold (trigger modes) |
| `duration` | `number` | `2000` | Decode duration ms (trigger modes) |
| `charset` | `string` |  | Charset (default CorruptionCharsets.standard) |

### `corrupted-timeline`

CorruptedTimeline — sequence animation blocks into one orchestrated scene.

- npm: `import { CorruptedTimeline } from '@whykusanagi/corrupted-theme/corrupted-timeline'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/corrupted-timeline.js`
- Constructor: `new CorruptedTimeline(options = {})`
- Methods:
  - `add(item, offset = '+=0', opts = {})` → `this` — Append an item.
    - `item`: `object` — Object with play(cb), or start()/stop() + opts.duration
    - `offset`: `number|string` — ms from t0 | '+=N'/'-=N' after/before previous end | a label name
    - `opts`: `object` — { duration } required for start()-style items
  - `label(name)` → `this` — Mark the completion point of the previously added entry.
    - `name`: `string`
  - `play(fromMs = 0)` → `this` — Start (or resume after pause()) from the given position.
    - `fromMs`: `number` — Only used on fresh starts; see seek()
  - `pause()` — Suspend pending starts (in-flight items run to completion).
  - `seek(ms)` → `this` — Jump the schedule: entries resolvable to a start < ms are skipped (treated complete); the rest play with starts shifted by -ms.
    - `ms`: `number`
  - `stop()` — Cancel everything; entries reset to pending. Reusable.
  - `destroy()` — Stop and release references. Not reusable.

| Option | Type | Default | Description |
|---|---|---|---|
| `autoplay` | `boolean` | `false` | play() immediately on first add() |
| `onComplete` | `Function\|null` | `null` | Fires once every entry has completed |

### `glitch-stagger-grid`

GlitchStaggerGrid — Pattern 4: staggered grid corruption.

- npm: `import { GlitchStaggerGrid } from '@whykusanagi/corrupted-theme/glitch-stagger-grid'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/lib/glitch-stagger-grid.js`
- Constructor: `new GlitchStaggerGrid(container, options = {})`
- Methods:
  - `play(onComplete)` → `this` — Run the ripple once. Idempotent while playing.
    - `onComplete`: `Function` — Fires when every element has settled
  - `stop()` — Cancel mid-ripple and restore original text/colors. Reusable.
  - `destroy()` — Stop and release references. Not reusable.
  - `GlitchStaggerGrid.computeDelays(centers, origin, wave)` → `number[]` _(static — call on the class, not an instance)_ — Distance-proportional delays, normalized so one nearest-neighbor step equals `wave` ms (uniform 3×3 grid: center 0, corners √2·wave).
    - `centers`: `number[][]` — [x, y] element centers
    - `origin`: `number[]` — [x, y] ripple origin
    - `wave`: `number` — ms per grid unit (clamped ≥40)
    - returns: Delay ms per element

_"Starting soon" tile wall_

```js
import { GlitchStaggerGrid } from '@whykusanagi/corrupted-theme/glitch-stagger-grid';
new GlitchStaggerGrid(tileWall, { origin: 'center', wave: 80 })
  .play(() => console.log('settled'));
```

| Option | Type | Default | Description |
|---|---|---|---|
| `selector` | `string` | `':scope > *'` | Which children ripple |
| `origin` | `'center'\|number\|number[]` | `'center'` | Ripple origin: 'center', an element index, or [x, y] px within the container |
| `wave` | `number` | `80` | ms per grid-unit of distance (clamped ≥40) |
| `charset` | `string` | `'standard'` | CorruptionCharsets set name |
| `maxConcurrent` | `number` | `12` | Simultaneous bursts (spec cap) |

### `corruption-easings`

Corruption easing + stagger presets.

- npm: `import { EASINGS } from '@whykusanagi/corrupted-theme/corruption-easings'`
- CDN (ES module): `https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/corruption-easings.js`
- `STAGGER` methods:
  - `STAGGER.rippleFromCenter(i, total, cols, wave = 80)` → `number` — Pattern 4 ripple: delay proportional to grid distance from center.
    - `i`: `number` — Element index (row-major)
    - `total`: `number` — Total element count
    - `cols`: `number` — Grid column count
    - `wave` (default `80`): `number` — ms per grid-unit of distance (clamped ≥40, spec floor)
  - `STAGGER.rippleFrom(i, cols, origin, wave = 80)` → `number` — Pattern 4 ripple from an arbitrary grid origin.
    - `i`: `number` — Element index (row-major)
    - `cols`: `number` — Grid column count
    - `origin`: `number[]` — [row, col] origin
    - `wave` (default `80`): `number` — ms per grid-unit (clamped ≥40)
<!-- MANIFEST:END -->
