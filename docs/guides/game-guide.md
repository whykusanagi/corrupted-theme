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
