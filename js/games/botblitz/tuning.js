// BOT BLITZ — EVERY NUMBER OF THE RULES (docs/botblitz.md "THE RULES" · "THE GUNS" · "THE ENEMIES"): integers only, FP = 1000 to the unit. Nothing here knows
// a frame, a clock or a screen; the view's own numbers live with the view.
export const TICK_HZ = 60;
export const TICK_MS = 1000 / TICK_HZ;
/** positions: 1000 = one unit */
export const FP = 1000;
/** the causeway: half its width between the rails */
export const LANE_HALF = 4500;
/** the army rolls this far a tick (7.2 units a second) */
export const SPEED = 120;
/** START AS ONE (the owner, P2): the army at the start · the most it can ever count */
export const START = 1, COUNT_MAX = 9999;
/** the bodies DRAWN at most (decoration — the number keeps counting) */
export const BODIES = 300;
/** half a bot · the army's half width = BOT_HALF + isqrt((n − 1) × WIDTH_K) up to BODIES: 1 → 210 · 10 → 771 · 100 → 2071 · 300 → 3444; past it a slower
 *  root, WIDE_K, up to WIDE_AT: 1,000 → 3696 · 5,000 → 4098 (nearly the whole lane: a huge army can hardly dodge) */
export const BOT_HALF = 210, WIDTH_K = 35000, WIDE_K = 91, WIDE_AT = 5000;
/** the gates: the first pair's distance from the start line, then one pair every GATE_EVERY (165 ticks = 2.75 s) */
export const GATE_FIRST = 23400, GATE_EVERY = 19800;
/** a beat of the course comes to life this far ahead of the army */
export const AHEAD = 62000;
/** the five gates: + − × ÷ and the GUN gate */
export const ADD = 1, SUB = 2, MUL = 3, DIV = 4, GUN = 5;
export const OP_NAME = Object.freeze({ [ADD]: 'plus', [SUB]: 'minus', [MUL]: 'times', [DIV]: 'divide', [GUN]: 'gun' });
export const OP_SIGN = Object.freeze({ [ADD]: '+', [SUB]: '−', [MUL]: '×', [DIV]: '÷' });
/** good for you (blue) or bad (red) — told by the kind, never by the count */
export const isGood = op => op === ADD || op === MUL || op === GUN;
/** the longest run anything steps or replays (30:00 — the site's ENDLESS RULE; never felt) */
export const CEILING = 30 * 60 * TICK_HZ;

// ---- THE GUNS: a permanent level. Damage a second = the columns that hit × the gun's RATE. HP is kept in 60ths (HPU), so a tick takes RATE of them
export const HPU = 60;
export const PISTOL = 0, RIFLE = 1, MINIGUN = 2;
export const GUNS = Object.freeze([{ name: 'PISTOL', rate: 3 }, { name: 'RIFLE', rate: 8 }, { name: 'MINIGUN', rate: 20 }].map(Object.freeze));
/** the firing columns: one more every COL_W of the army's width, never over COLS · how far ahead a shot still hits · a little help at a target's edge */
export const COLS = 12, COL_W = 340, RANGE = 16000, AIM_HELP = 150;

// ---- THE VAULT: its wall stands this far before the reward's line; a shut one costs a third of the army (at least WALL_MIN)
export const WALL_BACK = 5200, WALL_MIN = 3;

// ---- WHAT STANDS ON THE CAUSEWAY (a thing's kind)
export const BLOB = 1, SNATCHER = 2, TRIPOD = 3, ROGUES = 4, WALL = 5, POD = 6, STRAY = 7;
/** what ended a run besides a gate's kind (1 – 4): BY + the thing's kind */
export const BY = 10;
/** THE ENEMIES: the internal working names; `name` stays EMPTY until the owner names them — nothing may print an id */
export const ENEMIES = Object.freeze(['blob', 'snatcher', 'tripod', 'rogues'].map(id => Object.freeze({ id, name: '' })));
export const isEnemy = k => k >= BLOB && k <= ROGUES;
/** the SNATCHER: how far ahead it hovers, its half width, its beam's, how fast it follows; a turn = track, warn (the spot is locked), beam; its turns;
 *  the beam lifts 1 / LIFT of what stands in it a tick */
export const SN = Object.freeze({ f: 7600, w: 1250, beam: 1150, v: 58, track: 62, warn: 46, on: 72, turns: 4, lift: 130, side: 3200 });
/** the TRIPOD: how far ahead it walks, its half width, the ring's radius, its walk a tick; a beat = walk, warn (the ring is locked), the stomp; its beats;
 *  a stomp kills KILL of 5 of what stands in the ring */
export const TR = Object.freeze({ f: 8600, w: 1350, ring: 1400, v: 26, walk: 58, warn: 54, land: 14, beats: 6, kill: 2, side: 2900 });
/** the ROGUES: they start running RUN_AT ahead, V a tick towards you, HOME a tick across */
export const RO = Object.freeze({ at: 34000, v: 62, home: 20 });
/** a blob clump's half depth · a contact trades at least one body a tick, a clump within ~TRADE ticks */
export const BLOB_D = 750, TRADE = 16;

// ---- THE SPECIALS (from a supply pod; ONE at a time, a new one replaces the old): their length in ticks
export const ROCKETS = 1, ARC = 2, SHIELD = 3, MAG = 4;
export const SPECIALS = Object.freeze([null, { id: 'rockets', ticks: 600 }, { id: 'arc', ticks: 600 }, { id: 'shield', ticks: 480 }, { id: 'mag', ticks: 600 }].map(s => s && Object.freeze(s)));
/** ROCKETS: a volley of three every RK.every ticks, RK.fly ticks in the air; each = RK.hp + RK.col a column, half of it to all within RK.splash */
export const RK = Object.freeze({ every: 40, fly: 20, hp: 6, col: 4, splash: 2600, wide: 1700 });
/** THE ARC: HP a second to the nearest target: hp + col a column; the second takes a half, the third a quarter */
export const AR = Object.freeze({ hp: 30, col: 11, reach: 15000 });
/** MAG-PULL: how far ahead it pulls, across + towards the army a tick */
export const MG = Object.freeze({ reach: 15000, x: 130, y: 90 });
/** a pod's half width · a stray group's · how near a touch is */
export const POD_W = 820, POD_D = 600, STRAY_W = 480, TOUCH = 260;
