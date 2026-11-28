// JAYWALK — THE HOLD's MEASURE (the anti-cheat pass, Nov 28 — FREEFALL FIX C's S3 for JAYWALK; docs/jaywalk.md "THE HOLD"). PURE, the
// SERVER's only (api/_lib/jaywalk.js · jaywalk-tries.js — never in the cartridge's graph): it REPLAYS a judged log through the real engine
// and asks, for every hop that had to WAIT (a hop at the first tick the kid could move would have died — a car, a train, a gap in the logs),
// how many ticks after THE GAP OPENED it went (the first tick of the safe window it hopped in: the same hop would live through its 8 ticks +
// HOLD.look idle ticks after). A human SEES the gap open and reacts — a reaction, an anticipation, a hesitation: the delays spread over many
// values. A course-reading script hops on ONE value (the first safe tick — 0 — or a fixed offset of it) almost every time.
//   holdStats({ seed, mode, log, cv, until }) → { w (the waits), m (how many share the commonest delay), md (that delay), z (delay 0 or 1) }
//   tooPerfect(s) — w ≥ HOLD.from waits and m / w ≥ HOLD.share
// The course rules, the hits and the replay are NOT touched: this reads the engine, on copies.
import { createCourse } from './course.js';
import { createRun, step, isOver } from './engine.js';
import { HOP_TICKS } from './tuning.js';

/** look = idle ticks after the landing a hop must live through to call its tick SAFE · back = the most ticks a wait is looked back through
 *  · maxDelay = the delays counted (a longer one is a hesitation — counted as a wait, never in the commonest value) · from + share = THE LINE
 *  (tests/jaywalk-anticheat.test.mjs + scripts/jaywalk-hold-sim.mjs calibrate them on JAYWALK's own sims — the margins in docs/jaywalk.md) */
export const HOLD = Object.freeze({ look: 6, back: 240, maxDelay: 60, from: 20, share: 0.65 });
/** a held run is only ever looked at from this many lanes (fewer can not hold HOLD.from waits — and the server skips the replay) */
export const HOLD_MIN_LANES = 40;

const copy = run => ({ ...run, near: { ...run.near }, took: { ...run.took }, sp: [] });
/** a hop `d` from this state lives through its hop + `look` idle ticks after it lands (and really hops — never a bump) */
export function safeHop(c0, course, d, look = HOLD.look) {
  const c = copy(c0), hits = c.hits;
  step(c, course, d);
  if (c.st !== 'hop') return false;
  for (let i = 0; i < HOP_TICKS + look && !isOver(c); i++) step(c, course, '');
  return c.hits === hits && !isOver(c);
}

export function holdStats({ seed, mode = 'solo', log = [], cv = 1, until = null } = {}) {
  const run = createRun({ seed, mode }), course = createCourse(seed, { cv: cv === 2 ? 2 : 1 });
  const n = Array.isArray(log) ? log.length : 0, hist = new Map();
  let i = 0, ring = [], w = 0, z = 0;
  while (i < n && !isOver(run) && (until == null || run.t < until)) {
    // (the states the kid STOOD in, since it last became free to move: an input at that tick would have started its hop from there)
    if (run.st === 'idle') { ring.push(copy(run)); if (ring.length > HOLD.back) ring.shift(); } else if (ring.length) ring = [];
    let d = '';
    if (log[i].t === run.t) { d = log[i].d; i++; }
    if (d && run.st === 'idle' && ring.length > 1 && safeHop(run, course, d)) {
      // (back through the stand: the first tick of the safe window this hop went in — none unsafe = the way was open all along: no wait)
      let g = -1;
      for (let j = ring.length - 2; j >= 0; j--) if (!safeHop(ring[j], course, d)) { g = ring[j].t + 1; break; }
      if (g >= 0) {
        const dl = run.t - g;
        w++;
        if (dl <= 1) z++;
        if (dl <= HOLD.maxDelay) hist.set(dl, (hist.get(dl) || 0) + 1);
      }
    }
    step(run, course, d);
  }
  let m = 0, md = -1;
  for (const [k, c] of hist) if (c > m || (c === m && k < md)) { m = c; md = k; }
  return { w, m, md, z };
}

export const tooPerfect = s => !!s && s.w >= HOLD.from && s.m / s.w >= HOLD.share;
/** THE HELD LIST's words (the /admin row): which line a held run crossed */
export const holdWhy = s => `${s.m} OF ${s.w} WAITS WENT ${s.md} TICK${s.md === 1 ? '' : 'S'} AFTER THE GAP OPENED (THE LINE: ${Math.round(HOLD.share * 100)} % FROM ${HOLD.from})`;
