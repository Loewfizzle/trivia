// JAYWALK — ONE CLOCK PER FRAME (DAY SMOOTH — docs/jaywalk.md "ONE CLOCK"): the movers stand where the FRAME's own timestamp says, like the camera. PURE.
/** the server's time at a frame: the frame's timestamp on the anchor's line, never before a step already taken (`saw` = the wake's) */
export function createFrameClock() {
  let top = -Infinity;
  const saw = srv => (top = Math.max(top, srv));
  return { at: (now, t0srv, t0perf) => saw(t0srv + (now - t0perf)), saw, reset() { top = -Infinity; } };
}
/** the server's time → the run's tick + how far into it */
export const tickAt = (srv, go, hz) => { const x = (srv - go) * hz / 1000, t = Math.floor(x); return { t, a: x - t }; };
/** how far past its last tick a run is drawn: 0 when it is behind the clock (catching up), before GO, or AHEAD of it (a clock re-read) — never a stale part */
export const partAt = (runT, c) => (runT !== c.t || c.t < 0 ? 0 : c.a);
