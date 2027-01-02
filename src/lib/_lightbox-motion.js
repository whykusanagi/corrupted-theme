const changes = new WeakMap();

/** @internal Shared by standalone and gallery navigation. */
export function animateLightboxChange(img, caption) {
  for (const node of [img, caption]) {
    changes.get(node)?.cancel();
    if (!node.animate || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) continue;
    const from = node === img ? { opacity: .15, scale: .976 } : { opacity: 0, translate: '0 6px' };
    changes.set(node, node.animate([from, {}], {
      duration: 345, easing: 'cubic-bezier(.2,.7,.22,1)'
    }));
  }
}
