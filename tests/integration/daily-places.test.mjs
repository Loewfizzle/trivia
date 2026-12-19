// THE PLACE BONUS + THE PASSWORD'S TIME on the emulators (/api, no browser — the owner, Dec 18–19: docs/games/plan.md "THE DAILIES — PLACE BONUS +
// NO CAP"; docs/progression.md "THE PLACE BONUS"). A week of THE PASSWORD from the line (Mon Dec 21 2026 — FIXED CLOCKS, never the real day):
//   · the points read the server's own run time (a slow 4-guess run = 93) · the places by the day's board order (a tie → the faster run)
//   · settled by the first call after 4 am, once (twice = the same numbers) · the minimums (2 · 3 · 4 players) · a same-day profile never placed
//   · a HELD run has no place until released → the release re-settles the day · DON'T COUNT re-settles the week · THE RACE (stats + copy) takes the
//     places, the daily's own board / ALL TIME / DAILY BEST never · Monday 4 am: Sunday settled BEFORE the crown (the champion's points have it).
//   cd tests/integration && node --test daily-places.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, forgetBudgets, forgetPids, releaseDay } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies } from '../../api/_lib/dailies.js';
import { wordsFor, forgetPwDays, pwLists } from '../../api/_lib/pw.js';
import { clearBoardCache } from '../../api/_lib/lb.js';
import { clearNoCount } from '../../api/_lib/nocount.js';
import { forgetCrowned, forgetWeek } from '../../api/_lib/week.js';
import { forgetClosed } from '../../api/_lib/daily-close.js';
import { settleDay, resettleWeek, forgetSettled } from '../../api/_lib/daily-places.js';
import { dailyPoints } from '../../js/core/daily-points.js';
import { dayNum, dayOf, dayStartAt } from '../../js/core/streak.js';
import { DAILIES } from '../../js/config.js';
for (const r of DAILIES) if (r.liveFrom) delete r.liveFrom;   // (this file's dailies are its own)

const DAY = 86_400_000, MIN = 60e3;
const WK = 'w20261221', MON = dayStartAt('d20261221');
const dk = d => dayOf(dayNum('d20261221') + d);
const at = (d, h = 6, m = 0) => dayStartAt(dk(d)) + (h * 60 + m) * MIN;   // (day 0 = Monday Dec 21; h hours past 4 am)
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'nocount', 'week', 'ffheld'];
const fresh = () => { forgetCrowned(); forgetWeek(); clearBoardCache(); clearNoCount(); forgetBudgets(); forgetSettled(); forgetClosed(); };
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetPwDays(); clearSwitchCache(); await loadDailies(); fresh(); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, t = MON - 9 * DAY) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', t);
const D = (uid, body, t) => dailyAction(uid, body, t);
const pidOf = uid => val(`uids/${uid}`);
/** THE PASSWORD at `t`: `extra` misses at door one, then 2 at THE BACK ROOM (4 + extra guesses — THE HOLD's line is 3 or fewer); `slow` = ms before the
 *  last guess (the run's own time, the server's stamps) · `held` = both doors at once (2 guesses: THE HOLD) → the finish */
async function password(uid, t, { extra = 0, slow = 0, held = false } = {}) {
  const r0 = await D(uid, { action: 'start', game: 'password' }, t), [W1, W2] = await wordsFor(r0.day), bad = new Set(W1 + W2);
  const miss = pwLists().answers.find(w => new Set(w).size === 5 && ![...w].some(c => bad.has(c))) || pwLists().answers.find(w => w !== W1 && w !== W2);
  let k = t;
  if (!held) for (let i = 0; i < extra; i++) await D(uid, { action: 'guess', game: 'password', word: miss }, (k += 1500));
  await D(uid, { action: 'guess', game: 'password', word: W1 }, (k += 1500));
  if (!held) for (let i = 0; i < 2; i++) await D(uid, { action: 'guess', game: 'password', word: miss }, (k += 1500));
  await D(uid, { action: 'guess', game: 'password', word: W2 }, (k += 1500 + slow));
  return D(uid, { action: 'finish', game: 'password' }, (k += 500));
}
const W = (uid, t) => { forgetWeek(); return D(uid, { action: 'week' }, t); };
const pb = async (pid, d) => (await val(`pstats/${pid}/dp/d/${dk(d)}/pb`)) || null;
const P = {};

test('MONDAY: the points read the server\'s run time; the day is NOT settled while it is open; the first call after 4 am settles it — 1st · 2nd · 3rd by the board (a tie → the faster run)', async () => {
  for (const [u, n] of [['pl-ann', 'ANN'], ['pl-eve', 'EVE'], ['pl-bob', 'BOB'], ['pl-cat', 'CAT'], ['pl-dan', 'DAN'], ['pl-new', 'NEWB']]) await ensure(u, n, u === 'pl-new' ? at(0, 1) : undefined);
  for (const u of ['pl-ann', 'pl-eve', 'pl-bob', 'pl-cat', 'pl-dan', 'pl-new']) P[u] = await pidOf(u);
  const fa = await password('pl-ann', at(0, 6));                       // 4 guesses, seconds
  await password('pl-eve', at(0, 7), { slow: 21 * MIN });            // 4 guesses, ~21 minutes (past the p90)
  await password('pl-bob', at(0, 8), { extra: 1 });                  // 5
  await password('pl-cat', at(0, 9), { extra: 2 });                  // 6
  await password('pl-dan', at(0, 10), { extra: 3 });                 // 7
  const fn = await password('pl-new', at(0, 11));                    // a same-day profile: never counted, never placed
  assert.equal(fa.counted, true); assert.equal(fn.counted, false);
  const g = async u => val(`pstats/${P[u]}/dp/d/${dk(0)}/g/password`);
  assert.deepEqual(await Promise.all(['pl-ann', 'pl-eve', 'pl-bob', 'pl-cat', 'pl-dan'].map(g)), [100, 93, 100, 92, 84], 'THE PASSWORD\'S TIME: the slow 4-guess run 93 — the rest fast (no step)');
  assert.equal(dailyPoints('password', 4, dk(0), { t: 21 * MIN }), 93);
  // (the day still open: a call on Monday settles nothing)
  await W('pl-ann', at(0, 20)); fresh();
  assert.equal(await val(`dly/password/${dk(0)}/pl`), null, 'an open day is never settled');
  assert.equal(await pb(P['pl-ann'], 0), null);
  // Tuesday 4 am: the first `week` call settles Monday
  await W('pl-dan', at(1, 0, 5));
  const m = await val(`dly/password/${dk(0)}/pl`);
  assert.equal(m.st, 'done'); assert.equal(m.n, 5, 'five counted (NEWB out)');
  assert.deepEqual(m.w, { [P['pl-ann']]: 1, [P['pl-eve']]: 2, [P['pl-bob']]: 3 }, 'ANN + EVE tie on 4 guesses → the faster run first; BOB 3rd');
  assert.deepEqual(await pb(P['pl-ann'], 0), { password: { n: 1, p: 15 } });
  assert.deepEqual(await pb(P['pl-eve'], 0), { password: { n: 2, p: 10 } });
  assert.deepEqual(await pb(P['pl-bob'], 0), { password: { n: 3, p: 5 } });
  assert.equal(await pb(P['pl-cat'], 0), null); assert.equal(await pb(P['pl-new'], 0), null);
  // THE RACE ONLY: the copy + the stats' race days carry it; the week's SUM, ALL TIME, the daily's own week, DAILY BEST never
  assert.equal((await val(`week/${WK}/r/${P['pl-ann']}`)).t, 115);
  assert.equal((await val(`week/${WK}/r/${P['pl-eve']}`)).t, 103);
  const dp = await val(`pstats/${P['pl-ann']}/dp`);
  assert.deepEqual([dp.w[WK].t, dp.a.t, dp.a.g.password.t, dp.w[WK].g.password], [100, 100, 100, 100], 'the sums untouched');
});

test('ONCE: a second call, a second instance (the memo forgotten), a forced re-settle = the same numbers; the race copy unchanged', async () => {
  const before0 = await val(`week/${WK}/r`), m0 = await val(`dly/password/${dk(0)}/pl`), xp0 = await val(`pstats/${P['pl-ann']}/xp`);
  await W('pl-cat', at(1, 1));
  fresh(); await W('pl-cat', at(1, 2));
  const r = await settleDay({ game: 'password', day: dk(0), now: at(1, 3), force: true });
  assert.equal(r.settled, true); assert.equal(r.moved, 0, 'a re-settle with nothing new moves nothing');
  assert.deepEqual(await val(`week/${WK}/r`), before0);
  assert.deepEqual((await val(`dly/password/${dk(0)}/pl`)).w, m0.w);
  assert.equal(await val(`pstats/${P['pl-ann']}/xp`), xp0, 'never XP');
});

test('THE MINIMUMS: 3 players = 1st + 2nd · 2 = 1st only · 1 = none', async () => {
  await password('pl-ann', at(1, 6), { extra: 2 }); await password('pl-bob', at(1, 7)); await password('pl-cat', at(1, 8), { extra: 4 });   // Tue: BOB · ANN · CAT
  await password('pl-dan', at(2, 6)); await password('pl-eve', at(2, 7), { extra: 1 });                                                  // Wed: DAN · EVE
  await password('pl-cat', at(3, 6));                                                                                                    // Thu: CAT alone
  fresh(); await W('pl-ann', at(4, 0, 10));
  assert.deepEqual((await val(`dly/password/${dk(1)}/pl`)).w, { [P['pl-bob']]: 1, [P['pl-ann']]: 2 }, 'three players: no 3rd');
  assert.deepEqual((await val(`dly/password/${dk(2)}/pl`)).w, { [P['pl-dan']]: 1 }, 'two: 1st only');
  const thu = await val(`dly/password/${dk(3)}/pl`);
  assert.equal(thu.st, 'done'); assert.equal(thu.w, undefined, 'alone: no place');
  assert.deepEqual(await pb(P['pl-ann'], 1), { password: { n: 2, p: 10 } });
  assert.equal(await pb(P['pl-cat'], 3), null);
});

test('A HELD RUN has no place until released — THE RELEASE re-settles THAT day (the 1st moves to 2nd)', async () => {
  const hf = await password('pl-eve', at(4, 6), { held: true });      // Fri: EVE both doors in 2 — THE HOLD
  assert.equal(hf.counted, false); assert.equal(hf.held, true);
  await password('pl-ann', at(4, 7)); await password('pl-bob', at(4, 8), { extra: 1 });
  fresh(); await W('pl-ann', at(5, 0, 10));
  assert.deepEqual((await val(`dly/password/${dk(4)}/pl`)).w, { [P['pl-ann']]: 1 }, 'the held run counted nowhere: two players, 1st only');
  const t0 = (await val(`week/${WK}/r/${P['pl-ann']}`)).t;
  const rel = await releaseDay({ pid: P['pl-eve'], game: 'password', day: dk(4), now: at(5, 2) });
  assert.equal(rel.first, true);
  assert.deepEqual((await val(`dly/password/${dk(4)}/pl`)).w, { [P['pl-eve']]: 1, [P['pl-ann']]: 2 }, 'released: EVE 1st, ANN 2nd (three players)');
  assert.deepEqual(await pb(P['pl-eve'], 4), { password: { n: 1, p: 15 } });
  assert.deepEqual(await pb(P['pl-ann'], 4), { password: { n: 2, p: 10 } });
  assert.equal((await val(`week/${WK}/r/${P['pl-ann']}`)).t, t0 - 5, 'ANN\'s RACE row: 1st → 2nd = −5');
  // (a second release tap: 409 or the same numbers — never a place twice)
  await releaseDay({ pid: P['pl-eve'], game: 'password', day: dk(4), now: at(5, 3) }).catch(() => null);
  assert.deepEqual(await pb(P['pl-eve'], 4), { password: { n: 1, p: 15 } });
});

test('DON\'T COUNT: the week\'s settled days decided again — the places move up past a flagged account, back on UNDO', async () => {
  await ref(`nocount/${P['pl-ann']}`).set({ at: at(5, 4), by: 'test' }); clearNoCount();
  await resettleWeek({ games: ['password'], now: at(5, 5) });
  assert.deepEqual((await val(`dly/password/${dk(0)}/pl`)).w, { [P['pl-eve']]: 1, [P['pl-bob']]: 2, [P['pl-cat']]: 3 }, 'Monday without ANN');
  assert.equal(await pb(P['pl-ann'], 0), null);
  await ref(`nocount/${P['pl-ann']}`).set(null); clearNoCount();
  await resettleWeek({ games: ['password'], now: at(5, 6) });
  assert.deepEqual((await val(`dly/password/${dk(0)}/pl`)).w, { [P['pl-ann']]: 1, [P['pl-eve']]: 2, [P['pl-bob']]: 3 }, 'UNDO: as it was');
  assert.equal(await pb(P['pl-cat'], 0), null);
});

test('MONDAY 4 AM: Sunday is settled BEFORE the week is crowned — the champion\'s points carry Sunday\'s place', async () => {
  await password('pl-dan', at(6, 6)); await password('pl-cat', at(6, 7), { extra: 1 });   // Sun: DAN 1st, CAT
  fresh();
  const wk = await W('pl-cat', at(7, 0, 5));                                             // Mon Dec 28, 4:05 am
  assert.deepEqual((await val(`dly/password/${dk(6)}/pl`)).w, { [P['pl-dan']]: 1 });
  const champ = await val('progress/champion');
  assert.equal(champ.pub.week, WK);
  const best = Object.entries(await val(`week/${WK}/r`)).sort((a, b) => b[1].t - a[1].t || a[1].at - b[1].at)[0];
  assert.equal(champ.pid, best[0]); assert.equal(champ.pub.pts, best[1].t, 'the crown = THE RACE with every place in it');
  assert.ok(wk && wk.race, 'the week answer');
  // (a re-settle of last week after the crown never moves the crown)
  await ref(`nocount/${P['pl-dan']}`).set({ at: at(7, 1), by: 'test' }); clearNoCount();
  await settleDay({ game: 'password', day: dk(6), now: at(7, 2), force: true });
  assert.deepEqual((await val('progress/champion')).pub, champ.pub, 'the crown already given never moves');
  await ref(`nocount/${P['pl-dan']}`).set(null); clearNoCount();
});
