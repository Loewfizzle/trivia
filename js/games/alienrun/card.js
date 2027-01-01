// THE ALIEN RUNNER — THE END CARD'S ONE LINE (R7 — docs/alienrun.md "THE END CARD"): how close he was. Pure; the first one that fits, or nothing. Never in a practice run (lab.js asks only then).
import { HZ, M, NY, STAGES } from './tuning.js';
import { SEG, TRIP_LEN, speedAt } from './course.js';
import { SQUARE } from './places.js';

const NEAR = 10, STEPS = 20, CLOSE = 2;   // seconds to the next stage · to the red steps · percent under his best · so near his best that it goes before the stage
/** what he would have run into next + the seconds to it at normal speed (NEAR at most, the steps STEPS at most, else null). R9: in Times Square that is the foot of the red steps, never the moon behind them */
export function nextStage(d) {
  const at = d % TRIP_LEN, base = d - at, now = SEG.findIndex(s => at < s.to); let i = now + 1, to, name, most = NEAR; while (i < SEG.length && SEG[i].join) i++;   // (the crash is a part of the way to the farm)
  if (i >= SEG.length) { to = base + SEG[NY].from + Math.round(SQUARE.foot * M); name = 'THE STEPS'; most = STEPS; if (d >= to) return null; } else { to = base + SEG[i].from; name = STAGES[SEG[i].i].name; }
  let t = 0; for (let x = d; x < to; x += speedAt(x)) if (++t > most * HZ) return null; return { name, s: Math.max(1, Math.round(t / HZ)) };
}
/** score + best = this run's, the best before it */
export function nearLine(d, score, best) {
  const short = score < best ? `${(best - score).toLocaleString('en-US')} SHORT OF YOUR BEST` : ''; if (short && (best - score) * 100 <= best * CLOSE) return short;
  const n = nextStage(d); if (n) return `${n.name} ${n.name === 'THE STEPS' ? 'WERE' : 'WAS'} ${n.s} SECOND${n.s === 1 ? '' : 'S'} AWAY`;
  return short && (best - score) * 100 <= best * NEAR ? short : '';
}
