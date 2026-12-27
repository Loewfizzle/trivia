// SIDEWAYS — THE DAILY's PURE HALF (THE SIDEWAYS DAILY A — docs/sideways.md "THE DAILY"; the owner: docs/games/plan.md "THE SIDEWAYS DAILY").
// The phone (daily-run.js), the server (api/_lib/sideways-daily.js + sideways-tries.js) and the unit tests run THIS file. THREE TRIES a day on
// the day's SEALED seed (the server's — never computable from the date), the CURRENT rule set (v12 — no daily-only mechanics). Each try is
// ONE PROOF NODE (SIDEWAYS' own: a solo run's node, its holds + their way back) — THE HELD TRY in LEGS, FREEFALL's method on SIDEWAYS' clock:
//   THE NODE (dly/sideways/{day}/w/{uid}/{try} — the phone appends its chunks, database.rules.json): { go (the SERVER's — tick 0 = go +
//     START_LEAD_MS), rs, p (the pid), z (the last moment a chunk may land), h/{k} (each leg's way back — the SERVER's stamp, written by START),
//     c/{k} { s: THE PACKED LOG (proof.js — '.' '-' '+' '!'), at: the SERVER's time }, e? (the phone's own end), x? (the SERVER closed it) }
//   A LEG = the run from tick 0 (leg 0) or from a hold's way back (leg k = stamp k + RESUME_LEAD_MS, AT the hold's tick: EXACT RESUME — the
//   time away + the 3 · 2 · 1 are not run time). A HOLD counts only when its chunk ('!' — sent the moment the page hides) landed inside THE PAUSE
//   GAP (proof.js#CLOCK.grant — the shared clock kit); else the try is CUT there. The record's go + stamps are the TRUTH: never the node's own.
//   THE JUDGE = proof.js#judgeNode (the SAME v12 replay a solo run gets — the THUMB, the speed check, the end-burst) on the sealed seed.
// THE RANKING (the owner): the most CORNERS, then the most PERFECT — ONE number, `better: 'high'` (swScore); a tie after that = posted first.
import { judgeNode, logFromChunks, chunkTimes, isHold, RULES, START_LEAD_MS, RESUME_LEAD_MS, HOLDS_MAX, HOLD_MAX_MS, HOLDS_ANY } from './proof.js';
import { TICK_HZ, CEILING_TICKS } from './tuning.js';
import { featsOf } from './feats.js';

/** the tries a day · the player's pauses a try (the owner: 3) · THE ROOM WINS' free ones · all of them */
export const TRIES = 3, HOLDS = HOLDS_MAX, ROOM_HOLDS = 3, ALL_HOLDS = Math.min(HOLDS_ANY, HOLDS + ROOM_HOLDS);
/** a fresh try's GO = START's server time + this (tick 0 = GO + START_LEAD_MS: a 3 s lead — the phone's 3 · 2 · 1) */
export const GO_LEAD_MS = 2400;
/** a leg's chunks' window past the most play it can hold (THE DROPPED SIGNAL's burst lands after ≤ 75 s of silence) */
export const GRACE_MS = 90_000;
/** `today` closes an open try only once it can't be in play: nothing landed on it for this long (a playing phone sends every 250 ms) */
export const QUIET_MS = 20_000;
/** the proof nodes are pruned past this many days (the tries' results stay in the record) */
export const PROOF_DAYS = 7;
/** a hold is taken back only this long (proof.js#HOLD_MAX_MS, less the clock's 2 s grant + a margin): a longer pause = the try is over */
export const HOLD_BACK_MS = HOLD_MAX_MS - 2500;
/** ONE DAY, ONE RULE SET — for everybody and all three tries, from a FIXED date (never the deploy's hour): the first SIDEWAYS day of v15 (FAIR GEMS).
 *  The server writes it on a try as it opens (sideways-tries.js#openTry); the phone drives the set the try names (daily-run.js → stage.js) */
export const V15_DAY = 'd20261229';
export const rulesOfDay = day => (/^d\d{8}$/.test(String(day)) ? (String(day) >= V15_DAY ? 'v15' : 'v14') : RULES);
const MS = 1000 / TICK_HZ;
const isNum = v => typeof v === 'number' && Number.isFinite(v);

/** THE SCORE: corners × SW_SPAN + PERFECT (a tie on corners → more PERFECT) */
export const SW_SPAN = 10000;
export const swScore = (c, p) => Math.max(0, Math.floor(Number(c) || 0)) * SW_SPAN + Math.max(0, Math.min(SW_SPAN - 1, Math.floor(Number(p) || 0)));
export const swCorners = s => Math.floor(Math.max(0, Number(s) || 0) / SW_SPAN);
export const swPerfects = s => Math.max(0, Math.floor(Number(s) || 0)) % SW_SPAN;
/** a leg's last moment: its tick-0 time (`base`) + the play left to THE CEILING (tick T on) + the grace */
export const zOf = (base, T = 0) => base + Math.ceil(Math.max(0, CEILING_TICKS - T) * MS) + GRACE_MS;

/** a try's ways back, in order (the record's `h` — server-written) → [stamp…] */
export function stampsOf(tr) {
  const h = (tr && tr.h) || {}, out = [];
  for (let i = 0; i < ALL_HOLDS; i++) { const v = h[i]; if (!isNum(v) || !(v > 0)) break; out.push(v); }
  return out;
}
const roomN = tr => { let n = 0; for (const k of Object.keys((tr && tr.r) || {})) if (/^[0-5]$/.test(k) && tr.r[k]) n++; return n; };
/** the holds a try used → { h: the player's, r: the room's } (a RE-STAMP of an empty leg spends one too: eh · rr) */
export function holdsOf(tr) {
  const S = stampsOf(tr).length, r = Math.min(S, roomN(tr));
  return { h: S - r + Math.max(0, Math.floor(Number(tr && tr.eh) || 0)), r: r + Math.max(0, Math.floor(Number(tr && tr.rr) || 0)) };
}
export const holdsLeft = tr => Math.max(0, HOLDS - holdsOf(tr).h);
/** the hold the NEXT way back spends → 'room' (THE ROOM WINS owed one) | 'hold' (one of the 3) | null (none left) */
export function nextHoldKind(tr) {
  const { h, r } = holdsOf(tr);
  if (stampsOf(tr).length >= ALL_HOLDS) return null;
  if (tr && tr.room && r < ROOM_HOLDS) return 'room';
  return h < HOLDS ? 'hold' : null;
}
/** a node's chunks up to the try's window (the rules refuse a chunk past z — the server never reads one either) */
export function keptChunks(c, z) {
  if (!c || typeof c !== 'object' || !isNum(z)) return c;
  const kept = {};
  for (const k of Object.keys(c).map(Number).sort((a, b) => a - b)) { const v = c[k]; if (v && isNum(v.at) && v.at > z) break; kept[k] = v; }
  return kept;
}
/** the node THE JUDGE reads: the RECORD's GO, rule set + ways back (never the node's own), the chunks it took */
export const tryNode = (tr, node) => ({ go: Number(tr && tr.go) || 0, rs: (tr && tr.rs) || RULES, c: keptChunks(node && node.c, tr && tr.z), h: Object.fromEntries(stampsOf(tr).map((v, i) => [i, v])) });

/**
 * THE JUDGE OF A TRY (the server's score — never the phone's word): proof.js#judgeNode on the day's seed, the try's own rule set, its holds
 * (3 + THE ROOM WINS' 3). A refused log = no run (`bad`) — 0 corners. → { r: { c, p, s, k, w, d, g, m, hn, ce, cut?, bad? }, v (the judge's answer) }
 * (SIDEWAYS DAILY B: the holds the judge counted = `hn` — DAILY A wrote them as `h`, the try's OWN STAMPS' key: closeTry's merge overwrote the stamps,
 * so a closed try re-judged (THE RECOUNT · rejudge) lost its ways back · `ce` = the cops escaped — the end card's + the share's stat line)
 */
export function judgeTry({ seed, tr, node }) {
  const v = judgeNode({ seed: String(seed), node: tryNode(tr, node), holds: ALL_HOLDS });
  if (!v.ok) return { r: { c: 0, p: 0, s: 0, k: 0, w: '', d: 0, g: 0, m: 0, hn: 0, ce: 0, bad: String(v.why || 'refused').slice(0, 24) }, v };
  return { r: { c: v.corners, p: v.perfects, s: swScore(v.corners, v.perfects), k: v.outTick, w: v.cause || '', d: v.distance, g: v.stage, m: v.moves, hn: v.holds, ce: v.escapes | 0, ...(featsOf(v) ? { ft: featsOf(v) } : {}), ...(v.cut ? { cut: 1 } : {}) }, v };   // (THE CARDS PASS: `ft` — the try's feats, feats.js)
}

/** U1 — a try whose opening may have been driven starts over at most this often (THE START KEY's own three: api/_lib/start-ask.js#MAX_AGAIN) */
export const FRESH_MAX = 3;
/**
 * MAY THE OPEN TRY GO ON? (START on a try in flight — PURE; the server's db half writes what it says). The log as the server HAS it (every leg
 * read once: a chunk that never landed is gone with the hold — FREEFALL's UNDO GUARD):
 *   · the phone ENDED it (`e`, never the server's `x`) → { end: 'fin' }
 *   · a log that does not read → { end: 'bad' }
 *   · NOTHING of it reached the server (hidden in its first 3 · 2 · 1) → { ok, kind: 'fresh' } — the try starts over at tick 0 (a new GO, nothing
 *     spent). U1: once its tick 0 has passed the server can not tell a lost line from a phone that kept the opening to itself — FRESH_MAX times a
 *     try (`kr`, one count with THE START KEY's), then → { end: 'hold' }
 *   · the log ENDS in a hold the server has no way back for yet → { ok, kind: 'stamp', T } — when it COUNTED (THE PAUSE GAP), the car still on the
 *     road at T, the pause not too long, a hold left
 *   · the last leg EMPTY (hidden in its 3 · 2 · 1: nothing past its hold) → { ok, kind: 'restamp', T } — its way back stamped again (a hold spent —
 *     FREEFALL's "an empty leg goes on at its own start")
 *   · moves past the last way back and no hold after them (hidden, no pause reached the server) → { end: 'hold' }
 *   · the trial judge (the new stamp in) cuts it / refuses it / the car was out → { end: 'hold' | 'cut' | 'bad' | 'over' } · the pause too long → { end: 'long' }
 * → { ok: 1, kind, T, ev: [t × 4 + input], holds: [tick…] (the run so far — the phone ADOPTS it), spend: 'hold' | 'room' | null } | { end }
 */
export function resumeOf({ seed, tr, node, now, again = false }) {
  if (node && isNum(node.e) && !node.x) return { end: 'fin' };
  const stamps = stampsOf(tr), S = stamps.length, c = keptChunks(node && node.c, tr && tr.z), L = logFromChunks(c), times = L ? chunkTimes(c, L) : null;
  if (!L || !times) return { end: 'bad' };
  const log = L.log, last = log.length ? log[log.length - 1] : null;
  let H = 0;
  for (const e of log) if (isHold(e)) H++;
  if (!log.length && !S) return !again && now >= Number(tr.go) + START_LEAD_MS && (Number(tr.kr) || 0) >= FRESH_MAX ? { end: 'hold' } : { ok: 1, kind: 'fresh', T: 0, ev: [], holds: [], spend: null };
  let kind;
  if (last && isHold(last) && H === S + 1) kind = 'stamp';
  else if (last && isHold(last) && H === S && S > 0) kind = 'restamp';
  else return { end: 'hold' };
  const T = last.t, spend = again && kind === 'restamp' ? 'again' : nextHoldKind(tr);   // (`again` — THE START KEY: the way back whose answer was lost, asked again: nothing more is spent)
  if (!spend) return { end: 'hold' };
  // (THE PAUSE's length: the hold's own chunk landed at `at` — the judge cuts a way back more than HOLD_MAX_MS after the pause)
  const holdAt = times.length ? times[times.length - 1].at : 0;
  if (now - holdAt > HOLD_BACK_MS) return { end: 'long' };
  const h2 = kind === 'stamp' ? [...stamps, now] : [...stamps.slice(0, -1), now];
  const v = judgeNode({ seed: String(seed), node: tryNode({ ...tr, h: Object.fromEntries(h2.map((x, i) => [i, x])) }, node), holds: ALL_HOLDS });
  if (!v.ok) return { end: 'bad' };
  if (v.cut) return { end: v.cut.why === 'pause' || v.cut.why === 'hold' ? 'hold' : 'cut' };
  if (!(v.outTick > T)) return { end: 'over' };
  const ev = [], holds = [];
  for (const e of log) { if (isHold(e)) holds.push(e.t); else ev.push(e.t * 4 + e.i); }
  return { ok: 1, kind, T, ev, holds, spend };
}

/** is the open try possibly IN PLAY at `now`? (no end on its node, inside its window, something landed / its leg began within QUIET_MS) */
export function tryLive(tr, node, now) {
  if (!tr || (node && isNum(node.e))) return false;
  if (isNum(tr.z) && now >= tr.z) return false;
  const st = stampsOf(tr);
  let last = Math.max(Number(tr.go) + START_LEAD_MS || 0, st.length ? st[st.length - 1] + RESUME_LEAD_MS : 0);
  for (const x of Object.values((node && node.c) || {})) if (x && isNum(x.at) && x.at > last) last = x.at;
  return now - last < QUIET_MS;
}
/** the server time a leg's tick 0 stands at (the phone's 3 · 2 · 1 counts to it): leg 0 = GO + START_LEAD_MS · leg k = stamp k + RESUME_LEAD_MS */
export const legT0 = (tr, k = stampsOf(tr).length) => (k > 0 ? stampsOf(tr)[k - 1] + RESUME_LEAD_MS : Number(tr && tr.go) + START_LEAD_MS);

// ---- SIDEWAYS DAILY B — THE END CARD's + THE HOW-TO's words (PURE — js/games/sideways/daily-run.js draws them; tests/sideways-daily-b.test.mjs)
const cornersOf = c => `${c} ${c === 1 ? 'CORNER' : 'CORNERS'}`;
/** THE HOW-TO's words (the owner's, Dec 11) */
export const HOWTO = Object.freeze({ head: 'HOLD THE SIDE YOU TURN TO', small: 'LET GO TO STRAIGHTEN UP', ok: 'OK · DRIVE', clock: 'THE TRY STARTS WHEN YOU TAP OK' });
/** ONE STAT LINE (the end card's — the share's own: daily-share.js#statLine; tests/sideways-daily-b.test.mjs keeps them in step): "14 PERFECT · 2 COPS ESCAPED" (a
 *  try the cop caught: its cause line says BUSTED — the stat keeps the PERFECT alone) */
export const statOf = ({ p = 0, ce = 0 } = {}) => { const P = `${Math.max(0, Math.floor(Number(p) || 0))} PERFECT`, E = Math.max(0, Math.floor(Number(ce) || 0)); return E > 0 ? `${P} · ${E} ${E === 1 ? 'COP' : 'COPS'} ESCAPED` : P; };
/** YOUR BEST TODAY's line (PURE): this try against the day's closed tries before it → { text, gold } — a NEW DAILY BEST (the ticket's gold: an
 *  all-time daily best set by this try) · NEW BEST TODAY (it beat an earlier try today) · else YOUR BEST TODAY · n */
export function bestLine({ c = 0, i = 0, tries = [], dayC = null, newDaily = false } = {}) {
  const before = (tries || []).filter(x => !x.open && Number(x.i) < i).map(x => Math.floor(Number(x.c) || 0));
  const prev = before.length ? Math.max(...before) : null, day = dayC != null ? dayC : Math.max(c, prev == null ? 0 : prev);
  if (newDaily && c >= day) return { text: `NEW DAILY BEST · ${cornersOf(c)}`, gold: true };   // (today-logic.js#NEW_BEST — the ticket's gold words)
  if (prev != null && c > prev) return { text: `NEW BEST TODAY · ${cornersOf(c)}`, gold: true };
  return { text: `YOUR BEST TODAY · ${cornersOf(day)}`, gold: false };
}

