// SIDEWAYS — THE SCENERY (P2C — docs/sideways.md "THE WORLD"): WHERE the world's pieces stand = f(the course). PURE + INTEGERS ONLY +
// CROSS-ENGINE SAFE (shifts, xors, Math.imul, + − ×, Math.floor — never a sine, a root, a float, a clock, a dice that is not the seed's):
// the same bridge towers, the same skyscraper tops, the same billboards for every player, in every engine. The VIEW only draws them
// (world.js builds their shapes) — nothing here is a rule: the engine never reads it, a replay never depends on it.
// Nothing here touches the course's own dice: a place is a HASH of (the run's seed — `C.sd` — and the slot), read with the road's own
// samples. Every function writes whole numbers into the caller's `out` (made once: zero garbage) and reads only samples that are
// already built — the caller's promise: `k + REACH < C.n` (the view's window ends 282 samples short of what the engine keeps built).
//   bridgeAt(C, k, out)        a bridge sample → the WHOLE bridge: its first sample, its length, its two towers' samples
//   towerAt(C, slot, side, out) THE TOWERS THROUGH THE CLOUDS: a slot every TOWER_EVERY samples, either side → a skyscraper top, or none
//   boardAt(C, slot, out)      THE BILLBOARDS: a slot every BOARD_EVERY samples → a billboard, or none
import { MASK, stageRow } from './course.js';
import { FP, PER_M, COL, START_AT, DEG } from './tuning.js';

/** how far past its own sample a place may read the road (samples) — the caller keeps `k + REACH` built */
export const REACH = 200;

// ---- THE BRIDGE: its two towers stand at TOWER_A / TOWER_B hundredths of its span (the side spans : the main span = 22 : 56 : 22)
export const TOWER_A = 22, TOWER_B = 78;
/** the most samples a bridge is long (its stage's `b` metres × 2 — the table's longest is 108 m) */
const BRIDGE_MAX = 320;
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
  const len = stageRow(C.pg[b0 & MASK] + C.T.from)[COL.b] * PER_M;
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

// ---- THE BILLBOARDS: now and then at the roadside, OUTSIDE the barrier, on the INSIDE of the corner that comes next (the chevrons own
// the outside; the camera leans to the inside — the board is on screen)
/** a slot every BOARD_EVERY samples (48 m), BOARD_AT samples into it (half way between two street lamps: they stand at 0 + 48 of 96) */
export const BOARD_EVERY = 96, BOARD_AT = 24, BOARD_PCT = 52, BOARD_FACES = 3;
/** never within BOARD_BRIDGE samples of a bridge (its towers + cables own that roadside), never before the start line's first metres,
 *  and only where the road runs within BOARD_TURN of up-the-screen (A16: 22° — the board faces the camera, which never turns: a road
 *  further round would run in front of its scaffold) */
const BOARD_BRIDGE = 48, BOARD_FROM = START_AT + 40, BOARD_TURN = 22 * DEG;
export const BD = Object.freeze({ k: 0, side: 1, face: 2, n: 3 });
/** the faces, best first (the build's order): the flamingo comes up twice as often as the palm or the glass */
const FACE_OF = Object.freeze([0, 1, 0, 2]);
/** a slot's own answer, before its neighbours are asked: is a board drawn for it, and may one stand there? */
function rawBoard(C, slot) {
  const k = slot * BOARD_EVERY + BOARD_AT;
  if (slot < 0 || k < BOARD_FROM || k + REACH >= C.n) return false;
  if (mix(C.sd, slot, 41) % 100 >= BOARD_PCT) return false;
  const hd = C.ph[k & MASK];
  if (hd > BOARD_TURN || hd < 0 - BOARD_TURN) return false;
  for (let j = k - BOARD_BRIDGE; j <= k + BOARD_BRIDGE; j += 16) if (j >= 0 && C.pb[j & MASK] === 1) return false;
  return true;
}
/**
 * the slot's billboard → out = [its sample, its side (−1 left · +1 right: the inside of the corner that comes next), its face
 * (0 the flamingo · 1 the palm · 2 the glass)]; false = none here. Never two within three slots (144 m): a board whose slot before,
 * or the one before that, also drew one stands down — both read the road BEHIND it only.
 */
export function boardAt(C, slot, out) {
  if (!rawBoard(C, slot) || rawBoard(C, slot - 1) || rawBoard(C, slot - 2)) return false;
  const k = slot * BOARD_EVERY + BOARD_AT;
  out[BD.k] = k; out[BD.side] = C.ps[k & MASK] < 0 ? -1 : 1; out[BD.face] = FACE_OF[(mix(C.sd, slot, 43) >>> 5) & 3];
  return true;
}

// ---- THE NEON PALETTES (P2C add-on — the owner: "always the same pink + cyan"): the neon is a PAIR (the left tube's colour + the right
// one's — world.js#NEONS holds the colours), and every GEAR UP switches to another. WHICH pair a stage wears = f(the run's seed, the
// stage): the first pair is the seed's, the order is the seed's — everyone on one seed sees the same colours (a match, the daily), and
// two runs rarely look alike. READABILITY FIRST: the tubes ARE the road's edge — a pair may only appear on the sky stages where both
// its colours stay clear of that stage's sky, clouds and sea: NEON_OK, THE TESTED TABLE (the lab's `neon` check measures every pair on
// every night stage off the finished picture; the owner's rule: a pair that blends in is dropped).
/** the pairs: 0 MIAMI · 1 SUNSET · 2 ULTRAVIOLET · 3 TOXIC · 4 GOLD RUSH · 5 ICE · 6 LAGOON · 7 EMBER */
export const NEON_PAIRS = 8;
/** the pairs each sky stage may wear (the stage = GEAR UPs behind the car, looping over 4: purple · magenta · teal · midnight by night) */
// (measured Dec 4 — ΔE of a pair's weaker tube against what lies beside it, 10th percentile; + the owner's rule, by eye, on the 32 shots)
//   purple     MIAMI 42 · SUNSET 53 · TOXIC 103 · GOLD RUSH 75 · ICE 65 · LAGOON 63 · EMBER 80     out: ULTRAVIOLET 43 (violet + blue ARE that sky)
//   magenta    ULTRAVIOLET 61 · TOXIC 106 · ICE 68 · EMBER 58     out: SUNSET 24 · MIAMI 35 · GOLD RUSH 39 · LAGOON 41 (pink, crimson, coral on a pink sky)
//   teal       SUNSET 79 · ULTRAVIOLET 58 · TOXIC 62 · GOLD RUSH 88 · LAGOON 61 · EMBER 90     out: ICE 33 · MIAMI 48 (cyan + ice blue on a teal sea)
//   midnight   all eight (55 … 104)
export const NEON_OK = Object.freeze([
  Object.freeze([0, 1, 3, 4, 5, 6, 7]),
  Object.freeze([2, 3, 5, 7]),
  Object.freeze([1, 2, 3, 4, 6, 7]),
  Object.freeze([0, 1, 2, 3, 4, 5, 6, 7]),
]);
/**
 * the pair of a stage (0 = the run's first; the lab's `from` counts in) → 0 … NEON_PAIRS − 1. Never the same pair twice running.
 * Walked from the run's first stage (a stage's pair depends on the one before it): whole numbers only, asked when the stage changes.
 */
export function neonAt(sd, stage) {
  let last = -1;
  for (let n = 0; n <= stage; n++) {
    const ok = NEON_OK[n & 3], h = mix(sd, n, 61);
    let i = h % ok.length;
    if (ok[i] === last) i = (i + 1 + (h >>> 9) % (ok.length - 1)) % ok.length;
    last = ok[i];
  }
  return last < 0 ? NEON_OK[0][mix(sd, 0, 61) % NEON_OK[0].length] : last;
}
