const article = document.querySelector('.reference article');
const embedded = window.frameElement?.matches('.ref-panel iframe');
if (embedded) {
  document.body.classList.add('ref-embedded');
  for (const link of article.querySelectorAll('a:not([href^="#"]):not([target])')) link.target = '_top';
}

const links = document.querySelector('#ref-links');
const topics = [...links.querySelectorAll('a')];
const search = document.querySelector('#ref-query');
const count = search.nextElementSibling;
const source = document.querySelector('#ref-source');
const sourceBase = new URL('.', source.href);
const toggle = document.querySelector('.ref-bar button');
toggle.hidden = false;
const setOpen = open => {
  toggle.setAttribute('aria-expanded', String(open));
  links.parentElement.classList.toggle('ref-open', open);
  if (open) search.focus();
};
toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
links.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link && link.hash === location.hash) showTopic();
});
const normalize = text => text.toLowerCase().replace(/[\W_]+/g, '');
// Some demos cover several components under one guide heading.
const aliases = {
  '#build-your-first-page': 'quickstart getting started static HTML accordion no build',
  '#plot-an-hourly-report': 'TrendChart line chart time series missing data',
  '#build-a-filterable-roster': 'GameGuide character filters',
  '#animate-a-title-once': 'CorruptedText reduced motion',
  '#export-a-png': 'exportElementAsPng canvas download renderer html2canvas',
  '#optional-dom-capture': 'html2canvas optional peer dependency',
  '#game-guides': 'GameGuide presets roster characters equipment gear',
  '#game-palettes': 'createGamePalette rarity grades tiers elements elemental NIKKE Promilia',
  '#using-a-single-component': 'GameCatalog GameProfile TeamBuilder RecipeBook crafting GuideTabs gameInventory',
  '#data-explorer': 'inventory filters columns drawer',
  '#interactive-reports': 'analytics dashboard gallery',
  '#editorial--data-pages': 'article layout',
  '#complete-form-example': 'forms inputs',
};
const index = topics.map(link => [link, normalize(link.textContent + ' ' + (aliases[link.hash] ?? ''))]);
search.parentElement.hidden = false;
search.addEventListener('input', () => {
  const query = normalize(search.value);
  let total = 0;
  for (const [link, terms] of index) {
    link.hidden = !terms.includes(query);
    if (!link.hidden) total++;
  }
  count.textContent = query ? (total === 1 ? '1 topic' : total + ' topics') : '';
  links.scrollTop = 0;
});
search.addEventListener('keydown', event => {
  if (event.key === 'Enter') links.querySelector('a:not([hidden])')?.click();
  if (event.key === 'Escape' && search.value) {
    event.preventDefault();
    search.value = '';
    search.dispatchEvent(new Event('input'));
  }
});

function showTopic() {
  setOpen(false);
  const current = topics.find(a => a.hash === location.hash) || topics[0];
  links.querySelector('[aria-current]')?.removeAttribute('aria-current');
  current.setAttribute('aria-current', 'location');
  source.href = new URL(current.dataset.guide + current.hash, sourceBase).href;
  if (!current.hidden) links.scrollTop = current.offsetTop - links.clientHeight / 3;
  if (location.hash === current.hash) {
    const heading = document.getElementById(current.hash.slice(1));
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'start' });
  }
}
window.addEventListener('hashchange', showTopic);

for (const example of article.querySelectorAll('.ref-example')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Copy';
  button.setAttribute('aria-live', 'polite');
  let reset;
  button.addEventListener('click', async () => {
    const code = example.querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Copied';
    } catch {
      window.getSelection().selectAllChildren(code);
      button.textContent = 'Selected · copy manually';
    }
    clearTimeout(reset);
    reset = setTimeout(() => { button.textContent = 'Copy'; }, 2400);
  });
  example.firstElementChild.append(button);
}
showTopic();
// Firefox can restore the fragment using the outer navbar's height before
// the embedded layout settles. Align it once the iframe finishes loading.
if (embedded && location.hash) window.addEventListener('load', () => requestAnimationFrame(showTopic), { once: true });
