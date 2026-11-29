// THIS WEEK (the owner, Nov 29) — EVERY DAILY's END SCREEN ends with the same two buttons, in the same place: SHARE, then BACK TO THE DAILIES under it.
// endsOf(page, root) → what the end screen's foot holds (its last two buttons, their places, the taps' heights, nothing past the screen). Each game's E2E asks it.
export const endsOf = (page, root) => page.evaluate(sel => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const btns = [...el.querySelectorAll('.btn')].filter(b => b.offsetParent !== null || b.getClientRects().length).map(b => { const r = b.getBoundingClientRect(); return { t: b.innerText.trim(), l: Math.round(r.left), r: Math.round(r.right), y: Math.round(r.top), b: Math.round(r.bottom), h: Math.round(r.height), main: b.classList.contains('btn-primary'), cut: b.scrollWidth > b.clientWidth + 1, rad: parseFloat(getComputedStyle(b).borderTopLeftRadius) }; });
  const [s, k] = btns.slice(-2), sc = el.closest('.dy-overlay') || document.documentElement;
  return { s, k, w: innerWidth, hgt: innerHeight, over: Math.round(sc.scrollWidth - sc.clientWidth) };
}, root);
/** the verdict: SHARE (secondary) then BACK TO THE DAILIES, the same width + left, ≥ 44 pt, on screen, no pill */
export const endsOk = (e, { main = true } = {}) => !!(e && e.s && e.k && /^SHARE$/i.test(e.s.t) && /^BACK TO THE DAILIES$/i.test(e.k.t) && !e.s.main && e.k.main === main && Math.abs(e.s.l - e.k.l) <= 1 && Math.abs(e.s.r - e.k.r) <= 1
  && e.s.b <= e.k.y && e.s.h >= 44 && e.k.h >= 44 && e.k.l >= 0 && e.k.r <= e.w && !e.s.cut && !e.k.cut && e.k.rad <= 14 && e.over <= 0);
