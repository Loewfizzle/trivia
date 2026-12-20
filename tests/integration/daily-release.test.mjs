// THE RELEASE on the emulators (/api, no browser — docs/progression.md "THE RELEASE"; the pure half: tests/daily-release.test.mjs): a HELD daily day →
// /admin RELEASE → the day counts EXACTLY as the same day never held (a control player beside it): its place, the histogram / the top / EVERYONE, DAILY
// POINTS, DAILY BEST, THE RACE + the weekly best — the streak + XP never twice; twice = once; after the day's close (PENTHOUSE); after the crowning (the
// crown stays); a too-old day refused; the 3-try days (the best of the honest + the released tries); a second hold-and-release.   FIXED CLOCKS (Dec 2026).
//   cd tests/integration && node --test daily-release.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_TEST_OFF = 'jaywalk,highrise,freefall';   // (open here whatever their rows' day)
process.env.DAILY_TEST_PAIR = 'off';   // (BREACH P4b: HIGH RISE alternates with BREACH from Dec 21 — its fixed test days open whatever the pair's day; THE ALTERNATING PAIRS have their own tests)

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, forgetBudgets, forgetPids, releaseDay } from '../../api/daily.js';
import { adminAction } from '../../api/admin.js';
import { clearSwitchCache, forgetPicks, loadDailies } from '../../api/_lib/dailies.js';
import { recordHeld, heldRelease, heldList } from '../../api/_lib/held.js';
import { HIGHRISE_DAILY } from '../../api/_lib/highrise-daily.js';
import { FREEFALL_DAILY } from '../../api/_lib/freefall-daily.js';
import { closeDay, closeDays, forgetClosed, forgetSwept } from '../../api/_lib/daily-close.js';
import { clearBoardCache } from '../../api/_lib/lb.js';
import { clearNoCount } from '../../api/_lib/nocount.js';
import { crownWeek, forgetCrowned, forgetWeek } from '../../api/_lib/week.js';
import { hrScore } from '../../js/games/highrise/held.js';
import { ffScore } from '../../js/games/freefall/legs.js';
import { jwScore } from '../../js/core/daily-best.js';
import { CV_LATEST, CV_REV } from '../../js/games/jaywalk/versions.js';
import { dailyPoints, KEEP_DAYS } from '../../js/core/daily-points.js';
import { dayNum, dayOf, dayStartAt, streakDay } from '../../js/core/streak.js';

const DAY = 86_400_000, MON = 'd20261207', WK = 'w20261207';
const dayK = d => dayOf(dayNum(MON) + d), at = (d, h = 6, m = 0) => dayStartAt(dayK(d)) + (h * 60 + m) * 60e3;   // (day 0 = Monday Dec 7; h hours past 4 am)
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'nocount', 'week', 'ffheld'];
const fresh = () => { forgetCrowned(); forgetWeek(); clearBoardCache(); clearNoCount(); forgetBudgets(); forgetPids(); forgetClosed(); forgetSwept(); };
before(async () => { forgetPicks(); clearSwitchCache(); await loadDailies(); });
beforeEach(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); fresh(); });
after(async () => { await deleteApp(fb().app); });

const ensure = async (uid, name = uid.toUpperCase().slice(0, 12), t = at(-30)) => { await profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', t); return val(`uids/${uid}`); };
const D = (uid, body, t) => dailyAction(uid, body, t);
const pidOf = uid => val(`uids/${uid}`);
const rejects = async (p, status, code, re = null) => { try { await p; } catch (e) { assert.equal(e.status, status, `${e.status} ${e.code} ${e.message}`); assert.equal(e.code, code); if (re) assert.match(e.message, re); return; } assert.fail(`expected ${status} ${code}`); };

// ---- THE RUNS (the judge's own answers on the records — how a run is JUDGED held: daily-highrise / -freefall / -jaywalk.test.mjs; here: what the day does)
/** HIGH RISE's one shot → the finish */
async function hr(uid, t, floors, { held = false, perfects = 10 } = {}) {
  const s = await D(uid, { action: 'start', game: 'highrise' }, t), pid = await pidOf(uid), end = t + 120e3;
  await ref(`dly/highrise/${s.day}/p/${pid}`).update({ e: end, o: 'fin', f: floors, p: perfects, k: 6000, s: hrScore(floors, perfects, 6000), w: 'miss', h: 0, rh: 0, ms: 4, ...(held ? { hh: 1, hy: 'exact', hn: 60, hm: 60 } : {}) });
  return D(uid, { action: 'finish', game: 'highrise' }, end);
}
const tryRow = (game, n, k = 4000) => (game === 'jaywalk' ? { l: n, k, s: jwScore(n, k), w: 'van' } : { f: n, k, s: ffScore(n, k), w: 'red', b: 0, br: n });
/** one TRY of a 3-try daily (its record closed as the judge would close it) → the finish; a held one goes on the HELD LIST */
async function tri(uid, game, t, n, { held = false } = {}) {
  const pid = await pidOf(uid), day = streakDay(t), base = `dly/${game}/${day}`, end = t + 90e3;
  const s = await D(uid, { action: 'start', game, cvs: CV_LATEST, cvr: CV_REV }, t), i = Number(s.run.try);
  await ref(`${base}/p/${pid}`).update({ e: end, [`t/${i}`]: { u: uid, go: t + 3000, z: t + 5e5, ...(game === 'freefall' ? { l: { 0: { u: uid, go: t + 3000, z: t + 5e5, t: 0 } } } : {}), ...tryRow(game, n), ...(game === 'freefall' ? { l: { 0: { u: uid, go: t + 3000, z: t + 5e5, t: 0 } } } : {}), e: end, why: 'fin', ...(held ? { hh: 1 } : {}) } });
  if (held) {
    const row = game === 'freefall' ? FREEFALL_DAILY.heldRow({ f: n, b: 0, br: n }, pid) : { uid: pid, board: 'jaywalk-solo', v: 'held', f: n, ff: 'boom', so: 0, hw: 30, hm: 30, hmd: 4 };
    await recordHeld({ key: `dly_${game}_${day}_${i}`, ex: { gid: game, rejected: [{ ...row, g: game }] }, pids: { [pid]: pid }, at: t, now: end });
  }
  return { i, f: await D(uid, { action: 'finish', game }, end), id: `dly_${game}_${day}_${i}_${pid}` };
}
const RUN = { highrise: async (uid, t, n, o) => { const f = await hr(uid, t, n, o); return { f, id: `dly_highrise_${streakDay(t)}_0_${await pidOf(uid)}` }; }, freefall: (u, t, n, o) => tri(u, 'freefall', t, n, o), jaywalk: (u, t, n, o) => tri(u, 'jaywalk', t, n, o) };
const N = { highrise: 84, freefall: 120, jaywalk: 168 }, GAMES = Object.keys(RUN);
/** what a player's day left behind (no ids, no marks that only say WHEN the server wrote them) */
async function left(uid, game, day, wk = WK) {
  const pid = await pidOf(uid), base = `dly/${game}/${day}`, s = (await val(`pstats/${pid}`)) || {}, top = (await val(`${base}/t`)) || {};
  return { r: await val(`${base}/r/${pid}`), x: await val(`${base}/x/${pid}`), top: (top.rows || []).filter(r => r.k === pid).map(r => ({ s: r.s, at: r.at })), dp: s.dp || null, db: s.db || null, xp: s.xp, st: s.st, cp: s.cp, dl: s.dl,
    race: await val(`week/${wk}/r/${pid}`), best: await val(`week/${wk}/b/${game}/${pid}`), lb: await val(`lb/daily/all/${pid}`), lbw: await val(`lb/daily-${game}/${wk}/${pid}`), x1: await val(`profiles/${pid}/x`), m: await val(`profiles/${pid}/m`) };
}
const shift = (o, ms) => JSON.parse(JSON.stringify(o), (k, v) => (['at', 'bt'].includes(k) && typeof v === 'number' ? v - ms : v));

for (const game of GAMES) test(`${game.toUpperCase()}: hold → RELEASE = the same day never held (the control beside it): the place, the points, DAILY BEST, THE RACE, the weekly best — the streak + XP once; twice = once; the ticket`, async () => {
  // both played the Sunday before (a DAILY BEST to beat, a race in another week) and COAST … nothing else: two identical players, B 1 ms later
  for (const u of ['ctl', 'hld']) await ensure(u);
  for (const u of ['ctl', 'hld']) await RUN[game](u, at(-1, 6), Math.round(N[game] / 2));
  const day = dayK(1), base = `dly/${game}/${day}`, hp = await pidOf('hld'), cp = await pidOf('ctl');
  await RUN[game]('ctl', at(1, 6), N[game]);
  const h = await RUN[game]('hld', at(1, 6), N[game], { held: true });
  assert.deepEqual([h.f.counted, h.f.held], [false, true]); assert.ok(h.f.outcome.xp.total > 0); assert.equal(await val(`${base}/x/${hp}`), 2);
  const T = async t => D('hld', { action: 'today' }, t);
  let td = await T(at(1, 7)); assert.equal(td.gated[game], 'held'); assert.equal(td.place[game], undefined);
  assert.equal(await val(`${base}/n`), 1);
  const ctl = await left('ctl', game, day), xp0 = (await left('hld', game, day)).xp;
  assert.equal(xp0, ctl.xp, 'the XP was paid at the finish');
  const r = await heldRelease(h.id, at(1, 9));
  assert.deepEqual([r.day.day, r.day.first], [day, true]);
  const got = await left('hld', game, day);
  assert.deepEqual(got, ctl, 'everything the day left = the control’s, to the millisecond it FINISHED');
  assert.equal(await val(`${base}/n`), 2); assert.equal(Object.values(await val(`${base}/h`)).reduce((a, b) => a + b, 0), 2);
  assert.equal((await val(`pstats/${hp}/dp/d/${day}/g/${game}`)), dailyPoints(game, h.f.score, day));
  td = await T(at(1, 10)); assert.equal(td.gated[game], undefined, 'never BEING CHECKED again'); assert.ok(td.place[game] && td.place[game].n === 2, 'the place line'); assert.equal(td.best[game].newBest, true);
  const ev = (await D('ctl', { action: 'every' }, at(1, 10))).every[game]; assert.equal(ev.n, 2); assert.equal(ev.rows.length, 2, 'EVERYONE');
  // twice = once: the tap again (409), and the row put back (a call that died before taking it off the list)
  await rejects(heldRelease(h.id, at(1, 11)), 409, 'gone');
  const again = await releaseDay({ pid: hp, game, day, i: 0, now: at(1, 12) }); assert.equal(again.first, false);
  assert.deepEqual(await left('hld', game, day), got, 'a second release changes nothing'); assert.equal(await val(`${base}/n`), 2);
  // a finish sent again: the same answer, still counting
  const f2 = await D('hld', { action: 'finish', game }, at(1, 13)); assert.equal(f2.counted, true); assert.deepEqual(await left('hld', game, day), got);
  void cp;
});

test('A CALL THAT DIED HALF-WAY is finished by the next tap — nothing counted twice: after the claim · after the count, before the stats', async () => {
  for (const u of ['ctl', 'hld']) await ensure(u);
  const day = dayK(1), base = `dly/highrise/${day}`, hp = await pidOf('hld');
  await hr('ctl', at(1, 6), 84); const ctl = await left('ctl', 'highrise', day);
  await hr('hld', at(1, 6), 84, { held: true });
  // (died right after the claim: x = a time, the record released; a minute later it is taken over — inside the minute it is another call's)
  await ref(`${base}/p/${hp}`).update({ hh: null, rl: 1 }); await ref(`${base}/x/${hp}`).set(at(1, 8));
  assert.equal((await D('hld', { action: 'today' }, at(1, 8))).gated.highrise, 'held');
  const id = `dly_highrise_${day}_0_${hp}`;
  await rejects(heldRelease(id, at(1, 8, 0) + 20e3), 503, 'busy', /try again in a minute/); assert.equal((await val(`ffheld/${id}`)).st, undefined, 'the row stays, unclaimed');
  await heldRelease(id, at(1, 8, 5));
  assert.deepEqual(await left('hld', 'highrise', day), ctl); assert.equal(await val(`${base}/n`), 2);
  // (died before the stats: x gone, counted in the day — the points not there)
  await ref(`pstats/${hp}`).update({ dp: null, db: null, 'cp': 0 }); await ref(`week/${WK}`).remove();
  const s = await val(`pstats/${hp}`);
  await ref(`pstats/${hp}/dl`).set({ ...s.dl, n: 0, last: null, days: { [day]: { x: 1 } } });
  await releaseDay({ pid: hp, game: 'highrise', day, now: at(1, 9) });
  const got = await left('hld', 'highrise', day); assert.deepEqual([got.dp, got.db, got.cp, got.race, got.best, got.xp], [ctl.dp, ctl.db, ctl.cp, ctl.race, ctl.best, ctl.xp]); assert.equal(await val(`${base}/n`), 2, 'never counted twice');
});

test('A DAY HELD BEFORE THE REASON WAS KEPT (x = 1, Nov 28): released the same', async () => {
  for (const u of ['ctl', 'hld']) await ensure(u);
  const day = dayK(1), base = `dly/freefall/${day}`, hp = await pidOf('hld');
  await tri('ctl', 'freefall', at(1, 6), 120); const h = await tri('hld', 'freefall', at(1, 6), 120, { held: true });
  await ref(`${base}/x/${hp}`).set(1);
  const r = await heldRelease(h.id, at(1, 8)); assert.equal(r.day.first, true); assert.equal(await val(`${base}/n`), 2);
  assert.deepEqual(await left('hld', 'freefall', day), await left('ctl', 'freefall', day));
});

test('TWO AT ONCE: two RELEASE taps in the same second → one counts it', async () => {
  await ensure('hld'); const hp = await pidOf('hld'), day = dayK(1), base = `dly/highrise/${day}`;
  await hr('hld', at(1, 6), 84, { held: true });
  const id = `dly_highrise_${day}_0_${hp}`, out = await Promise.allSettled([heldRelease(id, at(1, 8)), heldRelease(id, at(1, 8))]);
  assert.equal(out.filter(o => o.status === 'fulfilled').length, 1); assert.equal(await val(`${base}/n`), 1);
  assert.equal((await val(`pstats/${hp}/dp/a`)).n, 1);
});

test('AFTER THE DAY’S CLOSE: the released 50th finisher opens PENTHOUSE — its winner + the marker, once; the place in the final list', async () => {
  const day = dayK(0), base = `dly/highrise/${day}`;
  await ensure('hld'); const hp = await pidOf('hld');
  await hr('hld', at(0, 6), 150, { held: true });
  // (49 counted finishers, all below)
  const rows = {}; for (let i = 0; i < 49; i++) rows[`${base}/r/P_x${i}`] = hrScore(20 + i, 1, 5000);
  await ref('/').update({ ...rows, [`${base}/n`]: 49 });
  fresh(); await closeDays({ games: ['highrise'], now: at(1, 1) });
  assert.deepEqual([(await val(`${base}/c`)).st, (await val(`${base}/c`)).n, (await val(`${base}/c`)).w], ['done', 49, undefined]);
  const xp0 = await val(`pstats/${hp}/xp`);
  await heldRelease(`dly_highrise_${day}_0_${hp}`, at(1, 9));
  const c = await val(`${base}/c`); assert.deepEqual([c.n, c.w], [50, [hp]], 'the close re-ranked: first of 50'); assert.equal(await val(`pstats/${hp}/dl/ph`), 1, 'PENTHOUSE');
  assert.equal(await val(`pstats/${hp}/xp`), xp0);
  await releaseDay({ pid: hp, game: 'highrise', day, now: at(1, 10) });
  assert.equal(await val(`pstats/${hp}/dl/ph`), 1, 'once'); assert.deepEqual((await val(`${base}/c`)).w, [hp]);
  assert.equal((await closeDay({ game: 'highrise', day, now: at(1, 11) })).closed, false);
});

test('AFTER THE CROWNING: the crown stays, THE RACE history of that week takes the released points (and who would have won does not matter)', async () => {
  await ensure('ann'); await ensure('hld'); const ap = await pidOf('ann'), hp = await pidOf('hld');
  await hr('ann', at(2, 6), 60); await hr('hld', at(2, 7), 190, { held: true });
  await hr('hld', at(3, 7), 5);
  fresh(); const c = await crownWeek({ now: at(7, 1) }); assert.equal(c.win.pid, ap);
  const pub0 = await val('progress/champion');
  await heldRelease(`dly_highrise_${dayK(2)}_0_${hp}`, at(7, 8));
  assert.deepEqual(await val('progress/champion'), pub0, 'the crown is final');
  const race = await val(`week/${WK}/r/${hp}`), p2 = dailyPoints('highrise', hrScore(190, 10, 6000), dayK(2)), p3 = dailyPoints('highrise', hrScore(5, 10, 6000), dayK(3));
  assert.deepEqual({ t: race.t, at: race.at }, { t: p2 + p3, at: at(3, 7) + 120e3 }, 'the history: the total, reached at the LATER finish'); assert.ok(race.t > (await val(`week/${WK}/r/${ap}`)).t);
  assert.equal((await val(`week/${WK}/b/highrise/${hp}`)).s, hrScore(190, 10, 6000));
  fresh(); await crownWeek({ now: at(7, 9) }); await D('ann', { action: 'week' }, at(7, 10));
  assert.deepEqual(await val('progress/champion'), pub0, 'a later call never moves it');
});

test('AN OLDER WEEK (3 back — the stats keep two): the history updated whole, the newer weeks + their boards untouched; KEEP_DAYS back = refused in plain words, the row stays as it was', async () => {
  await ensure('hld'); const hp = await pidOf('hld');
  await hr('hld', at(0, 6), 40); await hr('hld', at(1, 6), 100, { held: true });
  await hr('hld', at(8, 6), 30); await hr('hld', at(15, 6), 20);   // (the two weeks after)
  assert.deepEqual(Object.keys(await val(`pstats/${hp}/dp/w`)), ['w20261214', 'w20261221']);
  const w0 = await val(`week/${WK}/r/${hp}`), id = `dly_highrise_${dayK(1)}_0_${hp}`;
  const lb0 = { a: await val(`lb/daily/w20261214/${hp}`), b: await val(`lb/daily/w20261221/${hp}`), c: await val(`lb/daily/${WK}/${hp}`) };
  await heldRelease(id, at(1 + KEEP_DAYS - 1, 8));
  const pts = dailyPoints('highrise', hrScore(100, 10, 6000), dayK(1)), w1 = await val(`week/${WK}/r/${hp}`);
  // (THE RESCORE — the line on the server: the Dec 22 run (day 15) stored on the NEW curve, while the Dec 8 day released on Dec 22 (after the
  //  line) keeps the OLD one — by the day's own date, never the release's)
  assert.equal(await val(`pstats/${hp}/dp/d/${dayK(15)}/g/highrise`), dailyPoints('highrise', hrScore(20, 10, 6000), dayK(15)), 'a run after the line: the new curve');
  assert.notEqual(dailyPoints('highrise', hrScore(20, 10, 6000), dayK(15)), dailyPoints('highrise', hrScore(20, 10, 6000), dayK(1)), '(the two curves differ there)');
  assert.equal(await val(`pstats/${hp}/dp/d/${dayK(1)}/g/highrise`), pts, 'the released old day: its OLD points');
  assert.ok(pts !== dailyPoints('highrise', hrScore(100, 10, 6000), dayK(15)), '(…not the new curve’s)');
  assert.deepEqual({ t: w1.t, at: w1.at }, { t: w0.t + pts, at: at(1, 6) + 120e3 }); assert.equal(Object.keys(w1.d).length, 2, 'both days of it'); assert.equal((await val(`week/${WK}/b/highrise/${hp}`)).s, hrScore(100, 10, 6000));
  assert.deepEqual({ a: await val(`lb/daily/w20261214/${hp}`), b: await val(`lb/daily/w20261221/${hp}`), c: await val(`lb/daily/${WK}/${hp}`) }, lb0);
  assert.equal((await val(`pstats/${hp}/db/highrise`)).s, hrScore(100, 10, 6000));
  await releaseDay({ pid: hp, game: 'highrise', day: dayK(1), now: at(1 + KEEP_DAYS - 1, 9) }); assert.deepEqual(await val(`week/${WK}/r/${hp}`), w1, 'twice = once');
  // too old
  await hr('hld', at(16, 6), 90, { held: true });
  const id2 = `dly_highrise_${dayK(16)}_0_${hp}`, row = await val(`ffheld/${id2}`), s0 = await val(`pstats/${hp}`);
  await rejects(heldRelease(id2, at(16 + KEEP_DAYS, 8)), 409, 'too_old', /too old to put back/);
  assert.deepEqual(await val(`ffheld/${id2}`), row, 'the row stays, unclaimed — REJECT still works'); assert.deepEqual(await val(`pstats/${hp}`), s0); assert.equal(await val(`dly/highrise/${dayK(16)}/x/${hp}`), 2);
  assert.equal((await heldList()).length, 1);
});

for (const game of ['jaywalk', 'freefall']) test(`${game.toUpperCase()}’s 3 tries: the released try vs a better honest one — the BEST counts; an honest try over a held day counts the day whole (THE GAUNTLET’s counters too); a second hold-and-release`, async () => {
  const day = dayK(1), base = `dly/${game}/${day}`, sc = n => tryRow(game, n).s;
  // 1. a held try, then a LOWER honest one (it wins the day) → the release raises it
  await ensure('p1'); let pid = await pidOf('p1');
  const a = await tri('p1', game, at(1, 6), 140, { held: true });
  const b = await tri('p1', game, at(1, 7), 60);
  assert.deepEqual([b.f.counted, b.f.score], [true, sc(60)]); assert.equal(await val(`${base}/x/${pid}`), null); assert.equal(await val(`${base}/n`), 1);
  assert.equal((await val(`pstats/${pid}/dl`)).n, 1, 'the swapped day counts as a day played'); assert.equal(await val(`pstats/${pid}/cp`), 1); assert.ok((await val(`pstats/${pid}/dl/days/${day}/g/${game}`)));
  const xp = await val(`pstats/${pid}/xp`);
  let r = await heldRelease(a.id, at(1, 8)); assert.equal(r.day.first, false, 'the day already counted'); assert.equal(r.day.score, sc(140));
  assert.equal(await val(`${base}/r/${pid}`), sc(140)); assert.equal(await val(`${base}/n`), 1); assert.deepEqual(Object.values(await val(`${base}/h`)).filter(Boolean), [1]);
  assert.equal(await val(`pstats/${pid}/dp/d/${day}/g/${game}`), dailyPoints(game, sc(140), day)); assert.equal((await val(`pstats/${pid}/db/${game}`)).s, sc(140)); assert.equal((await val(`week/${WK}/b/${game}/${pid}`)).s, sc(140));
  assert.equal(await val(`pstats/${pid}/xp`), xp); assert.equal(await val(`pstats/${pid}/cp`), 1);
  // 2. a held try UNDER an honest one: released → nothing of the day moves
  await ensure('p2'); pid = await pidOf('p2');
  await tri('p2', game, at(1, 6), 150); const c = await tri('p2', game, at(1, 7), 90, { held: true });
  const was = await left('p2', game, day); r = await heldRelease(c.id, at(1, 8));
  const now2 = await left('p2', game, day); delete was.m; delete now2.m; assert.deepEqual(now2, was); assert.equal(await val(`${base}/n`), 2);
  // 3. THREE held tries: the middle one released first (the day counts with IT, not the best held), then the best (raised) — the second hold-and-release
  await ensure('p3'); pid = await pidOf('p3');
  const t1 = await tri('p3', game, at(1, 6), 100, { held: true }), t2 = await tri('p3', game, at(1, 7), 80, { held: true }), t3 = await tri('p3', game, at(1, 8), 130, { held: true });
  assert.equal(await val(`${base}/x/${pid}`), 2); assert.equal((await heldList()).filter(x => x.pid === pid).length, 3);
  r = await heldRelease(t2.id, at(1, 9)); assert.deepEqual([r.day.first, r.day.score], [true, sc(80)]); assert.equal(await val(`${base}/n`), 3); assert.equal((await val(`${base}/t`)).rows.find(x => x.k === pid).at, at(1, 7) + 90e3);
  r = await heldRelease(t3.id, at(1, 10)); assert.deepEqual([r.day.first, r.day.score], [false, sc(130)]); assert.equal(await val(`${base}/n`), 3);
  r = await heldRelease(t1.id, at(1, 11)); assert.equal(await val(`${base}/r/${pid}`), sc(130)); assert.equal(await val(`pstats/${pid}/dp/d/${day}/g/${game}`), dailyPoints(game, sc(130), day));
  assert.equal(await val(`week/${WK}/r/${pid}/t`), dailyPoints(game, sc(130), day)); assert.equal(await val(`pstats/${pid}/cp`), 1); assert.equal((await heldList()).filter(x => x.pid === pid).length, 0);
  assert.equal(Object.values(await val(`${base}/h`)).reduce((x, y) => x + y, 0), 3, 'the histogram = the finishers');
  // 4. a try HELD AGAIN after its release (a row back with its hold): released again — the same numbers
  if (game === 'freefall') {
    const s1 = await left('p3', game, day); await ref(`${base}/p/${pid}/t/${t3.i}`).update({ hh: 1, rl: null });
    await recordHeld({ key: `dly_${game}_${day}_${t3.i}`, ex: { gid: game, rejected: [{ ...FREEFALL_DAILY.heldRow({ f: 130, b: 0, br: 130 }, pid), g: game }] }, pids: { [pid]: pid }, at: at(1, 8), now: at(1, 12) });
    await heldRelease(t3.id, at(1, 13)); assert.equal((await val(`${base}/p/${pid}/t/${t3.i}`)).hh, undefined); assert.deepEqual(await left('p3', game, day), s1);
  }
  if (game === 'jaywalk') assert.equal((await val(`pstats/${pid}/b/jaywalk-solo`)).a, 130, 'YOUR BEST, as before');
});

test('/admin: owner only, audited with the day; a day from before the progress reset refused; REJECT changes nothing of the day', async () => {
  const boss = await ensure('boss', 'BOSS'), hp = await ensure('hld');
  process.env.ADMIN_PIDS = boss;
  try {
    await hr('hld', at(1, 6), 84, { held: true });
    const id = `dly_highrise_${dayK(1)}_0_${hp}`;
    await rejects(adminAction('hld', { action: 'heldRelease', id }, at(1, 8)), 403, 'not_admin');
    await ref('progress/resetAt').set(at(1, 7));
    await rejects(adminAction('boss', { action: 'heldRelease', id }, at(1, 8)), 409, 'never_counts');
    await ref('progress/resetAt').remove();
    const r = await adminAction('boss', { action: 'heldRelease', id }, at(1, 8)); assert.equal(r.held.length, 0); assert.equal(r.day.first, true);
    const aud = Object.values(await val('audit')).filter(a => a.act === 'heldRelease'); assert.equal(aud.length, 1); assert.deepEqual([aud[0].pid, aud[0].b, aud[0].n], [hp, id, `${dayK(1)} · the day counts now`]);
    await ensure('rej'); await hr('rej', at(1, 6), 70, { held: true }); const rp = await pidOf('rej');
    await adminAction('boss', { action: 'heldReject', id: `dly_highrise_${dayK(1)}_0_${rp}` }, at(1, 9));
    assert.equal(await val(`dly/highrise/${dayK(1)}/x/${rp}`), 2); assert.equal(await val(`dly/highrise/${dayK(1)}/n`), 1);
    // (GLOW WORDS DAILY A — the day is marked REJECTED: `today` says why = 'rejected' → NOT COUNTED TODAY, never "being checked")
    assert.equal(typeof (await val(`dly/highrise/${dayK(1)}/rj/${rp}`)), 'number', 'the rejected mark');
    const td = await D('rej', { action: 'today' }, at(1, 10));
    assert.equal(td.gated.highrise, 'rejected'); assert.ok(!(td.checked && td.checked.highrise), 'never "being checked" once rejected');
  } finally { process.env.ADMIN_PIDS = ''; }
  void HIGHRISE_DAILY;
});

// THE RESCORE PASS — GROUP 4 (the owner, Dec 17): a SAME-DAY profile (made today — THE THROWAWAY GATE: it counts from tomorrow anyway) whose run
// trips THE HOLD reads COUNTS FROM TOMORROW, never YOUR SCORE IS BEING CHECKED — and no held row is written for it (nothing for /admin to release:
// the day could never count). The control beside it: a profile that WOULD count, the same held run → BEING CHECKED + its row on the HELD LIST.
test('A SAME-DAY PROFILE whose run trips THE HOLD: COUNTS FROM TOMORROW (x = 1, no `held`, a countsFrom) — never BEING CHECKED; no held row', async () => {
  await ensure('nwh', 'NEWHELD', at(1, 5)); await ensure('olh', 'OLDHELD');
  const np = await pidOf('nwh'), op = await pidOf('olh'), day = dayK(1), base = `dly/highrise/${day}`;
  const f = await hr('nwh', at(1, 6), 84, { held: true });
  assert.equal(f.counted, false); assert.equal(f.held, undefined, 'never "held" on the answer'); assert.ok(f.countsFrom > at(1, 6), 'COUNTS FROM TOMORROW — its time');
  assert.equal(await val(`${base}/x/${np}`), 1, 'the throwaway gate’s mark, never THE HOLD’s 2');
  const td = await D('nwh', { action: 'today' }, at(1, 7));
  assert.equal(td.gated.highrise, 'new'); assert.ok(!(td.checked && td.checked.highrise), 'never "being checked"');
  assert.equal((await heldList()).filter(x => x.pid === np).length, 0, 'no held row for a day that could never count');
  // (the control: the same held run on a profile that would count)
  const g = await hr('olh', at(1, 6, 5), 84, { held: true });
  assert.deepEqual([g.counted, g.held], [false, true]); assert.equal(g.countsFrom, undefined); assert.equal(await val(`${base}/x/${op}`), 2);
  assert.equal((await D('olh', { action: 'today' }, at(1, 7))).gated.highrise, 'held');
  assert.equal((await heldList()).filter(x => x.pid === op).length, 1, 'its row on the HELD LIST');
});
