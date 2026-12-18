import { createGamePalette, GameProfile } from '../../src/lib/game-guide.js';
import { characters, items } from './guide-data.js';

const find = selector => document.querySelector(selector);
const scale = find('#scale');
const elements = find('#elements');
const params = new URL(location.href).searchParams;
for (const menu of [scale, elements]) {
  const initial = params.get(menu.id);
  if ([...menu.options].some(option => option.value === initial)) menu.value = initial;
}
let palette;
let color = params.get('grade') ?? 'gold';
let affinity = params.get('element') ?? 'Wind';
let previews = [];

const character = characters.find(row => row.id === 'celeste');
const equipment = items.find(row => row.id === 'ruby');
function preview(sync) {
  const grade = palette.grades.find(grade => grade.color === color);
  for (const node of find('#grades').children) node.setAttribute('aria-pressed', String(node.value === color));
  for (const node of find('#tones').children) node.setAttribute('aria-pressed', String(node.value === affinity));
  for (const profile of previews) profile.destroy();
  // Both views take the same palette and grade. Character borders show the element.
  const record = row => ({ id: row.id, name: row.name, image: row.image, type: row.type,
    elements: [affinity], tier: grade.label });
  const sample = row => JSON.stringify({ ...record(row),
    image: 'examples/assets/' + row.image.split('/').pop() }, null, 2);
  previews = [
    new GameProfile(find('#character'), { palette, compact: true, record: record(character) }).init(),
    new GameProfile(find('#equipment'), { palette, compact: true, record: record(equipment), items: true }).init()
  ];
  find('#chosen').textContent = grade.label + ' · ' + grade.name + ' ' + grade.hex + '  /  ' + affinity + ' ' + palette.element(affinity);
  find('#sample').textContent = `import '@whykusanagi/corrupted-theme';
import { createGamePalette, GameProfile } from '@whykusanagi/corrupted-theme/game-guide';

export const palette = createGamePalette({
  rarity: '${scale.value}',
  elements: '${elements.value}'
});

const character = ${sample(character)};
const equipment = ${sample(equipment)};

new GameProfile(document.querySelector('#character'), {
  palette, compact: true, record: character
}).init();
new GameProfile(document.querySelector('#equipment'), {
  palette, compact: true, record: equipment, items: true
}).init();`;
  if (sync) {
    const url = new URL(location.href);
    for (const [name, value] of Object.entries({ scale: scale.value, elements: elements.value, grade: color, element: affinity })) {
      url.searchParams.set(name, value);
    }
    history.replaceState(history.state, '', url);
  }
}

function draw(sync) {
  palette = createGamePalette({ rarity: scale.value, elements: elements.value });
  if (!palette.grades.some(g => g.color === color)) color = 'gold';
  if (!Object.hasOwn(palette.colors, affinity)) affinity = 'Wind';
  const grades = find('#grades');
  const tones = find('#tones');
  grades.replaceChildren();
  tones.replaceChildren();
  const choice = (root, value, tone, action) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = value;
    button.style.setProperty('--tone', tone);
    button.addEventListener('click', () => { action(); preview(true); });
    root.append(button);
    return button;
  };
  for (const grade of palette.grades) {
    const button = choice(grades, grade.color, grade.hex, () => { color = grade.color; });
    const ns = 'http://www.w3.org/2000/svg';
    const gem = document.createElementNS(ns, 'svg');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#crystal');
    gem.setAttribute('aria-hidden', 'true');
    gem.append(use);
    const name = document.createElement('strong');
    name.textContent = grade.label;
    const tone = document.createElement('span');
    tone.textContent = grade.name;
    button.append(gem, name, tone);
  }
  for (const [name, hex] of Object.entries(palette.colors)) {
    const button = choice(tones, name, hex, () => { affinity = name; });
    palette.elementBadge(button, name);
  }
  preview(sync);
}

scale.addEventListener('change', () => draw(true));
elements.addEventListener('change', () => draw(true));
draw(false);
