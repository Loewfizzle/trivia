// PINBALL — EVERY NUMBER TO TUNE (docs/pinball.md "THE NUMBERS"). PURE, no imports. Lengths mm, speeds m/s, times s; the engine turns them into whole numbers once.
// The places of things are in table.js.
export const HZ = 480;                       // steps a second
export const TABLE = Object.freeze({ w: 457, h: 1120, ball: 13.5 });   // (the ball: its radius)
export const PULL = 0.79;                    // what a rolling ball gains a second, straight down the table (a slope of 6.5 degrees)
export const DRAG = 0.00012;                 // the part of its speed a rolling ball loses a step
export const CAP = 4;                        // no ball is ever faster

/** THE FLIPPERS: real turning bodies. Angles in degrees from level, up = +. They speed up evenly from rest, never at a constant speed */
export const FLIP = Object.freeze({ len: 62, base: 9.5, tip: 6, rest: -30, up: 22, tUp: 0.035, tDown: 0.06, keep: 0.5, grip: 0 });   // (keep: while it turns; one that stands still: BOUNCES)

/** WHAT A THING GIVES BACK: keep = the part of the speed straight into it · less = how much of that a hit loses for every m/s · grip = what it takes of the speed along it */
export const MAT = Object.freeze({
  rubber: { keep: 0.5, less: 0.1, grip: 0.06 }, metal: { keep: 0.35, less: 0.02, grip: 0.04 }, flare: { keep: 0.35, less: 0, grip: 0, turn: 0.9 }, ramp: { keep: 0.3, less: 0, grip: 0.02 },
  target: { keep: 0.35, less: 0.04, grip: 0.06 }, sling: { keep: 0.4, less: 0.05, grip: 0.04, kick: 0.9, from: 0.35 }, bumper: { keep: 0.4, less: 0, grip: 0, kick: 1.3, from: 0.1 }, gate: { keep: 0.3, less: 0, grip: 0 }, lanegate: { keep: 0.35, less: 0, grip: 0 },
});
/** THE TWO BOUNCES he can choose (docs/pinball.md "THE BOUNCE"): a part of the game's seed data, its replay + its hash. still = what a flipper that stands still gives back · mat = what is different from MAT.
 *  Never rubber under 0.5: with 0.4 the ball circled in the bumpers for ever */
export const BOUNCES = Object.freeze({ calm: { still: 0.25, mat: {} }, calmest: { still: 0.2, mat: { metal: { keep: 0.3 }, target: { keep: 0.3 }, sling: { keep: 0.35, kick: 0.7, from: 0.5 } } } });
/** THE BUMPERS TIRE: each hit of one visit kicks this much weaker than the last, never under the least; fresh again once the ball is below y (percent) */
export const TIRE = Object.freeze({ by: 0.85, least: 0.3, fresh: 42 });
/** THE ONE-WAY GATES under the top lanes: a ball from below gets this part of its speed back (the dice), + a stray to the side, a part of its speed too */
export const LANEGATE = Object.freeze({ from: 0.3, to: 0.4, stray: 0.12 });
/** under this speed a thing gives nothing back: the ball rolls on it · slower than this between two things = it lies still */
export const SOFT = 0.08, STILL = 0.003;
/** how far a bumper's + a slingshot's kick strays to the side (a part of it, the seed's dice) */
export const STRAY = 0.06;

/** THE RAMPS: how high the crest is (mm) · THE RAILS: as fast as this at most, never slower than that */
export const RAMP = Object.freeze({ high: 64 }), RAIL = Object.freeze({ most: 0.8, least: 0.2, ease: 48, end: 16 });
/** THE LOOPS: coming down a loop's lane everything faster than this is braked softly, a part (1 / ease) of what is too much a step */
export const LOOP = Object.freeze({ out: 1.25, ease: 36 });

/** THE PLUNGER: from nothing to full in `full` seconds · throws = how far it is pulled (0 … 1) → how fast the ball goes: the three top lanes lie between
 *  1.276 and 1.359 m/s, each gets its own flat piece (the right one first, then the middle, then the left) · again = a saved ball is thrown somewhere in here */
export const PLUNGE = Object.freeze({ full: 1.4, throws: [[0, 1.1], [0.1, 1.272], [0.36, 1.32], [0.4, 1.3275], [0.6, 1.336], [0.68, 1.354], [0.84, 1.3585], [1, 2.1]], again: [0.12, 0.8] });
/** the kickback in the left outlane */
export const KICKBACK = 2.5;
/** a ball that lies still where it can't be hit: a push after this long, back to the plunger after this long again */
export const STUCK = Object.freeze({ push: 3, back: 3, speed: 0.35, room: 4 });

/** THE GAME */
export const BALLS = 3, SAVE = Object.freeze({ time: 20, grace: 2, wait: 0.5 });
export const PTS = Object.freeze({ lit: 5000, shot: 1000, target: 500, lane: 500, bumper: 100, sling: 10, skill: 2000 });
