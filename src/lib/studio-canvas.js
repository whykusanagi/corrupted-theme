/**
 * Opt-in still graphics for posters and cards. Geometry and drawing share a
 * pixel coordinate system. Use the same seed, inputs and fonts on export.
 * @module lib/studio-canvas
 */
import { seededRandom } from '../core/random-utils.js';

const accents = Object.freeze({
  pink: '#d94f90', purple: '#8b5cf6', magenta: '#ff00ff',
  white: '#ffffff', night: '#e86ca8', cyan: '#00ffff'
});

/** Read the resolved CSS roles or use the default palette off the DOM. */
export function studioPalette(name = 'pink', element) {
  if (!Object.hasOwn(accents, name)) throw new RangeError('Unknown preset');
  const css = element?.ownerDocument.defaultView.getComputedStyle(element);
  const read = (role, fallback) => css?.getPropertyValue('--ct-art-' + role).trim() || fallback;
  const accent = read('accent', accents[name]);
  return {
    text: read('text', '#ffffff'), accent,
    surface: read('surface', name === 'night' ? '#0f0f1a' : '#12121a'),
    shadow: read('shadow', '#000000'), glow: read('glow', accent)
  };
}

function box(rect) {
  if (![rect.x, rect.y, rect.width, rect.height, rect.x + rect.width, rect.y + rect.height].every(Number.isFinite)
    || rect.width <= 0 || rect.height <= 0) throw new RangeError('Expected a finite rectangle with positive dimensions');
  return rect;
}

function overlap(a, b) {
  const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
  const width = Math.min(a.x + a.width, b.x + b.width) - x;
  const height = Math.min(a.y + a.height, b.y + b.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
}

/**
 * Project a source-pixel trim into an output viewport. Pan moves the image
 * by a fraction of the viewport. Offsets are output pixels.
 * @param {object} source - width and height of the untrimmed image
 * @param {object} viewport - x, y, width, height
 * @param {object} [options]
 * @param {object} [options.trim] - Source-pixel crop
 * @param {string} [options.fit='contain']
 * @param {number} [options.zoom=1]
 * @param {boolean} [options.flip=false]
 */
export function frameGeometry(source, viewport, options = {}) {
  const full = box({ x: 0, y: 0, width: source.naturalWidth ?? source.videoWidth ?? source.width,
    height: source.naturalHeight ?? source.videoHeight ?? source.height });
  const { trim = full, fit = 'contain', flip = false, zoom = 1,
    panX = 0, panY = 0, offsetX = 0, offsetY = 0 } = options;
  box(viewport);
  box(trim);
  if (trim.x < 0 || trim.y < 0 || trim.x + trim.width > full.width || trim.y + trim.height > full.height ||
    !['contain', 'cover'].includes(fit) || zoom <= 0 || ![zoom, panX, panY, offsetX, offsetY].every(Number.isFinite)) {
    throw new RangeError('Invalid crop or transform');
  }
  const scale = (fit === 'cover' ? Math.max : Math.min)(viewport.width / trim.width, viewport.height / trim.height) * zoom;
  const width = trim.width * scale, height = trim.height * scale;
  const image = box({
    x: viewport.x + (viewport.width - width) / 2 + panX * viewport.width + offsetX,
    y: viewport.y + (viewport.height - height) / 2 + panY * viewport.height + offsetY,
    width, height
  });
  return { trim: { ...trim }, viewport: { ...viewport }, image, scale, flip };
}

/** Draw the projected crop and clip it to the viewport. */
export function drawPortrait(ctx, source, frame) {
  const { trim, viewport, image, flip } = frame;
  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(viewport.x, viewport.y, viewport.width, viewport.height);
    ctx.clip();
    ctx.translate(image.x + (flip ? image.width : 0), image.y);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(source, trim.x, trim.y, trim.width, trim.height, 0, 0, image.width, image.height);
  } finally { ctx.restore(); }
}

/** Return clipped or obstructed source regions with their visible intersection and overlay IDs. */
export function analyzeRegions(frame, regions, overlays) {
  const { trim, viewport, image, scale, flip } = frame;
  const results = [];
  for (const region of regions) {
    box(region);
    const left = region.x - trim.x;
    const mapped = box({
      x: image.x + (flip ? trim.width - left - region.width : left) * scale,
      y: image.y + (region.y - trim.y) * scale,
      width: region.width * scale, height: region.height * scale
    });
    const cropped = overlap(mapped, image);
    const visible = cropped && overlap(cropped, viewport);
    const clipped = !visible || visible.width + 1e-7 < mapped.width || visible.height + 1e-7 < mapped.height;
    const collisions = visible ? overlays.filter(o => overlap(visible, box(o))).map(o => o.id) : [];
    if (clipped || collisions.length) results.push({ id: region.id, mapped, visible, clipped, collisions });
  }
  return results;
}

/**
 * Create a painter for a finished-size 2D context. The overlay list records
 * content bounds for analyzeRegions. Background marks are decorative.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} [options]
 * @param {number} [options.seed=1]
 * @param {object} [options.palette]
 */
export function studioPainter(ctx, { seed = 1, palette = studioPalette() } = {}) {
  const random = seededRandom(seed);
  if (!ctx.getTransform().isIdentity) throw new RangeError('Draw in output pixels on an unscaled context');
  const overlays = [];
  const { width, height } = ctx.canvas;
  function paint(draw) {
    ctx.save();
    try { return draw(); } finally { ctx.restore(); }
  }
  function track(id, rect) {
    const bounds = { ...box(rect), id };
    overlays.push(bounds);
    return bounds;
  }
  function panel(id, rect) {
    const { x, y, width: w, height: h } = box(rect);
    paint(() => {
      ctx.fillStyle = palette.surface;
      ctx.globalAlpha = .9;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = palette.accent;
      ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
    });
    return track(id, rect);
  }
  function headline(id, text, rect, options) {
    return drawLabel(id, text, rect, options);
  }
  function drawLabel(id, text, rect, { size = 72, family = 'sans-serif', rgb = 0, glow = 0, color = palette.text } = {}, beforeDraw) {
    box(rect);
    if (![size, rgb, glow].every(Number.isFinite) || size < 1 || glow < 0 || rect.width <= 2 * Math.abs(rgb)) {
      throw new RangeError('Invalid text bounds');
    }
    return paint(() => {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      const value = String(text);
      if (!value.trim()) throw new RangeError('Expected visible text');
      const pad = Math.ceil(glow * 2);
      const limit = rect.width - 2 * (Math.abs(rgb) + pad);
      ctx.font = '800 12px ' + family;
      const probe = ctx.font;
      ctx.font = '800 14px ' + family;
      if (probe === ctx.font) throw new TypeError('Invalid headline font');
      if (ctx.canvas.ownerDocument?.fonts?.check(ctx.font, value) === false) {
        throw new Error('Load the headline font before painting');
      }
      let lo = 1, hi = Math.min(2048, Math.floor(size)), best;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        ctx.font = '800 ' + mid + 'px ' + family;
        const m = ctx.measureText(value);
        const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        if (w <= limit && h <= rect.height - pad * 2) {
          best = { m, w, h, mid };
          lo = mid + 1;
        } else hi = mid - 1;
      }
      if (!best || !best.w || !best.h) throw new RangeError('Headline cannot fit');
      const { m, w, h, mid } = best;
      ctx.font = '800 ' + mid + 'px ' + family;
      const top = rect.y + (rect.height - h) / 2;
      const left = rect.x + pad + Math.abs(rgb) + m.actualBoundingBoxLeft;
      const baseline = top + m.actualBoundingBoxAscent;
      beforeDraw?.();
      const bounds = track(id, { text: value, x: rect.x, y: top - pad,
        width: w + 2 * (Math.abs(rgb) + pad), height: h + 2 * pad });
      ctx.beginPath();
      ctx.rect(bounds.x, bounds.y, bounds.width, bounds.height);
      ctx.clip();
      ctx.shadowOffsetX = ctx.shadowOffsetY = 0;
      if (rgb) {
        ctx.fillStyle = '#00ffff';
        ctx.fillText(value, left - rgb, baseline);
        ctx.fillStyle = '#ff0000';
        ctx.fillText(value, left + rgb, baseline);
      }
      ctx.shadowColor = glow ? palette.glow : palette.shadow;
      ctx.shadowBlur = glow;
      ctx.fillStyle = color;
      ctx.fillText(value, left, baseline);
      return bounds;
    });
  }
  function badge(id, label, rect) {
    if (rect.width <= 16 || rect.height <= 8) throw new RangeError('Badge is too small');
    return drawLabel(id + '-text', label, { x: rect.x + 8, y: rect.y + 4, width: rect.width - 16, height: rect.height - 8 },
      { size: rect.height * .6, color: palette.accent }, () => panel(id, rect));
  }
  function meter(id, value, rect) {
    if (!Number.isFinite(value)) throw new RangeError('Expected finite progress');
    const bounds = panel(id, rect);
    bounds.value = Math.min(1, Math.max(0, value));
    paint(() => {
      ctx.fillStyle = palette.accent;
      ctx.fillRect(rect.x, rect.y, rect.width * bounds.value, rect.height);
    });
    return bounds;
  }
  function texture({ grid = 0, stars = 0, scanlines = false, corners = false, slices = 0 } = {}) {
    if (![grid, stars, slices].every(n => Number.isSafeInteger(n) && n >= 0) || stars > 10000 || slices > 128) {
      throw new RangeError('Invalid texture workload');
    }
    paint(() => {
      ctx.fillStyle = palette.accent;
      if (grid) {
        ctx.globalAlpha = .14;
        for (let x = 0; x < width; x += grid) ctx.fillRect(x, 0, 1, height);
        for (let y = 0; y < height; y += grid) ctx.fillRect(0, y, width, 1);
      }
      ctx.globalAlpha = .75;
      for (let i = 0; i < stars; i++) {
        const x = random() * width, y = random() * height, r = 1 + random() ** 6 * 6;
        ctx.fillRect(x - r, y, 2 * r, 1);
        ctx.fillRect(x, y - r, 1, 2 * r);
      }
      if (corners) for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
        const x = dx === 1 ? 18 : width - 18, y = dy === 1 ? 18 : height - 18;
        ctx.fillRect(x, y, dx * 40, dy * 3);
        ctx.fillRect(x, y, dx * 3, dy * 40);
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < slices; i++) {
        const y = Math.floor(random() * height);
        ctx.drawImage(ctx.canvas, 0, y, width, 3, Math.round(random() * 20 - 10), y, width, 3);
      }
      if (scanlines) {
        ctx.fillStyle = palette.shadow;
        ctx.globalAlpha = .12;
        for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1);
      }
    });
  }
  return { overlays, headline, panel, meter, badge, texture };
}
