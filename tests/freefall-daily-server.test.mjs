// FREEFALL DAILY A — G2's PURE halves: api/_lib/freefall-tries.js (THE TRIES' bookkeeping — never fb.js), the points curve (core/daily-points.js
// — its cap from the human-paced bot: p10 104 · median 145 · p90 179 floors over 120 sealed towers → 180), DAILY BEST's row, the score line,
// the ticket (THREE TRIES ALL DAY: the place waits for the 3rd try; a held try = RESUME).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TRIES, triesOf, openOf, usedOf, leftOf, openTry, addLeg, closeTry, bestTry, heldDay, dayScore, triesView, shareOf, roomFree, roomHold } from '../api/_lib/freefall-tries.js';
import { ffScore, ffFloors, LEAD_MS, legEnd, HOLDS, tryRules } from '../js/games/freefall/legs.js';
import { dailyPoints as dailyPointsOn, POINTS, FF_TOP, POINTS_MAX, POINTS_FLOOR } from '../js/core/daily-points.js';
import { BEST_RULES, isBetter } from '../js/core/daily-best.js';
import { META } from '../js/games/metas.js';
import { dailyRow } from '../js/core/daily.js';
import { ticketState } from '../js/daily/today-logic.js';
// (THE RESCORE, Dec 17: these checks pin the OLD curve — still every day's before daily-points.js#RESCORE_DAY; the new one: daily-rescore.test.mjs)
const dailyPoints = (g, s) => dailyPointsOn(g, s, 'd20261215');

const NOW = Date.UTC(2026, 10, 28, 18);

test('THE TRIES: a fresh try (leg 0 at GO = now + the 3 · 2 · 1), one open at a time, 3 a day; a hold\'s new leg AT its tick; the close keeps the judge\'s answer', () => {
  let r = openTry(null, { uid: 'u1', now: NOW, startedAt: NOW });
  // (FREEFALL ENDLESS: a NEW try is written on the deep row — `rs`, server-side; its leg's window = THE CEILING + the grace; a try with no `rs` = classic)
  assert.equal(r.i, 0); assert.equal(r.go, NOW + LEAD_MS); assert.equal(r.z, legEnd(r.go, 0, 'deep')); assert.equal(r.record.t[0].rs, 'deep');
  assert.equal(Math.round((r.z - r.go) / 1000), 30 * 60 + 90, 'a new try’s leg window: THE CEILING (30:00) + the 90 s grace');
  assert.equal(Math.round((legEnd(r.go, 0) - r.go) / 1000), 3 * 60 + 90, 'a classic try’s: the 3:00 cap + the grace');
  assert.deepEqual([tryRules(r.record.t[0]), tryRules({}), tryRules({ rs: 'zz' }), tryRules(null)], ['deep', 'classic', 'classic', 'classic']);
  assert.deepEqual(r.record.t[0].l[0], { u: 'u1', go: NOW + LEAD_MS, z: legEnd(NOW + LEAD_MS, 0, 'deep'), t: 0 });
  let rec = r.record;
  assert.deepEqual(openTry(rec, { uid: 'u1', now: NOW + 1 }), { refused: 'open' }, 'one try open at a time');
  // a hold: leg 1 at tick 555 — only while the legs are still 1 (no other START in between)
  const L = addLeg(rec, 0, { uid: 'u1', now: NOW + 60e3, T: 555, kind: 'hold', n: 1 });
  assert.equal(L.leg, 1); assert.deepEqual(L.record.t[0].l[1], { u: 'u1', go: NOW + 60e3 + LEAD_MS, z: legEnd(NOW + 60e3 + LEAD_MS, 555, 'deep'), t: 555 });
  assert.equal(addLeg(rec, 0, { uid: 'u1', now: NOW, T: 5, kind: 'hold', n: 2 }), null, 'moved on: retried');
  const Rm = addLeg({ ...rec, t: { 0: { ...rec.t[0], room: 1 } } }, 0, { uid: 'u1', now: NOW, T: 9, kind: 'room', n: 1 });
  assert.equal(Rm.record.t[0].l[1].r, 1); assert.equal(Rm.record.t[0].room, undefined, 'the owed free hold is spent');
  rec = L.record;
  rec = closeTry(rec, 0, { f: 40, k: 1200, s: ffScore(40, 1200), w: 'red' }, { now: NOW + 99e3 });
  assert.equal(rec.t[0].why, 'fin'); assert.equal(closeTry(rec, 0, { f: 1 }, { now: NOW }), null, 'closed once');
  assert.equal(openOf(rec), null); assert.equal(usedOf(rec), 1); assert.equal(leftOf(rec), 2);
  for (let i = 1; i < TRIES; i++) { const o = openTry(rec, { uid: 'u1', now: NOW + i }); assert.equal(o.i, i); rec = closeTry(o.record, i, { f: 10 * i, k: 9, s: ffScore(10 * i, 9), w: 'dark' }, { now: NOW + i }); }
  assert.deepEqual(openTry(rec, { uid: 'u1', now: NOW }), { refused: 'no_tries' }, 'a 4th');
  assert.equal(dayScore(rec), ffScore(40, 1200), 'the day = the best try');
  assert.deepEqual(triesView(rec).map(x => x.f), [40, 10, 20]);
  assert.deepEqual(shareOf(rec, { day: 'd20261128', nb: true }), { t: [40, 10, 20], m: [0, 0, 0], b: 0, nb: 1, day: 'd20261128' });
  assert.equal(triesOf({ t: { 3: { e: 1 }, x: {} } }).length, 0, 'only tries 0 … 2');
});

test('THE HOLD on a try: a held try is the day\'s only when EVERY closed try is held — an honest try always wins the day', () => {
  const T = (i, f, hh) => ({ e: 1, f, s: ffScore(f, 100), ...(hh ? { hh: 1 } : {}) });
  assert.equal(heldDay({ t: { 0: T(0, 190, true) } }), true);
  assert.equal(bestTry({ t: { 0: T(0, 190, true), 1: T(1, 30) } }).f, 30, 'the honest (lower) try wins');
  assert.equal(heldDay({ t: { 0: T(0, 190, true), 1: T(1, 30) } }), false);
  assert.equal(bestTry({ t: { 0: T(0, 50, true), 1: T(1, 60, true) } }).f, 60, 'all held: the best held');
});

test('THE ROOM WINS on the open try: a real game start (another counted player) pays ONE free hold; the same start never twice; an older start never; 3 at most', () => {
  const tr = { l: { 0: { u: 'u', go: NOW, z: NOW + 9e6, t: 0 } } }, P = { key: 'R/m1', at: NOW + 5000, others: 1 };
  assert.equal(roomFree(tr, P), '');
  assert.equal(roomFree(tr, { ...P, others: 0 }), 'no_room_game'); assert.equal(roomFree(tr, null), 'no_room_game');
  assert.equal(roomFree({ ...tr, rk: { R_m1: 1 } }, P), 'room_used');
  assert.equal(roomFree(tr, { ...P, at: NOW - 60e3 }), 'room_old');
  const three = { l: { ...tr.l, 1: { u: 'u', go: NOW, z: NOW, t: 1, r: 1 }, 2: { u: 'u', go: NOW, z: NOW, t: 2, r: 1 }, 3: { u: 'u', go: NOW, z: NOW, t: 3, r: 1 } } };
  assert.equal(roomFree(three, P), 'pause_limit');
  const rec = { t: { 0: tr } }, out = roomHold(rec, P);
  assert.equal(out.record.t[0].room, 1); assert.deepEqual(out.resp, { held: 1 });
  assert.deepEqual(roomHold(out.record, P).resp, { held: 1 }, 'owed already: answered again');
  assert.deepEqual(roomHold({ t: {} }, P), { refused: 'not_started' });
});

test('THE POINTS (FLOOR + 90 × (floors / 180)^0.6, 180+ = 100 — the cap = the human-paced bot\'s p90 over 120 sealed towers: p10 104 · median 145 · p90 179)', () => {
  assert.equal(FF_TOP, 180);
  const P = f => dailyPoints('freefall', ffScore(f, 3000));
  assert.equal(P(0), POINTS_FLOOR); assert.equal(P(180), POINTS_MAX); assert.equal(P(200), POINTS_MAX, 'THE BOTTOM = 100');
  assert.equal(P(50), 51); assert.equal(P(100), 73); assert.equal(P(145), 89); assert.equal(P(179), 99);
  for (let f = 1; f <= 200; f++) assert.ok(P(f) >= P(f - 1), `rising at ${f}`);
  assert.equal(dailyPoints('freefall', ffScore(120, 10)), dailyPoints('freefall', ffScore(120, 9000)), 'the tick only ranks');
  assert.ok(POINTS.freefall.high); assert.equal(dailyPoints('freefall', -1), null);
});

test('THE ROWS: DAILY BEST (the most floors — the earlier tick on a tie) · the score line "N FLOORS" · config.js\'s row (three tries all day, 3 holds, ships OFF)', () => {
  assert.equal(BEST_RULES.freefall.better, 'high');
  assert.ok(isBetter('freefall', ffScore(51, 9000), ffScore(50, 1))); assert.ok(isBetter('freefall', ffScore(50, 100), ffScore(50, 200)));
  assert.equal(META.freefall.scoreLine(ffScore(1, 5)), '1 FLOOR'); assert.equal(META.freefall.scoreLine(ffScore(137, 5)), '137 FLOORS');
  assert.equal(ffFloors(ffScore(137, 5)), 137);
  const row = dailyRow('freefall');
  assert.deepEqual([row.on, row.tries, row.allDay, row.holds, row.measure, row.ticket, row.order], [false, 3, true, HOLDS, 'floors', 'freefall', 6]);
});

test('THE TICKET (THREE TRIES ALL DAY): between tries = the last try in FLOORS + TRY AGAIN (the place waits) · a try paused in flight = RESUME · the 3rd try = ADMITTED + the place', () => {
  const d = { ...dailyRow('freefall') }, lineOf = (id, v) => META.freefall.scoreLine(v);
  const t1 = { day: 'd20261128', mine: { freefall: ffScore(88, 9) }, tries: { freefall: { left: 2, used: 1, tries: [{ i: 0, f: 88, w: 'red' }] } }, place: { freefall: { p: 3, n: 40 } } };
  const S1 = ticketState(t1, d, { lineOf });
  assert.equal(S1.st, 'between'); assert.equal(S1.result, 'LAST TRY · 88 FLOORS'); assert.equal(S1.act, 'TRY AGAIN'); assert.equal(S1.under, '2 TRIES LEFT');
  assert.ok(!JSON.stringify(S1).includes('3RD'), 'the place waits');
  const held = { ...t1, tries: { freefall: { left: 1, used: 2, tries: [{ i: 0, f: 88, w: 'red' }, { i: 1, open: 1, hl: 2 }] } } };
  assert.equal(ticketState(held, d, { lineOf }).act, 'RESUME', 'a paused try goes on');
  const done = { ...t1, tries: { freefall: { left: 0, used: 3, tries: [{ i: 0, f: 88 }, { i: 1, f: 30 }, { i: 2, f: 12 }] } } };
  const S3 = ticketState(done, d, { lineOf: (id, v) => META.freefall.scoreLine(v) });
  assert.equal(S3.st, 'done'); assert.equal(S3.result, '88 FLOORS'); assert.match(S3.line.text, /3/, 'the place once ADMITTED');
});

test('the server half stays PURE where the unit job reads it, and api/daily.js names no game', () => {
  const imports = [...readFileSync(new URL('../api/_lib/freefall-tries.js', import.meta.url), 'utf8').matchAll(/^import [^\n]* from '([^']+)';$/gm)].map(m => m[1]);
  assert.deepEqual(imports, ['./start-ask.js', '../../js/games/freefall/legs.js'], 'the pure half imports only the legs + THE START KEY\'s rules (never fb.js)');
  assert.doesNotMatch(readFileSync(new URL('../api/_lib/start-ask.js', import.meta.url), 'utf8'), /^\s*(import|export .* from) /m, '… which import nothing');
  assert.doesNotMatch(readFileSync(new URL('../api/daily.js', import.meta.url), 'utf8'), /freefall/i);
  assert.match(readFileSync(new URL('../api/_lib/dailies.js', import.meta.url), 'utf8'), /freefall: FREEFALL_DAILY/);
});
