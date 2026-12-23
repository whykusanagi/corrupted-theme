// Shared lifetime for controls that temporarily own a host.
import { mount, element } from './_view.js';

export function control(host, build) {
  const lifetime = new host.ownerDocument.defaultView.AbortController();
  let api, restore;
  try {
    restore = mount(host, fragment => {
      const root = element(fragment, 'div', 'ct-control');
      api = build(root, lifetime.signal);
    });
    api.mounted?.();
  } catch (error) {
    lifetime.abort();
    restore?.();
    throw error;
  }
  const cleanup = api.destroy;
  api.destroy = () => {
    if (lifetime.signal.aborted) return;
    lifetime.abort();
    try { cleanup?.(); } finally { restore(); }
  };
  return api;
}

export function button(parent, text, action) {
  const node = element(parent, 'button', 'btn secondary', text);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

export function field(parent, title, type, value) {
  const node = element(element(parent, 'label', 'ct-control-field', title), 'input');
  node.type = type;
  if (value !== undefined) node.value = value;
  return node;
}

export function status(root) {
  const live = element(root, 'div', 'ct-feedback');
  live.setAttribute('role', 'status');
  return live;
}

export function records(items) {
  const ids = new Set();
  for (const item of items) {
    if (typeof item.id !== 'string' || !item.id.trim() || ids.has(item.id) ||
        typeof item.name !== 'string' || !item.name.trim()) {
      throw new TypeError('Use unique string IDs and nonempty names');
    }
    ids.add(item.id);
  }
  return items;
}
