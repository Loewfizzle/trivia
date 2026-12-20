// BREACH P4a — THE DAILY on the emulators (/api, no browser; docs/breach.md "THE DAILY" + "THE SECRET FILES"): a full crack (START = the day's
// seed + an empty log · the CHECKPOINTS · FINISH = the server's replay → 100 · THE CARD's flag · `ended` = THE LOCKED SCREEN + THE FILE, the same
// file on every reopen) · ONE TRY · a loss (no file, no card) · forged / impossible logs refused · THE FREE RETURN through START · THE HOLD · no
// key = no file (nothing recorded) · the six files, each new, then a new cycle · THE TIE-BREAK on the day's list.
// The files here are a STAND-IN set sealed with a throwaway key in a temp folder (BREACH_FILES_DIR — testingEnv only): never the real six.
//   cd tests/integration && node --test daily-breach.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_TEST_OFF = 'breach';                 // (BREACH ships OFF with no go-live: the emulators' own opener)
process.env.DAILY_SECRET = 'breach-daily-test-p4a';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { seal, keyOf, newKey } from '../../api/_lib/breach-files-pure.js';
const KEY = newKey(), DIR = mkdtempSync(join(tmpdir(), 'breach-files-'));
const STAND = ['00°00\'00"N', '000°00\'00"W'];
const fakeWebp = n => Buffer.concat([Buffer.from('RIFF'), Buffer.from([n, 0, 0, 0]), Buffer.from('WEBPVP8 '), Buffer.alloc(64, n)]);
for (let n = 1; n <= 6; n++) writeFileSync(join(DIR, `f${n}.bin`), seal(n, { coords: STAND, webp: fakeWebp(n) }, keyOf(KEY)));
process.env.BREACH_FILES_DIR = DIR;
process.env.BREACH_FILES_KEY = KEY;

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, settleRun, releaseDay } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies, openDailies, liveFor } from '../../api/_lib/dailies.js';
import { forgetBreachDays, breachDay, BREACH_DAILY } from '../../api/_lib/breach-daily.js';
import { isDailySeed, labSeed } from '../../js/games/breach/engine.js';
import { forgetFiles } from '../../api/_lib/breach-files.js';
import { forgetSwept, forgetClosed } from '../../api/_lib/daily-close.js';
import { CONFIG, newRun, step, advance, playMs, lengthOf, pointsOf } from '../../js/games/breach/engine.js';
import { packLog, parseLog } from '../../js/games/breach/daily.js';
import { streakDay, dayNum, dayOf, dayStartAt } from '../../js/core/streak.js';

const NOW = Date.UTC(2026, 11, 15, 18, 0, 0);   // Tue Dec 15 2026, 1 pm Eastern — a fixed test clock
const DAY = 86_400_000, WEEK_AGO = NOW - 30 * DAY;
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'week', 'bseen'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetBreachDays(); forgetFiles(); clearSwitchCache(); loadDailies(); forgetClosed(); forgetSwept(); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, at = WEEK_AGO) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', at);
const D = (uid, body, at) => dailyAction(uid, body, at);
const rejects = async (p, status, code) => {
  try { await p; } catch (e) { assert.equal(e.status, status, `${code}: status ${e.status} ${e.code} (${e.message})`); if (code) assert.equal(e.code, code); return e; }
  assert.fail(`expected ${status} ${code}`);
};
const pidOf = uid => val(`uids/${uid}`);
const over = s => s.phase === 'locked' || s.phase === 'granted';
/** the phone's run on the day's code, its times in ms since the server's start stamp (gap = each answer; wrongAt / stallAt = good-tap counts) */
function botRun(seed, { gap = 300, wrongAt = -1, stallAt = -1, from = 4000 } = {}) {
  const ev = [{ t: 'start', at: from }];
  let s = step(newRun(seed), ev[0]), good = 0;
  while (!over(s)) {
    if (s.phase === 'line') { s = advance(s, s.at + CONFIG.lineMs); continue; }
    if (s.phase === 'play') { s = advance(s, s.at + playMs(lengthOf(s.round))); continue; }
    if (s.phase === 'clear') { s = advance(s, s.at + CONFIG.clearMs); continue; }
    if (good === stallAt) break;
    const e = { t: 'tap', k: good === wrongAt ? (s.code[s.idx] + 1) % 6 : s.code[s.idx], at: s.last + gap };
    ev.push(e); s = step(s, e); if (!(s.end === 'wrong')) good++;
  }
  return { ev, log: packLog(ev), end: s.t };
}
/** P4b — START + THE GO: the day's code comes only with a start the SERVER recorded (its `s` = `from` ms after the start stamp) → { s, seed, S, g } */
async function begin(uid, at, from = 4000, extra = {}) {
  const s = await D(uid, { action: 'start', game: 'breach', ...extra }, at), S = Number(s.startedAt);
  const g = await D(uid, { action: 'checkpoint', game: 'breach', add: '', go: 1, ...extra }, S + from);
  return { s, seed: g.seed, S, g };
}
/** a whole daily on `at`'s day: START + THE GO, the log in one checkpoint (the end), FINISH → { s, fin, run } */
async function play(uid, at, opt = {}) {
  const { s, seed, S } = await begin(uid, at);
  const r = botRun(seed, opt);
  const c = await D(uid, { action: 'checkpoint', game: 'breach', add: r.log, ...(opt.stallAt >= 0 ? { fin: 1 } : {}) }, S + r.end + 900);
  const fin = await D(uid, { action: 'finish', game: 'breach', result: { score: 100 } }, S + r.end + 1500);
  return { s, c, fin, r, S };
}

test('A FULL CRACK: START = the day\'s seed (the same for everyone) + an empty log · the checkpoints · FINISH = the replay → 100 · THE CARD · `ended` = the numbers + THE FILE, the same on every reopen', async () => {
  await openDailies(NOW);
  assert.ok(liveFor(streakDay(NOW)).includes('breach'), 'on the emulators (DAILY_TEST_OFF=breach)');
  await ensure('br-ann', 'ANN'); await ensure('br-bob', 'BOB');
  const pid = await pidOf('br-ann'), day = streakDay(NOW);
  const s = await D('br-ann', { action: 'start', game: 'breach' }, NOW);
  assert.equal(s.done, null); assert.equal(s.run.v, 1); assert.equal(s.run.ev, ''); assert.equal(s.run.done, false);
  assert.equal(s.run.seed, undefined, 'P4b: NO CODE before THE GO (the review: a phone offline could play it, reopen and play again)');
  assert.equal(s.seed, undefined, 'a judged daily: the seed only inside the run');
  const S = Number(s.startedAt);
  const g = await D('br-ann', { action: 'checkpoint', game: 'breach', add: '', go: 1 }, S + 4000);
  assert.equal(g.seed, (await breachDay(day)).seed, 'THE GO: the day\'s seed'); assert.equal(g.ev, 's4000', 'the start = the SERVER\'s own clock');
  // THE FABLE REVIEW — THE LAB NEVER PLAYS A REAL DAY'S CODE: the day's seed as the server MAKES + STORES it carries the daily mark, and the lab refuses it
  assert.ok(isDailySeed(g.seed) && isDailySeed((await val(`dly/breach/${day}/b`)).seed), 'the day\'s seed is MARKED (engine.js "THE SEED SPACES")');
  assert.deepEqual([labSeed(String(g.seed), 7).refused, labSeed(String(g.seed), 7).seed], [true, 7], '/breach-lab?seed=<the day\'s seed> is refused: its own code plays');
  assert.equal((await val(`dly/breach/${day}/p/${await pidOf('br-ann')}`)).ev, 's4000', 'recorded BEFORE the code was handed');
  const g2 = await D('br-ann', { action: 'checkpoint', game: 'breach', add: '', go: 1 }, S + 9000);
  assert.deepEqual([g2.seed, g2.ev], [g.seed, 's4000'], 'a second GO: the same run, nothing rewritten');
  const b = await begin('br-bob', NOW + 5000);
  assert.equal(b.seed, g.seed, 'the same code for everyone that day');
  const r = botRun(g.seed, { gap: 280 });
  const c1 = await D('br-ann', { action: 'checkpoint', game: 'breach', add: `s${r.ev[0].at}` }, S + r.ev[0].at + 100);
  assert.deepEqual([c1.n, c1.done], [1, false]);
  const mid = packLog(r.ev.slice(0, 60));
  assert.equal((await D('br-ann', { action: 'checkpoint', game: 'breach', add: mid }, S + r.ev[59].at + 200)).n, 60);
  await rejects(D('br-ann', { action: 'finish', game: 'breach' }, S + r.ev[59].at + 300), 409, 'not_done');
  const c2 = await D('br-ann', { action: 'checkpoint', game: 'breach', add: r.log }, S + r.end + 800);
  assert.deepEqual([c2.done, c2.layer, c2.points, c2.end], [true, 15, 100, 'granted']);
  assert.equal(JSON.stringify(c2).includes('150'), false, 'never the taps');
  const fin = await D('br-ann', { action: 'finish', game: 'breach', result: { score: 3 } }, S + r.end + 1500);
  assert.equal(fin.score, 100, 'the server\'s replay — the claim is never read'); assert.equal(fin.counted, true);
  assert.equal(await val(`dly/breach/${day}/r/${pid}`), 100);
  assert.equal(await val(`pstats/${pid}/pa/gf/breach-crack`), 1, 'THE CARD\'s flag — from the server\'s own replay');
  const owned = JSON.stringify(await val(`pstats/${pid}`));
  assert.ok(owned.includes('card-itseesyou'), 'IT SEES YOU — awarded by the server (the card-unlock path every game uses)');
  // TAP A TICKET → THE LOCKED SCREEN + THE FILE
  const e1 = await D('br-ann', { action: 'ended', game: 'breach' }, S + r.end + 3000);
  assert.deepEqual([e1.run.layer, e1.run.points, e1.run.end, e1.run.granted], [15, 100, 'granted', true]);
  const f = e1.run.file;
  assert.ok(f && f.n === 1 && f.of === 6, 'FILE 1 / 6 — the first one unlocked');
  assert.deepEqual(f.coords, STAND); assert.match(f.img, /^data:image\/webp;base64,/);
  const seen = await val(`bseen/${pid}`);
  assert.equal(seen.d[day], seen.l); assert.equal(Object.keys(seen.d).length, 1);
  const e2 = await D('br-ann', { action: 'ended', game: 'breach' }, S + r.end + 60_000);
  assert.deepEqual(e2.run.file, f, 'the same file on every reopen that day');
  assert.deepEqual(await val(`bseen/${pid}`), seen, 'nothing more recorded');
  // THE TIE-BREAK on the day's list: the run's total answer time
  const top = await val(`dly/breach/${day}/t`);
  assert.ok(JSON.stringify(top).includes(String(150 * 280)), 'the day\'s list carries t = the total answer time');
});

test('ONE TRY: START after the finish = done, nothing new; a checkpoint = finished; a reload never opens a second run', async () => {
  const s = await D('br-ann', { action: 'start', game: 'breach' }, NOW + 3600_000);
  assert.equal(s.done, 100); assert.equal(s.run.done, true); assert.equal(s.run.end.points, 100);
  await rejects(D('br-ann', { action: 'checkpoint', game: 'breach', add: 's1' }, NOW + 3600_000), 409, 'finished');
});

test('A LOSS: scored where it stood, no file, no card — `ended` shows the numbers only; the seen list untouched', async () => {
  await ensure('br-cat', 'CAT'); const pid = await pidOf('br-cat');
  const { fin, S, r } = await play('br-cat', NOW + 60_000, { wrongAt: 33 });
  assert.equal(fin.score, pointsOf(33));
  const e = await D('br-cat', { action: 'ended', game: 'breach' }, S + r.end + 5000);
  assert.equal(e.run.granted, false); assert.equal(e.run.end, 'wrong'); assert.equal(e.run.file, undefined);
  assert.equal(await val(`bseen/${pid}`), null); assert.equal(await val(`pstats/${pid}/pa/gf/breach-crack`), null);
});

test('FORGED + IMPOSSIBLE: a log ahead of the server\'s clock, out of step, superhuman — refused (422 / 409), nothing stored', async () => {
  await ensure('br-dan', 'DAN'); const pid = await pidOf('br-dan'), day = streakDay(NOW);
  const { seed, S } = await begin('br-dan', NOW + 120_000);
  const r = botRun(seed);
  await rejects(D('br-dan', { action: 'checkpoint', game: 'breach', add: r.log }, S + 20_000), 422, 'ahead_of_clock');
  const fast = botRun(seed, { gap: 20 });
  await rejects(D('br-dan', { action: 'checkpoint', game: 'breach', add: fast.log }, S + fast.end + 900), 422, 'too_fast');
  await rejects(D('br-dan', { action: 'checkpoint', game: 'breach', add: 'k1.5' }, S + 4900), 409, 'out_of_step');
  assert.equal((await val(`dly/breach/${day}/p/${pid}`)).ev, 's4000', 'nothing stored past the server\'s own start');
  await D('br-dan', { action: 'checkpoint', game: 'breach', add: packLog(r.ev.slice(0, 10)) }, S + r.ev[9].at + 100);
  const other = r.ev.slice(0, 10); other[4] = { ...other[4], at: other[4].at + 1 };
  await rejects(D('br-dan', { action: 'checkpoint', game: 'breach', add: packLog(other) }, S + r.ev[9].at + 200), 409, 'out_of_step');
  assert.equal((await val(`dly/breach/${day}/p/${pid}`)).ev, packLog(r.ev.slice(0, 10)), 'what the server holds is never taken back');
});

test('THE FREE RETURN through START: a dead page\'s leave is recorded at the last moment heard — the run goes on; the second = LOCKED OUT', async () => {
  await ensure('br-eve', 'EVE'); const pid = await pidOf('br-eve'), day = streakDay(NOW);
  const { s, seed, S } = await begin('br-eve', NOW + 180_000);
  const r = botRun(seed), part = r.ev.slice(0, 25);
  await D('br-eve', { action: 'checkpoint', game: 'breach', add: packLog(part) }, S + part[24].at + 100);
  const s2 = await D('br-eve', { action: 'start', game: 'breach' }, S + part[24].at + 40_000);   // (the reload)
  const ev2 = parseLog(s2.run.ev);
  assert.deepEqual(ev2.slice(0, 25), part); assert.deepEqual(ev2[25], { t: 'leave', at: part[24].at }); assert.equal(s2.run.done, false);
  assert.equal(s2.startedAt, s.startedAt, 'the same try, the same clock');
  // the second reload with the run live again → LOCKED OUT, finished; FINISH scores it
  const back = { t: 'back', at: part[24].at + 41_000 }, more = [...ev2, back];
  await D('br-eve', { action: 'checkpoint', game: 'breach', add: packLog(more) }, S + back.at + 100);
  const s3 = await D('br-eve', { action: 'start', game: 'breach' }, S + back.at + 30_000);
  assert.equal(s3.run.done, true); assert.equal(s3.run.end.end, 'left');
  const fin = await D('br-eve', { action: 'finish', game: 'breach' }, S + back.at + 31_000);
  assert.ok(fin.score < 100 && fin.score >= 10);
  assert.equal(await val(`dly/breach/${day}/r/${pid}`), fin.score);
});

test('THE HOLD: a superhuman full crack is HELD — scored, no file, no card until the RELEASE', async () => {
  await ensure('br-fox', 'FOX'); const pid = await pidOf('br-fox');
  const { fin, S, r } = await play('br-fox', NOW + 240_000, { gap: 110 });
  assert.equal(fin.score, 100); assert.equal(fin.held, true);
  const e = await D('br-fox', { action: 'ended', game: 'breach' }, S + r.end + 5000);
  assert.equal(e.run.granted, true); assert.equal(e.run.file, undefined, 'a held run gets no file');
  assert.equal(await val(`bseen/${pid}`), null); assert.equal(await val(`pstats/${pid}/pa/gf/breach-crack`), null, 'the card waits for the RELEASE');
});

test('NO KEY = NO FILE: the numbers still show, nothing recorded; with the key back the reopen hands the file', async () => {
  await ensure('br-gus', 'GUS'); const pid = await pidOf('br-gus');
  const { S, r } = await play('br-gus', NOW + 300_000);
  delete process.env.BREACH_FILES_KEY; forgetFiles();
  try {
    const e = await D('br-gus', { action: 'ended', game: 'breach' }, S + r.end + 5000);
    assert.equal(e.run.points, 100); assert.equal(e.run.file, undefined); assert.equal(await val(`bseen/${pid}`), null);
    // a WRONG key (rotated in Vercel, say): the files don't open — no file, and NO pick used up (the review)
    process.env.BREACH_FILES_KEY = newKey(); forgetFiles();
    const w = await D('br-gus', { action: 'ended', game: 'breach' }, S + r.end + 5500);
    assert.equal(w.run.file, undefined); assert.equal(await val(`bseen/${pid}`), null, 'nothing recorded');
  } finally { process.env.BREACH_FILES_KEY = KEY; forgetFiles(); }
  const e2 = await D('br-gus', { action: 'ended', game: 'breach' }, S + r.end + 6000);
  assert.equal(e2.run.file.n, 1);
});

test('THE SIX FILES: a cracking player gets a NEW file each BREACH day until all six — then a new cycle; FILE n / 6 counts the different ones', async () => {
  await ensure('br-hal', 'HAL'); const pid = await pidOf('br-hal');
  const files = [];
  for (let i = 0; i < 7; i++) {
    const at = NOW + (i + 1) * 2 * DAY;
    const { S, r } = await play('br-hal', at, { gap: 300 });
    const e = await D('br-hal', { action: 'ended', game: 'breach' }, S + r.end + 4000);
    const seen = await val(`bseen/${pid}`), day = streakDay(at);
    files.push(seen.d[day]);
    assert.equal(e.run.file.n, Math.min(6, i + 1), `day ${i + 1}: FILE ${Math.min(6, i + 1)} / 6`);
    assert.match(e.run.file.img, /^data:image\/webp;base64,/);
  }
  assert.deepEqual(files.slice(0, 6).sort(), [1, 2, 3, 4, 5, 6], 'six days: the six files, each once');
  assert.notEqual(files[6], files[5], 'the new cycle never opens on the file just given');
  // the picture IS that file's (each stand-in is its own bytes)
  const e = await D('br-hal', { action: 'ended', game: 'breach' }, NOW + 7 * 2 * DAY + 600_000);
  const img = Buffer.from(e.run.file.img.split(',')[1], 'base64');
  assert.equal(img[4], files[6]);
});

test('THE DAY\'s CLOSE: an unfinished run is settled where it stood (scored, never a file)', async () => {
  await ensure('br-ivy', 'IVY'); const pid = await pidOf('br-ivy');
  const at = NOW + 20 * DAY, { seed, S } = await begin('br-ivy', at);
  const r = botRun(seed), part = r.ev.slice(0, 15);
  await D('br-ivy', { action: 'checkpoint', game: 'breach', add: packLog(part) }, S + part[14].at + 100);
  const day = streakDay(at), next = dayStartAt(dayOf(dayNum(day) + 1)) + 60_000;
  const fin = await settleRun({ pid, cart: BREACH_DAILY, day, now: next, force: true });
  assert.ok(fin && fin.score >= 10 && fin.score < 100, `settled: ${fin && fin.score}`);
  assert.equal(await val(`bseen/${pid}`), null);
});

// ---- BREACH P4b — P4a's REVIEWER NOTE (the BREACH chat, Dec 20 7:30 am): the hand-out + the locked win read the run's OWN BREACH day
test('P4b — A CRACK FINISHED JUST PAST 4 AM: the run started on its day, its FINISH + `ended` name THAT day — the file is handed (today\'s alone would never find it); a made-up day is refused', async () => {
  await ensure('br-joy', 'JOY'); const pid = await pidOf('br-joy');
  const d0 = streakDay(NOW + 30 * DAY), turn = dayStartAt(dayOf(dayNum(d0) + 1)), d1 = dayOf(dayNum(d0) + 1);
  const r0 = botRun((await breachDay(d0)).seed, { gap: 300 });
  const at = turn - r0.end + 60_000;                                  // (it starts before the 4 am turn and ENDS a minute past it)
  const { s, seed, S } = await begin('br-joy', at, 4000);
  assert.equal(s.day, d0); assert.ok(Number(s.startedAt) < turn, 'started on its own BREACH day');
  const r = botRun(seed, { gap: 300 });
  const c = await D('br-joy', { action: 'checkpoint', game: 'breach', add: r.log, day: d0 }, S + r.end + 900);
  assert.ok(c.done && c.points === 100 && S + r.end + 900 > turn, 'the crack lands AFTER the 4 am turn');
  const fin = await D('br-joy', { action: 'finish', game: 'breach', result: null, day: d0 }, S + r.end + 1500);
  assert.equal(fin.score, 100);
  await rejects(D('br-joy', { action: 'ended', game: 'breach' }, S + r.end + 3000), 409, 'not_finished');   // (today = the NEW day: nothing there — the old bug)
  const e = await D('br-joy', { action: 'ended', game: 'breach', day: d0 }, S + r.end + 3000);
  assert.equal(e.day, d0); assert.equal(e.run.granted, true);
  assert.ok(e.run.file && e.run.file.n >= 1 && /^data:image\/webp;base64,/.test(e.run.file.img), 'its OWN day → THE FILE');
  assert.equal((await val(`bseen/${pid}`)).d[d0], e.run.file.n > 0 ? (await val(`bseen/${pid}`)).d[d0] : null);
  await rejects(D('br-joy', { action: 'ended', game: 'breach', day: dayOf(dayNum(d1) - 5) }, S + r.end + 4000), 400, 'bad_day');
  await rejects(D('br-joy', { action: 'ended', game: 'breach', day: 'd2026x' }, S + r.end + 4000), 400, 'bad_day');
  await rejects(D('br-joy', { action: 'ended', game: 'breach', day: dayOf(dayNum(d1) + 1) }, S + r.end + 4000), 400, 'bad_day');
});

test('P4b — A RELEASED HOLD, days later: the RELEASE marks the day (bseen r) → START lists it (`unlocked`) → `ended` on THAT day hands the file ONCE with `unlocked` (the phone\'s FILE UNLOCKED), then the same file plainly; a loss released marks nothing', async () => {
  await ensure('br-kim', 'KIM'); const pid = await pidOf('br-kim');
  const at = NOW + 40 * DAY, day = streakDay(at);
  const { fin, S, r } = await play('br-kim', at, { gap: 110 });
  assert.equal(fin.held, true, 'a superhuman crack: HELD');
  const e0 = await D('br-kim', { action: 'ended', game: 'breach' }, S + r.end + 3000);
  assert.equal(e0.run.held, true, '`held` — the terminal says FILE UNDER REVIEW'); assert.equal(e0.run.file, undefined);
  const later = at + 2 * DAY;   // (the next BREACH day — THE ALTERNATING PAIRS)
  const rel = await releaseDay({ pid, game: 'breach', day, now: later });
  assert.equal(rel.score, 100);
  assert.ok((await val(`bseen/${pid}/r/${day}`)) > 0, 'the release marks the day: its file waits for the next open');
  assert.equal(await val(`pstats/${pid}/pa/gf/breach-crack`), 1, 'THE CARD after the RELEASE');
  // a later BREACH day: START names the released day
  const s2 = await D('br-kim', { action: 'start', game: 'breach' }, later + 1000);
  assert.deepEqual(s2.run.unlocked, [day], 'START: `unlocked` — the released day');
  const e1 = await D('br-kim', { action: 'ended', game: 'breach', day }, later + 2000);
  assert.equal(e1.day, day); assert.equal(e1.run.unlocked, true, 'the FIRST hand-out: `unlocked` (the one-time FILE UNLOCKED)');
  assert.ok(e1.run.file && /^data:image\/webp;base64,/.test(e1.run.file.img));
  assert.ok((await val(`bseen/${pid}/r/${day}`)) > 0, 'the mark STAYS until the phone says it showed it (a leave in the intro never loses the file — the review)');
  const e1b = await D('br-kim', { action: 'ended', game: 'breach', day, seen: 1 }, later + 2500);
  assert.equal(e1b.run.unlocked, undefined); assert.deepEqual(e1b.run.file, e1.run.file, 'SEEN: the same file, the mark off');
  assert.equal(await val(`bseen/${pid}/r/${day}`), null, 'the mark taken off once SHOWN');
  const e2 = await D('br-kim', { action: 'ended', game: 'breach', day }, later + 3000).catch(x => x);
  assert.equal(e2.status, 400, 'the released day is no longer open to `ended` (it lives in the player\'s files)');
  const s3 = await D('br-kim', { action: 'start', game: 'breach' }, later + 4000);
  assert.equal(s3.run.unlocked, undefined, 'START names it no more');
  // a released LOSS (never a crack) marks nothing
  const { S: S2, r: r2 } = await play('br-kim', later + 2 * DAY, { gap: 110, wrongAt: 40 });
  void S2; void r2;
  assert.equal(await val(`bseen/${pid}/r`), null);
});
