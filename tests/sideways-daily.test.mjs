// THE SIDEWAYS DAILY A — THE TRIES, THE HELD TRY, THE JUDGE, THE SCORE (docs/sideways.md "THE DAILY"). PURE: js/games/sideways/daily.js (the
// phone + the server) and api/_lib/sideways-tries.js (the record — no fb.js: THE UNIT JOB INSTALLS NOTHING). The database half
// (api/_lib/sideways-daily.js) is tested on the emulators: tests/integration/daily-sideways.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, resetRun, tick, resultOf, logOf, tuneOf } from '../js/games/sideways/engine.js';
import { createBot } from '../js/games/sideways/bot.js';
import { TICK_HZ } from '../js/games/sideways/tuning.js';
import { packRange, finalCount, START_LEAD_MS, RESUME_LEAD_MS, CLOCK, RULES } from '../js/games/sideways/proof.js';
import { TRIES, HOLDS, ROOM_HOLDS, GO_LEAD_MS, swScore, swCorners, swPerfects, judgeTry, resumeOf, holdsOf, holdsLeft, nextHoldKind, tryLive, legT0, zOf, HOLD_BACK_MS, FRESH_MAX } from '../js/games/sideways/daily.js';
import { MAX_AGAIN } from '../api/_lib/start-ask.js';
import { openTry, reopenTry, addStamp, closeTry, bestTry, dayScore, heldDay, triesView, shareOf, roomHold, roomFree, openOf, leftOf } from '../api/_lib/sideways-tries.js';
import { MEASURE } from '../js/core/weekly.js';
import { BEST_RULES, isBetter } from '../js/core/daily-best.js';
import { dailyRun } from '../js/core/match-report.js';

const MS = 1000 / TICK_HZ, T = tuneOf({}), NOW = 1_800_000_000_000, SEED = 'd1k2j3h4';
function botRun(skill, seed, cap = 60 * 60 * TICK_HZ) {
  const R = createRun(); resetRun(R, seed, T);
  const b = createBot(skill, 7);
  while (R.car.st === 0 && R.car.t < cap) tick(R, b.held(R));
  return { log: logOf(R), res: resultOf(R) };
}
/** a run's events (+ its holds) → the node's chunks ON THE CLOCK — tick 0 at go + START_LEAD_MS, each leg from its stamp + RESUME_LEAD_MS; `upTo`
 *  = only the events before this index (what landed); `late` = the LAST chunk lands this much later than its clock */
function chunksOf(log, holds, { go, stamps = [], every = 6, lag = 120, upTo = Infinity, late = 0 }) {
  const R = { n: log.length, log: Int32Array.from(log) }, N = Math.min(upTo, finalCount(R, holds)), c = {};
  const all = []; { let a = 0, b = 0; while (a < log.length || b < holds.length) { const hd = b < holds.length && (a >= log.length || holds[b] < (log[a] >> 2)); all.push(hd ? { h: 1, t: holds[b++] } : { t: log[a++] >> 2 }); } }
  let ev = 0, i = 0, seg = 0, base = go + START_LEAD_MS, segT = 0;
  while (ev < N) {
    let to = Math.min(N, ev + every);
    for (let k = ev; k < to; k++) if (all[k].h) { to = k + 1; break; }
    const last = all[to - 1];
    c[i++] = { s: packRange(R, holds, ev, to), at: Math.round(base + (last.t - segT) * MS + lag + (to === N ? late : 0)) };
    if (last.h) { segT = last.t; if (seg < stamps.length) base = stamps[seg] + RESUME_LEAD_MS; seg++; }
    ev = to;
  }
  return c;
}
const great = botRun('great', SEED);

test('THE SCORE: corners first, then PERFECT — one number (better: high); the weekly measure + DAILY BEST + the board credit read the corners', () => {
  assert.ok(swScore(120, 3) > swScore(119, 90), 'a corner beats any number of PERFECT');
  assert.ok(swScore(120, 31) > swScore(120, 30), 'equal corners: more PERFECT');
  assert.equal(swCorners(swScore(142, 31)), 142); assert.equal(swPerfects(swScore(142, 31)), 31);
  assert.equal(swScore(0, 0), 0); assert.equal(swScore(5, 1e6), 5 * 1e4 + 9999, 'PERFECT clamped inside its span');
  assert.equal(MEASURE.sideways(swScore(77, 12)), 77);
  assert.equal(BEST_RULES.sideways.better, 'high'); assert.ok(isBetter('sideways', swScore(50, 2), swScore(49, 40)));
  assert.deepEqual(dailyRun('sideways', { c: 88, p: 20 }), { b: 'sideways-v13', v: 88, a: 88, ft: '' }, 'a counted try = a proven run on sideways-v13');
  assert.equal(dailyRun('sideways', { c: 700, p: 1, hh: 1 }), null, 'a HELD try: nothing on the board until its RELEASE');
  assert.equal(dailyRun('sideways', { c: 0, bad: 'chunks' }), null);
});

test('THE TRIES: three a day — a 4th refused, one open at a time; a fresh try\'s GO = START + 2.4 s (tick 0 three seconds on), its window to THE CEILING', () => {
  let rec = null;
  for (let i = 0; i < TRIES; i++) {
    const o = openTry(rec, { uid: 'u1', now: NOW + i * 1000, startedAt: NOW });
    assert.equal(o.i, i); assert.equal(o.go, NOW + i * 1000 + GO_LEAD_MS); assert.equal(o.record.t[i].rs, RULES);
    assert.equal(o.z, zOf(o.go + START_LEAD_MS, 0));
    assert.deepEqual(openTry(o.record, { uid: 'u1', now: NOW }), { refused: 'open' }, 'one open try at a time');
    rec = closeTry(o.record, i, { c: 10 * (i + 1), p: i, s: swScore(10 * (i + 1), i) }, { now: NOW + 5e4 });
  }
  assert.deepEqual(openTry(rec, { uid: 'u1', now: NOW }), { refused: 'no_tries' });
  assert.equal(leftOf(rec), 0);
  assert.equal(dayScore(rec), swScore(30, 2), 'THE DAY = the best try');
  assert.equal(TRIES, 3); assert.equal(HOLDS, 3); assert.equal(ROOM_HOLDS, 3);
  // the phone's view: no seed, no path, never a move
  const v = triesView(rec);
  assert.deepEqual(v.map(x => x.c), [10, 20, 30]);
  assert.ok(!JSON.stringify(v).includes(SEED) && !/seed|go|path/.test(JSON.stringify(v)));
});

test('THE HELD TRY = EXACT RESUME: a run held twice, each way back the SERVER\'s stamp — the judge scores the drive exactly; the record\'s GO + stamps are the truth, never the node\'s', () => {
  const { log, res } = great;
  assert.ok(res.outTick > 1500, 'the great bot drives past 25 s');
  const go = NOW, h1 = 500, h2 = 1200, s1 = go + START_LEAD_MS + h1 * MS + 40_000, s2 = s1 + RESUME_LEAD_MS + (h2 - h1) * MS + 90_000;
  const tr = { u: 'u1', go, z: zOf(go + START_LEAD_MS), rs: RULES, h: { 0: s1, 1: s2 } };
  const node = { go: go - 99_999, h: { 0: 1, 1: 2 }, c: chunksOf(log, [h1, h2], { go, stamps: [s1, s2] }) };   // (the node's own go / h: never read)
  const { r, v } = judgeTry({ seed: SEED, tr, node });
  assert.ok(v.ok, v.why); assert.ok(!r.cut && !r.bad);
  assert.equal(r.c, res.corners, 'two pauses change nothing of the drive'); assert.equal(r.p, res.perfects); assert.equal(r.s, swScore(res.corners, res.perfects)); assert.equal(r.hn, 2, 'the holds judged (`hn` — never the stamps\' `h`)');
  // no way back stamped for the 2nd hold = CUT there
  const cut = judgeTry({ seed: SEED, tr: { ...tr, h: { 0: s1 } }, node }).r;
  assert.ok(cut.cut && cut.c <= res.corners);
  // another seed = another road: the same log scores differently (the course is the day's)
  assert.notEqual(judgeTry({ seed: 'dzzzz', tr, node }).r.s, r.s);
  // SIDEWAYS DAILY B — the CLOSED try keeps its ways back: the judge's hold count is `hn` (DAILY A wrote `h` — the stamps' own key: the merge
  // overwrote them, so THE RECOUNT's re-judge of a closed held try lost its stamps and CUT it) · `ce` = the cops escaped (the end card + the share)
  const rec = closeTry({ st: go, n: 1, t: { 0: tr } }, 0, r, { now: s2 + 9e4 });
  assert.deepEqual(rec.t[0].h, tr.h, 'the stamps survive the close');
  const again = judgeTry({ seed: SEED, tr: rec.t[0], node }).r;
  assert.equal(again.s, r.s, 'a closed try re-judged (THE RECOUNT) = the same score'); assert.ok(!again.cut);
  assert.equal(r.ce, res.escapes, 'the cops escaped = the engine\'s own count'); assert.equal(triesView(rec)[0].ce, r.ce); assert.deepEqual(shareOf(rec).e, [r.ce, null, null]);
});

test('U1 — A TRY OF WHICH NOTHING REACHED THE SERVER starts over three times once its tick 0 has passed, then it is closed; before tick 0 it is always free', () => {
  const o = openTry(null, { uid: 'u1', now: NOW, startedAt: NOW, day: 'd20261229' });
  let rec = o.record, go = o.go;
  const ask = (now, again = false) => resumeOf({ seed: SEED, tr: rec.t[0], node: { go, z: rec.t[0].z }, now, again });
  // hidden in its 3 · 2 · 1, ten times over: nothing can have been driven
  for (let i = 0; i < 10; i++) { const now = go + START_LEAD_MS - 1; assert.equal(ask(now).kind, 'fresh'); const re = reopenTry(rec, 0, { now, go0: go }); rec = re.record; go = re.go; assert.equal(rec.t[0].kr, undefined); }
  // its opening may have been driven with the line held back
  for (let i = 1; i <= FRESH_MAX; i++) { const now = go + START_LEAD_MS + 20000; assert.equal(ask(now).kind, 'fresh', `restart ${i}`); const re = reopenTry(rec, 0, { now, go0: go }); rec = re.record; go = re.go; assert.equal(rec.t[0].kr, i); }
  assert.deepEqual(ask(go + START_LEAD_MS + 20000), { end: 'hold' }, 'the fourth: the try is closed as it stands');
  assert.equal(ask(go + START_LEAD_MS - 1).kind, 'fresh', 'still free before tick 0'); assert.equal(FRESH_MAX, MAX_AGAIN);
});

test('MAY THE TRY GO ON? (START on a try in flight) — fresh · a counted hold · an empty leg · no hold reached the server · a late hold chunk · no hold left · THE ROOM WINS · too long · the phone\'s own end', () => {
  const { log } = great, go = NOW, h1 = 500, base = { u: 'u1', go, z: zOf(go + START_LEAD_MS), rs: RULES };
  const before = log.filter(e => (e >> 2) <= h1), at = go + START_LEAD_MS + h1 * MS + 3000;
  // nothing landed at all → the try starts over at tick 0
  assert.deepEqual(resumeOf({ seed: SEED, tr: base, node: { go, z: base.z }, now: at }), { ok: 1, kind: 'fresh', T: 0, ev: [], holds: [], spend: null });
  // the log ENDS in a hold that landed on time → a new way back, the run so far for the phone to adopt
  const held = { go, c: chunksOf(before, [h1], { go }) };
  const R = resumeOf({ seed: SEED, tr: base, node: held, now: at });
  assert.equal(R.ok, 1); assert.equal(R.kind, 'stamp'); assert.equal(R.T, h1); assert.equal(R.spend, 'hold');
  assert.deepEqual(R.ev, before); assert.deepEqual(R.holds, [h1]);
  // its chunk landed LATE (past THE PAUSE GAP) → the try ENDS (the hold did not count)
  assert.deepEqual(resumeOf({ seed: SEED, tr: base, node: { go, c: chunksOf(before, [h1], { go, late: CLOCK.grant * MS + 900 }) }, now: at + 5000 }), { end: 'hold' });
  // moves and NO hold after them (hidden, no pause reached the server) → the try ENDS
  assert.deepEqual(resumeOf({ seed: SEED, tr: base, node: { go, c: chunksOf(before, [], { go }) }, now: at }), { end: 'hold' });
  // the leg after a way back EMPTY (hidden in its 3 · 2 · 1) → that way back stamped again, a hold spent
  const s1 = at + 500, tr1 = { ...base, h: { 0: s1 } };
  const E = resumeOf({ seed: SEED, tr: tr1, node: held, now: s1 + 1500 });
  assert.equal(E.kind, 'restamp'); assert.equal(E.T, h1);
  const rec = { t: { 0: tr1 } }, st = addStamp(rec, 0, { now: s1 + 1500, T: h1, kind: 'restamp', spend: 'hold', n: 1 });
  assert.equal(st.record.t[0].h[0], s1 + 1500); assert.equal(st.record.t[0].eh, 1); assert.deepEqual(holdsOf(st.record.t[0]), { h: 2, r: 0 }, 'the empty leg spent a hold');
  // three holds used → a 4th can't be taken (the try ENDS) — unless THE ROOM WINS owes a free one
  const three = { ...base, h: { 0: s1, 1: s1 + 10, 2: s1 + 20 } };
  assert.equal(holdsLeft(three), 0); assert.equal(nextHoldKind(three), null);
  assert.equal(nextHoldKind({ ...three, room: 1 }), 'room');
  // a pause past HOLD_MAX_MS → over (the judge would cut its way back)
  assert.deepEqual(resumeOf({ seed: SEED, tr: base, node: held, now: at + HOLD_BACK_MS + 5000 }), { end: 'long' });
  // the phone ended it itself (its `e`, never the server's `x`) → fin
  assert.deepEqual(resumeOf({ seed: SEED, tr: base, node: { ...held, e: at }, now: at }), { end: 'fin' });
  // a log that does not read → bad
  assert.deepEqual(resumeOf({ seed: SEED, tr: base, node: { go, c: { 0: { s: 'zz', at } } }, now: at }), { end: 'bad' });
  // the car already OUT before the hold → over
  const { log: short, res: sr } = botRun('first', SEED);
  const out = sr.outTick, late = { go, c: chunksOf(short, [out + 30], { go }) };
  assert.deepEqual(resumeOf({ seed: SEED, tr: base, node: late, now: go + START_LEAD_MS + (out + 30) * MS + 1000 }), { end: 'over' });
});

test('THE RECORD: a stamp (player / room), a fresh restart, a close, the best try (a HELD try only when every try is held), THE ROOM WINS\' free hold', () => {
  const o = openTry(null, { uid: 'u1', now: NOW, startedAt: NOW });
  // a try that played nothing starts over — a new GO, nothing spent; a moved-on GO is refused
  const re = reopenTry(o.record, 0, { now: NOW + 9000, go0: o.go });
  assert.equal(re.go, NOW + 9000 + GO_LEAD_MS); assert.equal(reopenTry(o.record, 0, { now: NOW, go0: 1 }), null);
  const tr0 = re.record.t[0];
  assert.equal(legT0(tr0), re.go + START_LEAD_MS);
  // a way back: tick 0 of the next leg = the stamp + RESUME_LEAD_MS; the window moves with it
  const s = addStamp(re.record, 0, { now: NOW + 60_000, T: 900, kind: 'stamp', spend: 'hold', n: 0 });
  assert.equal(s.k, 0); assert.equal(legT0(s.record.t[0]), NOW + 60_000 + RESUME_LEAD_MS); assert.equal(s.record.t[0].z, zOf(NOW + 60_000 + RESUME_LEAD_MS, 900));
  assert.equal(addStamp(re.record, 0, { now: NOW, T: 900, kind: 'stamp', spend: 'hold', n: 1 }), null, 'another START in between: moved on');
  // THE ROOM WINS: a real room game owes a FREE hold — once a start, three a try; the stamp it pays is marked
  const P = { key: 'ROOM_m1', at: NOW + 70_000, others: 1 };
  const rh = roomHold(s.record, P);
  assert.deepEqual(rh.resp, { held: 1 }); const tr = openOf(rh.record);
  assert.equal(tr.room, 1); assert.equal(nextHoldKind(tr), 'room');
  assert.equal(roomFree(tr, P), 'room_used'); assert.equal(roomFree(tr, { key: 'x', at: NOW, others: 0 }), 'no_room_game');
  const s2 = addStamp(rh.record, 0, { now: NOW + 80_000, T: 1400, kind: 'stamp', spend: 'room', n: 1 });
  assert.equal(s2.record.t[0].r[1], 1); assert.ok(!s2.record.t[0].room, 'the owed one is spent');
  assert.deepEqual(holdsOf(s2.record.t[0]), { h: 1, r: 1 }, 'a room hold is not one of the 3');
  // close + best
  let rec = closeTry(s2.record, 0, { c: 700, p: 9, s: swScore(700, 9), hh: 1 }, { now: NOW + 9e5 });
  assert.ok(heldDay(rec), 'the only try held → the day is held');
  rec = closeTry(openTry(rec, { uid: 'u1', now: NOW + 1e6 }).record, 1, { c: 40, p: 3, s: swScore(40, 3) }, { now: NOW + 1.1e6 });
  assert.equal(bestTry(rec).i, 1, 'an honest try always wins the day'); assert.ok(!heldDay(rec));
  assert.equal(closeTry(rec, 1, { c: 1 }, { now: NOW }), null, 'a closed try stays closed');
  const sh = shareOf(rec, { day: 'd20261216' });
  assert.deepEqual(sh, { c: [700, 40, null], p: [9, 3, null], e: [0, 0, null], w: ['', '', ''], g: [null, null, null], b: 1, nb: 0, day: 'd20261216' }, 'the share: the corners, never the course');
  { const r2 = closeTry(openTry(rec, { uid: 'u1', now: NOW + 2e6 }).record, 2, { c: 60, p: 2, s: swScore(60, 2), g: 6 }, { now: NOW + 2.1e6 });
    assert.deepEqual(shareOf(r2).g, [null, null, 6], 'v13: each try\'s STAGE rides along (its zone — the corners hold the gems too)');
    assert.equal(triesView(r2)[2].g, 6, '… and the phone\'s view of it'); }
});

test('IN PLAY? — `today` never closes a try a phone is driving: something landed within 20 s, inside its window, no end', () => {
  const tr = { go: NOW, z: NOW + 9e6, h: {} };
  assert.ok(tryLive(tr, { c: { 0: { at: NOW + 50_000 } } }, NOW + 60_000));
  assert.ok(!tryLive(tr, { c: { 0: { at: NOW + 50_000 } } }, NOW + 80_000));
  assert.ok(!tryLive(tr, { e: NOW, c: {} }, NOW + 1000));
  assert.ok(!tryLive(tr, {}, NOW + 9e6 + 1));
});

test('DAILY POINTS (Group 4 — the v12 bots on 30 sealed days, scripts/sim-sideways-daily.mjs): floor 10 · decent ≈ 50 · great ≈ 97 · 82+ = 100 · never fewer for more corners', async () => {
  const { dailyPoints: dailyPointsOn, SW_TOP, POINT_DAILIES, POINTS_FLOOR } = await import('../js/core/daily-points.js');
  const dailyPoints = (g, sc) => dailyPointsOn(g, sc, 'd20261215');   // (THE RESCORE: the OLD curve — every day before RESCORE_DAY; the new one: daily-rescore.test.mjs)
  const P = c => dailyPoints('sideways', swScore(c, 0));
  assert.equal(P(0), POINTS_FLOOR, 'a crash at once still beats not playing');
  assert.equal(P(39), 50, 'the decent bot\'s day (median 39)'); assert.ok(P(80) >= 95 && P(80) <= 100, `the great bot's day (median 80): ${P(80)}`);
  assert.equal(P(SW_TOP), 100); assert.equal(P(400), 100);
  for (let c = 1; c < 120; c++) assert.ok(P(c) >= P(c - 1), `${c}: never fewer`);
  assert.equal(dailyPoints('sideways', swScore(50, 0)), dailyPoints('sideways', swScore(50, 40)), 'PERFECT only ranks');
  assert.ok(POINT_DAILIES.includes('sideways'));
});
