// Ominous Temple is a character drawing. The spire runs down column zero.
// Each string is the right half of a row, including the center character.
import { TimerRegistry } from '../core/timer-registry.js';
import { seededRandom } from '../core/random-utils.js';
import { SFW_PHRASES, NSFW_PHRASES } from '../core/corruption-phrases.js';
import { TAU, WHITE, ROSE, VIOLET, smooth, bell, fract, glow } from './_canvas-block.js';

const { sin, cos, min, max, abs, floor, round } = Math;
const BLACK = '#000000', CYAN = '#7ef0ff', PINK = '#ff82d9';
const SIGNS = ['虚無の門が開く', '闇が私を呼んでいる', '古き神々が目覚める', 'アビスが見つめ返す'];
const SIDES = [-1, 1];
const CELL = 8, LINE = 12, TOP = 58, BASE = TOP + 23 * LINE;
const MONO = 'Menlo, Consolas, "Liberation Mono", monospace';
// ⸸ marks the foot of an inverted cross. A single pixel stencil keeps its
// low crossbar legible even when the terminal font lacks this character.
const ROWS = [
  '',
  '',
  '',
  '⸸',
  '▲╲',
  '│╲╲_        ╱',
  '⸸╲╲╲╲░▒▒▂▃▅╱',
  '▀▀┯▀┯▀┯▀┯▀╯',
  '⸸:⸸▦⸸▦║  ┆',
  '══╧═╧═╝  ◇',
  '│╲╲╲╲╲╲_        ╱',
  '⸸╲╲╲╲╲╲╲╲░▒▒▁▂▅╱',
  '▀▀┯▀┯▀┯▀┯▀┯▀┯▀╯',
  '◇ ║▦⸸▦⸸▦⸸▦║  ┆',
  '══╧═╧═╧═╧═╝  ◇',
  '▲╲╲╲╲╲╲╲╲╲╲__          ╱',
  '⸸╲╲╲╲╲╲╲╲╲╲╲╲╲░░▒▒▁▂▃▅╱',
  '▀▀┯▀┯▀┯▀┯▀┯▀┯▀┯▀┯▀┯▀▀╯',
  '═══╦═╦═══╦═══╦═══╗ ┆',
  '   ║ ║▦ ▦║▦ ▦║▦ ▦║ ◇',
  '   ║ ║▦⸸▦║▦⸸▦║▦⸸▦║ ┊',
  '   ║ ╠═══╬═══╬═══╣',
  '   ║ ║╳╳╳║╳╳╳║╳╳╳║  ┌┐',
  '═══╩═╩═══╩═══╩═══╩══╧╧══',
  '▀▀▀╤▀╤▀▀▀╤▀▀▀╤▀▀▀╤▀▀╤▀▀▀▀',
];
const INK = { '▦': ROSE, '◇': CYAN, '▀': PINK };
const MIRROR = { '╲':'╱', '╱':'╲', '╯':'╰', '╝':'╚', '╗':'╔', '╠':'╣', '╣':'╠', '┌':'┐', '┐':'┌' };

function type(c, size) {
  c.font = 'bold ' + size + 'px ' + MONO;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
}

function glyph(c, char, x, y, color, alpha = 1) {
  c.fillStyle = color;
  c.globalAlpha = alpha;
  c.fillText(char, x, y);
  c.globalAlpha = 1;
}

function invertedCross(c, x, foot, pixel) {
  c.fillStyle = WHITE;
  const left = x - floor(pixel / 2);
  const arm = pixel === 2 ? 4 : 3 * pixel;
  c.fillRect(left, foot - 10 * pixel, pixel, 10 * pixel);
  c.fillRect(left - arm, foot - 3 * pixel, 2 * arm + pixel, pixel);
}

// Rasterize the box drawing and dither once. Keep individual rows accessible
// so a damaged row can slip out of register independently of its neighbors.
function plate(canvas, scale, seed, markers) {
  const layer = canvas.ownerDocument.createElement('canvas');
  const ratio = min(4, max(1, Math.ceil(scale)));
  layer.width = 440 * ratio;
  layer.height = 360 * ratio;
  const c = layer.getContext('2d'), rand = seededRandom(seed);
  c.setTransform(ratio, 0, 0, ratio, 220 * ratio, 0);
  glow(c, 0, 165, 184, ROSE, .18);
  type(c, 8);
  for (let j = -24; j <= 24; j++) {
    for (let i = -35; i <= 35; i++) {
      const x = i * 5, y = j * 7, r = Math.hypot(x, y);
      const d = r - 139;
      if (d > 28 || d < -30) continue;
      const density = bell(d / (d < 0 ? 7 : 12)) * (.73 + rand() * .4);
      const mark = '.:+=░▒▓█'[min(7, floor(density * 8))];
      glyph(c, mark, x, 170 + y, density > .89 ? PINK : ROSE, min(1, .1 + density * 1.8));
    }
  }

  type(c, 13);
  ROWS.forEach((row, j) => {
    const y = TOP + j * LINE;
    c.fillStyle = BLACK;
    // Mask only the central roof mass. The horns and tassels float over the halo.
    if (j > 3) {
      const w = row.endsWith(' ╱') ? row.indexOf(' ') : row.length;
      c.fillRect(-(w - .5) * CELL, y - 6, (w * 2 - 1) * CELL, LINE);
    }
    for (let i = 1 - row.length; i < row.length; i++) {
      const ch = row[abs(i)];
      if (ch === ' ' || (!markers && '◇┊┆'.includes(ch))) continue;
      if (ch === '⸸') {
        const pixel = j === 3 ? 4 : j === 20 ? 2 : 1;
        invertedCross(c, i * CELL, y + 4, pixel);
        continue;
      }
      const color = INK[ch] || VIOLET;
      const intensity = ch === '╳' ? .5 : .72 + rand() * .28;
      const mark = i < 0 ? MIRROR[ch] || ch : ch;
      if (ch === '╲' && abs(i) > 1) {
        glyph(c, '▒', i * CELL, y, VIOLET, .43);
      }
      glyph(c, mark, i * CELL, y, color, intensity);
    }
  });
  // Downsample once for a soft phosphor fringe around the original characters.
  const fringe = canvas.ownerDocument.createElement('canvas');
  fringe.width = 88;
  fringe.height = 72;
  const g = fringe.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(layer, 0, 0, fringe.width, fringe.height);
  return { layer, fringe };
}

function drawTemple(c, { layer, fringe }, t, markers, seed) {
  if (markers) {
    type(c, 11);
    for (let i = 0; i < 88; i++) {
      const a = (i / 88 + t * .012) * TAU;
      const x = round(167 * cos(a)), y = round(170 + 161 * sin(a));
      if (y < 225) glyph(c, i % 11 === 0 ? '◇' : i % 2 ? '·' : '+', x, y, i % 11 ? VIOLET : CYAN, .78);
    }
  }
  const fault = t < 1 ? 0 : bell((t % 2 - .24) / .108);
  const damage = seededRandom(seed + floor(t * 14));
  const r = layer.width / 440;
  // Resolve the spire first. A short band of undecoded rows leads the scan.
  const scan = min(ROWS.length, max(4, floor(3 + t * 28)));
  const end = scan === ROWS.length ? 360 : TOP + scan * LINE - LINE / 2;
  type(c, 13);
  for (let j = scan; j < min(ROWS.length, scan + 4); j++) {
    const span = ROWS[j].length;
    for (let i = 1 - span; i < span; i++) {
      glyph(c, '░▒╫01+%#'[floor(damage() * 8)], i * CELL, TOP + j * LINE,
        j === scan ? CYAN : VIOLET, .83 - .22 * (j - scan));
    }
  }
  // Tear on row boundaries. The rest of the terminal stays legible.
  let start = 0;
  for (let j = 0; j < scan; j++) {
    if (fault < .03 || damage() > .18) continue;
    const y = TOP + j * LINE - LINE / 2;
    const dx = round((damage() - .5) * 10 * fault) * CELL;
    if (y > start) c.drawImage(layer, 0, start * r, layer.width, (y - start) * r, -220, start, 440, y - start);
    c.drawImage(layer, 0, y * r, layer.width, LINE * r, -220 + dx, y, 440, LINE);
    c.fillStyle = j % 2 ? CYAN : ROSE;
    c.globalAlpha = fault * .65;
    c.fillRect(dx - 150 + damage() * 120, y, 30 + damage() * 95, 1);
    c.globalAlpha = 1;
    start = y + LINE;
  }
  c.drawImage(layer, 0, start * r, layer.width, (end - start) * r, -220, start, 440, end - start);
  c.save();
  c.globalCompositeOperation = 'screen';
  c.globalAlpha = .5 * (1 - fault);
  c.drawImage(fringe, 0, 0, 88, end / 5, -220, 0, 440, end);
  c.restore();
}

function gate(c, t, power) {
  const width = round(2 * power);
  c.save();
  c.globalCompositeOperation = 'screen';
  glow(c, 0, BASE - 20, 55, PINK, .12 + power * .44);
  c.restore();
  type(c, 13);
  for (let j = 0; j < 4; j++) {
    const y = BASE - LINE * (j + 1);
    for (let i = -2; i <= 2; i++) {
      if (abs(i) > width) {
        glyph(c, i < 0 ? '›' : '‹', i * CELL, y, VIOLET, .76);
      } else {
        const ch = i === 0 ? '█' : '░▒▓▒'[(floor(t * 6) + j + abs(i)) % 4];
        glyph(c, ch, i * CELL, y, i === 0 ? WHITE : PINK);
      }
    }
  }
}

// Return the signal as broken runs of type. Each row has a different latency.
function echo(c, t, power, rand) {
  type(c, 12);
  for (let j = 0; j < 10; j++) {
    const a = (1 - j / 10) ** 1.5 * smooth((t - .8) * 4 - j * .065), y = BASE + 25 + j * 11;
    const offset = round(sin(t * 2.5 + j * 8) * (j + 1) * .62) * CELL;
    for (let i = -23; i <= 23; i++) {
      const v = rand();
      if (v > .69 && abs(i) > 2) continue;
      const hot = abs(i) <= 2 && power > v;
      glyph(c, hot ? '=' : '-_:.'[floor(v * 4)], i * CELL + offset, y,
        hot ? PINK : i % 4 ? VIOLET : ROSE, a * (hot ? 1 : .57));
    }
  }
}

// Two asymmetric, curling strings of data leave each side of the plinth.
function tendrils(c, t, text) {
  type(c, 11);
  for (const side of SIDES) {
    for (let k = 0; k < 2; k++) {
      const phase = t * .76 + k * 2.1 + side;
      const pulse = fract(t * .36 + k * .53 + side * .18);
      for (let i = 0; i < 50; i++) {
        const u = i / 50, a = u * 7.4 + sin(phase) * u;
        if (u > (t - .8) * 1.45) break;
        const x = side * (75 + k * 62 + u * 171 - sin(a) * u * 97);
        const y = 345 + u * (72 + k * 21) + sin(a * 1.25 + phase) * u * 47;
        const hot = bell((u - pulse) / .075);
        const mark = text && i === round(pulse * 50) ? '虚無崩壊'[i % 4] : i % 5 ? '·' : '+';
        glyph(c, mark, round(x), round(y), hot > .7 ? CYAN : k ? ROSE : PINK,
          min(1, (.72 + hot) * (1 - u ** 3)));
      }
    }
  }
}

function background(c, half, top, bottom, t, rand, phrases, text) {
  type(c, 10);
  for (let i = 0; i < 260; i++) {
    const x = round((rand() * 2 - 1) * half / CELL) * CELL;
    const y = round((top + rand() * (bottom - top)) / LINE) * LINE;
    const phase = sin(t * 2 + i * 231);
    if (abs(x) < 185 && y > 35) continue;
    glyph(c, i % 9 ? '.' : '+', x, y, i % 5 ? VIOLET : PINK, .36 + phase * .22);
  }
  if (!text) return;
  const count = min(22, 2 * floor((half - 172) / 20));
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? -1 : 1;
    const x = side * round((184 + (half - 196) * (i + 1) / count) / 12) * 12;
    const word = phrases[i % phrases.length];
    const offset = fract(rand() + t * (.04 + rand() * .08));
    const y = top + floor(offset * (bottom - top) / LINE) * LINE;
    for (let j = 0; j < min(word.length, 19); j++) {
      const row = y - j * LINE;
      if (row < top || (abs(x) < 218 && row > 218 && row < 357)) continue;
      glyph(c, word[j], x, row, j === 0 ? CYAN : i % 3 ? VIOLET : ROSE,
        sin(offset * Math.PI) * (j ? .4 - j * .019 : .7));
    }
  }
}

// Move the seals above the arch in portrait. Keep the rain outside their frames.
function seals(c, half, top, t, text) {
  const compact = half < 360;
  const x = compact ? 126 : min(320, half * .67);
  const y = compact ? top * .5 + 8 : 176;
  if (compact && top > -164) return;
  for (const side of SIDES) {
    c.save();
    c.translate(x * side, y);
    c.fillStyle = BLACK;
    c.fillRect(-33, -80, 66, 148);
    const pulse = fract(t * .25 + side * .13);
    type(c, 12);
    for (let j = -6; j <= 6; j++) {
      for (const dir of SIDES) {
        const corner = j === -6 ? (dir > 0 ? '┐' : '┌') : (dir > 0 ? '┘' : '└');
        if (abs(j) === 6) glyph(c, corner, dir * 27, j * 10, PINK, .8);
        else glyph(c, '┊', dir * 27, j * 10, ROSE, .3 + .7 * bell((j - 12 * pulse + 6) / 2));
      }
    }
    glyph(c, '◇', 0, -72, CYAN, .72);
    glyph(c, '┴', 0, 60, ROSE);
    type(c, 38);
    const chars = text ? (side < 0 ? '虚無' : '崩壊') : '╳╳';
    for (let j = 0; j < 2; j++) {
      const row = j * 46 - 21;
      glyph(c, chars[j], -2, row, VIOLET, .6);
      glyph(c, chars[j], 1, row, ROSE, .82);
    }
    c.restore();
  }
}

function caption(c, t, w, h) {
  const phrase = SIGNS[floor(t / 2) % SIGNS.length];
  const count = floor(smooth((t % 2) / .72) * phrase.length);
  const size = min(w / 19, max(11, min(24, h / 36)));
  const y = h - max(18, h * .059), x = -size * phrase.length / 2;
  type(c, size);
  glyph(c, '>', x - size, y, CYAN);
  for (let i = 0; i < phrase.length; i++) {
    glyph(c, i < count ? phrase[i] : '░▒▓'[floor(t * 17 + i) % 3],
      x + size * (i + .5), y, i < count ? WHITE : ROSE, i < count ? 1 : .72);
  }
  if (t % 1 < .74) {
    c.fillStyle = PINK;
    c.fillRect(x + phrase.length * size + 6, y - size * .45, size * .56, size);
  }
}

export class OminousTemple {
  constructor(container, options = {}) {
    this.container = container;
    this._timers = new TimerRegistry();
    this.duration = Number.isFinite(options.duration) && options.duration > 0 ? options.duration : 10000;
    this.seed = options.seed ?? 0;
    this.showCorruptedText = options.showCorruptedText ?? true;
    this.showRitualMarkers = options.showRitualMarkers ?? true;
    this.templeSize = options.templeSize ?? 'large';
    this.nsfw = options.nsfw ?? false;
    if (options.nsfw === undefined && (options.lewdMode !== undefined || options.includeLewd !== undefined)) {
      console.warn('[OminousTemple] lewdMode/includeLewd is deprecated; use nsfw');
      this.nsfw = options.lewdMode ?? options.includeLewd;
    }
  }

  renderAt(ms = 0) {
    const host = this.container;
    if (!this.canvas) {
      const canvas = this.canvas = host.ownerDocument.createElement('canvas');
      canvas.style.cssText = 'inset:0;width:100%;height:100%;display:block;z-index:9998;pointer-events:none';
      canvas.style.position = host === host.ownerDocument.body ? 'fixed' : 'absolute';
      canvas.setAttribute('aria-hidden', 'true');
      host.appendChild(canvas);
      this.ctx = canvas.getContext('2d');
      const pool = this.nsfw ? NSFW_PHRASES : SFW_PHRASES;
      const rng = seededRandom(this.seed);
      this._phrases = Array.from({ length: 8 }, () => pool[floor(rng() * pool.length)]);
    }
    const { ctx: c, canvas } = this;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = min(window.devicePixelRatio || 1, 2);
    const factor = Number.isFinite(this.templeSize) ? max(.5, min(this.templeSize, 1)) :
      this.templeSize === 'small' ? .64 : this.templeSize === 'medium' ? .82 : 1;
    const scale = min(w / 450, h / 540) * factor * dpr;
    const width = Math.round(w * dpr), height = Math.round(h * dpr);
    const half = width / (2 * scale), top = BASE - height * .62 / scale;
    const bottom = BASE + height * .38 / scale;
    if (!this._layer || canvas.width !== width || canvas.height !== height || this._scale !== scale) {
      canvas.width = width;
      canvas.height = height;
      this._scale = scale;
      this._layer = plate(canvas, scale, this.seed, this.showRitualMarkers);
    }
    // Even a short transition needs to finish decoding the gate.
    const elapsed = Number.isFinite(ms) ? max(0, min(ms, this.duration)) : 0;
    const t = elapsed / min(1000, this.duration / 3.4);
    const rand = seededRandom(this.seed);
    const power = smooth((t - .8) / 1.95) * (.91 + .09 * sin(t * 2.1));
    c.resetTransform();
    c.fillStyle = BLACK;
    c.fillRect(0, 0, width, height);
    c.setTransform(scale, 0, 0, scale, width / 2, -top * scale);
    background(c, half, top, bottom, t, rand, this._phrases, this.showCorruptedText);
    if (this.showRitualMarkers) seals(c, half, top, t, this.showCorruptedText);
    drawTemple(c, this._layer, t, this.showRitualMarkers, this.seed);
    if (t >= .8) {
      gate(c, t, power);
      echo(c, t, power, rand);
      tendrils(c, t, this.showCorruptedText);
    }
    c.resetTransform();
    c.fillStyle = BLACK + '27';
    for (let y = 0; y < height; y += max(3, round(3 * scale))) c.fillRect(0, y, width, 1);
    if (this.showCorruptedText) {
      c.setTransform(dpr, 0, 0, dpr, width / 2, 0);
      caption(c, t, w, h);
    }
  }

  play() {
    this.stop();
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.renderAt(min(this.duration, 3400));
      return Promise.resolve();
    }
    const start = performance.now();
    return new Promise(resolve => {
      this._finish = resolve;
      const tick = () => {
        const elapsed = performance.now() - start;
        this.renderAt(elapsed);
        if (elapsed < this.duration) this._timers.requestAnimationFrame(tick);
        else this._timers.setTimeout(() => this.destroy(), 500);
      };
      tick();
    });
  }

  stop() { this.destroy(); }

  destroy() {
    this._timers.clearAll();
    this.canvas?.remove();
    this.canvas = this.ctx = this._layer = null;
    this._finish?.();
    this._finish = null;
  }
}
