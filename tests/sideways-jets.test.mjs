// SIDEWAYS U5 — THE JETS, NUCLEAR'S IGNITION, THE CRASH's STAR (js/games/sideways/fx.js — docs/sideways.md "THE FIRE"): the lengths by level, streak and revs,
// the burst rule, a release's one rule, the dim — and THE EFFECTS THEMSELVES driven frame by frame in Node (a stand-in three.js: no picture, the real update),
// so a stuck flame, a second ignition or a flame behind the cop's nose is caught here. The pictures: tests/integration/sideways-lab.mjs --only=fx,streak.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JETS, IGNITE, STAR, RELEASE, FXN, EVENTS, jetLength, burstNow, burstOn, dimAt, releasePop, createFx } from '../js/games/sideways/fx.js';

const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
/** the drawn record's own names (view.js imports three.js: read as text) */
const D = Object.fromEntries([.../export const DRAWN = Object\.freeze\(\{([^}]*)\}\)/.exec(src('js/games/sideways/view.js'))[1].matchAll(/(\w+): (\d+)/g)].map(m => [m[1], Number(m[2])]));
/** just enough three.js for createFx: no picture is drawn */
class Vec { constructor(x = 0, y = 0, z = 0) { this.set(x, y, z); } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } copy(o) { return this.set(o.x, o.y, o.z); } }
class Col { constructor(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; } }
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
  const seen = [];
  fx.on('streak', p => seen.push([p.level, p.demo]));
  const step = () => { timeU.value += 1 / 60; d[D.t] = timeU.value; d[D.dt] = 1 / 60; d[D.tick]++; d[D.y] += 0.5; fx.update(d, 0, 0); return fx.stats(); };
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

test('THE DIM: in 0.1 s, held 0.3, out 0.3', () => {
  assert.deepEqual([-1, 0, 0.1, 0.4, 0.7, 5].map(u => dimAt(u)), [0, 0, 1, 1, 0, 0]); assert.ok(near(dimAt(0.05), 0.5) && near(dimAt(0.55), 0.5));
  assert.equal(STAR.pieces, 6); assert.equal(STAR.puffs, 4); assert.equal(STAR.life, 0.34); assert.equal(STAR.after, 0.3);
});

test('THE JETS frame by frame: none without a streak, a burst shows HOT\'s flame for a moment; every level its length; NUCLEAR shoots out, once lays the ribbons + the dark', () => {
  const r = rig(); let S = r.go(0.5); assert.ok(S.every(x => !x.jets), 'no streak: no flame');
  S = r.go(0.6, { pf: 1 }); assert.ok(near(S[0].jet, 5.5)); assert.ok(near(S[13].jet, 5.5)); assert.ok(S.slice(26).every(x => !x.jets), 'a PERFECT alone: 0.4 s of flame');
  S = r.go(0.3, { sk: 3, skl: 1 }); assert.ok(near(S.at(-1).jet, 2.2)); S = r.go(0.3, { sk: 6, skl: 2 }); assert.ok(near(S.at(-1).jet, 3.7)); assert.ok(S.every(x => x.dim === 0));
  S = r.go(1.2, { sk: 10, skl: 3 }); assert.ok(near(S[0].jet, 11)); assert.ok(near(S.at(-1).jet, 5.5)); assert.ok(near(S[12].dim, 1)); assert.equal(S.at(-1).dim, 0);
  assert.ok(S[30].skids > S[0].skids + 20, 'both ribbons laid with no slide'); assert.ok(near(r.go(0.1, { rev: 0 }).at(-1).jet, 3.3), 'they follow the engine');
  r.d[D.rev] = 1; assert.ok(near(r.go(0.1, { sk: 30 }).at(-1).jet, 8.25)); assert.ok(near(r.go(0.1, { sk: 31, nm: 1 })[0].jet, 13.75), 'a near miss at 30: the longest there is');
  // lost: a stutter of orange, then out — and NUCLEAR again in the same run lights no dark
  S = r.go(1, { sk: 0, skl: 0 }); assert.ok(S.slice(0, 17).some(x => x.jets) && S.slice(0, 17).some(x => !x.jets) && S.slice(19).every(x => !x.jets), 'it stutters, then it is out');
  r.go(0.2, { sk: 6, skl: 2 }); const k0 = r.fx.stats().skids; S = r.go(0.8, { sk: 10, skl: 3 }); assert.ok(near(S[0].jet, 11)); assert.ok(S.every(x => x.dim === 0)); assert.equal(S.at(-1).skids, k0, 'ring, bang, jets — nothing else');
});

test('A COP ON YOUR TAIL: the flames end at his middle; none after a crash, and a crash\'s star is born', () => {
  const r = rig(); r.go(1, { sk: 30, skl: 3 }); r.fx.N[FXN.cop] = 6.2; let S = r.go(0.1, { nm: 1 }); assert.ok(near(S.at(-1).jet, 3.5)); r.fx.N[FXN.cop] = 0;
  assert.ok(r.go(0.1).at(-1).jet > 8); const b0 = r.fx.stats().born; S = r.go(0.1, { run: 2, side: 1, why: 1 }); assert.ok(S.every(x => !x.jets)); assert.ok(S[0].born - b0 >= STAR.pieces + STAR.puffs + 1);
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
  for (let k = 0; k < 2; k++) { r.fx.ignite(); S = r.go(1); assert.ok(near(S[0].jet, 11) && S[12].dim === 1 && near(S.at(-1).jet, 5.5)); } assert.deepEqual(r.seen, [[3, true], [3, true]]);
  const q = rig({ reduced: true }); S = q.go(0.5, { sk: 10, skl: 3, pf: 1, rev: 0 }); assert.ok(S.every(x => near(x.jet, 5.5) && x.dim === 0));
});

test('THE RING (as source): one flat ring at a level reached — its violet rim at NUCLEAR and with the big explosion; its own kind in the shader; the star\'s spikes MOD 11', () => {
  const fx = src('js/games/sideways/fx.js');
  assert.match(fx, /spritesGlow\.visible = alive && night && \(WARM \|\| !jets\.visible\);/, 'the bloom twin rests while the jets are lit: 52 draw calls at NUCLEAR + a chase + the box car');
  assert.match(fx, /flatRing\(lvl >= 3\);/); assert.match(fx, /if \(sk > I\[18\] && bigStreak\(sk\) && ON && run === 1\) flatRing\(true\);/); assert.equal(fx.split('flatRing(').length - 1, 4, 'its three callers + itself: a plain PERFECT has none'); assert.match(fx, /flatRing\(false, neon\.a\);/, 'GEAR UP\'s on the road is the same flat ring, in the new pair\'s colour'); assert.match(fx, /K\.z = now < F\[17\] && !forced \? 1 : 0;/, 'the ignition\'s ribbons are never the PERFECT\'s white');
  assert.match(fx, /if \(vK\.z > 4\.5\) \{/); assert.match(fx, /id = mod\(floor\(an \+ 0\.5\), 11\.0\)/, 'or one spike is cut at the seam'); assert.ok(near(IGNITE.ring[1] * 13, 220, 15) && near(IGNITE.ring[0] * 13, 45, 8)); assert.equal(IGNITE.s, 0.4);
  assert.match(fx, /jets\.renderOrder = 5\.2;/); assert.ok(EVENTS.length === 20);
});

test('BEHIND THE OPENING the jets are drawn (their program compiles there, never in the run) — and are gone once it is warm', () => {
  const r = rig(); r.d[D.run] = 0; r.fx.prime(true); r.go(0.05); assert.equal(r.fx.jets.visible, true); r.fx.prime(false); r.go(0.05); assert.equal(r.fx.jets.visible, false);
});
