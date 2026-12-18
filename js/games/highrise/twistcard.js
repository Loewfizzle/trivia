// HIGH RISE — FUN PASS A — THE START MESSAGE (the owner, Dec 17: docs/games/plan.md "HIGH RISE — FUN PASS A"; docs/highrise.md "FUN PASS A —
// THE START MESSAGE"): a twisted game's card at the TOP of the screen, before the first slab — "DAILY TWIST" (the daily) / "TWIST MODE" (a match) ·
// the twist's NAME big · one line saying what it does · its PICTURE (drawn from the real game's slab: its glass, its neon edge, its colours — a gold
// slab, a wide slab over a plain one, a dark tower with only its top lit) · the small print. Built ONCE a stage, shown + hidden by a class (opacity +
// transform only — never a frame's work); its words are the module's, one place (the ticket, the end card + the share name the twist from here too).
import { h, HTML } from '../../ui/dom.js';
import { TWIST_WORDS, twistName } from './logic.js';
export { TWIST_WORDS, twistName };   // (the words live in logic.js — PURE: the server's ticket line + the share read them there too)
export const TWIST_KIND = Object.freeze({ daily: 'DAILY TWIST', match: 'TWIST MODE' });
export const FAIR_LINE = '* For fairness, twist runs don’t count on the TALLEST TOWER board.';
/** how long the card stays (ms) when nothing ends it sooner (a match: the count's end + a moment — view.js) */
export const CARD_MS = 4200;

// ---- THE PICTURE: an isometric slab as the game draws it (smoked glass, a lit neon edge) — SVG, worked out once (no frame work)
const C30 = 0.866, S30 = 0.5;
/** a box (x, z its sides · hh its height) standing at the picture's point (cx, cy) = its top face's centre → the three faces' polygons */
function box(cx, cy, x, z, hh) {
  const P = (a, b, up) => [cx + (a - b) * C30, cy + (a + b) * S30 - up];
  const pts = (...q) => q.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const a = P(-x / 2, -z / 2, 0), b = P(x / 2, -z / 2, 0), c = P(x / 2, z / 2, 0), d = P(-x / 2, z / 2, 0);
  const c2 = P(x / 2, z / 2, -hh), d2 = P(-x / 2, z / 2, -hh), b2 = P(x / 2, -z / 2, -hh);
  return { top: pts(a, b, c, d), left: pts(d, c, c2, d2), right: pts(c, b, b2, c2) };
}
const slab = (f, cx, cy, x, z, hh, k) => {
  const q = box(cx, cy, x, z, hh);
  return `<polygon points="${q.left}" fill="${k.left}"/><polygon points="${q.right}" fill="${k.right}"/><polygon points="${q.top}" fill="${k.top}"/>`
    + `<g fill="none" stroke="${k.edge}" stroke-width="${k.w || 1.6}" stroke-linejoin="round"${f ? ` filter="url(#${f})"` : ''}><polygon points="${q.top}"/><polyline points="${q.left.split(' ').slice(0, 4).join(' ')}"/><polyline points="${q.right}"/></g>`;
};
const GLASS = Object.freeze({ top: '#3a1844', left: '#22102e', right: '#170a22', edge: '#ff6fe0' });
const GLASS2 = Object.freeze({ top: '#123a4c', left: '#0b2433', right: '#071925', edge: '#5fe1ff' });
const DARK = Object.freeze({ top: '#140f1e', left: '#0d0915', right: '#09070f', edge: '#3a3150', w: 1 });
const GOLD = Object.freeze({ top: 'url(#tgG)', left: '#8a5a07', right: '#5e3c04', edge: '#ffe9a6', w: 1.8 });
const DEFS = '<defs><linearGradient id="tgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c2"/><stop offset="0.45" stop-color="#ffc83c"/><stop offset="1" stop-color="#b8780a"/></linearGradient>'
  + '<filter id="tgF" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
/** the twist's picture (an SVG string) — 96 × 72 */
export function twistPicture(t) {
  let g = '';
  if (t === 'gold') {
    g = slab('', 48, 54, 30, 30, 9, GLASS) + slab('', 48, 45, 30, 30, 9, GLASS2) + slab('tgF', 48, 33, 30, 30, 9, GOLD)
      + '<g fill="#fff6d8"><path d="M76 14l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path d="M20 22l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/></g>';
  } else if (t === 'wide') {
    g = slab('', 48, 56, 30, 30, 9, GLASS) + slab('tgF', 48, 41, 44, 44, 9, GLASS2)
      + '<g stroke="#bff3ff" stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M6 20h16M6 20l4-3.5M6 20l4 3.5M90 20h-16M90 20l-4-3.5M90 20l-4 3.5"/></g>';
  } else if (t === 'night') {
    g = slab('', 48, 64, 30, 30, 8, DARK) + slab('', 48, 56, 30, 30, 8, DARK) + slab('', 48, 48, 30, 30, 8, DARK) + slab('tgF', 48, 34, 30, 30, 8, GLASS)
      + '<g fill="#cfc6ff"><circle cx="14" cy="12" r="1.1"/><circle cx="82" cy="9" r="0.9"/><circle cx="72" cy="22" r="0.7"/><circle cx="24" cy="26" r="0.7"/></g>';
  }
  return `<svg viewBox="0 0 96 72" width="96" height="72" aria-hidden="true" focusable="false">${DEFS}${g}</svg>`;
}

/** the card: → { el, show(kind, twist), hide(), on() } — one a stage; `show` sets its words + picture (a twist's first show draws its picture once).
 *  `host` (the stage) carries `is-twist` while it is up: the HUD's floor number steps aside under it (nothing to read there before the first slab) */
export function createTwistCard(host = null) {
  const kindT = document.createTextNode(''), nameT = document.createTextNode(''), lineT = document.createTextNode('');
  const pic = h('div.hi-tw-pic', { 'aria-hidden': 'true' });
  const el = h('div.hi-twist', { role: 'status', 'aria-live': 'polite', hidden: true },
    h('div.hi-tw-in',
      h('div.hi-tw-kind', kindT),
      h('div.hi-tw-row', pic, h('div.hi-tw-txt', h('div.hi-tw-name', nameT), h('div.hi-tw-line', lineT))),
      h('div.hi-tw-fair', FAIR_LINE)));
  let drawn = '', on = false, timer = 0;
  return {
    el,
    show(kind, t, ms = CARD_MS) {
      if (!TWIST_WORDS[t]) return false;
      kindT.data = TWIST_KIND[kind] || TWIST_KIND.match; nameT.data = TWIST_WORDS[t].name; lineT.data = TWIST_WORDS[t].line;
      if (drawn !== t) { drawn = t; pic.replaceChildren(h('span.hi-tw-svg', { [HTML]: twistPicture(t) })); }
      el.dataset.twist = t; el.hidden = false; on = true; const H = host || el.parentElement; if (H) H.classList.add('is-twist');
      requestAnimationFrame(() => { if (on) el.classList.add('is-on'); });
      clearTimeout(timer); timer = setTimeout(() => this.hide(), Math.max(1200, ms));
      return true;
    },
    hide() { clearTimeout(timer); timer = 0; if (!on) return; on = false; el.classList.remove('is-on'); const H = host || el.parentElement; if (H) H.classList.remove('is-twist'); setTimeout(() => { if (!on) el.hidden = true; }, 420); },
    on: () => on,
  };
}
