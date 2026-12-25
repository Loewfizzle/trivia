// BOT BLITZ — THE ZONES + THE CAMERA's NUMBERS (docs/botblitz.md "THE ZONES" · "THE CAMERA"): plain numbers + pure functions, a VIEW's.
// Colours are what the screen shows (sRGB, 0 … 1): every shader here writes display colours itself (view.js: the scene's own target).
import { FP, BS, LANE_HALF } from './tuning.js';
const c = hex => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];
export const hex3 = c;

/** the gates' two colours (the owner, P2: good = ELECTRIC BLUE — a royal blue, never the army's cyan — bad = hot RED; green, magenta, purple are the enemies') */
export const BLUE = c(0x1f55ff), RED = c(0xff2436), TEAM = c(0x37e6ff);
/** a PRIZE (P3C, the owner): the weapon gates' frame, the gold rock + its pieces — nothing else is gold · plain stone, the numbered rocks' */
/** THE ARMY SAVES YOU (P4B): the blue of the broken frame, the ring, the glow — deeper than the whole frame's cyan, never near the red */
export const SAVE_C = c(0x2a86ff);
/** THE WARNING (P4C): the count's digits while a hit would end the run · while his army would save him */
export const DIGIT_RED = c(0xff5a64), DIGIT_BLUE = c(0x7db4ff);
export const PRIZE = c(0xffbe1a), STONE = c(0xb08a63);
/** the enemies' own: the jelly + the beam · the brute · the rival bots */
export const FOE = Object.freeze({ green: c(0x4dff5a), orange: c(0xff7a14), magenta: c(0xff3fd0) });
/** THE ZONES are the looks, never the rules: 1 DEEP SPACE · 2 MARS (the only bright one: no bloom) · 3 FROZEN MOON · 4 ALIEN CITY · 5 STORM WORLD · 6 BLACK HOLE · 7 WARP TUNNEL (course.js#RIDES: nearly every ship brings a new one), the last one for good.
 *  warp: the colour of the ride that LEADS here (P3C: its streaks, its light + its dark all come from this one colour; a second one = a thin edge round each streak) · star: stars drift under the causeway · thin: how thin the rails' light is · streak: white streaks race past · fall: 1 soft snow falls + lies along the rails, 2 thin rain + a far glow in the clouds now and then (P3E; both silent) */
export const ZONES = Object.freeze({
  1: Object.freeze({
    name: 'DEEP SPACE', warp: [c(0x3f8cff)], sky: 'night.webp', row: 0.515, pan: 0.285, haze: c(0x1a2a78), below: c(0x030820), glow: true, star: 1, thin: 0, streak: 0,
    road: [c(0x222b55), c(0x1b2347), c(0x34407a), c(0x0b1026)], seam: c(0x3fdcff), mid: c(0xcdf8ff), rail: c(0x2a3566), railGlow: c(0x4fe3ff),
    ink: c(0x050817), panel: 0.72, drain: [1, 0.95, 0.75], key: [1.0, 1.0, 1.0], keyI: 2.5, amb: 0xa9c4ff, ambI: 1.25, rim: [0.25, 0.95, 1.0], rimK: 0.85, shadow: 0.55, bolt: c(0x4fdcff),
  }),
  2: Object.freeze({
    name: 'MARS', warp: [c(0xff7a1a)], sky: 'day.webp', row: 0.53, pan: 0.36, haze: c(0xfbcf92), below: c(0xb8401f), glow: false, star: 0, thin: 0, streak: 0,
    road: [c(0xd9dbe6), c(0xc6cad9), c(0xf6f6fb), c(0x6d7288)], seam: c(0x11b9e8), mid: c(0x0b86c4), rail: c(0x3b4668), railGlow: c(0x18c9f5),
    ink: c(0x101426), panel: 0.8, drain: c(0x2f6bff), key: [1.0, 0.97, 0.9], keyI: 2.9, amb: 0xfff0dc, ambI: 1.35, rim: [0.55, 0.98, 1.0], rimK: 0.5, shadow: 0.42, bolt: c(0x0fa8ff),
  }),
  // (a DARK slate road: gray steel must stand out of it — the snow lies along the rails only)
  3: Object.freeze({
    name: 'FROZEN MOON', warp: [c(0xe2f5ff)], sky: 'frozen.webp', row: 0.525, pan: 0.5, haze: c(0x7fa6c4), below: c(0x24507a), glow: true, star: 0, thin: 0, streak: 0, fall: 1,
    road: [c(0x2c3648), c(0x242d3d), c(0x465672), c(0x111723)], seam: c(0x9fd8f5), mid: c(0xe6f7ff), rail: c(0xdce9f4), railGlow: c(0x9fe0ff),
    ink: c(0x080d18), panel: 0.76, drain: [1, 0.95, 0.75], key: [0.97, 1.0, 1.0], keyI: 2.55, amb: 0xbfd6f2, ambI: 1.3, rim: [0.3, 0.92, 1.0], rimK: 0.85, shadow: 0.55, bolt: c(0x4fdcff),
  }),
  4: Object.freeze({
    name: 'ALIEN CITY', warp: [c(0xffc21f)], sky: 'city.webp', row: 0.53, pan: 0.5, haze: c(0x3a2f22), below: c(0x070f14), glow: true, star: 0, thin: 0, streak: 0,
    road: [c(0x33363d), c(0x2a2d33), c(0x4d5058), c(0x141519)], seam: c(0xffb84a), mid: c(0xffe6b8), rail: c(0x3d3a38), railGlow: c(0xffb443),
    ink: c(0x07080c), panel: 0.72, drain: [1, 0.95, 0.75], key: [1.0, 0.97, 0.9], keyI: 2.5, amb: 0xc4cbe0, ambI: 1.3, rim: [0.25, 0.95, 1.0], rimK: 0.85, shadow: 0.55, bolt: c(0x4fdcff),
  }),
  // (a deep teal, wet: nothing in it is as bright as the gates or the gray steel)
  5: Object.freeze({
    name: 'STORM WORLD', warp: [c(0x19c9b4)], sky: 'storm.webp', row: 0.525, pan: 0.5, haze: c(0x1f5a5e), below: c(0x04161b), glow: true, star: 0, thin: 0.25, streak: 0, fall: 2,
    road: [c(0x15393f), c(0x102d33), c(0x2c5a60), c(0x06161a)], seam: c(0xe6f2ee), mid: c(0xf4fffb), rail: c(0x274b50), railGlow: c(0xe6f2ee),
    ink: c(0x040d10), panel: 0.74, drain: [1, 0.95, 0.75], key: [0.95, 1.0, 1.0], keyI: 2.55, amb: 0xb4d6dc, ambI: 1.3, rim: [0.25, 0.95, 1.0], rimK: 0.95, shadow: 0.6, bolt: c(0x4fdcff),
  }),
  6: Object.freeze({
    name: 'BLACK HOLE', warp: [c(0xffffff), c(0xffa21f)], sky: 'blackhole.webp', row: 0.53, pan: 0.5, haze: c(0x2a1a0e), below: c(0x020203), glow: true, star: 1, thin: 0.6, streak: 0,
    road: [c(0x15161b), c(0x101116), c(0x2b2c33), c(0x040406)], seam: c(0xcdb58a), mid: c(0xfff2d8), rail: c(0x141418), railGlow: c(0xffeccb),
    ink: c(0x050508), panel: 0.74, drain: [1, 0.95, 0.75], key: [1.0, 0.98, 0.94], keyI: 2.6, amb: 0xc8cfe8, ambI: 1.35, rim: [0.25, 0.95, 1.0], rimK: 1, shadow: 0.7, bolt: c(0x4fdcff),
  }),
  7: Object.freeze({
    name: 'WARP TUNNEL', warp: [c(0x18e4ff)], sky: 'warp.webp', row: 0.52, pan: 0.5, haze: c(0x4a4238), below: c(0x030305), glow: true, star: 0, thin: 0.35, streak: 1,
    road: [c(0x0d0f16), c(0x090a10), c(0x2a2e3a), c(0x020204)], seam: c(0xe8eef8), mid: c(0xffffff), rail: c(0x10121a), railGlow: c(0xf4f8ff),
    ink: c(0x050508), panel: 0.76, drain: [1, 0.95, 0.75], key: [1.0, 1.0, 1.0], keyI: 2.6, amb: 0xc8d4f0, ambI: 1.35, rim: [0.25, 0.95, 1.0], rimK: 1, shadow: 0.7, bolt: c(0x4fdcff),
  }),
});

/** THE CAMERA: the vertical lens, the pitch down (35–40), where the army's centre stands (a share of the screen's height from its top) */
export const CAM = Object.freeze({ fov: 55, pitch: 36, armyAt: 0.7, near: 0.5, far: 260, wide: 0.6,
  // the lane's width in view at the army (units): a lone bot … ten … the 300 bodies
  w1: 7.4, w10: 9.8, w300: 12, openW: 3.3, openPitch: 13, openAt: 0.66,
  // the zoom's ease (s) + its top speed (units of width a second); how much of the army's sideways move the camera takes
  zoomS: 0.55, zoomMax: 3.4, follow: 0.3, followS: 0.16 });
const RAD = Math.PI / 180, TANV = Math.tan(CAM.fov / 2 * RAD);
/** the width in view for an army this wide (`half` = its half width, units) */
export function widthFor(half) {
  if (half <= 0.771) { const k = Math.max(0, (half - 0.21) / 0.561); return CAM.w1 + (CAM.w10 - CAM.w1) * k; }
  const k = Math.min(1, (half - 0.771) / (3.444 - 0.771));
  return CAM.w10 + (CAM.w300 - CAM.w10) * k * (1.35 - 0.35 * k);
}
/** THE HORIZON: the causeway bends away over a crest, so a camera looking 36° down still sees the sky over its end: this share of the
 *  screen's height is sky. bendFor → the bend (drop = f² × bend) that puts the crest there, for a camera `h` up and `b` behind */
export const SKY_SHARE = 0.255;
export function bendFor(h, b, pitch = CAM.pitch) {
  const up = Math.atan((1 - 2 * SKY_SHARE) * TANV), th = Math.max(0.06, pitch * RAD - up), T = Math.tan(th);
  // the crest: f = T × R and f² / 2R + f b / R = h → R = 2 (h − T b) / T²
  const R = 2 * Math.max(0.5, h - T * b) / (T * T);
  return { bend: 1 / (2 * R), crest: T * R };
}
/** the rig for a width in view + the screen's shape: { h, b } — the camera's height + its distance behind the army */
export function rigFor(width, aspect, pitch = CAM.pitch, at = CAM.armyAt) {
  const a = Math.min(aspect, CAM.wide), depth = width / 2 / (TANV * a), ndc = 2 * at - 1, al = Math.atan(ndc * TANV), ray = depth / Math.cos(al), th = pitch * RAD + al;
  return { h: ray * Math.sin(th), b: ray * Math.cos(th) };
}
/** a critically damped follow (value, speed in `S` at `i`): `t` s to settle, never faster than `max` */
export function ease(S, i, to, t, dt, max = Infinity) {
  const w = 2 / t, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), cap = max * t;
  let d = S[i] - to; d = d > cap ? cap : d < -cap ? -cap : d;
  const aim = S[i] - d, k = (S[i + 1] + w * d) * dt;
  S[i + 1] = (S[i + 1] - w * k) * e;
  S[i] = aim + (d + k) * e;
  return S[i];
}
/** HIS LASERS (P4C, ray.js): half a beam's width at the claw's tip · at the core (px on a page 390 wide) · where it ends (a share of the page: just behind the round crowd, also where nobody stands) · half its white core: at most a third of the beam, never over 40 px in all · the thread it goes out as (s) */
export const RAY = Object.freeze({ tip: 7, core: 13, end: 0.818, white: 20, thread: 0.2 });
const RA = [0, 0], RB = [0, 0];
/** WHERE THEY STAND (px) — `spot(x, y, f, out)` = the lens; `from` = [x, y] of the tip or the core, `k` = the page's own scale → how many; each `out[i]` = [x0, y0, half0, xA, yA, halfA]: its middle + half its width at the tip
 *  and in the army's own row, where it is exactly as wide as the rules' (a claw = one beam over its lane · the MEGA LASER = two, left + right of the gap) */
export function raysOf(kind, lx, from, k, spot, out) {
  let n = 0; const put = (l, r, h, dx) => { const a = out[n] || (out[n] = [0, 0, 0, 0, 0, 0]); spot(l, 0, 0, RA); spot(r, 0, 0, RB); a[0] = from[0] + dx; a[1] = from[1]; a[2] = h; a[3] = (RA[0] + RB[0]) / 2; a[4] = RA[1]; a[5] = (RB[0] - RA[0]) / 2; n++; }, x = lx / FP, lane = LANE_HALF / FP, gap = BS.gap / FP;
  if (kind === 1) put(x - BS.lane / FP, x + BS.lane / FP, RAY.tip * k, 0);
  else { const h = RAY.core * k; if (x - gap > 0.05 - lane) put(-lane, x - gap, h / 2, -h / 2); if (x + gap < lane - 0.05) put(x + gap, lane, h / 2, h / 2); }
  return n;
}
