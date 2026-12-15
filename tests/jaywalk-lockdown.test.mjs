// JAYWALK — THE LOCKDOWN (Dec 15 — the review's JAYWALK items: Downloads\NEON\reviews\review-dec12.md B4 · C2 · C3 · C4 · D6; the pass log
// docs/games/passes/jaywalk-lockdown.md). The emulator half (the rules acting): tests/integration/rules.test.mjs "JAYWALK — THE LOCKDOWN".
//   B4  THE LOCK: JAYWALK's tree 35 min (past THE CEILING's 30:00) — the rules, room-logic.js, PLAY AGAIN; A MATCH ID IS STAMPED ONCE (`pm`)
//   C2  JAYWALK's chunk rule: nothing after its own end, as the other three proof games
//   C3  THE CHUNK CEILING + the log's length on the solo path (verifyNode) before a byte is unpacked — the review's worst call 0.3 s → ms
//   C4  "still live" = THE SERVER's REPLAY of the rival's own chunks (the review's p02 keep-alive is out within seconds) — an honest run never
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { proofLockMs, proofUnlocked, PROOF_LOCK_MS, JW_PROOF_LOCK_MS, PROOF_LOCK_SLACK_MS } from '../js/core/room-logic.js';
import { CEILING, CLOCK, MAX_LOG } from '../js/games/jaywalk/tuning.js';
import { unpackLog, packLog, logProblem, logCap, hopsOver, logFromChunks } from '../js/games/jaywalk/replay.js';
import { replayOver, prefixSeen, matchStart, matchVersion, nodeVersion, CHUNKS_PER_SEC } from '../js/games/jaywalk/logic.js';
import * as JD from '../js/games/jaywalk/director.js';
import { verifyNode, jaywalkSolo } from '../api/_lib/jaywalk.js';
import { createRun, step, isOver } from '../js/games/jaywalk/engine.js';
import { createCourse } from '../js/games/jaywalk/course.js';
import { greedyBot, playBot } from '../js/games/jaywalk/bot.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const RULES = JSON.parse(read('database.rules.json')).rules;
const ROOM = RULES.rooms.$code;
const T = 1_797_000_000_000;
const msOf = t => Math.round(t * 1000 / 60);

// ───────────── B4 — THE LOCK + A MATCH ID STAMPED ONCE
test('B4 — THE LOCK: JAYWALK\'s tree 35 min in the rules = room-logic.js = PLAY AGAIN (a lazy chunk\'s own copy, pinned); the other trees keep 10', () => {
  assert.equal(JW_PROOF_LOCK_MS, 2_100_000); assert.equal(PROOF_LOCK_MS, 600_000);
  assert.ok(JW_PROOF_LOCK_MS > CEILING * 1000 / 60 + JD.IDLE_OUT_MS + 75_000, 'past THE CEILING + the idle-out + a dropped signal\'s wait');
  assert.equal(proofLockMs('jw'), JW_PROOF_LOCK_MS); assert.equal(proofLockMs('jaywalk'), JW_PROOF_LOCK_MS);
  for (const n of ['hr', 'ff', 'sw', 'highrise', 'freefall', 'sideways', 'prism']) assert.equal(proofLockMs(n), PROOF_LOCK_MS, n);
  for (const n of ['jw', 'hr', 'ff', 'sw']) {
    const L = proofLockMs(n), w = ROOM[n].$match['.write'];
    assert.ok(w.endsWith(`(!data.exists() || (data.child('t0').isNumber() ? data.child('t0').val() < now - ${L} : (data.child(auth.uid).child('go').isNumber() && data.child(auth.uid).child('go').val() < now - ${L})))`), `${n}: the rules' lock = ${L}`);
  }
  const again = read('js/games/kit/again.js');
  assert.equal(Number((/export const JW_LOCK_MS = ([\d_]+);/.exec(again) || [])[1].replace(/_/g, '')), JW_PROOF_LOCK_MS, 'PLAY AGAIN\'s own copy = room-logic.js\'s');
  assert.doesNotMatch(again, /import \{[^}]*(proofLockMs|JW_PROOF_LOCK_MS)/, 'THE STALE-MODULE RULE: the lazy chunk reads no NEW boot export');
  // the prune asks only for what the rules will take
  const now = T, at = m => now - m * 60_000;
  assert.equal(proofUnlocked({ t0: at(10.1) }, 'h', now, proofLockMs('jw')), false, 'jw at 10:06 — held (the review\'s p02: the host deleted it at 10:05)');
  assert.equal(proofUnlocked({ t0: at(34) }, 'h', now, proofLockMs('jw')), false);
  assert.equal(proofUnlocked({ t0: now - JW_PROOF_LOCK_MS - PROOF_LOCK_SLACK_MS - 1 }, 'h', now, proofLockMs('jw')), true, 'jw at 35.5 min — it goes');
  assert.equal(proofUnlocked({ t0: at(10.6) }, 'h', now, proofLockMs('hr')), true, 'hr keeps its 10');
});

test('B4 — A MATCH ID IS STAMPED ONCE: the room\'s mark `pm/{matchId}` — written with the stamp + the counter, once, never deleted; the counter takes no id already marked; the phone sends it (and the old shape on the old rules)', () => {
  const pm = ROOM.pm.$match;
  assert.equal(ROOM.pm['.write'], undefined, 'no rule on the list: never deleted / replaced whole');
  assert.ok(pm['.write'].startsWith('auth != null && !data.exists() && newData.exists() && '), 'once, never deleted');
  assert.ok(pm['.write'].includes("newData.parent().parent().child('pt/m').val() === $match") && pm['.write'].includes("newData.parent().parent().child('pt/n').val() === (root.child('rooms/' + $code + '/pt/n').isNumber()"), 'only WITH the counter\'s step naming it');
  assert.equal(pm['.validate'], '$match.matches(/^[a-z0-9]{3,16}$/) && newData.isNumber() && newData.val() === now', 'a real match id, the server\'s time');
  assert.ok(ROOM.pt['.validate'].endsWith(" && newData.parent().child('pm').child(newData.child('m').val()).val() === now && !data.parent().child('pm').child(newData.child('m').val()).exists()"), 'the counter: only with a NEW id\'s mark');
  for (const n of ['jw', 'hr', 'ff', 'sw']) assert.ok(ROOM[n].$match.t0['.write'].includes("child('pt/m').val() === $match"), `${n}: the stamp needs the counter (→ the mark)`);
  const io = read('js/games/kit/proof-io.js');
  assert.match(io, /const marked = \(\) => dbUpdate\(room, \{ \.\.\.counter\(n\), \[`pm\/\$\{m\}`\]: serverTimestamp\(\) \}\), old = \(\) => dbUpdate\(room, counter\(n\)\);/, 'the marked write + the old one');
  assert.match(io, /OLD_STAMP\.on \? old\(\)\.catch\(\(\) => marked\(\)\.then\(\(\) => \{ OLD_STAMP\.on = false; \}\)\) : marked\(\)\.catch\(\(\) => old\(\)\.then\(\(\) => \{ OLD_STAMP\.on = true; \}\)\)/, 'THE RULES-LAG: refused → the old shape; a page that learned it asks the old way first, and the new way again once that is refused');
  assert.match(io, /expectRefusal\(`rooms\/\$\{code\}\/pm\/\$\{m\}`/, 'the mark\'s refusal is expected (silent)');
});

// ───────────── C2
test('C2 — every proof game\'s chunk rule refuses a chunk after its own end (JAYWALK had no such clause)', () => {
  for (const n of ['jw', 'hr', 'ff', 'sw']) assert.ok(ROOM[n].$match.$uid.c.$i['.write'].includes(`&& !root.child('rooms/' + $code + '/${n}/' + $match + '/' + $uid + '/e').exists() && ($i.length === 1 ||`), n);
});

// ───────────── C3
const GO = T;
function bigNode(unit, n, perSec) {
  const s = unit.repeat(Math.floor(400 / unit.length)), c = {};
  for (let i = 0; i < n; i++) c[i] = { s, at: perSec ? GO + 1000 + Math.floor(i / perSec) * 1000 : GO + 2000 };
  return { go: GO, cv: 3, c };
}
test('C3 — the solo path: THE CHUNK CEILING + the log\'s length BEFORE anything is unpacked — the review\'s worst calls (10,000 × 400 characters) in milliseconds, the same verdicts', () => {
  for (const [label, perSec, why] of [['one burst', 0, 'too many chunks'], ['the writer rate', CHUNKS_PER_SEC, 'too long']]) {
    for (const unit of ['U1', 'U2', 'Uzz']) {
      const node = bigNode(unit, 10_000, perSec), t = performance.now(), v = verifyNode({ code: 'BCPU', matchId: 'm1abc', node }), ms = performance.now() - t;
      assert.equal(v.ok, false); assert.equal(v.why, why, `${label} '${unit}'`);
      assert.ok(ms < 60, `${label} '${unit}': ${ms.toFixed(1)} ms (was ~300 – 400 ms)`);
    }
  }
  // hopsOver = logProblem's 'too long', counted from the letters alone (random logs either side of the caps)
  let r = 11; const rnd = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (const [mode, cv] of [['solo', 3], ['match', 3], ['match', 2], ['daily', 3]]) {
    const cap = logCap(mode, cv);
    for (const n of [cap - 1, cap, cap + 1]) {
      const log = []; let t = 0; for (let i = 0; i < n; i++) { t += 2 + Math.floor(rnd() * 3); log.push({ t, d: 'udlr'[i % 4] }); }
      const s = packLog(log), c = {}; for (let k = 0, i = 0; i < s.length; k++, i += 400) c[k] = { s: s.slice(i, i + 400), at: GO };
      assert.equal(hopsOver(c, cap), logProblem(log, mode, cv) === 'too long', `${mode} v${cv}: ${n} hops (cap ${cap})`);
    }
  }
  assert.equal(logCap('solo'), MAX_LOG); assert.equal(logCap('match', 3), CEILING / 2);
  // an honest solo run is judged exactly as before (the ceiling fixture's log, played as a solo node)
  const F = JSON.parse(read('tests/fixtures/jaywalk-ceiling.json')), log = unpackLog(F.match.log);
  assert.ok(!hopsOver({ 0: { s: F.match.log } }, logCap('match', 3)), 'THE CEILING\'s own log is far inside the cap');
  assert.equal(log.length, 4465);
  const src = read('api/_lib/jaywalk.js');
  assert.ok(src.indexOf('overChunkCeiling(node, CHUNKS_PER_SEC)') < src.indexOf('const log = logFromChunks(node.c), times = chunkTimes(node.c);'), 'the ceiling FIRST, the unpacking after');
  void jaywalkSolo;
});

// ───────────── C4
/** the review's p02 keep-alive: the rival hops sideways every 4 s (rule-valid, on the clock) and never forward */
function griefTree({ every = 240, upTo = 120_000 } = {}) {
  const g0 = T, tree = { t0: g0 - 50, host: { go: g0, c: { 0: { s: packLog([{ t: 4, d: 'u' }]), at: g0 + 2000 + 200 } }, e: { l: 1, t: 4, w: 'car' } }, rival: { go: g0 + 100, c: {} } };
  const S = matchStart('PUBS', 'mgrief1', tree);
  let last = 0, d = 'l';
  for (let k = 0, t = 30; msOf(t) < upTo; k++, t += every) { tree.rival.c[k] = { s: packLog([{ t, d }], 0, last), at: S.playAt + msOf(t) + 150 }; last = t; d = d === 'l' ? 'r' : 'l'; }
  return { tree, S };
}
const upTo = (tree, now) => { const out = { ...tree }; for (const u of Object.keys(tree)) if (tree[u] && tree[u].c) { const c = {}; for (const [k, v] of Object.entries(tree[u].c)) if (v.at <= now) c[k] = v; out[u] = { ...tree[u], c }; } return out; };

test('C4 — THE KEEP-ALIVE (the review\'s p02 B2): a rival hopping sideways every 4 s is OUT by the replay within seconds — the server\'s live check lets the report count, the host\'s podium settles; on chunk times alone it held to the cap', () => {
  const { tree, S } = griefTree();
  let outAt = null;
  for (let ms = 1000; ms <= 110_000; ms += 500) {
    const now = S.playAt + ms, t = upTo(tree, now);
    const L = JD.liveOf({ code: 'PUBS', matchId: 'mgrief1', tree: t, now, online: null });
    const byTime = JD.liveOf.length && JD.endedFor({ playAt: S.playAt, g0: S.g0 }, t.rival, now, true) === false;
    if (!L.uids.includes('rival')) { outAt = outAt == null ? ms : outAt; } else assert.equal(outAt, null, `live again at +${ms} ms after it was out`);
    assert.ok(byTime, `+${ms} ms: by its chunk times alone it is STILL live (the review's finding)`);
  }
  assert.ok(outAt != null && outAt <= 40_000, `out by the replay at +${outAt} ms (the blackout's ≤ 16 s + one keep-alive)`);
  // the host's director: the podium comes (the time rule alone waited for the cap)
  const now = S.playAt + 60_000, t = upTo(tree, now);
  const game = { id: 'jaywalk', matchId: 'mgrief1', mode: 'match', phase: 'play', participants: { host: true, rival: true }, playAt: S.playAt, g0: S.g0, seed: S.seed, settings: {} };
  const p = JD.nextStep(game, { now, live: { runs: t }, code: 'PUBS', online: null });
  assert.ok(p && p.phase === 'final', 'the podium settles');
  assert.ok(p.results.rival.bad || p.results.rival.e >= 0, 'the keep-alive is scored by the replay (refused or out), never a live run');
});

/** an honest run as its phone uploads it: hops flushed every 120 ms (the match's writer), stamped ~120 ms later; an OFFLINE window = its
 *  chunks land together when the signal is back */
function honestChunks(log, playAt, { offline = null } = {}) {
  const c = {}; let k = 0, from = 0, last = 0, q = 0;
  while (from < log.length) {
    const flush = (Math.floor(msOf(log[from].t) / CLOCK.flushMatchMs) + 1) * CLOCK.flushMatchMs;
    let to = from; while (to < log.length && msOf(log[to].t) < flush) to++;
    let at = flush + 120;
    if (offline && flush >= offline[0] && flush < offline[1]) at = offline[1] + 3 * q++;
    at = Math.max(at, last + 1); last = at;
    c[k++] = { s: packLog(log.slice(0, to), from), at: playAt + at };
    from = to;
  }
  return c;
}

test('C4 — AN HONEST RUN IS NEVER OVER while its kid is in: THE CEILING\'s 30:00 run (every arrival, the host\'s incremental replay = the server\'s fresh one) · a DROPPED SIGNAL\'s burst mid-run · greedy runs that die (over only from the hop that ends them)', () => {
  const F = JSON.parse(read('tests/fixtures/jaywalk-ceiling.json')).match, log = unpackLog(F.log), playAt = T + 2000;
  for (const offline of [null, [400_000, 460_000]]) {
    const c = honestChunks(log, playAt, { offline }), keys = Object.keys(c).map(Number), memo = new Map();
    let node = { go: T, cv: 3, c: {} };
    for (const k of keys) {
      node = { ...node, c: { ...node.c, [k]: c[k] } };
      const over = replayOver({ seed: F.seed, node, t0: playAt, from: T, cv: 3, key: 'x' }, memo);
      assert.equal(over, false, `chunk ${k} of ${keys.length}${offline ? ' (a 60-s dropped signal)' : ''}: still in — never over`);
      if (k % 400 === 0 || k === keys.length - 1) assert.equal(replayOver({ seed: F.seed, node, t0: playAt, from: T, cv: 3 }), over, `chunk ${k}: the server's fresh replay agrees`);
    }
    assert.equal(prefixSeen(node, playAt), c[keys.length - 1].at);
  }
  // greedy runs that end: over exactly once the log holds the hop at (or past) the kid's out — never before
  for (const s of ['g1', 'g2', 'g3', 'g4']) {
    const tree = { t0: T, a: { go: T } }, S = matchStart('PUBS', `m${s}x`, tree), run = createRun({ seed: S.seed, mode: 'match', cv: 3 }), course = createCourse(S.seed, { cv: 3 });
    const hops = playBot(run, course, greedyBot({ seed: s }), 30_000);
    const outAt = isOver(run) ? run.t : null;
    const c = honestChunks(hops, S.playAt), memo = new Map();
    let node = { go: T, cv: 3, c: {} };
    for (const k of Object.keys(c).map(Number)) {
      node = { ...node, c: { ...node.c, [k]: c[k] } };
      const last = logFromChunks(node.c).at(-1).t, want = outAt != null && last >= outAt - 1;
      assert.equal(replayOver({ seed: S.seed, node, t0: S.playAt, from: S.g0, cv: 3, key: s }, memo), want, `${s}: chunk ${k} (last hop ${last}, out at ${outAt})`);
    }
  }
  // a hole: the chunks past it never hold the run live (the unbroken log's newest chunk is its last sign of life)
  const n = { go: T, c: { 0: { s: 'U9', at: T + 3000 }, 2: { s: 'L9', at: T + 90_000 } } };
  assert.equal(prefixSeen(n, T + 2000), T + 3000);
  assert.equal(JD.lastSeen({ playAt: T + 2000 }, n), T + 3000, 'the host\'s lastSeen reads the same');
  void step; void matchVersion; void nodeVersion;
});
