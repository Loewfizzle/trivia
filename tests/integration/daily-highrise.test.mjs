// HIGH RISE DAILY A — THE HIGH RISE DAILY, THE SERVER HALF on the emulators (/api, no browser; docs/highrise.md "THE DAILY"):
//   start → the tap chunks on the leg's proof node (server-stamped — written here as the database would stamp them) → a HOLD (a hidden page's
//   next start: the leg closed, the slab's entry from what the SERVER has, a new leg) → finish: the server's floors = the phone's · refused:
//   a 2nd run, a 4th hold, a chunk after FIN, a chunk from another day · the close scores an abandoned run · DAILY POINTS · DAILY BEST ·
//   THE ROOM WINS' free hold · forged chunks · THE PRUNE.
//   cd tests/integration && node --test daily-highrise.test.mjs        (the emulators running — its OWN file: it opens the OFF row)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '20000';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_TEST_OFF = 'highrise';     // (HIGH RISE's daily row ships OFF — opened here only, on the emulators)

import { withParty, party } from './kit/party.mjs';
import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, settleRun, forgetPids } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies } from '../../api/_lib/dailies.js';
import { forgetHrDays, HIGHRISE_DAILY } from '../../api/_lib/highrise-daily.js';
import { sweepRuns, forgetSwept, forgetClosed } from '../../api/_lib/daily-close.js';
import { todaysDailies } from '../../js/core/daily.js';
import { dayStartAt, dayNum, dayOf } from '../../js/core/streak.js';
import { createRun, stepTo, tap, hold, isOver, resultOf, endBy } from '../../js/games/highrise/engine.js';
import { gaussBot } from '../../js/games/highrise/bot.js';
import { packFrom } from '../../js/games/highrise/proof.js';
import { TICK_HZ } from '../../js/games/highrise/tuning.js';
import { LEAD_MS, HOLDS, standAfter, hrScore, hrFloors, legEnd, dayRules, ENDLESS_DAY, MARK_AT, markToken, GRANT_MS, CHUNKS_MAX } from '../../js/games/highrise/held.js';
import { dailyPoints } from '../../js/core/daily-points.js';
import { towerScore, dayTwist } from '../../js/games/highrise/logic.js';
import { dayGoals, goalOf, goalWords, runStats, starBits, STARS_DAY } from '../../js/games/highrise/stars.js';

const NOW = Date.UTC(2026, 10, 21, 18, 0, 0);   // Sat Nov 21 2026, 1 pm Eastern
const DAY = 86_400_000, WEEK_AGO = NOW - 30 * DAY;
// (THE SECURITY PASS: `testHrAntiCheat` cleared too — e2e-highrise / e2e-highrise-match leave it false (their dead-on bots); THE HOLD's case here needs the code's own ON — a run after them went red)
const NODES = ['testHrAntiCheat', 'profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetHrDays(); clearSwitchCache(); loadDailies(); forgetClosed(); forgetSwept(); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, at = WEEK_AGO) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', at);
const D = withParty((uid, body, at) => dailyAction(uid, body, at));   // (THE HARDENING PASS — D2: a `pause { room }` meets a REAL party — kit/party.mjs)
const rejects = async (p, status, code) => {
  try { await p; } catch (e) { assert.equal(e.status, status, `${code}: status ${e.status} ${e.code} (${e.message})`); if (code) assert.equal(e.code, code); return e; }
  assert.fail(`expected ${status} ${code}`);
};
const pidOf = uid => val(`uids/${uid}`);
const msOf = ticks => Math.round(ticks * 1000 / TICK_HZ);

/**
 * A PHONE playing ONE LEG: from the server's answer (the seed, the log so far, the leg's GO + tick T) the run rebuilt (held.js#standAfter —
 * the phone's own rebuild), then a bot plays on; each tap's chunk uploaded the moment it lands (stamped GO + its local time + lag — what the
 * database's server timestamp would say). floors = stop after this many more floors (the page hidden there); lose = the LAST tap's chunk
 * never lands (hidden right after it). → { run (the phone's), end (the server time it stopped), taps (play ticks) }
 */
async function playLeg(answer, { sigma = 25, floors = Infinity, lose = false, lag = 120, warp = 1, botSeed = 'b', script = null } = {}) {
  const { seed, go, t: T, path, ev } = answer.run;
  const run = standAfter(seed, ev, answer.run.rs), bot = script || gaussBot({ sigmaMs: sigma, seed: `${botSeed}:${answer.run.leg}` }), taps = [];   // (ENDLESS: the day's rule set — the server's word)
  const f0 = run.floor;
  while (!isOver(run) && run.floor - f0 < floors) {
    stepTo(run, run.s0);
    if (run.st !== 'slide') break;
    const t = bot(run);
    if (!tap(run, t)) break;
    taps.push(t);
  }
  const patch = {};
  const send = lose ? taps.slice(0, -1) : taps;
  send.forEach((t, k) => { patch[`${path}/c/${k}`] = { s: packFrom(send.map(x => x - T), k, k + 1), at: go + Math.round(msOf(t - T) * warp) + lag }; });
  if (Object.keys(patch).length) await ref('/').update(patch);
  const last = taps.length ? taps[taps.length - 1] : T;
  return { run, taps, sent: send.length, end: go + msOf(last - T) + lag + 50, endAll: go + msOf((isOver(run) ? run.end : last) - T) + lag + 400 };
}
/** THE SECURITY PASS — the phone's HOLD MARK on a leg (after the `sent` chunks playLeg wrote): the hide `hideMs` after the leg's last tap (its
 *  local tick), the mark's chunk stamped `lag` ms after the hide. `tick` = a hide tick of its own (local). → { at (the hide's server time), t } */
async function markLeg(answer, p, { hideMs = 400, lag = 150, tick = null } = {}) {
  const { go, t: T, path } = answer.run, last = p.taps.length ? p.taps[p.sent - 1] - T : 0;
  const t = tick != null ? tick : Math.max(0, last + Math.round(hideMs * TICK_HZ / 1000));
  await ref(`${path}/c/${p.sent}`).set({ s: markToken(t), at: go + msOf(t) + lag });
  return { at: go + msOf(t) + lag, t };
}
/** the phone's end of a leg: `e` = the server's time (the rules: once, inside the leg's window) */
const writeEnd = (path, at) => ref(`${path}/e`).set(at);

test('HIGH RISE\'s daily opens only through the test opener (its row ships OFF); START = ONE SHOT: the seed from THE DAILY SECRET, the server\'s GO, leg 0 opened', async () => {
  assert.ok(todaysDailies().includes('highrise'), 'opened by DAILY_TEST_OFF on the emulators');
  await ensure('hd-ann', 'HiAnn');
  const s = await D('hd-ann', { action: 'start', game: 'highrise' }, NOW);
  assert.ok(s.run && /^h\d+$/.test(s.run.seed), 'a seed (the HMAC of THE DAILY SECRET)');
  assert.equal(s.run.go, NOW + LEAD_MS, 'tick 0 = the start + the 3 · 2 · 1 (the SERVER\'s clock)');
  assert.equal(s.run.z, legEnd(s.run.go, 0)); assert.equal(s.run.rs, 'classic', 'ENDLESS: a day before the day line plays classic (the server’s word to the phone)');
  assert.deepEqual([s.run.leg, s.run.t, s.run.left, s.run.ev], [0, 0, HOLDS, []]);
  assert.equal(s.run.path, `dly/highrise/${s.day}/w/hd-ann/0`);
  assert.deepEqual(await val(s.run.path), { go: s.run.go, z: s.run.z, p: await pidOf('hd-ann') }, 'the leg node opened by the SERVER (go + z + its profile — THE FIX PASS S5)');
  await ensure('hd-bob', 'HiBob');
  const b = await D('hd-bob', { action: 'start', game: 'highrise' }, NOW + 5000);
  assert.equal(b.run.seed, s.run.seed, 'everyone gets the same course');
});

test('A FULL RUN: start → the tap chunks → finish: the SERVER\'s floors = the phone\'s; the streak + XP once; DAILY POINTS + DAILY BEST; a 2nd run refused (start answers the day\'s score)', async () => {
  const uid = 'hd-cal'; await ensure(uid, 'HiCal');
  const pid = await pidOf(uid);
  const s = await D(uid, { action: 'start', game: 'highrise' }, NOW + 60e3);
  const p = await playLeg(s, { sigma: 25, botSeed: 'cal' });
  await writeEnd(s.run.path, p.endAll);
  const xp0 = (await val(`pstats/${pid}/xp`)) || 0;
  const f = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 100);
  const L = resultOf(p.run);
  // DAILY RUNS COUNT ON THE BOARDS (Dec 7): the day's run = a proven run on TALLEST TOWER (highrise-solo) — the tower's sort number, THE AVERAGE's
  // floors, the board's row, the cards — and the XP is the daily's alone
  const sb = await val(`pstats/${pid}`), tower = towerScore(L.floor, L.perfects, L.tick);
  assert.equal(sb.b['highrise-solo'].a, tower, `TALLEST TOWER = the judged run (${L.floor} floors)`); assert.equal(await val(`lb/highrise-solo/all/${pid}`), tower);
  assert.deepEqual(sb.av['highrise-solo'], { [s.day]: [1, L.floor] }, 'THE AVERAGE takes the FLOORS'); assert.ok(sb.dr[`highrise_${s.day}_0`]);
  assert.equal(sb.xp - xp0, f.outcome.xp.total, 'the XP = the daily XP alone, once'); assert.equal(f.credit.pbs[0].b, 'highrise-solo', 'the finish says NEW BEST');
  if (L.floor >= 60) assert.equal(sb.pa.gf['highrise-clouds'], 1, 'ABOVE THE CLOUDS from the replay');
  assert.equal(f.score, hrScore(L.floor, L.perfects, L.tick), `the server's replay = the phone's run (${L.floor} floors, ${L.perfects} perfects)`);
  assert.equal(f.counted, true); assert.ok(f.outcome && f.outcome.xp.total > 0, 'the XP, once');
  assert.equal(f.first, true, 'DAILY BEST: the first ever');
  assert.equal(await val(`pstats/${pid}/dp/d/${s.day}/g/highrise`), dailyPoints('highrise', f.score, s.day), 'DAILY POINTS from the one table');
  assert.equal((await val(`pstats/${pid}/db/highrise`)).s, f.score, 'DAILY BEST = the server-kept best');
  const rec = await val(`dly/highrise/${s.day}/p/${pid}`);
  assert.equal(rec.f, L.floor); assert.equal(rec.o, 'fin'); assert.ok(rec.e);
  // ONE SHOT: the next start answers the day's score, no run
  const again = await D(uid, { action: 'start', game: 'highrise' }, p.endAll + 5000);
  assert.equal(again.done, f.score); assert.equal(again.run, null);
  const f2 = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 6000);
  assert.equal(f2.score, f.score); assert.equal(f2.again, true, 'finish again: idempotent');
  assert.deepEqual(await val(`pstats/${pid}`), sb, 'finish again: nothing more on the board (once a run)');
  // a chunk after FIN never counts (the rules refuse it on the phone — the admin write here: the server never reads past the end either)
  // `ended` (TAP A TICKET): the judge's own numbers
  const e = await D(uid, { action: 'ended', game: 'highrise' }, p.endAll + 7000);
  assert.equal(e.run.f, L.floor); assert.equal(e.run.p, L.perfects);
  // … + the tower's picture (Nov 29): SHARE TODAY's own inputs — never the seed, never a tick
  assert.deepEqual(Object.keys(e.run.s).sort(), ['c', 'day', 'f', 'nb', 'p', 'pf', 'w', 'x']); assert.equal(e.run.s.w.length, L.floor); assert.equal(e.run.s.f, L.floor);
  // SHARE TODAY's inputs (spoiler-free)
  const t = await D(uid, { action: 'today', share: true }, p.endAll + 8000);
  const sh = t.share.highrise;
  assert.equal(sh.f, L.floor); assert.equal(sh.w.length, L.floor); assert.equal(sh.pf.reduce((a, b) => a + b, 0), L.perfects);
  assert.ok(!('seed' in sh) && !('ev' in sh), 'no seed, no tap');
  assert.equal(t.mine.highrise, f.score); assert.ok(t.best.highrise && t.best.highrise.best.s === f.score);
  // EVERYONE ON SCORES: the counted finish in the day's list (a public face, the score once you have played)
  const ev = await D(uid, { action: 'every', game: 'highrise' }, p.endAll + 9000);
  assert.ok(ev.every.highrise.played); assert.ok(ev.every.highrise.rows.some(r => r.me && r.v === f.score), 'YOUR row on EVERYONE');
});

test('THE HELD RUN: a hidden page RESUMES (a hold used) — from the last tap the SERVER has (a lost tap is gone); the slab enters at its own entry after the 3 · 2 · 1; 3 holds, then a hide ENDS the run (scored, counted); the floors = the phone\'s', async () => {
  const uid = 'hd-dee'; await ensure(uid, 'HiDee');
  const pid = await pidOf(uid);
  let s = await D(uid, { action: 'start', game: 'highrise' }, NOW + 120e3);
  let p = await playLeg(s, { floors: 12, lose: true, botSeed: 'dee' });   // (hidden right after a tap whose chunk never landed)
  let at = p.end + 30e3;
  const leg0 = s.run.path;
  for (let h = 1; h <= HOLDS; h++) {
    const r = await D(uid, { action: 'start', game: 'highrise' }, at);
    assert.equal(r.run.leg, h, `hold ${h}: a new leg`); assert.equal(r.run.held, 1); assert.equal(r.run.left, HOLDS - h);
    assert.equal(r.run.go, at + LEAD_MS, 'the slab enters after the 3 · 2 · 1');
    const prev = standAfter(r.run.seed, r.run.ev);
    assert.equal(r.run.t, prev.s0, 'the slab that was swinging enters at its own entry (no run time lost)');
    if (h === 1) {
      assert.equal(r.run.ev.length, p.taps.length - 1, 'the tap the server never got is GONE with the hold');
      assert.ok(Number.isFinite(await val(`${leg0}/e`)), 'the old leg CLOSED by the server (no queued chunk lands after the hold)');
    }
    s = r;
    p = await playLeg(s, { floors: 10, botSeed: 'dee' });
    at = p.end + 15e3;
  }
  // the 4th hide: no hold left → the run ENDS at its last server tap (the phone's own FIN never came) — the next start says so + scores it
  const r4 = await D(uid, { action: 'start', game: 'highrise' }, at);
  assert.equal(r4.run, null); assert.equal(r4.ended, 'holds', 'a 4th hold refused: the run ended');
  const rec = await val(`dly/highrise/${s.day}/p/${pid}`);
  // the phone's own view of the whole run (every leg's kept taps) = the server's floors
  const phone = createRun({ seed: s.run.seed, mode: 'daily' });
  for (const x of [...s.run.ev, ...p.taps]) { if (typeof x === 'number') tap(phone, x); else hold(phone, x.t, !!x.r); }
  stepTo(phone, endBy(phone, phone.t));
  assert.equal(rec.f, phone.floor, `the server's floors = the phone's (${phone.floor})`);
  assert.equal(rec.h, HOLDS); assert.equal(rec.o, 'holds');
  assert.equal(r4.done, hrScore(phone.floor, phone.perfects, phone.at)); assert.equal(r4.fin.counted, true);
  assert.equal(await val(`dly/highrise/${s.day}/r/${pid}`), r4.done);
  // HIGH RISE GO FIX — a HELD RUN (lock → resume) is not a held DAY (HIGH RISE has no review HOLD): counted, in no non-counting list, its
  // ticket's `gated` never set — COUNTS FROM TOMORROW is a same-day profile's alone
  assert.equal(await val(`dly/highrise/${s.day}/x/${pid}`), null, 'held three times + finished: on no non-counting list');
  const t = await D(uid, { action: 'today' }, at + 60e3);
  assert.equal(t.mine.highrise, r4.done); assert.ok(!t.gated.highrise, 'its ticket never reads COUNTS FROM TOMORROW');
  const nu = 'hd-newb'; await ensure(nu, 'HiNewb', NOW + 60e3);
  let n = await D(nu, { action: 'start', game: 'highrise' }, NOW + 120e3), np = await playLeg(n, { floors: 4, botSeed: 'newb' });
  n = await D(nu, { action: 'start', game: 'highrise' }, np.end + 20e3); np = await playLeg(n, { floors: 4, botSeed: 'newb' });
  await writeEnd(n.run.path, np.endAll);
  const nf = await D(nu, { action: 'finish', game: 'highrise' }, np.endAll + 8e3), nt = await D(nu, { action: 'today' }, np.endAll + 60e3);
  assert.equal(nf.counted, false, 'a SAME-DAY profile (the same held run): not counted'); assert.equal(nt.gated.highrise, 'new', '… its ticket says COUNTS FROM TOMORROW');
});

test('THE ANTI-CHEAT PASS — THE HOLD on a day: a perfect-timing script\'s day (held + resumed on the way) is HELD — XP + the streak paid, out of the histogram / the top / the points / DAILY BEST, the row on ffheld/ (once); `today` says checked (YOUR SCORE IS BEING CHECKED), never countsFrom; /admin\'s RELEASE puts the day back + credits TALLEST TOWER (DAILY RUNS COUNT ON THE BOARDS)', async () => {
  const uid = 'hd-bot'; await ensure(uid, 'HiBot'); const pid = await pidOf(uid);
  const script = r => Math.round(r.s0 + r.S / 2), n0 = (await val('dly/highrise/d20261121/n')) || 0;
  let s = await D(uid, { action: 'start', game: 'highrise' }, NOW + 400e3), p = await playLeg(s, { floors: 25, script });
  s = await D(uid, { action: 'start', game: 'highrise' }, p.end + 20e3); p = await playLeg(s, { script });
  await writeEnd(s.run.path, p.endAll);
  const f = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 100), base = `dly/highrise/${s.day}`;
  assert.equal(hrFloors(f.score), 200); assert.deepEqual([f.counted, f.held, f.countsFrom], [false, true, undefined]); assert.ok(f.outcome.xp.total > 0, 'the XP is paid'); assert.ok(f.outcome.streak);
  assert.equal(await val(`${base}/x/${pid}`), 2); assert.equal((await val(`${base}/n`)) || 0, n0, 'out of the day\'s count'); assert.equal(await val(`pstats/${pid}/dp/d/${s.day}/g/highrise`), null, 'no points'); assert.equal(await val(`pstats/${pid}/db/highrise`), null, 'no DAILY BEST');
  const rec = await val(`${base}/p/${pid}`); assert.deepEqual([rec.hh, rec.hy], [1, 'exact']);
  const id = `dly_highrise_${s.day}_0_${pid}`, h = await val(`ffheld/${id}`);
  assert.ok(h && h.g === 'highrise' && h.bd === 'highrise-daily' && h.dy === 1 && h.f === 200 && /ON THE SAME TICK/.test(h.why), JSON.stringify(h));
  const t = await D(uid, { action: 'today', share: true }, p.endAll + 5000);
  assert.deepEqual([t.gated.highrise, t.checked.highrise, t.countsFrom, t.share.highrise.chk], ['held', true, undefined, 1]);
  const e = await D(uid, { action: 'ended', game: 'highrise' }, p.endAll + 6000); assert.equal(e.run.s.chk, 1, 'TAP A TICKET: its end screen says so');
  const f2 = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 7000); assert.deepEqual([f2.again, f2.held], [true, true]);
  const { heldRelease } = await import('../../api/_lib/held.js');
  assert.equal(await val(`pstats/${pid}/b/highrise-solo`), null, 'held: nothing on TALLEST TOWER'); assert.equal(await val(`pstats/${pid}/dr`), null);
  const r = await heldRelease(id, p.endAll + 9000); assert.deepEqual(r.pbs.map(x => x.b), ['highrise-solo'], 'the RELEASE: a new TALLEST TOWER');
  assert.equal(await val(`pstats/${pid}/b/highrise-solo/a`), towerScore(rec.f, rec.p, rec.k)); assert.deepEqual(await val(`pstats/${pid}/av/highrise-solo`), { [s.day]: [1, 200] }); assert.equal(await val(`ffheld/${id}`), null); assert.equal((await val(`pstats/${pid}/b`) || {})['highrise-daily'], undefined);
  // (THE RELEASE, Nov 29 — the whole matrix: daily-release.test.mjs) the DAY counts now: in the count, its points, DAILY BEST; no second XP; the ticket + SHARE no longer say CHECKED
  assert.equal(r.day.first, true); assert.equal(await val(`${base}/x/${pid}`), null); assert.equal(await val(`${base}/n`), n0 + 1); assert.ok(await val(`pstats/${pid}/dp/d/${s.day}/g/highrise`) > 0); assert.equal((await val(`pstats/${pid}/db/highrise`)).s, f.score);
  const t2 = await D(uid, { action: 'today', share: true }, p.endAll + 9500); assert.deepEqual([t2.gated.highrise, t2.share.highrise.chk], [undefined, undefined]); assert.ok(t2.place.highrise.p >= 1); assert.equal((await D(uid, { action: 'ended', game: 'highrise' }, p.endAll + 9600)).run.s.chk, undefined);
  await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 12000); const f3 = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 12500); assert.deepEqual([f3.counted, f3.held], [true, undefined]); assert.equal(await val(`ffheld/${id}`), null, 'a finish again never puts it back');
});

test('REFUSED: chunks AHEAD of the clock = no tower (0 floors — still the day\'s one shot) · a chunk on ANOTHER day\'s node never counts · a call naming a day two back = bad_day', async () => {
  const uid = 'hd-eve'; await ensure(uid, 'HiEve');
  const pid = await pidOf(uid);
  const s = await D(uid, { action: 'start', game: 'highrise' }, NOW + 200e3);
  const p = await playLeg(s, { warp: 0.5, botSeed: 'eve' });   // (a sped-up game: the taps reach the server faster than real time)
  await writeEnd(s.run.path, p.endAll);
  const f = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 100);
  assert.equal(hrFloors(f.score), 0, 'ahead of the clock: no tower');
  assert.equal((await val(`dly/highrise/${s.day}/p/${pid}`)).bad, 'ahead of the clock');
  // a chunk of YESTERDAY's node never counts today (another day's node — never read for this day's run)
  const uid2 = 'hd-fay'; await ensure(uid2, 'HiFay');
  const pid2 = await pidOf(uid2);
  const s2 = await D(uid2, { action: 'start', game: 'highrise' }, NOW + 300e3);
  const yday = dayOf(dayNum(s2.day) - 1);
  await ref(`dly/highrise/${yday}/w/${uid2}/0/c/0`).set({ s: '1c', at: s2.run.go + 500 });
  const p2 = await playLeg(s2, { sigma: 40, botSeed: 'fay' });
  await writeEnd(s2.run.path, p2.endAll);
  const f2 = await D(uid2, { action: 'finish', game: 'highrise' }, p2.endAll + 100);
  const L2 = resultOf(p2.run);
  assert.equal(f2.score, hrScore(L2.floor, L2.perfects, L2.tick), 'today\'s run = today\'s node only');
  // another day named by the call: refused (A RUN KEEPS ITS OWN DAY — today's or yesterday's only)
  await rejects(D(uid2, { action: 'finish', game: 'highrise', day: dayOf(dayNum(s2.day) - 2) }, p2.endAll + 200), 400, 'bad_day');
  void pid2;
});

test('THE ROOM WINS: a FREE hold (the room really started a game) — uses none of the 3; a fake / lonely room refused (DAILY B: + a game start id, + an OTHER player with a counted profile; ONE free hold a start, never an older start); a pause on a finished run refused', async () => {
  const uid = 'hd-gus'; await ensure(uid, 'HiGus');
  const pid = await pidOf(uid);
  const s = await D(uid, { action: 'start', game: 'highrise' }, NOW + 400e3);
  const p = await playLeg(s, { floors: 8, botSeed: 'gus' });
  await rejects(D(uid, { action: 'pause', game: 'highrise', day: s.day }, p.end + 100), 409, 'no_room_game');
  // (HIGH RISE DAILY B — THE FRESH-EYES REVIEW: a room one player made alone — status 'playing', a second uid with no counted profile, no
  //  game start id — paid 3 free holds; now refused)
  await ref('rooms/HRWX').set({ meta: { hostId: 'host', status: 'playing' }, players: { [uid]: { name: 'GUS', pid }, host: { name: 'HOST' } } });
  await rejects(D(uid, { action: 'pause', game: 'highrise', day: s.day, room: 'HRWX' }, p.end + 150), 409, 'no_room_game');
  const hpid = (await ensure('hd-gus-host', 'HiGusHost'), await pidOf('hd-gus-host'));
  const fresh = (await ensure('hd-gus-alt', 'HiGusAlt', p.end - 1000), await pidOf('hd-gus-alt'));   // (a same-day second account: not a party)
  await ref('rooms/HRWX').set({ meta: { hostId: 'host', status: 'playing', go: { at: p.end + 150, m: 'mhrwx1', g: 'overclock' } }, players: { [uid]: { name: 'GUS', pid }, host: { name: 'ALT', pid: fresh } } });
  await rejects(D(uid, { action: 'pause', game: 'highrise', day: s.day, room: 'HRWX' }, p.end + 180), 409, 'no_room_game');
  await ref('rooms/HRWX/players/host').set({ name: 'HOST', pid: hpid });
  const r = await D(uid, { action: 'pause', game: 'highrise', day: s.day, room: 'HRWX' }, p.end + 200);
  assert.equal(r.held, 1);
  const back = await D(uid, { action: 'start', game: 'highrise' }, p.end + 60e3);
  assert.equal(back.run.leg, 1); assert.equal(back.run.room, 1, 'the free hold'); assert.equal(back.run.left, HOLDS, 'none of the 3 used');
  // ONE free hold a game start: the same start again → room_used; a start from before this leg's GO → room_old
  await rejects(D(uid, { action: 'pause', game: 'highrise', day: s.day, room: 'HRWX' }, back.run.go + 2000), 409, 'room_used');
  await ref('rooms/HRWX/meta/go').set({ at: p.end + 170, m: 'mhrwx0', g: 'overclock' });
  await rejects(D(uid, { action: 'pause', game: 'highrise', day: s.day, room: 'HRWX' }, back.run.go + 2100), 409, 'room_old');
  const p2 = await playLeg(back, { botSeed: 'gus' });
  await writeEnd(back.run.path, p2.endAll);
  const f = await D(uid, { action: 'finish', game: 'highrise' }, p2.endAll + 100);
  assert.equal(f.score, hrScore(p2.run.floor, p2.run.perfects, p2.run.at));
  await rejects(D(uid, { action: 'pause', game: 'highrise', day: s.day, room: 'HRWX' }, p2.endAll + 200), 409, 'finished');
});

test('AN ABANDONED RUN is scored at its last server tap: `today` once it can\'t come back (its own FIN that never reached FINISH · no hold left + quiet) — never while a hold is left; THE DAY\'S CLOSE whatever its state', async () => {
  // (a) the phone's run ended (its leg's `e`) but FINISH never came → `today` scores it
  const a = 'hd-hal'; await ensure(a, 'HiHal');
  const sa = await D(a, { action: 'start', game: 'highrise' }, NOW + 500e3);
  const pa = await playLeg(sa, { botSeed: 'hal' });
  await writeEnd(sa.run.path, pa.endAll);
  const ta = await D(a, { action: 'today' }, pa.endAll + 30e3);
  assert.equal(ta.mine.highrise, hrScore(pa.run.floor, pa.run.perfects, pa.run.at), 'scored by `today`');
  // (a2 — HIGH RISE DAILY B, THE FRESH-EYES REVIEW: the phone's OWN end (the fuse — not in the log) with its FINISH blocked, then a START →
  //  the run ENDED there (scored), never a hold that revives it; the leg keeps saying it was the phone's (no `x` written over its `e`))
  const a2 = 'hd-hap'; await ensure(a2, 'HiHap');
  const s2a = await D(a2, { action: 'start', game: 'highrise' }, NOW + 520e3);
  const p2a = await playLeg(s2a, { floors: 3, botSeed: 'hap' });
  await writeEnd(s2a.run.path, p2a.end + 500);
  const again = await D(a2, { action: 'start', game: 'highrise' }, p2a.end + 4000);
  assert.ok(!again.run && again.done != null, `a START after the phone's own end: the run is over (${JSON.stringify({ run: !!again.run, done: again.done, ended: again.ended })})`);
  assert.equal(again.ended, 'fin');
  assert.equal((await val(s2a.run.path)).x ?? null, null, 'the phone’s end stays the phone’s');
  // (b) hidden mid-run WITH holds left: `today` never scores it — RESUME
  const b = 'hd-ivy'; await ensure(b, 'HiIvy');
  const pidB = await pidOf(b);
  const sb = await D(b, { action: 'start', game: 'highrise' }, NOW + 600e3);
  const pb = await playLeg(sb, { floors: 20, botSeed: 'ivy' });
  const tb = await D(b, { action: 'today' }, pb.end + 120e3);
  assert.equal(tb.mine.highrise, undefined, 'not scored while it can come back');
  // (THE RACE the E2E found: the app's `today` on the return, beside the resume's START that has just CLOSED the leg — the server's close
  //  (`x`) is never the phone's own FIN)
  await ref(`${sb.run.path}/x`).set('hold'); await ref(`${sb.run.path}/e`).set(pb.end + 121e3);
  const tb2 = await D(b, { action: 'today' }, pb.end + 122e3);
  assert.equal(tb2.mine.highrise, undefined, 'a leg the SERVER closed (a hold mid-resume) never ends the run');
  assert.equal(tb.started.highrise, true, 'RESUME on the ticket');
  // THE DAY'S CLOSE (two days on — force): scored at its last server tap
  await sweepRuns({ games: ['highrise'], now: dayStartAt(dayOf(dayNum(sb.day) + 2)) + 3600e3, settle: settleRun });
  const want = createRun({ seed: sb.run.seed, mode: 'daily' }); for (const t of pb.taps) tap(want, t); stepTo(want, endBy(want, want.t));
  assert.equal(await val(`dly/highrise/${sb.day}/r/${pidB}`), hrScore(want.floor, want.perfects, want.at), 'THE DAY\'S CLOSE: the floors to its last server tap');
  assert.equal((await val(`dly/highrise/${sb.day}/p/${pidB}`)).o, 'close');
  // (c) YESTERDAY's held run, not in play after 4 am: its start ends + scores it (a held run's day closed at its 4 am)
  const c = 'hd-jon'; await ensure(c, 'HiJon');
  const sc = await D(c, { action: 'start', game: 'highrise' }, NOW + 700e3);
  const pc = await playLeg(sc, { floors: 15, botSeed: 'jon' });
  const next = dayStartAt(dayOf(dayNum(sc.day) + 1)) + 3600e3;
  const rc = await D(c, { action: 'start', game: 'highrise', day: sc.day }, next);
  assert.equal(rc.day, sc.day, 'the run keeps its own day'); assert.equal(rc.ended, 'close'); assert.equal(rc.run, null);
  assert.equal(hrFloors(rc.done), pc.run.floor);
});

test('THE PRUNE: the leg nodes past 7 days are deleted, the run\'s record + the day\'s scores kept', async () => {
  const day = dayOf(dayNum('d20261121') - 9);
  await ref(`dly/highrise/${day}`).set({ w: { u1: { 0: { go: 1, z: 2 } } }, p: { pX: { f: 3 } }, r: { pX: 300099999 } });
  assert.equal(await HIGHRISE_DAILY.prune({ day, back: 9 }), 1);
  assert.equal(await val(`dly/highrise/${day}/w`), null); assert.ok(await val(`dly/highrise/${day}/p`)); assert.ok(await val(`dly/highrise/${day}/r`));
  assert.equal(await HIGHRISE_DAILY.prune({ day, back: 9 }), 0, 'once');
  assert.equal(await HIGHRISE_DAILY.prune({ day: dayOf(dayNum('d20261121') - 5), back: 5 }), 0, 'a recent day keeps them');
});

// THE FIX PASS — S5 (THE FABLE REVIEW): a SECOND PROFILE on the SAME phone (a restore key: the same uid, another pid) STARTs — the first
// profile's open leg is ENDED + JUDGED from its node as it stands before the path is taken; its next START is the run ended, never a new tower
test('THE FIX PASS — S5: a second profile on the same phone never wipes the open leg — the first run is ended + judged first, ONE SHOT kept', async () => {
  const uid = 'hd-shr';
  await ensure(uid, 'ShareOne');
  const p1 = await pidOf(uid);
  const T0 = NOW + 3 * 3600e3;
  const s1 = await D(uid, { action: 'start', game: 'highrise' }, T0);
  const a = await playLeg(s1, { sigma: 25, floors: 6, botSeed: 'shr1' });
  // the phone switches to ANOTHER profile (its restore key) — the same uid now names pid 2
  await ensure('hd-shr-2', 'ShareTwo');
  const p2 = await pidOf('hd-shr-2');
  await ref(`uids/${uid}`).set(p2); forgetPids();   // (the function's uid → pid memo: a restore re-reads it)
  const s2 = await D(uid, { action: 'start', game: 'highrise' }, a.end + 60e3);
  assert.equal(s2.run.path, s1.run.path, 'the same node path (the device’s uid, leg 0)');
  assert.equal((await val(s2.run.path)).p, p2, 'the node is profile 2’s now');
  const r1 = await val(`dly/highrise/${s1.day}/p/${p1}`);
  assert.ok(r1.e, 'profile 1’s run was ENDED before its node was taken');
  assert.equal(r1.f, a.run.floor, `… and JUDGED from its node as it stood: ${r1.f} floors kept (the phone's ${a.run.floor})`);
  // back on profile 1: its START is the run ended — never a fresh tower from floor 0
  await ref(`uids/${uid}`).set(p1); forgetPids();
  const back = await D(uid, { action: 'start', game: 'highrise' }, a.end + 120e3);
  assert.ok(!back.run || !back.run.go, `ONE SHOT kept: no new leg (${JSON.stringify(back).slice(0, 120)})`);
  await ref(`uids/${uid}`).set(p1);
});


// HIGH RISE ENDLESS (Dec 1 — THE DAY LINE: held.js#dayRules): a day from ENDLESS_DAY on plays the ENDLESS row — no finish, no 5:00: a σ 5 ms phone
// climbs past floor 200 and past 5:00 of play, held once on the way; the SERVER's floors = the phone's; the leg's window = the longest a run can last
test('ENDLESS — A DAY PAST THE DAY LINE: the run goes on past 200 + past 5:00 (held once), the server’s floors = the phone’s, DAILY POINTS 100 (200+ = the top)', async () => {
  const T = Date.UTC(2026, 11, 10, 18, 0, 0);   // (Thu Dec 10 2026, 1 pm Eastern — a FIXED clock past ENDLESS_DAY)
  const uid = 'hd-end'; await ensure(uid, 'HiEnd', T - 30 * DAY);
  const s = await D(uid, { action: 'start', game: 'highrise' }, T);
  assert.ok(s.day > ENDLESS_DAY && dayRules(s.day) === 'endless');
  assert.equal(s.run.rs, 'endless', 'the server names the day’s rule set'); assert.equal(s.run.z, legEnd(s.run.go, 0, 'endless'));
  assert.ok(s.run.z - s.run.go > 39 * 60e3, 'the leg’s window: the longest a run can last (≈ 39.5 min) + the grace — never a 5:00');
  const a = await playLeg(s, { sigma: 5, floors: 150, botSeed: 'end' });   // (the page hidden on floor 150: a hold)
  const r = await D(uid, { action: 'start', game: 'highrise' }, a.end + 30e3);
  assert.ok(r.run && r.run.leg === 1 && r.run.rs === 'endless', 'RESUMED on the same row');
  const b = await playLeg(r, { sigma: 5, botSeed: 'end' });
  assert.ok(b.run.floor > 200 && b.run.end > 5 * 60 * TICK_HZ && b.run.st === 'out', `past 200 + past 5:00 of play (${b.run.floor} floors · ${(b.run.end / TICK_HZ / 60).toFixed(1)} min)`);
  await writeEnd(r.run.path, b.endAll);
  const f = await D(uid, { action: 'finish', game: 'highrise' }, b.endAll + 100);
  const L = resultOf(b.run);
  assert.equal(f.score, hrScore(L.floor, L.perfects, L.tick), `the server's replay = the phone's run (${L.floor} floors)`);
  assert.equal(hrFloors(f.score), b.run.floor); assert.equal(dailyPoints('highrise', f.score, f.day), 100);
});

// DAILY RUNS COUNT ON THE BOARDS (Dec 7) — THE RECOUNT for HIGH RISE: a run whose credit is wiped (a day before the deploy) is re-judged from its legs
// and credited once; a second run changes nothing
test('THE RECOUNT (HIGH RISE): the one run re-judged from its legs → TALLEST TOWER + THE AVERAGE, once; never XP; a second run nothing', async () => {
  const { recountChunk } = await import('../../api/_lib/daily-recount.js');
  const pid = await pidOf('hd-cal'), keep = await val(`pstats/${pid}`);
  await ref(`pstats/${pid}`).update({ dr: null, av: null, b: null });
  const r = await recountChunk({ now: NOW + 3 * 86_400_000, budgetMs: 60e3 });
  assert.equal(r.done, true); assert.ok(r.counts.highrise.credited >= 1 && r.counts.highrise.judged >= 1, JSON.stringify(r.counts.highrise));
  const now1 = await val(`pstats/${pid}`);
  assert.deepEqual([now1.b['highrise-solo'], now1.av, now1.xp, now1.st, now1.cp], [keep.b['highrise-solo'], keep.av, keep.xp, keep.st, keep.cp], 'the same board + average the finish wrote — no XP, streak or play');
  const r2 = await recountChunk({ now: NOW + 3 * 86_400_000 + 60e3, budgetMs: 60e3 });
  assert.equal(r2.counts.highrise.credited, 0); assert.deepEqual(await val(`pstats/${pid}`), now1);
});

// ================================================================ HIGH RISE — THE SECURITY PASS (Dec 17 — D1 THE UN-MISS + D6 THE WRITE BOUND)
// A clock AFTER the cutover (held.js#MARK_AT — a FIXED test clock: TESTS ARE NEVER DATE-BOUND): Mon Dec 21 2026, noon New York.
const SEC = Date.UTC(2026, 11, 21, 17, 0, 0);
test('THE SECURITY PASS — the clock: SEC is past THE CUTOVER (MARK_AT), the tests above before it (their runs read as they always were)', () => {
  assert.ok(SEC > MARK_AT && NOW < MARK_AT);
});
/** a tap that ENDS the run from where the log stands (the review's probe: the engine is public) → its tick */
function fatalTick(seed, events, rs) {
  const at = standAfter(seed, events, rs); stepTo(at, at.s0);
  for (let t = at.s0 + 1; t < at.s0 + 400; t++) { const c = standAfter(seed, events, rs); stepTo(c, c.s0); if (tap(c, t) && isOver(c)) return t; }
  return null;
}

test('THE SECURITY PASS — D1 THE UN-MISS (the review\'s v3-hr-undo, in-process): a FATAL tap withheld, the page re-opened 0.3 s later → the run ENDS where the server last heard it — 6 floors, counted as 6 (red before: 3 misses undone, 18 floors)', async () => {
  const uid = 'hs-und'; await ensure(uid, 'HsUndo');
  const pid = await pidOf(uid);
  const s = await D(uid, { action: 'start', game: 'highrise' }, SEC);
  assert.equal(s.run.rs, dayRules(s.day));
  const p = await playLeg(s, { floors: 6, sigma: 22, botSeed: 'bob0' });
  assert.equal(p.run.floor, 6);
  const ft = fatalTick(s.run.seed, p.taps, s.run.rs), dead = standAfter(s.run.seed, p.taps, s.run.rs);
  stepTo(dead, dead.s0); tap(dead, ft);
  assert.ok(isOver(dead), 'the withheld tap ends the run on the phone');
  const again = await D(uid, { action: 'start', game: 'highrise' }, s.run.go + msOf(ft - s.run.t) + 300);
  assert.equal(again.run, null, 'no RESUME: the miss stands');
  assert.equal(again.ended, 'hold');
  const rec = await val(`dly/highrise/${s.day}/p/${pid}`);
  assert.deepEqual([rec.f, rec.o, rec.h], [6, 'hold', 0], 'the run ENDED at floor 6 — no hold spent');
  assert.equal(hrFloors(again.done), 6); assert.equal(again.fin.counted, true, 'counted as 6');
  const third = await D(uid, { action: 'start', game: 'highrise' }, s.run.go + 120e3);
  assert.equal(third.run, null); assert.equal(third.done, again.done, 'ONE SHOT: the day\'s score');
});

test('THE SECURITY PASS — HONEST HOLDS still resume: the mark landed 0.15 – 1.9 s after the hide → a hold (3 of them, the slab from its entry), the floors = the phone\'s; a 4th hide ENDS it as before', async () => {
  const uid = 'hs-hon'; await ensure(uid, 'HsHonest');
  const pid = await pidOf(uid);
  let s = await D(uid, { action: 'start', game: 'highrise' }, SEC + 10e3), p = await playLeg(s, { floors: 9, botSeed: 'hon' });
  const all = [...p.taps];
  for (const [h, lag] of [[1, 150], [2, 1200], [3, GRANT_MS - 100]]) {
    const m = await markLeg(s, p, { hideMs: 300 + 200 * h, lag });
    const r = await D(uid, { action: 'start', game: 'highrise' }, m.at + 30e3);
    assert.ok(r.run, `hold ${h} (the mark ${lag} ms after the hide): RESUMED (${JSON.stringify({ ended: r.ended })})`);
    assert.equal(r.run.leg, h); assert.equal(r.run.left, HOLDS - h);
    assert.equal(r.run.t, standAfter(r.run.seed, r.run.ev, r.run.rs).s0, 'the slab that was swinging enters at its own entry');
    assert.equal(r.run.ev.filter(x => typeof x === 'number').length, all.length, 'every tap the server had');
    s = r; p = await playLeg(s, { floors: 6, botSeed: 'hon' }); all.push(...p.taps);
  }
  const m4 = await markLeg(s, p, { hideMs: 500 });
  const r4 = await D(uid, { action: 'start', game: 'highrise' }, m4.at + 20e3);
  assert.equal(r4.run, null); assert.equal(r4.ended, 'holds', 'no hold left: the run ENDED (as it always did)');
  const rec = await val(`dly/highrise/${s.day}/p/${pid}`);
  const phone = createRun({ seed: s.run.seed, mode: 'daily', rules: s.run.rs });
  for (const x of [...s.run.ev, ...p.taps]) { if (typeof x === 'number') tap(phone, x); else hold(phone, x.t, !!x.r); }
  stepTo(phone, endBy(phone, phone.t));
  assert.deepEqual([rec.f, rec.h, rec.o], [phone.floor, HOLDS, 'holds'], `the server's floors = the phone's (${phone.floor})`);
});

test('THE SECURITY PASS — a hold that does NOT count ENDS the run: no mark (a killed page) · the mark LATE (2.5 s — THE PAUSE GAP) · a forged mark past THE FUSE · taps after the mark · a mark AHEAD of the clock', async () => {
  const cases = [
    ['none', async () => null],
    ['late', (s, p) => markLeg(s, p, { hideMs: 300, lag: GRANT_MS + 500 })],
    ['fuse', (s, p) => markLeg(s, p, { hideMs: 9000 })],           // (9 s after the last tap: the slab fell by its fuse long before)
    ['ahead', (s, p) => markLeg(s, p, { hideMs: 300, lag: -3500 })],
    ['after', async (s, p) => { const m = await markLeg(s, p, { hideMs: 200 }); await ref(`${s.run.path}/c/${p.sent + 1}`).set({ s: '9', at: m.at + 200 }); return m; }],
  ];
  for (const [i, [why, mark]] of cases.entries()) {
    const uid = `hs-no${i}`; await ensure(uid, `HsNo${i}`);
    const pid = await pidOf(uid);
    const s = await D(uid, { action: 'start', game: 'highrise' }, SEC + 100e3 + i * 1000), p = await playLeg(s, { floors: 5, botSeed: `no${i}` });
    await mark(s, p);
    const r = await D(uid, { action: 'start', game: 'highrise' }, s.run.go + 60e3);
    assert.equal(r.run, null, `${why}: no RESUME`); assert.equal(r.ended, 'hold', why);
    const rec = await val(`dly/highrise/${s.day}/p/${pid}`);
    assert.equal(rec.h, 0, `${why}: no hold spent`); assert.ok(rec.f >= 5 || why === 'after', `${why}: scored where the server last heard it (${rec.f})`);
    if (why !== 'after') assert.equal(rec.f, p.run.floor, `${why}: the floors the server had`);
  }
});

test('THE SECURITY PASS — THE ROOM WINS\' FREE hold is gated the same (a free hold can not undo a miss) · a hide in the 3 · 2 · 1 (the mark at tick 0, before the GO) holds, the slab where it was · `today` ends a quiet unmarked leg, never a marked one', async () => {
  // THE ROOM WINS: the room really started a game — the free hold is owed; the START then asks for the mark like any hold
  for (const marked of [false, true]) {
    const uid = `hs-rw${marked ? 1 : 0}`; await ensure(uid, `HsRoom${marked ? 1 : 0}`);
    const pid = await pidOf(uid), host = `hs-rwh${marked ? 1 : 0}`; await ensure(host, `HsRoomH${marked ? 1 : 0}`);
    const s = await D(uid, { action: 'start', game: 'highrise' }, SEC + 200e3), p = await playLeg(s, { floors: 4, botSeed: `rw${marked}` });
    const code = marked ? 'HSRB' : 'HSRA';
    await ref(`rooms/${code}`).set({ meta: { hostId: host, status: 'playing', go: { at: p.end + 150, m: `m${code}`, g: 'overclock' } }, players: { [uid]: { name: 'A', pid }, [host]: { name: 'H', pid: await pidOf(host) } } });
    if (marked) await markLeg(s, p, { hideMs: 250 });
    const r = await D(uid, { action: 'pause', game: 'highrise', day: s.day, room: code }, p.end + 200);
    assert.equal(r.held, 1, 'the free hold owed');
    const back = await D(uid, { action: 'start', game: 'highrise' }, p.end + 90e3);
    if (marked) { assert.equal(back.run.leg, 1); assert.equal(back.run.room, 1); assert.equal(back.run.left, HOLDS, 'the free hold, none of the 3'); }
    else { assert.equal(back.run, null, 'no mark: the free hold never revives it'); assert.equal(back.ended, 'hold'); }
  }
  // a hide in the 3 · 2 · 1: nothing played — the mark at tick 0 lands BEFORE the GO (the rules take it from the leg's opening)
  const c = 'hs-cnt'; await ensure(c, 'HsCount');
  const sc = await D(c, { action: 'start', game: 'highrise' }, SEC + 300e3), pc = await playLeg(sc, { floors: 3, botSeed: 'cnt' });
  const m = await markLeg(sc, pc, { hideMs: 300 });
  const r1 = await D(c, { action: 'start', game: 'highrise' }, m.at + 10e3);
  await ref(`${r1.run.path}/c/0`).set({ s: markToken(0), at: r1.run.go - 2000 });
  const r2 = await D(c, { action: 'start', game: 'highrise' }, r1.run.go + 120e3);
  assert.ok(r2.run, 'hidden in the 3 · 2 · 1 — held'); assert.equal(r2.run.leg, 2); assert.equal(r2.run.t, r1.run.t, 'the slab where it was');
  // `today`: a quiet leg with NO mark can't come back — ended + scored; a marked one waits for its START
  const q = 'hs-qui'; await ensure(q, 'HsQuiet');
  const sq = await D(q, { action: 'start', game: 'highrise' }, SEC + 400e3), pq = await playLeg(sq, { floors: 7, botSeed: 'qui' });
  const tq = await D(q, { action: 'today' }, pq.end + 60e3);
  assert.equal(hrFloors(tq.mine.highrise), pq.run.floor, '`today`: the unmarked quiet leg ended at its last server tap');
  const w = 'hs-wai'; await ensure(w, 'HsWait');
  const sw = await D(w, { action: 'start', game: 'highrise' }, SEC + 500e3), pw = await playLeg(sw, { floors: 7, botSeed: 'wai' });
  const mw = await markLeg(sw, pw, { hideMs: 300 });
  const tw = await D(w, { action: 'today' }, mw.at + 60e3);
  assert.equal(tw.mine.highrise, undefined, 'a marked leg: RESUME on the ticket'); assert.equal(tw.started.highrise, true);
  assert.equal(tw.prog && tw.prog.highrise && tw.prog.highrise.f, pw.run.floor, 'its ticket\'s floor = the server\'s log');
});

test('THE SECURITY PASS — D6 THE WRITE BOUND: a run past CHUNKS_MAX chunks (its legs together) or a chunk past CHUNK_CHARS is refused — no tower; a run AT the bound counts', async () => {
  for (const [i, over] of [[0, 'keys'], [1, 'long'], [2, '']]) {
    const uid = `hs-cap${i}`; await ensure(uid, `HsCap${i}`);
    const pid = await pidOf(uid);
    const s = await D(uid, { action: 'start', game: 'highrise' }, SEC + 600e3 + i * 1000), p = await playLeg(s, { floors: 5, botSeed: `cap${i}` });
    if (over === 'keys') await ref(`${s.run.path}/c/${CHUNKS_MAX}`).set({ s: '9', at: p.end + 10 });   // (an admin write — the rules refuse it anyway)
    if (over === 'long') await ref(`${s.run.path}/c/${p.sent}`).set({ s: `${'1c.'.repeat(40)}1c`, at: p.end + 10 });
    await writeEnd(s.run.path, p.endAll);
    const fin = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 2000);
    const rec = await val(`dly/highrise/${s.day}/p/${pid}`);
    if (over) { assert.equal(hrFloors(fin.score), 0, `${over}: no tower`); assert.equal(rec.bad, over === 'keys' ? 'too many chunks' : 'chunk too long'); }
    else assert.equal(rec.f, p.run.floor, 'inside the bound: counted');
  }
});

test('THE SECURITY PASS — THE FRESH-EYES REVIEW #3: the MISS landed (its chunk sent), then a hide before the end card → the run ended \'over\' as before (never NOT HELD), scored at the miss', async () => {
  const uid = 'hs-ovr'; await ensure(uid, 'HsOver');
  const pid = await pidOf(uid);
  const s = await D(uid, { action: 'start', game: 'highrise' }, SEC + 700e3), p = await playLeg(s, { floors: 5, botSeed: 'ovr' });
  const ft = fatalTick(s.run.seed, p.taps, s.run.rs), T = s.run.t;
  await ref(`${s.run.path}/c/${p.sent}`).set({ s: packFrom([...p.taps, ft].map(x => x - T), p.taps.length, p.taps.length + 1), at: s.run.go + msOf(ft - T) + 120 });
  await ref(`${s.run.path}/c/${p.sent + 1}`).set({ s: markToken(ft - T + 10), at: s.run.go + msOf(ft - T + 10) + 150 });
  const r = await D(uid, { action: 'start', game: 'highrise' }, s.run.go + msOf(ft - T) + 20e3);
  assert.equal(r.run, null); assert.equal(r.ended, 'over');
  const rec = await val(`dly/highrise/${s.day}/p/${pid}`);
  assert.deepEqual([rec.f, rec.o, rec.h], [5, 'over', 0]);
});

test('FUN PASS A — A TWISTED DAY (HR_TWIST=gold — the emulators\' switch; the live day line: d20261221): START names tw-gold; the server\'s floors = the phone\'s on GOLD FLOORS; DAILY POINTS + DAILY BEST + the day\'s board count it — TALLEST TOWER never (no record, no AVERAGE, no credit); `today` names GOLD FLOORS; the share inputs carry the twist', async () => {
  process.env.HR_TWIST = 'gold';
  try {
    const uid = 'hd-twist'; await ensure(uid, 'HiTwist');
    const pid = await pidOf(uid);
    const t0 = await D(uid, { action: 'today' }, NOW + 90e3);
    assert.equal(t0.tw && t0.tw.highrise, 'GOLD FLOORS', 'the ticket\'s word: the server names the day\'s twist');
    const s = await D(uid, { action: 'start', game: 'highrise' }, NOW + 100e3);
    assert.equal(s.run.rs, 'tw-gold', 'the day\'s row: GOLD FLOORS');
    const p = await playLeg(s, { sigma: 22, botSeed: 'twist' });
    assert.equal(p.run.rules, 'tw-gold'); assert.ok(p.run.floor >= 20, `a real run (${p.run.floor} floors)`);
    await writeEnd(s.run.path, p.endAll);
    const f = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 100);
    const L = resultOf(p.run);
    assert.equal(f.score, hrScore(L.floor, L.perfects, L.tick), `the server's replay on tw-gold = the phone's run (${L.floor} floors)`);
    assert.equal(f.counted, true); assert.ok(f.outcome.xp.total > 0, 'the daily\'s XP + the streak, as ever');
    assert.equal(await val(`pstats/${pid}/dp/d/${s.day}/g/highrise`), dailyPoints('highrise', f.score, s.day), 'DAILY POINTS from the one table');
    assert.equal((await val(`pstats/${pid}/db/highrise`)).s, f.score, 'DAILY BEST counts it');
    const sb = (await val(`pstats/${pid}`)) || {};
    assert.ok(!(sb.b && sb.b['highrise-solo']), 'TALLEST TOWER: no record'); assert.ok(!(sb.av && sb.av['highrise-solo']), '… no AVERAGE');
    assert.ok(!(sb.dr && sb.dr[`highrise_${s.day}_0`]), '… no per-run credit'); assert.equal(await val(`lb/highrise-solo/all/${pid}`), null, '… no board row');
    assert.ok(!(sb.pa && sb.pa.gf && sb.pa.gf['highrise-clouds']), '… no height card');
    assert.equal((await val(`dly/highrise/${s.day}/p/${pid}`)).tw, 'gold', 'the judged record names its twist');
    const e = await D(uid, { action: 'ended', game: 'highrise' }, p.endAll + 7000);
    assert.equal(e.run.s.tw, 'gold', 'the share inputs carry the twist (SHARE TODAY + THE BIG FIVE name it)');
  } finally { delete process.env.HR_TWIST; }
});

// ---- FUN PASS B — THREE STARS (docs/highrise.md "THREE STARS"): the server works a day's stars out of the run's OWN replay — the phone's word never
// read; a held run's stars wait for its RELEASE; a day before STARS_DAY has none. The clock: Tue Dec 22 2026 (a star day on the LIVE day line —
// no switch needed; past THE CUTOVER: one-leg runs here, no hold mark needed)
const STAR = Date.UTC(2026, 11, 22, 17, 0, 0);
test('FUN PASS B — THREE STARS: `today` names the day\'s three goals (+ their words; the twist\'s own among them) · each finish\'s stars = the day\'s goals met on the SERVER\'s replay (0 · 1 · 2 · 3 all earned) · the finish, `today`, EVERYONE, `ended` + SHARE TODAY\'s inputs carry them · a forged star field is never read · no points / XP / board moved by them', async () => {
  await ensure('hs-look', 'StarLook');
  const t0 = await D('hs-look', { action: 'today' }, STAR);
  const day = t0.day, G = dayGoals(day);
  assert.ok(day >= STARS_DAY && G, `${day} is a star day`);
  assert.deepEqual(t0.goals && t0.goals.highrise, G.map(id => ({ id, w: goalWords(id) })), 'the ticket\'s three: ids + words, EASY → HARD');
  assert.ok(G.some(id => goalOf(id).tw === dayTwist(day)), `the day's twist (${dayTwist(day)}) has its own goal among them`);
  const got = [0, 0, 0, 0];
  const sigmas = [10, 14, 18, 22, 26, 30, 40, 60];
  for (let i = 0; i < sigmas.length; i++) {
    const uid = `hs-p${i}`; await ensure(uid, `Star${i}`); const pid = await pidOf(uid);
    const at = STAR + 60e3 + i * 1000;
    const s = await D(uid, { action: 'start', game: 'highrise' }, at);
    assert.equal(s.run.rs, dayRules(day));
    const p = await playLeg(s, { sigma: sigmas[i], botSeed: `st${i}` });
    // (THE FORGED FIELD: stars written on the leg's node — never read; a finish's result claims 3 — never read)
    await ref(`${s.run.path}/st`).set(7);
    await writeEnd(s.run.path, p.endAll);
    const f = await D(uid, { action: 'finish', game: 'highrise', result: { st: 7, e: { st: 7 } } }, p.endAll + 100);
    const want = starBits(G, runStats(s.run.seed, p.taps, s.run.rs));
    assert.equal(f.counted, true, `${uid} counted`);
    assert.deepEqual(f.e, { st: want }, `${uid} (σ ${sigmas[i]}): the finish's stars = the replay's (${want})`);
    assert.deepEqual(f.goals, G.map(id => ({ id, w: goalWords(id) })), 'the finish names the three (the end card lights them)');
    const R0 = await val(`dly/highrise/${day}/p/${pid}`);
    assert.equal(R0.sr, want, 'the judge\'s `sr` on the record'); assert.ok(R0.st > 1e12, '… its START stamp (`st`) never written over');
    assert.equal((await val(`dly/highrise/${day}/p/${pid}`)).sg, G.join(' '));
    assert.deepEqual(await val(`dly/highrise/${day}/e/${pid}`), { st: want }, 'beside the score (the ticket, YOUR TABLE, EVERYONE)');
    got[(want & 1) + ((want >> 1) & 1) + ((want >> 2) & 1)]++;
    const t = await D(uid, { action: 'today', share: true }, p.endAll + 2000);
    assert.deepEqual(t.extra && t.extra.highrise, { st: want }, '`today`: the ticket lights them');
    assert.equal(t.share.highrise.st, want, 'SHARE TODAY\'s inputs: ★★☆');
    const e = await D(uid, { action: 'ended', game: 'highrise' }, p.endAll + 3000);
    assert.equal(e.run.st, want, 'TAP A TICKET: the end screen\'s stars'); assert.deepEqual(e.run.goals, G);
    // (bragging only: the points + DAILY BEST from the score alone)
    assert.equal(await val(`pstats/${pid}/dp/d/${day}/g/highrise`), dailyPoints('highrise', f.score, day), 'DAILY POINTS: the score\'s, untouched');
    const again = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 4000);
    assert.deepEqual([again.again, again.e], [true, { st: want }], 'a finish sent again: the same stars');
    const s2 = await D(uid, { action: 'start', game: 'highrise' }, p.endAll + 4500);
    assert.deepEqual([s2.run, s2.e, s2.goals && s2.goals.length], [null, { st: want }, 3], 'a START on the done day (a reload\'s end card): its stars + the three');
  }
  assert.ok(got.every(n => n > 0), `0 · 1 · 2 · 3 stars all earned (${got.join(' · ')})`);
  const ev = await D('hs-p3', { action: 'every' }, STAR + 3600e3);
  const rows = (ev.every.highrise && ev.every.highrise.rows) || [];
  assert.ok(rows.length >= 8 && rows.every(r => r.e && Number.isSafeInteger(r.e.st)), 'EVERYONE ON SCORES: every row\'s stars beside its floors');
});

test('FUN PASS B — THREE STARS on a HELD day (THE HOLD: too perfect for a human): the stars wait — none on the finish, `today`, EVERYONE, the end screen, SHARE TODAY — and come with its RELEASE', async () => {
  const uid = 'hs-held'; await ensure(uid, 'StarHeld'); const pid = await pidOf(uid);
  const script = r => Math.round(r.s0 + r.S / 2), at = STAR + 30 * 60e3;
  const s = await D(uid, { action: 'start', game: 'highrise' }, at), day = s.day;
  const p = await playLeg(s, { script, floors: 160 });
  await writeEnd(s.run.path, p.endAll);
  const f = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 100);
  assert.deepEqual([f.counted, f.held, f.e], [false, true, undefined], 'held: no stars on the finish');
  assert.ok(f.goals, '… the day\'s goals named (the end card shows none for a held run: they wait)');
  const rec = await val(`dly/highrise/${day}/p/${pid}`);
  assert.ok(rec.hh && Number.isSafeInteger(rec.sr), 'the judge worked them out (kept with the run)');
  assert.equal(await val(`dly/highrise/${day}/e/${pid}`), null, 'nothing beside the score');
  const t = await D(uid, { action: 'today', share: true }, p.endAll + 2000);
  assert.equal(t.extra && t.extra.highrise, undefined, '`today`: none'); assert.equal(t.share.highrise.st, undefined, 'SHARE TODAY: none');
  assert.equal((await D(uid, { action: 'ended', game: 'highrise' }, p.endAll + 2500)).run.st, undefined, 'the end screen: none');
  const { heldRelease } = await import('../../api/_lib/held.js');
  await heldRelease(`dly_highrise_${day}_0_${pid}`, p.endAll + 5000);
  assert.deepEqual(await val(`dly/highrise/${day}/e/${pid}`), { st: rec.sr }, 'RELEASE: the stars come with it');
  const t2 = await D(uid, { action: 'today', share: true }, p.endAll + 6000);
  assert.deepEqual(t2.extra.highrise, { st: rec.sr }); assert.equal(t2.share.highrise.st, rec.sr);
  const ev = await D(uid, { action: 'every' }, p.endAll + 7000), me = ev.every.highrise.rows.find(r => r.me) || ev.every.highrise.me;
  assert.deepEqual(me && me.e, { st: rec.sr }, 'EVERYONE: the released row carries them');
  assert.ok(JSON.stringify(await val(`pstats/${pid}/dp`)).includes(`"e":{"st":${rec.sr}}`), 'THIS WEEK\'s best row: the released run\'s stars (the review\'s find)');
});

test('FUN PASS B — A DAY BEFORE THE STARS (the day line STARS_DAY = the twists\' Dec 21): no goals on `today`, no stars on the finish / the record — as every day was', async () => {
  const uid = 'hs-old'; await ensure(uid, 'StarOld');
  const at = Date.UTC(2026, 11, 19, 17, 0, 0);
  const t0 = await D(uid, { action: 'today' }, at);
  assert.ok(t0.day < STARS_DAY); assert.equal(t0.goals, undefined);
  const s = await D(uid, { action: 'start', game: 'highrise' }, at + 1000), p = await playLeg(s, { sigma: 20, botSeed: 'old' });
  await writeEnd(s.run.path, p.endAll);
  const f = await D(uid, { action: 'finish', game: 'highrise' }, p.endAll + 100);
  assert.deepEqual([f.e, f.goals], [undefined, undefined]);
  await D(uid, { action: 'today' }, p.endAll + 2000);
  assert.deepEqual(await val(`dly/highrise/${s.day}/e/${await pidOf(uid)}`), { ns: 1 }, 'a day without stars: `{ ns: 1 }` STORED once — `today` never re-reads the record (the review\'s find)');
  const rec = await val(`dly/highrise/${s.day}/p/${await pidOf(uid)}`);
  assert.deepEqual([rec.sr, rec.sg], [undefined, undefined]); assert.ok(rec.st > 1e12, 'the START stamp as ever');
});
