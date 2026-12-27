// GLOW WORDS ANY TIME — A BAD LINE (docs/glow.md "ANY TIME"), PURE.
// A LINE THAT DIED, in a match: a phone's line to the database can be dead for half a minute before its own client notices: the match goes on everywhere else and this phone stands
// still. The shared state is overdue AND a small write of its own stays unanswered → it hangs up and dials again.
//   o = { due(t) → when the shared state must have moved by (ms) or null · ask() → a promise (any answer of the database) · again() (hang up + dial) · count() (once a dead line) }
//   An answer says the line is alive: the next question waits REST_MS (the host is gone or the server slow: the round goes on by itself, asking more often brings nothing).
export const OVERDUE_MS = 2500, ASK_MS = 4000, REST_MS = 4000, AGAIN_MS = 15_000, ASLEEP_MS = 2000;
export function createLine(o) {
  let dead = false, probe = null, dial = 0, last = null, woke = 0;
  const ask = t => { const p = probe = { at: t }; const done = () => { if (probe !== p) return; p.done = true; if (dead) { dead = false; o.count(); } }; o.ask().then(done, done); };
  return {
    get dead() { return dead; },
    /** four times a second; a page that was hidden or asleep begins to count when it is looked at again */
    tick(t, visible = true) {
      if (!visible) { last = null; return; } if (last == null || t - last > ASLEEP_MS) woke = t; last = t;
      const due = o.due(t), over = due != null && t - Math.max(due, woke) >= OVERDUE_MS;
      if (!over) { if (!dead) probe = null; return; }
      if (!probe) { ask(t); return; }
      if (probe.done) { probe.heard ??= t; if (t - probe.heard >= REST_MS) ask(t); return; }
      if (t - Math.max(probe.at, woke) >= ASK_MS && t >= dial) { dead = true; dial = t + AGAIN_MS; o.again(); }
    },
  };
}

/** ALONE, THE FIRST BOARD ON A WEAK LINE: this phone's own copy of the room is ahead of the server's until its write has arrived, and until then the server knows no such match. For ROOM_MS
 *  that is no refusal: asked again. → { r: the server's board } | { no: true } (it wants none of it) | null (the screen is gone)
 *   o = { ask() → the answer, or throws · wait(ms) · now() · gone() · slow() (no line: say so) } */
export const ROOM_MS = 6000, ROOM_ASK_MS = 500;
const REFUSED = e => !!e && e.status >= 400 && e.status < 500 && ![401, 408, 425, 429].includes(e.status);
export async function askBoard({ ask, wait, now, gone, slow = () => {} }) {
  let since = null, quiet = 0;
  for (;;) {
    let r = null, e = null; try { r = await ask(); } catch (x) { e = x; }
    if (gone()) return null; if (r && r.ok) return { r }; if (REFUSED(e)) return { no: true };
    if (r && !r.retry) { const t = now(); since ??= t; if (r.code !== 'no_match' || t - since >= ROOM_MS) return { no: true }; await wait(ROOM_ASK_MS); }
    else { if (++quiet > 1) slow(); await wait(Math.max(800, Math.min(4000, (r && r.retryAfter) || 1500))); }
    if (gone()) return null;
  }
}
