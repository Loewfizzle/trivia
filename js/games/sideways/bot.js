// SIDEWAYS — THE GHOST BOTS (P1 — docs/sideways.md "THE SIM"): whole runs before pixels. PURE + INTEGERS ONLY (a bot's run is the same
// in Node, Chromium and WebKit: the cross-engine sweep plays them). A bot only ever answers "held?" — it plays through THE engine's tick.
//   THE ACE     looks ahead: every tick it tries "hold" and "let go" now, then a few simple drivers, a second and a half up the road, and
//               keeps the one that stays furthest from the edge. It proves the road: a corner the ace can't take is an impossible corner.
//   THE SKILLS  the same eyes, a human's hands: a bot decides for `lag` ticks from now (it anticipates, as a player does) and its thumb
//               lands up to ± `noise` ticks off (seeded — two dice: mostly near, sometimes far).
//   createBot(skill, seed) → { held(R) } · playBot(skill, seed, T, maxTicks) → the run's result + log · SKILLS
import { step, copyCar, createCar, createRun, resetRun, tick, resultOf, logOf, ST_RUN } from './engine.js';
import { MASK } from './course.js';
import { seedRng, nextRng } from '../lightsout/rng.js';
import { DS, DEG, TUNE } from './tuning.js';

/** the timing a skill has: decide `lag` ticks ahead, land within ± `noise` ticks (a tick = 16.7 ms), never two flips of the thumb within
 *  `gap` ticks (no human dabs at 15 a second: even the ace holds or lets go for a tenth of a second) */
export const SKILLS = Object.freeze({
  ace: Object.freeze({ lag: 0, noise: 0, gap: 6 }),
  sharp: Object.freeze({ lag: 3, noise: 1, gap: 8 }),
  decent: Object.freeze({ lag: 5, noise: 3, gap: 9 }),
  casual: Object.freeze({ lag: 8, noise: 5, gap: 10 }),
  rookie: Object.freeze({ lag: 11, noise: 8, gap: 12 }),
});

/** the simple drivers the look-ahead tries: [how far up the road it aims (ticks of driving), how far off before it presses (A16), how hard it steers back to the middle] */
const DRIVERS = Object.freeze([[8, 3 * DEG, 6], [16, 4 * DEG, 6], [24, 4 * DEG, 8], [32, 5 * DEG, 4]]);
const HORIZON = 90;

/** a simple driver: aim the nose where the road points a little way up, lean back toward the middle */
function simple(K, C, D) {
  const look = Math.floor(D[0] * K.spd / DS);
  const err = C.ph[(K.idx + look) & MASK] - K.h - ((K.lat * D[2]) >> 4);
  const e = (K.held ? K.side : C.ps[K.idx & MASK]) * err;
  return K.held ? (e > 0 ? 1 : 0) : (e > D[1] ? 1 : 0);
}

const S = createCar();
/** the look-ahead from car K: the best of { hold, let go } × the simple drivers → 0 | 1 (a tie keeps the thumb where it is).
 *  `since` = ticks since the thumb last flipped; the drivers it imagines keep the same `gap` */
function best(K, C, since, gap) {
  let pick = K.held, top = -1;
  for (let a = 0; a < 2; a++) {
    const first = a === 0 ? K.held : 1 - K.held;         // (the thumb as it is, first: a tie keeps it)
    if (a === 1 && since < gap) break;
    for (let j = 0; j < DRIVERS.length; j++) {
      copyCar(S, K);
      let peak = 0, sn = a === 1 ? 0 : since + 1;
      step(S, C, first);
      for (let t = 1; t < HORIZON && S.st === ST_RUN; t++) {
        let h = S.held;
        if (sn >= gap) { h = simple(S, C, DRIVERS[j]); if (h !== S.held) sn = -1; }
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
  let rng = seedRng((seed >>> 0) ^ 0x5bd1e995), due = -1, since = 1000;
  const flip = K => { since = 0; return 1 - K.held; };
  return {
    /** the thumb for the run's NEXT tick */
    held(R) {
      const K = R.car, C = R.course;
      since++;
      if (sk.lag === 0) { const h = best(K, C, since, sk.gap); return h === K.held ? h : flip(K); }
      if (due >= 0) { if (K.t + 1 >= due) { due = -1; return flip(K); } return K.held; }
      if (since < sk.gap) return K.held;
      // where the car will be when the thumb can land: the look-ahead decides for THEN
      copyCar(P, K);
      for (let t = 0; t < sk.lag && P.st === ST_RUN; t++) step(P, C, K.held);
      if (P.st !== ST_RUN || best(P, C, since + sk.lag, sk.gap) === K.held) return K.held;
      rng = nextRng(rng); const a = rng % (sk.noise + 1);
      rng = nextRng(rng); const b = rng % (sk.noise + 1);
      due = K.t + 1 + sk.lag + a - b;                     // (two dice: a triangle around the moment it meant)
      if (due <= K.t + 1) { due = -1; return flip(K); }
      return K.held;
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
