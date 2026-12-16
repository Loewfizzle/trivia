// FREEFALL — THE TWO REDS + THE CAP (Dec 16 — the server review's D6; docs/freefall.md "THE CAP"): THE DAILY on the emulators (/api, no
// browser), on FIXED clocks either side of THE CAP's line (CAP_AT — the 4 am New York of Dec 17 2026; TESTS ARE NEVER DATE-BOUND):
//   · a NEW try (its GO past CAP_AT): THE WORST HONEST RUN (kit/ff-cap.mjs — 30:00 of play, a move every tick) as a phone sends it (7,200
//     chunks) → FINISH judges it (taken — the floors = the run's) · 8,001 chunks → refused 'too many chunks' · one chunk of 201 characters →
//     refused 'chunk too long' (the rules refuse both writes too: rules.test.mjs)
//   · a STORED try (its GO before CAP_AT — what the days before this pass hold, 7 days kept) OVER THE CAP — 9,000 chunks · a 360-character
//     chunk (an old writer split at 400): FINISH judges it as it always did · the RELEASE of its HELD day credits it (DEEPEST RUN + THE AVERAGE)
//     · THE RECOUNT re-judges it to the same floors — never refused after the fact
//   cd tests/integration && node --test ff-cap.test.mjs        (the emulators running — its OWN file: it wipes the nodes it uses)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '20000';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_TEST_OFF = 'freefall';     // (FREEFALL's daily open whatever the date — the fixed days below)

import { withParty } from './kit/party.mjs';
import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, forgetPids } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies } from '../../api/_lib/dailies.js';
import { forgetFfDays, FREEFALL_DAILY } from '../../api/_lib/freefall-daily.js';
import { forgetSwept, forgetClosed } from '../../api/_lib/daily-close.js';
import { CAP_AT, CLOCK } from '../../js/games/freefall/proof.js';
import { TICK_HZ } from '../../js/games/freefall/tuning.js';
import { worstRun, cutsFlush, cutsN, cutsWithOne, chunksOf, shapeOf } from './kit/ff-cap.mjs';

const MS = 1000 / TICK_HZ, DAY = 86_400_000;
const NEW = CAP_AT + DAY + 9 * 3_600_000;        // Fri Dec 18 2026, 1 pm Eastern — a day after THE CAP's line
const OLD = CAP_AT - 2 * DAY + 9 * 3_600_000;    // Tue Dec 15 2026, 1 pm Eastern — a day this pass's deploy found stored
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'ffheld'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetFfDays(); clearSwitchCache(); loadDailies(); forgetClosed(); forgetSwept(); forgetPids && forgetPids(); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, at) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', at);
const D = withParty((uid, body, at) => dailyAction(uid, body, at));
const pidOf = uid => val(`uids/${uid}`);
const RUNS = new Map();
const worstOn = seed => { if (!RUNS.has(seed)) RUNS.set(seed, worstRun(seed, 'daily')); return RUNS.get(seed); };

/** a try played to THE CEILING with a move every tick, its leg's chunks cut by `cutsFor(run)` (written as the database would stamp them),
 *  its end, then FINISH → { s (START's answer), f (FINISH's), run, c (the chunks) } */
async function worstTry(uid, name, at, cutsFor) {
  await ensure(uid, name, at - 30 * DAY);
  const s = await D(uid, { action: 'start', game: 'freefall' }, at);
  const run = worstOn(s.run.seed), c = chunksOf(run, cutsFor(run), s.run.go);
  await ref('/').update(Object.fromEntries(Object.entries(c).map(([i, x]) => [`${s.run.path}/c/${i}`, x])));
  const endAt = Math.round(s.run.go + run.end * MS) + 500;
  await ref(`${s.run.path}/e`).set(endAt);
  const f = await D(uid, { action: 'finish', game: 'freefall' }, endAt + 100);
  return { s, f, run, c, endAt };
}

test('THE CAP — a NEW try (past CAP_AT): the worst honest 30:00 run as a phone sends it is TAKEN (the server\'s floors = the run\'s); 8,001 chunks refused; one chunk of 201 characters refused', async () => {
  assert.deepEqual([CLOCK.chunks, CLOCK.chunkMax], [8000, 200]);
  const w = await worstTry('fc-new', 'FcNew', NEW, cutsFlush);
  assert.equal(w.run.st, 'cap'); assert.ok(w.run.lt.length > 100_000, `${w.run.lt.length} moves — one every tick`);
  assert.deepEqual(shapeOf(w.c), { n: 7200, longest: shapeOf(w.c).longest }); assert.ok(shapeOf(w.c).longest <= CLOCK.chunkMax);
  assert.ok(!w.f.try.bad, `taken: ${JSON.stringify(w.f.try)}`); assert.equal(w.f.try.f, w.run.floor); assert.equal(w.f.try.w, 'cap', 'the run ends AT THE CEILING');
  const over = await worstTry('fc-over', 'FcOver', NEW + 3_600_000, run => cutsN(run, CLOCK.chunks + 1));
  assert.equal(over.f.try.bad, 'too many chunks', `8,001 chunks: ${JSON.stringify(over.f.try)}`); assert.equal(over.f.try.f, 0);
  const edge = await worstTry('fc-edge', 'FcEdge', NEW + 7_200_000, run => cutsN(run, CLOCK.chunks));
  assert.ok(!edge.f.try.bad && edge.f.try.f === edge.run.floor, `exactly 8,000 chunks: taken (${JSON.stringify(edge.f.try)})`);
  const long = await worstTry('fc-long', 'FcLong', NEW + 10_800_000, run => cutsWithOne(run, CLOCK.chunkMax + 1));
  assert.equal(shapeOf(long.c).longest, 201);
  assert.equal(long.f.try.bad, 'chunk too long', `a 201-character chunk: ${JSON.stringify(long.f.try)}`);
  const at200 = await worstTry('fc-200', 'Fc200', NEW + 14_400_000, run => cutsWithOne(run, CLOCK.chunkMax));
  assert.ok(shapeOf(at200.c).longest === 200 && !at200.f.try.bad && at200.f.try.f === at200.run.floor, `a chunk of exactly 200: taken (${JSON.stringify(at200.f.try)})`);
});

test('THE CAP — a STORED try OVER it (its GO before CAP_AT: 9,000 chunks · a 360-character chunk): judged as it always was at FINISH, its HELD day RELEASED (DEEPEST RUN + THE AVERAGE), THE RECOUNT re-judges it to the same floors — never refused after the fact', async () => {
  const { heldRelease } = await import('../../api/_lib/held.js');
  for (const [uid, name, at, cutsFor, what] of [['fc-old1', 'FcOldA', OLD, run => cutsN(run, 9000), '9,000 chunks'], ['fc-old2', 'FcOldB', OLD + 3_600_000, run => cutsWithOne(run, 360), 'a 360-character chunk']]) {
    const w = await worstTry(uid, name, at, cutsFor), pid = await pidOf(uid), day = w.s.day;
    assert.ok(w.s.run.go < CAP_AT, 'a try from before THE CAP');
    assert.ok(shapeOf(w.c).n > CLOCK.chunks || shapeOf(w.c).longest > CLOCK.chunkMax, `${what}: over THE CAP (${JSON.stringify(shapeOf(w.c))})`);
    // FINISH (the close a day before this pass made — the same judge): the floors, never 'too many chunks' / 'chunk too long'
    assert.ok(!w.f.try.bad && w.f.try.f === w.run.floor && w.f.try.w === 'cap', `${what}: judged as before (${JSON.stringify(w.f.try)})`);
    // a 30:00 dive past floor 5,000 is too perfect for a human: THE HOLD — the day waits on /admin
    assert.equal(w.f.try.hh, 1, `${what}: HELD (too perfect) — the RELEASE path`);
    // THE RECOUNT's judge (FREEFALL_DAILY.rejudge — READS ONLY): the same floors from the stored legs
    const rec = await val(`dly/freefall/${day}/p/${pid}`), rj = await FREEFALL_DAILY.rejudge({ day, record: rec });
    assert.equal(rj.length, 1); assert.ok(!rj[0].gone && !rj[0].r.bad && rj[0].r.f === w.run.floor, `${what}: THE RECOUNT re-judges it the same (${JSON.stringify(rj[0].r)})`);
    // the HELD day's RELEASE (/admin): the try credited — DEEPEST RUN + THE AVERAGE (DAILY RUNS COUNT ON THE BOARDS)
    const r = await heldRelease(`dly_freefall_${day}_${w.f.try.i}_${pid}`, w.endAt + 60_000);
    assert.equal(r.day.score, w.f.try.s, `${what}: the RELEASE puts the day back`);
    const sb = await val(`pstats/${pid}`);
    assert.equal(sb.b['freefall-solo'].a, w.run.floor, `${what}: DEEPEST RUN = the judge's floors`);
    assert.equal(Object.values(sb.av['freefall-solo']).reduce((n, x) => n + x[0], 0), 1, `${what}: THE AVERAGE took it`);
    // … and THE RECOUNT after the RELEASE still reads it the same
    const rj2 = await FREEFALL_DAILY.rejudge({ day, record: await val(`dly/freefall/${day}/p/${pid}`) });
    assert.ok(!rj2[0].r.bad && rj2[0].r.f === w.run.floor && rj2[0].rl, `${what}: re-judged the same after the RELEASE`);
  }
});
