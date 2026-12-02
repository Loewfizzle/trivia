// FREEFALL — THE TOWER (F1 — docs/freefall.md "THE TOWER" · … tower-gen.js#1
import { hashString } from '../../core/rng.js';
import { TURN, SLICES, BALL, SAFE, GAP, RED, RULE_SETS, RULES_LEGACY, rampOf, deepLapOf, movePaceAt } from './tuning.js';

const CLASSIC = RULE_SETS[RULES_LEGACY];   // (ENDLESS: a floor asked with no row = the classic row's — every run passes its own `run.R`)
const FULL = (1 << SLICES) - 1;

/** uint32 → uint32, scrambled (Math.imul + shifts: exact on every engine) */
const mix = a => { a = Math.imul(a ^ (a >>> 16), 0x85ebca6b); a = Math.imul(a ^ (a >>> 13), 0xc2b2ae35); return (a ^ (a >>> 16)) >>> 0; };
export const seedHash = seed => hashString(`freefall:${seed}`);
const pick = (h, i, salt) => mix((h ^ Math.imul(i, 0x9e3779b1) ^ salt) >>> 0);

// ---- THE ANGLE MATH (integers, one turn = TURN units)
/** x mod m, never negative */
export const wrap = (x, m = TURN) => ((x % m) + m) % m;
/** the SHORTEST signed way from angle `from` to angle `to`: −TURN / 2 … TURN / 2 − 1 */
export const angDiff = (to, from) => wrap(to - from + TURN / 2) - TURN / 2;
// the first angle unit of slice `s` (0 … SLICES; SLICES → … tower-gen.js#2
export const sliceStart = s => Math.floor((s * TURN + SLICES - 1) / SLICES);
/** the slice a floor-local angle (0 … TURN − 1) lies in */
export const sliceOf = u => Math.floor(u * SLICES / TURN);
// THE SLICE UNDER THE BALL on a floor with `twist`, the tower … tower-gen.js#3
export const sliceUnder = (a, twist) => sliceOf(wrap(BALL - a - twist));
/** a slice's kind on a floor { gap, red } (two 12-bit masks) */
export const kindAt = (fl, s) => ((fl.gap >> s) & 1 ? GAP : (fl.red >> s) & 1 ? RED : SAFE);
const bits = m => { let n = 0; for (let s = 0; s < SLICES; s++) n += (m >> s) & 1; return n; };
const rot = (m, r) => ((m << r) | (m >> (SLICES - r))) & FULL;

/** how deep `i` counts for the curves (held at the lap's start) + THE TRENCH's lap past it (0 = none yet) */
const lapOf = (i, G) => (i > G.lap.from ? Math.floor((i - G.lap.from - 1) / G.lap.every) + 1 : 0);
/** a curve's value (256ths) at floor `i` with a seeded roll: the whole part + one more by the fraction's chance */
const count256 = (v, roll) => Math.floor(v / 256) + ((roll & 255) < (v & 255) ? 1 : 0);

/** a floor's TWIST: its rotation offset, 0 … TURN − 1 — the seed's pick (ENDLESS: past the deep row's `gen.deep.from`, farTwist) */
export const twistOf = (h, i, R = CLASSIC) => (R.gen.deep && R.gen.deep.far && i > R.gen.deep.from ? farTwist(h, i, R) : pick(h, i, 0x7715a1) % TURN);
/** the first slice of a floor's gap (past THE BOTTOM a floor has ONE, one slice wide — the lowest one if ever more) */
const gapStart = m => { let s = 0; while (s < SLICES - 1 && !((m >> s) & 1)) s++; return s; };
// ENDLESS — THE FAR GAP (the deep row) + THE WALK's CACHE … tower-gen.js#endless1 (docs/freefall.md)
let fwR = null, fwH = 0, fwK = -1, fwW = 0, fwP = 0;
const farStep = (h, k, D) => { let d = Math.floor((k - D.from - 1) / D.every + 1) * D.far; if (d > D.farMax) d = D.farMax; return d + pick(h, k, 0xfa7c01) % (TURN - 2 * d + 1); };
function farWalk(h, i, R) {
  const D = R.gen.deep;
  if (fwR === R && fwH === h && fwK >= D.from) { if (i === fwK) return fwW; if (i === fwK - 1) return fwP; }
  let k = D.from, w = sliceStart(gapStart(gapsOf(h, D.from, R))) + pick(h, D.from, 0x7715a1) % TURN, p = w;
  if (fwR === R && fwH === h && fwK >= D.from && fwK < i) { k = fwK; w = fwW; p = fwP; }
  while (k < i) { k++; p = w; w = (w + farStep(h, k, D)) % TURN; }
  fwR = R; fwH = h; fwK = k; fwW = w; fwP = p;
  return w;
}
function farTwist(h, i, R) { return wrap(farWalk(h, i, R) - sliceStart(gapStart(gapsOf(h, i, R)))); }

// a floor's GAPS (a 12-bit mask) — a function of (seed, … tower-gen.js#4
export function gapsOf(h, i, R = CLASSIC) {
  const G = R.gen;
  let n = count256(rampOf(G.gaps, i), pick(h, i, 0x1a9e01));
  if (n < 1) n = 1;
  const wide = rampOf(G.wide, i);
  let mask = 0;
  for (let k = 0; k < n; k++) {
    const w = (pick(h, i, 0x2b7f00 + k) & 255) < wide ? 2 : 1;
    if (bits(mask) + w > G.gapSlicesMax) break;
    const c0 = pick(h, i, 0x3c5d00 + k) % SLICES;
    for (let j = 0; j < SLICES; j++) {
      const c = (c0 + j) % SLICES;
      let free = true;
      for (let q = -1; q <= w; q++) if ((mask >> ((c + q + SLICES) % SLICES)) & 1) { free = false; break; }   // (a solid slice between two gaps, always)
      if (free) { for (let q = 0; q < w; q++) mask |= 1 << ((c + q) % SLICES); break; }
    }
  }
  if (!mask) mask = 1 << (pick(h, i, 0x3c5d00) % SLICES);
  // FLOOR 0: the slice under the ball at the start (A = 0) is solid — the gaps are turned round the ring until it is
  if (i === 0) {
    const s0 = sliceUnder(0, twistOf(h, 0, R));
    for (let r = 0; r < SLICES && ((mask >> s0) & 1); r++) mask = rot(mask, 1);
  }
  return mask;
}

/** do two arcs of the ring [a, a + la) and [b, b + lb) (angle units, la / lb > 0) share a point? */
function arcsMeet(a, la, b, lb) {
  const d = wrap(b - a);
  return d < la || TURN - d < lb;
}

/**
 * THE FALL WINDOW (+ "straight below a gap is never red" when `reach` is 0): on a floor with these `red` slices and `twist`, under a
 * floor with `gapUp` / `twistUp` — is there a point of a gap above from which EVERY point within `reach` units is red? → false = unfair.
 * (A run of red [r0, r1): its points further than `reach` from both ends are the trap — it must not lie under a gap.)
 */
export function windowOk(red, twist, gapUp, twistUp, reach) {
  if (!red || !gapUp) return true;
  if (red === FULL) return false;
  for (let s = 0; s < SLICES; s++) {
    if (!((red >> s) & 1) || ((red >> ((s + SLICES - 1) % SLICES)) & 1)) continue;   // (s = the first slice of a red run)
    let k = 1;
    while ((red >> ((s + k) % SLICES)) & 1) k++;
    const lo = sliceStart(s), width = (s + k <= SLICES ? sliceStart(s + k) : sliceStart(s + k - SLICES) + TURN) - lo, trap = width - 2 * reach;
    if (trap <= 0) continue;
    for (let g = 0; g < SLICES; g++) {
      if (!((gapUp >> g) & 1)) continue;
      // (the gap's arc, in THIS floor's own angles: local = local above + twist above − twist)
      if (arcsMeet(wrap(lo + reach), trap, wrap(sliceStart(g) + twistUp - twist), sliceStart(g + 1) - sliceStart(g))) return false;
    }
  }
  return true;
}

/**
 * NO ISLAND: every stretch of solid, not-red slices either holds a gap or is joined — across a red run of at most `hop` slices — to one
 * that does (hop after hop). → false = somebody could be walled in.
 */
export function reachOk(gap, red, hop) {
  if (!red) return true;
  if (red === FULL) return false;
  // walk the ring from the first slice after a red one: the … tower-gen.js#5
  let s0 = 0;
  while (!((red >> s0) & 1)) s0++;
  while ((red >> s0) & 1) s0 = (s0 + 1) % SLICES;
  const ok = [], after = [];   // per stretch: holds a gap · the red run behind it (slices)
  for (let n = 0, s = s0; n < SLICES;) {
    let has = false;
    while (n < SLICES && !((red >> s) & 1)) { if ((gap >> s) & 1) has = true; s = (s + 1) % SLICES; n++; }
    let k = 0;
    while (n < SLICES && ((red >> s) & 1)) { k++; s = (s + 1) % SLICES; n++; }
    ok.push(has); after.push(k);
  }
  const m = ok.length;
  for (let pass = 0; pass < m; pass++) {
    let moved = false;
    for (let j = 0; j < m; j++) {
      if (ok[j]) continue;
      const next = (j + 1) % m, prev = (j + m - 1) % m;
      if ((ok[next] && after[j] <= hop) || (ok[prev] && after[prev] <= hop)) { ok[j] = true; moved = true; }
    }
    if (!moved) break;
  }
  for (let j = 0; j < m; j++) if (!ok[j]) return false;
  return true;
}

/**
 * the escape floor `i` may ask of a ball that comes through a gap above it (angle units): 0 in the early areas (a slice straight below a
 * gap is never red) → it RAMPS over `windowRamp` floors → THE FALL WINDOW's full human reach from there on (never a cliff in one floor)
 */
export function reachAt(i, R = CLASSIC) {
  const G = R.gen;
  if (i < G.belowUntil) return 0;
  if (i >= G.belowUntil + G.windowRamp) return R.reach;
  return Math.floor(R.reach * (i - G.belowUntil) / G.windowRamp);
}

// a floor's RED slices (a 12-bit mask): laid one at a time, … tower-gen.js#6
function redOf(h, i, R, gap, twist, gapUp, twistUp) {
  const G = R.gen;
  if (i < G.redFrom || G.blind.includes(i)) return 0;   // (F5B — THE BLIND FLOORS: hidden under the skylight + the water)
  const lap = lapOf(i, G), gaps = bits(gap);
  let want = count256(rampOf(G.red, i) + lap * G.lap.red, pick(h, i, 0x4d3b01));
  const room = SLICES - gaps - G.safeMin;
  if (want > G.redMax) want = G.redMax;
  if (want > room) want = room;
  if (want <= 0) return 0;
  const beside = (rot(gap, 1) | rot(gap, SLICES - 1)) & ~gap & FULL;
  const reach = reachAt(i, R);
  let red = 0, n = 0;
  const lay = s => {
    const next = red | (1 << s);
    if (i > 0 && !windowOk(next, twist, gapUp, twistUp, reach)) return;
    if (!reachOk(gap, next, R.hop)) return;
    red = next; n++;
  };
  // 1 — RED HUGGING THE GAPS (from floor `hugFrom` only): each slice beside a gap, by the curve's chance
  if (i >= G.hugFrom) {
    let chance = rampOf(G.hug, i) + lap * G.lap.hug;
    if (chance > 256) chance = 256;
    const c0 = pick(h, i, 0x5e2901) % SLICES;
    for (let j = 0; j < SLICES && n < want; j++) {
      const s = (c0 + j) % SLICES;
      if (((beside >> s) & 1) && (pick(h, i, 0x6f1700 + s) & 255) < chance) lay(s);
    }
  }
  // 1b — ENDLESS: RED GATHERS ROUND THE GAP … tower-gen.js#endless2 (docs/freefall.md)
  const dl = deepLapOf(R, i);
  if (dl) {
    let taken = gap | beside;
    for (let d = 2; d <= 3; d++) {
      let chance = dl * G.deep.ring[d - 2];
      if (chance > 256) chance = 256;
      const ring = (rot(gap, d) | rot(gap, SLICES - d)) & ~taken & FULL, c1 = pick(h, i, 0xd1e900 + d) % SLICES;
      for (let j = 0; j < SLICES && n < want; j++) {
        const s = (c1 + j) % SLICES;
        if (((ring >> s) & 1) && (pick(h, i, 0xd1f000 + d * 16 + s) & 255) < chance) lay(s);
      }
      taken |= ring;
    }
  }
  // 2 — THE REST, away from the gaps: the seed's own walk round the ring (a start + a stride that visits every slice)
  const c0 = pick(h, i, 0x7a0501) % SLICES, stride = [1, 5, 7, 11][pick(h, i, 0x8b9301) & 3];
  for (let j = 0; j < SLICES && n < want; j++) {
    const s = (c0 + j * stride) % SLICES;
    if (((gap | beside | red) >> s) & 1) continue;
    lay(s);
  }
  return red;
}

// ---- MOVING RED (F2 — THE TRENCH only: floors ≥ … tower-gen.js#7

// the slices of a floor (`twist`) that lie straight below a … tower-gen.js#8
export function underGaps(twist, gapUp, twistUp) {
  let m = 0;
  for (let s = 0; s < SLICES; s++) {
    for (let g = 0; g < SLICES; g++) {
      if (((gapUp >> g) & 1) && arcsMeet(sliceStart(s), sliceStart(s + 1) - sliceStart(s), wrap(sliceStart(g) + twistUp - twist), sliceStart(g + 1) - sliceStart(g))) { m |= 1 << s; break; }
    }
  }
  return m;
}
/** a mover's TRACK (a 12-bit mask; 0 = no mover) */
export function trackMask(m) {
  let t = 0;
  for (let q = 0, n = (m >> 4) & 15; q < n; q++) t |= 1 << (((m & 15) + q) % SLICES);
  return t;
}
/** a mover's slice at tick `t` (−1 = no mover): back and forth along its track, a slice every `pace` ticks (ENDLESS: the floor's own —
 *  tuning.js#movePaceAt; moversAt passes it) */
export function moverSlice(m, t, R = CLASSIC, pace = R.gen.move.pace) {
  const n = (m >> 4) & 15;
  if (!n) return -1;
  const per = 2 * n - 2, j = (Math.floor(t / pace) + (m >> 8)) % per;
  return ((m & 15) + (j < n ? j : per - j)) % SLICES;
}

// one more mover for the floor in `out` (its `red` loses the … tower-gen.js#9
function layMover(h, i, R, out, gapUp, twistUp, cand, salt, other) {
  const G = R.gen, MV = G.move, gap = out.gap, twist = out.twist, reach = reachAt(i, R);
  const oTrack = trackMask(other), oS = other & 15, oN = (other >> 4) & 15;
  const c0 = pick(h, i, salt) % SLICES;
  for (let j = 0; j < SLICES; j++) {
    const s = (c0 + j) % SLICES;
    if (!((cand >> s) & 1)) continue;
    let run = 1;
    while (run < MV.max && ((cand >> ((s + run) % SLICES)) & 1)) run++;
    for (let n = run; n >= 2; n--) {
      const m = s | (n << 4), track = trackMask(m);
      if ((track & oTrack) || bits(out.red & track) > 1) continue;   // (at most ONE static red in a track — never a wall of red traded for one mover)
      const still = out.red & ~track;
      if (SLICES - bits(gap) - bits(still) - (other ? 2 : 1) < G.safeMin) continue;
      let ok = true;
      for (let q = 0; q < n && ok; q++) {
        for (let r = 0; r < (oN || 1) && ok; r++) {
          const red = still | (1 << ((s + q) % SLICES)) | (oN ? 1 << ((oS + r) % SLICES) : 0);
          if (!reachOk(gap, red, R.hop) || !windowOk(red, twist, gapUp, twistUp, reach)) ok = false;
        }
      }
      if (!ok) continue;
      out.red = still;
      return m | ((pick(h, i, salt + 1) % (2 * n - 2)) << 8);
    }
  }
  return 0;
}
// a floor's MOVING RED, written INTO `out` (`m1` · `m2` — 0 = … tower-gen.js#10
function moversInto(h, i, R, out, gapUp, twistUp) {
  out.m1 = 0; out.m2 = 0;
  const G = R.gen, MV = G.move;
  if (!MV || i < MV.from || i < 1) return;
  const lap = lapOf(i, G);
  let chance = MV.chance + (lap - 1) * MV.lap;
  if (chance > 256) chance = 256;
  if ((pick(h, i, 0x9ca701) & 255) >= chance) return;
  const cand = ~out.gap & ~underGaps(out.twist, gapUp, twistUp) & FULL;
  out.m1 = layMover(h, i, R, out, gapUp, twistUp, cand, 0x9ca710, 0);
  if (out.m1 && MV.two && lap >= MV.two) out.m2 = layMover(h, i, R, out, gapUp, twistUp, cand, 0x9ca720, out.m1);
}

/** how many reds move on floor record `fl` (0 … 2) */
export const moverCount = fl => (fl.m1 ? 1 : 0) + (fl.m2 ? 1 : 0);
/** THE MOVING RED's slices on floor record `fl` at tick `t` → a 12-bit mask (0 = none) */
export function moversAt(fl, t, R = CLASSIC) {
  let m = 0;
  const pace = movePaceAt(R, fl.i);
  if (fl.m1) m |= 1 << moverSlice(fl.m1, t, R, pace);
  if (fl.m2) m |= 1 << moverSlice(fl.m2, t, R, pace);
  return m;
}
/** every slice a mover of the floor ever stands on (a 12-bit mask; 0 = none) */
export const trackOf = fl => trackMask(fl.m1) | trackMask(fl.m2);
/** a slice's kind AT TICK `t` — the static layout + the moving red (the engine's landings read THIS) */
export const kindAtTick = (fl, s, t, R = CLASSIC) => ((fl.gap >> s) & 1 ? GAP : ((fl.red >> s) & 1) || (fl.m1 && ((moversAt(fl, t, R) >> s) & 1)) ? RED : SAFE);

// floor `i` of the tower with seed hash `h`, written INTO … tower-gen.js#11
export function floorInto(h, i, R, out) {
  const twist = twistOf(h, i, R), gap = gapsOf(h, i, R), gapUp = i > 0 ? gapsOf(h, i - 1, R) : 0, twistUp = i > 0 ? twistOf(h, i - 1, R) : 0;
  out.i = i; out.twist = twist; out.gap = gap;
  out.red = redOf(h, i, R, gap, twist, gapUp, twistUp);
  moversInto(h, i, R, out, gapUp, twistUp);
  return out;
}
/** … from the seed's hash → a new record */
export const floorAt = (h, i, R = CLASSIC) => floorInto(h, i, R, { i: 0, twist: 0, gap: 0, red: 0, m1: 0, m2: 0 });

/**
 * buildFloor(seed, i) → { i, twist, gap, red, m1, m2, slices } — a PURE FUNCTION of (seed, floor index): `twist` 0 … 4095 · `gap` / `red` = 12-bit
 * masks (bit s = slice s) · `slices` = the 12 kinds in order (SAFE 0 · GAP 1 · RED 2 — the STATIC layout; a trench floor's MOVING RED:
 * `m1` / `m2`, moversAt(floor, tick)). Slice s covers the floor's own angles
 * sliceStart(s) … sliceStart(s + 1) − 1; in the world it sits at (its own angle + twist + the tower's angle A).
 */
export function buildFloor(seed, i, R = CLASSIC) {
  const fl = floorAt(seedHash(String(seed)), i, R), slices = [];
  for (let s = 0; s < SLICES; s++) slices.push(kindAt(fl, s));
  fl.slices = slices;
  return fl;
}
