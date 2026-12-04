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
/** a run's log = its INPUT EVENTS, one whole number each: tick * 4 + the input from that tick on (LOG V2 — P2A; never more than MAX_LOG:
 *  an event past it is not taken, live and replay alike). THE INPUT: 0 = let go · 1 = held (the side is the steering rule's) ·
 *  2 = held, the LEFT half · 3 = held, the RIGHT half (SPLIT only). V1 (P1) was the bare ticks of the flips: no side could ride in it. */
export const MAX_LOG = 16384;
export const LOG_V = 2;
export const IN_NONE = 0, IN_HOLD = 1, IN_LEFT = 2, IN_RIGHT = 3;
/** THE STEERING (P2A — docs/sideways.md "THE STEERING"): which way a press turns. PART OF THE RUN (its table → its replay + its hash).
 *    ROAD   toward where the road goes a short way ahead: the side of a look-ahead point on the centre line, seen from the nose
 *    SPLIT  the half of the screen the thumb is on (the log carries the side)
 *    NEXT   P1's: toward the side of the next corner */
export const STEER_ROAD = 0, STEER_SPLIT = 1, STEER_NEXT = 2;
export const STEERS = Object.freeze(['road', 'split', 'next']);

/**
 * THE STAGES (P2A — docs/sideways.md "THE STAGES") — what the road is, STAGE BY STAGE: a stage = a run of corners at ONE speed (about half
 * a minute of driving), ending on a BRIDGE (a straight, straight up the screen — the breather). Crossing the bridge = GEAR UP: the next
 * row. The last row is every stage after it, for ever. (P1's CURVE read by distance — the same escalation, now stepped: each row is P1's
 * curve at its stage's middle.)
 *   n      corners in the stage (one more when the road needs it to come back to straight-up for the bridge)
 *   spd    the car's speed, tenths of a metre a second
 *   a0 a1  a corner's angle, degrees (least … most)
 *   r0 r1  a corner's radius, metres (tightest … widest)
 *   s0 s1  the straight before a corner, metres (shortest … longest)
 *   w      the road's HALF width, tenths of a metre (the painted edge line: the car's centre past it = OUT)
 *   b      the bridge that ends the stage, metres (≈ 3.5 s at the stage's speed)
 */
export const STAGES = Object.freeze([
  // n  spd  a0   a1  r0  r1  s0  s1   w    b
  [8, 200, 28, 50, 21, 30, 40, 56, 75, 70],
  [11, 232, 38, 77, 23, 31, 29, 44, 71, 81],
  [12, 252, 44, 86, 26, 33, 23, 37, 68, 88],
  [13, 266, 49, 93, 27, 34, 19, 32, 67, 93],
  [13, 277, 53, 98, 28, 35, 16, 28, 65, 97],
  [14, 285, 56, 101, 28, 35, 14, 25, 64, 100],
  [14, 292, 58, 104, 29, 36, 12, 22, 62, 102],
  [14, 296, 59, 105, 29, 36, 11, 21, 61, 103],
  [14, 300, 60, 106, 30, 37, 10, 19, 60, 105],
].map(r => Object.freeze(r)));
export const COL = Object.freeze({ n: 0, spd: 1, a0: 2, a1: 3, r0: 4, r1: 5, s0: 6, s1: 7, w: 8, b: 9 });
/** GEAR UP happens this far along a bridge, fifths (2 = two fifths: the world shifts + the speed climbs over the rest of the span) */
export const GEAR_AT = 2;
/** THE RETURN: a stage's last corner brings the road back to straight up the screen — when it is at least this far off it (else one more corner first) */
export const RETURN_MIN = 12 * DEG;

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
  /** the speed, percent of the stage's (`?speed=`) */
  speedPct: 100,
  /** the road's heading never leaves this band around "up the screen" — it always climbs, never loops back */
  band: 50 * DEG,
  /** a corner turns the other way than the last one this often, percent (when the band has room both ways) */
  alternate: 82,
  /** the opening straight after the car, metres */
  open: 70,
  /** THE LAB's "start further up the road": STAGES skipped (`?from=` — 0 in a real run; past the table = its last row, the hardest road) */
  from: 0,
  /** THE GRACE: the car's centre may be this far past the painted edge line before it is OUT (FP — 0.35 m: the barrier is drawn there) */
  grace: 358,
  /** THE STEERING: STEER_ROAD (the default) · STEER_SPLIT · STEER_NEXT (`?steer=road|split|next`) */
  steer: 0,
  /** ROAD-AHEAD: the look-ahead point is this far up the centre line from the car's sample, metres */
  look: 20,
  /** … and when it lies within this of the nose's own line (FP — 0.75 m: the car is already lined up) a press takes the next corner's side */
  dead: 768,
});
