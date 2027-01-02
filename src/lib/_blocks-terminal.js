// Terminal overlays. The screen stays transparent between marks and the
// signal breakup is sampled at discrete times, independent of refresh rate.
import { SFW_PHRASES, NSFW_PHRASES, getRandomPhrase } from '../core/corruption-phrases.js';
import { seededRandom } from '../core/random-utils.js';
import {
  CanvasBlock, TAU, WHITE, ROSE, VIOLET, clamp, smooth, bell, fract, fade,
  stroke, filament, glow, shine, ring,
} from './_canvas-block.js';

const { sin, cos, min, max, floor, abs, PI } = Math;
const CYAN = '#00ffff';
const INK = '#0a0514';

function rect(ctx, x, y, w, h, color, alpha) {
  const a = ctx.globalAlpha;
  ctx.fillStyle = color;
  ctx.globalAlpha *= clamp(alpha);
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = a;
}

function anchor(ctx, position, w, h, dx, dy) {
  const x = max(0, w / 2 - dx), y = max(0, h / 2 - dy);
  ctx.translate(position.endsWith('left') ? -x : position.endsWith('right') ? x : 0,
    position.startsWith('top') ? -y : position.startsWith('bottom') ? y : 0);
}

// Brackets with split registration marks at the four corners.
function brackets(ctx, x, y, len, color) {
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    rect(ctx, sx * x, sy * y, -sx * len, sy, color, .85);
    rect(ctx, sx * x, sy * y, sx, -sy * len, color, .85);
    rect(ctx, sx * (x - len - 4), sy * y, -sx * 2, sy, WHITE, .66);
  }
}

class TerminalText extends CanvasBlock {
  _prepare() {
    this.element.style.fontSize = this.options.fontSize;
    this._size = parseFloat(getComputedStyle(this.element).fontSize);
    this._glyphs = Array.from(this.options.text);
    this.element.removeAttribute('aria-hidden');
    this.element.setAttribute('role', 'img');
    this.element.setAttribute('aria-label', this.options.text);
  }

  _layout(ctx, w, h) {
    const { position, text } = this.options;
    ctx.font = 'bold ' + this._size + 'px "Courier New", monospace';
    ctx.textBaseline = 'middle';
    const width = max(1, ctx.measureText(text).width);
    const scale = min(1, w * .82 / (width + this._size * .6), h * .3 / this._size);
    anchor(ctx, position, w, h, width * scale / 2 + w * .08, h * .2);
    ctx.scale(scale, scale);
    return width;
  }
}

export class TypingTextReveal extends TerminalText {
  constructor(container, options = {}) {
    super(container, options, { text: 'SYSTEM ONLINE', color: WHITE, fontSize: '32px',
      duration: 2000, position: 'center', useCorruption: false });
    if (options.nsfw === undefined && options.lewdMode !== undefined) {
      console.warn('lewdMode is deprecated; use nsfw');
    }
    this.nsfw = options.nsfw ?? options.lewdMode ?? false;
    this._layer = 104;
  }

  getRandomCorruptionPhrase() { return getRandomPhrase(this.nsfw); }

  _draw(ctx, t, w, h, ms) {
    const width = this._layout(ctx, w, h);
    const size = this._size, left = -width / 2;
    const n = floor(t * this._glyphs.length);
    const clean = this._glyphs.slice(0, n).join('');
    const caret = left + ctx.measureText(clean).width;
    // A smoked strip behind the glyphs keeps matrix rain out of the counters.
    const backdrop = ctx.createLinearGradient(0, -size, 0, size);
    backdrop.addColorStop(0, 'transparent');
    backdrop.addColorStop(.5, INK);
    backdrop.addColorStop(1, 'transparent');
    rect(ctx, left - size * .5, -size, width + size, size * 2, backdrop, .87);
    brackets(ctx, width / 2 + size * .4, size * .73, size * .19, ROSE);
    const front = bell((fract(ms / 125) - .15) * 4);
    if (t < 1) {
      if (this.options.useCorruption) {
        const rng = seededRandom(this.options.seed + floor(ms / 100));
        const pool = this.nsfw ? NSFW_PHRASES : SFW_PHRASES;
        const buffer = Array.from(pool[floor(rng() * pool.length)]).slice(0, 5);
        ctx.save();
        ctx.beginPath();
        ctx.rect(caret, -size, -left - caret, size * 2);
        ctx.clip();
        let x = caret;
        for (const [i, char] of buffer.entries()) {
          ctx.fillStyle = i % 2 ? VIOLET : ROSE;
          ctx.globalAlpha = .97 - i * .16;
          ctx.fillText(char, x, 0);
          x += ctx.measureText(char).width;
        }
        ctx.restore();
        rect(ctx, caret - size * .15, -size * .17, min(size * 1.3, -left - caret), 2, ROSE, front);
      }
      glow(ctx, caret, 0, size * .83, ROSE, .45);
      rect(ctx, caret, -size * .39, size * .11, size * .78, WHITE, .66 + front * .33);
    }
    ctx.shadowColor = ROSE;
    ctx.shadowBlur = size * .15;
    ctx.fillStyle = this._color;
    ctx.fillText(clean, left, 0);
  }
}

export class ChromaticAberrationGlitch extends TerminalText {
  constructor(container, options = {}) {
    super(container, options, { duration: 400, text: 'GLITCH', fontSize: '48px',
      color: ROSE, position: 'center', intensity: options.splitDistance ?? 4, pulseCount: 3 });
    this._layer = 103;
  }

  _draw(ctx, t, w, h, ms) {
    if (!t || t === 1) return;
    const width = this._layout(ctx, w, h), size = this._size;
    const { text, intensity, pulseCount, seed } = this.options;
    const rng = seededRandom(seed + floor(ms / 85));
    const spike = (1 - fract(t * pulseCount)) ** 3;
    const split = min(size * .17, intensity) * (.23 + .77 * spike);
    ctx.globalAlpha = fade(t);
    ctx.textAlign = 'center';
    ctx.fillStyle = CYAN;
    ctx.fillText(text, -split, 1);
    ctx.fillStyle = this._color;
    ctx.fillText(text, split, -1);
    ctx.shadowBlur = size * .14;
    ctx.shadowColor = this._color;
    ctx.fillStyle = WHITE;
    ctx.fillText(text, 0, 0);
    ctx.shadowBlur = 0;
    // Displace only narrow bands. The intact face remains readable.
    for (let i = 0; i < 5; i++) {
      const y = (rng() - .5) * size * .75;
      const band = 1 + rng() * size * .055;
      const offset = (rng() - .5) * split * 6;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-width * .6, y, width * 1.2, band);
      ctx.clip();
      ctx.fillStyle = i % 2 ? this._color : WHITE;
      ctx.fillText(text, offset, 0);
      ctx.restore();
      const edge = (i % 2 ? -1 : 1) * width / 2;
      rect(ctx, edge, y, offset * 2, 1, i % 2 ? CYAN : this._color, .8);
    }
    for (let y = -size * .35; y < size * .35; y += 4) {
      rect(ctx, -width / 2, y, width, 1, INK, .24);
    }
  }
}

export class CircularDotsIndicator extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 900, loop: true, dotCount: 3, size: 10,
      spacing: 15, color: WHITE, position: 'center' });
  }

  _draw(ctx, t, w, h, ms) {
    const { position, size, dotCount, spacing } = this.options;
    const pitch = size + spacing, width = dotCount * pitch - spacing;
    const scale = min(1, w / (width + 3 * size), h / (4 * size));
    anchor(ctx, position, w, h, (width / 2 + size) * scale + 16, size * scale + 16);
    ctx.scale(scale, scale);
    brackets(ctx, width / 2 + size, size, size * .42, this._color);
    rect(ctx, -width / 2, 0, width, 1, this._color, .32);
    for (let i = 0; i < dotCount; i++) {
      const x = (i - (dotCount - 1) / 2) * pitch;
      const pulse = bell((fract(ms / 900 - i / dotCount + .5) - .5) * 6);
      ctx.save();
      ctx.translate(x, 0);
      glow(ctx, 0, 0, size * 1.8, this._color, .16 + .5 * pulse);
      stroke(ctx, ring(size * .48), this._color, 1, .68);
      ctx.fillStyle = this._color;
      ctx.fill(ring(size * (.15 + .24 * pulse)));
      if (pulse > .1) shine(ctx, 0, 0, size * 1.8 * pulse, WHITE);
      ctx.restore();
    }
  }
}

export class RotatingDiamond extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 3000, loop: true, size: 60, color: VIOLET,
      position: 'center', rotationSpeed: 3000, breathe: options.pulseEffect ?? true });
    this._layer = 101;
  }

  _draw(ctx, t, w, h, ms) {
    const { size, position, rotationSpeed, breathe } = this.options;
    const r = min(size, min(w, h) * .43);
    anchor(ctx, position, w, h, r + 10, r + 10);
    const turn = ms * TAU / max(1, rotationSpeed);
    const pulse = breathe ? sin(ms * TAU / 2000) : 0;
    brackets(ctx, r * .88, r * .88, r * .14, this._color);
    for (let i = -4; i <= 4; i++) {
      for (const sign of [-1, 1]) {
        rect(ctx, sign * r * .88, i * r * .125, sign * (i ? 3 : 8), 1, WHITE, i ? .32 : .78);
      }
    }
    ctx.rotate(PI / 4 + turn);
    ctx.scale(1 + pulse * .066, 1 + pulse * .066);
    const square = new Path2D();
    square.rect(-r / 2, -r / 2, r, r);
    glow(ctx, 0, 0, r * .76, this._color, .25);
    filament(ctx, square, this._color, 1.8);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(PI / 2);
      const edge = ctx.createLinearGradient(-r / 2, 0, r / 2, 0);
      const light = .5 + .38 * sin(turn * 2 + i * PI / 2);
      edge.addColorStop(0, 'transparent');
      edge.addColorStop(light, this._color);
      edge.addColorStop(1, 'transparent');
      rect(ctx, -r / 2, -r / 2, r, r * .11, edge, .64);
      rect(ctx, -r / 2, -r / 2, r * .23, 2, WHITE, .85);
      ctx.save();
      ctx.setLineDash([1, 3]);
      stroke(ctx, squareSide(r), this._color, 1.1, .9);
      ctx.restore();
      if (i === 0 || i === 2) shine(ctx, (light - .5) * r, -r / 2, r * .4, WHITE);
    }
    ctx.rotate(-2 * turn);
    ctx.scale(.39, .39);
    stroke(ctx, square, WHITE, 1.7, .66);
    rect(ctx, -r * .13, -r * .13, r * .26, r * .26, this._color, .96);
  }
}

function squareSide(r) {
  const side = new Path2D();
  side.moveTo(-r * .4, -r * .36);
  side.lineTo(r * .4, -r * .36);
  return side;
}

export class GridOverlay extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 2400, loop: true, gridSize: 40, color: WHITE,
      opacity: .3, style: 'square', pulse: options.animate ?? true });
    this._layer = 96;
  }

  _draw(ctx, t, w, h, ms) {
    const { gridSize, opacity, pulse, style } = this.options;
    const diagonal = style === 'diamond' || style === 'diagonal';
    const step = max(6, gridSize * (diagonal ? Math.SQRT1_2 : 1));
    const limit = Math.hypot(w, h) / 2 + step;
    const scan = (fract(ms / 2800) - .5) * (h + step * 4);
    ctx.globalAlpha = clamp(opacity) * smooth(ms / 460);
    const plane = new Path2D();
    ctx.save();
    if (diagonal) ctx.rotate(PI / 4);
    const n = Math.ceil(limit / step);
    for (let i = -n; i <= n; i++) {
      const x = i * step;
      plane.moveTo(x, -limit); plane.lineTo(x, limit);
      plane.moveTo(-limit, x); plane.lineTo(limit, x);
      for (let j = -n; j <= n; j++) {
        const y = j * step;
        if (x * x + y * y > limit * limit || (i + j) % 2) continue;
        const screenY = diagonal ? (x + y) * Math.SQRT1_2 : y;
        const hot = pulse ? bell((screenY - scan) / step) : 0;
        rect(ctx, x - 3, y - .5, 6, 1, WHITE, .46 + hot);
        rect(ctx, x - .5, y - 3, 1, 6, WHITE, .46 + hot);
        if (hot > .28) glow(ctx, x, y, step * .45, this._color, .55 * hot);
      }
    }
    stroke(ctx, plane, this._color, 1, .66);
    ctx.restore();
    if (pulse) {
      const light = ctx.createLinearGradient(0, scan - step * 2, 0, scan + step);
      light.addColorStop(0, 'transparent');
      light.addColorStop(.66, this._color);
      light.addColorStop(1, 'transparent');
      rect(ctx, -w / 2, scan - step * 2, w, step * 3, light, .18);
      rect(ctx, -w / 2, scan, w, 1, this._color, .8);
    }
  }
}

export class RectangularWipe extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 1000, barCount: 5, color: WHITE,
      direction: 'horizontal', staggerDelay: 50, reverse: false });
    this._layer = 102;
  }

  _draw(ctx, t, w, h) {
    if (!t || t === 1) return;
    const { direction, reverse, barCount, staggerDelay, seed } = this.options;
    if (direction === 'vertical') {
      ctx.transform(0, 1, 1, 0, 0, 0);
      [w, h] = [h, w];
    }
    if (reverse) ctx.scale(-1, 1);
    ctx.translate(-w / 2, -h / 2);
    const rng = seededRandom(seed + floor(t * 18));
    const delay = min(.22, (barCount - 1) * staggerDelay / this.duration);
    const band = h / barCount;
    for (let i = 0; i < barCount; i++) {
      const u = clamp((t - delay * i / max(1, barCount - 1)) / (1 - delay));
      if (!u || u === 1) continue;
      // Each band covers the entire plate at the cut. Tear only the
      // travelling edges, leaving the opaque middle free of pinholes.
      const dir = u < .5 ? 1 : -1;
      const progress = smooth(min(u, 1 - u) / .35);
      const edge = (w + 100) * (dir > 0 ? progress : 1 - progress) - 50;
      const y = floor(i * band), height = Math.ceil((i + 1) * band) - y;
      ctx.save();
      ctx.translate(edge, y);
      ctx.scale(dir, 1);
      const light = 1 - smooth((min(u, 1 - u) - .27) / .11);
      const ramp = ctx.createLinearGradient(-w * .6, 0, 0, 0);
      ramp.addColorStop(0, INK);
      ramp.addColorStop(.83, VIOLET);
      ramp.addColorStop(1, this._color);
      for (let k = 0; k < height; k += 4) {
        const shift = floor(rng() ** 4 * 8) * 3;
        const row = min(4, height - k);
        rect(ctx, -2 * w - 100, k, 2 * w + 100 + shift, row, INK, 1);
        rect(ctx, -w, k, w + shift, row, ramp, light * (.5 + .22 * rng()));
        rect(ctx, -w, k, w + shift, 1, this._color, .19);
        rect(ctx, shift - 3, k, 3, row, WHITE, .84);
        if (shift) rect(ctx, shift + 5, k, rng() * 20, row * .55, this._color, .9);
      }
      rect(ctx, -w, 0, w, 1, this._color, .44);
      rect(ctx, -100, 3, 96, 1, WHITE, .44);
      ctx.globalAlpha = smooth(min(u, 1 - u) * 24);
      shine(ctx, 0, height / 2, min(90, height), this._color);
      ctx.restore();
    }
  }
}

export class WaveformOscilloscope extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 2400, loop: true, color: WHITE, height: 100,
      position: 'center', amplitude: 30, frequency: .02, speed: .1 });
  }

  _draw(ctx, t, w, h, ms) {
    const { position, frequency, speed, height, width, amplitude } = this.options;
    const span = min(w * .94, width || w * .8), half = min(height, h * .6) / 2;
    anchor(ctx, position, w, h, span / 2, max(half, h * .2));
    brackets(ctx, span / 2, half, 10, this._color);
    for (let i = -40; i <= 40; i++) {
      const tick = i % 5 ? 2 : 5;
      rect(ctx, span * i / 80, -tick, 1, tick * 2, this._color, .42);
    }
    // Preserve the legacy controls (radians per sample and per 60 Hz frame).
    const phase = ms * .06 * speed;
    const sample = (u, lag) => {
      const a = u * frequency * 100 + phase - lag;
      const envelope = .22 + .78 * bell((u - .5) * 4 + .5 * sin(phase * .41));
      return min(amplitude, half * .74) * envelope *
        (sin(a) + .26 * sin(3 * a - phase * .74) + .1 * cos(a * 7));
    };
    const steps = min(2048, max(128, Math.ceil(span), Math.ceil(abs(frequency) * 320)));
    for (let i = 3; i >= 0; i--) {
      const path = new Path2D();
      for (let j = 0; j <= steps; j++) {
        const u = j / steps;
        path.lineTo((u - .5) * span, sample(u, .22 * i));
      }
      if (!i) filament(ctx, path, this._color, 1.72);
      else stroke(ctx, path, this._color, 1, .4 / i);
    }
    const cursor = fract(ms / 1460);
    const x = (cursor - .5) * span;
    rect(ctx, x, -half, 1, half * 2, this._color, .42);
    shine(ctx, x, sample(cursor, 0), 52, this._color);
  }
}
