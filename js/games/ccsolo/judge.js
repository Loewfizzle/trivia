// COAST CLEAR ANY TIME — THE PHONE'S OWN JUDGE (docs/coastclear.md "ANY TIME"): the shape of ../coastclear/judge.js, answered on the phone at once — it
// holds the board, so no dig ever waits for a line. PURE but for the clock it is given. It never speaks to /api/daily.
import { serverAct, runView } from '../coastclear/logic.js';
import { boardOf } from './logic.js';

/** begin() → the run { seed, lv, st, mv, e?, o? } (a new one, or the one kept on this phone) · kept(run) after every move that counts · over(run) once */
export function createLocalJudge({ begin, kept, over, now = () => Date.now() }) {
  let run = null, board = null;
  const act = (what, args) => {
    const at = now(), r = serverAct(board, { st: run.st, mv: run.mv, ...(run.e ? { e: run.e, o: run.o } : {}) }, what, args, at);
    if (r.refused) return { refused: r.refused };
    if (r.record) { run = { ...run, mv: r.record.mv, ...(r.record.e ? { e: r.record.e, o: r.record.o } : {}) }; kept(run); if (run.e) over(run); }
    return { ...r.resp, now: at };
  };
  return {
    async start() {
      const t = now();
      if (!run) { run = await begin(); board = boardOf(run.seed, run.lv); }
      const at = now();
      // (`took` = all of it: the wait is no line whose half must be guessed — the clock is this phone's own)
      return { startedAt: run.st, done: null, day: null, run: runView({ st: run.st, mv: run.mv, ...(run.e ? { e: run.e, o: run.o } : {}) }, board), now: at, took: at - t };
    },
    dig: async cell => act('dig', { cell }),
    chord: async (cell, buoys) => act('chord', { cell, buoys }),
    pause: async () => ({ paused: false, pauses: 0, pausedMs: 0 }),   // (no pause: the clock runs on)
    resume: async () => ({ paused: false, pauses: 0, pausedMs: 0 }),
    finish: async () => ({ score: null }),
  };
}
