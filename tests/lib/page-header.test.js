import test from 'node:test';
import assert from 'node:assert/strict';
import { PageHeader } from '@whykusanagi/corrupted-theme/page-header';
import { hostFixture } from './view-fixture.js';

test('PageHeader renders text, never HTML, and permits a section heading', () => {
  const { host } = hostFixture();
  const header = new PageHeader(host, {
    kicker: 'Reports', title: 'Traffic', accent: '<b>today</b>', level: 2, description: 'Sample'
  }).init().init();
  assert.equal(host.all('h2').length, 1);
  assert.equal(host.all('h2')[0].textContent, 'Traffic <b>today</b>');
  assert.equal(host.all('b').length, 0);
  assert.equal(host.all('em')[0].textContent, '<b>today</b>');
  assert.equal(host.all('p')[0].className, 'ct-header-description');
  header.setContent({ kicker: '', accent: '', description: '', level: 1 });
  assert.equal(host.all('h1')[0].textContent, 'Traffic');
  assert.equal(host.all('em').length + host.all('p').length, 0);
});

test('PageHeader validates updates before touching content or actions', () => {
  const { host, node } = hostFixture();
  const header = new PageHeader(host, { title: 'Original' }).init();
  const button = node('button');
  header.actions.append(button);
  const initialHeading = host.all('h1')[0];
  for (const invalid of [{ title: '  ' }, { description: 4 }, { accent: null }, { kicker: [] },
    { level: 'script' }, { level: 7 }, { artwork: 'off' }]) {
    assert.throws(() => header.setContent(invalid));
    assert.equal(host.all('h1')[0], initialHeading);
  }
  header.setContent({ accent: 'title', artwork: false });
  assert.equal(host.all('h1')[0].textContent, 'Original title');
  assert.equal(host.all('button')[0], button);
});

test('PageHeader exclusively owns its host and restores the original nodes on teardown', () => {
  const { host, node } = hostFixture();
  const fallback = node('h1');
  host.append(fallback);
  const first = new PageHeader(host, { title: 'One' });
  const second = new PageHeader(host, { title: 'Two' });
  first.init();
  assert.throws(() => second.init(), /already mounted/);
  first.destroy();
  first.destroy();
  assert.equal(first.actions, null);
  assert.deepEqual(host.childNodes, [fallback]);
  second.setContent({ title: 'Ready' }).init();
  assert.equal(host.textContent, 'Ready');
  second.destroy();
  assert.equal(host.childNodes[0], fallback);
});

test('the custom visual slot survives copy edits and transitions to plain or orbit headers', () => {
  const { host, node } = hostFixture();
  const fallback = node('h1');
  host.append(fallback);
  const header = new PageHeader(host, { title: 'Atlas', artwork: 'custom' }).init();
  const art = node('svg');
  const slot = header.visual;
  slot.append(art);
  const root = host.childNodes[0];
  assert.ok(root.classList.contains('ct-header-custom'));
  assert.equal(slot.hidden, false);
  header.setContent({ title: 'Report', artwork: false });
  assert.equal(slot.hidden, true);
  assert.ok(root.classList.contains('ct-header-plain'));
  header.setContent({ artwork: true });
  assert.equal(slot.hidden, true);
  assert.ok(!root.classList.contains('ct-header-plain'));
  header.setContent({ artwork: 'custom' });
  assert.equal(header.visual, slot);
  assert.deepEqual(slot.childNodes, [art]);
  assert.equal(slot.hidden, false);
  header.destroy();
  assert.equal(header.visual, null);
  assert.deepEqual(host.childNodes, [fallback]);
});
