// BORDERLINE — WHAT SOUNDS WHEN (docs/borderline.md "THE SOUND"). The stage says what happens (`play`: a step begins, a tap, a state's reveal; `frame`: every frame); this says which sound,
// how loud, how late — in time with the picture. `sfx` = the player (sfx.js) or a test's own. It never decides anything of the game.
import { PULSE, clockOf, leftOf, partOf, longOf, kindOf, scoreOf } from './stop.js';
import { QUIET, CLIMB, rateOf } from './mix.js';

export function createSound(sfx) {
  let beat = 9, right = 0, locked = true; const fifty = r => !!(r && r.times && r.times.turn);      // (THE 50 STATES: a table of times with a turn of its own; the light's landing is the lock, nothing falls after it)
  const S = {
    load: () => sfx.load(), quiet: () => sfx.quiet(),
    play(what, a, b, c) {
      const E = EVENTS[what]; if (E) E(a, b, c);
    },
    frame(r, t, show) {
      const P = r.phase; if ((P === 'q' || P === 'find') && r.at <= t) { const n = Math.ceil(leftOf(r, t) / 1000); if (n !== beat) { if (n * 1000 <= PULSE && n > 0 && n < beat) sfx.play('pulse', { db: n === 1 ? 2 : 0 }); beat = n; } } else beat = Math.ceil(clockOf(r) / 1000) + 1;
      if (!locked && (P !== 'drop' || partOf(r, t) > 0.9)) { locked = true; if (P === 'drop' || P === 'ask') sfx.play('lock'); }      // (the country has risen and stands)
    },
  };
  const wrong = o => sfx.play('wrong', { db: QUIET, ...o });
  const EVENTS = {
    spin(r) { if (r.times && r.i) return; if (fifty(r)) { EVENTS.fly(); return; } const k = kindOf(r.i, r.stops.length), s = longOf(r) / 1000; sfx.play('spin-whoosh', k === 'hop' ? { db: -3, cut: s + 0.3, rate: 1.12 } : { cut: s }); },
    /** a country lights up (casino.js: at most 15 a second) · one of the last jumps, louder one by one (k = 0 … 1) · it lands: the lock */
    tick(k = 0) { sfx.play('tick', { db: 7 * k }); }, look() { sfx.play('lock'); },
    drop(r) { locked = fifty(r); sfx.play('drop', { at: 0.15 }); },
    held(r) { if (!r.late) sfx.play('tap'); }, /** a match: the last chance to change is over */ shut() { sfx.play('lockin', { db: -6 }); },
    tell(r, { ok, q }) { if (!q) { sfx.play(ok ? 'right' : 'wrong'); return; } sfx.play('capital', { at: 0.5 }); if (ok) sfx.play('burst', { at: 0.62 }); else wrong({ at: 0.72 }); },
    turn(r) { sfx.play('wave', { at: fifty(r) ? 0.1 : 0.4 }); }, gold() { sfx.play('wave', { at: 0.12 }); },
    fly() { sfx.play('spin-whoosh', { db: -2, cut: 2.4 }); right = 0; }, fask() { right = 0; sfx.play('lock', { db: -4 }); },
    tap() { sfx.play('tap'); }, place() { sfx.play('place'); }, unplace() { sfx.play('unplace'); }, fheld() { sfx.play('lockin'); },
    state(i, ok, still) { const n = ok ? Math.min(right++, CLIMB.length - 1) : 0; if (still) return; if (ok) sfx.play('reveal-note', { rate: rateOf(CLIMB[n]) }); else wrong(); },
    /** the light hops from state to state, and lands */
    light(i, n) { sfx.play('tick', { db: i === n - 1 ? 7 : 4, rate: i === n - 1 ? 1.26 : 1 }); },
    /** STUDY: the whole continent is won */
    won() { sfx.play('perfect'); },
    /** solo's end: a row of boxes begins to fill */
    row(i) { sfx.play('reveal-note', { rate: rateOf(CLIMB[Math.min(i, CLIMB.length - 1)]) }); },
    end(r) { const s = scoreOf(r); sfx.play(s.right === s.of ? 'perfect' : 'finish'); },
  };
  return S;
}
