const tools = document.querySelector('.directory-tools');
const query = tools.querySelector('input');
const filters = [...tools.querySelectorAll('[data-filter]')];
const groups = [...document.querySelectorAll('.directory-group')];
const empty = tools.querySelector('.directory-empty');
const status = tools.querySelector('[role=status]');
const url = new URL(location.href);
let selected = filters.find(b => b.dataset.filter === url.searchParams.get('category')) ?? filters[0];
query.value = url.searchParams.get('q') ?? '';

function update() {
  const category = selected.dataset.filter;
  const words = query.value.toLowerCase().trim().split(/\s+/);
  let total = 0;
  for (const filter of filters) filter.setAttribute('aria-pressed', String(filter === selected));
  for (const group of groups) {
    let count = 0;
    for (const link of group.querySelectorAll('.quick-link')) {
      const matches = category === 'all' || category === link.dataset.category ||
        (category === 'new' && group.hasAttribute('data-release'));
      const text = (link.textContent + ' ' + link.dataset.category).toLowerCase();
      link.hidden = !matches || !words.every(word => text.includes(word));
      if (!link.hidden) count++;
    }
    group.hidden = !count;
    total += count;
  }
  status.textContent = total + (total === 1 ? ' example' : ' examples');
  empty.hidden = total !== 0;
}

function apply() {
  update();
  const current = new URL(location.href);
  for (const [key, value] of [['category', selected.dataset.filter === 'all' ? '' : selected.dataset.filter], ['q', query.value.trim()]]) {
    if (value) current.searchParams.set(key, value);
    else current.searchParams.delete(key);
  }
  if (location.protocol !== 'file:') history.replaceState(null, '', current);
}

for (const button of filters) button.addEventListener('click', () => {
  selected = button;
  apply();
});
query.addEventListener('input', apply);
empty.querySelector('button').addEventListener('click', () => {
  query.value = '';
  selected = filters[0];
  apply();
  query.focus();
});
update();
tools.hidden = false;

for (const button of document.querySelectorAll('.install-code button')) {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const code = button.previousElementSibling;
    const result = document.querySelector('#copy-result');
    try {
      await navigator.clipboard.writeText(code.textContent);
      result.textContent = 'Copied to clipboard.';
    } catch {
      result.textContent = 'Select the code and copy it manually.';
    }
  });
}
