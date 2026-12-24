/**
 * NsfwReveal — blur-until-clicked overlay.
 *
 * Wraps any element with a CSS blur filter + click overlay. First click
 * removes the blur. Use on a standalone target outside gallery controls.
 *
 * For the default overlay, position the parent relative to the target.
 * Reversible previews use an initially hidden wrapper and a persistent
 * button before it. Keep a fallback still outside that wrapper.
 *
 * @example
 *   import { NsfwReveal } from '@whykusanagi/corrupted-theme/nsfw-reveal';
 *
 *   const nr = new NsfwReveal(imgEl, { warning: 'NSFW — click to reveal' });
 *   // later:
 *   nr.destroy();
 */
export class NsfwReveal {
  /**
   * @param {Element|null} target   - The element to blur. May be null (Node / tests).
   * @param {Object} [options]
   * @param {string} [options.warning='NSFW — click to reveal']
   * @param {number} [options.blurPx=20] - Blur radius in the default one-way mode
   * @param {boolean} [options.reversible=false] - Toggle visibility with a persistent button
   * @param {string} [options.hideLabel='Hide preview'] - Button label while visible
   * @param {string} [options.revealedText='Preview visible'] - Announcement after reveal
   * @param {string} [options.hiddenText='Preview hidden'] - Announcement after hiding
   * @param {Function} [options.onChange] - Called with (revealed, target) after a state change. Pause or unload host media on hide.
   */
  constructor(target, options = {}) {
    this.target = target;
    this.options = {
      reversible: options.reversible === true,
      warning: options.warning ?? (options.reversible === true ? 'Reveal preview' : 'NSFW — click to reveal'),
      hideLabel: options.hideLabel ?? 'Hide preview',
      revealedText: options.revealedText ?? 'Preview visible',
      hiddenText: options.hiddenText ?? 'Preview hidden',
      onChange: options.onChange,
      blurPx:  options.blurPx  ?? 20,
    };

    this._revealed  = false;
    this._destroyed = false;
    this._onClick   = null;
    this._overlay   = null;

    if (typeof document === 'undefined' || !target) return;  // Node / null guard
    if (this.options.reversible) this._initPreview();
    else this._init();
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  /** Whether the target is currently revealed. */
  get revealed() { return this._revealed; }

  /** Reveal the target. Calling again has no effect. */
  reveal() {
    if (this._destroyed || this._revealed || !this.target) return;
    if (this.options.reversible) return this._showPreview(true);

    if (this.target) {
      this.target.inert = this._initialInert;
      this.target.style.filter = this._filter;
      this.target.classList.add('nsfw-revealed');
    }

    if (this._overlay) {
      if (activeWithin(this.target) === this._overlay) this._restoreFocus = focusHere(this.target);
      this._overlay.remove();
      this._overlay = null;
    }

    this._revealed = true;
    this.options.onChange?.(true, this.target);
  }

  /** Conceal a reversible preview. One-way reveals remain visible. */
  hide() {
    if (this._destroyed || !this._revealed || !this.options.reversible) return;
    this._showPreview(false);
  }

  /**
   * Restore the element to its pre-NsfwReveal state and remove all
   * references. Safe to call multiple times.
   */
  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;

    // Keep focus near the preview when its button or content disappears.
    const active = activeWithin(this.target);
    if ((this._overlay && active === this._overlay) ||
      (this._status && this._initialHidden && this.target.contains(active)) ||
      (this._restoreFocus && active === this.target)) {
      focusHere(this.target.parentElement ?? this.target.getRootNode().host);
    }
    this._restoreFocus?.();

    if (this._overlay) {
      if (this._onClick) {
        this._overlay.removeEventListener('click', this._onClick);
      }
      this._overlay.remove();
    }

    if (this.target && this._initial) {
      this.target.inert = this._initialInert;
      this.target.style.filter = this._filter;
      for (const [name, present] of this._initial) this.target.classList.toggle(name, present);
    }

    this._overlay = null;
    this._onClick = null;
    if (this._status) {
      this._status.remove();
      this._status = null;
      this.target.hidden = this._initialHidden;
      if (this._revealed) {
        this._revealed = false;
        this.options.onChange?.(false, this.target);
      }
    }
  }

  // ─── Private ──────────────────────────────────────────────────────────────

  _initPreview() {
    const doc = this.target.ownerDocument;
    this._initialHidden = this.target.hidden;
    this.target.hidden = true;
    this._overlay = doc.createElement('button');
    this._overlay.type = 'button';
    this._overlay.className = 'btn ct-preview-toggle';
    this._overlay.textContent = this.options.warning;
    this._overlay.setAttribute('aria-expanded', 'false');
    if (this.target.id) this._overlay.setAttribute('aria-controls', this.target.id);
    this._status = doc.createElement('span');
    this._status.className = 'visually-hidden';
    this._status.setAttribute('role', 'status');
    this.target.before(this._overlay, this._status);
    this._onClick = () => this._revealed ? this.hide() : this.reveal();
    this._overlay.addEventListener('click', this._onClick);
  }

  _showPreview(visible) {
    if (!visible && this.target.contains(activeWithin(this.target))) {
      this._overlay.focus();
    }
    this._revealed = visible;
    this.target.hidden = !visible;
    this._overlay.setAttribute('aria-expanded', String(visible));
    this._overlay.textContent = visible ? this.options.hideLabel : this.options.warning;
    this._status.textContent = visible ? this.options.revealedText : this.options.hiddenText;
    this.options.onChange?.(visible, this.target);
  }

  _init() {
    // Mark and blur the target
    this._initialInert = this.target.inert;
    this.target.inert = true;
    this._filter = this.target.style.filter;
    this._initial = ['nsfw-content', 'nsfw-revealed', 'nsfw-standalone']
      .map(name => [name, this.target.classList.contains(name)]);
    this.target.classList.add('nsfw-content', 'nsfw-standalone');
    this.target.classList.remove('nsfw-revealed');
    this.target.style.filter = `blur(${this.options.blurPx}px)`;

    // Build overlay
    this._overlay = this.target.ownerDocument.createElement('button');
    this._overlay.type = 'button';
    this._overlay.className = 'nsfw-content-overlay';
    this._overlay.textContent = this.options.warning;
    this._overlay.style.cssText = [
      'position: absolute',
      'inset: 0',
      'display: flex',
      'align-items: center',
      'justify-content: center',
      'background: rgba(0, 0, 0, 0.8)',
      'color: #fff',
      'border: none',
      'font: inherit',
      'cursor: pointer',
      'font-size: 1rem',
      'z-index: 10',
      'user-select: none',
    ].join('; ');

    // Insert overlay immediately before the target in its parent
    this.target.parentNode?.insertBefore(this._overlay, this.target);

    this._onClick = () => this.reveal();
    this._overlay.addEventListener('click', this._onClick, { once: true });
  }
}

function activeWithin(node) {
  return node?.getRootNode().activeElement;
}

function focusHere(node) {
  if (!node) return;
  const temporary = !node.hasAttribute('tabindex');
  if (temporary) node.tabIndex = -1;
  node.focus({ preventScroll: true });
  if (!temporary) return;
  // Chromium blurs an otherwise unfocusable element on tabindex removal.
  function restore() {
    node.removeEventListener('blur', restore);
    if (node.getAttribute('tabindex') === '-1') node.removeAttribute('tabindex');
  }
  if (activeWithin(node) === node) node.addEventListener('blur', restore);
  else restore();
  return restore;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { NsfwReveal };
}
