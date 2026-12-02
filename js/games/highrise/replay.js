// HIGH RISE — THE REPLAY + THE JUDGE (S1 — docs/highrise.md "THE JUDGE"): PURE — the SAME code the phone runs (engine.js). The phone
// shows the replay after every run (REPLAY = LIVE: the owner's determinism check on a real iPhone); the server's judge
// (api/_lib/highrise.js) = judgeRun. + THE TAP LOG's packed form.
import { MAX_TAPS, SEED_MAX } from './tuning.js';
import { RULE_SETS, RULES_LEGACY, ruleSet } from './rules.js';
import { createRun, stepTo, tap, hold, isOver, resultOf, modeRow, endBy } from './engine.js';

const CLASSIC = RULE_SETS[RULES_LEGACY];   // (ENDLESS: a log that names NO set = an old run = classic — new runs always name theirs)
/** the rule set a log names: none named = "classic" (a run recorded before runs named theirs); an unknown one = null (THE JUDGE refuses it) */
export const rulesOf = rules => (rules == null ? CLASSIC : ruleSet(rules));

/** a seed = 1 … 64 printable ASCII characters, no space (seedOf makes [0-9a-z]) — nothing a transport could normalise into another seed */
export const seedProblem = seed => (typeof seed !== 'string' || seed.length > SEED_MAX || !/^[!-~]+$/.test(seed) ? 'seed' : null);

/** HIGH RISE DAILY A — a HOLD in a log (THE HELD RUN — engine.js#hold): { k: 'hold', t: the PLAY tick its slab enters at, r?: 1 (THE ROOM
 *  WINS' free one) }. A log of a mode with holds (the daily) = taps (numbers) + holds, in order; every other mode's log is taps only. */
export const isHold = x => x !== null && typeof x === 'object' && x.k === 'hold';
/** the most taps a `mode` run can hold: a tap = a drop = a floor (the finishing floor ends the run · ENDLESS: THE CEILING does) */
export const maxTaps = (mode, R = CLASSIC) => { const M = modeRow(mode, R), top = M && M.finish != null ? M.finish : R.ceiling; return top != null ? Math.min(top, MAX_TAPS) : MAX_TAPS; };

/**
 * THE TAP LOG's BOUNDS (PURE, no replay — cheap: the judge refuses these before it plays a tick): null = fine, else why.
 *   not a list · longer than the mode's floors · a tick that is not a whole number ≥ 0 · ticks not rising · two taps closer than THE
 *   LANDING BEAT (the slab after a drop is not there yet) · a tap before the first slab · a tap at / past the mode's CAP · a gap no honest
 *   run can have (THE FUSE would have dropped the slab long before: "a log longer than any honest run").
 * Every one of them is ALSO what the engine's own tap() refuses — the replay below is the truth; these give the refusal its name.
 */
export function tapsProblem(taps, mode = 'solo', R = CLASSIC) {
  const M = modeRow(mode, R);
  if (!M) return 'mode';
  if (!Array.isArray(taps)) return 'taps';
  if (taps.length > maxTaps(mode, R) + (M.holds || 0) + (M.roomHolds || 0)) return 'too many taps';
  let prev = 0, n = 0, held = 0, rh = 0;   // (the base "landed" at tick 0)
  for (let i = 0; i < taps.length; i++) {
    const t = taps[i];
    // (DAILY A — a HOLD: its slab enters at its tick — never before the natural entry (a beat after the last drop), never at / past the cap,
    //  never past the mode's holds; the next tap is judged as if the last drop had landed a beat before the hold's tick)
    if (isHold(t)) {
      const T = t.t;
      if (typeof T !== 'number' || !Number.isSafeInteger(T) || T < 0) return 'entry';
      if (t.r ? ++rh > (M.roomHolds || 0) : ++held > (M.holds || 0)) return 'too many holds';
      if (T < prev + R.beat) return 'hold too soon';
      if (M.capTicks != null && T >= M.capTicks) return 'past the cap';
      prev = T - R.beat;
      continue;
    }
    if (++n > maxTaps(mode, R)) return 'too many taps';
    if (typeof t !== 'number' || !Number.isSafeInteger(t) || t < 0) return 'entry';
    if (i && t <= prev) return 'ticks not rising';
    if (t - prev < R.beat) return 'in the landing beat';
    if (M.capTicks != null && t >= M.capTicks) return 'past the cap';
    if (t - prev >= R.floorTicksMax) return 'after the fuse';
    prev = t;
  }
  return null;
}

/**
 * replay({ seed, mode, taps, until }) → the run's result + `used` (the taps that dropped a slab) + `bad` (the index of the first tap that
 * did NOT land on a sliding slab, −1 = none) + `why` for it. Without `until` the run is played to its END — after the last tap THE FUSE
 * (or THE CAP) always ends it. `until` (a tick) = the run as it stands then (a run still going — a match scored live).
 */
export function replay({ seed, mode = 'solo', taps = [], until = null, rules = RULES_LEGACY } = {}) {
  if (until != null && !(Number.isSafeInteger(until) && until >= 0)) until = 0;   // (a bad `until` counts nothing — never the whole run)
  const run = createRun({ seed, mode, rules });
  let used = 0, bad = -1, why = '', lastT = 0;
  for (let i = 0; i < taps.length; i++) {
    const t = taps[i];
    // (DAILY A — a HOLD: applied to the run AS IT STANDS after the event before it — never stepped to its tick first: nothing happened in the gap)
    if (isHold(t)) {
      if (until != null && t.t > until) break;
      if (hold(run, t.t, !!t.r)) { lastT = t.t; continue; }
      bad = i; why = isOver(run) ? 'past the end' : 'hold';
      break;
    }
    if (until != null && t > until) break;
    const over = isOver(run);
    if (!over && tap(run, t)) { used++; lastT = t; continue; }
    bad = i;
    why = over || isOver(run) ? 'past the end' : run.st === 'beat' || t < run.s0 ? 'in the landing beat' : 'no slab';
    break;
  }
  if (bad < 0) stepTo(run, until != null ? until : endBy(run, lastT));
  return { ...resultOf(run), used, bad, why, ...(run.holds || run.rh ? { holds: run.holds, rh: run.rh } : {}) };
}

/**
 * THE JUDGE (PURE): ONE run from its seed + mode + tap log → { ok: true, floor, tick, end, cause, made, perfects, maxStreak, taps, feats }
 * | { ok: false, why }. The floor is the judge's own — a phone's claimed height is never read.
 * `mode` is REQUIRED (a missing one is never quietly judged as solo — no finish, no cap).
 * REFUSED: a malformed seed · an unknown mode · a log that breaks its bounds (tapsProblem) · a tap that does not land on a sliding slab
 * (in a landing beat · after the run ended).
 */
export function judgeRun({ seed, mode, taps, rules } = {}) {
  // (S4B — THE RULE SET: the log is replayed on the set it NAMES — none named = "classic"; one this judge does not know is REFUSED)
  const R = rulesOf(rules);
  if (!R) return { ok: false, why: 'rules' };
  if (!modeRow(mode, R)) return { ok: false, why: 'mode' };
  if (seedProblem(seed)) return { ok: false, why: 'seed' };
  const bad = tapsProblem(taps, mode, R);
  if (bad) return { ok: false, why: bad };
  const r = replay({ seed, mode, taps, rules: R.id });
  if (r.bad >= 0) return { ok: false, why: r.why };
  if (!r.over) return { ok: false, why: 'never ended' };   // (can not happen: the fuse ends every run — kept as the judge's own floor)
  return { ok: true, rules: R.id, floor: r.floor, tick: r.tick, end: r.end, cause: r.cause, made: r.made, perfects: r.perfects, maxStreak: r.maxStreak, taps: r.taps, feats: r.feats, ...(r.holds || r.rh ? { holds: r.holds, rh: r.rh } : {}) };
}

// ---- THE PACKED LOG (S2's run node): each tap = the ticks since the tap before it (the first: since tick 0), base 36, '.' between — "1c.1k.2a"
export function packTaps(taps) {
  let s = '', p = 0;
  for (let i = 0; i < taps.length; i++) { s += (i ? '.' : '') + (taps[i] - p).toString(36); p = taps[i]; }
  return s;
}
/** → the tap log, or null (a bad string); '' = an empty log */
export function unpackTaps(str) {
  if (typeof str !== 'string' || str.length > 7 * MAX_TAPS) return null;   // (longer than any log packs to: refused before it is read)
  if (!str) return [];
  if (!/^(?:0|[1-9a-z][0-9a-z]{0,5})(?:\.(?:0|[1-9a-z][0-9a-z]{0,5}))*$/.test(str)) return null;   // (canonical: packTaps(unpackTaps(s)) === s)
  const out = [];
  let t = 0;
  for (const part of str.split('.')) { t += parseInt(part, 36); out.push(t); }
  return out;
}
