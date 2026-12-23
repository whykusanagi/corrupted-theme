# Animate a title once

Give a report a short opening effect. Keep a stable heading for screen readers and show the final title immediately if JavaScript is unavailable or the reader prefers reduced motion.

## Keep the title readable

Use a separate span for the changing letters. Keep the heading label and the visible final text in sync.

```html
<h1 aria-label="Night shift report">
  <span id="title-effect" aria-hidden="true">Night shift report</span>
</h1>
```

## Respect reduced motion

In 0.4.1, `CorruptedText` and `ScrollDecode` show readable text when reduced motion is enabled, including during playback. This explicit wrapper also works on older releases.

Run this module after the heading exists. The constructor starts the effect. Waiting for the page to finish parsing avoids starting a second instance during automatic initialization.

```js
import '@whykusanagi/corrupted-theme';
import { CorruptedText } from '@whykusanagi/corrupted-theme/corrupted-text';

const title = document.querySelector('#title-effect');
const original = title.textContent;
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let effect;

function restoreTitle() {
  effect?.destroy();
  effect = undefined;
  title.textContent = original;
  title.classList.remove('corrupted-multilang');
}

function playTitle() {
  if (motion.matches) return;
  effect = new CorruptedText(title, {
    loop: false,
    finalText: original
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', playTitle, { once: true });
} else {
  playTitle();
}
motion.addEventListener('change', restoreTitle);

function disposeTitle() {
  document.removeEventListener('DOMContentLoaded', playTitle);
  motion.removeEventListener('change', restoreTitle);
  restoreTitle();
}
```

**Check the result.** Reload with reduced motion enabled. The title should remain readable throughout. Disable the preference and reload to see a single cycle. Turning reduced motion on during playback restores the title immediately.

## Clean up a changing page

Call `disposeTitle()` when your route unmounts. Stopping a timer alone can leave a partially scrambled title on screen. Restoring the original text gives the next view a known starting point.

Avoid adding `corrupted-multilang` in this example's HTML. That class opts the element into automatic initialization. Use either automatic setup or a constructor for a given element.

## Choose a longer effect

For multilingual variants see [character corruption](../CHARACTER_LEVEL_CORRUPTION.md). Keep `nsfw: false` for phrase effects on general-audience pages. For older integrations, `nsfw` replaces `includeLewd` on particles and `lewdMode` on animation blocks. The [phrase catalog](../CORRUPTION_PHRASES.md) includes optional adult material.

For continuous playback, try the [stream overlays](../../examples/stream-overlays.html). For offline production, follow the [video rendering guide](../RENDER_TO_VIDEO.md).
