import { element, label, list, distinct } from './_view.js';

// URL storage is opt-in. Never read arbitrary query keys back into a config object.
export function viewParams(host, key) {
  if (key === undefined) return { get: () => null, all: () => [], write() {} };
  if (!/^[a-zA-Z][\w-]*$/.test(label(key))) throw new TypeError('Invalid stateKey');
  const win = host.ownerDocument.defaultView;
  const prefix = key + '.';
  const params = () => new URL(win.location.href).searchParams;
  return {
    get: name => params().get(prefix + name),
    all: name => params().getAll(prefix + name),
    write(values) {
      const url = new URL(win.location.href);
      if (!['https:', 'http:'].includes(url.protocol)) return;
      for (const [name, value] of Object.entries(values)) {
        url.searchParams.delete(prefix + name);
        for (const item of Array.isArray(value) ? value : [value]) {
          if (item !== null && item !== undefined && item !== '') url.searchParams.append(prefix + name, item);
        }
      }
      if (url.href !== win.location.href) win.history.replaceState(win.history.state, '', url);
    }
  };
}

export function button(parent, text, action, style = 'btn secondary') {
  const node = element(parent, 'button', style, text);
  node.type = 'button';
  node.onclick = action;
  return node;
}

export function control(parent, title, type = 'select') {
  const field = element(parent, 'label', 'ct-guide-field');
  element(field, 'span', '', title);
  const input = element(field, type === 'select' ? 'select' : 'input');
  if (type !== 'select') input.type = type;
  return input;
}

export function option(select, value, text) {
  const node = element(select, 'option', '', text);
  node.value = value;
  return node;
}

export function records(entries) {
  const rows = list(entries);
  if (rows.length) distinct(rows.map(item => item.id));
  for (const item of rows) label(item.name);
  return rows;
}

export function picture(parent, { image: url, name, portrait }) {
  if (url) {
    const image = element(parent, 'img', portrait === 'avatar' ? 'profile-avatar' : '');
    image.alt = '';
    image.src = url;
    image.loading = 'lazy';
  } else {
    const initials = name.split(/\s+/).map(part => Array.from(part)[0]).join('').slice(0, 2);
    element(parent, 'span', 'ct-monogram', initials).setAttribute('aria-hidden', 'true');
  }
}

export function checkResource(url) {
  if (url == null) return;
  const parsed = new URL(label(url), 'https://example.invalid/');
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new TypeError('Expected an HTTP(S) or relative resource URL');
  }
}
