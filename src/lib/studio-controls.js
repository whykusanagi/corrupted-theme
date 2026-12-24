/**
 * Studio inputs for portraits, clips, framing and repeatable rows.
 * The host owns persistence, originals and upload policy.
 * @module lib/studio-controls
 */
import { element } from './_view.js';
import { button, control, field, records, status } from './_control.js';

/**
 * Page through a large index without assigning URLs to off-page records.
 * @param {HTMLElement} host
 * @param {object} options
 * @param {object[]} options.items - id, name, preview and optional disabled.
 * @param {number} [options.pageSize=12] - At most 48 records per page.
 * @param {Function} options.loadOriginal - Receives record and AbortSignal on demand.
 * @param {Function} [options.onChange] - Receives the record and loaded original.
 */
export function portraitSelector(host, { items, pageSize = 12, loadOriginal, onChange }) {
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 48) throw new RangeError('Invalid page size');
  records(items);
  return control(host, root => {
    const grid = element(root, 'div', 'ct-portraits');
    const nav = element(root, 'div', 'ct-control-actions');
    let page = 0, selected, request, pending, failed;
    const prev = button(nav, 'Previous page', () => show(page - 1));
    const next = button(nav, 'Next page', () => show(page + 1));
    const live = status(root);
    const retry = button(nav, 'Retry portrait', () => choose(failed));
    retry.hidden = true;
    function mark() {
      for (const node of grid.children) {
        node.setAttribute('aria-pressed', String(node.value === selected?.id));
        node.setAttribute('aria-busy', String(node.value === pending?.id));
        node.querySelector('.ct-selection').textContent = node.value === pending?.id ? 'Loading' :
          node.value === failed?.id ? 'Unavailable' : node.value === selected?.id ? 'Selected' : '';
      }
      if (!failed && root.ownerDocument.activeElement === retry) {
        const target = [...grid.children].find(node => node.value === pending?.id);
        (target ?? (prev.disabled ? next : prev)).focus();
      }
      retry.hidden = !failed;
    }
    async function choose(item) {
      if (!item || item.disabled) return;
      request?.abort();
      const job = request = new AbortController();
      pending = item;
      failed = undefined;
      mark();
      live.textContent = 'Loading ' + item.name;
      let original;
      try {
        original = await loadOriginal(item, job.signal);
        if (!original) throw new Error('Missing portrait');
      } catch {
        if (job.signal.aborted) return;
        pending = undefined;
        failed = item;
        mark();
        live.textContent = 'Could not load ' + item.name;
        return;
      }
      if (job.signal.aborted) return;
      selected = item;
      pending = undefined;
      mark();
      live.textContent = item.name + ' selected';
      onChange?.(item, original);
    }
    function show(index) {
      page = Math.max(0, Math.min(index, Math.ceil(items.length / pageSize) - 1));
      const focus = root.ownerDocument.activeElement;
      prev.disabled = !page;
      next.disabled = (page + 1) * pageSize >= items.length;
      if (focus === prev && prev.disabled) next.focus();
      if (focus === next && next.disabled) prev.focus();
      live.textContent = items.length ? 'Page ' + (page + 1) + ' of ' + Math.ceil(items.length / pageSize) : 'No portraits';
      grid.replaceChildren();
      for (const item of items.slice(page * pageSize, (page + 1) * pageSize)) {
        const node = button(grid, '', () => choose(item));
        node.value = item.id;
        node.disabled = !!item.disabled;
        const img = element(node, 'img');
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.onerror = () => {
          img.hidden = true;
          element(node, 'small', '', 'Preview unavailable');
        };
        img.src = item.preview;
        element(node, 'span', '', item.name);
        element(node, 'small', 'ct-selection');
      }
      mark();
    }
    show(0);
    return {
      select(id) { return choose(items.find(item => item.id === id)); },
      setItems(rows) {
        items = records(rows);
        if (!items.includes(selected)) selected = undefined;
        request?.abort();
        pending = failed = undefined;
        show(0);
      },
      clear() {
        request?.abort();
        selected = pending = failed = undefined;
        mark();
        live.textContent = 'Selection cleared.';
      },
      get value() { return selected?.id; },
      destroy() { request?.abort(); }
    };
  });
}

/**
 * Play a host-supplied list of transcript clips. No automatic playback.
 * @param {HTMLElement} host
 * @param {object} options
 * @param {object[]} options.clips - id, name, src and transcript.
 * @param {Function} [options.onPlayback] - Receives event type and clip.
 */
export function voicePlayer(host, { clips, onPlayback }) {
  if (!records(clips).length) throw new RangeError('Supply a clip');
  return control(host, (root, signal) => {
    const name = element(root, 'strong');
    const transcript = element(root, 'p');
    const row = element(root, 'div', 'ct-control-actions');
    const previous = button(row, 'Previous clip', () => select(index - 1));
    const play = button(row, 'Play', () => audio.paused || audio.ended ? start() : audio.pause());
    button(row, 'Replay', () => start(true));
    const next = button(row, 'Next clip', () => select(index + 1));
    const live = status(root);
    let index, audio;
    function report(event, message) {
      if (signal.aborted) return;
      live.textContent = message;
      play.textContent = audio.paused || audio.ended ? 'Play' : 'Pause';
      onPlayback?.(event, clips[index]);
    }
    function dispose() {
      if (!audio) return;
      audio.ontimeupdate = audio.onplay = audio.onpause = audio.onended = audio.onerror = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    function select(i) {
      dispose();
      index = i;
      const clip = clips[i];
      name.textContent = clip.name;
      transcript.textContent = clip.transcript;
      const focus = root.ownerDocument.activeElement;
      previous.disabled = i === 0;
      next.disabled = i === clips.length - 1;
      if (focus === previous && previous.disabled) next.focus();
      if (focus === next && next.disabled) previous.focus();
      audio = root.ownerDocument.createElement('audio');
      audio.preload = 'none';
      audio.src = clip.src;
      // Some media backends expose ended before delivering the event.
      // Report the transition once, even if a delayed pause follows.
      let finished = false;
      function finish() {
        if (!audio.ended || finished) return;
        finished = true;
        report('ended', 'Finished');
      }
      audio.onplay = () => { finished = false; report('play', 'Playing'); };
      audio.onpause = () => {
        if (audio.ended) finish();
        else if (!finished) report('pause', 'Paused');
      };
      audio.ontimeupdate = audio.onended = finish;
      audio.onerror = () => report('error', 'Playback failed. Try replay.');
      report('change', clip.name + ', ' + (i + 1) + ' of ' + clips.length);
    }
    async function start(replay = false) {
      if (audio.error) select(index);
      else if ((replay || audio.ended) && audio.readyState) {
        // Reuse the buffered clip when the starting point is known. Delegate
        // complex fragment syntax to the browser by reopening the source.
        const hash = new URL(audio.src).hash;
        const offset = /^#t=(\d+(?:\.\d+)?)$/.exec(hash);
        if (!hash) audio.currentTime = 0;
        else if (offset && Number.isFinite(Number(offset[1]))) audio.currentTime = Number(offset[1]);
        else select(index);
      }
      const clip = audio;
      try { await clip.play(); }
      catch (error) {
        if (clip === audio && !clip.error && error.name !== 'AbortError') report('error', 'Playback failed. Try replay.');
      }
    }
    select(0);
    return { destroy: dispose };
  });
}

/**
 * Frame a source with relative offsets and named colors. Comparison is transient.
 * @param {HTMLElement} host
 * @param {object} options
 * @param {string[]} options.colors - Preset names.
 * @param {string} [options.customColor] - Initial hex value for the optional accent picker.
 * @param {Function} options.onChange
 */
export function frameControls(host, { colors, customColor, onChange }) {
  return control(host, root => {
    const controls = element(root, 'div', 'ct-control-actions');
    const sliders = [['Zoom', 100, 400, 100], ['Pan X', -100, 100, 0], ['Pan Y', -100, 100, 0]]
      .map(([title, min, max, initial]) => {
        const input = field(controls, title, 'range');
        Object.assign(input, { min, max, value: initial, oninput: update });
        return input;
      });
    const [zoom, x, y] = sliders;
    const readout = element(root, 'output');
    const actions = element(root, 'div', 'ct-control-actions');
    const toggles = ['Cover', 'Flip', 'Compare original'].map(name => {
      const item = button(actions, name, () => {
        item.setAttribute('aria-pressed', String(item.getAttribute('aria-pressed') !== 'true'));
        update();
      });
      return item;
    });
    button(actions, 'Fit', fit);
    button(actions, 'Reset frame', reset);
    const swatches = element(root, 'div', 'ct-control-actions');
    let color = colors[0], state, accent;
    const picker = customColor && field(root, 'Custom accent', 'color', customColor);
    if (picker) picker.oninput = () => { accent = picker.value; update(); };
    for (const key of colors) {
      const swatch = button(swatches, key, () => { color = key; accent = undefined; update(); });
      swatch.dataset.ctTone = key;
    }
    function fit() {
      zoom.value = 100;
      x.value = y.value = 0;
      toggles[0].setAttribute('aria-pressed', 'false');
      toggles[2].setAttribute('aria-pressed', 'false');
      update();
    }
    function reset() {
      color = colors[0];
      accent = undefined;
      if (picker) picker.value = customColor;
      toggles[1].setAttribute('aria-pressed', 'false');
      fit();
    }
    function update() {
      const [cover, flip, compare] = toggles.map(node => node.getAttribute('aria-pressed') === 'true');
      state = { color, ...(accent ? { accent } : {}), fit: cover ? 'cover' : 'contain', flip, compare,
        zoom: zoom.valueAsNumber / 100, panX: x.valueAsNumber / 100, panY: y.valueAsNumber / 100 };
      for (const item of swatches.children) item.setAttribute('aria-pressed', String(!accent && item.dataset.ctTone === color));
      readout.textContent = zoom.value + '% · X ' + x.value + '% · Y ' + y.value + '%';
      onChange({ ...state });
    }
    return { mounted: reset, reset, get value() { return { ...state }; } };
  });
}

/**
 * Edit grouped slots. Move buttons and pointer drops share the same move operation.
 * @param {HTMLElement} host
 * @param {object} options
 * @param {object[]} options.rows - Records with id, label, value, group, optional icon and notes.
 * @param {string[]} options.groups
 * @param {Function} [options.onChange]
 */
export function slotRows(host, { rows, groups, onChange }) {
  if (!groups.length || new Set(groups).size !== groups.length) throw new RangeError('Use distinct groups');
  const list = rows.map(row => ({ ...row }));
  if (new Set(list.map(row => row.id)).size !== list.length ||
      list.some(row => typeof row.id !== 'string' || !row.id.trim() || typeof row.label !== 'string')) {
    throw new TypeError('Use unique row IDs and string labels');
  }
  if (list.some(row => !groups.includes(row.group))) throw new RangeError('Unknown group');
  return control(host, root => {
    let sequence = 0, dragging;
    const region = element(root, 'div');
    const live = status(root);
    const snapshot = () => groups.flatMap(group => list.filter(row => row.group === group).map(row => ({ ...row })));
    function changed(message, focus, emptyGroup) {
      const action = root.ownerDocument.activeElement?.textContent;
      render();
      live.textContent = message;
      const target = [...region.querySelectorAll('fieldset')].find(el => el.dataset.id === focus);
      const repeat = target && [...target.querySelectorAll('button')].find(b => b.textContent === action && !b.disabled);
      const add = [...region.querySelectorAll('section > button')].find(b => b.textContent === 'Add to ' + emptyGroup);
      (repeat ?? target?.querySelector('input') ?? add ?? region.querySelector('button:enabled')).focus();
      onChange?.(snapshot());
    }
    function move(row, group, before) {
      if (row === before) return;
      list.splice(list.indexOf(row), 1);
      row.group = group;
      list.splice(before ? list.indexOf(before) : list.length, 0, row);
      const position = list.filter(other => other.group === group).indexOf(row) + 1;
      changed((row.label || 'Row') + ' moved to ' + group + ', position ' + position, row.id);
    }
    function render() {
      region.replaceChildren();
      for (const group of groups) {
        const block = element(region, 'section');
        element(block, 'h3', '', group);
        const members = list.filter(row => row.group === group);
        block.ondragover = event => { if (dragging) event.preventDefault(); };
        block.ondrop = event => {
          if (!dragging) return;
          event.preventDefault();
          const fieldset = event.target.closest('fieldset');
          const before = members.find(row => row.id === fieldset?.dataset.id);
          move(dragging, group, before);
          dragging = null;
        };
        members.forEach((row, index) => {
          const box = element(block, 'fieldset', 'ct-slot');
          box.dataset.id = row.id;
          const legend = element(box, 'legend', '', group + ' ' + (index + 1));
          legend.draggable = true;
          legend.ondragstart = e => { dragging = row; e.dataTransfer.setData('text/plain', row.id); };
          legend.ondragend = () => { dragging = null; };
          const initials = element(box, 'span', 'badge');
          const avatar = element(box, 'img');
          avatar.alt = '';
          function updateIcon() {
            initials.textContent = row.label.trim().split(/\s+/).map(word => Array.from(word)[0]).slice(0, 2).join('') || '?';
          }
          updateIcon();
          avatar.hidden = true;
          if (row.icon) {
            avatar.onload = () => { avatar.hidden = false; initials.hidden = true; };
            avatar.onerror = () => { avatar.hidden = true; initials.hidden = false; };
            avatar.src = row.icon;
          }
          for (const key of ['label', 'value', 'notes']) {
            const input = field(box, key[0].toUpperCase() + key.slice(1), 'text', row[key] ?? '');
            input.oninput = () => {
              row[key] = input.value;
              updateIcon();
              onChange?.(snapshot());
            };
          }
          const actions = element(box, 'div', 'ct-control-actions');
          button(actions, 'Up', () => move(row, group, members[index - 1])).disabled = !index;
          button(actions, 'Down', () => move(row, group, members[index + 2])).disabled = index === members.length - 1;
          for (const dest of groups) if (dest !== group) button(actions, 'Move to ' + dest, () => move(row, dest));
          button(actions, 'Remove', () => {
            list.splice(list.indexOf(row), 1);
            changed((row.label || 'Row') + ' removed', members[index + 1]?.id ?? members[index - 1]?.id, group);
          });
        });
        button(block, 'Add to ' + group, () => {
          let id;
          do { id = 'new-' + ++sequence; } while (list.some(row => row.id === id));
          list.push({ id, group, label: '', value: '', notes: '' });
          changed('Row added to ' + group, id);
        });
      }
    }
    render();
    return { get rows() { return snapshot(); } };
  });
}
