// PINBALL — THE FINGERS (docs/pinball.md "THE FINGERS"). Left half of the screen = the left flipper, right half = the right one, both at once; while the ball waits, a finger anywhere pulls the plunger.
// A finger keeps the side it came down on. A side is down as long as one of its fingers is. The plunger's finger never flips. Every press carries its own touch time, in order: none is ever lost.
//   createHands({ put }) = PURE: put(code, ms) gets 'L' 'l' 'R' 'r' (a side down, up) 'P' 'p' 'x' (the plunger pulled, let go, put back)
export function createHands({ put, plunger = () => false }) {
  const F = new Map(), n = [0, 0]; let pin = null;
  const lift = (id, t, gone) => { const s = F.get(id); if (s === undefined) return; F.delete(id); if (s === 'p') { pin = null; put(gone ? 'x' : 'p', t); } else if (--n[s] === 0) put(s ? 'r' : 'l', t); };
  return {
    down(id, x, wide, t) { if (F.has(id)) lift(id, t, true); if (pin === null && plunger()) { pin = id; F.set(id, 'p'); put('P', t); return 'p'; } const s = x < wide / 2 ? 0 : 1; F.set(id, s); if (n[s]++ === 0) put(s ? 'R' : 'L', t); return s ? 'r' : 'l'; },
    /** the keys: left, right, and the space bar for the plunger (it never flips) */
    key(k, down, t) { if (!down) { lift(k, t, false); return; } if (F.has(k)) return; if (k === 'kp') { if (pin === null && plunger()) { pin = k; F.set(k, 'p'); put('P', t); } return; } const s = k === 'kr' ? 1 : 0; F.set(k, s); if (n[s]++ === 0) put(s ? 'R' : 'L', t); },
    up: (id, t) => lift(id, t, false), cancel: (id, t) => lift(id, t, true),
    /** nothing is on the glass any more (or the game is put away): every finger is gone */
    empty(t, gone = false) { for (const id of [...F.keys()]) lift(id, t, gone); }, count: () => F.size, sides: () => [...n],
  };
}

/** an event's own time on the page's clock (ms). A browser that stamps them on another clock: now */
export const timeOf = (e, now) => { const t = e.timeStamp; return t > 0 && t <= now + 1 && now - t < 400 ? Math.min(t, now) : now; };

/** wire the whole screen: hands (above) · live() = a game is on (then nothing else may take the touch) · onTap(event) = a finger lifted while it isn't */
export function wireControls(el, { hands, live, onTap = () => {} }) {
  const no = e => { if (e.cancelable) e.preventDefault(); }, now = () => performance.now(), touch = new Set(), L = [], on = (t, k, f, o) => { t.addEventListener(k, f, o); L.push([t, k, f, o]); };
  on(el, 'pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; if (!live()) return; if (e.pointerType === 'touch') touch.add(e.pointerId); hands.down(e.pointerId, e.clientX, window.innerWidth || el.clientWidth, timeOf(e, now())); });
  on(window, 'pointerup', e => { touch.delete(e.pointerId); hands.up(e.pointerId, timeOf(e, now())); }); on(window, 'pointercancel', e => { touch.delete(e.pointerId); hands.cancel(e.pointerId, timeOf(e, now())); });
  on(el, 'pointerup', e => { if (!live()) onTap(e); });
  // (a lift the phone never told: the glass is empty, so every touch is gone: docs/sideways.md THE STEERING HOTFIX; nothing by position, nothing by a lost capture)
  const empty = e => { if (e.touches.length || !touch.size) return; const t = timeOf(e, now()); setTimeout(() => { for (const id of [...touch]) { touch.delete(id); hands.up(id, t); } }, 0); };
  on(window, 'touchend', empty, { passive: true }); on(window, 'touchcancel', empty, { passive: true });
  // (no scroll, no zoom, and Safari's swipe back from the edge is refused as far as it lets a page: the touch's own default at its start)
  on(el, 'touchstart', e => { if (live()) no(e); }, { passive: false }); on(el, 'touchmove', no, { passive: false }); on(el, 'contextmenu', no); on(document, 'gesturestart', no); on(document, 'dblclick', no);
  const KEYS = { ArrowLeft: 'kl', ArrowRight: 'kr', a: 'kl', d: 'kr', z: 'kl', '/': 'kr' };
  on(window, 'keydown', e => { if (!live() || e.repeat) { if (live() && (KEYS[e.key] || e.key === ' ')) no(e); return; } const k = KEYS[e.key]; if (k) { no(e); hands.key(k, 1, timeOf(e, now())); } else if (e.key === ' ') { no(e); hands.key('kp', 1, timeOf(e, now())); } });
  on(window, 'keyup', e => { const k = KEYS[e.key] || (e.key === ' ' ? 'kp' : null); if (k) hands.key(k, 0, timeOf(e, now())); });
  return () => { for (const [t, k, f, o] of L) t.removeEventListener(k, f, o); };
}
