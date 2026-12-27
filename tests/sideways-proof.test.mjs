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
import { swTooPerfect, SW_HOLD, extractMatch, soloEmpty, HELD_KEEPS_WIN } from '../js/core/match-report.js';
import { signatureOf, sigFlag, SIG } from '../js/games/sideways/signature.js';
import { swPlayed, SW_PLAYED } from '../js/games/sideways/logic.js';
import { fastBot } from './fixtures/sideways-drivers.mjs';
import { RULE_SETS } from '../js/games/sideways/tuning.js';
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
    assert.equal(v.cause, res.why === 3 ? 'cop' : res.why === 2 ? 'jump' : res.why ? 'car' : 'out'); assert.ok(!v.cut, `seed ${i}: nothing cut`);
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

test('THE THUMB + THE HOLD vs THE SIMS (FIX A — M1): no skill\'s run (the ace\'s look-ahead included) ever breaks THE THUMB; THE HOLD is 600+ corners ONLY — no bot, no inside-line thumb, no 4-minute ace is held; the owner\'s 18 / 36 is not', () => {
  let peak = 0, held = 0, runs = 0;
  for (let i = 0; i < 24; i++) for (const s of ['great', 'decent', 'first']) {
    const seed = 1000 + i, { log, res } = botRun(s, seed, 150 * TICK_HZ);   // (P4C: 24 seeds a skill, 2:30 at the most — the bots plan round TRAFFIC)
    peak = Math.max(peak, thumbPeak(unpackLog(packLog(log))));
    if (swTooPerfect({ c: res.corners, p: res.perfects })) held++;
    runs++;
  }
  // (FIX A — S19: THE INSIDE LINE — the P6B fast thumb, the driver the old 50 % clause held 28 % of the time — joins the proof)
  let fastHeld = 0, fastShare = 0, fastN = 0;
  for (let i = 0; i < 12; i++) {
    const seed = 2000 + i, b = fastBot(seed), R = createRun(); resetRun(R, seed);
    while (R.car.st === 0 && R.car.t < 150 * TICK_HZ) tick(R, b.held(R));
    const r = resultOf(R);
    peak = Math.max(peak, thumbPeak(unpackLog(packLog(logOf(R)))));
    if (swTooPerfect({ c: r.corners, p: r.perfects })) fastHeld++;
    if (r.corners >= 30) { fastShare += r.perfects / r.corners; fastN++; }
  }
  assert.ok(peak <= THUMB.max, `the busiest second of ${runs + 12} runs: ${peak} changes (THE THUMB: ${THUMB.max})`);
  assert.equal(held, 0, 'no great / decent / first-timer run is held');
  assert.equal(fastHeld, 0, `no inside-line run is held (its PERFECT share ${fastN ? Math.round(fastShare * 100 / fastN) : '—'} % on its 30+ runs)`);
  assert.deepEqual(SW_HOLD, { corners: 600 }, 'THE HOLD = 600+ corners in one run (the 50 %-from-30 clause is GONE — the owner, Dec 9)');
  for (const [c, p] of [[37, 18], [36, 18], [35, 16], [142, 71], [599, 599]]) assert.equal(swTooPerfect({ c, p }), false, `${p} perfect of ${c}: not held`);
  assert.equal(swTooPerfect({ c: 600, p: 0 }), true, '600 corners: held');
  const ace = botRun('ace', 7, 3 * 60 * TICK_HZ);
  assert.ok(thumbPeak(unpackLog(packLog(ace.log))) <= THUMB.max, 'the ace\'s thumb is a human\'s speed — its LINE is what gives it away');
  assert.equal(swTooPerfect({ c: ace.res.corners, p: ace.res.perfects }), false, `a 3-minute ace (${ace.res.corners} corners) is not held by the length line — its SIGNATURE is logged instead`);
});

test('THE SCRIPT\'S SIGNATURE (FIX A — M1 (b), LOGGED, never a hold): THE ACE wants what it did at every tick; the human-hands bots and the inside line do not — the review\'s line flags only the script', () => {
  const T = RULE_SETS[RULES], sigs = {};
  const ace = botRun('ace', 11, 100 * TICK_HZ), g = signatureOf(11, ace.log, T);
  assert.ok(ace.res.corners >= SIG.from && g.n >= 60, `the ace's run is measured (${ace.res.corners} corners, ${g.n} changes)`);
  assert.ok(g.w >= 950 && g.a >= SIG.agree && sigFlag(ace.res.corners, g), `THE ACE: WANT ${g.w} ‰ · AGREE ${g.a} ‰ — flagged`);
  for (const s of ['great', 'decent']) for (const seed of [11, 12, 13]) {
    const r = botRun(s, seed, 120 * TICK_HZ), x = signatureOf(seed, r.log, T);
    sigs[`${s}${seed}`] = `${r.res.corners}c ${x.a}/${x.w}`;
    assert.ok(!sigFlag(r.res.corners, x), `${s} ${seed}: ${r.res.corners} corners · AGREE ${x.a} ‰ · WANT ${x.w} ‰ — never flagged`);
  }
  const b = fastBot(12), R = createRun(); resetRun(R, 12);
  while (R.car.st === 0 && R.car.t < 120 * TICK_HZ) tick(R, b.held(R));
  const f = signatureOf(12, logOf(R), T);
  assert.ok(!sigFlag(R.car.corners, f) && f.a < 250, `the inside line: AGREE ${f.a} ‰ · WANT ${f.w} ‰ (${JSON.stringify(sigs)})`);
  assert.deepEqual(signatureOf(12, [], T), { n: 0, a: 0, w: 0 }, 'no changes = nothing measured');
  // the server half: a solo run of 40+ corners carries its signature for the log; a short one + a refused one never
  const code = 'SIG1', matchId = 's1', seed = seedOf(code, matchId, GO), run = botRun('ace', seed, 90 * TICK_HZ);
  const J = sidewaysSolo({ code, matchId, uid: 'u1', node: nodeOf(run.log) });
  assert.ok(J.sig && J.sig.u1 && J.sig.u1.c === J.v.corners && J.sig.u1.c >= SIG.from && J.sig.u1.w >= 950 && J.sig.u1.rs === RULES, `the solo run's signature: ${JSON.stringify(J.sig)}`);
  const short = botRun('first', seedOf(code, 's2', GO), 20 * TICK_HZ);
  assert.equal(sidewaysSolo({ code, matchId: 's2', uid: 'u1', node: nodeOf(short.log) }).sig, null, 'under 40 corners: not measured');
});

test('A SEAT IS NOT A PLAY (FIX A — M2): PLAYED = 2+ corners AND 4+ input changes — a car nobody steers (1 corner, 0 changes) never counts; every bot\'s run does', () => {
  assert.deepEqual(SW_PLAYED, { corners: 2, moves: 4 });
  const code = 'IDL1';
  let idle = 0;
  for (let k = 0; k < 8; k++) {
    const matchId = `i${k}`, J = sidewaysSolo({ code, matchId, uid: 'u1', node: { go: GO, rs: RULES } });
    assert.ok(J.v.ok && J.v.corners <= 1 && J.v.moves === 0, `an empty log: ${J.v.corners} corner(s), no change`);
    assert.equal(J.game.results.u1.m, 0, 'the row carries its changes');
    const ex = extractMatch(J.game);
    if (ex.rows.u1.empty === 1 && !ex.rows.u1.sv) idle++;
  }
  assert.equal(idle, 8, 'the idle SOLO run is EMPTY: no counted play, no verified play');
  let played = 0, n = 0;
  for (const s of ['first', 'decent', 'great']) for (let i = 0; i < 6; i++) {
    const matchId = `p${s}${i}`, seed = seedOf(code, matchId, GO), { log } = botRun(s, seed, 90 * TICK_HZ);
    const J = sidewaysSolo({ code, matchId, uid: 'u1', node: nodeOf(log) });
    n++; if (swPlayed(J.game.results.u1) && !soloEmpty(J.game, 'u1', { score: J.game.results.u1.c })) played++;
  }
  assert.equal(played, n, `every bot's run PLAYED (${played} of ${n})`);
  assert.equal(swPlayed({ c: 1, m: 9 }), false); assert.equal(swPlayed({ c: 5, m: 3 }), false); assert.equal(swPlayed({ c: 2, m: 4 }), true); assert.equal(swPlayed({ c: 9, m: 9, bad: 'thumb' }), false);
});

test('A HELD SIDEWAYS ROW NEVER MOVES A MATCH WIN (FIX A — M1): its win stands, no held-winner pass; FREEFALL\'s held winner still moves', () => {
  assert.deepEqual([...HELD_KEEPS_WIN], ['sideways']);
  const results = { a: { c: 650, p: 10, t: 9000, w: 'out', m: 900 }, b: { c: 25, p: 3, t: 3000, w: 'out', m: 60 } };
  const ex = extractMatch({ id: 'sideways', matchId: 'h1', phase: 'final', mode: 'match', sv: 1, participants: { a: true, b: true }, settings: {}, results });
  assert.equal(ex.rows.a.win, true, 'the held run keeps the win the phones showed'); assert.equal(ex.rows.b.win, false);
  assert.equal(ex.hw, undefined, 'no held-winner pass — the night points stay the podium\'s');
  assert.ok(ex.rejected.some(r => r.uid === 'a' && r.v === 'held'), 'still HELD for /admin (no board row, no AVERAGE)');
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
  if (res.corners > 0) { assert.equal(ex.rows.u1.rec['sideways-v13'], res.corners, 'the record on its SOLO board'); assert.equal(ex.rows.u1.av['sideways-v13'], res.corners, 'THE AVERAGE takes it'); assert.equal(ex.rows.u1.sv, 1, 'a VERIFIED solo run'); }
  const heldGame = { ...game, results: { u1: { c: 600, p: 70, t: 9000, w: 'out', m: 900 } } };   // (FIX A: THE HOLD = 600+ corners only)
  const hx = extractMatch(heldGame);
  assert.ok(hx.rejected.some(r => r.v === 'held' && r.g === 'sideways'), 'a 600-corner run is HELD for /admin');
  assert.ok(!extractMatch({ ...game, results: { u1: { c: 80, p: 70, t: 9000, w: 'out', m: 200 } } }).rejected.some(r => r.v === 'held'), 'FIX A: 70 of 80 PERFECT is no longer held');
  assert.ok(!hx.rows.u1.rec || !hx.rows.u1.rec['sideways-v13'], 'a held run writes no board row'); assert.ok(!hx.rows.u1.sv, 'and is no verified play');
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

test('P6 — A FRESH BOARD: a run on the RANKED set ranks on `sideways-v13`; a run the judge replayed on an older set is paid, never ranked · FIX A (S10): ONLY v9 ranks — v8 + v7 are paid, never ranked (the board is NOT reset)', () => {
  assert.equal(RULES, 'v15'); assert.deepEqual([...RANKED], ['v14', 'v15']);
  { const v12o = serverRow({ ok: true, rules: 'v12', corners: 33, perfects: 4, outTick: 2100, cause: 'cop', distance: 950, stage: 2 }); assert.equal(v12o.old, 'v12', 'v13: a v12 run is OLD — paid, never ranked (ONE FRESH BOARD)'); }
  { const v11o = serverRow({ ok: true, rules: 'v11', corners: 33, perfects: 4, outTick: 2100, cause: 'cop', distance: 950, stage: 2 }); assert.equal(v11o.old, 'v11', 'THE LATE GAME: a v11 run is OLD — paid, never ranked (ONE FRESH BOARD)'); }
  { const v10o = serverRow({ ok: true, rules: 'v10', corners: 33, perfects: 4, outTick: 2100, cause: 'jump', distance: 950, stage: 2 }); assert.equal(v10o.old, 'v10', '7B: a v10 run is OLD — paid, never ranked (ONE FRESH BOARD)'); }
  { const v9o = serverRow({ ok: true, rules: 'v9', corners: 33, perfects: 4, outTick: 2100, cause: 'jump', distance: 950, stage: 2 }); assert.equal(v9o.old, 'v9', '7A: a v9 run is OLD — paid, never ranked'); }
  const v9 = serverRow({ ok: true, rules: 'v14', corners: 33, perfects: 4, outTick: 2100, cause: 'cop', distance: 950, stage: 2 });
  assert.ok(!('old' in v9), 'v14 runs rank (BUSTED is a cause like any)');
  assert.equal(extractMatch({ id: 'sideways', matchId: 'f8', phase: 'final', mode: 'solo', sv: 1, participants: { u1: true }, settings: {}, results: { u1: { ...v9, m: 40 } } }).rows.u1.rec['sideways-v13'], 33, 'on the same board');
  const v8 = serverRow({ ok: true, rules: 'v8', corners: 33, perfects: 4, outTick: 2100, cause: 'car', distance: 950, stage: 2 });
  assert.equal(v8.old, 'v8', 'FIX A: a v8 run is OLD (a phone can not claim the easier road to rank)');
  { const x = extractMatch({ id: 'sideways', matchId: 'f8b', phase: 'final', mode: 'solo', sv: 1, participants: { u1: true }, settings: {}, results: { u1: { ...v8, m: 40 } } }).rows.u1; assert.ok(!x.rec['sideways-v13'] && !x.av && !x.empty, 'paid (a counted play), never ranked, no AVERAGE'); }
  const v7 = serverRow({ ok: true, rules: 'v7', corners: 31, perfects: 4, outTick: 2000, cause: 'out', distance: 900, stage: 2 });
  const v6 = serverRow({ ok: true, rules: 'v6', corners: 31, perfects: 4, outTick: 2000, cause: 'out', distance: 900, stage: 2 });
  assert.equal(v7.old, 'v7', 'FIX A: v7 no longer ranks'); assert.equal(v6.old, 'v6');
  const game = r => ({ id: 'sideways', matchId: 'f1', phase: 'final', mode: 'solo', sv: 1, participants: { u1: true }, settings: {}, results: { u1: { ...r, m: 30 } } });
  const v9b = serverRow({ ok: true, rules: 'v14', corners: 31, perfects: 4, outTick: 2000, cause: 'out', distance: 900, stage: 2 });
  const a = extractMatch(game(v9b)), b = extractMatch(game(v6));
  assert.equal(a.rows.u1.rec['sideways-v13'], 31); assert.equal(a.rows.u1.av['sideways-v13'], 31);
  assert.ok(!b.rows.u1.rec || !b.rows.u1.rec['sideways-v13'], 'v6: no board row'); assert.ok(!b.rows.u1.av, 'v6: no AVERAGE row');
  assert.ok(!(a.rows.u1.rec || {})['sideways-solo'] && !(b.rows.u1.rec || {})['sideways-solo'], 'the retired board is never written');
  { const c = extractMatch(game(v7)).rows.u1; assert.ok(!(c.rec || {})['sideways-v13'] && !c.av, 'FIX A: a v7 run: no board row, no AVERAGE'); }
});

test('THE THUMB ON THE PHONE (FIX A — S8): 11 taps in a second on a v9 phone — the engine takes 20 changes, the 21st a tick later; the judge = the phone, never refused · an OLD set\'s drum is CUT at the burst, never voided', () => {
  const code = 'THB1', matchId = 't1', seed = seedOf(code, matchId, GO);
  const run = (T, drumAt) => { const R = createRun(); resetRun(R, seed, T); const bot = createBot('decent', 5); while (R.car.st === 0 && R.car.t < 70 * TICK_HZ) { const t = R.car.t; const inp = t >= drumAt && t < drumAt + 60 ? ((Math.floor((t - drumAt) / 3) % 2) ? IN_NONE : (Math.floor((t - drumAt) / 6) % 2 ? IN_LEFT : IN_RIGHT)) : bot.held(R); tick(R, inp); } return { R, log: logOf(R), res: resultOf(R) }; };
  const A = run(RULE_SETS[RULES], 4 * TICK_HZ);
  const peak = thumbPeak(unpackLog(packLog(A.log)));
  assert.ok(peak <= THUMB.max && peak >= 18, `the v9 engine capped the drum: the busiest second ${peak} changes (THE THUMB: ${THUMB.max})`);
  assert.equal(RULE_SETS[RULES].thumb, THUMB.max, 'the phone\'s cap = the judge\'s line');
  const J = judgeSolo({ code, matchId, node: nodeOf(A.log) });
  assert.ok(J.ok && !J.cut && J.hash === replay(seed, A.log, RULE_SETS[RULES]).hash, `the judge = the phone (${J.why || 'ok'})`);
  // the same drum forged into a v9 log (22 changes in a second) is refused — a phone can not have written it
  const forged = [], t0 = 40; for (let k = 0; k < 22; k++) forged.push((t0 + k * 2) * 4 + (k % 2 ? IN_NONE : IN_LEFT));
  assert.equal(judgeSolo({ code, matchId, node: nodeOf(forged) }).why, 'thumb', 'a forged v9 burst: refused');
  // an OLD set's phone had no cap: its 22-change burst is CUT there (judged to it), not voided
  const old = { ...nodeOf(forged), rs: 'v8' }, O = judgeSolo({ code, matchId, node: old });
  assert.ok(O.ok && O.cut && O.cut.why === 'thumb' && O.cut.tick === t0 + 20 * 2, `v8: cut at the 21st change (${JSON.stringify(O.cut || O.why)})`);
});
