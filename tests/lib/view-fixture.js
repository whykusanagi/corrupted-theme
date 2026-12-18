// Narrow DOM double for structure and update tests. Interaction and layout
// need a browser. Keep using real EventTarget for listener removal.
export function hostFixture() {
  const doc = new EventTarget();
  const media = new EventTarget();
  media.matches = true;
  doc.defaultView = { matchMedia: () => media };
  doc.getElementById = () => null;
  function node(name) {
    const attrs = new Map();
    const classes = new Set();
    const el = new EventTarget();
    Object.assign(el, {
      ownerDocument: doc, name, dataset: {}, childNodes: [],
      style: { setProperty(key, value) { this[key] = value; } },
      classList: {
        add(c) { classes.add(c); },
        contains(c) { return classes.has(c); },
        remove(c) { classes.delete(c); },
        toggle(c, on) { if (on) classes.add(c); else classes.delete(c); }
      },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.get(k) ?? null; },
      removeAttribute(k) { attrs.delete(k); },
      append(...nodes) {
        for (const n of nodes) {
          if (n.name === 'fragment') this.append(...n.childNodes);
          else this.childNodes.push(n);
        }
      },
      replaceChildren(...nodes) { this.childNodes = []; this._text = ''; this.append(...nodes); },
      all(tag) { return this.childNodes.flatMap(n => [...(n.name === tag ? [n] : []), ...n.all(tag)]); },
      contains(target) { return this === target || this.childNodes.some(n => n.contains(target)); },
      focus() { doc.activeElement = this; },
      matches(selector) { return this.name === 'nav' && selector === 'nav.navbar'; },
      querySelectorAll() { return []; }
    });
    if (name === 'dialog') {
      el.showModal = () => { el.open = true; };
      el.close = () => { el.open = false; el.onclose?.(); };
    }
    Object.defineProperty(el, 'textContent', {
      get() { return (this._text || '') + this.childNodes.map(n => n.textContent).join(''); },
      set(s) { this.childNodes = []; this._text = String(s); }
    });
    return el;
  }
  doc.createElement = node;
  doc.createElementNS = (_, name) => node(name);
  doc.createDocumentFragment = () => node('fragment');
  return { host: node('div'), node, media };
}
