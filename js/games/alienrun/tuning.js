// THE ALIEN RUNNER — EVERY NUMBER TO TUNE (docs/alienrun.md). Pure: no three.js, no DOM.
// UNITS: 60 ticks a second. A distance along the track (`d`) counts in 1/60 mm, so a speed in mm/s is exactly what one tick adds. Sideways + up: mm.
export const M = 60000;                       // one meter of track
export const HZ = 60;
export const sec = s => Math.round(s * HZ);   // seconds → ticks

// ---- THE STAGES: the speed at the start + at the end (mm/s, trip 1), the seconds the first trip takes. `parts` = where a stage changes (shares of its time).
export const STAGES = Object.freeze([
  { id: 'moon', name: 'THE MOON', v0: 15000, v1: 19000, s: 40, parts: [0.5, 1] },
  { id: 'flight', name: 'THE FLIGHT', v0: 28000, v1: 34000, s: 40, parts: [0.3, 0.55, 1] },   // space junk 12 s · the station 10 s · re-entry 18 s
  { id: 'crash', name: 'THE CRASH', v0: 34000, v1: 18000, s: 3, join: true },
  { id: 'farm', name: 'THE FARM', v0: 18000, v1: 21000, s: 40, parts: [0.5, 1] },
  { id: 'ny', name: 'NEW YORK', v0: 20000, v1: 24000, s: 40, parts: [0.5, 1] },
  { id: 'ts', name: 'TIMES SQUARE', v0: 23000, v1: 26000, s: 30, parts: [2 / 3, 1] },          // 20 s dense, then 10 s clear to the steps
  { id: 'beam', name: 'THE BEAM', v0: 26000, v1: 15000, s: 3, join: true },
]);
export const MOON = 0, FLIGHT = 1, CRASH = 2, FARM = 3, NY = 4, TS = 5, BEAM = 6;
/** a trip's speed in percent: 100, 125, 150, then + 10 a trip, never above 200 */
export const tripPct = trip => (trip <= 0 ? 100 : trip === 1 ? 125 : Math.min(200, 130 + trip * 10));

// ---- THE PACE: seconds between two forced moves, trip 1 from the start of a stage to its end; later trips one number a stage (trip 2, 3, 4 …; the last one stays). The fair gaps below win over it
//      (R7: the farm + Times Square build from start to end; R8: New York too; no stage of a later trip is looser than the same stage one trip before)
export const PACE = Object.freeze({ moon: [1.8, 1.0], flight: [1.0, 0.92], farm: [1.03, 0.80], ny: [0.97, 0.82], ts: [0.92, 0.55] });
export const PACE_TRIP = Object.freeze({ moon: [0.90, 0.80, 0.70, 0.62], flight: [0.78, 0.70, 0.66, 0.62, 0.58], farm: [0.82, 0.78, 0.66, 0.60, 0.56], ny: [0.66, 0.60, 0.56], ts: [0.72, 0.68, 0.62, 0.56] });
/** HOW HARD the pieces are (1 … 3): on trip 1 from the start of a stage to its end, no reset at its half (R6); on a later trip from the start of every part to its end */
export const HARD = Object.freeze({ moon: [1, 2.6], flight: [1.8, 3], farm: [2.5, 3.8], ny: [1.6, 3.2], ts: [2.3, 4.2] });
export const HARD_TRIP = Object.freeze({ moon: [3, 2.5], flight: [3, 1], farm: [2.6, 3.2], ny: [3, 3], ts: [3, 3] });
/** never closer than this (s): trip 1 · trip 1 from New York on · trip 2 · after that */
export const MIN_GAP = Object.freeze({ one: 0.75, city: 0.66, two: 0.65, on: 0.55 });
export const AFTER_AIR = 0.25;       // he is down (or level) this long before the next forced move
export const COW_CLEAR = 1.0;        // all lanes clear after a bounce's landing
export const SEEN = 1.2;             // everything is in plain sight this long before it arrives
export const SETTLED = 0.85;         // a moving thing stands in its lane this long before (the rule: 0.8 at least)
export const LANDED = 1.25;          // the plane + the hopping astronaut are down before he has to read them: in the air they look like things to duck (the burning rocks fall on until SETTLED: on the ground they
                                     // would hide each other and slow the flight down; a bright mark shows their lane)
export const SWOOP = Object.freeze({ from: 2.3, h: 4500 });   // (R9: a drone comes down from this high, from this many seconds before him to LANDED)
export const FIRST_ROW = 2.0;        // the first obstacle after the start
export const JOIN_IN = 1.7, JOIN_OUT = 1.5;   // clear road after + before a stage's join

// ---- THE RUNNER
export const LANE = 1900;            // a lane's width (mm)
export const LANE_T = 8;             // ticks for one lane (0.13 s)
export const LANE_V = Math.ceil(LANE / LANE_T);
export const TALL = 1700, LOW = 800, WIDE = 250, DEEP = 200;   // his hit box: standing, ducking, half as wide, half as deep (he is drawn 1.8 m)
export const JUMP = Object.freeze({ moon: { h: 2200, t: 60 }, earth: { h: 1500, t: 36 } });
export const DUCK_T = 36, SLAM_T = 6;
export const BOUNCE = Object.freeze({ from: 1400, h: 3000, up: 30, t: 72 });   // 1.2 s from her back, always the same
export const EARLY = 9;              // a swipe this many ticks too early is kept (0.15 s)
// the UFO: its middle over the lane's floor, how far it climbs / dives, 0.7 s each (in, hold, out)
export const SHIP = Object.freeze({ y: 2200, half: 350, climb: 1700, dive: -1600, t: 42, ease: 11 });

// ---- SHIELDS + HITS
export const SHIELDS = 3, SLOW_T = 24, SLOW_PCT = 60, SAFE_T = 84;

// ---- FUEL CELLS
export const CELL_PTS = 10;
/** R9: every finished trip, as the beam begins */
export const TRIP_PTS = 500;
export const CELL_Y = 900;           // a cell's middle over the ground
export const CELL_REACH = Object.freeze({ d: 900, x: 900, y: 1150 });
export const CELL_STEP = 0.1;        // seconds between two cells of a row
// ---- THE BIG CELLS (R2): one counts as five. It hangs over a prop he jumps (or climbs over), lies under one he ducks (or dives under), stands at the top of a cow's bounce:
//      `over` / `under` = its middle over the ground; the reach is so small that nobody standing (or flying level) gets it, so big that the right move always does.
export const BIG = Object.freeze({ worth: 5, over: 2250, under: 340, x: 900, d: 900, up: 950, low: 450, top: 22, cow: 3450 });   // top + cow: ticks from her near face to the top of the bounce, its height there

// ---- THE CAMERA (the fairness check looks through it too): behind + above him, mm; how much of a lane change + of a jump it follows
export const CAM = Object.freeze({ h: 4850, z: 8300, lane: 0.6, jump: 0.25 });

// ---- THE PROPS. One prop, one rule: J jump · D duck · X change lane · B bounce. The HIT box (a little smaller than what is drawn): h0 … h1 over the ground,
//      hw = half its width, len along the road. `w` = neighbours in a row melt into ONE. `k` = how much faster (+) or slower (−) it comes than the road, in percent.
//      (kept small: a prop with a speed of its own must never drive through the one before it where he can see it)
//      `on` = it comes AT him (R8): far away it stands with the road, from ON_FROM seconds on it gathers speed, the last ON_FULL seconds it comes `k` percent faster than the road
//      `mv` = how it moves on the way in (course.js#poseOf), always by the DISTANCE to him.
export const ON_FULL = 1.2, ON_FROM = 2.0;
export const J = 1, D = 2, X = 3, B = 4;
export const RULE_WORD = Object.freeze(['', 'JUMP', 'DUCK', 'SWIPE', 'BOUNCE']);
export const KINDS = Object.freeze([
  { c: 'r', id: 'rock', name: 'A ROCK', rule: J, h0: 0, h1: 650, hw: 600, len: 900 },
  { c: 'L', id: 'lander', name: 'THE LANDER', rule: X, h0: 0, h1: 2750, hw: 640, len: 1500 },
  { c: 'd', id: 'dish', name: 'THE RADAR DISH', rule: D, h0: 1150, h1: 3300, hw: 700, len: 500, w: 1, mv: 'sweep' },
  { c: 'A', id: 'astronaut', name: 'AN ASTRONAUT', rule: X, h0: 0, h1: 2400, hw: 480, len: 600, mv: 'hop' },
  { c: 'B', id: 'buggy', name: 'A MOON BUGGY', rule: X, h0: 0, h1: 2350, hw: 640, len: 2400, k: 20, mv: 'slide' },
  { c: 's', id: 'satellite', name: 'A SATELLITE', rule: X, h0: 0, h1: 4600, hw: 620, len: 1400 },
  { c: 'S', id: 'satellite', name: 'A SATELLITE', rule: X, h0: 0, h1: 4600, hw: 620, len: 1400, mv: 'slide' },
  { c: 'b', id: 'fire', name: 'A BURNING ROCK', rule: X, h0: 500, h1: 4200, hw: 620, len: 1500, mv: 'fall' },
  { c: 'l', id: 'doorlow', name: 'A STATION DOOR', rule: J, h0: 0, h1: 2900, hw: 850, len: 500, w: 1 },
  { c: 'h', id: 'doorhigh', name: 'A STATION DOOR', rule: D, h0: 1450, h1: 6000, hw: 850, len: 500, w: 1 },
  { c: 'm', id: 'doorside', name: 'A STATION DOOR', rule: X, h0: 0, h1: 6000, hw: 700, len: 500, w: 1 },
  { c: 'f', id: 'fence', name: 'A FENCE', rule: J, h0: 0, h1: 780, hw: 800, len: 250, w: 1 },
  { c: 'c', id: 'cow', name: 'A COW', rule: B, h0: 0, h1: 1400, hw: 520, len: 2100 },
  { c: 'y', id: 'bale', name: 'A HAY BALE', rule: J, h0: 0, h1: 850, hw: 650, len: 800, k: 25 },
  { c: 'C', id: 'combine', name: 'THE COMBINE', rule: X, h0: 0, h1: 3100, hw: 750, len: 5400, k: 15, w: 1 },
  { c: 'P', id: 'duster', name: 'THE CROP DUSTER', rule: D, h0: 1150, h1: 2900, hw: 900, len: 1500, k: 150, w: 1, mv: 'dive' },
  { c: 't', id: 'taxi', name: 'A TAXI', rule: X, h0: 0, h1: 1650, hw: 660, len: 4200, k: 30, on: 1 },
  { c: 'T', id: 'taxi', name: 'A TAXI', rule: X, h0: 0, h1: 1650, hw: 660, len: 4200, k: 30, on: 1, mv: 'slide' },
  { c: 'q', id: 'barricade', name: 'A BARRICADE', rule: J, h0: 0, h1: 750, hw: 700, len: 350 },
  { c: 'u', id: 'bus', name: 'THE BUS', rule: X, h0: 0, h1: 4200, hw: 680, len: 9400, k: 30, on: 1 },
  { c: 'w', id: 'ball', name: 'THE WRECKING BALL', rule: X, h0: 0, h1: 1900, hw: 600, len: 1300, mv: 'swing' },
  { c: 'o', id: 'drone', name: 'A DRONE', rule: D, h0: 1150, h1: 2600, hw: 600, len: 700, mv: 'swoop' },
]);
export const KIND = Object.freeze(Object.fromEntries(KINDS.map((k, i) => [k.c, i])));
export const COW = KIND.c;
