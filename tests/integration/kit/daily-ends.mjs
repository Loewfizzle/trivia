// THIS WEEK (the owner, Nov 29) — EVERY DAILY's END SCREEN ends with the same two buttons: SHARE, then BACK TO THE DAILIES (the bright one).
// endsOf(page, root) → what the end screen's foot holds (its last two buttons, their places, the taps' heights, nothing past the screen). Each game's E2E asks it.
// TWO END SCREENS (the owner, Dec 24): on COAST CLEAR + THE PASSWORD the two are parts of the painted machine ([data-end] — js/daily/end-keys.js): endsMachine().
export const endsOf = (page, root) => page.evaluate(sel => {
  const el = document.querySelector(sel);
  if (!el) return null;
  // (a machine's part: every line of its label inside its own box — a key's halo reaches past the key, unlit too, so scrollWidth says nothing there)
  const inBox = (b, r) => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n = 0; for (let t = w.nextNode(); t; t = w.nextNode()) { const g = document.createRange(); g.selectNodeContents(t); for (const q of g.getClientRects()) if (q.width > 1) { n++; if (q.left < r.left || q.right > r.right || q.top < r.top - 0.5 || q.bottom > r.bottom + 0.5) return false; } } return n > 0; };
  const btns = [...el.querySelectorAll('.btn, [data-end]')].filter(b => b.offsetParent !== null || b.getClientRects().length).map(b => { const r = b.getBoundingClientRect(); return { t: (b.getAttribute('aria-label') || b.innerText).trim(), l: Math.round(r.left), r: Math.round(r.right), y: Math.round(r.top), b: Math.round(r.bottom), h: Math.round(r.height), main: b.classList.contains('btn-primary') || b.dataset.end === 'back', cut: b.dataset.end ? !inBox(b, r) : b.scrollWidth > b.clientWidth + 1, rad: parseFloat(getComputedStyle(b).borderTopLeftRadius), tube: b.classList.contains('btn'), part: b.matches('.cc-mode-b') ? 'glass' : b.matches('.pw-key') ? 'key' : '' }; });
  const [s, k] = btns.slice(-2), sc = el.closest('.dy-overlay') || document.documentElement;
  return { s, k, w: innerWidth, hgt: innerHeight, over: Math.round(sc.scrollWidth - sc.clientWidth), armed: 'armed' in el.dataset };
}, root);
const pair = (e, main) => !!(e && e.s && e.k && /^SHARE$/i.test(e.s.t) && /^BACK TO THE DAILIES$/i.test(e.k.t) && !e.s.main && e.k.main === main
  && e.s.h >= 44 && e.k.h >= 44 && e.s.l >= 0 && e.k.l >= 0 && e.s.r <= e.w && e.k.r <= e.w && e.k.b <= e.hgt && !e.s.cut && !e.k.cut && e.k.rad <= 14 && e.over <= 0);
const stacked = e => Math.abs(e.s.l - e.k.l) <= 1 && Math.abs(e.s.r - e.k.r) <= 1 && e.s.b <= e.k.y;
/** the verdict: SHARE (secondary) then BACK TO THE DAILIES, the same width + left, ≥ 44 pt, on screen, no pill */
export const endsOk = (e, { main = true } = {}) => pair(e, main) && stacked(e);
/** a painted machine's: 'glass' = COAST CLEAR's two wells (SHARE left, BACK right, one height), 'key' = THE PASSWORD's two wide keys (stacked, ≥ 54 pt) — never a tube */
export const endsMachine = (e, part) => pair(e, true) && !e.s.tube && !e.k.tube && e.s.part === part && e.k.part === part
  && (part === 'glass' ? e.s.r <= e.k.l + 1 && Math.abs(e.s.y - e.k.y) <= 3 && Math.abs(e.s.h - e.k.h) <= 3 : stacked(e) && e.s.h >= 54 && e.k.h >= 54);
