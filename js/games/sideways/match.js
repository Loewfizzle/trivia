// SIDEWAYS — THE MATCH's RULES (P4B — docs/sideways.md "THE MATCH"; FREEFALL F4B's match.js is the model, number for number where it can be).
// PURE: the phones, the host's director and the server (api/_lib/sideways.js · api/report.js) derive the same start, the same clock, the same
// "who is still driving" and the same calls from the proof nodes alone. 2 – 8 players, ONE seeded road, each player's own run (ghosts —
// never a collision), THE CAP at 4:00 (THE BELL · TIME'S UP), ranked by CORNERS — a tie → the EARLIER tick that reached that count; the
// perfects are shown, never ranked.
import { CALL_MS, callBonus } from '../../core/playlist.js';
import { TICK_HZ, MATCH_CAP_TICKS } from './tuning.js';
import { RULES, MATCH_RULES_OK, judgeMatch, CLOCK, END_BURST_MS } from './proof.js';
import { seedOf, gameStandings } from './logic.js';
import { firstGo, inMatch, fullDraw, liveGoers, onTime, GO_WINDOW_MS } from '../../core/proof.js';

export { CALL_MS, firstGo };
export const COUNT_MS = 3000;             // (3 · 2 · 1 before GO)
/** THE MATCH's START (JAYWALK's, HIGH RISE's + FREEFALL's): every phone writes its own GO in the count's last 2 s; THE FIRST GO to land
 *  picks the seed AND sets tick 0 = that time + this, for everyone */
export const GO_LEAD_MS = 2000;
/** no GO at all this long after the count's end (no signal / the rules not published) → the match plays UNPROVEN on a stand-in seed */
export const NO_GO_MS = 3000;
/** THE CAP (the owner): 4:00 of driving — the match ends there for everyone still on the road */
export const CAP_TICKS = MATCH_CAP_TICKS;
/** the small clock shows for the cap's last this many seconds */
export const CLOCK_FROM_S = 30;
/** after the cap: the last chunks land — longer than the judge's own lateness (proof.js CLOCK.behind 8 s — FREEFALL F4B's END_GRACE lesson) */
export const END_GRACE_MS = 9000;
/** THE DROPPED SIGNAL (proof.js#CLOCK.drop — pinned equal): an OFFLINE player's end is waited for this long */
export const DROP_WAIT_MS = 75000;
/** a car nobody steers leaves the road at the next corner (P4B: no straighten — within seconds): a player whose proof has not moved for this
 *  long, with no end, has a dead phone. 18 s — JAYWALK's, HIGH RISE's + FREEFALL's own (pinned equal) */
export const IDLE_OUT_MS = 18000;
/** an UNPROVEN match (no proof can be written) simply ends after this (JAYWALK's) */
export const UNPROVEN_MS = 90000;
/** Call the Winner: a call counts when it was made within this after the caller's own end (the sheet's own time + a margin) */
export const CALL_WINDOW_MS = CALL_MS + 6000;
/** the fewest · the most players of a match (the console's room holds 8) */
export const MATCH_MIN = 2, MATCH_MAX = 8;

/** THE START: { g0 (THE FIRST GO), playAt (tick 0), seed, rs (the match's rule set) } from the proof nodes — or null (no GO yet) */
export const matchStart = (code, matchId, runs) => { const g0 = firstGo(runs); return g0 ? { g0, playAt: g0 + GO_LEAD_MS, seed: seedOf(String(code), String(matchId), g0), rs: matchRules(runs, g0) } : null; };
/** a MATCH's rule set = the one THE FIRST GO's player named (none yet = this deploy's; a set nobody knows is never the match's; two GOs in one
 *  millisecond: the LOWEST uid's) — FREEFALL's + HIGH RISE's rule */
export function matchRules(runs, g0 = firstGo(runs)) {
  if (!(g0 > 0)) return RULES;
  let first = null;
  for (const u of Object.keys(runs || {})) { const n = runs[u]; if (n && Number(n.go) === g0 && (first === null || u < first)) first = u; }
  const rs = first === null ? null : runs[first].rs;
  return rs != null && MATCH_RULES_OK(rs) ? rs : RULES;   // (THE FRESH-EYES REVIEW: a match's set from the ALLOW-LIST only — never v4)
}
/** THE NODES ARE THE TRUTH (FREEFALL's): the seed + tick 0 a phone plays and the host scores = THE FIRST GO among the CONFIRMED nodes; the
 *  game's own only when there is no node to read. null = not known yet (the count holds) */
export function startOf(game, runs, code) {
  const m = game && game.mode !== 'solo' && runs ? matchStart(code, game.matchId, runs) : null;
  if (m && (!game.unproven || goBeforeGiveUp(game, m))) return m;
  return game && game.phase !== 'count' && game.seed ? { g0: game.g0 || 0, playAt: game.playAt, seed: game.seed, rs: game.rs || RULES } : null;
}
/** a FIRST GO the server stamped BEFORE the host gave up = the GO was there all along (HIGH RISE's REVIEW FIX A) */
export const goBeforeGiveUp = (game, S) => !!(S && game && game.phaseStartAt && S.g0 <= game.phaseStartAt);
/** a match's clock: a server time → its tick (tick 0 = playAt) · the cap's server time */
export const tickAt = (game, now) => Math.floor((now - game.playAt) * TICK_HZ / 1000);
export const capAt = game => game.playAt + Math.ceil(CAP_TICKS * 1000 / TICK_HZ);
/** a result row's car was STILL ON THE ROAD when the match ended (THE CAP): never "out" */
export const stoodToEnd = r => !!r && r.w === 'cap';

/** when a player's proof last moved (a server time): their GO, else their latest chunk's stamp */
export function lastSeen(game, node) {
  let at = game.playAt;
  if (node && node.go > at) at = node.go;
  const c = node && node.c;
  if (c) { let hi = -1; for (const k of Object.keys(c)) { const i = Number(k); if (i > hi) hi = i; } const v = hi >= 0 ? c[hi] : null; if (v && v.at > at) at = v.at; }
  return at;
}
/**
 * FIX A — the review's S3: A SILENT CAR IS OUT AT ITS OWN REPLAYED OUT. Unlike FREEFALL's ball, a SIDEWAYS car nobody steers is surely off
 * the road within seconds — and the judge plays a silent node to exactly that out (its last input held). A node silent ≥ SILENT_MS (a closed
 * tab, a dead or locked phone) is ended once `now` is past that out's wall time + the judge's own allowances (CLOCK.behind 8 s + the
 * end-burst 20 s — a phone that comes back later is CUT there by the judge, and the podium re-scored: director.js#rescore) — about 30 s after
 * its last word, never 93 (the 18 s idle + the 75 s offline wait stay as the outer bound). A capped / refused replay: no such end.
 * PURE; memoised per node object (the mirror hands a new object when the node changes).
 */
export const SILENT_MS = 8000;
const outMemo = new WeakMap();
export function silentOutAt(S, node) {
  if (!node || typeof node !== 'object' || !S || !(S.playAt > 0) || !S.seed) return null;
  const k = `${S.seed}:${S.playAt}:${S.rs || ''}`, m = outMemo.get(node);
  if (m && m.k === k) return m.at;
  const v = judgeMatch({ seed: S.seed, node, playAt: S.playAt, mirror: true, rules: S.rs || null });
  const at = v.ok && v.cause !== 'cap' ? S.playAt + Math.ceil(v.outTick * 1000 / TICK_HZ) + CLOCK.behind * 1000 / TICK_HZ + END_BURST_MS : null;
  outMemo.set(node, { k, at });
  return at;
}
const silentOut = (S, node, now, seen) => now >= seen + SILENT_MS && (a => a != null && now >= a)(silentOutAt(S, node));
/** has this player's run ended, as far as the room can tell? their own `e` — or a silence long enough (online: 18 s · offline: + 75 s) —
 *  or (FIX A — S3) a silence past the car's own replayed out */
export const endedFor = (game, node, now, online) => !!(node && node.e) || noRunFor(game, node, now) || now >= lastSeen(game, node) + IDLE_OUT_MS + (online ? 0 : DROP_WAIT_MS)
  || (!!game && !game.unproven && !!(node && Number(node.go) > 0) && silentOut({ seed: game.seed, playAt: game.playAt, rs: game.rs || null }, node, now, lastSeen(game, node)));
/** a phone with NO ON-TIME GO can never have a run: the room stops waiting for it this long after THE FIRST GO's window */
export const NO_GO_END_MS = 3000;
export const noRunFor = (game, node, now) => game.g0 > 0 && !onTime(node, game.g0) && now >= game.g0 + GO_WINDOW_MS + NO_GO_END_MS;

/** THE LIVE RUNS (core/proof.js#liveGoers on this game's clock) — the server holds a report while any is; the podium waits for them */
export function liveOf({ code, matchId, tree, now, online = null }) {
  const S = tree ? matchStart(code, matchId, tree) : null;
  if (!S) return { uids: [], until: 0 };
  const L = liveGoers(tree, { now, online, playAt: S.playAt, capAt: capAt({ playAt: S.playAt }), idleMs: IDLE_OUT_MS, dropMs: DROP_WAIT_MS, graceMs: END_GRACE_MS });
  // (FIX A — S3: the server + the podium's wait end a silent car at its own replayed out too — the count follows the podium, never 70 s later)
  const game = { playAt: S.playAt };
  const uids = L.uids.filter(u => !silentOut(S, tree[u], now, lastSeen(game, tree[u])));
  if (uids.length === L.uids.length) return L;
  let until = 0;
  for (const u of uids) { const end = Math.min(capAt(game) + END_GRACE_MS, lastSeen(game, tree[u]) + IDLE_OUT_MS + (online && !online[u] ? DROP_WAIT_MS : 0)); if (!until || end < until) until = end; }
  return { uids, until };
}

/**
 * CALL THE WINNER (the match kit's piece; the call = the caller's own proof node's `k: { w, at }`): a call counts when the caller was OUT
 * (never one who drove to the cap), named a player still on the road at that moment, within CALL_WINDOW_MS of their own end; right = that
 * player won (alone or tied for first). → { uid: { w, ok, bonus } }. `first` = THE HELD WINNER (the server names who really won)
 */
export function scoreCalls(game, runs, results, first = gameStandings({ participants: game.participants, results }).filter(r => r.rank === 1).map(r => r.uid)) {
  const out = {}, ids = Object.keys(game.participants || {});
  // (THE FRESH-EYES REVIEW — low: a REFUSED row (a copy, another rule set, THE THUMB) is never "still on the road": it can not be called, nor raise the bonus)
  const g0 = firstGo(runs), endOf = u => { const r = results[u] || {}; return !inMatch(runs, u, g0) || r.bad ? -1 : stoodToEnd(r) || !(r.e >= 0) ? Infinity : r.e; };
  if (fullDraw(first, ids)) return out;
  for (const uid of ids) {
    const k = runs && runs[uid] && runs[uid].k, mine = endOf(uid);
    if (!k || typeof k.w !== 'string' || k.w === uid || !game.participants[k.w] || mine === Infinity || mine < 0) continue;
    const outAt = game.playAt + mine * 1000 / TICK_HZ;
    if (!(endOf(k.w) > mine) || !(Number(k.at) <= outAt + CALL_WINDOW_MS)) continue;
    const rem = ids.filter(u => u !== uid && endOf(u) > mine).length, ok = first.includes(k.w);
    out[uid] = { w: k.w, ok, bonus: ok ? callBonus(rem) : 0 };
  }
  return out;
}
/** Call the Winner's game-night points (the console adds them to the night's total — never a win): { uid: bonus } */
export function nightBonus(game) {
  const out = {};
  for (const [uid, c] of Object.entries((game && game.calls) || {})) if (c && c.bonus > 0) out[uid] = c.bonus;
  return out;
}
/** "2ND" */
export const ordinal = n => `${n}${['TH', 'ST', 'ND', 'RD'][(n % 100 > 10 && n % 100 < 14) ? 0 : Math.min(n % 10, 4) % 4] || 'TH'}`;
