// FREEFALL F1 — THE TOWER (js/games/freefall/tower-gen.js — docs/freefall.md "THE TOWER" · "FAIR BY CONSTRUCTION"): buildFloor(seed, i) is a
// pure function of (seed, floor index), and every fairness rule of the owner's plan holds on every floor of 2,000 seeds — checked HERE
// FROM THE OUTSIDE (this file's own maths, angle by angle or slice by slice — never the generator's own helpers for the rule under test).
import test from 'node:test';
import assert from 'node:assert/strict';
import { TURN, SLICES, BALL, SAFE, GAP, RED, GEN, REACH, HOP, FALL, BOUNCE, HUMAN, MOVE, RULE_SETS, makeRuleSet, rampOf, movePaceAt, deepLapOf, RULES_DEFAULT, RULES_LEGACY } from '../js/games/freefall/tuning.js';
import { createHash } from 'node:crypto';
import { buildFloor, floorAt, floorInto, seedHash, twistOf, gapsOf, sliceStart, sliceOf, sliceUnder, kindAt, kindAtTick, wrap, angDiff, windowOk, reachOk, reachAt, underGaps, trackOf, trackMask, moverSlice, moversAt, moverCount } from '../js/games/freefall/tower-gen.js';

const SEEDS = 2000, FLOORS = 240;          // every seed: floors 0 … 239 (THE ROOFTOP … THE BOTTOM + the first lap of THE TRENCH)
const DEEP_SEEDS = 250, DEEP_TO = 520;     // + THE TRENCH's laps for 250 seeds
// (FREEFALL ENDLESS — THE DEEP ROW, what new runs play: its ramp past floor 360 saturates by floor 1000 (the far gap at 840, moving red's pace at
//  960, the red ring at 1000) — 120 seeds down to floor 1400, every proof; scripts/freefall-sim.mjs --tower-deep sweeps to the ceiling's floors)
const ENDLESS_SEEDS = 120, ENDLESS_TO = 1400;
const bit = (m, s) => (m >> ((s % SLICES + SLICES) % SLICES)) & 1;
const count = m => { let n = 0; for (let s = 0; s < SLICES; s++) n += bit(m, s); return n; };
const row = fl => Array.from({ length: SLICES }, (_, s) => 'sGR'[kindAt(fl, s)]).join('');
/** every floor of the proof, once: (h, i, floor, the floor above | null, seed index) */
function eachFloor(fn, seeds = SEEDS, floors = FLOORS, from = 0, R = RULE_SETS.classic) {
  const a = { i: 0, twist: 0, gap: 0, red: 0, m1: 0, m2: 0 }, b = { i: 0, twist: 0, gap: 0, red: 0, m1: 0, m2: 0 };
  for (let k = 0; k < seeds; k++) {
    const h = seedHash(`t${k}`);
    let up = null, cur = a;
    for (let i = from; i < floors; i++) {
      if (i > from || from === 0) { /* (the floor above is the one built in the pass before) */ }
      floorInto(h, i, R, cur);
      if (i > 0 && !up) { up = cur === a ? b : a; floorInto(h, i - 1, R, up); }
      fn(h, i, cur, i > 0 ? up : null, k);
      up = cur; cur = cur === a ? b : a;
    }
  }
}

// ---- THE FOUR PROOFS SHARE ONE SWEEP of the towers (2,000 seeds are built once, not four times): a proof = its checker + its own verdict
const PROOFS = [];
let swept = false;
function proof(check) { const p = { check, err: null }; PROOFS.push(p); return p; }
function verdict(p) {
  if (!swept) {
    swept = true;
    // (no try / catch in the hot loop: a proof that fails is named by `at`, struck off, and the sweep runs again for the others)
    for (let live = PROOFS.slice(); live.length;) {
      let at = null;
      const all = (h, i, fl, up, k) => { for (let n = 0; n < live.length; n++) { at = live[n]; at.check(h, i, fl, up, k); } };
      try { eachFloor(all); eachFloor(all, DEEP_SEEDS, DEEP_TO, FLOORS); eachFloor(all, ENDLESS_SEEDS, ENDLESS_TO, 340, RULE_SETS.deep); break; }
      catch (e) { at.err = e; live = live.filter(q => q !== at); for (const P of [P1, P2, P3, P4]) for (const key of Object.keys(P)) P[key] = key === 'minSafe' ? 12 : 0; }
    }
  }
  if (p.err) throw p.err;
}

test('THE ANGLE MATH (integers): one turn = 4096 units, 12 slices of 341 or 342 units — every unit in exactly one slice; THE SLICE UNDER THE BALL = floor(((BALL − A − twist) mod 4096) × 12 / 4096)', () => {
  assert.deepEqual([TURN, SLICES, BALL, SAFE, GAP, RED], [4096, 12, 0, 0, 1, 2]);
  assert.equal(sliceStart(0), 0); assert.equal(sliceStart(SLICES), TURN);
  let seen = 0;
  for (let s = 0; s < SLICES; s++) {
    const lo = sliceStart(s), hi = sliceStart(s + 1), w = hi - lo;
    assert.ok(w === 341 || w === 342, `slice ${s} is ${w} units wide`);
    assert.equal(sliceOf(lo), s, `the first unit of slice ${s}`); assert.equal(sliceOf(hi - 1), s, `its last unit`);
    if (s) assert.equal(sliceOf(lo - 1), s - 1, 'the unit before it is the slice before — no edge belongs to two slices');
    seen += w;
  }
  assert.equal(seen, TURN);
  for (let u = 0; u < TURN; u++) assert.equal(sliceOf(u), Math.floor(u * 12 / 4096));
  // the plan's formula, to the letter — every angle, a handful of twists
  for (const tw of [0, 1, 341, 342, 2047, 4095]) for (let A = 0; A < TURN; A += 7) {
    assert.equal(sliceUnder(A, tw), Math.floor(((((BALL - A - tw) % 4096) + 4096) % 4096) * 12 / 4096));
  }
  // turning the tower by +1 moves the floor under the ball by −1: the slice changes exactly at a slice's first unit
  for (let s = 1; s < SLICES; s++) {
    const A = wrap(BALL - sliceStart(s));   // (twist 0: the first unit of slice s is under the ball)
    assert.equal(sliceUnder(A, 0), s); assert.equal(sliceUnder(wrap(A + 1), 0), s - 1); assert.equal(sliceUnder(wrap(A - 1), 0), s);
  }
  assert.equal(wrap(-1), 4095); assert.equal(wrap(4096), 0); assert.equal(wrap(-4097), 4095);
  assert.equal(angDiff(10, 4090), 16); assert.equal(angDiff(4090, 10), -16); assert.equal(angDiff(2048, 0), -2048); assert.equal(angDiff(2047, 0), 2047); assert.equal(angDiff(5, 5), 0);
});

test('buildFloor(seed, i) IS A PURE FUNCTION of (seed, floor index): any floor, in any order, any number of times — the same floor; another seed, another tower', () => {
  const order = [199, 0, 57, 3, 120, 56, 58, 400, 1, 239], first = order.map(i => buildFloor('pure', i));
  for (let pass = 0; pass < 3; pass++) for (const [n, i] of [...order.entries()].reverse()) assert.deepEqual(buildFloor('pure', i), first[n], `floor ${i} again`);
  const f = buildFloor('pure', 57);
  assert.deepEqual(Object.keys(f).sort(), ['gap', 'i', 'm1', 'm2', 'red', 'slices', 'twist']);   // (F2: m1 · m2 = THE TRENCH's moving red — 0 above it)
  assert.equal(f.i, 57); assert.ok(Number.isInteger(f.twist) && f.twist >= 0 && f.twist < TURN);
  assert.equal(f.slices.length, 12);
  for (let s = 0; s < SLICES; s++) assert.equal(f.slices[s], bit(f.gap, s) ? GAP : bit(f.red, s) ? RED : SAFE);
  assert.equal(f.gap & f.red, 0, 'a slice is one kind');
  const h = seedHash('pure');
  assert.deepEqual(floorAt(h, 57), { i: 57, twist: f.twist, gap: f.gap, red: f.red, m1: 0, m2: 0 }, 'the engine\'s own reader builds the same floor');
  assert.equal(twistOf(h, 57), f.twist); assert.equal(gapsOf(h, 57), f.gap);
  assert.equal(seedHash(57), seedHash('57'), 'a seed is its text');
  // another seed = another tower (the twists alone differ on almost every floor)
  let same = 0;
  for (let i = 0; i < 200; i++) if (row(buildFloor('pure', i)) === row(buildFloor('other', i)) && buildFloor('pure', i).twist === buildFloor('other', i).twist) same++;
  assert.ok(same < 3, `${same} of 200 floors alike between two seeds`);
  // the twists use the whole turn
  const tw = new Set(); for (let i = 0; i < 400; i++) tw.add(twistOf(h, i) >> 8);
  assert.equal(tw.size, 16, 'the twists land all round the ring');
});

const P1 = { floors: 0, hugEarly: 0, reds: 0, maxRed: 0, minSafe: 12 };
const proof1 = proof((h, i, fl) => {
  P1.floors++;
  const g = count(fl.gap), r = count(fl.red), safe = SLICES - g - r;
  // (the messages are only built when a rule breaks — this runs 550,000 times)
  if (g < 1) assert.fail(`floor ${i}: no gap`);
  if (safe < 3) assert.fail(`floor ${i}: ${safe} safe slices (${row(fl)})`);
  if (r > 8) assert.fail(`floor ${i}: ${r} red`);
  if (fl.gap & fl.red) assert.fail(`floor ${i}: a slice of two kinds`);
  if (g > GEN.gapSlicesMax) assert.fail(`floor ${i}: ${g} gap slices`);
  if (i < 10 && fl.red) assert.fail(`floor ${i} has red (${row(fl)})`);
  for (let s = 0; s < SLICES; s++) {
    if (bit(fl.gap, s) && bit(fl.gap, s - 1) && bit(fl.gap, s + 1)) assert.fail(`floor ${i}: a gap wider than 2 slices (${row(fl)})`);
    if (bit(fl.red, s) && (bit(fl.gap, s - 1) || bit(fl.gap, s + 1))) { if (i < 40) P1.hugEarly++; }
  }
  P1.reds += r; if (r > P1.maxRed) P1.maxRed = r; if (safe < P1.minSafe) P1.minSafe = safe;
});
test(`FAIR BY CONSTRUCTION 1 — over ${SEEDS} seeds × ${FLOORS} floors (+ ${DEEP_SEEDS} seeds down to floor ${DEEP_TO}): every floor has ≥ 1 gap and ≥ 3 safe slices, red is never more than 8 of 12, floors 0–9 have NO red, red sits beside a gap only from floor 40, gaps are 1 or 2 slices wide and never touch`, () => {
  verdict(proof1);
  const { floors, hugEarly, maxRed, minSafe } = P1;
  assert.equal(hugEarly, 0, 'above floor 40 no red slice touches a gap');
  assert.equal(floors, SEEDS * FLOORS + DEEP_SEEDS * (DEEP_TO - FLOORS) + ENDLESS_SEEDS * (ENDLESS_TO - 340));
  assert.ok(maxRed === 8 && minSafe === 3, `the bounds are reached deep down (red ≤ ${maxRed}, safe ≥ ${minSafe}) — and never passed`);
});

const P2 = { pairs: 0 };
const proof2 = proof((h, i, fl, up) => {
  if (i === 0) { assert.equal(kindAt(fl, sliceUnder(0, fl.twist)), SAFE, 'floor 0: solid, not red, under the ball at the start'); return; }
  if (i >= GEN.belowUntil || !fl.red) return;
  // this file's own maths: every slice of THIS floor that shares an angle with a gap slice of the floor above
  for (let g = 0; g < SLICES; g++) {
    if (!bit(up.gap, g)) continue;
    const lo = wrap(sliceStart(g) + up.twist - fl.twist), hi = wrap(sliceStart(g + 1) - 1 + up.twist - fl.twist);
    for (let s = sliceOf(lo); ; s = (s + 1) % SLICES) {
      P2.pairs++;
      if (bit(fl.red, s)) assert.fail(`floor ${i}: slice ${s} is red straight below a gap of floor ${i - 1} (${row(up)} twist ${up.twist} over ${row(fl)} twist ${fl.twist})`);
      if (s === sliceOf(hi)) break;
    }
  }
});
test(`FAIR BY CONSTRUCTION 2 — FLOOR 0 + THE EARLY AREAS over ${SEEDS} seeds: the slice under the ball at the start (A = 0) is SAFE; on floors < ${GEN.belowUntil} every slice straight below a gap (the two twists counted) is never red`, () => {
  assert.equal(GEN.belowUntil, 120, 'the early areas = THE ROOFTOP + THE OFFICES + THE SPEAKEASY');
  verdict(proof2);
  const { pairs } = P2;
  assert.ok(pairs > 500000, `${pairs} slice pairs looked at`);
  // … and angle by angle for 20 seeds: a ball that falls through ANY point of a gap without a touch lands on SAFE or a GAP
  let drops = 0;
  for (let k = 0; k < 20; k++) {
    const h = seedHash(`t${k}`);
    for (let i = 1; i < GEN.belowUntil; i++) {
      const up = floorAt(h, i - 1), fl = floorAt(h, i);
      for (let A = 0; A < TURN; A++) {
        if (kindAt(up, sliceUnder(A, up.twist)) !== GAP) continue;
        drops++;
        if (kindAt(fl, sliceUnder(A, fl.twist)) === RED) assert.fail(`seed t${k} floor ${i} angle ${A}: red straight below a gap`);
      }
    }
  }
  assert.ok(drops > 1500000, `${drops} straight drops`);
});

const P3 = { runs: 0, traps: 0, widest: 0 };
const inArc = (x, lo, len) => wrap(x - lo) < len;
// slice by slice, this file's own interval maths: a red run's TRAP (its points further than REACH from both its ends) never shares an angle with a gap above
const proof3 = proof((h, i, fl, up) => {
  if (i === 0 || !fl.red) return;
  for (let s = 0; s < SLICES; s++) {
    if (!bit(fl.red, s) || bit(fl.red, s - 1)) continue;
    let k = 1; while (bit(fl.red, s + k)) k++;
    P3.runs++; if (k > P3.widest) P3.widest = k;
    let width = 0; for (let q = 0; q < k; q++) width += sliceStart((s + q) % SLICES + 1) - sliceStart((s + q) % SLICES);
    const reach = i < GEN.belowUntil ? 0 : REACH, t0 = wrap(sliceStart(s) + reach), tl = width - 2 * reach;
    if (tl <= 0) continue;
    P3.traps++;
    for (let g = 0; g < SLICES; g++) {
      if (!bit(up.gap, g)) continue;
      const g0 = wrap(sliceStart(g) + up.twist - fl.twist), gl = sliceStart(g + 1) - sliceStart(g);
      // (two arcs of a ring meet exactly when one's first point lies in the other)
      if (inArc(t0, g0, gl) || inArc(g0, t0, tl)) assert.fail(`floor ${i}: a trap of red under a gap (${row(up)} twist ${up.twist} over ${row(fl)} twist ${fl.twist})`);
    }
  }
});
test(`FAIR BY CONSTRUCTION 3 — THE FALL WINDOW over ${SEEDS} seeds, every floor: from ANY point of ANY gap, a human-paced spin (a ${HUMAN.react}-tick reaction, then ≤ ${HUMAN.spin} units a tick — 1 turn a second) reaches a SAFE or GAP point of the floor below before the landing`, () => {
  assert.deepEqual(HUMAN, { react: 12, spin: 68 }, '200 ms, then 1 turn a second (4096 / 60 ≈ 68 units a tick)');
  assert.equal(REACH, (FALL - HUMAN.react) * HUMAN.spin, 'the reach = the ticks left after the reaction × the human spin');
  assert.ok(REACH > 0, 'the fall is longer than the reaction');
  verdict(proof3);
  const { runs, traps, widest } = P3;
  assert.ok(runs > 400000 && traps > 100000 && widest >= 6, `${runs} red runs, ${traps} with a trap, the longest ${widest} slices`);
  // … and ANGLE BY ANGLE for 24 seeds, floors 1 … 259: the nearest not-red point is never further than REACH from where the ball comes through
  let points = 0, worst = 0;
  const far = new Int32Array(TURN), band = new Array(13).fill(0);   // (the hardest escape seen, per 20 floors)
  for (let k = 0; k < 24; k++) {
    const h = seedHash(`t${k}`);
    for (let i = 1; i < 260; i++) {
      const up = floorAt(h, i - 1), fl = floorAt(h, i);
      if (!fl.red) continue;
      // the distance from every angle of this floor to its nearest point that is not red (two sweeps round the ring)
      let d = TURN;
      for (let n = 0; n < 2 * TURN; n++) { const u = n % TURN; d = kindAt(fl, sliceOf(u)) === RED ? d + 1 : 0; if (n >= TURN || d < TURN) far[u] = d > TURN ? TURN : d; }
      d = TURN;
      for (let n = 2 * TURN - 1; n >= 0; n--) { const u = n % TURN; d = kindAt(fl, sliceOf(u)) === RED ? d + 1 : 0; if (d < far[u]) far[u] = d; }
      // (THE RAMP — the reviewer's find: no cliff at floor 120. The escape a floor may ask for grows from 0 to the human reach over 40 floors)
      const reach = reachAt(i);
      for (let A = 0; A < TURN; A++) {
        if (kindAt(up, sliceUnder(A, up.twist)) !== GAP) continue;
        points++;
        const need = far[wrap(BALL - A - fl.twist)];
        if (need > worst) worst = need;
        if (need > band[Math.min(band.length - 1, Math.floor(i / 20))]) band[Math.min(band.length - 1, Math.floor(i / 20))] = need;
        if (need > reach) assert.fail(`seed t${k} floor ${i} angle ${A}: the nearest safe point is ${need} units away (this floor may ask for ${reach})`);
      }
    }
  }
  assert.ok(points > 2000000, `${points} points of gaps tried`);
  assert.ok(worst > REACH / 2 && worst <= REACH, `the tightest escape in the proof: ${worst} of ${REACH} units`);
  // THE RAMP: nothing to escape above floor 120, then a little more every 20 floors, the full human reach only from floor 160
  assert.deepEqual([GEN.belowUntil, GEN.windowRamp], [120, 40]);
  assert.deepEqual([reachAt(0), reachAt(119), reachAt(120), reachAt(130), reachAt(140), reachAt(159), reachAt(160), reachAt(999)], [0, 0, 0, 102, 204, 397, 408, 408]);
  assert.deepEqual(band.slice(0, 6), [0, 0, 0, 0, 0, 0], 'floors 0–119: a straight drop through a gap never needs an escape');
  assert.ok(band[6] > 0 && band[6] <= reachAt(139) && band[7] > band[6] && band[7] <= reachAt(159) && band[8] > band[7], `the hardest escape by depth: floors 120–139 ${band[6]} units · 140–159 ${band[7]} · 160–179 ${band[8]}`);
});

const P4 = { safeSlices: 0, hops: 0 };
const proof4 = proof((h, i, fl) => {
  if (!fl.red) return;
  // this file's own search: from each safe slice, step to a neighbour that is not red, or hop a red run of ≤ HOP slices — until a gap
  for (let s0 = 0; s0 < SLICES; s0++) {
    if (bit(fl.gap, s0) || bit(fl.red, s0)) continue;
    P4.safeSlices++;
    let seen = 1 << s0, todo = 1 << s0, found = false;   // (two 12-bit sets: the slices reached · the ones still to walk from)
    while (todo && !found) {
      const s = 31 - Math.clz32(todo);
      todo &= ~(1 << s);
      for (let dir = 1; dir >= -1; dir -= 2) {
        let k = 0;
        while (k < SLICES && bit(fl.red, s + dir * (k + 1))) k++;
        if (k > HOP) continue;
        const to = ((s + dir * (k + 1)) % SLICES + SLICES) % SLICES;
        if (k) P4.hops++;
        if (bit(fl.gap, to)) { found = true; break; }
        if (!((seen >> to) & 1)) { seen |= 1 << to; todo |= 1 << to; }
      }
    }
    if (!found) assert.fail(`floor ${i}: slice ${s0} is walled in (${row(fl)})`);
  }
});
test(`FAIR BY CONSTRUCTION 4 — NO ISLAND over ${SEEDS} seeds, every floor: from EVERY safe slice a gap can be reached by human-paced hops — a red run is crossed inside one bounce only when it is ≤ ${HOP} slices`, () => {
  assert.equal(HOP, Math.floor(((BOUNCE - HUMAN.react) * HUMAN.spin) / 342) - 1, 'the hop = the slices a human-paced spin crosses in one bounce after the reaction, a slice of slack kept');
  assert.ok(HOP >= 2);
  verdict(proof4);
  const { safeSlices, hops } = P4;
  assert.ok(safeSlices > 2000000 && hops > 100000, `${safeSlices} safe slices, ${hops} hops over red`);
  // the two checks the builder uses, on hand-made rings (bit s = slice s)
  const m = str => [...str].reduce((a, c, s) => a | ((c === 'G' ? 1 : 0) << s), 0), r = str => [...str].reduce((a, c, s) => a | ((c === 'R' ? 1 : 0) << s), 0);
  const island = (str, hop) => reachOk(m(str), r(str), hop);
  assert.equal(island('GsssRRRRRRRR', 2), true, 'one stretch, it holds the gap');
  assert.equal(island('GRRRsssRRRRR', 2), false, 'three safe slices walled in by runs of 3 and 5');
  assert.equal(island('GRRRsssRRRRR', 3), true, '… a hop of 3 gets out');
  assert.equal(island('GRRsRRRsRRRs', 2), false, 'the middle slice hops 2 to the gap\'s side — the others are walled in by runs of 3');
  assert.equal(island('GRRsRRsRRsRR', 2), true, 'hop after hop');
  assert.equal(island('RRRRRRRRRRRR', 9), false);
  assert.equal(windowOk(r('RRRsssssssss'), 0, m('sGssssssssss'), 0, 0), false, 'red straight below a gap (no reach)');
  assert.equal(windowOk(r('RRRsssssssss'), 0, m('ssssGsssssss'), 0, 0), true);
  assert.equal(windowOk(r('RRRsssssssss'), 0, m('sGssssssssss'), 0, 408), false, 'the middle of a 3-slice run is further than 408 units from both ends');
  assert.equal(windowOk(r('RRssssssssss'), 0, m('sGssssssssss'), 0, 408), true, 'a 2-slice run (683 units): every point is within 408 of an end');
  assert.equal(windowOk(r('RRRsssssssss'), 3000, m('sGssssssssss'), 0, 0), true, 'the twists count: this floor turned 3000 units, the gap above is no longer over the red');
});

test('THE DIFFICULTY RAMPS BY LAYOUT ONLY: down the tower the gaps get fewer and narrower (2-slice → 1-slice), the red grows and hugs the gaps — and THE TRENCH is harder each lap', () => {
  const bands = [[0, 10], [10, 40], [40, 80], [80, 120], [120, 160], [160, 200], [201, 241], [241, 281], [401, 441]].map(([from, to]) => ({ from, to, n: 0, gaps: 0, open: 0, wide: 0, red: 0, hug: 0, beside: 0 }));
  for (let k = 0; k < 300; k++) {
    const h = seedHash(`t${k}`);
    for (const b of bands) for (let i = b.from; i < b.to; i++) {
      const fl = floorAt(h, i);
      b.n++; b.open += count(fl.gap); b.red += count(fl.red) + (fl.m1 ? 1 : 0) + (fl.m2 ? 1 : 0);   // (F2: a moving red is red — one slice at a time)
      for (let s = 0; s < SLICES; s++) {
        if (bit(fl.gap, s) && !bit(fl.gap, s - 1)) { b.gaps++; if (bit(fl.gap, s + 1)) b.wide++; }
        if (!bit(fl.gap, s) && (bit(fl.gap, s - 1) || bit(fl.gap, s + 1))) { b.beside++; if (bit(fl.red | trackOf(fl), s)) b.hug++; }   // (F2: a moving red's track beside a gap hugs it too)
      }
    }
  }
  const t = bands.map(b => ({ area: `${b.from}–${b.to - 1}`, gaps: b.gaps / b.n, open: b.open / b.n, wide: b.wide / b.gaps, red: b.red / b.n, hug: b.hug / b.beside }));
  console.log(`[freefall-tower] the layout by area — ${t.map(x => `${x.area}: ${x.gaps.toFixed(2)} gaps (${(x.wide * 100).toFixed(0)} % wide), ${x.red.toFixed(2)} red, ${(x.hug * 100).toFixed(0)} % hug`).join(' | ')}`);
  for (let j = 1; j < t.length; j++) {
    assert.ok(t[j].red >= t[j - 1].red - 0.02, `the red grows: ${t[j].area}`);
    assert.ok(t[j].open <= t[j - 1].open + 0.02, `the open slices shrink: ${t[j].area}`);
    assert.ok(t[j].wide <= t[j - 1].wide + 0.02, `the gaps narrow: ${t[j].area}`);
    assert.ok(t[j].hug >= t[j - 1].hug - 0.02, `the red hugs the gaps more: ${t[j].area}`);
  }
  assert.equal(t[0].red, 0); assert.equal(t[1].hug, 0, 'no hugging above floor 40');
  assert.ok(t[0].wide === 1 && t[0].gaps > 1.9, 'THE ROOFTOP: two 2-slice gaps a floor (now and then one)');
  assert.ok(t[5].wide < 0.2 && t[5].gaps < 1.3, 'THE DEEP: mostly ONE 1-slice gap');
  assert.ok(t[6].wide === 0 && t[6].gaps === 1, 'THE TRENCH: one 1-slice gap');
  assert.ok(t[8].red > t[6].red + 0.5 && t[8].red <= 8, `THE TRENCH's laps: ${t[6].red.toFixed(2)} → ${t[8].red.toFixed(2)} red slices`);
  // the curves themselves: integers, straight lines between their knots, held past the ends
  assert.equal(rampOf([[10, 100], [20, 200]], 5), 100); assert.equal(rampOf([[10, 100], [20, 200]], 15), 150); assert.equal(rampOf([[10, 100], [20, 200]], 99), 200);
  for (const K of [GEN.gaps, GEN.wide, GEN.red, GEN.hug]) for (let i = 0; i < 260; i++) assert.ok(Number.isInteger(rampOf(K, i)));
});

test('A RULE-SET ROW owns the layout: a what-if row (makeRuleSet) builds its own tower, the classic row is untouched — and its derived reach + hop follow its own numbers', () => {
  const plain = JSON.parse(JSON.stringify(RULE_SETS.classic));
  delete plain.reach; delete plain.hop;
  const soft = makeRuleSet({ ...plain, id: 'soft', fall: 12, gen: { ...plain.gen, red: [[10, 256], [200, 512]] } });
  assert.equal(soft.reach, 0, 'a fall no longer than the reaction: no reach — red is never straight below a gap, on any floor');
  assert.ok(Object.isFrozen(soft) && Object.isFrozen(soft.gen) && Object.isFrozen(soft.gen.red[0]) && Object.isFrozen(RULE_SETS.classic.modes.match));
  const h = seedHash('row');
  let less = 0, same = 0;
  for (let i = 0; i < 200; i++) {
    const a = floorAt(h, i), b = floorAt(h, i, soft);
    assert.equal(a.twist, b.twist); assert.equal(a.gap, b.gap, 'the gaps + the twists are the seed\'s own');
    if (count(b.red) < count(a.red)) less++; else if (b.red === a.red) same++;
    if (i > 0 && b.red) for (let A = 0; A < TURN; A += 3) { const up = floorAt(h, i - 1, soft); if (kindAt(up, sliceUnder(A, up.twist)) === GAP) assert.notEqual(kindAt(b, sliceUnder(A, b.twist)), RED); }
  }
  assert.ok(less > 100, `the softer row lays less red on ${less} of 200 floors`);
  assert.deepEqual(floorAt(h, 150), floorAt(h, 150, RULE_SETS.classic));
});

// ---- F2 — MOVING RED (THE TRENCH, solo — docs/freefall.md "MOVING RED"): checked FROM THE OUTSIDE, with every mover on every slice of its track
const P5 = { floors: 0, movers: 0, two: 0, stands: 0, points: 0 };
test('F2 — FLOORS 0–200 ARE F1\'s, TO THE BIT: the moving red changes nothing above THE TRENCH (the digest of F1\'s tower, taken on 639f7fca before the change) — and no floor up there has a mover', () => {
  const hsh = createHash('sha256');
  // (F5B — THE BLIND FLOORS: 40 + 120 lost their red; their red is read as F1's laid it — the plain row without the rule — so the digest
  //  still proves every OTHER floor bit for bit, and the test below proves those two)
  const plainF = JSON.parse(JSON.stringify(RULE_SETS.classic)); delete plainF.reach; delete plainF.hop;
  const seen = makeRuleSet({ ...plainF, id: 'seen', gen: { ...plainF.gen, blind: [] } });
  for (let s = 0; s < 300; s++) { const h = seedHash(`d${s}`); for (let i = 0; i <= 200; i++) { const f = GEN.blind.includes(i) ? floorAt(h, i, seen) : floorAt(h, i); hsh.update(`${f.twist},${f.gap},${f.red};`); assert.equal(f.m1 | f.m2, 0, `floor ${i}: no mover above the trench`); } }
  assert.equal(hsh.digest('hex').slice(0, 16), '01feecfdacd61711', 'floors 0–200 of 300 towers: twist, gaps, red — F1\'s, bit for bit');
  assert.deepEqual(MOVE, { from: 202, pace: 45, max: 4, chance: 154, lap: 51, two: 3 });
  // a what-if row without the rule builds F1's trench too (the static red is only ever touched by a mover's own track)
  const plain = JSON.parse(JSON.stringify(RULE_SETS.classic)); delete plain.reach; delete plain.hop;
  const still = makeRuleSet({ ...plain, id: 'still', gen: { ...plain.gen, move: null } });
  const h = seedHash('still');
  for (let i = 201; i < 420; i++) { const a = floorAt(h, i, RULE_SETS.classic), b = floorAt(h, i, still); assert.equal(b.m1 | b.m2, 0); assert.equal(a.gap, b.gap); assert.equal(a.twist, b.twist); assert.equal(a.red & ~trackOf(a), b.red & ~trackOf(a), 'outside a track the static red is F1\'s'); assert.ok(count(b.red & trackOf(a)) <= moverCount(a), 'a track takes at most ONE static red — the one that moves now'); }
});

test('F2 — MOVING RED, FAIR BY CONSTRUCTION — wherever the movers stand: ≥ 3 safe slices, red ≤ 8, THE FALL WINDOW + NO ISLAND hold; a track is 2–4 solid slices, never a slice STRAIGHT BELOW A GAP of the floor above (angle by angle), two tracks never share a slice', () => {
  const a = { i: 0, twist: 0, gap: 0, red: 0, m1: 0, m2: 0 }, b = { i: 0, twist: 0, gap: 0, red: 0, m1: 0, m2: 0 }, x = { i: 0, twist: 0, gap: 0, red: 0, m1: 0, m2: 0 };
  const lapN = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], lapM = lapN.slice(), lap2 = lapN.slice();
  const sweep = (seeds, from, to, angles, R = RULE_SETS.classic, count5 = true) => {
    for (let k = 0; k < seeds; k++) {
      const h = seedHash(`mv${k}`);
      for (let i = from; i < to; i++) {
        const up = floorInto(h, i - 1, R, a), fl = floorInto(h, i, R, b);
        const lap = count5 ? Math.floor((i - 201) / 40) + 1 : 0;
        P5.floors++; lapN[Math.min(9, lap)]++;
        if (!fl.m1) { assert.equal(fl.m2, 0, 'never a second mover without a first'); continue; }
        P5.movers++; lapM[Math.min(9, lap)]++; if (fl.m2) { P5.two++; lap2[Math.min(9, lap)]++; }
        const t1 = trackMask(fl.m1), t2 = trackMask(fl.m2), n1 = count(t1), n2 = count(t2);
        assert.ok(n1 >= 2 && n1 <= MOVE.max && (!fl.m2 || (n2 >= 2 && n2 <= MOVE.max)), `floor ${i}: a track is 2 … ${MOVE.max} slices`);
        assert.equal(t1 & t2, 0, 'two tracks never share a slice');
        assert.equal((t1 | t2) & (fl.gap | fl.red), 0, 'a track is solid ground that is not static red');
        // (a track's slices lie side by side: its mask is one run of the ring)
        for (const [m, t] of [[fl.m1, t1], [fl.m2, t2]]) if (m) for (let q = 0; q < ((m >> 4) & 15); q++) assert.ok(bit(t, (m & 15) + q));
        // STRAIGHT BELOW A GAP: this file's own interval maths — no track slice shares an angle with a gap of the floor above
        for (let s = 0; s < SLICES; s++) {
          if (!bit(t1 | t2, s)) continue;
          for (let g = 0; g < SLICES; g++) {
            if (!bit(up.gap, g)) continue;
            const g0 = wrap(sliceStart(g) + up.twist - fl.twist), gl = sliceStart(g + 1) - sliceStart(g), s0 = sliceStart(s), sl = sliceStart(s + 1) - s0;
            if (inArc(s0, g0, gl) || inArc(g0, s0, sl)) assert.fail(`floor ${i}: track slice ${s} lies under a gap (${row(up)} twist ${up.twist} over ${row(fl)} twist ${fl.twist})`);
          }
        }
        if (angles) for (let A = 0; A < TURN; A++) { if (kindAt(up, sliceUnder(A, up.twist)) === GAP) { P5.points++; assert.equal(bit(t1 | t2, sliceUnder(A, fl.twist)), 0, `floor ${i} angle ${A}: a ball through the gap lands on a track`); } }
        // EVERY STAND of the movers: the static rules, proved again by this file's own checkers (1 · 3 · 4) on the floor as it stands then
        for (let q = 0; q < n1; q++) for (let r = 0; r < (n2 || 1); r++) {
          const stands = (1 << (((fl.m1 & 15) + q) % SLICES)) | (fl.m2 ? 1 << (((fl.m2 & 15) + r) % SLICES) : 0);
          x.i = i; x.twist = fl.twist; x.gap = fl.gap; x.red = fl.red | stands;
          P5.stands++;
          assert.ok(SLICES - count(x.gap) - count(x.red) >= 3 && count(x.red) <= 8, `floor ${i}: ${row(x)}`);
          proof3.check(h, i, x, up); proof4.check(h, i, x);
        }
      }
    }
  };
  sweep(500, 201, 281, false); sweep(150, 281, 521, false); sweep(30, 201, 441, true);
  // (FREEFALL ENDLESS — THE DEEP ROW: every stand of every mover past THE TRENCH's 4th lap, the far gaps' twists counted, angle by angle on a share)
  sweep(60, 361, 1400, false, RULE_SETS.deep, false); sweep(8, 361, 1100, true, RULE_SETS.deep, false);
  const share = l => lapM[l] / lapN[l], twos = l => lap2[l] / lapN[l];
  console.log(`[freefall-tower] moving red — ${P5.floors} trench floors, ${P5.movers} with a mover (${P5.two} with two), ${P5.stands} stands checked, ${P5.points} gap points · by lap: ${[1, 2, 3, 4, 5, 6].map(l => `${l}: ${(share(l) * 100).toFixed(0)} % (two ${(twos(l) * 100).toFixed(0)} %)`).join(' · ')}`);
  assert.ok(P5.movers > 30000 && P5.two > 5000 && P5.stands > 150000 && P5.points > 500000);
  assert.ok(share(1) > 0.45 && share(1) < 0.65 && share(2) > share(1) + 0.1 && share(3) > share(2), `more floors move each lap: ${share(1).toFixed(2)} → ${share(2).toFixed(2)} → ${share(3).toFixed(2)}`);
  assert.equal(twos(1) + twos(2), 0, 'ONE mover a floor on the first two laps');
  assert.ok(twos(3) > 0.2 && twos(5) > 0.2, `from the third lap TWO reds move on ${(twos(3) * 100).toFixed(0)} % of the floors`);
});

test('F2 — MOVING RED\'s SLICE IS A PURE FUNCTION OF (seed, floor, tick): a fixed slow rate (a slice every 45 ticks), only ever to the slice NEXT to it, back and forth over its whole track — and a slice\'s kind at a tick = the static layout + the movers', () => {
  let seen = 0;
  for (let k = 0; k < 60 && seen < 400; k++) {
    const h = seedHash(`mt${k}`);
    for (let i = 201; i < 400; i++) {
      const fl = floorAt(h, i, RULE_SETS.classic);
      for (const m of [fl.m1, fl.m2]) {
        if (!m) continue;
        seen++;
        const n = (m >> 4) & 15, per = 2 * n - 2, track = trackMask(m);
        let visited = 0, prev = moverSlice(m, 0);
        for (let t = 0; t <= per * MOVE.pace * 2; t++) {
          const s = moverSlice(m, t);
          assert.ok(bit(track, s), 'it stays on its track');
          if (t % MOVE.pace !== 0) assert.equal(s, prev, `tick ${t}: it only moves every ${MOVE.pace} ticks`);
          else if (t) { const d = ((s - prev) % SLICES + SLICES) % SLICES; assert.ok(d === 1 || d === SLICES - 1, `tick ${t}: one slice to the side (${prev} → ${s})`); }
          visited |= 1 << s; prev = s;
          assert.equal(moverSlice(m, t + per * MOVE.pace), s, 'its walk repeats');
        }
        assert.equal(visited, track, 'it walks its whole track');
        assert.equal(moverSlice(m, 123456), moverSlice(m, 123456), 'asked twice');
      }
      // the kind at a tick
      if (fl.m1) for (const t of [0, 44, 45, 1000, 9999]) {
        const at = moversAt(fl, t);
        assert.equal(count(at), moverCount(fl));
        for (let s = 0; s < SLICES; s++) assert.equal(kindAtTick(fl, s, t), bit(fl.gap, s) ? GAP : bit(fl.red | at, s) ? RED : SAFE);
      }
      // the same floor asked again, in another order, is the same floor
      assert.deepEqual(floorAt(h, i, RULE_SETS.classic), fl);
    }
  }
  assert.ok(seen >= 400);
  assert.equal(moverSlice(0, 5), -1); assert.equal(trackMask(0), 0); assert.equal(moversAt(floorAt(seedHash('x'), 50), 99), 0);
  assert.equal(underGaps(0, 0b000000000010, 0), 0b000000000010, 'the slice straight below');
  assert.equal(underGaps(100, 0b000000000010, 0), 0b000000000011, 'a twist of 100 units: the gap lies over two slices');
});

// ---- F5B — THE BLIND FLOORS (the owner: the skylight + the water hide floors 40 + 120 until their breakthrough — a landing made blind)
test('F5B — THE BLIND FLOORS: floors 40 + 120 carry NO red on 2,400 towers; every other floor 0 … 320 is the plain row\'s, bit for bit (twist, gaps, red, movers)', () => {
  assert.deepEqual([...GEN.blind], [40, 120, 201], 'the classic row names the two floors the skylight + the water hide + (FIX C — N6) floor 201, landed on in THE BOTTOM\'s impact');
  const plain = JSON.parse(JSON.stringify(RULE_SETS.classic)); delete plain.reach; delete plain.hop;
  const seen = makeRuleSet({ ...plain, id: 'seen', gen: { ...plain.gen, blind: [] } });
  let had = 0;
  for (let k = 0; k < 2400; k++) {
    const h = seedHash(`blind${k}`);
    for (const i of [40, 120, 201]) { const f = floorAt(h, i), was = floorAt(h, i, seen); assert.equal(f.red, 0, `tower ${k}, floor ${i}: no red`); assert.equal(f.gap, was.gap); assert.equal(f.twist, was.twist); assert.equal(f.m1 | f.m2, 0); if (was.red) had++; }
    if (k < 120) for (let i = 0; i <= 320; i++) { if (i === 40 || i === 120 || i === 201) continue; assert.deepEqual(floorAt(h, i), floorAt(h, i, seen), `tower ${k}, floor ${i}: unchanged`); }
  }
  assert.ok(had > 3000, `the rule did something: ${had} of 4,800 blind floors had red before it`);
  const f = buildFloor('poster1', 120); assert.ok(f.slices.every(x => x !== RED), 'buildFloor (the judge and the view) agrees');
});

// ---- FREEFALL ENDLESS (Dec 1 — docs/freefall.md "ENDLESS"): THE DEEP ROW — what new runs play
test('ENDLESS — THE DEEP ROW: floors 0 … 360 are the classic row\'s, TO THE BIT (twist, gaps, red, movers, the movers\' pace); new runs play it, a run that names none is classic', () => {
  assert.equal(RULES_DEFAULT, 'magma2'); assert.equal(RULES_LEGACY, 'classic');   // (MAGMA A, Dec 17: new runs play 'magma' — MAGMA B: 'magma2' — the deep row's tower, bit for bit)
  const C = RULE_SETS.classic, D = RULE_SETS.deep;
  for (let k = 0; k < 200; k++) { const h = seedHash(`e${k}`); for (let i = 0; i <= 360; i++) assert.deepEqual(floorAt(h, i, D), floorAt(h, i, C), `seed e${k} floor ${i}`); }
  for (let i = 0; i <= 360; i++) assert.equal(movePaceAt(D, i), 45);
  assert.equal(C.gen.deep, null, 'the classic row has no ramp');
  for (const k of ['maxSpin', 'first', 'bounce', 'fall', 'blaze', 'shatterSafe', 'reach', 'hop']) assert.equal(D[k], C[k], k);
  assert.deepEqual(D.dark, C.dark, 'THE DARKNESS is unchanged');
});

test('ENDLESS — THE TRENCH KEEPS GETTING HARDER past its 4th lap (pure, a lap of 40 floors at a time): the gap lies further round from the gap above, red gathers round the gap, moving red a tick faster a lap — each to its bound', () => {
  const C = RULE_SETS.classic, D = RULE_SETS.deep;
  assert.deepEqual([deepLapOf(D, 360), deepLapOf(D, 361), deepLapOf(D, 400), deepLapOf(D, 401), deepLapOf(C, 900)], [0, 1, 1, 2, 0]);
  assert.deepEqual([movePaceAt(D, 361), movePaceAt(D, 401), movePaceAt(D, 760), movePaceAt(D, 961), movePaceAt(D, 5000), movePaceAt(C, 5000)], [44, 43, 35, 30, 30, 45]);
  // the far gap: the shortest turn from the gap above to this floor's (world angles), by lap
  const turnAt = (R, from, to, seeds = 150) => { let sum = 0, n = 0, least = TURN; for (let k = 0; k < seeds; k++) { const h = seedHash(`f${k}`); for (let i = from; i < to; i++) { const a = floorAt(h, i - 1, R), b = floorAt(h, i, R); let ga = 0, gb = 0; while (!bit(a.gap, ga)) ga++; while (!bit(b.gap, gb)) gb++; const d = Math.abs(angDiff(sliceStart(gb) + b.twist, sliceStart(ga) + a.twist)); sum += d; n++; if (d < least) least = d; } } return { avg: sum / n, least }; };
  const c = turnAt(C, 841, 880), d1 = turnAt(D, 362, 400), d12 = turnAt(D, 841, 880);
  assert.ok(d1.least >= 128 && d12.least >= 1536, `the least turn: ${d1.least} on lap 1, ${d12.least} from lap 12 (at most half a turn)`);
  assert.ok(c.avg < 1100 && d12.avg > c.avg + 500, `the average turn deep down: classic ${c.avg.toFixed(0)} → deep ${d12.avg.toFixed(0)} units`);
  // the red ring: the safe slices sit further from the gap
  const safeDist = (R, from, to) => { let sum = 0, n = 0; for (let k = 0; k < 150; k++) { const h = seedHash(`r${k}`); for (let i = from; i < to; i++) { const f = floorAt(h, i, R); let g = 0; while (!bit(f.gap, g)) g++; for (let s = 0; s < SLICES; s++) if (!bit(f.gap | f.red, s)) { sum += Math.min((s - g + SLICES) % SLICES, (g - s + SLICES) % SLICES); n++; } } } return sum / n; };
  const sc = safeDist(C, 961, 1000), sd = safeDist(D, 961, 1000);
  assert.ok(sd > sc + 0.5, `the safe ground's distance from the gap: classic ${sc.toFixed(2)} → deep ${sd.toFixed(2)} slices`);
  console.log(`[freefall-tower] ENDLESS — the turn gap → gap: classic ${c.avg.toFixed(0)} · deep lap 1 ${d1.avg.toFixed(0)} · deep lap 12 ${d12.avg.toFixed(0)} units · the safe ground off the gap: ${sc.toFixed(2)} → ${sd.toFixed(2)} slices`);
});
