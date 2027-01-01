// SIDEWAYS U11 — THE NUCLEAR MOMENT (docs/sideways.md): a dark beat, a wall of light up the screen, THE NUCLEAR WORLD for 4.5 s, then back. Pure: nuke.js' own clock frame by frame; the files;
// the promises as source. In the browser: tests/integration/sideways-nuclear.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { NUKE, NK, nukeNew, nukeOff, nukeLight, nukeCut, nukeStep, wallAt, NUKE_GLSL, nukeUniforms } from '../js/games/sideways/nuke.js';
import { SKY } from '../js/games/sideways/sky-data.js';
import { DISTRICT_SKY } from '../js/games/sideways/district-data.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const view = read('js/games/sideways/view.js'), DT = 1 / 60, near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
/** drives the record for `s` seconds: `at(frame, S, now)` may light / cut / hold (→ true); a frame's row = a copy of the record */
const drive = (s, at = () => false, calm = false, S = nukeNew()) => { const out = []; for (let i = 0; i < Math.round(s * 60); i++) { const held = Number(at(i, S, i * DT)) || 0; nukeStep(S, i * DT, DT, held, calm); out.push(Float64Array.from(S)); } return out; };
const col = (rows, k) => rows.map(r => r[NK[k]]), at = (rows, s) => rows[Math.round(s * 60)], lit = n => (i, S, now) => { if (i === 0) nukeLight(S, now, n); };
const smooth = (v, most, what) => { for (let i = 1; i < v.length; i++) assert.ok(Math.abs(v[i] - v[i - 1]) <= most, `${what}: a jump at ${(i * DT).toFixed(3)} s (${v[i - 1].toFixed(3)} → ${v[i].toFixed(3)})`); };

test('THE DARK BEAT: whole by 0.06 s, until the sky stands, never black, gone with it', () => {
  const o = drive(1, lit(10)), d = col(o, 'dark'); assert.equal(d[0], 0); assert.equal(at(o, 0.0667)[NK.dark], 1); assert.ok(d.slice(4, 30).every(v => v > 0.999)); assert.ok(d.slice(37).every(v => v === 0));
  assert.deepEqual([...NUKE.k], [0.35, 0.28]); assert.ok(NUKE_GLSL.includes(Math.pow(0.28, 2.2).toFixed(4)));
});
test('THE WALL: from the car at 0.14 s, on the horizon at 0.4, ever upward; its light comes in two frames and goes as it is there; the one that runs back is off the picture by 0.32', () => {
  assert.equal(wallAt(0.14), 0); assert.ok(near(wallAt(0.4), 1)); for (let u = 0.15; u < 0.6; u += 0.01) assert.ok(wallAt(u) >= wallAt(u - 0.01));
  const o = drive(1, lit(10)); assert.equal(at(o, 0.1)[NK.l1], 0); for (const u of [0.2, 0.3, 0.4]) assert.ok(at(o, u)[NK.l1] > 0.99, String(u)); assert.equal(at(o, 0.5)[NK.l1], 0);
  assert.equal(at(o, 0.1)[NK.back], 0); assert.ok(near(at(o, 1 / 3)[NK.back], 1)); assert.ok(o.every(r => r[NK.l2] === 0), 'one wall at 10');
});
test('THE WORLD stands from the wall\'s arrival to 4.5 s, then goes within 1 s; THE SKY 0.1 s after the wall, never before it; over = nothing left', () => {
  const o = drive(6.5, lit(10)), sky = col(o, 'sky'), w = col(o, 'world');
  assert.ok(sky.slice(0, 25).every(v => v === 0), 'dark until the wall is there'); assert.ok(at(o, 0.5)[NK.sky] > 0.999); for (let i = 31; i <= 270; i++) assert.ok(w[i] === 1 && sky[i] === 1, String(i));
  assert.ok(at(o, 5)[NK.world] > 0.4 && at(o, 5)[NK.world] < 0.6); assert.ok(o.slice(331).every(r => r[NK.at] === -1 && r.slice(NK.on, NK.phase).every(v => v === 0)));
  smooth(w, 0.13, 'the world'); smooth(w.slice(271), 0.03, 'its melt'); smooth(sky, 0.27, 'the sky');
});
test('20: two walls, 0.25 s apart · 30: a gold one, 6 s', () => {
  const o = drive(1.5, lit(20)); assert.ok(at(o, 0.3)[NK.l1] > 0.99 && at(o, 0.3)[NK.l2] < 0.01); assert.ok(at(o, 0.5)[NK.l2] > 0.99); assert.ok(near(at(o, 0.65)[NK.p2], at(o, 0.4)[NK.p1], 1e-6)); assert.equal(at(o, 0.5)[NK.gold], 0);
  const g = drive(7.5, lit(30)); assert.equal(g[0][NK.gold], 1); assert.equal(at(g, 6)[NK.world], 1); assert.equal(at(g, 7.05)[NK.world], 0);
});
test('LIT AGAIN while it stands: the wall once more, the time anew, no second dark, no step back', () => {
  const o = drive(9, (i, S, now) => { if (i === 0) nukeLight(S, now, 10); if (i === 180) nukeLight(S, now, 20); });
  assert.ok(o.slice(180, 450).every(r => r[NK.world] === 1 && r[NK.sky] === 1 && r[NK.dark] === 0)); assert.ok(o[198][NK.l1] > 0.99 && o[213][NK.l2] > 0.99); assert.equal(o[180 + 331][NK.at], -1);
  const m = drive(8, (i, S, now) => { if (i === 0) nukeLight(S, now, 10); if (i === 300) nukeLight(S, now, 10); });   // (in the middle of its melt: from there up, never down first)
  assert.ok(m[300][NK.world] > 0.4); assert.ok(m.slice(300, 360).every((r, i, a) => !i || r[NK.world] >= a[i - 1][NK.world] - 1e-12)); assert.equal(m[345][NK.world], 1); assert.ok(m.slice(300).every(r => r[NK.dark] === 0));
});
test('CUT SHORT from what stands: a streak lost 0.4 s, THE MOUTH 0.3, the OUT screen 0.25; the quicker end wins; cut in the dark beat: no jump, no wall left', () => {
  for (const [s, k] of [[NUKE.lost, 0.4], [NUKE.mouth, 0.3], [NUKE.out, 0.25]]) {
    assert.equal(s, k); const o = drive(3, (i, S, now) => { if (i === 0) nukeLight(S, now, 10); if (i === 60) nukeCut(S, now, s); });
    assert.equal(o[59][NK.world], 1); assert.ok(o.slice(60 + Math.ceil(k * 60)).every(r => r[NK.at] === -1 && r[NK.world] === 0), `gone in ${k} s`); smooth(col(o.slice(55), 'world'), 0.12, 'the cut');
  }
  const both = drive(3, (i, S, now) => { if (i === 0) nukeLight(S, now, 10); if (i === 60) nukeCut(S, now, NUKE.lost); if (i === 62) nukeCut(S, now, NUKE.out); if (i === 64) nukeCut(S, now, NUKE.lost); }); assert.equal(both[62 + 15][NK.at], -1);
  const early = drive(2, (i, S, now) => { if (i === 0) nukeLight(S, now, 10); if (i === 15) nukeCut(S, now, NUKE.lost); }); smooth(col(early.slice(10), 'dark'), 0.12, 'the dark'); assert.equal(early[40][NK.at], -1);
  const S = nukeNew(); nukeCut(S, 1, 0.3); assert.equal(S[NK.cutAt], -1, 'nothing stands: nothing to cut'); nukeLight(S, 1, 10); nukeOff(S); assert.ok(S[NK.at] === -1 && S[NK.world] === 0);
});
test('A CRASH holds it as it is (its first half second is still played), the OUT screen lets it go · a frame that stood still (a pause) moves nothing', () => {
  const o = drive(8, (i, S, now) => { if (i === 0) nukeLight(S, now, 10); if (i === 420) nukeCut(S, now, NUKE.out); return i >= 20 && i < 420; }); assert.ok(o.slice(37, 420).every(r => r[NK.world] === 1 && r[NK.sky] === 1)); assert.equal(o[436][NK.at], -1);
  const S = nukeNew(); nukeLight(S, 2, 10); nukeStep(S, 2.3, DT, false, false); const a = Float64Array.from(S); nukeStep(S, 2.3, 0, false, false); assert.deepEqual(S, a);
});
test('REDUCED MOTION: no dark, no wall, no swirl — a fade in of 0.5 s and back', () => {
  const o = drive(6, lit(20), true); assert.ok(o.every(r => r[NK.dark] === 0 && r[NK.l1] === 0 && r[NK.l2] === 0 && r[NK.phase] === 0)); assert.equal(at(o, 0.5167)[NK.world], 1); assert.equal(at(o, 5.05)[NK.world], 0); smooth(col(o, 'world'), 0.055, 'the fade');
});
test('THE PICTURES: the night\'s five skies, the day\'s five, ONE flow map; the painted day versions + the other flow maps are gone; no look waits for more than it did', () => {
  const sky = f => new URL(`../assets/sideways/sky/${f}`, import.meta.url), kb = f => statSync(sky(f)).size / 1024, files = look => [...SKY[look].map(s => s.file), ...['fog', 'snow', 'storm'].map(d => DISTRICT_SKY[d][look].file)];
  assert.equal(files('night').length, 5); assert.equal(files('day').length, 5); for (const f of files('night')) assert.ok(kb(f) > 60 && kb(f) < 115, `${f}: ${kb(f).toFixed(0)} KB`);
  for (const f of files('day')) assert.ok(existsSync(sky(f))); assert.ok(kb('night-1-flow.webp') < 5);
  assert.deepEqual(readdirSync(new URL('../assets/sideways/sky/', import.meta.url)).filter(f => /melt|flow/.test(f)), ['night-1-flow.webp']);
  assert.ok(files('night').reduce((s, f) => s + kb(f), 0) + kb('night-1-flow.webp') < 581, 'the night waits for no more than before U8 (581 KB)');
});
test('THE VIEW: lit by the crossing\'s own events alone (10 · 20 · 30), never by a view built anew, a run joined or a run\'s first frame; the share picture is never in it; between runs alone a picture goes onto the GPU', () => {
  assert.match(view, /const nuke = n => \{ if \(LT\[1\] === 0\) return; nukeLight\(NKS, timeU\.value, n\); DV\.surge\(timeU\.value\); \};/); assert.equal((view.match(/nukeLight\(/g) || []).length, 1); assert.equal((view.match(/\bnuke\(/g) || []).length, 2);
  assert.match(view, /if \(p\.level === 3 && p\.how === STREAK_HOW\.up\) nuke\(10\); else if \(p\.was === 3\) nukeCut\(NKS, timeU\.value, NUKE\.lost\);/); assert.match(view, /if \(p\.n === 20 \|\| p\.n === 30\) nuke\(p\.n\);/);
  assert.match(view, /reset\(course\) \{ nukeOff\(NKS\);/); assert.match(view, /trafficFrom\(course\) \{ TC = course \|\| null; nukeOff\(NKS\);/);
  assert.match(view, /const on = NKS\[NK\.at\] >= 0 && !SHOT\[0\],/); assert.match(view, /if \(LT\[0\] === 0 && LATE\.length\) lateStep\(\);/); assert.match(view, /PIC_WAIT = 1500/);
  const f = view.slice(view.indexOf('  function nukeFrame('), view.indexOf('  const meter = {')); assert.ok(f.length > 800); assert.doesNotMatch(f.replace(/\/\/.*$/gm, ''), /=>|\bnew \w|\.clone\(|=\s*\[[^\]]/, 'nothing allocated in a frame');
  assert.match(read('js/games/sideways/stage.js'), /view\.nukeOut\(\)/, 'gone on the OUT screen');
});

test('A PAUSE (PAUSED, 3, 2, 1): its clock stands, and a fade already on its way stands too', () => {
  const S = nukeNew(); nukeLight(S, 0, 10); const out = drive(12, i => (i >= 60 && i < 300 ? 2 : 0), false, S);
  assert.equal(out[299][NK.world], 1); assert.ok(out[240 + 264][NK.world] > 0.99, 'its 4.5 s are 4.5 s of driving'); assert.equal(out[240 + 335][NK.on], 0);
  const C = nukeNew(); nukeLight(C, 0, 10); drive(1, () => 0, false, C); nukeCut(C, 1, NUKE.lost); let w = -1;
  for (let i = 60; i < 72; i++) nukeStep(C, i * DT, DT, 0, false); w = C[NK.world]; for (let i = 72; i < 200; i++) nukeStep(C, i * DT, DT, 2, false);
  assert.ok(w > 0.05 && w < 0.95 && Math.abs(C[NK.world] - w) < 0.1, `${w} → ${C[NK.world]}`);
});

test('THE UNIFORMS AT REST are nothing at all: what never takes part (the towers under the road) stands in no dark (a bare Vector4 has w = 1: every night tower stood in the dark beat for good)', () => {
  class Vector4 { constructor(x = 0, y = 0, z = 0, w = 1) { Object.assign(this, { x, y, z, w }); } }
  const U = nukeUniforms({ Vector4 }); for (const k of ['uNa', 'uNb']) assert.deepEqual({ ...U[k].value }, { x: 0, y: 0, z: 0, w: 0 }, k); assert.equal(U.uNg.value.w, 0);
});
