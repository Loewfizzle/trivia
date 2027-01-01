// SIDEWAYS U5 — THE ENGINE's REVS (fx.js#revStep, pure — docs/sideways.md "THE ENGINE"): the one number behind the engine's pitch and the jets'
// length. Its curve through a slide, the breath at the release, the pull, quick left-right-left, and the same answer at 30, 60 and 120 frames a second.
// + THE STAGE: one step a frame for the car that is drawn, right before the picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REV, revNew, revReset, revStep, releasePop, RELEASE } from '../js/games/sideways/fx.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m}: ${a.toFixed(3)} against ${b}`);
/** pieces [seconds, held, slip (a number, or u → slip: 0 … 1 through the piece)] → every frame's [t, rev] */
const run = (parts, fps = 60) => {
  const S = revNew(), out = []; let n = 0; revReset(S, 0);
  for (const [s, held, slip] of parts) for (let i = 0, k = Math.round(s * fps); i < k; i++) { n++; const t = n / fps; out.push([t, revStep(S, held, typeof slip === 'function' ? slip((i + 1) / k) : slip, t)]); }
  out.at = t => out[Math.round(t * fps) - 1][1];
  return out;
};
const STEP = 0.24;   // (the whole drop is 0.65: it never comes in one frame)
const smooth = (o, m) => { for (let k = 1; k < o.length; k++) assert.ok(Math.abs(o[k][1] - o[k - 1][1]) < STEP, `${m}: a jump at ${o[k][0].toFixed(2)} s, ${o[k - 1][1].toFixed(2)} → ${o[k][1].toFixed(2)}`); };

test('THE CURVE: down to about 0.35 as a slide starts, up to about 0.85 through it, a breath at the release, then the pull to 1 in about a second and a half', () => {
  const o = run([[3, 0, 0], [1, 1, 0.4], [3, 0, 0.02]]);
  near(o.at(2.9), 1, 0.01, 'a straight: the top'); near(o.at(3.12), 0.38, 0.05, 'a slide starts: down in 0.12 s'); near(o.at(3.78), 0.8, 0.06, 'up all through it'); near(o.at(4), 0.85, 0.02, 'its top');
  near(o.at(4.12), 0.35, 0.05, 'the breath'); assert.ok(o.at(4.4) > 0.5 && o.at(4.8) > 0.75 && o.at(5.2) > 0.85, 'then it pulls'); near(o.at(5.6), 0.99, 0.02, 'the top again');
  for (const [t, v] of o) assert.ok(v >= 0.25 && v <= 1, `${t}: ${v}`); smooth(o, 'a corner');
});

test('NEVER ON ONE NOTE: through a slide of any length, and between two corners, it always moves', () => {
  for (const s of [0.3, 0.45, 0.6, 0.75]) {
    const o = run([[2, 0, 0], ...Array.from({ length: 10 }, (_, i) => [[s, 1, i % 2 ? -0.35 : 0.35], [0.3, 0, 0.1]]).flat()]).filter(x => x[0] > 2); smooth(o, `${s} s`);
    const lo = Math.min(...o.map(x => x[1])), hi = Math.max(...o.map(x => x[1])); assert.ok(hi - lo > 0.2, `${s} s: it swings ${lo.toFixed(2)} … ${hi.toFixed(2)}`);
  }
});

test('THE OTHER SIDE under the thumb = a new slide; QUICK LEFT-RIGHT-LEFT keeps it low and never jumps; no slide (a thumb on a straight): it pulls', () => {
  const swap = run([[2, 0, 0], [0.8, 1, 0.35], [0.5, 1, -0.35]]); near(swap.at(2.8), 0.81, 0.04, 'before'); near(swap.at(2.92), 0.4, 0.06, 'the other side: down again'); assert.ok(swap.at(3.3) > 0.55, 'and up');
  const lr = run([[2, 0, 0], ...Array.from({ length: 8 }, (_, i) => [0.1, 1, i % 2 ? -0.3 : 0.3]), [2, 0, 0]]); smooth(lr, 'left-right-left'); for (const [t, v] of lr) if (t > 2.2 && t < 2.8) assert.ok(v < 0.5, `${t.toFixed(2)}: ${v.toFixed(2)}`); near(lr.at(4.7), 1, 0.02, 'then the pull');
  near(run([[3, 1, 0.04]]).at(3), 1, 0.01, 'under 6 degrees: no slide');
  // a press while the last slide still swings out is no new one until the angle grows again
  const out = run([[2, 0, 0], [0.8, 1, 0.4], [0.2, 0, u => 0.4 - 0.1 * u], [0.1, 1, u => 0.3 - 0.05 * u], [0.6, 1, u => 0.25 + 0.2 * u]]); smooth(out, 'a press as it swings out');
});

test('ANY FRAME RATE: 30, 60 and 120 frames a second agree; a long frame, a clock that stands: no jump, no NaN; a reset = the calm start', () => {
  const parts = [[2, 0, 0], [0.7, 1, 0.35], [0.4, 0, 0.1], [0.5, 1, -0.35], [2, 0, 0]], [a, b, c] = [30, 60, 120].map(f => run(parts, f));
  // (a frame of 1/30 s sees the thumb up to 1/30 s late: compared where it is not falling)
  for (const t of [1, 2, 2.4, 2.7, 3, 3.1, 3.5, 3.6, 4.2, 5, 5.6]) { near(a.at(t), c.at(t), 0.06, `30 against 120 at ${t}`); near(b.at(t), c.at(t), 0.03, `60 against 120 at ${t}`); }
  const S = revNew(); revStep(S, 0, 0, 0.5); const v = revStep(S, 0, 0, 0.5); near(revStep(S, 0, 0, 0.5), v, 1e-12, 'the clock stands'); near(revStep(S, 0, 0, 0.2), v, 1e-12, 'or goes back'); assert.ok(revStep(S, 1, 0.4, 9) <= 1);
  revReset(S, 20); assert.equal(S[0], REV.from); assert.equal(S[5], 20);
});

test('ONE RULE for a release\'s pop + its flame: a real slide of 36 ticks and more always the big one; a shorter one the small, only after 1.5 s without a pop or a blast', () => {
  assert.deepEqual([RELEASE.ticks, RELEASE.gap], [36, 1.5]); assert.equal(releasePop(36, 0), 2); assert.equal(releasePop(35, 1.5), 1); assert.equal(releasePop(35, 1.49), 0);
});

test('THE STAGE (as source): one step a frame, right before the picture, for my car and a watched rival\'s; reset at a run\'s start + when the watched car changes; a calm value with no run on; THE TEST PAGE\'s ignition 3 s after GO, then every 12 s', () => {
  const st = readFileSync(new URL('../js/games/sideways/stage.js', import.meta.url), 'utf8');
  assert.match(st, /if \(D\[DRAWN\.run\] !== 1\) \{ revOf = 0; D\[DRAWN\.rev\] = REV\.from; return; \}/);
  assert.match(st, /if \(revOf !== watchI \+ 2\) \{ revOf = watchI \+ 2; revReset\(REVS, D\[DRAWN\.t\]\); \}/);
  assert.match(st, /D\[DRAWN\.rev\] = revStep\(REVS, D\[DRAWN\.held\], D\[H\] - D\[V\], D\[DRAWN\.t\]\);/);
  assert.ok(st.indexOf('matchFrame(now);\n') < st.indexOf('\n    revs();\n') && st.indexOf('\n    revs();\n') < st.indexOf('view.frame(D); if (ghud) hudFrame();'), 'after the watched car is set, before the picture');
  assert.match(st, /watchI = -1; watchCar = null; revOf = 0;/);
  assert.match(st, /const NUKE_DEMO = DEMO && !MARK_DEMO && PIN_SK === 3, NUKE_FIRST = 180, NUKE_EVERY = 720;/, 'never a run that counts (PIN_SK); U11: every 12 s');
});
