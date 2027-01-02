// src/lib/corrupted-particles.js
// CorruptedParticles — Canvas 2D floating phrase particles background
// Part of @whykusanagi/corrupted-theme

import { SFW_PHRASES, NSFW_PHRASES } from '../core/corruption-phrases.js';
import { fitCanvas } from './_canvas-sizing.js';

// Depth layer definitions — far (dim/slow) to near (bright/fast)
const LAYERS = [
  { name: 'far',  weight: 0.30, minSize: 9,  maxSize: 11, minSpeed: 0.2, maxSpeed: 0.4, minOpacity: 0.15, maxOpacity: 0.25 },
  { name: 'mid',  weight: 0.50, minSize: 12, maxSize: 15, minSpeed: 0.4, maxSpeed: 0.8, minOpacity: 0.35, maxOpacity: 0.55 },
  { name: 'near', weight: 0.20, minSize: 16, maxSize: 20, minSpeed: 0.8, maxSpeed: 1.4, minOpacity: 0.60, maxOpacity: 0.80 },
];

// Spec palette: SFW/playful corruption is magenta2, deep/NSFW is purple or
// magenta. Cyan is accent-only and so is not a phrase colour.
const MAGENTA2_RGB = { r: 217, g: 79,  b: 144 };
const PURPLE_RGB   = { r: 139, g: 92,  b: 246 };
const MAGENTA_RGB  = { r: 255, g: 0,   b: 255 };

export class CorruptedParticles {
  /** @internal — tracks whether the includeLewd deprecation warning has fired */
  static _warnedIncludeLewd = false;

  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');

    // Deprecation shim: includeLewd → nsfw
    if (options.includeLewd !== undefined) {
      if (!CorruptedParticles._warnedIncludeLewd) {
        console.warn("CorruptedParticles: 'includeLewd' is deprecated. Use 'nsfw' instead.");
        CorruptedParticles._warnedIncludeLewd = true;
      }
      options.nsfw = options.includeLewd;
    }

    this.options = {
      count:        options.count        ?? 60,
      nsfw:         options.nsfw         ?? false,
      speed:        options.speed        ?? 1.0,
      lineDistance: options.lineDistance ?? 150,
    };

    if (this.options.nsfw) {
      console.info('CorruptedParticles: NSFW mode enabled — 18+ content only');
    }

    this.particles             = [];
    this.mouse                 = { x: -9999, y: -9999 };
    this._rafId                = null;
    this._isRunning            = false;
    this._requested            = false;
    this._visible              = true;
    this._maxDpr               = options.maxDpr === 1 ? 1 : 2;
    this._motion               = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    this._onMotion             = () => this._syncPlayback();
    this._lastTs               = null;
    this._resizeObserver       = null;
    this._intersectionObserver = null;

    this._onMouseMove = (e) => {
      const r = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left;
      this.mouse.y = e.clientY - r.top;
    };
    this._onClick = (e) => {
      if (!this._isRunning) return;
      const r = this.canvas.getBoundingClientRect();
      this._spawnBurst(e.clientX - r.left, e.clientY - r.top);
    };
    this._onMouseLeave = () => {
      this.mouse.x = -9999;
      this.mouse.y = -9999;
    };

    this.init();
  }

  _pickLayer() {
    const r = Math.random();
    let cumulative = 0;
    for (let i = 0; i < LAYERS.length; i++) {
      cumulative += LAYERS[i].weight;
      if (r < cumulative) return i;
    }
    return LAYERS.length - 1;
  }

  _pickPhrase() {
    const useLewd = this.options.nsfw && Math.random() < 0.25;
    const pool    = useLewd ? NSFW_PHRASES : SFW_PHRASES;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  _makeParticle(x, y, forceLayerIndex) {
    const layerIndex = forceLayerIndex ?? this._pickLayer();
    const L          = LAYERS[layerIndex];
    const angle      = Math.random() * Math.PI * 2;
    const speed      = (L.minSpeed + Math.random() * (L.maxSpeed - L.minSpeed)) * this.options.speed;
    const phrase    = this._pickPhrase();
    const lewd      = this.options.nsfw && NSFW_PHRASES.includes(phrase);
    const colorRgb  = lewd
      ? (Math.random() < 0.5 ? MAGENTA_RGB : PURPLE_RGB)
      : MAGENTA2_RGB;
    const driftX = Math.cos(angle) * speed;
    const driftY = Math.sin(angle) * speed;
    return {
      x, y, driftX, driftY,
      vx: driftX,
      vy: driftY,
      baseSpeed: speed,
      layerIndex,
      fontSize:  L.minSize + Math.random() * (L.maxSize - L.minSize),
      opacity:   L.minOpacity + Math.random() * (L.maxOpacity - L.minOpacity),
      phrase,
      lewd,
      colorRgb,
      flickerTimer:    2000 + Math.random() * 6000,
      flickering:      false,
      flickerDuration: 0,
      fadeIn:          1.0,  // lerps to 0; actual alpha = opacity * (1 - fadeIn)
    };
  }

  init() {
    this._resize();

    this.canvas.addEventListener('mousemove',  this._onMouseMove);
    this.canvas.addEventListener('click',      this._onClick);
    this.canvas.addEventListener('mouseleave', this._onMouseLeave);

    this._resizeObserver = new ResizeObserver(() => this._resize());
    this._resizeObserver.observe(this.canvas);

    this._intersectionObserver = new IntersectionObserver(entries => {
      this._visible = entries[entries.length - 1].isIntersecting;
      this._syncPlayback();
    }, { threshold: 0.1 });
    this._intersectionObserver.observe(this.canvas);

    this._motion?.addEventListener('change', this._onMotion);
    this.start();
  }

  _resize() {
    if (!this.canvas) return;
    const size = fitCanvas(this.canvas, this.ctx, { maxDpr: this._maxDpr });
    if (!size) return;
    if (size.w === this._cssW && size.h === this._cssH && size.dpr === this._dpr) return;

    // Store CSS dimensions for physics and bounds
    this._cssW = size.w;
    this._cssH = size.h;
    this._dpr = size.dpr;

    const mobile = window.innerWidth < 768;
    const count  = mobile ? Math.floor(this.options.count / 2) : this.options.count;

    this.particles = [];
    this._labelsByDepth = null;
    for (let i = 0; i < count; i++) {
      this.particles.push(this._makeParticle(
        Math.random() * this._cssW,
        Math.random() * this._cssH
      ));
    }
    if (this._requested && this._motion?.matches) this._draw(0);
  }

  _render(ts) {
    if (!this._isRunning) return;

    let dt = 16;
    if (this._lastTs !== null) dt = ts - this._lastTs;
    this._lastTs = ts;
    this._draw(dt);
    this._rafId = requestAnimationFrame(ts => this._render(ts));
  }

  _draw(dt) {
    const W            = this._cssW || this.canvas.width;
    const H            = this._cssH || this.canvas.height;
    const mx           = this.mouse.x;
    const my           = this.mouse.y;
    const REPEL_RADIUS = 120;
    const LINE_DIST    = this.options.lineDistance;
    const LINE_DIST_SQ = LINE_DIST * LINE_DIST;

    this.ctx.clearRect(0, 0, W, H);

    // Speeds are expressed per 60 Hz frame. Only pointer and burst
    // impulses decay. Cap resume jumps after a suspended tab.
    const ticks = Math.max(0, Math.min(3, dt * 0.06));
    const decay = 0.96 ** ticks;
    const reduced = this._motion?.matches;
    for (const p of this.particles) {
      if (reduced) {
        p.fadeIn = 0;
        p.flickering = false;
        continue;
      }
      if (p.fadeIn > 0) p.fadeIn = Math.max(0, p.fadeIn - dt / 300);

      if (p.flickerDuration > 0) {
        p.flickerDuration -= dt;
        if (p.flickerDuration <= 0) p.flickering = false;
      }
      p.flickerTimer -= dt;
      if (p.flickerTimer <= 0) {
        p.flickering      = true;
        p.flickerDuration = 100;
        p.flickerTimer    = 2000 + Math.random() * 6000;
      }

      const dx   = p.x - mx;
      const dy   = p.y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < REPEL_RADIUS && dist > 0.1) {
        const strength = (1 - dist / REPEL_RADIUS) * 0.8 * ticks;
        p.vx += (dx / dist) * strength;
        p.vy += (dy / dist) * strength;
      }

      const spd     = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      const maxSpd  = p.baseSpeed * 3;
      if (spd > maxSpd) {
        p.vx = (p.vx / spd) * maxSpd;
        p.vy = (p.vy / spd) * maxSpd;
      }
      p.vx = p.driftX + (p.vx - p.driftX) * decay;
      p.vy = p.driftY + (p.vy - p.driftY) * decay;

      p.x += p.vx * ticks;
      p.y += p.vy * ticks;
      if (p.x < 0) p.x += W;
      if (p.x > W) p.x -= W;
      if (p.y < 0) p.y += H;
      if (p.y > H) p.y -= H;
    }

    // --- Connection lines ---
    for (let i = 0; i < this.particles.length; i++) {
      const a = this.particles[i];
      for (let j = i + 1; j < this.particles.length; j++) {
        const b = this.particles[j];
        if (Math.abs(a.layerIndex - b.layerIndex) > 1) continue;

        const ldx    = a.x - b.x;
        const ldy    = a.y - b.y;
        const ldist2 = ldx * ldx + ldy * ldy;
        if (ldist2 >= LINE_DIST_SQ) continue;
        const ldist  = Math.sqrt(ldist2);

        const lineAlpha = (1 - ldist / LINE_DIST) ** 2 * 0.32;
        const rgb       = (a.lewd || b.lewd)
          ? (a.lewd ? a.colorRgb : b.colorRgb)
          : MAGENTA2_RGB;

        this.ctx.beginPath();
        this.ctx.strokeStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${lineAlpha})`;
        this.ctx.lineWidth   = 1;
        this.ctx.moveTo(a.x, a.y);
        this.ctx.lineTo(b.x, b.y);
        this.ctx.stroke();
      }
    }

    // Reserve legible foreground labels first. Fade crossing labels into
    // the wiring without changing their trajectories or random sequence.
    const labels = [];
    this._labelsByDepth ??= [...this.particles].sort((a, b) => b.layerIndex - a.layerIndex);
    for (const p of this._labelsByDepth) {
      const displayOpacity = p.flickering ? 0.05 : (p.opacity * (1 - p.fadeIn));
      if (displayOpacity < 0.01) continue;

      const rgb = p.colorRgb;

      this.ctx.font      = `${Math.round(p.fontSize)}px monospace`;
      const right = p.x + this.ctx.measureText(p.phrase).width;
      const crowded = labels.some(b => p.x < b.right && right > b.x &&
        Math.abs(p.y - b.y) < Math.max(p.fontSize, b.height));
      if (!crowded) labels.push({ x: p.x, y: p.y, right, height: p.fontSize });
      const alpha = Math.min(1, displayOpacity * (crowded ? .19 : .75 + .29 * p.layerIndex));
      this.ctx.fillStyle = p.layerIndex === 2 && !p.lewd
        ? `rgba(232,108,168,${alpha})`
        : `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})`;
      this.ctx.fillText(p.phrase, p.x, p.y);
    }
  }

  _spawnBurst(x, y) {
    this._labelsByDepth = null;
    const nearLayerIndex = 2;
    for (let i = 0; i < 6; i++) {
      const p = this._makeParticle(x, y, nearLayerIndex);
      p.vx *= 2;
      p.vy *= 2;
      p.fadeIn = 1.0;
      this.particles.push(p);
    }
    if (this.particles.length > this.options.count * 2) {
      this.particles.splice(0, 6);
    }
  }

  start() {
    this._requested = true;
    this._syncPlayback();
  }

  stop() {
    this._requested = false;
    this._syncPlayback();
  }

  // Visibility and motion changes must never undo an explicit stop().
  _syncPlayback() {
    if (!this.canvas) return;
    if (!this._requested || !this._visible || this._motion?.matches) {
      if (this._rafId !== null) cancelAnimationFrame(this._rafId);
      this._rafId = null;
      this._isRunning = false;
      if (this._requested && this._visible && this._motion?.matches) this._draw(0);
      return;
    }
    if (this._isRunning) return;
    this._isRunning = true;
    this._lastTs    = null;
    this._rafId     = requestAnimationFrame(ts => this._render(ts));
  }

  destroy() {
    this.stop();
    this._motion?.removeEventListener('change', this._onMotion);
    if (this.canvas) {
      this.canvas.removeEventListener('mousemove',  this._onMouseMove);
      this.canvas.removeEventListener('click',      this._onClick);
      this.canvas.removeEventListener('mouseleave', this._onMouseLeave);
    }
    if (this._resizeObserver)       { this._resizeObserver.disconnect();       this._resizeObserver = null; }
    if (this._intersectionObserver) { this._intersectionObserver.disconnect(); this._intersectionObserver = null; }
    this._labelsByDepth = null;
    this.particles = null;
    this.canvas    = null;
    this.ctx       = null;
  }
}

// Export for manual use / build pipelines
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CorruptedParticles };
}
