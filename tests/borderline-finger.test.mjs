// BORDERLINE P3 — THE FINGERS (docs/borderline.md "PLAYING AMERICA"): one aims, two pinch, nothing is placed until all are up and a new one comes; zero counts a resting finger; the
// reveals' own lengths. All pure: js/games/borderline/finger.js + stop.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFingers, createBox, LENS, ZOOM, REST, GROW, STAND } from '../js/games/borderline/finger.js';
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
test('THE NORTHEAST\'S BOX: the first touch only opens it, a tap, a hold or a pinch alike; in it one finger aims, resting it zooms, two zoom and it stays; the big map\'s lens goes as the box opens', () => {
  const F = createFingers(); assert.equal(F.down(1, 300, 400, 0, 'box', true), true, 'it opens as the finger comes down'); assert.equal(F.aim, null); assert.equal(F.want(9000), 1, 'no lens'); F.move(1, 200, 300); assert.equal(F.aim, null, 'sliding on means nothing'); assert.equal(F.up(1), false, 'and lifting it places nothing');
  assert.equal(F.down(1, 300, 400, 0, 'box', true), true); assert.equal(F.down(2, 340, 420, 5, 'sheet'), false); assert.equal(F.pinch, null, 'a pinch on it: the same'); F.move(2, 390, 480); assert.equal(F.want(50), 1); assert.equal(F.up(1), false); assert.equal(F.up(2), false);
  assert.equal(F.down(3, 200, 300, 0, 'sheet', true), false); assert.ok(F.aim && !F.aim.main); assert.equal(F.want(REST - 5), 1); assert.equal(F.want(9000), LENS, 'a finger that rests in it: nearer, as on the big map (FIX 2: before, no lens)'); F.move(3, 210, 310); assert.equal(F.up(3), true);
  F.down(1, 200, 300, 0, 'sheet', true); F.down(2, 260, 300, 5, 'sheet'); assert.ok(F.pinch, 'two zoom in it (FIX 2: before, nothing)'); F.move(2, 330, 300); assert.equal(F.up(1) || F.up(2), false); assert.ok(F.open && F.want(9e5) === ZOOM, 'it stays'); assert.deepEqual([F.x, F.y], [230, 300]);
  F.down(4, 200, 300, 0, 'sheet', true); assert.equal(F.want(9e5), ZOOM); assert.equal(F.up(4), true, 'a tap in it places'); F.down(1, 170, 300, 0, 'sheet', true); F.down(2, 290, 300, 5, 'sheet'); F.move(2, 230, 300); F.up(1); F.up(2); assert.ok(!F.open && F.want(9e5) === 1, 'pinched shut'); F.down(1, 200, 300, 0, 'sheet', true); F.down(2, 260, 900, 5, 'map'); assert.equal(F.pinch, null, 'one in it, one beside it: nothing'); F.up(1); F.up(2); F.down(1, 200, 300, 0, 'off', true); assert.equal(F.up(1), false, 'while it moves: nothing');
  assert.equal(F.down(1, 60, 100, 0, 'map', true), false); assert.equal(F.down(2, 300, 400, 5, 'box'), false, 'a second finger on it opens nothing'); assert.equal(F.up(1) || F.up(2), false);
  two(F, 60); spread(F, 130); F.up(1); F.up(2); assert.ok(F.open); assert.equal(F.down(1, 300, 400, 0, 'box', true), true); assert.ok(!F.open && F.want(0) === 1, 'the lens goes as the box opens'); F.up(1);
});
test('A PINCH ON THE NORTHEAST of the big map opens the box (its middle in the little frame), nothing is meant until every finger is up; anywhere else it is the lens; none while the map is zoomed', () => {
  const S = { x: 280, y: 90, w: 100, h: 110 }, go = (x0, x1, y, spot, on = 'map') => { const F = createFingers(); assert.equal(F.down(1, x0, y, 0, 'map', true, spot), false, 'the first finger only aims'); return [F, F.down(2, x1, y, 60, on, false, spot)]; };
  for (const on of ['map', 'side', 'box']) { const [F, opens] = go(300, 360, 150, S, on); assert.equal(opens, true, on); assert.ok(!F.pinch && !F.open && !F.aim && F.want(9e5) === 1); F.move(2, 390, 150); assert.equal(F.want(9e5), 1); assert.equal(F.up(1), false); assert.equal(F.down(3, 300, 150, 90, 'sheet', false, null), false); assert.equal(F.up(3) || F.up(2), false, 'nothing is placed before all are up'); assert.equal(F.down(4, 300, 150, 900, 'sheet', true, null), false); assert.equal(F.up(4), true); }
  { const [F, opens] = go(200, 300, 150, S); assert.equal(opens, false, 'its middle beside the little frame'); assert.ok(F.pinch); } { const [F, opens] = go(300, 360, 150, null); assert.equal(opens, false, 'the map is zoomed (the stage gives no frame): a pinch as ever'); assert.ok(F.pinch); } { const [F, opens] = go(300, 360, 150, S, 'off'); assert.equal(opens, false); assert.equal(F.pinch, null); }
});
test('IT OPENS AND SHUTS in a quarter of a second; a placed state stands 0.4 s, then it goes by itself; lifting one or choosing another name keeps it open; never under a finger', () => {
  const B = createBox(); assert.equal(GROW, 250); assert.equal(STAND, 400); assert.ok(!B.on && !B.ready(1e6) && !B.goes(1e6, false)); assert.ok(B.open(1000)); assert.ok(!B.open(1010), 'once'); assert.ok(!B.ready(1000 + GROW - 1) && B.ready(1000 + GROW)); assert.ok(Math.abs(B.leg(1125) - 0.5) < 1e-9);
  B.did('place', 2000); assert.ok(!B.goes(2000 + STAND - 1, false) && !B.goes(2000 + STAND, true) && B.goes(2000 + STAND, false)); B.did('lift', 2100); assert.ok(!B.goes(9e5, false), 'lifted: it stays'); B.did('swap', 3000); B.stay(); assert.ok(!B.goes(9e5, false), 'another name: it stays'); B.did(null, 3000); assert.ok(!B.goes(9e5, false));
  B.did('place', 4000); assert.ok(B.shut(4400)); assert.ok(!B.on && !B.ready(4401) && B.leg(4650) === 1 && !B.shut(4500) && !B.goes(9e5, false)); B.did('place', 5000); assert.ok(!B.goes(9e5, false), 'a state placed on the big map moves nothing');
  B.open(6000); B.clear(); assert.ok(!B.on && B.leg(6001) === 1, 'a resize, a page that is left: shut, at once'); const C = createBox(true); C.open(10); assert.ok(C.ready(10), 'reduced motion: a cut'); C.shut(20); assert.equal(C.leg(20), 1);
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
test('THE REVEALS: a right one 0.7 s, a miss 2 s, then a beat; the first tap tells all, the next goes on', () => {
  assert.deepEqual({ ...EACH }, { right: 700, miss: 2000, beat: 1500 });
  for (let m = 0; m < 32; m++) {
    const make = () => { const r = run(), bad = others(r); r.states.forEach((s, i) => { choose(r, i, r.at + 9); tapState(r, m >> i & 1 ? bad[i] : s.key, r.at + 9); }); assert.ok(lockIn(r, r.at + 20)); while (r.phase !== 'show') step(r, r.last + 16); return r; }, r = make(), t0 = r.at, all = [0, 1, 2, 3, 4].reduce((t, i) => t + (m >> i & 1 ? EACH.miss : EACH.right), 0);
    assert.equal(toldAt(r, 5), all); assert.equal(longOf(r), all + 1500); for (let i = 1; i < 5; i++) { assert.equal(shownOf(r, t0 + toldAt(r, i) - 1), i); assert.equal(shownOf(r, t0 + toldAt(r, i)), i + 1); } assert.equal(shownOf(r, t0 + all + 900), 5); while (r.phase === 'show') step(r, r.last + 16); assert.equal(r.at - t0, all + 1500);
    const s = make(), t = s.at + 400; assert.equal(skip(s, t), 'all'); assert.equal(shownOf(s, t), 5); assert.equal(s.phase, 'show'); step(s, t + 700); assert.equal(s.phase, 'show', 'they stand there for the beat'); assert.equal(skip(s, t + 701), 'gold');
  }
});
