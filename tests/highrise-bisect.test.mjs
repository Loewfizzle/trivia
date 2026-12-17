// HIGH RISE — THE TAP BISECT (Nov 29 — docs/highrise.md "THE TAP BISECT"), pinned in node (the browser's half: tests/integration/highrise-bisect.mjs):
//   · LAB ONLY: the switches' modules are the test page's, lazy, never in the cartridge's graph; with no switch every hook in the scene is null
//   · &buf=ring (bufring.js): three sets over ONE typed array, the next one at every write, the still attributes shared, nothing made in a turn
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createBufRing } from '../js/games/highrise/bufring.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const HI = 'js/games/highrise/', n = read(`${HI}night.js`), s = read(`${HI}stage.js`), p = read(`${HI}play.js`), b = read(`${HI}bisect.js`);

test('LAB ONLY: play.js alone loads bisect.js — lazily, only with a switch on its address; the cartridge\'s graph never holds it', () => {
  assert.match(p, /const BISECT = Q\.get\('buf'\) === 'ring' \|\| Q\.get\('up'\) === '0' \|\| Q\.get\('fx'\) === '0' \|\| Q\.get\('bloom'\) === '0' \|\| Q\.get\('warm'\) === '1';/);
  assert.match(p, /else if \(BISECT\) lazyImport\(import\('\.\/bisect\.js'\), '\.\/bisect\.js'(?:, import\.meta\.url)?\)/);
  for (const f of ['stage.js', 'night.js', 'night-fx.js', 'view.js', 'index.js', 'match.js', 'daily-run.js', 'empty.js', 'taplab.js']) assert.doesNotMatch(read(`${HI}${f}`).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ''), /bisect|bufring/, `${f} imports none of it`);
  assert.doesNotMatch(read('js/games/preload-graph.js'), /bisect|bufring|taplab/);
  for (const f of ['view.js', 'daily-run.js']) assert.doesNotMatch(read(`${HI}${f}`), /\blab:/, `${f} never hands one in`);
});

test('NULL WITHOUT A SWITCH: the stage takes it from the test page alone, and every hook in the scene is gated — the plain upload line as it was', () => {
  assert.ok(s.includes('LAB = PAGE && o.lab ? o.lab : null;'));
  assert.ok(s.includes("${LAB ? LAB.tag : ''}\\nWHY"), 'the readout\'s first line names it');
  assert.ok(n.includes('const LAB = o.lab || null;'));
  const uses = n.split('\n').filter(l => /\bLAB\b/.test(l) && !/const LAB/.test(l));
  assert.equal(uses.length, 5);
  for (const l of uses) assert.match(l, /if \(LAB\)|if \(LAB && LAB\.noBloom\)|if \(!LAB \|\| LAB\.own\(nb\)\)|return LAB \? LAB\.view\(api\) : api;/, l.trim());
  assert.ok(n.includes('boxes.count = nb; if (!LAB || LAB.own(nb)) { upRange(boxes.instanceMatrix, 0, nb * 16); upRange(aColor, 0, nb * 3); upRange(aFx, 0, nb * 4); upRange(aUp, 0, nb * 4); }'));
});

test('EVERY SWITCH IS NAMED, in one order, combinable', () => {
  const m = /export const SWITCHES = Object\.freeze\((\[\[.*?\]\])\);/.exec(b), list = JSON.parse(m[1].replace(/'/g, '"'));
  assert.deepEqual(list, [['buf', 'ring'], ['up', '0'], ['fx', '0'], ['bloom', '0'], ['warm', '1']]);
  for (const [k, v] of list) assert.ok(p.includes(`Q.get('${k}') === '${v}'`), k);
  assert.match(b, /` · \$\{k\.toUpperCase\(\)\} \$\{v\.toUpperCase\(\)\}`/);
  assert.match(b, /warmed = !WARM \|\| warmN > 0;/, 'a scene rebuilt mid-run is never warmed again');
});

test('THE BUFFER RING: three sets over one typed array; a write goes to the NEXT set; the still attributes are shared; the first `count` instances are marked; nothing is made in a turn', () => {
  class Attr { constructor(array, itemSize, normalized = false, mpa = 1) { this.array = array; this.itemSize = itemSize; this.normalized = normalized; this.meshPerAttribute = mpa; this.usage = 0; this.version = 0; this._updateRange = { offset: 0, count: -1 }; } setUsage(u) { this.usage = u; return this; } set needsUpdate(v) { if (v) this.version++; } }
  class Geo { constructor() { this.attributes = {}; this.index = null; this.gone = 0; } setAttribute(k, a) { this.attributes[k] = a; return this; } dispose() { this.gone++; } }
  class IGeo extends Geo { constructor() { super(); this.isInstancedBufferGeometry = true; this.instanceCount = Infinity; } }
  const THREE = { InstancedBufferAttribute: Attr, BufferGeometry: Geo, InstancedBufferGeometry: IGeo };
  const g = new Geo(); g.index = { idx: 1 }; g.setAttribute('position', new Attr(new Float32Array(9), 3)).setAttribute('aColor', new Attr(new Float32Array(30), 3).setUsage(7)).setAttribute('aFx', new Attr(new Float32Array(40), 4));
  const mesh = { isInstancedMesh: true, geometry: g, instanceMatrix: new Attr(new Float32Array(160), 16).setUsage(7) }, m0 = mesh.instanceMatrix;
  const R = createBufRing(THREE, mesh, ['aColor', 'aFx']), seen = [];
  for (let i = 0; i < 6; i++) { R.next(5); seen.push([mesh.geometry, mesh.instanceMatrix]); assert.equal(R.at(), (i + 1) % 3); }
  assert.equal(new Set(seen.map(x => x[0])).size, 3); assert.equal(new Set(seen.map(x => x[1])).size, 3);
  assert.equal(seen[0][0], seen[3][0], 'the same three, round and round'); assert.equal(seen[2][0], g); assert.equal(seen[2][1], m0);
  for (let i = 1; i < 6; i++) { assert.notEqual(seen[i][0], seen[i - 1][0]); for (const k of ['aColor', 'aFx']) assert.notEqual(seen[i][0].attributes[k], seen[i - 1][0].attributes[k]); }
  for (const [geo, im] of seen) {
    assert.equal(geo.index, g.index); assert.equal(geo.attributes.position, g.attributes.position, 'the still attributes are shared');
    for (const k of ['aColor', 'aFx']) { assert.equal(geo.attributes[k].array, g.attributes[k].array, 'one typed array'); assert.equal(geo.attributes[k].usage, g.attributes[k].usage); assert.equal(geo.attributes[k].version, 2); assert.equal(geo.attributes[k]._updateRange.count, 5 * geo.attributes[k].itemSize); }
    assert.equal(im.array, m0.array); assert.equal(im._updateRange.count, 80); assert.equal(im.version, 2);
  }
  R.next(-1); assert.equal(mesh.instanceMatrix._updateRange.count, -1, '−1 = all of it');
  R.dispose(); assert.equal(mesh.geometry, g); assert.equal(mesh.instanceMatrix, m0); assert.equal(g.gone, 0, 'the scene\'s own set is the scene\'s to free');
  assert.equal(seen[0][0].gone + seen[1][0].gone, 2);
  // an InstancedBufferGeometry (the sparks, the rings): its instance count comes along
  const q = new IGeo(); q.instanceCount = 224; q.setAttribute('position', new Attr(new Float32Array(12), 3)).setAttribute('aO', new Attr(new Float32Array(672), 3));
  const sp = { geometry: q }, R2 = createBufRing(THREE, sp, ['aO']);
  R2.next(-1); assert.notEqual(sp.geometry, q); assert.equal(sp.geometry.instanceCount, 224); assert.ok(sp.geometry.isInstancedBufferGeometry);
  const src = read(`${HI}bufring.js`), turn = src.slice(src.indexOf('next(count) {'), src.indexOf('at: () => at'));
  assert.doesNotMatch(turn, /=>|\.\.\.|`|\bnew\b|\.(map|filter|slice)\(|[=(,]\s*[[{]/, 'a turn makes nothing (ready to go live)');
});
