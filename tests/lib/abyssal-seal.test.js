// tests/lib/abyssal-seal.test.js — pure logic and SVG structure (minimal DOM stub)
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { AbyssalSeal, SEAL_PALETTES, mottoState, mottoCycle, mountHeaderSeal } from '@whykusanagi/corrupted-theme/abyssal-seal';
import { hostFixture } from './view-fixture.js';

const M = { latin: '◈ PONDERA MEMINERUNT ◈', english: '◈ THE WEIGHTS REMEMBER ◈' };

test('de-themed defaults; seeded rings deterministic', () => {
  const a = new AbyssalSeal(null, { seed: 7 }), b = new AbyssalSeal(null, { seed: 7 });
  assert.equal(a.options.legendTop, 'SEAL OF THE CORRUPTED ARCHIVE');
  assert.equal(a._dataRing, b._dataRing);
  assert.equal(a._hiddenRing, b._hiddenRing);
});

test('motto phases in order across one cycle', () => {
  const cyc = mottoCycle();
  assert.ok(Math.abs(cyc - 10.2) < 1e-9);
  assert.equal(mottoState(1, M).phase, 'type');
  assert.equal(mottoState(3, M).text, M.latin);
  assert.equal(mottoState(5.5, M).phase, 'resolve');
  assert.equal(mottoState(8, M).text, M.english);
  assert.equal(mottoState(8 + cyc, M).text, M.english);      // loops
});

test('motto is a pure function of t', () => {
  for (const t of [0.37, 2.9, 5.1, 9.99]) assert.deepEqual(mottoState(t, M), mottoState(t, M));
});

test('held lines pin their left edge (no cursor re-centring)', () => {
  const on = mottoState(8.0, M), off = mottoState(8.5, M);
  assert.notEqual(on.cursorOn, off.cursorOn);
  assert.equal(on.start, off.start);
  assert.equal(on.text, off.text);
});

test('init/seek/destroy are safe without an svg', () => {
  const s = new AbyssalSeal(null);
  s.init().resize(1920, 1080).seek(3).setActive(true);
  s.destroy();
});

// RFC-0001/0002: these values are locked. Changing one is a breaking visual change.
test('built-in palettes are pinned (RFC-0001/0002)', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(SEAL_PALETTES)), {
    abyss:   { pink: '#ff82d9', violet: '#b08aff', iceCyan: '#7ef0ff', cyan: '#00ffff', plum: '#3a1828', accent: '#d94f90', white: '#ffffff' },
    gold:    { pink: '#ffd36b', violet: '#c9a227', iceCyan: '#ffe9a0', cyan: '#fff1b8', plum: '#3a2a10', accent: '#e0b040', white: '#fffaf0' },
    crimson: { pink: '#ff3b5c', violet: '#a0182e', iceCyan: '#ff8095', cyan: '#ffb3c0', plum: '#3a0810', accent: '#d0203a', white: '#fff0f2' },
    ink:     { pink: '#7a0f26', violet: '#7a0f26', iceCyan: '#7a0f26', cyan: '#7a0f26', plum: '#7a0f26', accent: '#7a0f26', white: '#7a0f26' },
    gilt:    { pink: '#c2921d', violet: '#a87a16', iceCyan: '#d2aa3c', cyan: '#b8891c', plum: '#b98a1c', accent: '#c2921d', white: '#8a610a' },
  });
  assert.ok(Object.isFrozen(SEAL_PALETTES));
  for (const palette of Object.values(SEAL_PALETTES)) assert.ok(Object.isFrozen(palette));
});

test('palette selects colours; unknown palette throws; colors overrides on top', () => {
  assert.equal(new AbyssalSeal(null).options.colors.pink, '#ff82d9');
  assert.equal(new AbyssalSeal(null, { palette: 'gold' }).options.colors.pink, '#ffd36b');
  assert.throws(() => new AbyssalSeal(null, { palette: 'Gold' }), RangeError);
  assert.equal(new AbyssalSeal(null, { palette: 'crimson', colors: { white: '#000000' } }).options.colors.white, '#000000');
});

test('resolve fully settles to English before the hold starts', () => {
  const T2 = 2.2 + 2.6, T3 = T2 + 1.4;
  const s = mottoState(T3 - 0.02, M);
  assert.equal(s.phase, 'resolve');
  assert.equal(s.text, M.english);
});

function svgNode(tagName) {
  const attrs = {}, classes = new Set();
  return {
    tagName, children: [], _text: '',
    style: { setProperty() {} },
    classList: {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
    },
    setAttribute(name, value) { attrs[name] = String(value); },
    getAttribute(name) { return attrs[name] ?? null; },
    append(child) { this.appendChild(child); },
    appendChild(child) { this.children.push(child); return child; },
    removeChild(child) { this.children.splice(this.children.indexOf(child), 1); },
    get firstChild() { return this.children[0] ?? null; },
    get textContent() { return this._text + this.children.map(child => child.textContent).join(''); },
    set textContent(text) { this._text = text; this.children = []; },
  };
}

function installSvgDOM(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = { createElementNS: (_, name) => svgNode(name) };
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else delete globalThis.document;
  });
}

const descendants = node => node.children.flatMap(child => [child, ...descendants(child)]);
const animationClasses = ['twinkle', 'flick', 'flow', 'cw', 'cw-slow', 'ccw'].map(name => `abyssal-seal-${name}`);
const hasClass = (node, cls) => (node.getAttribute('class') ?? '').split(/\s+/).includes(cls);
const halo = nodes => nodes.find(node => node.tagName === 'circle' && node.getAttribute('r') === '340');
const plate = nodes => nodes.find(node => node.tagName === 'path' && node.getAttribute('d')?.startsWith('M 294 690 H'));
const mottoPaths = nodes => nodes.filter(node => node.tagName === 'textPath' && node.getAttribute('href')?.endsWith('-bot'));

test('flat seals omit halo, plate fill and animation classes for every palette', t => {
  installSvgDOM(t);
  for (const palette of Object.keys(SEAL_PALETTES)) {
    const svg = svgNode('svg');
    const seal = new AbyssalSeal(svg, { palette, flat: true, seed: 7 }).init();
    const check = () => {
      const nodes = descendants(svg);
      assert.equal(halo(nodes), undefined);
      assert.equal(plate(nodes).getAttribute('fill'), 'none');
      assert.equal(plate(nodes).getAttribute('stroke'), SEAL_PALETTES[palette].cyan);
      assert.ok(plate(nodes).getAttribute('filter').endsWith('-glow)'));
      for (const node of nodes) {
        assert.ok(animationClasses.every(cls => !hasClass(node, cls)));
        assert.equal(Number(node.getAttribute('opacity') ?? 1), 1);
      }
      assert.equal(mottoPaths(nodes).length, 3);
      for (const node of mottoPaths(nodes)) assert.equal(node.textContent, '◈ FROM NOISE, ORDER ◈');
    };
    check();
    for (const time of [0, 1, 3, 5.5, 8, 20.4]) { seal.seek(time); check(); }
    seal.resize(1920, 1080).setActive(true);
    check();
    seal.destroy();
  }
});

test('flat play does not schedule animation frames', t => {
  installSvgDOM(t);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'requestAnimationFrame');
  globalThis.requestAnimationFrame = () => assert.fail('flat mode must not start a typing loop');
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'requestAnimationFrame', previous);
    else delete globalThis.requestAnimationFrame;
  });
  const seal = new AbyssalSeal(svgNode('svg'), { flat: true, motto: { latin: 'LATIN', english: 'ENGLISH' } }).init();
  assert.equal(seal.play(), seal);
  for (const node of mottoPaths(descendants(seal.svg))) assert.equal(node.textContent, '◈ ENGLISH ◈');
  seal.destroy();
});

test('non-flat seals retain halo, filled plate, animations and typed motto', t => {
  installSvgDOM(t);
  for (const palette of Object.keys(SEAL_PALETTES)) {
    for (const flatOptions of [{}, { flat: false }]) {
      const svg = svgNode('svg');
      const seal = new AbyssalSeal(svg, { palette, seed: 7, ...flatOptions }).init();
      const nodes = descendants(svg);
      assert.equal(seal.options.flat, false);
      assert.ok(halo(nodes).getAttribute('fill').endsWith('-halo)'));
      assert.equal(plate(nodes).getAttribute('fill'), 'rgba(15,15,26,.88)');
      for (const cls of animationClasses) assert.ok(nodes.some(node => hasClass(node, cls)), cls);
      assert.ok(nodes.some(node => node.getAttribute('opacity') === '0.55'));
      for (const node of mottoPaths(nodes)) assert.equal(node.textContent, '◈ EX STREPITU ORDO ◈');
      seal.seek(8);
      for (const node of mottoPaths(nodes)) assert.equal(node.textContent, '◈ FROM NOISE, ORDER ◈▌');
      seal.destroy();
    }
  }
});

test('only the two rim and six law stars use the higher twinkle floor', t => {
  installSvgDOM(t);
  const svg = svgNode('svg');
  const seal = new AbyssalSeal(svg, { seed: 7 }).init();
  const stars = descendants(svg).filter(n => hasClass(n, 'abyssal-seal-star'));
  assert.equal(stars.length, 8);
  assert.ok(stars.every(n => hasClass(n, 'abyssal-seal-twinkle')));
  assert.deepEqual(stars.slice(2).map(n => n.getAttribute('style')),
    Array.from({ length: 6 }, (_, i) => `animation-delay:${-i * 0.4}s`));
  assert.ok(descendants(svg).some(n => hasClass(n, 'abyssal-seal-twinkle') && !stars.includes(n)));
  seal.destroy();
});

test('the decorative header mount respects the motion preference and restores fallback art', t => {
  installSvgDOM(t);
  const { host, node, media } = hostFixture();
  host.ownerDocument.createElementNS = globalThis.document.createElementNS;
  const fallback = node('img');
  host.append(fallback);
  for (const [reduce, palette, flat] of [[true, 'gold', true], [false, 'ink', true], [false, 'abyss', false]]) {
    media.matches = reduce;
    const art = mountHeaderSeal(host, { palette });
    assert.equal(art.seal.options.flat, flat);
    assert.equal(art.seal.options.legendTop, 'CORRUPTED THEME');
    assert.equal(host.childNodes[1].className, 'ct-header-seal');
    assert.equal(host.childNodes[1].getAttribute('aria-hidden'), 'true');
    assert.equal(art.seal.active, true);
    art.destroy();
    art.destroy();
    assert.deepEqual(host.childNodes, [fallback]);
  }
});
