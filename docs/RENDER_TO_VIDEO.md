# Rendering Theme Components to Video (Deterministic Frames)

For repeatable frames, use a component with an explicit seek API. Fix the
seed, time, viewport, scale, fonts and input artwork. Wait for fonts and images
to load. Browser engines and graphics hardware can produce different pixels.
Live audio, pointer input and wall-clock timers need recorded inputs or a
separate capture pass. See the [visual upgrade guide](guides/visual-effects.md)
for changes since 0.4.1.

| Utility | Import | Purpose |
|---|---|---|
| `seededRandom(seed)` | `@whykusanagi/corrupted-theme/random-utils` | mulberry32 PRNG; seed with the frame index so randomized content (phrases, particles) repeats exactly per frame |
| `seekAnimations(root, timeSeconds)` | `@whykusanagi/corrupted-theme/time-utils` | pauses every CSS animation under `root` and seeks it to an absolute time via negative `animation-delay`; each animation resolves to its own phase (`t % duration`) |
| `createFrameClock({ fps, seed })` | `@whykusanagi/corrupted-theme/canvas-seek` | the canvas equivalent of `seekAnimations`. `clock.seek(frame)` fixes a frame; `clock.rngAt(key)` derives randomness from (seed, frame, key), so you can sample frames in any order |
| `createDissolve({ revealMs, holdMs, dissolveMs })` | `@whykusanagi/corrupted-theme/canvas-seek` | the reveal → hold → dissolve envelope; `at(tMs)` returns the phase and its progress |

## Seekable animation blocks

`ShatterGrid`, `SpiralVortex`, `WaveRipple`, `HeartPulse`, `RadialBurst`,
`ParticleGrid`, `DataStream`, `HexagonGrid`, `CircularProgress`, `CorruptionWave`,
`RotatingDiamond`, `GridOverlay`, `RectangularWipe`, `ChromaticAberrationGlitch`,
`WaveformOscilloscope`, `CircularDotsIndicator` and `TypingTextReveal` accept
an absolute time in milliseconds. Set `seed` for repeatable random detail.
Create one instance per layer in a sized, positioned host such as a
`position: relative` stage. Use `document.body` for a fixed viewport overlay.

```js
import { ShatterGrid } from '@whykusanagi/corrupted-theme/animation-blocks';

const glass = new ShatterGrid(stage, {
  seed: 17, duration: 2000, gridSize: 12, color: '#d94f90', terminalMix: 0.65,
});
window.renderFrame = frame => glass.renderAt(frame * 1000 / 30);
```

The mounted `element` is now one transparent canvas. Code targeting the old
individual SVG or HTML children should use the block options instead.
Each draw samples the host size and caps the backing resolution at 2×.
Negative times clear the layer. The heart, grids, gauge and typed title
hold their last frame. Transient bursts, wipes and glitches clear.

### Ominous Temple

For a full background, `new OminousTemple(stage, {seed: 17})` exposes
`renderAt(elapsedMs)` on its opaque canvas. At the default duration, sample
450 ms for the partial drawing, 2233 ms for displaced rows and 3200 ms for
the open gate. Short clips finish decoding within the requested duration. The
`showCorruptedText` and `showRitualMarkers` switches control separate layers.
Call `destroy()` when the capture is finished.

### Terminal controls

- `ShatterGrid` and the `CombatShatter` transition use `terminalMix` to choose
  the share of fragments that break into scanlines and glyphs. The default
  is 0.65. Set it to 0 for all glass or 1 for all digital fragments. Keep the
  seed fixed to preserve the fracture layout.
- `RotatingDiamond` uses milliseconds per turn. The diamond, grid overlay,
  dots and waveform loop when duration is omitted. In that mode their
  playback promise resolves on mount. Supply a duration for a finite run.
- `RectangularWipe` covers the whole frame halfway through its duration.
  Set `reverse: true` for the opposite travel direction.
- `TypingTextReveal` accepts `useCorruption: true` for a short flickering
  buffer ahead of the cursor. `ChromaticAberrationGlitch` accepts
  `splitDistance` in pixels as an alias for `intensity`.

### Live playback

For live playback, `await glass.play()` or `await glass.start()` runs from
the beginning. Reduced motion skips to the end. Call `glass.stop()` before
switching to manual seeking. It settles the playback promise and leaves the
current frame visible. Call `glass.destroy()` to remove the canvas.

The 12 composite transitions in `@whykusanagi/corrupted-theme/transitions`
scale their phases to `play({ duration }, onComplete)`. Stopping cancels
completion. Reduced motion skips the scene and still releases the next
timeline entry. Pass scene options through the third argument to `add`.

```js
import { CorruptedTimeline } from '@whykusanagi/corrupted-theme/corrupted-timeline';
import { CombatShatter, WaveDecode } from '@whykusanagi/corrupted-theme/transitions';

const timeline = new CorruptedTimeline()
  .add(new CombatShatter(stage), 0, { options: { duration: 2200, terminalMix: 0.65 } })
  .add(new WaveDecode(stage), '+=100', { options: { text: 'SYSTEM ONLINE' } });
timeline.play();
```

## Canvas components: drive them off a frame clock

`seekAnimations` only reaches CSS animations. Canvas components need a clock of
their own, and the ones that support deterministic export take one:

| Call | Component | Notes |
|---|---|---|
| `renderFrame(frameIdx, fps)` | `BinaryParticles`, `StreamTicker` | paints exactly the frame at that index |
| `renderAt(clock)` | `CorruptedFlares` | paints the frame the clock is sitting on, so a scrubbed preview and a captured frame agree |
| `CorruptedFlares.drawAt(ctx, name, clock, opts)` | `CorruptedFlares` | frame-locked single mark, composited into a context you own. Clear the layer before redrawing a frame |
| `toPNG({ scale })` | `CorruptedFlares` | repaints at the target resolution and resolves to a `Blob`, alpha preserved. Vector-crisp at any export size, and it does not disturb the live canvas |

For an overlay pass, construct with `plate: false` so the board is transparent
between marks and composites straight over your footage:

```js
import { createFrameClock } from '@whykusanagi/corrupted-theme/canvas-seek';
import { CorruptedFlares } from '@whykusanagi/corrupted-theme/corrupted-flares';

const clock = createFrameClock({ fps: 30, seed: 42 });
const flares = new CorruptedFlares(stage, { seed: 42, plate: false });

window.renderFrame = (i) => {
  clock.seek(i);
  flares.renderAt(clock);          // whole board
  // …or place individual marks yourself:
  ctx.save();
  ctx.translate(x, y);
  CorruptedFlares.drawAt(ctx, 'glitchStar', clock, { size: 80, ramp: true });
  ctx.restore();
};
```

Note that a board created with a finite `loops` count settles and stops. For a
capture longer than `loops × loopMs` either raise `loops`, or pass
`loops: Infinity` if you want it corrupting for the whole take.

## Abyss effects

[Try the effects](../examples/abyss-effects.html) or import the module from version 0.5.0 or later. The renderer uses Canvas 2D and needs no external textures, WebGL or playback loop.

```js
import { createAbyssEffect } from '@whykusanagi/corrupted-theme/abyss-effects';
import { createFrameClock } from '@whykusanagi/corrupted-theme/canvas-seek';

const clock = createFrameClock({ fps: 60 });
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const source = document.querySelector('img');
await source.decode();
const fx = createAbyssEffect('vaporize', { source, seed: 17, size: 240 });

function frame(index) {
  clock.seek(index);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height * 0.65);
  fx.draw(ctx, clock.time);
  ctx.restore();
}
frame(22);
```

Prepare once per sprite. Use a decoded same-origin or CORS-readable image, bitmap or canvas. The renderer snapshots its alpha and color at up to 768 pixels on the longest edge. A shared noise field determines when each pixel burns and when its particles lift off. Draw the effect in place of the sprite during its exit. Omitting `source` draws the swarm alone.

| Name | Placement |
| --- | --- |
| `vaporize` | Center on the sprite. Leave at least one extra sprite height above for the plume. |
| `sigil`, `crossfall` | Center on the ring or group. Falling crosses enter from above. |
| `eclipse` | Center on the sun. Allow extra space on both sides for the flock. |
| `lance` | Rotate the context around the midpoint. The bolt travels left to right. |
| `feathers`, `petals`, `shards` | Center on the scatter field. Fragments rise through the frame. |

`ABYSS_EFFECTS` lists all names. The default `size` is 256 user units and the default `seed` is 0. Size controls the longest sprite edge or nominal span of the effect. Particles can travel beyond it. Each call paints over existing content and restores the drawing state. The caller owns clearing, compositing and playback. Times outside `[0, fx.duration)` draw nothing. For reduced motion, show a single frame or skip the exit and remove the sprite immediately.

## Recipe

An external tool (Playwright or Puppeteer, never a package dependency)
drives the capture. The page exposes a `renderFrame(i)` hook. The harness
screenshots after each call and pipes the frames to FFmpeg.

**Page side:**

```html
<div id="stage"><!-- your component markup --></div>
<script type="module">
  import { seekAnimations } from 'https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/time-utils.js';
  import { seededRandom } from 'https://cdn.whykusanagi.xyz/corrupted-theme/@latest/src/core/random-utils.js';

  const FPS = 60;
  const stage = document.getElementById('stage');

  // Wait for web fonts before any capture. Otherwise early frames render in a
  // fallback font on some runs, and the text becomes non-deterministic.
  await document.fonts.ready;

  window.renderFrame = (i) => {
    seekAnimations(stage, i / FPS);          // freeze CSS animations at frame time
    const rng = seededRandom(i);             // deterministic randomness for JS-driven content
    // components with a renderFrame(frameIdx, fps) mode: call it here
  };
</script>
```

**Harness side (Playwright, external):**

```js
for (let i = 0; i < totalFrames; i++) {
  await page.evaluate((n) => window.renderFrame(n), i);
  await page.screenshot({ path: `frames/${String(i).padStart(6, '0')}.png` });
}
// ffmpeg -framerate 60 -i frames/%06d.png -c:v libx264 -pix_fmt yuv420p out.mp4
```

## Notes

- Check the component signature. `seekAnimations` uses seconds, while the
  animation blocks and Abyss renderers above take milliseconds.
- Call `resumeAnimations(root)` from `time-utils` to restore the original
  inline delays and playback states after CSS capture.
- This pattern pairs well with a Playwright static-server + screenshot-with-retry
  harness for frame capture.
