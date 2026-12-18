// SIDEWAYS — THE SERVER HALF (P4A — docs/sideways.md "THE JUDGE"). NOT a function (the 8 stay 8) and PURE: it never imports fb.js (THE UNIT
// JOB INSTALLS NOTHING — tests/sideways-proof.test.mjs runs it in Node). It imports the SAME engine modules the phone runs
// (js/games/sideways/…): the judge's replay IS the phone's run. WIRED into /api/report (a SOLO run's proof node — FREEFALL F4A's way) + P4B:
// THE MATCH (sidewaysMatch — every player's own node on THE FIRST GO's seed + clock, FREEFALL F4B's freefallMatch), THE SORE LOSER, THE
// COPYCAT. BEHIND THE SWITCH (SIDEWAYS_COUNTS — ON since THE GO-LIVE, Dec 6 — P5; false = the one-line kill switch).
import { judgeSolo, judgeMatch, chunkTimes, RANKED } from '../../js/games/sideways/proof.js';
import { matchStart, liveOf, scoreCalls } from '../../js/games/sideways/match.js';
import { matchRow } from '../../js/games/sideways/director.js';
import { onTime, goOf } from '../../js/core/proof.js';
import { SW_PLAYED, swPlayed, seedOf } from '../../js/games/sideways/logic.js';
import { signatureOf, SIG, sigFlag } from '../../js/games/sideways/signature.js';
import { RULE_SETS, MATCH_CAP_TICKS } from '../../js/games/sideways/tuning.js';
import { runRecord } from './swrun-pure.js';
import { featsOf } from '../../js/games/sideways/feats.js';

/**
 * THE SWITCH (the owner — COUNTING STAYS OFF UNTIL GO-LIVE; FREEFALL F4A's switch is the pattern): ONE server-side flag. OFF → /api/report
 * still JUDGES every cartridge run (the proof node replayed, the speed check, the holds' clock, THE THUMB) and answers what it WOULD award
 * (corners, XP, a best) — and WRITES NOTHING: no pstats, no profile, no board row, no streak day, no results/ record. (On the LOCAL EMULATORS a
 * test may flip it through the database switch `testSidewaysCounts` — api/report.js#sidewaysCounts; never honoured in production.)
 */
export const SIDEWAYS_COUNTS = true;   // (THE GO-LIVE, Dec 6 — SIDEWAYS P5: ON — the would-count path stays: false here is the one-line kill switch)

/** ONE player's PROOF NODE → the judge's answer for a SOLO run (the seed = seedOf(code, matchId, go): picked after the tap). Strict: never the host's mirror. */
export const verifyRun = ({ code, matchId, node } = {}) => judgeSolo({ code, matchId, node });

/** the result row a report reads: { c: corners, p: perfects, t: the out tick, w: the cause, d: metres, g: GEAR UPs, m: the input changes the
 *  judge kept (FIX A — M2: PLAYED = logic.js#swPlayed), h?, cut?, ft? (THE CARDS PASS — the feats: feats.js) } · a refused run = no corners */
/** (P6 — A FRESH BOARD: a run judged on an OLDER rule set than this deploy's carries `old` — match-report.js#sidewaysExtra pays it, never ranks it.
 *   P6B: "older" = not RANKED — a v7 run (P6's deploy) ranked beside v8 · FIX A (S10): only v9 ranks — a v8 / v7 node is paid, never ranked) */
export const serverRow = v => (v && v.ok
  ? { c: v.corners, p: v.perfects, t: v.outTick, w: v.cause, d: v.distance, g: v.stage, m: v.moves, ...(featsOf(v) ? { ft: featsOf(v) } : {}), ...(v.holds ? { h: v.holds } : {}), ...(v.cut ? { cut: 1 } : {}), ...(v.rules && !RANKED.includes(v.rules) ? { old: String(v.rules).slice(0, 4) } : {}) }
  : { c: 0, p: 0, t: 0, w: '', bad: String((v && v.why) || 'refused').slice(0, 24) });

/** THE CARDS PASS (Dec 18 — docs/sideways.md "THE CARDS"): a row + the feats of the judge's answer (`ft` — feats.js: goldrush · shakedown · endofline) */
export const withFeats = (row, v) => { const ft = featsOf(v); return ft && row && !row.bad ? { ...row, ft } : row; };
/**
 * THE SERVER'S OWN RESULT (PURE): a SOLO run as a match the report can read — built ONLY from the server's replay of the player's proof node
 * (never the room's game.results — the host wrote those; never a phone's claim). `sv` marks it. → { game, v }
 */
export function sidewaysSolo({ code, matchId, uid, node }) {
  const v = verifyRun({ code, matchId, node }), go = node ? Number(node.go) : 0, seed = go ? seedOf(String(code), String(matchId), go) : '';
  const sig = v.ok ? sigOf(seed, v, 0) : null;
  // (v12 — KEEP CRASHED RUNS: the run's replay record — its GO + seed + rule set + log + result — kept 7 days server-side: api/_lib/swrun.js)
  const runs = { [uid]: runRecord({ code, matchId, go, seed, v, solo: 1 }) };
  return { game: { id: 'sideways', matchId, phase: 'final', mode: 'solo', sv: 1, participants: { [uid]: true }, settings: {}, results: { [uid]: sigMark(serverRow(v), sig) } }, v, sig: sig ? { [uid]: sig } : null, runs };
}
/**
 * FIX A — THE SCRIPT'S SIGNATURE (the review's M1 (b); the owner, Dec 9: LOGGED for a week, NO hold): a judged run of SIG.from+ corners →
 * { c, p, rs, n, a: ACE-AGREE ‰, w: ACE-WANT ‰ } (api/report.js writes it to swsig/ — server-only, /admin's SIDEWAYS SIGNATURES) · else null.
 * Never throws (a log that cannot be measured is simply not logged): the count never waits on it.
 */
/** THE HOLD + THE CAP (B3 — the owner, Dec 16): THE SIGNATURE HOLDS — a row whose signature crosses the line (`sigFlag`) carries `sg` + its
 *  numbers (`sa` ACE-AGREE ‰ · `sw` ACE-WANT ‰): match-report.js#sidewaysExtra HOLDS it (THE HELD LIST — the owner's RELEASE / REJECT) */
export const sigMark = (row, g) => (row && !row.bad && g && sigFlag(g.c, g) ? { ...row, sg: 1, sa: g.a, sw: g.w } : row);
export function sigOf(seed, v, stopAt) {
  if (!v || !v.ok || !(v.corners >= SIG.from) || !Array.isArray(v.ev) || !RULE_SETS[v.rules]) return null;
  try { const g = signatureOf(seed, v.ev, RULE_SETS[v.rules], stopAt); return { c: v.corners, p: v.perfects, rs: v.rules, n: g.n, a: g.a, w: g.w }; } catch { return null; }
}
/** P4B — a player PLAYED a match when the server's replay saw them PLAY (A SEAT IS NOT A PLAY). FIX A — the review's M2: "cleared a corner"
 *  was void (a car nobody steers clears its first on every seed) — PLAYED = logic.js#swPlayed: 2+ corners AND 4+ input changes (the owner, Dec 9) */
export { SW_PLAYED, swPlayed };
/**
 * P4B — THE MATCH (PURE; FREEFALL F4B's freefallMatch is the pattern): every named player's run replayed from their OWN proof node on THE
 * FIRST GO's seed + clock + rule set (match.js#matchStart): nothing the host wrote is read. THE SERVER's TWO GUARDS: a node counts only with a
 * GO · a GO later than GO_WINDOW_MS after THE FIRST GO is no run ('late go'). NO HOLDS, THE CAP at 4:00. THE COPYCAT: two runs whose INPUT
 * EVENTS are the same → the later-arriving node is refused ('copy' — it still PLAYED). THE SORE LOSER: a refused on-time node still PLAYED
 * when its longest judge-accepted chunk prefix was a PLAY (2+ corners, 4+ changes — FIX A; its own row stays the refused one).
 * → { game, played: [uids] } | { game: null, why }
 */
export function sidewaysMatch({ code, matchId, uids, nodes }) {
  const S = matchStart(String(code), String(matchId), nodes), ids = (uids || []).filter(u => typeof u === 'string');
  if (!S || ids.length < 2) return { game: null, why: S ? 'players' : 'no go' };
  if (!ids.some(u => onTime(nodes[u], S.g0) && nodes[u].c != null)) return { game: null, why: 'no moves' };
  const results = {}, participants = {}, logs = {}, sig = {}, runs = {};
  for (const u of ids) {
    participants[u] = true;
    const node = nodes && nodes[u];
    if (!onTime(node, S.g0)) { results[u] = { c: 0, p: 0, t: 0, w: '', e: -1, bad: goOf(node) ? 'late go' : 'no go' }; continue; }
    const v = judgeMatch({ seed: S.seed, node, playAt: S.playAt, rules: S.rs });
    results[u] = withFeats(matchRow(v), v);   // (THE CARDS PASS: the feats of the server's own replay — never the host's row)
    runs[u] = runRecord({ code, matchId, go: Number(node.go), seed: S.seed, v, solo: 0 });   // (v12 — KEEP CRASHED RUNS: the match's seed = THE FIRST GO's)
    if (v.ok) { logs[u] = v.ev; const g = sigOf(S.seed, v, MATCH_CAP_TICKS); if (g) sig[u] = g; }
  }
  for (const [a, b, d] of copyPairs(logs)) { const late = laterOf(nodes[a], nodes[b], logs[a], logs[b], d) === 'a' ? a : b; results[late] = { c: 0, p: 0, t: 0, w: '', e: -1, bad: 'copy' }; }
  const played = Object.keys(results).filter(u => swPlayed(results[u]) || (results[u].bad && onTime(nodes[u], S.g0) && swPlayed(prefixRun(S, nodes[u]))));
  for (const u of Object.keys(sig)) if (results[u].bad) delete sig[u];   // (a copy is not measured: its log is someone else's)
  for (const u of Object.keys(sig)) results[u] = sigMark(results[u], sig[u]);   // (THE HOLD + THE CAP — B3: a flagged run is HELD)
  return { game: { id: 'sideways', matchId, phase: 'final', mode: 'match', sv: 1, seed: S.seed, playAt: S.playAt, g0: S.g0, rs: S.rs, participants, settings: {}, results }, played, sig: Object.keys(sig).length ? sig : null, runs };
}
/** … its live runs (the report waits while any is — api/report.js) · Call the Winner's results (the held winner named by the server) */
export const sidewaysLive = liveOf;
export const sidewaysCalls = scoreCalls;
/** THE SORE LOSER (FREEFALL F4B's review — the twins' rule): the LONGEST PREFIX of a node's chunks the judge accepts (sabotage is append-only:
 *  a prefix of an accepted log is an accepted log — a binary search, ≤ 14 replays) → { c: its corners, m: its input changes } (none = 0 · 0) */
export function prefixRun(S, node) {
  const c = node && node.c;
  if (!c || typeof c !== 'object') return { c: 0, m: 0 };
  let n = 0;
  while (n < 10000 && c[n] != null) n++;
  const at = k => { const part = {}; for (let i = 0; i < k; i++) part[i] = c[i]; return judgeMatch({ seed: S.seed, node: { go: node.go, c: part, rs: node.rs }, playAt: S.playAt, rules: S.rs }); };
  let lo = 0, hi = n, best = { c: 0, m: 0 };
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2), v = at(mid);
    if (v.ok) { lo = mid; best = { c: v.corners, m: v.moves }; } else hi = mid - 1;
  }
  return best;
}
/** … its corners (P4B's name — the tests) */
export const prefixCorners = (S, node) => prefixRun(S, node).c;
function copyPairs(logs) {
  const ids = Object.keys(logs), out = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const s = copyScore(logs[ids[i]], logs[ids[j]]); if (isCopy(s)) out.push([ids[i], ids[j], s.d]); }
  return out;
}
/** WHO CAME LATER (FREEFALL's fresh-eyes rule: an average over chunks can be gamed — the copier cuts its own chunks): for every input event
 *  both share (the same side, ±COPY.tol ticks), the server's arrival time of the first chunk of each node that reaches that tick; the node
 *  later on the MEDIAN shared event is the copy → 'a' | 'b' */
export function laterOf(nodeA, nodeB, A, B, off = 0) {
  const TA = chunkTimes(nodeA && nodeA.c) || [], TB = chunkTimes(nodeB && nodeB.c) || [];
  const reach = (T, t) => { for (const k of T) if (k.t1 >= t) return k.at; return null; };
  const d = [];
  let j = 0;
  for (let i = 0; i < A.length; i++) {
    const ta = A[i] >> 2, ia = A[i] & 3, tb = ta + off;   // (the pair's own offset: a copy delayed by `off` ticks)
    while (j < B.length && (B[j] >> 2) < tb - COPY.tol) j++;
    for (let k = j; k < B.length && (B[k] >> 2) <= tb + COPY.tol; k++) if ((B[k] & 3) === ia) { const a = reach(TA, ta), b = reach(TB, B[k] >> 2); if (a != null && b != null) d.push(a - b); break; }
  }
  if (!d.length) return 'a';
  d.sort((p, q) => p - q);
  return d[Math.floor(d.length / 2)] >= 0 ? 'a' : 'b';
}

/**
 * THE COPYCAT (FREEFALL FIX C's S2 — JAYWALK's + HIGH RISE's port; PURE — P4B: WIRED into THE MATCH, where every phone mirrors the others' nodes):
 * two runs on ONE road whose INPUT EVENTS are the same — `run` of them in a row at the same tick ±`tol` with the same side, or `share` of the
 * shorter log's events (at least `min`) — are a COPY; the later-arriving node is refused ('copy'). A solo run has no rival on its seed (every
 * run's road is its own: seedOf(code, matchId, its own GO)) — a copied log replays a different road and earns what it drives there.
 */
export const COPY = Object.freeze({ run: 40, tol: 1, min: 60, share: 0.9, shift: 30 });
/** two logs at ONE offset `d` (B's ticks − d) → { row, n } — the same side within ±COPY.tol ticks */
function copyAt(A, B, d) {
  let row = 0, n = 0, j = 0, cur = 0;
  for (let i = 0; i < A.length; i++) {
    const ta = (A[i] >> 2) + d, ia = A[i] & 3;
    while (j < B.length && (B[j] >> 2) < ta - COPY.tol) j++;
    let hit = false;
    for (let k = j; k < B.length && (B[k] >> 2) <= ta + COPY.tol; k++) if ((B[k] & 3) === ia) { hit = true; break; }
    if (hit) { n++; cur++; if (cur > row) row = cur; } else cur = 0;
  }
  return { row, n };
}
/** two logs (tick * 4 + the input) → { row, shared, m, d } — THE FRESH-EYES REVIEW (HIGH): a copier who DELAYS every input by a few ticks
 *  still drives the same line (a 50 ms late thumb) and matched nothing at ±2; so every CONSTANT OFFSET d in ±COPY.shift ticks is tried and
 *  the best one kept (the review's measure: honest bots' worst row 14 · a +3 / +5 copier 499 – 549; the line stays 40) */
export function copyScore(A, B) {
  let row = 0, n = 0, best = 0;
  for (let d = -COPY.shift; d <= COPY.shift; d++) { const r = copyAt(A, B, d); if (r.row > row || (r.row === row && r.n > n)) { row = r.row; n = r.n; best = d; } }
  const m = Math.min(A.length, B.length);
  return { row, shared: m ? n / m : 0, m, d: best };
}
export const isCopy = s => s.row >= COPY.run || (s.m >= COPY.min && s.shared >= COPY.share);
