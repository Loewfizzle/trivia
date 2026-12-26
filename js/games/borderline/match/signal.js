// BORDERLINE — A LINE THAT DIES (docs/borderline.md "A MATCH"): PURE. A phone's line to the database can be dead for half a minute before its client notices: the match goes on everywhere else and this phone stands still. In a match it finds out by itself:
// its own answer is not confirmed after 4 s; or the shared state is overdue by 2.5 s AND a small write of its own stays unanswered for 4 s (overdue alone proves nothing: the host may be slow, a new one takes ten seconds). Then it says so, hangs up and dials again.
//   o = { visible() · pending() → since when an own answer waits for its confirmation (this phone's clock) or null · due() → when the shared state must have changed by (this phone's clock) or null · ask() → a promise that settles as soon as the database answers at all ·
//         again() (hang up + dial) · back() → a promise: 'answer' | 'change' | null (what did not arrive) · count() (once a dead line) }
export const PICK_MS = 4000, OVERDUE_MS = 2500, ASK_MS = 4000, AGAIN_MS = 15000, THEN_MS = 30000, BACK_MS = 1500, LOST_MS = 2500, ASLEEP_MS = 2000;
export const WORDS = Object.freeze({ dead: ['Reconnecting…'], back: ['You’re back'], answer: ['Your last answer didn’t arrive'], change: ['Your last change didn’t arrive. Your earlier pick counts.', 'Your last change didn’t arrive'] });

export function createSignal(o) {
  let dead = false, probe = null, asked = -Infinity, dial = 0, woke = 0, last = null, says = null, until = 0, landing = false;
  function ask(t) { const p = probe = { at: t }; asked = t; const done = () => { if (probe !== p) return; probe = null; if (dead) land(); }; o.ask().then(done, done); }
  /** the database has answered: what was on its way is settled first, then the phone is back */
  function land() { if (landing) return; landing = true; o.back().then(v => { landing = false; if (!dead) return; dead = false; says = WORDS[v] || WORDS.back; until = (last || 0) + (v ? LOST_MS : BACK_MS); o.count(); }, () => { landing = false; if (dead && !probe) ask(last || 0); }); }
  return {
    get dead() { return dead; },
    /** once a frame. A page that was hidden or asleep begins to count when it is looked at again */
    tick(t) {
      if (!o.visible()) { last = null; return; } if (last == null || t - last > ASLEEP_MS) woke = t; last = t; if (says && t >= until) says = null;
      if (dead) { if (t >= dial) { dial = t + THEN_MS; o.again(); } return; }
      const sent = o.pending(), due = o.due(), over = due != null && t - Math.max(due, woke) >= OVERDUE_MS;
      if ((sent != null && t - Math.max(sent, woke) >= PICK_MS) || (over && probe && t - Math.max(probe.at, woke) >= ASK_MS)) { dead = true; says = null; dial = t + AGAIN_MS; if (!probe) ask(t); o.again(); return; }
      if (over && !probe && t - asked >= ASK_MS) ask(t);
    },
    /** what the line says now, the longer words first (null: nothing) */
    words: () => (dead ? WORDS.dead : says),
    /** the match is over for this page: a line that died and never came back is counted too */
    end() { if (dead) { dead = false; o.count(); } probe = null; },
  };
}
