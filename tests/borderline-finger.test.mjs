// BORDERLINE P3 — THE FINGERS (docs/borderline.md "PLAYING AMERICA"): one aims, two pinch, nothing is placed until all are up and a new one comes; zero counts a resting finger; the
// reveals' own lengths. All pure: js/games/borderline/finger.js + stop.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFingers, LENS, ZOOM, REST } from '../js/games/borderline/finger.js';
import { STATES } from '../js/games/borderline/states.js';
import { deal } from '../js/games/borderline/questions.js';
import { createRun, step, start, tapState, choose, lockIn, skip, shownOf, toldAt, longOf, leftOf, FIND, EACH, LONG } from '../js/games/borderline/stop.js';

/** two fingers `d` apart round (200, 250) */
const two = (F, d, t = 0) => { F.down(1, 200 - d / 2, 250, t, 'map', true); F.down(2, 200 + d / 2, 250, t + 10); }, spread = (F, d) => { F.move(1, 200 - d / 2, 250); F.move(2, 200 + d / 2, 250); };
test('ONE FINGER aims at once, the lens comes while it rests (1.8x), lifting it means what it aimed at; one the phone took away means nothing', () => {
  const F = createFingers(); F.down(1, 100, 200, 1000, 'map', true); assert.ok(F.aim && F.aim.main); assert.equal(F.want(1000 + REST - 5), 1); assert.equal(F.want(1000 + REST + 5), LENS); assert.equal(LENS, 1.8); F.move(1, 120, 210); assert.deepEqual([F.aim.x, F.aim.y], [120, 210]); assert.equal(F.up(1), true); assert.equal(F.want(5000), 1);
  F.down(1, 100, 200, 0, 'map', true); assert.equal(F.up(1, false), false); assert.equal(F.count(), 0); F.down(1, 100, 700, 0, 'side', true); assert.equal(F.want(9000), 1, 'no lens over the Northeast\'s box'); assert.equal(F.up(1), true); F.down(1, 9, 9, 0, 'off', true); assert.equal(F.aim, null); assert.equal(F.up(1), false);
});
test('A SECOND FINGER cancels the first one\'s aim; either one may lift first, nothing is placed; only a new tap, once all are up, places', () => {
  for (const order of [[1, 2], [2, 1]]) for (const ok of [true, false]) { const F = createFingers(); F.down(1, 100, 200, 0, 'map', true); F.down(2, 180, 220, 400); assert.equal(F.aim, null); assert.equal(F.up(order[0], ok), false); assert.equal(F.aim, null, 'the one that stays does not take over'); F.move(order[1], 130, 240); assert.equal(F.aim, null); assert.equal(F.up(order[1], ok), false); F.down(3, 90, 200, 900, 'map', true); assert.equal(F.up(3), true); }
  // (one lifts, another comes, the first never left: still nothing)
  const F = createFingers(); F.down(1, 100, 200, 0, 'map', true); F.down(2, 180, 220, 5); F.up(2); F.down(3, 150, 150, 9); assert.equal(F.up(3), false); assert.equal(F.up(1), false); F.down(4, 150, 150, 20, 'map', true); assert.equal(F.up(4), true);
  // (a second finger on a button cancels too; a third ends a pinch)
  F.down(1, 100, 200, 0, 'map', true); F.down(2, 60, 800, 5, 'off'); assert.equal(F.aim, null); assert.equal(F.pinch, null); assert.equal(F.up(1), false); F.up(2); two(F, 60); F.down(9, 10, 10, 30); assert.equal(F.pinch, null); assert.equal(F.up(1) || F.up(2) || F.up(9), false);
});
test('THE PINCH opens the lens round the middle of the fingers, twice as near, and it stays; a tap places; pinching in shuts it; no half way, no wandering', () => {
  const F = createFingers(); two(F, 60); assert.equal(F.want(0), 1); spread(F, 90); assert.ok(Math.abs(F.want(0) - 1.5) < 1e-9, 'it follows the fingers'); spread(F, 400); assert.equal(F.want(0), ZOOM); assert.equal(ZOOM, 2); assert.deepEqual([F.x, F.y], [200, 250]); F.up(1); assert.ok(F.open); F.up(2); assert.equal(F.want(9e5), ZOOM, 'it stays');
  F.down(5, 300, 300, 0, 'map', true); assert.ok(F.aim); assert.equal(F.want(5000), ZOOM, 'never nearer than that'); assert.equal(F.up(5), true); F.shut(); assert.equal(F.want(0), 1);
  two(F, 60); spread(F, 130); F.up(2); F.up(1); F.down(1, 60, 100, 0, 'map', true); F.down(2, 160, 100, 1); assert.deepEqual([F.x, F.y], [200, 250], 'a second pinch does not move it'); F.move(2, 110, 100); assert.ok(F.want(0) < 1.1); F.up(1); assert.ok(!F.open); assert.equal(F.want(0), 1); F.up(2);
  two(F, 60); spread(F, 66); F.up(1); F.up(2); assert.ok(!F.open, 'two fingers that did not spread open nothing'); two(F, 60); spread(F, 90); F.up(1, false); F.up(2, false); assert.ok(F.open, 'the phone took them: what they had opened stays');
  const C = createFingers(); two(C, 60); spread(C, 64); assert.equal(C.want(0, true), 1); spread(C, 80); assert.equal(C.want(0, true), ZOOM, 'reduced motion: it jumps');
  const H = createFingers(); H.down(1, 200, 250, 0, 'map', true); H.near = LENS; H.down(2, 260, 250, 900); assert.equal(H.want(900), LENS, 'from a resting finger: it goes on from there'); H.up(2); H.up(1); assert.ok(!H.open); H.near = LENS; two(H, 60); spread(H, 80); H.up(1); assert.ok(H.open); H.up(2);
});
test('THE FIRST FINGER of a new touch forgets whatever was left over (a lift that never came)', () => { const F = createFingers(); F.down(1, 1, 1, 0, 'map', true); F.down(2, 9, 9, 0); F.down(7, 50, 50, 99, 'map', true); assert.equal(F.count(), 1); assert.equal(F.up(7), true); });

const run = () => { const r = createRun(deal('t', { part: 'america' }), 0); start(r, 0); while (r.phase !== 'find') step(r, r.last + 16); return r; }, others = r => STATES.map(s => s.key).filter(k => !r.states.some(q => q.key === k));
test('THE NAMES stand there about a second before the clock starts; one clock of 45 s; a tap before it starts is nothing', () => {
  const r = createRun(deal('t', { part: 'america' }), 0); start(r, 0); while (r.phase !== 'fask') step(r, r.last + 16); const t0 = r.at; assert.equal(tapState(r, r.states[0].key, t0 + 500), null); assert.equal(leftOf(r, t0 + 900), FIND); while (r.phase !== 'find') step(r, r.last + 16); assert.equal(r.at - t0, LONG.fask); assert.ok(LONG.fask >= 1000 && LONG.fask <= 1300); assert.equal(FIND, 45000);
});
test('AT ZERO a finger that rests on a state counts as placing it — never as lifting one off, never after the page was away', () => {
  const end = (r, key, away = false) => { if (away) step(r, r.at + FIND + 9000, null, key); else while (r.phase === 'find') step(r, r.last + 16, null, key); return r.find.put; };
  let r = run(), k = r.states.map(s => s.key), t = r.at + 50; assert.deepEqual(end(r, k[0]), [k[0], null, null, null, null]); assert.ok(r.find.late); assert.equal(r.smarks[0][0], true); assert.equal(r.find.used, FIND);
  r = run(); t = r.at + 50; tapState(r, k[1], t); assert.deepEqual(end(r, k[1]).slice(0, 2), [k[1], null], 'resting on a placed one: it stays'); r = run(); t = r.at + 50; tapState(r, k[1], t); tapState(r, k[2], t); choose(r, 0, t); assert.deepEqual(end(r, k[2]).slice(0, 2), [k[2], k[1]], 'a chosen name: the two change places');
  r = run(); r.states.forEach((s, i) => { choose(r, i, r.at + 9); tapState(r, s.key, r.at + 9); }); assert.deepEqual(end(r, others(r)[0]), k, 'all five stand: a sixth place means nothing'); assert.deepEqual(end(run(), k[0], true), [null, null, null, null, null]);
});
test('THE REVEALS: a right one 0.7 s, a miss 1.5 s, then a beat; the first tap tells all, the next goes on', () => {
  assert.deepEqual({ ...EACH }, { right: 700, miss: 1500, beat: 1500 });
  for (let m = 0; m < 32; m++) {
    const make = () => { const r = run(), bad = others(r); r.states.forEach((s, i) => { choose(r, i, r.at + 9); tapState(r, m >> i & 1 ? bad[i] : s.key, r.at + 9); }); assert.ok(lockIn(r, r.at + 20)); while (r.phase !== 'show') step(r, r.last + 16); return r; }, r = make(), t0 = r.at, all = [0, 1, 2, 3, 4].reduce((t, i) => t + (m >> i & 1 ? 1500 : 700), 0);
    assert.equal(toldAt(r, 5), all); assert.equal(longOf(r), all + 1500); for (let i = 1; i < 5; i++) { assert.equal(shownOf(r, t0 + toldAt(r, i) - 1), i); assert.equal(shownOf(r, t0 + toldAt(r, i)), i + 1); } assert.equal(shownOf(r, t0 + all + 900), 5); while (r.phase === 'show') step(r, r.last + 16); assert.equal(r.at - t0, all + 1500);
    const s = make(), t = s.at + 400; assert.equal(skip(s, t), 'all'); assert.equal(shownOf(s, t), 5); assert.equal(s.phase, 'show'); step(s, t + 700); assert.equal(s.phase, 'show', 'they stand there for the beat'); assert.equal(skip(s, t + 701), 'gold');
  }
});
