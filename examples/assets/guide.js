import { GameGuide } from '../../src/lib/game-guide.js';
import { characters, items, palette, recipes } from './guide-data.js';

const host = document.querySelector('#guide');
const picker = document.querySelector('#preset');
const initial = new URL(location.href).searchParams.get('preset');
if ([...picker.options].some(opt => opt.value === initial)) picker.value = initial;

let guide;
function showPreset() {
  guide?.destroy();
  const preset = picker.value;
  guide = new GameGuide(host, {
    preset, stateKey: preset, characters, items, palette, recipes
  }).init();
  document.querySelector('#preset-note').textContent = {
    rpg: 'Choose a character to see stats and skills, or build a party of three.',
    tactics: 'Filter units by faction and compare a squad of up to four.',
    collection: 'Browse by series, inspect individual pieces and plan crafting costs.'
  }[preset];
}
picker.addEventListener('change', () => {
  const url = new URL(location.href);
  url.searchParams.set('preset', picker.value);
  history.replaceState(history.state, '', url);
  showPreset();
});
showPreset();
