import { ResponsiveNav } from '../../src/lib/responsive-nav.js';

import { enableUsage } from './usage.js';

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => enableUsage());
else enableUsage();

const nav = document.querySelector('nav.navbar');
nav.setAttribute('aria-label', 'Corrupted Theme');
new ResponsiveNav(nav).init();

// A contextual Docs link is still a normal deep link when opened in a new
// tab or when dialogs aren't available. Load the reference only on demand.
const docs = new URL('../docs.html', import.meta.url);
const canPreview = typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal;
if (canPreview && !document.body.classList.contains('reference')) {
  for (const link of document.querySelectorAll('a[href*="docs.html#"]')) {
    if (link.origin !== docs.origin || link.pathname !== docs.pathname || !link.hash) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      openReference(link);
    });
  }
}

function openReference(link) {
  if (!document.querySelector('link[data-docs-panel]')) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('docs-panel.css', import.meta.url).href;
    style.dataset.docsPanel = '';
    document.head.append(style);
  }
  const dialog = document.createElement('dialog');
  dialog.className = 'ref-panel';
  dialog.setAttribute('aria-label', 'Component reference');
  const bar = document.createElement('div');
  const full = document.createElement('a');
  full.href = link.href;
  full.textContent = 'Full reference ↗';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'btn secondary';
  close.textContent = 'Close';
  close.autofocus = true;
  close.onclick = () => dialog.close();
  const frame = document.createElement('iframe');
  frame.title = 'Component documentation';
  frame.src = full.href;
  frame.addEventListener('load', () => {
    const view = frame.contentWindow;
    if (!frame.contentDocument) return;
    view.addEventListener('hashchange', () => { full.hash = view.location.hash; });
    view.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.defaultPrevented) dialog.close();
    });
  });
  dialog.onclose = () => {
    dialog.remove();
    const target = link.getClientRects().length ? link : nav.querySelector('.navbar-toggle');
    target?.focus({ preventScroll: true });
  };
  bar.append(full, close);
  dialog.append(bar, frame);
  document.body.append(dialog);
  dialog.showModal();
}
