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
/** a run's log = its INPUT EVENTS, one whole number each: tick * 4 + the input from that tick on (never more than MAX_LOG: an event past it is
 *  not taken, live and replay alike). THE INPUT: 0 = let go · 2 = held, the LEFT half of the screen · 3 = held, the RIGHT half (1 — a hold with
 *  no side — is refused). THE RULE SET's version (LOG_V) is in the run's hash from tick 0, so no run is ever mistaken for another set's; an old
 *  set's run is judged by ITS OWN table (RULE_SETS below), paid, and ranks only while proof.js#RANKED names it. The sets, newest first (the whole
 *  story of each: docs/sideways.md): v13 GOLD GEMS + SMART TRAFFIC (a fresh board `sideways-v13`) · v12 THE LATE GAME · v11 THE COP CHASE ·
 *  v10 JUMPS · v9 THE CURVE KEEPS CLIMBING · v8 THE SEE LINE · v7 FAIR TRAFFIC · v6 TRAFFIC · v5 THE STRAIGHTEN REMOVED · v4 TWO THUMBS + PERFECT */
export const MAX_LOG = 16384;
export const LOG_V = 13;
export const IN_NONE = 0, IN_LEFT = 2, IN_RIGHT = 3;
/** THE MATCH's CAP (P4B — the owner: 4:00 of driving; THE BELL · TIME'S UP): a match's run is played to this tick at the most */
export const MATCH_CAP_TICKS = 4 * 60 * TICK_HZ;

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
 * P4C — TRAFFIC (v6 rows only; a 12-column row = no traffic — RULE_SETS.v5's table):
 *   tg     the stage's TRAFFIC: the extra gap between two of its cars, tenths of a second of CLOSING on them (a die 0 … 2 × tg on top of
 *          THE GAP RULE's least) — 0 = no traffic (stage 1: learn the drift)
 *   tp     percent of its cars that come as a PAIR (two lanes side by side — never three: there is always a lane, never a wall)
 *   tf     the traffic's speed, percent of the stage's (every car of a stage drives at it: the pattern is RIGID — THE GAP RULE is proven on it)
 *   tt     percent of its cars that are SEMIS (the truck with the trailer — the long ones; P4C's add-on: JAYWALK's semi.glb)
 */
/** P4B's table (v4 + v5 judge by it — never changed) */
export const STAGES_V5 = Object.freeze([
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
/** v6's (P4C) */
export const STAGES_V6 = Object.freeze([
  // n  spd  a0   a1  r0  r1  s0  s1   w    b   t   h   tg  tp  tf  tt
  [7, 252, 32, 64, 25, 32, 26, 40, 72, 80, 0, 0, 0, 0, 0, 0],
  [8, 280, 42, 80, 28, 34, 19, 31, 70, 88, 22, 8, 92, 0, 50, 22],
  [9, 301, 45, 86, 30, 36, 17, 29, 68, 94, 25, 10, 84, 0, 50, 24],
  [9, 312, 47, 88, 31, 37, 15, 27, 67, 98, 27, 11, 78, 2, 50, 26],
  [10, 317, 48, 89, 32, 38, 14, 26, 66, 102, 28, 12, 74, 3, 50, 27],
  [10, 320, 49, 90, 33, 39, 13, 25, 65, 104, 29, 12, 71, 4, 50, 28],
  [10, 322, 50, 91, 33, 39, 13, 24, 64, 106, 30, 13, 69, 4, 50, 29],
  [11, 324, 51, 92, 33, 39, 12, 24, 63, 107, 31, 13, 67, 5, 50, 30],
  [11, 326, 51, 92, 33, 39, 12, 24, 62, 108, 32, 13, 66, 5, 50, 30],
].map(r => Object.freeze(r)));
/** v7 + v8's (P6) */
export const STAGES_V8 = Object.freeze([
  // n  spd  a0   a1  r0  r1  s0  s1   w    b   t   h   tg  tp  tf  tt
  [7, 252, 32, 64, 25, 32, 26, 41, 72, 80, 12, 0, 100, 0, 50, 10],
  [9, 292, 44, 82, 29, 35, 17, 29, 70, 90, 26, 10, 72, 0, 50, 22],
  [9, 320, 47, 88, 32, 38, 15, 26, 68, 98, 30, 12, 70, 3, 50, 24],
  [9, 340, 48, 89, 34, 40, 14, 25, 67, 104, 32, 12, 70, 4, 50, 26],
  [10, 352, 49, 90, 36, 42, 13, 25, 66, 108, 33, 14, 70, 4, 50, 27],
  [10, 360, 50, 91, 37, 43, 13, 24, 65, 110, 34, 14, 69, 4, 50, 28],
  [10, 364, 51, 92, 37, 43, 12, 24, 64, 111, 34, 15, 68, 5, 50, 29],
  [11, 367, 51, 92, 38, 44, 12, 24, 63, 112, 35, 15, 68, 5, 50, 30],
  [11, 369, 51, 92, 38, 44, 12, 24, 62, 113, 36, 16, 68, 5, 50, 30],
].map(r => Object.freeze(r)));
/** v9 · v10 · v11's (FIX A — THE CURVE KEEPS CLIMBING) */
export const STAGES_V11 = Object.freeze([
  // n  spd  a0   a1  r0  r1  s0  s1   w    b   t   h   tg  tp  tf  tt
  [7, 252, 32, 64, 25, 32, 26, 41, 72, 80, 12, 0, 100, 0, 50, 10],
  [9, 282, 44, 82, 29, 35, 17, 29, 70, 90, 26, 10, 72, 0, 50, 22],
  [9, 314, 47, 88, 32, 38, 15, 26, 68, 98, 30, 12, 70, 3, 50, 24],
  [9, 336, 48, 89, 34, 40, 14, 25, 67, 104, 32, 12, 70, 4, 50, 26],
  [10, 350, 49, 90, 36, 42, 13, 25, 66, 108, 33, 14, 70, 4, 50, 27],
  [10, 359, 50, 91, 37, 43, 13, 24, 65, 110, 34, 14, 69, 4, 50, 28],
  [10, 364, 51, 92, 37, 43, 12, 24, 64, 111, 34, 15, 68, 5, 50, 29],
  [11, 367, 51, 92, 38, 44, 12, 24, 63, 112, 35, 15, 68, 5, 50, 30],
  [11, 369, 51, 92, 38, 44, 12, 24, 62, 113, 36, 16, 68, 5, 50, 30],
  [11, 372, 51, 92, 40, 46, 12, 24, 62, 113, 37, 16, 66, 5, 50, 30],
  [11, 375, 51, 92, 41, 47, 12, 24, 62, 114, 38, 17, 65, 6, 50, 31],
  [11, 378, 51, 92, 41, 47, 12, 24, 61, 115, 39, 17, 64, 6, 50, 31],
  [11, 381, 51, 92, 41, 47, 12, 23, 61, 116, 40, 18, 63, 7, 50, 32],
  [11, 384, 51, 92, 42, 48, 12, 23, 61, 116, 41, 18, 62, 7, 50, 32],
  [12, 387, 51, 92, 42, 48, 12, 23, 61, 117, 42, 19, 61, 8, 50, 33],
  [12, 390, 51, 92, 42, 48, 12, 23, 60, 118, 43, 19, 60, 8, 50, 33],
  [12, 393, 51, 92, 43, 49, 12, 22, 60, 119, 44, 20, 59, 9, 50, 34],
  [12, 396, 51, 92, 43, 49, 12, 22, 60, 120, 45, 20, 58, 9, 50, 34],
  [12, 399, 51, 92, 43, 49, 12, 22, 60, 121, 46, 21, 57, 10, 50, 35],
  [12, 402, 51, 92, 44, 50, 12, 22, 59, 122, 47, 21, 56, 10, 50, 35],
  [12, 405, 51, 92, 44, 50, 12, 21, 59, 123, 48, 22, 55, 11, 50, 36],
].map(r => Object.freeze(r)));
/** v12 + v13's (THE LATE GAME — docs/sideways.md "THE LATE GAME (v12)"): stages 1 – 9 = v11's; from 10 THE RAMP (the traffic tightens, more pairs
 *  + semis + S-bends + hairpins, the deck 6.0 m from 13 — a pair's corridor), BIG GEAR (+1.0 m/s every 3rd stage past 9 to 40.5 m/s), NO CEILING
 *  (a floor at the last row, every stage after it) */
export const STAGES_V12 = Object.freeze([
  // n  spd  a0   a1  r0  r1  s0  s1   w    b   t   h   tg  tp  tf  tt
  ...STAGES_V11.slice(0, 9),
  [11, 369, 51, 92, 40, 46, 12, 24, 62, 113, 42, 19, 56, 8, 50, 33],
  [11, 369, 51, 92, 40, 46, 12, 24, 62, 114, 46, 21, 50, 10, 50, 35],
  [11, 379, 51, 92, 41, 47, 12, 24, 61, 115, 50, 23, 46, 12, 50, 37],
  [11, 379, 51, 92, 41, 47, 12, 23, 60, 116, 53, 25, 42, 14, 50, 38],
  [11, 379, 51, 92, 41, 47, 12, 23, 60, 116, 55, 27, 40, 16, 50, 40],
  [12, 389, 51, 92, 42, 48, 12, 23, 60, 117, 57, 29, 38, 18, 50, 41],
  [12, 389, 51, 92, 42, 48, 12, 23, 60, 118, 58, 30, 36, 19, 50, 42],
  [12, 389, 51, 92, 42, 48, 12, 22, 60, 119, 59, 31, 34, 20, 50, 43],
  [12, 399, 51, 92, 43, 49, 12, 22, 60, 120, 60, 32, 32, 21, 50, 44],
  [12, 399, 51, 92, 43, 49, 12, 22, 60, 121, 60, 33, 30, 22, 50, 45],
  [12, 399, 51, 92, 43, 49, 12, 22, 60, 122, 60, 34, 29, 23, 50, 46],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 35, 28, 24, 50, 46],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 35, 27, 24, 50, 47],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 36, 26, 25, 50, 48],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 36, 25, 25, 50, 48],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 36, 24, 26, 50, 49],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 36, 24, 26, 50, 50],
].map(r => Object.freeze(r)));
/** v13 — THE LATE ROAD (Group 3 — THE SIM: the gems pay a great run ~10 % more score, so from stage 10 the traffic gap is v12's × 90 %; stages 1 – 9 =
 *  v12's, row for row — the learning curve kept). Everything else (the corners, the speeds, the deck, the pairs, the semis) is v12's */
export const STAGES = Object.freeze([
  // n  spd  a0   a1  r0  r1  s0  s1   w    b   t   h   tg  tp  tf  tt
  ...STAGES_V12.slice(0, 9),
  [11, 369, 51, 92, 40, 46, 12, 24, 62, 113, 42, 19, 50, 8, 50, 33],
  [11, 369, 51, 92, 40, 46, 12, 24, 62, 114, 46, 21, 45, 10, 50, 35],
  [11, 379, 51, 92, 41, 47, 12, 24, 61, 115, 50, 23, 41, 12, 50, 37],
  [11, 379, 51, 92, 41, 47, 12, 23, 60, 116, 53, 25, 37, 14, 50, 38],
  [11, 379, 51, 92, 41, 47, 12, 23, 60, 116, 55, 27, 36, 16, 50, 40],
  [12, 389, 51, 92, 42, 48, 12, 23, 60, 117, 57, 29, 34, 18, 50, 41],
  [12, 389, 51, 92, 42, 48, 12, 23, 60, 118, 58, 30, 32, 19, 50, 42],
  [12, 389, 51, 92, 42, 48, 12, 22, 60, 119, 59, 31, 30, 20, 50, 43],
  [12, 399, 51, 92, 43, 49, 12, 22, 60, 120, 60, 32, 28, 21, 50, 44],
  [12, 399, 51, 92, 43, 49, 12, 22, 60, 121, 60, 33, 27, 22, 50, 45],
  [12, 399, 51, 92, 43, 49, 12, 22, 60, 122, 60, 34, 26, 23, 50, 46],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 35, 25, 24, 50, 46],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 35, 24, 24, 50, 47],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 36, 23, 25, 50, 48],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 36, 22, 25, 50, 48],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 36, 21, 26, 50, 49],
  [12, 405, 51, 92, 44, 50, 12, 21, 60, 123, 60, 36, 21, 26, 50, 50],
].map(r => Object.freeze(r)));
export const COL = Object.freeze({ n: 0, spd: 1, a0: 2, a1: 3, r0: 4, r1: 5, s0: 6, s1: 7, w: 8, b: 9, t: 10, h: 11, tg: 12, tp: 13, tf: 14, tt: 15 });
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
   *  a tick. P4B: REMOVED — 0 (released = the car keeps its heading); V4's table (RULE_SETS.v4) had 20 · 55. The lab's `?assist=20` = the A/B */
  assist: 0,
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
  /** PERFECT (P3A — docs/sideways.md "PERFECT"; judged by the step, part of the replay + the hash): a corner taken on A TIGHT LINE and
   *  EXITED STRAIGHT + CENTRED — the RESULT is judged, never the number of taps.
   *    pfOut    THE LINE: all the way through the corner the car's centre is never further than this to the OUTSIDE of the centre
   *             line, percent of the road's half width (it never runs wide)
   *    pfWait   THE EXIT is judged this many ticks after the corner's last sample is behind (0.3 s) — or the moment the next
   *             corner begins, when that comes first (an S-bend)
   *    pfHead   … the direction the car MOVES is within this of the road's own (A16 — 6°)
   *    pfSlide  … the slide is over: the nose within this of the direction it moves (A16 — 8°)
   *    pfLat    … and the car's centre within this of the centre line, percent of the half width */
  pfOut: 25,
  pfWait: 18,
  pfHead: 6 * DEG,
  pfSlide: 8 * DEG,
  pfLat: 35,
  /** P4C — TRAFFIC on (1) / off (0 — the lab's + the test page's `?traffic=0`, the owner's A/B; v5's table has none) */
  traffic: 1,
  /** P6 — FAIR TRAFFIC (1 — v7; 0 = v6's old rules): THE CLEAR STRETCH from the stage's speed + THE REACTION RULE (traffic.js#trafficStage) */
  fair: 1,
  /** P6B — THE SEE LINE (1 — v8; 0 = v7 and older): a car exists only once THE RUN'S OWN CAR has seen it come onto the road beyond THE SEE LINE —
   *  measured from the player, never the pace (traffic.js#trafficSee). v8 = v7's road + its cars, every one of them at least that far away */
  line: 1,
  /** P6B's add-on — THE PLAYER'S ANCHOR + THE OWN PRUNE (1 — v8; 0 = v7 and older): a stage's cars are timed from THE RUN'S OWN CAR (it passes P,
   *  `TRAFFIC.anchorCm` before the bridge's far end) and pruned by it (`pruneCm` before the exit) — never by the pace clock, never by how far
   *  the road was built (traffic.js) */
  anchor: 1,
  /** P6B — THE LAB's A/B only (`?lead=` ticks — never a run's table: 0): every stage's cars laid as if YOUR car were this many ticks AHEAD of
   *  the pace (Bill's moment on demand: a thumb on the inside line leads it by 4 – 5 s); with `?line=0` = v7's way (the cars come on near you) */
  paceLag: 0,
  /** FIX A — THE THUMB ON THE PHONE (v9 — the review's S8: "ONE second of 11 taps voids the whole run"): the most input changes the ENGINE takes
   *  in one second — the 21st inside 60 ticks waits for the next tick (engine.js#tick) — = the judge's proof.js#THUMB.max, so an honest phone
   *  can never break it. 0 = no cap (v8 and older: the judge CUTS such a log at the burst instead of refusing it) */
  thumb: 20,
  /** 7A — JUMPS (1 — v10; 0 = v9 and older): the course lays a JUMP (JUMP below) on one straight of a stage from stage 3, the step flies it */
  jump: 1,
  /** 7B — THE COP CHASE (1 — v11; 0 = v10 and older): a cop car you pass may light up and chase you to the next bridge (CHASE below) */
  chase: 1,
  /** THE LATE GAME (1 — v12; 0 = v11 and older): THE LATE CHASE (from CHASE.lateFrom a chase on jump stages too, the cop closing a little faster
   *  a stage) + THE SHAKE (a near miss in a chase may WRECK him — CHASE's `shk*`; engine.js#shakeStep) */
  late: 1,
  /** v13 — GOLD GEMS (1; 0 = v12 and older): the course lays a gem every few corners (GEM below), the step grabs it: +1 CORNER */
  gem: 1,
  /** v13 — SMART TRAFFIC (1; 0 = v12 and older): a car may SIGNAL + CHANGE LANE, a SEMI may light its CAUTION lights + BRAKE (SMART below) */
  smart: 1,
  /** P4C — THE STAGES this rule set's road is built from (a table, not a number: tuneOf keeps it) */
  stages: STAGES,
  /** the rule set's version (P4B): folded into the run's hash from tick 0 — RULE_SETS below */
  v: LOG_V,
});
/** THE RULE SETS a node's `rs` may name (P4B · P4C · P6 · P6B · FIX A · 7A · 7B): v11 = THE TUNING TABLE (v10's + THE COP CHASE) · v10 = 7A's (v9's + JUMPS) · v9 = FIX A's (v8's rules, THE CURVE KEEPS CLIMBING) · v8 = P6B's (v7 + THE SEE LINE, STAGES_V8) · v7 = P6's (FAIR TRAFFIC + THE
 *  MEANER CURVE II — no SEE LINE) · v6 = P4C's (its STAGES, the old traffic rules) · v5 = P4B's (its STAGES, no traffic, no straighten) · v4 =
 *  P4A's (v5 + THE STRAIGHTEN 20 · 55) — an old run is judged by its own table; any other name is refused ('rules'). Built here once (whole
 *  numbers only, as engine.js#tuneOf would) */
const V12 = Object.freeze({ ...TUNE, stages: STAGES_V12, gem: 0, smart: 0, v: 12 });
const V11 = Object.freeze({ ...V12, stages: STAGES_V11, late: 0, v: 11 });
const V10 = Object.freeze({ ...V11, chase: 0, v: 10 });
const V9 = Object.freeze({ ...V10, jump: 0, v: 9 });
const V8 = Object.freeze({ ...V9, stages: STAGES_V8, thumb: 0, v: 8 });
const V7 = Object.freeze({ ...V8, line: 0, anchor: 0, v: 7 });
const V6 = Object.freeze({ ...V7, stages: STAGES_V6, fair: 0, v: 6 });
const V5 = Object.freeze({ ...V6, stages: STAGES_V5, traffic: 0, v: 5 });
export const RULE_SETS = Object.freeze({ v13: TUNE, v12: V12, v11: V11, v10: V10, v9: V9, v8: V8, v7: V7, v6: V6, v5: V5, v4: Object.freeze({ ...V5, assist: 20, assistMax: 55, v: 4 }) });

/**
 * TRAFFIC (P4C — docs/sideways.md "TRAFFIC"; traffic.js builds + reads it). Every number in whole units: cm, ticks, percent.
 *   midFrom  the course's stage from which a single car may take the MIDDLE lane (3 = stage 4): before it, the outer lanes only
 *   first    a stage's first car is met (by a car at the stage's own pace) no sooner than this many ticks after its bridge ends (3 s)
 *   horizon  a stage's pattern is laid out over this many ticks of closing (the stage ends long before: the rest is PRUNED at its exit)
 *   swBase   THE GAP RULE: a car-to-car gap always has this many ticks of closing on top of the cars' + your own length (0.4 s) …
 *   swLane   … and this many more for every lane the free way moves between them (0.9 s a lane: your drift's sideways speed)
 *   exitCm   a car leaves the road this far before the next bridge (the bridge stays clear)
 *   lag0 lagPer lagMax  THE LAG ALLOWANCE (ticks): a player BEHIND the stage's pace meets every car later; a car is kept only when a
 *            player this far behind would still pass it before its exit (lag0 + lagPer a stage, at most lagMax — the sim's p90 lag)
 *   corrCm   a PAIR is laid only where the free lane leaves your centre at least this much room (a drifting car's width included)
 *   nearCm   THE NEAR MISS: passing a car with at most this much air between the two boxes (feel only — never scored): 1.4 m — a
 *            pass a lane over, both centred, leaves ≈ 2 m: a NEAR miss is a pass a little off your lane toward it, or mid-slide
 *   trailCm  your car's footprint when it slides, used by THE GAP RULE's corridor: its half width at a 25° slide
 * P6 — FAIR TRAFFIC (v7 — `TUNE.fair`; the players: "semis spawn directly on top of me"):
 *   clear    THE CLEAR STRETCH: a stage's first car's REAR is at least this many ticks of TRAVEL at the stage's own speed past its bridge when the
 *            pace reaches the bridge's end (2.5 s — a distance from the speed, never a fixed time: v6's `first` was 1.5 s of travel)
 *   react    THE REACTION RULE: every car is in view at least this many ticks before you reach it (1.5 s): the closing speed is held so a car
 *            whose centre is SEE ahead is ≥ react ticks of closing from your nose (+ no car ever comes onto the road inside SEE of a player)
 *   seeCm    SEE: how far up the road (your centre → a car's centre, along the road) the camera surely shows a car on an upright phone —
 *            the view measures it (sideways-lab.mjs --only=fair: the closest first-seen a stage) and fades every car in beyond it
 *   ahead    … a player this many ticks AHEAD of the pace still never sees a car come onto the road inside SEE (THE SIM: never more than
 *            a tick or two ahead)
 *   swBase7 · swLane7  v7's GAP RULE (the faster road: a lane move takes the same time, the corners come sooner — THE SIM's ace needed it)
 *   midFrom7 v7's middle lane from this stage (2 = stage 3 — v6's `midFrom` 3 = stage 4); the PAIRS a stage sooner too: the table's `tp`
 * P6B — THE SEE LINE (v8 — `TUNE.line`; Bill: a car faded in 1 – 2 car lengths ahead right off a GEAR UP — he drove the inside line, AHEAD of
 * the pace, where v7's proofs never looked): measured from THE PLAYER'S OWN CAR, never the pace (traffic.js#trafficSee):
 *   lineCm   a car comes onto this run's road only when its REAR is at least this far ahead of your NOSE (72 m — its centre then past the
 *            view's far fade, cars.js FAR_IN 74 m: never inside the picture on its first frame — the semi's whole 15 m counted) …
 *   lineT    … and at least this many ticks of TRAVEL at the stage's speed (1.5 s — ≤ 55 m at the top speed today: the 72 m binds)
 * P6B's add-on — THE PLAYER'S ANCHOR + THE OWN PRUNE (v8 — `TUNE.anchor`; Bill: "for a while there were no cars at all" + a 142 off the board):
 *   anchorCm a stage's pattern is timed when THE RUN'S OWN CAR passes this far before the bridge's far end (160 m: the road is built 320 m
 *            ahead on every engine, so the pattern is always there; a car already past A then is ≥ 150 m away — ON for THE SEE LINE)
 *   pruneCm  THE OWN PRUNE: when your car is this far before the stage's exit (280 m — the exit is known by 308 m on every engine), a car you
 *            would not reach before the exit comes off …
 *   pruneLag … with this many ticks of slack (0.5 s — the drift over the last 280 m: THE SIM's drivers lose far less)
 */
export const TRAFFIC = Object.freeze({ midFrom: 3, first: 180, horizon: 2700, swBase: 24, swLane: 54, exitCm: 1200, lag0: 30, lagPer: 36, lagMax: 300, corrCm: 80, nearCm: 140, trailCm: 240, maxCars: 32, slots: 4,
  clear: 150, react: 90, seeCm: 4600, ahead: 60, midFrom7: 2, swBase7: 28, swLane7: 62, lineCm: 7200, lineT: 90,
  anchorCm: 16000, pruneCm: 28000, pruneLag: 30 });
/** THE CARS' BOXES (cm — half length · half width), a little inside the drawn models (10 cm a side, 15 cm an end). P4C's ADD-ON (the
 *  owner: "the truck with the trailer + the cop cars look the best in JAYWALK") — JAYWALK's Kenney car kit: 0 SUV · 1 sports car · 2
 *  delivery van · 3 THE COP CAR · 4 THE SEMI (cab + trailer: its WHOLE length, 15.2 m — the long one, the hardest to pass; THE GAP RULE
 *  counts all of it). The cars are smaller than yours (2.1 – 2.35 m wide; the semi 2.6): a lane is 4 – 4.8 m, your car 2.8 m wide */
export const KINDS = Object.freeze([[183, 100], [191, 95], [240, 107], [212, 100], [745, 120]].map(r => Object.freeze(r)));
export const K_TRUCK = 4, K_SEMI = 4, K_COP = 3;
/** THE MIX (seeded): a car is THE SEMI the row's `tt` percent of the time, THE COP CAR `COP_PCT` percent, the fill (SUV · sports · delivery)
 *  the rest, a third each — the semis + the cop cars are the most common */
export const COP_PCT = 32;
/** YOUR CAR's box (cm — half length · half width): the model is 5.5 × 2.8 m (car.js — CAR_SCALE); the box is 25 cm inside it at either
 *  side, 15 cm at either end (a squeeze that LOOKS clean is clean) */
export const CAR_BOX = Object.freeze([260, 115]);
/**
 * HOT STREAK (P4D — streak.js; docs/sideways.md "HOT STREAK"): LOOK + SOUND ONLY — never the rules' speed, the score, the hash or a board.
 *   at      the levels: HOT · ON FIRE · NUCLEAR from these counts
 *   box     the car's MODEL half box (cm — half length · half width: car.js's 5.5 × 2.8 m — the sparks' own reach, not the rules' CAR_BOX)
 *   wallCm  the barrier's foot, past the painted edge line (view.js#SHOULDER — 1.6 m)
 *   gapCm   a SCRAPE: the outermost corner within this of the barrier (fx.js's sparks: 10 cm) · offCm  … over once it is this clear (42 cm)
 */
/** P6 — THE FAR FADE (cars.js FAR_IN · FAR_D — the view's; here so THE SEE LINE's proofs read them in Node): a car is INVISIBLE from this
 *  many metres up the road from your car (its centre, along the road) and whole by FAR_IN − FAR_D */
export const CAR_FAR = Object.freeze([74, 18]);
export const STREAK = Object.freeze({ at: Object.freeze([3, 6, 10]), box: Object.freeze([275, 140]), wallCm: 160, gapCm: 10, offCm: 42 });

/**
 * 7A — JUMPS (v10 — `TUNE.jump`; docs/sideways.md "JUMPS (7A)"; the owner's picks: docs/games/plan.md "SIDEWAYS — 7A"). A glowing RAMP in ONE of
 * the three lanes before a BROKEN GAP across the whole deck, on ONE straight of a stage — AT MOST ONE a stage, from stage 3. FORGIVING: any
 * part of the car over the ramp launches it at the lip; it flies STRAIGHT along the road for `air` ticks (the same every time — no steering
 * in the air, the input still logged), then lands and drives on. Over the lip WITHOUT the ramp = off the broken edge: OUT, cause 'jump'
 * ("MISSED THE JUMP"). PURE + integers: f(seed, stage), never Math.random — the same jumps for every phone of a match + the judge.
 *   from     the ROAD's stage (0-based: the course's stage + the lab's `from`) from which a stage may carry a jump (2 = stage 3)
 *   pct      the run's FIRST such stage always has one; every later stage this percent of the time (its own seeded dice — 7B's cop chase
 *            takes stages without a jump: never both)
 *   k0 k1    the jump's straight is the one in front of the stage's k-th corner (seeded k0 … k1; the bridge's straight is the 1st's) — a
 *            straight that starts inside THE CLEAR STRETCH after the bridge (TRAFFIC.clear ticks of travel), or one in front of a HAIRPIN,
 *            passes the jump on to the next corner (none left = no jump this stage)
 *   runT     the RUN-UP: ticks of travel at the stage's speed from the straight's start to the ramp's lip (1.6 s — out of the corner, into the
 *            lane; the ramp + the gap are on the screen well before: THE SEE LINE's 1.5 s)
 *   rampCm   the ramp's length (its far end = the lip) · gapCm THE BROKEN GAP after the lip (2 car lengths)
 *   air      ticks in the air (1 s — 31 m at stage 3's speed: the gap is 11)
 *   afterT   ticks of straight after the landing before the next corner (1.1 s — "lands → drifting again")
 *   ease     in the air the nose eases onto the road: this share (/ 256) of its gap a tick (it lands pointing up the road)
 * A jump stage's TRAFFIC is laid from the end of the jump's straight (its anchor moves there — NO traffic from the run-up to the landing).
 * 7B — THE LANE CALL (the owner: "I don't really like that camera pullback" — the jump camera is gone; the jump stays fair in the NORMAL camera):
 *   callT    glowing ARROWS painted in the ramp's lane start this many ticks of TRAVEL (at the jump's own speed) before the RAMP's start (2 s)
 *   seeCm    the NORMAL camera's sure view up the road from the car's centre on an upright phone (the lab measures it — `--only=lanecall`): THE
 *            SEE LINE for a jump = the first arrow on the screen ≥ `seeT` ticks before the ramp (proven: tests/sideways-lanecall.test.mjs)
 *   seeT     … 1.5 s
 * (look only — the arrows are never a rule: the course's samples, the car + the hash are 7A's)
 */
export const JUMP = Object.freeze({ from: 2, pct: 50, k0: 3, k1: 4, runT: 96, rampCm: 900, gapCm: 1100, air: 60, afterT: 66, ease: 24, callT: 120, seeCm: 2400, seeT: 90 });

/**
 * 7B — THE COP CHASE (v11 — `TUNE.chase`; docs/sideways.md "THE COP CHASE (7B)"; the owner's picks: docs/games/plan.md "SIDEWAYS — 7B"). From
 * stage 3, on a stage WITHOUT a jump (7A's jump stages keep theirs: never both), AT MOST ONE chase a stage: the stage's CHASE COP is the FIRST
 * car of its traffic pattern of a cop's size or smaller (`kinds` — SUV · sports car · cop car; it is DRAWN as the cop car whatever it was laid
 * as: its rules box is never bigger than the cop's model — a look that can only forgive) whose PASS POINT (where a car on the stage's pace
 * passes it) is past THE CLEAR STRETCH, with `c0` … `c1` of the stage's corners still to come, no HAIRPIN within `hairCm` of it, and its own
 * seeded dice (the seed, the stage, the car) under `pct` — f(seed): THE SAME COP for every phone of a match + the judge (traffic.js#chaseCop).
 * When YOUR car passes that cop he LIGHTS UP and the chase is on. THE GAP (whole points — engine.js#chaseStep): it starts at `gap0` + `gapK`
 * for every corner still to come (a longer chase starts further back), closes `close` a tick; each PERFECT pushes him back `pf`,
 * each NEAR MISS `nm`; a barrier SCRAPE (the streak's own test) lets him jump `scrape` closer; never more than `gapMax`. THE GAP ≤ 0 = he
 * CATCHES you: OUT, cause 'cop' — "BUSTED". The next BRIDGE = he gives up: ESCAPED (an event — HOT STREAK + `streak`, look only); the score
 * stays CORNERS. He drives THROUGH traffic (the view's — no rule ever reads where he is drawn). PURE + integers. Tuned with THE SIM: a decent
 * driver escapes most chases, a first-timer struggles, the ace is never busted (docs/sideways.md "THE COP CHASE — THE NUMBERS").
 *   from     the ROAD's stage (0-based: the course's + the lab's `from`) from which a stage may carry a chase (2 = stage 3)
 *   pct      a cop that fits lights up this percent of the time (its own dice) — else the next one that fits
 *   c0 c1    the stage's corners still to come at the pass point (the stage's last corner is THE RETURN, then the bridge)
 *   hairCm   no chase starts from 12 m behind a hairpin's first sign to this far before it ("never right before a hairpin")
 *   clearT   … nor inside THE CLEAR STRETCH: the pass point ≥ this many ticks of travel past the bridge (2.5 s — TRAFFIC.clear)
 */
/* THE LATE GAME (v12 — `TUNE.late`; docs/sideways.md "THE LATE GAME (v12)"):
 *   lateFrom THE LATE CHASE: from this ROAD stage (9 = stage 10) a stage whose jump was planned may carry a chase too (its traffic — and so its
 *            cop — comes on after the landing: never a chase over a jump) …
 *   lateQ    … and the cop closes a little faster every stage from it: THE GAP closes (16 + lateQ × k) / 16 a tick (16ths — a fraction
 *            carried tick to tick, integers), k = the road stage − lateFrom + 1, never more than lateK (stage 15 — from there the chase is
 *            the same: THE SIM's ace, every corner its best, was BUSTED on the endless road when it kept climbing — never unescapable)
 *   lateG    … and starts this much closer every stage from it (its start gap = gap0 + gapK a corner to come − lateG × k)
 * THE SHAKE (Bill's idea — the owner: yes): during a chase a NEAR MISS (THE NEAR MISS's own test) puts the cop on your line — he can slam
 * into the car you just threaded: THE WRECK = the chase ends ESCAPED (the same event, HOT STREAK + `streak`, look only — no bonus). A seeded
 * die (the seed, the car, the tick — the same for the judge) under shk0 % for a pass at the near miss's widest air (TRAFFIC.nearCm) rising to
 * shk1 % for a pass with no air at all: the closer the pass, the better the chance. ONLY a near miss in a chase can wreck him */
export const CHASE = Object.freeze({ from: 2, pct: 100, c0: 2, c1: 7, hairCm: 6000, clearT: 150, kinds: 11, gap0: 350, gapK: 130, gapMax: 1600, close: 1, pf: 240, nm: 160, scrape: 320, streak: 3,
  lateFrom: 9, lateQ: 2, lateK: 5, lateG: 20, shk0: 15, shk1: 75 });
/** 7B — the kinds a CHASE COP may be laid as (a bit mask of tuning.js#KINDS: 1 SUV · 2 sports car · 8 THE COP CAR — never the van (its box is
 *  longer than the cop model) or the semi) */

/**
 * v13 — GOLD GEMS (`TUNE.gem`; docs/sideways.md "v13 — GOLD GEMS + SMART TRAFFIC"; the owner's brief: docs/games/plan.md). FIXED on the road,
 * a corner apart now and then (never a pattern you can count): the course lays them as it draws a corner (course.js#gemCorner — their own dice,
 * f(seed): never the road's or the traffic's). Driving THROUGH one = +1 CORNER (the score is ONE number — engine.js#gemStep); passing it by costs
 * nothing. Always on a slightly risky line:
 *   THE INSIDE  at the corner's middle sample, `inPct` % of the half width toward its INSIDE (the tight line)
 *   THE SQUEEZE beside a traffic car's PASS POINT (where a car on the stage's pace passes it — traffic.js#gemBeside, a pattern number) in the
 *               lane next to it, `nearCm` toward it: grab it = a near miss
 *   every0 … every1  corners from one gem to the next (seeded) · start  the run's first gem waits this many corners (+ its dice) ·
 *   tpct  a gem whose corner has a car's pass point in reach is THE SQUEEZE this percent of the time · winCm  … the reach: from this far before
 *   the corner's first sample to its last · rCm  a grab: your centre within your box's half width + this of the gem's line as you cross it
 */
export const GEM = Object.freeze({ every0: 5, every1: 9, start: 3, inPct: 55, nearCm: 50, tpct: 55, winCm: 6000, rCm: 35 });
/** the gems the course keeps (a ring — a few lie ahead at most: one every ~7 corners) */
export const GEMS = 32;

/**
 * v13 — SMART TRAFFIC (`TUNE.smart`; docs/sideways.md "v13 — GOLD GEMS + SMART TRAFFIC"). Two behaviours, decided ON THE PATTERN when a stage is
 * laid (traffic.js#trafficStage — their own dice, f(seed, stage): the pattern itself is v12's) and STARTED BY THE RUN'S OWN CAR (as THE SEE LINE —
 * traffic.js#trafficSee): when your NOSE comes within the stage's trigger distance of the car's REAR (`warn` + the move's ticks of closing +
 * `marginCm`, never past where the car is WHOLE on the picture — its centre ≤ CAR_FAR's 56 m from yours) it SIGNALS; `warn` ticks later it moves.
 *   THE LANE CHANGE  a single car (never a semi, never in a pair) signals (its blinker) then slides ONE lane over in `move` ticks (eased)
 *   THE BRAKE        a semi lights its CAUTION lights, then brakes: its speed falls `brakePct` % over `brakeT` ticks and holds there until it
 *                    has dropped `brakeCm` behind the pattern (then it rolls on at the stage's speed — long behind you)
 * THE FAIRNESS RULES (the generator never lays a move that breaks one): ≥ `warn` ticks (1 s) of readable warning before any move · a move is
 * checked against THE GAP RULE as it would stand DURING the move (the car across both lanes) and AFTER it, with the gaps the pattern really
 * has (its die) — never into / never closing the only open lane, never two moved cars running · a brake only where the gap behind the semi
 * holds `brakeCm` more · never a car THE SEE LINE kept off · every car the engine can hit stays drawn (carsee.js reads the same numbers).
 *   from  the ROAD's stage (0-based — 3 = stage 4) the behaviours start on · lc0 lcK lcMax  a single car's lane change chance (%) at `from`,
 *   + per stage, its most · br0 brK brMax  a semi's brake chance (%) the same way
 */
export const SMART = Object.freeze({ from: 3, lc0: 8, lcK: 3, lcMax: 32, br0: 12, brK: 4, brMax: 44, warn: 60, move: 48, marginCm: 1000, brakePct: 36, brakeT: 60, brakeCm: 1400 });
