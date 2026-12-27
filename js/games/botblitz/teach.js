// BOT BLITZ — THE FIRST THREE RUNS (P4F, the owner: no pop-up, no tutorial — docs/botblitz.md "THE LABELS"): a short word in the sky the first time a run brings each kind of enemy into reach,
// TAP! under the RAMPAGE button until he has pressed it once in his life, MOVE! over THE UFO's red target (P4G). Kept on this phone; a phone that keeps nothing says them every time. The words wait behind the big ones, never lie over a lit pair's numbers + are dropped when late.
import { BLOB, ROGUES, STEEL, RANGE } from './tuning.js';

const KEY = 'bb:first-runs';
export const RUNS = 3, SHOW_TICKS = 90;
/** a label is worth it while its enemy is this far ahead (thousandths) */
export const FROM = RANGE, LATE = 6000;
export const LABELS = Object.freeze([[BLOB, 'SHOOT GREEN!', 'is-green'], [ROGUES, 'SHOOT PINK!', 'is-pink'], [STEEL, 'DODGE SPIKES!', 'is-steel']]);

/** what this phone knows: { n: runs begun, p: he pressed RAMPAGE once } */
export function createTeach({ store = null, always = false } = {}) {
  let ls = store; if (!ls) try { ls = globalThis.localStorage || null; } catch { ls = null; }
  let K = { n: 0, p: 0 }; try { const v = JSON.parse((ls && ls.getItem(KEY)) || 'null'); if (v && typeof v === 'object') K = { n: Math.max(0, Math.min(99, v.n | 0)), p: v.p ? 1 : 0 }; } catch { /* nothing kept */ }
  const keep = () => { try { if (ls) ls.setItem(KEY, JSON.stringify(K)); } catch { /* private mode: every run is a first one */ } };
  let on = false, tap = false; const met = new Set();
  return {
    /** a run begins (one more) · … goes on after a refresh (the same one: what it met by then was said) */
    begin() { if (K.n < 99) K.n++; keep(); met.clear(); on = always || K.n <= RUNS; tap = always || !K.p; },
    again(run) { on = always || K.n <= RUNS; tap = always || !K.p; met.clear(); if (run.t > 0) for (const [k] of LABELS) if (run.things.some(T => T.k === k && T.y - run.y < FROM)) met.add(k); },
    off() { on = tap = false; },
    /** the label that is due now, or -1 (`free` = nothing else is said + nothing lies there): each kind once a run, at its first meeting; too near = dropped */
    due(run, free) {
      if (!on || met.size === LABELS.length) return -1;
      for (let i = 0; i < LABELS.length; i++) {
        const k = LABELS[i][0]; if (met.has(k)) continue; let near = Infinity; for (const T of run.things) if (T.k === k && T.st < 9 && T.y > run.y) near = Math.min(near, T.y - run.y);
        if (near > FROM) continue; if (near < LATE) { met.add(k); continue; } if (free()) { met.add(k); return i; } return -1;
      }
      return -1;
    },
    /** MOVE! is wanted (P4G: the first three runs) · TAP! is wanted (until he pressed it once, ever: not only in the first three) · he pressed */
    move: () => on,
    tap: () => tap, pressed() { tap = always; if (!K.p) { K.p = 1; keep(); } },
  };
}
