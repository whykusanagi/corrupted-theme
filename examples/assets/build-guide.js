import { BuildGuide } from '../../src/lib/build-guide.js';
import { copyWithFeedback } from '../../src/core/clipboard-helpers.js';

const presets = {
  shooter: {
    title: 'CELESTE', rank: 'T0', traits: ['Burst II', 'SMG', 'Support', 'Frost'],
    skills: [['Skill 1', 'Ghost trail', 10], ['Skill 2', 'Signal relay', 7], ['Burst', 'Nightfall', 10]],
    left: 'Overload gear', right: 'Harmony cubes', picks: ['Resilience', 'Bastion'],
    gear: [
      'Start with **4× Elemental damage** and **4× ATK**. Ghost trail shares ==80% of ATK== with the squad.',
      'Add **3× critical damage** and **1× max ammo**. Swap ammo for another critical roll when the team has fast reloads.',
      'Keep Celeste in the second slot so Signal relay activates before the main attacker.'
    ],
    gearNote: 'Take Signal relay to 10 if the squad needs a longer shield.',
    loadout: [
      'On a short magazine, choose ==Resilience== to cut the downtime between bursts.',
      'Switch to ==Bastion== for sustained fire against bosses.',
      'For a defensive team, try **Vigor** to increase shield strength.'
    ],
    loadoutNote: 'Use the same cube for every run when comparing damage.'
  },
  rpg: {
    title: 'CELESTE / STARWEAVER', rank: 'S', traits: ['Mage', 'Void', 'Back row'],
    skills: [['Spell', 'Eclipse', 8], ['Passive', 'Afterimage', 6], ['Ultimate', 'Starfall', 9]],
    left: 'Relic sets', right: 'Party rotation', picks: ['Lumen', 'Vigil'],
    gear: ['Collect **four pieces of Starlight** for the extra spell charge. Choose ==haste== on boots and a Void bonus on the pendant.',
      'If your team needs a second healer, pair **two pieces of Dawn** with two pieces of Starlight.'],
    gearNote: 'Save one charge to interrupt the next cast.',
    loadout: ['Open with ==Lumen== to shield the party. Switch to **Vigil** and mark the highest priority enemy.',
      'Cast **Eclipse** twice before Starfall. On longer fights, wait until the next wave spawns before spending the second charge.'],
    loadoutNote: 'Swap Vigil for a guardian if the back row is exposed.'
  }
};

const get = id => document.getElementById(id);
const preset = get('preset'), edit = get('edit'), editor = get('editor'), status = get('status');
const query = new URL(location.href).searchParams;
if (Object.hasOwn(presets, query.get('preset'))) preset.value = query.get('preset');
let guide;
function paragraph(line) {
  return line.split(/(\*\*[^*]+\*\*|==[^=]+==)/g).map((run, i) => i % 2 && run.slice(2, -2).trim()
    ? { text: run.slice(2, -2), tone: run.startsWith('=') ? 'gold' : 'pink' } : run);
}

function refresh() {
  const p = presets[preset.value];
  const value = key => editor.elements.namedItem(key).value.trim();
  const lines = key => value(key).split('\n').filter(Boolean).map(paragraph);
  const data = {
    title: value('headline') || p.title, rank: value('rank'),
    portrait: { src: new URL('./celeste-avatar.png', import.meta.url).href, focus: .32 },
    traits: p.traits.map(name => ({ name })),
    targets: p.skills.map(([label, name], i) => ({
      name, label: label.toUpperCase() + ' TARGET', value: value('target' + i) || null
    })),
    sections: [
      { title: p.left, lines: lines('gear'), note: value('gearNote') },
      { title: p.right, picks: value('picks').split(',').map(s => s.trim()).filter(Boolean).map(name => ({ name })),
        lines: lines('loadout'), note: value('loadoutNote') }
    ],
    profile: { href: 'game-guide.html', label: 'Orbit Guard / Celeste', icon: 'assets/mark.svg' },
    credit: value('credit')
  };
  if (guide) guide.update(data);
  else guide = new BuildGuide(get('build'), data).init();
  status.textContent = '';
}

function setup(fromLink = false) {
  const p = presets[preset.value], fields = get('fields');
  fields.replaceChildren();
  function field(name, title, initial, multiline = false) {
    const label = document.createElement('label');
    const input = document.createElement(multiline ? 'textarea' : 'input');
    input.name = name;
    input.maxLength = multiline ? 3000 : 80;
    input.value = (fromLink ? query.get(name) ?? String(initial) : String(initial)).slice(0, input.maxLength);
    label.append(title, input);
    fields.append(label);
  }
  field('headline', 'Character', p.title);
  field('rank', 'Rank', p.rank);
  field('credit', 'Credit', 'Build by Orbit Guard');
  p.skills.forEach(([label, name, level], i) => field('target' + i, label + ' · ' + name, level));
  field('picks', 'Recommendations, separated by commas', p.picks.join(', '));
  field('gear', p.left, p.gear.join('\n'), true);
  field('gearNote', 'Gear note', p.gearNote);
  field('loadout', p.right, p.loadout.join('\n'), true);
  field('loadoutNote', 'Closing note', p.loadoutNote);
  refresh();
}

function editing(open) {
  editor.hidden = !open;
  edit.setAttribute('aria-expanded', String(open));
  (open ? editor.elements.namedItem('headline') : edit).focus();
}
edit.onclick = () => editing(editor.hidden);
editor.onsubmit = event => { event.preventDefault(); editing(false); };
editor.oninput = refresh;
editor.onkeydown = event => { if (event.key === 'Escape') editing(false); };
get('reset').onclick = () => setup();
preset.onchange = () => setup();
get('share').onclick = async event => {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('preset', preset.value);
  for (const [key, value] of new FormData(editor)) url.searchParams.set(key, value);
  status.textContent = await copyWithFeedback(event.currentTarget, url.href) ? 'Link copied.' : 'Clipboard unavailable.';
};
get('export').onclick = async event => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    await guide.exportPng(preset.value + '-build.png');
    status.textContent = 'PNG ready.';
  } catch (error) {
    status.textContent = 'Export failed. ' + error.message;
  } finally {
    button.disabled = false;
  }
};
setup(true);
