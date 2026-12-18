// Private helpers shared by the opt-in DOM components.
const owners = new WeakSet();
let counter = 0;

export function claim(host) {
  if (!host?.ownerDocument || !host.replaceChildren) throw new TypeError('Expected a host element');
  if (owners.has(host)) throw new Error('Host already mounted');
  owners.add(host);
  return () => owners.delete(host);
}

export function uniqueId(doc) {
  let id;
  do { id = 'ct-view-' + ++counter; } while (doc.getElementById(id));
  return id;
}

export function label(value) {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('Expected a nonempty label');
  return value;
}

export function list(value) {
  if (!Array.isArray(value)) throw new TypeError('Expected an array');
  return Array.from(value); // Validate holes as undefined rather than skipping them.
}

export function distinct(names) {
  if (!names.length || new Set(names).size !== names.length) throw new RangeError('Expected distinct labels or keys');
  return names.map(label);
}

export function measure(value) {
  if (value !== null && !Number.isFinite(value)) throw new TypeError('Expected a finite number or null');
  return value;
}

// Avoid overflow on a domain spanning both ends of the finite range.
export function fraction(n, lo, hi) {
  if (lo === hi) return 0.5;
  if (Number.isFinite(hi - lo)) return (n - lo) / (hi - lo);
  return (n / 2 - lo / 2) / (hi / 2 - lo / 2);
}

export function element(parent, tag, className, text) {
  const node = parent.ownerDocument.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text === null ? 'No data' : String(text);
  parent.append(node);
  return node;
}

export function tableFrame(parent, title, columns) {
  const scroll = element(parent, 'div', 'ct-table-scroll');
  scroll.setAttribute('role', 'region');
  scroll.setAttribute('aria-label', title);
  scroll.tabIndex = 0;
  const table = element(scroll, 'table');
  element(table, 'caption', '', title);
  const row = element(element(table, 'thead'), 'tr');
  const headers = columns.map(name => {
    const th = element(row, 'th', '', name);
    th.scope = 'col';
    return th;
  });
  return { headers, body: element(table, 'tbody') };
}

export function mount(host, build) {
  const release = claim(host);
  const fallback = Array.from(host.childNodes);
  try {
    const fragment = host.ownerDocument.createDocumentFragment();
    build(fragment);
    host.replaceChildren(fragment);
  } catch (error) {
    release();
    throw error;
  }
  return () => {
    host.replaceChildren(...fallback);
    release();
  };
}
