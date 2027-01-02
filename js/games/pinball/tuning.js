// PINBALL — EVERY NUMBER TO TUNE (docs/pinball.md "THE NUMBERS"). PURE, no imports. Lengths mm, speeds m/s, times s; the engine turns them into whole numbers once.
// The places of things are in table.js.
/** the name of these rules + this table: a change of either = a new one (best scores, kept games: lab.js, record.js) */
export const RULES = 'P3B';
export const HZ = 480;                       // steps a second
export const TABLE = Object.freeze({ w: 457, h: 1120, ball: 13.5 });   // (the ball: its radius)
export const PULL = 0.79;                    // what a rolling ball gains a second, straight down the table (a slope of 6.5 degrees)
export const DRAG = 0.00012;                 // the part of its speed a rolling ball loses a step
export const CAP = 4;                        // no ball is ever faster

/** THE FLIPPERS: real turning bodies. Angles in degrees from level, up = +. They speed up evenly from rest, never at a constant speed */
export const FLIP = Object.freeze({ len: 62, base: 9.5, tip: 6, rest: -30, up: 22, tUp: 0.048, tDown: 0.06, keep: 0.5, grip: 0, most: 2.9 });   // (keep: while it turns; one that stands still: BOUNCES · most: no ball leaves a turning flipper faster)

/** WHAT A THING GIVES BACK: keep = the part of the speed straight into it · less = how much of that a hit loses for every m/s · grip = what it takes of the speed along it */
export const MAT = Object.freeze({
  rubber: { keep: 0.5, less: 0.1, grip: 0.06 }, metal: { keep: 0.35, less: 0.02, grip: 0.04 }, flare: { keep: 0.35, less: 0, grip: 0, turn: 0.9 }, ramp: { keep: 0.3, less: 0, grip: 0.02 },
  post: { keep: 0.3, less: 0, grip: 0.02 }, target: { keep: 0.35, less: 0.04, grip: 0.06 }, sling: { keep: 0.4, less: 0.05, grip: 0.04, kick: 0.9, from: 0.35 }, bumper: { keep: 0.4, less: 0, grip: 0, kick: 1.3, from: 0.1 }, gate: { keep: 0.3, less: 0, grip: 0 }, lanegate: { keep: 0.35, less: 0, grip: 0 },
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
/** the two kickbacks in the side lanes */
export const KICKBACK = 2;
/** a ball that lies still where it can't be hit: a push after this long, back to the plunger after this long again */
export const STUCK = Object.freeze({ push: 3, back: 3, speed: 0.35, room: 4 });

/** THE GAME */
export const BALLS = 3, SAVE = Object.freeze({ time: 20, grace: 2, wait: 0.5 });
export const PTS = Object.freeze({ lit: 5000, shot: 1000, target: 500, lane: 500, bumper: 100, sling: 10, skill: 2000, jackpot: Object.freeze([10000, 15000, 20000]), super: 50000, hole: 1500, spin: 100 });

/** FREE THE ALIEN: hits a clamp needs (ship 1, every later one) · things come up again only when no ball is this near (mm) */
export const SHIP = Object.freeze({ first: 1, later: 2, near: 20 });
/** THE BEAM: how long it lifts a ball · the ship lets a ball out: down, to the left (the first one), the second one this much later, none while a ball is this near (mm) */
export const GIVE = Object.freeze({ lift: 1.2, down: 0.2, left: 0.15, gap: 0.8, room: 40 });
/** TWO BALLS: what a hit of two keeps · every lost ball comes back for so long (+ the saver's grace) */
export const TWO = Object.freeze({ keep: 0.8, save: 15 });
/** HE IS FREE: door = the dome stands open, fly = he is gone, land = so much later the next ship stands */
export const FREED = Object.freeze({ door: 0.7, fly: 2, land: 0.9 });
/** THE BUNKER HOLE holds a ball, then throws it out: down, to the right */
export const BUNKER = Object.freeze({ hold: 1, down: 0.3, right: 0.05 });
/** THE SPINNER: what a ball keeps · turns a second for every m/s · winds down in about this many seconds · still under so many turns a second */
export const TWIRL = Object.freeze({ keep: 0.96, turns: 5.4, down: 0.6, still: 0.4 });
