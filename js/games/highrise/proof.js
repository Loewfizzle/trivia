// HIGH RISE — THE PROOF (S4A — docs/highrise.md "THE PROOF"; JAYWALK's `jw` node, copied). PURE —
// the phone, the host's director and the SERVER run this file. A run is counted ONLY from its PROOF NODE:
//   rooms/{CODE}/hr/{matchId}/{uid} = { go (the SERVER's time, written ONCE at GO — the seed is picked from it: logic.js#seedOf; tick 0),
//     c/{i} = { s: the packed taps of that chunk, at: the SERVER's time it ARRIVED } (append only, i 0 … 9999, ≤ 400 chars),
//     e { f, t, w } (the run's end, once — a SIGNAL for the host's step: never read as a score),
//     rs (S4B — its RULE SET: rules.js — once, right behind GO; none = "classic"; the judge refuses one it does not know) }
// THE JUDGE (judgeNode) = the chunks → the tap log + its clock → THE SPEED CHECK + THE DROPPED SIGNAL → replay.js#judgeRun (the SAME
// engine). A phone's claimed floor is never read.
import { judgeRun, unpackTaps } from './replay.js';
import { TICK_HZ } from './tuning.js';
import { seedOf, firstGo } from './logic.js';
import { RULES_DEFAULT, RULES_LEGACY, TWISTS, ruleSet } from './rules.js';
import { overChunkCeiling } from '../../core/proof.js';
/** THE FIX PASS — S3 a: the most chunks a second this game's writer can send (a match: each tap within view.js#FLUSH_MATCH_MS = 150, stop-and-wait) */
export const CHUNKS_PER_SEC = 7;

/**
 * THE CLOCK (JAYWALK's, number for number — a run is played ON the server's clock; every chunk carries the moment it ARRIVED):
 *   ahead   a chunk's LAST tap at most 2 s ahead of its own timestamp (the phone's clock estimate + a frame) — more = a sped-up game / a
 *           log made in advance → the whole run REFUSED
 *   behind  … its FIRST tap at most 8 s behind it (the upload every second + a slow network) — more, with no silence to explain it =
 *           SLOW MOTION → the run is CUT there (it counts up to its last on-time tap)
 *   drop / catchUp / jitter   THE DROPPED SIGNAL: a silence (≤ 75 s), then the queued chunks landing together and back on the clock
 *           within 15 s, each less late than the one before (6 ticks of jitter) — never held against the run
 *   flushMs the phone uploads its new taps this often · chunkMax / chunks = the rules' bounds
 */
export const CLOCK = Object.freeze({ ahead: 2 * TICK_HZ, behind: 8 * TICK_HZ, drop: 75 * 1000, catchUp: 15 * 1000, jitter: 6, flushMs: 1000, chunkMax: 400, chunks: 10000 });
/** A MATCH's END-BURST (docs/highrise.md): a run ENDING in a burst after a longer silence is CUT where the silence began */
export const END_BURST_MS = 20 * 1000;

/** the taps [from …) as ONE chunk's string: each tap = the ticks since the tap before it (the first of the log: since tick 0), base 36, '.' between */
export function packFrom(taps, from = 0, to = taps.length) {
  let s = '', p = from > 0 ? taps[from - 1] : 0;
  for (let i = from; i < to; i++) { s += (i > from ? '.' : '') + (taps[i] - p).toString(36); p = taps[i]; }
  return s;
}
const chunkStr = v => (v && typeof v === 'object' && typeof v.s === 'string' ? v.s : typeof v === 'string' ? v : null);
const chunkKeys = c => Object.keys(c).map(Number).sort((a, b) => a - b);
/** a proof node's chunks ({ 0: { s, at }, 1: … } or an array) → the tap log, or null (a hole, a bad / empty chunk); none = an empty log */
export function tapsFromChunks(c) {
  if (c == null) return [];
  if (typeof c !== 'object') return null;
  const keys = chunkKeys(c), parts = [];
  for (let i = 0; i < keys.length; i++) { const x = chunkStr(c[i]); if (keys[i] !== i || !x) return null; parts.push(x); }
  return unpackTaps(parts.join('.'));
}
/** THE CHUNKS' OWN CLOCK → [{ at (the server's time), n (its taps), t0, t1 (its first + last tap's tick) }], or null (a hole, a bad chunk,
 *  a chunk without its timestamp) */
export function chunkTimes(c) {
  if (c == null) return [];
  if (typeof c !== 'object') return null;
  const keys = chunkKeys(c), out = [];
  let t = 0;
  for (let i = 0; i < keys.length; i++) {
    const v = c[i], x = chunkStr(v), at = v && typeof v === 'object' ? v.at : null;
    if (keys[i] !== i || !x || typeof at !== 'number' || !Number.isFinite(at)) return null;
    const gaps = unpackTaps(x);   // (a chunk alone unpacks as gaps from 0: add the last tap before it)
    if (!gaps || !gaps.length) return null;
    const t0 = t + gaps[0], t1 = t + gaps[gaps.length - 1];
    out.push({ at, n: gaps.length, t0, t1 });
    t = t1;
  }
  return out;
}
/** THE SPEED CHECK, BOTH WAYS + THE DROPPED SIGNAL (JAYWALK's, the same rule): tick 0 = `go`; a chunk's `at` = the server's time it ARRIVED
 * → null | { why: 'go' | 'chunks' | 'clock' | 'ahead' | 'behind', tick (the run counts up to it), taps (the taps before it) } */
export function clockProblem(go, times, endBurst = 0) {
  if (typeof go !== 'number' || !(go > 0)) return { why: 'go' };
  if (!Array.isArray(times)) return { why: 'chunks' };
  const tickOf = at => Math.floor((at - go) * TICK_HZ / 1000);
  let last = go, taps = 0, drop = null;   // (drop: a burst whose lag the silence before it explains — until it catches up)
  for (const k of times) {
    if (!(k.at >= last)) return { why: 'clock' };   // (a chunk's time never runs backwards, never before GO)
    const prev = last;
    last = k.at;
    const now = tickOf(k.at);
    if (k.t1 > now + CLOCK.ahead) return { why: 'ahead' };
    if (k.t0 >= now - CLOCK.behind) drop = null;   // (on the clock — a drop before it is settled)
    else if (drop) { const lag = now - k.t0; if (k.at > drop.until || lag > drop.lag + CLOCK.jitter) return { why: 'behind', tick: drop.tick, taps: drop.taps }; drop.lag = lag; if (!drop.cut && k.t0 > drop.from) drop.cut = { why: 'behind', tick: k.t0, taps }; }
    else {
      const silence = Math.min(k.at - prev, CLOCK.drop);
      if (k.t0 < tickOf(k.at - silence) - CLOCK.behind) return { why: 'behind', tick: k.t0, taps };
      const from = tickOf(k.at - silence) + CLOCK.behind;   // (the last tick PLAYED before it)
      drop = { tick: k.t0, taps, until: k.at + CLOCK.catchUp, lag: now - k.t0, silence, from, cut: k.t0 > from ? { why: 'behind', tick: k.t0, taps } : null };
    }
    taps += k.n;
  }
  return drop && endBurst && drop.silence > endBurst ? drop.cut : null;
}

/**
 * THE JUDGE OF ONE NODE (PURE — the host's podium AND the server's count): { seed, mode, node } → the judge's answer
 *   { ok: true, floor, tick, end, cause, made, perfects, maxStreak, taps, feats, cut? } | { ok: false, why }
 * Refused: no GO · a hole / a bad chunk · a chunk's clock running backwards · a log AHEAD of the real clock · everything replay.js#judgeRun
 * refuses (the bounds, a tap in a landing beat, a tap after the end). A log that falls BEHIND the clock with no silence to explain it is
 * CUT (`cut: { why: 'behind', tick }`): judged up to its last on-time tap — the fuse then ends that run where it stood.
 */
export function judgeNode({ seed, mode = 'solo', node, mirror = false, rules = null } = {}) {
  if (!node || typeof node !== 'object' || !(Number(node.go) > 0)) return { ok: false, why: 'no go' };
  // (S4B: its own `rs` — none = classic (ENDLESS: a match node, the match's); `rules` = the MATCH's: another is refused)
  const rs = node.rs == null ? (rules != null ? rules : RULES_LEGACY) : node.rs;
  if (rules != null && rs !== rules) return { ok: false, why: 'rules' };
  if (overChunkCeiling(node, CHUNKS_PER_SEC)) return { ok: false, why: 'too many chunks' };   // (THE FIX PASS — S3 a: before anything is unpacked)
  let taps = tapsFromChunks(node.c);
  const times = chunkTimes(node.c);
  if (!taps || !times) return { ok: false, why: 'chunks' };
  // (`mirror`: THE HOST's PODIUM reads its own LIVE mirror — an in-flight chunk carries the phone's ESTIMATE of the server's time, a round
  //  trip early: its times never run backwards; THE SERVER's judge never sets it — strict)
  if (mirror) { let last = Number(node.go); for (const k of times) { if (k.at < last) k.at = last; last = k.at; } }
  const c = clockProblem(Number(node.go), times, mode === 'match' ? END_BURST_MS : 0);
  let cut = null;
  if (c && c.why !== 'behind') return { ok: false, why: c.why === 'ahead' ? 'ahead of the clock' : c.why === 'clock' ? 'the chunks\' clock' : c.why };
  if (c) { cut = { why: 'behind', tick: c.tick }; taps = taps.slice(0, c.taps); }
  const j = judgeRun({ seed, mode, taps, rules: rs });
  return j.ok && cut ? { ...j, cut } : j;
}
/** FUN PASS A — THE NEW ROWS a fresh match plays (THE COMEBACK's + the three twists': logic.js#matchRow) */
export const CURRENT_ROWS = Object.freeze([RULES_DEFAULT, ...Object.values(TWISTS)]);
/**
 * S4B — a MATCH's rule set = THE FIRST GO's (none YET = `want` — RULES_DEFAULT, or the row the phone itself expects: logic.js#matchRow) — PURE: the
 * phones, the host + the server agree. ENDLESS: ANY node naming endless = the match's (an old phone's GO first never voids the new ones). An unknown
 * set is never it; a tie: the LOWEST uid. FUN PASS A — THE NEW ROWS (comeback + the twists): any node naming one makes the match one of them — the row
 * MOST nodes name (a griefer naming another row voids only himself while the honest phones are the more); a tie → the one THE EARLIEST GO names (its
 * lowest uid). Every honest phone of a match names the SAME row (the host's NORMAL / TWIST MODE + the match id — logic.js#matchRow).
 */
// (THE FRESH-EYES REVIEW: `cands` = the match's own NEW rows (logic.js#matchCands — comeback + its twist): a node naming another counts for nothing ·
//  a TIE goes to `want` (the match's own row — the host's MODE) whenever it is tied, never to GO order (a modified phone GOes first at will) · no
//  node naming a row at all before COMEBACK_AT (the deploy's line) = endless: an old match replays on the row its phones played)
export const COMEBACK_AT = Date.UTC(2026, 11, 18, 12);
export function matchRules(runs, want = RULES_DEFAULT, cands = null) {
  const g0 = firstGo(runs);
  if (!(g0 > 0)) return want;
  let first = null, any = false, named = false;
  const n = new Map(), at = new Map();
  for (const u of Object.keys(runs || {})) {
    const x = runs[u];
    if (!x) continue;
    if (x.rs != null) named = true;
    if (x.rs === 'endless') any = true;
    if (Number(x.go) === g0 && (first === null || u < first)) first = u;
    if (CURRENT_ROWS.includes(x.rs) && (!cands || cands.includes(x.rs))) {
      n.set(x.rs, (n.get(x.rs) || 0) + 1);
      const go = Number(x.go) > 0 ? Number(x.go) : Infinity, b = at.get(x.rs);
      if (!b || go < b.go || (go === b.go && u < b.u)) at.set(x.rs, { go, u });
    }
  }
  if (n.size) {
    let best = null;
    for (const [rs, k] of n) {
      if (!best) { best = rs; continue; }
      const kb = n.get(best), a = at.get(rs), b = at.get(best);
      if (k > kb || (k === kb && (rs === want || (best !== want && (a.go < b.go || (a.go === b.go && a.u < b.u)))))) best = rs;
    }
    return best;
  }
  if (any) return 'endless';
  const rs = first === null ? null : runs[first].rs;
  return rs != null && ruleSet(rs) ? rs : !named && g0 < COMEBACK_AT ? 'endless' : want;
}
/** a SOLO run's node: the seed = logic.js#seedOf(code, matchId, its own GO) — picked AFTER GO */
export const judgeSolo = ({ code, matchId, node, mirror = false } = {}) => (node && Number(node.go) > 0
  ? judgeNode({ seed: seedOf(String(code), String(matchId), Number(node.go)), mode: 'solo', node, mirror }) : { ok: false, why: 'no go' });
