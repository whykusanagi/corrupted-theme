import { report } from './gallery-data.js';

const periods = document.querySelectorAll('[data-period]');
const bars = document.querySelector('.trend-bars');
let current;

function select(period) {
  current = report(period);
  for (const button of periods) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.period) === period));
  }
  document.querySelector('#interval').textContent = current.dates + ' · Sample traffic';
  document.querySelector('#total').textContent = current.total.toLocaleString('en-US');
  const peak = Math.max(...current.points.map(({ value }) => value ?? 0));
  bars.replaceChildren(...current.points.map(({ value }) => {
    const bar = document.createElement('span');
    if (value === null) bar.className = 'missing';
    else bar.style.height = (100 * value / peak) + '%';
    return bar;
  }));
}

for (const button of periods) {
  button.addEventListener('click', () => select(Number(button.dataset.period)));
}
document.querySelector('#reset').addEventListener('click', () => select(14));
document.querySelector('#toggle').addEventListener('click', event => {
  const button = event.currentTarget;
  button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
});
document.querySelector('#export').addEventListener('click', () => {
  const csv = ['Date,Region,Requests', ...current.rows.map(({ date, region, requests }) =>
    [date, region, requests ?? ''].join(','))].join('\r\n');
  const link = document.createElement('a');
  link.download = 'requests-' + current.period + 'd.csv';
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
select(14);
