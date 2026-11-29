// HIGH RISE — THE SOLO GO (HIGH RISE PAD + GO, Nov 24 — docs/highrise.md "THE SOLO GO"): a solo run's GO used to get ONE try and ONE
// 4 s wait — a slow answer (a phone just back from the lock screen, a weak line) started the run UNPROVEN although its GO was on the way.
// Now THE MATCH's PATTERN: up to GO_TRIES writes GO_TRY_MS apart (a refusal is looked at and tried again), THE SERVER's copy of the node
// read again every GO_LOOK_MS while an answer is owed, all inside GO_WAIT_MS. A late answer still PROVES the run. Nothing is ever written
// twice at once: a write still in the air (queued behind a dead line — it lands when the line is back) is never sent again.
// PURE: the writes, the reads + the clock are handed in (view.js#askGo) — tests/highrise-pad-go.test.mjs + highrise-go-fix.test.mjs run it on
// a fake line. HIGH RISE GO FIX (Nov 28): the write handed in is a TRANSACTION NEVER APPLIED LOCALLY (FREEFALL F4B's find): a plain set
// showed in the phone's own mirror at once with the phone's GUESS of the server's time, and a look at the node while the write was in the
// air took that guess for the GO — the phone climbed one tower, the judge replayed another. `read` may only ever see a committed GO.
export const GO_TRIES = 7, GO_TRY_MS = 420, GO_LOOK_MS = 1250, GO_WAIT_MS = 9000;
/** a refusal that took this long to come back is no rules refusal: the write sat behind a dead line and landed past the rules' own
 *  window after THE STAMP (core/proof.js#GO_WINDOW_MS, 5 s) — never tried again (the tree is stamped: it would be refused for good), never the
 *  re-publish alarm: the run says NO CONNECTION */
export const GO_LATE_MS = 4500;
/** HIGH RISE GO FIX — a transaction in the air when the socket drops is CANCELLED by the SDK (it rejects with "disconnect"; a plain set
 *  stayed queued): no refusal, no lateness — the line dropped it. It is sent again (it waits behind the dead line) and spends no try; one
 *  that had landed after all is found by the next look / refused by its own `cur == null`. A refusal AFTER a drop = the 5 s window (late) */
export const droppedWrite = e => /^disconnect$/i.test(String((e && e.message) || e || ''));
/** HIGH RISE GO FIX — PLAY AGAIN after an UNPROVEN run: the line's own answer is waited for this long (a dead line costs no more), then the
 *  fresh GO (a match of its own) gets FRESH_GO_MS — never the first start's 9 s */
export const QUICK_GO_MS = 3000, FRESH_GO_MS = 5000;
/** a GO this old when its answer lands has burnt half the first slab's fuse (4.9 s) — never started on: a fresh one is asked for (view.js) */
export const START_LATE_MS = 2500;

/**
 * soloGo({ write, read, now, timer, stale }) → Promise<{ go, c } | { why }>
 *   write() → Promise — THE STAMP + this run's GO (resolves = written · rejects = refused)
 *   read()  → Promise<node | null> — THE SERVER's copy of this run's proof node (never the mirror)
 *   now() ms · timer(fn, ms) · stale() → true = the run stopped waiting (the view gone, another match)
 *   why: 'no answer' (the line: nothing came back in GO_WAIT_MS) · 'refused' (every try refused: the rules) · 'left' (stale)
 */
export function soloGo({ write, read, now, timer, stale, tries = GO_TRIES, every = GO_TRY_MS, look = GO_LOOK_MS, total = GO_WAIT_MS, lateMs = GO_LATE_MS }) {
  return new Promise(res => {
    const t0 = now();
    let done = false, writing = false, wrote = false, late = false, n = 0, refusals = 0, looking = 0, lookAt = -1e9, drops = 0;
    const fin = v => { if (!done) { done = true; res(v); } };
    /** THE SERVER's copy: this run's GO is there (written now, or before a refresh) → the proof. One look at a time — but a write's own
     *  answer is looked at AT ONCE (`now`): an older look may still hang on the line that was dead */
    const see = force => {
      if (done || (looking && !force)) return;
      looking++; lookAt = now();
      Promise.resolve().then(read).then(node => { looking--; if (node && node.go > 0 && !node.e) fin({ go: node.go, c: node.c || null }); }, () => { looking--; });
    };
    const put = () => {
      n++; writing = true;
      const at = now();
      Promise.resolve().then(write).then(() => { writing = false; wrote = true; see(true); }, e => { writing = false; if (droppedWrite(e)) { n--; drops++; } else if (drops || now() - at >= lateMs) late = true; else refusals++; see(true); });
    };
    const tick = () => {
      if (done) return;
      if (stale()) { fin({ why: 'left' }); return; }
      if (now() - t0 >= total) { fin({ why: refusals >= tries && !wrote && !late ? 'refused' : 'no answer' }); return; }
      const idle = !writing && !wrote && !late;
      if (idle && n < tries) put();
      else if (idle && !looking && now() - lookAt >= every) { fin({ why: 'refused' }); return; }   // (every try refused + the node looked at once more: the rules)
      else if (now() - lookAt >= look) see();
      timer(tick, every);
    };
    tick();
  });
}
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
