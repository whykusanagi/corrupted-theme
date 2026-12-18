import { ResponsiveNav } from '../../src/lib/responsive-nav.js';

// The preview uses local sample values. No settings or addresses are stored.
const form = document.querySelector('#digest-options');
const preview = document.querySelector('#digest-preview');
const periods = {
  week: { title: 'Weekly summary', visits: 18420, goal: 24000, previous: 16500, unit: 'week' },
  month: { title: 'Monthly summary', visits: 76300, goal: 90000, previous: 72000, unit: 'month' },
  quarter: { title: 'Quarterly summary', visits: 219840, goal: 300000, previous: 210000, unit: 'quarter' }
};
const count = new Intl.NumberFormat('en-US');
function render() {
  const { title, visits, goal, previous, unit } = periods[form.elements.period.value];
  const percent = Math.round(visits / goal * 100);
  preview.querySelector('h2').textContent = title;
  preview.querySelector('strong').textContent = count.format(visits);
  preview.querySelector('.goal').textContent = percent + '% of ' + count.format(goal) + ' visits';
  preview.querySelector('.progress-bar').style.width = percent + '%';
  const comparison = preview.querySelector('.comparison');
  comparison.hidden = !form.elements.compare.checked;
  comparison.textContent = '+' + count.format(visits - previous) + ' since last ' + unit;
}
form.addEventListener('change', render);
// Native reset applies the defaults after dispatching its event.
form.addEventListener('reset', () => requestAnimationFrame(render));
render();

for (const nav of document.querySelectorAll('main nav.navbar')) {
  new ResponsiveNav(nav).init();
}

const pagination = document.querySelector('.pagination');
const pages = pagination.querySelectorAll('[data-page]');
pagination.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target) return;
  const current = pagination.querySelector('[aria-current]');
  const next = Number(target.dataset.page) || Number(current.dataset.page) + Number(target.dataset.step);
  const active = pages[next - 1];
  if (!active) return;
  current.removeAttribute('aria-current');
  current.parentElement.classList.remove('active');
  active.setAttribute('aria-current', 'page');
  active.parentElement.classList.add('active');
  for (const control of pagination.querySelectorAll('[data-step]')) {
    control.disabled = !pages[next - 1 + Number(control.dataset.step)];
    control.parentElement.classList.toggle('disabled', control.disabled);
  }
  if (target.disabled) active.focus();
});

const sampleTitle = document.querySelector('#format-preview');
const styles = { bold: 'fontWeight', italic: 'fontStyle', underline: 'textDecoration' };
document.querySelector('#format-demo').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const group = button.parentElement;
  if (group.dataset.axis) {
    for (const choice of group.children) choice.setAttribute('aria-pressed', String(choice === button));
    sampleTitle.style[group.dataset.axis] = button.value;
  } else {
    const enable = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(enable));
    sampleTitle.style[styles[button.value]] = enable ? button.value : '';
  }
});
