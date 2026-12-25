// Three host-owned compositions. Keep ordinary links free of private inputs.
import { choiceField, resultRegion, detailDrawer } from '../../src/lib/application-controls.js';
import { voicePlayer, frameControls, slotRows } from '../../src/lib/studio-controls.js';
import { studioPalette, studioPainter, drawPortrait, frameGeometry, analyzeRegions } from '../../src/lib/studio-canvas.js';
import { exportElementAsPng, loadExportImage } from '../../src/lib/png-export.js';
import { copyWithFeedback } from '../../src/core/clipboard-helpers.js';

const get = id => document.getElementById(id);
const board = get('board');
const format = get('format');
const notice = get('notice');
const save = get('export');
const presets = {
  stream: [1280, 720, 'NIGHT SHIFT', 'LIVE FROM SECTOR 07'],
  recap: [1080, 1350, 'THANK YOU', 'THE NIGHT CREW'],
  guide: [1200, 1500, 'CELESTE', 'SCOUT   /   SUPPORT']
};
const params = new URL(location.href).searchParams;
if (Object.hasOwn(presets, params.get('format'))) format.value = params.get('format');
const tones = ['pink', 'purple', 'magenta', 'white', 'night', 'cyan'];
// Every public preset uses the same bundled Celeste portrait.
const portraitURL = new URL('./celeste-avatar.png', import.meta.url).href;
const protectedAreas = [
  { id: 'Face', x: 310, y: 300, width: 290, height: 245 },
  { id: 'Hand heart', x: 260, y: 530, width: 355, height: 250 }
];

const drawer = detailDrawer(get('editor'), { title: 'Edit card', ticks: true });
const tools = [];
let celeste, state, rows, pending = false, valid = false;
// Keep draft strings unchanged. Render only a bounded display value and
// never replace the previous preview with a partially drawn export.
function display(value, fallback, limit) {
  const text = String(value ?? '').trim().replace(/[\p{Cc}\p{Cf}]/gu, '');
  if (!/[^\s\p{Mark}]/u.test(text)) return fallback;
  const letters = Array.from(text);
  return letters.length > limit ? letters.slice(0, limit - 1).join('') + '…' : text;
}

function metric(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(999999, Math.max(0, number)) : 0;
}

function paint() {
  try {
    render();
    valid = true;
    notice.textContent = state.compare ? 'Turn off Compare original before exporting.' : '';
  } catch {
    valid = false;
    notice.textContent = 'Unable to draw this card. Check the text and framing.';
    save.disabled = true;
  }
}

function render() {
  const [width, height, title, subtitle] = presets[format.value];
  const buffer = document.createElement('canvas');
  buffer.width = width;
  buffer.height = height;
  board.dataset.ctTone = state.color;
  const palette = studioPalette(state.color, board);
  const ctx = buffer.getContext('2d');
  const painter = studioPainter(ctx, { palette, seed: 704 });
  ctx.fillStyle = palette.surface;
  ctx.fillRect(0, 0, width, height);
  const gradient = ctx.createRadialGradient(width * .76, height * .29, 0, width * .76, height * .29, width * .68);
  gradient.addColorStop(0, palette.accent);
  gradient.addColorStop(1, palette.surface);
  ctx.globalAlpha = .38;
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;
  painter.texture({ grid: 48, stars: 130, slices: 8, scanlines: true, corners: true });
  const rect = (x, y, width, height) => ({ x, y, width, height });
  const stream = format.value === 'stream';
  const top = stream ? 510 : Math.round(height * .48);
  const side = stream ? 480 : width * .5;
  const viewport = rect(width - side - 60, top - side, side, side);
  const frame = frameGeometry(celeste, viewport, state.compare ? {} : state);
  drawPortrait(ctx, celeste, frame);
  ctx.strokeStyle = palette.accent;
  ctx.strokeRect(viewport.x + .5, viewport.y + .5, side - 1, side - 1);
  const left = 60, textWidth = stream ? 608 : viewport.x - left - 30;
  const headline = display(get('headline').value, title, 64);
  painter.headline('edition', 'ORBIT  /  07', rect(left, 66, textWidth, 40), { size: 32, color: palette.accent });
  const letters = Array.from(headline);
  const lineCount = Math.min(4, Math.ceil(letters.length / (stream ? 14 : 11)));
  const lineSize = Math.ceil(letters.length / lineCount);
  for (let i = 0; i < lineCount; i++) {
    const part = letters.slice(i * lineSize, (i + 1) * lineSize).join('').trim();
    if (part) painter.headline('title-' + i, part, rect(left, 138 + i * 206 / lineCount, textWidth, 206 / lineCount),
      { size: 136, rgb: 2, glow: 2 });
  }
  painter.badge('class', subtitle, rect(left, 367, textWidth * .95, 58));
  if (!stream) {
    const total = rows.reduce((sum, row) => sum + metric(row.value), 0);
    const note = format.value === 'guide' ? 'TIER 04   /   ECHO' : total + ' CONTRIBUTIONS';
    painter.headline('summary', note, rect(left, 465, textWidth, 56), { size: 35 });
  }
  painter.panel('stats', rect(left, top, width - left * 2, height - top - 60));
  const visible = rows.slice(0, stream ? 2 : 7);
  const rowHeight = (height - top - 105) / Math.max(1, visible.length);
  for (const [i, row] of visible.entries()) {
    const y = top + 18 + i * rowHeight + Math.max(0, (rowHeight - 105) / 2);
    const h = Math.min(90, rowHeight * .72);
    painter.headline('label-' + i, display(row.label, 'Untitled', 25), rect(92, y, width * .41, h), { size: 39 });
    painter.headline('value-' + i, display(row.value, '—', 10), rect(width * .53, y, width * .16, h), { size: 44, color: palette.accent });
    painter.headline('note-' + i, display(row.notes, row.group, 15), rect(width * .72, y, width * .18, h), { size: 23 });
    painter.meter('meter-' + i, metric(row.value) / 10, rect(92, y + h, width * .36, 4));
  }
  const affected = analyzeRegions(frame, protectedAreas, painter.overlays);
  get('safety').textContent = [
    affected.length ?
      'Review framing · ' + affected.map(r => r.id + (r.clipped ? ' clipped' : ' behind ' + r.collisions.join(', '))).join(' / ') :
      'Celeste’s face and hands are in frame',
    visible.length < rows.length ? 'Showing first ' + visible.length + ' of ' + rows.length + ' rows' : '',
    width + ' × ' + height
  ].filter(Boolean).join(' · ');
  board.width = width;
  board.height = height;
  board.getContext('2d').drawImage(buffer, 0, 0);
  const alt = ['Portrait of Celeste', ...painter.overlays.map(o => o.text)].filter(Boolean).join(' · ');
  board.setAttribute('aria-label', alt);
  get('alternate').textContent = alt;
  const mirror = get('mirror');
  mirror.width = 400;
  mirror.height = Math.round(400 * height / width);
  mirror.getContext('2d').drawImage(board, 0, 0, mirror.width, mirror.height);
  get('crop-status').textContent = get('safety').textContent;
  save.disabled = pending || state.compare;
}

function setup(fromLink = false) {
  for (const tool of tools.splice(0)) tool.destroy();
  drawer.body.replaceChildren();
  const list = document.createElement('div');
  list.className = 'lab-list';
  drawer.body.append(list);
  const proof = document.createElement('div');
  proof.className = 'lab-proof';
  const mirror = document.createElement('canvas');
  mirror.id = 'mirror';
  mirror.setAttribute('aria-hidden', 'true');
  const status = document.createElement('span');
  status.id = 'crop-status';
  proof.append(mirror, status);
  list.append(proof);
  const label = document.createElement('label');
  label.className = 'ct-control-field';
  label.textContent = 'Headline';
  const input = document.createElement('input');
  input.id = 'headline';
  input.maxLength = 64;
  input.value = (fromLink && params.get('headline')?.slice(0, 64)) || presets[format.value][2];
  input.oninput = paint;
  label.append(input);
  list.append(label);
  function section(title, open = false) {
    const details = document.createElement('details');
    details.open = open;
    const summary = document.createElement('summary');
    summary.textContent = title;
    const host = document.createElement('div');
    details.append(summary, host);
    list.append(details);
    return host;
  }
  const guide = format.value === 'guide';
  const groups = guide ? ['Skills', 'Equipment'] : ['Crew', 'Guests'];
  const labels = guide ? ['Signal boost', 'Shield relay', 'Overdrive', 'Optic', 'Core'] :
    format.value === 'stream' ? ['Ranked wins', 'Sector clears'] : ['North crew', 'Orbit crew', 'Signal crew'];
  rows = labels.map((label, i) => ({
    id: 'row-' + i, group: groups[i >= 3 ? 1 : 0], label, value: String([9, 7, 10, 5, 8][i]),
    notes: guide ? (i >= 3 ? 'Recommended' : 'Skill level') : 'Contributions'
  }));
  tools.push(frameControls(section('Framing and color', true), {
    colors: tones, onChange(next) { state = next; paint(); }
  }));
  tools.push(slotRows(section('Rows and equipment'), {
    rows, groups, onChange(value) { rows = value; paint(); }
  }));
}

const retry = get('retry');
async function start() {
  if (retry.getAttribute('aria-disabled') === 'true') return;
  retry.setAttribute('aria-disabled', 'true');
  notice.textContent = 'Loading Celeste…';
  const controller = new AbortController();
  const artworkFailure = new Error('Artwork unavailable'), fontFailure = new Error('Fonts unavailable');
  let image, portraitReady = false, timeout;
  try {
    const deadline = new Promise((_, reject) => {
      timeout = setTimeout(() => reject(portraitReady ? fontFailure : artworkFailure), 15_000);
    });
    const portrait = loadExportImage(portraitURL, controller.signal)
      .then(value => { image = value; portraitReady = true; }, () => { throw artworkFailure; });
    const fonts = document.fonts.ready.catch(() => { throw fontFailure; });
    await Promise.race([Promise.all([portrait, fonts]), deadline]);
  } catch (error) {
    controller.abort();
    notice.textContent = error === fontFailure ?
      'Fonts could not become ready. Check your connection and try again.' :
      error === artworkFailure ? 'Celeste could not load. Check your connection and try again.' :
        'The editor could not start. Please try again.';
    retry.removeAttribute('aria-disabled');
    retry.hidden = false;
    return;
  } finally {
    clearTimeout(timeout);
  }
  celeste = image;
  setup(true);
  for (const input of [format, get('edit'), get('share'), get('reset')]) input.disabled = false;
  if (document.activeElement === retry) format.focus();
  retry.hidden = true;
}
retry.onclick = start;

get('edit').onclick = event => drawer.open(event.currentTarget);
get('share').onclick = async event => {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('format', format.value);
  url.searchParams.set('headline', get('headline').value);
  notice.textContent = await copyWithFeedback(event.currentTarget, url.href) ? 'Link copied.' : 'Clipboard unavailable.';
};
format.onchange = get('reset').onclick = () => setup();
save.onclick = async () => {
  if (pending || state.compare || !valid) return;
  pending = save.disabled = true;
  const snapshot = document.createElement('canvas');
  snapshot.width = board.width;
  snapshot.height = board.height;
  try {
    snapshot.getContext('2d').drawImage(board, 0, 0);
    await exportElementAsPng(snapshot, {
      filename: format.value + '.png', scale: 1, renderer: canvas => canvas
    });
    notice.textContent = 'Download requested.';
  } catch { notice.textContent = 'Export failed. Check the image and try again.'; }
  finally { pending = false; save.disabled = state.compare || !valid; }
};

start();

// Keep media outside the exported frame. Closing the panel stops playback.
const cues = get('cues');
let disposeCues;
cues.ontoggle = () => {
  disposeCues?.();
  disposeCues = undefined;
  if (!cues.open) return;
  const src = '../assets/voice-line.mp3';
  const items = [
    { id: 'full', name: 'Signal check', src,
      transcript: 'Testing. One, two, three, four, five. Five, four, three, two, one. This is not a test. Celeste, out.' },
    { id: 'end', name: 'Sign-off', src: src + '#t=8.1', transcript: 'This is not a test. Celeste, out.' }
  ];
  let player;
  const preview = resultRegion(get('cue-preview'), { label: 'Voice cue' });
  preview.set('empty', 'Select a cue to see its transcript.');
  const choice = choiceField(get('cue-choice'), {
    label: 'Voice cue', items,
    onChange(item) {
      player?.destroy();
      player = voicePlayer(preview.body, { clips: [item] });
      preview.set('ready', item.name);
    }
  });
  disposeCues = () => { player?.destroy(); choice.destroy(); preview.destroy(); };
};
