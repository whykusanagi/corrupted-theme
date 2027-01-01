/**
 * Animation Building Blocks
 * =========================
 * Ten modular animation components that compose into full transition scenes.
 * Each block follows the package-canonical API:
 *
 *   new ClassName(element, options)
 *   instance.start()   → starts the animation (async: resolves when done)
 *   instance.stop()    → cancels in-progress animation, leaves DOM in place
 *   instance.destroy() → full cleanup: cancel timers + remove DOM nodes
 *
 * Additionally, `play()` is available on every class as an async alias for
 * `start()` for callers that `await block.play()`.
 *
 * Building blocks:
 *   TitleDecoder, ProgressBar, ScanlineSweep, TerminalBoot, GlitchPulse
 *   ASCIIBorder, SystemDiagnostic, LoadingBarMulti, DataTransmission,
 *     TerminalPrompt
 *
 * Notes:
 *   - `lewdMode` option deprecated in favour of `nsfw` (one-time warn shim)
 *   - All charsets sourced from CorruptionCharsets (canonical JSON)
 *   - All timers tracked via TimerRegistry (clearAll() on stop/destroy)
 *   - document / requestAnimationFrame / setTimeout guarded for Node compat
 *
 * @module lib/animation-blocks
 * @see CORRUPTED_THEME_SPEC.md — Corruption Patterns reference
 */

import { CorruptionCharsets } from '../core/corruption-charsets.js';
import { seededRandom } from '../core/random-utils.js';
import { TimerRegistry } from '../core/timer-registry.js';

// ─── Shared helpers ────────────────────────────────────────────────────────────

const reduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// stop() intentionally leaves the last frame mounted. Release that frame
// and settle the previous run before replacing its DOM and promise handles.
function prepareReplay(block) {
  if (block._element) block.destroy();
  block._destroyed = false;
}

// A full-width glyph reserves cursor space even when the loader CSS is absent.
function cursor() {
  const block = document.createElement('span');
  block.textContent = '█';
  block.setAttribute('aria-hidden', 'true');
  if (!reduced()) block.animate?.([{ opacity: 1 }, { opacity: .2 }],
    { duration: 760, easing: 'steps(2, end)', iterations: Infinity });
  return block;
}

/**
 * Safe requestAnimationFrame — no-op if window/requestAnimationFrame is absent.
 * Returns the rAF id, or 0 in Node.
 * @param {Function} fn
 * @returns {number}
 */
function _raf(fn) {
  if (typeof requestAnimationFrame !== 'undefined') {
    return requestAnimationFrame(fn);
  }
  return 0;
}

/**
 * Safe cancelAnimationFrame — no-op in Node.
 * @param {number} id
 */
function _caf(id) {
  if (typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(id);
  }
}

/**
 * Build a single-char corrupt character from the canonical charsets.
 * Picks uniformly at random from katakana + symbols + blocks.
 * @returns {string}
 */
function _corruptChar() {
  const pool = CorruptionCharsets.katakana + CorruptionCharsets.symbols + CorruptionCharsets.blocks;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Return true if we have access to the DOM (browser / jsdom environment).
 * @returns {boolean}
 */
function _hasDom() {
  return typeof document !== 'undefined';
}

// ─── Deprecation shim helper ──────────────────────────────────────────────────

/**
 * Apply the lewdMode → nsfw deprecation shim for a given class.
 * @param {Function} Cls   — The class (for Cls._warnedLewdMode flag)
 * @param {Object}   opts  — The options object, mutated in place
 */
function _applyLewdModeShim(Cls, opts) {
  if (opts.lewdMode !== undefined) {
    if (!Cls._warnedLewdMode) {
      console.warn(`${Cls.name}: 'lewdMode' is deprecated. Use 'nsfw' instead.`);
      Cls._warnedLewdMode = true;
    }
    opts.nsfw = opts.lewdMode;
  }
}


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS 1: TitleDecoder
// Character-by-character decoding from corruption to clear text.
// Canonical pattern: "Character-by-Character Decoding" (CORRUPTED_THEME_SPEC.md §5.1)
// ═══════════════════════════════════════════════════════════════════════════════

export class TitleDecoder {
  /**
   * @param {HTMLElement|null} container  — Parent element to append title into
   * @param {Object}           [options]
   * @param {string}           [options.finalText='SYSTEM READY']  — Target text
   * @param {number}           [options.duration=2000]             — ms
   * @param {boolean}          [options.nsfw=false]                — include NSFW chars
   * @param {string}           [options.color='#ffffff']
   * @param {string}           [options.fontSize='48px']
   */
  constructor(container, options = {}) {
    _applyLewdModeShim(TitleDecoder, options);

    this.container = container;
    this._seed = options.seed ?? 0;
    this.options = {
      finalText: options.finalText || 'SYSTEM READY',
      duration:  options.duration  || 2000,
      nsfw:      options.nsfw      || false,
      color:     options.color     || '#ffffff',
      fontSize:  options.fontSize  || '48px',
    };

    this._element = null;
    this._timers  = new TimerRegistry();
    this._rafId   = 0;
    this._resolve = null;
    this._destroyed = false;
  }

  // ── Charset override (read-only, kept for tests that may inspect it) ──────
  static get KATAKANA() { return CorruptionCharsets.katakana; }
  static get SYMBOLS()  { return CorruptionCharsets.symbols; }
  static get BLOCKS()   { return CorruptionCharsets.blocks; }

  /** @returns {string} one random corrupt character */
  _randomCorruptChar(random = Math.random) {
    const pool = this.options.nsfw
      ? CorruptionCharsets.all
      : CorruptionCharsets.standard;
    return pool[Math.floor(random() * pool.length)];
  }

  /**
   * Start decoding animation.
   * @returns {Promise<void>} Resolves when animation completes and hold expires.
   */
  start() {
    prepareReplay(this);
    return new Promise((resolve) => {
      this._resolve = resolve;

      if (!_hasDom() || !this.container) {
        // Node / no container — resolve immediately
        this._resolve();
        this._resolve = null;
        return;
      }

      this._element = document.createElement('div');
      this._element.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: ${this.options.fontSize};
        font-family: 'Courier New', monospace;
        color: ${this.options.color};
        text-shadow: 0 0 6px ${this.options.color};
        letter-spacing: 4px;
        white-space: nowrap;
        z-index: 100;
      `;
      this.container.appendChild(this._element);

      const finalText  = this.options.finalText;
      // Reserve enough space for wide buffer glyphs during the decode.
      const chars      = Array.from(finalText);
      const maxWidth = this.container.clientWidth * .92;
      const size = parseFloat(this._element.ownerDocument.defaultView.getComputedStyle(this._element).fontSize);
      if (maxWidth && (size + 4) * chars.length > maxWidth) {
        this._element.style.letterSpacing = '0';
        this._element.style.fontSize = Math.min(size, maxWidth / chars.length) + 'px';
      }
      const totalChars = chars.length;
      const startTime  = Date.now();

      const motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
      const animate = () => {
        if (this._destroyed) return;

        const elapsed  = motion?.matches ? this.options.duration : Date.now() - startTime;
        const progress = Math.min(elapsed / this.options.duration, 1);
        const decoded  = Math.floor(progress * totalChars);

        const step = Math.floor(elapsed / 72);
        const random = seededRandom(this._seed + step);
        let display = '';
        for (let i = 0; i < chars.length; i++) {
          if (i < decoded) {
            display += chars[i];
          } else if (i === decoded) {
            display += random() > 0.5 ? chars[i] : this._randomCorruptChar(random);
          } else {
            display += this._randomCorruptChar(random);
          }
        }
        this._element.textContent = display;

        if (decoded < totalChars && step % 6 === 2) {
          this._element.style.textShadow = `
            0 0 6px ${this.options.color},
            2px 0 #d94f90,
            -2px 0 #00ffff
          `;
        } else {
          this._element.style.textShadow = `0 0 6px ${this.options.color}`;
        }

        if (progress < 1) {
          this._rafId = _raf(animate);
        } else {
          this._element.textContent = finalText;
          this._element.style.textShadow = `0 0 6px ${this.options.color}`;
          this._timers.setTimeout(() => {
            if (this._resolve) {
              this._resolve();
              this._resolve = null;
            }
          }, motion?.matches ? 0 : 500);
        }
      };

      this._rafId = _raf(animate);
    });
  }

  /** Alias for start(). */
  play() { return this.start(); }

  /** Cancel in-progress animation. Does not remove DOM nodes. */
  stop() {
    _caf(this._rafId);
    this._rafId = 0;
    this._timers.clearAll();
    if (this._resolve) {
      this._resolve();
      this._resolve = null;
    }
  }

  /** Full cleanup — cancel timers and remove DOM nodes. */
  destroy() {
    this.stop();
    if (this._element && this._element.parentNode) {
      this._element.parentNode.removeChild(this._element);
    }
    this._element  = null;
    this._destroyed = true;
  }
}

TitleDecoder._warnedLewdMode = false;


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS 2: ProgressBar
// Loading bar with glitch effects.
// ═══════════════════════════════════════════════════════════════════════════════

export class ProgressBar {
  /**
   * @param {HTMLElement|null} container
   * @param {Object}  [options]
   * @param {number}  [options.duration=2000]
   * @param {string}  [options.color='#ffffff']
   * @param {number}  [options.height=4]           — px
   * @param {string}  [options.position='bottom']  — 'top'|'bottom'
   * @param {boolean} [options.glitch=true]
   */
  constructor(container, options = {}) {
    _applyLewdModeShim(ProgressBar, options);

    this.container = container;
    this.options = {
      duration: options.duration  || 2000,
      color:    options.color     || '#ffffff',
      height:   options.height    || 4,
      position: options.position  || 'bottom',
      glitch:   options.glitch    !== false,
    };

    this._element   = null;
    this._bar       = null;
    this._timers    = new TimerRegistry();
    this._rafId     = 0;
    this._resolve   = null;
    this._destroyed = false;
  }

  start() {
    prepareReplay(this);
    return new Promise((resolve) => {
      this._resolve = resolve;

      if (!_hasDom() || !this.container) {
        this._resolve();
        this._resolve = null;
        return;
      }

      this._element = document.createElement('div');
      const posStyle = this.options.position === 'top' ? 'top: 0' : 'bottom: 0';
      this._element.style.cssText = `
        position: absolute;
        ${posStyle};
        left: 0;
        width: 100%;
        height: ${this.options.height}px;
        background: rgba(0, 0, 0, 0.5);
        border: 1px solid ${this.options.color};
        z-index: 99;
      `;

      this._bar = document.createElement('div');
      this._bar.style.cssText = `
        width: 0%;
        height: 100%;
        background: repeating-linear-gradient(90deg, transparent 0 15px, rgba(0,0,0,.45) 15px 16px), ${this.options.color};
        box-shadow: inset -2px 0 white;
      `;
      this._element.appendChild(this._bar);
      this.container.appendChild(this._element);

      const startTime = Date.now();
      const animate = () => {
        if (this._destroyed) return;

        const elapsed  = reduced() ? this.options.duration : Date.now() - startTime;
        const progress = Math.min(elapsed / this.options.duration, 1);

        this._bar.style.width = `${progress * 100}%`;

        const flash = this.options.glitch && progress < 1 && Math.floor(elapsed / 62) % 9 === 2;
        this._bar.style.boxShadow = `inset -2px 0 white, 0 0 ${flash ? 9 : 3}px ${this.options.color}`;

        if (progress < 1) {
          this._rafId = _raf(animate);
        } else {
          this._timers.setTimeout(() => {
            if (this._resolve) {
              this._resolve();
              this._resolve = null;
            }
          }, 200);
        }
      };

      this._rafId = _raf(animate);
    });
  }

  play() { return this.start(); }

  stop() {
    _caf(this._rafId);
    this._rafId = 0;
    this._timers.clearAll();
    if (this._resolve) {
      this._resolve();
      this._resolve = null;
    }
  }

  destroy() {
    this.stop();
    if (this._element && this._element.parentNode) {
      this._element.parentNode.removeChild(this._element);
    }
    this._element   = null;
    this._bar       = null;
    this._destroyed = true;
  }
}

ProgressBar._warnedLewdMode = false;


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS 3: ScanlineSweep
// Horizontal CRT-style scan line sweep.
// ═══════════════════════════════════════════════════════════════════════════════

export class ScanlineSweep {
  /**
   * @param {HTMLElement|null} container
   * @param {Object} [options]
   * @param {number} [options.duration=1500]
   * @param {string} [options.color='#ffffff']
   * @param {number} [options.sweeps=2]   — number of vertical passes
   */
  constructor(container, options = {}) {
    _applyLewdModeShim(ScanlineSweep, options);

    this.container = container;
    this.options = {
      duration: options.duration || 1500,
      color:    options.color    || '#ffffff',
      sweeps:   options.sweeps   || 2,
    };

    this._element   = null;
    this._timers    = new TimerRegistry();
    this._rafId     = 0;
    this._resolve   = null;
    this._destroyed = false;
  }

  start() {
    prepareReplay(this);
    return new Promise((resolve) => {
      this._resolve = resolve;

      if (!_hasDom() || !this.container) {
        this._resolve();
        this._resolve = null;
        return;
      }

      this._element = document.createElement('div');
      this._element.style.cssText = `
        position: absolute;
        left: 0;
        width: 100%;
        height: 44px;
        transform: translateY(-100%);
        pointer-events: none;
        background:
          linear-gradient(90deg, transparent 4%, white 45%, transparent 96%) bottom/100% 1px no-repeat,
          repeating-linear-gradient(0deg, transparent 0 2px, rgba(0,0,0,.5) 2px 3px),
          linear-gradient(to top, ${this.options.color}, transparent 2px),
          linear-gradient(to top, color-mix(in srgb, ${this.options.color} 28%, transparent), transparent);
        z-index: 98;
      `;
      this.container.appendChild(this._element);

      const startTime    = Date.now();
      const sweepDuration = this.options.duration / this.options.sweeps;

      const animate = () => {
        if (this._destroyed) return;

        const elapsed       = reduced() ? this.options.duration : Date.now() - startTime;
        const totalProgress = elapsed / this.options.duration;
        const sweepProgress = (elapsed % sweepDuration) / sweepDuration;

        this._element.style.top = `${sweepProgress * 100}%`;

        this._element.style.opacity = String(totalProgress >= 1 ? 0 :
          Math.min(1, sweepProgress * 12, (1 - sweepProgress) * 12));

        if (totalProgress < 1) {
          this._rafId = _raf(animate);
        } else {
          if (this._resolve) {
            this._resolve();
            this._resolve = null;
          }
        }
      };

      this._rafId = _raf(animate);
    });
  }

  play() { return this.start(); }

  stop() {
    _caf(this._rafId);
    this._rafId = 0;
    this._timers.clearAll();
    if (this._resolve) {
      this._resolve();
      this._resolve = null;
    }
  }

  destroy() {
    this.stop();
    if (this._element && this._element.parentNode) {
      this._element.parentNode.removeChild(this._element);
    }
    this._element   = null;
    this._destroyed = true;
  }
}

ScanlineSweep._warnedLewdMode = false;


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS 4: TerminalBoot
// Boot-sequence text lines with typewriter / cursor effect.
// ═══════════════════════════════════════════════════════════════════════════════

export class TerminalBoot {
  /**
   * @param {HTMLElement|null} container
   * @param {Object}   [options]
   * @param {number}   [options.duration=3000]
   * @param {string[]} [options.lines]    — array of boot log lines.
   *   Security warning. Rendered as raw HTML via innerHTML. Pass static/author-
   *   controlled content only. If lines could contain user input, escape
   *   HTML entities (`&`, `<`, `>`, `"`) before passing.
   * @param {string}   [options.color='#ffffff']
   * @param {string}   [options.fontSize='16px']
   */
  constructor(container, options = {}) {
    _applyLewdModeShim(TerminalBoot, options);

    this.container = container;
    this.options = {
      duration: options.duration || 3000,
      lines:    options.lines    || [
        '> INITIALIZING NEURAL MATRIX...',
        '> LOADING CORRUPTION PROTOCOLS...',
        '> CALIBRATING REALITY DISTORTION...',
        '> SYSTEM ONLINE',
      ],
      color:    options.color    || '#ffffff',
      fontSize: options.fontSize || '16px',
    };

    this._element   = null;
    this._timers    = new TimerRegistry();
    this._rafId     = 0;
    this._resolve   = null;
    this._destroyed = false;
  }

  start() {
    prepareReplay(this);
    return new Promise((resolve) => {
      this._resolve = resolve;

      if (!_hasDom() || !this.container) {
        this._resolve();
        this._resolve = null;
        return;
      }

      this._element = document.createElement('div');
      this._element.style.cssText = `
        position: absolute;
        top: 20px;
        left: 20px;
        font-family: 'Courier New', monospace;
        font-size: ${this.options.fontSize};
        color: ${this.options.color};
        text-shadow: 0 0 4px ${this.options.color};
        max-width: calc(100% - 64px);
        overflow-wrap: anywhere;
        line-height: 1.5;
        z-index: 100;
      `;
      this.container.appendChild(this._element);

      const lines = this.options.lines;
      const timePerLine = this.options.duration / Math.max(1, lines.length);
      const startTime = Date.now();
      const caret = cursor();
      let shown = 0;
      const animate = () => {
        if (this._destroyed) return;
        const elapsed = reduced() ? this.options.duration : Date.now() - startTime;
        const active = Math.floor(elapsed / timePerLine);
        while (shown <= active && shown < lines.length) {
          const row = document.createElement('div');
          // eslint-disable-next-line no-unsanitized/property -- options.lines is raw HTML by documented contract (SECURITY.md)
          row.innerHTML = lines[shown++];
          this._element.appendChild(row);
          row.appendChild(caret);
        }
        if (active < lines.length) {
          this._rafId = _raf(animate);
        } else {
          caret.remove();
          this._timers.setTimeout(() => {
            if (this._resolve) {
              this._resolve();
              this._resolve = null;
            }
          }, 300);
        }
      };

      this._rafId = _raf(animate);
    });
  }

  play() { return this.start(); }

  stop() {
    _caf(this._rafId);
    this._rafId = 0;
    this._timers.clearAll();
    if (this._resolve) {
      this._resolve();
      this._resolve = null;
    }
  }

  destroy() {
    this.stop();
    if (this._element && this._element.parentNode) {
      this._element.parentNode.removeChild(this._element);
    }
    this._element   = null;
    this._destroyed = true;
  }
}

TerminalBoot._warnedLewdMode = false;


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS 5: GlitchPulse
// Full-screen corruption pulse with random glitch bars.
// ═══════════════════════════════════════════════════════════════════════════════

export class GlitchPulse {
  /**
   * @param {HTMLElement|null} container
   * @param {Object} [options]
   * @param {number} [options.duration=1000]
   * @param {number} [options.intensity=0.5]  — max bar opacity
   * @param {string} [options.color='#ff00ff'] — CSS color value; values
   *   outside the safe color charset fall back to the default (the string is
   *   assigned to a CSS gradient)
   */
  constructor(container, options = {}) {
    _applyLewdModeShim(GlitchPulse, options);

    this.container = container;
    this._seed = options.seed ?? 0;
    this.options = {
      duration:  options.duration  || 1000,
      intensity: options.intensity ?? 0.5,
      color:     /^[#a-zA-Z0-9(),.%\s-]+$/.test(options.color || '')
        ? options.color : '#ff00ff',
    };

    this._element   = null;
    this._timers    = new TimerRegistry();
    this._rafId     = 0;
    this._resolve   = null;
    this._destroyed = false;
  }

  start() {
    prepareReplay(this);
    return new Promise((resolve) => {
      this._resolve = resolve;

      if (!_hasDom() || !this.container) {
        this._resolve();
        this._resolve = null;
        return;
      }

      this._element = document.createElement('div');
      this._element.style.cssText = `
        position: absolute;
        top: 0; left: 0;
        width: 100%; height: 100%;
        pointer-events: none;
        z-index: 97;
        overflow: hidden;
        mix-blend-mode: screen;
      `;
      this.container.appendChild(this._element);

      const startTime = Date.now();
      this._step = -1;
      const animate = () => {
        if (this._destroyed) return;

        const elapsed  = reduced() ? this.options.duration : Date.now() - startTime;
        const progress = elapsed / this.options.duration;

        if (progress < 1) {
          // Hold each tear for multiple refreshes. Keep the gaps between
          // rows transparent so the underlying scene stays recognizable.
          const step = Math.floor(elapsed / 60);
          if (step !== this._step) {
            this._step = step;
            this._element.replaceChildren();
            const rng = seededRandom(this._seed + step);
            const envelope = Math.sin(Math.PI * progress) * this.options.intensity;
            for (let i = 0; i < 3; i++) {
              const y = rng() * 94, x = rng() * 65;
              for (let j = 0; j < 5; j++) {
                const strip = document.createElement('div');
                strip.style.cssText = `
                  position:absolute;top:calc(${y}% + ${j * 3}px);
                  left:${x + rng() * 5}%;width:${rng() * 26 + 3}%;
                  height:${j === 0 ? 4 : 1}px;
                  background:linear-gradient(90deg,${this.options.color},transparent);
                  border-left:2px solid ${j % 2 ? '#00ffff' : 'white'};
                  opacity:${envelope * (1 - .14 * j)};
                `;
                this._element.appendChild(strip);
              }
            }
          }
          this._rafId = _raf(animate);
        } else {
          this._element.replaceChildren();
          if (this._resolve) {
            this._resolve();
            this._resolve = null;
          }
        }
      };

      this._rafId = _raf(animate);
    });
  }

  play() { return this.start(); }

  stop() {
    _caf(this._rafId);
    this._rafId = 0;
    this._timers.clearAll();
    if (this._resolve) {
      this._resolve();
      this._resolve = null;
    }
  }

  destroy() {
    this.stop();
    if (this._element && this._element.parentNode) {
      this._element.parentNode.removeChild(this._element);
    }
    this._element   = null;
    this._destroyed = true;
  }
}

GlitchPulse._warnedLewdMode = false;


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS 6: ASCIIBorder
// Terminal-style box border drawn with Unicode box-drawing characters.
// Supports single, double, heavy, and rounded styles; three draw orders.
// ═══════════════════════════════════════════════════════════════════════════════

export class ASCIIBorder {
  /**
   * @param {HTMLElement|null} container
   * @param {Object} [options]
   * @param {number} [options.duration=1500]
   * @param {string} [options.color='#ff8c00']
   * @param {number} [options.thickness=2]        — unused in current impl (visual scale)
   * @param {string} [options.style='double']      — 'single'|'double'|'heavy'|'rounded'
   * @param {number} [options.padding=20]
   * @param {string} [options.drawOrder='clockwise'] — 'clockwise'|'simultaneous'|'corners-first'
   */
  constructor(container, options = {}) {
    _applyLewdModeShim(ASCIIBorder, options);

    this.container = container;
    this.options = {
      duration:  options.duration  || 1500,
      color:     options.color     || '#ff8c00',
      thickness: options.thickness || 2,
      style:     options.style     || 'double',
      padding:   options.padding   || 20,
      drawOrder: options.drawOrder || 'clockwise',
    };

    this._element   = null;
    this._borders   = { top: null, right: null, bottom: null, left: null };
    this._corners   = { tl: null, tr: null, br: null, bl: null };
    this._timers    = new TimerRegistry();
    this._rafId     = 0;
    this._resolve   = null;
    this._destroyed = false;
  }

  static get CHARS() {
    return {
      single:  { h: '─', v: '│', tl: '┌', tr: '┐', br: '┘', bl: '└' },
      double:  { h: '═', v: '║', tl: '╔', tr: '╗', br: '╝', bl: '╚' },
      heavy:   { h: '━', v: '┃', tl: '┏', tr: '┓', br: '┛', bl: '┗' },
      rounded: { h: '─', v: '│', tl: '╭', tr: '╮', br: '╯', bl: '╰' },
    };
  }

  start() {
    prepareReplay(this);
    return new Promise((resolve) => {
      this._resolve = resolve;

      if (!_hasDom() || !this.container) {
        this._resolve();
        this._resolve = null;
        return;
      }

      const chars   = ASCIIBorder.CHARS[this.options.style] || ASCIIBorder.CHARS.double;
      const { padding, color } = this.options;

      this._element = document.createElement('div');
      this._element.style.cssText = `
        position: absolute;
        top: ${padding}px; left: ${padding}px;
        right: ${padding}px; bottom: ${padding}px;
        pointer-events: none;
        z-index: 100;
      `;
      this.container.appendChild(this._element);

      // Corners
      const cornerDefs = [
        { key: 'tl', char: chars.tl, css: 'top: 0; left: 0;' },
        { key: 'tr', char: chars.tr, css: 'top: 0; right: 0;' },
        { key: 'br', char: chars.br, css: 'bottom: 0; right: 0;' },
        { key: 'bl', char: chars.bl, css: 'bottom: 0; left: 0;' },
      ];
      cornerDefs.forEach(({ key, char, css }) => {
        const el = document.createElement('div');
        el.style.cssText = `
          position: absolute; ${css}
          font-family: 'Courier New', monospace;
          font-size: 24px; line-height: 1; color: ${color};
          text-shadow: 0 0 4px ${color};
          opacity: 0; will-change: opacity;
        `;
        el.textContent = char;
        this._element.appendChild(el);
        this._corners[key] = el;
      });

      // Edge borders
      const screenW = this.container.clientWidth;
      const screenH = this.container.clientHeight;
      const hLength = (screenW - padding * 2 - 60) / 15;
      const vLength = (screenH - padding * 2 - 60) / 30;

      const borderDefs = [
        { key: 'top',    char: chars.h, css: `top: 0; left: 30px; right: 30px; display: flex; justify-content: space-around;`,           len: hLength },
        { key: 'bottom', char: chars.h, css: `bottom: 0; left: 30px; right: 30px; display: flex; justify-content: space-around;`,        len: hLength },
        { key: 'left',   char: chars.v, css: `left: 0; top: 30px; bottom: 30px; display: flex; flex-direction: column; justify-content: space-around;`, len: vLength },
        { key: 'right',  char: chars.v, css: `right: 0; top: 30px; bottom: 30px; display: flex; flex-direction: column; justify-content: space-around;`, len: vLength },
      ];
      borderDefs.forEach(({ key, char, css, len }) => {
        const el = document.createElement('div');
        el.style.cssText = `
          position: absolute; ${css}
          font-family: 'Courier New', monospace;
          font-size: 24px; line-height: 1; color: ${color};
          text-shadow: 0 0 4px ${color};
          opacity: 0; will-change: opacity;
        `;
        for (let i = 0; i < Math.floor(len); i++) {
          const span = document.createElement('span');
          span.textContent = char;
          span.style.opacity = i % 6 === 0 ? '1' : '.58';
          el.appendChild(span);
        }
        this._element.appendChild(el);
        this._borders[key] = el;
      });

      const startTime = Date.now();
      const animate = () => {
        if (this._destroyed) return;

        const elapsed  = reduced() ? this.options.duration : Date.now() - startTime;
        const progress = Math.min(elapsed / this.options.duration, 1.0);

        if (this.options.drawOrder === 'corners-first') {
          if (progress < 0.3) {
            const cp = progress / 0.3;
            Object.values(this._corners).forEach(c => { c.style.opacity = String(cp); });
          } else {
            Object.values(this._corners).forEach(c => { c.style.opacity = '1'; });
            const ep = (progress - 0.3) / 0.7;
            Object.values(this._borders).forEach(b => { b.style.opacity = String(ep); });
          }
        } else if (this.options.drawOrder === 'clockwise') {
          const segments        = 8;
          const segDuration     = 1.0 / segments;
          const currentSegment  = Math.floor(progress / segDuration);
          const segProgress     = (progress % segDuration) / segDuration;
          const order = [
            this._corners.tl, this._borders.top,    this._corners.tr, this._borders.right,
            this._corners.br, this._borders.bottom, this._corners.bl, this._borders.left,
          ];
          order.forEach((el, idx) => {
            if (!el) return;
            if (idx < currentSegment) {
              el.style.opacity = '1';
            } else if (idx === currentSegment) {
              el.style.opacity = String(segProgress);
            } else {
              el.style.opacity = '0';
            }
          });
        } else {
          // simultaneous
          Object.values(this._corners).forEach(c => { c.style.opacity = String(progress); });
          Object.values(this._borders).forEach(b => { b.style.opacity = String(progress); });
        }

        if (progress < 1.0) {
          this._rafId = _raf(animate);
        } else {
          this._timers.setTimeout(() => {
            if (this._resolve) {
              this._resolve();
              this._resolve = null;
            }
          }, 100);
        }
      };

      this._rafId = _raf(animate);
    });
  }

  play() { return this.start(); }

  stop() {
    _caf(this._rafId);
    this._rafId = 0;
    this._timers.clearAll();
    if (this._resolve) {
      this._resolve();
      this._resolve = null;
    }
  }

  destroy() {
    this.stop();
    if (this._element && this._element.parentNode) {
      this._element.parentNode.removeChild(this._element);
    }
    this._element   = null;
    this._destroyed = true;
  }
}

ASCIIBorder._warnedLewdMode = false;


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS 7: SystemDiagnostic
// Scrolling diagnostic log lines with fade-in and optional cursor blink.
// ═══════════════════════════════════════════════════════════════════════════════

export class SystemDiagnostic {
  /**
   * @param {HTMLElement|null} container
   * @param {Object}   [options]
   * @param {number}   [options.duration=3000]
   * @param {string[]} [options.lines]    — array of diagnostic log lines.
   *   Security warning. Rendered as raw HTML via innerHTML. Pass static/author-
   *   controlled content only. If lines could contain user input, escape
   *   HTML entities (`&`, `<`, `>`, `"`) before passing.
   * @param {string}   [options.color='#00ff00']
   * @param {string}   [options.position='left']   — 'left'|'right'|'center'
   * @param {string}   [options.fontSize='16px']
   * @param {number}   [options.scrollSpeed=1.0]   — multiplier (0.5=slow, 2.0=fast)
   * @param {boolean}  [options.plainText=false] — render lines literally, including angle brackets
   * @param {boolean}  [options.showCursor=true]
   */
  constructor(container, options = {}) {
    _applyLewdModeShim(SystemDiagnostic, options);

    this.container = container;
    this.options = {
      duration:    options.duration    || 3000,
      lines:       options.lines       || [
        '> INITIALIZING NEURAL CORE...',
        '> LOADING CORRUPTION PROTOCOLS...',
        '> ESTABLISHING ABYSS CONNECTION...',
        '> CALIBRATING REALITY MATRIX...',
        '> SYSTEM CHECK: OK',
        '> MEMORY SCAN: COMPLETE',
        '> CORRUPTION LEVEL: 89%',
        '> READY FOR DEPLOYMENT',
      ],
      color:       options.color       || '#00ff00',
      position:    options.position    || 'left',
      fontSize:    options.fontSize    || '16px',
      scrollSpeed: options.scrollSpeed || 1.0,
      plainText:   options.plainText ?? false,
      showCursor:  options.showCursor  !== undefined ? options.showCursor : true,
    };

    this._element      = null;
    this._lineElements = [];
    this._timers       = new TimerRegistry();
    this._rafId        = 0;
    this._resolve      = null;
    this._destroyed    = false;
  }

  start() {
    prepareReplay(this);
    return new Promise((resolve) => {
      this._resolve = resolve;

      if (!_hasDom() || !this.container) {
        this._resolve();
        this._resolve = null;
        return;
      }

      const { lines, color, position, fontSize, showCursor } = this.options;
      this._element = document.createElement('div');

      const positionStyles = {
        left:   'left: 40px; text-align: left;',
        right:  'right: 40px; text-align: right;',
        center: 'left: 50%; transform: translateX(-50%); text-align: center;',
      };

      this._element.style.cssText = `
        position: absolute;
        top: 12%;
        ${positionStyles[position] || positionStyles.left}
        font-family: 'Courier New', monospace;
        font-size: ${fontSize};
        color: ${color};
        text-shadow: 0 0 4px ${color};
        max-width: calc(100% - 64px);
        overflow-wrap: anywhere;
        line-height: 1.5;
        z-index: 101;
        pointer-events: none;
      `;
      this.container.appendChild(this._element);

      const timePerLine = this.options.duration * .8 / Math.max(1, lines.length);
      const startTime = Date.now();
      const caret = showCursor ? cursor() : null;
      const animate = () => {
        if (this._destroyed) return;
        const elapsed = reduced() ? this.options.duration : Date.now() - startTime;
        const scan = elapsed >= this.options.duration ? lines.length : elapsed / timePerLine * this.options.scrollSpeed;
        const index = Math.floor(scan);
        while (this._lineElements.length <= index && this._lineElements.length < lines.length) {
          const previous = this._lineElements.at(-1);
          if (previous) previous.style.opacity = '1';
          const row = document.createElement('div');
          const line = lines[this._lineElements.length];
          if (this.options.plainText) row.textContent = line;
          else {
            // eslint-disable-next-line no-unsanitized/property -- documented trusted HTML contract for SystemDiagnostic.lines
            row.innerHTML = line;
          }
          if (caret) row.appendChild(caret);
          this._element.appendChild(row);
          this._lineElements.push(row);
        }
        if (index < lines.length) {
          this._lineElements[index].style.opacity = String(Math.min(1, (scan - index) * 3));
          this._rafId = _raf(animate);
        } else {
          caret?.remove();
          if (lines.length) this._lineElements.at(-1).style.opacity = '1';
          this._timers.setTimeout(() => {
            if (this._resolve) {
              this._resolve();
              this._resolve = null;
            }
          }, 200);
        }
      };

      this._rafId = _raf(animate);
    });
  }

  play() { return this.start(); }

  stop() {
    _caf(this._rafId);
    this._rafId = 0;
    this._timers.clearAll();
    if (this._resolve) {
      this._resolve();
      this._resolve = null;
    }
  }

  destroy() {
    this.stop();
    if (this._element && this._element.parentNode) {
      this._element.parentNode.removeChild(this._element);
    }
    this._element      = null;
    this._lineElements = [];
    this._destroyed    = true;
  }
}

SystemDiagnostic._warnedLewdMode = false;


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS 8: LoadingBarMulti
// Multiple labelled loading bars with individual speeds, scanline shimmer, and
// optional glitch stutter.
// ═══════════════════════════════════════════════════════════════════════════════

export class LoadingBarMulti {
  /**
   * @param {HTMLElement|null} container
   * @param {Object}   [options]
   * @param {number}   [options.duration=3000]
   * @param {Array}    [options.bars]             — array of { label, speed, color }
   * @param {number}   [options.width=400]
   * @param {number}   [options.height=20]
   * @param {string}   [options.position='center'] — 'center'|'bottom'|'top'
   * @param {boolean}  [options.showPercentage=true]
   * @param {boolean}  [options.glitchEffect=true]
   */
  constructor(container, options = {}) {
    _applyLewdModeShim(LoadingBarMulti, options);

    this.container = container;
    this.options = {
      duration:       options.duration       || 3000,
      bars:           options.bars           || [
        { label: 'NEURAL CORE',      speed: 1.0, color: '#ff8c00' },
        { label: 'MEMORY BANKS',     speed: 0.8, color: '#00ffff' },
        { label: 'CORRUPTION MODULE',speed: 1.2, color: '#8b5cf6' },
        { label: 'REALITY MATRIX',   speed: 0.9, color: '#00ff00' },
      ],
      width:          options.width          || 400,
      height:         options.height         || 20,
      position:       options.position       || 'center',
      showPercentage: options.showPercentage !== undefined ? options.showPercentage : true,
      glitchEffect:   options.glitchEffect   !== undefined ? options.glitchEffect   : true,
    };

    this._element      = null;
    this._barElements  = [];
    this._timers       = new TimerRegistry();
    this._rafId        = 0;
    this._resolve      = null;
    this._destroyed    = false;
  }

  start() {
    prepareReplay(this);
    return new Promise((resolve) => {
      this._resolve = resolve;

      if (!_hasDom() || !this.container) {
        this._resolve();
        this._resolve = null;
        return;
      }

      const { bars, width, height, position, showPercentage, glitchEffect } = this.options;

      this._element = document.createElement('div');
      const posStyles = {
        center: 'top: 50%; left: 50%; transform: translate(-50%, -50%);',
        bottom: 'bottom: 100px; left: 50%; transform: translateX(-50%);',
        top:    'top: 100px; left: 50%; transform: translateX(-50%);',
      };
      this._element.style.cssText = `
        position: absolute;
        ${posStyles[position] || posStyles.center}
        z-index: 101;
        pointer-events: none;
      `;
      this.container.appendChild(this._element);

      const slowest = Math.min(1, ...bars.map(bar => bar.speed > 0 ? bar.speed : 1));
      bars.forEach((barConfig) => {
        const barContainer = document.createElement('div');
        barContainer.style.cssText = `
          margin: 15px 0;
          font-family: 'Courier New', monospace;
          font-size: 14px;
        `;

        const label = document.createElement('div');
        label.style.cssText = `
          color: ${barConfig.color};
          text-shadow: 0 0 3px ${barConfig.color};
          margin-bottom: 5px;
          letter-spacing: 2px;
        `;
        label.textContent = barConfig.label;
        barContainer.appendChild(label);

        const barBg = document.createElement('div');
        barBg.style.cssText = `
          width: ${Math.min(width, this.container.clientWidth - 40)}px; height: ${height}px;
          background: rgba(0, 0, 0, 0.8);
          border: 1px solid ${barConfig.color};
          box-shadow: 0 0 4px ${barConfig.color};
          position: relative; overflow: hidden;
        `;

        const barFill = document.createElement('div');
        barFill.style.cssText = `
          height: 100%; width: 0%;
          background: repeating-linear-gradient(90deg, transparent 0 12px, rgba(0,0,0,.45) 12px 14px), ${barConfig.color};
          box-shadow: inset -2px 0 white;
          overflow: hidden;
          will-change: width;
          position: relative;
        `;

        const scanline = document.createElement('div');
        scanline.style.cssText = `
          position: absolute; top: 0; left: -50%; width: 50%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent);
          will-change: transform;
        `;
        barFill.appendChild(scanline);
        barBg.appendChild(barFill);

        let percentText = null;
        if (showPercentage) {
          percentText = document.createElement('div');
          percentText.style.cssText = `
            position: absolute; top: 50%; right: 10px;
            transform: translateY(-50%);
            color: #fff; font-weight: bold; padding: 0 4px; background: rgba(0,0,0,.75);
            text-shadow: 0 0 3px ${barConfig.color};
            font-size: 12px;
          `;
          percentText.textContent = '0%';
          barBg.appendChild(percentText);
        }

        barContainer.appendChild(barBg);
        this._element.appendChild(barContainer);
        this._barElements.push({ fill: barFill, scanline, percent: percentText, config: barConfig });
      });

      const startTime = Date.now();
      const animate = () => {
        if (this._destroyed) return;

        const elapsed      = reduced() ? this.options.duration : Date.now() - startTime;
        const baseProgress = elapsed / this.options.duration;
        let   allComplete  = true;

        this._barElements.forEach((bar) => {
          const barProgress = Math.min(baseProgress * (bar.config.speed > 0 ? bar.config.speed : 1) / slowest, 1);
          if (barProgress < 1.0) allComplete = false;

          bar.fill.style.width = `${barProgress * 100}%`;
          if (bar.percent) {
            bar.percent.textContent = `${Math.floor(barProgress * 100)}%`;
          }

          const scanPos = barProgress * 300;
          bar.scanline.style.transform = `translateX(${scanPos}%)`;

          if (glitchEffect && barProgress < 1 && Math.floor(barProgress * 60) === 37) {
            bar.fill.style.opacity = '0.7';
            this._timers.setTimeout(() => { bar.fill.style.opacity = '1'; }, 50);
          }
        });

        if (!allComplete) {
          this._rafId = _raf(animate);
        } else {
          this._timers.setTimeout(() => {
            if (this._resolve) {
              this._resolve();
              this._resolve = null;
            }
          }, 300);
        }
      };

      this._rafId = _raf(animate);
    });
  }

  play() { return this.start(); }

  stop() {
    _caf(this._rafId);
    this._rafId = 0;
    this._timers.clearAll();
    if (this._resolve) {
      this._resolve();
      this._resolve = null;
    }
  }

  destroy() {
    this.stop();
    if (this._element && this._element.parentNode) {
      this._element.parentNode.removeChild(this._element);
    }
    this._element     = null;
    this._barElements = [];
    this._destroyed   = true;
  }
}

LoadingBarMulti._warnedLewdMode = false;


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS 9: DataTransmission
// Streaming data-packet animation — rows or columns of light pulses that
// traverse the container and a live data-rate counter.
// ═══════════════════════════════════════════════════════════════════════════════

export class DataTransmission {
  /**
   * @param {HTMLElement|null} container
   * @param {Object}  [options]
   * @param {number}  [options.duration=2500]
   * @param {string}  [options.color='#ffffff']
   * @param {string}  [options.direction='horizontal'] — 'horizontal'|'vertical'
   * @param {number}  [options.packetCount=20]
   * @param {number}  [options.packetSize=6]           — px
   * @param {boolean} [options.showDataRate=true]
   */
  constructor(container, options = {}) {
    _applyLewdModeShim(DataTransmission, options);

    this.container = container;
    this._seed = options.seed ?? 0;
    this.options = {
      duration:     options.duration     || 2500,
      color:        options.color        || '#ffffff',
      direction:    options.direction    || 'horizontal',
      packetCount:  options.packetCount  || 20,
      packetSize:   options.packetSize   || 6,
      showDataRate: options.showDataRate !== undefined ? options.showDataRate : true,
    };

    this._element   = null;
    this._packets   = [];
    this._timers    = new TimerRegistry();
    this._rafId     = 0;
    this._resolve   = null;
    this._destroyed = false;
  }

  start() {
    prepareReplay(this);
    return new Promise((resolve) => {
      this._resolve = resolve;

      if (!_hasDom() || !this.container) {
        this._resolve();
        this._resolve = null;
        return;
      }

      const { color, direction, packetCount, packetSize, showDataRate } = this.options;

      this._element = document.createElement('div');
      this._element.style.cssText = `
        position: absolute;
        top: 0; left: 0;
        width: 100%; height: 100%;
        z-index: 100;
        pointer-events: none;
      `;
      this.container.appendChild(this._element);

      let dataRateDisplay = null;
      if (showDataRate) {
        dataRateDisplay = document.createElement('div');
        dataRateDisplay.style.cssText = `
          position: absolute;
          top: 20px; right: 20px;
          font-family: 'Courier New', monospace;
          font-size: 14px;
          color: ${color};
          text-shadow: 0 0 4px ${color};
        `;
        dataRateDisplay.textContent = 'DATA RATE: 0 KB/s';
        this._element.appendChild(dataRateDisplay);
      }

      const screenW = this._element.clientWidth;
      const screenH = this._element.clientHeight;

      const random = seededRandom(this._seed);
      for (let i = 0; i < packetCount; i++) {
        const packet = document.createElement('div');

        const horizontal = direction === 'horizontal';
        const length = packetSize * (6 + random() * 11);
        const lane = 16 + 68 * i / packetCount;
        packet.style.cssText = `
          position: absolute;
          left: ${horizontal ? -length + 'px' : lane + '%'};
          top: ${horizontal ? lane + '%' : -length + 'px'};
          width: ${horizontal ? length : packetSize * .45}px;
          height: ${horizontal ? packetSize * .45 : length}px;
          background: linear-gradient(${horizontal ? 90 : 180}deg, transparent, ${color} 85%, white 98%);
          filter: drop-shadow(0 0 3px ${color});
          will-change: transform;
        `;

        this._element.appendChild(packet);
        this._packets.push({
          element: packet, length,
          delay:   i * Math.min(50, this.options.duration * .35 / packetCount),
          speed:   .78 + random() * .44,
        });
      }

      const startTime = Date.now();
      const motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
      const animate = () => {
        if (this._destroyed) return;

        const elapsed  = motion?.matches ? this.options.duration : Date.now() - startTime;
        const progress = Math.min(elapsed / this.options.duration, 1.0);

        this._packets.forEach((pkt) => {
          const pktElapsed  = Math.max(0, elapsed - pkt.delay);
          const pktProgress = Math.min(pktElapsed / (this.options.duration - pkt.delay), 1) ** pkt.speed;

          if (direction === 'horizontal') {
            const xPos = pktProgress * (screenW + pkt.length);
            pkt.element.style.transform = `translateX(${xPos}px)`;
          } else {
            const yPos = pktProgress * (screenH + pkt.length);
            pkt.element.style.transform = `translateY(${yPos}px)`;
          }

          if (pktProgress > 0.9) {
            pkt.element.style.opacity = String((1.0 - pktProgress) * 10);
          }
        });

        if (dataRateDisplay) {
          const rate = Math.floor(progress * 9999);
          dataRateDisplay.textContent = `DATA RATE: ${rate.toLocaleString()} KB/s`;
        }

        if (progress < 1.0) {
          this._rafId = _raf(animate);
        } else {
          this._timers.setTimeout(() => {
            if (this._resolve) {
              this._resolve();
              this._resolve = null;
            }
          }, motion?.matches ? 0 : 200);
        }
      };

      this._rafId = _raf(animate);
    });
  }

  play() { return this.start(); }

  stop() {
    _caf(this._rafId);
    this._rafId = 0;
    this._timers.clearAll();
    if (this._resolve) {
      this._resolve();
      this._resolve = null;
    }
  }

  destroy() {
    this.stop();
    if (this._element && this._element.parentNode) {
      this._element.parentNode.removeChild(this._element);
    }
    this._element   = null;
    this._packets   = [];
    this._destroyed = true;
  }
}

DataTransmission._warnedLewdMode = false;


// ═══════════════════════════════════════════════════════════════════════════════
// CLASS 10: TerminalPrompt
// Character-by-character typewriter of command strings with blinking cursor.
// ═══════════════════════════════════════════════════════════════════════════════

export class TerminalPrompt {
  /**
   * @param {HTMLElement|null} container
   * @param {Object}   [options]
   * @param {number}   [options.duration=2000]        — total typing time when fitDuration is enabled
   * @param {boolean}  [options.fitDuration=false]    — scale the command sequence to duration
   * @param {string[]} [options.commands]             — lines to type
   * @param {string}   [options.color='#00ff00']
   * @param {string}   [options.position='bottom-left'] — 'bottom-left'|'top-left'|'center'
   * @param {string}   [options.fontSize='16px']
   * @param {number}   [options.typingSpeed=50]       — ms per character
   */
  constructor(container, options = {}) {
    _applyLewdModeShim(TerminalPrompt, options);

    this.container = container;
    this.options = {
      duration:     options.duration     || 2000,
      commands:     options.commands     || [
        'celeste@abyss:~$ sudo init neural_core',
        '> Loading corruption protocols...',
        '> Establishing connection to the void...',
        '> System ready. All resistance is futile.',
      ],
      color:        options.color        || '#00ff00',
      position:     options.position     || 'bottom-left',
      fontSize:     options.fontSize     || '16px',
      typingSpeed:  options.typingSpeed  || 50,
      fitDuration:  options.fitDuration ?? false,
    };

    this._element      = null;
    this._lineElements = [];
    this._timers       = new TimerRegistry();
    this._rafId        = 0;
    this._resolve      = null;
    this._currentLine  = 0;
    this._currentChar  = 0;
    this._destroyed    = false;
  }

  start() {
    prepareReplay(this);
    return new Promise((resolve) => {
      this._resolve      = resolve;
      this._currentLine  = 0;
      this._currentChar  = 0;

      if (!_hasDom() || !this.container) {
        this._resolve();
        this._resolve = null;
        return;
      }

      const { commands, color, position, fontSize } = this.options;
      this._element = document.createElement('div');

      const posStyles = {
        'bottom-left': 'bottom: 40px; left: 40px;',
        'top-left':    'top: 40px; left: 40px;',
        'center':      'top: 50%; left: 50%; transform: translate(-50%, -50%);',
      };

      this._element.style.cssText = `
        position: absolute;
        ${posStyles[position] || posStyles['bottom-left']}
        font-family: 'Courier New', monospace;
        font-size: ${fontSize};
        color: ${color};
        text-shadow: 0 0 4px ${color};
        line-height: 1.6;
        z-index: 102;
        background: rgba(0, 0, 0, 0.9);
        padding: 20px;
        border: 1px solid ${color}; border-left-width: 3px;
        box-shadow: 0 0 5px ${color};
        pointer-events: none;
        max-width: min(600px, 100% - 80px); box-sizing: border-box; overflow-wrap: anywhere;
      `;
      this.container.appendChild(this._element);

      const started = Date.now();
      const total = commands.reduce((sum, line) => sum + Math.max(1, line.length), 0);
      let typed = 0;
      const caret = cursor();

      const animate = () => {
        if (this._destroyed) return;

        const now = Date.now();

        const duration = this.options.fitDuration ? this.options.duration : total * this.options.typingSpeed;
        const target = reduced() || duration <= 0 ? total : Math.floor((now - started) / duration * total);
        while (typed < target && this._currentLine < commands.length) {
          typed++;
          if (!this._lineElements[this._currentLine]) {
            const div = document.createElement('div');
            this._element.appendChild(div);
            this._lineElements[this._currentLine] = div;
          }

          const command     = commands[this._currentLine];
          const displayText = command.substring(0, this._currentChar + 1);
          const lineEl = this._lineElements[this._currentLine];
          lineEl.textContent = displayText;
          lineEl.appendChild(caret);

          this._currentChar++;

          if (this._currentChar >= command.length) {
            this._lineElements[this._currentLine].textContent = command;
            this._currentLine++;
            this._currentChar = 0;
          }
        }

        if (this._currentLine < commands.length) {
          this._rafId = _raf(animate);
        } else {
          this._timers.setTimeout(() => {
            if (this._resolve) {
              this._resolve();
              this._resolve = null;
            }
          }, 500);
        }
      };

      this._rafId = _raf(animate);
    });
  }

  play() { return this.start(); }

  stop() {
    _caf(this._rafId);
    this._rafId = 0;
    this._timers.clearAll();
    if (this._resolve) {
      this._resolve();
      this._resolve = null;
    }
  }

  destroy() {
    this.stop();
    if (this._element && this._element.parentNode) {
      this._element.parentNode.removeChild(this._element);
    }
    this._element      = null;
    this._lineElements = [];
    this._destroyed    = true;
  }
}

TerminalPrompt._warnedLewdMode = false;


// ═══════════════════════════════════════════════════════════════════════════════
// COMPOSITION HELPERS
// Combine multiple blocks into full transition scenes.
// ═══════════════════════════════════════════════════════════════════════════════

// Advanced blocks implement play() only. Keep start() for external adapters.
async function runBlock(block) {
  return typeof block.start === 'function' ? block.start() : block.play();
}

async function runAndDestroy(block) {
  try {
    await runBlock(block);
  } finally {
    block.destroy();
  }
}

/**
 * Play multiple animation blocks in parallel.
 * Calls destroy() on each block when all complete.
 * @param {Array} blocks
 * @returns {Promise<void>}
 */
export async function playParallel(blocks) {
  try {
    await Promise.all(blocks.map(runBlock));
  } finally {
    blocks.forEach(block => block.destroy());
  }
}

/**
 * Play multiple animation blocks sequentially.
 * Calls destroy() on each block as it completes.
 * @param {Array} blocks
 * @returns {Promise<void>}
 */
export async function playSequence(blocks) {
  for (const block of blocks) await runAndDestroy(block);
}

/**
 * Play blocks with staggered start times.
 * @param {Array}  blocks
 * @param {number} [staggerDelay=200] — ms between each block start
 * @returns {Promise<void>}
 */
export async function playStaggered(blocks, staggerDelay = 200) {
  await Promise.all(blocks.map(async (block, index) => {
    await new Promise(resolve => setTimeout(resolve, index * staggerDelay));
    await runAndDestroy(block);
  }));
}


// ─── CJS interop ──────────────────────────────────────────────────────────────
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TitleDecoder,
    ProgressBar,
    ScanlineSweep,
    TerminalBoot,
    GlitchPulse,
    ASCIIBorder,
    SystemDiagnostic,
    LoadingBarMulti,
    DataTransmission,
    TerminalPrompt,
    playParallel,
    playSequence,
    playStaggered,
  };
}

/* ─────────────────────────────────────────────────────────────────────────
   Additional animation-block classes re-exported from internal implementation
   modules to keep a single import surface.
   ───────────────────────────────────────────────────────────────────────── */
export {
  TypingTextReveal, CircularDotsIndicator, RectangularWipe,
  ChromaticAberrationGlitch, RotatingDiamond, GridOverlay, WaveformOscilloscope,
} from './_blocks-terminal.js';
export {
  FloatingCardStack, ImageGallerySlideshow, DataVisualizationDashboard,
  SegmentedProgressBar, ModuleLoadingList, TacticalTerrainMap, OminousTemple,
  CorruptedTextOverlay, CharacterFlowParticles,
} from './_blocks-advanced.js';
export {
  ParticleGrid, HeartPulse, ShatterGrid, WaveRipple, SpiralVortex,
  CircularProgress, RadialBurst, DataStream, HexagonGrid, CorruptionWave,
} from './_blocks-anime.js';
