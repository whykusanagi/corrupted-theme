import { element, label, measure, mount } from './_view.js';
import { button, control, option, picture, viewParams } from './_guide-controls.js';
import { affinities } from './_game-palette.js';
import { catalog, combinedStats, recipeIndex, settings } from './_game-model.js';

/** Unique member slots, optional equipment and a caller-supplied stat calculation. */
export class TeamBuilder {
  /**
   * @param {HTMLElement} host - Container for this view
   * @param {object} options
   * @param {object[]} options.characters - Selectable members
   * @param {object[]} [options.items] - Available equipment
   * @param {number} [options.slots] - One to twelve slots, default from preset
   * @param {Function} [options.canEquip] - Test a character and item pair
   * @param {Function} [options.calculate] - Return named measurements from selected slots
   * @param {string} [options.resultTitle] - Heading for the results
   * @param {string} [options.preset='rpg'] - rpg, tactics or collection
   * @param {object|string} [options.palette] - Shared game palette or preset name
   * @param {string} [options.stateKey] - Public URL prefix
   */
  constructor(host, options) {
    this.host = host;
    this.options = options;
    this.theme = settings(options);
    if (!this.theme.slots) throw new RangeError('A builder needs at least one slot');
    this.members = catalog(options.characters, this.theme);
    this.items = catalog(options.items ?? [], this.theme).filter(item => item.equippable !== false);
    if (options.canEquip !== undefined && typeof options.canEquip !== 'function') throw new TypeError('Expected an equipment rule');
    if (options.calculate !== undefined && typeof options.calculate !== 'function') throw new TypeError('Expected a calculator');
  }

  init() {
    if (this._release) return this;
    const state = viewParams(this.host, this.options.stateKey);
    this._release = mount(this.host, fragment => {
      const root = element(fragment, 'div', 'ct-game ct-team');
      root.dataset.preset = this.theme.preset;
      const slots = element(root, 'div', 'ct-team-slots');
      const used = new Set();
      const choose = (parent, title, choices, key, empty) => {
        const field = control(parent, title);
        option(field, '', empty);
        for (const choice of choices) option(field, choice.id, choice.name);
        const id = state.get(key);
        field.value = choices.some(item => item.id === id) ? id : '';
        return field;
      };
      const fields = Array.from({ length: this.theme.slots }, (_, i) => {
        const slot = element(slots, 'fieldset', 'ct-team-slot');
        element(slot, 'legend', '', 'Slot ' + (i + 1));
        const image = element(slot, 'div', 'ct-game-portrait');
        const member = choose(slot, this.theme.names.member, this.members, 'm' + i, 'Choose a member');
        if (used.has(member.value)) member.value = '';
        if (member.value) used.add(member.value);
        const memberInfo = element(slot, 'div', 'ct-game-meta');
        const gear = this.items.length ? choose(slot, this.theme.names.item, this.items, 'i' + i, 'Unequipped') : null;
        member.onchange = () => refresh(true);
        if (gear) gear.onchange = () => refresh(true);
        return { member, gear, image, memberInfo, gearInfo: element(slot, 'div', 'ct-game-meta') };
      });
      const bar = element(root, 'div', 'ct-record-bar');
      element(bar, 'h3', '', this.options.resultTitle ?? 'Combined stats');
      button(bar, 'Clear team', () => {
        for (const field of fields) field.member.value = '';
        refresh(true);
        fields[0].member.focus();
      });
      const output = element(root, 'div', 'ct-team-result');
      output.setAttribute('role', 'status');
      const describe = (node, record) => {
        node.replaceChildren();
        if (record?.elements.length) affinities(node, record.elements, this.theme.palette);
        if (record?.tier) this.theme.palette.rarityBadge(node, record.tier);
      };
      const refresh = changed => {
        const chosen = new Set(fields.map(field => field.member.value).filter(Boolean));
        const params = {};
        const selection = [];
        fields.forEach(({ member, gear, image, memberInfo, gearInfo }, index) => {
          for (const opt of member.options) opt.disabled = opt.value !== member.value && chosen.has(opt.value);
          const character = this.members.find(entry => entry.id === member.value);
          image.replaceChildren();
          if (character) picture(image, character);
          else element(image, 'span', 'ct-monogram', '+').setAttribute('aria-hidden', 'true');
          if (gear) {
            gear.disabled = !character;
            if (character && this.options.canEquip) {
              this.items.forEach((item, i) => {
                gear.options[i + 1].disabled = !this.options.canEquip(character, item);
              });
            }
            if (!character || gear.selectedOptions[0]?.disabled) gear.value = '';
          }
          params['m' + index] = member.value;
          params['i' + index] = gear?.value;
          const item = this.items.find(entry => entry.id === gear?.value);
          describe(memberInfo, character);
          describe(gearInfo, item);
          if (character) selection.push({ character, item, index });
        });
        if (changed) state.write(params);
        output.replaceChildren();
        if (!selection.length) {
          element(output, 'p', '', 'Choose a member to see results.');
          return;
        }
        const result = this.options.calculate ? this.options.calculate(selection)
          : combinedStats(selection.flatMap(({ character, item }) => item ? [character, item] : [character]));
        const totals = element(output, 'dl', 'ct-game-totals');
        for (const [name, value] of Object.entries(result)) {
          const pair = element(totals, 'div');
          element(pair, 'dt', '', label(name));
          element(pair, 'dd', '', measure(value));
        }
        if (!totals.childNodes.length) element(output, 'p', '', selection.length + ' selected');
      };
      refresh(false);
    });
    return this;
  }

  destroy() {
    this._release?.();
    this._release = null;
  }
}

/** Batch-aware crafting planner for nested recipes. */
export class RecipeBook {
  /**
   * @param {HTMLElement} host - Container for this view
   * @param {object} options
   * @param {object[]} [options.items] - Inventory grades shared by output and ingredient ID
   * @param {object[]} options.recipes - Output records with id, name, optional batch output and ingredients
   * @param {object|string} [options.palette] - Shared game palette or preset name
   * @param {string} [options.stateKey] - Public URL prefix
   */
  constructor(host, options) {
    this.host = host;
    this.options = options;
    this.book = recipeIndex(options.recipes);
    this.palette = settings(options).palette;
    this.grades = new Map();
    const remember = row => {
      if (row.tier == null) return;
      const { tier } = this.palette.grade(row.tier);
      if (this.grades.has(row.id) && this.grades.get(row.id) !== tier) throw new RangeError('Conflicting item tiers');
      this.grades.set(row.id, tier);
    };
    for (const item of options.items ?? []) remember(item);
    for (const recipe of options.recipes) {
      remember(recipe);
      recipe.ingredients.forEach(remember);
    }
    if (!this.book.index.size) throw new RangeError('Expected at least one recipe');
  }

  /** Resolve the raw materials required for a target output. */
  materials(id, quantity) {
    return this.book.materials(id, quantity);
  }

  init() {
    if (this._release) return this;
    const state = viewParams(this.host, this.options.stateKey);
    this._release = mount(this.host, fragment => {
      const root = element(fragment, 'div', 'ct-game ct-recipes');
      const tools = element(root, 'div', 'ct-guide-tools');
      const select = control(tools, 'Recipe');
      const amount = control(tools, 'Quantity', 'number');
      amount.min = '1';
      amount.step = '1';
      for (const { id, name } of this.book.index.values()) option(select, id, name);
      const first = this.book.index.keys().next().value;
      select.value = this.book.index.has(state.get('recipe')) ? state.get('recipe') : first;
      const initial = Number(state.get('qty'));
      amount.value = String(Number.isSafeInteger(initial) && initial > 0 ? initial : 1);
      const note = element(root, 'p', 'ct-game-count');
      note.setAttribute('role', 'status');
      const panels = element(root, 'div', 'ct-bill');
      const panel = (title, entries, factor = 1) => {
        const box = element(panels, 'div');
        element(box, 'h3', '', title);
        const dl = element(box, 'dl');
        for (const row of entries) {
          const pair = element(dl, 'div');
          const term = element(pair, 'dt', '', row.name);
          if (this.grades.has(row.id)) this.palette.rarityBadge(term, this.grades.get(row.id));
          element(pair, 'dd', '', row.quantity * factor);
        }
      };
      const refresh = changed => {
        const recipe = this.book.index.get(select.value);
        const quantity = Number(amount.value);
        panels.replaceChildren();
        let materials;
        try {
          materials = this.materials(recipe.id, quantity);
        } catch {
          note.textContent = 'Choose a positive whole number within the calculation range.';
          amount.setAttribute('aria-invalid', 'true');
          return;
        }
        amount.removeAttribute('aria-invalid');
        const batches = Math.ceil(quantity / recipe.output);
        note.textContent = batches + (batches === 1 ? ' batch' : ' batches') + ' · ' + recipe.output + ' per batch';
        if (this.grades.has(recipe.id)) this.palette.rarityBadge(note, this.grades.get(recipe.id));
        panel('Ingredients', recipe.ingredients, batches);
        panel('Raw materials', materials);
        if (changed) state.write({ recipe: recipe.id, qty: quantity });
      };
      amount.oninput = select.onchange = () => refresh(true);
      refresh(false);
    });
    return this;
  }

  destroy() {
    this._release?.();
    this._release = null;
  }
}
