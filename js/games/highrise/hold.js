// HIGH RISE — THE HOLD's MEASURE (THE ANTI-CHEAT PASS, Nov 29 — FREEFALL FIX C's S3, JAYWALK's port; docs/highrise.md "THE HOLD"). PURE, the
// SERVER's only (api/_lib/highrise.js · highrise-daily.js — never in the cartridge's graph): it REPLAYS a judged log through the real engine
// and reads every TAPPED drop's distance from the DEAD-ON moment (half a sweep after the slab enters; on the way back, a sweep later), in HALF
// TICKS: e = 2 k − S (or 2 k − 3 S). An EVEN sweep has one dead-on tick (e = 0); an ODD one has two, half a tick either side (e = ±1). A human's
// timing error spreads over many ticks; a script lands on ONE — or spreads in a way no timing error does.
//   dropsOf({ seed, mode, taps, rules }) → [{ floor, t, off, S, e }] — the drops a TAP made (THE FUSE's are no player's), in order
//   holdStats(drops, streak) → { n, all, ne, even, zero, far, loose, streak } · tooPerfect(stats) → { hy, hn, hm } | null · holdWhy(x) → the words
// The rules, the look and the replay are NOT touched: this reads the engine.
import { createRun, tap, hold, isOver } from './engine.js';
import { isHold } from './replay.js';

/**
 * THE LINES (calibrated on HIGH RISE's OWN sims — scripts/highrise-hold-sim.mjs, the numbers in docs/highrise.md "THE HOLD"):
 *   exact   from `from` drops, `share` of ALL of them on the commonest tick of their kind of sweep (even · odd) — honest bots ≤ 73 %, a script ≥ 89 %
 *   even    from `from` EVEN-sweep drops, `share` of them on ONE tick (a script that rounds the odd ones at random) — honest ≤ 81 %, a script 100 %
 *   streak  a perfect streak this long (only an endless run gets there) — honest ≤ 303, an all-perfect script 379+
 *   window  a perfect streak of `streak`+ in a run of at most `floors` (a whole match / daily) with `loose`+ of its drops 1.5 ticks or more off dead-on — a script that
 *           jitters INSIDE the perfect window; an honest run that tight never strays so often — honest ≤ 7 %, the script ≥ 9 %
 *   spread  from `from` EVEN-sweep drops not ONE is past ± 1 tick, and only `zero` or less of them dead-on — a timing error that wide has a tail;
 *           a script's ± 1-tick jitter has none — honest ≥ 45 %, the script ≈ 33 % (98 of 100 caught)
 */
export const HOLD = Object.freeze({
  exact: Object.freeze({ from: 40, share: 0.85 }), even: Object.freeze({ from: 40, share: 0.9 }), streak: 340,
  window: Object.freeze({ streak: 190, floors: 200, loose: 0.085 }), spread: Object.freeze({ from: 80, zero: 0.42 }),
});
/** a run is only looked at from this many floors (fewer can not hold a line's drops — the server skips the replay) */
export const HOLD_MIN_FLOORS = HOLD.exact.from;

export function dropsOf({ seed, mode = 'solo', taps = [], rules } = {}) {
  const run = createRun({ seed: String(seed), mode, ...(rules ? { rules } : {}) }), out = [], ev = [];
  let s0 = 0, S = 1;
  const read = () => {
    for (const e of ev) {
      if (e.e === 'spawn') { s0 = e.t; S = e.S; }
      else if (e.e === 'drop' && !e.fuse) { const k = e.t - s0; out.push({ floor: e.floor, t: e.t, off: e.off, S, e: k <= S ? 2 * k - S : 2 * k - 3 * S }); }
    }
    ev.length = 0;
  };
  for (const x of Array.isArray(taps) ? taps : []) {
    if (isOver(run)) break;
    const ok = isHold(x) ? hold(run, x.t, !!x.r) : tap(run, x, ev);
    read();
    if (!ok) break;
  }
  return out;
}

const top = m => { let n = 0; for (const c of m.values()) if (c > n) n = c; return n; };
export function holdStats(drops, streak = 0) {
  const even = new Map(), odd = new Map();
  let ne = 0, far = 0, loose = 0;
  for (const d of drops) {
    const a = d.e < 0 ? -d.e : d.e, m = d.S % 2 ? odd : even;
    m.set(d.e, (m.get(d.e) || 0) + 1);
    if (a >= 3) loose++;
    if (m === even) { ne++; if (a >= 4) far++; }
  }
  const te = top(even);
  return { n: drops.length, all: te + top(odd), ne, even: te, zero: even.get(0) || 0, far, loose, streak: Math.floor(Number(streak) || 0) };
}
/** which line a run crossed → { hy: the line, hn: its count, hm: of how many } | null (honest) */
export function tooPerfect(s) {
  if (!s) return null;
  const H = HOLD;
  if (s.n >= H.exact.from && s.all / s.n >= H.exact.share) return { hy: 'exact', hn: s.all, hm: s.n };
  if (s.ne >= H.even.from && s.even / s.ne >= H.even.share) return { hy: 'even', hn: s.even, hm: s.ne };
  if (s.streak >= H.streak) return { hy: 'streak', hn: s.streak, hm: s.n };
  if (s.streak >= H.window.streak && s.n <= H.window.floors && s.loose / s.n >= H.window.loose) return { hy: 'window', hn: s.loose, hm: s.n };
  if (s.ne >= H.spread.from && s.far === 0 && s.zero / s.ne <= H.spread.zero) return { hy: 'spread', hn: s.zero, hm: s.ne };
  return null;
}
const pct = v => `${Math.round(v * 100)} %`;
/** THE HELD LIST's words (the /admin row): which line a held run crossed */
export function holdWhy({ hy, hn, hm } = {}) {
  const n = Math.floor(Number(hn) || 0), m = Math.floor(Number(hm) || 0), H = HOLD;
  if (hy === 'exact') return `${n} OF ${m} DROPS ON THE SAME TICK (THE LINE: ${pct(H.exact.share)} FROM ${H.exact.from})`;
  if (hy === 'even') return `${n} OF ${m} EVEN-SWEEP DROPS ON ONE TICK (THE LINE: ${pct(H.even.share)} FROM ${H.even.from})`;
  if (hy === 'streak') return `${n} PERFECTS IN A ROW (THE LINE: ${H.streak})`;
  if (hy === 'window') return `A PERFECT STREAK OF ${H.window.streak}+ WITH ${n} OF ${m} DROPS 1.5+ TICKS OFF DEAD-ON (THE LINE: ${pct(H.window.loose)})`;
  if (hy === 'spread') return `${m} EVEN-SWEEP DROPS, NONE PAST ±1 TICK, ONLY ${n} DEAD-ON (THE LINE: ${pct(H.spread.zero)} FROM ${H.spread.from})`;
  return 'TOO PERFECT';
}
