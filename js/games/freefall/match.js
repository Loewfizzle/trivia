// FREEFALL — THE MATCH's RULES (F4B — docs/freefall.md "THE … match.js#1
import { CALL_MS, callBonus } from '../../core/playlist.js';
import { TICK_HZ, MODES, RULES_DEFAULT, ruleSet } from './tuning.js';
import { seedOf, gameStandings } from './logic.js';
import { firstGo, inMatch, fullDraw, liveGoers, onTime, GO_WINDOW_MS } from '../../core/proof.js';

export { CALL_MS, firstGo };
export const COUNT_MS = 3000;             // (3 · 2 · 1 before GO)
/** THE MATCH's START (JAYWALK's exact start): every phone writes its own GO in the count's last 2 s; THE FIRST GO to land picks the seed
 *  AND sets tick 0 = that time + this, for everyone */
export const GO_LEAD_MS = 2000;
// no GO at all this long after the count's end (no signal … match.js#2
export const NO_GO_MS = 3000;
// after the 3:00 cap: the last … match.js#8
export const END_GRACE_MS = 9000;
// THE DROPPED SIGNAL in a match … match.js#9
export const DROP_WAIT_MS = 75000;
// a ball nobody steers is OUT … match.js#10
export const IDLE_OUT_MS = 18000;
/** an UNPROVEN match (no proof can be written — nobody's end can be signalled) simply ends after this (JAYWALK's) */
export const UNPROVEN_MS = 90000;
// Call the Winner: a call counts when it was made within this … match.js#3
export const CALL_WINDOW_MS = CALL_MS + 6000;
/** the fewest · the most players of a match (the console's room holds 8) */
export const MATCH_MIN = 2, MATCH_MAX = 8;

// PURE: the phones, the host's director and the server derive … match.js#4
export const matchStart = (code, matchId, runs) => { const g0 = firstGo(runs); return g0 ? { g0, playAt: g0 + GO_LEAD_MS, seed: seedOf(String(code), String(matchId), g0), rs: matchRules(runs, g0) } : null; };
// SIDEWAYS P5 (the inbox, from SIDEWAYS … match.js#11
export const MATCH_RULES = Object.freeze([RULES_DEFAULT]);
/** MAGMA A (Dec 17): a match whose FIRST GO the server stamped before this moment (the deploy + a margin) keeps 'deep' — a match already
 *  running keeps its set; from it on a first GO naming 'deep' (a phone still on the old deploy) is ENDLESS's 'classic': the match is 'magma'
 *  and that phone's own node is refused 'rules' */
export const MAGMA_MATCH_AT = Date.UTC(2026, 11, 17, 17, 0);   // match.js#21
/** MAGMA B (Dec 17): the same for 'magma' — a match whose FIRST GO came before this moment (MAGMA B's deploy + a margin) keeps it; from it a
 *  first GO naming 'magma' is refused like 'deep' (the match is 'magma2') */
export const MAGMA2_MATCH_AT = Date.UTC(2026, 11, 18, 0, 0);   // (Fri Dec 18 2026, 00:00 UTC = 7 pm New York: this pass's push + its deploy + a margin)
export const MATCH_RULES_OK = (rs, g0 = Infinity) => MATCH_RULES.includes(rs) || (rs === 'magma' && g0 < MAGMA2_MATCH_AT) || (rs === 'deep' && g0 < MAGMA_MATCH_AT);
// FIX C — N7: a MATCH's … match.js#12
export function matchRules(runs, g0 = firstGo(runs)) {
  if (!(g0 > 0)) return RULES_DEFAULT;
  let first = null;
  for (const u of Object.keys(runs || {})) { const n = runs[u]; if (n && Number(n.go) === g0 && (first === null || u < first)) first = u; }
  const rs = first === null ? null : runs[first].rs;
  return rs != null && ruleSet(rs) && MATCH_RULES_OK(rs, g0) ? rs : RULES_DEFAULT;   // match.js#13
}

// THE NODES ARE THE TRUTH (JAYWALK … match.js#14
export function startOf(game, runs, code) {
  const m = game && game.mode !== 'solo' && runs ? matchStart(code, game.matchId, runs) : null;
  if (m && (!game.unproven || goBeforeGiveUp(game, m))) return m;
  return game && game.phase !== 'count' && game.seed ? { g0: game.g0 || 0, playAt: game.playAt, seed: game.seed, rs: game.rs || RULES_DEFAULT } : null;
}
// A HOST HICCUP AT GO (HIGH … match.js#15
export const goBeforeGiveUp = (game, S) => !!(S && game && game.phaseStartAt && S.g0 <= game.phaseStartAt);
// a match's clock: a server time → its tick (tick 0 = … match.js#5
export const tickAt = (game, now) => Math.floor((now - game.playAt) * TICK_HZ / 1000);
export const capAt = game => game.playAt + Math.ceil(MODES.match.capTicks * 1000 / TICK_HZ);
/** a result row's ball was STILL FALLING when the match ended — the finish (floor 200) or the 3:00 cap: never "out" */
export const stoodToEnd = r => !!r && (r.w === 'made' || r.w === 'cap');

// when a player's proof last moved (ms, a server time): their … match.js#6
export function lastSeen(game, node) {
  let at = game.playAt;
  if (node && node.go > at) at = node.go;
  const c = node && node.c;
  if (c) { let hi = -1; for (const k of Object.keys(c)) { const i = Number(k); if (i > hi) hi = i; } const v = hi >= 0 ? c[hi] : null; if (v && v.at > at) at = v.at; }
  return at;
}
// has this player's run ended, as … match.js#16
export const endedFor = (game, node, now, online) => !!(node && node.e) || noRunFor(game, node, now) || now >= lastSeen(game, node) + IDLE_OUT_MS + (online ? 0 : DROP_WAIT_MS);
// FIX B — S6 (b): a … match.js#17
export const NO_GO_END_MS = 3000;
export const noRunFor = (game, node, now) => game.g0 > 0 && !onTime(node, game.g0) && now >= game.g0 + GO_WINDOW_MS + NO_GO_END_MS;

// THE CONSOLE FIX — THE LIVE … match.js#18
export function liveOf({ code, matchId, tree, now, online = null }) {
  const S = tree ? matchStart(code, matchId, tree) : null;
  if (!S) return { uids: [], until: 0 };
  return liveGoers(tree, { now, online, playAt: S.playAt, capAt: capAt({ playAt: S.playAt }), idleMs: IDLE_OUT_MS, dropMs: DROP_WAIT_MS, graceMs: END_GRACE_MS });
}

// Call the Winner's END RULE (THE … match.js#19
export function callEnds(runs, results) { const g0 = firstGo(runs); return u => { const r = results[u] || {}; return !inMatch(runs, u, g0) || r.bad ? -1 : stoodToEnd(r) || !(r.e >= 0) ? Infinity : r.e; }; }
// CALL THE WINNER (the match kit's … match.js#20
// (`first`: THE HELD WINNER — the server names who really won: core/match-report.js#heldWinners)
export function scoreCalls(game, runs, results, first = gameStandings({ participants: game.participants, results }).filter(r => r.rank === 1).map(r => r.uid)) {
  const out = {}, ids = Object.keys(game.participants || {});
  // (core/proof.js: a player with NO RUN (no GO on time) is … match.js#7
  // (SIDEWAYS P5 — the inbox: a REFUSED row (a copy, another rule set, THE THUMB — `bad`, e −1) is never "still in": it can not be called, nor
  //  raise the bonus — SIDEWAYS's match.js#scoreCalls)
  const endOf = callEnds(runs, results);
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
