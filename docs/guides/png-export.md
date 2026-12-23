# Export a PNG

Use an existing canvas when you want the exact pixels on screen. For a share card with its own layout, draw a new canvas at the desired output size. Both approaches use the same download helper.

## Save an existing canvas

Add the preview, a button and a place to report the result.

```html
<canvas id="preview" width="320" height="96" aria-label="24 stations online"></canvas>
<button type="button" class="btn" id="save">Save PNG</button>
<p id="result" role="status"></p>
```

Run the module after the markup exists. The canvas has its own background because a CSS background on the page would disappear from the downloaded image.

```js
import '@whykusanagi/corrupted-theme';
import { exportElementAsPng } from '@whykusanagi/corrupted-theme/png-export';

const preview = document.querySelector('#preview');
const button = document.querySelector('#save');
const result = document.querySelector('#result');

function paint(canvas, scale, backgroundColor) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.scale(scale, scale);
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, 320, 96);
  ctx.fillStyle = '#00ffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('24 stations online', 24, 56);
}

paint(preview, 1, '#12121a');

button.addEventListener('click', async () => {
  button.disabled = true;
  result.textContent = 'Preparing image…';
  try {
    await exportElementAsPng(preview, {
      filename: 'stations.png',
      scale: 1,
      renderer: canvas => canvas
    });
    result.textContent = 'Download requested.';
  } catch (error) {
    result.textContent = 'Could not export the image. Try a smaller size.';
    console.error(error);
  } finally {
    button.disabled = false;
  }
});
```

Open `stations.png`. It should measure 320 × 96 pixels, even if CSS scales the preview. Resolving the promise means the browser received the download request. The browser still controls where the file goes.

## Draw a sharper share card

Replace the `await exportElementAsPng(...)` call above with this one. Keep the preview small and redraw the text at double resolution for the file.

```js
await exportElementAsPng(preview, {
  filename: 'stations-2x.png',
  scale: 2,
  backgroundColor: '#12121a',
  renderer: (source, { scale, backgroundColor }) => {
    const canvas = document.createElement('canvas');
    canvas.width = source.width * scale;
    canvas.height = source.height * scale;
    paint(canvas, scale, backgroundColor);
    return canvas;
  }
});
```

The new file measures 640 × 192 pixels. The callback controls the background and final dimensions. Returning the original canvas with a larger `scale` would keep its original pixels.

For a variable-height layout, compare the [signal card](../../examples/components/png-export.html) with its [drawing function](../../examples/components/png-card.js). It measures the heading and badges before painting. That function is specific to the card's markup.

## Diagnose an export failure

| Symptom | What to check |
| --- | --- |
| The file has a transparent background | Paint the background before the text or chart. |
| The browser rejects encoding | Confirm every image drawn onto the canvas is same-origin or loaded with the appropriate CORS permission. |
| A large export fails | Check the scaled dimensions before allocating. A 2× scale uses four times the pixels. Browser limits can be lower than the [helper limits](../COMPONENTS_REFERENCE.md#pngexport). |
| A click starts two downloads | Bind one handler and disable the button while exporting. Calls run independently. |
| The build cannot resolve `html2canvas` | Check the [optional peer setup](../platforms/NPM_PACKAGE.md#optional-dom-capture). |

Passing a trusted renderer avoids loading a DOM capture library at runtime. If you previously exported arbitrary HTML without a renderer, follow the [0.4.1 migration steps](../releases/0.4.1.md).
