// BOT BLITZ — THE DRAG (P1 — docs/botblitz.md "THE DRAG"): FREEFALL's way — one finger, relative (it never jumps to the thumb), every sample the browser
// gathered; THE GHOST THUMB rule (the steering hotfix): a finger is let go only by its own lift or when the GLASS IS EMPTY, never by a lost capture.
/** one screen-width swipe = this much of the lane */
export const SWIPE = 1.1;
/** createDrag(app, { width(), lane, onDown, onMove(units), onUp, busy() }) → { held(), key(), dispose() } — `units` = the lane's */
export function createDrag(app, { width, lane, onDown, onMove, onUp, busy }) {
  const ac = new AbortController(), sig = { signal: ac.signal };
  let drag = null, key = 0;
  const onUi = e => !!(e.target && e.target.closest && e.target.closest('button, a, .bb-panel, .bb-final'));
  const drop = () => { if (!drag) return; drag = null; onUp(); };
  app.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (onUi(e) || busy() || drag) return;
    drag = { id: e.pointerId, x: e.clientX };
    try { app.setPointerCapture(e.pointerId); } catch { /* fine */ }
    onDown();
  }, sig);
  app.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null, n = list && list.length ? list.length : 1, k = SWIPE * lane / Math.max(1, width());
    for (let i = 0; i < n; i++) { const s = list && list.length ? list[i] : e, d = s.clientX - drag.x; drag.x = s.clientX; if (d) onMove(d * k); }
  }, sig);
  const lift = e => { if (drag && drag.id === e.pointerId) drop(); };
  app.addEventListener('pointerup', lift, sig); app.addEventListener('pointercancel', lift, sig);
  app.addEventListener('lostpointercapture', e => { if (e.pointerType !== 'touch') lift(e); }, sig);
  for (const n of ['touchend', 'touchcancel']) app.addEventListener(n, e => { if (e.touches && e.touches.length === 0) drop(); }, { passive: true, signal: ac.signal });
  app.addEventListener('touchmove', e => { if (!onUi(e)) e.preventDefault(); }, { passive: false, signal: ac.signal });
  document.addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; if (busy()) return; e.preventDefault(); if (!key) onDown(); key = e.key === 'ArrowLeft' ? -1 : 1; }, sig);
  document.addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { key = 0; onUp(); } }, sig);
  return { held: () => !!drag, key: () => key, dispose() { ac.abort(); } };
}
