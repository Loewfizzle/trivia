// SIDEWAYS — THE COURSE (P1 — docs/sideways.md "THE COURSE"): the road = f(seed). PURE + INTEGERS ONLY + CROSS-ENGINE SAFE (shifts, xors,
// Math.imul, + − ×, an integer division of small integers through Math.floor — never a sine, a root, a float in the state, a clock or a dice
// that is not the seed's). The road is its CENTRE LINE, one sample every half metre: straights + corners (a corner = the heading stepping
// the same amount every sample). It is built AHEAD lazily, into a ring (zero garbage for ever): the same samples whoever asks, whenever.
//   createCourse() · resetCourse(C, seed, T) · ensure(C, upTo) · curveAt(col, metres)
// A sample k (read through `k & MASK` — the last RING samples are kept):
//   px py   where the centre line is (FP)            ph   the heading of the piece from k to k + 1 (A16)
//   pc      the heading's step a sample (0 on a straight, ± in a corner: its side)
//   ps      the side of THE NEXT CORNER (+1 right, −1 left) — a corner is "next" until its last sample is behind
//   pk      corners CLEARED once the car is at this sample (how many corners end at or before it)
//   pw      the road's half width here (FP)
import { hashString } from '../../core/rng.js';
import { seedRng, nextRng } from '../lightsout/rng.js';
import { sinA, cosA, SIN_SHIFT } from './tables.js';
import { FP, DS, PER_M, RING, AHEAD, START_AT, DEG, RAD, CURVE, COL, TUNE } from './tuning.js';

export const MASK = RING - 1;
const HALF = 1 << (SIN_SHIFT - 1);

/** THE CURVE at a distance: column `col` at `d` metres (an integer; a straight line between two rows, the last row for ever after) */
export function curveAt(col, d) {
  const n = CURVE.length;
  if (d <= CURVE[0][0]) return CURVE[0][col];
  if (d >= CURVE[n - 1][0]) return CURVE[n - 1][col];
  let j = 1;
  while (CURVE[j][0] <= d) j++;
  const a = CURVE[j - 1], b = CURVE[j];
  return a[col] + Math.floor((b[col] - a[col]) * (d - a[0]) / (b[0] - a[0]));
}

export function createCourse() {
  return {
    px: new Int32Array(RING), py: new Int32Array(RING), ph: new Int32Array(RING), pc: new Int32Array(RING),
    ps: new Int8Array(RING), pk: new Int32Array(RING), pw: new Int32Array(RING),
    n: 0,                       // samples built so far
    rng: 1, T: TUNE,
    gx: 0, gy: 0, gh: 0,        // the builder's pen
    left: 0, step: 0,           // the piece being drawn: samples left, the heading's step a sample (0 = a straight)
    side: 1, cn: 0, cstep: 0,   // the corner planned next: its side, its samples, its step
    done: 0,                    // corners finished
  };
}

/** the seed (a number or a string) → the dice's first state */
export const seedOf = seed => seedRng(typeof seed === 'number' ? seed >>> 0 : hashString(`sideways:${seed}`));

const draw = C => (C.rng = nextRng(C.rng));
/** a seeded whole number in lo … hi */
const between = (C, lo, hi) => (hi <= lo ? lo : lo + draw(C) % (hi - lo + 1));

/** plan the next corner (its side, angle, radius) + the straight in front of it; the straight starts now */
function plan(C, first) {
  const T = C.T, d = Math.floor(C.n / PER_M) + T.from;
  // THE SIDE: mostly the other way than the last corner; the band decides when one side has no room
  let side = first ? (draw(C) & 1 ? 1 : -1) : (draw(C) % 100 < T.alternate ? -C.side : C.side);
  const aMin = curveAt(COL.a0, d) * DEG, aMax = curveAt(COL.a1, d) * DEG;
  let room = side > 0 ? T.band - C.gh : T.band + C.gh;
  if (room < aMin) { side = -side; room = side > 0 ? T.band - C.gh : T.band + C.gh; }
  let ang = between(C, aMin, aMax);
  if (ang > room) ang = room;
  const R = between(C, curveAt(COL.r0, d), curveAt(COL.r1, d)) * FP;
  const st = Math.floor(RAD * DS / R);                       // the heading's step a sample at this radius
  let n = Math.floor(ang / st);
  if (n < 2) n = 2;
  C.side = side; C.cn = n; C.cstep = side * st;
  C.left = (first ? T.open : between(C, curveAt(COL.s0, d), curveAt(COL.s1, d))) * PER_M;
  C.step = 0;
}

function emit(C) {
  if (C.left === 0) {
    if (C.step === 0) { C.left = C.cn; C.step = C.cstep; }  // the straight is done: its corner
    else { C.done++; plan(C, false); }                      // the corner is done: the next straight
  }
  const i = C.n & MASK;
  C.px[i] = C.gx; C.py[i] = C.gy; C.ph[i] = C.gh; C.pc[i] = C.step; C.ps[i] = C.side; C.pk[i] = C.done;
  C.pw[i] = Math.floor(curveAt(COL.w, Math.floor(C.n / PER_M) + C.T.from) * FP / 10);
  C.gx += (DS * sinA(C.gh) + HALF) >> SIN_SHIFT;
  C.gy += (DS * cosA(C.gh) + HALF) >> SIN_SHIFT;
  C.gh += C.step;
  C.n++; C.left--;
}

/** build the road up to sample `upTo` (never past what the ring keeps for the caller: upTo ≤ the car's sample + AHEAD) */
export function ensure(C, upTo) { while (C.n <= upTo) emit(C); }

export function resetCourse(C, seed, T = TUNE) {
  C.T = T; C.rng = seedOf(seed); C.n = 0; C.gx = 0; C.gy = 0; C.gh = 0; C.done = 0; C.side = 1;
  plan(C, true);
  C.left += START_AT;         // (the road behind the car's start is part of the opening straight)
  ensure(C, START_AT + AHEAD);
  return C;
}
