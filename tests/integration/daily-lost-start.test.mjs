// PHONE BEHAVIOUR — BUG HUNT (Dec 23 2026 — docs/games/passes/phone-bug-hunt.md) on the emulators (/api, no browser): THE LOST ANSWER. A phone asks START, the
// server opens the run, and the signal goes before the answer is back. The phone asks again with the SAME START KEY (`k` — js/daily/again.js): the
// same try goes on from its own start, nothing spent. Before: HIGH RISE's one shot was OVER (0 floors), a JAYWALK try was gone, a FREEFALL / SIDEWAYS
// pause was spent. And the bound: another key, or a leg something was played on, is read exactly as before (THE UN-MISS stays shut).
//   cd tests/integration && node --test daily-lost-start.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_SECRET = 'lost-start-test-course';
process.env.DAILY_TEST_OFF = 'highrise,freefall,sideways,jaywalk';
process.env.DAILY_TEST_PAIR = 'off';

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies } from '../../api/_lib/dailies.js';
import { forgetClosed, forgetSwept } from '../../api/_lib/daily-close.js';
import { streakDay } from '../../js/core/streak.js';
import { markToken } from '../../js/games/highrise/held.js';

const NOW = Date.UTC(2026, 11, 23, 18, 0, 0), WEEK_AGO = NOW - 9 * 86_400_000, DAY = streakDay(NOW);   // (a fixed test clock: Wed Dec 23 2026, 1 pm Eastern)
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'dsecret', 'ffheld', 'swrun', 'swsig'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); clearSwitchCache(); await loadDailies(); forgetClosed(); forgetSwept(); });
after(async () => { await deleteApp(fb().app); });
let n = 0;
async function player() { const uid = `lost${++n}`; await profileAction(uid, { action: 'ensure', name: `LOST${n}`, avatar: 'bolt', color: 'cyan' }, '', WEEK_AGO); return { uid, pid: await val(`uids/${uid}`) }; }
// (the phone's `k` = '<key>.<n>': n counts the asks of one START — js/daily/again.js)
const start = (P, g, k, at, resume = 0) => { const c = (P.asks = P.asks || {}); if (!k.includes('.')) { c[k] = (c[k] || 0) + 1; k = `${k}.${c[k]}`; } return ask(P, g, k, at, resume); };
const ask = (P, g, k, at, resume = 0) => dailyAction(P.uid, { action: 'start', game: g, k, ...(g === 'jaywalk' ? { cvs: 3, cvr: 9 } : {}), ...(resume ? { resume: 1 } : {}) }, at);
const rec = (P, g) => val(`dly/${g}/${DAY}/p/${P.pid}`);
const K1 = 'lostkey000001', K2 = 'lostkey000002', K3 = 'lostkey000003';

test('HIGH RISE: the START whose answer was lost, asked again — the one shot goes on, nothing spent', async () => {
  const P = await player(), a = await start(P, 'highrise', K1, NOW), b = await start(P, 'highrise', K1, NOW + 9500);
  assert.ok(b.run, `the run is still there (${JSON.stringify(b).slice(0, 200)})`);
  assert.equal(b.run.path, a.run.path); assert.equal(b.run.leg, 0); assert.equal(b.run.left, a.run.left); assert.equal(b.run.t, 0);
  assert.ok(b.run.go > NOW + 9500, 'its 3 · 2 · 1 starts again');
  const node = await val(b.run.path); assert.equal(node.go, b.run.go); assert.equal(node.e, undefined);
  // … the way back from a hold: the mark in time, START (lost), START again
  await ref(`${b.run.path}/c/0`).set({ s: markToken(0), at: b.run.go });
  const c = await start(P, 'highrise', K2, b.run.go + 4000), d = await start(P, 'highrise', K2, b.run.go + 14_000);
  assert.ok(c.run && d.run, `held, and still held (${JSON.stringify(d).slice(0, 200)})`);
  assert.equal(c.run.leg, 1); assert.equal(d.run.leg, 1); assert.equal(d.run.left, c.run.left); assert.deepEqual(d.run.ev, c.run.ev); assert.equal(d.run.t, c.run.t);
  // another key = a page that never heard: read as before — the run ends (nothing was held)
  const e = await start(P, 'highrise', K3, d.run.go + 5000);
  assert.equal(e.run, null); assert.equal(e.ended, 'hold');
});

test('HIGH RISE: a leg something was played on is never started again by its key (THE UN-MISS stays shut)', async () => {
  const P = await player(), a = await start(P, 'highrise', K1, NOW);
  await ref(`${a.run.path}/c/0`).set({ s: 'k', at: a.run.go + 400 });
  const b = await start(P, 'highrise', K1, NOW + 9000);
  assert.equal(b.run, null); assert.match(b.ended, /^(hold|over)$/);
});

test('JAYWALK: the same try, not the next one', async () => {
  const P = await player(), a = await start(P, 'jaywalk', K1, NOW), b = await start(P, 'jaywalk', K1, NOW + 9500);
  assert.equal(b.run.try, a.run.try); assert.equal(b.run.left, a.run.left); assert.equal(b.prior, undefined); assert.ok(b.run.go > NOW + 9500);
  const node = await val(b.run.path); assert.equal(node.go, b.run.go); assert.equal(node.e, undefined);
  const c = await start(P, 'jaywalk', K2, NOW + 60_000);
  assert.equal(c.run.try, a.run.try + 1, 'another key: the open try closed, the next one — as before');
});

test('FREEFALL: the same try, no pause spent — at the start and on the way back', async () => {
  const P = await player(), a = await start(P, 'freefall', K1, NOW), b = await start(P, 'freefall', K1, NOW + 9500);
  assert.equal(b.run.try, a.run.try); assert.equal(b.run.leg, 0); assert.equal(b.run.holds, a.run.holds); assert.ok(b.run.go > NOW + 9500);
  const c = await start(P, 'freefall', K2, b.run.go + 4000, 1), d = await start(P, 'freefall', K2, b.run.go + 14_000, 1);
  assert.equal(c.run.leg, 1); assert.equal(d.run.leg, 1); assert.equal(d.run.holds, c.run.holds); assert.deepEqual(d.run.ev, c.run.ev);
  const e = await start(P, 'freefall', K3, d.run.go + 5000, 1);
  assert.equal(e.run.leg, 2, 'another key: a pause spent — as before'); assert.equal(e.run.holds, d.run.holds - 1);
});

test('SIDEWAYS: a way back asked again costs no second pause — even the last one', async () => {
  const P = await player(), a = await start(P, 'sideways', K1, NOW), b = await start(P, 'sideways', K1, NOW + 9500);
  assert.equal(b.run.try, a.run.try); assert.equal(b.run.pl, a.run.pl);
  // (a hold right after tick 0: `!` at tick 1 — the engine's car stands on the road)
  const T0 = b.run.t0; await ref(`${b.run.path}/c/0`).set({ s: '!1', at: T0 + 200 });
  const c = await start(P, 'sideways', K2, T0 + 4000, 1), d = await start(P, 'sideways', K2, T0 + 14_000, 1);
  assert.ok(c.run && d.run, JSON.stringify([c, d]).slice(0, 300));
  assert.equal(d.run.pl, c.run.pl, 'the same pause'); assert.equal(d.run.T, c.run.T);
  const e = await start(P, 'sideways', K3, d.run.t0 + 5000, 1); assert.equal(e.run.pl, d.run.pl - 1, 'another key: spent — as before');
  const f = await start(P, 'sideways', 'lostkey000004', e.run.t0 + 5000, 1); assert.equal(f.run.pl, 0);
  const g = await start(P, 'sideways', 'lostkey000004', f.run.t0 + 5000, 1); assert.ok(g.run, 'the LAST pause\'s way back, asked again'); assert.equal(g.run.pl, 0);
});

test('`today` from the phone that still waits for its answer never closes the run under it', async () => {
  const P = await player(), a = await start(P, 'highrise', K1, NOW);
  await dailyAction(P.uid, { action: 'today', open: 'highrise' }, NOW + 60_000);
  const b = await start(P, 'highrise', K1, NOW + 61_000);
  assert.ok(b.run && b.run.path === a.run.path, JSON.stringify(b).slice(0, 200));
  assert.equal((await rec(P, 'highrise')).e, undefined);
});

// ---- the fresh-eyes review of the key itself
const GAMES = ['highrise', 'jaywalk', 'freefall', 'sideways'];
test('AN OLDER ASK THAT LANDS LATE never moves the GO under the run the newer answer started', async () => {
  for (const g of GAMES) {
    const P = await player(); await ask(P, g, `${K1}.1`, NOW);
    const b = await ask(P, g, `${K1}.3`, NOW + 9500), was = await val(b.run.path);
    await assert.rejects(ask(P, g, `${K1}.2`, NOW + 12_000), e => e.status === 409, `${g}: refused as ONE MOMENT`);
    assert.deepEqual(await val(b.run.path), was, `${g}: its node untouched`);
    // … also once the run is played on: before, it ended HIGH RISE's one shot / closed a try as a page that never heard
    await ref(`${b.run.path}/c/0`).set({ s: g === 'highrise' ? 'k' : '0', at: NOW + 14_000 });
    await assert.rejects(ask(P, g, `${K1}.2`, NOW + 15_000), e => e.status === 409, g);
    const r = await rec(P, g); assert.equal(r.e, undefined, `${g}: still open`); assert.equal(r.n == null || r.n === 1, true);
  }
});

test('THE UN-MISS: once its GO has passed a leg starts over three times a run at most, by the same key — before its GO as often as it is asked', async () => {
  for (const g of GAMES.filter(x => x !== 'sideways')) {   // (SIDEWAYS: a first leg nobody played on starts over by any key — its own older rule)
    const P = await player(); let r = await start(P, g, K1, NOW), at = NOW;
    for (let i = 0; i < 6; i++) { at += 700; r = await start(P, g, K1, at); assert.ok(r.run, `${g}: before the GO`); }
    const path = r.run.path; let free = 0;
    for (let i = 0; i < 8; i++) { at = r.run.go + 9000; r = await start(P, g, K1, at); if (!r.run || r.run.path !== path || (g === 'freefall' && r.run.leg > 0)) break; free++; }
    assert.equal(free, 3, `${g}: three, then read as it always was (${JSON.stringify(r).slice(0, 160)})`);
  }
  // SIDEWAYS: a way back
  const P = await player(), b = await start(P, 'sideways', K1, NOW), T0 = b.run.t0; await ref(`${b.run.path}/c/0`).set({ s: '!1', at: T0 + 200 });
  let c = await start(P, 'sideways', K2, T0 + 4000, 1), at = T0 + 4000; const left = c.run.pl;
  for (let i = 0; i < 3; i++) { at += 14_000; c = await start(P, 'sideways', K2, at, 1); assert.equal(c.run.pl, left); }
  c = await start(P, 'sideways', K2, at + 14_000, 1); assert.equal(c.run.pl, left - 1, 'the fourth one is a pause');
});

test('a FINISH that lands late never closes the next try', async () => {
  for (const g of ['jaywalk', 'freefall', 'sideways']) {
    const P = await player(), a = await start(P, g, K1, NOW);
    await dailyAction(P.uid, { action: 'finish', game: g, try: a.run.try }, NOW + 60_000);
    const b = await start(P, g, K2, NOW + 65_000); assert.equal(b.run.try, a.run.try + 1);
    const f = await dailyAction(P.uid, { action: 'finish', game: g, try: a.run.try }, NOW + 67_000); assert.ok(f && f.day === DAY, `${g}: answered all the same`);
    const r = await rec(P, g); assert.equal(r.t[b.run.try].e, undefined, `${g}: the next try is still open`); assert.equal((await val(b.run.path)).e, undefined);
    await dailyAction(P.uid, { action: 'finish', game: g }, NOW + 120_000); assert.ok((await rec(P, g)).t[b.run.try].e, `${g}: a phone that names no try (an older build) closes the open one, as before`);
  }
});
