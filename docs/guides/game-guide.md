# Build a filterable roster

Start with two characters and no artwork. This lets you check the filters, profiles and stat labels before connecting a larger dataset.

## Mount the roster

Add one empty host. Load the module after the host exists.

```html
<main class="container">
  <h1>Night patrol</h1>
  <div id="patrol"></div>
</main>
```

```js
import '@whykusanagi/corrupted-theme';
import { GameGuide } from '@whykusanagi/corrupted-theme/game-guide';

const patrol = {
  preset: 'rpg',
  colors: { Tide: '#00ffff', Ember: '#d94f90' },
  characters: [
    {
      id: 'mira', name: 'Mira', type: 'Scout', tier: 4,
      elements: ['Tide'], stats: { Power: 32, Armor: 0 },
      skills: [{
        name: 'Slipstream', description: 'Boost movement speed.',
        values: [5, 8, 12], unit: '%'
      }]
    },
    {
      id: 'sol', name: 'Sol', type: 'Guard', tier: 3,
      elements: ['Ember'], stats: { Power: 14, Armor: 27 }
    }
  ]
};

const guide = new GameGuide(document.querySelector('#patrol'), patrol).init();
```

**Check the result.** Choose Scout to narrow the list to Mira. Open her profile to inspect Slipstream. Clear the filter before looking for Sol.

## Map your records

- Give each character a stable, unique `id`. Keep localized names in `name` so a translation does not change the identifier.
- Use consistent spelling in `type` and `elements`. Match each element to a key in `colors`.
- Keep zeroes in `stats`. Omitting Armor and recording zero Armor communicate different things.
- Supply skill `values` in level order. Put the suffix in `unit` so numeric values stay numeric.

## Pick a team size

| Preset | Use it for | Team view |
| --- | --- | --- |
| `rpg` | Classes and elements | Three slots |
| `tactics` | Roles and factions | Four slots |
| `collection` | Categories and series | Hidden |

Try changing `preset` and reloading. To replace the guide without a reload, call `guide.destroy()` before mounting another instance in the same host.

## Connect inventory and palettes

The [game guides reference](../COMPONENTS_REFERENCE.md#game-guides) adds equipment and crafting recipes to the same object. The [inventory explorer](../../examples/data-explorer.html) shows how to reuse that data outside the roster.

For game-specific colors, see [game palettes](../COMPONENTS_REFERENCE.md#game-palettes) and the [NIKKE example](../../examples/nikke-team-builder.html). Import `@whykusanagi/corrupted-theme/nikke-utilities` only if you need its extra CSS.

## Build guide for X

The [build editor](../../examples/build-guide.html) uses one record for a responsive guide and a shareable PNG. Load the theme stylesheet or import `@whykusanagi/corrupted-theme/game-guide-css`. Place `<div id="build"></div>` and a separate `<button id="save">Export PNG for X</button>` in the page.

```js
import { BuildGuide } from '@whykusanagi/corrupted-theme/build-guide';

const build = {
  title: 'CELESTE', rank: 'T0', kicker: '1-MINUTE BUILD',
  traits: [{ name: 'Burst II' }, { name: 'Support' }],
  targets: [
    { label: 'SKILL 1 TARGET', value: 10, name: 'Ghost trail' },
    { label: 'SKILL 2 TARGET', value: 7, name: 'Signal relay' },
    { label: 'BURST TARGET', value: 10, name: 'Nightfall' }
  ],
  sections: [
    { title: 'Overload gear', lines: [['Prioritize ', { text: 'ATK' }, '.']] },
    { title: 'Harmony cubes', picks: [{ name: 'Resilience' }],
      lines: [['Choose ', { text: 'Resilience', tone: 'gold' }, ' on short magazines.']],
      note: 'Test with the same team.' }
  ],
  profile: { href: '/characters/celeste', label: 'Orbit Guard / Celeste' },
  credit: 'Build by Orbit Guard'
};
const guide = new BuildGuide(document.querySelector('#build'), build).init();
const save = document.querySelector('#save');
save.onclick = async () => {
  save.disabled = true;
  try { await guide.exportPng('celeste-build.png'); }
  finally { save.disabled = false; }
};
```

Call `guide.update(nextBuild)` with the complete record after an edit. Call `guide.destroy()` on unmount to restore fallback content. The host retains control of saved designs, stat calculations, URLs and query parameters.

- Supply `title` and at least one section with a `title`. The remaining fields are optional. A target with a missing value shows a dash. A missing portrait frees the full header width.
- Use `portrait: { src, alt, focus: 0.4 }` to crop the image vertically from 0 (top) to 1 (bottom). Traits, picks and the profile can include an `icon` URL. Serve these assets locally or with anonymous CORS permission. A failed image stops the export so you can correct the URL and retry.
- Use strings or arrays of text and emphasis runs in `lines` and `bullets`. The renderer treats strings as text. Convert any existing highlighted markup to runs in your application. Add a third section for a full-width assessment with optional `link: { href, label }`.
- Set `--ct-build-rank` and `--ct-build-gold` on the host to match your game's palette. Use `status` for an availability message.
- For a squad shooter, pass the resolved burst, weapon, class and element as traits. Map skill targets to the first row and gear and cube choices to separate sections. For an RPG, use the same fields for abilities, relics and a rotation.

The browser lays out a separate 1200-pixel sheet, tightens spacing for longer builds and renders at 2×. The PNG is opaque, at least 2400 × 1800, and expands vertically to fit all recommendations. Controls outside the guide stay out of the export. The native renderer uses the package PNG helper without a capture dependency.
