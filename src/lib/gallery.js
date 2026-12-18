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

import { TimerRegistry } from '../core/timer-registry.js';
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
  lightboxId: 'corrupted-lightbox',

  // NSFW
  enableNsfw: true,
  nsfwSelector: '.nsfw-content',
  nsfwWarning: '18+ Click to View',

  // Animation
  filterAnimation: true,
  animationDuration: 300,

  // Keyboard
  enableKeyboard: true,

  // Callbacks
  onFilter: null,
  onLightboxOpen: null,
  onLightboxClose: null,
  onNsfwReveal: null
};

// Instance counter for unique lightbox IDs
let instanceCounter = 0;

// ============================================================================
// GALLERY CLASS
// ============================================================================

class Gallery {
  /**
   * @param {string|HTMLElement} selector - Gallery container selector or element
   * @param {Object} options - Configuration options
   */
  constructor(selector, options = {}) {
    this._id = ++instanceCounter;
    this._events = new EventTracker();
    this._timers = new TimerRegistry();

    this.config = { ...DEFAULT_CONFIG, ...options };

    this._roots = galleryRoots(selector);
    this._items = new EventTracker();
    this._restore = [];
    this._buttons = filterButtons(this.config, options, this._roots);
    this._resetFilters = [];
    this._styles = new Map();

    // Per-instance lightbox ID
    this.config.lightboxId = `corrupted-lightbox-${this._id}`;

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
      this._createLightbox();
    }

    this._initFilterButtons();
    this._initGalleryItems();

    if (this.config.enableKeyboard) {
      this._events.add(document, 'keydown', (e) => this._handleKeyboard(e));
    }

    this._updateGalleryImages();
  }

  // --------------------------------------------------------------------------
  // LIGHTBOX
  // --------------------------------------------------------------------------

  /** @private */
  _createLightbox() {
    if (document.getElementById(this.config.lightboxId)) return;

    const lightbox = document.createElement('div');
    lightbox.id = this.config.lightboxId;
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Image viewer');
    // Static HTML only — no interpolated variables, safe from XSS
    lightbox.innerHTML = `
      <button class="lightbox-close" aria-label="Close lightbox">&times;</button>
      <button class="lightbox-prev" aria-label="Previous image">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>
      <img class="lightbox-image" alt="">
      <button class="lightbox-next" aria-label="Next image">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 18l6-6-6-6"/>
        </svg>
      </button>
      <div class="lightbox-caption"></div>
      <div class="lightbox-counter"></div>
    `;

    document.body.appendChild(lightbox);

    // All listeners tracked for cleanup
    this._events.add(lightbox.querySelector('.lightbox-close'), 'click', () => this.closeLightbox());
    this._events.add(lightbox.querySelector('.lightbox-prev'), 'click', () => this.navigateLightbox(-1));
    this._events.add(lightbox.querySelector('.lightbox-next'), 'click', () => this.navigateLightbox(1));
    this._events.add(lightbox, 'click', (e) => {
      if (e.target === lightbox) this.closeLightbox();
    });

    // Touch gestures
    let touchStartX = 0;
    this._events.add(lightbox, 'touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    this._events.add(lightbox, 'touchend', (e) => {
      const touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        this.navigateLightbox(diff > 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  /**
   * Opens the lightbox with specified image
   * @param {number} index - Index of image in gallery
   */
  openLightbox(index) {
    const lightbox = document.getElementById(this.config.lightboxId);
    if (!lightbox || !this.galleryImages[index]) return;

    if (!this.lightboxOpen) {
      this._opener = document.activeElement;
      this._overflow = document.body.style.overflow;
    }
    this.currentImageIndex = index;
    this.lightboxOpen = true;

    const imageData = this.galleryImages[index];
    const img = lightbox.querySelector('.lightbox-image');
    const caption = lightbox.querySelector('.lightbox-caption');
    const counter = lightbox.querySelector('.lightbox-counter');

    img.src = imageData.src;
    img.alt = imageData.alt || '';

    if (imageData.isNsfw) {
      img.classList.add('nsfw-revealed');
    } else {
      img.classList.remove('nsfw-revealed');
    }

    caption.textContent = imageData.caption || '';
    caption.style.display = imageData.caption ? 'block' : 'none';

    counter.textContent = `${index + 1} / ${this.galleryImages.length}`;

    lightbox.querySelector('.lightbox-prev').disabled = index === 0;
    lightbox.querySelector('.lightbox-next').disabled = index === this.galleryImages.length - 1;

    lightbox.classList.add('active');
    if (!lightbox.contains(document.activeElement) || document.activeElement.disabled) {
      lightbox.querySelector('.lightbox-close').focus({ preventScroll: true });
    }
    document.body.style.overflow = 'hidden';

    if (this.config.onLightboxOpen) {
      this.config.onLightboxOpen(imageData, index);
    }
  }

  /**
   * Closes the lightbox
   */
  closeLightbox() {
    const lightbox = document.getElementById(this.config.lightboxId);
    if (!lightbox || !this.lightboxOpen) return;

    lightbox.classList.remove('active');
    document.body.style.overflow = this._overflow;
    this._opener?.focus({ preventScroll: true });
    this._opener = null;
    this.lightboxOpen = false;

    if (this.config.onLightboxClose) {
      this.config.onLightboxClose();
    }
  }

  /**
   * Navigates to next/previous image in lightbox
   * @param {number} direction - 1 for next, -1 for previous
   */
  navigateLightbox(direction) {
    const newIndex = this.currentImageIndex + direction;
    if (newIndex >= 0 && newIndex < this.galleryImages.length) {
      this.openLightbox(newIndex);
    }
  }

  // --------------------------------------------------------------------------
  // FILTERING
  // --------------------------------------------------------------------------

  /**
   * Filters gallery items by category
   * @param {string} filter - Filter value (tag name or 'all')
   */
  filter(filter) {
    this._timers.clearAll();
    this._roots.forEach(gallery => {
      const items = gallery.querySelectorAll(this.config.itemSelector);

      items.forEach(item => {
        const tags = (item.dataset.tags || '').split(',').map(t => t.trim());
        const shouldShow = filter === 'all' || tags.includes(filter);

        if (!this._styles.has(item)) {
          const { transition, opacity, transform, display } = item.style;
          this._styles.set(item, { transition, opacity, transform, display });
        }
        if (this.config.filterAnimation) {
          item.style.transition = `opacity ${this.config.animationDuration}ms ease, transform ${this.config.animationDuration}ms ease`;

          if (shouldShow) {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.9)';
            item.style.display = '';

            this._timers.requestAnimationFrame(() => {
              item.style.opacity = '1';
              item.style.transform = 'scale(1)';
            });
          } else {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.9)';

            this._timers.setTimeout(() => {
              item.style.display = 'none';
            }, this.config.animationDuration);
          }
        } else {
          item.style.display = shouldShow ? '' : 'none';
        }
      });
    });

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
  // KEYBOARD NAVIGATION
  // --------------------------------------------------------------------------

  /** @private */
  _handleKeyboard(e) {
    if (!this.lightboxOpen) return;

    switch (e.key) {
      case 'Tab': {
        const box = document.getElementById(this.config.lightboxId);
        const controls = [...box.querySelectorAll('button:enabled')];
        const edge = e.shiftKey ? controls[0] : controls.at(-1);
        if (document.activeElement === edge || !box.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? controls.at(-1) : controls[0]).focus();
        }
        break;
      }
      case 'Escape':
        this.closeLightbox();
        break;
      case 'ArrowLeft':
        this.navigateLightbox(-1);
        break;
      case 'ArrowRight':
        this.navigateLightbox(1);
        break;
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
    for (const [item, style] of this._styles) Object.assign(item.style, style);
    this._styles.clear();
    if (this === _defaultInstance) _defaultInstance = null;
    this._timers.clearAll();

    const lightbox = document.getElementById(this.config.lightboxId);
    if (lightbox) {
      lightbox.remove();
    }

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
