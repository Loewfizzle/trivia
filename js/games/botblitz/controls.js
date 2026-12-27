// BOT BLITZ — THE DRAG (P1 — docs/botblitz.md "THE DRAG"): FREEFALL's way — one finger, relative (it never jumps to the thumb), every sample the browser
// gathered; THE GHOST THUMB rule (the steering hotfix): a finger is let go only by its own lift or when the GLASS IS EMPTY, never by a lost capture.
// THE TAP on the RAMPAGE button (P4F — "THE BUTTON") is judged HERE, by the finger's own id: the drag's setPointerCapture takes the lift away from the button itself.
/** one screen-width swipe = this much of the lane */
export const SWIPE = 1.1;
/** A TAP: down for less than this (ms), moved less than this (css px); anything else on the button is steering */
export const TAP_MS = 300, TAP_PX = 12;
/** createDrag(app, { width(), lane, onDown, onMove(units), onUp, busy(), button, onTap }) → { held(), key(), dispose() } — `units` = the lane's · `button` = rage.js: { hit(target), hears(at, target), down(on), on() } */
export function createDrag(app, { width, lane, onDown, onMove, onUp, busy, button = null, onTap = null }) {
  const ac = new AbortController(), sig = { signal: ac.signal };
  let drag = null, key = 0, tap = null;
  const onUi = e => !!(e.target && e.target.closest && e.target.closest('button, a, .bb-panel, .bb-final')) && !(button && button.hit(e.target));
  const drop = () => { if (!drag) return; drag = null; onUp(); };
  /** this finger is no tap (any more): from here on it steers, from where it is now — nothing it did so far moves the army */
  const noTap = () => { if (tap) { clearTimeout(tap.out); tap = null; button.down(false); } };
  app.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (onUi(e) || busy()) return;
    // (on the button: a tap until it proves to be something else — also by a second finger while the first one steers)
    if (!tap && button && button.hit(e.target) && button.hears(e.timeStamp, e.target)) { tap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, out: setTimeout(() => button.down(false), TAP_MS) }; button.down(true); }   // (a thumb that RESTS on it: the light goes out, so nobody waits for a shot that won't come)
    if (drag) return;
    drag = { id: e.pointerId, x: e.clientX };
    try { app.setPointerCapture(e.pointerId); } catch { /* fine */ }
    onDown(e.clientX);
  }, sig);
  app.addEventListener('pointermove', e => {
    if (tap && tap.id === e.pointerId) {
      if (e.timeStamp - tap.t < TAP_MS && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < TAP_PX) { if (drag && drag.id === e.pointerId) drag.x = e.clientX; return; }
      noTap(); if (drag && drag.id === e.pointerId) drag.x = e.clientX; return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null, n = list && list.length ? list.length : 1, k = SWIPE * lane / Math.max(1, width());
    for (let i = 0; i < n; i++) { const s = list && list.length ? list[i] : e, d = s.clientX - drag.x; drag.x = s.clientX; if (d) onMove(d * k); }
  }, sig);
  const lift = e => { if (drag && drag.id === e.pointerId) drop(); };
  // (THE TAP fires as the finger LIFTS: a thumb that rests on it, or slides away, never does)
  app.addEventListener('pointerup', e => { if (tap && tap.id === e.pointerId) { const good = e.timeStamp - tap.t < TAP_MS && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < TAP_PX && !busy(); noTap(); if (good && onTap) onTap(); } lift(e); }, sig);
  app.addEventListener('pointercancel', e => { if (tap && tap.id === e.pointerId) noTap(); lift(e); }, sig);
  app.addEventListener('lostpointercapture', e => { if (e.pointerType !== 'touch') lift(e); }, sig);
  for (const n of ['touchend', 'touchcancel']) app.addEventListener(n, e => { if (e.touches && e.touches.length === 0) { noTap(); drop(); } }, { passive: true, signal: ac.signal });
  app.addEventListener('touchmove', e => { if (!onUi(e)) e.preventDefault(); }, { passive: false, signal: ac.signal });
  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && button && button.on() && !busy()) { e.preventDefault(); if (!e.repeat && onTap) onTap(); return; }   // (a keyboard: the space bar)
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; if (busy()) return; e.preventDefault(); if (!key) onDown(); key = e.key === 'ArrowLeft' ? -1 : 1;
  }, sig);
  document.addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { key = 0; onUp(); } }, sig);
  return { held: () => !!drag, key: () => key, dispose() { ac.abort(); } };
}

/** THE SIDE (P4G, the owner: a left thumb lay on the button) — the RAMPAGE button stands away from the thumb: judged by where the last five drags of this run STARTED, when the run's first RAMPAGE is full, then it stays there
 *  for the whole run. Two in three of them on one half = clear. Not clear, or no drag at all: where it stood last time on this phone; a phone that knows nothing: the left (most steer with the right thumb) */
export const STARTS = 5, HAND_KEY = 'bb:button-side';
export function createSide({ store = null } = {}) {
  let ls = store; if (!ls) try { ls = globalThis.localStorage || null; } catch { ls = null; }
  let side = -1, set = false; const L = []; try { if (ls && ls.getItem(HAND_KEY) === 'r') side = 1; } catch { /* nothing kept */ }
  return {
    begin() { L.length = 0; set = false; },
    /** a drag starts at `x` of a page `w` wide */
    from(x, w) { if (!(w > 0) || !Number.isFinite(x)) return; L.push(x < w / 2 ? -1 : 1); if (L.length > STARTS) L.shift(); },
    /** −1 = the button stands on the left · 1 = on the right */
    judge() {
      if (set) return side; set = true; const r = L.filter(q => q > 0).length, l = L.length - r; if (l !== r && 3 * Math.max(l, r) >= 2 * L.length) side = l > r ? 1 : -1;
      try { if (ls) ls.setItem(HAND_KEY, side > 0 ? 'r' : 'l'); } catch { /* private mode: this visit */ } return side;
    },
  };
}
