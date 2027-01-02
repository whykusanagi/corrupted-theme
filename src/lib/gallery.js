/**
 * gallery.js — Gallery System with Lightbox and NSFW Support
 *
 * A complete gallery system with filtering, lightbox viewer, and NSFW content handling.
 * Integrates with the Corrupted Theme design system.
 * Supports multiple independent gallery instances on a single page.
 *
 * @module gallery
 * @version 2.0.0
 * @license MIT
 *
 * Features:
 * - Responsive gallery grid
 * - Category filtering with animated transitions
 * - Fullscreen lightbox with keyboard navigation
 * - NSFW content blur with click-to-reveal
 * - Lazy loading support
 * - Touch gesture support for mobile
 * - Multiple galleries per page
 *
 * Usage:
 * ```html
 * <div class="filter-bar">
 *   <button class="filter-btn active" data-filter="all">All</button>
 *   <button class="filter-btn" data-filter="photos">Photos</button>
 * </div>
 * <div class="gallery-container" id="gallery">
 *   <div class="gallery-item" data-tags="photos">
 *     <img src="image.jpg" alt="Description">
 *     <div class="gallery-caption">Caption</div>
 *   </div>
 * </div>
 *
 * <script type="module">
 *   import { initGallery } from '@whykusanagi/corrupted-theme/gallery';
 *   const gallery = initGallery('#gallery');
 *   // gallery.destroy() when done
 * </script>
 * ```
 */

import { EventTracker } from '../core/event-tracker.js';
import { Lightbox } from './lightbox.js';

// Re-export for consumers that import Lightbox through the gallery entry point
export { Lightbox };

// ============================================================================
// CONFIGURATION
// ============================================================================

const DEFAULT_CONFIG = {
  // Gallery selectors
  gallerySelector: '.gallery-container',
  itemSelector: '.gallery-item',
  filterBarSelector: '.filter-bar',
  filterBtnSelector: '.filter-btn',

  // Lightbox
  enableLightbox: true,
  lightboxId: null,

  // NSFW
  enableNsfw: true,
  nsfwSelector: '.nsfw-content',
  nsfwWarning: '18+ Click to View',

  // Animation
  filterAnimation: true,
  animationDuration: 430,

  // Keyboard
  enableKeyboard: true,

  // Callbacks
  onFilter: null,
  onLightboxOpen: null,
  onLightboxClose: null,
  onNsfwReveal: null
};

// ============================================================================
// GALLERY CLASS
// ============================================================================

class Gallery {
  /**
   * @param {string|HTMLElement} selector - Gallery container selector or element
   * @param {Object} options - Configuration options
   */
  constructor(selector, options = {}) {
    this._events = new EventTracker();
    this._moves = new Set();

    this.config = { ...DEFAULT_CONFIG, ...options };

    this._roots = galleryRoots(selector);
    this._items = new EventTracker();
    this._restore = [];
    this._buttons = filterButtons(this.config, options, this._roots);
    this._resetFilters = [];
    this._styles = new Map();

    this.currentFilter = 'all';
    this.lightboxOpen = false;
    this.currentImageIndex = 0;
    this.galleryImages = [];

    this._init();
  }

  // --------------------------------------------------------------------------
  // INITIALIZATION
  // --------------------------------------------------------------------------

  /** @private */
  _init() {
    if (this.config.enableLightbox) {
      this._viewer = new Lightbox(null, {
        lightboxId: this.config.lightboxId,
        enableKeyboard: this.config.enableKeyboard,
        onOpen: (image, index) => {
          this.currentImageIndex = index;
          this.lightboxOpen = true;
          this.config.onLightboxOpen?.(image, index);
        },
        onClose: () => {
          this.lightboxOpen = false;
          this.config.onLightboxClose?.();
        }
      });
      this.config.lightboxId = this._viewer.config.lightboxId;
    }

    this._initFilterButtons();
    this._initGalleryItems();

    this._updateGalleryImages();
  }

  // --------------------------------------------------------------------------
  // LIGHTBOX
  // --------------------------------------------------------------------------

  /** Open the image at the given index in the current filter. */
  openLightbox(index) {
    this._viewer?.open(index);
  }

  closeLightbox() {
    this._viewer?.close();
  }

  navigateLightbox(direction) {
    this._viewer?.navigate(direction);
  }

  // --------------------------------------------------------------------------
  // FILTERING
  // --------------------------------------------------------------------------

  _cancelMoves() {
    for (const move of this._moves) move.cancel();
    this._moves.clear();
  }

  /**
   * Filters gallery items by category
   * @param {string} filter - Filter value (tag name or 'all')
   */
  filter(filter) {
    const { animationDuration, filterAnimation, itemSelector } = this.config;
    const animate = filterAnimation && animationDuration > 0 &&
      !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const items = this._roots.flatMap(root => [...root.querySelectorAll(itemSelector)]);
    // Read the current on-screen positions before interrupting a previous move.
    const positions = new Map();
    if (animate) {
      for (const item of items) {
        if (item.animate) positions.set(item, item.getBoundingClientRect());
      }
    }
    this._cancelMoves();
    for (const item of items) {
      const tags = (item.dataset.tags || '').split(',').map(tag => tag.trim());
      if (!this._styles.has(item)) this._styles.set(item, item.style.display);
      const display = this._styles.get(item);
      item.style.display = filter === 'all' || tags.includes(filter)
        ? (display === 'none' ? '' : display) : 'none';
    }

    // Commit the final layout immediately. Animate only the visual offset so
    // filtering and navigation never have to wait for an exit timer.
    for (const [item, before] of positions) {
      if (item.style.display === 'none') continue;
      const after = item.getBoundingClientRect();
      const dx = before.left - after.left;
      const dy = before.top - after.top;
      if (!after.width || (before.width && !dx && !dy)) continue;
      const from = before.width ? { translate: `${dx}px ${dy}px` } : { opacity: 0, translate: '0 12px' };
      const move = item.animate([from, {}], {
        duration: animationDuration, easing: 'cubic-bezier(.2,.7,.22,1)'
      });
      this._moves.add(move);
      move.onfinish = () => this._moves.delete(move);
    }

    this.currentFilter = filter;
    this._updateGalleryImages();

    // Update filter button active state
    this._buttons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter));
    });

    if (this.config.onFilter) {
      this.config.onFilter(filter);
    }
  }

  // --------------------------------------------------------------------------
  // NSFW HANDLING
  // --------------------------------------------------------------------------

  /**
   * Reveals NSFW content on click
   * @param {HTMLElement} element - NSFW content element
   */
  revealNsfw(element) {
    if (!this._warnings.has(element) || element.classList.contains('revealed')) return;
    element.classList.add('revealed');
    this._labelItem(this._warnings.get(element));
    this._updateGalleryImages();
    this.config.onNsfwReveal?.(element);
  }

  /** Restore the warning for a previously revealed item. */
  hideNsfw(element) {
    if (!this._warnings.has(element) || !element.classList.contains('revealed')) return;
    if (this.lightboxOpen) this.closeLightbox();
    element.classList.remove('revealed');
    this._labelItem(this._warnings.get(element));
    this._updateGalleryImages();
  }

  _warning(item) {
    return item.matches(this.config.nsfwSelector) ? item : item.querySelector(this.config.nsfwSelector);
  }

  _isHidden(item) {
    const warning = this._warning(item);
    return warning && !warning.classList.contains('revealed');
  }

  _labelItem(item) {
    if (!item.hasAttribute('data-ct-gallery-action')) return;
    const hidden = this._isHidden(item);
    const caption = item.querySelector('.gallery-caption')?.textContent.trim().replace(/\s+/g, ' ');
    const description = caption || item.querySelector('img')?.alt;
    const action = description ? description + ' — Open image' : 'Open image';
    item.setAttribute('aria-label', hidden ? this._warning(item).dataset.warning : action);
    if (!this.config.enableLightbox && !hidden) {
      item.removeAttribute('role');
      item.removeAttribute('aria-label');
      item.removeAttribute('tabindex');
    } else {
      item.setAttribute('role', 'button');
      item.tabIndex = 0;
    }
  }

  // --------------------------------------------------------------------------
  // INITIALIZATION HELPERS
  // --------------------------------------------------------------------------

  /** @private */
  _initFilterButtons() {
    this._buttons.forEach(btn => {
      const active = btn.classList.contains('active');
      const pressed = btn.getAttribute('aria-pressed');
      this._resetFilters.push(() => {
        btn.classList.toggle('active', active);
        if (pressed === null) btn.removeAttribute('aria-pressed');
        else btn.setAttribute('aria-pressed', pressed);
      });
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === this.currentFilter));
      this._events.add(btn, 'click', () => {
        this.filter(btn.dataset.filter || 'all');
      });
    });
  }

  /** @private */
  _initGalleryItems() {
    this._items.removeAll();
    for (const restore of this._restore.splice(0)) restore();
    this._warnings = new Map();
    for (const root of this._roots) {
      const items = new Set(root.querySelectorAll(this.config.itemSelector));
      for (const warning of root.querySelectorAll(this.config.nsfwSelector)) {
        if (!warning.closest(this.config.itemSelector)) items.add(warning);
      }
      for (const item of items) {
        const warning = this._warning(item);
        if (warning) this._warnings.set(warning, item);
        const reveal = warning && this.config.enableNsfw;
        const open = this.config.enableLightbox && item.matches(this.config.itemSelector) && item.querySelector('img');
        if (!reveal && !open) continue;
        const saved = ['role', 'tabindex', 'aria-label', 'data-ct-gallery-action']
          .map(name => [name, item.getAttribute(name)]);
        this._restore.push(() => {
          for (const [name, value] of saved) {
            if (value === null) item.removeAttribute(name);
            else item.setAttribute(name, value);
          }
        });
        if (reveal && !warning.dataset.warning) {
          const initial = warning.getAttribute('data-warning');
          this._restore.push(() => {
            if (initial === null) warning.removeAttribute('data-warning');
            else warning.setAttribute('data-warning', initial);
          });
          warning.dataset.warning = this.config.nsfwWarning;
        }
        // Never replace a caller's nested links or controls with a button role.
        if (!item.matches('a, button') && !item.querySelector('a, button, input, select, textarea')) {
          item.setAttribute('data-ct-gallery-action', '');
          this._labelItem(item);
        }
        const activate = e => {
          if (e.target !== item && e.target.closest('a, button, input, select, textarea')) return;
          if (this._isHidden(item)) {
            if (!reveal) return;
            e.preventDefault();
            e.stopPropagation();
            this.revealNsfw(warning);
            return;
          }
          const index = this.galleryImages.findIndex(image => image.element === item);
          if (open && index !== -1) {
            e.preventDefault();
            e.stopPropagation();
            item.focus({ preventScroll: true });
            this.openLightbox(index);
          }
        };
        this._items.add(item, 'click', activate);
        this._items.add(item, 'keydown', e => {
          if (e.target === item && !e.repeat && (e.key === 'Enter' || e.key === ' ')) activate(e);
        });
      }
    }
  }

  // --------------------------------------------------------------------------
  // UTILITY
  // --------------------------------------------------------------------------

  /** @private */
  _updateGalleryImages() {
    this.galleryImages = [];

    const items = this._roots.flatMap(root => [...root.querySelectorAll(this.config.itemSelector)]);
    items.forEach((item, index) => {
      // Use the requested filter immediately, even during a fade-out. Never
      // let Next, swipe or a direct index bypass an unrevealed warning.
      const tags = (item.dataset.tags || '').split(',').map(tag => tag.trim());
      if (this.currentFilter !== 'all' && !tags.includes(this.currentFilter)) return;
      if (item.style.display === 'none' || this._isHidden(item)) return;

      const img = item.querySelector('img');
      const caption = item.querySelector('.gallery-caption');

      if (img) {
        this.galleryImages.push({
          src: img.dataset.fullSrc || img.src,
          alt: img.alt,
          caption: caption ? caption.textContent : '',
          isNsfw: !!this._warning(item),
          element: item,
          originalIndex: index
        });
      }
    });
    this._viewer?.setImages(this.galleryImages);
  }

  /**
   * Refresh the gallery image list (call after dynamic content changes)
   */
  refresh() {
    this._initGalleryItems();
    this._updateGalleryImages();
  }

  /**
   * @returns {Array} Copy of current gallery images
   */
  getImages() {
    return [...this.galleryImages];
  }

  /**
   * @returns {string} Current filter value
   */
  getCurrentFilter() {
    return this.currentFilter;
  }

  // --------------------------------------------------------------------------
  // DESTROY
  // --------------------------------------------------------------------------

  /**
   * Tear down this gallery instance: remove event listeners, lightbox, and state.
   */
  destroy() {
    if (this.lightboxOpen) this.closeLightbox();
    this._events.removeAll();
    this._items.removeAll();
    for (const restore of this._restore.splice(0)) restore();
    for (const root of this._roots) if (owners.get(root) === this) owners.delete(root);
    this._warnings.clear();
    for (const restore of this._resetFilters.splice(0)) restore();
    this._cancelMoves();
    for (const [item, display] of this._styles) item.style.display = display;
    this._styles.clear();
    if (this === _defaultInstance) _defaultInstance = null;

    this._viewer?.destroy();
    this._viewer = null;

    this.currentFilter = 'all';
    this.lightboxOpen = false;
    this.currentImageIndex = 0;
    this.galleryImages = [];
  }
}

// ============================================================================
// PUBLIC API — backward compatible
// ============================================================================

/** @type {Gallery|null} Default auto-initialized instance */
let _defaultInstance = null;
const owners = new WeakMap();

function galleryRoots(selector) {
  if (Array.isArray(selector)) return selector;
  return typeof selector === 'string' ? [...document.querySelectorAll(selector)] : [selector];
}

// Accept a filter bar or the button selector used in earlier snippets.
function filterButtons(config, options, roots) {
  if (config.filterBarSelector === null) return [];
  if (!options.filterBarSelector) {
    if (roots.length === 1) {
      const before = roots[0].previousElementSibling;
      if (before?.matches(config.filterBarSelector)) return [...before.querySelectorAll(config.filterBtnSelector)];
      // A page-wide filter is ambiguous when multiple galleries share a page.
      if (document.querySelectorAll(config.gallerySelector).length > 1) return [];
    }
    return [...document.querySelectorAll(config.filterBtnSelector)];
  }
  const matches = document.querySelectorAll(config.filterBarSelector);
  return [...new Set([...matches].flatMap(bar => bar.matches(config.filterBtnSelector)
    ? [bar] : [...bar.querySelectorAll(config.filterBtnSelector)]))];
}

/**
 * Initializes a gallery instance
 * @param {string|HTMLElement} [selector='.gallery-container'] - Gallery container selector or element
 * @param {Object} [options={}] - Configuration options
 * @returns {Gallery} Gallery instance with filter, openLightbox, closeLightbox, destroy, etc.
 */
export function initGallery(selector = '.gallery-container', options = {}) {
  const roots = galleryRoots(selector);
  // Explicit setup replaces automatic listeners instead of stacking them.
  for (const root of roots) owners.get(root)?.destroy();
  const instance = new Gallery(roots, options);
  for (const root of roots) owners.set(root, instance);
  // Track as default if this is the first / auto-init call
  if (!_defaultInstance) {
    _defaultInstance = instance;
  }
  return instance;
}

/**
 * Destroys a gallery instance. If no instance is passed, destroys the default instance.
 * @param {Gallery} [instance] - Gallery instance to destroy
 */
export function destroyGallery(instance) {
  const target = instance || _defaultInstance;
  if (target) {
    target.destroy();
    if (target === _defaultInstance) {
      _defaultInstance = null;
    }
  }
}

// Manual galleries opt out before the module loads. Auto galleries are
// independent so configuring one later cannot tear down its neighbours.
function autoInit() {
  for (const root of document.querySelectorAll('.gallery-container:not([data-ct-gallery-manual])')) {
    if (!owners.has(root)) initGallery(root);
  }
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoInit, { once: true });
  else autoInit();
}

// Export for global usage
if (typeof window !== 'undefined') {
  window.CorruptedGallery = {
    init: initGallery,
    destroy: destroyGallery
  };
}
