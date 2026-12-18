// SIDEWAYS — THE ENGINE (P1 + P2A + P3A — docs/sideways.md "THE ENGINE"): FIXED-STEP TICKS (60 a second), ONE INPUT (not held · held on
// the LEFT half of the screen · held on the RIGHT half — TWO THUMBS, the only steering since P3A).
// PURE + INTEGERS ONLY + CROSS-ENGINE SAFE: no DOM, no three.js; never a sine, a root, a power, a float in the state, a random number
// that is not the seed's, a clock or a frame time (tests/sideways-engine.test.mjs lints these three files). Positions are fixed point
// (FP a metre), angles A16 (the direction table: tables.js), every division is of small integers through Math.floor / a shift.
//
// THE DRIFT: the car drives itself at its stage's speed. HELD → its HEADING turns to the thumb's side (the half of the screen it is on,
// as it is now); the direction it MOVES only closes a share of its gap to the heading every tick (GRIP) — so
// the car SLIDES, nose into the corner. RELEASED → the turning stops, the slide settles straight, and the heading eases onto the road's
// own direction (THE STRAIGHTEN — it lines the car up on a straight; it is far too slow to take a corner). OUT = the car's centre past
// the road's painted edge (+ THE GRACE). The score = CORNERS CLEARED.
// THE STAGES (P2A): the road's own samples carry the speed, the width, the stage and the bridges (course.js); the car reports `stage` (GEAR
// UPs behind it), `bridge` (1 on a bridge) and `gearTick` (the tick of its latest GEAR UP, −1 before the first) — for the view.
//
// PERFECT (P3A): a corner taken on a TIGHT LINE and EXITED STRAIGHT + CENTRED — judged HERE, by the step, from the car's own numbers
// (the RESULT, never the number of taps): part of the replay + the result's hash. The car reports `pf` (perfects so far) + `pfTick`.
//
// A RUN = (seed, its table and its INPUT EVENTS: tick * 4 + the input from that tick on, LOG V4).
// `replay(seed, log, T)` runs the SAME `step` the live run uses.
//   createRun() · resetRun(R, seed, T) · tick(R, inp) · replay(seed, log, T) · resultOf(R) · tuneOf(over) · copyCar(to, from) · step(K, C, inp)
//   inputOf(inp) (an input as the engine reads it: a side, or nothing)
import { sinA, cosA, SIN_SHIFT } from './tables.js';
import { createCourse, resetCourse, ensure, MASK, JUMP_RAMP } from './course.js';
import { trafficTick } from './traffic.js';
import { createStreak, resetStreak, streakStep, scrapeGap, SCRAPE_GAP, SCRAPE_OFF } from './streak.js';
import { FP, DS, PER_M, AHEAD, START_AT, CEILING_TICKS, MAX_LOG, LOG_V, TUNE, IN_NONE, IN_LEFT, IN_RIGHT, TICK_HZ, JUMP, CAR_BOX, CHASE, TRAFFIC, GEM, GEMS } from './tuning.js';
import { seedRng, nextRng } from '../lightsout/rng.js';

export const ST_RUN = 0, ST_OUT = 1, ST_CEILING = 2;
/** THE OUT's cause (K.why): 0 off the road · 1 a TRAFFIC car hit (P4C — 'car') · 2 MISSED THE JUMP (7A — off the broken edge: 'jump') ·
 *  3 BUSTED (7B — the cop chase caught you: 'cop') */
export const WHY_EDGE = 0, WHY_CAR = 1, WHY_JUMP = 2, WHY_COP = 3;
const HALF = 1 << (SIN_SHIFT - 1);
const JPL = Math.floor(CAR_BOX[0] * FP / 100), JPW = Math.floor(CAR_BOX[1] * FP / 100);

/** a corner's widest step to the OUTSIDE, before any is seen (FP — far inside the road) */
const NO_LINE = -(1 << 30);
/** THE CAR — every number of a run that is not the road (a bot's look-ahead copies it: copyCar). PERFECT's own: `pf` perfects so far ·
 *  `pfTick` the tick of the latest (−1 none) · `pfo` the corner being driven: how far OUTSIDE the centre line the car has been at the
 *  most (FP; NO_LINE = not in a corner) · `pfq` the corner just left: 1 = its line was tight · `pfw` ticks until its exit is judged
 *  (0 = nothing waits) */
export function createCar() {
  return { t: 0, st: ST_RUN, x: 0, y: 0, h: 0, v: 0, held: 0, inp: 0, side: 1, idx: 0, lat: 0, spd: 0, corners: 0, ct: 0, stage: 0, bridge: 0, gearTick: -1, outTick: -1, outSide: 0, hash: 0, pf: 0, pfTick: -1, pfo: NO_LINE, pfq: 0, pfw: 0,
    al: 0, why: 0, hitId: -1, nm: 0, nmTick: -1, nmSide: 0, nmKind: 0, nmId: -1, air: 0, pj: 0,
    jf: 0, jr: 0, jn: 0, jt: -1, jl: -1,   // (7A — THE JUMP: ticks still in the air · on the ramp this approach · clean jumps · the launch's tick · the landing's tick)
    ch: 0, cg: 0, cst: -1, cid: -1, ct0: -1, cte: -1, cpf: 0, cnm: 0, csc: 0, chn: 0, ces: 0,
    nma: 0, cq: 0, cwn: 0, cwt: -1, cwid: -1,
    rk: 0, gm: 0, gi: 0, gt: -1, gg: -1 };   // (v13 — the ROAD's corners cleared · GOLD GEMS grabbed · the next gem to cross · the latest grab's tick · its gem — `corners` = the SCORE: rk + gm) · (7B — THE COP CHASE: on (1) · THE GAP · the stage of the latest chase · its cop's car id · its start tick · its end tick (escaped / busted) · the perfects + near misses it has seen · scraping · chases · escapes)
}
export function copyCar(to, from) {
  to.t = from.t; to.st = from.st; to.x = from.x; to.y = from.y; to.h = from.h; to.v = from.v; to.held = from.held; to.inp = from.inp; to.side = from.side;
  to.idx = from.idx; to.lat = from.lat; to.spd = from.spd; to.corners = from.corners; to.ct = from.ct; to.stage = from.stage; to.bridge = from.bridge; to.gearTick = from.gearTick; to.outTick = from.outTick; to.outSide = from.outSide; to.hash = from.hash;
  to.pf = from.pf; to.pfTick = from.pfTick; to.pfo = from.pfo; to.pfq = from.pfq; to.pfw = from.pfw;
  to.al = from.al; to.why = from.why; to.hitId = from.hitId; to.nm = from.nm; to.nmTick = from.nmTick; to.nmSide = from.nmSide; to.nmKind = from.nmKind; to.nmId = from.nmId; to.air = from.air; to.pj = from.pj;
  to.jf = from.jf; to.jr = from.jr; to.jn = from.jn; to.jt = from.jt; to.jl = from.jl;
  to.ch = from.ch; to.cg = from.cg; to.cst = from.cst; to.cid = from.cid; to.ct0 = from.ct0; to.cte = from.cte; to.cpf = from.cpf; to.cnm = from.cnm; to.csc = from.csc; to.chn = from.chn; to.ces = from.ces;
  to.nma = from.nma; to.cq = from.cq; to.cwn = from.cwn; to.cwt = from.cwt; to.cwid = from.cwid;
  to.rk = from.rk; to.gm = from.gm; to.gi = from.gi; to.gt = from.gt; to.gg = from.gg;
  return to;
}
/** P4B — a car put on the start line of a course (THE GHOSTS: each rival's cars step on the match's ONE shared road) */
export const startCar = (K, C) => resetCar(K, C);
function resetCar(K, C) {
  const i = START_AT & MASK;
  K.t = 0; K.st = ST_RUN; K.x = C.px[i]; K.y = C.py[i]; K.h = 0; K.v = 0; K.held = 0; K.inp = 0; K.side = C.ps[i]; K.idx = START_AT; K.lat = 0;
  K.spd = C.pv[i]; K.corners = 0; K.ct = 0; K.stage = 0; K.bridge = 0; K.gearTick = -1; K.outTick = -1; K.outSide = 0;
  K.pf = 0; K.pfTick = -1; K.pfo = NO_LINE; K.pfq = 0; K.pfw = 0;
  K.al = START_AT * DS; K.why = 0; K.hitId = -1; K.nm = 0; K.nmTick = -1; K.nmSide = 0; K.nmKind = 0; K.nmId = -1; K.pj = 0;
  K.jf = 0; K.jr = 0; K.jn = 0; K.jt = -1; K.jl = -1;
  K.ch = 0; K.cg = 0; K.cst = -1; K.cid = -1; K.ct0 = -1; K.cte = -1; K.cpf = 0; K.cnm = 0; K.csc = 0; K.chn = 0; K.ces = 0;
  K.nma = 0; K.cq = 0; K.cwn = 0; K.cwt = -1; K.cwid = -1;
  K.rk = 0; K.gm = 0; K.gi = 0; K.gt = -1; K.gg = -1;
  K.hash = mix(0x811c9dc5, C.T.v > 0 ? C.T.v : LOG_V);     // (the RULE SET's version is part of the run: in its hash from tick 0 — P4B: v5; a V4 table hashes as V4)
  return K;
}

function mix(h, n) { return Math.imul(h ^ (n | 0), 0x01000193) >>> 0; }

/** an input as the engine reads it: a SIDE (2 the left half · 3 the right half) — anything else is no hold */
export function inputOf(inp) { return inp === IN_LEFT || inp === IN_RIGHT ? inp : IN_NONE; }

/** ONE TICK of one car on its course. `inp` = THE INPUT (inputOf): 0 · 2 left · 3 right. `own` (P6B) = K is THE RUN'S OWN CAR (tick() —
 *  the live run, the replay, the judge; a ghost's CONFIRMED car): it decides THE SEE LINE (traffic.js#trafficSee — v8). A look-ahead's copy
 *  (the bots' plans, the stage's drawn-car guess, a ghost's prediction + its WATCH playback) never decides: it reads an undecided car as there */
export function step(K, C, inp, own = 0) {
  if (K.st !== ST_RUN) return;
  const T = C.T;
  K.t++;
  // ---- THE INPUT: the thumb's half of the screen, as it is now
  if (inp !== IN_NONE) K.side = inp === IN_RIGHT ? 1 : -1;
  K.held = inp !== IN_NONE ? 1 : 0; K.inp = inp;
  const air = K.jf > 0;
  if (air) {
    // 7A — IN THE AIR: no steering, no grip (the input is still read + logged); the car flies straight along the road (its moving direction
    // was set at the lip) and the nose eases onto it, so it lands pointing up the road
    const d = K.v - K.h;
    let s = d >= 0 ? (d * JUMP.ease) >> 8 : -((-d * JUMP.ease) >> 8);
    if (s === 0 && d !== 0) s = d > 0 ? 1 : -1;
    K.h += s;
  } else if (K.held) K.h += K.side * T.turn;
  else if (T.assist > 0) {
    // THE STRAIGHTEN: toward the road's own direction here, a share of the gap, capped
    const d = C.ph[K.idx & MASK] - K.h;
    let s = d >= 0 ? (d * T.assist) >> 8 : -((-d * T.assist) >> 8);
    if (s > T.assistMax) s = T.assistMax; else if (s < -T.assistMax) s = -T.assistMax;
    if (s === 0 && d !== 0) s = d > 0 ? 1 : -1;
    K.h += s;
  }
  // ---- THE GRIP: the direction it moves closes on the heading (never less than `settle` a tick: the slide ends exactly) — on the ground
  const g = air ? 0 : K.h - K.v;
  if (g !== 0) {
    let s = g >= 0 ? (g * T.grip) >> 8 : -((-g * T.grip) >> 8);
    if (s < T.settle && s > -T.settle) s = g > 0 ? (g < T.settle ? g : T.settle) : (g > -T.settle ? g : -T.settle);
    K.v += s;
  }
  // ---- THE MOVE
  K.x += (K.spd * sinA(K.v) + HALF) >> SIN_SHIFT;
  K.y += (K.spd * cosA(K.v) + HALF) >> SIN_SHIFT;
  // ---- WHERE ON THE ROAD: the sample whose piece the car is beside; how far to its side (lat > 0 = right of the centre line)
  let i = K.idx, lat = 0, al = 0;
  for (let guard = 0; guard < 64; guard++) {
    const m = i & MASK, dx = K.x - C.px[m], dy = K.y - C.py[m], s = sinA(C.ph[m]), c = cosA(C.ph[m]);
    const along = (dx * s + dy * c) >> SIN_SHIFT;
    lat = (dx * c - dy * s) >> SIN_SHIFT;
    al = i * DS + along;
    if (along >= DS) i++;
    else if (along < 0 && i > K.idx - 32 && i > 0 && i > C.n - MASK) i--;
    else break;
  }
  K.idx = i; K.lat = lat;
  ensure(C, i + AHEAD);
  const m = i & MASK, was = K.rk, pc = C.pc[m];
  K.rk = C.pk[m];
  if (K.rk > was) K.ct = K.t;   // (P4B — THE MATCH's tie-break: the tick the car reached its latest corner count — not in the hash)
  // ---- PERFECT (judged from the car's own numbers — the RESULT, never the taps): THE EXIT of the corner just left is judged `pfWait`
  // ticks after its last sample fell behind, or the moment the next corner begins: moving along the road, the slide over, centred
  if (K.pfw > 0 && (pc !== 0 || --K.pfw === 0)) {
    K.pfw = 0; K.pj++;   // (P4D — HOT STREAK: an exit judged, perfect or not — never in the hash)
    const dv = K.v - C.ph[m], sl = K.h - K.v, a = lat < 0 ? 0 - lat : lat;
    if (K.pfq === 1 && dv <= T.pfHead && dv >= 0 - T.pfHead && sl <= T.pfSlide && sl >= 0 - T.pfSlide && a * 100 <= C.pw[m] * T.pfLat) { K.pf++; K.pfTick = K.t; }
  }
  // … THE LINE: through a corner, how far to its OUTSIDE the car has been at the most (a right corner's outside is the left)
  if (pc !== 0) { const o = pc > 0 ? 0 - lat : lat; if (o > K.pfo) K.pfo = o; }
  // … a corner is cleared: was its line tight? Its exit is judged in a moment
  if (K.rk > was) { K.pfq = K.pfo !== NO_LINE && K.pfo * 100 <= C.pw[m] * T.pfOut ? 1 : 0; K.pfw = T.pfWait > 0 ? T.pfWait : 1; K.pfo = NO_LINE; }
  K.spd = C.pv[m];
  K.bridge = C.pb[m];
  if (C.pg[m] > K.stage) { K.stage = C.pg[m]; K.gearTick = K.t; }       // GEAR UP: the tick the car passed the bridge's shift line
  // ---- OUT: P4C — a TRAFFIC car hit (traffic.js: the two boxes touch — cause 'car') · the centre past the painted edge (+ THE GRACE) · THE CEILING
  // 7A — THE JUMP (v10): the ramp launches it, the gap without it = OUT 'jump'; in the air the deck's edge is not met (it flies along the road)
  const edge = C.pw[m] + T.grace;
  if (T.jump && jumpStep(K, C, al, lat, m, air)) { K.st = ST_OUT; K.outTick = K.t; K.why = WHY_JUMP; K.outSide = 0; }
  else if (T.traffic && trafficTick(K, C, al, C.pg[m], own)) { K.st = ST_OUT; K.outTick = K.t; K.why = WHY_CAR; }
  else if (!air && (lat > edge || lat < -edge)) { K.st = ST_OUT; K.outTick = K.t; K.outSide = lat > 0 ? 1 : -1; }
  else if (K.ch && chaseStep(K, C, m)) { K.st = ST_OUT; K.outTick = K.t; K.why = WHY_COP; K.outSide = 0; K.ch = 0; K.cte = K.t; }   // (7B — BUSTED)
  else if (K.t >= CEILING_TICKS) { K.st = ST_CEILING; K.outTick = K.t; }
  if (T.gem && K.st === ST_RUN) gemStep(K, C, al, lat);
  K.corners = K.rk + K.gm;   // (v13 — THE SCORE: the road's corners + the gems — one number)
  K.al = al;
  K.hash = mix(mix(mix(mix(mix(K.hash, K.x), K.y), K.h), K.v), K.inp);
}

/** v13 — GOLD GEMS, one tick of car K at `al` (FP up the road), `lat`: every gem its centre CROSSED this tick (K.al → al) — within its box's
 *  half width + GEM.rCm of the gem's line = GRABBED (+1 to the score: K.gm · the tick K.gt · the gem K.gg). PURE + integers */
const GEM_R = Math.floor((CAR_BOX[1] + GEM.rCm) * FP / 100);
function gemStep(K, C, al, lat) {
  while (K.gi < C.gN) {
    const i = K.gi & (GEMS - 1), g = C.gA[i];
    if (g > al) return;
    const d = lat - C.gL[i];
    if (g > K.al && d <= GEM_R && d >= 0 - GEM_R) { K.gm++; K.gt = K.t; K.gg = K.gi; K.ct = K.t; }
    K.gi++;
  }
}

/** 7A — THE JUMP, one tick of car K at `al` (FP up the road), `lat`, on sample m (`air` = it was in the air at the tick's start) → 1 = it went
 *  over the lip WITHOUT the ramp (off the broken edge: OUT 'jump'), else 0. FORGIVING: any part of the car over the ramp's lane (its rules box
 *  turned by its angle to the road — traffic's own reach) on any tick of the approach launches it as its centre crosses the lip: `air` ticks
 *  in the air, moving straight along the road. PURE + integers (the jump's numbers: course.js) */
function jumpStep(K, C, al, lat, m, air) {
  if (air) { if (--K.jf === 0) { K.jn++; K.jl = K.t; } return 0; }
  const g = C.pg[m], j = g & 3;
  if (C.jK[j] !== g) return 0;
  const lip = C.jL[j] * DS;
  if (K.al >= lip || al >= lip + 2 * FP || al + JPL < lip - JUMP_RAMP * DS) return 0;      // (past this lip already — a car only ever CROSSES it, ≤ 1 m a tick · not at the ramp yet)
  if (al - JPL <= lip) {
    const th = K.h - C.ph[m], sn = sinA(th), cs = cosA(th), reach = (JPL * (sn < 0 ? 0 - sn : sn) + JPW * (cs < 0 ? 0 - cs : cs)) >> SIN_SHIFT;
    const d = lat - C.jN[j] * C.jW[j];
    if ((d < 0 ? 0 - d : d) < (C.jW[j] >> 1) + reach) K.jr = 1;
  }
  if (al < lip) return 0;
  // the centre crosses the lip this tick: the ramp → THE AIR; none → off the broken edge
  if (!K.jr) return 1;
  K.jr = 0; K.jf = JUMP.air; K.jt = K.t; K.v = C.ph[m];
  return 0;
}
/** 7B — THE COP CHASE, one tick of car K (the chase is on — traffic.js lit the cop as K passed him) on sample m → 1 = he CAUGHT you (BUSTED).
 *  The next BRIDGE = he gives up (ESCAPED: K.ces++ · K.cte — HOT STREAK's +3 is streak.js's). THE GAP closes CHASE.close a tick; each PERFECT
 *  pushes it back CHASE.pf, each NEAR MISS CHASE.nm (the step's own counters — judged this tick); a SCRAPE (the streak's own test, once until
 *  the car is clear again) closes it CHASE.scrape; never past CHASE.gapMax. PURE + integers */
function chaseStep(K, C, m) {
  if (C.pb[m]) { K.ch = 0; K.ces++; K.cte = K.t; return 0; }
  // THE LATE CHASE (v12 — `T.late`): from CHASE.lateFrom the cop closes a little faster every stage (16ths of a point a tick, carried)
  const rs = K.stage + C.T.from, late = C.T.late && rs >= CHASE.lateFrom;
  let g = K.cg;
  if (late) { const k = rs - CHASE.lateFrom + 1; K.cq += 16 + CHASE.lateQ * (k > CHASE.lateK ? CHASE.lateK : k); g -= K.cq >> 4; K.cq &= 15; }
  else g -= CHASE.close;
  if (K.pf > K.cpf) { g += (K.pf - K.cpf) * CHASE.pf; K.cpf = K.pf; }
  if (K.nm > K.cnm) {
    g += (K.nm - K.cnm) * CHASE.nm; K.cnm = K.nm;
    // THE SHAKE (v12): the near miss puts him on your line — the car you just threaded may take him out: THE WRECK = ESCAPED
    if (C.T.late && K.nmId !== K.cid && shakeDie(K, C)) { K.ch = 0; K.ces++; K.cte = K.t; K.cwn++; K.cwt = K.t; K.cwid = K.nmId; K.cg = g; return 0; }
  }
  const sg = scrapeGap(K, C);
  if (K.csc) { if (sg > SCRAPE_OFF) K.csc = 0; }
  else if (sg < SCRAPE_GAP) { K.csc = 1; g -= CHASE.scrape; }
  if (g > CHASE.gapMax) g = CHASE.gapMax;
  K.cg = g;
  return g <= 0 ? 1 : 0;
}
/** THE SHAKE's die (v12): the near miss this tick (K.nmId at K.nma of air — FP) wrecks the cop under shk0 % (the widest near miss) … shk1 %
 *  (no air at all), its own dice = f(the seed, the car threaded, the tick) — the same on every phone + the judge. PURE + integers */
const NEAR_FP = Math.floor(TRAFFIC.nearCm * FP / 100);
export function shakeChance(air) {
  const a = air < 0 ? 0 : air > NEAR_FP ? NEAR_FP : air;
  return CHASE.shk0 + Math.floor((NEAR_FP - a) * (CHASE.shk1 - CHASE.shk0) / NEAR_FP);
}
function shakeDie(K, C) {
  let r = seedRng((C.sd ^ Math.imul(K.nmId + 7, 0x27d4eb2d) ^ Math.imul(K.t + 1, 0x165667b1)) >>> 0);
  r = nextRng(r);
  return r % 100 < shakeChance(K.nma);
}
/** 7A — the jump whose lip is within `ahead` (FP) up the road of `al` (or just behind it: its gap not yet flown) → its slot (C.jN[slot] = its
 *  ramp's lane, −1 · 0 · 1) · −1 none (the bots' + the test drivers' eyes: they put their line on the ramp) */
export function jumpAhead(C, al, ahead) {
  for (let j = 0; j < 4; j++) { if (C.jK[j] < 0) continue; const lip = C.jL[j] * DS; if (lip + 4 * FP > al && lip - ahead < al) return j; }
  return -1;
}
export const jumpNear = (C, al, ahead) => jumpAhead(C, al, ahead) >= 0;
/** v13 — a gem car K has not crossed yet within `ahead` (FP) up the road (the bots' eyes: a human's hands go for it) */
export function gemNear(C, K, ahead) { for (let g = K.gi; g < C.gN; g++) { const a = C.gA[g & (GEMS - 1)]; if (a > K.al + ahead) return false; if (a > K.al) return true; } return false; }

// ---- A RUN: the car + its road + its log
export function createRun() {
  return { seed: 0, T: TUNE, car: createCar(), course: createCourse(), log: new Int32Array(MAX_LOG), n: 0, sk: createStreak() };
}
export function resetRun(R, seed, T = TUNE) {
  R.seed = seed; R.T = T; R.n = 0;
  resetCourse(R.course, seed, T);
  resetCar(R.car, R.course);
  resetStreak(R.sk);
  return R;
}
/** one tick of a live run: a CHANGE of the input is written to the log (the tick it counts at * 4 + the new input), then THE step.
 *  FIX A — THE THUMB ON THE PHONE (v9 — the review's S8): a change that would be the `T.thumb`+1-th inside one second (TICK_HZ ticks) is NOT
 *  taken this tick (the thumb's next tick takes it — a 20 ms late press, never a lost one): phone == judge, so an honest phone can never be
 *  refused 'thumb' (the judge keeps its check for a forged log). `T.thumb` 0 = no cap (v8 and older — their judge CUTS at the burst) */
export function tick(R, inp) {
  const K = R.car;
  if (K.st !== ST_RUN) return;
  let n = inputOf(inp);
  if (n !== K.inp) {
    const cap = R.T.thumb;
    if (R.n < MAX_LOG && !(cap > 0 && R.n >= cap && (K.t + 1) - (R.log[R.n - cap] >> 2) < TICK_HZ)) R.log[R.n++] = (K.t + 1) * 4 + n; else n = K.inp;
  }
  step(K, R.course, n, 1);
  streakStep(R.sk, K, R.course);   // (P4D — HOT STREAK: the run's own events, after the step — look + sound only, never the hash)
}
/** the log as a plain array (what a result carries) */
export const logOf = R => Array.from(R.log.subarray(0, R.n));
export const isOver = R => R.car.st !== ST_RUN;
/** { corners, perfects, distance (metres up the road), stage (GEAR UPs), outTick, hash, st, why (P4C: 1 = a TRAFFIC car hit — 'car'),
 *  streak (P4D — BEST STREAK: look only, never in the hash) } */
export function resultOf(R) {
  const K = R.car, h0 = mix(mix(mix(mix(K.hash, K.corners), K.stage), K.outTick), K.pf), h = R.T.v >= 13 ? mix(h0, K.gm) : h0;   // (v13: the gems in the hash)
  return { corners: K.corners, cornerTick: K.ct, perfects: K.pf, distance: Math.floor((K.idx - START_AT) / PER_M), stage: K.stage, outTick: K.outTick, hash: (R.T.v >= 6 ? mix(h, K.why) : h) >>> 0, st: K.st, why: K.why, streak: R.sk.best, jumps: K.jn, chases: K.chn, escapes: K.ces, wrecks: K.cwn, gems: K.gm, road: K.rk };
}

/**
 * THE REPLAY: (seed, the input events, the run's table) → the run's result, through the SAME step. A log that is not a rising list of
 * whole events is refused ({ ok: false, why: 'order' }); so is an event that is no change, or an input the engine does not have
 * (1 — a hold with no side: 'input'). The run is played to its end (out, or THE CEILING) — after the log's last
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
    if (c === was || inputOf(c) !== c) return { ok: false, why: 'input' };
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
  return Object.freeze(T);
}
export { FP, DS, TUNE, LOG_V };
