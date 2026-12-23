// Renderer for the signal card's fixed design. The browser lays out the
// heading, Japanese message and wrapping badge row before we draw them.
export function drawSignalCard(card, { scale = 2, backgroundColor = null } = {}) {
  const box = card.getBoundingClientRect();
  const width = Math.ceil(box.width * scale);
  const height = Math.ceil(box.height * scale);
  if (!(width > 0 && height > 0 && width <= 8192 && height <= 8192 && width * height <= 16777216)) {
    throw new RangeError('Invalid card dimensions');
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  if (backgroundColor !== null) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.scale(scale, scale);
  // CSS 135deg gradients project the two opposite corners onto a 45° line.
  const offset = (box.width - box.height) / 4;
  const gradient = ctx.createLinearGradient(offset, -offset, box.width - offset, box.height + offset);
  gradient.addColorStop(0, '#0a0a1a');
  gradient.addColorStop(1, '#1a001a');
  paintBox(ctx, box, box, getComputedStyle(card), gradient);
  for (const label of card.querySelectorAll('h4, p, .badge')) {
    const style = getComputedStyle(label);
    if (label.classList.contains('badge')) {
      paintBox(ctx, box, label.getBoundingClientRect(), style, style.backgroundColor);
    }
    ctx.save();
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const spacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    const nativeSpacing = 'letterSpacing' in ctx;
    if (nativeSpacing) ctx.letterSpacing = spacing;
    ctx.fillStyle = style.color;
    // DOM ranges include the font's full line box. Align the alphabetic
    // baseline to that box rather than the center of the em square.
    const metrics = ctx.measureText(label.textContent);
    if (Number.isFinite(metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent)) {
      ctx.textBaseline = 'alphabetic';
      ctx.translate(0, (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2);
    } else ctx.textBaseline = 'middle';
    if (label.matches('h4')) {
      ctx.shadowColor = style.color;
      ctx.shadowBlur = 12 * scale;
    }
    paintText(ctx, box, label.firstChild, !nativeSpacing && parseFloat(spacing) !== 0);
    ctx.restore();
  }
  return canvas;
}

function paintBox(ctx, origin, rect, style, fill) {
  const border = parseFloat(style.borderTopWidth);
  const radius = parseFloat(style.borderTopLeftRadius);
  const width = rect.width - border;
  const height = rect.height - border;
  ctx.beginPath();
  ctx.roundRect(rect.left - origin.left + border / 2, rect.top - origin.top + border / 2,
    width, height, Math.min(radius - border / 2, height / 2));
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = style.borderTopColor;
  ctx.lineWidth = border;
  ctx.stroke();
}

// Each label contains a single text node. Keep the browser's line breaks
// and draw whole lines so glyph shaping and spacing survive wrapping.
function paintText(ctx, origin, node, positionLetters) {
  // Only the fixed ASCII title and badges use tracking. Preserve shaped runs
  // for the multilingual message even on engines without canvas spacing.
  const individual = positionLetters && /^[ -~]+$/.test(node.data);
  const range = document.createRange();
  let line;
  for (const match of node.data.matchAll(/\S/gu)) {
    const end = match.index + match[0].length;
    range.setStart(node, match.index);
    range.setEnd(node, end);
    const rect = range.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    if (individual) {
      ctx.fillText(match[0], rect.left - origin.left, center - origin.top);
      continue;
    }
    if (!line || Math.abs(center - line.center) > rect.height / 2) {
      if (line) drawLine();
      line = { start: match.index, left: rect.left, center };
    }
    line.end = end;
    line.right = rect.right;
  }
  if (line) drawLine();

  function drawLine() {
    const text = node.data.slice(line.start, line.end);
    // Center each shaped run on the measured DOM line even when the
    // browser rounds fallback glyphs differently at the export scale.
    const x = (line.left + line.right - ctx.measureText(text).width) / 2;
    ctx.fillText(text, x - origin.left, line.center - origin.top);
  }
}
