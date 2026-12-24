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
 * @param {string[]} [options.images] - URLs to load anonymously and pass to a custom renderer in order.
 * @param {boolean} [options.waitForImages=false] - Require the target's image elements to decode successfully.
 * @param {Function} [options.prepareClone] - Trusted automatic capture hook for the cloned target only.
 * @param {boolean} [options.useCORS=false] - Use anonymous cross-origin loading during automatic capture.
 * @returns {Promise<void>}
 */
export async function exportElementAsPng(el, options = {}) {
  if (!el || typeof el !== 'object') {
    throw new Error('exportElementAsPng: element is required');
  }
  if (typeof document === 'undefined') {
    throw new Error('exportElementAsPng: requires a browser environment');
  }

  const { filename = 'export.png', scale: input = 2, backgroundColor = null, renderer,
    prepareClone, images, waitForImages = false, useCORS = false } = options;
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

  if (prepareClone != null && (renderer || typeof prepareClone !== 'function')) {
    throw new TypeError('prepareClone requires automatic DOM capture and a callback');
  }
  if (images != null && (!renderer || !Array.isArray(images) || images.length > 128)) {
    throw new TypeError('Supply up to 128 image URLs with a custom renderer');
  }
  const sources = images?.slice();
  // Reject oversized automatic captures before loading the peer. Recheck
  // once fonts settle, since line wrapping can change the rendered height.
  if (!renderer) checkCaptureSize(el, scale);
  const draw = renderer ?? await bounded(loadRenderer(), 'renderer loading');
  const fonts = (el.ownerDocument ?? document).fonts?.ready;
  if (fonts) await bounded(fonts, 'font loading');
  const renderOptions = { scale, backgroundColor };
  const budget = { pixels: 0 };
  if (sources) renderOptions.images = await loadImages(sources, budget);
  if (waitForImages) await waitForTarget(el, budget);
  const lifetime = new AbortController();
  let cloneFrame;
  if (!renderer) {
    checkCaptureSize(el, scale);
    if (useCORS) renderOptions.useCORS = true;
    if (prepareClone || waitForImages) {
      renderOptions.onclone = async (doc, target) => {
        // The optional renderer can leave its iframe behind on a rejected hook.
        // Keep only the frame for this request, never the live document's host.
        const frame = doc?.defaultView?.frameElement;
        if (doc !== el.ownerDocument && frame?.ownerDocument === el.ownerDocument &&
          frame?.classList.contains('html2canvas-container')) {
          cloneFrame = frame;
          if (lifetime.signal.aborted) frame.remove();
        }
        if (!target || target === el || target.ownerDocument !== doc) throw new Error('Missing cloned target');
        lifetime.signal.throwIfAborted();
        await prepareClone?.(target);
        lifetime.signal.throwIfAborted();
        if (waitForImages) await waitForTarget(target, budget, lifetime.signal);
        lifetime.signal.throwIfAborted();
        checkCaptureSize(target, scale);
      };
    }
  }
  // A timeout discards the result of this call only. The renderer retains
  // ownership of its own work and cannot trigger a late download here.
  let canvas;
  try {
    canvas = await bounded(draw(el, renderOptions), 'rendering', 60_000);
  } finally {
    lifetime.abort();
    cloneFrame?.remove();
  }
  if (typeof canvas?.toBlob !== 'function') {
    throw new TypeError('exportElementAsPng: renderer must return a canvas');
  }
  checkSize(canvas.width, canvas.height);
  const blob = await bounded(encode(canvas), 'PNG encoding');
  download(blob, filename);
}

// Do not retry an anonymous failure in a mode that can taint the canvas.
/**
 * Load a drawable image. Cross-origin servers must permit anonymous reads.
 * @param {string} src - Host-selected HTTP(S), blob or image data URL.
 * @param {AbortSignal} [signal]
 * @returns {Promise<HTMLImageElement>}
 */
export async function loadExportImage(src, signal) {
  return loadImage(src, signal, { pixels: 0 });
}

// The browser can read image data during loading. Reserve the intrinsic
// dimensions before explicitly decoding, then check again for source changes.
async function decodeImage(image, budget, signal) {
  if (!image.complete) {
    let cleanup;
    const ready = new Promise((resolve, reject) => {
      const fail = () => reject(new Error('Image unavailable'));
      image.addEventListener('load', resolve);
      image.addEventListener('error', fail);
      signal?.addEventListener('abort', fail);
      cleanup = () => {
        image.removeEventListener('load', resolve);
        image.removeEventListener('error', fail);
        signal?.removeEventListener('abort', fail);
      };
    });
    try { await bounded(ready, 'image loading'); }
    finally { cleanup(); }
  }
  signal?.throwIfAborted();
  const { naturalWidth: width, naturalHeight: height } = image;
  checkSize(width, height);
  budget.pixels += width * height;
  if (budget.pixels > 67_108_864) throw new RangeError('Image pixel budget exceeded');
  await bounded(image.decode(), 'image decoding');
  signal?.throwIfAborted();
  if (image.naturalWidth !== width || image.naturalHeight !== height) {
    throw new Error('Image dimensions changed during decoding');
  }
}

async function loadImage(src, signal, budget) {
  if (typeof src !== 'string' || !src.trim()) throw new TypeError('Missing image URL');
  const url = new URL(src, document.baseURI);
  if (!['https:', 'http:', 'blob:'].includes(url.protocol) && !/^data:image\//i.test(src)) {
    throw new TypeError('Unsupported image URL');
  }
  signal?.throwIfAborted();
  const image = new Image();
  image.crossOrigin = 'anonymous';
  const cancel = () => image.removeAttribute('src');
  signal?.addEventListener('abort', cancel, { once: true });
  try {
    image.src = url.href;
    await decodeImage(image, budget, signal);
    return image;
  } catch (error) {
    cancel();
    signal?.throwIfAborted();
    throw new Error('Could not load image. Check availability and CORS.', { cause: error });
  } finally {
    signal?.removeEventListener('abort', cancel);
  }
}

async function loadImages(sources, budget) {
  const controller = new AbortController();
  const images = [];
  let cursor = 0;
  async function worker() {
    while (cursor < sources.length) {
      const i = cursor++;
      try {
        images[i] = await loadImage(sources[i], controller.signal, budget);
      } catch (error) { throw new Error('Failed to load image ' + (i + 1), { cause: error }); }
    }
  }
  try {
    await bounded(Promise.all(Array.from({ length: Math.min(4, sources.length) }, worker)), 'image loading');
    return images;
  } catch (error) {
    for (const img of images) img?.removeAttribute('src');
    throw error;
  } finally { controller.abort(); }
}

async function waitForTarget(el, budget, parent) {
  const lifetime = new AbortController();
  try {
    await bounded(decodeImages(el, budget, lifetime.signal, parent), 'image loading');
  } finally { lifetime.abort(); }
}

async function decodeImages(el, budget, signal, parent) {
  const images = el.tagName === 'IMG' ? [el] : Array.from(el.querySelectorAll('img'));
  if (images.length > 128) throw new RangeError('Too many images for export');
  for (const [i, image] of images.entries()) {
    signal.throwIfAborted();
    parent?.throwIfAborted();
    try {
      await decodeImage(image, budget, signal);
    } catch (error) { throw new Error('Failed to decode image ' + (i + 1), { cause: error }); }
  }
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

function checkCaptureSize(el, scale) {
  const doc = el.ownerDocument;
  let { width, height } = el.getBoundingClientRect();
  // html2canvas uses the full document for the body and root element.
  if (doc && (el === doc.body || el === doc.documentElement)) {
    for (const node of [doc.body, doc.documentElement]) {
      if (!node) continue;
      width = Math.max(width, node.scrollWidth, node.offsetWidth, node.clientWidth);
      height = Math.max(height, node.scrollHeight, node.offsetHeight, node.clientHeight);
    }
  }
  checkSize(Math.floor(Math.ceil(width) * scale), Math.floor(Math.ceil(height) * scale));
}

function checkSize(width, height) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) ||
      width <= 0 || height <= 0) {
    throw new RangeError('exportElementAsPng: canvas dimensions must be positive integers');
  }
  if (width > 32_767 || height > 32_767 || width * height > 67_108_864) {
    throw new RangeError('exportElementAsPng: canvas dimensions exceed the export limit');
  }
}

async function bounded(promise, step, ms = 15_000) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`exportElementAsPng: ${step} timed out`)), ms);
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
  module.exports = { exportElementAsPng, loadExportImage };
}
