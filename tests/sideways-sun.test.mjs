// SIDEWAYS U7 — THE SUN's number (stage.js#sunNow → DRAWN.sun, fx.js#sunStep, cornersOf — docs/sideways.md): the ROAD corners cleared, never the score's (that holds the
// gems), eased the same at every frame rate; a run that starts further up has the skipped stages' corners behind it. The picture: the look's own tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sunStep, cornersOf } from '../js/games/sideways/fx.js';
import { STAGES } from '../js/games/sideways/tuning.js';
import { tuneOf } from '../js/games/sideways/engine.js';
import { DISTRICTS, ZONE_CORNERS } from '../js/games/sideways/districts.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m}: ${a} against ${b}`);
const st = readFileSync(new URL('../js/games/sideways/stage.js', import.meta.url), 'utf8');

test('THE GLIDE: smooth off the mark, there in 1 to 1.5 s, never past it, never back; 30, 60 and 120 frames a second say the same; corners close together too', () => {
  const at = [30, 60, 120].map(fps => { const S = new Float64Array(4), o = []; S[3] = 1 / fps; for (let i = 0; i < 4 * fps; i++) { S[2] = i < fps ? 1 : i < 1.4 * fps ? 2 : 3; const was = S[0]; sunStep(S); assert.ok(S[0] >= was - 1e-12 && S[0] <= S[2] + 1e-9, 'one way, never past'); o.push(S[0]); } return t => o[Math.round(t * fps) - 1]; });
  for (const t of [0.2, 0.5, 1, 1.2, 1.4, 2, 3, 4]) { near(at[0](t), at[2](t), 1e-9, `30 against 120 at ${t}`); near(at[1](t), at[2](t), 1e-9, `60 against 120 at ${t}`); }
  assert.ok(at[1](1 / 60) < 0.005, 'no jolt'); near(at[1](0.5), 0.66, 0.05, 'half a second'); assert.ok(at[1](1) > 0.93); near(at[1](2.9), 3, 0.02, 'there');
});

test('A RUN THAT STARTS FURTHER UP: the corners of the skipped stages, the zones\' own; past the table = its last row', () => {
  assert.deepEqual(DISTRICTS.map(d => cornersOf(STAGES, d.from)), Array.from(ZONE_CORNERS)); assert.equal(cornersOf(STAGES, 0), 0); assert.equal(cornersOf(STAGES, 1), 7);
  assert.equal(cornersOf(STAGES, STAGES.length + 2), cornersOf(STAGES, STAGES.length) + 2 * STAGES.at(-1)[0]); assert.equal(tuneOf({ from: 4 }).stages, STAGES);
});

test('THE STAGE (as source): the road corners, never the score\'s; set at once at a new run, a watched car, a run picked up; `?sun=` and the pinned stage hold it, never in a run that counts; the share picture its own', () => {
  assert.match(st, /const at = SUN0 \+ \(watchI >= 0 \? RIVALS\[watchI\]\.G\.watch\.rk : K\.rk\);/);
  assert.ok(!/DRAWN\.sun\][^;]*corners/.test(st), 'never `corners`');
  assert.match(st, /const SUN_Q = !CLOCKED \? int\('sun', -1\) : -1, SUN0 = cornersOf\(T\.stages, pinStage >= 0 \? pinStage : T\.from\), SUN_HOLD = SUN_Q >= 0 && SUN_Q <= 16 \? SUN_Q : pinStage >= 0 \? SUN0 : -1;/);
  assert.match(st, /if \(sunOf !== watchI \+ 2\) \{ sunOf = watchI \+ 2; SUN\[0\] = at; SUN\[1\] = 0; \} else sunStep\(SUN\);/);
  assert.match(st, /watchCar = null; revOf = 0; sunOf = 0;/); assert.match(st, /CK\[2\] = K\.t; CK\[6\]\+\+; sunOf = 0;/, 'the daily\'s and a match\'s rejoin');
  assert.match(st, /jumpD\(D, K, R\.course, 0\); sunNow\(\);/, 'the title');
  assert.ok(st.indexOf('matchFrame(now);\n') < st.indexOf('\n    sunNow();\n') && st.indexOf('\n    sunNow();\n') < st.indexOf('view.frame(D); if (ghud) hudFrame();'), 'after the watched car is set, before the picture');
  assert.match(st, /Dz\[DRAWN\.sun\] = SUN_HOLD >= 0 \? SUN_HOLD : SUN0 \+ C2\.rk;/);
});
