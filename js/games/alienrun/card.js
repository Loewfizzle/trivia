// THE ALIEN RUNNER — THE END CARD'S ONE LINE (R7 — docs/alienrun.md "THE END CARD"): how close he was. Pure; the first one that fits, or nothing. Never in a practice run (lab.js asks only then).
import { HZ, STAGES } from './tuning.js';
import { SEG, TRIP_LEN, speedAt } from './course.js';

const NEAR = 10;   // seconds to the next stage · percent under his best
/** the next stage he would have run into + the seconds to it at normal speed (NEAR at most, else null) */
export function nextStage(d) {
  const at = d % TRIP_LEN, now = SEG.findIndex(s => at < s.to); let i = now + 1; while (i < SEG.length && SEG[i].join && i < SEG.length - 1) i++;   // (the crash is a part of the way to the farm; after Times Square = the beam)
  if (i >= SEG.length) return null; const to = d - at + SEG[i].from; let t = 0; for (let x = d; x < to; x += speedAt(x)) if (++t > NEAR * HZ) return null; return { name: STAGES[SEG[i].i].name, s: Math.max(1, Math.round(t / HZ)) };
}
/** score + best = this run's, the best before it */
export function nearLine(d, score, best) {
  const n = nextStage(d); if (n) return `${n.name} WAS ${n.s} SECOND${n.s === 1 ? '' : 'S'} AWAY`;
  return score < best && (best - score) * 100 <= best * NEAR ? `${(best - score).toLocaleString('en-US')} SHORT OF YOUR BEST` : '';
}
