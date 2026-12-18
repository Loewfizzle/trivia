// HIGH RISE DAILY A — THE HELD RUN (docs/highrise.md "THE DAILY"; the owner's decisions: docs/games/plan.md "THE HIGH RISE DAILY"). PURE —
// the phone (daily-run.js), the server (api/_lib/highrise-daily.js) and the unit tests run THIS file. ONE SHOT a day; the run is cut into
// LEGS — leg 0 from START, one more for every HOLD (a hidden / refreshed / killed page — the 3 the rules allow, + THE ROOM WINS' free ones):
//   THE RECORD (server-only, dly/highrise/{day}/p/{pid}) l/{i} = { u (the uid that opened it), go (the SERVER's time of the leg's tick 0),
//     z (its last moment), t (the PLAY tick its local tick 0 is: leg 0 = 0 — the base landed; leg i ≥ 1 = its hold's tick: the slab ENTERS
//     there), r? (a free hold — THE ROOM WINS) }
//   THE PROOF NODE (dly/highrise/{day}/w/{uid}/{i} — the phone appends, database.rules.json): { go, z (server-written), c/{k} = { s: the
//     packed taps in the leg's LOCAL ticks (the first gap from local 0), at: the SERVER's timestamp }, e? (closed — the phone's end, or the
//     SERVER's at the next hold: no chunk lands after it) }
// THE LOG = leg 0's taps, then for each later leg: its HOLD { k: 'hold', t, r? } + its taps + t (engine.js#hold — the slab that was swinging
// enters at t, its sweep from tick 0). Every leg passes THE SPEED CHECK on its own clock (proof.js#clockProblem — the same rule as every run).
// THE SECURITY PASS (Dec 17 — THE SERVER REVIEW's D1 + D6; docs/highrise.md "THE HOLD MARK" + "THE WRITE BOUND"): a leg opened at / after MARK_AT
// is HELD only by THE HOLD MARK — the phone LOGS its hide as the leg's LAST entry, and it counts only when it landed within GRANT_MS of the
// hide on the leg's clock (FREEFALL's PAUSE GAP) with the tower still standing there on the SERVER's taps; anything else ENDS the run where
// the server last heard it (a hold / a resume is never an undo — the review's "un-miss"). THE WRITE BOUND: CHUNKS_MAX chunks a run, CHUNK_CHARS
// characters a chunk — the rules (database.rules.json dly/highrise) and the judge (logOf) alike.
import { createRun, tap, hold, isOver, resultOf, stepTo } from './engine.js';
import { judgeRun, isHold, replay, unpackTaps } from './replay.js';
import { clockProblem, CLOCK } from './proof.js';
import { featsOf } from './logic.js';
import { RULE_SETS, RULES_LEGACY, TICK_HZ, TWISTS, ruleSet, twistOf, runTicksMax } from './rules.js';
import { TWIST_DAY, dayTwist } from './logic.js';
import { judgeStars } from './stars.js';

export const MODE = 'daily';
const R = RULE_SETS[RULES_LEGACY], M = R.modes[MODE];   // (the holds: the same 3 + 3 on every row — tests/highrise-endless.test.mjs)
/** ENDLESS (Dec 1) — THE DAY LINE: every try of a day is played on ONE rule set, by its DAY (A RUN KEEPS ITS OWN DAY) — from ENDLESS_DAY (the
 *  first 4 am New York after the ENDLESS deploy) the endless row, every day before it classic. PURE: the phone + the server read the same day. */
export const ENDLESS_DAY = 'd20261203';
/** FUN PASS A — THE DAY LINE (the owner: "the daily's twists start Mon Dec 21, 4 am New York"): from TWIST_DAY every day plays ONE TWIST — THE DAY
 *  picks it (dayTwist: never the same twist two days running) — on its twist's row (THE COMEBACK included: the daily's comeback starts with its
 *  twists — one rule set a day); the days before it keep the endless row to the tick (A RUN KEEPS ITS OWN DAY). */
export { TWIST_DAY, dayTwist };   // (logic.js — light: core/match-report.js reads the day's twist too)
const dayOk = day => typeof day === 'string' && /^d\d{8}$/.test(day);
export const dayRules = day => (!dayOk(day) || day < ENDLESS_DAY ? RULES_LEGACY : day < TWIST_DAY ? 'endless' : TWISTS[dayTwist(day)]);
const rowOf = rs => ruleSet(rs) || R;
/** the most PLAY a run on `rs` can hold (ticks): classic's 5:00 cap — an endless row has none: the longest a run on it can last (THE CEILING) */
const playMax = rs => { const X = rowOf(rs), c = X.modes[MODE].capTicks; return c != null ? c : runTicksMax(X); };
/** the player's holds a run (the owner: 3) · THE ROOM WINS' free ones · the legs a run can have */
export const HOLDS = M.holds, ROOM_HOLDS = M.roomHolds, LEGS_MAX = 1 + HOLDS + ROOM_HOLDS;
/** a leg's GO = the START's server time + this: the 3 · 2 · 1 (not run time — a hold's slab enters at its GO) */
export const LEAD_MS = 3000;
/** a leg's chunks' window past the most play it can hold (THE DROPPED SIGNAL's burst lands after a silence of ≤ 75 s — proof.js#CLOCK.drop) */
export const GRACE_MS = 90_000;
/** a run with no hold left is closed by `today` / THE DAY'S CLOSE once nothing has landed for this long (a playing phone sends every tap
 *  at once, and one floor is never longer than ~5 s: the beat + the fuse's two sweeps) */
export const QUIET_MS = 20_000;
/** the proof nodes are pruned past this many days (the run's result stays in the record) */
export const PROOF_DAYS = 7;
const ms = ticks => Math.ceil(ticks * 1000 / TICK_HZ);

/** THE HOLD MARK (THE SECURITY PASS — D1): ONE token, the hide's LOCAL tick + HOLD_MARK, base 36 — '1' + five characters (a tap's gap is never
 *  past two: a floor is at most the beat + the fuse's two sweeps, 292 ticks). It rides the leg's chunks like a tap (the rules as published take
 *  it — no re-publish needed for a hold to count), always the leg's LAST entry. */
export const HOLD_MARK = 36 ** 5;
export const markToken = t => (HOLD_MARK + Math.max(0, Math.floor(Number(t) || 0))).toString(36);
const isMarkToken = x => x.length === 6 && x.charCodeAt(0) === 49 && /^1[0-9a-z]{5}$/.test(x);
/** THE PAUSE GAP (FREEFALL's — the owner, Nov 26 + Dec 17): the mark counts only when it ARRIVED within this of the hide on its leg's clock */
export const GRANT_MS = 2000;
/** THE FRESH-EYES REVIEW (#2): a phone whose idea of the server's clock LAGS (its taps pass THE SPEED CHECK up to 8 s behind) stamps its mark
 *  just as late — the gap is measured from the leg's OWN lag (the median of its tap chunks' stamp − their last tap's moment, ≥ LAG_MIN_CHUNKS
 *  chunks), at most LAG_MAX_MS: "the mark came no later than its taps did, + 2 s". A thumb never gains by it (the pipe sends a withheld tap
 *  before any mark); the fuse still bounds the hide's tick */
export const LAG_MAX_MS = 4000, LAG_MIN_CHUNKS = 3;
export function legLag(L, R) {
  const T = (R && R.times) || [];
  if (T.length < LAG_MIN_CHUNKS) return 0;
  const v = T.map(k => k.at - (L.go + k.t1 * 1000 / TICK_HZ)).sort((a, b) => a - b), m = v[Math.floor(v.length / 2)];
  return Math.max(0, Math.min(LAG_MAX_MS, m));
}
/** … the phone's own margin: it calls its hold GRANTED only when the mark was stamped this soon (a network's beat under the judge's) */
export const GRANT_PHONE_MS = 1500;
/** a mark at tick 0 (a hide in the 3 · 2 · 1 — nothing played) may arrive before the GO: from the leg's opening (its START) on */
const EARLY_MS = LEAD_MS + 1000;
/** THE CUTOVER (THE SECURITY PASS): a leg whose GO is at / after this is held ONLY by its mark (+ THE WRITE BOUND); a leg opened before it is read
 *  as it always was — a stored run replays the same. Fri Dec 18 2026, 4 am New York (the first day line after the pass's deploy) */
export const MARK_AT = Date.UTC(2026, 11, 18, 9);
/** THE WRITE BOUND (D6 — measured: one chunk a tap at most (the writer never splits a tap), a run's taps ≤ its floors + 1 ≤ THE CEILING's 1,500 +
 *  1, + ≤ 6 marks → 1,507 at the worst; a tap is ≤ 3 characters with its '.': 40 taps a chunk at most, ~5× a burst's): the run's chunks over
 *  all its legs ≤ CHUNKS_MAX (a leg's keys 0 … CHUNKS_MAX − 1 in the rules), each ≤ CHUNK_CHARS characters */
export const CHUNKS_MAX = 2000, CHUNK_CHARS = 120;
const capped = go => Number(go) >= MARK_AT;
/** a leg's last moment: its GO + the play left to the cap (ENDLESS: to the longest a run can last) + the grace */
export const legEnd = (go, t, rs = RULES_LEGACY) => go + ms(Math.max(0, playMax(rs) - t)) + GRACE_MS;

const isNum = v => typeof v === 'number' && Number.isFinite(v);
/** the record's legs in order → [{ i, u, go, z, t, r? }] (a malformed one dropped — a hole ends the list) */
export function legsOf(rec) {
  const L = (rec && rec.l) || {}, out = [];
  for (let i = 0; i < LEGS_MAX; i++) {
    const x = L[i];
    if (!x || typeof x !== 'object' || !isNum(x.go) || !isNum(x.z) || !Number.isSafeInteger(x.t) || x.t < 0) break;
    out.push({ i, u: String(x.u || ''), go: x.go, z: x.z, t: x.t, ...(x.r ? { r: 1 } : {}) });
  }
  return out;
}
/** the holds used: the player's · the room's */
export const holdsOf = rec => { let h = 0, r = 0; for (const x of legsOf(rec).slice(1)) { if (x.r) r++; else h++; } return { h, r }; };
/** the player's holds left */
export const holdsLeft = rec => Math.max(0, HOLDS - holdsOf(rec).h);
/** can the NEXT start open a leg? (a free one owed by THE ROOM WINS, else one of the 3) → 'room' | 'hold' | null */
export function nextHoldKind(rec) {
  const { h, r } = holdsOf(rec), n = legsOf(rec).length;
  if (n >= LEGS_MAX) return null;
  if (rec && rec.room && r < ROOM_HOLDS) return 'room';
  return h < HOLDS ? 'hold' : null;
}
/** a leg node's chunks up to its window (the rules refuse a chunk past z — the server never reads one either); a HOLE stays a hole (the
 *  judge refuses it — an honest writer never leaves one: one burst at a time, a refused chunk sent again) */
function keptChunks(c, z) {
  if (!c || typeof c !== 'object' || !isNum(z)) return c;
  const kept = {};
  for (const k of Object.keys(c).map(Number).sort((a, b) => a - b)) { const v = c[k]; if (v && isNum(v.at) && v.at > z) break; kept[k] = v; }
  return kept;
}
const chunkStr = v => (v && typeof v === 'object' && typeof v.s === 'string' ? v.s : typeof v === 'string' ? v : null);
/** THE WRITE BOUND on a leg's chunks (keys counted, lengths read — nothing unpacked): → 'too many chunks' | 'chunk too long' | '' — `n0` = the
 *  chunks of the run's earlier legs (a run is counted WHOLE) */
export function writeBound(c, n0 = 0) {
  if (!c || typeof c !== 'object') return '';
  let n = n0;
  for (const k in c) {
    if (++n > CHUNKS_MAX || !(Number(k) < CHUNKS_MAX)) return 'too many chunks';
    const x = chunkStr(c[k]);
    if (x != null && x.length > CHUNK_CHARS) return 'chunk too long';
  }
  return '';
}
/**
 * A LEG's CHUNKS READ → { taps (LOCAL ticks), times (the chunks' clock — proof.js#chunkTimes' shape; a chunk holding only the mark is not in it),
 * mark: { t (the hide's LOCAL tick), at (its chunk's stamp), n (the taps before it) } | null } — or null: a hole, a bad / empty chunk, a chunk
 * without its stamp, a mark that is not its chunk's last token, a second mark. Taps AFTER a mark are kept as taps (never an honest phone's: a
 * held page drops nothing) — the mark then is not the leg's last entry and holds nothing.
 */
export function readLeg(c) {
  if (c == null) return { taps: [], times: [], mark: null };
  if (typeof c !== 'object') return null;
  const keys = Object.keys(c).map(Number).sort((a, b) => a - b), taps = [], times = [];
  let t = 0, mark = null;
  for (let i = 0; i < keys.length; i++) {
    const v = c[i], x = chunkStr(v), at = v && typeof v === 'object' ? v.at : null;
    if (keys[i] !== i || !x || !isNum(at)) return null;
    const cut = x.lastIndexOf('.'), last = cut < 0 ? x : x.slice(cut + 1);
    let body = x, m = null;
    if (isMarkToken(last)) { if (mark) return null; m = parseInt(last, 36) - HOLD_MARK; body = cut < 0 ? '' : x.slice(0, cut); }
    const gaps = body ? unpackTaps(body) : [];
    if (!gaps || (!gaps.length && m == null) || gaps.some(g => g >= HOLD_MARK)) return null;
    if (gaps.length) {
      const t0 = t + gaps[0], t1 = t + gaps[gaps.length - 1];
      for (const g of gaps) taps.push(t + g);
      times.push({ at, n: gaps.length, t0, t1 });
      t = t1;
    }
    if (m != null) mark = { t: m, at, n: taps.length };
  }
  return { taps, times, mark };
}
/**
 * THE HOLD MARK's CHECK (PURE — THE SECURITY PASS, D1): may leg L's hold count? → '' (yes) | why not: 'none' (no mark — a killed page, a
 * withheld tap) · 'after' (taps after the mark) · 'early' (the mark before a tap it follows) · 'late' (THE PAUSE GAP: it arrived more than
 * GRANT_MS after the hide on the leg's clock) · 'ahead' (a hide the clock had not reached yet) · 'fuse' (the tower had already fallen there:
 * the SERVER's taps stepped to the hide's tick — a withheld fatal tap's run is over by its fuse) · 'clock' (a stamp running backwards).
 * `before` = the run's events BEFORE this leg; `R` = readLeg's answer; `seed` + `rs` = the day's (no seed: the fuse is not asked).
 */
export function markProblem({ L, R, before = [], seed = null, rs = RULES_LEGACY }) {
  const M = R && R.mark;
  if (!M) return 'none';
  if (M.n !== R.taps.length) return 'after';
  if (M.n && M.t < R.taps[M.n - 1]) return 'early';
  const lastAt = R.times.length ? R.times[R.times.length - 1].at : -Infinity;
  if (M.at < lastAt) return 'clock';
  const wall = L.go + M.t * 1000 / TICK_HZ;
  if (M.at - wall > GRANT_MS + legLag(L, R)) return 'late';
  if (wall - M.at > (M.t === 0 ? EARLY_MS : CLOCK.ahead * 1000 / TICK_HZ)) return 'ahead';
  if (seed != null) {
    const run = standAfter(String(seed), [...before, ...(L.i > 0 ? [{ k: 'hold', t: L.t, ...(L.r ? { r: 1 } : {}) }] : []), ...R.taps.map(k => k + L.t)], rs);
    stepTo(run, L.t + M.t);
    if (isOver(run)) return 'fuse';
  }
  return '';
}

/**
 * THE LOG from the record + the leg nodes (nodes[i] = leg i's proof node) → { events, legs: [{ i, t, taps (play ticks), r? }], cut?, why?, hold? }
 *   why  = the run is REFUSED (a hole, a bad chunk, a leg's clock running backwards / ahead of the real clock, past THE WRITE BOUND): no tower at all
 *   cut  = a leg fell BEHIND the clock with no silence to explain it: the log ends at its last on-time tap (every later leg dropped) —
 *          THE SECURITY PASS: or (why: 'hold') a leg with a next one whose HOLD MARK did not count: the log ends with that leg's taps
 *   hold = THE LAST LEG's mark (a leg from MARK_AT): '' it counts — the next START may go on · else why not (markProblem) — the run ENDS there
 * Each leg's GO + its tick are the RECORD's (server-written) — never the node's. `opts`: { seed, rs } (the fuse's check — the server always
 * hands them in) · markAt (the cutover — tests / the emulators) · from (an earlier answer for the run's first legs: only the rest are read)
 */
export function logOf(rec, nodes, { seed = null, rs = RULES_LEGACY, markAt = MARK_AT, from = null } = {}) {
  const legs = legsOf(rec), events = from ? [...from.events] : [], out = from ? [...from.legs] : [];
  const no = why => ({ events: [], legs: [], why });
  const marked = go => Number(go) >= markAt;
  // (THE WRITE BOUND — a leg from the cutover: every leg's chunks, the run counted WHOLE — before anything is unpacked)
  let nc = from ? from.nc || 0 : 0;
  for (const L of legs) {
    if (from && L.i < from.n) continue;
    const node = nodes && nodes[L.i], c = node && node.c;
    if (!c || !marked(L.go) || (node.go != null && Number(node.go) !== Number(L.go))) continue;   // (another profile's node: 'other leg', below)
    const over = writeBound(c, nc);
    if (over) return no(over);
    nc += Object.keys(c).length;
  }
  let hold;
  for (let n = 0; n < legs.length; n++) {
    const L = legs[n];
    if (from && L.i < from.n) continue;
    const node = nodes && nodes[L.i], next = legs[n + 1];
    // (THE FIX PASS — S5: a node whose GO is not its leg's is ANOTHER run's — another profile on the same phone took the path: refused, never
    //  read as this run's taps — and never an empty log that would let ONE SHOT start again from floor 0)
    if (node && node.go != null && Number(node.go) !== Number(L.go)) return no('other leg');
    const R = readLeg(keptChunks(node && node.c, L.z));
    if (!R) return no('chunks');
    let local = R.taps;
    const p = clockProblem(L.go, R.times);
    if (p && p.why !== 'behind') return no(p.why === 'ahead' ? 'ahead of the clock' : p.why === 'clock' ? 'the chunks\' clock' : p.why);
    if (p) local = local.slice(0, p.taps);
    // (THE SECURITY PASS — THE HOLD MARK: a leg from the cutover is held only by its own mark — asked before this leg's taps join the log)
    const why = !p && marked(L.go) ? markProblem({ L, R, before: events, seed, rs }) : '';
    if (L.i > 0) events.push({ k: 'hold', t: L.t, ...(L.r ? { r: 1 } : {}) });
    const taps = local.map(k => k + L.t);
    for (const t of taps) events.push(t);
    out.push({ i: L.i, t: L.t, taps, ...(L.r ? { r: 1 } : {}) });
    if (p) return { events, legs: out, cut: { leg: L.i, tick: L.t + p.tick } };
    if (next && why) return { events, legs: out, cut: { leg: L.i, why: 'hold', hold: why, tick: L.t + (R.mark ? R.mark.t : local.length ? local[local.length - 1] : 0) } };
    if (!next) hold = why;
  }
  return { events, legs: out, nc, ...(hold !== undefined ? { hold } : {}) };
}

/** the run AS IT STANDS right after its last event (no step past it — what a hold continues from) */
export function standAfter(seed, events, rs = RULES_LEGACY) {
  const run = createRun({ seed, mode: MODE, rules: rs });
  for (const x of events) { if (isOver(run)) break; if (isHold(x) ? !hold(run, x.t, !!x.r) : !tap(run, x)) break; }
  return run;
}
/** HIGH RISE DAILY B — the floors a run stands on after its events (a held run's ticket: "FLOOR 47 · ONE SHOT") */
export const floorsAfter = (seed, events, rs = RULES_LEGACY) => resultOf(standAfter(String(seed), events, rs)).floor;
/** THE NEXT HOLD's tick: the slab that was swinging (the next floor's) enters where its own entry was — no run time lost. null = the run is over */
export function nextHoldTick(seed, events, rs = RULES_LEGACY) {
  const run = standAfter(seed, events, rs), T = run.st === 'beat' ? run.s0 : run.t, cap = run.R.modes[MODE].capTicks;
  return isOver(run) || (cap != null && T >= cap) ? null : T;
}

/** THE RANKING (the owner): floors → most perfects → the earlier tick — ONE number, `better: 'high'` (core/daily-best.js#hrScore's layout) */
export const HR_FLOOR = 1e8, HR_PERF = 1e5;
export const hrScore = (floor, perfects, tick) => Math.max(0, Math.floor(floor)) * HR_FLOOR + Math.max(0, Math.min(999, Math.floor(perfects))) * HR_PERF + (HR_PERF - 1 - Math.max(0, Math.min(HR_PERF - 1, Math.floor(tick))));
export const hrFloors = score => Math.floor(Math.max(0, Number(score) || 0) / HR_FLOOR);
export const hrPerfects = score => Math.floor((Math.max(0, Number(score) || 0) % HR_FLOOR) / HR_PERF);
export const hrTick = score => HR_PERF - 1 - (Math.max(0, Math.floor(Number(score) || 0)) % HR_PERF);

/**
 * THE JUDGE OF A HELD RUN (the server's score — never the phone's word): the log (logOf) replayed by HIGH RISE's own judge (replay.js#judgeRun)
 * on the day's seed, mode 'daily'. A refused log = no tower (`bad`) — 0 floors. → { f, p, k, s, w, h, rh, ms, cut?, bad? } + what `review(v, events)` adds (the SERVER's anti-cheat)
 */
// (FUN PASS B — THREE STARS: `day` = the run's day — from STARS_DAY the judge also works out the day's three goals off the SAME log it replayed:
//  `sr` (bit t = tier t's goal met — never `st`: the record's start stamp) + `sg` (the three ids) — stars.js#judgeStars; the phone's word is never read, a refused log earns none)
/** (THE FRESH-EYES REVIEW: the stars can never fail a run's SCORE — a throw in them = no stars, the floors stand) */
const starsSafe = f => { try { return f(); } catch { return {}; } };
export function judgeHeld({ seed, record, nodes, review = null, rules = RULES_LEGACY, markAt = MARK_AT, day = null, starsFrom = undefined }) {
  const L = logOf(record, nodes, { seed, rs: rules, markAt });
  const bad = why => ({ f: 0, p: 0, k: 0, s: hrScore(0, 0, 0), w: '', h: 0, rh: 0, bad: String(why || 'refused').slice(0, 24) });
  if (L.why) return bad(L.why);
  const v = judgeRun({ seed: String(seed), mode: MODE, taps: L.events, rules });   // (ENDLESS: the DAY's rule set — dayRules)
  if (!v.ok) return bad(v.why);
  // (FUN PASS A: a twisted day's run names its twist — `tw`: never on TALLEST TOWER — core/match-report.js#dailyRun)
  return { f: v.floor, p: v.perfects, k: v.tick, s: hrScore(v.floor, v.perfects, v.tick), w: v.cause || '', h: v.holds || 0, rh: v.rh || 0, ms: v.maxStreak, ...(twistOf(rules) ? { tw: twistOf(rules) } : {}), ...(featsOf(v) ? { ft: featsOf(v) } : {}), ...(L.cut ? { cut: 1 } : {}), ...(day ? starsSafe(() => judgeStars({ seed: String(seed), events: L.events, rules, day, ...(starsFrom ? { from: starsFrom } : {}) })) : {}), ...(review ? review(v, L.events) : {}) };
}

/**
 * THE SHARE CARD's inputs (DAILY B draws the card — SPOILER-FREE: no timing, no seed, no tap): the log replayed once → { f: floors, p: perfects,
 * w: [each floor's slab WIDTH on its slide axis, 0 … 1 of the start], x: [its centre's OFFSET from the tower's start centre, −1 … 1 of the
 * start], pf: [1 = a perfect] } — one entry per floor, floor 1 first.
 */
export function shareOf(seed, events, rs = RULES_LEGACY) {
  const ev = [], run = createRun({ seed: String(seed), mode: MODE, rules: rs });
  for (const x of events) { if (isOver(run)) break; if (isHold(x) ? !hold(run, x.t, !!x.r) : !tap(run, x, ev)) break; }
  const r3 = v => Math.round(v * 1000) / 1000;
  const w = [], xo = [], pf = [];
  let perfect = false;
  for (const e of ev) {
    if (e.e === 'drop') perfect = false;
    else if (e.e === 'perfect') perfect = true;
    else if (e.e === 'land') {
      const xAxis = e.floor % 2 === 0, lo = xAxis ? e.x0 : e.z0, hi = xAxis ? e.x1 : e.z1;
      w.push(r3((hi - lo) / run.R.start)); xo.push(r3((lo + hi) / 2 / run.R.start)); pf.push(perfect ? 1 : 0);
    }
  }
  const res = resultOf(run);
  return { f: res.floor, p: res.perfects, w, x: xo, pf };
}
/** the run's end as the phone's own engine sees it from a log (the phone's resume + its end card's REPLAY = LIVE) */
export const replayHeld = (seed, events, rs = RULES_LEGACY) => replay({ seed: String(seed), mode: MODE, taps: events, rules: rs });

/** a game start's id as a record key (no . # $ / [ ]) */
export const roomKey = k => String(k).replace(/[.#$/[\]]/g, '_').slice(0, 64);
/** HIGH RISE DAILY B — may this game start pay a FREE hold? (PURE — the unit test) → '' (yes) | the refusal: 'no_room_game' (no start id / no
 *  real party — a room one player made alone) · 'room_used' (this start already paid one) · 'room_old' (it started before the open leg's GO) */
export function roomFree(record, P) {
  if (!P || !P.key || !Number.isFinite(Number(P.at)) || (!(P.others >= 1) && !P.soon)) return 'no_room_game';
  if (record && record.rk && record.rk[roomKey(P.key)]) return 'room_used';
  const Ls = legsOf(record), L = Ls.length ? Ls[Ls.length - 1] : null;
  if (L && Number(P.at) < Number(L.go) - 5000) return 'room_old';
  if (P.soon) return 'room_soon';   // (THE HARDENING PASS — D2: a NEW start id within START_GAP_MS of the room's last — the server's start registry)
  return '';
}
