// LIGHTS OUT P8 — THE BRUTE's RIG, proved with numbers (docs/lightsout.md "THE BRUTE's RIG"): the packed file is read as bytes and EVERY frame of
// EVERY clip is skinned on the CPU as the shader does it (tests/fixtures/lightsout-rig.mjs). The owner's rule: inside the head, each armour plate and the
// cannon every edge stays within 2 % of the mesh as made; the head is the head bone's alone; the feet never slide; nothing sinks through the roof.
// + the walker's and the swarmer's heads (the same auto-rig made them: measured, they hold — their files are untouched).
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readRig, skinRow, edgesOf, stretchOf, footSlide } from './fixtures/lightsout-rig.mjs';
import { BRUTE, TICK_HZ } from '../js/games/lightsout/tuning.js';

const file = n => fileURLToPath(new URL(`../assets/lightsout/models/${n}.glb`, import.meta.url));
/** the longest a joint's cloth / skin may be pulled in any frame (m): 0.35 today — the neck of the fallen body; the living clips stay under 0.26 */
const SOFT = 0.4;
const R = readRig(file('brute')), pc = x => `${(x * 100).toFixed(2)} %`;

test('THE HEAD = 100 % THE HEAD BONE, EVERY PLATE + THE CANNON = ONE BONE EACH', () => {
  const head = R.X.boneNames.findIndex(b => /^head$/i.test(b)), names = R.X.parts;
  for (const p of ['head', 'chest', 'pelvis', 'padL', 'padR', 'cannon', 'gauntletL', 'thighL', 'thighR', 'kneeL', 'kneeR', 'shinL', 'shinR', 'footL', 'footR']) assert.ok(names.includes(p), `a rigid part "${p}"`);
  const bone = new Map(); let rigid = 0;
  for (let v = 0; v < R.n; v++) { const p = R.part[v]; if (!p) continue; rigid++;
    assert.equal(R.W[v * 4], 1, `${names[p - 1]}: vertex ${v} follows one bone alone`);
    if (!bone.has(p)) bone.set(p, R.J[v * 4]); assert.equal(R.J[v * 4], bone.get(p), `${names[p - 1]}: one bone for the whole part`); }
  assert.equal(bone.get(names.indexOf('head') + 1), head);
  assert.ok(rigid / R.n > 0.7, `most of the body is rigid (${pc(rigid / R.n)} of the vertices)`);
  // (the test's own eye, not the packer's word: the skull over the collar + the face in front of its high back, in the rest pose — that one is the chest's)
  let n = 0; for (let v = 0; v < R.n; v++) if (R.P[v * 3 + 1] > 2.35 || (R.P[v * 3 + 1] > 2.2 && Math.abs(R.P[v * 3]) < 0.3 && R.P[v * 3 + 2] > 0.05) || (R.P[v * 3 + 1] > 2 && Math.abs(R.P[v * 3]) < 0.25 && R.P[v * 3 + 2] > 0.2)) { n++; assert.ok(R.J[v * 4] === head && R.W[v * 4] === 1, `skull vertex ${v} is the head bone's alone`); }
  assert.ok(n > 150, `the skull + the face were found (${n} vertices)`);
});

test('EVERY FRAME OF EVERY CLIP: inside the head, each plate + the cannon no edge changes by 2 %', () => {
  const S = stretchOf(R);
  for (const [k, o] of Object.entries(S.parts)) { assert.ok(o.edges > 10, `${k}: ${o.edges} edges measured`); assert.ok(o.worst < 0.02, `${k}: worst ${pc(o.worst)}`); }
  // (the joints BETWEEN the plates give — cloth, the bare arm, the neck; a sliver's per cent says nothing there: how far it is pulled does)
  assert.ok(S.soft.grow < SOFT, `the soft joints never tear (the longest pull ${(S.soft.grow * 100).toFixed(1)} cm)`);
});

test('THE CLIPS: the warning is the aim, deaths ≤ 1 s, planted feet, nothing under the roof; the barrel points ahead from beside the body', () => {
  const C = R.X.clips;
  for (const k of ['walk', 'idle', 'aim', 'fire', 'death']) assert.ok(C[k], `the clip ${k}`);
  assert.ok(C.walk.loop && C.idle.loop && !C.aim.loop && !C.fire.loop && !C.death.loop);
  assert.ok(Math.abs(C.aim.len - (BRUTE.track + BRUTE.lock) / TICK_HZ) < 1e-6, 'the aim lasts exactly the warning');
  assert.ok(C.death.len <= 1 && C.fire.len <= 1);
  const F = footSlide(R); for (const f of ['footL', 'footR']) { assert.ok(F[f].downFrames >= F[f].of * 0.3, `${f}: planted for a good part of the walk (${F[f].downFrames} of ${F[f].of})`); assert.ok(F[f].slide < 0.05, `${f}: slides ${F[f].slide.toFixed(3)} m/s`); }
  for (const c of Object.values(C)) for (let r = c.row; r < c.row + c.frames; r++) { const o = skinRow(R, r); let lo = 1; for (let v = 0; v < R.n; v++) lo = Math.min(lo, o[v * 3 + 1]); assert.ok(lo > -0.06, `row ${r}: the lowest point ${lo.toFixed(3)} m`); }
  // the barrel at the aim's last frame
  const m = R.X.muzzle, q = R.pose(C.aim.row + C.aim.frames - 1, typeof m.bone === 'string' ? R.X.boneNames.indexOf(m.bone) : m.bone), rot = v => { const [x, y, z, w] = q, [a, b, c] = v, tx = y * c - z * b + w * a, ty = z * a - x * c + w * b, tz = x * b - y * a + w * c; return [a + 2 * (y * tz - z * ty), b + 2 * (z * tx - x * tz), c + 2 * (x * ty - y * tx)]; };
  const d = rot(m.d), p = rot(m.p).map((x, i) => x + q[4 + i]), L = Math.hypot(...d);
  assert.ok(d[2] / L > 0.985, `the barrel points straight ahead (${d.map(x => (x / L).toFixed(2))})`);
  assert.ok(p[1] > 1.1 && p[1] < 1.8, `at chest height (${p[1].toFixed(2)} m)`); assert.ok(p[0] < -0.25, `on its own side of the body (x ${p[0].toFixed(2)})`);
});

test('THE WALKER + THE SWARMER: the same auto-rig, their heads hold (no edge past 2 % in any frame)', () => {
  for (const [n, y] of [['walker', 1.16], ['swarmer', 1.6]]) { const M = readRig(file(n)), inH = v => M.P[v * 3 + 1] > y && Math.abs(M.P[v * 3]) < 0.3, E = edgesOf(M).filter(([a, b]) => inH(a) && inH(b)); let w = 0;
    for (const c of Object.values(M.X.clips)) for (let r = c.row; r < c.row + c.frames; r++) { const o = skinRow(M, r); for (const [a, b, L] of E) w = Math.max(w, Math.abs(Math.hypot(o[a * 3] - o[b * 3], o[a * 3 + 1] - o[b * 3 + 1], o[a * 3 + 2] - o[b * 3 + 2]) / L - 1)); }
    assert.ok(E.length > 150 && w < 0.02, `${n}: ${E.length} head edges, worst ${pc(w)}`); }
});
