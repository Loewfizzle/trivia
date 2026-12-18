// SIDEWAYS — THE GHOST BOTS (P1 — docs/sideways.md "THE SIM"): whole runs before pixels. PURE + INTEGERS ONLY (a bot's run is the same
// in Node, Chromium and WebKit: the cross-engine sweep plays them). A bot only ever answers THE INPUT for the next tick (0 · 2 left ·
// 3 right — TWO THUMBS, the only steering since P3A: it picks the half of the screen itself) — it plays through THE engine's tick.
//   THE ACE     looks ahead: every tick it tries "hold" and "let go" now, then a few simple drivers, a second and a half up the road, and
//               keeps the one that stays furthest from the edge. It proves the road: a corner the ace can't take is an impossible corner.
//   THE SKILLS  the same eyes, a human's hands: a bot decides for `lag` ticks from now (it anticipates, as a player does) and its thumb
//               lands up to ± `noise` ticks off (seeded — two dice: mostly near, sometimes far).
//   createBot(skill, seed) → { held(R) } · playBot(skill, seed, T, maxTicks) → the run's result + log · SKILLS
import { step, copyCar, createCar, createRun, resetRun, tick, resultOf, logOf, ST_RUN, jumpNear, gemNear } from './engine.js';
import { MASK } from './course.js';
import { seedRng, nextRng } from '../lightsout/rng.js';
import { trafficNear } from './traffic.js';
import { DS, FP, DEG, TUNE, IN_NONE, IN_LEFT, IN_RIGHT, TRAFFIC } from './tuning.js';

/** the timing a skill has: decide `lag` ticks ahead, land within ± `noise` ticks (a tick = 16.7 ms), never two flips of the thumb within
 *  `gap` ticks (no human dabs at 15 a second: even the ace holds or lets go for a tenth of a second).
 *  P2B — RE-RANKED TO REAL THUMBS (LIGHTS OUT P7's lesson; docs/sideways.md "THE RETUNE"): the owner's FIRST run lasted 187 s where P2A's
 *  `decent` bot lasted 165 — a real first-timer plays like at least that bot. So every profile moved up a rung, by NAME (the hands are P2A's):
 *    first   a REAL FIRST-TIMER      = P2A's `decent` hands (± 50 ms)
 *    decent  a REAL DECENT PLAYER    = P2A's `sharp` hands (± 17 ms)
 *    great   a GREAT run             = new: quicker than any P2A skill (decides 2 ticks ahead, ± 1 tick)
 *    novice  somebody who has never played a phone game = P2A's `casual` hands (± 83 ms) — a floor, not a target */
export const SKILLS = Object.freeze({
  ace: Object.freeze({ lag: 0, noise: 0, gap: 6 }),
  great: Object.freeze({ lag: 2, noise: 1, gap: 7 }),
  decent: Object.freeze({ lag: 3, noise: 1, gap: 8 }),
  first: Object.freeze({ lag: 5, noise: 3, gap: 9 }),
  novice: Object.freeze({ lag: 8, noise: 5, gap: 10 }),
  /** v12 — THE SHAKE's driver (THE SIM only): a great run's hands that, IN A CHASE, threads the cars it can pass close (a near miss scored by
   *  how close — never by the die's answer: the plan sees the pass, not the wreck) */
  shaker: Object.freeze({ lag: 2, noise: 1, gap: 7, shake: 1 }),
});

/** the simple drivers the look-ahead tries: [how far up the road it aims (ticks of driving), how far off before it presses (A16), how hard it steers back to the middle] */
const DRIVERS = Object.freeze([[8, 3 * DEG, 6], [16, 4 * DEG, 6], [24, 4 * DEG, 8], [32, 5 * DEG, 4]]);
const HORIZON = 90;

/** a simple driver: aim the nose where the road points a little way up, lean back toward the middle (P4C: or toward its LINE — `D[3]`
 *  thirds of the half width from the middle) → THE INPUT it wants */
function simple(K, C, D) {
  const look = Math.floor(D[0] * K.spd / DS), line = D.length > 3 && D[3] !== 0 ? Math.floor(C.pw[K.idx & MASK] * D[3] / (D.length > 4 ? D[4] : 3)) : 0;
  const err = C.ph[(K.idx + look) & MASK] - K.h - (((K.lat - line) * D[2]) >> 4);
  // the thumb picks the side of the error; held: until the error on that side is gone
  if (K.held) return K.side * err > 0 ? K.inp : IN_NONE;
  return err > D[1] ? IN_RIGHT : err < 0 - D[1] ? IN_LEFT : IN_NONE;
}

/** P4C — THE LINE PLAN (the look-ahead while a TRAFFIC car is near; with none the bots drive exactly as they did on v5): every LINE (a
 *  simple driver held to a lane's line — LINES) is tried as the FIRST line, each followed by PLAN_N (THE ACE: PLAN_ACE) chains of seeded lines (a line a
 *  segment of PLAN_SEG … PLAN_SEG + PLAN_VAR ticks) PLAN_T ticks up the road; a first line is as good as its best chain (alive first, then
 *  the furthest from the edge at its worst). The best first line is driven until the next plan. Planned, not guessed: a car in the lane
 *  a corner's slide carries you into needs the turn-in two seconds early (one line held for the whole look missed it) */
const LINES = Object.freeze([[24, 4 * DEG, 8, -2], [24, 4 * DEG, 8, -1], [24, 4 * DEG, 8, 0], [24, 4 * DEG, 8, 1], [24, 4 * DEG, 8, 2], [16, 4 * DEG, 6, 0],
  [12, 4 * DEG, 8, -2], [12, 4 * DEG, 8, 2], [12, 4 * DEG, 10, -1], [12, 4 * DEG, 10, 1]].map(r => Object.freeze(r)));
/** v12 — THE SHAKER's lines in a chase: + the lines BETWEEN the lanes (sixths of the half width — a pass ≈ 1 m off a car's side: a near miss) */
const LINES_SH = Object.freeze([...LINES, ...[-3, -1, 1, 3].map(q => Object.freeze([24, 4 * DEG, 8, q, 6]))]);
/** THE ACE (the never-impossible proof) looks at more chains a line than the human ranks (a rare way through is still a way) */
const PLAN_ACE = 64, PLAN_LITE = 2, PLAN_LITE_EVERY = 12, PLAN_T = 150, PLAN_SEG = 12, PLAN_VAR = 28, PLAN_N = 10, PLAN_EVERY = 6, NEAR_AHEAD = 70 * FP, NEAR_BACK = 8 * FP, NL = LINES.length;
/** v12 — THE ACE (the never-impossible proof's driver) in a chase: the best driver goes for a PERFECT (it pushes the cop back) — a chain's
 *  PERFECTs are worth this much of the edge's 1,000 (a safe line still wins over a risky one) */
const ACE_PF = 250;
/** v13 — GOLD GEMS: a human's hands go for a gem (THE ACE never — it is THE SIGNATURE's measure, and the never-impossible proof drives safe):
 *  a chain that grabs one is worth this much of the edge's 1,000; the plan looks when a gem is within GEM_AHEAD up the road */
const GEM_W = 400, GEM_AHEAD = 60 * FP;
const PS = createCar(), AIR_WANT = 2 * FP, JUMP_AHEAD = 90 * FP, SHAKE_NEAR = Math.floor(TRAFFIC.nearCm * FP / 100);
/** the plan from car K → the index of the LINE to drive now (`dice`: the bot's plan dice — mem.d) */
function plan(K, C, since, gap, mem) {
  const n = mem.n, shake = mem.shake && K.ch === 1, nm0 = K.nm, LS = shake ? LINES_SH : LINES, NLS = LS.length;
  mem.ls = LS;
  let pick = 2, best = -2147483647;
  for (let f = 0; f < NLS; f++) {
    for (let c = 0; c < n; c++) {
      copyCar(PS, K);
      let line = f, left = PLAN_SEG + (c === 0 ? PLAN_T : 0), sn = since, peak = 0, bonus = 0;
      for (let t = 0; t < PLAN_T && PS.st === ST_RUN; t++) {
        if (left <= 0) { mem.d = nextRng(mem.d); line = mem.d % NLS; mem.d = nextRng(mem.d); left = PLAN_SEG + mem.d % (PLAN_VAR + 1); }
        left--;
        // (the thumb exactly as held() moves it: `since` counted at the tick's start, 0 the tick it changed)
        if (t > 0) sn++;
        let h = PS.inp;
        if (sn >= gap) { h = simple(PS, C, LS[line]); if (h !== PS.inp) sn = 0; }
        step(PS, C, h);
        const l = PS.lat < 0 ? -PS.lat : PS.lat, r = Math.floor(l * 1000 / C.pw[PS.idx & MASK]);
        if (r > peak) peak = r;
        // (a car beside you counts like the edge: less than AIR_WANT of side room is as bad as the edge's last metre)
        if (shake) { if (PS.nm > nm0 && !bonus) bonus = 300 + Math.floor((SHAKE_NEAR - (PS.nma < SHAKE_NEAR ? PS.nma : SHAKE_NEAR)) * 500 / SHAKE_NEAR); }   // (v12 — THE SHAKER: in a chase, a close pass is the point)
        else if (PS.air < AIR_WANT) { const q = 1000 - Math.floor(PS.air * 300 / AIR_WANT); if (q > peak) peak = q; }
      }
      const sc = PS.st === ST_RUN ? 1000000 - peak + bonus + (mem.ace && K.ch === 1 ? (PS.pf - K.pf) * ACE_PF : 0) + (mem.gem ? (PS.gm - K.gm) * GEM_W : 0) : PS.t - K.t;
      if (sc > best) { best = sc; pick = f; }
    }
  }
  return pick;
}

const S = createCar();
/** the look-ahead from car K: the best of { the thumb as it is, the thumb changed } × the simple drivers → THE INPUT (a tie keeps the
 *  thumb where it is). The thumb changed = let go when held; a press when not (a press on the left, a press on the right).
 *  `since` = ticks since the thumb last changed; the drivers it imagines keep the same `gap` */
function best(K, C, since, gap, mem) {
  // (7A — a JUMP near: the same LINE PLAN — a line that misses the ramp ends OUT, so the plan finds the ramp's lane; K.jf: in the air nothing is steered)
  if (mem && ((C.T.traffic && trafficNear(C, K.al, K.t, C.pg[K.idx & MASK], NEAR_BACK, NEAR_AHEAD)) || (C.T.jump && jumpNear(C, K.al, JUMP_AHEAD)) || (mem.gem && C.T.gem && gemNear(C, K, GEM_AHEAD)))) {
    if (K.t >= mem.at || mem.at - K.t > PLAN_SEG) { mem.line = plan(K, C, since, gap, mem); mem.at = K.t + mem.every; }
    return since < gap ? K.inp : simple(K, C, (mem.ls || LINES)[mem.line]);
  }
  if (mem) mem.at = 0;
  const tries = K.held ? 2 : 3;
  let pick = K.inp, top = -1;
  for (let a = 0; a < tries; a++) {
    const first = a === 0 ? K.inp : K.held ? IN_NONE : a === 1 ? IN_LEFT : IN_RIGHT;   // (the thumb as it is, first: a tie keeps it)
    if (a >= 1 && since < gap) break;
    for (let j = 0; j < DRIVERS.length; j++) {
      copyCar(S, K);
      let peak = 0, sn = a >= 1 ? 0 : since + 1;
      step(S, C, first);
      for (let t = 1; t < HORIZON && S.st === ST_RUN; t++) {
        let h = S.inp;
        if (sn >= gap) { h = simple(S, C, DRIVERS[j]); if (h !== S.inp) sn = -1; }
        sn++;
        step(S, C, h);
        const l = S.lat < 0 ? -S.lat : S.lat, r = Math.floor(l * 1000 / C.pw[S.idx & MASK]);
        if (r > peak) peak = r;
      }
      const score = S.st === ST_RUN ? 1000000 - peak + (mem && mem.ace && K.ch === 1 ? (S.pf - K.pf) * ACE_PF : 0) : S.t - K.t;   // (v12 — THE ACE in a chase: a PERFECT pushes the cop back)
      if (score > top) { top = score; pick = first; }
    }
  }
  return pick;
}

const P = createCar();
/** `lite` (P4C — a ghost driving a PAGE: the lab's `?bot=`, a test ghost): THE LINE PLAN at a page's budget — PLAN_LITE chains a line,
 *  planned every PLAN_LITE_EVERY ticks (≈ P4B's look-ahead's cost a frame); the sim + the proofs keep the full plan */
export function createBot(skill = 'ace', seed = 1, { lite = false } = {}) {
  const sk = typeof skill === 'string' ? SKILLS[skill] : skill;
  let rng = seedRng((seed >>> 0) ^ 0x5bd1e995), due = -1, dueInp = IN_NONE, since = 1000;
  const mem = { line: 2, at: 0, d: seedRng((seed >>> 0) ^ 0x2545f491), n: lite ? PLAN_LITE : sk.lag === 0 ? PLAN_ACE : PLAN_N, every: lite ? PLAN_LITE_EVERY : PLAN_EVERY, shake: sk.shake | 0, ace: sk.lag === 0 ? 1 : 0, gem: sk.noise > 0 ? 1 : 0 };   // (v13: only a human's hands go for gems — every ace, lagged or not, is the pure script THE SIGNATURE measures)   // (P4C — THE LINE PLAN's: the line it drives, the tick it plans again, its dice)
  return {
    /** THE INPUT for the run's NEXT tick (0 · 2 left · 3 right) */
    held(R) {
      const K = R.car, C = R.course;
      since++;
      if (sk.lag === 0) { const h = best(K, C, since, sk.gap, mem); if (h !== K.inp) since = 0; return h; }
      if (due >= 0) { if (K.t + 1 >= due) { due = -1; since = 0; return dueInp; } return K.inp; }
      if (since < sk.gap) return K.inp;
      // where the car will be when the thumb can land: the look-ahead decides for THEN
      copyCar(P, K);
      for (let t = 0; t < sk.lag && P.st === ST_RUN; t++) step(P, C, K.inp);
      if (P.st !== ST_RUN) return K.inp;
      const w = best(P, C, since + sk.lag, sk.gap, mem);
      if (w === K.inp) return K.inp;
      rng = nextRng(rng); const a = rng % (sk.noise + 1);
      rng = nextRng(rng); const b = rng % (sk.noise + 1);
      dueInp = w;
      due = K.t + 1 + sk.lag + a - b;                     // (two dice: a triangle around the moment it meant)
      if (due <= K.t + 1) { due = -1; since = 0; return w; }
      return K.inp;
    },
  };
}

/** a whole run by a bot → { corners, distance, outTick, hash, st, ticks, log } (stopped at maxTicks when it is still driving) */
export function playBot(skill, seed, T = TUNE, maxTicks = 1e9, R = createRun()) {
  resetRun(R, seed, T);
  const bot = createBot(skill, typeof seed === 'number' ? seed : 1);
  while (R.car.st === ST_RUN && R.car.t < maxTicks) tick(R, bot.held(R));
  return { ...resultOf(R), ticks: R.car.t, log: logOf(R) };
}
