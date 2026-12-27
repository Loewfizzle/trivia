// BORDERLINE — THE END's PAGE (docs/borderline.md "THE END SCREEN"): the score over the globe's lower edge, the line under it, the four rows, the two lines a tapped box tells, the buttons. One page for every end there is:
// the lab's, a run's own, a finished ticket's. What it says: end-view.js (pure). The globe behind it: stage.js. No colour is written here.
import { h } from '../../ui/dom.js';
import { endKeys, tapGuard } from '../../daily/end-keys.js';
import { linesOf, boxAt } from './end-view.js';
import { createFoot } from './end-foot.js';

const ROWS = ['COUNTRIES', 'CAPITALS', 'STATES', 'STATE CAPITALS'], ONE = ['Country', 'Capital', 'State', 'State capital'];
/** the big number's sizes: a tall page's, a short one's, the least (nothing else ever shrinks) */
export const BIG = Object.freeze([112, 96, 80]);
/** how much of the page stays the globe's, over the number (pt): with less, the number is the least one */
const ROOM = 236;
/** THE BOXES FILL (solo + the daily's own end; a finished ticket's stands there at once): when the first one does, how long until the number has landed (ms) */
export const COUNT = Object.freeze({ wait: 300, ms: 1200 });

/** createEnd({ world, usa (how many of each there are), again (the lab: its one button's words), leave (solo: a second one's, the way out), onAgain, onShare, onBack, onBox(row, i) → a box is chosen, (−1): none, onCount('row', n) → a row begins to fill · ('land') → the number stands (with it: the boxes fill one after the other) }) */
export function createEnd({ world, usa, again = '', leave = '', onAgain, onShare, onBack, onBox, onCount = null }) {
  const sum = h('b.bl-sum', '0'), of = h('span'), score = h('p.bl-score', sum, of), pts = h('p.bl-pts'), one = h('b'), two = h('span'), hint = h('p.bl-hint'), told = h('div.bl-told', { role: 'status', 'aria-live': 'polite' }, h('p.bl-told-w', one, two), hint);
  const boxes = [], rows = h('div.bl-rows', [world, world, usa, usa].map((n, row) => (n ? h('div.bl-row', h('span', ROWS[row]), h('b', Array.from({ length: n }, (_, i) => { const b = h('button.bl-box', { type: 'button', onclick: e => { e.stopPropagation(); choose(boxes.findIndex(x => x.b === b)); } }); boxes.push({ row, i, b }); return b; }))) : null)).filter(Boolean));
  const K = again ? null : endKeys('bl', { onShare, onBack, make: (a, w) => h('button', { ...a, class: `${a.class} bl-key ${w === 'share' ? 'is-share' : 'bl-start'}` }, w === 'share' ? 'SHARE' : 'BACK TO THE DAILIES') });
  const rec = K ? K.rec : h('div.bl-end-rec'), keys = K ? h('div.bl-keys', [K.share, K.back]) : createFoot({ bar: { word: again, icon: 'again', on: () => onAgain() }, link: leave ? { word: leave, icon: 'back', on: () => onBack() } : null }).el;
  const el = h(K ? 'div.bl-end' : 'div.bl-end.has-foot', onCount ? h('i.bl-end-light', { 'aria-hidden': 'true' }) : null, score, h('div.bl-end-line', pts, rec), rows, told, keys);
  const asked = f => [...rows.children].forEach((r, i) => { r.style.display = f(i) ? '' : 'none'; }); let own = boxes, E = null, cur = -1, rects = null, guard = null, L = { edge: 1, top: 1 }, C = null;
  const ring = k => boxes.forEach((x, i) => x.b.classList.toggle('is-cur', i === k));
  function choose(k) {
    if (!E || el.parentNode.dataset.mode !== 'end') return; cur = k; ring(k); el.classList.toggle('is-told', k >= 0); if (k < 0) { onBox(-1); return; }
    const { row, i } = boxes[k], l = linesOf(E, row, i); one.textContent = l[0]; two.textContent = l[1]; onBox(row, i);
  }
  /** the boxes that are due: filled if they were right, the number with them */
  function upTo(n) { while (C.n < n) { const { row, i, b } = own[C.n]; if (row !== C.row) { C.row = row; onCount('row', C.rows++); } if ((E.rows[row] || [])[i]) { b.className = 'bl-box is-right is-new'; sum.textContent = String(++C.right); } C.n++; } }
  function land() { if (!C) return false; C.rows = 9; for (; C.n < own.length; C.n++) { const { row, i, b } = own[C.n]; if ((E.rows[row] || [])[i]) b.className = 'bl-box is-right'; } C = null; sum.textContent = String(E.right); sum.style.minWidth = ''; el.classList.remove('is-counting'); el.classList.toggle('is-bright', E.right === E.of); onCount('land'); return true; }
  return {
    el, keys, rows, rec, share: K && K.share, back: K && K.back, get box() { return boxes[cur] || null; }, get at() { return L; },
    /** a round without America: its two rows are not there, nor their boxes (the last ten) */
    shape(on, fifty = false) { const f = row => on || (fifty ? row > 1 : row < 2); asked(f); own = on ? boxes : boxes.filter(x => f(x.row)); },      // (`fifty`: THE 50 STATES: only America's two)
    /** a run begins: from here on the fingers are counted (the buttons will come up under one) */
    watch() { if (guard) guard.off(); guard = tapGuard(keys); },
    /** the end shows: `E_` = end-view.js's shape · `line`: what stands under the score */
    fill(E_, line = '', count = false) {
      E = E_; C = null; el.classList.remove('is-counting', 'is-bright'); cur = -1; ring(-1); el.classList.remove('is-told'); sum.textContent = String(E.right); of.textContent = `of ${E.of}`; pts.textContent = line; score.setAttribute('aria-label', `${E.right} of ${E.of}`); hint.textContent = E.right === E.of ? 'Tap a box to see it again' : 'Tap an empty box to see what you missed';
      for (const { row, i, b } of boxes) { const v = !!(E.rows[row] || [])[i]; b.className = `bl-box ${v ? 'is-right' : 'is-miss'}`; b.setAttribute('aria-label', `${ONE[row]} ${i + 1}: ${v ? 'right' : 'missed'}`); }
      if (count && onCount) { sum.style.minWidth = `${sum.offsetWidth}px`; sum.textContent = '0'; for (const { b } of own) b.className = 'bl-box is-miss'; el.classList.add('is-counting'); C = { at: null, n: 0, row: -1, rows: 0, right: 0 }; }
    },
    /** every frame while the end is there */
    tick(t) { if (!C) return; C.at ??= t + COUNT.wait; const u = (t - C.at) / COUNT.ms; if (u >= 1) { upTo(own.length); land(); } else if (u >= 0) upTo(Math.min(own.length, Math.floor(u * own.length) + 1)); },
    /** a tap: all of it at once → was it still counting? */
    land,
    /** the page goes on: whatever was still counting is over, in silence */
    stop() { C = null; sum.style.minWidth = ''; el.classList.remove('is-counting', 'is-bright'); },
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
