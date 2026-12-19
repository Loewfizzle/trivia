// BREACH — THE LAB's FIT (P1 — docs/breach.md "THE LAB"): PURE (no DOM) — where the master sits in a window, and which key a point is on.
// tests/breach-lab.test.mjs holds it at 375 × 667, 390 × 844, 402 × 874, 430 × 932 and 1440 × 900 — and (P3c, THE FRAMING) in Safari
// WITH ITS BARS (375 × 548 · 390 × 650 · 402 × 690 · 430 × 746) and in the home-screen app (the status bar's inset over the page).

/** the master placed in a vw × vh window: `k` css px a master px, `left` / `top` of its corner. The machine's box (F.box, world units —
 *  P3c: from the master's TOP, so THE CARVED EYE over the terminal is always whole, with a little air above it, down to the machine's
 *  foot) is shown WHOLE inside the VISIBLE band — the window less `inset` (env(safe-area-inset-top / -bottom): the home-screen app's
 *  status bar + home bar lie over the page): it fills the width of an upright phone, or the height of a short screen (Safari's bars: the
 *  machine a little smaller rather than the eye cut). Second, where it can, the master covers the WHOLE window (no black band). */
export function fitOf(vw, vh, F, inset) {
  const it = Math.max(0, (inset && inset.top) || 0), ib = Math.max(0, (inset && inset.bottom) || 0), H = Math.max(1, vh - it - ib);
  const u = Math.min(vw / F.box.w, H / F.box.h);          // css px a world unit
  const k = u / F.pxu, half = F.h / F.pxu / 2, ym = it + H / 2;
  // c = the world height at the visible band's middle. A: the box whole inside the band (it always fits: u ≤ H / box.h) · B: the master
  // over the whole window, 0 … vh (where it can not, B is left out: a tall desktop window fades the master into the dark)
  const aLo = F.box.cy + F.box.h / 2 - H / (2 * u), aHi = F.box.cy - F.box.h / 2 + H / (2 * u);
  const bLo = -half + (vh - ym) / u, bHi = half - ym / u;
  let c = F.box.cy;
  if (bLo <= bHi) c = Math.max(bLo, Math.min(bHi, c));
  c = Math.max(aLo, Math.min(aHi, c));
  return { k, w: F.w * k, h: F.h * k, left: (vw - F.w * k) / 2, top: ym - (half - c) * u };
}

/** the key under a window point (-1 = none): the keys' own rectangles, in the master's pixels */
export function keyAt(x, y, fit, F) {
  const mx = (x - fit.left) / fit.k, my = (y - fit.top) / fit.k;
  for (let i = 0; i < F.keys.length; i++) { const b = F.keys[i]; if (mx >= b.x && mx < b.x + b.w && my >= b.y && my < b.y + b.h) return i; }
  return -1;
}

/** THE DAILY BUTTONS' HOOK (P3c — for P4; the owner: NO BUTTON BAND — the buttons appear ONLY on THE LOCKED SCREEN, laid OVER the dark
 *  area below the keys; during play nothing is reserved): the window's band from the keys' collars' lower edge (+ `gap`) to the visible
 *  bottom (less the home bar's inset), in css px. Where it is shorter than a button, P4's buttons lie over the machine's dark foot too
 *  (the keys are dead on THE LOCKED SCREEN). */
export function underKeys(fit, F, vh, inset, gap = 6) {
  const ib = Math.max(0, (inset && inset.bottom) || 0), keys = Math.max(...F.keys.map(b => b.y + b.h));
  const top = fit.top + keys * fit.k + gap, bottom = vh - ib;
  return { top, bottom, h: Math.max(0, bottom - top) };
}
