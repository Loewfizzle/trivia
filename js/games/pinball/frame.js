// PINBALL — THE FRAME (docs/pinball.md "THE VIEW"): what both pictures share, the gray table (gray.js, ?look=gray) and the real one (view.js): the camera, where a place of the table lies on the screen,
// where a held ball is seen, the words on the floor. PURE, no three.js.
import { FINE } from './num.js';
import { TABLE, GIVE, FREED, BUNKER } from './tuning.js';
import { POCKET, HOLE, LEFT, RIGHT, RAILS, RAIL_LINES, rampHigh } from './table.js';
import { EV, IN_BEAM, IN_HOLE, IN_SUPER, IN_SHIP } from './engine.js';

/** THE CAMERA (the owner's numbers): `down` degrees below level, `fov` up and down on a screen FULL points high, `back` mm in front of the near edge, `up` mm over the floor */
export const CAMERA = Object.freeze({ down: 53, fov: 18.2, back: 1512, up: 2719, wide: 390, full: 844, top: 95, bottom: 789 });
/** a ball's streak: from this speed (m/s), full at that one, never stronger than `most` */
export const STREAK = Object.freeze({ from: 1, full: 2.4, most: 0.42 });
const W = TABLE.w, H = TABLE.h, DEG = Math.PI / 180, mm = v => v / 1000;

/** PURE: how the picture lies on a screen w × h (points), `notch` of them taken at the top → { s: its size (1 = 390 wide), x, y: where the 390 × 844 picture's corner is, top: the numbers' line } */
export function layout(w, h, notch = 0) {
  const tall = h >= 760, up = tall ? Math.max(CAMERA.top, notch + 44) : 50 + notch, low = tall ? CAMERA.full - CAMERA.bottom : 34, s = Math.min(w / CAMERA.wide, (h - up - low) / (CAMERA.bottom - CAMERA.top));
  const room = h - up - low - s * (CAMERA.bottom - CAMERA.top); return { s, x: (w - CAMERA.wide * s) / 2, y: up + room / 2 - CAMERA.top * s, hud: tall ? Math.max(46, notch + 2) : 4 + notch };
}
/** PURE: a place on the table (mm, mm up) → points on the screen */
export function spotOf(L, x, y, up = 0) {
  const a = CAMERA.down * DEG, dy = CAMERA.up - up, dz = CAMERA.back + H - y, far = dz * Math.cos(a) + dy * Math.sin(a), low = dy * Math.cos(a) - dz * Math.sin(a), f = CAMERA.full / 2 / Math.tan(CAMERA.fov * DEG / 2);
  return [L.x + L.s * (CAMERA.wide / 2 + f * (x - W / 2) / far), L.y + L.s * (CAMERA.full / 2 + f * low / far), L.s * f / far];
}

/** PURE: where a ball that is held is seen → [x, y (mm on the table), how high its bottom is] or null (it is inside the ship). The beam carries it up, the ship lowers it where it comes out */
export const UNDER = [64 * 4.57, 29 * 11.2, 66];
export function heldAt(b) {
  const at = p => [p[0] / 1000, p[1] / 1000], t = b.ht / 480, go = (a, c, k) => { k = Math.max(0, Math.min(1, k)); k = k * k * (3 - 2 * k); return [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, (a[2] || 0) + ((c[2] || 0) - (a[2] || 0)) * k]; }, here = [b.x / FINE / 1000, b.y / FINE / 1000, 0], out = [...at(POCKET.out), 0];
  if (b.hk === IN_BEAM) { const u = GIVE.lift - t; return u < 0.75 ? go(here, UNDER, u / 0.75) : t > 0.3 ? null : go(UNDER, out, 1 - t / 0.3); }
  if (b.hk === IN_SHIP) return t > 0.3 ? null : go(UNDER, out, 1 - t / 0.3);
  if (b.hk === IN_SUPER) { const u = FREED.fly + FREED.land - t, up = [out[0], out[1] - 30, 46]; return t > 0.35 ? go(here, up, u / 0.4) : go(up, out, 1 - t / 0.35); }
  if (b.hk === IN_HOLE) { const u = BUNKER.hold - t, low = [...at(HOLE.mid), -15]; return t > 0.12 ? go(here, low, u / 0.14) : go(low, [...at(HOLE.out), 0], 1 - t / 0.12); }
  return here;
}
/** THE WORDS that lie on the floor for a moment: one or two lines, and how much each matters (a smaller one never covers a bigger one) */
export const WORDS = Object.freeze({ saved: ['BALL SAVED', 1], cut2: ['CLAMP CUT|2 TO GO', 2], cut1: ['CLAMP CUT|1 TO GO', 2], cut0: ['CLAMP CUT|SHOOT THE BEAM', 3], crack: ['CLAMP CRACKED|HIT IT AGAIN', 2], multi: ['MULTIBALL', 4], jackpot: ['JACKPOT', 4], super: ['SUPER|JACKPOT', 5], free: ['HE’S FREE', 5], lock: ['LOCKED AGAIN|HIT THE ARROW', 3], ship: ['NEXT SHIP|2 HITS A CLAMP', 3] });
/** which of them an event says, or '' */
export const wordOf = ([w, a, b, c]) => (w === EV.CLAMP ? (b ? `cut${c}` : 'crack') : w === EV.MULTI ? 'multi' : w === EV.JACKPOT ? 'jackpot' : w === EV.SUPER ? 'super' : w === EV.FREE ? 'free' : w === EV.LOCK ? 'lock' : w === EV.LAND ? 'ship' : w === EV.SAVED ? 'saved' : '');
/** how high the bottom of a ball is (mm) */
export function highOf(b) { if (b.lay === RAILS) { const P = RAIL_LINES[b.side]; let i = 0; const s = b.s / 480; while (i < P.length - 2 && P[i + 1][3] <= s) i++; const k = (s - P[i][3]) / (P[i + 1][3] - P[i][3]); return mm(P[i][2] + (P[i + 1][2] - P[i][2]) * Math.max(0, Math.min(1, k))); } return b.lay === LEFT || b.lay === RIGHT ? mm(rampHigh(b.y / FINE)) : 0; }
