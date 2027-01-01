// SIDEWAYS U5 + U6 — THE JETS (U6: real fire), NUCLEAR'S IGNITION, THE CRASH's STAR (js/games/sideways/fx.js — docs/sideways.md "THE FIRE"): the lengths by level, streak and revs,
// the burst rule, a release's one rule, the dim — and THE EFFECTS THEMSELVES driven frame by frame in Node (a stand-in three.js: no picture, the real update),
// so a stuck flame, a second ignition or a flame behind the cop's nose is caught here. The pictures: tests/integration/sideways-lab.mjs --only=fx,streak.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NK, nukeNew, nukeOff, nukeLight, nukeCut, nukeStep, NUKE } from '../js/games/sideways/nuke.js';
import { JETS, JET_F, JET_FLOW, STREAK_HOW, jetFlow, IGNITE, STAR, RELEASE, FXN, EVENTS, jetLength, burstNow, burstOn, releasePop, createFx } from '../js/games/sideways/fx.js';

const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
/** the drawn record's own names (view.js imports three.js: read as text) */
const D = Object.fromEntries([.../export const DRAWN = Object\.freeze\(\{([^}]*)\}\)/.exec(src('js/games/sideways/view.js'))[1].matchAll(/(\w+): (\d+)/g)].map(m => [m[1], Number(m[2])]));
/** just enough three.js for createFx: no picture is drawn */
class Vec { constructor(x = 0, y = 0, z = 0) { this.set(x, y, z); } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } copy(o) { return this.set(o.x, o.y, o.z); } }
class Col { constructor(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; } copy(o) { this.r = o.r; this.g = o.g; this.b = o.b; return this; } lerp(o, k) { this.r += (o.r - this.r) * k; this.g += (o.g - this.g) * k; this.b += (o.b - this.b) * k; return this; } }
class Attr { constructor(a) { this.array = a; } setUsage() { return this; } addUpdateRange() {} clearUpdateRanges() {} }
class Geo { constructor() { this.attributes = {}; } setAttribute(k, v) { this.attributes[k] = v; } setIndex() {} dispose() {} }
const T3 = { InstancedInterleavedBuffer: Attr, InterleavedBufferAttribute: Attr, BufferAttribute: Attr, InstancedBufferGeometry: Geo, BufferGeometry: Geo, PlaneGeometry: class { constructor() { this.attributes = {}; } }, Sphere: class {},
  Vector2: Vec, Vector3: Vec, Vector4: class { set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; } }, Color: Col, DataTexture: class { dispose() {} },
  ShaderMaterial: class { constructor(o) { Object.assign(this, o); } dispose() {} }, Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; this.visible = true; } } };
/** a car on a straight road at 60 pictures a second: `go(seconds, changes)` */
function rig(o = {}) {
  const timeU = { value: 0 }, nightU = { value: 1 }, d = new Float64Array(D.n || 64), neon = { a: new Col(0xff3fc0), b: new Col(0x21e6ff) };
  const fx = createFx(T3, { scene: { add() {} }, ride() {}, timeU, nightU, up: new Vec(0, 1, 0), neon, D, ...o });
  fx.setCar({ tail: [[0, 0, 2.7]], rear: [[-1, 1.6], [1, 1.6]], half: [1.05, 2.7] });
  const start = () => { d.fill(0); d[D.run] = 1; d[D.spd] = 30; d[D.hw] = 7; d[D.rev] = 1; d[D.ju] = d[D.jr] = -1; d[D.jt] = -1; d[D.cid] = -1; d[D.hid] = -1; fx.reset(null); };
  start();
  const seen = [], NS = nukeNew(); let drove = false; const own = fx.stats; fx.stats = () => Object.assign(own.call(fx), { dim: NS[NK.dark], world: NS[NK.world] });   // (… and THE NUCLEAR MOMENT's clock on the events, wired as the view wires it: `dim` = its dark beat)
  fx.on('streak', p => { seen.push([p.level, p.demo]); if (!drove) return; if (p.level === 3 && p.how === STREAK_HOW.up) nukeLight(NS, timeU.value, 10); else if (p.was === 3) nukeCut(NS, timeU.value, NUKE.lost); });
  fx.on('mark', p => { if (drove && (p.n === 20 || p.n === 30)) nukeLight(NS, timeU.value, p.n); });
  for (const k of ['reset', 'adopt']) { const f = fx[k]; if (f) fx[k] = (...a) => { nukeOff(NS); drove = false; return f.apply(fx, a); }; }
  const step = () => { timeU.value += 1 / 60; d[D.t] = timeU.value; d[D.dt] = 1 / 60; d[D.tick]++; d[D.y] += 0.5; fx.update(d, 0, 0); nukeStep(NS, timeU.value, 1 / 60, false, !!o.reduced); drove = true; return fx.stats(); };
  const go = (s, set = {}) => { for (const [k, v] of Object.entries(set)) d[D[k]] = v; const out = []; for (let i = 0; i < Math.round(s * 60); i++) out.push(step()); return out; };
  return { fx, d, go, start, seen, timeU };
}
const near = (a, b, e = 0.02) => Math.abs(a - b) <= e;

test('THE LENGTHS: by level, by streak (length only), by the engine; HOT never under 2 m; never over 13.75 m with any burst', () => {
  assert.equal(jetLength(0, 50, 1), 0);
  assert.deepEqual([[1, 3], [2, 6], [3, 10], [3, 19], [3, 20], [3, 29], [3, 30], [3, 90]].map(([l, s]) => jetLength(l, s, 1)), [2.2, 3.7, 5.5, 5.5, 6.9, 6.9, 8.25, 8.25]);
  assert.ok(near(jetLength(2, 6, 0), 3.7 * 0.6) && near(jetLength(3, 10, 0.5), 5.5 * 0.8)); assert.equal(jetLength(1, 3, 0), 2);
  assert.deepEqual([...JETS.wid], [0, 0.42, 0.5, 0.6]); assert.equal(JETS.cap, 13.75); assert.ok(jetLength(3, 99, 1) + JETS.big <= JETS.cap);
});

test('THE BURST: at once, held 0.24 s, back over 0.16 s; the bigger one wins, an equal one starts again, never added up', () => {
  const B = [-1e9, 0]; assert.equal(burstNow(B, 5), 0);
  assert.ok(burstOn(B, JETS.big, 5)); assert.equal(burstNow(B, 5), 5.5); assert.equal(burstNow(B, 5.239), 5.5); assert.ok(near(burstNow(B, 5.32), 2.75)); assert.equal(burstNow(B, 5.41), 0);
  assert.equal(burstOn(B, JETS.small, 5.1), false); assert.equal(burstNow(B, 5.1), 5.5, 'a small one never cuts a big one'); assert.ok(burstOn(B, JETS.big, 5.2)); assert.equal(burstNow(B, 5.43), 5.5, 'an equal one: its clock again');
  assert.ok(burstOn(B, JETS.small, 5.58)); assert.equal(burstNow(B, 5.58), 2, 'once the big one has sunk under it');
});

test('A RELEASE: 36 ticks and more = the big pop, always; shorter = the small one, only with 1.5 s of quiet behind it', () => {
  assert.equal(RELEASE.ticks, 36); assert.equal(releasePop(36, 0), 2); assert.equal(releasePop(200, 0.1), 2);
  assert.equal(releasePop(35, 1.49), 0); assert.equal(releasePop(35, 1.5), 1); assert.equal(JETS.small, 2); assert.equal(JETS.long, 2.75);
});

test('THE STAR\'s numbers (THE DIM is THE NUCLEAR MOMENT\'s dark beat now: nuke.js, tests/sideways-nuke.test.mjs)', () => {
  assert.equal(STAR.pieces, 6); assert.equal(STAR.puffs, 4); assert.equal(STAR.life, 0.34); assert.equal(STAR.after, 0.3);
});

test('THE JETS frame by frame: none without a streak, a burst shows HOT\'s flame for a moment; every level its length; NUCLEAR shoots out, lays the ribbons + the dark, every time (U7)', () => {
  const r = rig(); let S = r.go(0.5); assert.ok(S.every(x => !x.jets), 'no streak: no flame');
  S = r.go(0.6, { pf: 1 }); assert.ok(near(S[0].jet, 5.5)); assert.ok(near(S[13].jet, 5.5)); assert.ok(S.slice(26).every(x => !x.jets), 'a PERFECT alone: 0.4 s of flame');
  S = r.go(0.3, { sk: 3, skl: 1 }); assert.ok(near(S.at(-1).jet, 2.2)); S = r.go(0.3, { sk: 6, skl: 2 }); assert.ok(near(S.at(-1).jet, 3.7));
  S = r.go(1.2, { sk: 10, skl: 3 }); assert.ok(near(S[0].jet, 11)); assert.ok(near(S.at(-1).jet, 5.5));
  assert.ok(S[30].skids > S[0].skids + 20, 'both ribbons laid with no slide'); assert.ok(near(r.go(0.1, { rev: 0 }).at(-1).jet, 3.3), 'they follow the engine');
  r.d[D.rev] = 1; assert.ok(near(r.go(0.1, { sk: 30 }).at(-1).jet, 8.25)); assert.ok(near(r.go(0.1, { sk: 31, nm: 1 })[0].jet, 13.75), 'a near miss at 30: the longest there is');
  // lost: a stutter of orange, then out — and NUCLEAR again in the same run: the whole ignition again (U7)
  S = r.go(1, { sk: 0, skl: 0 }); assert.ok(S.slice(0, 17).some(x => x.jets) && S.slice(0, 17).some(x => !x.jets) && S.slice(19).every(x => !x.jets), 'it stutters, then it is out');
  r.go(0.2, { sk: 6, skl: 2 }); const k0 = r.fx.stats().skids; S = r.go(0.8, { sk: 10, skl: 3 }); assert.ok(near(S[0].jet, 11)); assert.ok(S.at(-1).skids > k0 + 20, 'both ribbons again');
  { const q = rig({ reduced: true }); q.go(0.5); assert.ok(q.go(1, { sk: 10, skl: 3 }).every(x => x.dim === 0), 'reduced motion: no dark, as ever'); }
});

test('A NEAR MISS (U6): under NUCLEAR it has no bang, so the flame shoots out 2.75 m; at NUCLEAR 5.5', () => {
  for (const [sk, skl, L, m] of [[3, 1, 2.2, 2.75], [6, 2, 3.7, 2.75], [10, 3, 5.5, 5.5]]) { const r = rig(); r.go(1, { sk, skl }); assert.ok(near(r.go(0.1, { nm: 1 })[0].jet, L + m), `level ${skl}`); assert.ok(near(r.go(0.6).at(-1).jet, L)); }
});

test('A COP ON YOUR TAIL: the flames end at his middle; none after a crash, and a crash\'s star is born', () => {
  const r = rig(); r.go(1, { sk: 30, skl: 3 }); r.fx.N[FXN.cop] = 6.2; let S = r.go(0.1, { nm: 1 }); assert.ok(near(S.at(-1).jet, 3.5)); r.fx.N[FXN.cop] = 0;
  assert.ok(r.go(0.1).at(-1).jet > 8); const b0 = r.fx.stats().born; S = r.go(0.1, { run: 2, side: 1, why: 1 }); assert.ok(S.every(x => !x.jets)); assert.ok(S[0].born - b0 >= STAR.pieces + STAR.puffs + 1);
});

test('A MARK CROSSED (U9): one event, the highest alone, with its ring + at 20 and 30 the dark beat; lost and reached again: again; nothing on a run joined, rebuilt, begun or driven unseen', () => {
  const marks = r => { const M = []; r.fx.on('mark', p => M.push(p.n)); return M; }, dark = S => Math.max(...S.map(x => x.dim));
  let r = rig(), M = marks(r), S = r.go(0.2, { sk: 19, skl: 3 }); M.length = 0; S = r.go(1, { sk: 22 }); assert.deepEqual(M, [20], '19 → 22'); assert.equal(dark(S), 1); assert.equal(S.at(-1).dim, 0);
  r.go(0.2, { sk: 29 }); S = r.go(1, { sk: 32 }); assert.deepEqual(M, [20, 30], '29 → 32'); assert.equal(dark(S), 0, 'U11: the world is nuclear still: the wall again, no second dark'); assert.equal(S.at(-1).world, 1); S = r.go(1, { sk: 41 }); assert.deepEqual(M, [20, 30, 40]); assert.equal(dark(S), 0, '40: the ring alone');
  r.go(0.5, { sk: 0, skl: 0 }); S = r.go(1, { sk: 16, skl: 3 }); assert.deepEqual(M.splice(0), [20, 30, 40, 15], 'lost, then again'); r.go(1, { sk: 20 }); r.go(1, { sk: 30 }); assert.deepEqual(M, [20, 30]);
  // 0 → 30 in one frame: the level's own burst + ring stay out of it, and the level's event says so
  r = rig(); M = marks(r); const how = []; r.fx.on('streak', p => how.push([p.level, p.mark])); r.go(0.2); S = r.go(1, { sk: 30, skl: 3 }); assert.deepEqual(M, [30]); assert.deepEqual(how, [[3, 30]]); assert.ok(near(S[0].jet, 8.25), 'no burst of NUCLEAR\'s'); assert.equal(dark(S), 1);
  // nothing: a rejoin at 25, a view built again, the first frame of a run, a stretch driven unseen — and the next mark counts from there
  for (const adopt of ['reset', 'adopt']) { const q = rig(); M = marks(q); q.go(0.1); if (adopt === 'reset') q.fx.reset(null, true); else q.fx.adopt(); S = q.go(1, { sk: 25, skl: 3 }); assert.deepEqual(M, [], adopt); assert.equal(dark(S), 0); q.go(0.5, { sk: 31 }); assert.deepEqual(M, [30]); }
  r = rig(); M = marks(r); S = r.go(1, { sk: 25, skl: 3 }); assert.deepEqual(M, [], 'a run\'s first frame'); r.fx.away(); S = r.go(0.5, { sk: 31 }); assert.deepEqual(M, []); assert.equal(dark(S), 0); r.go(0.1, { sk: 40 }); assert.deepEqual(M, [40]);
  const q = rig({ reduced: true }); M = marks(q); q.go(0.1); S = q.go(1, { sk: 20, skl: 3 }); assert.deepEqual(M, [20]); assert.equal(dark(S), 0, 'reduced motion: no dark');
});

test('RESET + ADOPT leave no flame behind: a burst, a stutter or the dark of the last road never shows on the next', () => {
  for (const how of ['reset', 'adopt']) {
    const r = rig(); r.go(0.5, { sk: 9, skl: 2 }); r.go(0.05, { sk: 10, skl: 3 }); assert.ok(r.fx.stats().dim > 0);
    if (how === 'reset') { r.start(); const S = r.go(0.6); assert.ok(S.every(x => !x.jets && x.dim === 0)); }
    else { r.fx.reset(null, true); const n = r.seen.length, S = r.go(0.6, { pf: 7, nm: 3 }); assert.ok(S.every(x => near(x.jet, 5.5) && x.dim === 0), 'the flame of the run it joins, no burst'); assert.equal(r.seen.length, n, 'nothing fired'); }
    const q = rig(); q.go(0.3, { sk: 3, skl: 1 }); q.go(0.05, { sk: 0, skl: 0 }); q.fx.reset(null, true); assert.ok(q.go(0.5).every(x => !x.jets), `${how}: no stutter left`);
  }
});

test('A PINNED NUCLEAR (the test page): lit quietly; ignite() plays the whole of it again and again · REDUCED MOTION: steady jets, no burst, no dark', () => {
  const r = rig(); r.fx.pinned(true); let S = r.go(0.5, { sk: 10, skl: 3 }); assert.ok(S.every(x => near(x.jet, 5.5) && x.dim === 0)); assert.deepEqual(r.seen, []);
  for (let k = 0; k < 2; k++) { r.fx.ignite(); S = r.go(6); assert.ok(near(S[0].jet, 11) && S[12].dim === 1 && near(S.at(-1).jet, 5.5)); } assert.deepEqual(r.seen, [[3, true], [3, true]]);
  const q = rig({ reduced: true }); S = q.go(0.5, { sk: 10, skl: 3, pf: 1, rev: 0 }); assert.ok(S.every(x => near(x.jet, 5.5) && x.dim === 0));
});

test('REAL FIRE (U6): the noise never jumps and never gets coarse: where a layer\'s clock wraps it has run exactly one whole grid; the grid\'s numbers are whole and exact in 32 bits', () => {
  assert.equal(JET_FLOW.cells, 64); assert.deepEqual([...JET_FLOW.rate], [7, 10, 15]); assert.ok(JET_FLOW.rate.every(r => Number.isInteger(r) && r > 0));
  for (let i = 0; i < 3; i++) {
    const r = JET_FLOW.rate[i]; let wraps = 0;
    for (let f = 1; f < 60 * 1800; f += 1) { const now = f / 60, a = jetFlow(now - 1 / 60, i), b = jetFlow(now, i), step = b - a; assert.ok(b >= 0 && b < 64); if (step < 0) { wraps++; assert.ok(Math.abs(step + 64 - r / 60) < 1e-6, 'a wrap is one whole grid'); } else assert.ok(Math.abs(step - r / 60) < 1e-6, 'it runs back at one speed'); }
    assert.ok(wraps >= 190, `half an hour: ${wraps} wraps`);
  }
  // the shader's own noise, in Node: a point and the same point one grid on are the same, in every octave used (x 1, x 2)
  const mod = (a, b) => a - b * Math.floor(a / b), rnd = (x, y) => { let q = mod(y, 64); q = mod((34 * q + 1) * q, 289) + mod(x, 64); assert.ok((34 * q + 1) * q < 2 ** 24, 'whole numbers a 32-bit float holds exactly'); return mod((34 * q + 1) * q, 289) / 289; };
  const seen = new Set(); for (let x = 0; x < 64; x++) for (let y = 0; y < 64; y++) { seen.add(rnd(x, y)); assert.equal(rnd(x, y), rnd(x + 64, y - 64)); assert.equal(rnd(x, y), rnd(x, y + 128)); } assert.ok(seen.size > 250, 'its values are spread');
  assert.match(JET_F, /vec4 x = mod\(vec4\(i\.x, i\.x \+ 1\.0, i\.x, i\.x \+ 1\.0\), 64\.0\), q = mod\(vec4\(i\.yy, i\.yy \+ 1\.0\), 64\.0\); q = mod\(\(34\.0 \* q \+ 1\.0\) \* q, 289\.0\) \+ x; return mod\(\(34\.0 \* q \+ 1\.0\) \* q, 289\.0\) \/ 289\.0;/);
  assert.match(JET_F, /ns\(p\) \* 0\.62 \+ ns\(p \* 2\.0 \+ 7\.0\) \* 0\.38/); assert.match(JET_F, /ns\(q\) \* 0\.65 \+ ns\(q \* 2\.0 \+ 3\.0\) \* 0\.35/); assert.equal(JET_F.split('uF.').length - 1, 3, 'a layer\'s scroll is added in cells, before the octaves'); assert.doesNotMatch(JET_F, /sin\(|uT\b|fract\(/);
  // the frame hands the shader those three places; reduced motion: it stands still, as before
  const at = (o, s) => { const r = rig(o); r.go(s, { sk: 10, skl: 3 }); const u = r.fx.jets.material.uniforms, F = u.uF.value; return [r, [F.x, F.y, F.z], u]; };
  const [r, F, u] = at({}, 71); assert.ok(F.every((v, i) => near(v, jetFlow(r.timeU.value, i), 1e-9))); assert.deepEqual(at({ reduced: true }, 2)[1], [0, 0, 0]); assert.equal(r.fx.jets.material.precision, 'highp');
  // ON FIRE burns thicker than HOT, in more width; three colours a level, no edge
  assert.deepEqual([...JETS.full], [0, 0, 0.16, 0.06]); assert.equal(u.uJ.value.z, 0.06); assert.deepEqual(Object.keys(JETS).filter(k => ['ink', 'pale', 'fill'].includes(k)), []); assert.equal(u.uC3, undefined);
  assert.deepEqual(JETS.col.slice(1).map(c => [...c]), [[0xfff3d0, 0xffa62b, 0xf0522a], [0xffffff, 0xffd63a, 0xff7a1f], [0xf4f7ff, 0x4aa8ff, 0x9a35ff]]);
});

test('THE RING (as source): one flat ring at a level reached — its violet rim at NUCLEAR and with the big explosion; its own kind in the shader; the star\'s spikes MOD 11', () => {
  const fx = src('js/games/sideways/fx.js');
  assert.match(fx, /spritesGlow\.visible = alive && night && \(WARM \|\| !jets\.visible \|\| \(!!car\.cel && I\[22\] < 3\)\);/, 'the bloom twin rests only while NUCLEAR\'s jets are lit (the placeholder box, two draws more: under any flame): 52 draw calls at the most');
  assert.match(fx, /z = 1\.0 - 0\.5 \* smoothstep\(0\.88, 1\.0, vK\.x\);/, 'U6: the ring keeps its 3 pt to 0.88 of its life and stops at 1.5');
  assert.match(fx, /flatRing\(lvl >= 3\);/); assert.match(fx, /if \(mark\) \{ if \(ON\) flatRing\(true\);/); assert.equal(fx.split('flatRing(').length - 1, 4, 'its three callers + itself: a plain PERFECT has none'); assert.match(fx, /flatRing\(false, neon\.a\);/, 'GEAR UP\'s on the road is the same flat ring, in the new pair\'s colour'); assert.match(fx, /K\.z = now < F\[17\] && !forced \? 1 : 0;/, 'the ignition\'s ribbons are never the PERFECT\'s white');
  assert.match(fx, /if \(vK\.z > 4\.5\) \{/); assert.match(fx, /id = mod\(floor\(an \+ 0\.5\), 11\.0\)/, 'or one spike is cut at the seam'); assert.ok(near(IGNITE.ring[1] * 13, 220, 15) && near(IGNITE.ring[0] * 13, 45, 8)); assert.equal(IGNITE.s, 0.4);
  assert.match(fx, /jets\.renderOrder = 5\.2;/); assert.ok(EVENTS.length === 21);
});

test('THE LEAN (U6): the pipes go with the leaning body; upright = the old place exactly', () => {
  const r = rig(), at = lean => { r.fx.N[FXN.lean] = lean; r.go(0.05, { sk: 10, skl: 3 }); const u = r.fx.jets.material.uniforms; return [u.uP0.value, u.uP1.value].map(v => [v.x, v.y]); };
  const a = at(0), b = at(0.2), c = at(-0.2); assert.ok(near(a[0][0], -0.52, 1e-6) && near(a[1][0], 0.52, 1e-6) && near(a[0][1], 0.34, 1e-6) && near(a[1][1], 0.34, 1e-6));
  assert.ok(b[1][1] > b[0][1] + 0.15, 'its right side up'); assert.ok(near(b[0][1], c[1][1], 1e-6) && near(b[1][1], c[0][1], 1e-6) && near(b[0][0], -c[1][0], 1e-6), 'the other way = its mirror'); assert.ok(b[0][1] > 0.34 && c[1][1] > 0.34, 'never into the road');
});

test('BEHIND THE OPENING the jets are drawn (their program compiles there, never in the run) — and are gone once it is warm', () => {
  const r = rig(); r.d[D.run] = 0; r.fx.prime(true); r.go(0.05); assert.equal(r.fx.jets.visible, true); r.fx.prime(false); r.go(0.05); assert.equal(r.fx.jets.visible, false);
});
