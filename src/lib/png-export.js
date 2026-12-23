/**
 * Export a DOM element to a PNG file.
 *
 * Supply a trusted renderer or install the optional peer for automatic DOM capture:
 *   npm install html2canvas
 *
 * @example
 *   const { exportElementAsPng } = await import('@whykusanagi/corrupted-theme/png-export');
 *   await exportElementAsPng(document.getElementById('card'), {
 *     filename: 'my-card.png',
 *     scale: 2,
 *     backgroundColor: '#000000'
 *   });
 *
 * @param {HTMLElement} el - The element to export
 * @param {object} [options]
 * @param {string} [options.filename='export.png'] - Download filename
 * @param {number} [options.scale=2] - Render scale (1 = 1:1, 2 = retina)
 * @param {string|null} [options.backgroundColor=null] - Optional background fill (transparent if null)
 * @param {Function} [options.renderer] - Trusted callback returning a final-size canvas or a promise for one
 * @returns {Promise<void>}
 */
export async function exportElementAsPng(el, options = {}) {
  if (!el || typeof el !== 'object') {
    throw new Error('exportElementAsPng: element is required');
  }
  if (typeof document === 'undefined') {
    throw new Error('exportElementAsPng: requires a browser environment');
  }

  const { filename = 'export.png', scale = 2, backgroundColor = null, renderer } = options;
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new RangeError('exportElementAsPng: scale must be a finite positive number');
  }
  if (renderer !== undefined && typeof renderer !== 'function') {
    throw new TypeError('exportElementAsPng: renderer must be a function');
  }
  if (pending.has(el)) throw new Error('exportElementAsPng: export already in progress');

  pending.add(el);
  try {
    const draw = renderer ?? await loadRenderer();
    const fonts = document.fonts?.ready;
    if (fonts) await bounded(fonts, 'font loading');
    const canvas = await draw(el, { scale, backgroundColor });
    if (typeof canvas?.toBlob !== 'function') {
      throw new TypeError('exportElementAsPng: renderer must return a canvas');
    }
    checkSize(canvas.width, canvas.height);
    const blob = await bounded(encode(canvas), 'PNG encoding');
    download(blob, filename);
  } finally {
    pending.delete(el);
  }
}

const pending = new WeakSet();

async function loadRenderer() {
  try {
    const module = await import('html2canvas');
    return module.default ?? module;
  } catch {
    throw new Error(
      "png-export requires 'html2canvas' as a peer dependency. " +
      "Install with: npm install html2canvas"
    );
  }
}

function checkSize(width, height) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) ||
      width <= 0 || height <= 0) {
    throw new RangeError('exportElementAsPng: canvas dimensions must be positive integers');
  }
}

async function bounded(promise, step) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`exportElementAsPng: ${step} timed out`)), 15000);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

function encode(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob?.type === 'image/png' && blob.size > 0) resolve(blob);
      else reject(new Error('exportElementAsPng: PNG encoding failed'));
    }, 'image/png');
  });
}

function download(blob, filename) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  let dispatched = false;
  try {
    link.download = filename;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    dispatched = true;
  } finally {
    // Give the browser time to start reading the URL after the click.
    if (dispatched) setTimeout(() => URL.revokeObjectURL(url), 1000);
    else URL.revokeObjectURL(url);
    link.remove();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { exportElementAsPng };
}
