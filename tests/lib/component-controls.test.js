import { test } from 'node:test';
import assert from 'node:assert/strict';
import { closeModal, destroyComponents, initAccordions, openModal } from '@whykusanagi/corrupted-theme/components-js';
import { hostFixture } from './view-fixture.js';

function fixture(t) {
  const { host, node } = hostFixture();
  const doc = host.ownerDocument;
  doc.body = { style: {} };
  doc.defaultView.getComputedStyle = () => ({ visibility: 'visible' });
  doc.querySelectorAll = () => [];
  const previous = globalThis.document;
  globalThis.document = doc;
  t.after(() => {
    destroyComponents();
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  const control = tag => Object.assign(node(tag), { tabIndex: 0, closest: () => null, getClientRects: () => [{}] });
  return { doc, node, control };
}

test('opening a dialog moves focus inside and a footer dismissal restores its opener', t => {
  const { doc, node, control } = fixture(t);
  const modal = node('div'), close = control('button'), cancel = control('button'), opener = node('button');
  let active = false;
  modal.classList = {
    contains: () => active,
    add: () => { active = true; },
    remove: () => { active = false; },
  };
  modal.querySelectorAll = () => [close, cancel];
  opener.isConnected = true;
  opener.focus();
  openModal(modal);
  assert.equal(doc.activeElement, close);
  assert.equal(doc.body.style.overflow, 'hidden');
  openModal(modal);
  cancel.dispatchEvent(new Event('click'));
  assert.equal(active, false);
  assert.equal(doc.activeElement, opener);
  assert.equal(doc.body.style.overflow, '');
  openModal(modal);
  opener.isConnected = false;
  closeModal(modal);
  assert.notEqual(doc.activeElement, opener);
});

test('modal focus skips hidden autofocus and cycles from the overlay in both directions', t => {
  const { doc, node, control } = fixture(t);
  const modal = node('div'), hidden = control('button'), first = control('select'), last = control('textarea');
  hidden.matches = selector => selector === '[autofocus]';
  hidden.getClientRects = () => [];
  modal.querySelectorAll = selector => selector.includes('select') ? [hidden, first, last] : [];
  openModal(modal);
  assert.equal(doc.activeElement, first);
  for (const shiftKey of [true, false]) {
    modal.focus();
    const tab = Object.assign(new Event('keydown', { cancelable: true }), { key: 'Tab', shiftKey });
    modal.dispatchEvent(tab);
    assert.equal(tab.defaultPrevented, true);
    assert.equal(doc.activeElement, shiftKey ? last : first);
  }
  closeModal(modal);
});

test('accordion buttons keep expanded and inert states synchronized through reinitialization', t => {
  const { doc, node } = fixture(t);
  const accordion = node('div');
  const controls = [node('button'), node('button')];
  const bodies = [node('div'), node('div')];
  const items = controls.map((button, i) => {
    const item = node('div');
    let active = i === 0;
    item.classList = { contains: () => active, toggle: (_, value) => { active = value; } };
    item.querySelector = selector => selector === '.accordion-header' ? button : bodies[i];
    button.matches = () => true;
    return item;
  });
  doc.querySelectorAll = selector => selector === '.accordion' ? [accordion] : [];
  accordion.querySelectorAll = selector => selector === '.accordion-item' ? items : bodies;
  const expanded = () => controls.map(button => button.getAttribute('aria-expanded'));
  initAccordions();
  initAccordions();
  assert.deepEqual(expanded(), ['true', 'false']);
  controls[1].dispatchEvent(new Event('click'));
  assert.deepEqual(expanded(), ['false', 'true']);
  assert.deepEqual(bodies.map(body => body.inert), [true, false]);
  destroyComponents();
  assert.deepEqual(bodies.map(body => body.inert), [false, false]);
  initAccordions();
  controls[1].dispatchEvent(new Event('click'));
  assert.deepEqual(expanded(), ['false', 'false']);
});
