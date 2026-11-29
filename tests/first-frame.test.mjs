// THE OLD REDS (Nov 29) — THE FIRST FRAME: a live strip starts as the still it showed while it waited, and from rest (fx/renderer.js#easedRun + #slotTime,
// fx/kit.js#hand, ui/live-lane.js#laneOpts). What a phone sees is checked by tests/integration/strip-match.mjs (both modes); the pieces, here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hand } from '../js/fx/kit.js';
import { easedRun, EASE_IN } from '../js/fx/renderer.js';
import { STILL_OPTS, STILLS } from '../js/vault/stills.js';
import { laneOpts } from '../js/ui/live-lane.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('the motion starts from rest: no jump at 0, never backwards, full speed after EASE_IN', () => {
  assert.equal(easedRun(0), 0); assert.equal(easedRun(-1), 0);
  let was = 0;
  for (let t = 0.02; t < EASE_IN * 2; t += 0.02) { const x = easedRun(t); assert.ok(x >= was && x <= t, `${t}`); was = x; }
  assert.ok(easedRun(0.5) < 0.1, 'half a second in it has hardly moved');
  assert.ok(Math.abs(easedRun(EASE_IN + 3) - easedRun(EASE_IN + 2) - 1) < 1e-9, 'then the effect\'s own speed');
});

test('a value that stands in the still is the still\'s at the first frame, the live one once in (and outside a surface)', () => {
  assert.equal(hand({ still: true }, 3, 9), 3);
  assert.equal(hand({ go: 0 }, 3, 9), 3); assert.equal(hand({ go: 0.5 }, 3, 9), 6); assert.equal(hand({ go: 1 }, 3, 9), 9); assert.equal(hand({}, 3, 9), 9);
});

test('every list strip runs the stills\' own seed; its row only sets its pace', () => {
  assert.deepEqual(laneOpts({ seed: 4, calm: 1, tint: 'x' }), { seed: STILL_OPTS.seed, calm: 1, tint: 'x', pace: 4 });
  const b = read('scripts/build-card-stills.mjs');
  assert.match(b, /full \? \{ radius: 0, full, seed: 3 \} : OPTS/, 'a strip still is baked with STILL_OPTS');
});

test('THE SOURCE: its code is a snapshot written with its stills — never a live source file that changes under them', () => {
  const s = read('js/fx/dev-source.js');
  assert.doesNotMatch(s, /fetch\('\/js|'\/js\/core/); assert.match(s, /dev-code\.txt/);
  const n = read('assets/vault/dev-code.txt').split('\n').filter(Boolean);
  assert.ok(n.length > 300 && n.every(l => l.length <= 34)); assert.ok(STILLS['card-dev-source'].includes('w'));
});

test('an effect waiting on its own art answers false (the strip keeps its still) — the renderer marks nothing painted', () => {
  for (const f of ['sg-aurora', 'sg-ghost', 'ufo', 'veil', 'neoncamo', 'btc-card', 'dev-source']) assert.match(read(`js/fx/${f}.js`), /return false;/, f);
  assert.match(read('js/fx/renderer.js'), /if \(ok\) painted\(sl\); else if \(first\) sl\.t0 = null;/);
});
