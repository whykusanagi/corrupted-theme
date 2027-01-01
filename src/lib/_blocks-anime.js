/**
 * Transparent, seekable animation blocks. Public imports go through
 * animation-blocks.js. Positions and distances are in CSS pixels.
 *
 * @module lib/_blocks-anime
 * @license MIT
 */
import { seededRandom } from '../core/random-utils.js';

import {
  CanvasBlock, TAU, WHITE, VIOLET, ROSE, clamp, smooth, bell, fade, fract,
  glow, stroke, filament, shine, ring,
} from './_canvas-block.js';

const { PI, cos, sin, min, max, abs } = Math;

// Stagger origins use the actual cell centres, including even-sized grids.
function gridDelay(row, col, rows, cols, from, random) {
  const x = (2 * col + 1 - cols) / max(1, cols - 1);
  const y = (2 * row + 1 - rows) / max(1, rows - 1);
  switch (from) {
    case 'random': return random();
    case 'top': return row / max(1, rows - 1);
    case 'edges': return 1 - max(abs(x), abs(y));
    case 'center': return Math.hypot(x, y) / Math.SQRT2;
    default: return (row * cols + col) / max(1, rows * cols - 1);
  }
}

export class ParticleGrid extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 2000, rows: 8, cols: 12, color: WHITE,
      particleSize: 8, staggerFrom: 'center', animationType: 'scale' });
  }

  calculateStaggerDelays() {
    const { rows, cols, staggerFrom, seed } = this.options;
    const rng = seededRandom(seed);
    return Array.from({ length: rows * cols }, (_, i) =>
      this.duration * .34 * gridDelay(Math.floor(i / cols), i % cols, rows, cols, staggerFrom, rng));
  }

  _prepare() { this._delays = this.calculateStaggerDelays(); }

  _draw(ctx, t, w, h) {
    const { rows, cols, particleSize: r, animationType } = this.options;
    const step = r * 3;
    const scale = min(1, w / (cols * step), h / (rows * step));
    ctx.scale(scale, scale);
    const gem = new Path2D();
    gem.moveTo(0, -r); gem.lineTo(r * .62, 0);
    gem.lineTo(0, r); gem.lineTo(-r * .62, 0); gem.closePath();
    for (const [i, delay] of this._delays.entries()) {
      const u = clamp((t - delay / this.duration) / .42);
      if (!u) continue;
      const x = (i % cols - (cols - 1) / 2) * step;
      const y = (Math.floor(i / cols) - (rows - 1) / 2) * step;
      const a = Math.atan2(y, x);
      const d = animationType === 'explode' ? 100 * (1 - u) ** 3 : 0;
      const arrival = bell((u - .32) * 6);
      ctx.save();
      ctx.translate(x + d * cos(a), y + d * sin(a));
      ctx.globalAlpha = smooth(u * 4);
      const s = this.easeOutExpo(u) * (.76 + .56 * arrival);
      if (animationType === 'rotate') ctx.rotate(PI * (1 - u) ** 2);
      ctx.scale(s, s);
      glow(ctx, 0, 0, r * 2.6, this._color, .43);
      ctx.fillStyle = this._color;
      ctx.fill(gem);
      stroke(ctx, gem, WHITE, .86, .64);
      glow(ctx, 0, 0, r * .55, WHITE, 1);
      if (arrival > .25 && i % 3 === 0) shine(ctx, 0, 0, r * 3, this._color);
      ctx.restore();
    }
  }

  easeOutExpo(t) { return t === 1 ? 1 : 1 - 2 ** (-10 * t); }
}

export class HeartPulse extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 3000, color: '#ff69b4', size: 100, pulses: 3, particles: 12 });
  }

  _prepare(random) {
    this._heart = new Path2D('M0 47C-13 32 -54 7 -49 -20C-46 -46 -15 -51 0 -31C15 -51 46 -46 49 -20C54 7 13 32 0 47Z');
    this._rays = Array.from({length: this.options.particles}, (_, i) => ({
      a: i * 2.4, delay: random() * .35, distance: .7 + random() * .85,
    }));
  }

  _draw(ctx, t, w, h) {
    const { size, pulses } = this.options;
    const beat = t * pulses, phase = fract(beat);
    const pulse = bell((phase - .21) * 10) + .54 * bell((phase - .43) * 13);
    const unit = min(size, min(w, h) * .64) / 100;
    ctx.scale(unit, unit);
    for (const p of this._rays) {
      const u = fract(beat - p.delay);
      const d = (42 + 112 * (1 - (1 - u) ** 2)) * p.distance;
      const a = p.a + .31 * u;
      ctx.save();
      ctx.globalAlpha = fade(t) * sin(PI * u);
      ctx.translate(d * cos(a), d * sin(a) - 18 * u * u);
      shine(ctx, 0, 0, 14 * (1 - u), this._color);
      ctx.scale(.09 * (1 - u), .09 * (1 - u));
      ctx.fillStyle = this._color;
      ctx.fill(this._heart);
      ctx.restore();
    }
    const s = smooth(t * 10) * (1 + .22 * pulse);
    if (!s) return;
    ctx.scale(s, s);
    glow(ctx, 0, 0, 103, this._color, .24 + .25 * pulse);
    ctx.save();
    ctx.clip(this._heart);
    const enamel = ctx.createRadialGradient(-18, -24, 2, 0, 0, 57);
    for (const [r, tint] of [[0, WHITE], [.23, this._color], [.66, '#3a1828'], [.89, this._color], [1, WHITE]]) {
      enamel.addColorStop(r, tint);
    }
    ctx.fillStyle = enamel;
    ctx.fill(this._heart);
    for (let j = 0; j < 25; j++) {
      const caustic = new Path2D();
      caustic.moveTo(-52, -21 + j);
      caustic.bezierCurveTo(-30, 55 - j, 9, 42 + 9 * sin(j * .17 + beat), 45, -47 + j);
      stroke(ctx, caustic, this._color, 1.1, .3);
    }
    ctx.restore();
    filament(ctx, this._heart, this._color, 1.7);
    stroke(ctx, new Path2D('M-42 -19Q-35 -46 -12 -33M13 -32Q31 -44 40 -24'), WHITE, 2.1, .78);
    shine(ctx, -37, -32, 30 + 24 * pulse, WHITE);
    shine(ctx, 19, 26, 16, this._color);
  }
}

export class ShatterGrid extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 2000, gridSize: 16, color: '#ff0000', intensity: 1, terminalMix: .65 });
  }

  _prepare(rng) {
    const n = this.options.gridSize;
    // Adjacent panes share displaced vertices, so the fracture starts closed.
    const points = Array.from({length: n + 1}, (_, j) => Array.from({length: n + 1}, (_, i) =>
      [(i + (rng() - .5) * .82) / n - .5, (j + (rng() - .5) * .82) / n - .5]));
    this._splinters = Array.from({length: n * 35}, () => ({
      angle: rng() * TAU, speed: .35 + rng() ** 2, size: .46 + 2.1 * rng() ** 3,
    }));
    this._glass = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = points[j][i], b = points[j][i+1], c = points[j+1][i+1], d = points[j+1][i];
      // Split across opposing edges or a diagonal. The small facets
      // catch a different reflection as the glass turns edge-on.
      const cut = (p, q, u) => p.map((v, k) => v + (q[k] - v) * u);
      const e = cut(a, b, .16 + .68 * rng());
      const f = cut(c, d, .16 + .68 * rng());
      const panes = rng() < .5 ? [[a,e,f,d], [e,b,c,f]] : [[a,b,d], [b,c,d]];
      for (const verts of panes) {
        const [x, y] = [0, 1].map(k => verts.reduce((sum, v) => sum + v[k], 0) / verts.length);
        this._glass.push({ verts, x, y, spin: (rng() - .5) * 10, speed: .2 + rng() * .8,
          angle: Math.atan2(y, x) + (rng() - .5) * .75, delay: Math.hypot(x, y) * .37 });
      }
    }
    // Assign a stable subset after generating the glass, so turning the
    // terminal layer off reproduces the same fracture and trajectories.
    for (const pane of this._glass) {
      pane.channel = rng();
      pane.code = Math.floor(rng() * DataStream.CHARS.length);
    }
  }

  _draw(ctx, t, w, h, ms) {
    if (!t || t === 1) return;
    const { intensity, gridSize } = this.options;
    const mix = clamp(this.options.terminalMix);
    const frame = Math.floor(ms / 96);
    const pitch = max(2, Math.round(min(w, h) / gridSize / 11));
    ctx.font = 'bold ' + max(9, pitch * 3) + 'px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const span = min(w, h);
    glow(ctx, 0, 0, span * .55, this._color, .3 * fade(t));
    const impulse = this.easeOutCubic(t);
    for (const p of this._splinters) {
      const d = p.speed * span * impulse * intensity;
      const x = d * cos(p.angle), y = d * sin(p.angle);
      const trail = new Path2D();
      trail.moveTo(x, y);
      const stretch = 1 - .09 * p.size * (1 - t) ** 2;
      trail.lineTo(x * stretch, y * stretch);
      stroke(ctx, trail, p.size > 1.3 ? WHITE : this._color, p.size * .59, fade(t) * (1 - t));
    }
    for (const p of this._glass) {
      const u = clamp((t - p.delay) / (1 - p.delay));
      if (!u) continue;
      const shift = this.easeOutCubic(u) * intensity * span * .61 * p.speed;
      const spin = intensity * p.spin * u;
      const flash = bell(cos(spin + p.angle) * 7);
      ctx.save();
      ctx.globalAlpha = fade(u) * (1 - .55 * u);
      const x = p.x * w + shift * cos(p.angle);
      const y = p.y * h + shift * sin(p.angle) + span * u * u * .51 * intensity;
      if (p.channel < mix) {
        // Some fragments lose sync in screen space. The highlight survives
        // as a broken scanline while the rest falls apart in character cells.
        const row = Math.round(y / pitch);
        const tear = sin(Math.floor(row / 7) * 12 + frame * 7);
        const dx = abs(tear) > .87 ? Math.round(tear * 6 * intensity) : 0;
        ctx.translate((Math.round(x / pitch) + dx) * pitch, row * pitch);
        const cols = 3 + p.code % 10;
        const width = cols * pitch;
        const size = 1 - smooth((u - .26) * 1.6);
        const rows = 1 + p.code % 4;
        for (let i = -rows; i <= rows; i++) {
          const strip = Math.round(cols * size * (.72 + .28 * sin(p.angle * 4 + i * .7))) * pitch;
          if (!strip) continue;
          const left = -width / 2 + (i === 1 ? dx * pitch : 0);
          ctx.fillStyle = i === -rows ? WHITE : i === 1 ? VIOLET : this._color;
          ctx.globalAlpha = fade(u) * (i === -rows ? .82 : .28 + .2 * sin(p.spin + i));
          ctx.fillRect(left, i * pitch, strip, i === -rows ? 1 : pitch - 1);
          if (i % 2) ctx.fillRect(left + strip + pitch, i * pitch, 2 * pitch, pitch - 1);
        }
        ctx.globalAlpha = fade(u) * size;
        if (p.code % 2 !== 0) {
          const index = (p.code + frame) % DataStream.CHARS.length;
          const glyph = DataStream.CHARS[index];
          ctx.fillStyle = VIOLET;
          ctx.fillText(glyph, 2, 0);
          ctx.fillStyle = p.code % 3 ? WHITE : this._color;
          ctx.fillText(glyph, 0, 0);
        } else {
          ctx.fillStyle = this._color;
          ctx.fillRect(-width, 0, width * 1.7, 1);
          ctx.fillRect(-width / 2, -pitch, 3 * pitch, 2 * pitch);
        }
        if (flash > .78) shine(ctx, -width / 2, -pitch * rows, span / 10, this._color);
        ctx.restore();
        continue;
      }
      ctx.translate(x, y);
      ctx.rotate(spin);
      ctx.scale(cos(spin * 1.6), 1);
      const path = new Path2D();
      const coords = p.verts.map(([x,y]) => [(x - p.x) * w, (y - p.y) * h]);
      for (const vertex of coords) path.lineTo(...vertex);
      path.closePath();
      const g = ctx.createLinearGradient(...coords[0], ...coords[1]);
      const band = .44 + .24 * sin(spin + p.angle);
      g.addColorStop(0, WHITE);
      g.addColorStop(.09, this._color);
      g.addColorStop(band - .08, 'transparent');
      g.addColorStop(band, VIOLET);
      g.addColorStop(band + .025, WHITE);
      g.addColorStop(band + .062, 'transparent');
      g.addColorStop(.97, this._color);
      g.addColorStop(1, WHITE);
      ctx.fillStyle = g;
      ctx.save();
      ctx.globalAlpha *= .28 + .45 * flash;
      ctx.fill(path);
      ctx.restore();
      stroke(ctx, path, this._color, .94, .53);
      const edge = new Path2D();
      edge.moveTo(...coords[0]); edge.lineTo(...coords[1]);
      stroke(ctx, edge, WHITE, 1.06, .5 + .5 * flash);
      if (flash > .8) shine(ctx, ...coords[1], span / 9, this._color);
      ctx.restore();
    }
  }

  easeOutCubic(t) { return 1 - (1 - t) ** 3; }
}

export class WaveRipple extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 2500, waves: 5, color: WHITE, maxRadius: 500 });
  }

  _draw(ctx, t, w, h) {
    const { waves, maxRadius } = this.options;
    // The original maxRadius setting specified the full CSS diameter.
    const limit = min(maxRadius, w * .94, h * .94) / 2;
    if (!t || t === 1 || limit <= 0) return;
    glow(ctx, 0, 0, limit, this._color, .14 * fade(t));
    for (let i = 0; i < waves; i++) {
      const delay = i / waves * .55;
      const u = clamp((t - delay) / (1 - delay));
      if (!u) continue;
      const r = limit * this.easeOutQuad(u);
      ctx.save();
      ctx.globalAlpha = smooth(u * 18) * (1 - u ** 1.6);
      const g = ctx.createRadialGradient(0, 0, r * .73, 0, 0, r * 1.14);
      g.addColorStop(0, 'transparent');
      g.addColorStop(.66, this._color);
      g.addColorStop(1, 'transparent');
      stroke(ctx, ring(r), g, r * .54, .24);
      for (let j = 0; j < 4; j++) {
        const path = new Path2D();
        for (let k = 0; k <= 240; k++) {
          const a = k * TAU / 240;
          const bend = sin(7 * a + i + t * 9) + .42 * cos(13 * a - i - t * 16);
          const d = r * (1 - j * .014 + .011 * bend * cos(j + 4 * a));
          path.lineTo(cos(a) * d, sin(a) * d);
        }
        if (!j) filament(ctx, path, this._color, 1.6);
        else stroke(ctx, path, WHITE, .85, .36);
      }
      for (let j = 0; j < 3; j++) {
        const a = i * 2.4 + j * TAU / 3 + u * .86;
        shine(ctx, r * cos(a), r * sin(a), 44 * sin(PI * u), this._color);
      }
      ctx.restore();
    }
  }

  easeOutQuad(t) { return t * (2 - t); }
}

export class SpiralVortex extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 3000, particles: 60, color: ROSE, direction: 'inward' });
  }

  _prepare(rng) {
    this._dust = Array.from({ length: this.options.particles * 19 }, (_, i) => ({
      arm: i % 3, phase: rng(), spread: (rng() - .5) * (i % 4 ? 1 : 6), width: .5 + rng() ** 5 * 1.7,
    }));
  }

  _draw(ctx, t, w, h) {
    const sign = this.options.direction === 'inward' ? 1 : -1;
    const phase = sign === 1 ? t : 1 - t;
    if (t <= 0 || t >= 1) return;
    const span = min(w, h) * .6;
    const radius = span * (1 - .62 * this.easeInOutCubic(phase));
    const point = (arm, u, offset) => {
      const r = radius * (.104 + u ** 1.56);
      const a = arm * TAU / 3 + phase * 6 + 8 * (1 - u) + offset * (.22 + u * .8);
      return [r * cos(a), r * sin(a)];
    };
    ctx.rotate(-.32);
    ctx.scale(1.15, .84);
    ctx.globalAlpha = fade(t);
    glow(ctx, 0, 0, radius, this._color, .37);
    const trail = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    trail.addColorStop(0, WHITE);
    trail.addColorStop(.25, this._color);
    trail.addColorStop(.68, VIOLET);
    trail.addColorStop(1, 'transparent');
    for (let i = 0; i < 42; i++) {
      const path = new Path2D();
      for (let k = 0; k <= 112; k++) {
        const u = k / 112;
        path.lineTo(...point(i % 3, u, .38 * sin(i * 3 + u * 4 + t * 6) + .16 * sin(21 * u + i)));
      }
      stroke(ctx, path, trail, i < 15 ? 9 : 1.2, i < 15 ? .105 : .51);
    }
    for (const p of this._dust) {
      const u = fract(p.phase - phase * .86);
      const path = new Path2D();
      path.moveTo(...point(p.arm, u, p.spread));
      path.lineTo(...point(p.arm, u + .006 * p.width, p.spread));
      stroke(ctx, path, p.width > 1.2 ? WHITE : this._color, p.width, sin(PI * u) ** .7);
    }
    glow(ctx, 0, 0, radius * .46, this._color, .63);
    const r = radius * .102;
    ctx.fillStyle = '#0a0514';
    ctx.fill(ring(r));
    filament(ctx, ring(r), this._color, 2.2);
    shine(ctx, r * cos(phase * 10), r * sin(phase * 10), 58, this._color);
  }

  easeInOutCubic(t) { return t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; }
}

export class CircularProgress extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 3000, radius: 60, strokeWidth: 8, color: WHITE,
      glitchColor: VIOLET, position: 'center', showPercentage: true, glitchIntensity: .15 });
  }

  _prepare() {
    this.element.removeAttribute('aria-hidden');
    this.element.setAttribute('role', 'progressbar');
    this.element.setAttribute('aria-label', this.options.label || 'Progress');
  }

  _draw(ctx, t, w, h) {
    const { position, radius, strokeWidth, glitchColor, glitchIntensity, showPercentage } = this.options;
    const r = min(radius, min(w, h) * .36);
    const x = max(0, w / 2 - 1.29 * r - 12), y = max(0, h / 2 - 1.29 * r - 12);
    ctx.translate(position.endsWith('right') ? x : position.endsWith('left') ? -x : 0,
      position.startsWith('top') ? -y : position.startsWith('bottom') ? y : 0);
    const end = t * TAU - PI / 2;
    const percent = Math.floor(t * 100);
    this.element.setAttribute('aria-valuenow', percent);
    const width = min(r * .25, strokeWidth);
    const accent = t < 1 && sin(39 * t) > 1 - glitchIntensity ? glitchColor : this._color;
    stroke(ctx, ring(r), this._color, width, .16);
    stroke(ctx, ring(r * .83), accent, 1, .39);
    stroke(ctx, ring(r * 1.27), accent, .75, .42);
    for (let i = 0; i < 60; i++) {
      const a = i * TAU / 60 - PI / 2;
      const mark = new Path2D();
      const outer = i % 5 ? 1.17 : 1.235;
      mark.moveTo(r * 1.1 * cos(a), r * 1.1 * sin(a));
      mark.lineTo(r * outer * cos(a), r * outer * sin(a));
      stroke(ctx, mark, i % 5 ? accent : WHITE, i % 5 ? 1 : 1.8, i / 60 < t ? .96 : .32);
    }
    if (t) {
      const g = ctx.createLinearGradient(-r, 0, r, 0);
      g.addColorStop(0, this._color); g.addColorStop(.72, accent); g.addColorStop(1, WHITE);
      stroke(ctx, ring(r, -PI / 2, end), g, width);
      stroke(ctx, ring(r, -PI / 2, end), WHITE, width * .26, .69);
      shine(ctx, r * cos(end), r * sin(end), r * .54, accent);
    }
    if (showPercentage) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = WHITE;
      ctx.font = 'bold ' + r * .46 + 'px monospace';
      ctx.fillText(percent + '%', 0, 1);
    }
  }
}

export class RadialBurst extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 2000, particleCount: 40, color: WHITE,
      particleSize: 6, maxDistance: 300, easing: 'easeOutExpo', rotationSpeed: 360 });
  }

  _prepare(rng) {
    this._rays = Array.from({ length: this.options.particleCount * 8 }, (_, i) => ({
      angle: TAU * rng(), delay: .22 * rng(), travel: .32 + rng() * .68,
      core: i % 8 === 0, size: .28 + .72 * rng(), spin: rng() - .5,
    }));
  }

  _draw(ctx, t, w, h) {
    const { maxDistance, particleSize, easing, rotationSpeed } = this.options;
    const r = min(maxDistance, min(w, h) * .52);
    if (!t || t === 1 || !r) return;
    ctx.globalAlpha = fade(t);
    glow(ctx, 0, 0, r, this._color, .28 * (1 - t));
    shine(ctx, 0, 0, r * (1 - t) ** 2, this._color);
    for (const p of this._rays) {
      const u = clamp((t - p.delay) / (1 - p.delay));
      if (!u) continue;
      const a = p.angle + p.spin * u * rotationSpeed * PI / 180;
      const distance = v => r * p.travel * this.applyEasing(v, easing);
      const d = distance(u), tail = distance(max(0, u - .12 * p.size));
      const x = d * cos(a), y = d * sin(a);
      const trail = new Path2D();
      trail.moveTo(tail * cos(a), tail * sin(a));
      trail.quadraticCurveTo(x * .86, y * .86, x, y);
      ctx.save();
      ctx.globalAlpha *= smooth(14 * u) * (1 - u);
      const width = particleSize * p.size;
      if (p.core) {
        filament(ctx, trail, this._color, width * .55);
        glow(ctx, x, y, width * 3.5, this._color, .72);
      } else stroke(ctx, trail, p.size > .73 ? WHITE : this._color, width * .22);
      ctx.restore();
    }
  }

  applyEasing(t, easingName) {
    switch (easingName) {
      case 'easeOutExpo': return t === 1 ? 1 : 1 - 2 ** (-10 * t);
      case 'easeOutCubic': return 1 - (1 - t) ** 3;
      case 'easeInOutCubic': return t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      default: return t;
    }
  }
}

export class DataStream extends CanvasBlock {
  static CHARS = '01アイウエオカキクケコサシスセソタチツテト█▓▒░';

  constructor(container, options = {}) {
    super(container, options, { duration: 3000, streamCount: 12, color: ROSE, glitchColor: VIOLET,
      charactersPerStream: 20, speed: 1 });
    this._layer = 99;
  }

  _prepare(rng) {
    this._streams = Array.from({ length: this.options.streamCount }, (_, i) => ({
      speed: .82 + rng() * .46, offset: rng(), depth: .64 + .36 * rng(),
      x: (i + .5) / this.options.streamCount - .5,
      glyphs: Array.from({ length: this.options.charactersPerStream }, () =>
        Math.floor(rng() * DataStream.CHARS.length)),
    }));
  }

  _draw(ctx, t, w, h) {
    if (!t || t === 1) return;
    const { glitchColor, speed, streamCount } = this.options;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const stream of this._streams) {
      const size = min(19, w / streamCount * .8) * stream.depth;
      const x = stream.x * w, pitch = size * 1.25;
      const span = h + pitch * stream.glyphs.length;
      const travel = t * speed * stream.speed;
      const head = fract(stream.offset + travel) * span - h / 2;
      const tail = head - pitch * stream.glyphs.length;
      const trail = ctx.createLinearGradient(0, head, 0, tail);
      trail.addColorStop(0, this._color);
      trail.addColorStop(1, 'transparent');
      ctx.fillStyle = trail;
      ctx.globalAlpha = fade(t) * .18 * stream.depth;
      ctx.fillRect(x - .5, tail, 1, head - tail);
      ctx.font = 'bold ' + size + 'px monospace';
      ctx.globalAlpha = fade(t) * stream.depth;
      glow(ctx, x, head, size * 1.7, this._color, .62);
      for (const [j, n] of stream.glyphs.entries()) {
        const y = head - j * pitch;
        if (abs(y) > h / 2 + size) continue;
        const age = j / stream.glyphs.length;
        const code = (n + Math.floor(travel * 12 + j * .32)) % DataStream.CHARS.length;
        ctx.globalAlpha = fade(t) * (1 - age) ** 1.4 * stream.depth;
        ctx.fillStyle = j === 0 ? WHITE : code % 5 ? this._color : glitchColor;
        ctx.fillText(DataStream.CHARS[code], x, y);
      }
    }
  }
}

export class HexagonGrid extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 2500, rows: 6, cols: 8, hexSize: 40,
      color: WHITE, staggerFrom: 'center', fillStyle: 'stroke' });
  }

  _prepare(rng) {
    const { rows, cols, staggerFrom } = this.options;
    this._cells = Array.from({ length: rows * cols }, (_, i) => {
      const row = Math.floor(i / cols), col = i % cols;
      return {
        x: (col - (cols - 1) / 2 + (rows > 1 ? (row % 2) * .5 - .25 : 0)) * Math.sqrt(3),
        y: (row - (rows - 1) * .5) * 1.5,
        delay: gridDelay(row, col, rows, cols, staggerFrom, rng) * .58,
      };
    });
    this._hex = new Path2D();
    for (let i = 0; i < 6; i++) this._hex.lineTo(sin(i * PI / 3), -cos(i * PI / 3));
    this._hex.closePath();
  }

  _draw(ctx, t, w, h) {
    const { rows, cols, hexSize, fillStyle } = this.options;
    const r = min(hexSize, .96 * w / ((cols + .5) * Math.sqrt(3)), .96 * h / (1.5 * rows + .5));
    for (const cell of this._cells) {
      const u = clamp((t - cell.delay) / .42);
      if (!u) continue;
      const crest = bell((u - .42) * 4.6);
      const size = r * (.72 + .24 * smooth(u * 2));
      ctx.save();
      ctx.translate(cell.x * r, cell.y * r);
      ctx.scale(size, size);
      ctx.globalAlpha = smooth(u * 4);
      if (fillStyle !== 'stroke') {
        const g = ctx.createLinearGradient(-.6, -.86, .5, .89);
        g.addColorStop(0, this._color); g.addColorStop(.63, 'transparent'); g.addColorStop(1, this._color);
        ctx.fillStyle = g;
        ctx.save();
        ctx.globalAlpha *= .38 + .44 * crest;
        ctx.fill(this._hex);
        ctx.restore();
      }
      if (fillStyle !== 'fill') {
        stroke(ctx, this._hex, this._color, 1.26 / r, .72);
        ctx.setLineDash([.15, .7, .15, 0]);
        stroke(ctx, this._hex, WHITE, 1.6 / r, .55 + .45 * crest);
      }
      glow(ctx, 0, 0, 1, this._color, crest * .46);
      ctx.fillStyle = this._color;
      ctx.fillRect(-.04, -.04, .08, .08);
      if (fillStyle !== 'fill') {
        ctx.scale(.78, .78);
        ctx.setLineDash([.032, .068]);
        stroke(ctx, this._hex, this._color, 1 / r, .5);
      }
      ctx.restore();
    }
  }
}

export class CorruptionWave extends CanvasBlock {
  constructor(container, options = {}) {
    super(container, options, { duration: 2000, waveCount: 30, color: VIOLET,
      height: 4, direction: 'down', intensity: 1 });
    this._layer = 101;
  }

  _prepare(rng) {
    this._lines = Array.from({length: this.options.waveCount}, () => ({
      x: rng() - .5, width: .035 + rng() ** 2 * .48, phase: rng() * TAU,
    }));
  }

  _draw(ctx, t, w, h) {
    if (!t || t === 1) return;
    const { direction, height, intensity, waveCount } = this.options;
    if (direction === 'left' || direction === 'right') {
      ctx.rotate(-PI / 2);
      [w, h] = [h, w];
    }
    if (direction === 'up' || direction === 'left') ctx.scale(1, -1);
    const front = t * 1.45 - .16;
    ctx.globalAlpha = fade(t) * clamp(intensity);
    ctx.translate(0, h * (front - .5));
    const line = new Path2D();
    for (let i = 0; i <= 200; i++) {
      const x = i / 200;
      const displacement = sin(x * 18 + 14 * t) * .72 + sin(x * 49 - t * 25) * .23 + .09 * sin(i * 3);
      line.lineTo((x - .5) * w, height * displacement);
    }
    const halo = ctx.createLinearGradient(0, -68, 0, 16);
    halo.addColorStop(0, 'transparent');
    halo.addColorStop(.8, this._color);
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.save();
    ctx.globalAlpha *= .25;
    ctx.fillRect(-w / 2, -68, w, 84);
    ctx.restore();
    filament(ctx, line, this._color, height * .73);
    for (const [i, p] of this._lines.entries()) {
      const u = (i + .5) / waveCount;
      ctx.save();
      ctx.translate(w * (p.x + sin(t * 7 + p.phase) * .11), -u * h * .41);
      const width = w * p.width;
      const g = ctx.createLinearGradient(-width / 2, 0, width / 2, 0);
      g.addColorStop(0, 'transparent');
      g.addColorStop(.48, this._color);
      g.addColorStop(.52, WHITE);
      g.addColorStop(.56, this._color);
      g.addColorStop(1, 'transparent');
      ctx.globalAlpha *= clamp((1 - u) * intensity);
      ctx.fillStyle = g;
      ctx.fillRect(-width / 2, 0, width, height * (.28 + .6 * cos(p.phase) ** 2));
      if (i % 5 === 0) shine(ctx, 0, 0, min(92, width), this._color);
      ctx.restore();
    }
  }
}

export async function playParallel(blocks) {
    await Promise.all(blocks.map(block => block.play()));
    blocks.forEach(block => block.destroy());
}

export async function playSequence(blocks) {
    for (const block of blocks) {
        await block.play();
        block.destroy();
    }
}

export async function playStaggered(blocks, staggerDelay = 200) {
    const promises = blocks.map((block, index) => {
        return new Promise(resolve => {
            setTimeout(async () => {
                await block.play();
                block.destroy();
                resolve();
            }, index * staggerDelay);
        });
    });
    await Promise.all(promises);
}
