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
process.env.DAILY_TEST_OFF = 'freefall';     // (FREEFALL's daily opens by its own day — the row's liveFrom; here it is open whatever the date)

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
const D = (uid, body, at) => dailyAction(uid, body, at);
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
  const { seed, go, t: T, path, ev = [] } = answer.run;
  const run = standAfter(seed, ev), base = engineLog(run).length;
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
  assert.equal(await val(`pstats/${pid}/dp/d/${s.day}/g/freefall`), dailyPoints('freefall', f.score), 'DAILY POINTS from the one table');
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
  assert.equal(await val(`pstats/${pid}/dp/d/${A.s.day}/g/freefall`), dailyPoints('freefall', strong), 'the points RAISED to the best try');
  assert.equal((await val(`pstats/${pid}/db/freefall`)).s, strong, 'DAILY BEST raised');
  const C = await one('sloppy', 'w3');
  assert.equal(C.f.score, strong, 'a worse 3rd try changes nothing'); assert.equal(C.f.left, 0);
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
  const run = diveRun(s.run.seed);
  assert.ok(run.floor >= 60 && run.maxNb >= 40, `the script dives (${run.floor} floors, ${run.maxNb} without a bounce)`);
  // (its log uploaded as the phone would — the script's own run)
  const all = engineLog(run), patch = {};
  for (let a = 0, k = 0; a < all.length;) { let b = a + 1; while (b < all.length && all[b].t - all[a].t < 15 && b - a < 30) b++; patch[`${s.run.path}/c/${k++}`] = { s: packLeg(run, 0, 0, a, b), at: Math.round(s.run.go + all[b - 1].t * MS) + 120 }; a = b; }
  await ref('/').update(patch);
  const endAt = Math.round(s.run.go + run.end * MS) + 500;
  await writeEnd(s.run.path, endAt);
  const f = await D(uid, { action: 'finish', game: 'freefall' }, endAt + 100);
  assert.equal(f.try.hh, 1, 'held: too perfect for a human'); assert.equal(f.counted, false, 'a non-counting finish');
  assert.ok(f.outcome && f.outcome.xp.total > 0, 'the XP is paid');
  assert.equal(await val(`pstats/${pid}/db/freefall`), null, 'DAILY BEST untouched');
  const held = Object.values((await val('ffheld')) || {}).filter(x => x.pid === pid);
  assert.equal(held.length, 1, 'on /admin\'s HELD LIST'); assert.equal(held[0].dy, 1); assert.equal(held[0].bd, 'freefall-daily', 'its RELEASE writes no board');
  // an HONEST try (lower): it wins the day
  const s2 = await D(uid, { action: 'start', game: 'freefall' }, endAt + 10e3);
  const p2 = await playLeg(s2, makeBot('human', 'max'));
  await writeEnd(s2.run.path, p2.end);
  const f2 = await D(uid, { action: 'finish', game: 'freefall' }, p2.end + 100);
  const honest = scoreOf(p2.run);
  assert.equal(f2.score, honest, 'the honest try is the day'); assert.equal(f2.counted, true);
  assert.equal(await val(`dly/freefall/${s.day}/r/${pid}`), honest);
  assert.equal(await val(`dly/freefall/${s.day}/x/${pid}`), null, 'off the non-counting list');
  assert.equal(await val(`pstats/${pid}/dp/d/${s.day}/g/freefall`), dailyPoints('freefall', honest), 'the day\'s FULL points');
  assert.equal((await val(`pstats/${pid}/db/freefall`)).s, honest, 'DAILY BEST = the honest try');
  // (THE RELEASE, Nov 29) the held try released: the day = the BEST of the honest tries, it among them — raised, never a second finisher, no XP
  const { heldRelease } = await import('../../api/_lib/held.js'), n0 = await val(`dly/freefall/${s.day}/n`), xp0 = await val(`pstats/${pid}/xp`), best = Math.max(f.try.s, honest);
  const r = await heldRelease(`dly_freefall_${s.day}_${f.try.i}_${pid}`, p2.end + 5000);
  assert.deepEqual([r.day.first, r.day.score], [false, best]); assert.equal(await val(`dly/freefall/${s.day}/r/${pid}`), best); assert.equal(await val(`dly/freefall/${s.day}/n`), n0); assert.equal(await val(`pstats/${pid}/xp`), xp0);
  assert.equal(await val(`pstats/${pid}/dp/d/${s.day}/g/freefall`), dailyPoints('freefall', best)); assert.equal((await val(`pstats/${pid}/db/freefall`)).s, best);
});

test('THE PRUNE: the leg nodes past 7 days are deleted, the tries\' results + the day\'s scores kept', async () => {
  const day = dayOf(dayNum('d20261128') - 9);
  await ref(`dly/freefall/${day}`).set({ w: { u1: { 0: { 0: { go: 1, z: 2 } } } }, p: { pX: { t: { 0: { f: 3, e: 5 } } } }, r: { pX: 300099999 } });
  assert.equal(await FREEFALL_DAILY.prune({ day, back: 9 }), 1);
  assert.equal(await val(`dly/freefall/${day}/w`), null); assert.ok(await val(`dly/freefall/${day}/p`)); assert.ok(await val(`dly/freefall/${day}/r`));
  assert.equal(await FREEFALL_DAILY.prune({ day, back: 9 }), 0, 'once');
  assert.equal(await FREEFALL_DAILY.prune({ day: dayOf(dayNum('d20261128') - 5), back: 5 }), 0, 'a recent day keeps them');
});
