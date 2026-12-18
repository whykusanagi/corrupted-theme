import test from 'node:test';
import assert from 'node:assert/strict';
import { initGallery } from '@whykusanagi/corrupted-theme/gallery';
import { hostFixture } from './view-fixture.js';

function galleryFixture(t) {
  const { node, host } = hostFixture();
  const doc = host.ownerDocument;
  const previous = globalThis.document;
  globalThis.document = doc;
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  const items = [];
  const button = node('button');
  button.dataset.filter = 'gear';
  button.matches = selector => selector === '.filter-btn';
  const bar = node('div');
  bar.querySelectorAll = () => [button];
  doc.querySelectorAll = selector => selector === '#controls' ? [bar] : [];
  host.querySelectorAll = selector => items.filter(el => el.matches(selector));
  function add(name, sensitive = false) {
    const item = node('div');
    const image = node('img');
    image.alt = name;
    image.src = name + '.jpg';
    item.dataset.tags = name;
    if (sensitive) item.dataset.warning = 'Click to reveal';
    item.matches = selector => selector === '.gallery-item' || (sensitive && selector === '.nsfw-content');
    item.closest = selector => item.matches(selector) ? item : null;
    item.hasAttribute = key => item.getAttribute(key) !== null;
    item.querySelector = selector => selector === 'img' ? image : null;
    items.push(item);
    return item;
  }
  const init = options => initGallery(host, {
    filterAnimation: false, enableLightbox: false, filterBarSelector: null, ...options
  });
  return { add, button, init };
}

test('gallery only indexes revealed images and refresh binds new cards exactly once', t => {
  const { add, init } = galleryFixture(t);
  const first = add('covered', true);
  const plain = add('public');
  const calls = [];
  const gallery = init({ onNsfwReveal: item => calls.push(item) });
  const visible = () => gallery.getImages().map(row => row.element);
  assert.deepEqual(visible(), [plain]);
  assert.equal(first.getAttribute('aria-label'), 'Click to reveal');
  first.dispatchEvent(new Event('click'));
  assert.deepEqual(visible(), [first, plain]);
  gallery.hideNsfw(first);
  const next = add('more', true);
  gallery.refresh();
  gallery.refresh();
  next.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Enter' }));
  next.dispatchEvent(new Event('click'));
  assert.deepEqual(visible(), [plain, next]);
  assert.deepEqual(calls, [first, next]);
  gallery.destroy();
  first.dispatchEvent(new Event('click'));
  assert.equal(first.classList.contains('revealed'), false);
  assert.equal(first.getAttribute('role'), null);
});

test('reconfiguration releases old filters and restores caller styles on teardown', t => {
  const { add, init, button } = galleryFixture(t);
  const card = add('character');
  card.style.display = 'grid';
  const gear = add('gear');
  const first = init({ filterBarSelector: '#controls' });
  button.dispatchEvent(new Event('click'));
  assert.equal(card.style.display, 'none');
  assert.deepEqual(first.getImages().map(row => row.element), [gear]);
  const second = init();
  button.dispatchEvent(new Event('click'));
  assert.equal(card.style.display, 'grid');
  assert.equal(button.getAttribute('aria-pressed'), null);
  assert.equal(first.getImages().length, 0);
  assert.equal(second.getImages().length, 2);
  second.destroy();
});
