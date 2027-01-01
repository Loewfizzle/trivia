// THE ALIEN RUNNER — WHERE THINGS STAND THAT ARE NO PROPS (docs/alienrun.md "THE FLIGHT", "THE SOUNDS"): read by the picture (flight.js, view.js) and by the ears (ears.js), so both say the same. Pure.
import { M, FLIGHT } from './tuning.js';
import { SEG, TRIP_LEN } from './course.js';

/** the station's place, in meters into the stage: its mouth just behind the last satellite, its exit just behind the last door (without rows, an empty road: where they would be) */
export function stationOf(course, out = {}) {
  const len = SEG[FLIGHT].len / M; let s = -1, d = -1;
  for (const r of course.rows || []) if (r.s === FLIGHT) { const m = ((r.d % TRIP_LEN) - SEG[FLIGHT].from) / M; if (/[sS]/.test(r.l)) s = m; else if (/[lhm]/.test(r.l)) d = m; }
  out.course = course; out.m0 = (s < 0 ? len * 0.285 : s) + 9; out.m1 = Math.max(out.m0 + 60, (d < 0 ? len * 0.53 : d) + 3); return out;
}
/** a station door is shut this long before he is there (s) */
export const SHUT = 1.65;
/** the crash: he touches the ground, he leaps out (shares of the stage; OUT = engine.js#flying) */
export const DOWN = 0.15, OUT = 0.4;
/** a rock this near to him sideways as it goes by makes the force field flare (m) */
export const CLOSE = 2.9;
