import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { CorruptedText } from '../../src/lib/corrupted-text.js';
import { ScrollDecode } from '../../src/lib/scroll-decode.js';

function motion(t, reduced) {
  const listeners = new Set();
  const query = {
    matches: reduced,
    addEventListener(type, fn) { listeners.add(fn); },
    removeEventListener(type, fn) { listeners.delete(fn); },
    reduce(value = true) {
      this.matches = value;
      for (const fn of listeners) fn(this);
    },
    listeners,
  };
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  const globals = {
    matchMedia: () => query,
    requestAnimationFrame: fn => setTimeout(fn, 16),
    cancelAnimationFrame: clearTimeout,
    IntersectionObserver: class {
      constructor(callback) { query.enter = (intersectionRatio = 1) => callback([{ isIntersecting: intersectionRatio > 0, intersectionRatio }]); }
      observe() {}
      disconnect() { query.disconnected = true; }
    },
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = globalThis[key];
    globalThis[key] = value;
    t.after(() => {
      if (previous === undefined) delete globalThis[key];
      else globalThis[key] = previous;
    });
  }
  return query;
}

function target(text) {
  return {
    dataset: {},
    classList: { contains: () => false, add() {} },
    writes: [],
    get textContent() { return text; },
    set textContent(value) { this.writes.push(value); text = value; },
  };
}

test('reduced motion keeps existing text nodes intact and schedules no frames or delays', t => {
  const query = motion(t, true);
  const timers = t.mock.method(globalThis, 'setTimeout');
  const frames = t.mock.method(globalThis, 'requestAnimationFrame');
  for (const text of ['', '  Night shift  ', '夜間報告', 'A\u{1f307}B']) {
    const el = target(text);
    const cycle = new CorruptedText(el, { startDelay: 300 });
    cycle.restart();
    cycle.destroy();
    const scroll = new ScrollDecode(el, { charset: 'X' }).start();
    scroll.destroy();
    assert.deepEqual(el.writes, []);
  }
  assert.equal(timers.mock.callCount(), 0);
  assert.equal(frames.mock.callCount(), 0);
  assert.equal(query.listeners.size, 0);
});

test('explicit endpoints and callbacks survive reduced motion', t => {
  motion(t, true);
  const el = target('Signal');
  const cycle = new CorruptedText(el, { loop: false, finalText: 'Ready' });
  assert.equal(el.textContent, 'Ready');
  cycle.settle('Complete');
  assert.equal(el.textContent, 'Complete');
  let completed = 0;
  cycle.corruptToText('終', () => completed++);
  assert.equal(completed, 1);
  assert.equal(el.textContent, '終');
  cycle.destroy();
});

test('changing motion preference ends a delayed, looping or explicit transition', t => {
  const query = motion(t, false);
  const elements = ['Alpha', 'Beta', 'Gamma'].map(target);
  const instances = elements.map((el, i) => new CorruptedText(el, { startDelay: i ? 0 : 100 }));
  let calls = 0;
  instances[2].corruptToText('Done', () => calls++);
  t.mock.timers.tick(32);
  query.reduce();
  assert.deepEqual(elements.map(el => el.textContent), ['Alpha', 'Beta', 'Done']);
  const writes = elements.map(el => el.writes.length);
  t.mock.timers.tick(10000);
  assert.deepEqual(elements.map(el => el.writes.length), writes);
  assert.equal(calls, 1);
  instances.forEach(instance => instance.destroy());
  assert.equal(query.listeners.size, 0);
});

test('changing motion preference cancels active and queued scroll decodes', t => {
  const query = motion(t, false);
  const el = target('ABC');
  const instance = new ScrollDecode(el, { charset: 'X', rearm: true }).start();
  assert.equal(el.textContent, 'XXX');
  query.enter();
  t.mock.timers.tick(250);
  query.reduce();
  assert.equal(el.textContent, 'ABC');
  assert.equal(query.disconnected, true);
  query.enter();
  t.mock.timers.tick(500);
  assert.equal(el.textContent, 'ABC');
  instance.destroy();
  assert.equal(query.listeners.size, 0);
});

test('auto-init reads whitespace-only labels from data and respects later options', t => {
  motion(t, true);
  const el = target('\n  ');
  el.dataset.english = 'Hello World';
  const cycle = new CorruptedText(el);
  assert.equal(el.textContent, 'Hello World');
  cycle.options.loop = false;
  cycle.options.finalText = 'System Online';
  cycle.start();
  assert.equal(el.textContent, 'System Online');
  cycle.destroy();
});

test('ordinary motion still transitions over twenty frames and calls back once', t => {
  const query = motion(t, false);
  const el = target('Example');
  const cycle = new CorruptedText(el, { cycleDelay: 8, startDelay: 200 });
  let calls = 0;
  cycle.corruptToText('Finished', () => calls++);
  for (let i = 0; i < 20; i++) {
    assert.equal(calls, 0);
    t.mock.timers.tick(16);
    t.mock.timers.tick(8);
  }
  assert.equal(el.textContent, 'Finished');
  assert.equal(calls, 1);
  assert.equal(query.listeners.size, 0);
  cycle.destroy();
});

test('scroll decode re-arms on a return to normal motion until stopped', t => {
  const query = motion(t, true);
  const el = target('ABC');
  const instance = new ScrollDecode(el, { charset: 'X' }).start();
  assert.equal(el.textContent, 'ABC');
  query.reduce(false);
  assert.equal(el.textContent, 'XXX');
  query.reduce();
  assert.equal(el.textContent, 'ABC');
  instance.stop();
  query.reduce(false);
  assert.equal(el.textContent, 'ABC');
  assert.equal(query.listeners.size, 0);
});

test('one-shot scroll releases its preference listener on the final tick', t => {
  const query = motion(t, false);
  const el = target('ABC');
  new ScrollDecode(el, { duration: 320, charset: 'X' }).start();
  query.enter();
  t.mock.timers.tick(336);
  assert.equal(el.textContent, 'ABC');
  assert.equal(query.listeners.size, 0);
});

test('a partial intersection below threshold waits and stop restores the label', t => {
  const query = motion(t, false);
  const el = target('ABC');
  const instance = new ScrollDecode(el, { threshold: .8, charset: 'X', duration: 320 }).start();
  query.enter(.3);
  t.mock.timers.tick(500);
  assert.equal(el.textContent, 'XXX');
  instance.stop();
  assert.equal(el.textContent, 'ABC');
  assert.equal(query.listeners.size, 0);
});

test('rearm waits for viewport exit before scrambling an already readable label', t => {
  const query = motion(t, false);
  const el = target('ABC');
  const instance = new ScrollDecode(el, { rearm: true, threshold: .5, duration: 320, charset: 'X' }).start();
  query.enter(.6);
  t.mock.timers.tick(336);
  query.enter(.4);
  assert.equal(el.textContent, 'ABC');
  query.enter(0);
  assert.equal(el.textContent, 'XXX');
  query.enter(.6);
  t.mock.timers.tick(336);
  assert.equal(el.textContent, 'ABC');
  instance.destroy();
});
