// SIDEWAYS — THE PROOF (P4A — docs/sideways.md "THE PROOF"; FREEFALL's proof.js is the pattern, THE PROOF TREE's node). PURE: the phone's
// writer half (the run's events → the node's chunks) + the judge's half (a node → the server's own replay), the same file on both.
// THE NODE: rooms/{CODE}/sw/{matchId}/{uid} = go (the SERVER's time of the tap) · rs (the rule set — LOG V4) · c/{i} { s: the packed
// events, at: the SERVER's time } · h/{0..2} (a HOLD's way back, stamped) · e { c: corners, t: the out tick, w } (the phone's claim —
// NEVER READ by the judge). THE PACKED LOG: ONE character a marker + the ticks since the event before in base 36 —
//   '.' let go · '-' held, the LEFT half · '+' held, the RIGHT half · '!' A HOLD (the page hidden: the run stood at that tick)
// — the database rules' alphabet `[.+!0-9a-z-]`, a chunk ≤ 400 characters, cut BETWEEN two events.
import { replay, ST_RUN, ST_OUT } from './engine.js';
import { TICK_HZ, MAX_LOG, LOG_V, IN_NONE, IN_LEFT, IN_RIGHT, CEILING_TICKS, RULE_SETS, MATCH_CAP_TICKS } from './tuning.js';
import { seedOf, causeOf } from './logic.js';
import { overChunkCeiling } from '../../core/proof.js';
import { makeClock } from '../kit/proof-clock.js';

/** the rule set a run is played on (the node's `rs`; none = this one): LOG V9 (FIX A — THE CURVE KEEPS CLIMBING). A node naming 'v8' (P6B's)
 *  · 'v7' (P6's) · 'v6' (P4C's) · 'v5' (P4B's) · 'v4' (P4A's) is judged by ITS OWN table (tuning.js#RULE_SETS); any other name is refused
 *  ('rules'). Only a run on a RANKED set ranks (P6 — THE FRESH BOARD `lines.js#BOARD`; P6B: v8 + v7 ranked together; FIX A: v9 ALONE — the
 *  board is NOT reset, its rows stay) */
export const RULES = `v${LOG_V}`;
/** the rule sets whose runs RANK on `sideways-v7` (P6B: v8 + v7 · FIX A: v9 only — a phone can't name an older, easier road to rank); any
 *  other set is paid, never ranked (api/_lib/sideways.js#serverRow's `old`) */
export const RANKED = Object.freeze(['v14']);   // (THE OLD BOARD BACK — Dec 18: v14 ALONE ranks NEW runs, on `sideways-v13` again (v13's rows stay ranked as they were; a NEW v13 node is judged by its own, paid, never ranked — as v13 treated v12))   // (v14's line: v14 ALONE ranks, on ONE FRESH BOARD `sideways-v14`)   // (v13 — GOLD GEMS + SMART TRAFFIC: v13 ALONE ranks, on ONE FRESH BOARD (lines.js#BOARD `sideways-v13`) — a v12 / v11 … node is judged by its own table, paid, never ranked)
// (THE LATE GAME's line:)   // (THE LATE GAME: v12 ALONE ranks, on ONE FRESH BOARD (lines.js#BOARD `sideways-v12`) — a v11 / v10 … node is judged by its own table, paid, never ranked)
// (7B's line:)   // (7B — THE COP CHASE: v11 ALONE ranks, on ONE FRESH BOARD (lines.js#BOARD `sideways-v11`) — a v10 / v9 … node is judged by its own table, paid, never ranked)
// (7A's line:)   // (7A — JUMPS: v10 ALONE ranks — a v9 node is judged by its own table, paid, never ranked; the board is NOT reset: 7B ends with ONE fresh board)
// (FIX A's line:)   // (FIX A — the review's S10, the owner Dec 9: ONLY v9 ranks — a node naming v8 / v7 is judged by its own table, paid, never ranked; the board's rows stay)
export const RULES_OK = rs => typeof rs === 'string' && Object.prototype.hasOwnProperty.call(RULE_SETS, rs);
/** P4B — THE FRESH-EYES REVIEW (HIGH): the rule sets a MATCH may be played on — an allow-list. A first GO naming another set can never make
 *  the match's (else one player picks an easier set and every honest phone's node is refused 'rules'). P4C: v6 ONLY — v5 has no traffic
 *  (an easier road: never a match's); a phone still on P4B's deploy in a v6 match is refused 'rules' (it drives, it is not ranked).
 *  P6: v7 ONLY (the fresh board's rule set — v6 is P4C's road: a phone still on the old deploy is refused 'rules' in a v7 match).
 *  P6B: v8 ONLY (every phone of a match on THE SEE LINE — a phone still on P6's deploy is refused 'rules' in a v8 match) */
export const MATCH_RULES = Object.freeze(['v14']);   // (v14 ONLY — a phone still on v13's deploy is refused 'rules' in a v14 match)   // (v13 ONLY — a phone still on THE LATE GAME's deploy is refused 'rules' in a v13 match)
// (THE LATE GAME's line:)   // (THE LATE GAME: v12 ONLY — a phone still on 7B's deploy is refused 'rules' in a v12 match)
// (7B's line:)   // (7B: v11 ONLY — a phone still on 7A's deploy is refused 'rules' in a v11 match)
// (7A's line:)   // (7A: v10 ONLY — a phone still on FIX B's deploy is refused 'rules' in a v10 match)
// (FIX A's line:)   // (FIX A: v9 ONLY — a phone still on P6B's deploy is refused 'rules' in a v9 match)
export const MATCH_RULES_OK = rs => MATCH_RULES.includes(rs);
/** FREEFALL FIX C — S4 A MATCH's END-BURST: a run that ENDS inside a dropped-signal burst counts that burst only when its silence was this
 *  short at most (else it is CUT where the silence began — slow motion at the end of a match is never taken whole) */
export const END_BURST_MS = 20 * 1000;
/** FIX A — S9: a SOLO run's end-burst bound (it had none: the last 10 s landing 73 s after the end were taken whole) — a solo run that ENDS
 *  inside a silence longer than this is CUT where the silence began (+ the usual 8 s behind); a hold (the page hidden) is not a silence */
export const SOLO_END_BURST_MS = 30 * 1000;
/** the most chunks a second the writer sends (250 ms flushes + an end) */
export const CHUNKS_PER_SEC = 7;
/** tick 0 = the GO's server time + this: the tap writes GO, the answer is back, the run's own road is laid behind THE DIP */
export const START_LEAD_MS = 600;
/** a GO whose answer comes back later than this after its own server time starts no proven run: the run plays UNPROVEN (its own seed) */
export const START_LATE_MS = 2500;
/** a HOLD's way back: the run goes on this long after its stamp (stage.js — 3 · 2 · 1, COUNT_MS each) */
export const RESUME_LEAD_MS = 2400;
/** THE HOLDS a solo run may take (the page hidden: PAUSED · 3 · 2 · 1) */
export const HOLDS_MAX = 3;
/** THE SIDEWAYS DAILY A: the most holds ANY run's log may carry — a daily try's 3 + THE ROOM WINS' 3 free ones (js/games/sideways/daily.js) */
export const HOLDS_ANY = 6;
/** a hold stamped more than this after it has no way back (FREEFALL FIX C — S5): the run is cut there */
export const HOLD_MAX_MS = 10 * 60 * 1000;
// THE CLOCK (FREEFALL's + JAYWALK's + HIGH RISE's numbers): 2 s ahead · 8 s behind · the pause gap 2 s · a dropped signal 75 s, caught up in 15
/** THE HOLD + THE CAP (D6 — the server review; docs/sideways.md "THE CAP"): a proof node — a room's / a solo run's `rooms/{CODE}/sw/…` and a daily
 *  try's `dly/sideways/…` — holds at most `chunks` chunks (keys 0 … 7499) of at most `chunkMax` characters (was 10,000 × 400 ≈ 4 MB a node →
 *  ≤ 1.5 MB). THE BIGGEST HONEST RUN: THE CEILING (30:00) ends every run — the longest ace drove 842 – 902 corners there, ~4,400 chunks (5.3 – 6 a
 *  corner, ≤ 9 characters each: one per 250 ms flush with new events); the writer's own most is one a flush = 7,200 in 30:00 + a chunk a pause.
 *  The writers split at chunkMax (a backlog after a dropped signal); the judge (writeBound) + database.rules.json refuse past either. */
export const CLOCK = Object.freeze({ ahead: 2 * TICK_HZ, behind: 8 * TICK_HZ, grant: 2 * TICK_HZ, drop: 75 * 1000, catchUp: 15 * 1000, jitter: 6, flushMs: 250, chunkMax: 200, chunks: 7500 });
const MS = 1000 / TICK_HZ;
export const clockProblem = makeClock({ MS, START_LEAD_MS, RESUME_LEAD_MS, CLOCK, HOLD_MAX_MS });
/**
 * A THUMB's SPEED (the judge's input rule): no window of THUMB.ticks ticks holds more than THUMB.max input changes — 20 a second is ten
 * presses + lifts a second, held up for a whole second: past a real thumb (the sims' every skill + THE ACE stay far under it:
 * tests/sideways-proof.test.mjs). FIX A (S8): a v9 phone's own ENGINE never takes more (tuning.js#TUNE.thumb = THUMB.max) — a v9 log that
 * breaks it is FORGED: refused ('thumb'); an older set's log (no cap on its phone) is CUT at the change that broke it, never voided.
 */
export const THUMB = Object.freeze({ ticks: TICK_HZ, max: 20 });

const MARK = ['.', '', '-', '+'];   // (the input → its marker; 1 is no input)
const isHold = e => e.k === 'hold';
export { isHold };

// ---- the writer's half (the stage's run: R.log = tick * 4 + the input, the stage's hold ticks)

/** how many of the run's events are FINAL now: every one (an input change is written once, at its tick, and never moves) + the holds */
export const finalCount = (R, holds) => R.n + holds.length;
/** the run's events [a, b) — in the log's order (an input at a hold's tick comes BEFORE it) — as ONE chunk's text */
export function packRange(R, holds, a, b) {
  const n = R.n, H = holds.length;
  let s = '', pt = 0, i = 0, k = 0, idx = 0;
  while (idx < b && (i < n || k < H)) {
    const ti = i < n ? R.log[i] >> 2 : 0, hold = k < H && (i >= n || holds[k] < ti), t = hold ? holds[k] : ti;
    if (idx >= a) s += (hold ? '!' : MARK[R.log[i] & 3]) + (t - pt).toString(36);
    pt = t;
    if (hold) k++; else i++;
    idx++;
  }
  return s;
}
/** a whole run as the packed log (the tests, the lab) */
export const packLog = (log, holds = []) => packRange({ n: log.length, log }, holds, 0, log.length + holds.length);

// ---- the judge's half

/**
 * a packed text → [{ t, i } (an input from tick t on) | { k: 'hold', t }], or null: anything that is not CANONICAL (a marker, then base-36
 * digits with no leading zero, the ticks never running back, an input that changes nothing, more events than a log can hold)
 */
export function unpackLog(text) {
  if (typeof text !== 'string') return null;
  if (!text) return [];
  const out = [];
  let t = 0, was = IN_NONE, i = 0;
  while (i < text.length) {
    const m = text[i++];
    if (m !== '.' && m !== '-' && m !== '+' && m !== '!') return null;
    let j = i;
    while (j < text.length && ((text.charCodeAt(j) >= 48 && text.charCodeAt(j) <= 57) || (text.charCodeAt(j) >= 97 && text.charCodeAt(j) <= 122))) j++;
    const d = text.slice(i, j);
    if (!d || (d.length > 1 && d[0] === '0') || d.length > 6) return null;
    t += parseInt(d, 36); i = j;
    if (t > CEILING_TICKS) return null;
    if (m === '!') out.push({ k: 'hold', t });
    else {
      const inp = m === '.' ? IN_NONE : m === '-' ? IN_LEFT : IN_RIGHT;
      if (inp === was || t < 1) return null;   // (a change that changes nothing — never a real log; tick 0 is the start line)
      was = inp; out.push({ t, i: inp });
    }
    if (out.length > MAX_LOG + HOLDS_ANY) return null;
  }
  return out;
}
const chunkStr = v => (v && typeof v === 'object' && typeof v.s === 'string' ? v.s : null);
const chunkKeys = c => Object.keys(c).map(Number).sort((a, b) => a - b);
/** the events one chunk's text holds (its markers) — 0 = not a chunk (it must BEGIN with a marker and END in a digit) */
function eventsIn(x) {
  if (!x || x.length > CLOCK.chunkMax) return 0;
  const c0 = x.charCodeAt(0), cz = x.charCodeAt(x.length - 1);
  if (c0 !== 46 && c0 !== 43 && c0 !== 45 && c0 !== 33) return 0;
  if (!((cz >= 48 && cz <= 57) || (cz >= 97 && cz <= 122))) return 0;
  let n = 0;
  for (let i = 0; i < x.length; i++) { const c = x.charCodeAt(i); if (c === 46 || c === 43 || c === 45 || c === 33) n++; }
  return n;
}
/** a node's chunks → { log: [events], n: [the events each chunk holds] } | null (a hole, a bad chunk, a text that is not canonical) */
export function logFromChunks(c) {
  if (c == null) return { log: [], n: [] };
  if (typeof c !== 'object') return null;
  const keys = chunkKeys(c), n = [];
  let all = '';
  for (let i = 0; i < keys.length; i++) {
    const x = chunkStr(c[i]), k = keys[i] === i ? eventsIn(x) : 0;
    if (!k) return null;
    n.push(k); all += x;
    if (all.length > 8 * (MAX_LOG + HOLDS_ANY)) return null;
  }
  const log = unpackLog(all);
  if (!log) return null;
  let sum = 0;
  for (const k of n) sum += k;
  return sum === log.length ? { log, n } : null;
}
/** THE HOLD + THE CAP (D6) — a node's chunks past THE CAP? → 'too many chunks' (a key ≥ CLOCK.chunks or more of them) | 'chunk too long' (a
 *  chunk past CLOCK.chunkMax characters) | '' — keys counted, lengths read, nothing unpacked (JAYWALK's jaywalk-tries.js#writeBound) */
export function writeBound(c) {
  if (!c || typeof c !== 'object') return '';
  let n = 0;
  for (const k in c) {
    if (++n > CLOCK.chunks || !(Number(k) < CLOCK.chunks)) return 'too many chunks';
    const s = chunkStr(c[k]);
    if (s != null && s.length > CLOCK.chunkMax) return 'chunk too long';
  }
  return '';
}
/** how many events a node's chunks hold (the writer's read-back) · −1 = broken */
export const eventsOf = c => { const L = logFromChunks(c); return L ? L.log.length : -1; };
/** THE CHUNKS' OWN CLOCK (FREEFALL's): [{ at, n, t0, t1, s0, s1, hn }] or null */
export function chunkTimes(c, L = logFromChunks(c)) {
  if (!L) return null;
  if (c == null) return [];
  const out = [], seg = new Array(L.log.length);
  let h = 0;
  for (let i = 0; i < L.log.length; i++) { seg[i] = h; if (isHold(L.log[i])) h++; }
  let at0 = 0;
  for (let i = 0; i < L.n.length; i++) {
    const v = c[i], at = v && typeof v === 'object' ? v.at : null;
    if (typeof at !== 'number' || !Number.isFinite(at)) return null;
    const a = at0, b = at0 + L.n[i] - 1;
    const ev = new Array(b - a + 1);
    for (let j = a; j <= b; j++) ev[j - a] = L.log[j].t;   // (FIX A — S9: the end-burst's cut by EVENT — kit/proof-clock.js#cutIn)
    out.push({ at, n: L.n[i], t0: L.log[a].t, t1: L.log[b].t, s0: seg[a], s1: seg[b], hn: seg[b] - seg[a] + (isHold(L.log[b]) ? 1 : 0), ev });
    at0 = b + 1;
  }
  return out;
}
/** a node's resume stamps → [h0, h1, …] as far as they go */
export function stampsOf(node, max = HOLDS_MAX) {
  const h = node && node.h, out = [];
  if (h && typeof h === 'object') for (let i = 0; i < max; i++) { const v = h[i]; if (typeof v !== 'number' || !(v > 0)) break; out.push(v); }
  return out;
}
/** FIX A — S8: the index (in the events, holds included) of the FIRST input change that breaks THE THUMB (the THUMB.max+1-th inside THUMB.ticks) · −1 = none */
export function thumbAt(events) {
  const T = [], I = [];
  for (let i = 0; i < events.length; i++) if (!isHold(events[i])) { T.push(events[i].t); I.push(i); }
  for (let b = THUMB.max; b < T.length; b++) if (T[b] - T[b - THUMB.max] < THUMB.ticks) return I[b];
  return -1;
}
/** THE THUMB's SPEED: the most input changes in any window of THUMB.ticks ticks */
export function thumbPeak(events) {
  let best = 0, a = 0;
  const T = [];
  for (const e of events) if (!isHold(e)) T.push(e.t);
  for (let b = 0; b < T.length; b++) { while (T[b] - T[a] >= THUMB.ticks) a++; if (b - a + 1 > best) best = b - a + 1; }
  return best;
}

/**
 * THE JUDGE OF ONE NODE (PURE — the host's podium AND the server's count): { seed, node, mirror } →
 *   { ok: true, corners, perfects, distance, stage, outTick, tick, hash, cause, escapes (SIDEWAYS DAILY B — the cops escaped), holds, moves, thumb, cut? } | { ok: false, why }
 * THE SERVER'S OWN REPLAY with THE SAME ENGINE the phone ran — the phone's `e` (its claim) is never read. Refused: no GO · a rule set
 * that is not this one ('rules') · more chunks than its clock allows · a hole / a bad chunk / a text that is not canonical ('chunks') · a
 * chunk's clock running back · a log AHEAD of the real clock · more holds than a solo run has · THE THUMB's SPEED ('thumb') · everything
 * engine.js#replay refuses (an event after the out: 'after' — a log that is not a rising list of real changes). A log BEHIND the clock with
 * no silence to explain it — or past a hold with no way back — is CUT: judged up to its last on-time event, the last input then held (the
 * car drives on with it until the road ends the run). `mirror` = the HOST's own live mirror (a chunk in flight carries the phone's estimate).
 */
export function judgeNode({ seed, node, mirror = false, mode = 'solo', rules = null, holds = HOLDS_MAX } = {}) {   // (THE SIDEWAYS DAILY A: `holds` — a daily try's 3 + THE ROOM WINS' 3)
  if (!node || typeof node !== 'object' || !(Number(node.go) > 0)) return { ok: false, why: 'no go' };
  // (P4B — THE RULE SETS: the node's own `rs` (none = this deploy's), judged by ITS table; a MATCH's nodes must all name the match's)
  const rs = node.rs == null ? RULES : node.rs, match = mode === 'match';
  if (!RULES_OK(rs) || (rules != null && rs !== rules)) return { ok: false, why: 'rules' };
  if (overChunkCeiling(node, CHUNKS_PER_SEC)) return { ok: false, why: 'too many chunks' };
  { const over = writeBound(node.c); if (over) return { ok: false, why: over }; }   // (THE HOLD + THE CAP — D6: past THE CAP before anything is joined)
  const L = logFromChunks(node.c), times = chunkTimes(node.c, L);
  if (!L || !times) return { ok: false, why: 'chunks' };
  const go = Number(node.go);
  if (mirror) { let last = go; for (const k of times) { if (k.at < last) k.at = last; last = k.at; } }
  let log = L.log;
  const holdTicks = [];
  for (const e of log) if (isHold(e)) holdTicks.push(e.t);
  if (holdTicks.length > (match ? 0 : Math.min(HOLDS_ANY, holds))) return { ok: false, why: 'too many holds' };   // (P4B: a MATCH never holds — a hidden phone's run goes on)
  // (FIX A — S8: a v9 phone's ENGINE caps the thumb (tuning.js#TUNE.thumb) — a log past it is FORGED: refused. An older set's phone had no cap:
  //  its log is CUT at the change that broke THE THUMB (judged up to it, the last input held) — never the whole run voided for one busy second)
  let thumbCut = -1;
  if (thumbPeak(log) > THUMB.max) { if (RULE_SETS[rs].thumb > 0) return { ok: false, why: 'thumb' }; thumbCut = thumbAt(log); }
  const c = clockProblem(go, times, holdTicks, stampsOf(node, Math.min(HOLDS_ANY, holds)), match ? END_BURST_MS : SOLO_END_BURST_MS);
  let cut = null;
  if (c && c.why !== 'behind' && c.why !== 'hold' && c.why !== 'pause') return { ok: false, why: c.why === 'ahead' ? 'ahead of the clock' : c.why === 'clock' ? 'the chunks\' clock' : c.why };
  if (c && (c.why === 'behind' || c.why === 'pause')) { cut = { why: c.why, tick: c.tick }; log = log.slice(0, c.events); }
  if (c && c.why === 'hold') {
    let n = 0, h = 0;
    for (; n < log.length; n++) if (isHold(log[n]) && ++h === c.seg) { n++; break; }
    cut = { why: 'hold', tick: c.tick }; log = log.slice(0, n);
  }
  if (thumbCut >= 0 && thumbCut < log.length) { cut = cut && cut.tick <= log[thumbCut].t ? cut : { why: 'thumb', tick: log[thumbCut].t }; log = log.slice(0, thumbCut); }
  const ev = [];
  for (const e of log) if (!isHold(e)) ev.push(e.t * 4 + e.i);
  // (P4B — THE MATCH: played to THE CAP at the most (4:00) — a car still on the road there is 'cap'; an event past it = 'after')
  const v = replay(seed, ev, RULE_SETS[rs], undefined, match ? MATCH_CAP_TICKS : 0);
  if (!v.ok) return { ok: false, why: v.why };
  const capped = v.st === ST_RUN, end = capped ? MATCH_CAP_TICKS : v.outTick;
  const r = { ok: true, rules: rs, corners: v.corners, cornerTick: v.cornerTick, perfects: v.perfects, distance: v.distance, stage: v.stage, outTick: v.outTick, end, tick: v.cornerTick, hash: v.hash, cause: v.st === ST_OUT ? causeOf(v.why) : 'cap', streak: v.streak | 0, escapes: v.escapes | 0, gems: v.gems | 0, wrecks: v.wrecks | 0, holds: holdTicks.length, moves: ev.length, thumb: thumbPeak(log), ev };   // (FIX A: `ev` on every run — THE COPYCAT's in a match, THE SIGNATURE's (signature.js) in both)
  return cut ? { ...r, cut } : r;
}
/** P4B — a MATCH's node: judged on THE FIRST GO's seed + clock — tick 0 = `playAt` (match.js#matchStart) for everyone, whatever the node's
 *  own GO says (it only proves the player was there on time: core/proof.js#onTime — the caller's check). NO HOLDS, THE CAP at 4:00, the
 *  match's rule set. The answer carries `ev` (the input events the judge kept — THE COPYCAT compares them) */
export const judgeMatch = ({ seed, node, playAt, mirror = false, rules = null } = {}) => (node && Number(node.go) > 0 && Number(playAt) > 0
  ? judgeNode({ seed, node: { ...node, go: Number(playAt) - START_LEAD_MS }, mirror, mode: 'match', rules }) : { ok: false, why: 'no go' });
/** a SOLO run's node: the seed = logic.js#seedOf(code, matchId, its own GO) — picked AFTER the tap; tick 0 = that GO + START_LEAD_MS */
export const judgeSolo = ({ code, matchId, node, mirror = false } = {}) => (node && Number(node.go) > 0
  ? judgeNode({ seed: seedOf(String(code), String(matchId), Number(node.go)), node, mirror }) : { ok: false, why: 'no go' });
