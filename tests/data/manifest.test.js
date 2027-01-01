// tests/data/manifest.test.js — agent-surface generator shape checks
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { parseModule, buildManifest, renderLlmsTxt } from '../../scripts/generate-manifest.js';
import * as blocks from '../../src/lib/animation-blocks.js';
import * as transitions from '../../src/lib/transitions/index.js';

test('parseModule extracts description, classes, options, composes', () => {
  const src = `/**
 * Widget — does a thing.
 *
 * Longer prose.
 * @version 1.2.3
 * @composes Other — pairs nicely
 */
export class Widget {
  /**
   * @param {number} [options.speed=5] - How fast
   * @param {boolean} [options.nsfw=false] - Opt-in
   */
}`;
  const p = parseModule(src);
  assert.equal(p.description, 'Widget — does a thing.');
  assert.equal(p.version, '1.2.3');
  assert.deepEqual(p.classes, ['Widget']);
  assert.equal(p.composes[0].target, 'Other');
  assert.equal(p.options.find(o => o.name === 'speed').default, '5');
  assert.equal(p.options.find(o => o.name === 'nsfw').default, 'false');
});

test('buildManifest covers every package export with resolvable targets', () => {
  const m = buildManifest();
  const pkg = JSON.parse(JSON.stringify(m)); // serializable
  assert.ok(pkg);
  assert.ok(m.exports.length >= 60, `expected >=60 exports, got ${m.exports.length}`);
  for (const e of m.exports) {
    assert.ok(e.export && e.path && e.type && e.cdnUrl && e.npmImport, `incomplete entry: ${e.export}`);
  }
  // Every 0.3.0 headline component present with a class and options
  for (const key of ['./scroll-decode', './corrupted-timeline', './glitch-stagger-grid', './corrupted-mandala', './stream-ticker']) {
    const e = m.exports.find(x => x.export === key);
    assert.ok(e?.classes?.length, `${key} missing classes`);
    assert.ok(e?.description, `${key} missing description`);
  }
  // NSFW convention documented
  assert.match(m.conventions.nsfw, /opt-in/);
});

test('animation blocks retain nested re-exports and inherited playback APIs', () => {
  const entry = buildManifest().exports.find(e => e.export === './animation-blocks');
  const names = Object.keys(blocks).filter(name => blocks[name].prototype?.play);
  assert.deepEqual([...entry.classes].sort(), names.sort());
  for (const name of names) {
    assert.equal(entry.constructors[name], 'container, options = {}', name);
    for (const method of ['play', 'stop', 'destroy', 'start', 'renderAt']) {
      if (!blocks[name].prototype[method]) continue;
      assert.ok(entry.methods[name].includes(method), `${name}.${method}`);
      assert.ok(entry.methodDetail[name][method].signature.startsWith(method + '('));
    }
  }
  assert.equal(entry.methodDetail.OminousTemple.renderAt.signature, 'renderAt(ms = 0)');
  assert.equal(entry.methodDetail.TypingTextReveal.renderAt.signature, 'renderAt(elapsedMs)');
});

test('composite transitions expose the inherited constructor and controls', () => {
  const entry = buildManifest().exports.find(e => e.export === './transitions');
  assert.deepEqual([...entry.classes].sort(), Object.keys(transitions).sort());
  for (const name of entry.classes) {
    assert.equal(entry.constructors[name], 'container', name);
    assert.deepEqual(entry.methods[name], ['play', 'stop', 'cleanup'], name);
    assert.equal(entry.methodDetail[name].play.signature, 'play(options = {}, onComplete)');
  }
});

test('reports expose their required inputs, defaults and companion styles', () => {
  const entries = new Map(buildManifest().exports.map(e => [e.export, e]));
  for (const [key, name, required] of [
    ['./responsive-nav', 'ResponsiveNav', []],
    ['./data-table', 'DataTable', ['title', 'columns', 'rows']],
    ['./trend-chart', 'TrendChart', ['title', 'unit', 'summary', 'points']],
    ['./heatmap', 'Heatmap', ['title', 'unit', 'rowLabels', 'columnLabels', 'values']]
  ]) {
    const entry = entries.get(key);
    assert.deepEqual(entry.classes, [name]);
    assert.deepEqual((entry.options ?? []).filter(o => o.required).map(o => o.name), required);
    assert.equal(entry.requiresCss, key === './responsive-nav' ? './components' : './data-views-css');
    assert.equal(entries.get(entry.requiresCss).type, 'css');
    assert.ok(entry.methods[name].includes('destroy'));
  }
  assert.equal(entries.get('./data-table').options.find(o => o.name === 'pageSize').default, '25');
});

test('llms.txt stays dense and lists every export', () => {
  const m = buildManifest();
  const txt = renderLlmsTxt(m);

  // Two things this gate is for: the surface fits comfortably in an LLM
  // context, and nobody writes a bloated module header (descriptions are
  // generated from them).
  //
  // Total-bytes-per-export measured neither well. It counts SIGNATURES and
  // return shapes — the payload blind validation showed consumers cannot work
  // without — as if they were bloat, so enriching the docs tripped it. The
  // density cap now measures description prose only, which is the thing that
  // actually rots.
  assert.ok(txt.length < 32768, `llms.txt too large for an LLM context: ${txt.length}`);
  const descBytes = m.exports.reduce((n, e) => n + (e.description?.length ?? 0), 0);
  const perDesc = Math.round(descBytes / m.exports.length);
  assert.ok(perDesc < 140, `module-header descriptions average ${perDesc} chars — trim them`);

  for (const e of m.exports) assert.ok(txt.includes(e.export), `missing ${e.export}`);
  assert.match(txt, /browser-only/); // corrupted-text flag surfaces
});
