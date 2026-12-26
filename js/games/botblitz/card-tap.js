// BOT BLITZ — THE TAP ON PLAY NOW (P4E). The card stands on the screen's lower edge: when THE BOARD's rows land in it, it grows upward and PLAY NOW jumps by up to three rows. On a slow line that
// is just when a friend taps for the first time: the finger lands where the button stood a moment ago, and nothing happens. So for half a second after a jump such a tap still counts as PLAY NOW.
// Only on BOT BLITZ's own card (index.js#ahead); nothing on it looks different.
/** the button's old place counts for … ms after a jump · a finger may travel … px · the tap's own late click is taken away for … ms */
export const JUMP_MS = 500, SLOP = 12, LATE_MS = 800;
/** PURE: does a finger at (x, y) hit the button where it stood ≤ JUMP_MS ago? r = its place now, tall = [[when it changed, how tall the card was before], …], h = how tall it is now */
export function stood(x, y, r, tall, h, now) {
  if (x < r.left || x > r.right || (y >= r.top && y <= r.bottom)) return false;
  return tall.some(([t, was]) => now - t <= JUMP_MS && was < h && y >= r.top + h - was && y <= r.bottom + h - was);
}
const seen = new WeakSet();
export function keepTap(card) {
  const b = card && card.querySelector('.nd-card-solo'), box = card && card.closest('.sh-panel'); if (!b || !box || seen.has(card) || typeof ResizeObserver !== 'function') return;
  seen.add(card); let h = 0, tall = [], hit = null, late = 0;
  const ro = new ResizeObserver(() => { const n = box.offsetHeight, t = performance.now(); if (h && n !== h) tall = [...tall.filter(x => t - x[0] <= JUMP_MS), [t, h]]; h = n; if (!card.isConnected) off(); });
  const down = e => { hit = null; if (!card.isConnected) { off(); return; } if (!tall.length || b.disabled || !box.contains(e.target)) return; if (stood(e.clientX, e.clientY, b.getBoundingClientRect(), tall, h, performance.now())) hit = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
  const up = e => { const p = hit; hit = null; if (!p || p.id !== e.pointerId || Math.hypot(e.clientX - p.x, e.clientY - p.y) > SLOP || !card.isConnected) return; b.click(); late = performance.now() + LATE_MS; };
  const click = e => { if (e.isTrusted && performance.now() < late) { late = 0; e.preventDefault(); e.stopPropagation(); } };
  const on = [['pointerdown', down], ['pointerup', up], ['click', click]], off = () => { ro.disconnect(); setTimeout(() => on.forEach(([n, f]) => removeEventListener(n, f, true)), LATE_MS); };
  on.forEach(([n, f]) => addEventListener(n, f, true)); ro.observe(box);
}
