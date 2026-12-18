/**
 * PageHeader — optional renderer for the CSS page header.
 * @module lib/page-header
 * @example
 * new PageHeader(host, { title: 'Theme', accent: 'extensions' }).init();
 */
import { element, label, mount } from './_view.js';

function content({ title, accent = '', kicker = '', description = '', artwork = true, level = 1 }) {
  if (![1, 2, 3, 4, 5, 6].includes(level)) throw new RangeError('Expected a heading level from 1 to 6');
  if (typeof artwork !== 'boolean' && artwork !== 'custom') throw new TypeError('Expected true, false or custom for artwork');
  for (const part of [accent, kicker, description]) {
    if (typeof part !== 'string') throw new TypeError('Expected plain text');
  }
  return { title: label(title), accent, kicker, description, artwork, level };
}

export class PageHeader {
  /**
   * @param {HTMLElement} host - Empty container or an existing fallback header.
   * @param {object} options
   * @param {string} options.title - Required plain text.
   * @param {string} [options.accent] - Highlighted suffix, separated by a space.
   * @param {string} [options.kicker] - Small label above the heading.
   * @param {string} [options.description] - Supporting copy below the heading.
   * @param {number} [options.level=1] - Heading level from 1 to 6.
   * @param {boolean|'custom'} [options.artwork=true] - Show the orbit, hide it with false, or use the visual slot with 'custom'.
   */
  constructor(host, options) {
    this.host = host;
    this._content = content(options);
  }

  /** Mount once. Append links to actions and your own artwork to visual. Both nodes survive setContent(). */
  init() {
    if (this._release) return this;
    this._release = mount(this.host, fragment => {
      this._root = element(fragment, 'div', 'ct-page-header');
      const inner = element(this._root, 'div', 'ct-header-content');
      const column = element(inner, 'div', 'ct-header-copy');
      this._copy = element(column, 'div');
      this.actions = element(column, 'div', 'ct-header-actions');
      this.visual = element(inner, 'div', 'ct-header-visual');
      this._render();
    });
    return this;
  }

  /** Update only the supplied fields, preserving action nodes and their focus. */
  setContent(changes) {
    this._content = content({ ...this._content, ...changes });
    if (this._release) this._render();
    return this;
  }

  _render() {
    const { title, accent, kicker, description, artwork, level } = this._content;
    this._root.classList.toggle('ct-header-plain', !artwork);
    this._root.classList.toggle('ct-header-custom', artwork === 'custom');
    this.visual.hidden = artwork !== 'custom';
    this._copy.replaceChildren();
    if (kicker) element(this._copy, 'div', 'ct-header-kicker', kicker);
    const heading = element(this._copy, 'h' + level, 'ct-header-title', title + (accent ? ' ' : ''));
    if (accent) element(heading, 'em', '', accent);
    if (description) element(this._copy, 'p', 'ct-header-description', description);
  }

  /** Restore the original nodes, including any listeners on the fallback. */
  destroy() {
    this._release?.();
    this._release = this._root = this._copy = this.actions = this.visual = null;
  }
}
