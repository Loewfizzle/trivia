// THE OLD REDS (Nov 29) — THE FIRST FRAME: a live strip starts as the still it showed while it waited (THE CARD + TAP FIX, Dec 1: and runs at its own pace from there —
// fx/renderer.js#startAt + #slotTime, fx/kit.js#hand, ui/live-lane.js#laneOpts). What a phone sees is checked by tests/integration/strip-match.mjs (both modes); the pieces, here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { hand } from '../js/fx/kit.js';
import { easedRun, EASE_IN, paceOf, startAt } from '../js/fx/renderer.js';
import { STILL_OPTS, STILLS } from '../js/vault/stills.js';
import { laneOpts } from '../js/ui/live-lane.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('the motion runs at its own pace: up to speed inside 0.3 s, never backwards, then second for second', () => {
  assert.ok(EASE_IN <= 0.3); assert.equal(easedRun(0), 0); assert.equal(easedRun(-1), 0);
  let was = 0;
  for (let t = 0.02; t < 3; t += 0.02) { const x = easedRun(t); assert.ok(x >= was && x <= t, `${t}`); was = x; }
  assert.ok(easedRun(0.5) > 0.34, 'half a second in, it is plainly moving (THE OLD REDS had 0.08 s of motion there)');
  assert.ok(Math.abs(easedRun(EASE_IN + 1) - easedRun(EASE_IN) - 1) < 1e-9, 'the effect\'s own speed');
  for (let s = 0; s < 40; s++) assert.ok(paceOf(s) >= 0.96 && paceOf(s) <= 1.04, 'two of one card: ±4 %');
});

test('NO BLENDING: hand() is the still frame\'s value or the live one, never between (the owner: "fading into other layers")', () => {
  assert.equal(hand({ still: true }, 3, 9), 3); assert.equal(hand({}, 3, 9), 9); assert.equal(hand({ go: 0.5 }, 3, 9), 9);
  for (const f of readdirSync(new URL('../js/fx/', import.meta.url))) assert.doesNotMatch(read(`js/fx/${f}`), /Q\.go\b|\bgoOf\b/, f);
  assert.doesNotMatch(read('js/fx/gift.js'), /smooth\(0, 0\.7, t - s\.giftBorn\)/, 'the gifts\' moving pieces start where the picture has them');
});

test('the baked still IS the first live frame: one moment (startAt), one draw (still: false), one set of options', () => {
  assert.equal(startAt({ startT: 4, stillT: 2 }), 4); assert.equal(startAt({ stillT: 2 }), 2); assert.equal(startAt({}), 3);
  const b = read('scripts/build-card-stills.mjs');
  assert.match(b, /t0 = startAt\(fx\)/); assert.match(b, /fx\.draw\(x, \{[^}]*\}, t0, \{ still: false,/);
  assert.match(b, /full \? \{ radius: 18, full, seed: 3, calm: 0 \} : clear \? OPTS/, 'a full card: mountFull\'s own options; a strip: STILL_OPTS');
  assert.match(read('js/vault/full.js'), /seed: o\.seed \|\| 3, calm: 0, radius: 18, full: true/);
  assert.match(read('js/fx/renderer.js'), /const held = \(sl, still\) => still && !sl\.opts\.full/, 'a slim strip\'s reduced-motion frame = its still');
});

test('a slot\'s first frame waits for all its art (the still stays meanwhile), 4 s at most', () => {
  const r = read('js/fx/renderer.js');
  assert.match(r, /if \(!sl\.ready && !artIn\(S, sl, still, Q\)\)/); assert.match(r, /const ART_WAIT = 4000/);
  assert.equal((read('js/fx/sg-kit.js').match(/art\.waiting\+\+/g) || []).length, 3);
});

test('every list strip runs the stills\' own seed; its row only sets its pace', () => {
  assert.deepEqual(laneOpts({ seed: 4, calm: 1, tint: 'x' }), { seed: STILL_OPTS.seed, calm: 1, tint: 'x', pace: 4 });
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
