// THE LEGENDS PASS — REAL SMOKE (NO QUARTER + THE REAPER: the owner, Dec 8 10:20 / 10:21 pm — "FULL-CARD, LIKE INFERNO"). Built exactly the way
// INFERNO's fire is (js/fx/fire.js — the owner's favourite): smoke is a FIELD — slow lobes rolling + billowing as they rise, splitting, thinning
// to wisps at the top, dense along the ground. So the look is BAKED ONCE as a FLIPBOOK — a domain-warped noise field that tiles across + loops
// in time (12 frames), mapped through the card's own smoke ramp — and every frame after only STAMPS whole tiles of it (one atlas sprite on the
// GPU path: a few dozen quads a card, no per-pixel work). The DENSITY is computed once a page (a Float32Array — ~30 ms on the mini PC at 4× CPU
// it's the bake's whole cost) and each palette's sheet is painted from it (a second card's colour = one cheap pass).
//   smokeSheet(pal) → the baked sheet ({ cv, … }) for a palette { k: key, lo: 'r,g,b' (thin edges), hi: 'r,g,b' (lit cores), a (max alpha) }
//   drawSmoke(c, x0, x1, base, bandH, t, pal, o) — the band from x0 to x1, its ground on `base`, bandH tall; o = { loop, a, seed, drift, stretch, flip }
import { sprite, fract } from './kit.js';

const FW = 160, FH = 128, NF = 12, GUT = 2, COLS = 4;
const CW = FW + GUT * 2, CH = FH + GUT * 2;

function hash(i, j) { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, P) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % P) + P) % P, x1 = (x0 + 1) % P;
  const a = hash(x0, yi + 911), b = hash(x1, yi + 911), c = hash(x0, yi + 912), d = hash(x1, yi + 912);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function fbm(x, y, P, oct) { let s = 0, amp = 0.5, f = 1, n = 0; for (let o = 0; o < oct; o++) { s += amp * vnoise(x * f, y * f, P * f); n += amp; amp *= 0.5; f *= 2; } return s / n; }

let DENS = null;
/** the density field, every frame (0 … 1), computed ONCE a page: big soft lobes (3 lattice cells across a tile), curled by a strong warp, rising
 *  through the band; dense + flat along the ground, lobed in the middle, torn into wisps at the top, nothing past it */
function density() {
  if (DENS) return DENS;
  const W = FW + GUT * 2, H = FH + GUT * 2, D = new Float32Array(NF * W * H), P = 3, S = 1.6;
  for (let f = 0; f < NF; f++) {
    const ph = f / NF;
    for (let py = -GUT; py < FH + GUT; py++) {
      const hgt = 1 - Math.min(1, Math.max(0, py / (FH - 1)));       // 0 on the ground, 1 at the top
      for (let px = -GUT; px < FW + GUT; px++) {
        const x = (px / FW) * P, y = hgt * 1.9;
        const field = yy => {
          const wx = fbm(x + 7.3, yy * 0.7 + 1.9, P, 2) - 0.5, wy = fbm(x + 2.1, yy * 0.6 + 5.2, P, 2) - 0.5;   // (the curl: lobes roll as they climb)
          return fbm(x + wx * 2.8, yy * 1.05 + wy * 1.4, P, 4);   // (x keeps the tile's period: the band tiles across with no seam)
        };
        const n = field(y - ph * S) * (1 - ph) + field(y - (ph - 1) * S) * ph;
        // the body: thick at the ground (the bed), the noise carving lobes + gaps higher up, thinning to nothing at the top
        let I = n * 1.9 - Math.pow(hgt, 1.1) * 1.18 + Math.pow(1 - hgt, 4) * 0.28 - 0.3;
        I = Math.max(0, Math.min(1, I / 0.62));
        D[(f * H + (py + GUT)) * W + (px + GUT)] = I * I * (3 - 2 * I);
      }
    }
  }
  return (DENS = D);
}
const rgbOf = s => String(s).split(',').map(Number);
/** a palette's sheet: NF frames (COLS across), each FW × FH with a wrapped GUT each side — the colour from `lo` (thin) to `hi` (dense), the
 *  alpha the density (soft: smoke is never solid) */
export const smokeSheet = pal => sprite(`smoke-book:2:${pal.k}`, CW * COLS, CH * Math.ceil(NF / COLS), (c, W, H) => {
  const D = density(), img = c.createImageData(W, H), O = img.data, lo = rgbOf(pal.lo), hi = rgbOf(pal.hi), amax = pal.a == null ? 0.86 : pal.a;
  for (let f = 0; f < NF; f++) {
    const ox = (f % COLS) * CW, oy = Math.floor(f / COLS) * CH;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const v = D[(f * CH + y) * CW + x]; if (v <= 0) continue;
      const k = Math.min(1, v * 1.25), i4 = ((oy + y) * W + (ox + x)) * 4;
      O[i4] = lo[0] + (hi[0] - lo[0]) * k; O[i4 + 1] = lo[1] + (hi[1] - lo[1]) * k; O[i4 + 2] = lo[2] + (hi[2] - lo[2]) * k;
      O[i4 + 3] = Math.round(255 * amax * Math.pow(v, 0.85));
    }
  }
  c.putImageData(img, 0, 0);
});
/** the band of smoke, x0..x1, its ground on `base`, bandH tall — whole tiles of the flipbook side by side (the field tiles across), cross-faded
 *  frame to frame (never sliced — fire.js's lesson: a tile stretched to different heights side by side tears the field) */
export function drawSmoke(c, x0, x1, base, bandH, t, pal, o = {}) {
  const sh = smokeSheet(pal); if (!sh || !sh.width) return;
  const loop = o.loop || 6, a = o.a == null ? 1 : o.a, tw = Math.round(bandH * (FW / FH) * (o.stretch || 1));   // (whole px: the tiles meet edge to edge — a fractional seam showed a hairline)
  if (!(tw > 1) || a <= 0.003) return;
  const fpos = fract(t / loop + (o.seed || 0) * 0.37) * NF, f0 = Math.floor(fpos) % NF, f1 = (f0 + 1) % NF, k = fpos - Math.floor(fpos);
  const off = Math.round(fract((o.seed || 0) * 0.61 + t * (o.drift || 0) / tw) * tw * 3) / 3;   // (a third of a pt: a whole device px on a 3× phone — the drift never steps)
  for (let x = x0 - off; x < x1; x += tw) {
    for (const [f, w] of [[f0, 1 - k], [f1, k]]) {
      if (w <= 0.01) continue;
      c.globalAlpha = Math.min(1, a * w);
      c.drawImage(sh, (f % COLS) * CW + GUT, Math.floor(f / COLS) * CH + GUT, FW, FH, x, base - bandH, tw, bandH);
    }
  }
  c.globalAlpha = 1;
}
