// (THE BUG HUNT, Dec 21) — tests/glow-daily-run.test.mjs: every DOM / canvas / sound / network module under the REAL js/games/glow/daily-run.js
// is swapped for glow-run-stubs.mjs; the view's own logic + THE DAILY KIT's judge run as shipped.
const R = new URL('../../js/', import.meta.url).href, S = new URL('./glow-run-stubs.mjs', import.meta.url).href;
const STUB = ['ui/dom.js', 'ui/components.js', 'ui/lazy-import.js', 'games/lazy-view.js', 'firebase.js', 'profile/api.js', 'daily/today.js', 'games/glow/board.js', 'games/glow/sfx.js', 'games/glow/machine.js', 'games/glow/sign.js', 'games/coastclear/glyphs.js', 'games/glow/fit.js'].map(x => R + x);
export async function resolve(s, c, n) {
  const r = await n(s, c);
  return STUB.includes(r.url) && c.parentURL && c.parentURL.startsWith(R) ? { url: S, shortCircuit: true, format: 'module' } : r;
}
