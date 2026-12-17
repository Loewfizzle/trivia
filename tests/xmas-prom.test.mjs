// THE CHRISTMAS PROMENADE (Nov 30 2026 — docs/harbor.md): the calendar (core/harbor-holiday.js#xmasProm), the evening's clock (core/harbor-xmas.js#xmasEvening),
// the dusk lighting, the pile (no two presents intersect), the solids, the first night's crowd, the trees' lights, the wiring. Fixed dates — never the clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { xmasProm } from '../js/core/harbor-holiday.js';
import { xmasEvening, xmasPrelude, XMAS } from '../js/core/harbor-xmas.js';
import { XTREE, treeCrowd } from '../js/core/harbor-holidayfolk.js';
import { standingFootprints } from '../js/core/harbor-holidayprops.js';
import { folkMap, folkAt } from '../js/core/harbor-people.js';
import { promenadeSolids } from '../js/core/harbor-solids.js';
import { cameraFor, harborLayout, project } from '../js/core/harbor-layout.js';
import { knob } from '../js/core/harbor-schedule.js';
import { EVENTS, HOLIDAYS, cleanRemote } from '../js/core/harbor-remote.js';
import { duskLevel, treeLight, treeLights, DUSK, LEVELS } from '../js/screens/harbor/xmas-prom.js';
import { PILE, BAKE } from '../scripts/bake/xmas-pile.mjs';
import { preloadList } from '../scripts/build-boot-preload.mjs';
import { LOGO_LETTERS } from '../js/ui/logo.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const lc = (y, m, d, h = 12, mi = 0, s = 0) => ({ y, m, d, h, mi, s });
const SIZES = [[390, 844, 47], [402, 874, 62], [430, 932, 59], [375, 667, 20]];
const L0 = ([W, H, top]) => harborLayout(cameraFor(W, H, { dock: { x: 14, y: H - 116, w: W - 28, h: 76 } }, { top, bottom: 34 }));

test('THE CALENDAR: the tree + the bows + the wheel Dec 1 → Jan 1 (the 4 am line), the lights to Jan 6, the presents growing to Christmas Eve, gone the 26th, the tagline on its two dates', () => {
  assert.equal(xmasProm(lc(2026, 11, 30, 23)), null); assert.equal(xmasProm(lc(2026, 12, 1, 3, 59)), null);
  const d = (m, dd, h = 12) => xmasProm(lc(m === 1 ? 2027 : 2026, m, dd, h));
  for (const [m, dd] of [[12, 1], [12, 12], [12, 26], [12, 31], [1, 1]]) { const q = d(m, dd); assert.ok(q.tree && q.bows && q.wheel && q.lights, `${m}/${dd}`); }
  for (const dd of [2, 4, 6]) { const q = d(1, dd); assert.ok(!q.tree && !q.bows && !q.wheel && q.gifts === 0 && q.lights, `Jan ${dd}: only the trees' lights`); }
  assert.ok(d(1, 2, 3).tree, 'Jan 2, 3 am: still the night of the 1st'); assert.ok(!d(1, 2, 4).tree); assert.equal(d(1, 7), null);
  const g = Array.from({ length: 31 }, (_, i) => d(12, i + 1).gifts);
  assert.equal(g[0], 2); assert.equal(g[11], 6); assert.equal(g[23], 12); assert.equal(g[24], 12); assert.ok(g.slice(25).every(n => n === 0), 'opened');
  for (let i = 1; i < 25; i++) assert.ok(g[i] >= g[i - 1] && g[i] === Math.max(2, Math.min(12, Math.round(12 * (i + 1) / 24))), `Dec ${i + 1}: ${g[i]}`);
  assert.equal(d(12, 24, 0).tag, 'MERRY CHRISTMAS EVE.'); assert.equal(d(12, 25, 0).tag, 'MERRY CHRISTMAS'); assert.equal(d(12, 23).tag, null); assert.equal(d(12, 26, 0).tag, null);
});

test('THE EVENING’s CLOCK is the strings’ own: on at dusk − early, off at 1 am, the small hours the evening before', () => {
  const dusk = 17.1, T = dusk - XMAS.early, at = h => ({ ...lc(2026, 12, 3, Math.floor(h), Math.floor(h % 1 * 60), Math.round((h * 3600) % 60)) });
  for (let h = 12; h < 24; h += 0.05) { const e = xmasEvening(at(h), dusk), on = xmasPrelude(at(h), { dusk }).lit; assert.equal(e.on >= 0, on, `${h}`); assert.equal(e.off, null); assert.ok(Math.abs(e.on - (h - T) * 3600) < 61); }
  assert.ok(xmasEvening(lc(2026, 12, 4, 0, 30), dusk).on > 7 * 3600); assert.equal(xmasEvening(lc(2026, 12, 4, 0, 30), dusk).off, null);
  assert.ok(Math.abs(xmasEvening(lc(2026, 12, 4, 1, 0, 3), dusk).off - 3) < 1e-6); assert.ok(xmasEvening(lc(2026, 12, 4, 11, 59), dusk).on < 0);
});

test('THE DUSK LIGHTING: bottom-up in four stages, the star LAST, whole in 6–8 s; never back down; at 1 am a fade to dark', () => {
  let p = 0; for (let s = 0; s < 12; s += 0.02) { const v = duskLevel(s); assert.ok(v >= p - 1e-9 && v <= 5, `${s}`); p = v; }
  assert.equal(duskLevel(-5), 0); assert.equal(duskLevel(0), 0); assert.equal(LEVELS.length, 5); assert.equal(LEVELS[4], 'full');
  const end = DUSK.stages[4][1]; assert.ok(end >= 6 && end <= 8); assert.equal(duskLevel(end), 5); assert.equal(duskLevel(1e9), 5);
  assert.ok(Math.abs(duskLevel(DUSK.stages[4][0]) - 4) < 1e-9, 'every bulb up before the star'); assert.ok(DUSK.stages[4][0] > DUSK.stages[3][1]);
  assert.deepEqual(treeLight({ on: -10, off: null }), { level: 0, k: 1 }); assert.equal(treeLight({ on: 100, off: null }).level, 5); assert.ok(treeLight({ on: -1e9, off: 1 }).k < 1 && treeLight({ on: -1e9, off: 1 }).k > 0); assert.equal(treeLight({ on: -1e9, off: 60 }).level, 0);
});

test('THE PILE: 12 presents, a stable order, no two intersect (their turned boxes), a stacked one stands on an earlier one — inside THE SOLIDS’ footprint', () => {
  const D = { 'small-cube': [0.16, 0.16], 'flat-wide': [0.44, 0.3], tall: [0.2, 0.2], hatbox: [0.31, 0.31], medium: [0.3, 0.26] };
  const box = p => { if (p.m === 'hatbox') { const r = 0.155 * BAKE.m2u * p.k; return Array.from({ length: 16 }, (_, i) => [p.x + Math.cos(i * Math.PI / 8) * r, p.z + Math.sin(i * Math.PI / 8) * r]); } const [w, d] = D[p.m].map(v => v * BAKE.m2u * p.k / 2), a = -p.yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => [p.x + x * c - z * s, p.z + x * s + z * c]); };
  const apart = (A, B) => { for (const Q of [A, B]) for (let i = 0; i < Q.length; i++) { const [x0, z0] = Q[i], [x1, z1] = Q[(i + 1) % Q.length], nx = z1 - z0, nz = x0 - x1, pr = S => S.map(([x, z]) => x * nx + z * nz), a = pr(A), b = pr(B); if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return true; } return false; };
  assert.equal(PILE.length, knob('xmas.prom').gifts.max); assert.equal(JSON.parse(read('assets/city/christmas/prom.json')).gift.n, PILE.length);
  const ground = PILE.filter(p => p.on == null);
  for (let i = 0; i < ground.length; i++) { for (let j = i + 1; j < ground.length; j++) assert.ok(apart(box(ground[i]), box(ground[j])), `${ground[i].m}@${ground[i].x} × ${ground[j].m}@${ground[j].x}`); for (const [x, z] of box(ground[i])) { assert.ok(Math.hypot(x, z) > XTREE.base, 'off the drum'); assert.ok(Math.abs(x) <= XTREE.pile.hw + 0.02 && z <= XTREE.pile.near, `${ground[i].m} inside the footprint`); } }
  PILE.forEach((p, i) => { assert.ok(p.k >= 0.9 && p.k <= 1.1, 'scale 0.9–1.1'); if (p.on != null) { assert.ok(p.on < i, 'the one under it came first'); const u = PILE[p.on], c = box(u); assert.ok(Math.hypot(p.x - u.x, p.z - u.z) < 0.3 && c.length); } });
  assert.equal(new Set(PILE.map(p => p.m)).size, 5, 'all five models');
});

test('THE SOLIDS + THE SPOT: the drum within ± 1.3 u of the compass, the water bench + the crossing clear of the pile, the picture clear of the dock; nothing without the tree', () => {
  assert.ok(XTREE.dx + XTREE.base <= 1.3);
  for (const sz of SIZES) {
    const L = L0(sz), q = standingFootprints(L, { xtree: 12 }).find(s => s.id === 'xmas-tree'), q0 = standingFootprints(L, { xtree: 0 }).find(s => s.id === 'xmas-tree');
    assert.ok(q && q0 && q0.x1 - q0.x0 < q.x1 - q.x0, 'no presents: the drum alone'); assert.ok(!standingFootprints(L, null).length && !standingFootprints(L, {}).length);
    const b = L.bench; assert.ok(q.z1 < b.z, 'the pile is in front of the water bench'); assert.ok(q.z1 < L.crosswalk.z0 || q.x1 < L.crosswalk.x0, 'off the crossing');
    const [, y] = project(L.cam, L.medallion.x, 0, L.medallion.z - XTREE.pile.near); assert.ok(y < L.cam.dock.y - 2, `${sz[0]}: the presents above the dock (${y.toFixed(0)} < ${L.cam.dock.y})`);
    assert.ok(promenadeSolids(L, { xtree: 2 }).some(s => s.id === 'xmas-tree'));
  }
});

test('THE FIRST NIGHT’s crowd: the same on every phone, in by walking, watching, a cheer, off again; never on the presents; a preview sets off at once', () => {
  const T = Date.UTC(2026, 11, 1, 21, 50) / 1000;
  assert.deepEqual(treeCrowd(T, { x: 1, z: 42.6 }), treeCrowd(T, { x: 1, z: 42.6 }));
  for (const c of treeCrowd(T, { x: 1, z: 42.6 }, true)) assert.ok(c.t0 >= T - 71 && c.t0 <= T - 59);
  for (const sz of SIZES) {
    const L = L0(sz), M = folkMap(L, { event: true, ring: true }), S = promenadeSolids(L, { xtree: 2 }), q = S.find(s => s.id === 'xmas-tree'), cache = new Map(), ctx = { off: -300, seed: 1924, tree: { T, quick: false }, event: true, ring: true, solids: S, solidsKey: 'xt', budget: 1 };
    const at = dt => folkAt(T + dt, { L, M, ctx }, cache).members.filter(m => m.vid.startsWith('xt.'));
    assert.ok(at(-420).length === 0 && at(0).length >= 7, `${sz[0]}: gathered (${at(0).length})`); assert.ok(at(9).filter(m => m.s.pose === 'clap' || m.s.pose === 'wave').length >= 5, 'the cheer'); assert.equal(at(330).length, 0, 'drifted off');
    for (let dt = -330; dt < 330; dt += 3) for (const m of at(dt)) assert.ok(!(m.s.x > q.x0 + 0.4 && m.s.x < q.x1 - 0.4 && m.s.z > q.z0 + 0.4 && m.s.z < q.z1 - 0.4), `${sz[0]} +${dt}: in the presents`);
  }
});

test('THE TREES’ LIGHTS lie on the trees’ own branches, seeded', () => {
  const L = L0(SIZES[1]);
  for (const t of L.trees.filter(t => t.kind === 'crab' || t.big)) { const a = treeLights(t), b = treeLights(t); assert.deepEqual(a, b); assert.ok(a.length > 30 && a.length <= 130, `${t.kind} ${a.length}`); for (const p of a) assert.ok(Math.abs(p.u) <= t.w / 2 + 0.2 && p.v > t.trunk * 0.5 && p.v <= t.trunk + t.h + 0.2); }
});

test('THE WIRING: lazy (0 in the boot); the forces + the dates; the switches; freed; the credits; ≤ 3 MB shipped; THE LIGHT RULE', () => {
  assert.ok(LOGO_LETTERS); assert.ok(!preloadList().includes('js/screens/harbor/xmas-prom.js'));
  const S = read('js/screens/harbor/xmas-prom.js'), H = read('js/screens/harbor/scene-holiday.js'), C = read('js/ui/credits.js');
  assert.match(H, /lazyImport\(import\('\.\/xmas-prom\.js'\), '\.\/xmas-prom\.js'(?:, import\.meta\.url)?\)/); const W = read('js/screens/harbor/xmas-wire.js'); assert.match(W, /xprom\.destroy\(\)/); assert.match(H, /xw\.destroy\(\)/); assert.ok(!preloadList().includes('js/screens/harbor/xmas-wire.js') && !preloadList().includes('js/screens/harbor/fireworks.js'), 'THE BOOT CLEANUP: the wiring + the engine of the fireworks stay out of the boot');
  for (const id of ['xtree', 'xgifts', 'xbows', 'xtlights']) assert.ok(S.includes(`off('${id}')`), id);
  for (const id of ['xmas-tree', 'xmas-ceremony', 'xmas-peak']) { assert.ok(EVENTS.some(e => e.id === id && e.cat === 'holidays'), id); assert.deepEqual(cleanRemote({ force: [id] }).bad, []); }
  for (const [m, d] of [[12, 1], [12, 12], [12, 24], [12, 26], [1, 2]]) assert.ok(HOLIDAYS.some(h => { const q = h.date && h.date(2026); return q && q.m === m && q.d === d; }), `${m}/${d}`);
  assert.match(S, /createImageBitmap/); assert.doesNotMatch(S, /shadowBlur|\.filter\s*=/); assert.match(S, /visibilitychange/);
  assert.ok(C.includes('"Christmas Tree" by aSmellyCat') && C.includes('3D presents created with Grok') && C.includes('Bow art created with Grok'));
  const dir = new URL('../assets/city/christmas/', import.meta.url), kb = readdirSync(dir).filter(f => /^(tree|gifts|bow|prom)/.test(f)).reduce((s, f) => s + statSync(new URL(f, dir)).size, 0) / 1024;
  assert.ok(kb < 3072 && kb > 200, `${kb.toFixed(0)} KB`); assert.ok(!readdirSync(dir).some(f => /\.(glb|gltf|png)$/.test(f)), 'no model ships');
  assert.match(read('js/screens/harbor/wheel.js'), /christmas: \{ rim: \[\[255, 52, 48\], \[64, 255, 112\], \[255, 196, 70\]\]/);
});

test('THE CHRISTMAS RAMP on the two trees: the lowest share lit (the sign\'s day), bottom-up; a new share fades in over the old picture; any force = the full look', async () => {
  const { rampRanks, xmasRamp } = await import('../js/core/harbor-holiday.js');
  const L = L0(SIZES[1]);
  for (const t of L.trees.filter(t => t.kind === 'crab' || t.big)) {
    const a = treeLights(t), rank = rampRanks(a.map(p => p.v), a.map(p => p.u), new Int16Array(a.length)), k = Math.round(xmasRamp({ y: 2026, m: 12, d: 8, h: 21, mi: 0 }).share * a.length);
    const on = a.filter((_, j) => rank[j] < k), off = a.filter((_, j) => rank[j] >= k);
    assert.ok(on.length > 0 && off.length > 0, `${t.kind}: Dec 8 part lit`);
    assert.ok(Math.max(...on.map(p => p.v)) <= Math.min(...off.map(p => p.v)), `${t.kind}: bottom-up`);
  }
  const S = read('js/screens/harbor/xmas-prom.js'), W = read('js/screens/harbor/xmas-wire.js');
  assert.match(S, /rampRanks\(/); assert.match(S, /o\.prev/); assert.match(W, /E\.share = F \? 1 : H\.xrNow/);
});
