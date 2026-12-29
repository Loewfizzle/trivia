// SIDEWAYS — THE SCENERY (P2C — docs/sideways.md "THE WORLD"): WHERE the world's pieces stand = f(the course). PURE + INTEGERS ONLY +
// CROSS-ENGINE SAFE (shifts, xors, Math.imul, + − ×, Math.floor — never a sine, a root, a float, a clock, a dice that is not the seed's): …
import { MASK, stageRow } from './course.js';
import { FP, PER_M, COL } from './tuning.js';
import { districtOf } from './districts.js';

/** how far past its own sample a place may read the road (samples) — the caller keeps `k + REACH` built */
export const REACH = 200;

// ---- THE BRIDGE: its two towers stand at TOWER_A / TOWER_B hundredths of its span (the side spans : the main span = 22 : 56 : 22)
export const TOWER_A = 22, TOWER_B = 78;
/** the most samples a bridge is long (its stage's `b` metres × 2 — the table's longest is 108 m) */
const BRIDGE_MAX = 320;
/** P5 — the most samples a bridge spans (THE BRIDGE AHEAD's scan never goes back over one passed) */
export const BRIDGE_SAMPLES = BRIDGE_MAX;
export const BR = Object.freeze({ k0: 0, len: 1, a: 2, b: 3, n: 4 });
/**
 * `k` is ON a bridge (C.pb = 1) → out = [its first sample, its length in samples, the near tower's sample, the far tower's sample].
 * A bridge runs STRAIGHT UP THE SCREEN (the course's rule), its length is its stage's row's. → false when k is not on a bridge.
 */
export function bridgeAt(C, k, out) {
  if (k < 0 || k >= C.n || C.pb[k & MASK] !== 1) return false;
  let b0 = k;
  for (let g = 0; g < BRIDGE_MAX && b0 > 0 && C.pb[(b0 - 1) & MASK] === 1; g++) b0--;
  // (the bridge's stage = the GEAR UPs behind its first sample: `pg` steps part way across)
  const len = stageRow(C.pg[b0 & MASK] + C.T.from, C.T)[COL.b] * PER_M;
  out[BR.k0] = b0; out[BR.len] = len;
  out[BR.a] = b0 + Math.floor(len * TOWER_A / 100); out[BR.b] = b0 + Math.floor(len * TOWER_B / 100);
  return true;
}

/** a whole-number hash of (the run's seed, a slot, a salt) → 0 … 2^32 − 1 */
function mix(sd, slot, salt) {
  let h = Math.imul(sd ^ 0x5bd1e995, 0x2545f491) ^ Math.imul(slot + 0x3c6ef372, 0x1b873593) ^ Math.imul(salt + 1, 0x27d4eb2f);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return h >>> 0;
}

// ---- THE TOWERS THROUGH THE CLOUDS: Art Deco skyscraper TOPS beside the highway, below the deck — never under the road
/** a slot every TOWER_EVERY samples (20 m) on either side; a tower stands in TOWER_PCT percent of them */
export const TOWER_EVERY = 40, TOWER_PCT = 62, TOWER_KINDS = 6, TOWER_TINTS = 5;
/** its middle is TOWER_NEAR … TOWER_FAR metres from the centre line (along the road's own side at its slot); it is pushed out, TOWER_PUSH
 *  metres at a time, until it is TOWER_CLEAR metres + its own half width clear of every piece of road within TOWER_SCAN samples — and
 *  left out when TOWER_TRIES pushes were not enough */
const TOWER_NEAR = 22, TOWER_FAR = 40, TOWER_PUSH = 7, TOWER_TRIES = 3, TOWER_CLEAR = 14, TOWER_SCAN = 192, SCAN_STEP = 8;
/** its size, percent · how far its TIP is below the deck, decimetres (least … most) */
const TOWER_SIZE = Object.freeze([82, 124]), TOWER_TIP = Object.freeze([80, 240]);
/** half a tower's footprint at size 100, decimetres */
const TOWER_HALF = 65;
export const TW = Object.freeze({ x: 0, y: 1, kind: 2, size: 3, tip: 4, tint: 5, neon: 6, n: 7 });
/**
 * the slot's tower on `side` (−1 left · +1 right) → out = [x, y (FP — the engine's axes), its kind (0 … TOWER_KINDS − 1), its size
 * (percent), its tip below the deck (decimetres), its tint (0 … TOWER_TINTS − 1), its neon (0 … 3)]; false = none here.
 */
export function towerAt(C, slot, side, out) {
  const k = slot * TOWER_EVERY;
  if (k < 0 || k + REACH >= C.n) return false;
  const salt = side > 0 ? 11 : 23, h = mix(C.sd, slot, salt);
  if (h % 100 >= TOWER_PCT) return false;
  const h2 = mix(C.sd, slot, salt + 1), h3 = mix(C.sd, slot, salt + 2);
  const size = TOWER_SIZE[0] + (h >>> 8) % (TOWER_SIZE[1] - TOWER_SIZE[0] + 1);
  const half = Math.floor(TOWER_HALF * size * FP / 1000);                       // FP
  const m = k & MASK;
  // the road's own right at this sample, as whole steps of 1 / 16 (never a sine: the heading's band is ± 50° — its quarter is enough):
  // right = (cos h, −sin h); read off the samples themselves: the piece k → k + 8 (4 m) is the road's direction
  const m8 = (k + 8) & MASK, dx = C.px[m8] - C.px[m], dy = C.py[m8] - C.py[m];  // (FP: about 4 m long)
  let d = (TOWER_NEAR + (h2 >>> 4) % (TOWER_FAR - TOWER_NEAR + 1)) * FP;
  const along = ((h2 >>> 12) % 13 - 6) * FP;                                    // (± 6 m along the road: never a row)
  const need = TOWER_CLEAR * FP + half;
  for (let t = 0; t <= TOWER_TRIES; t++, d += TOWER_PUSH * FP) {
    // (dx, dy) is 4 m of road: a step of d along its right = (dy, −dx) × d / (4 m)
    const x = C.px[m] + Math.floor(side * dy * (d >> 6) / (4 * FP >> 6)) + Math.floor(dx * (along >> 6) / (4 * FP >> 6));
    const y = C.py[m] - Math.floor(side * dx * (d >> 6) / (4 * FP >> 6)) + Math.floor(dy * (along >> 6) / (4 * FP >> 6));
    let clear = true;
    for (let j = k - TOWER_SCAN; j <= k + TOWER_SCAN && clear; j += SCAN_STEP) {
      if (j < 0) continue;
      const q = j & MASK, ex = (C.px[q] - x) >> 6, ey = (C.py[q] - y) >> 6, n6 = need >> 6;      // (1 / 16 m: a square stays far under 2^31)
      if (ex * ex + ey * ey < n6 * n6) clear = false;
    }
    if (clear) {
      out[TW.x] = x; out[TW.y] = y; out[TW.kind] = (h3 >>> 3) % TOWER_KINDS; out[TW.size] = size;
      out[TW.tip] = TOWER_TIP[0] + (h3 >>> 9) % (TOWER_TIP[1] - TOWER_TIP[0] + 1); out[TW.tint] = (h3 >>> 17) % TOWER_TINTS; out[TW.neon] = (h3 >>> 22) & 3;
      return true;
    }
  }
  return false;
}

// ---- U10 — TUNNEL CITY: the towers under the road, a fixed grid of the world (never the road's): the same cell is the same tower, whenever it is laid
export const CITY = Object.freeze({ cell: 21, w: Object.freeze([12, 16]), d: Object.freeze([9, 11]), high: Object.freeze([-9, -21]), low: Object.freeze([-34, -50]), box: 45, off: Object.freeze([2, 2.4]) });
const span = (n, a) => a[0] + (a[1] - a[0]) * n / 255;
/** a cell's tower → out [x, z its middle · w, d its size · y its roof (all m) · 0 | 1 which of the pair its edge takes · 0 … 1 its own number · a box on its roof 0 | 1 · the box's place across, −1 … 1].
 *  Every second row stands half a cell aside (no street runs down the screen) and at least 13 m lower than the rows beside it (a lit wall shows between two roofs) */
export function cityAt(sd, gx, gz, out) {
  const h = mix(sd, gx * 911 + gz, 71), g = mix(sd, gx * 911 + gz, 72), low = gz & 1, y = low ? CITY.low : CITY.high;
  const j = mix(sd, gx * 911 + gz, 73);   // (each a little off its place: no rows of soldiers — and every street stays open)
  out[0] = (gx + 0.5 + low * 0.5) * CITY.cell + ((j & 255) / 127.5 - 1) * CITY.off[0]; out[1] = (gz + 0.5) * CITY.cell + ((j >>> 8 & 255) / 127.5 - 1) * CITY.off[1]; out[2] = span(h & 255, CITY.w); out[3] = span(h >>> 8 & 255, CITY.d); out[4] = span(h >>> 16 & 255, y);
  out[5] = h >>> 24 & 1; out[6] = (g & 1023) / 1023; out[7] = (g >>> 10) % 100 < CITY.box ? 1 : 0; out[8] = ((g >>> 17) % 201 - 100) / 100;
}

/** the pairs: 0 MIAMI · 1 SUNSET · 2 ULTRAVIOLET · 3 TOXIC · 4 GOLD RUSH · 5 ICE · 6 LAGOON · 7 EMBER */
export const NEON_PAIRS = 8;
const list = (...k) => Object.freeze(k), COLD = list(1, 4, 6), ALL = list(0, 1, 2, 3, 4, 5, 6, 7);
/** THE TABLE (U3 — the owner's): the pairs a stage may wear in a look: CLEAR's first gear · its second · FOG · SNOW · THE STORM + THE TUNNEL.
 *  By night the lab's `neon` check measures every one of them against its own zone. TRAP: a list needs two pairs (never the same twice running) */
export const NEON_OK = Object.freeze({
  night: Object.freeze([list(4, 7), list(3, 7), list(0, 3, 4), COLD, ALL]),
  day: Object.freeze([list(1, 4), list(1, 3, 4, 6), list(0, 2, 3), COLD, list(0, 1, 2, 3, 4, 5, 6)]),   // (U4: no EMBER by day — its pale edge was the softest)
});
/** THE TITLE's PAIRS: a run that starts in CLEAR opens on a warm one (no cyan, aqua or violet beside THE LOGO); elsewhere the whole list counts */
export const NEON_TITLE = list(1, 4, 7);
const WARM = Object.freeze({ night: NEON_OK.night.slice(0, 2).map(l => l.filter(p => NEON_TITLE.includes(p))), day: NEON_OK.day.slice(0, 2).map(l => l.filter(p => NEON_TITLE.includes(p))) });
/** a stage's row in THE TABLE */
export const neonRow = stage => { const z = districtOf(stage); return z === 0 ? (stage > 0 ? 1 : 0) : z < 4 ? z + 1 : 4; };
/** the pair of a stage in a look → 0 … NEON_PAIRS − 1: the seed's, so everyone on one road in one look sees the same. `first` = the stage the
 *  run STARTS in (the lab's `from`; 0 in a real run). Walked from there: a stage never wears the pair before it. Asked when the stage changes */
export function neonAt(sd, stage, first = 0, look = 'night') {
  let last = -1, n = first;
  do {
    const row = neonRow(n), ok = n === first && row < 2 ? WARM[look][row] : NEON_OK[look][row], h = mix(sd, n, 61);
    let i = h % ok.length;
    if (ok[i] === last) i = (i + 1 + (h >>> 9) % (ok.length - 1)) % ok.length;
    last = ok[i];
  } while (++n <= stage);
  return last;
}
