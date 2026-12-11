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
//          ahead of every player then — the proof is in the doc). Players who drift wide lag the pace (their speed up the road is a
//          little under the road's) — and P6B: a player who keeps THE TIGHT INSIDE LINE (the PERFECT line) drives AHEAD of it, 2 – 4 s
//          by a few minutes in (THE SIM's bots never did: they hold the middle).
//   THE SEE LINE (P6B — v8, `T.line`; Bill's recording: a car faded in 1 – 2 car lengths ahead of him right off a GEAR UP bridge — he was
//          ahead of the pace, so the cars came onto the road at A right in front of him): MEASURED FROM THE PLAYER, NEVER THE PACE. Each car
//          is decided ONCE, by THE RUN'S OWN CAR (engine.js#step's `own` — never a bot's look-ahead, a drawn-car guess or a ghost's
//          prediction), on the tick it first stands past A: its REAR ≥ THE SEE LINE ahead of your NOSE (`TRAFFIC.lineCm` — past the
//          view's far fade, so never inside the picture on its first frame — or `lineT` of travel at the stage's speed, whichever is
//          more) → it is ON THE ROAD from then until its exit; closer → it NEVER exists for this run (not drawn, never hit). The SAME
//          answer whenever the road is built (a phone builds it 600 m ahead, the judge 320 m): a car already past A when its stage is
//          anchored was ≥ 150 m from the car then — always ON. Fewer cars only, never one more: THE GAP RULE holds.
//   THE PLAYER'S ANCHOR (P6B's add-on — v8, `T.anchor`; Bill: "after that stage you start to speed past the spawn point … for a while
//          there were no cars at all" + his 142 that never reached THE BOARD): a stage's pattern is NOT timed by the pace clock — its
//          tick tT is set by THE RUN'S OWN CAR when it passes P (`anchorCm` before A): tT = that tick + the pace's ticks from P to A. Every
//          player meets the stage's cars as a player on the pace would — a thumb ahead of the pace no longer outruns them (the empty
//          late road), one behind it no longer has them come on beside him; the drift the clock piled up over the run is gone.
//   THE OWN PRUNE (the same add-on — v8): v7 pruned when the course DREW the next bridge — the phone (its view builds 600 m ahead) and
//          the judge (320 m) pruned at different moments, and a fast player met a car in between: empty on his phone, there in the
//          judge's replay (its hit → the log runs past the out → refused 'after'). v8 prunes when THE RUN'S OWN CAR passes `pruneCm`
//          before the exit, measured from THAT car: a car it would not reach before the exit (driving on at the stage's speed, `pruneLag`
//          ticks of slack) comes off — ≥ 120 m up the road then, never in view; the same tick whoever built the road how far.
// THE GAP RULE (pattern time): never three abreast — a PAIR fills the two OUTER lanes and leaves the MIDDLE (the road's own line: every
// corner's radius is built for it), only where it leaves a drifting car's width + room, and never two pairs running;
// between two cars at least both lengths + yours + `swBase` ticks of closing, and `swLane` more for every lane the free way moves.
// A car = (lane −1 · 0 · +1, its offset, its kind — SUV · sports car · delivery van · THE COP CAR · THE SEMI: P4C's add-on, JAYWALK's car kit).
//   trafficReset(C) · trafficStage(C) (the course, at a stage's anchor) · trafficExit(C, bridgeSample) · carAlong(C, s, j, t, loose) ·
//   carPose(C, id, t, out, loose) · trafficSee(C, al, t) (THE SEE LINE — the run's own car) · trafficTick(K, C, al, stage, own) (the
//   engine's step: THE SEE LINE · THE HIT → OUT 'car' · THE NEAR MISS → the car's `nm*`)
import { seedRng, nextRng } from '../lightsout/rng.js';
import { sinA, cosA, SIN_SHIFT } from './tables.js';
import { FP, DS, RING, TICK_HZ, START_AT, AHEAD, COL, TRAFFIC, KINDS, K_SEMI, K_COP, COP_PCT, CAR_BOX, CHASE } from './tuning.js';

const MAXC = TRAFFIC.maxCars, SLOTS = TRAFFIC.slots, SMASK = SLOTS - 1, NOPE = 2147483647;
const cm = v => Math.floor(v * FP / 100);
const PL = cm(CAR_BOX[0]), PW = cm(CAR_BOX[1]), KL = KINDS.map(k => cm(k[0])), KW = KINDS.map(k => cm(k[1]));
const ANCHOR = cm(TRAFFIC.anchorCm), PRUNE = cm(TRAFFIC.pruneCm);
const KWMAX = cm(KINDS.reduce((a, k) => (k[1] > a ? k[1] : a), 0)), KLMAX = cm(KINDS.reduce((a, k) => (k[0] > a ? k[0] : a), 0)), SEE = cm(TRAFFIC.seeCm), NEAR = cm(TRAFFIC.nearCm), TRAIL = cm(TRAFFIC.trailCm), CORR = cm(TRAFFIC.corrCm), EXIT = cm(TRAFFIC.exitCm), LINE = cm(TRAFFIC.lineCm);
/** the furthest along a car can be from you and still touch you (both half lengths + the air of a near miss, rounded up) */
const REACH = PL + cm(400) + NEAR + FP;
export const TRAFFIC_SLOTS = SLOTS, TRAFFIC_MAX = MAXC;
/** (THE INVISIBLE CAR HOTFIX — read only by the drawing: carsee.js — a car this close along can still touch you; FP) */
export const TRAFFIC_REACH = REACH;
/** a car's id → its slot + index (the view + the hit's `hitId`) */
export const idOf = (s, j) => s * MAXC + j;

/** the traffic's state, on the course (createCourse spreads it in): per SLOT (a stage, the last SLOTS kept) its stage (−1 none), anchor
 *  sample, anchor tick, speed (FP a tick), exit (FP along — NOPE until known), its lane step (FP), its cars, its cars THE SEE LINE has not
 *  decided yet (`tsU`); per CAR its offset (FP along, at the anchor tick), lane (−1 · 0 · 1), kind (−1 = PRUNED) and THE SEE LINE's word
 *  (`tlv` — v8: 0 not decided yet · 1 ON THE ROAD · −1 never, for this run) */
export function trafficState() {
  return {
    tsK: new Int32Array(SLOTS).fill(-1), tsA: new Int32Array(SLOTS), tsT: new Int32Array(SLOTS), tsV: new Int32Array(SLOTS), tsE: new Int32Array(SLOTS),
    tsL: new Int32Array(SLOTS), tsN: new Int32Array(SLOTS), tsP: new Int32Array(SLOTS),
    tco: new Int32Array(SLOTS * MAXC), tcl: new Int8Array(SLOTS * MAXC), tck: new Int8Array(SLOTS * MAXC),
    tsU: new Int32Array(SLOTS), tlv: new Int8Array(SLOTS * MAXC),
    tsR: new Int8Array(SLOTS), tsD: new Int32Array(SLOTS), tsQ: new Int32Array(SLOTS), tsX: new Int8Array(SLOTS),   // (P6B's add-on — THE PLAYER'S ANCHOR: anchored? · the pace's ticks P → A · P · pruned yet?)
    tko: new Int8Array(SLOTS * MAXC), tsC: new Int32Array(SLOTS), tsRn: new Int32Array(SLOTS),   // (7B — THE COP CHASE: every car's kind AS LAID (a prune never touches it) · the corners done at the anchor · the row's corners)
    pace: 0, tpend: 0, cars: 0,
  };
}
export function trafficReset(C) { C.tsK.fill(-1); C.tsN.fill(0); C.tsU.fill(0); C.tlv.fill(0); C.tsR.fill(0); C.tsX.fill(0); C.pace = 0; C.tpend = 0; C.cars = 0; }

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
  C.tsK[s] = -1; C.tsN[s] = 0; C.tsU[s] = 0;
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
    // (P6B's add-on — v8: every player is on the pace at the bridge now (THE PLAYER'S ANCHOR), so the entry keeps THE SEE LINE itself — the rear
    //  ≥ 72 m from the nose of a player 1 s ahead — never only SEE: no car is ever laid that THE SEE LINE would keep off a player on the pace)
    if (fair && lead === 0) { const see = T.line ? LINE + PL + hl : SEE + hl, need = V * TRAFFIC.ahead + Math.floor(see * 4 * V / (3 * vp)) + 1; if (o < need) o = need; }
    if (o > far) break;
    let put = 0;
    for (let i = 0; i < 3; i++) {
      if (!(mask & (1 << i))) continue;
      C.tco[base + n] = o; C.tcl[base + n] = i - 1; C.tck[base + n] = put === 0 ? k0 : k1; C.tko[base + n] = C.tck[base + n]; n++; put++;
    }
    prevFree = free; prevHL = hl;
  }
  // P6B's add-on — THE PLAYER'S ANCHOR (v8): a stage after the first waits for the run's own car to pass P (`anchorCm` before A); the pace's
  // ticks from P to A (the pace clock's own sum, the ring's speeds) are kept to time it then. The run's start + an older set: as before
  const own = T.anchor > 0 && lead === 0;
  C.tsR[s] = own ? 0 : 1; C.tsX[s] = 0;
  if (own) {
    const q = A - Math.floor(ANCHOR / DS);
    let sum = 0;
    for (let k = q < START_AT ? START_AT : q; k < A; k++) { const v = C.pv[k & (RING - 1)]; if (v > 0) sum += Math.floor(DS * 4096 / v); }
    C.tsD[s] = (C.pace >> 12) - ((C.pace - sum) >> 12); C.tsQ[s] = A * DS - ANCHOR; tT = 0;
  } else if (lead === 0 && T.paceLag > 0) tT += T.paceLag;   // (P6B — the lab's `?lead=`: the pattern laid as if you were this far ahead of the pace)
  C.tsK[s] = stage; C.tsA[s] = A; C.tsT[s] = tT; C.tsV[s] = V; C.tsE[s] = NOPE; C.tsL[s] = lane; C.tsN[s] = n; C.tsP[s] = vp; C.tsC[s] = C.cd0; C.tsRn[s] = S[COL.n];   // (v12: the corners done at the STAGE's start — a jump stage's anchor is after its landing: THE LATE CHASE counts its corners to come from there; every other stage's anchor = its start, the same number)
  C.tlv.fill(0, base, base + n); C.tsU[s] = n;   // (P6B — THE SEE LINE: every car waits for the run's own car's word)
  C.cars += n;
}

/** the stage that ends where THE BRIDGE begins (its first sample = `b`): its EXIT is known — and THE PRUNE (a car a lagging player would
 *  not pass before the exit comes off the pattern: far ahead of everyone now) */
export function trafficExit(C, stage, b) {
  const s = stage & SMASK;
  if (C.tsK[s] !== stage) return;
  const E = b * DS - EXIT, A = C.tsA[s] * DS, vp = C.tsP[s], V = C.tsV[s], dv = vp - V, base = s * MAXC;
  if (C.T.anchor) { C.tsE[s] = E; return; }   // (P6B's add-on — v8: THE OWN PRUNE, by the run's own car — trafficSee)
  const lag = TRAFFIC.lag0 + TRAFFIC.lagPer * stage, L = lag > TRAFFIC.lagMax ? TRAFFIC.lagMax : lag;
  const allow = Math.floor(vp * L * V / dv);
  C.tsE[s] = E;
  for (let j = 0; j < C.tsN[s]; j++) {
    const k = C.tck[base + j];
    if (k < 0) continue;
    if (A + Math.floor(C.tco[base + j] * vp / dv) + allow + KL[k] > E) { C.tck[base + j] = -1; C.cars--; if (C.tlv[base + j] === 0) { C.tlv[base + j] = -1; C.tsU[s]--; } }
  }
}

/** car j of slot s: how far up the road it is at tick t (FP along from sample 0) — or −1 when it is not on the road (not yet past its
 *  anchor's bridge, past its exit, pruned, no such car — P6B, v8: THE SEE LINE kept it off this run's road). `loose` (a LOOK-AHEAD's —
 *  the bots' plans, a drawn-car guess, a ghost's prediction: never the run's own car) = a car THE SEE LINE has not decided yet counts as
 *  on the road (the careful guess: a look-ahead never steers into a car that may come) */
export function carAlong(C, s, j, t, loose = 0) {
  if (C.tsK[s] < 0 || j >= C.tsN[s] || C.tck[s * MAXC + j] < 0 || !C.tsR[s]) return -1;   // (P6B's add-on: a stage not anchored yet has no car on the road)
  if (C.T.line) { const w = C.tlv[s * MAXC + j]; if (w < 0 || (w === 0 && !loose)) return -1; }
  const A = C.tsA[s] * DS, a = A + C.tco[s * MAXC + j] + C.tsV[s] * (t - C.tsT[s]);
  return a < A || a > C.tsE[s] ? -1 : a;
}

/** a car's pose at tick t (integers) → out { x, y, h (A16), k (kind), lat } — false when it is not on the road or not on the built road */
export function carPose(C, id, t, out, loose = 0) {
  const s = Math.floor(id / MAXC), j = id - s * MAXC, a = carAlong(C, s, j, t, loose);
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
    for (let j = 0; j < C.tsN[s]; j++) { const a = carAlong(C, s, j, t, 1); if (a >= 0 && a > al - back && a < al + ahead) return true; }
  }
  return false;
}

/**
 * P6B — THE SEE LINE (v8 — `T.line`; nothing on an older rule set): THE RUN'S OWN CAR (at `al`, FP along, on tick t) decides every car not
 * decided yet that stands past its anchor A now — ON THE ROAD when its REAR is ≥ THE SEE LINE ahead of your NOSE (`TRAFFIC.lineCm`, or
 * `lineT` ticks of travel at its stage's speed, whichever is more) and it is not past its exit; else NEVER (for this run). A car decides on
 * the first tick it stands past A — the same tick whenever its stage was laid (a car already past A when its stage is laid was ≥ AHEAD
 * samples from the car: ON). PURE + integers; nothing allocated.
 */
export function trafficSee(C, al, t) {
  const T = C.T;
  if (!T.line && !T.anchor) return;
  const near = al + PL;
  for (let s = 0; s < SLOTS; s++) {
    if (C.tsK[s] < 0) continue;
    // P6B's add-on — THE PLAYER'S ANCHOR: the run's own car passes P → the stage's pattern is timed from it
    if (!C.tsR[s]) { if (al < C.tsQ[s]) continue; C.tsT[s] = t + C.tsD[s] + (T.paceLag > 0 ? T.paceLag : 0); C.tsR[s] = 1; }
    // … THE OWN PRUNE: the run's own car passes `pruneCm` before the exit → what it would not reach before the exit comes off
    if (T.anchor && !C.tsX[s] && C.tsE[s] !== NOPE && al >= C.tsE[s] - PRUNE) ownPrune(C, s, al, t);
    if (C.tsU[s] <= 0 || !T.line) continue;
    const A = C.tsA[s] * DS, base = s * MAXC, n = C.tsN[s], go = C.tsV[s] * (t - C.tsT[s]), lt = C.tsP[s] * TRAFFIC.lineT, need = lt > LINE ? lt : LINE;
    for (let j = 0; j < n; j++) {
      if (C.tlv[base + j] !== 0) continue;
      const k = C.tck[base + j];
      if (k < 0) { C.tlv[base + j] = -1; C.tsU[s]--; continue; }
      const a = A + C.tco[base + j] + go;
      if (a < A) continue;                                       // (not on the road yet: it decides the tick it passes A)
      C.tlv[base + j] = a - KL[k] - near >= need ? 1 : -1;   // (never the exit here: known sooner on a phone — a car past it is off the road by carAlong)
      C.tsU[s]--;
    }
  }
}

/** THE OWN PRUNE of slot s (v8): your car at `al` on tick t — a car still ahead that you, driving on at the stage's speed with `pruneLag`
 *  ticks of slack, would not reach before the exit comes off (never seen: ≥ 120 m up the road now) */
function ownPrune(C, s, al, t) {
  C.tsX[s] = 1;
  const A = C.tsA[s] * DS, vp = C.tsP[s], V = C.tsV[s], dv = vp - V, E = C.tsE[s], base = s * MAXC, go = V * (t - C.tsT[s]);
  const allow = Math.floor(vp * TRAFFIC.pruneLag * V / dv);
  for (let j = 0; j < C.tsN[s]; j++) {
    const k = C.tck[base + j];
    if (k < 0) continue;
    const d = A + C.tco[base + j] + go - al;
    if (d <= 0) continue;                                        // (beside you or passed: never taken off)
    if (al + Math.floor(d * vp / dv) + allow + KL[k] > E) { C.tck[base + j] = -1; C.cars--; if (C.tlv[base + j] === 0) { C.tlv[base + j] = -1; C.tsU[s]--; } }
  }
}

/** 7B — THE COP CHASE: the slot's CHASE COP (its car index j) — or −1: none (yet). The FIRST cop car of the stage's pattern, in the order it was
 *  laid, whose PASS POINT E (where a car on the stage's pace passes it: A + o · vp / (vp − V) — a pattern number, the same for every phone of a
 *  match) is ≥ `clearT` ticks of travel past the bridge, has `c0` … `c1` of the stage's corners still to come, no HAIRPIN sign from 12 m behind
 *  it to `hairCm` on, and its seeded dice (the seed, the stage, the car) under `pct`. A stage whose jump was planned (course.js#jP) has none;
 *  nor an older rule set. `idx` = the asking car's sample: a pass point whose look-ahead lies past what every engine surely has built (idx +
 *  AHEAD) is not decided yet (−1 — every later cop is further still). PURE + integers; reads the course only, writes nothing */
const HAIR_S = Math.floor(cm(CHASE.hairCm) / DS);
export function chaseCop(C, s, idx) {
  const T = C.T, st = C.tsK[s];
  if (!T.chase || st < 0 || st + T.from < CHASE.from || (C.jP[s] === st && !(T.late && st + T.from >= CHASE.lateFrom))) return -1;   // (v12 — THE LATE CHASE: a late jump stage may chase too — its cars come on after the landing)
  const A = C.tsA[s] * DS, vp = C.tsP[s], dv = vp - C.tsV[s], base = s * MAXC, n = C.tsN[s];
  if (dv <= 0) return -1;
  for (let j = 0; j < n; j++) {
    const kd = C.tko[base + j];
    if (kd < 0 || !((CHASE.kinds >> kd) & 1)) continue;
    const E = A + Math.floor(C.tco[base + j] * vp / dv);
    if (E - A < vp * CHASE.clearT) continue;
    const k = Math.floor(E / DS);
    if (k + HAIR_S > idx + AHEAD || k - 24 <= C.n - RING) return -1;
    const rem = C.tsRn[s] - (C.pk[k & (RING - 1)] - C.tsC[s]);
    if (rem < CHASE.c0 || rem > CHASE.c1) continue;
    let hair = 0;
    for (let q = k - 24; q <= k + HAIR_S && !hair; q++) { const t = C.pt[q & (RING - 1)]; if (t === 2 || t === -2) hair = 1; }
    if (hair) continue;
    let r = seedRng((C.sd ^ Math.imul(st + 1, 0x2545f491) ^ Math.imul(j + 1, 0x632be5ab)) >>> 0);
    r = nextRng(r);
    if (r % 100 < CHASE.pct) { CHASE_REM[0] = rem; return j; }
  }
  return -1;
}
/** the corners still to come at the latest chase cop chaseCop found (its scratch — read right after a hit: engine.js's start gap) */
export const CHASE_REM = new Int32Array(1);

const P = { x: 0, y: 0, h: 0, k: 0, lat: 0 };
/** THE AIR (K.air — the bots' eyes only: never in the hash, never scored): the least side room this tick to a car within AIR_ALONG of
 *  being beside you (FP); AIR_NONE = no car there */
export const AIR_NONE = 1 << 20;
const AIR_ALONG = 3 * FP;
const abs = v => (v < 0 ? 0 - v : v);
/**
 * ONE TICK of traffic for car K (the engine's step, after the move): `al` = your car's distance up the road now (FP), K.al the tick
 * before. `own` = K is THE RUN'S OWN CAR (engine.js#tick — the live run, the replay, the judge, a ghost's confirmed car): THE SEE LINE is
 * decided first (trafficSee); a look-ahead's car (own 0) reads the cars not decided yet as on the road (carAlong's `loose`). THE HIT (your box against a car's box — both rotated, the separating-axis test, integers) → 1 (the step puts the car OUT,
 * cause 'car': K.hitId = the car). THE NEAR MISS (feel only — never in the hash, never scored): the tick your centre passes a car's
 * centre with at most `nearCm` of air between the two boxes and no touch → K.nm++ · nmTick · nmSide (the side the car was on: −1 left)
 * · nmKind · nmId. THE AIR (K.air) for the bots. → 0
 */
export function trafficTick(K, C, al, stage, own = 0) {
  K.air = AIR_NONE;
  if (own) trafficSee(C, al, K.t);
  const loose = own ? 0 : 1;
  for (let q = 0; q < 2; q++) {
    const st = stage - q;
    if (st < 0) break;
    const s = st & SMASK;
    if (C.tsK[s] !== st) continue;
    const n = C.tsN[s], base = s * MAXC;
    for (let j = 0; j < n; j++) {
      const a = carAlong(C, s, j, K.t, loose);
      if (a < 0) continue;
      const u = al - a;
      if (u > REACH || u < 0 - REACH) continue;
      if (!carPose(C, base + j, K.t, P, loose)) continue;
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
      if (u >= 0 && K.al - (a - C.tsV[s]) < 0) {
        { const air = abs(lat) - TW - pLat; if (air <= NEAR) { K.nm++; K.nmTick = K.t; K.nmSide = lat >= 0 ? -1 : 1; K.nmKind = k; K.nmId = base + j; K.nma = air < 0 ? 0 : air; } }   // (v12 — THE SHAKE reads the pass's air: K.nma)
        // 7B — THE COP CHASE: you passed the stage's CHASE COP → he LIGHTS UP (at most one chase a stage)
        if (K.ch === 0 && K.cst !== st && C.T.chase && ((CHASE.kinds >> k) & 1) && chaseCop(C, s, K.idx) === j) { K.ch = 1; K.cg = CHASE.gap0 + CHASE.gapK * CHASE_REM[0] - (C.T.late && st + C.T.from >= CHASE.lateFrom ? CHASE.lateG * (st + C.T.from - CHASE.lateFrom + 1 > CHASE.lateK ? CHASE.lateK : st + C.T.from - CHASE.lateFrom + 1) : 0); K.cq = 0; K.cst = st; K.cid = base + j; K.ct0 = K.t; K.cpf = K.pf; K.cnm = K.nm; K.chn++; }
      }
    }
  }
  return 0;
}
