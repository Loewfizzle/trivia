// SIDEWAYS — THE COURSE (P1 + P2A — docs/sideways.md "THE COURSE" · "THE STAGES"): the road = f(seed). PURE + INTEGERS ONLY + CROSS-ENGINE
// SAFE (shifts, xors, Math.imul, + − ×, an integer division of small integers through Math.floor — never a sine, a root, a float in the
// state, a clock or a dice that is not the seed's). The road is its CENTRE LINE, one sample every half metre: straights + corners (a corner
// = the heading stepping the same amount every sample). It is built AHEAD lazily, into a ring (zero garbage for ever): the same samples
// whoever asks, whenever.
// THE STAGES (P2A): the road is a run of STAGES — each a run of corners at ONE speed, ending on a BRIDGE (a straight, STRAIGHT UP THE SCREEN:
// the stage's last corner is THE RETURN, it brings the heading back to exactly 0). Part way across the bridge = GEAR UP: from there the
// speed + the width climb to the next stage's (a straight line across the rest of the span) — the next stage is faster + harder.
//   createCourse() · resetCourse(C, seed, T) · ensure(C, upTo) · stageRow(stage)
// A sample k (read through `k & MASK` — the last RING samples are kept):
//   px py   where the centre line is (FP)            ph   the heading of the piece from k to k + 1 (A16)
//   pc      the heading's step a sample (0 on a straight, ± in a corner: its side)
//   ps      the side of THE NEXT CORNER (+1 right, −1 left) — a corner is "next" until its last sample is behind
//   pk      corners CLEARED once the car is at this sample (how many corners end at or before it)
//   pw      the road's half width here (FP)           pv   the car's speed here (FP a tick)
//   pg      GEAR UPs behind this sample (the stage the car is in = pg + the lab's `from`)      pb   1 on a bridge
//   pj      7A — THE JUMP: 1 = this sample is the RAMP's (its lane: the jump's) · 2 = THE BROKEN GAP (the whole deck) · 0 = road
//   pt      THE CHEVRONS (P2B): a sign stands on the OUTSIDE of the corner at this sample — ±1 a sharp corner · ±2 a hairpin (the sign = the
//           way the corner bends: + right, − left); 0 = none
// v13 — GOLD GEMS (GEM in tuning.js): a ring of the gems laid so far (`gN`): gA where (FP along) · gL across (FP from the centre line) · gT its
//   kind (1 THE INSIDE · 2 THE SQUEEZE) — laid as a corner begins (gemCorner — their own dice, never the road's: v13's road IS v12's)
import { hashString } from '../../core/rng.js';
import { seedRng, nextRng } from '../lightsout/rng.js';
import { sinA, cosA, SIN_SHIFT } from './tables.js';
import { trafficState, trafficReset, trafficStage, trafficExit, gemBeside } from './traffic.js';
import { FP, DS, PER_M, RING, AHEAD, START_AT, DEG, RAD, TICK_HZ, COL, GEAR_AT, RETURN_MIN, EASY, EASY_A, TIGHT, BACK, HAIR, BIG, SHARP, SIGN_FROM, SIGN_EVERY, TUNE, JUMP, TRAFFIC, GEM, GEMS } from './tuning.js';

export const MASK = RING - 1;
const HALF = 1 << (SIN_SHIFT - 1);
/** 7A — the ramp's + THE BROKEN GAP's samples (JUMP.rampCm · gapCm — whole samples: the lip is a sample's start) */
export const JUMP_RAMP = Math.floor((JUMP.rampCm * FP / 100 + DS - 1) / DS), JUMP_GAP = Math.floor((JUMP.gapCm * FP / 100 + DS - 1) / DS);

/** 7B — THE LANE CALL: jump slot j's first ARROW (a sample — `JUMP.callT` ticks of travel at the lip's speed before the ramp's start). Look only */
export function laneCallAt(C, j) { const L = C.jL[j], v = C.pv[L & MASK]; return L - JUMP_RAMP - (v > 0 ? Math.floor((v * JUMP.callT + DS - 1) / DS) : 0); }

/** THE STAGES' row of a stage (the last row for every stage past the table) — of the rule set's own table (P6: v7's · v6's · v5's) */
export function stageRow(stage, T = TUNE) { const S = T.stages; return S[stage < 0 ? 0 : stage >= S.length ? S.length - 1 : stage]; }

export function createCourse() {
  return {
    px: new Int32Array(RING), py: new Int32Array(RING), ph: new Int32Array(RING), pc: new Int32Array(RING),
    ps: new Int8Array(RING), pk: new Int32Array(RING), pw: new Int32Array(RING), pv: new Int32Array(RING),
    pg: new Int32Array(RING), pb: new Int8Array(RING), pt: new Int8Array(RING), pj: new Int8Array(RING),
    n: 0,                       // samples built so far
    rng: 1, T: TUNE,
    sd: 1,                      // the run's seed as the dice first had it — THE SCENERY's (scenery.js: places are a hash of it; the road's own dice are never touched)
    gx: 0, gy: 0, gh: 0,        // the builder's pen
    left: 0, step: 0,           // the piece being drawn: samples left, the heading's step a sample (0 = a straight)
    side: 1, cn: 0, cstep: 0,   // the corner planned next: its side, its samples, its step
    cx: 0,                      // … and how many of its first samples step one more (THE RETURN lands on straight-up exactly)
    done: 0,                    // corners finished
    cd0: 0,                     // (v12) … at the start of the stage being drawn (its bridge) — a jump stage's traffic is anchored after its landing
    stg: 0, cleft: 0,           // the stage being drawn (GEAR UPs so far), its corners still to come
    blen: 0, bl: 0,             // the bridge at the head of the straight being drawn: its samples, how many are left
    easy: 0,                    // the run's gentle first corners still to come (A FAST START)
    csg: 0, cj: 0,              // the corner planned next: its sign (0 · ±1 sharp · ±2 hairpin); samples drawn of the corner being drawn
    hairs: 0, links: 0,         // hairpins + tight links planned so far (the sim's count)
    // 7A — JUMPS (v10): per SLOT (a stage — the last 4 kept, as traffic's) the jump's stage (−1 none) · its LIP (the sample the gap starts at)
    // · its lane (−1 · 0 · 1) · the lane step (FP) · its straight's first + end sample; the stage being drawn: the corner the jump waits for
    // (`jk` — 0 none), its lane, corners planned in the stage, the first sample past the stage's bridge; `jdone` the run's first jump stage seen
    jK: new Int32Array(4).fill(-1), jL: new Int32Array(4), jN: new Int8Array(4), jW: new Int32Array(4), jS: new Int32Array(4), jE: new Int32Array(4),
    jk: 0, jln: 0, cno: 0, ba: 0, jdone: 0, jumps: 0,
    jP: new Int32Array(4).fill(-1),   // (7B — per SLOT: the stage whose jump was PLANNED at its start (−1 none) — a planned jump stage never has a cop chase)
    gA: new Int32Array(GEMS), gL: new Int32Array(GEMS), gT: new Int8Array(GEMS), gN: 0, gc: 0, grng: 1,   // (v13 — GOLD GEMS: the ring · laid so far · corners to the next · their dice)
    ...trafficState(),          // P4C — TRAFFIC (traffic.js): its slots + cars, THE PACE CLOCK (`pace` — 1 / 4096 ticks), a pattern to lay (`tpend`)
  };
}

/** the seed (a number or a string) → the dice's first state */
export const seedOf = seed => seedRng(typeof seed === 'number' ? seed >>> 0 : hashString(`sideways:${seed}`));

const draw = C => (C.rng = nextRng(C.rng));
/** a seeded whole number in lo … hi */
const between = (C, lo, hi) => (hi <= lo ? lo : lo + draw(C) % (hi - lo + 1));

/** plan the next corner (its side, angle, radius) + the straight in front of it; the straight starts now. `fresh` = a stage's first corner
 *  (either side); `open` = the run's opening straight.
 *  P2B — THE MEANER CORNERS (the stage's shares, all f(seed)): a HAIRPIN = as far round as the band lets the road turn, at the stage's
 *  tightest radius · a TIGHT LINK = the straight in front of the corner is a few metres (an S-BEND when it turns the other way than the
 *  last corner, BACK-TO-BACK when the same way) · the run's first corners are GENTLE (A FAST START). */
function plan(C, fresh, open) {
  const T = C.T, S = stageRow(C.stg + T.from, T), gh = C.gh, off = gh < 0 ? 0 - gh : gh;
  let side = C.side, ang = 0, exact = false, hair = false, link = false;
  if (C.cleft === 1 && off >= RETURN_MIN) { side = gh > 0 ? -1 : 1; ang = off; exact = true; }   // THE RETURN: back to straight up the screen, for the bridge
  else {
    if (C.cleft === 1) C.cleft = 2;                             // (too near straight-up for a corner to bring it back: one more corner first)
    // THE SIDE: mostly the other way than the last corner; the band decides when one side has no room
    side = fresh ? (draw(C) & 1 ? 1 : -1) : (draw(C) % 100 < T.alternate ? -C.side : C.side);
    const aMin = S[COL.a0] * DEG, aMax = S[COL.a1] * DEG;
    let room = side > 0 ? T.band - gh : T.band + gh;
    // (BACK-TO-BACK: a tight link that turns the SAME way as the last corner keeps its side with whatever room the band has left, from
    //  BACK degrees — the second half of a corner that tightens; any other corner needs its stage's least angle, or it takes the other side)
    //  (P6: never during the run's GENTLE first corners — v7's stage 1 has tight links; an older table's stage 1 has none, so its dice are unmoved)
    link = !open && !fresh && S[COL.t] > 0 && C.easy === 0 && draw(C) % 100 < S[COL.t];
    if (room < (link && side === C.side ? BACK * DEG : aMin)) { side = -side; room = side > 0 ? T.band - gh : T.band + gh; }
    if (S[COL.h] > 0 && draw(C) % 100 < S[COL.h] && C.easy === 0) {
      // A HAIRPIN: the side with the more room, as far as the band lets it
      const other = T.band + T.band - room;
      if (other > room) { side = -side; room = other; }
      if (room >= HAIR[0] * DEG) { ang = room > HAIR[1] * DEG ? HAIR[1] * DEG : room; hair = true; }
    }
    if (!hair) {
      if (C.easy > 0) { C.easy--; ang = between(C, EASY_A[0] * DEG, EASY_A[1] * DEG); }
      else ang = between(C, aMin, aMax);
      if (ang > room) ang = room;
    }
  }
  const R = (hair ? S[COL.r0] : between(C, S[COL.r0], S[COL.r1])) * FP;
  const st = Math.floor(RAD * DS / R);                         // the heading's step a sample at this radius
  let n = Math.floor(ang / st), base = st, more = 0;
  if (exact) {
    // the whole angle, to the last unit: one sample more when it does not divide — every step ≤ the radius's own (never a tighter corner)
    if (n * st !== ang) n++;
    if (n < 1) n = 1;
    base = Math.floor(ang / n); more = ang - base * n;
  } else if (n < 2) n = 2;
  C.side = side; C.cn = n; C.cstep = side * base; C.cx = more;
  C.csg = hair ? side + side : ang >= SHARP * DEG ? side : 0;
  // the straight in front of it: the opening's · a TIGHT LINK (never into a stage's first corner: that straight is the bridge's) · the stage's own
  // (never into a BIG corner — a hairpin, or BIG degrees and more: the sim's ace needs the room to set it up)
  const tight = link && !hair && ang < BIG * DEG;
  if (hair) C.hairs++;
  if (tight) C.links++;
  C.left = (open ? T.open : tight ? between(C, TIGHT[0], TIGHT[1]) : between(C, S[COL.s0], S[COL.s1])) * PER_M;
  C.step = 0;
  C.cno++;
  // 7A — THE JUMP's STRAIGHT (v10): in front of the stage's `jk`-th corner (or the next one): never in THE CLEAR STRETCH after the bridge, never
  // in front of a hairpin, never a TIGHT LINK's (the S-bends + back-to-backs stay v9's). Its length = the run-up + the flight + the landing's
  // straight at the stage's speed. The road's dice above are drawn exactly as v9 draws them: v10's corners ARE v9's — only that one plain
  // straight a jump stage is longer
  if (C.jk > 0 && C.cno >= C.jk && !open && !fresh) {
    const vp = Math.floor(S[COL.spd] * T.speedPct * FP / (10 * 100 * TICK_HZ));
    if (!hair && !tight && vp > 0 && (C.n - C.ba) * DS >= vp * TRAFFIC.clear) {
      const run = Math.floor((vp * JUMP.runT + DS - 1) / DS), fly = Math.floor((vp * JUMP.air + DS - 1) / DS), after = Math.floor((vp * JUMP.afterT + DS - 1) / DS);
      const j = C.stg & 3, hw = Math.floor(S[COL.w] * FP / 10);
      C.left = run + fly + after;
      C.jK[j] = C.stg; C.jL[j] = C.n + run; C.jN[j] = C.jln; C.jW[j] = Math.floor(hw * 2 / 3); C.jS[j] = C.n; C.jE[j] = C.n + C.left;
      C.jk = 0; C.jumps++;
      return;
    }
  }
  // (no corner left for it — the stage's last is being planned: no jump this stage; its traffic comes on as a stage without one)
  if (C.jk > 0 && C.cleft <= 1) { C.jk = 0; if (C.tpend === 2) C.tpend = 1; }
}

/** 7A — the stage about to be drawn: does it carry a JUMP (v10)? Its own dice (the seed + the stage — never the road's: the road's corners are
 *  v9's dice): the run's FIRST stage from JUMP.from always, a later one JUMP.pct %; its corner (k0 … k1) + its lane (−1 · 0 · 1) */
function jumpStage(C) {
  C.jk = 0; C.cno = 0; C.jP[C.stg & 3] = -1;
  const T = C.T;
  if (!T.jump || C.stg + T.from < JUMP.from) return;
  let r = seedRng((C.sd ^ Math.imul(C.stg + 1, 0x7feb352d)) >>> 0);
  r = nextRng(r);
  const first = !C.jdone;
  C.jdone = 1;
  if (!first && r % 100 >= JUMP.pct) return;
  r = nextRng(r); C.jk = JUMP.k0 + r % (JUMP.k1 - JUMP.k0 + 1); C.jP[C.stg & 3] = C.stg;
  r = nextRng(r); C.jln = (r % 3) - 1;
}

function emit(C) {
  const T = C.T;
  if (C.left === 0) {
    if (C.step === 0 && C.cn > 0) { if (T.gem) gemCorner(C, C.cn, C.side); C.left = C.cn; C.step = C.cstep; C.cn = 0; C.cj = 0; }   // the straight is done: its corner (v13: a gem may lie on it)
    else {
      // the corner is done: the next straight — or, after a stage's last corner, THE BRIDGE (then the next stage's first straight)
      C.done++; C.cleft--;
      if (C.cleft > 0) plan(C, false, false);
      else {
        const b = stageRow(C.stg + T.from, T)[COL.b] * PER_M;
        trafficExit(C, C.stg, C.n);                               // (P4C: the stage's traffic leaves before this bridge — its exit is known now)
        C.stg++; C.cleft = stageRow(C.stg + T.from, T)[COL.n]; C.tpend = 1; C.cd0 = C.done;
        jumpStage(C); if (C.jk > 0) C.tpend = 2;   // (7A — a jump stage's traffic waits for the end of its jump's straight)
        plan(C, true, false);
        C.blen = b; C.bl = b; C.left += b;
      }
    }
  }
  const i = C.n & MASK;
  let stp = C.step;
  if (stp !== 0 && C.cx > 0) { stp += C.side; C.cx--; }
  C.px[i] = C.gx; C.py[i] = C.gy; C.ph[i] = C.gh; C.pc[i] = stp; C.ps[i] = C.side; C.pk[i] = C.done;
  // THE CHEVRONS: a sharp corner / a hairpin carries a sign every SIGN_EVERY samples from its SIGN_FROM-th
  let sg = 0;
  if (stp !== 0) { if (C.csg !== 0 && C.cj >= SIGN_FROM && (C.cj - SIGN_FROM) % SIGN_EVERY === 0) sg = C.csg; C.cj++; }
  C.pt[i] = sg;
  // 7A — THE JUMP: the ramp's samples (its lane's) + THE BROKEN GAP's (the whole deck)
  let jp = 0;
  if (T.jump) { const j = C.stg & 3; if (C.jK[j] === C.stg) { const L = C.jL[j], d = C.n - L; jp = d >= 0 && d < JUMP_GAP ? 2 : d < 0 && d >= 0 - JUMP_RAMP ? 1 : 0; } }
  C.pj[i] = jp;
  // the stage's numbers here: its own — or, past GEAR UP on a bridge, a straight line to the next stage's across the rest of the span
  let g = C.stg, w = 0, v = 0;
  if (C.bl > 0) {
    const j = C.blen - C.bl, at = Math.floor(C.blen * GEAR_AT / 5), A = stageRow(C.stg - 1 + T.from, T), B = stageRow(C.stg + T.from, T);
    if (j < at) { g = C.stg - 1; w = A[COL.w]; v = A[COL.spd]; }
    else { const num = j - at + 1, den = C.blen - at; w = A[COL.w] + Math.floor((B[COL.w] - A[COL.w]) * num / den); v = A[COL.spd] + Math.floor((B[COL.spd] - A[COL.spd]) * num / den); }
    C.pb[i] = 1; C.bl--;
    if (C.bl === 0) C.ba = C.n + 1;   // (7A: the first sample past the bridge — THE CLEAR STRETCH starts here)
  } else {
    const S = stageRow(C.stg + T.from, T); w = S[COL.w]; v = S[COL.spd]; C.pb[i] = 0;
    if (C.tpend === 1) { C.tpend = 0; trafficStage(C, C.stg, S, C.n, C.pace >> 12, 0); }   // (P4C: the stage's first sample after its bridge = its traffic's ANCHOR)
    // (7A — a jump stage: its ANCHOR is the end of the jump's straight — no car from the run-up to the landing)
    else if (C.tpend === 2) { const j = C.stg & 3; if (C.jK[j] === C.stg && C.n === C.jE[j]) { C.tpend = 0; trafficStage(C, C.stg, S, C.n, C.pace >> 12, 0); } }
  }
  C.pg[i] = g;
  C.pw[i] = Math.floor(w * FP / 10);
  C.pv[i] = Math.floor(v * T.speedPct * FP / (10 * 100 * TICK_HZ));
  if (C.n >= START_AT && C.pv[i] > 0) C.pace += Math.floor(DS * 4096 / C.pv[i]);   // THE PACE CLOCK (P4C): the tick a car on the centre line at the road's speed is here
  C.gx += (DS * sinA(C.gh) + HALF) >> SIN_SHIFT;
  C.gy += (DS * cosA(C.gh) + HALF) >> SIN_SHIFT;
  C.gh += stp;
  C.n++; C.left--;
}

/** v13 — GOLD GEMS: the corner beginning at sample C.n (`cn` samples, bending to `side`) — the gem countdown's turn? THE SQUEEZE (GEM.tpct %,
 *  when a car of the stage's pattern is passed in reach — traffic.js#gemBeside) or THE INSIDE (its middle sample, GEM.inPct % of the half width
 *  to its inside). Its own dice (`grng` — the seed's): the road + the traffic are v12's exactly */
const GO = new Int32Array(2), GEM_WIN = Math.floor(GEM.winCm * FP / 100);
function gemCorner(C, cn, side) {
  if (--C.gc > 0) return;
  C.grng = nextRng(C.grng); C.gc = GEM.every0 + C.grng % (GEM.every1 - GEM.every0 + 1);
  C.grng = nextRng(C.grng); const roll = C.grng % 100;
  C.grng = nextRng(C.grng); const pick = C.grng & 1;
  const T = C.T, hw = Math.floor(stageRow(C.stg + T.from, T)[COL.w] * FP / 10), i = C.gN & (GEMS - 1);
  let a = (C.n + (cn >> 1)) * DS, l = side * Math.floor(hw * GEM.inPct / 100), k = 1;
  if (T.traffic && roll < GEM.tpct && gemBeside(C, C.stg, C.n * DS - GEM_WIN, (C.n + cn) * DS, pick, GO)) { a = GO[0]; l = GO[1]; k = 2; }
  C.gA[i] = a; C.gL[i] = l; C.gT[i] = k; C.gN++;
}

/** build the road up to sample `upTo` (never past what the ring keeps for the caller: upTo ≤ the car's sample + AHEAD) */
export function ensure(C, upTo) { while (C.n <= upTo) emit(C); }

export function resetCourse(C, seed, T = TUNE) {
  C.T = T; C.rng = seedOf(seed); C.sd = C.rng; C.n = 0; C.gx = 0; C.gy = 0; C.gh = 0; C.done = 0; C.cd0 = 0; C.side = 1; C.cx = 0;
  C.stg = 0; C.cleft = stageRow(T.from, T)[COL.n]; C.blen = 0; C.bl = 0; C.easy = T.from > 0 ? 0 : EASY; C.csg = 0; C.cj = 0; C.hairs = 0; C.links = 0;
  C.jK.fill(-1); C.jP.fill(-1); C.jk = 0; C.jln = 0; C.cno = 0; C.ba = START_AT; C.jdone = 0; C.jumps = 0;
  C.gN = 0; C.grng = seedRng((C.sd ^ 0x3c6ef372) >>> 0); C.grng = nextRng(C.grng); C.gc = GEM.start + C.grng % (GEM.every1 - GEM.every0 + 1);   // (v13 — the gems' own dice)
  trafficReset(C);
  jumpStage(C);               // (7A — the lab's `?from=3` starts on a stage that may carry a jump)
  plan(C, true, true);
  C.left += START_AT;         // (the road behind the car's start is part of the opening straight)
  // (P4C — the lab's `?from=` starts on a stage that may have traffic: its pattern anchored on the start line, past the opening straight;
  //  7A: a jump stage's waits for the end of its jump's straight, as any jump stage's)
  if (C.jk > 0) C.tpend = 2;
  else trafficStage(C, 0, stageRow(T.from, T), START_AT, 0, T.open * FP);
  ensure(C, START_AT + AHEAD);
  return C;
}
