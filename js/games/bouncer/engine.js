// THE BOUNCER — THE ENGINE (B1 — docs/bouncer.md "THE ENGINE"; B2a-FIX 2: THE SHIFT): FIXED-STEP TICKS (60 a second), ONE INPUT a tick
// (nothing · TURN AWAY · LET IN). PURE + INTEGERS ONLY + CROSS-ENGINE SAFE: no DOM, no clock, no frame time, no fraction in the state, no
// dice but the seed's (tests/bouncer-engine.test.mjs lints tuning.js · night.js · engine.js · bot.js).
//
// THE DOOR (B2a-FIX 2 — the owner: "not enough time to see; the rule changes right when I tap"): the party at the front of THE LINE walks
// up to the rope at a FIXED pace (`walk` ticks — the first `clear` of them the guest before is still on their way out), then STANDS AT THE
// ROPE: only there can it be called. THE SHIFT CLOCK (60 s to start) runs ONLY while a party stands at the rope — a right call adds a
// second (a pair two), a wrong call is a STRIKE and takes five, and stops the game for THE MISS (`buzz`: the clock frozen, taps ignored).
// THREE STRIKES or the clock at 0 end the run. A RULE CHANGE IS ITS OWN BEAT (`beat`): it lands only BETWEEN two parties — the line
// empty, nobody at the rope, the clock frozen, taps ignored — then the next party walks up under the new sign. Never mid-guest, never
// under a tap. The first rule of a run gets the same beat (the run's first thing: BANNED TONIGHT's card was the page's, before tick 0).
//
// TWO CLOCKS for the schedule (rule changes · speed tiers · the dark sign) — the SAME schedule, in guest units:
//   MODE_COUNT (the daily): the guests judged so far.   MODE_CLOCK (B4's room): the match clock — one "guest" every `clockPer` ticks; a
//   change that falls due lands at the next party's step (never mid-guest). The line itself is the same in both.
//
// A RUN = (seed, its conf, THE CALLS: guest index · side · tick). `replay(seed, calls, conf)` runs the SAME `step` the live run uses.
//   createRun() · resetRun(R, seed, conf) · tick(R, inp) · replay(seed, calls, conf) · resultOf(R) · tuneOf(over) · packLog / unpackLog
import { TUNE, TIER_AT, TICK_HZ, CEILING_TICKS, MAX_CALLS, LOG_V, IN_NONE, IN_AWAY, IN_LET } from './tuning.js';
import { createNight, resetNight, ensureLine, ensureSched, changeAt, darkAt, verdict, whyOf, AHEAD, LM, F_PAIR, F_BAN_M } from './night.js';

export const MODE_COUNT = 0, MODE_CLOCK = 1;
/** the phases of the door: the intro (ONE tick since THE PACKAGE, PART 1: BANNED TONIGHT's card is the page's, held until GOT HIM —
 * before the run's first tick) · walking up · AT THE ROPE (the only callable one; the shift clock runs) · THE MISS's pause · A RULE
 * CHANGE's beat · the end */
export const PH_INTRO = 0, PH_WALK = 1, PH_WAIT = 2, PH_BUZZ = 3, PH_RULE = 4, PH_OVER = 5;
/** what happened in the last tick (R.ev, a mask): a right call · a wrong call · THE SHIFT CLOCK ran out · the next party steps up · a rule's
 * beat starts (the new rule is R.rule from this tick: shown BIG, the sign dark) · the beat is over (the sign lights) · the end · the first walk */
export const EV_RIGHT = 1, EV_WRONG = 2, EV_TIME = 4, EV_NEXT = 8, EV_BEAT = 16, EV_RULE = 32, EV_OVER = 64, EV_START = 128;
/** why a run ended */
export const END_NONE = 0, END_STRIKES = 1, END_CEILING = 2, END_CLOCK = 3;

const mix = (h, n) => Math.imul(h ^ (n | 0), 0x01000193) >>> 0;

/** the speed tier (1 …, no top) at a point of the schedule — B2a-FIX 2: it raises the POINTS, never the time a guest gets */
export function tierOf(T, g) {
  const last = TIER_AT.length - 1;
  if (g >= TIER_AT[last]) return TIER_AT.length + Math.floor((g - TIER_AT[last]) / T.tierStep);
  let t = 1;
  while (t <= last && g >= TIER_AT[t]) t++;
  return t;
}
/** the walk to the rope (a fixed pace — THE LAB's speed × alone moves it) · its first part, the guest before still leaving */
export const walkOf = T => Math.max(4, Math.floor(T.walk * 100 / T.speedPct));
export const clearOf = T => Math.min(walkOf(T) - 2, Math.floor(T.clear * 100 / T.speedPct));
/** the streak's multiplier (THE CAP: ×4) */
export const multOf = (T, streak) => 1 + (streak >= T.streak2 ? 1 : 0) + (streak >= T.streak3 ? 1 : 0) + (streak >= T.streak4 ? 1 : 0);

export function createRun() {
  return {
    seed: 0, T: TUNE, N: createNight(), mode: MODE_COUNT,
    t: 0, ph: PH_INTRO, phT: 0, i: 0, n: 0, ci: 0, rule: 0, tier: 1, dark: 0, flip: 0,
    walk: 0, wk: 0, clk: 0, at: 0, fresh: 0,
    strikes: 0, score: 0, streak: 0, best: 0, lets: 0, aways: 0, rights: 0, wrongs: 0,
    ev: 0, evSide: 0, evOk: 0, evWhy: 0, evPts: 0, evG: 0, evClk: 0, cause: END_NONE, endTick: -1, hash: 0,
    log: new Int32Array(MAX_CALLS * 3), ln: 0,
  };
}

/**
 * a run's CONF — everything besides the seed that makes it THIS run (a result carries it; B3's judge replays with it):
 *   T (its tuning table) · mode · family / house (THE LAB's FORCE; −1 = the seed's own) · take (another line on the same night)
 */
export function resetRun(R, seed, conf = {}) {
  const T = conf.T || TUNE;
  R.seed = seed >>> 0; R.T = T; R.mode = conf.mode === MODE_CLOCK ? MODE_CLOCK : MODE_COUNT;
  resetNight(R.N, R.seed, T, conf);
  R.t = 0; R.i = T.from; R.n = 0; R.ln = 0;
  ensureLine(R.N, R.i + AHEAD);
  R.ci = changeAt(R.N, R.i, 0); R.rule = R.N.sRule[R.ci]; R.flip = 0; R.tier = tierOf(T, R.i); R.dark = 0;
  R.ph = PH_INTRO; R.phT = T.intro > 0 ? T.intro : 1;   // (THE PACKAGE, PART 1: ONE tick — BANNED TONIGHT's card is the page's, before tick 0)
  R.walk = walkOf(T); R.wk = R.walk; R.clk = T.shift; R.at = 0; R.fresh = 0;
  R.strikes = 0; R.score = 0; R.streak = 0; R.best = 0; R.lets = 0; R.aways = 0; R.rights = 0; R.wrongs = 0;
  R.ev = 0; R.evSide = 0; R.evOk = 0; R.evWhy = 0; R.evPts = 0; R.evG = 0; R.evClk = 0; R.cause = END_NONE; R.endTick = -1;
  R.hash = mix(0x811c9dc5, LOG_V);
  return R;
}

/** where the SCHEDULE is: the guests judged (the daily) · the match clock (B4) */
export const progressOf = R => (R.mode === MODE_CLOCK ? R.T.from + Math.floor(R.t / R.T.clockPer) : R.i);

/** A RULE CHANGE's beat (or the first rule's): the line stands empty, the new rule BIG, the clock frozen */
function beat(R) { R.ph = PH_RULE; R.phT = R.T.beat; R.dark = 0; R.ev |= EV_BEAT; }
/** the next party steps up — or, when a change is due, the line waits empty through its beat first */
function next(R) {
  const N = R.N;
  R.i++;
  ensureLine(N, R.i + AHEAD);
  R.tier = tierOf(R.T, progressOf(R));
  R.ph = PH_WALK; R.wk = R.walk; R.ev |= EV_NEXT;
  // (a change lands only HERE, between two parties: the daily's exactly as its guest steps up; the match clock's at the first step after
  //  it fell due — the latest one that has, if a slow thumb let two fall due)
  const g = progressOf(R);
  ensureSched(N, g + 1);
  if (R.ci + 1 < N.sn && g >= N.sAt[R.ci + 1]) {
    while (R.ci + 1 < N.sn && g >= N.sAt[R.ci + 1]) { R.ci++; ensureSched(N, N.sAt[R.ci] + 1); }
    R.rule = N.sRule[R.ci]; R.flip = N.sFlip[R.ci]; R.fresh = 1;
    beat(R);
  }
}
function over(R, cause) {
  R.ph = PH_OVER; R.cause = cause; R.endTick = R.t; R.ev |= EV_OVER;
}
/** can a tap be a call right now: ONLY a party standing at the rope (B2a-FIX 2 — the clock runs then and only then) */
export const canCall = R => R.ph === PH_WAIT;

/** ONE TICK. `inp` = IN_NONE · IN_AWAY · IN_LET. Returns 1 when the input was a CALL (the caller logs it), else 0. */
export function step(R, inp) {
  if (R.ph === PH_OVER) return 0;
  const T = R.T, N = R.N;
  R.t++; R.ev = 0;
  if (R.t >= CEILING_TICKS) { over(R, END_CEILING); return 0; }
  if (R.ph === PH_INTRO) {
    if (--R.phT <= 0) { R.ev |= EV_START; beat(R); }   // (the first rule gets its own beat too: read it before anyone walks up)
    return 0;
  }
  if (R.ph === PH_RULE) {
    if (--R.phT <= 0) { R.ph = PH_WALK; R.wk = R.walk; R.ev |= EV_RULE | EV_NEXT; }
    return 0;
  }
  if (R.ph === PH_BUZZ) {
    if (--R.phT <= 0) { if (R.strikes >= T.strikes) over(R, END_STRIKES); else if (R.clk <= 0) over(R, END_CLOCK); else next(R); }
    return 0;
  }
  R.dark = darkAt(N, R.ci, progressOf(R));
  if (R.ph === PH_WALK) { if (--R.wk <= 0) { R.ph = PH_WAIT; R.at = R.t; } return 0; }
  // ---- AT THE ROPE
  if (inp !== IN_NONE) {
    // ---- THE CALL
    const want = verdict(N, R.i, R.rule), ok = (inp === IN_LET ? 1 : 0) === want, f = N.gF[R.i & LM];
    R.evSide = inp; R.evOk = ok ? 1 : 0; R.evWhy = whyOf(); R.evG = R.i; R.evPts = 0;
    if (inp === IN_LET) R.lets++; else R.aways++;
    R.n++;
    if (ok) {
      R.streak++; if (R.streak > R.best) R.best = R.streak;
      const unit = T.base * R.tier;
      let pts = unit * multOf(T, R.streak);
      if (f & F_PAIR) pts = Math.floor(pts * T.pairPts / 100);
      if (R.fresh) pts += unit * T.freshX;
      if (f & F_BAN_M) pts += unit * T.banX;
      R.score += pts; R.evPts = pts; R.rights++; R.fresh = 0;
      R.evClk = f & F_PAIR ? T.addPair : T.addRight; R.clk += R.evClk;
      R.ev |= EV_RIGHT;
      R.hash = mix(mix(mix(mix(R.hash, R.t), R.i), inp), R.score);
      next(R);
    } else {
      R.wrongs++; R.strikes++; R.streak = 0; R.fresh = 0;
      R.evClk = -(R.clk < T.lose ? R.clk : T.lose); R.clk += R.evClk;
      R.ev |= EV_WRONG;
      R.hash = mix(mix(mix(mix(R.hash, R.t), R.i), inp), -R.strikes);
      R.ph = PH_BUZZ; R.phT = T.buzz;
    }
    return 1;
  }
  // ---- the shift clock runs (a party stands at the rope, uncalled)
  if (--R.clk <= 0) {
    R.clk = 0; R.evClk = 0;
    verdict(N, R.i, R.rule);
    R.evSide = IN_NONE; R.evOk = 0; R.evWhy = whyOf(); R.evG = R.i; R.evPts = 0;
    R.ev |= EV_TIME;
    R.hash = mix(mix(mix(R.hash, R.t), R.i), 0x71);
    over(R, END_CLOCK);
  }
  return 0;
}

/** one tick of a LIVE run: a call is written to the log (guest index · side · tick), then THE step */
export function tick(R, inp) {
  if (R.ph === PH_OVER) return 0;
  const g = R.i;
  if (inp !== IN_NONE && R.ln >= MAX_CALLS) inp = IN_NONE;
  const took = step(R, inp);
  if (took) { const o = R.ln * 3; R.log[o] = g; R.log[o + 1] = inp; R.log[o + 2] = R.t; R.ln++; }
  return took;
}
export const isOver = R => R.ph === PH_OVER;
/** the log as a plain flat list: g, side, tick, g, side, tick … (what a result carries) */
export const logOf = R => Array.from(R.log.subarray(0, R.ln * 3));
export function resultOf(R) {
  return {
    score: R.score, guests: R.n, lets: R.lets, aways: R.aways, rights: R.rights, wrongs: R.wrongs, best: R.best,
    strikes: R.strikes, tier: R.tier, clock: R.clk, cause: R.cause, endTick: R.endTick,
    hash: mix(mix(mix(mix(mix(R.hash, R.score), R.n), R.strikes), R.endTick), R.clk) >>> 0,
  };
}

/**
 * THE REPLAY: (seed, the calls, the conf) → the run's result, through the SAME step. Refused ({ ok: false, why }):
 *   'log' not a flat list of whole triples · 'long' more than MAX_CALLS · 'order' ticks not rising / past the ceiling ·
 *   'side' not TURN AWAY / LET IN · 'dead' a call at a tick the door takes none (anywhere but AT THE ROPE: the intro, a rule's beat, the walk, a miss, after
 *   the end) · 'guest' a call that names another guest than the one at the front (−1 = unnamed: a packed log) · 'after' calls left over.
 * After the last call the run plays on untouched to its end (the shift clock runs out); `stopAt` = stop at that tick instead (a run still going).
 */
export function replay(seed, calls, conf = {}, R = createRun(), stopAt = 0) {
  if (!Array.isArray(calls) && !(calls instanceof Int32Array)) return { ok: false, why: 'log' };
  if (calls.length % 3 !== 0) return { ok: false, why: 'log' };
  const n = calls.length / 3;
  if (n > MAX_CALLS) return { ok: false, why: 'long' };
  for (let k = 0, last = 0; k < n; k++) {
    const g = calls[k * 3], s = calls[k * 3 + 1], t = calls[k * 3 + 2];
    if (!Number.isInteger(g) || !Number.isInteger(s) || !Number.isInteger(t)) return { ok: false, why: 'log' };
    if (s !== IN_AWAY && s !== IN_LET) return { ok: false, why: 'side' };
    if (t <= last || t >= CEILING_TICKS) return { ok: false, why: 'order' };
    last = t;
  }
  resetRun(R, seed, conf);
  let at = 0;
  while (R.ph !== PH_OVER && (stopAt <= 0 || R.t < stopAt)) {
    if (at < n && calls[at * 3 + 2] === R.t + 1) {
      const g = calls[at * 3];
      if (g >= 0 && g !== R.i) return { ok: false, why: 'guest' };
      if (!tick(R, calls[at * 3 + 1])) return { ok: false, why: 'dead' };
      at++;
    } else tick(R, IN_NONE);
  }
  if (at < n) return { ok: false, why: 'after' };
  return { ok: true, ...resultOf(R) };
}

// ---- THE PACKED LOG (THE REPLAY LINE's): a call = its side's letter (L = TURN AWAY · R = LET IN) + the ticks since the call before, base 36
export function packLog(calls) {
  let s = '', last = 0;
  for (let k = 0; k < calls.length; k += 3) { s += (calls[k + 1] === IN_LET ? 'R' : 'L') + (calls[k + 2] - last).toString(36); last = calls[k + 2]; }
  return s;
}
/** → the flat list (guest −1: unnamed — the replay names it) or null */
export function unpackLog(s) {
  if (typeof s !== 'string' || !/^(?:[LR][0-9a-z]{1,5})*$/.test(s)) return null;
  const out = [];
  let last = 0;
  for (const m of s.matchAll(/([LR])([0-9a-z]+)/g)) { last += parseInt(m[2], 36); out.push(-1, m[1] === 'R' ? IN_LET : IN_AWAY, last); }
  return out;
}

/** THE LAB's A/B: a copy of THE TUNING TABLE with some numbers changed (whole numbers only; anything else keeps the table's) */
export function tuneOf(over = {}) {
  const T = { ...TUNE };
  for (const k of Object.keys(TUNE)) { const v = over[k]; if (Number.isInteger(v) && v >= 0 && v <= 1000000) T[k] = v; }
  return Object.freeze(T);
}
export { TUNE, TICK_HZ, IN_NONE, IN_AWAY, IN_LET };
