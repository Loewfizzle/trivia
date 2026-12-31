// THE ALIEN RUNNER — THE THUMB (docs/alienrun.md "THE THUMB"): a swipe fires WHILE the thumb still moves, at 18 px, anywhere on the screen; after each one
// it measures again from there, so one touch can fire several. Pure story + the wiring.
export const SWIPE_PX = 18;
export const dirOf = (dx, dy) => (Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u');

/** PURE: one touch → move(x, y, ms) gives a direction or ''. A turn (or the way back) fires again after another 18 px; the SAME way only after the thumb rested a
 *  moment, so one long flick is one lane, never two. */
export const REST_MS = 140, LEASH = 20;
export function touchStory(x0, y0, t0 = 0) {
  let ax = x0, ay = y0, last = '', at = t0, lx = x0, ly = y0, ex = x0, ey = y0;   // a: measured from · l: the last place · e: the furthest of the swipe that fired
  const put = (x, y) => { ax = ex = x; ay = ey = y; };
  return {
    move(x, y, t = 0) {
      if (Math.abs(x - lx) + Math.abs(y - ly) >= 1.5) { if (t - at > REST_MS) { put(lx, ly); last = ''; } at = t; lx = x; ly = y; }
      if (last) {
        const side = last === 'l' || last === 'r', s = last === 'l' || last === 'u' ? -1 : 1, on = side ? (x - ex) * s : (y - ey) * s;
        if (on > 0) { ex = x; ey = y; }
        else if (on <= -SWIPE_PX && Math.abs(on) >= Math.abs(side ? y - ey : x - ex)) { const d = { l: 'r', r: 'l', u: 'd', d: 'u' }[last]; put(x, y); last = d; return d; }
        const dx = x - ax, dy = y - ay, far = Math.sqrt(dx * dx + dy * dy); if (far > LEASH) { ax = x - dx * LEASH / far; ay = y - dy * LEASH / far; }   // (what it measures from is towed along: a bent flick stays one swipe)
        const qx = x - ax, qy = y - ay; if (Math.max(Math.abs(qx), Math.abs(qy)) < SWIPE_PX - 4) return '';
        const d = dirOf(qx, qy); if (d === last || (side ? d === 'l' || d === 'r' : d === 'u' || d === 'd')) return '';
        put(x, y); last = d; return d;
      }
      const dx = x - ax, dy = y - ay; if (dx * dx + dy * dy < SWIPE_PX * SWIPE_PX) return '';
      const d = dirOf(dx, dy); put(x, y); last = d; return d;
    },
  };
}

/** wire the whole screen: onSwipe(dir) · onTap(event) for a touch that never swiped · live() = a run is on (then nothing else may take the touch) */
export function wireControls(el, { onSwipe, onTap = () => {}, live = () => true }) {
  const T = new Map(), no = e => { if (e.cancelable) e.preventDefault(); };
  const down = e => { if (e.pointerType === 'mouse' && e.button) return; T.set(e.pointerId, { s: touchStory(e.clientX, e.clientY, e.timeStamp), n: 0 }); };
  const one = (t, e) => { const d = t.s.move(e.clientX, e.clientY, e.timeStamp); if (d) { t.n++; onSwipe(d); } };
  const move = e => { const t = T.get(e.pointerId); if (!t) return; const list = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (list.length > 1) for (const c of list) one(t, c); else one(t, e); };
  const up = e => { const t = T.get(e.pointerId); if (!t) return; one(t, e); T.delete(e.pointerId); if (!t.n) onTap(e); };
  const off = e => T.delete(e.pointerId);
  const KEYS = { ArrowUp: 'u', ArrowLeft: 'l', ArrowRight: 'r', ArrowDown: 'd', w: 'u', a: 'l', d: 'r', s: 'd' };
  const key = e => { const d = KEYS[e.key]; if (d && live()) { e.preventDefault(); if (!e.repeat) onSwipe(d); } else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !/^(BUTTON|A)$/.test(e.target.tagName || '')) { e.preventDefault(); onTap(e); } };
  // (no scroll, no zoom, and Safari's swipe back from the edge is refused as far as it lets a page: the touch's own default at its start)
  const start = e => { if (live()) no(e); };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', off);
  el.addEventListener('touchstart', start, { passive: false }); el.addEventListener('touchmove', no, { passive: false }); el.addEventListener('contextmenu', no); document.addEventListener('gesturestart', no); window.addEventListener('keydown', key);
  return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', off); el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', no); el.removeEventListener('contextmenu', no); document.removeEventListener('gesturestart', no); window.removeEventListener('keydown', key); };
}
