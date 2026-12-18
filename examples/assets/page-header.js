import { PageHeader } from '../../src/lib/page-header.js';
import { mountHeaderSeal } from '../../src/lib/abyssal-seal.js';

const form = document.querySelector('#settings');
const preview = document.querySelector('#preview');
const snippet = document.querySelector('#snippet');
const status = document.querySelector('#status');
const formats = document.querySelectorAll('.header-editor [aria-pressed]');
const field = name => form.elements.namedItem(name);
const title = field('title');
const image = field('image');
const params = new URLSearchParams(location.search);
for (const menu of form.querySelectorAll('select')) {
  const value = params.get(menu.name);
  if ([...menu.options].some(option => option.value === value)) menu.value = value;
}

const header = new PageHeader(preview, { title: title.value }).init();
const json = value => JSON.stringify(value, null, 2).replaceAll('<', '\\u003c');
const instructions = document.querySelector('#instructions');
let art;
let lastArtwork;

function render() {
  status.textContent = '';
  const { artwork, motion, palette, image: path, alt, ...text } = Object.fromEntries(new FormData(form));
  const seal = artwork === 'seal';
  const picture = artwork === 'image';
  document.querySelector('#seal-options').hidden = !seal;
  document.querySelector('#image-options').hidden = !picture;
  title.setCustomValidity(title.value.trim() ? '' : 'Enter a heading.');
  image.setCustomValidity('');
  if (picture) {
    try {
      const url = new URL(path, document.baseURI);
      if (!path.trim() || !/^https?:$/.test(url.protocol) || url.origin !== location.origin || url.username || url.password) {
        image.setCustomValidity('Choose an image path on this site.');
      }
    } catch { image.setCustomValidity('Enter a valid image path.'); }
  }
  if (!form.checkValidity()) {
    status.textContent = title.validationMessage || image.validationMessage;
    return;
  }
  const options = { ...text, artwork: seal || picture ? 'custom' : artwork === 'orbit' };
  const settings = motion === 'auto' ? { palette } : { palette, flat: motion === 'still' };
  header.setContent(options);
  const key = JSON.stringify([artwork, settings, path, alt]);
  if (key !== lastArtwork) {
    art?.destroy();
    art = null;
    header.visual.replaceChildren();
    if (seal) art = mountHeaderSeal(header.visual, settings);
    if (picture) {
      const img = new Image();
      img.alt = alt;
      img.src = path;
      img.onerror = () => {
        if (header.visual.contains(img)) status.textContent = 'Image unavailable. Check the path on this site.';
      };
      header.visual.append(img);
    }
    lastArtwork = key;
  }
  if (formats[0].getAttribute('aria-pressed') === 'true') {
    const root = preview.firstElementChild;
    const lines = [...root.querySelector('.ct-header-copy').firstElementChild.children].map(el => '    ' + el.outerHTML);
    const html = ['<link rel="stylesheet" href="./src/css/theme.css">'];
    if (seal) html.push('<link rel="stylesheet" href="./src/css/abyssal-seal.css">');
    html.push('<header class="' + root.className + '">', '  <div class="ct-header-content">');
    if (seal || picture) {
      html.push('    <div class="ct-header-copy">', ...lines.map(line => '  ' + line), '    </div>',
        '    <div id="intro-art" class="ct-header-visual">' + (picture ? header.visual.firstElementChild.outerHTML : '') + '</div>');
    } else html.push(...lines);
    html.push('  </div>', '</header>');
    if (seal) html.push('<script type="module">',
      "  import { mountHeaderSeal } from './src/lib/abyssal-seal.js';",
      "  const art = mountHeaderSeal(document.querySelector('#intro-art'), " + JSON.stringify(settings) + ');',
      '</script>');
    snippet.textContent = html.join('\n');
    instructions.textContent = 'Serve this page beside the package’s src directory. Keep its subdirectories together.' +
      (seal ? ' The seal uses the included module script and its own stylesheet.' : '');
  } else {
    const imports = ["import '@whykusanagi/corrupted-theme';",
      "import { PageHeader } from '@whykusanagi/corrupted-theme/page-header';"];
    if (seal) imports.push("import '@whykusanagi/corrupted-theme/abyssal-seal-css';",
      "import { mountHeaderSeal } from '@whykusanagi/corrupted-theme/abyssal-seal';");
    const module = [...imports, '', "const host = document.querySelector('#intro');",
      'const header = new PageHeader(host, ' + json(options) + ').init();'];
    if (seal) module.push('const art = mountHeaderSeal(header.visual, ' + json(settings) + ');');
    if (picture) module.push('const image = new Image();', 'image.alt = ' + json(alt) + ';',
      'image.src = ' + json(path) + ';', 'header.visual.append(image);');
    module.push('', '// On teardown', ...(seal ? ['// art.destroy();'] : []), '// header.destroy();');
    snippet.textContent = module.join('\n');
    instructions.textContent = 'Use a bundler that imports CSS and start with <header id="intro"></header>.';
  }
  if (picture) instructions.textContent += ' The sample uses the package’s examples/assets directory. Replace the path with your own artwork.';
}
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', render);
form.addEventListener('reset', () => requestAnimationFrame(render));
for (const button of formats) button.addEventListener('click', () => {
  for (const item of formats) item.setAttribute('aria-pressed', String(item === button));
  render();
});
document.querySelector('#copy').addEventListener('click', async () => {
  if (!form.reportValidity()) return;
  try {
    await navigator.clipboard.writeText(snippet.textContent);
    status.textContent = 'Copied to clipboard.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(snippet);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Code selected. Use your device’s copy command.';
  }
});
render();
