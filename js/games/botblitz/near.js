// BOT BLITZ — HOW CLOSE THE BOSS WAS (P4E, the owner — docs/botblitz.md "THE END CARD"): a run that ended at most a minute before him says so on its end card. Out of the road alone (the same speed
// every run rolls at), counted in whole ticks: he comes at 4:17 in every run (P4K). A picture's words, no rule: nothing of it is in the run, its score or its log.
import { TICK_HZ } from './tuning.js';
import { speedAt } from './army.js';
import { lineOf, firstOf, BOSS_K } from './course.js';

/** … this many seconds before him, no more */
export const CLOSE_S = 60;
const HIS = lineOf(firstOf(BOSS_K));
/** the ticks from here to his line (0 = he is there, or he was) · more than a minute = CLOSE_S's ticks + 1 */
export function ticksTo(y) { let n = 0; while (y < HIS && n <= CLOSE_S * TICK_HZ) { y += speedAt(y); n++; } return n; }
/** a run that is over → the seconds he was away, rounded up · 0 = say nothing (he was there, or too far away) */
export function bossAway(run) { if (!run || run.boss || run.ot) return 0; const n = ticksTo(run.y); return n > 0 && n <= CLOSE_S * TICK_HZ ? Math.ceil(n / TICK_HZ) : 0; }
export const awayLine = s => (s > 0 ? `THE BOSS WAS ${s} SECOND${s === 1 ? '' : 'S'} AWAY` : '');
