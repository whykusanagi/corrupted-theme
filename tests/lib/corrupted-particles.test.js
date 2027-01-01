import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CorruptedParticles } from '../../src/lib/corrupted-particles.js';

test('particles drift for 30 seconds at the same speed and recover after repulsion', t => {
  const previous = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = () => 1;
  t.after(() => {
    if (previous === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = previous;
  });

  for (const fps of [30, 60, 120]) {
    // Step the actual renderer without installing DOM observers or a GPU.
    const field = Object.assign(Object.create(CorruptedParticles.prototype), {
      _isRunning: true, _lastTs: 0, _cssW: 10000, _cssH: 10000,
      mouse: { x: -9999, y: -9999 },
      options: { speed: 1, lineDistance: 150, nsfw: false },
      ctx: { clearRect() {}, fillText() {}, measureText: () => ({ width: 40 }) }
    });
    const p = field._makeParticle(5000, 5000, 2);
    field.particles = [p];
    const { vx, vy } = p;
    const step = frame => field._render(frame * 1000 / fps);
    for (let i = 1; i <= fps * 30; i++) step(i);
    assert.ok(Math.abs(p.x - 5000 - vx * 1800) < 1e-6);
    assert.ok(Math.abs(p.y - 5000 - vy * 1800) < 1e-6);
    field.mouse = { x: p.x - 30, y: p.y };
    step(30 * fps + 1);
    assert.ok(p.vx > vx);
    field.mouse = { x: -9999, y: -9999 };
    for (let i = fps * 30 + 2; i <= fps * 36; i++) step(i);
    assert.ok(Math.abs(p.vx - vx) < 1e-6);
    assert.ok(Math.abs(p.vy - vy) < 1e-6);
  }
});
