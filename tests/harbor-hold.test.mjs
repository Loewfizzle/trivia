// THE HELD VIEW ON A SLOW PHONE (the owner, Dec 21 2026 — docs/harbor/decisions.md; docs/harbor.md "THE HELD PICTURE'S SAFETY"): a camera change's held
// picture waits past HOLD_MAX (4 s on screen) only while the new view is still being MADE and moving, never past HOLD_SLOW (8 s on screen).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHoldWatch, HOLD_MAX, HOLD_SLOW, HOLD_STALL } from '../js/screens/harbor/bake.js';

/** a hold played on a fixed clock, a look every 16 ms: `at(t)` → { ready, work, steps } → the ms it let go */
function play(at, { restart = -1, until = 20000 } = {}) {
  let t = 0;
  const W = createHoldWatch(); W.start(() => t);
  for (; t < until; t += 16) {
    if (restart >= 0 && t >= restart) { restart = -1; const t1 = t; W.again(() => t - t1); }
    const s = at(t);
    if (!W.waits(s.ready, () => s.work, s.steps)) return t;
  }
  return Infinity;
}
const near = (ms, want) => assert.ok(Math.abs(ms - want) <= 32, `${ms} ms, want ~${want}`);

test('the numbers: 4 s as before · 8 s at the very most', () => { assert.equal(HOLD_MAX, 4000); assert.equal(HOLD_SLOW, 8000); assert.ok(HOLD_STALL >= 1000 && HOLD_STALL <= 2000); });
test('ready sooner lets go that very look — as before', () => { for (const r of [0, 400, 1700, 3990]) near(play(t => ({ ready: t >= r, work: t < r, steps: t })), r); });
test('a slow bake (5.3 s) still moving is waited for, and lets go the look it is ready', () => near(play(t => ({ ready: t >= 5300, work: t < 5300, steps: Math.floor(t / 250) })), 5300));
test('never past 8 s on screen, whatever happens (a bake that never ends)', () => near(play(t => ({ ready: false, work: true, steps: t })), HOLD_SLOW));
test('a STALLED bake: work left, no step done — let go at 4 s; one that stalls at 5 s — HOLD_STALL later', () => {
  near(play(() => ({ ready: false, work: true, steps: 7 })), HOLD_MAX);
  near(play(t => ({ ready: false, work: true, steps: Math.min(t, 5000) })), 5000 + HOLD_STALL);
});
test('no bake left (a FAILED one, or only another gate still shut) → 4 s, as before', () => near(play(t => ({ ready: false, work: false, steps: t })), HOLD_MAX));
test('a second change inside a hold starts its 4 s again (as before) — never the 8 s', () => {
  near(play(() => ({ ready: false, work: false, steps: 0 }), { restart: 2000 }), 6000);
  near(play(() => ({ ready: false, work: false, steps: 0 }), { restart: 3500 }), 7500);
  near(play(t => ({ ready: false, work: true, steps: t }), { restart: 3900 }), HOLD_SLOW);
});
test('hidden time is not counted (the clock given is ui/onscreen.js\'s)', () => {
  let on = 0; const W = createHoldWatch(); W.start(() => on);
  for (let i = 0; i < 5000; i++) assert.ok(W.waits(false, () => true, 1));   // (the on-screen clock stands still)
  on = 8000; assert.ok(!W.waits(false, () => true, 2));
});
test('the city: one watch, on the on-screen clock, asked after both bakes pumped', () => {
  const s = readFileSync(new URL('../js/screens/harbor/scene.js', import.meta.url), 'utf8');
  assert.ok(s.includes('const holdWatch = createHoldWatch();') && s.includes('holdWatch.start(holdUp)') && s.includes('holdWatch.again(holdUp)') && (s.match(/holdUp = onScreenSince\(\)/g) || []).length === 2);
  assert.match(s, /making = \(\) => baker\.pending \|\| litBaker\.pending \|\| wantBake \|\| \(!!L && lightKey\(\) !== litBaker\.key\);/);
  assert.match(s, /if \(shownAt < 0 \? held < REVEAL_MAX \+ 4500 : holdWatch\.waits\(ready, making, baker\.left \+ litBaker\.left \+ \(baker\.bakes \+ litBaker\.bakes\) \* 1e5\)\) return;/, 'before the reveal: as it was');
  assert.ok(s.indexOf('litBaker.pump(') < s.indexOf('holdTick(now);'));
  assert.ok(!/HOLD_MAX = /.test(s), 'the numbers live in bake.js');
});
