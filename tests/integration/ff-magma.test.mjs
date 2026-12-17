// FREEFALL — MAGMA A (Dec 17 — docs/freefall.md "MAGMA A"): THE DAILY CUTOVER on the emulators (/api, no browser), on FIXED clocks either
// side of MAGMA_DAILY_AT (Mon Dec 21 2026, 4 am New York — the week line; TESTS ARE NEVER DATE-BOUND):
//   · SUNDAY's day (Dec 20, 1 pm New York · 3:59 am Monday — still Sunday's streak day) → the server opens the try on 'deep'
//   · MONDAY's day (4:00:00 am New York on) → 'magma2' (MAGMA B — the 3-bounce crumble; 'magma' is never a daily's) — a phone still on SUNDAY's day
//     asking at 4:01 am gets a fresh try of TODAY (Monday): magma2
//   · a whole 'magma2' try played by a bot as a phone sends it (the leg's chunks) → FINISH: the server's floors = the phone's (overdrives,
//     crumbles and all — the judge plays the try's OWN set), never held
//   cd tests/integration && node --test ff-magma.test.mjs        (the emulators running — its OWN file: it wipes the nodes it uses)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '20000';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_TEST_OFF = 'freefall';     // (FREEFALL's daily open whatever the date — the fixed days below)
process.env.DAILY_SECRET = 'freefall-magma-test-tower';

import { withParty } from './kit/party.mjs';
import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, forgetPids } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies } from '../../api/_lib/dailies.js';
import { forgetFfDays } from '../../api/_lib/freefall-daily.js';
import { forgetSwept, forgetClosed } from '../../api/_lib/daily-close.js';
import { MAGMA_DAILY_AT, standAfter, packLeg, legEnd } from '../../js/games/freefall/legs.js';
import { streakDay } from '../../js/core/streak.js';
import { isOver, resultOf, logOf as engineLog } from '../../js/games/freefall/engine.js';
import { makeBot, playBot } from '../../js/games/freefall/bot.js';
import { TICK_HZ } from '../../js/games/freefall/tuning.js';

const MS = 1000 / TICK_HZ, DAY = 86_400_000, H = 3_600_000;
const SUN = MAGMA_DAILY_AT - DAY + 9 * H;      // Sun Dec 20 2026, 1 pm Eastern
const MON = MAGMA_DAILY_AT + 9 * H;            // Mon Dec 21 2026, 1 pm Eastern
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'ffheld'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetFfDays(); clearSwitchCache(); loadDailies(); forgetClosed(); forgetSwept(); forgetPids && forgetPids(); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, at) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', at);
const D = withParty((uid, body, at) => dailyAction(uid, body, at));
const start = async (uid, at, day) => { await ensure(uid, uid.toUpperCase(), at - 30 * DAY); return D(uid, { action: 'start', game: 'freefall', ...(day ? { day } : {}) }, at); };

test('THE DAILY CUTOVER — the server names the try\'s set by its DAY: Sunday (Dec 20) deep · 3:59:59 am Monday (still Sunday) deep · 4:00 am Monday on magma · a phone still on Sunday\'s day at 4:01 am Monday opens MONDAY\'s try (magma)', async () => {
  for (const [uid, at, day, rs] of [
    ['mg-sun', SUN, null, 'deep'],
    ['mg-edge', MAGMA_DAILY_AT - 1000, null, 'deep'],
    ['mg-four', MAGMA_DAILY_AT, null, 'magma2'],
    ['mg-mon', MON, null, 'magma2'],
    ['mg-late', MAGMA_DAILY_AT + 60_000, 'd20261220', 'magma2'],   // (a FRESH try is always TODAY's — api/daily.js 'start': never opened on yesterday's day)
  ]) {
    const s = await start(uid, at, day);
    assert.equal(s.run.rs, rs, `${uid} @ ${new Date(at).toISOString()}${day ? ` (day ${day})` : ''}: the try plays ${rs}`);
    assert.equal(s.run.z, legEnd(s.run.go, 0, rs), 'its leg\'s window is its set\'s');
    const pid = await val(`uids/${uid}`), rec = await val(`dly/freefall/${streakDay(at)}/p/${pid}`);
    assert.equal(rec && rec.t && rec.t[0] && rec.t[0].rs, rs, 'written on the try by the SERVER');
  }
});

test('A MAGMA TRY end to end: a bot plays it as a phone sends it → FINISH: the server\'s floors = the phone\'s (its own set\'s judge — overdrives and all), never held', async () => {
  let checked = 0;
  for (let k = 0; k < 4; k++) {
    const uid = `mg-play${k}`, s = await start(uid, MON + k * 600_000);
    assert.equal(s.run.rs, 'magma2');
    const { seed, go, t: T0, path, ev = [], rs } = s.run, run = standAfter(seed, ev, rs), base = engineLog(run).length;
    playBot(run, makeBot('great', `mg${k}`));
    assert.ok(isOver(run));
    const all = engineLog(run), patch = {};
    for (let a = 0, i = 0; a < all.length - base;) {
      let b = a + 1;
      while (b < all.length - base && all[base + b].t - all[base + a].t < 15 && b - a < 30) b++;
      patch[`${path}/c/${i++}`] = { s: packLeg(run, base, T0, a, b), at: Math.round(go + (all[base + b - 1].t - T0) * MS) + 140 };
      a = b;
    }
    await ref('/').update(patch);
    const endAt = Math.round(go + run.end * MS) + 500;
    await ref(`${path}/e`).set(endAt);
    const f = await D(uid, { action: 'finish', game: 'freefall' }, endAt + 100), r = resultOf(run);
    assert.ok(!f.try.bad, JSON.stringify(f.try));
    assert.equal(f.try.f, r.floor, `the server's floors = the phone's (${r.floor} · ${r.ods || 0} overdrives · ${r.crumbles || 0} crumbles)`);
    assert.ok(!f.try.hh, 'an honest magma try is never held');
    checked++;
  }
  assert.equal(checked, 4);
});
