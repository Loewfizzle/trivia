// GLOW WORDS ANY TIME — A LINE THAT DIED (docs/glow.md "ANY TIME"), PURE: a phone's line to the database can be dead for half a minute before its own client notices: the match goes
// on everywhere else and this phone stands still. The shared state is overdue AND a small write of its own stays unanswered → it hangs up and dials again.
//   o = { due(t) → when the shared state must have moved by (ms) or null · ask() → a promise (any answer of the database) · again() (hang up + dial) · count() (once a dead line) }
export const OVERDUE_MS = 2500, ASK_MS = 4000, AGAIN_MS = 15_000, ASLEEP_MS = 2000;
export function createLine(o) {
  let dead = false, probe = null, dial = 0, last = null, woke = 0;
  const ask = t => { const p = probe = { at: t }; const done = () => { if (probe !== p) return; probe = null; if (dead) { dead = false; o.count(); } }; o.ask().then(done, done); };
  return {
    get dead() { return dead; },
    /** four times a second; a page that was hidden or asleep begins to count when it is looked at again */
    tick(t, visible = true) {
      if (!visible) { last = null; return; } if (last == null || t - last > ASLEEP_MS) woke = t; last = t;
      const due = o.due(t), over = due != null && t - Math.max(due, woke) >= OVERDUE_MS;
      if (!over) { if (!dead) probe = null; return; }
      if (!probe) { ask(t); return; }
      if (t - Math.max(probe.at, woke) >= ASK_MS && t >= dial) { dead = true; dial = t + AGAIN_MS; o.again(); }
    },
  };
}
