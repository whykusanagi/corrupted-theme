// Shared transparent surface and light primitives for the seekable blocks.
import { seededRandom } from '../core/random-utils.js';

const { PI, exp, min, max } = Math;
const TAU = PI * 2;
const WHITE = '#ffffff', ROSE = '#d94f90', VIOLET = '#8b5cf6';
const clamp = n => max(0, min(1, n));
const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
const bell = n => exp(-n * n);
const fract = n => n - Math.floor(n);
const fade = t => smooth(t * 8) * smooth((1 - t) * 4);

function glow(ctx, x, y, r, color, opacity) {
  if (r <= 0 || opacity <= 0) return;
  const alpha = ctx.globalAlpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  ctx.globalAlpha *= opacity;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.globalAlpha = alpha;
}

function stroke(ctx, path, color, width, opacity = 1) {
  const alpha = ctx.globalAlpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.globalAlpha *= opacity;
  ctx.stroke(path);
  ctx.globalAlpha = alpha;
}

function filament(ctx, path, color, width) {
  stroke(ctx, path, color, width * 8, .055);
  stroke(ctx, path, color, width * 3, .23);
  stroke(ctx, path, color, width, .96);
  stroke(ctx, path, WHITE, width * .41, .86);
}

function shine(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  glow(ctx, 0, 0, r * .64, color, .42);
  ctx.scale(1, .052);
  glow(ctx, 0, 0, r, color, .84);
  glow(ctx, 0, 0, r * .62, WHITE, .95);
  ctx.scale(.062, 8);
  glow(ctx, 0, 0, r, WHITE, .84);
  ctx.restore();
}

function ring(r, start = 0, end = TAU) {
  const path = new Path2D();
  path.arc(0, 0, r, start, end);
  return path;
}

// All particles are functions of their birth parameters and absolute time.
// One frame request per block replaces the per-particle timers.
export class CanvasBlock {
  constructor(container, options, defaults) {
    this.container = container;
    this.options = { seed: 0, ...defaults, ...options };
    this._loop = defaults.loop && options.duration == null;
    this.duration = this.options.duration;
    if (!Number.isFinite(this.duration) || this.duration <= 0) this.duration = defaults.duration;
    this.element = null;
    this._frame = null;
  }

  _mount() {
    if (this.element) return;
    const host = this.container;
    const canvas = host.ownerDocument.createElement('canvas');
    const fullscreen = host === host.ownerDocument.body;
    canvas.style.cssText = 'inset:0;width:100%;height:100%;pointer-events:none;display:block';
    canvas.style.position = fullscreen ? 'fixed' : 'absolute';
    canvas.style.zIndex = this._layer ?? 100;
    canvas.style.color = this.options.color;
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);
    this.element = canvas;
    this._ctx = canvas.getContext('2d');
    this._color = getComputedStyle(canvas).color;
    this._prepare?.(seededRandom(this.options.seed));
  }

  renderAt(elapsedMs) {
    this._mount();
    const canvas = this.element, ctx = this._ctx;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = min(2, window.devicePixelRatio || 1);
    const width = Math.round(w * dpr), height = Math.round(h * dpr);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return;
    ctx.save();
    try {
      ctx.translate(w / 2, h / 2);
      ctx.lineCap = ctx.lineJoin = 'round';
      this._draw(ctx, clamp(elapsedMs / this.duration), w, h, this._loop ? elapsedMs : min(elapsedMs, this.duration));
    } finally {
      ctx.restore();
    }
  }

  start() {
    this.stop();
    if (!this.container || typeof document === 'undefined') return Promise.resolve();
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (reduced?.matches) {
      this.renderAt(this.duration);
      return Promise.resolve();
    }
    this.renderAt(0);
    const start = performance.now();
    return new Promise((resolve, reject) => {
      this._resolve = resolve;
      const tick = now => {
        const ms = reduced?.matches ? this.duration : max(0, now - start);
        try {
          this.renderAt(ms);
        } catch (error) {
          this._resolve = null;
          this._frame = null;
          reject(error);
          return;
        }
        if (!reduced?.matches && (this._loop || ms < this.duration)) this._frame = requestAnimationFrame(tick);
        else this.stop();
      };
      this._frame = requestAnimationFrame(tick);
      // Legacy ambient effects resolve on mount and keep playing until stopped.
      if (this._loop) {
        this._resolve = null;
        resolve();
      }
    });
  }

  play() { return this.start(); }

  stop() {
    if (this._frame !== null) cancelAnimationFrame(this._frame);
    this._frame = null;
    this._resolve?.();
    this._resolve = null;
  }

  destroy() {
    this.stop();
    this.element?.remove();
    this.element = this._ctx = null;
  }
}

export { TAU, WHITE, VIOLET, ROSE, clamp, smooth, bell, fade, fract, glow, stroke, filament, shine, ring };
