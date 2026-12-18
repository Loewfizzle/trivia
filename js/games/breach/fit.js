// BREACH — THE LAB's FIT (P1 — docs/breach.md "THE LAB"): PURE (no DOM) — where the master sits in a window, and which key a point is on.
// tests/breach-lab.test.mjs holds it at 375 × 667, 390 × 844, 402 × 874, 430 × 932 and 1440 × 900.

/** the master placed in a vw × vh window: `k` css px a master px, `left` / `top` of its corner. The machine's box (F.box, world units)
 *  is shown WHOLE: it fills the width of an upright phone, or the height of a short screen; the view never leaves the master while
 *  the master is tall enough to fill the window. */
export function fitOf(vw, vh, F) {
  const u = Math.min(vw / F.box.w, vh / F.box.h);          // css px a world unit
  const k = u / F.pxu, room = F.h / F.pxu / 2 - vh / (2 * u);
  const cy = room > 0 ? Math.max(-room, Math.min(room, F.box.cy)) : 0;
  return { k, w: F.w * k, h: F.h * k, left: (vw - F.w * k) / 2, top: vh / 2 - (F.h / 2 - cy * F.pxu) * k };
}

/** the key under a window point (-1 = none): the keys' own rectangles, in the master's pixels */
export function keyAt(x, y, fit, F) {
  const mx = (x - fit.left) / fit.k, my = (y - fit.top) / fit.k;
  for (let i = 0; i < F.keys.length; i++) { const b = F.keys[i]; if (mx >= b.x && mx < b.x + b.w && my >= b.y && my < b.y + b.h) return i; }
  return -1;
}
