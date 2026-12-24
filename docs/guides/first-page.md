# Build your first page

Make a two-section report with a working accordion. You can serve the files from any static host. Only the setup step uses npm.

## Put the theme next to your page

In a new directory, run the following commands. On Windows you can copy the installed `src` folder in Explorer and rename the copy to `theme`.

```sh
npm install @whykusanagi/corrupted-theme
cp -R node_modules/@whykusanagi/corrupted-theme/src ./theme
```

Check that `theme/css/theme.css` and `theme/lib/components.js` exist. Keep the subfolders together so the stylesheet can load its imports.

## Save the complete example

Create `index.html` alongside the `theme` directory.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Night shift report</title>
  <link rel="stylesheet" href="./theme/css/theme.css">
  <script type="module" src="./theme/lib/components.js"></script>
</head>
<body>
  <main class="container">
    <h1>Night shift report</h1>
    <article class="card">
      <h2>All 24 stations checked in</h2>
      <div class="accordion">
        <div class="accordion-item active">
          <button type="button" class="accordion-header">Coverage</button>
          <div class="accordion-body">North 10 · Central 8 · South 6</div>
        </div>
        <div class="accordion-item">
          <button type="button" class="accordion-header">Next check</button>
          <div class="accordion-body">The next shift starts at 06:00 UTC.</div>
        </div>
      </div>
    </article>
  </main>
</body>
</html>
```

Serve the directory over HTTP. If you have Python 3, run `python3 -m http.server 8000 --bind 127.0.0.1` and visit `http://127.0.0.1:8000/`. Stop the server with Ctrl+C.

**Check the result.** Coverage starts open. Tab to Next check and press Enter to reveal the start time. If the page has styling but the buttons do nothing, check the module request in your browser's Network panel. Opening a local file directly can block module loading.

## Give one card more room

Place this rule after the theme stylesheet in a `<style>` element. The variable applies only inside the report card.

```css
.container > .card {
  --panel-padding: clamp(1rem, 4vw, 2.5rem);
}
```

Resize the window. The card should gain padding as the page widens. For a site-wide change, put the variable on `:root` instead.

## Use the same markup in an app

Keep the `<main>` block. Replace the stylesheet and script tags with the following entry imports.

```js
import '@whykusanagi/corrupted-theme';
import '@whykusanagi/corrupted-theme/components-js';
```

If the accordion arrives after page load, import `initAccordions` from `components-js` and call it once the markup is in place. See [interactive components](../COMPONENTS_REFERENCE.md#interactive-components) for more controls. For your next page, [plot an hourly report](reports.md) or [browse the layout examples](../../examples/layout.html).
