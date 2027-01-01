// SIDEWAYS U8 — STARRY NIGHT (docs/sideways.md "U8"): five painted skies by night, still while you drive; at NUCLEAR the sky comes alive, by day the sunset
// melts into its painted version. Pure: alive.js' own steps, the files' numbers, the promises as source.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { ALIVE, aliveAt, aliveNew, aliveLight, aliveCut, aliveStep } from '../js/games/sideways/alive.js';
import { SKY } from '../js/games/sideways/sky-data.js';
import { DISTRICT_SKY } from '../js/games/sideways/district-data.js';
import { IGNITE } from '../js/games/sideways/fx.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const view = read('js/games/sideways/view.js'), DT = 1 / 60;
const sky = f => new URL(`../assets/sideways/sky/${f}`, import.meta.url), kb = f => statSync(sky(f)).size / 1024;
const FILES = look => [...SKY[look].map(s => s.file), ...['fog', 'snow', 'storm'].map(d => DISTRICT_SKY[d][look].file)];
/** drives the record: `at(frame, A)` may light / cut; → every frame's level */
const drive = (n, at, gears = () => 0) => { const A = aliveNew(), out = []; for (let i = 0; i < n; i++) { at(i, A); aliveStep(A, i * DT, DT, gears(i)); out.push(A[0]); } return { A, out }; };

test('THE PICTURES: five a look, each night with its flow, each day with its painted version + its flow; the old ones are gone; no look downloads more than it did', () => {
  assert.equal(FILES('night').length, 5); assert.equal(FILES('day').length, 5);
  for (const f of FILES('night')) { assert.ok(kb(f) > 60 && kb(f) < 115, `${f}: ${kb(f).toFixed(0)} KB`); assert.ok(kb(f.replace('.webp', '-flow.webp')) < 5); }
  for (const f of FILES('day')) { assert.ok(kb(f.replace('.webp', '-melt.webp')) < 75, f); assert.ok(kb(f.replace('.webp', '-melt-flow.webp')) < 5); }
  for (const f of ['night-3.webp', 'night-4.webp', 'starry-1.webp', 'starry-flow.webp']) assert.ok(!existsSync(sky(f)), `${f}: gone`);
  assert.ok(FILES('night').reduce((s, f) => s + kb(f) + kb(f.replace('.webp', '-flow.webp')), 0) < 581, 'the night waits for no more than before U8 (581 KB)');
  assert.ok(!/sky=starry|starryHold|SW_STARRY/.test(view + read('js/games/sideways/stage.js') + read('js/games/sideways/play-keys.js')), 'the test link is gone: it is the night');
});
test('NUCLEAR: the sky wakes as the dark lifts, lives by 0.7 s, holds to 2.4 s, is still again at 3 s', () => {
  assert.deepEqual([aliveAt(0), aliveAt(0.4), aliveAt(0.7), aliveAt(1.5), aliveAt(2.4), aliveAt(3), aliveAt(9)], [0, 0, 1, 1, 1, 0, 0]);
  assert.ok(ALIVE.from >= IGNITE.dimIn + IGNITE.dimHold - 1e-9, 'never before the dark beat is over');
  const { out, A } = drive(300, (i, a) => { if (i === 30) aliveLight(a, 30 * DT); });
  assert.ok(out.slice(0, 54).every(v => v === 0)); assert.ok(out.slice(73, 173).every(v => v > 0.999)); assert.ok(out.slice(212).every(v => v === 0)); assert.equal(A[1], -1, 'over: nothing is left lit');
});
test('CUT (a crash, a restart, another rival) · A GEAR UP: back within 0.3 s, never a jump', () => {
  for (const [name, cut, gears] of [['cut', 100, () => 0], ['a gear up', -1, i => (i >= 100 ? 1 : 0)]]) {
    const { out } = drive(200, (i, a) => { if (i === 0) aliveLight(a, 0); if (i === cut) aliveCut(a); }, gears);
    assert.equal(out[99], 1, name); assert.ok(out[100] < 1); assert.equal(out[119], 0, `${name}: gone in 0.3 s`);
    for (let i = 100; i < 120; i++) assert.ok(out[i - 1] - out[i] <= DT / ALIVE.back + 1e-9, `${name}: no jump (${i})`);
  }
  const { out } = drive(80, (i, a) => { if (i === 0) aliveLight(a, 0); }, i => (i >= 10 ? 1 : 0)); assert.ok(out[60] > 0.99, 'a gear up under the dark beat: the new sky wakes all the same');
});
test('NUCLEAR AGAIN while it lives: it lets go under the dark, then rises anew — no jump either way; the strokes\' phase runs on', () => {
  const { out } = drive(300, (i, a) => { if (i === 0 || i === 90) aliveLight(a, i * DT); });
  assert.equal(out[89], 1); assert.equal(out[112], 0, 'gone under the dark beat'); assert.ok(out[134] > 0.99, 'alive again');
  for (let i = 1; i < 300; i++) assert.ok(Math.abs(out[i] - out[i - 1]) < 0.1, `no jump (${i})`);
});
test('THE VIEW: lit by the streak\'s own event, never under reduced motion, never in the tunnel or the share picture; still = no second picture is read; uDim stays the last factor', () => {
  // (U10: one way for both events — the sky's, never under reduced motion, and TUNNEL CITY's lights: softly then, districts.js#surgeAt)
  assert.match(view, /const nuke = \(\) => \{ if \(!REDUCED\) aliveLight\(AL, timeU\.value\); DV\.surge\(timeU\.value\); \};/);
  assert.match(view, /fx\.on\('streak', p => \{ if \(p\.level === 3 && p\.how === STREAK_HOW\.up\) nuke\(\); \}\);/);
  // U9 — UNSTOPPABLE + IMPOSSIBLE wake it too: by the CROSSING's own event (the level stays 3 from 10 on), never at 15, 40, 50 …
  assert.match(view, /fx\.on\('mark', p => \{ if \(p\.n === 20 \|\| p\.n === 30\) nuke\(\); \}\);/);
  assert.equal((view.match(/aliveLight\(AL,/g) || []).length, 1, 'nothing else wakes it'); assert.equal((view.match(/\bnuke\(\)/g) || []).length, 2);
  assert.match(view, /liveU\.uStar\.value\.set\(SHOT\[0\] \? 0 : AL\[0\], AL\[2\]\);/); assert.match(view, /if \(s < 0\) aliveCut\(AL\);/, 'the tunnel');
  assert.match(view, /  if \(uStar\.x > 0\.0\) \{ vec4 a = swLive\(at, 0\.0\);/, 'the flow is read only while it moves');
  assert.match(view, /reset\(course\) \{ aliveCut\(AL\);/); assert.match(view, /trafficFrom\(course\) \{ TC = course \|\| null; aliveCut\(AL\); DV\.anew\(\); NUMI\[1\] = -1 << 30; RS\[0\] = RS_NONE; base = -1e9; \}/);
  assert.match(view, /if \(LT\[2\] === 1 && LT\[1\] === 0 && \(LATE\.length \|\| LANDED\.length\)\) lateStep\(\);/, 'the day\'s melts: fetched + uploaded between runs alone, never before the stage stands open');
  // U10 — the gear a run starts in belongs to the opening (MELT_WAIT at most, late or failed the drive starts), the others are sent for the moment the stage stands open; on the GPU never while a car drives
  assert.match(view, /MELT_WAIT = 1500/); assert.match(view, /if \(melt\) \{ await Promise\.race\(\[melt, new Promise\(r => \{ setTimeout\(r, MELT_WAIT\); \}\)\]\); if \(LT\[1\] === 0\) while \(LANDED\.length\) landMelt\(\); \}/);
  assert.match(view, /opened\(\) \{ LT\[2\] = 1; if \(LATE\.length\) lateSend\(\); \}/);
  const stg = read('js/games/sideways/stage.js'); assert.match(stg, /warmDone = true; view\.opened\(\);/); assert.match(stg, /bestLine\(nv\); nv\.opened\(\);/, 'a rebuilt picture too');
  const back = view.slice(view.indexOf('const BACK_F = '), view.indexOf('const WATER_F = ')); assert.match(back, /#include <colorspace_fragment>\n  gl_FragColor\.rgb \*= uDim;[^\n]*\n  gl_FragColor\.rgb \+= \(grain[^\n]*\n\}`;/, 'the dark beat is the last factor');
  const rows = /const LIVE = \{\s*night: (\[\[.*?\]\]),/.exec(view), night = rows ? JSON.parse(rows[1]) : []; assert.equal(night.length, 5, 'a row a zone');
  for (const r of night.slice(0, 4)) assert.ok(r.length === 4 && r[0] > 1 && r[1] < 1 && r[3] <= 0.62, `by night no channel over 0.62: the road's edge stays the brightest line (${r})`);
});
