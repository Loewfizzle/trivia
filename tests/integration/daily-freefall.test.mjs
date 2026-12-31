// FREEFALL DAILY A — THE FREEFALL DAILY, THE SERVER HALF on the emulators (/api, no browser; docs/freefall.md "THE DAILY"):
//   start → the log chunks on the leg's proof node (server-stamped — written here as the database would stamp them) → a HOLD (the page hidden:
//   the hold `!` goes up at once; the next start closes the leg, reads it, opens a new leg AT the hold's tick) → finish: the server's floors =
//   the phone's · THREE TRIES ALL DAY (the day counts at try 1's finish, a better try raises) · THE HELD TRY (3 holds, a lost chunk, the 4th)
//   · THE ROOM WINS' free hold · refused (ahead of the clock · another day · a 4th try) · the abandoned try · THE HOLD · THE PRUNE.
//   cd tests/integration && node --test daily-freefall.test.mjs        (the emulators running — its OWN file: it opens the OFF row)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '20000';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_TEST_OFF = 'freefall';
process.env.DAILY_SECRET = 'freefall-daily-test-tower';   // (THE TWO REDS + THE CAP, Dec 16: `dsecret` is wiped in before() — a random secret = a random tower each run; pinned as daily-drop · glow · jaywalk · sideways do)     // (FREEFALL's daily opens by its own day — the row's liveFrom; here it is open whatever the date)

import { withParty, party } from './kit/party.mjs';
import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, settleRun, forgetPids } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies } from '../../api/_lib/dailies.js';
import { forgetFfDays, FREEFALL_DAILY } from '../../api/_lib/freefall-daily.js';
import { sweepRuns, forgetSwept, forgetClosed } from '../../api/_lib/daily-close.js';
import { todaysDailies } from '../../js/core/daily.js';
import { dayStartAt, dayNum, dayOf } from '../../js/core/streak.js';
import { createRun, stepTo, turn, hold, isOver, resultOf, logOf as engineLog, floorNow } from '../../js/games/freefall/engine.js';
import { judgeRun, isHold } from '../../js/games/freefall/replay.js';
import { makeBot, playBot } from '../../js/games/freefall/bot.js';
import { TICK_HZ, SLICES, BALL, GAP } from '../../js/games/freefall/tuning.js';
import { kindAtTick, sliceStart, wrap, angDiff } from '../../js/games/freefall/tower-gen.js';
import { LEAD_MS, HOLDS, TRIES, legEnd, standAfter, packLeg, ffScore, ffFloors, judgedLog } from '../../js/games/freefall/legs.js';
import { dailyPoints } from '../../js/core/daily-points.js';

const NOW = Date.UTC(2026, 10, 28, 18, 0, 0);   // Sat Nov 28 2026, 1 pm Eastern
const DAY = 86_400_000, WEEK_AGO = NOW - 30 * DAY, MS = 1000 / TICK_HZ;
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'ffheld'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetFfDays(); clearSwitchCache(); loadDailies(); forgetClosed(); forgetSwept(); forgetPids && forgetPids(); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, at = WEEK_AGO) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', at);
const D = withParty((uid, body, at) => dailyAction(uid, body, at));   // (THE HARDENING PASS — D2: a `pause { room }` meets a REAL party — kit/party.mjs)
const rejects = async (p, status, code) => {
  try { await p; } catch (e) { assert.equal(e.status, status, `${code}: status ${e.status} ${e.code} (${e.message})`); if (code) assert.equal(e.code, code); return e; }
  assert.fail(`expected ${status} ${code}`);
};
const pidOf = uid => val(`uids/${uid}`);

/**
 * A PHONE playing ONE LEG: from the server's answer (the seed, the log so far, the leg's GO + tick T) the run rebuilt (legs.js#standAfter —
 * the phone's own rebuild), then the bot plays on; the leg's new events go up every 250 ms of its play, stamped GO + their local time + lag
 * (what the database's server timestamp would say). floors = stop after this many more floors · hide = the page hidden there (a HOLD: the hold
 * `!` in the last chunk) · room = THE ROOM WINS' free hold · lose = the LAST chunk (the hold's) never lands · late = it lands this much later.
 * → { run (the phone's), H (the hold's tick), sent (the events the server got, global), end (the server time it stopped) }
 */
async function playLeg(answer, bot, { floors = Infinity, hide = false, room = false, lose = false, late = 0, lag = 140, warp = 1 } = {}) {
  const { seed, go, t: T, path, ev = [], rs } = answer.run;
  // (THE TWO REDS + THE CAP, Dec 16 — a red found on the way: the phone's run rebuilt on the default CLASSIC set while every new try is DEEP —
  //  on a tower the bot took to floor 200 the phone 'made' THE BOTTOM and the server's judge fell on. The phone plays the try's own set)
  const run = standAfter(seed, ev, rs), base = engineLog(run).length;
  playBot(run, bot, { maxFloor: run.floor + floors });
  let H = null;
  if (hide && !isOver(run)) { H = run.t + 3; if (!hold(run, H, null, room)) H = null; }
  const all = engineLog(run), n = all.length - base, patch = {};
  let a = 0, k = 0, sentN = base;
  while (a < n) {
    let b = a + 1;
    const t0 = all[base + a].t;
    while (b < n && all[base + b].t - t0 < 250 / MS && b - a < 30) b++;
    const last = b === n, at = Math.round(go + (all[base + b - 1].t - T) * MS * warp) + lag + (last ? late : 0);
    if (!(last && lose)) { patch[`${path}/c/${k++}`] = { s: packLeg(run, base, T, a, b), at }; sentN = base + b; }
    a = b;
  }
  if (Object.keys(patch).length) await ref('/').update(patch);
  const endT = isOver(run) ? run.end : H != null ? H : run.t;
  return { run, H, sent: all.slice(0, sentN), end: Math.round(go + (endT - T) * MS) + lag + 400 + late };
}
/** the phone's end of a leg: `e` = the server's time */
const writeEnd = (path, at) => ref(`${path}/e`).set(at);
/** THE PERFECT DIVE's log uploaded as the phone would (the script's own run) + its end → { run, endAt } */
async function uploadDive(s) {
  const run = diveRun(s.run.seed), all = engineLog(run), patch = {};
  for (let a = 0, k = 0; a < all.length;) { let b = a + 1; while (b < all.length && all[b].t - all[a].t < 15 && b - a < 30) b++; patch[`${s.run.path}/c/${k++}`] = { s: packLeg(run, 0, 0, a, b), at: Math.round(s.run.go + all[b - 1].t * MS) + 120 }; a = b; }
  await ref('/').update(patch);
  const endAt = Math.round(s.run.go + run.end * MS) + 500;
  await writeEnd(s.run.path, endAt);
  return { run, endAt };
}

const scoreOf = run => { const r = resultOf(run); return ffScore(r.floor, r.tick); };
/** THE PERFECT DIVE (a tower-reading SCRIPT — every floor's gap): too perfect for a human → THE HOLD */
function diveRun(seed, upTo = 300) {
  const run = createRun({ seed, mode: 'daily' });
  while (!isOver(run) && run.floor < upTo) {
    const fl = floorNow(run), p = wrap(BALL - run.a - fl.twist);
    let best = null;
    for (let k = 0; k < SLICES; k++) if (kindAtTick(fl, k, run.nl, run.R) === GAP) { const d = angDiff(sliceStart(k) + 170, p); if (best == null || Math.abs(d) < Math.abs(best)) best = d; }
    let rest = best == null ? 0 : -best;
    for (let t = Math.max(run.mt + 1, run.ll + 1, 0); t <= run.nl && rest !== 0; t++) rest -= turn(run, t, rest);
    stepTo(run, run.nl);
  }
  return run;
}

test('FREEFALL\'s daily opens only through the test opener (its row ships OFF); START = a fresh try: the seed from THE DAILY SECRET, the server\'s GO, try 0 · leg 0 opened', async () => {
  assert.ok(todaysDailies().includes('freefall'), 'open on the emulators whatever the date (DAILY_TEST_OFF)');
  await ensure('fd-ann', 'FfAnn');
  const s = await D('fd-ann', { action: 'start', game: 'freefall' }, NOW);
  assert.ok(s.run && /^f\d+$/.test(s.run.seed), 'a seed (the HMAC of THE DAILY SECRET — never computable from the date)');
  assert.ok(s.run.go >= NOW + LEAD_MS && s.run.go < NOW + LEAD_MS + 5000, 'tick 0 = the start + the 3 · 2 · 1 (the SERVER\'s clock — taken right before the write: THE FRESH-EYES REVIEW #7)');
  assert.equal(s.run.z, legEnd(s.run.go, 0, 'deep')); assert.equal(s.run.rs, 'deep', 'FREEFALL ENDLESS: a new try is played on the deep row — the server says so');
  assert.deepEqual([s.run.try, s.run.leg, s.run.t, s.run.holds, s.run.left, s.run.ev], [0, 0, 0, HOLDS, TRIES - 1, []]);
  assert.equal(s.run.path, `dly/freefall/${s.day}/w/fd-ann/0/0`);
  assert.deepEqual(await val(s.run.path), { go: s.run.go, z: s.run.z, p: await pidOf('fd-ann') }, 'the leg node opened by the SERVER');
  await ensure('fd-bob', 'FfBob');
  const b = await D('fd-bob', { action: 'start', game: 'freefall' }, NOW + 5000);
  assert.equal(b.run.seed, s.run.seed, 'everyone gets the same sealed tower');
});

test('A FULL TRY: start → the log chunks → finish: the SERVER\'s floors = the phone\'s; the streak + XP once; DAILY POINTS + DAILY BEST; `ended` + SHARE TODAY\'s inputs', async () => {
  const uid = 'fd-cal'; await ensure(uid, 'FfCal');
  const pid = await pidOf(uid);
  const s = await D(uid, { action: 'start', game: 'freefall' }, NOW + 60e3);
  const p = await playLeg(s, makeBot('human', 'cal'));
  await writeEnd(s.run.path, p.end);
  const f = await D(uid, { action: 'finish', game: 'freefall' }, p.end + 100);
  const L = resultOf(p.run);
  assert.equal(f.score, scoreOf(p.run), `the server's replay = the phone's run (${L.floor} floors, ${L.cause})`);
  assert.equal(f.try.f, L.floor); assert.equal(f.try.w, L.cause);
  assert.equal(f.counted, true); assert.ok(f.outcome && f.outcome.xp.total > 0, 'the XP, once'); assert.equal(f.left, TRIES - 1);
  assert.equal(f.first, true, 'DAILY BEST: the first ever');
  assert.equal(await val(`pstats/${pid}/dp/d/${s.day}/g/freefall`), dailyPoints('freefall', f.score, s.day), 'DAILY POINTS from the one table');
  assert.equal((await val(`pstats/${pid}/db/freefall`)).s, f.score, 'DAILY BEST = the server-kept best');
  const rec = await val(`dly/freefall/${s.day}/p/${pid}`);
  assert.equal(rec.t[0].f, L.floor); assert.equal(rec.t[0].why, 'fin'); assert.ok(rec.t[0].e);
  const e = await D(uid, { action: 'ended', game: 'freefall' }, p.end + 7000);
  assert.equal(e.run.best.f, L.floor); assert.equal(e.run.left, TRIES - 1);
  const t = await D(uid, { action: 'today', share: true }, p.end + 8000);
  const sh = t.share.freefall;
  assert.deepEqual(sh.t, [L.floor, null, null]); assert.equal(sh.b, 0); assert.ok(!('seed' in sh) && !('ev' in sh), 'no seed, no move');
  assert.equal(t.tries.freefall.left, TRIES - 1); assert.equal(t.mine.freefall, f.score);
});

test('THREE TRIES ALL DAY: the day COUNTS at try 1\'s finish (the streak, DAILY_XP once, the day\'s counted finish — THE GAUNTLET reads it); a BETTER try raises the score + points + DAILY BEST; a worse one changes nothing; a 4th refused · THE THROWAWAY GATE at try 1', async () => {
  const uid = 'fd-dee'; await ensure(uid, 'FfDee');
  const pid = await pidOf(uid);
  let at = NOW + 120e3;
  const one = async (botId, seed) => {
    const s = await D(uid, { action: 'start', game: 'freefall' }, at);
    const p = await playLeg(s, makeBot(botId, seed));
    await writeEnd(s.run.path, p.end);
    const f = await D(uid, { action: 'finish', game: 'freefall' }, p.end + 100);
    at = p.end + 10e3;
    return { s, p, f };
  };
  const A = await one('sloppy', 'w');
  assert.equal(A.f.counted, true); assert.equal(A.f.score, scoreOf(A.p.run));
  const st1 = await val(`pstats/${pid}`), xp1 = st1.xp;
  assert.ok(st1.m[`daily_freefall_${A.s.day}`], 'the day stepped ONCE (the streak + DAILY_XP)');
  assert.equal(st1.dl.days[A.s.day].g.freefall, 1, 'the day\'s counted finish — what THE GAUNTLET (THE SWEEP) reads — at try 1');
  const B = await one('great', 's');
  const strong = scoreOf(B.p.run);
  assert.ok(strong > A.f.score, `the strong try is better (${ffFloors(strong)} > ${ffFloors(A.f.score)} floors)`);
  assert.equal(B.f.raised, true); assert.equal(B.f.score, strong); assert.equal(B.f.from, A.f.score);
  assert.equal(await val(`dly/freefall/${A.s.day}/r/${pid}`), strong, 'the day\'s score = the best try');
  assert.equal(await val(`pstats/${pid}/xp`), xp1, 'no second XP'); assert.deepEqual(await val(`pstats/${pid}/st`), st1.st, 'no second streak step');
  assert.equal(await val(`pstats/${pid}/dp/d/${A.s.day}/g/freefall`), dailyPoints('freefall', strong, A.s.day), 'the points RAISED to the best try');
  assert.equal((await val(`pstats/${pid}/db/freefall`)).s, strong, 'DAILY BEST raised');
  // DAILY RUNS COUNT ON THE BOARDS (Dec 7): every counted try = a proven run on DEEPEST RUN (freefall-solo) — all time + this week, THE AVERAGE,
  // the board's row — and never a second XP, streak step or counted play
  const fA = resultOf(A.p.run).floor, fB = resultOf(B.p.run).floor, st2 = await val(`pstats/${pid}`), wk = (await import('../../js/core/week.js')).weekKey(NOW);
  assert.equal(st1.b['freefall-solo'].a, fA, `try 1 on DEEPEST RUN (${fA})`);
  assert.deepEqual(st2.b['freefall-solo'], { a: fB, w: fB, wk }, `the better try 2 raised it — all time + this week (${fB})`);
  assert.equal(await val(`lb/freefall-solo/all/${pid}`), fB, 'THE BOARD\'s row'); assert.equal(await val(`lb/freefall-solo/${wk}/${pid}`), fB, 'THIS WEEK\'s row');
  assert.deepEqual(st2.av['freefall-solo'][A.s.day], [2, fA + fB], 'THE AVERAGE took both tries'); assert.equal(await val(`profiles/${pid}/av/freefall-solo`), null, 'under 5 runs: a dash');
  assert.equal(st2.cp, st1.cp, 'no second counted play'); assert.equal(await val(`profiles/${pid}/x`), st1.xp, 'the profile\'s XP: once');
  const C = await one('sloppy', 'w3');
  assert.equal(C.f.score, strong, 'a worse 3rd try changes nothing'); assert.equal(C.f.left, 0);
  const st3 = await val(`pstats/${pid}`);
  assert.deepEqual(st3.b['freefall-solo'], st2.b['freefall-solo'], 'a worse try: the board unchanged');
  assert.equal(st3.av['freefall-solo'][A.s.day][0], 3, '… its run in THE AVERAGE (as a solo run\'s)'); assert.equal(st3.xp, xp1); assert.equal(st3.cp, st1.cp);
  const r4 = await rejects(D(uid, { action: 'start', game: 'freefall' }, at), 409, 'no_tries');
  assert.equal(r4.extra ? r4.extra.done : strong, strong);
  // THE THROWAWAY GATE: a profile made TODAY — try 1 + a better try 2 both stay non-counting (out of the day's histogram)
  const g = 'fd-gate'; await ensure(g, 'FfGate', NOW - 3600e3);
  const gp = await pidOf(g);
  const s1 = await D(g, { action: 'start', game: 'freefall' }, NOW + 900e3);
  const p1 = await playLeg(s1, makeBot('sloppy', 'g1'));
  await writeEnd(s1.run.path, p1.end);
  const f1 = await D(g, { action: 'finish', game: 'freefall' }, p1.end + 100);
  assert.equal(f1.counted, false, 'a same-day profile: counts from tomorrow'); assert.equal(await val(`dly/freefall/${s1.day}/x/${gp}`), 1);
  const s2 = await D(g, { action: 'start', game: 'freefall' }, p1.end + 5000);
  const p2 = await playLeg(s2, makeBot('great', 'g2'));
  await writeEnd(s2.run.path, p2.end);
  const f2 = await D(g, { action: 'finish', game: 'freefall' }, p2.end + 100);
  assert.equal(f2.counted, false, 'a better try: still not counted'); assert.equal(await val(`dly/freefall/${s1.day}/x/${gp}`), 1);
});

test('THE HELD TRY: hidden mid-try RESUMES (a hold used) AT the hold\'s tick — the server\'s log = the phone\'s; 3 holds, then a hide ENDS it (the phone\'s `e`); the floors = the phone\'s across all four legs', async () => {
  const uid = 'fd-eve'; await ensure(uid, 'FfEve');
  const bot = makeBot('good', 'eve');
  let s = await D(uid, { action: 'start', game: 'freefall' }, NOW + 1500e3);
  let p = await playLeg(s, bot, { floors: 6, hide: true });
  assert.ok(p.H != null, 'held at floor 6');
  for (let h = 1; h <= HOLDS; h++) {
    const at = p.end + 45e3;   // (away 45 s — not run time)
    const r = await D(uid, { action: 'start', game: 'freefall' }, at);
    assert.ok(r.run && r.run.path, `hold ${h}: the try goes on (${r.ended || ''})`);
    assert.equal(r.run.leg, h); assert.equal(r.run.held, 1); assert.equal(r.run.holds, HOLDS - h); assert.equal(r.run.try, 0);
    assert.equal(r.run.t, p.H, 'the new leg goes on AT the hold\'s tick (EXACT RESUME)');
    assert.ok(r.run.go >= at + LEAD_MS && r.run.go < at + LEAD_MS + 5000, 'after the 3 · 2 · 1');
    assert.deepEqual(r.run.ev, engineLog(p.run), 'the server\'s log = the phone\'s (the hold at its end)');
    assert.equal((await val(`dly/freefall/${s.day}/w/${uid}/0/${h - 1}`)).x, 'hold', 'the old leg CLOSED by the server first (THE UNDO GUARD)');
    s = r;
    p = await playLeg(s, bot, { floors: 5, hide: h < HOLDS });
  }
  // the 4th leg: no pause left — the phone's run ends (its `e`)
  await writeEnd(s.run.path, p.end);
  const f = await D(uid, { action: 'finish', game: 'freefall' }, p.end + 100);
  // (FREEFALL DAILY B — the day's tower is random here (the secret wiped): the judge plays a quiet log ON, untouched — the ball may still drop
  //  through a gap that stood under it at `e` (every 2nd run was red by one floor): the phone's run played on the same way)
  while (!isOver(p.run)) stepTo(p.run, p.run.t + 60);
  assert.equal(f.score, scoreOf(p.run), `the four legs replayed = the phone's run (${p.run.floor} floors)`);
  assert.equal(f.try.h, HOLDS, 'three holds in the judged log');
});

test('A LOST CHUNK + THE 4th HOLD: the hold\'s chunk never landed → START ends the try there (scored as it stands — no pause); a 4th hold in a log = no leg (the try ENDS at it)', async () => {
  const uid = 'fd-fay'; await ensure(uid, 'FfFay');
  const s = await D(uid, { action: 'start', game: 'freefall' }, NOW + 2500e3);
  const p = await playLeg(s, makeBot('good', 'fay'), { floors: 9, hide: true, lose: true });
  const r = await D(uid, { action: 'start', game: 'freefall' }, p.end + 30e3);
  assert.equal(r.run, null); assert.equal(r.ended, 'hold', 'no pause: the hold never reached the server');
  const want = judgeRun({ seed: s.run.seed, mode: 'daily', log: judgedLog(p.sent) });
  assert.equal(r.done, ffScore(want.floor, want.tick), `scored from what the server HAS (${want.floor} floors — the tower standing still after it)`);
  assert.equal(r.fin.left, TRIES - 1); assert.equal(r.fin.try.i, 0);
  // a LATE hold chunk (5 s after the hold): the same — not a pause
  const u2 = 'fd-fin'; await ensure(u2, 'FfFin');
  const s2 = await D(u2, { action: 'start', game: 'freefall' }, NOW + 2600e3);
  const p2 = await playLeg(s2, makeBot('good', 'fin'), { floors: 7, hide: true, late: 5000 });
  const r2 = await D(u2, { action: 'start', game: 'freefall' }, p2.end + 30e3);
  assert.equal(r2.run, null); assert.equal(r2.ended, 'hold', 'the late hold\'s chunk: no pause (cut before it — the card says NOT PAUSED)');
  // THE 4th: three holds used, a 4th `!` in the log → START ends the try
  const u3 = 'fd-gil'; await ensure(u3, 'FfGil');
  const bot = makeBot('good', 'gil');
  let s3 = await D(u3, { action: 'start', game: 'freefall' }, NOW + 2700e3), p3 = await playLeg(s3, bot, { floors: 4, hide: true });
  for (let h = 1; h <= HOLDS; h++) { s3 = await D(u3, { action: 'start', game: 'freefall' }, p3.end + 20e3); assert.ok(s3.run && s3.run.path, `resume ${h}`); p3 = await playLeg(s3, bot, { floors: 3, hide: h < HOLDS }); }
  // (the phone's engine never takes a 4th — a hostile phone writes one: its leg's last chunk ends in `!`)
  const k = Object.keys((await val(`${s3.run.path}/c`)) || {}).length;
  await ref(`${s3.run.path}/c/${k}`).set({ s: '!2', at: p3.end - 300 });
  const r3 = await D(u3, { action: 'start', game: 'freefall' }, p3.end + 20e3);
  assert.equal(r3.run, null); assert.equal(r3.ended, 'hold', 'no hold left: the try ENDS');
});

test('THE FRESH-EYES REVIEW: hidden in the 3 · 2 · 1 (an EMPTY leg 0) = a hold spent, the try goes on at tick 0 · the way back (resume: 1) never opens a FRESH try · a held→honest swap counted ONCE under two racing finishes', async () => {
  const uid = 'fd-ned'; await ensure(uid, 'FfNed');
  const s = await D(uid, { action: 'start', game: 'freefall' }, NOW + 6000e3);
  const r = await D(uid, { action: 'start', game: 'freefall', resume: 1 }, s.run.go + 20e3);
  assert.ok(r.run && r.run.path, `the empty leg 0 goes on (${r.ended || ''})`);
  assert.deepEqual([r.run.leg, r.run.t, r.run.holds, r.run.ev], [1, 0, HOLDS - 1, []], 'leg 1 at tick 0, a hold spent');
  const p = await playLeg(r, makeBot('good', 'ned'));
  await writeEnd(r.run.path, p.end);
  const f = await D(uid, { action: 'finish', game: 'freefall' }, p.end + 100);
  assert.equal(f.score, scoreOf(p.run), 'REPLAY = LIVE from leg 1');
  // the way back with no try in flight: its end card, nothing opened
  const g = await D(uid, { action: 'start', game: 'freefall', resume: 1 }, p.end + 5000);
  assert.equal(g.run, null); assert.equal(g.ended, 'gone'); assert.equal(g.fin.try.i, 0);
  assert.equal((await D(uid, { action: 'today' }, p.end + 6000)).tries.freefall.used, 1, 'no fresh try opened');
  // a HELD day, then an honest try finished TWICE at once: the swap counted once
  const v = 'fd-oli'; await ensure(v, 'FfOli');
  const vp = await pidOf(v);
  const s1 = await D(v, { action: 'start', game: 'freefall' }, NOW + 6500e3);
  const run = diveRun(s1.run.seed), all = engineLog(run), patch = {};
  for (let a = 0, k = 0; a < all.length;) { let b = a + 1; while (b < all.length && all[b].t - all[a].t < 15 && b - a < 30) b++; patch[`${s1.run.path}/c/${k++}`] = { s: packLeg(run, 0, 0, a, b), at: Math.round(s1.run.go + all[b - 1].t * MS) + 120 }; a = b; }
  await ref('/').update(patch);
  const e1 = Math.round(s1.run.go + run.end * MS) + 500;
  await writeEnd(s1.run.path, e1);
  assert.equal((await D(v, { action: 'finish', game: 'freefall' }, e1 + 100)).counted, false);
  const n0 = (await val(`dly/freefall/${s1.day}/n`)) || 0;
  const s2 = await D(v, { action: 'start', game: 'freefall' }, e1 + 10e3);
  const p2 = await playLeg(s2, makeBot('human', 'oli'));
  await writeEnd(s2.run.path, p2.end);
  const [fa, fb] = await Promise.all([D(v, { action: 'finish', game: 'freefall' }, p2.end + 100), D(v, { action: 'finish', game: 'freefall' }, p2.end + 120)]);

  assert.equal(fa.score, scoreOf(p2.run)); assert.equal(fb.score, scoreOf(p2.run));
  assert.equal((await val(`dly/freefall/${s1.day}/n`)) || 0, n0 + 1, 'into the day\'s finishers ONCE');
  const top = await val(`dly/freefall/${s1.day}/t`);
  assert.ok(top && top.rows.some(x => x.k === vp), 'on EVERYONE ON SCORES');
});

test('TWO FINISHES OF THE HONEST TRY, the second one IN THE GAP (the first has claimed the swap, its score is not written yet): the second waits for it — never the HELD try\'s score back', async () => {
  const uid = 'fd-gap'; await ensure(uid, 'FfGap');
  const pid = await pidOf(uid);
  const s = await D(uid, { action: 'start', game: 'freefall' }, NOW + 7600e3), day = `dly/freefall/${s.day}`;
  const { endAt } = await uploadDive(s);
  const f = await D(uid, { action: 'finish', game: 'freefall' }, endAt + 100);
  assert.equal(f.counted, false, 'the first try is HELD');
  const s2 = await D(uid, { action: 'start', game: 'freefall' }, endAt + 10e3), p2 = await playLeg(s2, makeBot('human', 'gap')), honest = scoreOf(p2.run);
  assert.notEqual(honest, f.score);
  await writeEnd(s2.run.path, p2.end);
  // (the cloud's red, Dec 26: what the winning call leaves for a moment — its claim on x/, the day still on the held score — held open 600 ms)
  await ref(`${day}/x/${pid}`).set(p2.end + 90);
  const winner = new Promise(r => setTimeout(r, 600)).then(() => ref('/').update({ [`${day}/r/${pid}`]: honest, [`${day}/x/${pid}`]: null }));
  const g = await D(uid, { action: 'finish', game: 'freefall' }, p2.end + 100);
  await winner;
  assert.equal(g.score, honest, 'the honest try\'s score'); assert.equal(g.again, true, 'the winner\'s — never counted twice');
  assert.equal(await val(`${day}/r/${pid}`), honest);
});

test('TWO FINISHES OF THE HONEST TRY AT ONCE, 40 players (the cloud\'s red, Dec 31: 1 in 8 of these answered with the HELD score — the first call\'s claim, still under way, read as "no held day" in the same instance)', async () => {
  const wrong = [];
  for (let q = 0; q < 40; q++) {
    const uid = `fd-two${q}`; await ensure(uid, `FfTwo${q}`);
    const s = await D(uid, { action: 'start', game: 'freefall' }, NOW + 7800e3), { endAt } = await uploadDive(s);
    assert.equal((await D(uid, { action: 'finish', game: 'freefall' }, endAt + 100)).counted, false, 'the first try is HELD');
    const s2 = await D(uid, { action: 'start', game: 'freefall' }, endAt + 10e3), p2 = await playLeg(s2, makeBot('human', 'oli')), honest = scoreOf(p2.run);
    await writeEnd(s2.run.path, p2.end);
    const fin = d => D(uid, { action: 'finish', game: 'freefall' }, p2.end + d);
    const [a, b] = await Promise.all([fin(100), new Promise(r => setTimeout(r, q % 8)).then(() => fin(120))]);
    const kept = await val(`dly/freefall/${s.day}/r/${await pidOf(uid)}`);
    if (a.score !== honest || b.score !== honest || kept !== honest) wrong.push([a.score, b.score, kept, honest]);
  }
  assert.deepEqual(wrong, []);
});

test('THE ROOM WINS: a FREE hold (the room really started a game) — none of the 3 used; a fake / lonely room refused; one free hold a game start', async () => {
  const uid = 'fd-gus'; await ensure(uid, 'FfGus');
  const pid = await pidOf(uid);
  const bot = makeBot('good', 'gus');
  const s = await D(uid, { action: 'start', game: 'freefall' }, NOW + 3000e3);
  const p = await playLeg(s, bot, { floors: 6, hide: true, room: true });
  await rejects(D(uid, { action: 'pause', game: 'freefall', day: s.day }, p.end + 100), 409, 'no_room_game');
  await ref('rooms/FFWX').set({ meta: { hostId: 'host', status: 'playing' }, players: { [uid]: { name: 'GUS', pid }, host: { name: 'HOST' } } });
  await rejects(D(uid, { action: 'pause', game: 'freefall', day: s.day, room: 'FFWX' }, p.end + 150), 409, 'no_room_game');
  const hpid = (await ensure('fd-gus-host', 'FfGusHost'), await pidOf('fd-gus-host'));
  await ref('rooms/FFWX').set({ meta: { hostId: 'host', status: 'playing', go: { at: p.end + 150, m: 'mffwx1', g: 'overclock' } }, players: { [uid]: { name: 'GUS', pid }, host: { name: 'HOST', pid: hpid } } });
  const r = await D(uid, { action: 'pause', game: 'freefall', day: s.day, room: 'FFWX' }, p.end + 200);
  assert.equal(r.held, 1);
  const back = await D(uid, { action: 'start', game: 'freefall' }, p.end + 60e3);
  assert.equal(back.run.leg, 1); assert.equal(back.run.room, 1, 'the free hold'); assert.equal(back.run.holds, HOLDS, 'none of the 3 used');
  assert.equal(back.run.ev[back.run.ev.length - 1].r, 1, 'the hold it goes on from says so');
  await rejects(D(uid, { action: 'pause', game: 'freefall', day: s.day, room: 'FFWX' }, back.run.go + 2000), 409, 'room_used');
  const p2 = await playLeg(back, bot);
  await writeEnd(back.run.path, p2.end);
  const f = await D(uid, { action: 'finish', game: 'freefall' }, p2.end + 100);
  assert.equal(f.score, scoreOf(p2.run), 'REPLAY = LIVE through a room hold'); assert.equal(f.try.rh, 1);
  await rejects(D(uid, { action: 'pause', game: 'freefall', day: s.day, room: 'FFWX' }, p2.end + 200), 409, 'not_started');
});

test('REFUSED: chunks AHEAD of the clock = no run (0 floors — the try still spent) · a call naming ANOTHER day finds nothing there · a hostile chunk never moves the score', async () => {
  const uid = 'fd-hal'; await ensure(uid, 'FfHal');
  const s = await D(uid, { action: 'start', game: 'freefall' }, NOW + 3500e3);
  const p = await playLeg(s, makeBot('good', 'hal'), { warp: 0.4 });   // (its moves stamped at 40 % of their own play time: a sped-up game)
  await writeEnd(s.run.path, p.end);
  const f = await D(uid, { action: 'finish', game: 'freefall' }, p.end + 100);
  assert.equal(ffFloors(f.score), 0, 'ahead of the clock: refused — 0 floors'); assert.ok(f.try.bad); assert.equal(f.left, TRIES - 1);
  const y = dayOf(dayNum(s.day) - 1);
  await rejects(D(uid, { action: 'finish', game: 'freefall', day: y }, p.end + 200), 409, 'not_started');
});

test('AN ABANDONED TRY: `today` closes it once it can\'t come back (its own `e` with no FINISH · quiet with no counted hold) — never a HELD one with a pause left; THE DAY\'S CLOSE whatever its state; yesterday\'s held try never resumes today', async () => {
  // (a) the phone's try ended (its `e`) but FINISH never came → `today` scores it
  const a = 'fd-ida'; await ensure(a, 'FfIda');
  const sa = await D(a, { action: 'start', game: 'freefall' }, NOW + 4000e3);
  const pa = await playLeg(sa, makeBot('human', 'ida'));
  await writeEnd(sa.run.path, pa.end);
  const ta = await D(a, { action: 'today' }, pa.end + 30e3);
  assert.equal(ta.mine.freefall, scoreOf(pa.run), 'scored by `today`');
  // (b) HELD with a pause left: `today` never closes it — the ticket's RESUME
  const b = 'fd-ivy'; await ensure(b, 'FfIvy');
  const pidB = await pidOf(b);
  const sb = await D(b, { action: 'start', game: 'freefall' }, NOW + 4100e3);
  const pb = await playLeg(sb, makeBot('good', 'ivy'), { floors: 8, hide: true });
  const tb = await D(b, { action: 'today' }, pb.end + 300e3);
  assert.equal(tb.mine.freefall, undefined, 'not scored while it can come back');
  assert.ok(tb.tries.freefall.open && tb.tries.freefall.tries[0].open, 'an open try on the ticket (RESUME)');
  // (c) hidden with NO counted hold (its chunk lost) and quiet → `today` closes it
  const c = 'fd-jon'; await ensure(c, 'FfJon');
  const sc = await D(c, { action: 'start', game: 'freefall' }, NOW + 4200e3);
  const pc = await playLeg(sc, makeBot('good', 'jon'), { floors: 8, hide: true, lose: true });
  const tc = await D(c, { action: 'today' }, pc.end + 60e3);
  assert.equal(tc.mine.freefall, ffScore(judgeRun({ seed: sc.run.seed, mode: 'daily', log: judgedLog(pc.sent) }).floor, judgeRun({ seed: sc.run.seed, mode: 'daily', log: judgedLog(pc.sent) }).tick), 'closed + scored from what the server has');
  // (d) THE DAY'S CLOSE (two days on — force): the held try (b) scored as it stands
  await sweepRuns({ games: ['freefall'], now: dayStartAt(dayOf(dayNum(sb.day) + 2)) + 3600e3, settle: settleRun });
  const want = judgeRun({ seed: sb.run.seed, mode: 'daily', log: judgedLog(pb.sent) });
  assert.equal(await val(`dly/freefall/${sb.day}/r/${pidB}`), ffScore(want.floor, want.tick), 'THE DAY\'S CLOSE: the held try as it stands');
  assert.equal((await val(`dly/freefall/${sb.day}/p/${pidB}`)).t[0].why, 'close');
  // (e) yesterday's held try: today's START is a FRESH try on TODAY (tries are today's) — yesterday's closed by `today`
  const d = 'fd-kim'; await ensure(d, 'FfKim');
  const pidD = await pidOf(d);
  const sd = await D(d, { action: 'start', game: 'freefall' }, NOW + 4300e3);
  const pd = await playLeg(sd, makeBot('good', 'kim'), { floors: 6, hide: true });
  const next = dayStartAt(dayOf(dayNum(sd.day) + 1)) + 3600e3;
  const rd = await D(d, { action: 'start', game: 'freefall', day: sd.day }, next);
  assert.notEqual(rd.day, sd.day, 'a new day\'s try'); assert.equal(rd.run.try, 0); assert.equal(rd.run.leg, 0);
  await D(d, { action: 'today' }, next + 1000);
  void pd;
  await sweepRuns({ games: ['freefall'], now: next + 2 * DAY, settle: settleRun });
  assert.ok((await val(`dly/freefall/${sd.day}/p/${pidD}`)).t[0].e, 'yesterday\'s held try: closed');
});

test('THE HOLD (anti-cheat): a too-perfect try (a tower-reading script) = a NON-COUNTING finish — XP paid, DAILY BEST untouched, /admin\'s HELD LIST; then an HONEST try WINS THE DAY (lower or not): counted, points, DAILY BEST', async () => {
  const uid = 'fd-max'; await ensure(uid, 'FfMax');
  const pid = await pidOf(uid);
  const s = await D(uid, { action: 'start', game: 'freefall' }, NOW + 5000e3);
  const { run, endAt } = await uploadDive(s);
  assert.ok(run.floor >= 60 && run.maxNb >= 40, `the script dives (${run.floor} floors, ${run.maxNb} without a bounce)`);
  const f = await D(uid, { action: 'finish', game: 'freefall' }, endAt + 100);
  assert.equal(f.try.hh, 1, 'held: too perfect for a human'); assert.equal(f.counted, false, 'a non-counting finish');
  assert.ok(f.outcome && f.outcome.xp.total > 0, 'the XP is paid');
  assert.equal(await val(`pstats/${pid}/db/freefall`), null, 'DAILY BEST untouched');
  const held = Object.values((await val('ffheld')) || {}).filter(x => x.pid === pid);
  assert.equal(held.length, 1, 'on /admin\'s HELD LIST'); assert.equal(held[0].dy, 1); assert.equal(held[0].bd, 'freefall-daily', 'the row names the daily (its RELEASE credits the per-run board through releaseDay)');
  // (DAILY RUNS COUNT ON THE BOARDS, Dec 7: a HELD try writes NOTHING on the per-run board — no record, no average, no card, no key)
  assert.equal(await val(`pstats/${pid}/b/freefall-solo`), null, 'held: no DEEPEST RUN'); assert.equal(await val(`pstats/${pid}/av`), null, 'held: no AVERAGE'); assert.equal(await val(`pstats/${pid}/dr`), null);
  assert.equal(await val(`lb/freefall-solo/all/${pid}`), null, 'held: no board row');
  // an HONEST try (lower): it wins the day
  const s2 = await D(uid, { action: 'start', game: 'freefall' }, endAt + 10e3);
  const p2 = await playLeg(s2, makeBot('human', 'max'));
  await writeEnd(s2.run.path, p2.end);
  const f2 = await D(uid, { action: 'finish', game: 'freefall' }, p2.end + 100);
  const honest = scoreOf(p2.run);
  assert.equal(f2.score, honest, 'the honest try is the day'); assert.equal(f2.counted, true);
  assert.equal(await val(`dly/freefall/${s.day}/r/${pid}`), honest);
  assert.equal(await val(`dly/freefall/${s.day}/x/${pid}`), null, 'off the non-counting list');
  assert.equal(await val(`pstats/${pid}/dp/d/${s.day}/g/freefall`), dailyPoints('freefall', honest, s.day), 'the day\'s FULL points');
  assert.equal((await val(`pstats/${pid}/db/freefall`)).s, honest, 'DAILY BEST = the honest try');
  // (THE RELEASE, Nov 29) the held try released: the day = the BEST of the honest tries, it among them — raised, never a second finisher, no XP
  const { heldRelease } = await import('../../api/_lib/held.js'), n0 = await val(`dly/freefall/${s.day}/n`), xp0 = await val(`pstats/${pid}/xp`), best = Math.max(f.try.s, honest);
  const r = await heldRelease(`dly_freefall_${s.day}_${f.try.i}_${pid}`, p2.end + 5000);
  assert.deepEqual([r.day.first, r.day.score], [false, best]); assert.equal(await val(`dly/freefall/${s.day}/r/${pid}`), best); assert.equal(await val(`dly/freefall/${s.day}/n`), n0); assert.equal(await val(`pstats/${pid}/xp`), xp0);
  assert.equal(await val(`pstats/${pid}/dp/d/${s.day}/g/freefall`), dailyPoints('freefall', best, s.day)); assert.equal((await val(`pstats/${pid}/db/freefall`)).s, best);
  // (DAILY RUNS COUNT ON THE BOARDS: the RELEASE writes the held try's per-run board row + THE AVERAGE + its cards — ONCE)
  const sb = await val(`pstats/${pid}`);
  assert.equal(sb.b["freefall-solo"].a, Math.max(f.try.f, f2.try.f), `DEEPEST RUN = the best of the honest try (${f2.try.f}) and the released one (${f.try.f} — the judge's floors)`);
  assert.equal(await val(`lb/freefall-solo/all/${pid}`), sb.b['freefall-solo'].a, 'THE BOARD\'s row = the stored best');
  assert.deepEqual(Object.keys(sb.dr).sort(), [`freefall_${s.day}_${f.try.i}`, `freefall_${s.day}_${f2.try.i}`].sort(), 'both tries credited, once each');
  assert.equal(Object.values(sb.av['freefall-solo']).reduce((n, x) => n + x[0], 0), 2, 'THE AVERAGE took both');
  assert.equal(sb.xp, xp0, 'the RELEASE pays no XP'); assert.ok(sb.pa.gf['freefall-terminal'], 'the released try\'s cards (its replay\'s TERMINAL VELOCITY)');
  await rejects(heldRelease(`dly_freefall_${s.day}_${f.try.i}_${pid}`, p2.end + 9000), 409, 'gone');
  assert.deepEqual(await val(`pstats/${pid}`), sb, 'a second RELEASE tap: nothing changes');
});

test('THE PRUNE: the leg nodes past 7 days are deleted, the tries\' results + the day\'s scores kept', async () => {
  const day = dayOf(dayNum('d20261128') - 9);
  await ref(`dly/freefall/${day}`).set({ w: { u1: { 0: { 0: { go: 1, z: 2 } } } }, p: { pX: { t: { 0: { f: 3, e: 5 } } } }, r: { pX: 300099999 } });
  assert.equal(await FREEFALL_DAILY.prune({ day, back: 9 }), 1);
  assert.equal(await val(`dly/freefall/${day}/w`), null); assert.ok(await val(`dly/freefall/${day}/p`)); assert.ok(await val(`dly/freefall/${day}/r`));
  assert.equal(await FREEFALL_DAILY.prune({ day, back: 9 }), 0, 'once');
  assert.equal(await FREEFALL_DAILY.prune({ day: dayOf(dayNum('d20261128') - 5), back: 5 }), 0, 'a recent day keeps them');
});

// DAILY RUNS COUNT ON THE BOARDS (Dec 7) — THE RECOUNT (api/_lib/daily-recount.js — /admin's RECOUNT DAILY RUNS): the stored tries whose PROOF is
// still kept, RE-JUDGED + credited on the per-run board — the days BEFORE this deploy, simulated by wiping what the new close wrote (`unboard`)
test('THE RECOUNT: a 239-style try beating a lower solo best is credited (re-judged from its legs — never the stored score) · a classic-rule try · a pruned day SKIPPED (nothing written) · a HELD try skipped · a refused one · a day that never counted · chunked + resumed · a second run changes nothing · never XP / the streak / a daily record', async () => {
  const { recountChunk, recountLine, addCounts } = await import('../../api/_lib/daily-recount.js');
  const { weekKey } = await import('../../js/core/week.js');
  const T = NOW + 2 * DAY, back = dayOf(dayNum('d20261128') - 2);   // (the recount runs on Mon Nov 30; the tries below are Sat Nov 28's + an older day's)
  const unboard = pid => ref(`pstats/${pid}`).update({ dr: null, av: null, b: null, pa: null }).then(() => ref(`lb/freefall-solo/all/${pid}`).remove());
  // (1) a strong try 2 days back (the day's own clock) — then its credit wiped + a LOWER solo best set: the recount must raise it
  const uid = 'fd-rec'; await ensure(uid, 'FfRec');
  const pid = await pidOf(uid);
  const at0 = dayStartAt(back) + 6 * 3600e3;
  const s = await D(uid, { action: 'start', game: 'freefall' }, at0);
  assert.equal(s.day, back);
  const p = await playLeg(s, makeBot('great', 'rec'));
  await writeEnd(s.run.path, p.end);
  const f = await D(uid, { action: 'finish', game: 'freefall' }, p.end + 100);
  const floors = resultOf(p.run).floor;
  assert.ok(floors > 3, `a real run (${floors} floors)`);
  await unboard(pid);
  await ref(`pstats/${pid}/b/freefall-solo`).set({ a: floors - 3, w: floors - 3, wk: weekKey(at0) });   // (his solo best: lower — "199 under a 239")
  await ref(`dly/freefall/${back}/p/${pid}/t/0/f`).set(floors + 50);                                 // (a stored score the server never replayed: never read)
  // (2) a CLASSIC-rule try (opened before ENDLESS: no `rs` on the try — the judge's legacy row)
  const cu = 'fd-rec-c'; await ensure(cu, 'FfRecC');
  const cp = await pidOf(cu);
  const cs = await D(cu, { action: 'start', game: 'freefall' }, at0 + 60e3);
  await ref(`dly/freefall/${back}/p/${cp}/t/0/rs`).remove();
  const cpl = await playLeg(cs, makeBot('human', 'recc'));
  await writeEnd(cs.run.path, cpl.end);
  await D(cu, { action: 'finish', game: 'freefall' }, cpl.end + 100);
  assert.equal(await val(`dly/freefall/${back}/p/${cp}/t/0/rs`), null, 'a classic try');
  await unboard(cp);
  // (3) a PRUNED day (9 days back): its try kept, its legs gone → SKIPPED, nothing written
  const old = dayOf(dayNum(back) - 7), gu = 'fd-rec-g'; await ensure(gu, 'FfRecG');
  const gp = await pidOf(gu);
  await ref(`dly/freefall/${old}`).update({ s: { [gp]: dayStartAt(old) + 3600e3 }, p: { [gp]: { st: 1, t: { 0: { f: 300, s: 300e5, e: dayStartAt(old) + 7200e3, l: { 0: { u: gu, go: 1, z: 2, t: 0 } } } } } }, r: { [gp]: 300e5 }, pr: 1 });
  // (4) a HELD try (the script) + (5) a REFUSED one (ahead of the clock) — both 2 days back
  const hu = 'fd-rec-h'; await ensure(hu, 'FfRecH');
  const hp = await pidOf(hu);
  const hs = await D(hu, { action: 'start', game: 'freefall' }, at0 + 120e3);
  const { endAt: hEnd } = await uploadDive(hs);
  assert.equal((await D(hu, { action: 'finish', game: 'freefall' }, hEnd + 100)).try.hh, 1, 'held');
  const ru = 'fd-rec-r'; await ensure(ru, 'FfRecR');
  const rs = await D(ru, { action: 'start', game: 'freefall' }, at0 + 180e3);
  const rpl = await playLeg(rs, makeBot('good', 'recr'), { warp: 0.4 });
  await writeEnd(rs.run.path, rpl.end);
  assert.ok((await D(ru, { action: 'finish', game: 'freefall' }, rpl.end + 100)).try.bad, 'refused');
  const watch = [pid, cp, gp, hp, await pidOf(ru)], before = await Promise.all(watch.map(x => val(`pstats/${x}`)));
  const dayRec = await val(`dly/freefall/${back}`);
  // ---- THE RECOUNT, chunked: a clock that jumps a second each look + a 1.5 s budget = a handful of players a call → resumed by its cursor
  let t = 0, cursor = null, sum = {}, calls = 0;
  for (;;) { const r = await recountChunk({ cursor, now: T, budgetMs: 1500, clock: () => (t += 1000) }); sum = addCounts(sum, r.counts); calls++; cursor = r.cursor; if (r.done) break; assert.ok(calls < 200); }
  assert.ok(calls > 2, `chunked: ${calls} calls`);
  const F = sum.freefall;
  assert.ok(F.days >= 3 && F.credited >= 2 && F.raised >= 2 && F.gone >= 1 && F.held >= 1 && F.refused >= 1, recountLine('freefall', F));
  assert.match(recountLine('freefall', F), /^FREEFALL · \d+ days · \d+ tries re-judged · \d+ credited · \d+ bests? raised · \d+ skipped \(no proof\)/);
  const after1 = await Promise.all(watch.map(x => val(`pstats/${x}`)));
  // (1) raised from ITS LEGS (never the stored floors + 50), its week, THE AVERAGE on its day, the board row — no XP, streak, counted play, daily record
  assert.deepEqual(after1[0].b['freefall-solo'], { a: floors, w: floors, wk: weekKey(at0) }, `the re-judged ${floors} beat the solo ${floors - 3}`);
  assert.equal(await val(`lb/freefall-solo/all/${pid}`), floors);
  assert.deepEqual(after1[0].av['freefall-solo'], { [back]: [1, floors] });
  assert.ok(after1[0].dr[`freefall_${back}_0`]);
  for (const k of ['xp', 'st', 'cp', 'dp', 'db', 'dl', 'm', 'xw']) assert.deepEqual(after1[0][k], before[0][k], `${k} untouched`);
  assert.deepEqual(await val(`dly/freefall/${back}`), dayRec, 'the daily\'s own day (scores, histogram, top, records) untouched');
  // (2) the classic try: credited by the classic judge
  assert.equal(after1[1].b['freefall-solo'].a, resultOf(cpl.run).floor, 'the classic try, judged by its own rule set');
  // (3) pruned · (4) held · (5) refused: NOTHING written
  for (const i of [2, 3, 4]) assert.deepEqual(after1[i], before[i], `${['', '', 'the pruned day', 'the held try', 'the refused try'][i]}: nothing written`);
  // ---- A SECOND RUN: nothing changes
  const again = await recountChunk({ now: T + 60e3, budgetMs: 60e3 });
  assert.equal(again.done, true);
  assert.equal(again.counts.freefall.credited, 0, 'a second tap credits nothing'); assert.equal(again.counts.freefall.raised, 0);
  assert.deepEqual(await Promise.all(watch.map(x => val(`pstats/${x}`))), after1, 'every player\'s stats exactly as after the first run');
  // ---- /admin's action: owner only, audited
  const { adminAction } = await import('../../api/admin.js');
  await rejects(adminAction('fd-rec', { action: 'dailyRecount' }, T), 403, 'not_admin');
  process.env.ADMIN_PIDS = pid;
  try {
    const a = await adminAction('fd-rec', { action: 'dailyRecount', sum: { freefall: { credited: 4 } } }, T + 120e3);
    assert.equal(a.done, true); assert.ok(a.lines.some(l => /^FREEFALL · /.test(l)), a.lines.join(' / ')); assert.equal(a.sum.freefall.credited, 4, 'the page\'s running sum + this chunk\'s (0)');
    const log = Object.values((await val('audit')) || {}).filter(x => x.act === 'dailyRecount');
    assert.equal(log.length, 1); assert.equal(log[0].by, pid); assert.equal(log[0].n, 'done'); assert.match(log[0].b, /FREEFALL · /);
  } finally { process.env.ADMIN_PIDS = ''; }
});
