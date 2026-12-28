// THE SIDEWAYS DAILY A — THE SERVER HALF on the emulators (/api, no browser; docs/sideways.md "THE DAILY"):
//   START (the sealed seed — never in an answer before it) → the run's chunks on the try's ONE proof node (server-stamped — written here as the
//   database would stamp them) → a HOLD (the page hidden: the hold `!` goes up at once; the next START reads the node, stamps the way back AT the
//   hold's tick — the phone adopts the run so far) → finish: the server's corners = the phone's · THREE TRIES ALL DAY (the day counts at try 1's
//   finish; a better try raises score · points · DAILY BEST only) · THE HELD TRY (a lost / late hold chunk, an empty leg, the 4th hold) · THE ROOM
//   WINS' free hold · THE HOLD 600+ (the line lowered for the test: SW_HOLD_TEST — DAILY_TEST only) → RELEASE / REJECT · the abandoned try · THE PRUNE.
//   cd tests/integration && node --test daily-sideways.test.mjs        (the emulators running — its OWN file: it opens the OFF row)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '20000';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_SECRET = 'sideways-daily-test-course';   // (the sealed course pinned — daily-drop's red: a wiped dsecret made a random secret, so random courses for the bots)
delete process.env.DAILY_TEST_OFF;           // (SIDEWAYS DAILY B: live by its own liveFrom (Mon Dec 14 — config.js) — never an emulator opener: the clock below is Wed Dec 16)

import { withParty, party } from './kit/party.mjs';
import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, settleRun, forgetPids } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies, liveFor, pairLiveOn, openDailies, livePairs, SCHED_PATH } from '../../api/_lib/dailies.js';
import { forgetSwDays, swDay, SIDEWAYS_DAILY } from '../../api/_lib/sideways-daily.js';
import { forgetSwept, forgetClosed } from '../../api/_lib/daily-close.js';
import { streakDay, dayNum, dayOf } from '../../js/core/streak.js';
import { createRun, resetRun, tick, resultOf } from '../../js/games/sideways/engine.js';
import { createBot } from '../../js/games/sideways/bot.js';
import { TICK_HZ, RULE_SETS } from '../../js/games/sideways/tuning.js';
import { packRange, finalCount } from '../../js/games/sideways/proof.js';
import { TRIES, HOLDS, swScore, rulesOfDay, V15_DAY } from '../../js/games/sideways/daily.js';
import { dailyPoints } from '../../js/core/daily-points.js';
import { SW_BOARD } from '../../js/core/match-report.js';

const NOW = Date.UTC(2026, 11, 16, 18, 0, 0);   // Wed Dec 16 2026, 1 pm Eastern (a fixed test clock)
const DAY = 86_400_000, WEEK_AGO = NOW - 30 * DAY, MS = 1000 / TICK_HZ;
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'ffheld', 'swrun', 'swsig'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetSwDays(); clearSwitchCache(); loadDailies(); forgetClosed(); forgetSwept(); forgetPids && forgetPids(); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, at = WEEK_AGO) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', at);
const D = withParty((uid, body, at) => dailyAction(uid, body, at));   // (THE HARDENING PASS — D2: a `pause { room }` meets a REAL party — kit/party.mjs)
const rejects = async (p, status, code) => {
  try { await p; } catch (e) { assert.equal(e.status, status, `${code}: status ${e.status} ${e.code} (${e.message})`); if (code) assert.equal(e.code, code); return e; }
  assert.fail(`expected ${status} ${code}`);
};
const pidOf = uid => val(`uids/${uid}`);
const G = 'sideways';
const dailyRowTest = id => !['password', 'coastclear', 'glow', 'drop', 'sideways', 'jaywalk', 'highrise', 'freefall'].includes(id);   // (DAILY_TEST's fake + test rows)

/** A PHONE: its own run on the START answer's seed (the bot's hands), its holds, what it has sent */
function phone(answer, skill = 'decent', dice = 3) {
  const R = createRun(); resetRun(R, answer.run.seed, RULE_SETS[answer.run.rs]);
  return { R, bot: createBot(skill, dice), holds: [], sent: 0, k: 0, path: answer.run.path };
}
/**
 * ONE LEG on the phone: the bot drives on from where its run stands (EXACT RESUME — a hold never changes the run) to `until` (a tick) or the
 * out; `hide` = the page hidden there (a HOLD — its `!` in the last chunk); the new events go up in chunks stamped on the leg's clock (tick T at
 * the answer's t0 — the server's time) + lag; `lose` = the last chunk never lands · `late` = it lands this much later. → { end (a server time
 * after it), out }
 */
async function leg(P, answer, { until = Infinity, hide = false, lose = false, late = 0, lag = 140 } = {}) {
  const { t0, T } = answer.run, R = P.R;
  while (R.car.st === 0 && R.car.t < until) tick(R, P.bot.held(R));
  if (hide && R.car.st === 0) P.holds.push(R.car.t);
  const N = finalCount(R, P.holds), all = [];
  { let a = 0, b = 0; while (a < R.n || b < P.holds.length) { const hd = b < P.holds.length && (a >= R.n || P.holds[b] < (R.log[a] >> 2)); all.push(hd ? { h: 1, t: P.holds[b++] } : { t: R.log[a++] >> 2 }); } }
  const patch = {};
  let ev = P.sent, lastAt = t0;
  while (ev < N) {
    let to = Math.min(N, ev + 12);
    for (let k = ev; k < to; k++) if (all[k].h) { to = k + 1; break; }
    const lastE = all[to - 1], at = Math.round(t0 + (lastE.t - T) * MS) + lag + (to === N ? late : 0);
    if (!(to === N && lose)) { patch[`${P.path}/c/${P.k++}`] = { s: packRange(R, P.holds, ev, to), at }; P.sent = to; lastAt = at; }
    ev = to;
  }
  if (Object.keys(patch).length) await ref('/').update(patch);
  const endT = R.car.st !== 0 ? R.car.t : P.holds.length && hide ? P.holds[P.holds.length - 1] : R.car.t;
  return { end: Math.max(lastAt, Math.round(t0 + (endT - T) * MS) + lag) + 400, out: R.car.st !== 0 };
}
const corners = P => resultOf(P.R).corners;
const scoreOfP = P => { const r = resultOf(P.R); return swScore(r.corners, r.perfects); };
/** a whole try: START → drive to the out → the phone's `e` → FINISH */
async function oneTry(uid, at, skill, dice) {
  const s = await D(uid, { action: 'start', game: G }, at);
  const P = phone(s, skill, dice), L = await leg(P, s);
  await ref(`${P.path}/e`).set(L.end);
  const f = await D(uid, { action: 'finish', game: G }, L.end + 100);
  return { s, P, f, end: L.end };
}

test('THE ROW + THE PAIR: SIDEWAYS live by its own liveFrom (Mon Dec 14) — every day while THE DROP is off (its pair not live); START = a fresh try on the SEALED seed — never in an answer before it', async () => {
  const day = streakDay(NOW);
  await D('sw-zed', { action: 'today' }, NOW).catch(() => null);
  assert.ok(liveFor(day).includes(G), 'live on Wed Dec 16 by its liveFrom (no opener)');
  assert.ok(!liveFor(day).includes('drop'), 'THE DROP\'s row ships OFF (no schedule here)');
  assert.equal(pairLiveOn(day, G), false, 'the second pair OFF — SIDEWAYS every day, as THE DROP would be');
  const uid = 'sw-amy'; await ensure(uid, 'SwAmy');
  const pid = await pidOf(uid);
  // BEFORE START: `today`, `ended`, a move — no seed anywhere
  const t0 = await D(uid, { action: 'today', share: true }, NOW + 1000);
  const { seed } = await swDay(day);
  assert.ok(/^d[0-9a-z]+$/.test(seed));
  assert.ok(!JSON.stringify(t0).includes(seed), 'the sealed seed never in `today`');
  assert.ok(t0.dailies.some(d => d.id === G), 'listed today');
  await rejects(D(uid, { action: 'ended', game: G }, NOW + 1100), 409, 'not_finished');
  await rejects(D(uid, { action: 'finish', game: G }, NOW + 1200), 409);
  // START: the seed, the try's node, tick 0 three seconds on
  const s = await D(uid, { action: 'start', game: G }, NOW + 2000);
  assert.equal(s.run.seed, seed, 'the day\'s sealed seed — the same for everyone');
  assert.equal(s.run.try, 0); assert.equal(s.run.T, 0); assert.equal(s.run.rs, rulesOfDay(day)); assert.equal(s.run.rs, 'v14', 'a day before V15_DAY keeps the rules it was played with'); assert.equal(s.run.left, TRIES - 1); assert.equal(s.run.pl, HOLDS);
  assert.equal(s.run.path, `dly/${G}/${day}/w/${uid}/0`);
  assert.ok(s.run.t0 - (NOW + 2000) >= 2900 && s.run.t0 - (NOW + 2000) < 3500, `tick 0 = START + 3 s (${s.run.t0 - NOW - 2000})`);
  const node = await val(s.run.path);
  assert.deepEqual([node.go, node.rs, node.p], [s.run.go, rulesOfDay(day), pid]);
  const t1 = await D(uid, { action: 'today' }, NOW + 3000);
  assert.ok(!JSON.stringify(t1).includes(seed), 'still no seed in `today` (only START hands it out)');
  assert.ok(t1.tries[G].tries[0].open);
  const other = await (async () => { await ensure('sw-ann', 'SwAnn'); return D('sw-ann', { action: 'start', game: G }, NOW + 4000); })();
  assert.equal(other.run.seed, seed, 'the same course for everyone');
});

// SIDEWAYS U1 — v15 (FAIR GEMS) from V15_DAY's start: one day, ONE rule set for everyone; a full try is the server's replay under it
test('U1 — THE DAY v15 BEGINS: START names v15, a full try is judged under it (the server\'s corners = the phone\'s), counted, its record says v15', async () => {
  const at = Date.UTC(Number(V15_DAY.slice(1, 5)), Number(V15_DAY.slice(5, 7)) - 1, Number(V15_DAY.slice(7)), 18, 0, 0), uid = 'sw-v15';
  await ensure(uid, 'SwFair');
  await openDailies(at); clearSwitchCache();
  try {
    const { s, P, f } = await oneTry(uid, at, 'decent', 11);
    assert.equal(s.day, V15_DAY); assert.equal(s.run.rs, 'v15');
    assert.equal(f.try.s, scoreOfP(P), `the server's replay = the phone's run (${corners(P)} corners)`);
    assert.equal((await val(`dly/${G}/${s.day}/p/${await pidOf(uid)}`)).t[0].rs, 'v15');
  } finally { await openDailies(NOW); clearSwitchCache(); }
});

test('A FULL TRY = THE DAY COUNTED: the SERVER\'s corners = the phone\'s · the streak + DAILY_XP once · the day\'s counted finish (THE GAUNTLET + PERFECT WEEK read it) · DAILY POINTS · EVERYONE + the histogram · DAILY BEST · the per-run board (sideways-v13) · KEEP CRASHED RUNS', async () => {
  const uid = 'sw-bob'; await ensure(uid, 'SwBob');
  const pid = await pidOf(uid);
  const { s, P, f } = await oneTry(uid, NOW + 60e3, 'decent', 11);
  const day = s.day, r = resultOf(P.R);
  assert.equal(f.score, scoreOfP(P), `the server's replay = the phone's run (${r.corners} corners, ${r.perfects} PERFECT)`);
  assert.equal(f.try.c, r.corners); assert.equal(f.try.p, r.perfects);
  assert.equal(f.counted, true); assert.ok(f.outcome && f.outcome.xp.total > 0, 'the XP, once'); assert.equal(f.left, TRIES - 1);
  const st = await val(`pstats/${pid}`);
  assert.ok(st.m[`daily_${G}_${day}`], 'the streak day stepped');
  assert.equal(st.dl.days[day].g[G], 1, 'the day\'s counted finish — THE GAUNTLET (THE SWEEP) + PERFECT WEEK read it');
  assert.equal(await val(`pstats/${pid}/dp/d/${day}/g/${G}`), dailyPoints(G, f.score, day), 'DAILY POINTS from the one table');
  assert.equal(f.first, true); assert.equal((await val(`pstats/${pid}/db/${G}`)).s, f.score, 'DAILY BEST');
  assert.ok(Number(await val(`dly/${G}/${day}/n`)) >= 1, 'EVERYONE: a finisher more');
  const hist = await val(`dly/${G}/${day}/h`), b = SIDEWAYS_DAILY.bucket(f.score);
  assert.ok(hist && hist[b] >= 1, `the histogram's bucket ${b}`);
  assert.equal(await val(`lb/${SW_BOARD}/all/${pid}`), r.corners, 'DAILY RUNS COUNT ON THE BOARDS: the try on sideways-v13');
  assert.ok(st.dr[`${G}_${day}_0`], 'credited once (pstats.dr)');
  const kept = Object.values((await val(`swrun/${pid}`)) || {});
  assert.equal(kept.length, 1, 'KEEP CRASHED RUNS: the try\'s replay record'); assert.equal(kept[0].c, r.corners); assert.equal(kept[0].sd, s.run.seed); assert.equal(kept[0].cd, 'DAILY');
  const e = await D(uid, { action: 'ended', game: G }, f.end ? f.end : NOW + 900e3);
  assert.equal(e.run.best.c, r.corners); assert.equal(e.run.left, TRIES - 1);
  const t = await D(uid, { action: 'today', share: true }, NOW + 950e3);
  assert.equal(t.mine[G], f.score); assert.equal(t.tries[G].left, TRIES - 1);
  assert.deepEqual(t.share[G].c, [r.corners, null, null]); assert.ok(!JSON.stringify(t.share[G]).includes(s.run.seed), 'the share: never the course');
});

test('THREE TRIES ALL DAY: a BETTER later try raises ONLY the score · points · DAILY BEST (no 2nd XP, streak step or counted finish); a worse one changes nothing; a 4th refused · THE THROWAWAY GATE at try 1', async () => {
  const uid = 'sw-cat'; await ensure(uid, 'SwCat');
  const pid = await pidOf(uid);
  const A = await oneTry(uid, NOW + 1200e3, 'first', 21);
  const st1 = await val(`pstats/${pid}`), n1 = await val(`dly/${G}/${A.s.day}/n`);
  // (the great bot, dice picked so it beats the first-timer)
  let B = null;
  for (let d = 31; d < 40 && !B; d++) { const P = phone({ run: { seed: A.s.run.seed, path: '' } }, 'great', d); while (P.R.car.st === 0) tick(P.R, P.bot.held(P.R)); if (scoreOfP(P) > A.f.score) B = d; }
  assert.ok(B, 'a better dice for the great bot');
  const Bt = await oneTry(uid, A.end + 20e3, 'great', B);
  assert.ok(Bt.f.score > A.f.score); assert.equal(Bt.f.raised, true); assert.equal(Bt.f.score, scoreOfP(Bt.P));
  const st2 = await val(`pstats/${pid}`);
  assert.equal(st2.xp, st1.xp, 'no 2nd XP'); assert.deepEqual(st2.st, st1.st, 'no 2nd streak step'); assert.equal(st2.dl.days[A.s.day].g[G], 1, 'one counted finish');
  assert.equal(await val(`dly/${G}/${A.s.day}/n`), n1, 'EVERYONE: still one finisher');
  assert.equal(await val(`dly/${G}/${A.s.day}/r/${pid}`), Bt.f.score, 'the day = the best try');
  assert.equal(await val(`pstats/${pid}/dp/d/${A.s.day}/g/${G}`), dailyPoints(G, Bt.f.score, A.s.day), 'the points RAISED');
  assert.equal((await val(`pstats/${pid}/db/${G}`)).s, Bt.f.score, 'DAILY BEST raised');
  // (the place + the lists wait until the 3rd try or the day's end: the ticket — JAYWALK J3's allDay — stays TRY AGAIN with tries left)
  const { ticketState } = await import('../../js/daily/today-logic.js');
  const tt = await D(uid, { action: 'today' }, Bt.end + 1000), row = { id: G, tries: 3, allDay: true, measure: 'corners' };
  assert.equal(ticketState(tt, row, { lineOf: () => 'x' }).st, 'between', 'tries left: no place yet');
  const C = await oneTry(uid, Bt.end + 20e3, 'first', 22);
  assert.equal(C.f.left, 0);
  if (C.f.score < Bt.f.score) assert.equal(C.f.score, Bt.f.score, 'a worse 3rd try changes nothing');
  const tt3 = await D(uid, { action: 'today' }, C.end + 1000);
  assert.equal(ticketState(tt3, row, { lineOf: () => 'x' }).st, 'done', 'the 3rd try: ADMITTED + the place');
  await rejects(D(uid, { action: 'start', game: G }, C.end + 5000), 409, 'no_tries');
  // THE THROWAWAY GATE: a profile made TODAY — not counted (out of the histogram)
  const g = 'sw-gate'; await ensure(g, 'SwGate', NOW - 3600e3);
  const gp = await pidOf(g);
  const g1 = await oneTry(g, NOW + 1900e3, 'decent', 5);
  assert.equal(g1.f.counted, false, 'a same-day profile: counts from tomorrow'); assert.equal(await val(`dly/${G}/${g1.s.day}/x/${gp}`), 1);
  assert.equal(await val(`lb/${SW_BOARD}/all/${gp}`), null, 'nothing on the board either');
});

test('THE HELD TRY: hidden mid-try → START = the way back AT the hold\'s tick (the run so far handed back — the phone adopts it); the 3 pauses; corners = the phone\'s across every leg · a 4th hold ENDS the try', async () => {
  const uid = 'sw-dan'; await ensure(uid, 'SwDan');
  let s = await D(uid, { action: 'start', game: 'sideways' }, NOW + 2400e3);
  const P = phone(s, 'great', 4);
  let L = await leg(P, s, { until: 400, hide: true });
  assert.ok(!L.out, 'still on the road at the hold');
  for (let h = 1; h <= HOLDS; h++) {
    const back = await D(uid, { action: 'start', game: G, resume: 1 }, L.end + 30e3);
    assert.ok(back.run, `hold ${h}: a way back`); assert.equal(back.run.T, P.holds[h - 1], 'AT the hold\'s tick'); assert.equal(back.run.pl, HOLDS - h, 'a pause spent');
    assert.equal(back.run.ev.length, P.R.n, 'the run so far — every input the phone sent'); assert.deepEqual(back.run.holds, P.holds);
    assert.equal((await val(`${P.path}/h/${h - 1}`)), back.run.t0 - 2400, 'the stamp on the node');
    L = await leg(P, back, h < HOLDS ? { until: P.R.car.t + 300, hide: true } : { until: P.R.car.t + 300, hide: true });
    s = back;
    if (L.out) break;
  }
  if (!L.out) {
    // a 4th hold: no pause left → START ENDS the try there (scored as it stands)
    const r = await D(uid, { action: 'start', game: G, resume: 1 }, L.end + 30e3);
    assert.equal(r.ended, 'hold'); assert.ok(r.fin.try.c >= corners(P), `scored as it stands — the v12 judge's rule: the car drives on with its last input to its end (${r.fin.try.c} ≥ ${corners(P)})`);
  }
});

test('A LOST + A LATE HOLD CHUNK · AN EMPTY LEG: the hold never landed → START ends the try (no pause); landed late (past THE PAUSE GAP) → ends; hidden in the 3 · 2 · 1 → a fresh start (try 0) / the same way back again (a pause spent)', async () => {
  const uid = 'sw-eve'; await ensure(uid, 'SwEve');
  const pid = await pidOf(uid);
  // hidden before tick 0 (nothing played): START again = the try starts over at tick 0, a new GO, nothing spent
  const s0 = await D(uid, { action: 'start', game: G }, NOW + 3000e3);
  const again = await D(uid, { action: 'start', game: G }, NOW + 3000e3 + 20e3);
  assert.equal(again.run.try, 0); assert.ok(again.run.go > s0.run.go); assert.equal(again.run.pl, HOLDS); assert.equal(again.run.T, 0);
  assert.equal((await val(again.run.path)).go, again.run.go, 'the node\'s GO moved with it');
  // a hold whose chunk was LOST → no pause: the try ENDS at START
  const P = phone(again, 'decent', 8);
  let L = await leg(P, again, { until: 300, hide: true, lose: true });
  const r = await D(uid, { action: 'start', game: G, resume: 1 }, L.end + 20e3);
  assert.equal(r.ended, 'hold', 'no hold reached the server'); assert.equal(r.fin.try.why, undefined); assert.equal((await val(`dly/${G}/${again.day}/p/${pid}`)).t[0].why, 'hold');
  // a hold chunk LATE (past THE PAUSE GAP) → ends
  const s2 = await D(uid, { action: 'start', game: G }, L.end + 60e3);
  const P2 = phone(s2, 'decent', 9);
  L = await leg(P2, s2, { until: 300, hide: true, late: 4000 });
  const r2 = await D(uid, { action: 'start', game: G, resume: 1 }, L.end + 20e3);
  assert.equal(r2.ended, 'hold', 'a late hold never counts');
  // an EMPTY leg (hidden in the 3 · 2 · 1 after a way back): the same way back stamped again — a pause spent
  const s3 = await D(uid, { action: 'start', game: G }, L.end + 60e3);
  const P3 = phone(s3, 'great', 10);
  L = await leg(P3, s3, { until: 300, hide: true });
  const b1 = await D(uid, { action: 'start', game: G, resume: 1 }, L.end + 10e3);
  const b2 = await D(uid, { action: 'start', game: G, resume: 1 }, L.end + 12e3);
  assert.equal(b2.run.T, b1.run.T, 'the same tick'); assert.ok(b2.run.t0 > b1.run.t0, 'a new way back'); assert.equal(b2.run.pl, HOLDS - 2, 'the empty leg spent a pause');
});

test('THE ROOM WINS: a room that really started a game mid-try = a FREE hold (none of the 3 spent); a lonely / fake room refused; the try resumes EXACTLY at the next START', async () => {
  const uid = 'sw-gus'; await ensure(uid, 'SwGus');
  const pid = await pidOf(uid);
  const s = await D(uid, { action: 'start', game: G }, NOW + 4000e3);
  const P = phone(s, 'great', 12);
  const L = await leg(P, s, { until: 500, hide: true });
  await rejects(D(uid, { action: 'pause', game: G, day: s.day }, L.end + 100), 409, 'no_room_game');
  const hpid = (await ensure('sw-gus-host', 'SwGusHost'), await pidOf('sw-gus-host'));
  await ref('rooms/SWRM').set({ meta: { hostId: 'host', status: 'playing', go: { at: L.end + 150, m: 'mswrm1', g: 'overclock' } }, players: { [uid]: { name: 'GUS', pid }, host: { name: 'HOST', pid: hpid } } });
  const r = await D(uid, { action: 'pause', game: G, day: s.day, room: 'SWRM' }, L.end + 200);
  assert.equal(r.held, 1);
  const back = await D(uid, { action: 'start', game: G }, L.end + 240e3);   // (four minutes in the room — inside the hold's 10-minute bound)
  assert.ok(back.run, `the way back (${back.ended || ''})`);
  {
    assert.equal(back.run.room, 1, 'the free hold'); assert.equal(back.run.pl, HOLDS, 'none of the 3 spent'); assert.equal(back.run.T, P.holds[0]);
    await rejects(D(uid, { action: 'pause', game: G, day: s.day, room: 'SWRM' }, back.run.t0 + 2000), 409, 'room_used');
    const L2 = await leg(P, back);
    await ref(`${P.path}/e`).set(L2.end);
    const f = await D(uid, { action: 'finish', game: G }, L2.end + 100);
    assert.equal(f.score, scoreOfP(P), 'REPLAY = LIVE through a room hold');
  }
});

test('THE HOLD (600+ corners — the line lowered for the test) → a NON-COUNTING finish, /admin\'s HELD LIST · RELEASE puts the day back (counted, DAILY BEST, the board) · REJECT → NOT COUNTED TODAY', async () => {
  process.env.SW_HOLD_TEST = '5';
  try {
    const uid = 'sw-max'; await ensure(uid, 'SwMax');
    const pid = await pidOf(uid);
    let H = null;
    for (let at = NOW + 5000e3, d = 40; d < 50; d++, at += 600e3) { const t = await oneTry(uid, at, 'great', d); if (t.f.try.hh) { H = t; break; } if (t.f.left === 0) break; }
    assert.ok(H, 'a held try (5+ corners)'); assert.equal(H.f.left, TRIES - 1, 'the first try held');
    assert.equal(H.f.counted, false, 'a non-counting finish'); assert.equal(await val(`pstats/${pid}/db/${G}`), null, 'DAILY BEST untouched');
    const held = Object.entries((await val('ffheld')) || {}).filter(([, x]) => x.pid === pid);
    assert.equal(held.length, 1); assert.equal(held[0][1].bd, 'sideways-daily'); assert.equal(held[0][1].dy, 1); assert.equal(held[0][1].f, H.f.try.c);
    assert.equal(await val(`lb/${SW_BOARD}/all/${pid}`), null, 'held: no board row');
    const { heldRelease } = await import('../../api/_lib/held.js');
    const rel = await heldRelease(held[0][0], H.end + 5000);
    assert.ok(rel.day, 'the day put back'); assert.equal(await val(`dly/${G}/${H.s.day}/r/${pid}`), H.f.score);
    assert.equal((await val(`pstats/${pid}/db/${G}`)).s, H.f.score, 'DAILY BEST after the RELEASE');
    assert.equal(await val(`lb/${SW_BOARD}/all/${pid}`), H.f.try.c, 'the board row after the RELEASE');
    // REJECT: another player's held try → off the list, the day marked REJECTED (NOT COUNTED TODAY)
    const u2 = 'sw-rex'; await ensure(u2, 'SwRex');
    const p2 = await pidOf(u2);
    let H2 = null;
    for (let at = NOW + 5000e3, d = 40; d < 50; d++, at += 600e3) { const t = await oneTry(u2, at, 'great', d); if (t.f.try.hh) { H2 = t; break; } if (t.f.left === 0) break; }
    assert.ok(H2);
    const id2 = Object.entries((await val('ffheld')) || {}).find(([, x]) => x.pid === p2)[0];
    const { adminAction } = await import('../../api/admin.js').catch(() => ({}));
    const { heldReject } = await import('../../api/_lib/held.js');
    if (heldReject) await heldReject(id2, H2.end + 5000); else await adminAction('boss', { action: 'heldReject', id: id2 }, H2.end + 5000);
    assert.equal(typeof (await val(`dly/${G}/${H2.s.day}/rj/${p2}`)), 'number', 'the REJECTED mark (NOT COUNTED TODAY)');
    assert.equal(await val(`ffheld/${id2}`), null);
  } finally { delete process.env.SW_HOLD_TEST; }
});

// THE HOLD + THE CAP (Dec 16 — B3): THE SIGNATURE HOLDS A DAILY TRY — the look-ahead script's try (the ace's hands) is HELD like a 600+ one:
// a non-counting finish (the ticket: BEING CHECKED), /admin's HELD LIST row carries its signature + WHY · RELEASE → the day counts · an
// honest try (the great bot's hands) is never held
test('THE SIGNATURE HOLDS A TRY (THE HOLD + THE CAP — B3): the ace\'s try → HELD (its WHY the signature) · RELEASE → the day counts · an honest try is never held', async () => {
  const uid = 'sw-sig'; await ensure(uid, 'SwSig');
  const pid = await pidOf(uid), at = NOW + 9000e3;
  const s = await D(uid, { action: 'start', game: G }, at);
  const P = phone(s, 'ace', 1);
  await leg(P, s, { until: 100 * TICK_HZ });
  P.bot = { held: () => 0 };   // (then the thumb lets go: the car runs wide at the next bend — a finished try)
  const L = await leg(P, s);
  await ref(`${P.path}/e`).set(L.end);
  const f = await D(uid, { action: 'finish', game: G }, L.end + 100);
  assert.ok(corners(P) >= 40, `the ace's try: ${corners(P)} corners`);
  assert.ok(f.try.hh, `HELD (${JSON.stringify(f.try)})`); assert.equal(f.counted, false, 'a non-counting finish (BEING CHECKED)');
  const held = Object.entries((await val('ffheld')) || {}).filter(([, x]) => x.pid === pid);
  assert.equal(held.length, 1);
  const [id, row] = held[0];
  assert.deepEqual([row.bd, row.dy, row.sg, row.f], ['sideways-daily', 1, 1, f.try.c]);
  assert.ok(row.sa >= 400 || row.sw >= 800, `AGREE ${row.sa} ‰ · WANT ${row.sw} ‰`);
  assert.match(row.why, /^THE SCRIPT'S SIGNATURE: ACE-AGREE \d+ % · ACE-WANT \d+ %/);
  assert.ok(Object.values((await val('swsig')) || {}).some(x => x.pid === pid && x.fl === 1), 'still LOGGED (swsig/)');
  const { heldRelease } = await import('../../api/_lib/held.js');
  const rel = await heldRelease(id, L.end + 5000);
  assert.ok(rel.day, 'RELEASE: the day put back'); assert.equal(await val(`dly/${G}/${s.day}/r/${pid}`), f.score);
  // an honest try: never held
  const u2 = 'sw-sig2'; await ensure(u2, 'SwSig2');
  const t2 = await oneTry(u2, at, 'great', 5);
  assert.ok(!t2.f.try.hh, `the great bot's try (${t2.f.try.c} corners) is never held`); assert.equal(t2.f.counted, true);
});

test('AN ABANDONED TRY: `today` closes it once it can\'t come back (no hold reached the server, quiet 20 s+) — never one held with a way back; THE DAY\'S CLOSE whatever its state · THE PRUNE past 7 days', async () => {
  const uid = 'sw-ian'; await ensure(uid, 'SwIan');
  const pid = await pidOf(uid);
  const s = await D(uid, { action: 'start', game: G }, NOW + 7000e3);
  const P = phone(s, 'decent', 14);
  const L = await leg(P, s, { until: 300 });   // (moves, then nothing — the phone gone, no hold)
  await D(uid, { action: 'today' }, L.end + 5000);
  assert.ok(!(await val(`dly/${G}/${s.day}/p/${pid}`)).t[0].e, 'in play a moment ago: left open');
  await D(uid, { action: 'today' }, L.end + 60e3);
  const rec = await val(`dly/${G}/${s.day}/p/${pid}`);
  assert.ok(rec.t[0].e, 'quiet with no way back: closed'); assert.equal(rec.t[0].why, 'quiet');
  assert.ok(await val(`dly/${G}/${s.day}/r/${pid}`) != null, 'scored as it stands');
  // a HELD try (a way back left) stays open through `today`
  const s2 = await D(uid, { action: 'start', game: G }, L.end + 90e3);
  const P2 = phone(s2, 'decent', 15);
  const L2 = await leg(P2, s2, { until: 300, hide: true });
  await D(uid, { action: 'today' }, L2.end + 120e3);
  assert.ok(!(await val(`dly/${G}/${s.day}/p/${pid}`)).t[1].e, 'held with a way back: kept for its RESUME');
  // THE DAY'S CLOSE: closed whatever its state
  const c = await settleRun({ pid, cart: SIDEWAYS_DAILY, day: s.day, now: NOW + DAY, force: true, today: dayOf(dayNum(s.day) + 1) });
  assert.ok(c); assert.ok((await val(`dly/${G}/${s.day}/p/${pid}`)).t[1].e, 'THE DAY\'S CLOSE closed it');
  // THE PRUNE
  const old = dayOf(dayNum(s.day) - 9);
  await ref(`dly/${G}/${old}`).set({ w: { u: { 0: { go: 1, z: 2, c: { 0: { s: '-a', at: 1 } } } } }, p: { pAAAAAAAAAAA: { st: 1, t: { 0: { c: 3, e: 2 } } } }, r: { pAAAAAAAAAAA: 30001 } });
  assert.equal(await SIDEWAYS_DAILY.prune({ day: old, back: 9 }), 1);
  assert.equal(await val(`dly/${G}/${old}/w`), null); assert.equal(await val(`dly/${G}/${old}/r/pAAAAAAAAAAA`), 30001);
  assert.equal(await SIDEWAYS_DAILY.prune({ day: dayOf(dayNum(s.day) - 3), back: 3 }), 0);
});

// SIDEWAYS DAILY B — THE GO-LIVE on the emulators with a fixed clock: THE DROP live by the owner's schedule (as the live site has it — progress/dlive),
// SIDEWAYS by its liveFrom (Mon Dec 14, THE ONE DAY LINE). `today`'s list on each day: the day's count never changes; `pairs` names both live pairs.
test('THE GO-LIVE (DAILY B): Sun Dec 13 THE DROP (SIDEWAYS not yet) · Mon Dec 14 3:59 am still Sunday\'s · 4:00 am SIDEWAYS in slot 3 · Tue Dec 15 THE DROP · Sun Dec 20 THE DROP', async () => {
  const at = (d, hm) => Date.parse(`2026-12-${d}T${hm}:00-05:00`);   // (Eastern, December)
  await ref(SCHED_PATH).set({ drop: { from: 'd20261101', at: WEEK_AGO, by: 'test' } });
  await ensure('sw-gl', 'SwGoLive');
  const list = async t => { clearSwitchCache(); await openDailies(t); const td = await D('sw-gl', { action: 'today' }, t); return { ids: td.dailies.map(d => d.id).filter(id => !dailyRowTest(id)), td }; };
  const sun = await list(at('13', '12:00'));
  assert.ok(sun.ids.includes('drop') && !sun.ids.includes(G), `Sun Dec 13: THE DROP, no SIDEWAYS (${sun.ids})`);
  assert.ok(!(sun.td.pairs || []).some(P => P.includes(G)), 'the second pair not live before the go-live');
  const edge = await list(at('14', '03:59'));
  assert.ok(edge.ids.includes('drop') && !edge.ids.includes(G), `3:59 am Mon: still Sunday's day (${edge.ids})`);
  const mon = await list(at('14', '04:00'));
  assert.ok(mon.ids.includes(G) && !mon.ids.includes('drop'), `4:00 am Mon Dec 14: SIDEWAYS (${mon.ids})`);
  assert.equal(mon.ids.indexOf(G), mon.ids.indexOf('coastclear') + 1, 'SIDEWAYS right under COAST CLEAR (slot 3 — Monday is COAST CLEAR\'s)');
  assert.deepEqual(mon.td.pairs, [['coastclear', 'glow'], ['drop', G]], 'both pairs live — the week help names each');
  assert.equal(mon.td.pair, 1, 'an older phone\'s GLOW WORDS line still there');
  const tue = await list(at('15', '12:00'));
  assert.ok(tue.ids.includes('drop') && !tue.ids.includes(G) && tue.ids.includes('glow'), `Tue Dec 15: THE DROP + GLOW WORDS (${tue.ids})`);
  const sun2 = await list(at('20', '12:00'));
  assert.ok(sun2.ids.includes('drop') && !sun2.ids.includes(G) && sun2.ids.includes('coastclear'), `Sun Dec 20: THE DROP + COAST CLEAR (${sun2.ids})`);
  for (const L of [sun, edge, mon, tue, sun2]) assert.equal(L.ids.length, sun.ids.length, 'the day\'s count never changes');
  // a START on THE DROP's day is refused for SIDEWAYS (not today's) — and taken on its own
  await rejects(D('sw-gl', { action: 'start', game: G }, at('15', '12:05')), 404);
  assert.deepEqual(livePairs('d20261215'), [['coastclear', 'glow'], ['drop', G]]);
  await ref(SCHED_PATH).set(null); clearSwitchCache(); await openDailies(NOW);
});
