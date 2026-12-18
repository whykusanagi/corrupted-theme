import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ResponsiveNav } from '@whykusanagi/corrupted-theme/responsive-nav';
import { hostFixture } from './view-fixture.js';

function fixture() {
  const { node, media } = hostFixture();
  const nav = node('nav'), button = node('button'), links = node('ul'), link = node('a');
  button.textContent = 'Sections';
  links.append(link);
  const hidden = node('a');
  hidden.getClientRects = () => [];
  link.getClientRects = () => [{}];
  links.querySelectorAll = selector => selector === 'a[href]' ? [hidden, link] : [];
  nav.append(button, links);
  nav.querySelectorAll = selector => selector.includes('button') ? [button] : [links];
  return { nav, button, links, media, link };
}

test('toggle, Escape, resize and teardown preserve caller links and release listeners', () => {
  const { nav, button, links, media, link } = fixture();
  const menu = new ResponsiveNav(nav).init().init();
  assert.equal(links.hidden, true);
  assert.equal(button.getAttribute('aria-controls'), links.id);
  button.dispatchEvent(new Event('click'));
  assert.equal(button.getAttribute('aria-expanded'), 'true');
  nav.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' }));
  assert.equal(links.hidden, true);
  assert.equal(nav.ownerDocument.activeElement, button);
  media.matches = false;
  media.dispatchEvent(new Event('change'));
  assert.equal(nav.ownerDocument.activeElement, link);
  assert.equal(links.hidden, false);
  media.matches = true;
  media.dispatchEvent(new Event('change'));
  assert.equal(nav.ownerDocument.activeElement, button);
  menu.destroy();
  menu.destroy();
  button.dispatchEvent(new Event('click'));
  assert.equal(button.getAttribute('aria-expanded'), null);
  assert.equal(links.childNodes[0], link);
});

test('an internal pointer blur keeps the menu open until focus moves outside', () => {
  const { nav, button, links } = fixture();
  const menu = new ResponsiveNav(nav).init();
  button.dispatchEvent(new Event('click'));
  nav.dispatchEvent(Object.assign(new Event('focusout'), { relatedTarget: null }));
  assert.equal(links.hidden, false);
  nav.dispatchEvent(Object.assign(new Event('focusout'), { relatedTarget: new EventTarget() }));
  assert.equal(links.hidden, true);
  menu.destroy();
});

test('a missing or unlabelled toggle fails before mutation', () => {
  const { nav, button } = fixture();
  button.textContent = '';
  assert.throws(() => new ResponsiveNav(nav), TypeError);
  nav.querySelectorAll = () => [];
  assert.throws(() => new ResponsiveNav(nav), TypeError);
});
