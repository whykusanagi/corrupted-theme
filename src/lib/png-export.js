/**
 * Export a DOM element to a PNG file.
 *
 * Pass a trusted renderer for native export. Deprecated automatic DOM capture requires the optional peer.
 * Install it with npm install html2canvas.
 *
 * @example
 *   const { exportElementAsPng } = await import('@whykusanagi/corrupted-theme/png-export');
 *   await exportElementAsPng(document.querySelector('canvas#chart'), {
 *     filename: 'chart.png',
 *     scale: 1,
 *     renderer: element => element
 *   });
 *
 * @param {HTMLElement} el - The element to export
 * @param {object} [options]
 * @param {string} [options.filename='export.png'] - Download filename
 * @param {number} [options.scale=2] - Render scale (1 = 1:1, 2 = retina)
 * @param {string|null} [options.backgroundColor=null] - Optional background fill (transparent if null)
 * @param {Function} [options.renderer] - Trusted (element, { scale, backgroundColor }) callback returning a final-size canvas or a promise for one. Omission uses the deprecated optional html2canvas peer.
 * @returns {Promise<void>}
 */
export async function exportElementAsPng(el, options = {}) {
  if (!el || typeof el !== 'object') {
    throw new Error('exportElementAsPng: element is required');
  }
  if (typeof document === 'undefined') {
    throw new Error('exportElementAsPng: requires a browser environment');
  }

  const { filename = 'export.png', scale: input = 2, backgroundColor = null, renderer } = options;
  // Older consumers pass form values or null to request the element's native DPR.
  const scale = input === null
    ? (el.ownerDocument?.defaultView?.devicePixelRatio ?? 1)
    : typeof input === 'string' ? Number(input) : input;
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new RangeError('exportElementAsPng: scale must be a finite positive number');
  }
  if (renderer != null && typeof renderer !== 'function') {
    throw new TypeError('exportElementAsPng: renderer must be a function');
  }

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
}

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
    // A click dispatches a request. The browser may read the blob later.
    if (dispatched) setTimeout(() => URL.revokeObjectURL(url), 40_000);
    else URL.revokeObjectURL(url);
    link.remove();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { exportElementAsPng };
}
