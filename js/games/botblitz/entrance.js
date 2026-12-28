// BOT BLITZ — THE GOLD GUN'S ENTRANCE (P4H — docs/botblitz.md "THE ENTRANCE"): once a fill the big gun shows itself over the leader's head, then flies back to its plate. THE FIRST TIMES (three at most, until his first press) the
// game slows down while it hangs there. One clock for all of it, moved on by the stage (advance()): a locked phone stops it + goes on where it was. No picture here (rage.js) and no rule: slower only means fewer ticks a second.
export const GUN_KEY = 'bb:gun', TIMES = 3;
/** seconds of the page: it pops up · leaps out of the plate · hangs there (a usual one, the first times) · flies back · the speed comes back · how slow */
export const POP = 0.13, LEAP = 0.2, HANG = 0.35, FIRST = 1.6, LEAST = 0.9, FLY = 0.3, EASE = 0.25, SLOW = 0.35;
/** the first times it waits so many ticks for something to shoot at · it hears a finger so long after it came (ms) · … and so long after it left the middle (s): the finger aims at where it was */
export const WAIT = 240, HEAR_MS = 200, LATE = 0.15;
const soft = q => { const k = Math.max(0, Math.min(1, q)); return k * k * (3 - 2 * k); };

export function createEntrance({ store = null, still = false } = {}) {
  let ls = store; if (!ls) try { ls = globalThis.localStorage || null; } catch { ls = null; }
  let K = { n: 0, p: 0 }; try { const v = JSON.parse((ls && ls.getItem(GUN_KEY)) || 'null'); if (v && typeof v === 'object') K = { n: Math.max(0, Math.min(TIMES, v.n | 0)), p: v.p ? 1 : 0 }; } catch { /* nothing kept */ }
  const keep = () => { try { if (ls) ls.setItem(GUN_KEY, JSON.stringify(K)); } catch { /* private mode: this visit */ } };
  let want = false, on = false, first = false, leap = false, t = 0, hang = HANG, n = 0; const P = { u: 1, v: 1, s: 1, o: 1 };
  const api = {
    /** a RAMPAGE is full (`shown` = it stood there before a refresh: no second entrance) · it is gone · he pressed: never slow again */
    fill(shown = false) { want = !shown; on = false; n = 0; }, off() { want = on = false; },
    press() { want = on = false; if (!K.p) { K.p = 1; keep(); } },
    wants: () => want && !on, first: () => !K.p && K.n < TIMES, on: () => on, slowed: () => on && first, hanging: () => on && t < hang, /** a finger can land on it */ open: () => on && t < hang + LATE,
    /** a tick: is the middle free, is something in reach → true = it comes now */
    tick(free, live) {
      if (!want || on) return false; n++; first = api.first(); if (!free || (first && !live && n < WAIT)) return false;
      want = false; on = true; t = 0; leap = n > 12; hang = first ? FIRST : HANG; if (first) { K.n++; keep(); } return true;
    },
    /** something came that needs the middle: it leaves now */
    cut() { if (on && t < hang) hang = Math.max(t, POP); },
    /** `dt` seconds of the page went by */
    step(dt) { if (on && (t += dt) >= hang + FLY) on = false; },
    /** how fast the game runs */
    slow: () => (!on || !first ? 1 : t < hang ? SLOW : still ? 1 : SLOW + (1 - SLOW) * soft((t - hang) / EASE)),
    /** where the big gun is: u, v = 1 in the middle … 0 on its plate (across, up) · s = 1 its full size … 0 the plate's · o = how clear it is */
    pose() {
      if (still) { P.u = P.v = P.s = 1; P.o = t < hang ? 1 : Math.max(0, 1 - (t - hang) / FLY); return P; }
      if (t < hang) { const q = Math.min(1, t / (leap ? LEAP : POP)), e = 1 - (1 - q) * (1 - q); if (leap) { P.u = q * q; P.v = e; P.s = e * (1 + 0.24 * Math.sin(q * 3.1416)); P.o = Math.min(1, q * 5); } else { P.u = P.v = 1; P.s = (q < 0.55 ? 0.3 + 0.8 * q / 0.55 : 1.1 - 0.1 * (q - 0.55) / 0.45); P.o = Math.min(1, q * 2); } if (q === 1 && first) P.s = 1 + 0.045 * Math.sin((t - POP) * 9); return P; }
      // (out to its side first, then down: never over him on the way)
      const q = (t - hang) / FLY, a = Math.min(1, q / 0.48), b = Math.max(0, Math.min(1, (q - 0.48) / 0.46)), c = 1 - (1 - b) * (1 - b); P.u = 1 - 0.9 * a * a - 0.1 * c; P.v = 1 - 0.2 * a * a - 0.8 * c; P.s = 1 - 0.5 * a * a - 0.5 * c; P.o = q < 0.94 ? 1 : Math.max(0, (1 - q) / 0.06); return P;
    },
    kept: () => ({ ...K }),
  };
  return api;
}
