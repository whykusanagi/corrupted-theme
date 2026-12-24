/**
 * ScrollTicks — a decorative position rail beside a native vertical scroller.
 *
 * Put a focusable .ct-scroll-panel inside a .ct-scroll-frame. Set a height
 * or max-height on the panel. The rail never handles pointer or key events.
 *
 * @example
 *   import { ScrollTicks } from '@whykusanagi/corrupted-theme/scroll-ticks';
 *   const ticks = new ScrollTicks(document.querySelector('.ct-scroll-panel')).init();
 *   // Before removing the panel:
 *   ticks.destroy();
 */
export class ScrollTicks {
  /**
   * @param {HTMLElement} panel - The native scrolling element
   * @param {object} [options]
   * @param {number} [options.count=13] - Number of marks, from 2 through 100
   */
  constructor(panel, { count = 13 } = {}) {
    if (!Number.isInteger(count) || count < 2 || count > 100) {
      throw new RangeError('ScrollTicks count must be an integer from 2 through 100');
    }
    this.panel = panel;
    this.count = count;
    this._refresh = () => this.refresh();
  }

  /** Attach the marks and start observing the panel. Idempotent. @returns {this} */
  init() {
    const panel = this.panel;
    if (this._rail || !panel?.parentElement) return this;
    const doc = panel.ownerDocument;
    this._view = doc.defaultView;
    this._rail = doc.createElement('div');
    this._rail.className = 'ct-scroll-ticks';
    this._rail.setAttribute('aria-hidden', 'true');
    this._rail.style.setProperty('--ct-tick-count', String(this.count));
    for (let i = 0; i < this.count; i++) this._rail.append(doc.createElement('span'));
    panel.parentElement.append(this._rail);

    panel.addEventListener('scroll', this._refresh, { passive: true });
    panel.addEventListener('load', this._refresh, true);
    this._view.addEventListener('resize', this._refresh);
    doc.fonts?.addEventListener('loadingdone', this._refresh);
    this._sizes = new this._view.ResizeObserver(this._refresh);
    this._observeContent();
    this._changes = new this._view.MutationObserver(records => {
      for (const record of records) {
        if (record.type !== 'childList' || record.target !== panel) continue;
        for (const node of record.removedNodes) if (node.nodeType === 1) this._sizes.unobserve(node);
        for (const node of record.addedNodes) if (node.nodeType === 1) this._sizes.observe(node);
      }
      this.refresh();
    });
    this._changes.observe(panel, { childList: true, subtree: true, characterData: true, attributes: true });
    this.refresh();
    return this;
  }

  _observeContent() {
    // A fixed-height panel can stay the same size as its contents grow.
    this._sizes.observe(this.panel);
    for (const child of this.panel.children) this._sizes.observe(child);
  }

  /** Recompute overflow and the nearest mark after a manual layout change. */
  refresh() {
    if (!this._rail) return;
    const { clientHeight, scrollHeight, scrollTop } = this.panel;
    const range = scrollHeight - clientHeight;
    const hidden = !clientHeight || range <= 0;
    if (this._rail.hidden !== hidden) this._rail.hidden = hidden;
    if (hidden) return;
    const fraction = Math.max(0, Math.min(1, scrollTop / range));
    const active = this._rail.children[Math.round(fraction * (this.count - 1))];
    if (active !== this._active) {
      this._active?.classList.remove('is-active');
      active.classList.add('is-active');
      this._active = active;
    }
  }

  /** Remove the marks, listeners and observers. Call init() to attach again. */
  destroy() {
    if (!this._rail) return;
    this.panel.removeEventListener('scroll', this._refresh);
    this.panel.removeEventListener('load', this._refresh, true);
    this._view.removeEventListener('resize', this._refresh);
    this.panel.ownerDocument.fonts?.removeEventListener('loadingdone', this._refresh);
    this._changes.disconnect();
    this._sizes.disconnect();
    this._rail.remove();
    this._rail = this._active = this._sizes = this._changes = this._view = null;
  }
}
