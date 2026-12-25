// BORDERLINE — THE END's PAGE (docs/borderline.md "THE END SCREEN"): the score over the globe's lower edge, the line under it, the four rows, the two lines a tapped box tells, the buttons. One page for every end there is:
// the lab's, a run's own, a finished ticket's. What it says: end-view.js (pure). The globe behind it: stage.js. No colour is written here.
import { h } from '../../ui/dom.js';
import { endKeys, tapGuard } from '../../daily/end-keys.js';
import { linesOf, boxAt } from './end-view.js';

const ROWS = ['COUNTRIES', 'CAPITALS', 'STATES', 'STATE CAPITALS'], ONE = ['Country', 'Capital', 'State', 'State capital'];
/** the big number's sizes: a tall page's, a short one's, the least (nothing else ever shrinks) */
export const BIG = Object.freeze([112, 96, 80]);
/** how much of the page stays the globe's, over the number (pt): with less, the number is the least one */
const ROOM = 236;

/** createEnd({ world, usa (how many of each there are), again (the lab: its one button's words), leave (solo: a second one's, the way out), onAgain, onShare, onBack, onBox(row, i) → a box is chosen, (−1): none }) */
export function createEnd({ world, usa, again = '', leave = '', onAgain, onShare, onBack, onBox }) {
  const sum = h('b.bl-sum', '0'), of = h('span'), score = h('p.bl-score', sum, of), pts = h('p.bl-pts'), one = h('b'), two = h('span'), hint = h('p.bl-hint'), told = h('div.bl-told', { role: 'status', 'aria-live': 'polite' }, h('p.bl-told-w', one, two), hint);
  const boxes = [], rows = h('div.bl-rows', [world, world, usa, usa].map((n, row) => (n ? h('div.bl-row', h('span', ROWS[row]), h('b', Array.from({ length: n }, (_, i) => { const b = h('button.bl-box', { type: 'button', onclick: e => { e.stopPropagation(); choose(boxes.findIndex(x => x.b === b)); } }); boxes.push({ row, i, b }); return b; }))) : null)).filter(Boolean));
  const K = again ? null : endKeys('bl', { onShare, onBack, make: (a, w) => h('button', { ...a, class: `${a.class} bl-key ${w === 'share' ? 'is-share' : 'bl-start'}` }, w === 'share' ? 'SHARE' : 'BACK TO THE DAILIES') });
  const rec = K ? K.rec : h('div.bl-end-rec'), keys = h('div.bl-keys', K ? [K.share, K.back] : h('button.bl-start.bl-key', { type: 'button', onclick: e => { e.stopPropagation(); onAgain(); } }, again), !K && leave ? h('button.bl-key.is-share', { type: 'button', onclick: e => { e.stopPropagation(); onBack(); } }, leave) : null);
  const el = h('div.bl-end', score, h('div.bl-end-line', pts, rec), rows, told, keys);
  const asked = k => [...rows.children].filter((_, i) => i > 1).forEach(r => { r.style.display = k ? '' : 'none'; }); let own = boxes, E = null, cur = -1, rects = null, guard = null, L = { edge: 1, top: 1 };
  const ring = k => boxes.forEach((x, i) => x.b.classList.toggle('is-cur', i === k));
  function choose(k) {
    if (!E || el.parentNode.dataset.mode !== 'end') return; cur = k; ring(k); el.classList.toggle('is-told', k >= 0); if (k < 0) { onBox(-1); return; }
    const { row, i } = boxes[k], l = linesOf(E, row, i); one.textContent = l[0]; two.textContent = l[1]; onBox(row, i);
  }
  return {
    el, keys, rows, rec, share: K && K.share, back: K && K.back, get box() { return boxes[cur] || null; }, get at() { return L; },
    /** a round without America: its two rows are not there, nor their boxes (the last ten) */
    shape(on) { asked(on); own = on ? boxes : boxes.filter(x => x.row < 2); },
    /** a run begins: from here on the fingers are counted (the buttons will come up under one) */
    watch() { if (guard) guard.off(); guard = tapGuard(keys); },
    /** the end shows: `E_` = end-view.js's shape · `line`: what stands under the score */
    fill(E_, line = '') {
      E = E_; cur = -1; ring(-1); el.classList.remove('is-told'); sum.textContent = String(E.right); of.textContent = `of ${E.of}`; pts.textContent = line; score.setAttribute('aria-label', `${E.right} of ${E.of}`); hint.textContent = E.right === E.of ? 'Tap a box to see it again' : 'Tap an empty box to see what you missed';
      for (const { row, i, b } of boxes) { const v = !!(E.rows[row] || [])[i]; b.className = `bl-box ${v ? 'is-right' : 'is-miss'}`; b.setAttribute('aria-label', `${ONE[row]} ${i + 1}: ${v ? 'right' : 'missed'}`); }
    },
    arm() { if (!guard) this.watch(); guard.arm(el); },
    /** the finger: on (or near) the boxes → true; it rings the one it means, and lifting chooses it */
    down(x, y) { rects = own.map(q => q.b.getBoundingClientRect()).map(r => ({ x: r.left, y: r.top, w: r.width, h: r.height })); const k = boxAt(rects, x, y); if (k < 0) { rects = null; return false; } ring(k); return true; },
    move(x, y) { if (rects) ring(boxAt(rects, x, y)); },
    up(x, y, ok) { if (!rects) return; const k = ok ? boxAt(rects, x, y) : -1; rects = null; if (k < 0) ring(cur); else choose(k); },
    clear() { if (cur >= 0) choose(-1); },
    /** the size of the page (read once, by the observer): the number as big as there is room for → { edge: where the globe's lower edge stands (behind the number's lower half), top: the number's own top } */
    fit(w, H) {
      const low = H < 740; el.classList.toggle('is-low', low); for (const px of low ? BIG.slice(1) : BIG) { sum.style.fontSize = `${px}px`; const base = el.offsetTop + sum.offsetTop + sum.offsetHeight; L = { top: Math.round(base - px * 0.74), edge: Math.round(base - px * 0.24), px }; if (L.top >= ROOM) break; }
      el.parentNode.style.setProperty('--edge', `${L.edge}px`); return L;
    },
    off() { if (guard) guard.off(); guard = null; },
  };
}
