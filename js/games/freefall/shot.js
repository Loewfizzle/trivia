// FREEFALL — THE RUN's FRAME (F4B — docs/freefall.md "THE … shot.js#1

let held = null;
/** keep this run's frame — { key, canvas (THE BOX's size: the picture round the ball), cause, made, floor, blazes, look } — the one before
 *  it is let go (its pixels freed) */
export function keepShot(s) { if (held && held.canvas && held.canvas !== (s && s.canvas)) { held.canvas.width = 0; held.canvas.height = 0; } held = s && s.canvas ? s : null; }
/** the frame of the run `key` names on this phone (the cartridge: its match id · the test page + a solo run: its seed) — null = none
 *  (a refresh on the podium, another phone) */
export const shotFor = key => (held && key && held.key === key ? held : null);
/** the last frame taken on this phone, whatever its run (the checks) */
export const lastShot = () => held;
/** THE BOX: the frame is taken at the share card's own hero box (share.js#FF_CARD.box — 984 × 792 of its 1080 × 1350): the phone's column
 *  wide, the ball in its middle across */
export const SHOT_BOX = Object.freeze({ w: 984, h: 792 });
// ms after the end to take … shot.js#7
// (F4B — the screen review: at 90 ms the slice was still … shot.js#2
export const SHOT_AT = Object.freeze({ red: 200, dark: 240, cap: 60, made: 600 }); // shot#3
// F5A — THE HERO FRAME TELLS … shot.js#8
export const SHOT_BEFORE = Object.freeze({ red: 9, dark: 9, cap: 0, made: 0 });
export const SHOT_ZOOM = Object.freeze({ red: 1.32, dark: 1.28, cap: 1.28, made: 0.5 }); // shot#4
export const SHOT_BLOOM = Object.freeze({ red: 0.75, dark: 0.75, cap: 0.75, made: 0.16 });   // (F5B: THE BOTTOM 0.3 → 0.12 — still a hazy white blur at 360 px)
export const SHOT_GLOW = 1.15; // shot#5
const own = (T, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(T, k);   // (the table's own rows only: never 'constructor')
export const shotMs = cause => (own(SHOT_AT, cause) ? SHOT_AT[cause] : SHOT_AT.cap);
// where the ball stands DOWN the … shot.js#9
export const BALL_AT = Object.freeze({ red: 0.42, dark: 0.4, cap: 0.4, made: 0.42 });
export const ballAt = cause => (own(BALL_AT, cause) ? BALL_AT[cause] : BALL_AT.cap);
/** the staged frame's numbers for a cause → { before, zoom, bloom, glow, alive } (an unknown cause: the bell's) */
export const stagingOf = cause => { const k = own(SHOT_ZOOM, cause) ? cause : 'cap'; return { before: SHOT_BEFORE[k], zoom: SHOT_ZOOM[k], bloom: SHOT_BLOOM[k], glow: k === 'red' ? SHOT_GLOW : 0, alive: k !== 'made', party: k === 'made' }; }; // shot#6
// PURE: the part of a `sw` … shot.js#10
export function shotCrop(sw, sh, bx = 0.5, by = 0.34, at = BALL_AT.cap, col = 0.47, box = SHOT_BOX) {
  let w = Math.min(sw, sh * col), h = w * box.h / box.w;
  if (h > sh) { h = sh; w = h * box.w / box.h; }
  return { x: Math.max(0, Math.min(sw - w, bx * sw - w / 2)), y: Math.max(0, Math.min(sh - h, by * sh - h * at)), w, h };
}
