// THE RELEASE (the owner, Nov 29 — js/core/daily-release.js + progress.js#countHeldStep, PURE): a HELD daily day released on /admin counts as if it had
// never been held — the streak + the XP never twice; DAILY BEST in day order; THE RACE at the time the run FINISHED; an older week read back whole.
// The server half on the emulators: tests/integration/daily-release.test.mjs. Fixed days (2026) — never the clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dayKeyOf, releaseProblem, unhold, finishedAt, bestLate } from '../js/core/daily-release.js';
import { dailyStep, countHeldStep } from '../js/core/progress.js';
import { KEEP_DAYS, pointsStep } from '../js/core/daily-points.js';
import { bestStep, bestView, pointsRaise } from '../js/core/daily-best.js';
import { weekStep, weekPaths, seedWeek, crownStep } from '../js/core/weekly.js';
import { dayNum, dayOf, dayStartAt } from '../js/core/streak.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const D1 = 'd20261201', D0 = 'd20261130', WK = 'w20261130';
const at = (day, h = 10) => dayStartAt(day) + h * 3600e3;
const LIVE = ['password', 'coastclear', 'jaywalk', 'freefall'];
const fin = (s, game, day, pts, o = {}) => dailyStep(s, { game, day, now: at(day, o.h), hourET: 14, today: LIVE, counts: o.counts !== false, points: o.counts === false ? null : pts }).next;

test('THE ROW: a daily row names its game, its day + its try; a match / solo row names none', () => {
  assert.deepEqual(dayKeyOf('dly_highrise_d20261129_0'), { game: 'highrise', day: 'd20261129', i: 0 });
  assert.deepEqual(dayKeyOf('dly_freefall_d20261129_2'), { game: 'freefall', day: 'd20261129', i: 2 });
  for (const k of ['WOLF_mabc', 'dly_x_20261129_0', 'dly_highrise_d20261129', '', null, 'dly_../x_d20261129_0']) assert.equal(dayKeyOf(k), null, String(k));
});

test('A DAY STILL KEPT: today … 15 days back = fine; KEEP_DAYS back (or more, or tomorrow) = refused in plain words', () => {
  for (const n of [0, 1, 7, KEEP_DAYS - 1]) assert.equal(releaseProblem(dayOf(dayNum(D1) - n), D1), null, `${n} back`);
  for (const n of [KEEP_DAYS, KEEP_DAYS + 9]) assert.match(releaseProblem(dayOf(dayNum(D1) - n), D1), /^That day is too old to put back — a day's points are kept 16 days\. REJECT takes it off the list\.$/);
  assert.match(releaseProblem(dayOf(dayNum(D1) + 1), D1), /not started/);
});

test('THE HOLD COMES OFF THE RECORD: that try alone (or the ONE-SHOT run), once; the finish time = the counted run’s own', () => {
  const rec = { st: 1, t: { 0: { s: 900, e: 50, hh: 1, l: 9 }, 1: { s: 500, e: 80 }, 2: { s: 700, e: 90, hh: 1 } } };
  const a = unhold(rec, 0, 123);
  assert.deepEqual(a.t[0], { s: 900, e: 50, l: 9, rl: 123 }); assert.equal(a.t[2].hh, 1, 'the other held try stays held'); assert.equal(rec.t[0].hh, 1, 'a copy');
  assert.equal(unhold(a, 0, 124), null, 'once'); assert.equal(unhold(rec, 1, 1), null); assert.equal(unhold(null, 0, 1), null); assert.equal(unhold(rec, 7, 1), null);
  assert.deepEqual(unhold({ e: 5, f: 200, hh: 1 }, 0, 9), { e: 5, f: 200, rl: 9 });
  assert.equal(finishedAt(a, 900), 50); assert.equal(finishedAt(rec, 900), null, 'still held: no time'); assert.equal(finishedAt(a, 500), 80); assert.equal(finishedAt({ e: 77 }, 1), 77);
});

test('AS IF NEVER HELD: a held finish + its release = the same stats as a counted finish (the streak, the XP, the counters, the points) — in any order with the day’s other dailies', () => {
  const strip = s => { const { m, ...x } = JSON.parse(JSON.stringify(s)); void m; delete x.pa; return x; };
  for (const order of [['jaywalk', 'password'], ['password', 'jaywalk']]) {
    let plain = null, held = null;
    for (const [k, g] of order.entries()) { plain = fin(plain, g, D1, 60 + k, { h: 8 + k }); held = fin(held, g, D1, 60 + k, { h: 8 + k, counts: g !== 'jaywalk' }); }
    const x0 = held.xp, st0 = JSON.stringify(held.st);
    const r = countHeldStep(held, { game: 'jaywalk', day: D1, now: at(D1, 20), hourET: 14, today: LIVE, points: 60 + order.indexOf('jaywalk') });
    assert.equal(r.next.xp, x0, 'no second XP'); assert.equal(JSON.stringify(r.next.st), st0, 'no second streak step'); assert.equal(r.xp, 0);
    const a = strip(plain), b = strip(r.next);
    for (const o of [a, b]) { delete o.it; delete o.ac; delete o.nw; }
    assert.deepEqual(b.dp, a.dp); assert.deepEqual(b.dl, a.dl); assert.equal(b.cp, a.cp); assert.equal(b.xp, a.xp); assert.deepEqual(b.st, a.st);
    assert.deepEqual(countHeldStep(r.next, { game: 'jaywalk', day: D1, now: at(D1, 21), today: LIVE, points: 99 }), { skip: 'counted' }, 'twice = once');
  }
});

test('THE GAUNTLET: the released day was its last daily → THE GAUNTLET + its +10 once (never paid at the finish); an older day reads its other games from the points; never swept twice', () => {
  let plain = null, held = null;
  for (const g of LIVE) { plain = fin(plain, g, D1, 50); held = fin(held, g, D1, 50, { counts: g !== 'freefall' }); }
  assert.equal(plain.dl.sw, 1); assert.ok(!held.dl.sw);
  const r = countHeldStep(held, { game: 'freefall', day: D1, now: at(D1, 20), hourET: 14, today: LIVE, points: 50 });
  assert.equal(r.swept, true); assert.equal(r.xp, 10); assert.equal(r.next.xp, plain.xp, 'the same XP as an unheld day, to the point'); assert.equal(r.next.dl.sw, 1); assert.deepEqual(r.next.dl.wk, plain.dl.wk); assert.equal(r.next.dl.wb, plain.dl.wb);
  // four days later (dl.days keeps the two newest): the same answer
  let late = held;
  for (let n = 1; n <= 4; n++) late = fin(late, 'password', dayOf(dayNum(D1) + n), 40);
  assert.ok(!late.dl.days[D1]);
  const r2 = countHeldStep(late, { game: 'freefall', day: D1, now: at(dayOf(dayNum(D1) + 4), 12), hourET: 14, today: LIVE, points: 50 });
  assert.equal(r2.swept, true); assert.equal(r2.next.dl.n, late.dl.n, 'the day was already a day played'); assert.equal(r2.next.dl.last, late.dl.last, 'the last day played never goes back');
  assert.equal(r2.next.dp.d[D1].g.freefall, 50);
  // the day before a daily went live: swept without it — never again
  const solo = fin(fin(null, 'password', D1, 50), 'highrise', D1, 50, { counts: false });
  assert.equal(countHeldStep(solo, { game: 'highrise', day: D1, now: at(D1), today: ['password'], points: 50 }).swept, false);
});

test('DAILY BEST in DAY ORDER: the released day as if it had counted when it was played', () => {
  const s = (f, d = 0) => f * 1e5 + 99999 - d;
  const run = days => days.reduce((db, [day, v]) => bestStep(db, { game: 'freefall', score: v, day, now: at(day) }) || db, null);
  const D2 = 'd20261203';
  for (const [mine, rel, why] of [
    [[[D0, s(100)], [D2, s(120)]], s(150), 'better than a later day’s best'],
    [[[D0, s(100)], [D2, s(160)]], s(150), 'a later day still beats it'],
    [[[D2, s(160)]], s(150), 'a later FIRST best now beat it'],
    [[[D2, s(120)]], s(150), 'the first ever'],
    [[[D0, s(155)], [D2, s(160)]], s(150), 'under an earlier best'],
    [[[D0, s(100)]], s(150), 'the newest day (bestStep itself)'],
    [[], s(150), 'nothing yet'],
    [[[D2, s(150)]], s(150), 'a tie: the earlier day'],
  ]) {
    const want = run([...mine, [D1, rel]].sort((a, b) => (a[0] < b[0] ? -1 : 1)));
    const got = bestLate(run(mine), { game: 'freefall', score: rel, day: D1, now: at(D1) }) || run(mine);
    assert.deepEqual(got, want, why);
    assert.equal(bestLate(got, { game: 'freefall', score: rel, day: D1, now: at(D1) }), null, `${why}: twice = once`);
    assert.deepEqual(bestView(got.freefall, D1), bestView(want.freefall, D1));
  }
});

test('THE RACE + the weekly best: at the time the run FINISHED (never the release’s); an equal best keeps the earlier; the crown is never touched', () => {
  const step = (dp, game, day, pts, score, now, late) => { const d1 = pointsStep(dp, { game, day, pts }) || pointsRaise(dp, { game, day, pts }) || dp; return weekStep(dp, d1, { game, day, score, now, late }) || d1; };
  const plain = [['password', D0, 80, 4, 100], ['freefall', D0, 60, 84e5, 200], ['password', D1, 90, 3, 300]].reduce((dp, a) => step(dp, ...a), null);
  let got = [['password', D0, 80, 4, 100], ['password', D1, 90, 3, 300]].reduce((dp, a) => step(dp, ...a), null);
  got = step(got, 'freefall', D0, 60, 84e5, 200, true);
  assert.deepEqual([got.w[WK].t, got.w[WK].at, got.w[WK].b], [plain.w[WK].t, 300, plain.w[WK].b], 'the total was reached when the LAST of the two finished');
  let last = step(step(null, 'password', D0, 80, 4, 100), 'freefall', D1, 60, 84e5, 250, true);
  assert.equal(last.w[WK].at, 250, 'its own finish time when it is the later one');
  last = step(last, 'freefall', D0, 60, 84e5, 120, true);
  assert.equal(last.w[WK].b.freefall.at, 120, 'two equal bests: the earlier finish');
  assert.equal(crownStep({ pid: 'a', pub: { id: 'x', week: WK, pts: 10, at: 1 } }, { wk: WK, win: { pid: 'b', id: 'y', t: 999 }, now: 2 }), undefined, 'a crown already given');
  const api = read('api/daily.js'), rel = api.slice(api.indexOf('export async function releaseDay('), api.indexOf('async function finishRun('));
  assert.doesNotMatch(rel, /crownWeek|recrown/, 'a RELEASE never crowns');
});

test('AN OLDER WEEK (the stats keep two): read back whole from THE BOARD’s copy + the kept days, the released points added, the weeks after it untouched', () => {
  const old = 'd20261117', OW = 'w20261116';
  let dp = null;
  for (const [d, p] of [['d20261116', 70], ['d20261124', 50], ['d20261201', 40], ['d20261202', 30]]) { const d1 = pointsStep(dp, { game: 'password', day: d, pts: p }); dp = weekStep(dp, d1, { game: 'password', day: d, score: 4, now: 1000 + p }) || d1; }
  assert.deepEqual(Object.keys(dp.w), ['w20261123', WK]);
  const seeded = seedWeek(dp, OW, { r: { t: 70, at: 1070 }, b: { password: { s: 4, at: 1070 }, nope: { s: 1 } } });
  assert.deepEqual(seeded.w[OW], { t: 70, g: { password: 70 }, at: 1070, b: { password: { s: 4, at: 1070 } } });
  const d1 = pointsStep(seeded, { game: 'highrise', day: old, pts: 55 }), w = weekStep(seeded, d1, { game: 'highrise', day: old, score: 84e8, now: 1500, late: true });
  assert.deepEqual([w.w[OW].t, w.w[OW].at], [125, 1500]); assert.deepEqual(w.w[WK], dp.w[WK]); assert.equal(w.a.t, dp.a.t + 55);
  assert.deepEqual(weekPaths('P', w, OW)[`week/${OW}/r/P`], { t: 125, at: 1500 }); assert.ok(weekPaths('P', w, OW)[`week/${OW}/b/highrise/P`]);
  const nx = pointsStep(w, { game: 'password', day: 'd20261203', pts: 10 });
  assert.deepEqual(Object.keys(nx.w), ['w20261123', WK], 'the next finish prunes it again');
  assert.equal(seedWeek(dp, WK, { r: { t: 9999 } }), dp, 'a week the stats hold is never replaced'); assert.equal(seedWeek(null, WK), null);
});

test('ONE WORDING: COUNTS FROM TOMORROW on every daily end card + ticket (one constant); never YOUR SCORE COUNTS …; JAYWALK’s finished ticket has its own screen', () => {
  for (const f of ['js/games/jaywalk/daily-run.js', 'js/games/highrise/daily-run.js', 'js/games/freefall/daily-run.js', 'js/screens/daily.js']) assert.match(read(f), /: COUNTS_FROM_TOMORROW[;)]/, f);
  for (const f of ['js/games/jaywalk/daily-run.js', 'js/games/highrise/daily-run.js', 'js/games/freefall/daily-run.js', 'js/screens/daily.js', 'js/games/drop/view.js', 'js/daily/today-logic.js', 'js/daily/end.js']) assert.doesNotMatch(read(f), /YOUR SCORE COUNTS/, f);
  assert.match(read('js/games/drop/view.js'), /result\.counted === false \? 'COUNTS FROM TOMORROW' :/);
  const sheet = read('js/daily/end-sheet.js');
  for (const g of ['password', 'coastclear', 'drop', 'jaywalk', 'highrise', 'freefall']) assert.match(sheet, new RegExp(`id === '${g}'`), `${g}: a finished ticket opens its own screen — never "Your run is resting"`);
});

test('THE WIRING: /admin’s RELEASE of a daily row = the day first (a refusal keeps the row as it was), audited; a too-old day refused by name', () => {
  const held = read('api/_lib/held.js'), adm = read('api/admin.js'), api = read('api/daily.js');
  assert.match(held, /const \{ releaseDay \} = await import\('\.\.\/daily\.js'\); day = await releaseDay\(/); assert.match(held, /update\(\{ st: null, bt: null \}\)/);
  assert.match(adm, /await audit\(me, body\.action, r\.pid, \{ b: String\(r\.id\)\.slice\(0, 120\), \.\.\.\(r\.day \?/);
  assert.match(api, /throw new ApiError\(409, 'too_old', problem\)/); assert.match(api, /release: release && \{ at: finishedAt\(record, kept\) \|\| now \}/);
});
