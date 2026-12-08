// SIDEWAYS P4A — THE PROOF + THE JUDGE + THE HOLD + THE THUMB + THE COPYCAT (docs/sideways.md "THE PROOF" · "THE JUDGE"). PURE: the
// phone's writer half and the server's judge are the same file (js/games/sideways/proof.js); api/_lib/sideways.js is imported (it reaches
// no package — THE UNIT JOB INSTALLS NOTHING).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, resetRun, tick, replay, resultOf, logOf, tuneOf } from '../js/games/sideways/engine.js';
import { createBot } from '../js/games/sideways/bot.js';
import { TICK_HZ, IN_LEFT, IN_RIGHT, IN_NONE } from '../js/games/sideways/tuning.js';
import { seedOf } from '../js/games/sideways/logic.js';
import { packLog, packRange, unpackLog, logFromChunks, judgeSolo, judgeNode, thumbPeak, THUMB, START_LEAD_MS, RESUME_LEAD_MS, CLOCK, RULES, finalCount, HOLDS_MAX } from '../js/games/sideways/proof.js';
import { sidewaysSolo, SIDEWAYS_COUNTS, copyScore, isCopy, serverRow } from '../api/_lib/sideways.js';
import { RANKED } from '../js/games/sideways/proof.js';
import { swTooPerfect, SW_HOLD, extractMatch } from '../js/core/match-report.js';
import { scoreNode, nextStep, createGame, finalPatch } from '../js/games/sideways/director.js';
import { wouldLine } from '../js/games/sideways/lines.js';
import { swRunCard } from '../js/games/sideways/card.js';

const MS = 1000 / TICK_HZ, T = tuneOf({}), GO = 1_800_000_000_000;
/** a bot's whole run on a seed → { R, log } (capped: a run that never ends is cut by the caller's cap — none of these skills lives that long) */
function botRun(skill, seed, cap = 60 * 60 * TICK_HZ) {
  const R = createRun(); resetRun(R, seed, T);
  const b = createBot(skill, seed);
  while (R.car.st === 0 && R.car.t < cap) tick(R, b.held(R));
  return { R, log: logOf(R), res: resultOf(R) };
}
/** a run's events → a node's chunks, cut every `every` events, each stamped ON THE CLOCK (its last event's tick + a little lag) */
function nodeOf(log, holds = [], { go = GO, lag = 120, every = 6, stamps = [] } = {}) {
  const R = { n: log.length, log: Int32Array.from(log) }, N = finalCount(R, holds), c = {};
  let ev = 0, i = 0, seg = 0, base = go + START_LEAD_MS, segT = 0;
  const evTick = k => { const all = []; let a = 0, b = 0; while (a < log.length || b < holds.length) { const hold = b < holds.length && (a >= log.length || holds[b] < (log[a] >> 2)); all.push(hold ? { h: 1, t: holds[b++] } : { t: log[a++] >> 2 }); } return all[k]; };
  while (ev < N) {
    // (a chunk ENDS at a hold — the phone sends what it has when the page hides: the hold's own chunk is on the clock of the run before it)
    let to = Math.min(N, ev + every);
    for (let k = ev; k < to; k++) if (evTick(k).h) { to = k + 1; break; }
    const last = evTick(to - 1);
    c[i++] = { s: packRange(R, holds, ev, to), at: Math.round(base + (last.t - segT) * MS + lag) };
    if (last.h) { segT = last.t; base = stamps[seg] + RESUME_LEAD_MS; seg++; }
    ev = to;
  }
  const node = { go, c };
  if (stamps.length) node.h = Object.fromEntries(stamps.map((v, k) => [k, v]));
  return node;
}

test('THE PACKED LOG: a marker + the ticks since the event before (base 36) — round trip, canonical only, the rules\' alphabet', () => {
  const log = [10 * 4 + IN_LEFT, 31 * 4 + IN_NONE, 32 * 4 + IN_RIGHT, 400 * 4 + IN_LEFT, 401 * 4 + IN_NONE];
  const s = packLog(log, [200, 200]);
  assert.equal(s, '-a.l+1!4o!0-5k.1');
  assert.match(s, /^[.+!0-9a-z-]+$/, 'the database rules\' own alphabet');
  const u = unpackLog(s);
  assert.deepEqual(u.filter(e => e.k !== 'hold').map(e => e.t * 4 + e.i), log);
  assert.deepEqual(u.filter(e => e.k === 'hold').map(e => e.t), [200, 200]);
  for (const bad of ['a', '-', '-01', '-a-b', '--1', '.0', '-1?', '?1', '-zzzzzzz']) assert.equal(unpackLog(bad), null, `not canonical: ${bad}`);
  assert.deepEqual(unpackLog(''), []);
});

test('THE JUDGE = THE CLIENT: 160 seeds (bots of three skills — P4C: the great bot plans round TRAFFIC, slow in a unit test: the sweeps + the sim drive it), the run cut into chunks on the clock — the server\'s replay gives the live run\'s corners · perfects · out tick · hash', () => {
  const skills = ['decent', 'first', 'novice', 'first'];
  let n = 0, corners = 0;
  for (let i = 0; i < 160; i++) {
    const code = `CODE${i % 7}`, matchId = `m${i.toString(36)}x`, go = GO + i * 1000, seed = seedOf(code, matchId, go);
    const { log, res } = botRun(skills[i % 4], seed);
    const node = nodeOf(log, [], { go });
    const v = judgeSolo({ code, matchId, node });
    assert.ok(v.ok, `seed ${i}: judged (${v.why})`);
    assert.equal(v.corners, res.corners, `seed ${i}: the corners`); assert.equal(v.perfects, res.perfects); assert.equal(v.outTick, res.outTick); assert.equal(v.hash, res.hash, `seed ${i}: the hash`);
    assert.equal(v.cause, res.why ? 'car' : 'out'); assert.ok(!v.cut, `seed ${i}: nothing cut`);
    const row = scoreNode(code, matchId, node, false);
    assert.equal(row.c, res.corners); assert.equal(row.p, res.perfects); assert.equal(row.go, go);
    n++; corners += res.corners;
  }
  assert.equal(n, 160); assert.ok(corners > 160 * 5, `real runs (${corners} corners in all)`);
});

test('THE JUDGE never reads the claim: the node\'s `e` says 999 corners — the row is the replay\'s', () => {
  const code = 'ABCD', matchId = 'claim1', seed = seedOf(code, matchId, GO), { log, res } = botRun('decent', seed);
  const node = { ...nodeOf(log), e: { c: 999, t: 5, w: 'out' } };
  const { game, v } = sidewaysSolo({ code, matchId, uid: 'u1', node });
  assert.equal(v.corners, res.corners); assert.equal(game.results.u1.c, res.corners); assert.equal(game.sv, 1);
  assert.notEqual(game.results.u1.c, 999);
});

test('THE REFUSALS: no GO · another rule set · a bad chunk · a hole · an event after the out · AHEAD of the clock · THE THUMB · more holds than a run has — and a log BEHIND the clock is CUT', () => {
  const code = 'ABCD', matchId = 'ref1', seed = seedOf(code, matchId, GO), { log, res } = botRun('decent', seed);
  const ok = nodeOf(log);
  assert.equal(judgeSolo({ code, matchId, node: { c: ok.c } }).why, 'no go');
  assert.equal(judgeSolo({ code, matchId, node: { ...ok, rs: 'v3' } }).why, 'rules');
  assert.equal(judgeSolo({ code, matchId, node: { ...ok, rs: RULES } }).ok, true, 'its own rule set');
  assert.equal(judgeSolo({ code, matchId, node: { ...ok, c: { ...ok.c, 0: { s: 'zz', at: ok.c[0].at } } } }).why, 'chunks');
  const holed = { ...ok.c }; delete holed[1];
  assert.equal(judgeSolo({ code, matchId, node: { ...ok, c: holed } }).why, 'chunks', 'a hole');
  // (an event after the run was over: a press 2 s past the out)
  const after = nodeOf([...log, (res.outTick + 120) * 4 + (((log[log.length - 1] & 3) === IN_LEFT) ? IN_RIGHT : IN_LEFT)]);
  assert.equal(judgeSolo({ code, matchId, node: after }).why, 'after');
  // (a log sent long before its ticks could have been played: the whole run in one go, a second after GO)
  const early = nodeOf(log, [], { every: 40 }); for (const k of Object.keys(early.c)) early.c[k] = { ...early.c[k], at: GO + 1000 };
  if (res.outTick > 4 * TICK_HZ) assert.equal(judgeSolo({ code, matchId, node: early }).why, 'ahead of the clock');
  // THE THUMB: 25 changes inside one second
  const fast = []; for (let k = 0; k < 25; k++) fast.push((60 + k * 2) * 4 + (k % 2 ? IN_NONE : IN_LEFT));
  assert.ok(thumbPeak(unpackLog(packLog(fast))) > THUMB.max);
  assert.equal(judgeSolo({ code, matchId, node: nodeOf(fast) }).why, 'thumb');
  // (more holds than a solo run has)
  const H = [100, 200, 300, 400], st = H.map((_, k) => GO + 30_000 * (k + 1));
  assert.equal(judgeSolo({ code, matchId, node: nodeOf(log.filter(e => (e >> 2) < 90), H, { stamps: st }) }).why, 'too many holds');
  // BEHIND: the chunks of the run's second half arrive 20 s late with no silence before → cut where it fell behind
  const late = nodeOf(log); const keys = Object.keys(late.c); for (const k of keys.slice(Math.floor(keys.length / 2))) late.c[k] = { ...late.c[k], at: late.c[k].at + 20_000 };
  const lv = judgeSolo({ code, matchId, node: late });
  if (keys.length > 6) { assert.ok(lv.ok && lv.cut, `a late tail is CUT, not refused (${lv.why})`); }
});

test('THE HOLD (the pause): a held run judged on its stamps — the run stands at the hold, goes on 2.4 s after its stamp; no stamp = CUT at the hold', () => {
  const code = 'HOLD', matchId = 'h1', seed = seedOf(code, matchId, GO), { log, res } = botRun('great', seed);
  if (res.outTick < 1200) return;
  const ht = 600, stamp = GO + START_LEAD_MS + ht * MS + 45_000;   // (45 s away)
  const node = nodeOf(log, [ht], { stamps: [stamp] });
  const v = judgeSolo({ code, matchId, node });
  assert.ok(v.ok, v.why); assert.equal(v.holds, 1); assert.equal(v.corners, res.corners, 'a hold changes nothing of the drive'); assert.ok(!v.cut);
  const none = nodeOf(log, [ht], { stamps: [stamp] }); delete none.h;
  const c = judgeSolo({ code, matchId, node: none });
  assert.ok(c.ok && c.cut && c.cut.why === 'hold', `no way back: cut at the hold (${c.why || (c.cut && c.cut.why)})`);
  assert.ok(c.corners <= res.corners);
  assert.ok(HOLDS_MAX === 3);
});

test('THE THUMB + THE HOLD vs THE SIMS: no skill\'s run (the ace\'s look-ahead included) ever breaks THE THUMB; no human-like skill is HELD — THE ACE (a script) is', () => {
  let peak = 0, held = 0, runs = 0;
  for (let i = 0; i < 24; i++) for (const s of ['great', 'decent', 'first']) {
    const seed = 1000 + i, { log, res } = botRun(s, seed, 150 * TICK_HZ);   // (P4C: 24 seeds a skill, 2:30 at the most — the bots plan round TRAFFIC)
    peak = Math.max(peak, thumbPeak(unpackLog(packLog(log))));
    if (swTooPerfect({ c: res.corners, p: res.perfects })) held++;
    runs++;
  }
  assert.ok(peak <= THUMB.max, `the busiest second of ${runs} runs: ${peak} changes (THE THUMB: ${THUMB.max})`);
  assert.equal(held, 0, 'no great / decent / first-timer run is held');
  const ace = botRun('ace', 7, 3 * 60 * TICK_HZ);
  assert.ok(thumbPeak(unpackLog(packLog(ace.log))) <= THUMB.max, 'the ace\'s thumb is a human\'s speed — its LINE is what gives it away');
  assert.ok(swTooPerfect({ c: ace.res.corners, p: ace.res.perfects }), `THE ACE is held: ${ace.res.perfects} of ${ace.res.corners} perfect (the line: ${SW_HOLD.share * 100} % from ${SW_HOLD.from})`);
});

test('THE COPYCAT (for 4B\'s match): a copied log is a copy — two honest drivers on one road are not', () => {
  const seed = seedOf('CC', 'm1', GO), a = botRun('great', seed), b = botRun('decent', seed);
  assert.ok(isCopy(copyScore(a.log, a.log)), 'the same log');
  const jitter = a.log.map((e, i) => ((e >> 2) + (i % 2)) * 4 + (e & 3));
  assert.ok(isCopy(copyScore(jitter, a.log)), 'a tick of jitter changes nothing');
  assert.ok(!isCopy(copyScore(a.log, b.log)), `two players: not a copy (${JSON.stringify(copyScore(a.log, b.log))})`);
});

test('THE DIRECTOR + THE SWITCH + THE REPORT\'s rows: final once the node ends; ON since THE GO-LIVE (Dec 6); the server\'s row → the report\'s record + THE AVERAGE (a held run: neither)', () => {
  assert.equal(SIDEWAYS_COUNTS, true, 'THE SWITCH is ON (THE GO-LIVE, Dec 6 — false = the one-line kill switch)');
  const code = 'DIR1', matchId = 'd1', g = createGame({ matchId, settings: {}, participants: { u1: true }, now: 1 });
  assert.equal(g.phase, 'play'); assert.equal(g.mode, 'solo');
  assert.equal(nextStep(g, { now: 2, live: { runs: {} }, code }), null, 'no end yet');
  const seed = seedOf(code, matchId, GO), { log, res } = botRun('decent', seed), node = { ...nodeOf(log), e: { c: res.corners, t: res.outTick, w: 'out' } };
  const p = nextStep(g, { now: 3, live: { runs: { u1: node } }, code });
  assert.equal(p.phase, 'final'); assert.equal(p.results.u1.c, res.corners);
  assert.equal(nextStep({ ...g, x: { u1: 1 } }, { now: 3, live: { runs: {} }, code }).phase, 'final', 'an UNPROVEN run\'s end (the host marked it)');
  const { game } = sidewaysSolo({ code, matchId, uid: 'u1', node });
  const ex = extractMatch(game);
  if (res.corners > 0) { assert.equal(ex.rows.u1.rec['sideways-v7'], res.corners, 'the record on its SOLO board'); assert.equal(ex.rows.u1.av['sideways-v7'], res.corners, 'THE AVERAGE takes it'); assert.equal(ex.rows.u1.sv, 1, 'a VERIFIED solo run'); }
  const heldGame = { ...game, results: { u1: { c: 80, p: 70, t: 9000, w: 'out' } } };
  const hx = extractMatch(heldGame);
  assert.ok(hx.rejected.some(r => r.v === 'held' && r.g === 'sideways'), 'a too-perfect run is HELD for /admin');
  assert.ok(!hx.rows.u1.rec || !hx.rows.u1.rec['sideways-v7'], 'a held run writes no board row'); assert.ok(!hx.rows.u1.sv, 'and is no verified play');
  assert.equal(serverRow({ ok: false, why: 'thumb' }).bad, 'thumb');
  assert.equal(finalPatch(g, {}, 5, code).results.u1.c, 0, 'no node = no run');
});

test('THE LINES + THE SHARE CARD\'s words: WOULD COUNT; the card from public numbers only', () => {
  assert.equal(wouldLine({ corners: 41, xp: 120, best: true }), 'WOULD COUNT · 41 CORNERS · +120 XP · NEW BEST');
  assert.equal(wouldLine({ skip: 'refused (thumb)' }), 'WOULD NOT COUNT · REFUSED (THUMB)');
  const c = swRunCard({ corners: 73, perfects: 22, isNew: true, look: 'night', name: 'secret', uid: 'x' });
  assert.deepEqual(c, { big: '73', cap: 'CORNERS', line: '22 PERFECTS · NEW BEST', mode: 'SOLO', look: 'night' });
  assert.equal(swRunCard({ corners: 1, perfects: 1 }).line, '1 PERFECT');
  void replay; void judgeNode; void CLOCK;
});

test('P6 — A FRESH BOARD: a v7 run ranks on `sideways-v7`; a run the judge replayed on v6 (a phone on the old deploy) is paid, never ranked · P6B: v8 + v7 rank TOGETHER (the board is NOT reset)', () => {
  assert.equal(RULES, 'v8'); assert.deepEqual([...RANKED], ['v8', 'v7']);
  const v8 = serverRow({ ok: true, rules: 'v8', corners: 33, perfects: 4, outTick: 2100, cause: 'car', distance: 950, stage: 2 });
  assert.ok(!('old' in v8), 'P6B: a v8 run ranks');
  assert.equal(extractMatch({ id: 'sideways', matchId: 'f8', phase: 'final', mode: 'solo', sv: 1, participants: { u1: true }, settings: {}, results: { u1: v8 } }).rows.u1.rec['sideways-v7'], 33, 'P6B: on the same board');
  const v7 = serverRow({ ok: true, rules: 'v7', corners: 31, perfects: 4, outTick: 2000, cause: 'out', distance: 900, stage: 2 });
  const v6 = serverRow({ ok: true, rules: 'v6', corners: 31, perfects: 4, outTick: 2000, cause: 'out', distance: 900, stage: 2 });
  assert.ok(!('old' in v7)); assert.equal(v6.old, 'v6');
  const game = r => ({ id: 'sideways', matchId: 'f1', phase: 'final', mode: 'solo', sv: 1, participants: { u1: true }, settings: {}, results: { u1: r } });
  const a = extractMatch(game(v7)), b = extractMatch(game(v6));
  assert.equal(a.rows.u1.rec['sideways-v7'], 31); assert.equal(a.rows.u1.av['sideways-v7'], 31);
  assert.ok(!b.rows.u1.rec || !b.rows.u1.rec['sideways-v7'], 'v6: no board row'); assert.ok(!b.rows.u1.av, 'v6: no AVERAGE row');
  assert.ok(!(a.rows.u1.rec || {})['sideways-solo'] && !(b.rows.u1.rec || {})['sideways-solo'], 'the retired board is never written');
});
