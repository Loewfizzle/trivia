// SIDEWAYS — THE GHOST BOTS (P1 — docs/sideways.md "THE SIM"): whole runs before pixels. PURE + INTEGERS ONLY (a bot's run is the same
// in Node, Chromium and WebKit: the cross-engine sweep plays them). A bot only ever answers THE INPUT for the next tick (0 · 1 held — or,
// with TWO THUMBS, 2 left · 3 right) — it plays through THE engine's tick, and it knows THE STEERING its run has: with ONE THUMB it
// asks the engine which way a press would turn (pressSide); with TWO THUMBS it picks the half of the screen itself.
//   THE ACE     looks ahead: every tick it tries "hold" and "let go" now, then a few simple drivers, a second and a half up the road, and
//               keeps the one that stays furthest from the edge. It proves the road: a corner the ace can't take is an impossible corner.
//   THE SKILLS  the same eyes, a human's hands: a bot decides for `lag` ticks from now (it anticipates, as a player does) and its thumb
//               lands up to ± `noise` ticks off (seeded — two dice: mostly near, sometimes far).
//   createBot(skill, seed) → { held(R) } · playBot(skill, seed, T, maxTicks) → the run's result + log · SKILLS
import { step, copyCar, createCar, createRun, resetRun, tick, resultOf, logOf, pressSide, ST_RUN } from './engine.js';
import { MASK } from './course.js';
import { seedRng, nextRng } from '../lightsout/rng.js';
import { DS, DEG, TUNE, IN_NONE, IN_HOLD, IN_LEFT, IN_RIGHT, STEER_TWO } from './tuning.js';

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
});

/** the simple drivers the look-ahead tries: [how far up the road it aims (ticks of driving), how far off before it presses (A16), how hard it steers back to the middle] */
const DRIVERS = Object.freeze([[8, 3 * DEG, 6], [16, 4 * DEG, 6], [24, 4 * DEG, 8], [32, 5 * DEG, 4]]);
const HORIZON = 90;

/** a simple driver: aim the nose where the road points a little way up, lean back toward the middle → THE INPUT it wants */
function simple(K, C, D) {
  const look = Math.floor(D[0] * K.spd / DS);
  const err = C.ph[(K.idx + look) & MASK] - K.h - ((K.lat * D[2]) >> 4);
  if (C.T.steer === STEER_TWO) {
    // SPLIT: the thumb picks the side of the error; held: until the error on that side is gone
    if (K.held) return K.side * err > 0 ? K.inp : IN_NONE;
    return err > D[1] ? IN_RIGHT : err < 0 - D[1] ? IN_LEFT : IN_NONE;
  }
  const e = (K.held ? K.side : pressSide(K, C)) * err;
  return K.held ? (e > 0 ? IN_HOLD : IN_NONE) : (e > D[1] ? IN_HOLD : IN_NONE);
}

const S = createCar();
/** the look-ahead from car K: the best of { the thumb as it is, the thumb changed } × the simple drivers → THE INPUT (a tie keeps the
 *  thumb where it is). The thumb changed = let go when held; a press when not (SPLIT: a press on the left, a press on the right).
 *  `since` = ticks since the thumb last changed; the drivers it imagines keep the same `gap` */
function best(K, C, since, gap) {
  const split = C.T.steer === STEER_TWO, tries = split && !K.held ? 3 : 2;
  let pick = K.inp, top = -1;
  for (let a = 0; a < tries; a++) {
    const first = a === 0 ? K.inp : K.held ? IN_NONE : split ? (a === 1 ? IN_LEFT : IN_RIGHT) : IN_HOLD;   // (the thumb as it is, first: a tie keeps it)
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
      const score = S.st === ST_RUN ? 1000000 - peak : S.t - K.t;
      if (score > top) { top = score; pick = first; }
    }
  }
  return pick;
}

const P = createCar();
export function createBot(skill = 'ace', seed = 1) {
  const sk = typeof skill === 'string' ? SKILLS[skill] : skill;
  let rng = seedRng((seed >>> 0) ^ 0x5bd1e995), due = -1, dueInp = IN_NONE, since = 1000;
  return {
    /** THE INPUT for the run's NEXT tick (0 · 1 — SPLIT: 0 · 2 left · 3 right) */
    held(R) {
      const K = R.car, C = R.course;
      since++;
      if (sk.lag === 0) { const h = best(K, C, since, sk.gap); if (h !== K.inp) since = 0; return h; }
      if (due >= 0) { if (K.t + 1 >= due) { due = -1; since = 0; return dueInp; } return K.inp; }
      if (since < sk.gap) return K.inp;
      // where the car will be when the thumb can land: the look-ahead decides for THEN
      copyCar(P, K);
      for (let t = 0; t < sk.lag && P.st === ST_RUN; t++) step(P, C, K.inp);
      if (P.st !== ST_RUN) return K.inp;
      const w = best(P, C, since + sk.lag, sk.gap);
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
