// SIDEWAYS — THE HOLD + THE CAP (Dec 16 — THE SERVER REVIEW's B3 + D6; docs/sideways.md "THE SIGNATURE HOLDS" · "THE CAP"; the pass log
// docs/games/passes/sideways-hold-cap.md). B3: a run THE SIGNATURE flags — solo, a match or a daily try — is HELD (the HELD LIST: no board
// row, no AVERAGE, a match's win MOVES — THE HELD WINNER) until the owner's RELEASE; an honest run counts. D6: THE CAP (the write bound).
// PURE: api/_lib/sideways.js is imported (it reaches no package — THE UNIT JOB INSTALLS NOTHING).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, resetRun, tick, logOf, resultOf } from '../js/games/sideways/engine.js';
import { createBot } from '../js/games/sideways/bot.js';
import { TICK_HZ, RULE_SETS, MATCH_CAP_TICKS } from '../js/games/sideways/tuning.js';
import { packRange, finalCount, START_LEAD_MS, RULES } from '../js/games/sideways/proof.js';
import { seedOf } from '../js/games/sideways/logic.js';
import { signatureOf, SIG as SIG_FULL, sigFlag as sigFlagFull } from '../js/games/sideways/signature.js';
import { SIG, sigFlag } from '../js/games/sideways/sigline.js';
import { sidewaysSolo, sidewaysMatch, sigMark, sigOf } from '../api/_lib/sideways.js';
import { extractMatch, heldNode, swHoldWhy, swSigHeld, swSigFields, SW_BOARD, HELD_KEEPS_WIN } from '../js/core/match-report.js';
import { createSim } from '../js/games/sideways/matchsim.js';
import { GO_LEAD_MS } from '../js/games/sideways/match.js';
import { fastBot } from './fixtures/sideways-drivers.mjs';
import { closeTry, bestTry, heldDay, triesView } from '../api/_lib/sideways-tries.js';
import { readFileSync } from 'node:fs';

const MS = 1000 / TICK_HZ, GO = 1_800_000_000_000, T = RULE_SETS[RULES];
function drive(b, seed, cap) { const R = createRun(); resetRun(R, seed, T); while (R.car.st === 0 && R.car.t < cap) tick(R, b.held(R)); return { log: logOf(R), res: resultOf(R) }; }
/** a solo run's events → a node's chunks on the clock (sideways-proof.test.mjs's way, no holds) */
function nodeOf(log, { go = GO, lag = 120, every = 6 } = {}) {
  const R = { n: log.length, log: Int32Array.from(log) }, N = finalCount(R, []), c = {};
  for (let ev = 0, i = 0; ev < N; i++) { const to = Math.min(N, ev + every); c[i] = { s: packRange(R, [], ev, to), at: Math.round(go + START_LEAD_MS + (log[to - 1] >> 2) * MS + lag) }; ev = to; }
  return { go, rs: RULES, c };
}

test('THE LINE lives alone (sigline.js — no imports): the report names it without the bots; signature.js re-exports the same line', () => {
  assert.equal(SIG_FULL, SIG); assert.equal(sigFlagFull, sigFlag);
  assert.deepEqual({ ...SIG }, { from: 40, cap: 300, agree: 400, want: 800, changes: 60 });
  assert.equal(sigFlag(39, { n: 300, a: 999, w: 999 }), false, 'under 40 corners: never');
  assert.equal(sigFlag(80, { n: 59, a: 999, w: 999 }), false, 'under 60 changes asked: never');
  assert.equal(sigFlag(80, { n: 60, a: 400, w: 0 }), true); assert.equal(sigFlag(80, { n: 60, a: 0, w: 800 }), true);
  assert.equal(sigFlag(80, { n: 300, a: 399, w: 799 }), false, 'the highest real thumb (Dec 9 – 16): AGREE 137 ‰ · WANT 503 ‰');
});

test('B3 — A FLAGGED SOLO RUN IS HELD: the ace\'s run → the row\'s `sg` → THE HELD LIST (no board row, no AVERAGE); /admin\'s WHY names the signature', () => {
  const code = 'HOLD', matchId = 'ace1', seed = seedOf(code, matchId, GO), { log, res } = drive(createBot('ace', seed), seed, 100 * TICK_HZ);
  const J = sidewaysSolo({ code, matchId, uid: 'u1', node: nodeOf(log) });
  assert.ok(J.v.ok && J.v.corners >= res.corners && res.corners >= SIG.from, `the ace drove ${res.corners} corners (${J.v.why || 'judged'} — the judge plays a capped run on to OUT: ${J.v.corners})`);
  const row = J.game.results.u1;
  assert.equal(row.sg, 1, `flagged: ${JSON.stringify(J.sig)}`); assert.ok(row.sa >= SIG.agree || row.sw >= SIG.want);
  const ex = extractMatch(J.game), held = ex.rejected.find(r => r.uid === 'u1');
  assert.ok(held && held.v === 'held' && held.g === 'sideways' && held.sg === 1 && held.sa === row.sa && held.sw === row.sw, JSON.stringify(ex.rejected));
  assert.deepEqual(ex.rows.u1.rec, {}, 'no board row'); assert.equal(ex.rows.u1.av, undefined, 'no AVERAGE'); assert.ok(!ex.rows.u1.sv, 'no verified play toward THE BOARD\'s listing');
  const N = heldNode({ key: `HOLD_${matchId}`, pid: 'p1', name: 'ACE', r: held, gid: 'sideways', at: GO, now: GO + 1 });
  assert.equal(N.bd, SW_BOARD); assert.equal(N.f, J.v.corners); assert.equal(N.sg, 1);
  assert.match(N.why, /^THE SCRIPT'S SIGNATURE: ACE-AGREE \d+ % · ACE-WANT \d+ % \(THE LINE: 40 % \/ 80 %\)$/, N.why);
});

test('B3 — AN HONEST RUN COUNTS: the great / decent / shaker bots + THE INSIDE LINE (the fast thumb) — no `sg`, the board row + THE AVERAGE written', () => {
  const code = 'HONE';
  const drivers = [['great', s => createBot('great', s)], ['decent', s => createBot('decent', s)], ['shaker', s => createBot('shaker', s)], ['inside', s => fastBot(s)]];
  let measured = 0;
  for (const [name, make] of drivers) for (let i = 0; i < 3; i++) {
    const matchId = `${name}${i}`, seed = seedOf(code, matchId, GO), { log } = drive(make(seed), seed, 120 * TICK_HZ);
    const J = sidewaysSolo({ code, matchId, uid: 'u1', node: nodeOf(log) }), row = J.game.results.u1;
    if (J.sig) measured++;
    assert.ok(!row.sg, `${name} ${i}: ${row.c} corners — never held (${JSON.stringify(J.sig)})`);
    const ex = extractMatch(J.game);
    assert.ok(!ex.rejected.length, `${name} ${i}: nothing rejected`);
    if (row.c > 0) assert.equal(ex.rows.u1.rec['sideways-solo'] ?? ex.rows.u1.rec[SW_BOARD], row.c, `${name} ${i}: its board row`);
  }
  assert.ok(measured >= 6, `the honest runs were measured (${measured} of 12 reached ${SIG.from} corners)`);
});

test('B3 — A FLAGGED MATCH WIN MOVES (THE HELD WINNER — FREEFALL · JAYWALK · HIGH RISE\'s rule): the ace held, the best honest run takes the win; the 600 line alone keeps HELD_KEEPS_WIN\'s', () => {
  const CODE = 'RMHC', MATCH = 'mh', seed = seedOf(CODE, MATCH, GO), playAt = GO + GO_LEAD_MS;
  const sim = createSim(seed, 3, { skills: ['great', 'decent', 'great'], cap: 100 * TICK_HZ });
  const nodes = {};
  sim.runs.forEach((B, k) => { const c = {}; B.chunks.forEach((x, i) => { c[i] = { s: x.s, at: Math.round(playAt + x.at * MS) }; }); nodes[B.uid] = { go: GO + k * 7, rs: RULES, c, e: B.end.e }; });
  // (the ace drives the 4th seat on the match's road — its phone's chunks the same way)
  const R = createRun(); resetRun(R, seed, T);
  const ace = createBot('ace', 77), ch = {};
  let sent = 0, i = 0;
  const send = () => { const n = finalCount(R, []); if (n > sent) { ch[i++] = { s: packRange(R, [], sent, n), at: Math.round(playAt + (R.car.t + 12) * MS) }; sent = n; } };
  while (R.car.st === 0 && R.car.t < 100 * TICK_HZ) { tick(R, ace.held(R)); if (R.car.t % 15 === 0) send(); }
  send();
  nodes.ace = { go: GO + 30, rs: RULES, c: ch, e: { c: R.car.corners, t: R.car.t, w: 'out' } };
  const M = sidewaysMatch({ code: CODE, matchId: MATCH, uids: Object.keys(nodes), nodes });
  assert.ok(M.game, M.why);
  assert.equal(M.game.results.ace.sg, 1, `the ace is flagged (${JSON.stringify(M.sig && M.sig.ace)})`);
  for (const B of sim.runs) assert.ok(!M.game.results[B.uid].sg, `${B.uid} (${B.skill}) is not (${JSON.stringify(M.sig && M.sig[B.uid])})`);
  const ex = extractMatch(M.game);
  assert.ok(ex.rejected.some(r => r.uid === 'ace' && r.v === 'held' && r.sg === 1), 'the ace: HELD');
  assert.equal(ex.rows.ace.win, false, 'the held ace never keeps a win');
  const honest = sim.runs.map(B => B.uid).filter(u => !M.game.results[u].bad);
  if (ex.rows.ace.rank === 1) { assert.ok(ex.hw && ex.hw.h.includes('ace'), 'THE HELD WINNER: the win moved'); assert.ok(ex.hw.w.every(u => honest.includes(u) && ex.rows[u].win)); }
  // (the length line alone: a held 600-corner row still keeps its win — HELD_KEEPS_WIN)
  assert.deepEqual([...HELD_KEEPS_WIN], ['sideways']);
  const L = extractMatch({ id: 'sideways', matchId: 'h1', phase: 'final', mode: 'match', sv: 1, participants: { a: true, b: true }, settings: {}, results: { a: { c: 650, p: 10, t: 9000, w: 'out', m: 900 }, b: { c: 25, p: 3, t: 3000, w: 'out', m: 60 } } });
  assert.equal(L.rows.a.win, true); assert.equal(L.hw, undefined);
  const S = extractMatch({ id: 'sideways', matchId: 'h2', phase: 'final', mode: 'match', sv: 1, participants: { a: true, b: true }, settings: {}, results: { a: { c: 90, p: 40, t: 9000, w: 'out', m: 400, sg: 1, sa: 700, sw: 970 }, b: { c: 25, p: 3, t: 3000, w: 'out', m: 60 } } });
  assert.equal(S.rows.a.win, false); assert.equal(S.rows.b.win, true, 'the honest second takes the win'); assert.deepEqual(S.hw, { w: ['b'], h: ['a'] });
});

test('B3 — THE DAILY: a flagged try is HELD (`hh` + the signature\'s WHY) — the day waits (NOT COUNTED / BEING CHECKED), an honest try always wins the day; /admin\'s row carries the numbers', () => {
  assert.deepEqual(sigMark({ c: 90, p: 20 }, { c: 90, p: 20, n: 200, a: 700, w: 970 }), { c: 90, p: 20, sg: 1, sa: 700, sw: 970 });
  assert.deepEqual(sigMark({ c: 90, p: 20 }, { c: 90, p: 20, n: 200, a: 130, w: 500 }), { c: 90, p: 20 }, 'an honest signature: unmarked');
  assert.deepEqual(sigMark({ c: 0, bad: 'after' }, { c: 90, n: 200, a: 900, w: 990 }), { c: 0, bad: 'after' }, 'a refused row: never marked');
  assert.equal(sigMark({ c: 50 }, null).sg, undefined);
  assert.equal(swSigHeld({ sg: 1 }), true); assert.deepEqual(swSigFields({ c: 3 }), {});
  assert.equal(swHoldWhy({ c: 612 }), '612 CORNERS IN ONE RUN (THE LINE: 600)', 'the length line keeps its words');
  assert.equal(swHoldWhy({ c: 640, sg: 1, a: 700, w: 990 }), '640 CORNERS IN ONE RUN (THE LINE: 600)', 'both: the length line names it');
  // (the record: try 0 flagged + held, try 1 honest → the honest one is the day's; only held tries → the day is held)
  const at = GO, rec = { t: { 0: { i: 0, go: at, z: at + 1e6 }, 1: { i: 1, go: at + 1e6, z: at + 2e6 } } };
  const flagged = { c: 95, p: 30, s: 950030, sg: 1, sa: 690, sw: 980, hh: 1, hw: swHoldWhy({ c: 95, sg: 1, a: 690, w: 980 }) };
  let R = closeTry(rec, 0, flagged, { now: at + 5e5 });
  assert.equal(heldDay(R), true, 'only a held try: the day is held (NOT COUNTED TODAY until the RELEASE)');
  assert.deepEqual(triesView(R)[0].held, 1, 'the phone\'s ticket: BEING CHECKED');
  // (api/_lib/sideways-daily.js reaches fb.js — THE UNIT JOB INSTALLS NOTHING: its heldRow is read from the file; the /api test runs it for real)
  const SRC = readFileSync('api/_lib/sideways-daily.js', 'utf8');
  assert.match(SRC, /heldRow: \(closed, pid\) => \(\{ uid: pid, board: 'sideways-daily', v: 'held', g: GAME, f: Math\.floor\(Number\(closed\.c\) \|\| 0\), p: Math\.floor\(Number\(closed\.p\) \|\| 0\), ff: '', so: 0, \.\.\.swSigFields\(closed\) \}\)/);
  assert.match(SRC, /const g = v && v\.ok \? sigOf\(seed, v, 0\) : null, r = sigMark\(r0, g\);/, 'scoreOf marks the try');
  assert.match(SRC, /\|\| !!r\.sg;/, 'a marked try is HELD');
  const row = { uid: 'p1', board: 'sideways-daily', v: 'held', g: 'sideways', f: Math.floor(Number(R.t[0].c) || 0), p: Math.floor(Number(R.t[0].p) || 0), ff: '', so: 0, ...swSigFields(R.t[0]) };
  assert.deepEqual([row.board, row.v, row.f, row.sg, row.sa, row.sw], ['sideways-daily', 'held', 95, 1, 690, 980]);
  const N = heldNode({ key: 'dly_sideways_d20261216_0', pid: 'p1', name: 'ACE', r: row, gid: 'sideways', at, now: at + 1 });
  assert.equal(N.dy, 1); assert.match(N.why, /^THE SCRIPT'S SIGNATURE/);
  R = closeTry(R, 1, { c: 30, p: 4, s: 300004 }, { now: at + 15e5 });
  assert.equal(heldDay(R), false); assert.equal(bestTry(R).i, 1, 'an honest try always wins the day');
});

test('B3 — THE SIGNATURE is measured ONCE a run, never throws, and is still LOGGED for every judged run (40+ corners) — held or not', () => {
  const seed = seedOf('LOGS', 'g1', GO), { log } = drive(createBot('great', seed), seed, 100 * TICK_HZ);
  const J = sidewaysSolo({ code: 'LOGS', matchId: 'g1', uid: 'u1', node: nodeOf(log) });
  if (J.v.corners >= SIG.from) assert.ok(J.sig && J.sig.u1 && J.sig.u1.n > 0 && !J.game.results.u1.sg, 'an honest run: logged, not held');
  assert.equal(sigOf('x', { ok: true, corners: 50, ev: 'not a list', rules: RULES }, 0), null, 'a log it cannot read: no signature (never throws)');
  assert.deepEqual(signatureOf(1, [], T), { n: 0, a: 0, w: 0 });
  void MATCH_CAP_TICKS;
});

// ---- D6 — THE CAP (proof.js#CLOCK + writeBound — the rules' same bound: tests/integration/rules.test.mjs)
import { CLOCK, writeBound, judgeNode } from '../js/games/sideways/proof.js';
import { CEILING_TICKS } from '../js/games/sideways/tuning.js';
test('D6 — THE CAP: 7,500 chunks × 200 characters a node (was 10,000 × 400) — a whole 30:00 honest run fits; one chunk over or an oversized chunk is refused before anything is joined', () => {
  assert.deepEqual([CLOCK.chunks, CLOCK.chunkMax], [7500, 200]);
  assert.ok(CLOCK.chunks >= Math.ceil(CEILING_TICKS / TICK_HZ * 1000 / CLOCK.flushMs) + 6 + 200, 'a chunk every flush for 30:00 + every pause\'s chunk + a margin');
  const fill = (n, s = '+1') => { const c = {}; for (let i = 0; i < n; i++) c[i] = { s, at: 1 }; return c; };
  assert.equal(writeBound(fill(7500)), '', '7,500 chunks: taken');
  assert.equal(writeBound(fill(7501)), 'too many chunks', 'one chunk over: refused');
  assert.equal(writeBound({ 0: { s: '+1', at: 1 }, 7500: { s: '+1', at: 1 } }), 'too many chunks', 'a key past 7499: refused');
  assert.equal(writeBound({ 0: { s: '+1'.repeat(100), at: 1 } }), '', '200 characters: taken');
  assert.equal(writeBound({ 0: { s: '+1'.repeat(100) + '2', at: 1 } }), 'chunk too long', '201 characters: refused');
  assert.equal(writeBound(null), ''); assert.equal(writeBound({}), '');
  // the judge refuses first — a real honest run's node passes
  const seed = seedOf('CAPS', 'c1', GO), { log } = drive(createBot('great', seed), seed, 60 * TICK_HZ), node = nodeOf(log);
  assert.equal(judgeNode({ seed, node }).ok, true, 'an honest run: judged');
  assert.equal(judgeNode({ seed, node: { ...node, c: { ...node.c, 0: { ...node.c[0], s: node.c[0].s + '+1'.repeat(100) } } } }).why, 'chunk too long');
  const big = { ...node.c }; big[7500] = { s: '+1', at: node.c[0].at };
  assert.equal(judgeNode({ seed, node: { ...node, c: big } }).why, 'too many chunks');
});
