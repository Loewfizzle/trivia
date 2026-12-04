// SIDEWAYS — THE ENGINE (P1 + P2A — docs/sideways.md "THE ENGINE"): FIXED-STEP TICKS (60 a second), ONE INPUT (held / not held; SPLIT adds
// which half of the screen).
// PURE + INTEGERS ONLY + CROSS-ENGINE SAFE: no DOM, no three.js; never a sine, a root, a power, a float in the state, a random number
// that is not the seed's, a clock or a frame time (tests/sideways-engine.test.mjs lints these three files). Positions are fixed point
// (FP a metre), angles A16 (the direction table: tables.js), every division is of small integers through Math.floor / a shift.
//
// THE DRIFT: the car drives itself at its stage's speed. HELD → its HEADING turns to THE STEERING's side (ROAD-AHEAD: toward where the road
// goes a short way ahead · NEXT: toward the next corner — both taken at the PRESS and kept for the whole hold · SPLIT: the thumb's half of
// the screen, as it is now); the direction it MOVES only closes a share of its gap to the heading every tick (GRIP) — so
// the car SLIDES, nose into the corner. RELEASED → the turning stops, the slide settles straight, and the heading eases onto the road's
// own direction (THE STRAIGHTEN — it lines the car up on a straight; it is far too slow to take a corner). OUT = the car's centre past
// the road's painted edge (+ THE GRACE). The score = CORNERS CLEARED.
// THE STAGES (P2A): the road's own samples carry the speed, the width, the stage and the bridges (course.js); the car reports `stage` (GEAR
// UPs behind it), `bridge` (1 on a bridge) and `gearTick` (the tick of its latest GEAR UP, −1 before the first) — for the view.
//
// A RUN = (seed, its table — THE STEERING in it — and its INPUT EVENTS: tick * 4 + the input from that tick on, LOG V2).
// `replay(seed, log, T)` runs the SAME `step` the live run uses.
//   createRun() · resetRun(R, seed, T) · tick(R, inp) · replay(seed, log, T) · resultOf(R) · tuneOf(over) · copyCar(to, from) · step(K, C, inp)
//   pressSide(K, C) (the side a press would take now) · inputOf(T, inp) (an input as the run's steering reads it)
import { sinA, cosA, SIN_SHIFT } from './tables.js';
import { createCourse, resetCourse, ensure, MASK } from './course.js';
import { FP, DS, PER_M, AHEAD, START_AT, CEILING_TICKS, MAX_LOG, LOG_V, TUNE, IN_NONE, IN_HOLD, IN_LEFT, IN_RIGHT, STEER_ROAD, STEER_SPLIT } from './tuning.js';

export const ST_RUN = 0, ST_OUT = 1, ST_CEILING = 2;
const HALF = 1 << (SIN_SHIFT - 1);

/** THE CAR — every number of a run that is not the road (a bot's look-ahead copies it: copyCar) */
export function createCar() {
  return { t: 0, st: ST_RUN, x: 0, y: 0, h: 0, v: 0, held: 0, inp: 0, side: 1, idx: 0, lat: 0, spd: 0, corners: 0, stage: 0, bridge: 0, gearTick: -1, outTick: -1, outSide: 0, hash: 0 };
}
export function copyCar(to, from) {
  to.t = from.t; to.st = from.st; to.x = from.x; to.y = from.y; to.h = from.h; to.v = from.v; to.held = from.held; to.inp = from.inp; to.side = from.side;
  to.idx = from.idx; to.lat = from.lat; to.spd = from.spd; to.corners = from.corners; to.stage = from.stage; to.bridge = from.bridge; to.gearTick = from.gearTick; to.outTick = from.outTick; to.outSide = from.outSide; to.hash = from.hash;
  return to;
}
function resetCar(K, C) {
  const i = START_AT & MASK;
  K.t = 0; K.st = ST_RUN; K.x = C.px[i]; K.y = C.py[i]; K.h = 0; K.v = 0; K.held = 0; K.inp = 0; K.side = C.ps[i]; K.idx = START_AT; K.lat = 0;
  K.spd = C.pv[i]; K.corners = 0; K.stage = 0; K.bridge = 0; K.gearTick = -1; K.outTick = -1; K.outSide = 0;
  K.hash = mix(mix(0x811c9dc5, LOG_V), C.T.steer);          // (the log's version + THE STEERING are part of the run: in its hash from tick 0)
  return K;
}

function mix(h, n) { return Math.imul(h ^ (n | 0), 0x01000193) >>> 0; }

/** an input as the run's steering reads it: SPLIT knows only a side (2 | 3 — a hold with no side is no hold); the others only "held" */
export function inputOf(T, inp) {
  if (T.steer === STEER_SPLIT) return inp === IN_LEFT || inp === IN_RIGHT ? inp : IN_NONE;
  return inp ? IN_HOLD : IN_NONE;
}

/**
 * THE SIDE A PRESS WOULD TAKE NOW (+1 right, −1 left) — ROAD-AHEAD + NEXT (SPLIT's side is the thumb's).
 * ROAD-AHEAD: the look-ahead point = the centre line `look` metres up the road from the car's sample; its side of the NOSE's own line =
 * the sign of a cross product (the point's sideways distance from that line, FP). Inside the deadband the car is already lined up: the
 * upcoming corner's side (P1's rule).
 */
export function pressSide(K, C) {
  const T = C.T, m = K.idx & MASK;
  if (T.steer !== STEER_ROAD) return C.ps[m];
  const p = (K.idx + (T.look > 40 ? 40 : T.look) * PER_M) & MASK, dx = C.px[p] - K.x, dy = C.py[p] - K.y;
  const cr = (dx * cosA(K.h) - dy * sinA(K.h)) >> SIN_SHIFT;
  return cr > T.dead ? 1 : cr < -T.dead ? -1 : C.ps[m];
}

/** ONE TICK of one car on its course. `inp` = THE INPUT as the run's steering reads it (inputOf): 0 · 1 · (SPLIT) 2 left · 3 right */
export function step(K, C, inp) {
  if (K.st !== ST_RUN) return;
  const T = C.T;
  K.t++;
  // ---- THE INPUT. ROAD-AHEAD + NEXT: the side is taken at the press and kept for the hold. SPLIT: the thumb's half, as it is now
  if (inp !== IN_NONE) {
    if (T.steer === STEER_SPLIT) K.side = inp === IN_RIGHT ? 1 : -1;
    else if (!K.held) K.side = pressSide(K, C);
  }
  K.held = inp !== IN_NONE ? 1 : 0; K.inp = inp;
  if (K.held) K.h += K.side * T.turn;
  else if (T.assist > 0) {
    // THE STRAIGHTEN: toward the road's own direction here, a share of the gap, capped
    const d = C.ph[K.idx & MASK] - K.h;
    let s = d >= 0 ? (d * T.assist) >> 8 : -((-d * T.assist) >> 8);
    if (s > T.assistMax) s = T.assistMax; else if (s < -T.assistMax) s = -T.assistMax;
    if (s === 0 && d !== 0) s = d > 0 ? 1 : -1;
    K.h += s;
  }
  // ---- THE GRIP: the direction it moves closes on the heading (never less than `settle` a tick: the slide ends exactly)
  const g = K.h - K.v;
  if (g !== 0) {
    let s = g >= 0 ? (g * T.grip) >> 8 : -((-g * T.grip) >> 8);
    if (s < T.settle && s > -T.settle) s = g > 0 ? (g < T.settle ? g : T.settle) : (g > -T.settle ? g : -T.settle);
    K.v += s;
  }
  // ---- THE MOVE
  K.x += (K.spd * sinA(K.v) + HALF) >> SIN_SHIFT;
  K.y += (K.spd * cosA(K.v) + HALF) >> SIN_SHIFT;
  // ---- WHERE ON THE ROAD: the sample whose piece the car is beside; how far to its side (lat > 0 = right of the centre line)
  let i = K.idx, lat = 0;
  for (let guard = 0; guard < 64; guard++) {
    const m = i & MASK, dx = K.x - C.px[m], dy = K.y - C.py[m], s = sinA(C.ph[m]), c = cosA(C.ph[m]);
    const along = (dx * s + dy * c) >> SIN_SHIFT;
    lat = (dx * c - dy * s) >> SIN_SHIFT;
    if (along >= DS) i++;
    else if (along < 0 && i > K.idx - 32 && i > 0 && i > C.n - MASK) i--;
    else break;
  }
  K.idx = i; K.lat = lat;
  ensure(C, i + AHEAD);
  const m = i & MASK;
  K.corners = C.pk[m];
  K.spd = C.pv[m];
  K.bridge = C.pb[m];
  if (C.pg[m] > K.stage) { K.stage = C.pg[m]; K.gearTick = K.t; }       // GEAR UP: the tick the car passed the bridge's shift line
  // ---- OUT: the centre past the painted edge (+ THE GRACE) · THE CEILING
  const edge = C.pw[m] + T.grace;
  if (lat > edge || lat < -edge) { K.st = ST_OUT; K.outTick = K.t; K.outSide = lat > 0 ? 1 : -1; }
  else if (K.t >= CEILING_TICKS) { K.st = ST_CEILING; K.outTick = K.t; }
  K.hash = mix(mix(mix(mix(mix(K.hash, K.x), K.y), K.h), K.v), K.inp);
}

// ---- A RUN: the car + its road + its log
export function createRun() {
  return { seed: 0, T: TUNE, car: createCar(), course: createCourse(), log: new Int32Array(MAX_LOG), n: 0 };
}
export function resetRun(R, seed, T = TUNE) {
  R.seed = seed; R.T = T; R.n = 0;
  resetCourse(R.course, seed, T);
  resetCar(R.car, R.course);
  return R;
}
/** one tick of a live run: a CHANGE of the input is written to the log (the tick it counts at * 4 + the new input), then THE step */
export function tick(R, inp) {
  const K = R.car;
  if (K.st !== ST_RUN) return;
  let n = inputOf(R.T, inp);
  if (n !== K.inp) { if (R.n < MAX_LOG) R.log[R.n++] = (K.t + 1) * 4 + n; else n = K.inp; }
  step(K, R.course, n);
}
/** the log as a plain array (what a result carries) */
export const logOf = R => Array.from(R.log.subarray(0, R.n));
export const isOver = R => R.car.st !== ST_RUN;
/** { corners, distance (metres up the road), stage (GEAR UPs), outTick, hash, st } */
export function resultOf(R) {
  const K = R.car;
  return { corners: K.corners, distance: Math.floor((K.idx - START_AT) / PER_M), stage: K.stage, outTick: K.outTick, hash: mix(mix(mix(K.hash, K.corners), K.stage), K.outTick) >>> 0, st: K.st };
}

/**
 * THE REPLAY: (seed, the input events, the run's table) → the run's result, through the SAME step. A log that is not a rising list of
 * whole events is refused ({ ok: false, why: 'order' }); so is an event that is no change, or an input the run's steering does not have
 * (a side outside SPLIT, a hold with no side in it: 'input'). The run is played to its end (out, or THE CEILING) — after the log's last
 * event the last input holds.
 * `stopAt` (a test's / the sim's: a run that was stopped while still driving) = stop at that tick instead.
 */
export function replay(seed, log, T = TUNE, R = createRun(), stopAt = 0) {
  if (!Array.isArray(log) && !(log instanceof Int32Array)) return { ok: false, why: 'log' };
  if (log.length > MAX_LOG) return { ok: false, why: 'long' };
  for (let i = 0, last = 0, was = IN_NONE; i < log.length; i++) {
    const e = log[i];
    if (!Number.isInteger(e) || e < 4) return { ok: false, why: 'order' };
    const t = Math.floor(e / 4), c = e % 4;
    if (t <= last || t > CEILING_TICKS) return { ok: false, why: 'order' };
    if (c === was || inputOf(T, c) !== c) return { ok: false, why: 'input' };
    last = t; was = c;
  }
  resetRun(R, seed, T);
  const K = R.car;
  let inp = IN_NONE, at = 0;
  while (K.st === ST_RUN && (stopAt <= 0 || K.t < stopAt)) {
    if (at < log.length && Math.floor(log[at] / 4) === K.t + 1) { inp = log[at] % 4; at++; }
    tick(R, inp);
  }
  if (at < log.length) return { ok: false, why: 'after' };   // (a flip written after the run was over: not a real log)
  return { ok: true, ...resultOf(R) };
}

/** THE LAB's A/B: a copy of THE TUNING TABLE with some numbers changed (whole numbers only; anything else keeps the table's) */
export function tuneOf(over = {}) {
  const T = { ...TUNE };
  for (const k of Object.keys(TUNE)) { const v = over[k]; if (Number.isInteger(v) && v >= 0 && v <= 100000) T[k] = v; }
  if (T.steer > 2) T.steer = TUNE.steer;
  return Object.freeze(T);
}
export { FP, DS, TUNE, LOG_V };
