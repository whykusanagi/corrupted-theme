/**
 * BuildGuide — a responsive character sheet and a fixed-width PNG for sharing.
 * Pass a nonempty title and sections (one or more objects with title, optional picks
 * [{name, icon?}], lines or bullets of text, and note). Optional portrait {src, alt, focus},
 * targets [{label, value, name}], traits [{name, icon?}], rank, profile {href, label} and credit.
 * @module lib/build-guide
 * @example
 * // Load the theme stylesheet. Place the save button outside the guide.
 * import { BuildGuide } from '@whykusanagi/corrupted-theme/build-guide';
 * const guide = new BuildGuide(document.querySelector('#build'), {
 *   title: 'Celeste',
 *   portrait: { src: '/examples/assets/celeste-avatar.png', alt: 'Celeste', focus: 0.4 },
 *   targets: [{ label: 'Skill target', value: 7, name: 'Signal relay' }],
 *   sections: [{
 *     title: 'Equipment',
 *     picks: [{ name: 'Relay' }, { name: 'Shield' }],
 *     lines: ['Use the relay for sustained attacks.', 'Switch to the shield for survival.'],
 *     note: 'Keep the same team when testing both options.'
 *   }]
 * }).init();
 * document.querySelector('#save').onclick = () => guide.exportPng('celeste.png');
 */
import { element, label, list, mount } from './_view.js';
import { exportElementAsPng } from './png-export.js';

function url(doc, value, image = false) {
  const link = new URL(label(value), doc.baseURI);
  if (['http:', 'https:'].includes(link.protocol) ||
      (image && (link.protocol === 'blob:' || /^data:image\/(png|webp|jpeg|avif);base64,/i.test(value)))) {
    return link.href;
  }
  throw new TypeError('Expected an HTTP(S) link or a supported image');
}

function image(parent, src, alt = '') {
  const img = element(parent, 'img');
  img.alt = alt;
  img.crossOrigin = 'anonymous';
  img.src = url(img.ownerDocument, src, true);
  return img;
}

function tokens(parent, items, cls) {
  if (!items?.length) return;
  const row = element(parent, 'div', cls);
  for (const item of list(items)) {
    const token = element(row, 'span');
    if (item.icon) image(token, item.icon);
    element(token, 'span', '', label(item.name));
  }
}

function paragraph(parent, line, tag = 'p') {
  const p = element(parent, tag);
  for (const run of Array.isArray(line) ? line : [line]) {
    if (typeof run === 'string') p.append(run);
    else element(p, 'strong', run.tone === 'gold' ? 'ct-build-gold' : '', label(run.text));
  }
}

function sheet(doc, data) {
  const root = doc.createElement('article');
  root.className = 'ct-build';
  const hero = element(root, 'div', 'ct-build-hero');
  const copy = element(hero, 'div', 'ct-build-copy');
  const eyebrow = element(copy, 'div', 'ct-build-label', data.kicker ?? '1-MINUTE BUILD');
  if (data.rank) element(eyebrow, 'span', 'ct-build-rank', data.rank);
  element(copy, 'h1', '', label(data.title));
  tokens(copy, data.traits, 'ct-build-traits');
  if (data.status) element(copy, 'p', 'ct-build-note', data.status);
  if (data.portrait) {
    const art = element(hero, 'div', 'ct-build-art');
    const focus = data.portrait.focus ?? 0.4;
    if (!Number.isFinite(focus) || focus < 0 || focus > 1) throw new RangeError('Portrait focus must be 0–1');
    for (let i = 0; i < 2; i++) element(art, 'i', 'ct-build-star', '✦').setAttribute('aria-hidden', 'true');
    image(art, data.portrait.src, data.portrait.alt).style.objectPosition = '50% ' + focus * 100 + '%';
  }

  if (data.targets?.length) {
    const targets = element(root, 'dl', 'ct-build-targets');
    for (const target of list(data.targets)) {
      const pair = element(targets, 'div');
      element(pair, 'dt', '', label(target.label));
      const value = element(pair, 'dd');
      element(value, 'strong', '', target.value ?? '—');
      element(value, 'span', '', target.name ?? '');
    }
  }

  if (!list(data.sections).length) throw new RangeError('Provide at least one recommendation');
  const panels = element(root, 'div', 'ct-build-panels');
  for (const section of data.sections) {
    const card = element(panels, 'section');
    element(card, 'h2', '', label(section.title));
    tokens(card, section.picks, 'ct-build-picks');
    for (const line of list(section.lines ?? [])) paragraph(card, line);
    if (section.bullets?.length) {
      const ul = element(card, 'ul');
      for (const line of list(section.bullets)) paragraph(ul, line, 'li');
    }
    if (section.link) {
      const link = element(card, 'a', 'ct-build-link', label(section.link.label));
      link.href = url(doc, section.link.href);
    }
    if (section.note) element(card, 'p', 'ct-build-note', section.note);
  }

  if (data.profile || data.credit) {
    const footer = element(root, 'div', 'ct-build-footer');
    if (data.profile) {
      const a = element(footer, 'a');
      a.href = url(doc, data.profile.href);
      if (data.profile.icon) image(a, data.profile.icon);
      element(a, 'span', '', data.profile.label || a.href.replace(/^https?:\/\//, ''));
    }
    if (data.credit) element(footer, 'span', '', data.credit);
  }
  return root;
}

/** Mount one build at a time. The application owns routes, game rules and editing. */
export class BuildGuide {
  /**
   * @param {HTMLElement} host - Container with optional fallback content
   * @param {object} data - Character title, optional portrait, rank, traits, targets, profile and credit
   * @param {object[]} data.sections - Recommendations with a title, picks, lines and a footnote
   */
  constructor(host, data) {
    this.host = host;
    this.data = data;
  }

  init() {
    if (!this.restore) {
      const root = sheet(this.host.ownerDocument, this.data);
      this.restore = mount(this.host, fragment => fragment.append(root));
      this.root = root;
    }
    return this;
  }

  /** Replace the current build without touching the host's other controls. */
  update(data) {
    if (this.root) {
      const next = sheet(this.host.ownerDocument, data);
      this.root.replaceWith(next);
      this.root = next;
    }
    this.data = data;
    return this;
  }

  /** Download a 2400px-wide opaque poster. Long recommendations extend its height. */
  async exportPng(filename = 'build-guide.png') {
    if (!this.root?.isConnected) throw new Error('Mount the guide before exporting');
    const poster = this.root.cloneNode(true);
    poster.dataset.poster = 'standard';
    poster.inert = true;
    poster.setAttribute('aria-hidden', 'true');
    // Keep transforms, clipping and zoom on the live app out of the export.
    const style = getComputedStyle(this.root);
    for (const key of ['--ct-build-rank', '--ct-build-gold', '--text', '--text-secondary',
      '--accent', '--accent-light', '--surface', '--surface-elevated', '--bg-secondary', '--corrupted-purple']) {
      poster.style.setProperty(key, style.getPropertyValue(key));
    }
    this.root.ownerDocument.body.append(poster);
    try {
      await exportElementAsPng(poster, {
        filename, scale: 2, waitForImages: true, renderer: drawPoster
      });
    } finally {
      poster.remove();
    }
  }

  destroy() {
    this.restore?.();
    this.root = this.restore = null;
  }
}

// Read line breaks from the browser so emphasis, mixed scripts and font fallback
// wrap exactly as on the poster. Only split runs which span more than one line.
function paintText(ctx, node, style, origin) {
  const range = node.ownerDocument.createRange();
  const text = node.data;
  if (!text.trim()) return;
  ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
  ctx.fillStyle = style.color;
  const metrics = ctx.measureText('Hg');
  const offset = ((metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent) -
    (metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent)) / 2;
  function line(start, end, rect) {
    if (!rect.width) return;
    ctx.fillText(text.slice(start, end), rect.left - origin.left, rect.top - origin.top + rect.height / 2 + offset);
  }
  range.selectNodeContents(node);
  if (range.getClientRects().length === 1) return line(0, text.length, range.getBoundingClientRect());
  let start = 0, cursor = 0, current;
  for (const char of text) {
    range.setStart(node, cursor);
    range.setEnd(node, cursor + char.length);
    const box = range.getBoundingClientRect();
    if (!box.width) { cursor += char.length; continue; }
    if (current && Math.abs(box.top - current.top) > 1) {
      line(start, cursor, current);
      start = cursor;
      current = null;
    }
    if (!current) { start = cursor; current = box; }
    cursor += char.length;
  }
  if (current) line(start, cursor, current);
}

function drawPoster(root, { scale }) {
  if (root.offsetWidth !== 1200 || getComputedStyle(root).position !== 'fixed') throw new Error('Load the build guide stylesheet before export');
  if (root.offsetHeight > 900) root.dataset.poster = 'compact';
  if (root.offsetHeight > 940) root.dataset.poster = 'dense';
  const origin = root.getBoundingClientRect();
  const canvas = root.ownerDocument.createElement('canvas');
  const height = Math.ceil(origin.height) * scale;
  if (height * 1200 * scale > 67108864 || height > 32767) throw new RangeError('Guide too tall for PNG export');
  canvas.width = 1200 * scale;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas 2D is unavailable');
  ctx.scale(scale, scale);
  ctx.fillStyle = getComputedStyle(root).backgroundColor;
  ctx.fillRect(0, 0, 1200, height / scale);
  function paint(el) {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const x = rect.left - origin.left, y = rect.top - origin.top;
    const w = rect.width, h = rect.height;
    ctx.save();
    if (el.classList.contains('ct-build-art')) {
      const cx = x + w / 2, cy = y + h / 2;
      ctx.beginPath();
      ctx.rect(x - 220, y, w + 244, h);
      ctx.clip();
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 400);
      glow.addColorStop(0, style.color);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 220, y, w + 244, h);
      ctx.strokeStyle = style.borderColor;
      for (const radius of [180, 203]) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([2, 4]);
      }
    } else {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, parseFloat(style.borderTopLeftRadius) || 0);
      ctx.fillStyle = style.backgroundColor;
      ctx.fill();
      ctx.strokeStyle = style.borderRightColor;
      if (parseFloat(style.borderRightWidth)) ctx.stroke();
      else {
        ctx.fillStyle = style.borderBottomColor;
        if (parseFloat(style.borderBottomWidth)) ctx.fillRect(x, y + h - 1, w, 1);
        ctx.fillStyle = style.borderTopColor;
        if (parseFloat(style.borderTopWidth)) ctx.fillRect(x, y, w, 1);
        ctx.fillStyle = style.borderLeftColor;
        if (parseFloat(style.borderLeftWidth)) ctx.fillRect(x, y, 1, h);
      }
    }
    if (el.tagName === 'LI') {
      ctx.fillStyle = style.color;
      ctx.beginPath();
      ctx.arc(x - 11, y + parseFloat(style.lineHeight) / 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (el.tagName === 'IMG') {
      const ratio = Math.max(w / el.naturalWidth, h / el.naturalHeight);
      const iw = el.naturalWidth * ratio, ih = el.naturalHeight * ratio;
      ctx.clip();
      ctx.drawImage(el, x + (w - iw) / 2, y + (h - ih) * parseFloat(style.objectPosition.split(' ')[1]) / 100, iw, ih);
    }
    for (const child of el.childNodes) {
      if (child.nodeType === 3) paintText(ctx, child, style, origin);
      else if (child.nodeType === 1) paint(child);
    }
    ctx.restore();
  }
  paint(root);
  return canvas;
}
