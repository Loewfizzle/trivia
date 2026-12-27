// GLOW WORDS ANY TIME — THE DARK CARD over the machine's face (docs/glow.md "ANY TIME"): the end of a run alone and the standings between two rounds. The daily's own card
// (css/glow.css .gl-end), placed as there: the title plate still shows above it; only a list inside it may scroll. Read once as it is placed, never in play.
import { h } from '../../ui/dom.js';
import { segSheet, drawSeg } from '../coastclear/glyphs.js';
import { lookNow } from './table.js';

export function glassCard(table, host, { cls = '', kids = [], list = null, label = '' } = {}) {
  const inn = h('div.gl-end-in.ga-in', ...kids), el = h(`div.gl-end.ga-end${cls}`, { role: 'group', 'aria-label': label }, inn);
  let gone = false, t = 0; table.zone.replaceChildren(); host.append(el);
  function fit() {
    const F = table.fit(), X = table.machine.boxes(), lcd = X.lcd, st = X.strip; if (gone || !F || !lcd || !st) return; const b = F.board;
    const left = Math.min(lcd.x, b.x), right = Math.max(X.score.x + X.score.w, b.x + b.w), top0 = lcd.y - 6, room = st.y + st.h + 4 - top0, minTop = Math.max(F.safeT + 54, X.plate ? X.plate.y + X.plate.h + 12 : 0), maxBot = F.H - F.safeB - 8;
    Object.assign(inn.style, { left: `${left.toFixed(1)}px`, width: `${(right - left).toFixed(1)}px`, top: `${top0.toFixed(1)}px`, height: 'auto' });
    const want = Math.max(inn.offsetHeight, room), hh = Math.min(maxBot - minTop, want), top = Math.max(minTop, Math.min(top0 + (room - hh) / 2, maxBot - hh));
    Object.assign(inn.style, { top: `${top.toFixed(1)}px`, height: `${hh.toFixed(1)}px` });
    if (list) list.classList.toggle('is-scroll', list.scrollHeight > list.clientHeight + 1);
    el.classList.add('is-placed');
  }
  fit(); requestAnimationFrame(fit);
  t = setTimeout(() => { if (!gone) el.classList.add('is-shown'); }, 300);   // (after its fade-in: the run's own digits under it go)
  return { el, inn, fit, off() { gone = true; clearTimeout(t); el.remove(); } };
}

/** the points in the score window's own red digits */
export function drawPoints(big, seg, p) {
  big.setAttribute('aria-label', `${p} ${p === 1 ? 'POINT' : 'POINTS'}`); big.dataset.p = String(p);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!seg.isConnected) return; const r = seg.getBoundingClientRect(), dpr = Math.min(3, globalThis.devicePixelRatio || 1); if (!r.height) return;
    seg.width = Math.max(1, Math.round(r.width * dpr)); seg.height = Math.max(1, Math.round(r.height * dpr));
    drawSeg(seg, segSheet({ ink: '#ff3b2f', ghost: lookNow() === 'day' ? 0.075 : 0.085, glow: 0.55, h: r.height * 0.78, dpr }), String(Math.max(0, Math.min(999, p))).padStart(3, ' '));
  }));
}
