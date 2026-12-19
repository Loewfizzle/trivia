// THE RESCORE (Dec 17 2026 — the owner's decisions: docs/games/plan.md "THE RESCORE"; the pass: docs/games/passes/rescore.md): every daily's
// points re-set from the real runs, switched by the DAY's date at ONE line (daily-points.js#RESCORE_DAY — Mon Dec 21 4 am NY). The proofs:
//   · THE GOLDEN: every day before the line scores EXACTLY what it scored before this pass (tests/fixtures/daily-points-old.json — frozen from
//     the code before the change) — stored points, the backfill, a released held day: nothing old moves;
//   · every NAMED point of the new curves (the plan's table, as built — the moved ones named in the pass log);
//   · a better run never fewer points (every score a run makes, in the daily's own order) · the floor (10) · 100 only at the mark · NO CAP past it
//     (THE DAILIES — PLACE BONUS + NO CAP, the owner Dec 18–19: half the last stretch's slope) · THE PASSWORD'S TIME (0 … −7) ·
//     a CAUGHT / locked-out run always below the worst clear / two-door run;
//   · the server's every caller hands the day in (a forgotten one would score an old day on the new curve).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dailyPoints, POINTS, POINT_DAILIES, POINTS_FLOOR, POINTS_MAX, RESCORE_DAY, RESCORE_WEEK, curveOf, pointsFromRecords, weekOfDay, PW_TIME, pwTimeStep } from '../js/core/daily-points.js';
import { ffScore } from '../js/games/freefall/legs.js';
import { glowScore } from '../js/games/glow/rules.js';
import { swScore } from '../js/games/sideways/daily.js';

const OLD = 'd20261220', NEW = 'd20261221', LATER = 'd20270315';
const GOLD = JSON.parse(readFileSync(new URL('./fixtures/daily-points-old.json', import.meta.url), 'utf8'));
const jw = (lanes, tick = 3000) => lanes * 100000 + 99999 - tick;
const hr = (floors, perf = 10, tick = 4000) => floors * 1e8 + perf * 1e5 + 99999 - tick;
const dr = (sec, lines = 0) => Math.round(sec * 10) * 1000 + lines;
const P = (g, s, day = NEW) => dailyPoints(g, s, day);

test('ONE LINE: Mon Dec 21 2026 — the 4 am New York streak day; its week = the first week on the new curves', () => {
  assert.equal(RESCORE_DAY, 'd20261221');
  assert.equal(weekOfDay(RESCORE_DAY), RESCORE_DAY.replace('d', 'w'), 'the line IS a Monday (the week line)');
  assert.equal(RESCORE_WEEK, 'w20261221');
  assert.equal(curveOf('d20261220'), 'old'); assert.equal(curveOf('d20261221'), 'r1'); assert.equal(curveOf('d20300101'), 'r1');
  assert.equal(curveOf(undefined), 'r1', 'no day = the newest curve (a pure caller with no day — the sims; the server always hands one in)');
});

test('THE GOLDEN: every day before the line scores exactly as before this pass (every daily, every shape of run)', () => {
  let n = 0;
  for (const [g, rows] of Object.entries(GOLD.rows)) for (const [s, pts] of rows) {
    for (const day of ['d20261101', 'd20261215', OLD]) { assert.equal(dailyPoints(g, s, day), pts, `${g} ${s} on ${day}`); n++; }
  }
  assert.ok(n > 2000, `${n} old points checked`);
  assert.deepEqual(Object.keys(GOLD.rows).sort(), [...POINT_DAILIES].sort(), 'the golden covers every daily with a points row');
});

test('THE BACK-FILL rebuilds each day by ITS OWN date: an old day old, a new day new', () => {
  const daily = { highrise: { [OLD]: { r: { p1: hr(113) } }, [NEW]: { r: { p1: hr(113) } } } };
  const dp = pointsFromRecords(daily, 'p1');
  assert.equal(dp.d[OLD].g.highrise, dailyPoints('highrise', hr(113), OLD));
  assert.equal(dp.d[NEW].g.highrise, dailyPoints('highrise', hr(113), NEW));
  assert.notEqual(dp.d[OLD].g.highrise, dp.d[NEW].g.highrise, 'the same run, two days, two curves');
});

test('THE PASSWORD — 4 or 5 = 100, −8 a guess to 12 = 44 (the FOLLOW-UP); one door then locked out 25 … 15; locked out at the first door 10', () => {
  assert.deepEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(s => P('password', s)), [100, 100, 100, 100, 92, 84, 76, 68, 60, 52, 44]);
  assert.ok(P('password', 9) >= 65 && P('password', 9) <= 70, 'the real median (9 guesses) in the 65–70 band');
  assert.deepEqual([107, 108, 109, 110, 111, 112].map(s => P('password', s)), [25, 23, 21, 19, 17, 15], 'the first door in 1 … 6, then locked out');
  assert.equal(P('password', 206), POINTS_FLOOR);
  assert.ok(P('password', 12) > P('password', 107), 'the worst two-door run over the best one-door run');
});

test('COAST CLEAR — 1:20 = 100 · 1:45 = 92 · 2:00 = 85 · 3:00 = 75 · 4:00 = 65 · 5:00 = 57 · 6:00 = 50 · 7:00 = 40 · 10:00+ = 30; CAUGHT 10 … 25', () => {
  assert.deepEqual([0, 58, 80, 105, 120, 180, 240, 300, 360, 420, 600, 3600, 9999].map(s => P('coastclear', s)), [113, 104, 100, 92, 85, 75, 65, 57, 50, 40, 30, 30, 30], 'NO CAP: past 1:20 +0.16 a second faster (half of 1:45 → 1:20 = +8)');
  assert.equal(P('coastclear', 81), 99, 'a second past the mark is not the top');
  assert.equal(P('coastclear', 10090), POINTS_FLOOR, 'caught with nothing opened');
  assert.equal(P('coastclear', 10001), 25, 'caught with one safe cell left');
  assert.equal(P('coastclear', 10045), 18, 'caught half way');
});

test('THE DROP — 3:00 = 100 (just above the group\'s best real run, 2:36) · 2:30 = 88 · 2:00 = 70 · 1:30 = 50 · 1:00 = 30 · 0 = 10; never the 8:00 end', () => {
  assert.deepEqual([0, 60, 90, 120, 150, 180, 240, 480].map(s => P('drop', dr(s))), [10, 30, 50, 70, 88, 100, 112, 160], 'NO CAP: past 3:00 +0.2 a second (half of 2:30 → 3:00 = +12)');
  assert.equal(P('drop', dr(179.9, 99)), 99, 'a tenth short of 3:00 is not the top, whatever the lines');
  assert.equal(P('drop', dr(117, 3)), P('drop', dr(117, 40)), 'the lines rank the board only');
});

test('JAYWALK — 300 = 100 · 250 = 83 · 200 = 67 · 150 = 50 · 100 = 25 · 50 = 18 · 0 = 10', () => {
  assert.deepEqual([0, 50, 100, 150, 200, 250, 300, 520].map(l => P('jaywalk', jw(l))), [10, 18, 25, 50, 67, 83, 100, 137], 'NO CAP: past 300 +0.17 a lane (half of 250 → 300 = +17)');
  assert.ok(P('jaywalk', jw(299, 0)) < POINTS_MAX);
  assert.equal(P('jaywalk', jw(120, 100)), P('jaywalk', jw(120, 17000)), 'the tick only ranks');
});

test('HIGH RISE (moved — the real median 113 floors earned 52 on the starting curve): 200 = 100 · 175 = 90 · 150 = 80 · 125 = 71 · 100 = 62 · 50 = 35 · 0 = 10', () => {
  assert.deepEqual([0, 50, 100, 125, 150, 175, 200, 437].map(f => P('highrise', hr(f))), [10, 35, 62, 71, 80, 90, 100, 147], 'NO CAP: past 200 +0.2 a floor (half of 175 → 200 = +10)');
  assert.ok(P('highrise', hr(113)) >= 65 && P('highrise', hr(113)) <= 70, `the real median (113) → ${P('highrise', hr(113))}`);
  assert.equal(P('highrise', hr(120, 0, 100)), P('highrise', hr(120, 90, 9000)), 'perfects + the tick only rank');
});

test('FREEFALL — 210 = 100 · 180 = 80 · 150 = 62 · 100 = 30 · 0 = 10 (the FOLLOW-UP; the 210 mark stays: MAGMA B\'s bots)', () => {
  assert.deepEqual([0, 100, 150, 180, 210, 260].map(f => P('freefall', ffScore(f, 3000))), [10, 30, 62, 80, 100, 117]);
  assert.equal(P('freefall', ffScore(248, 0)), 113, 'THE OWNER\'S EXAMPLE: past 210 floors +1 a 3 floors (180 → 210 = +20) — 248 floors ≈ 113');
  assert.deepEqual([211, 212, 213, 216].map(f => P('freefall', ffScore(f, 0))), [100, 101, 101, 102], 'whole points past the mark');
  assert.ok(P('freefall', ffScore(158, 0)) >= 65 && P('freefall', ffScore(158, 0)) <= 70, `the real median (158) → ${P('freefall', ffScore(158, 0))}`);
  assert.ok(P('freefall', ffScore(209, 0)) < POINTS_MAX);
});

test('SIDEWAYS — THE RESCORE\'s real-run marks RESTORED (the owner, Dec 18 — v13\'s bot curve withdrawn): 100 corners = 100 · 75 = 86 · 50 = 68 · 25 = 40 · 0 = 10', () => {
  assert.deepEqual([0, 25, 50, 75, 100, 160].map(c => P('sideways', swScore(c, 0))), [10, 40, 68, 86, 100, 117], 'NO CAP: past 100 +0.28 a corner (half of 75 → 100 = +14)');
  assert.deepEqual([12, 46, 62, 80, 90, 99].map(c => P('sideways', swScore(c, 0))), [24, 64, 77, 89, 94, 99], 'straight lines between the marks');
  assert.ok(P('sideways', swScore(99, 9999)) < POINTS_MAX, '100 only AT 100 corners');
  assert.equal(P('sideways', swScore(48, 0)), P('sideways', swScore(48, 30)), 'PERFECT only ranks');
  // the real runs (THE RESCORE's 12 counted runs — the Dec 18 backup holds the same 12): the median 48 → 66 (the bot curve gave 53), the p90 79 → 88 (bot 99)
  assert.equal(P('sideways', swScore(48, 0)), 66, 'the real median inside 65–70 again');
  assert.equal(P('sideways', swScore(79, 0)), 88, 'the real p90');
  // v13's bot curve's own marks no longer hold (80 = 100 · 76 = 97 · 46 = 50)
  assert.notEqual(P('sideways', swScore(80, 0)), 100); assert.notEqual(P('sideways', swScore(46, 0)), 50);
  assert.equal(POINTS.sideways.marks, '100 corners = 100 · 75 = 86 · 50 = 68 · 25 = 40 · 0 = 10');
});

test('THE POINTS FILE\'s OWNER (the owner, Dec 18): the line at the top of daily-points.js + docs/cartridge.md', () => {
  const src = readFileSync(new URL('../js/core/daily-points.js', import.meta.url), 'utf8');
  assert.match(src.split('\n')[0], /THE POINTS FILE's OWNER/);
  assert.match(src.slice(0, 400), /ONLY in a dailies-chat pass[\s\S]*OPEN FOR BEN/);
  assert.match(readFileSync(new URL('../docs/cartridge.md', import.meta.url), 'utf8'), /THE POINTS FILE's OWNER[\s\S]{0,200}daily-points\.js[\s\S]{0,200}dailies-chat pass[\s\S]{0,200}OPEN FOR BEN/);
});

test('GLOW WORDS — still against each day\'s grid (THE CAP re-check): 100 at 70 % of the day\'s CAP · 40 % = 86 · 20 % = 66 · 10 % = 40 · none = 10', () => {
  for (const cap of [44, 57, 65, 100]) {
    const G = p => P('glow', glowScore(p, Math.max(1, p), cap));
    assert.equal(G(0), POINTS_FLOOR); assert.equal(G(Math.ceil(cap * 0.7)), 100, `cap ${cap}: 70 % = the top`); assert.equal(G(cap * 3), 154, 'NO CAP: 300 % of the CAP = 100 + 7/300 a thousandth past 70 %');
    assert.ok(G(Math.ceil(cap * 0.7) - 1) < 100, `cap ${cap}: a point short of 70 % is not the top`);
  }
  const G100 = p => P('glow', glowScore(p, Math.max(1, p), 100));
  assert.deepEqual([0, 10, 20, 40, 70].map(G100), [10, 40, 66, 86, 100]);
});

test('A BETTER RUN NEVER FEWER POINTS; every played day ≥ 10; the old curves never past 100 — every daily, every score a run makes, both curves', () => {
  for (const day of [OLD, NEW, LATER]) {
    const seq = {
      password: [...Array.from({ length: 11 }, (_, i) => 2 + i), ...Array.from({ length: 6 }, (_, i) => 107 + i), 206],
      coastclear: [...Array.from({ length: 3601 }, (_, i) => i), ...Array.from({ length: 91 }, (_, i) => 10000 + i)],
      drop: Array.from({ length: 4801 }, (_, t) => (4800 - t) * 1000 + 7),
      jaywalk: Array.from({ length: 400 }, (_, l) => jw(399 - l)),
      highrise: Array.from({ length: 300 }, (_, f) => hr(299 - f)),
      freefall: Array.from({ length: 300 }, (_, f) => ffScore(299 - f, 3000)),
      sideways: Array.from({ length: 200 }, (_, c) => swScore(199 - c, 0)),
      glow: Array.from({ length: 120 }, (_, p) => glowScore(119 - p, Math.max(1, 119 - p), 57)),
    };   // (each list best first)
    for (const [g, list] of Object.entries(seq)) {
      let last = Infinity;
      for (const s of list) {
        const v = dailyPoints(g, s, day);
        assert.ok(Number.isInteger(v) && v >= POINTS_FLOOR && (day !== OLD || v <= POINTS_MAX), `${g} ${s} on ${day}: ${v}`);
        assert.ok(v <= last, `${g} on ${day}: a worse run (${s} → ${v}) never above a better one (${last})`);
        last = v;
      }
    }
  }
  for (const g of POINT_DAILIES) assert.equal(dailyPoints(g, null, NEW), null, `${g}: not played → no points`);
});

test('A LOST RUN ALWAYS BELOW THE WORST WIN — THE PASSWORD\'s lockouts under every two-door run, COAST CLEAR\'s CAUGHT under every clear', () => {
  const worstTwo = Math.min(...Array.from({ length: 11 }, (_, i) => P('password', 2 + i)));
  const bestOne = Math.max(...Array.from({ length: 6 }, (_, i) => P('password', 107 + i)));
  assert.ok(bestOne < worstTwo && P('password', 206) < Math.min(...Array.from({ length: 6 }, (_, i) => P('password', 107 + i))), `${bestOne} < ${worstTwo}`);
  const worstClear = Math.min(...Array.from({ length: 4000 }, (_, i) => P('coastclear', i)));
  const bestCaught = Math.max(...Array.from({ length: 91 }, (_, i) => P('coastclear', 10000 + i)));
  assert.ok(bestCaught < worstClear, `the best caught (${bestCaught}) under the slowest clear (${worstClear})`);
  assert.equal(worstClear, 30); assert.equal(bestCaught, 25);
});

test('EVERY ROW names its marks (the docs + the summary read them from the table)', () => {
  for (const g of POINT_DAILIES) assert.ok(POINTS[g].r1 && typeof POINTS[g].r1 === 'function' && typeof POINTS[g].marks === 'string' && POINTS[g].marks.length > 10, g);
});

test('THE SERVER HANDS THE DAY IN at every call (a finish, a raise, a release, the back-fill) — never the curve of the wrong day', () => {
  const D = readFileSync(new URL('../api/daily.js', import.meta.url), 'utf8');
  const calls = D.match(/dailyPoints\([^)]*\)/g) || [];
  assert.ok(calls.length >= 2, `the finish + the raise (${calls.length})`);
  for (const c of calls) assert.match(c, /^dailyPoints\(cart\.id, kept, day, (tk|ptk)\)$/, c);   // (+ the run's verified time: THE PASSWORD'S TIME)
  const C = readFileSync(new URL('../js/core/daily-points.js', import.meta.url), 'utf8');
  assert.match(C, /dailyPoints\(r\.game, r\.score, r\.day\)/, 'pointsFromRecords — each day by its own date');
  for (const f of ['../api/_lib/board-fill.js', '../api/_lib/week-fill.js', '../api/_lib/held.js', '../api/_lib/daily-recount.js']) {
    const S = readFileSync(new URL(f, import.meta.url), 'utf8');
    for (const c of S.match(/dailyPoints\([^)]*\)/g) || []) assert.equal(c.split(',').length, 3, `${f}: ${c}`);
  }
});

test('GROUP 4 — a SAME-DAY profile\'s held run reads COUNTS FROM TOMORROW: the server marks it 1 (never 2), answers no `held`, writes no held row; the tries phones ask the answer\'s `held` too', () => {
  const D = readFileSync(new URL('../api/daily.js', import.meta.url), 'utf8');
  assert.match(D, /const review = held && countsOn\(createdAt, day\) && !preReset;/);
  assert.equal((D.match(/review \? 2 : 1/g) || []).length, 2, 'the finish + the raise');
  assert.doesNotMatch(D, /held && !preReset \? (2 : 1|\{ held: true \})/, 'never "held wins" any more');
  assert.match(D, /\.\.\.\(counts \|\| preReset \|\| review \? \{\} : \{ countsFrom/, 'a same-day held run gets its countsFrom');
  for (const f of ['../js/games/freefall/daily-run.js', '../js/games/sideways/daily-run.js']) assert.match(readFileSync(new URL(f, import.meta.url), 'utf8'), /heldDay = !!\(r && r\.counted === false && r\.held && tries\.some\(x => x\.held\)/, f);
});

// ---- THE DAILIES — PLACE BONUS + NO CAP (the owner, Dec 18–19 — docs/games/plan.md; the pass log: docs/games/passes/place-bonus.md)
test('THE PASSWORD\'S TIME: 0 at or under the p10 (2:01), −7 at or over the p90 (19:21), a straight line between — whole points; fixed numbers with their date', () => {
  assert.deepEqual([PW_TIME.fast, PW_TIME.slow, PW_TIME.max], [121_000, 1_161_000, 7]);
  assert.match(PW_TIME.at, /Dec 19 2026/);
  assert.deepEqual([0, 60_000, 121_000, 121_001, 195_000, 641_000, 1_160_000, 1_161_000, 9e9].map(pwTimeStep), [0, 0, 0, 0, 0, 4, 7, 7, 7]);
  assert.equal(pwTimeStep(null), 0, 'no time = no step');
  for (let t = 0; t < 1_300_000; t += 1000) assert.ok(pwTimeStep(t + 1000) >= pwTimeStep(t), 'slower never fewer off');
  const T = (s, t) => dailyPoints('password', s, NEW, { t });
  assert.equal(T(5, 3_000_000), 93, 'THE OWNER\'S EXAMPLE: a slow 5-guess run = 93');
  assert.equal(T(6, 30_000), 92, '… still over a fast 6-guess run = 92');
  for (let g = 5; g < 12; g++) assert.ok(T(g, 9e9) > T(g + 1, 0), `every guess step in order: ${g} slow over ${g + 1} fast`);
  assert.deepEqual([107, 112, 206].map(s => T(s, 9e9)), [25, 15, POINTS_FLOOR], 'the lockout rows unchanged (no time step)');
  assert.equal(T(12, 9e9), 37, 'the worst two-door run (37) still over the best one-door run (25)');
  for (const g of [2, 3, 4, 5]) assert.ok(T(g, 9e9) <= 100 && T(g, 0) === 100, 'no "past 100" for THE PASSWORD');
  assert.equal(dailyPoints('password', 9, OLD, { t: 9e9 }), dailyPoints('password', 9, OLD), 'an old day never reads the time');
  assert.equal(dailyPoints('jaywalk', jw(120), NEW, { t: 9e9 }), dailyPoints('jaywalk', jw(120), NEW), 'a row that is not timed never reads it');
});

test('NO CAP: every r1 curve past its 100 mark — half the slope of its last stretch, never fewer for a better run; THE PASSWORD none; the old days unchanged', () => {
  const seq = { jaywalk: l => jw(l), highrise: f => hr(f), freefall: f => ffScore(f, 3000), sideways: c => swScore(c, 0) };
  const mark = { jaywalk: 300, highrise: 200, freefall: 210, sideways: 100 };
  for (const [g, f] of Object.entries(seq)) {
    let last = -1;
    for (let x = mark[g]; x < mark[g] * 3; x++) { const v = P(g, f(x)); assert.ok(v >= last && v >= 100, `${g} ${x}: ${v}`); last = v; }
    assert.ok(last > 100, `${g} keeps rising`);
    assert.equal(dailyPoints(g, f(mark[g] * 2), OLD) <= POINTS_MAX, true, `${g}: an old day still stops at 100`);
  }
  let last = Infinity;
  for (let s = 0; s <= 80; s++) { const v = P('coastclear', s); assert.ok(v <= last && v >= 100, `coastclear ${s}: ${v}`); last = v; }
});
