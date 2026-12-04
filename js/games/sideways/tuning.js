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
/** a run's log = its INPUT EVENTS, one whole number each: tick * 4 + the input from that tick on (never more than MAX_LOG: an event past
 *  it is not taken, live and replay alike). THE INPUT: 0 = let go · 1 = held (ONE THUMB: the side is the steering rule's) · 2 = held, the
 *  LEFT half · 3 = held, the RIGHT half (TWO THUMBS only). LOG V3 (P2B): the same events as V2 — the version moved because THE STEERING's
 *  numbers did (NEXT is gone: 0 = ONE THUMB · 1 = TWO THUMBS) and the road is another road; the version is in the hash from tick 0, so a
 *  V2 run is never mistaken for a V3 one. (V1 — P1 — was the bare ticks of the flips.) */
export const MAX_LOG = 16384;
export const LOG_V = 3;
export const IN_NONE = 0, IN_HOLD = 1, IN_LEFT = 2, IN_RIGHT = 3;
/** THE STEERING (P2A; a PLAYER SETTING since P2B — docs/sideways.md "THE STEERING"): which way a press turns. PART OF THE RUN (its table →
 *  its replay + its hash).
 *    ONE THUMB   (ROAD-AHEAD) hold anywhere: the turn goes toward where the road goes a short way ahead — the side of a look-ahead point
 *                on the centre line, seen from the nose; taken at the press, kept for the hold
 *    TWO THUMBS  (SPLIT) the half of the screen the thumb is on (the log carries the side)
 *  (NEXT — P1's "toward the next corner" — is dropped: the owner's verdict after P2A.) */
export const STEER_ONE = 0, STEER_TWO = 1;
export const STEERS = Object.freeze(['one', 'two']);

/**
 * THE STAGES (P2A; RETUNED in P2B — docs/sideways.md "THE STAGES" · "THE RETUNE") — what the road is, STAGE BY STAGE: a stage = a run of
 * corners at ONE speed (20 – 30 s of driving), ending on a BRIDGE (a straight, straight up the screen — the breather). Crossing the bridge
 * = GEAR UP: the next row. The last row is every stage after it, for ever.
 *   n      corners in the stage (one more when the road needs it to come back to straight-up for the bridge)
 *   spd    the car's speed, tenths of a metre a second
 *   a0 a1  a corner's angle, degrees (least … most)
 *   r0 r1  a corner's radius, metres (tightest … widest)
 *   s0 s1  the straight before a corner, metres (shortest … longest)
 *   w      the road's HALF width, tenths of a metre (the painted edge line: the car's centre past it = OUT) — the deck narrows as it climbs
 *   b      the bridge that ends the stage, metres (≈ 3.3 s at the stage's speed)
 *   t      percent of corners whose straight is a TIGHT LINK (TIGHT metres: an S-BEND when the corner turns the other way than the last,
 *          BACK-TO-BACK when the same way)
 *   h      percent of corners that are HAIRPINS (as far round as the band lets the road turn — HAIR degrees — at the stage's tightest radius)
 */
export const STAGES = Object.freeze([
  // n  spd  a0   a1  r0  r1  s0  s1   w    b   t   h
  [7, 240, 30, 62, 24, 31, 28, 42, 72, 80, 0, 0],
  [8, 265, 40, 78, 27, 33, 21, 34, 68, 88, 15, 5],
  [9, 285, 45, 88, 29, 35, 16, 29, 65, 94, 24, 10],
  [9, 298, 48, 92, 30, 36, 14, 26, 63, 98, 28, 12],
  [10, 308, 50, 95, 31, 37, 13, 24, 62, 102, 31, 14],
  [10, 316, 52, 97, 32, 38, 12, 22, 61, 104, 34, 15],
  [10, 320, 53, 98, 33, 39, 12, 22, 60, 106, 35, 15],
  [11, 323, 53, 99, 33, 39, 11, 21, 59, 107, 36, 16],
  [11, 326, 54, 100, 33, 39, 11, 21, 58, 108, 37, 16],
].map(r => Object.freeze(r)));
export const COL = Object.freeze({ n: 0, spd: 1, a0: 2, a1: 3, r0: 4, r1: 5, s0: 6, s1: 7, w: 8, b: 9, t: 10, h: 11 });
/** A FAST START (P2B): the run's first EASY corners are GENTLE (EASY_A degrees) — with the opening straight ≈ 5 s of gentle road, then real corners */
export const EASY = 2;
export const EASY_A = Object.freeze([18, 30]);
/** A TIGHT LINK: the straight between two corners, metres (least … most) — an S-BEND / BACK-TO-BACK corners */
export const TIGHT = Object.freeze([2, 5]);
/** … never in front of a BIG corner (this many degrees or more, and every hairpin): it needs its straight to be set up */
export const BIG = 76;
/** BACK-TO-BACK: a tight link that turns the same way as the last corner needs at least this much room left in the band, degrees */
export const BACK = 14;
/** A HAIRPIN turns at least … at most this far, degrees (the band's room decides; under the least it is an ordinary corner) */
export const HAIR = Object.freeze([78, 100]);
/** THE CHEVRONS (P2B — the view's signs come from the course: the same for every player): a corner of SHARP degrees or more, and every
 *  hairpin, carries a sign on its OUTSIDE every SIGN_EVERY samples from its SIGN_FROM-th (a sample = half a metre) */
export const SHARP = 66;
export const SIGN_FROM = 6, SIGN_EVERY = 22;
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
  /** the opening straight after the car, metres (P2B: a fast start — 2.5 s of it, was 3.5) */
  open: 60,
  /** THE LAB's "start further up the road": STAGES skipped (`?from=` — 0 in a real run; past the table = its last row, the hardest road) */
  from: 0,
  /** THE GRACE: the car's centre may be this far past the painted edge line before it is OUT (FP — 0.35 m: the barrier is drawn there) */
  grace: 358,
  /** THE STEERING: STEER_ONE · STEER_TWO (the default — the owner's pick after P2A; `?steer=one|two`) */
  steer: 1,
  /** ONE THUMB (ROAD-AHEAD): the look-ahead point is this far up the centre line from the car's sample, metres */
  look: 21,
  /** … and when it lies within this of the nose's own line (FP — 0.75 m: the car is already lined up) a press takes the next corner's side */
  dead: 768,
});
