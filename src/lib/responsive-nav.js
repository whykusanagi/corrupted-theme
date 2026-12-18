/**
 * ResponsiveNav — keyboard and mobile disclosure controls for a labelled navbar with real links.
 * @module lib/responsive-nav
 * @version 0.4.0
 * @example
 * import { ResponsiveNav } from '@whykusanagi/corrupted-theme/responsive-nav';
 * const menu = new ResponsiveNav(document.querySelector('nav.navbar')).init();
 */
import { claim, uniqueId } from './_view.js';

/** @param {HTMLElement} nav - Named nav.navbar with a labelled button.navbar-toggle and .navbar-links */
export class ResponsiveNav {
  constructor(nav) {
    if (!nav?.matches('nav.navbar')) throw new TypeError('Expected nav.navbar');
    this.nav = nav;
    const buttons = nav.querySelectorAll('button.navbar-toggle');
    const lists = nav.querySelectorAll('.navbar-links');
    if (buttons.length !== 1 || lists.length !== 1 || lists[0].contains(buttons[0])) {
      throw new TypeError('Expected a toggle button outside one link list');
    }
    this.button = buttons[0];
    this.links = lists[0];
    if (!this.button.textContent.trim() && !this.button.getAttribute('aria-label')?.trim() &&
        !this.button.getAttribute('aria-labelledby')?.trim()) throw new TypeError('Label the navigation toggle');
  }

  /** Attach disclosure buttons without replacing existing links. */
  init() {
    if (this._release) return this;
    const { nav, button, links } = this;
    const doc = nav.ownerDocument;
    const media = doc.defaultView.matchMedia('(max-width: 768px)');
    const release = claim(nav);
    const undo = [release];
    this._release = () => undo.reverse().forEach(fn => fn());
    const save = (node, ...attrs) => {
      for (const name of attrs) {
        const old = node.getAttribute(name);
        undo.push(() => old === null ? node.removeAttribute(name) : node.setAttribute(name, old));
      }
    };
    const listen = (node, event, fn) => {
      node.addEventListener(event, fn);
      undo.push(() => node.removeEventListener(event, fn));
    };
    const connect = (toggle, panel) => {
      save(panel, 'id', 'class', 'hidden');
      if (!panel.id) panel.id = uniqueId(doc);
      toggle.type = 'button';
      toggle.setAttribute('aria-controls', panel.id);
      return open => {
        panel.hidden = !open;
        panel.classList.toggle('active', open);
        toggle.classList.toggle('active', open);
        toggle.setAttribute('aria-expanded', String(open));
      };
    };
    save(nav, 'class');
    save(button, 'type', 'class', 'hidden', 'aria-controls', 'aria-expanded');
    nav.classList.add('ct-responsive-nav');
    const showLinks = connect(button, links);
    const submenus = [];
    for (const panel of links.querySelectorAll('.has-submenu > .submenu')) {
      const parent = panel.parentElement;
      const link = parent.querySelector(':scope > a');
      const toggle = doc.createElement('button');
      toggle.className = 'ct-submenu-toggle';
      toggle.setAttribute('aria-label', (link?.textContent.trim() || 'More') + ' submenu');
      panel.before(toggle);
      undo.push(() => toggle.remove());
      const show = connect(toggle, panel);
      submenus.push({ parent, panel, toggle, show });
      listen(toggle, 'click', () => {
        const opening = panel.hidden;
        for (const other of submenus) {
          if (!other.panel.contains(toggle)) other.show(false);
        }
        show(opening);
      });
    }
    const close = () => {
      for (const sub of submenus) sub.show(false);
      showLinks(!media.matches);
    };
    listen(button, 'click', () => links.hidden ? showLinks(true) : close());
    listen(nav, 'click', e => {
      if (e.target.closest('a')) close();
    });
    listen(nav, 'keydown', e => {
      if (e.key !== 'Escape') return;
      const active = submenus.findLast(sub => !sub.panel.hidden);
      if (active) {
        active.show(false);
        active.toggle.focus();
      } else if (media.matches && !links.hidden) {
        close();
        button.focus();
      } else return;
      e.preventDefault();
      e.stopPropagation();
    });
    listen(nav, 'focusout', e => {
      // Clicking a gap or a button that doesn't take focus can blur a link
      // before the click is delivered. Outside pointers close the menu below.
      if (!e.relatedTarget) return;
      if (!nav.contains(e.relatedTarget)) close();
      else for (const sub of submenus) {
        if (!sub.parent.contains(e.relatedTarget)) sub.show(false);
      }
    });
    listen(doc, 'pointerdown', e => { if (!nav.contains(e.target)) close(); });
    listen(media, 'change', () => {
      const focused = doc.activeElement;
      const sub = submenus.find(item => item.panel.contains(focused));
      if (media.matches) button.hidden = false;
      if (media.matches && links.contains(focused)) button.focus();
      close();
      if (!media.matches && focused === button) {
        // Some layouts hide the first link when the logo also points home.
        const first = Array.from(links.querySelectorAll('a[href]')).find(a => a.getClientRects().length);
        first?.focus();
      } else if (!media.matches && sub) sub.toggle.focus();
      button.hidden = !media.matches;
    });
    button.hidden = !media.matches;
    close();
    return this;
  }

  /** Remove generated controls and restore the original panel and toggle attributes. */
  destroy() {
    this._release?.();
    this._release = null;
  }
}
