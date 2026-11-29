// HIGH RISE GO FIX — PLAY AGAIN's FRESH GO: is the line back? (PURE — view.js#again; tests/highrise-go-fix.test.mjs; its own module: go.js is FREEFALL's too)
/** HIGH RISE GO FIX — PLAY AGAIN after an UNPROVEN run: the line's own answer is waited for this long (a dead line costs no more), then the
 *  fresh GO (a match of its own) gets FRESH_GO_MS — never the first start's 9 s */
export const QUICK_GO_MS = 3000, FRESH_GO_MS = 5000;
/** a GO this old when its answer lands has burnt half the first slab's fuse (4.9 s) — never started on: a fresh one is asked for (view.js) */
export const START_LATE_MS = 2500;

/**
 * HIGH RISE GO FIX — IS THE LINE BACK? `ask()` = a read only the SERVER can answer (never a listened path: the mirror would answer it).
 * Asked again at once when it is refused / the SDK says offline, inside `total`. → true (the server answered) | false (nothing in time, or
 * the run stopped waiting). Reads only: nothing is ever left queued behind a dead line. PURE.
 */
export function lineBack({ ask, now, timer, stale = () => false, every = 300, total = QUICK_GO_MS }) {
  return new Promise(res => {
    const t0 = now();
    let done = false, asking = false, askAt = -1e9;
    const fin = v => { if (!done) { done = true; res(v); } };
    const tick = () => {
      if (done) return;
      if (stale() || now() - t0 >= total) { fin(false); return; }
      // (an ask may hang on the dead line it was sent on: another goes beside it after a second)
      if (!asking || now() - askAt >= 1000) { asking = true; askAt = now(); Promise.resolve().then(ask).then(() => fin(true), () => { asking = false; }); }
      timer(tick, every);
    };
    tick();
  });
}
