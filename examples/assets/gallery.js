import { ResponsiveNav } from '../../src/lib/responsive-nav.js';
import { TrendChart } from '../../src/lib/trend-chart.js';
import { Heatmap } from '../../src/lib/heatmap.js';
import { DataTable } from '../../src/lib/data-table.js';
import { mountHeaderSeal } from '../../src/lib/abyssal-seal.js';
import { report, sites, weekdays } from './gallery-data.js';

const byId = id => document.getElementById(id);
const number = n => n.toLocaleString('en-US');
const NS = 'http://www.w3.org/2000/svg';

function svg(parent, tag, attrs, text) {
  const node = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

new ResponsiveNav(document.querySelector('.gallery-nav')).init();

const palette = byId('palette');
const motion = byId('motion');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let flat = reduce.matches;
let seal;
function showSeal() {
  seal?.destroy();
  seal = mountHeaderSeal(byId('crest'), { palette: palette.value, flat });
  const selection = new URLSearchParams({ artwork: 'seal', palette: palette.value, motion: flat ? 'still' : 'animated' });
  byId('edit-header').href = 'page-header.html?' + selection;
  motion.textContent = flat ? 'Animate' : 'Still mode';
}
palette.addEventListener('change', () => {
  if (['ink', 'gilt'].includes(palette.value)) flat = true;
  showSeal();
});
motion.addEventListener('click', () => { flat = !flat; showSeal(); });
reduce.addEventListener('change', () => { if (reduce.matches) { flat = true; showSeal(); } });
showSeal();
document.querySelector('.seal-controls').hidden = false;

// Sparkline and SVG export share the same gaps, scale and observed values.
function spark(parent, points, width, height, stroke) {
  const top = Math.max(1, ...points.map(p => p.value ?? 0));
  let line = '', penDown = false;
  for (const [i, point] of points.entries()) {
    if (point.value === null) { penDown = false; continue; }
    const x = 2 + i * (width - 4) / (points.length - 1);
    const y = height - 2 - point.value / top * (height - 4);
    line += (penDown ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    penDown = true;
  }
  svg(parent, 'path', { d: line, stroke, 'stroke-width': 1.65, 'stroke-linejoin': 'round', fill: 'none' });
}

const drawer = byId('details');
let detail;
function openRegion(region) {
  byId('region-title').textContent = region.name;
  byId('region-total').textContent = number(region.total) + ' requests · ' + current.dates;
  drawer.showModal();
  detail = new TrendChart(byId('region-trend'), {
    title: region.name + ' traffic', unit: 'Requests', points: region.points, summary: describe(region.points)
  }).init();
}
drawer.addEventListener('close', () => { detail?.destroy(); detail = null; });
byId('inspect-log').addEventListener('click', () => {
  const picker = byId('region');
  picker.value = byId('region-title').textContent;
  filterLog();
  drawer.close();
  picker.focus({ preventScroll: true });
  picker.scrollIntoView({ block: 'center' });
});

function showRanking(ranking) {
  const list = byId('ranked');
  list.replaceChildren();
  for (const [i, region] of ranking.entries()) {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    const position = document.createElement('span');
    position.textContent = String(i + 1).padStart(2, '0');
    position.setAttribute('aria-hidden', 'true');
    const name = document.createElement('span');
    name.className = 'region-label';
    name.textContent = region.name;
    const bar = document.createElement('span');
    bar.className = 'ct-meter';
    bar.style.setProperty('--v', region.total / ranking[0].total);
    name.append(bar);
    button.append(position, name);
    const plot = svg(button, 'svg', { viewBox: '0 0 80 32', 'aria-hidden': 'true' });
    spark(plot, region.points, 80, 32, 'currentColor');
    const count = document.createElement('strong');
    count.textContent = number(region.total);
    const chevron = document.createElement('i');
    chevron.textContent = '›';
    chevron.setAttribute('aria-hidden', 'true');
    button.append(count, chevron);
    button.addEventListener('click', () => openRegion(region));
    li.append(button);
    list.append(li);
  }
}

function describe(points) {
  const observed = points.filter(p => p.value !== null);
  const peak = observed.reduce((a,b) => a.value > b.value ? a : b);
  const missing = points.length - observed.length;
  return 'Peak of ' + number(peak.value) + ' on Jun ' + new Date(peak.time).getUTCDate() + '. ' +
    missing + (missing === 1 ? ' day' : ' days') + ' without readings.';
}

function filterLog() {
  const region = byId('region').value;
  table.setView({ filters: region ? { region } : {}, page: 1 });
}
for (const region of sites) byId('region').add(new Option(region, region));
byId('region').addEventListener('change', filterLog);
document.querySelector('.log-filter').addEventListener('submit', event => event.preventDefault());

document.querySelector('.explorer').hidden = false;
let current;
const trend = new TrendChart(byId('traffic'), {
  title: 'Daily requests', unit: 'Requests', summary: 'Loading traffic', points: []
}).init();
const heatmap = new Heatmap(byId('weekday'), {
  title: 'Weekday totals', unit: 'Requests', rowLabels: sites, columnLabels: weekdays, values: []
}).init();
const table = new DataTable(byId('log'), {
  title: 'Daily requests by region', rows: [], pageSize: 6,
  columns: [
    { key: 'date', label: 'Day (UTC)', type: 'text' },
    { key: 'region', label: 'Region', type: 'text' },
    { key: 'requests', label: 'Requests', type: 'number' }
  ]
}).init();

function render(period) {
  current = report(period);
  for (const btn of document.querySelectorAll('[data-period]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.period) === period));
  }
  byId('interval').textContent = current.dates + ' · ' + number(current.total) + ' requests · Synthetic data';
  byId('export-status').textContent = '';
  trend.setData(current.points, describe(current.points));
  heatmap.setData(current.matrix);
  showRanking(current.ranking);
  table.setData(current.rows);
  filterLog();
}

for (const button of document.querySelectorAll('[data-period]')) {
  button.addEventListener('click', () => render(Number(button.dataset.period)));
}
render(14);

// Create a standalone vector summary with the same selected range, all regions,
// and no dependencies on the host page's fonts, CSS or external URLs.
function exportReport() {
  const styles = getComputedStyle(document.documentElement);
  const token = key => styles.getPropertyValue('--' + key).trim();
  const ink = token('text'), muted = token('text-secondary'), accent = token('accent-light');
  const root = document.createElementNS(NS, 'svg');
  root.setAttribute('viewBox', '0 0 840 560');
  root.setAttribute('width', '840');
  root.setAttribute('height', '560');
  root.setAttribute('role', 'img');
  svg(root, 'title', {}, 'Network activity by region, ' + current.dates);
  svg(root, 'desc', {}, current.ranking.map(r => r.name + ' ' + r.total).join(', '));
  svg(root, 'rect', { width: 840, height: 560, fill: token('bg-secondary') });
  const text = (x,y,size,fill,value,anchor = 'start') => svg(root, 'text',
    { x,y,fill,'font-size':size,'font-family':'sans-serif','text-anchor':anchor },value);
  text(44,52,15,accent,'CORRUPTED THEME   /   NETWORK ACTIVITY');
  text(44,111,40,ink,number(current.total) + ' requests');
  text(796,108,18,muted,current.dates,'end');
  text(44,164,15,muted,'Region');
  text(534,164,15,muted,'Daily trend');
  text(796,164,15,muted,'Requests','end');
  for (const [i, item] of current.ranking.entries()) {
    const y = 207 + 56 * i;
    text(44,y,19,ink,item.name);
    svg(root, 'rect', { x:165,y:y-11,width:320,height:9,fill:token('surface-elevated') });
    svg(root, 'rect', { x:165,y:y-11,width:320 * item.total / current.ranking[0].total,height:9,fill:accent });
    spark(svg(root,'g',{ transform:'translate(534 ' + (y - 22) + ')' }), item.points, 136, 32, accent);
    text(796,y,19,ink,number(item.total),'end');
  }
  text(44,496,16,muted,'Synthetic traffic · UTC · Gaps mark days without readings.');
  text(44,524,16,muted,'Bars share a scale. Each trend uses its own daily peak.');
  const data = new XMLSerializer().serializeToString(root);
  const url = URL.createObjectURL(new Blob([data], { type:'image/svg+xml' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'network-activity-' + current.period + 'd.svg';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  byId('export-status').textContent = 'SVG prepared for all regions, ' + current.dates + '.';
}
byId('download').addEventListener('click', exportReport);
