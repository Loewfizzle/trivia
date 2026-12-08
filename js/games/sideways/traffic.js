// SIDEWAYS — TRAFFIC (P4C — docs/sideways.md "TRAFFIC"): slower cars driving THE SAME WAY, in the highway's three painted lanes. PURE +
// INTEGERS ONLY + CROSS-ENGINE SAFE (the engine's own rules: shifts, Math.floor, Math.imul, the seeded integer dice — never a float, a sine
// that is not the table's, a clock). Part of THE COURSE (its state lives on the course object: every ghost's own road carries its own
// copy) — the same cars for every phone of a match, in every engine, and in the judge's replay.
//
// THE MODEL: a stage's traffic is ONE RIGID PATTERN — every car of the stage drives at ONE speed (the row's `tf` percent of the stage's own),
// so the cars never move against each other: THE GAP RULE is proven on the pattern once, when it is laid. The pattern is laid when the
// course draws the stage's first sample after its bridge (A — the ANCHOR) at THE PACE CLOCK's tick there (tT = the tick a car driving the
// centre line at the road's own speed reaches A — course.js#pace): car j is at A + o_j at tick tT, and moves V a tick from there.
//   ENTRY  a car is on the road from the moment it passes A (the bridge's far end) — before that it is not (the bridge stays clear)
//   EXIT   it leaves the road `TRAFFIC.exitCm` before the next bridge (E — known once the course draws that bridge)
//   PRUNE  when E is known, a car a player THE LAG ALLOWANCE behind the pace would not pass before E is taken off (never seen: it is far
//          ahead of every player then — the proof is in the doc). Real players lag the pace (they drift: their speed up the road is
//          a little under the road's); they are never ahead of it by more than a tick or two (THE SIM measured both).
// THE GAP RULE (pattern time): never three abreast — a PAIR fills the two OUTER lanes and leaves the MIDDLE (the road's own line: every
// corner's radius is built for it), only where it leaves a drifting car's width + room, and never two pairs running;
// between two cars at least both lengths + yours + `swBase` ticks of closing, and `swLane` more for every lane the free way moves.
// A car = (lane −1 · 0 · +1, its offset, its kind — SUV · sports car · delivery van · THE COP CAR · THE SEMI: P4C's add-on, JAYWALK's car kit).
//   trafficReset(C) · trafficStage(C) (the course, at a stage's anchor) · trafficExit(C, bridgeSample) · carAlong(C, s, j, t) ·
//   carPose(C, id, t, out) · trafficTick(K, C, al) (the engine's step: THE HIT → OUT 'car' · THE NEAR MISS → the car's `nm*`)
import { seedRng, nextRng } from '../lightsout/rng.js';
import { sinA, cosA, SIN_SHIFT } from './tables.js';
import { FP, DS, RING, TICK_HZ, COL, TRAFFIC, KINDS, K_SEMI, K_COP, COP_PCT, CAR_BOX } from './tuning.js';

const MAXC = TRAFFIC.maxCars, SLOTS = TRAFFIC.slots, SMASK = SLOTS - 1, NOPE = 2147483647;
const cm = v => Math.floor(v * FP / 100);
const PL = cm(CAR_BOX[0]), PW = cm(CAR_BOX[1]), KL = KINDS.map(k => cm(k[0])), KW = KINDS.map(k => cm(k[1]));
const KWMAX = cm(KINDS.reduce((a, k) => (k[1] > a ? k[1] : a), 0)), KLMAX = cm(KINDS.reduce((a, k) => (k[0] > a ? k[0] : a), 0)), SEE = cm(TRAFFIC.seeCm), NEAR = cm(TRAFFIC.nearCm), TRAIL = cm(TRAFFIC.trailCm), CORR = cm(TRAFFIC.corrCm), EXIT = cm(TRAFFIC.exitCm);
/** the furthest along a car can be from you and still touch you (both half lengths + the air of a near miss, rounded up) */
const REACH = PL + cm(400) + NEAR + FP;
export const TRAFFIC_SLOTS = SLOTS, TRAFFIC_MAX = MAXC;
/** a car's id → its slot + index (the view + the hit's `hitId`) */
export const idOf = (s, j) => s * MAXC + j;

/** the traffic's state, on the course (createCourse spreads it in): per SLOT (a stage, the last SLOTS kept) its stage (−1 none), anchor
 *  sample, anchor tick, speed (FP a tick), exit (FP along — NOPE until known), its lane step (FP), its cars; per CAR its offset (FP along,
 *  at the anchor tick), lane (−1 · 0 · 1) and kind (−1 = PRUNED) */
export function trafficState() {
  return {
    tsK: new Int32Array(SLOTS).fill(-1), tsA: new Int32Array(SLOTS), tsT: new Int32Array(SLOTS), tsV: new Int32Array(SLOTS), tsE: new Int32Array(SLOTS),
    tsL: new Int32Array(SLOTS), tsN: new Int32Array(SLOTS), tsP: new Int32Array(SLOTS),
    tco: new Int32Array(SLOTS * MAXC), tcl: new Int8Array(SLOTS * MAXC), tck: new Int8Array(SLOTS * MAXC),
    pace: 0, tpend: 0, cars: 0,
  };
}
export function trafficReset(C) { C.tsK.fill(-1); C.tsN.fill(0); C.pace = 0; C.tpend = 0; C.cars = 0; }

/** a row's car speed (FP a tick) as the course works it out (course.js#emit's `pv`) */
const speedOf = (S, T) => Math.floor(S[COL.spd] * T.speedPct * FP / (10 * 100 * TICK_HZ));
/** the lanes a mask leaves free that are nearest the lanes another leaves free: 0 = a lane free in both · 1 · 2 lanes to move */
function moveOf(a, b) {
  if (a & b) return 0;
  let best = 3;
  for (let i = 0; i < 3; i++) if (a & (1 << i)) for (let k = 0; k < 3; k++) if (b & (1 << k)) { const d = i > k ? i - k : k - i; if (d < best) best = d; }
  return best;
}
/** THE CORRIDOR: the widest room your car's CENTRE has between the cars of a mask and the road's edges (+ THE GRACE) — FP */
function corridor(mask, hw, lane, grace) {
  let lo = 0 - hw - grace, best = 0;
  for (let i = 0; i < 3; i++) {
    if (!(mask & (1 << i))) continue;
    const c = (i - 1) * lane, a = c - KWMAX - TRAIL, b = c + KWMAX + TRAIL;
    if (a - lo > best) best = a - lo;
    if (b > lo) lo = b;
  }
  const end = hw + grace;
  if (end - lo > best) best = end - lo;
  return best;
}

/** THE PATTERN of the stage the course is about to draw: its ANCHOR = sample A at tick tT (its first sample after the bridge + THE PACE
 *  there; the start line + tick 0 for a run that starts on it — `lead` more room in front of the first car then). Its own dice
 *  (the run's seed + the stage — never the road's: `?traffic=0` drives the same road) */
export function trafficStage(C, stage, S, A, tT, lead) {
  const T = C.T, s = stage & SMASK;
  C.tsK[s] = -1; C.tsN[s] = 0;
  const tg = S.length > COL.tg ? S[COL.tg] : 0;
  if (!T.traffic || tg <= 0) return;
  const vp = speedOf(S, T), fair = T.fair > 0;
  let V = Math.floor(vp * S[COL.tf] / 100);
  // P6 — THE REACTION RULE (v7): a car whose centre is SEE up the road is at least `react` ticks of CLOSING from your nose — the longest car's
  // half length + yours counted: the stage's cars drive no slower than that lets them (the pattern stays rigid: ONE speed a stage)
  if (fair) { const vmin = vp - Math.floor((SEE - KLMAX - PL) / TRAFFIC.react); if (V < vmin) V = vmin; }
  const dv = vp - V;
  if (V <= 0 || dv <= 0) return;
  const hw = Math.floor(S[COL.w] * FP / 10), lane = Math.floor(hw * 2 / 3), tp = S[COL.tp], tt = S[COL.tt];
  let rng = seedRng((C.sd ^ Math.imul(stage + 1, 0x9e3779b1)) >>> 0);
  const dice = n => { rng = nextRng(rng); return rng % n; };
  // THE MIX (P4C's add-on): THE SEMI `tt` % · THE COP CAR COP_PCT % · the fill (SUV · sports · delivery) the rest, a third each
  const kindOf = () => { const r = dice(100); return r < tt ? K_SEMI : r < tt + COP_PCT ? K_COP : dice(3); };
  // (THE SEMI is never in a PAIR: on a curve its 15 m rides as a chord — its ends swing ≈ 0.9 m toward the middle lane, and two of them
  //  pinched the free lane shut — THE SIM found it; a pair's two are the cop car or the fill)
  const pairKind = () => { const r = dice(100); return r < COP_PCT + 10 ? K_COP : dice(3); };
  // a PAIR = the two OUTER lanes (mask 5): the free lane is the MIDDLE — the road's own centre line, whose radius every corner is built
  // for (an inner lane can be tighter than the car's own circle: THE SIM found that wall) — and only where it keeps a corridor
  const pairOk = corridor(5, hw, lane, T.grace) >= CORR;
  let o = dv * TRAFFIC.first + lead, prevFree = 7, prevHL = 0, n = 0, first = true, wasPair = false;
  const base = s * MAXC, far = dv * TRAFFIC.horizon;
  // (v7: the lanes go by the ROAD's stage — the lab's `?from=` included — and the middle lane a stage sooner)
  const lanesAt = fair ? stage + T.from : stage, midFrom = fair ? TRAFFIC.midFrom7 : TRAFFIC.midFrom;
  const swBase = fair ? TRAFFIC.swBase7 : TRAFFIC.swBase, swLane = fair ? TRAFFIC.swLane7 : TRAFFIC.swLane;
  // P6 — THE CLEAR STRETCH (v7): the first car's REAR ≥ `clear` ticks of TRAVEL at the stage's speed past the bridge at the pace (+ `lead`)
  const clear = vp * TRAFFIC.clear + lead;
  while (n < MAXC) {
    // (stages 2 – 3: the OUTER lanes only — you keep the middle and overtake; the middle lane from stage `midFrom` + 1)
    let mask = lanesAt >= midFrom ? 1 << dice(3) : dice(2) ? 4 : 1;
    // (never two pairs running: after one, a single car)
    if (tp > 0 && pairOk && !wasPair && n + 2 <= MAXC && dice(100) < tp) mask = 5;
    const pair = mask === 5, k0 = pair ? pairKind() : kindOf();
    // (THE SEMI keeps to an OUTER lane — the truck lane: 15 m alongside you in the middle of a corner left a ~0.1 % way through — THE SIM)
    if (k0 === K_SEMI && mask === 2) mask = dice(2) ? 4 : 1;
    const free = 7 & ~mask;
    wasPair = pair;
    const k1 = pair ? pairKind() : -1, hl = k1 >= 0 && KL[k1] > KL[k0] ? KL[k1] : KL[k0];
    if (!first) o += prevHL + hl + PL + PL + dv * (swBase + swLane * moveOf(prevFree, free)) + dv * dice(tg * 12 + 1);
    else if (fair && o < clear + hl) o = clear + hl;
    first = false;
    // P6 — THE REACTION RULE's second half (v7): a car comes onto the road (its centre passes the anchor) at tick tT − o / V; a player
    // `ahead` ticks in front of the pace is then ≥ SEE + its half length behind the anchor (at ¾ of the speed: the bridge before is slower)
    if (fair && lead === 0) { const need = V * TRAFFIC.ahead + Math.floor((SEE + hl) * 4 * V / (3 * vp)) + 1; if (o < need) o = need; }
    if (o > far) break;
    let put = 0;
    for (let i = 0; i < 3; i++) {
      if (!(mask & (1 << i))) continue;
      C.tco[base + n] = o; C.tcl[base + n] = i - 1; C.tck[base + n] = put === 0 ? k0 : k1; n++; put++;
    }
    prevFree = free; prevHL = hl;
  }
  C.tsK[s] = stage; C.tsA[s] = A; C.tsT[s] = tT; C.tsV[s] = V; C.tsE[s] = NOPE; C.tsL[s] = lane; C.tsN[s] = n; C.tsP[s] = vp;
  C.cars += n;
}

/** the stage that ends where THE BRIDGE begins (its first sample = `b`): its EXIT is known — and THE PRUNE (a car a lagging player would
 *  not pass before the exit comes off the pattern: far ahead of everyone now) */
export function trafficExit(C, stage, b) {
  const s = stage & SMASK;
  if (C.tsK[s] !== stage) return;
  const E = b * DS - EXIT, A = C.tsA[s] * DS, vp = C.tsP[s], V = C.tsV[s], dv = vp - V, base = s * MAXC;
  const lag = TRAFFIC.lag0 + TRAFFIC.lagPer * stage, L = lag > TRAFFIC.lagMax ? TRAFFIC.lagMax : lag;
  const allow = Math.floor(vp * L * V / dv);
  C.tsE[s] = E;
  for (let j = 0; j < C.tsN[s]; j++) {
    const k = C.tck[base + j];
    if (k < 0) continue;
    if (A + Math.floor(C.tco[base + j] * vp / dv) + allow + KL[k] > E) { C.tck[base + j] = -1; C.cars--; }
  }
}

/** car j of slot s: how far up the road it is at tick t (FP along from sample 0) — or −1 when it is not on the road (not yet past its
 *  anchor's bridge, past its exit, pruned, no such car) */
export function carAlong(C, s, j, t) {
  if (C.tsK[s] < 0 || j >= C.tsN[s] || C.tck[s * MAXC + j] < 0) return -1;
  const A = C.tsA[s] * DS, a = A + C.tco[s * MAXC + j] + C.tsV[s] * (t - C.tsT[s]);
  return a < A || a > C.tsE[s] ? -1 : a;
}

/** a car's pose at tick t (integers) → out { x, y, h (A16), k (kind), lat } — false when it is not on the road or not on the built road */
export function carPose(C, id, t, out) {
  const s = Math.floor(id / MAXC), j = id - s * MAXC, a = carAlong(C, s, j, t);
  if (a < 0) return false;
  const i = Math.floor(a / DS);
  if (i >= C.n || i <= C.n - RING) return false;
  const m = i & (RING - 1), f = a - i * DS, h = C.ph[m], sn = sinA(h), cs = cosA(h), lat = C.tcl[s * MAXC + j] * C.tsL[s];
  out.x = C.px[m] + ((f * sn + lat * cs) >> SIN_SHIFT);
  out.y = C.py[m] + ((f * cs - lat * sn) >> SIN_SHIFT);
  out.h = h; out.k = C.tck[s * MAXC + j]; out.lat = lat;
  return true;
}

/** is any car on the road from `back` behind you to `ahead` in front (FP along — THE BOTS' look: they weave only when there is a car to weave round) */
export function trafficNear(C, al, t, stage, back, ahead) {
  for (let q = 0; q < 2; q++) {
    const st = stage - q;
    if (st < 0) break;
    const s = st & SMASK;
    if (C.tsK[s] !== st) continue;
    for (let j = 0; j < C.tsN[s]; j++) { const a = carAlong(C, s, j, t); if (a >= 0 && a > al - back && a < al + ahead) return true; }
  }
  return false;
}

const P = { x: 0, y: 0, h: 0, k: 0, lat: 0 };
/** THE AIR (K.air — the bots' eyes only: never in the hash, never scored): the least side room this tick to a car within AIR_ALONG of
 *  being beside you (FP); AIR_NONE = no car there */
export const AIR_NONE = 1 << 20;
const AIR_ALONG = 3 * FP;
const abs = v => (v < 0 ? 0 - v : v);
/**
 * ONE TICK of traffic for car K (the engine's step, after the move): `al` = your car's distance up the road now (FP), K.al the tick
 * before. THE HIT (your box against a car's box — both rotated, the separating-axis test, integers) → 1 (the step puts the car OUT,
 * cause 'car': K.hitId = the car). THE NEAR MISS (feel only — never in the hash, never scored): the tick your centre passes a car's
 * centre with at most `nearCm` of air between the two boxes and no touch → K.nm++ · nmTick · nmSide (the side the car was on: −1 left)
 * · nmKind · nmId. THE AIR (K.air) for the bots. → 0
 */
export function trafficTick(K, C, al, stage) {
  K.air = AIR_NONE;
  for (let q = 0; q < 2; q++) {
    const st = stage - q;
    if (st < 0) break;
    const s = st & SMASK;
    if (C.tsK[s] !== st) continue;
    const n = C.tsN[s], base = s * MAXC;
    for (let j = 0; j < n; j++) {
      const a = carAlong(C, s, j, K.t);
      if (a < 0) continue;
      const u = al - a;
      if (u > REACH || u < 0 - REACH) continue;
      if (!carPose(C, base + j, K.t, P)) continue;
      const k = P.k, TL = KL[k], TW = KW[k], th = K.h - P.h, st2 = sinA(th), ct2 = cosA(th), as = abs(st2), ac = abs(ct2);
      const sn = sinA(P.h), cs = cosA(P.h), dx = K.x - P.x, dy = K.y - P.y;
      const along = (dx * sn + dy * cs) >> SIN_SHIFT, lat = (dx * cs - dy * sn) >> SIN_SHIFT;
      const pLat = (PL * as + PW * ac) >> SIN_SHIFT;
      const hit = abs(along) < TL + ((PL * ac + PW * as) >> SIN_SHIFT) && abs(lat) < TW + pLat
        && abs((lat * st2 + along * ct2) >> SIN_SHIFT) < PL + ((TW * as + TL * ac) >> SIN_SHIFT)
        && abs((lat * ct2 - along * st2) >> SIN_SHIFT) < PW + ((TW * ac + TL * as) >> SIN_SHIFT);
      if (hit) { K.hitId = base + j; K.outSide = lat >= 0 ? 1 : -1; K.air = 0; return 1; }
      // (THE AIR — the bots' eyes, never a rule: the side room to a car you are beside or about to be)
      if (abs(along) < TL + PL + AIR_ALONG) { const air = abs(lat) - TW - pLat; if (air < K.air) K.air = air < 0 ? 0 : air; }
      // THE NEAR MISS: your centre passed the car's centre this tick (the car moved V since the tick before)
      if (u >= 0 && K.al - (a - C.tsV[s]) < 0 && abs(lat) - TW - pLat <= NEAR) { K.nm++; K.nmTick = K.t; K.nmSide = lat >= 0 ? -1 : 1; K.nmKind = k; K.nmId = base + j; }
    }
  }
  return 0;
}
