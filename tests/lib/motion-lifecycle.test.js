import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CorruptedTimeline } from '../../src/lib/corrupted-timeline.js';
import {
  CharacterFlowParticles, ImageGallerySlideshow, playParallel, playSequence, playStaggered,
} from '../../src/lib/animation-blocks.js';

for (const resumeAfter of [10, 100]) {
  test('timeline retains a running duration across a ' + resumeAfter + 'ms pause', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const events = [];
    const timeline = new CorruptedTimeline({ onComplete: () => events.push('complete') })
      .add({ start() { events.push('start'); }, stop() {} }, 0, { duration: 50 })
      .add(() => events.push('next'))
      .play();
    t.mock.timers.tick(1);
    timeline.pause();
    t.mock.timers.tick(resumeAfter);
    assert.deepEqual(events, ['start']);
    timeline.play();
    t.mock.timers.tick(100);
    t.mock.timers.tick(1);
    assert.deepEqual(events, ['start', 'next', 'complete']);
    timeline.destroy();
  });
}

test('stopping during a pause cancels in-flight duration timers', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const timeline = new CorruptedTimeline({ onComplete: () => assert.fail('stale completion') })
    .add({ start() {}, stop() {} }, 0, { duration: 50 })
    .play();
  t.mock.timers.tick(1);
  timeline.pause();
  timeline.stop();
  t.mock.timers.tick(100);
  assert.equal(timeline._durations.pendingCount, 0);
  timeline.destroy();
});

for (const run of [playParallel, playSequence, playStaggered]) {
  test(run.name + ' composes play-only blocks and start-only adapters', async () => {
    const events = [];
    const gallery = new ImageGallerySlideshow(null, { images: [] });
    await run([gallery, {
      start() { events.push('start'); },
      destroy() { events.push('destroy'); },
    }], 0);
    assert.deepEqual(events, ['start', 'destroy']);
  });

  test(run.name + ' propagates failures and cleans up once', async () => {
    let destroyed = 0;
    const block = {
      async play() { throw new Error('failed to draw'); },
      destroy() { destroyed++; },
    };
    await assert.rejects(run([block], 0), /failed to draw/);
    assert.equal(destroyed, 1);
  });
}

test('character flow holds a glyph glitch for 100 ms while the glyph moves', t => {
  const flow = new CharacterFlowParticles({});
  flow.canvas = { width: 320, height: 180 };
  const positions = [];
  flow.ctx = {
    save() {}, restore() {}, clearRect() {}, fillText() {}, rotate() {},
    translate(x) { positions.push(x); },
  };
  const glyph = { x: 5, y: 0, age: 0, opacity: 1, size: 16, color: 'white', content: 'X' };
  flow.particles = [glyph];
  const random = t.mock.method(Math, 'random', () => 0.5);
  flow.render();
  const samples = random.mock.callCount();
  assert.ok(samples > 0);
  glyph.x += 2;
  glyph.age = 0.099;
  flow.render();
  assert.deepEqual(positions, [5, 7]);
  assert.equal(random.mock.callCount(), samples);
  glyph.age = 0.1;
  flow.render();
  assert.equal(random.mock.callCount(), samples * 2);
});
