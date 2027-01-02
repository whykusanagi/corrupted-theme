# Upgrading visual effects

These examples need 0.5.0 or later. Open the [Abyss preview](../../examples/abyss-effects.html) to try local artwork. When testing a checkout before publication, install its tarball in a separate consumer project and leave production pins on the published release.

## Try a terminal transition

Give the effect a sized host. Keep the actual message in HTML so it stays readable during the effect and when motion is disabled.

```html
<section style="position:relative; overflow:hidden; min-height:12rem">
  <h2>Connection lost</h2>
  <div id="impact" aria-hidden="true" style="position:absolute; inset:0; pointer-events:none"></div>
</section>
```

```js
import { ShatterGrid } from '@whykusanagi/corrupted-theme/animation-blocks';

const stage = document.querySelector('#impact');
const impact = new ShatterGrid(stage, {
  gridSize: 12, duration: 1600, seed: 17, terminalMix: 0.65
});
try {
  await impact.play();
} finally {
  impact.destroy();
}
```

The default mix breaks some fragments into scanlines and glyphs. Set `terminalMix` to 0 for glass or 1 for digital fragments. For a comparison still, replace the playback call with `impact.renderAt(640)` and capture the stage before destroying the block. Keep the same seed, dimensions and clock when comparing mixes.

## Choose a playback API

| Goal | API | What your app owns |
| --- | --- | --- |
| Draw over video or dissolve a sprite | [Abyss effects](../RENDER_TO_VIDEO.md#abyss-effects) with `fx.draw(ctx, elapsedMs)` | Clear the layer, position the effect, supply elapsed milliseconds and skip motion when requested. |
| Seek a single block | [Seekable blocks](../RENDER_TO_VIDEO.md#seekable-animation-blocks) with `renderAt(elapsedMs)` | Stop live playback before seeking. Call `destroy()` on unmount. Ominous Temple fills its own background. |
| Run a composite transition | [Live playback](../RENDER_TO_VIDEO.md#live-playback) with `play(options, onComplete)` | Cancel with `stop()`. Cancellation suppresses completion. Reduced motion completes without playing the scene. |
| Follow speech | [AudioSpectrum](../COMPONENTS_REFERENCE.md) and `lipsync` | Resume audio from a user gesture. Use time-domain samples for mouth movement. Supply a source you control and destroy the meter on unmount. |

## Check existing integrations

- **DOM and styling.** Seventeen blocks draw on a transparent canvas. Replace selectors for individual shards, dots, letters or SVG paths with block options. Keep accessible text in the document. Size the host before the first draw.
- **Content.** The loading screen now defaults to safe phrases. Enable `nsfw: true` only for opted-in audiences. Pass `plainText: true` to SystemDiagnostic for external strings. Its default line format accepts trusted HTML.
- **Framing.** To retain the previous globe framing and trail, set `radius: 0.42` and `arc.trail` to `0.42`. Test a portrait stage as well as a wide one.
- **Notifications.** Alerts and toasts use an outline on all sides. Remove local left-edge overrides. Both toast APIs can share a stack. Include meaningful status text so the color is optional.
- **Interaction.** Use one initialization path per carousel. Verify focus returns to the opener when the lightbox closes. Check the single-column gallery at 390 px and the fill and border of custom countdown hearts.
- **Playback.** Test a short duration, stop and replay, and reduced motion. Verify that leaving the page removes the layer and that the next scene starts only once.

For rollback, keep the previous package and stylesheet together. Switch both back together and remove imports of `/abyss-effects` before returning to 0.4.1.
