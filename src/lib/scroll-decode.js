/**
 * ScrollDecode — text decodes as it scrolls into view.
 *
 * Wraps the Pattern-1 fixed-length decode in viewport lifecycle: the element
 * shows scrambled charset noise until it enters the viewport, then resolves
 * to its readable text (chaos → order). Three modes:
 *   - default:  decode once on first viewport entry
 *   - rearm:    re-corrupt on exit, decode again on every entry
 *   - progress: decode fraction is BOUND to scroll position — scrolling
 *     backward re-corrupts (scrubbing, like a video timeline)
 *
 * Design reference: anime.js v4 `onScroll` / ScrollObserver (MIT) — API
 * model only, zero dependencies. Built on the package's own
 * IntersectionObserver convention + DecryptReveal.
 *
 * DecryptReveal exposes no partial-reveal API, so progress mode drives the
 * reveal fraction directly via ScrollDecode.scramble() (same char mapping
 * as Pattern 1: spaces preserved, unrevealed positions cycle charset noise).
 *
 * Accessibility: prefers-reduced-motion renders the final readable text
 * immediately and does nothing else (spec: stable readable endpoints).
 *
 * @example Portfolio section reveals
 *   import { ScrollDecode } from '@whykusanagi/corrupted-theme/scroll-decode';
 *   document.querySelectorAll('.decode-on-scroll').forEach((el) =>
 *     new ScrollDecode(el).start());
 *
 * @example Scroll-scrubbed decode
 *   new ScrollDecode(headline, { progress: true }).start();
 *
 * @module lib/scroll-decode
 * @version 0.3.0
 * @author whykusanagi
 * @license MIT
 *
 * @see src/core/decrypt-reveal.js — Pattern 1 decode engine (trigger mode)
 * @see CORRUPTED_THEME_SPEC.md — Pattern 1 (character corruption)
 * @composes CorruptedTimeline — sequence decodes after scene transitions
 */

import { DecryptReveal } from '../core/decrypt-reveal.js';
import { CorruptionCharsets } from '../core/corruption-charsets.js';

/**
 * @class ScrollDecode
 * @param {Element|null} element - Element whose textContent is the target
 * @param {object} [options={}]
 * @param {boolean} [options.rearm=false]    - Re-corrupt on viewport exit, decode on re-entry
 * @param {boolean} [options.progress=false] - Bind decode fraction to scroll position (overrides rearm)
 * @param {number}  [options.threshold=0.1]  - IntersectionObserver threshold (trigger modes)
 * @param {number}  [options.duration=2000]  - Decode duration ms (trigger modes)
 * @param {string}  [options.charset]        - Charset (default CorruptionCharsets.standard)
 */
export class ScrollDecode {
  constructor(element, options = {}) {
    this.element = element;
    this.options = {
      rearm:     options.rearm ?? false,
      progress:  options.progress ?? false,
      threshold: options.threshold ?? 0.1,
      duration:  options.duration ?? 2000,
      charset:   options.charset ?? CorruptionCharsets.standard,
    };
    this._text = element ? element.textContent : '';
    this._reveal = null;
    this._observer = null;
    this._onScroll = null;
    this._decoded = false;
    this._running = false;
    this._destroyed = false;
  }

  /* ── Public API ──────────────────────────────────────────────────────── */

  /**
   * Arm the viewport lifecycle. Idempotent.
   * @returns {this}
   */
  start() {
    if (this._destroyed || this._running || !this.element || !this._text) return this;
    this._running = true;

    this._motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    this._onMotion = event => {
      if (!this._running) return;
      this._pause();
      if (event.matches) this._restore();
      else this._arm();
    };
    this._motion?.addEventListener('change', this._onMotion);
    if (this._motion?.matches) this._restore();
    else this._arm();
    return this;
  }

  _arm() {
    if (this.options.progress) {
      this._onScroll = () => {
        if (this._frame != null) return;
        this._frame = requestAnimationFrame(() => {
          this._frame = null;
          this._renderProgress();
        });
      };
      this._viewport = this.element.parentElement;
      while (this._viewport && this._viewport !== document.documentElement &&
        !/^(auto|scroll|overlay)$/.test(getComputedStyle(this._viewport).overflowY)) {
        this._viewport = this._viewport.parentElement;
      }
      if (this._viewport === document.documentElement) this._viewport = null;
      (this._viewport || window).addEventListener('scroll', this._onScroll, { passive: true });
      window.addEventListener('resize', this._onScroll, { passive: true });
      this._renderProgress();
      return this;
    }

    // Trigger modes: scramble now, decode on entry
    this._reveal = new DecryptReveal({ charset: this.options.charset });
    this.element.textContent = ScrollDecode.scramble(this._text, 0, this.options.charset);
    const observer = new IntersectionObserver((entries) => {
      if (this._observer !== observer) return;
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= this.options.threshold && !this._decoded) {
          this._decoded = true;
          if (!this.options.rearm) {
            this._observer.disconnect();
            this._onVisibility = () => { if (document.hidden) this.stop(); };
            globalThis.document?.addEventListener('visibilitychange', this._onVisibility);
          }
          this._reveal._decode(this.element, this._text, { duration: this.options.duration },
            () => { if (!this.options.rearm) this.stop(); });
        } else if (!entry.isIntersecting && this._decoded && this.options.rearm) {
          this._decoded = false;
          this._reveal.stop();
          this.element.textContent = ScrollDecode.scramble(this._text, 0, this.options.charset);
        }
      }
    }, { threshold: this.options.threshold });
    this._observer = observer;
    observer.observe(this.element);
    return this;
  }

  /** Detach observers/listeners and cancel any running decode. Reusable. */
  stop() {
    this._running = false;
    if (this._onMotion) this._motion?.removeEventListener('change', this._onMotion);
    this._onMotion = null;
    this._pause();
    this._restore();
  }

  _pause() {
    if (this._onVisibility) globalThis.document?.removeEventListener('visibilitychange', this._onVisibility);
    this._onVisibility = null;
    if (this._frame != null) cancelAnimationFrame(this._frame);
    this._frame = this._lastProgress = null;
    if (this._observer) { this._observer.disconnect(); this._observer = null; }
    if (this._onScroll) {
      (this._viewport || window).removeEventListener('scroll', this._onScroll);
      this._viewport = null;
      window.removeEventListener('resize', this._onScroll);
      this._onScroll = null;
    }
    this._reveal?.destroy();
    this._reveal = null;
    this._decoded = false;
  }

  /** Stop, restore the readable text, release references. Not reusable. */
  destroy() {
    if (this._destroyed) return;
    this.stop();
    this._restore();
    this._destroyed = true;
    this.element = null;
  }

  /* ── Pure helpers ────────────────────────────────────────────────────── */

  /**
   * Pattern-1 scramble at a fixed reveal fraction. Pure aside from rng.
   * @param {string} text - Target text
   * @param {number} progress - 0..1 revealed fraction (clamped)
   * @param {string} charset - Corruption charset
   * @param {() => number} [rng=Math.random] - Injectable for deterministic tests
   * @returns {string} Scrambled string, same length as text
   */
  static scramble(text, progress, charset, rng = Math.random) {
    const p = Math.min(1, Math.max(0, progress));
    if (p >= 1) return text;
    return text.split('').map((char, i) => {
      if (char === ' ') return ' ';
      if (i < text.length * p) return char;
      return charset[Math.floor(rng() * charset.length)];
    }).join('');
  }

  /**
   * Element's traversal progress through the viewport: 0 when its top edge
   * is at the viewport bottom, 1 when its bottom edge reaches 25% depth.
   * @param {DOMRect} rect - element.getBoundingClientRect()
   * @param {number} viewportH - window.innerHeight
   * @returns {number} 0..1
   */
  static viewportProgress(rect, viewportH) {
    const span = Math.max(1, viewportH * 0.75 + rect.height);
    return Math.min(1, Math.max(0, (viewportH - rect.top) / span));
  }

  /* ── Internals ───────────────────────────────────────────────────────── */

  _renderProgress() {
    if (this._destroyed || !this.element) return;
    const rect = this.element.getBoundingClientRect();
    const origin = this._viewport ? this._viewport.getBoundingClientRect().top + this._viewport.clientTop : 0;
    const p = ScrollDecode.viewportProgress(
      { top: rect.top - origin, height: rect.height }, this._viewport?.clientHeight ?? window.innerHeight
    );
    if (p === this._lastProgress && (p === 0 || p === 1)) return;
    this._lastProgress = p;
    this.element.textContent = ScrollDecode.scramble(this._text, p, this.options.charset);
  }

  _restore() {
    if (this.element && this.element.textContent !== this._text) this.element.textContent = this._text;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ScrollDecode };
}
