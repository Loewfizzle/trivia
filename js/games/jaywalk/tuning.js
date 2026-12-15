// JAYWALK — THE TUNING (H1 — docs/jaywalk.md): every number of the rules in ONE place. PURE, no imports, no DOM.
// The long notes: docs/games/jaywalk-notes.md

/** THE FIXED STEP: the rules count TICKS, never milliseconds — 60 a second. (The view turns its frame clock into ticks; the rules never read a clock.) */
export const TICK_HZ = 60;
export const TICK_MS = 1000 / TICK_HZ;
/** fixed point: 1 cell (a column's width = a lane's depth) = FP units */
export const FP = 1000;
export const COLS = 9;
export const WIDTH = COLS * FP;
export const MID_COL = 4;

/** A HOP: 8 ticks = 133 ms (the snappy 120–150 ms feel). One more hop may be BUFFERED while one is in flight. */
export const HOP_TICKS = 8;
export const KID_HALF = 300;
export const LOG_GRACE = 150;

// ---- THE COURSE
export const CALM_LANES = 4;
export const STRETCH = 50;
/** THE FIXED LANDMARKS, every 50 lanes, in this order — then the loop again, harder (H5A: each one's lane is the GATEWAY into its AREA — below) */
export const LANDMARKS = Object.freeze(['THE DOCKS', 'THE FISH MARKET', 'THE RAIL YARD', 'THE BRIDGE', 'DOWNTOWN', 'THE CANAL', 'THE LIGHTHOUSE', 'THE AIRFIELD']);
export const LOOP_LANES = STRETCH * LANDMARKS.length;   // 400
/** J1 — SPLIT TIMES: the tick each multiple of this many lanes is FIRST reached (engine.js#land → the run's `sp`; the end card's boxes; the … */
export const SPLIT_EVERY = 50;
/** the landmark AT this lane (null = none): lane 50 → THE DOCKS … 400 → THE AIRFIELD, 450 → THE DOCKS again */
export const landmarkAt = lane => (lane > 0 && lane % STRETCH === 0 ? LANDMARKS[(lane / STRETCH - 1) % LANDMARKS.length] : null);

/** THE DIFFICULTY CURVE — the SAME on every course: HEAT by lane index, 0 at the start → 1000 at lane 400 → on up through the loop (the cap 1600 = lane 640) */
export const HEAT_FULL = 1000;
export const HEAT_MAX = 1600;
export const heatAt = lane => { const h = Math.floor(lane * HEAT_FULL / LOOP_LANES); return h > HEAT_MAX ? HEAT_MAX : h < 0 ? 0 : h; };
/** a → b as the heat goes 0 → 1000 (past 1000 it keeps going: the loop is harder), integers */
export const byHeat = (a, b, heat) => a + Math.floor((b - a) * heat / HEAT_FULL);

/** the lane MIX's weights by heat [at 0, at 1000] — and the first lane each kind may appear on */
export const MIX = Object.freeze({
  grass: [46, 20],
  road: [42, 40],
  water: [12, 26],
  rail: [0, 14],
});
export const FIRST = Object.freeze({ road: CALM_LANES, water: 12, rail: 25, ufo: 100, flight: 150 });
/** J2 — EVEN STARTS (COURSE RULES v2 only — versions.js; v1 never reads this): the opening (lanes CALM_LANES … STRETCH − 1) never runs … */
export const EVEN = Object.freeze({ grassRun: 2, grassPer10: 5, hazardRun: 3 });
export const WATER_RUN_MAX = 3;
export const RAIL_RUN_MAX = 3;

/** THE AREAS (H5A — the owner, Nov 16): a new area every 50 lanes — the stretch that BEGINS at a landmark's lane IS that place (lanes … */
export const AREAS = Object.freeze([
  Object.freeze({ name: 'THE DOCKS', mix: Object.freeze([120, 70, 170, 60]) }),          // water + the piers
  Object.freeze({ name: 'THE FISH MARKET', mix: Object.freeze([135, 90, 130, 50]) }),
  Object.freeze({ name: 'THE RAIL YARD', mix: Object.freeze([90, 60, 40, 420]) }),       // more trains
  Object.freeze({ name: 'THE BRIDGE', mix: Object.freeze([35, 130, 190, 30]) }),         // water with roads
  Object.freeze({ name: 'DOWNTOWN', mix: Object.freeze([80, 190, 25, 60]), cars: 1, gap: 65 }),   // roads + heavier traffic
  Object.freeze({ name: 'THE CANAL', mix: Object.freeze([80, 60, 230, 40]) }),           // more water
  Object.freeze({ name: 'THE LIGHTHOUSE', mix: Object.freeze([150, 60, 170, 40]) }),     // water + the rocks
  Object.freeze({ name: 'THE AIRFIELD', mix: Object.freeze([110, 120, 30, 50]), flight: 2 }),     // more flight paths
]);
export const NO_LEAN = Object.freeze({ name: '', mix: Object.freeze([100, 100, 100, 100]) });
/** the area AT this lane: −1 = the opening (lanes 0–49), else 0 … 7 (the index into AREAS / LANDMARKS) */
export const areaIndex = lane => { const s = Math.floor(lane / STRETCH); return s < 1 ? -1 : (s - 1) % LANDMARKS.length; };

/** ROAD: the cars' speed (FP a tick) [slowest, fastest] at heat 0 → 1000; their lengths; the gaps */
export const ROAD = Object.freeze({
  vMin: [22, 45], vMax: [38, 105],
  lens: [1000, 1000, 1000, 2000, 2000, 3000],
  cars: [2, 4],
  gapMin: 2600, gapVTicks: 26,
  gapExtra: [5200, 2400],
});
/** WATER (H3 — the owner, Nov 16): every log its OWN LENGTH, 1–4 cells, from the seed — long logs more common early, short ones later (the … */
export const WATER = Object.freeze({
  vMin: [16, 34], vMax: [26, 62],
  lenW: [[4, 14, 36, 46], [30, 40, 22, 8]],
  oneV: 44,
  logs: [3, 3],
  gapShort: [900, 1500], shortOf: 380,
  gapMin: 1400, gapExtra: [1400, 2600],
});
/** RAIL: a train is a TELL (the signal lights) then a fast, long body; the lap in ticks by heat */
export const RAIL = Object.freeze({ tell: 60, len: 14000, v: 750, period: [[300, 480], [170, 300]] });
/** THE FLIGHT PATH: THE BLACKBIRD — its tell ≥ 1.5 s (the radio crackle + the runway lights), then a split-second pass */
export const FLIGHT = Object.freeze({ lanes: 2, tell: 108, len: 3000, v: 1000, period: [[420, 600], [330, 480]], chance: [300, 450] });
/** THE UFO: a slow diagonal drift over a zone of grass + road lanes; its beam circle on the ground = the warning */
export const UFO = Object.freeze({ lanes: 8, r: 1250, vx: [14, 24], vy: [7, 13], chance: [320, 450] });
export const MIN_TELL_TICKS = 90;
/** … */
export const RUNWAY = Object.freeze({
  first: 120, tell: 72, tellMin: 72, trail: 42, jitter: 6, periodMin: 180,
  v: Object.freeze([200, 250, 340]), len: 3000,
  gap: Object.freeze([18, 0]), slack: 24, wait: 216,
  // (the stagger: the ticks between one lane's jet and the next, [fewest, 0 = the lap shared evenly] · a layout leaving under `slack` start ticks a lap with a way across is not used — course.js#runwaySlack)
  period: Object.freeze([Object.freeze([240, 360]), Object.freeze([180, 270])]),
  four: Object.freeze([250, 750]),
  chance: Object.freeze({ s2: 420, mid: 560, deep: 760, two: 450 }),
  ufo: Object.freeze({ s2: 380, mid: 300, deep: 240 }),
  airfield: 4,
});

/** GRASS: obstacles (never on the centre column, never beside a water lane): how many, by heat */
export const GRASS = Object.freeze({ obstacles: [[0, 3], [1, 5]] });

// ---- THE WALL (night: THE BLACKOUT · day: a FOG BANK) — its front edge in lane FP; a kid whose centre it passes is caught
export const WALL = Object.freeze({
  start: -8 * FP,
  delay: 180,
  behind: 5,
});

/** THE MODES — the wall's pace (FP a tick) + its speed-up, THE MOTHERSHIP's tick (cap: 0 = never). All tunable here. … */
export const MODES = Object.freeze({
  solo: Object.freeze({ wall: { base: 10, rampAt: 0, rampTicks: 0, max: 10 }, cap: 0 }),
  match: Object.freeze({ wall: { base: 10, rampAt: 4 * 60 * TICK_HZ, rampTicks: 2 * 60 * TICK_HZ, max: 30 }, cap: 6 * 60 * TICK_HZ }),
  daily: Object.freeze({ wall: { base: 10, rampAt: 3 * 60 * TICK_HZ, rampTicks: 2 * 60 * TICK_HZ, max: 30 }, cap: 5 * 60 * TICK_HZ }),
});
export const MODE_IDS = Object.freeze(Object.keys(MODES));
/** JAYWALK ENDLESS (Dec 2 — COURSE RULES v3, versions.js; docs/jaywalk.md "ENDLESS"): THE CEILING — 30:00 of play, never felt: a match /
 *  daily run on v3 ends here AS IT STANDS (cause `cap` — OFF THE CHARTS; FREEFALL's rule). Far past any human at the blackout's full pace */
export const CEILING = 30 * 60 * TICK_HZ;
/** v3's modes: the course + the wall are v2's to the tick; a match / the daily has NO cap (a run ends only at its out) — THE MOTHERSHIP comes
 *  at the old tick (`ship`) as an EVENT (a flyby + its card, never an end); `ceil` = THE CEILING. Solo is unchanged (it never had a clock) */
export const MODES_V3 = Object.freeze({
  solo: MODES.solo,
  match: Object.freeze({ wall: MODES.match.wall, cap: 0, ship: MODES.match.cap, ceil: CEILING }),
  daily: Object.freeze({ wall: MODES.daily.wall, cap: 0, ship: MODES.daily.cap, ceil: CEILING }),
});
/** a mode's row on a course version: v1 + v2 = MODES (frozen), v3 = MODES_V3 */
export const rulesOf = (mode, cv = 1) => (cv >= 3 ? MODES_V3 : MODES)[mode];
/** THE MOTHERSHIP's tick in a mode on a version (0 = never — solo): v1 / v2 = the cap (it ends the run) · v3 = the flyby's (the run goes on) */
export const shipTick = (mode, cv = 1) => { const M = rulesOf(mode, cv); return M ? M.cap || M.ship || 0 : 0; };
/** the last tick a run in this mode on this version can be played to (0 = none — solo): the cap (v1 / v2) or THE CEILING (v3) */
export const endTick = (mode, cv = 1) => { const M = rulesOf(mode, cv); return M ? M.cap || M.ceil || 0 : 0; };
/** the wall's pace at a tick (FP a tick): still for the delay, the base, then the ramp to its max */
export function wallPace(mode, tick) {
  const w = MODES[mode].wall;
  if (tick < WALL.delay) return 0;
  if (!w.rampAt || tick <= w.rampAt) return w.base;
  const p = w.base + Math.floor((tick - w.rampAt) * (w.max - w.base) / w.rampTicks);
  return p > w.max ? w.max : p;
}

// ---- THE HOP LOG's BOUNDS (the server's verify + the phone's recorder share them)
export const DIRS = Object.freeze(['u', 'l', 'r', 'd']);
export const MIN_INPUT_GAP = 2;
export const MAX_INPUTS_PER_SEC = 20;
export const MAX_LOG = 60000;
export const SEED_MAX = 64;

// ---- THE CLOCK (H3 — the anti-cheat: a run is played ON the server's clock; tick 0 = GO, a server timestamp the rules enforce. Every …
export const CLOCK = Object.freeze({
  ahead: 2 * TICK_HZ,
  behind: 8 * TICK_HZ,
  drop: 75 * 1000,
  catchUp: 15 * 1000,
  jitter: 6,
  flushMs: 1000,
  flushMatchMs: 120,
  chunkMax: 400,
  chunks: 10000,                           // (c/0 … c/9999)
});
/** THE LOCKDOWN (D6 — docs/jaywalk.md "THE WRITE BOUND"): a DAILY try's node — at most DAILY_CHUNKS chunks of DAILY_CHUNK_MAX characters (the
 *  biggest honest try measured: 1,790 chunks · 118 characters); the daily's writer splits at it; the server + the rules refuse past either */
export const DAILY_CHUNKS = 2400, DAILY_CHUNK_MAX = 200;

/** the hit causes, the run's states */
export const CAUSES = Object.freeze(['car', 'water', 'train', 'edge', 'blackbird', 'ufo', 'wall', 'cap']);   // (`cap` = v3's CEILING — OFF THE CHARTS)
