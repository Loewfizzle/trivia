// SIDEWAYS — THE TUNING TABLE (P1 — docs/sideways.md "THE TUNING TABLE"): EVERY constant of the rules, in ONE place. PURE + INTEGERS ONLY.
// Units: a position = FP a metre (1,024) · an angle = A16 (65,536 a turn; 0 = up the screen, growing clockwise; DEG = one degree, rounded) ·
// a tick = 1 / 60 s. A speed = FP a tick; a turn rate = A16 a tick.
export const TICK_HZ = 60;
export const FP = 1024;
export const A16 = 65536;
export const DEG = 182;                 // 65,536 / 360 = 182.04
export const RAD = 10430;               // A16 a radian (65,536 / 2π = 10,430.4)
/** the course: one SAMPLE of the centre line every DS (half a metre); RING samples are kept (2 km), AHEAD of the car are always built */
export const DS = 512;
export const PER_M = 2;                 // samples a metre (FP / DS)
export const RING = 4096;
export const AHEAD = 640;
/** the car starts START_AT samples up the opening straight (so there is road behind it) */
export const START_AT = 48;
/** THE CEILING (the site's rule for every endless game): a hidden 30:00 safety stop — nobody is near it */
export const CEILING_TICKS = 30 * 60 * TICK_HZ;
/** a run's log = the ticks its held state flipped; never more than this (a flip past it is not taken — live and replay alike) */
export const MAX_LOG = 16384;

/**
 * THE CURVE — what the road is, by DISTANCE (metres up the centre line). Between two rows every number is a straight line (integer steps).
 *   d      metres
 *   spd    the car's speed, tenths of a metre a second
 *   a0 a1  a corner's angle, degrees (least … most)
 *   r0 r1  a corner's radius, metres (tightest … widest)
 *   s0 s1  the straight before a corner, metres (shortest … longest)
 *   w      the road's HALF width, tenths of a metre (the painted edge line: the car's centre past it = OUT)
 */
export const CURVE = Object.freeze([
  //  d    spd  a0  a1   r0  r1   s0  s1    w
  [0, 190, 25, 40, 20, 30, 44, 60, 75],
  [200, 203, 30, 55, 21, 30, 38, 54, 75],
  [500, 220, 35, 70, 22, 30, 32, 48, 72],
  [1000, 238, 40, 80, 24, 31, 27, 42, 70],
  [1700, 255, 45, 88, 26, 33, 22, 36, 68],
  [2600, 270, 50, 95, 27, 34, 18, 31, 66],
  [3700, 283, 55, 100, 28, 35, 15, 26, 64],
  [5000, 293, 58, 104, 29, 36, 12, 22, 62],
  [7000, 300, 60, 106, 30, 37, 10, 19, 60],
].map(r => Object.freeze(r)));
export const COL = Object.freeze({ d: 0, spd: 1, a0: 2, a1: 3, r0: 4, r1: 5, s0: 6, s1: 7, w: 8 });

/** THE RULES' NUMBERS (the lab's A/B switches make a copy with one changed — engine.js#tuneOf; a run is replayed with ITS table) */
export const TUNE = Object.freeze({
  /** HELD: the heading turns this far a tick toward the side of the next corner (≈ 1.6° a tick = 95° a second) */
  turn: 206,
  /** GRIP: every tick the direction the car MOVES closes grip / 256 of its gap to the heading (the rest of the gap = the slide) */
  grip: 12,
  /** … and never less than this a tick, so a slide settles EXACTLY straight */
  settle: 20,
  /** THE STRAIGHTEN (released): the heading eases to the road's own direction — assist / 256 of the gap a tick, never more than assistMax
   *  a tick (≈ 0.3° = 18° a second: it lines the car up on a straight, it can never take a corner). 0 = off (`?assist=0`) */
  assist: 20,
  assistMax: 55,
  /** the speed, percent of THE CURVE's (`?speed=`) */
  speedPct: 100,
  /** the road's heading never leaves this band around "up the screen" — it always climbs, never loops back */
  band: 50 * DEG,
  /** a corner turns the other way than the last one this often, percent (when the band has room both ways) */
  alternate: 82,
  /** the opening straight after the car, metres (the first ~15 – 20 s are gentle: THE CURVE's first rows) */
  open: 70,
  /** THE LAB's "start further up the road": metres added to the distance THE CURVE is read at (`?from=` — 0 in a real run) */
  from: 0,
  /** THE GRACE: the car's centre may be this far past the painted edge line before it is OUT (FP — 0.35 m: the barrier is drawn there) */
  grace: 358,
});
