// BEN'S ANSWERS (the owner, Dec 21 — docs/games/plan.md; docs/progression.md "THE BOARDS") — THE STORED ALL TIME ROWS CORRECTED, ONCE: a daily's ALL
// TIME average counts only the days that daily was ON (core/daily-days.js) — a row is written at its player's own finish, so every row from before
// the fix would keep the old number until that player's next run ("existing rows are corrected without waiting"). The first reader of a paired
// daily's ALL TIME board after the deploy (lb.js#topRows / rankOf — every reader goes through them) runs this; then a memo, one marker read a cold function.
//   · ONLY lb/daily-{game}/all — the six games that play every other day; the others' numbers do not move. pstats/ (the points, the days) is READ only.
//   · A row that isn't there stays away (under 10 days, hidden, opted out): a value is only ever replaced (a transaction).
//   · A finish landing meanwhile: the tally is read again after the write — moved → done again. SAFE TWICE: the value is computed, never added to.
//   · A failure = no marker: the board is still served, the next reader tries again.
import { ref, val } from './fb.js';
import { overallValues } from '../../js/core/overall.js';
import { ALT_PAIRS } from '../../js/core/alt-pairs.js';

export const MARK = 'rl/zz_alltime1';   // (`zz_` — kept by the rl/ prune)
export const GAMES = Object.freeze(ALT_PAIRS.flatMap(p => p.games));
const BATCH = 25;
let done = false, running = null;
export const forgetAllTime = () => { done = false; running = null; };

/** ONE stored row → true (its number moved) */
async function fixRow(game, pid, now) {
  const tally = () => val(`pstats/${pid}/dp/a/g/${game}`);
  let t = await tally(), moved = false;
  for (let k = 0; t && k < 4; k++) {
    const want = overallValues({ dp: { a: { g: { [game]: t } } } }, now)[`daily-${game}`].all;
    if (want == null) return moved;
    await ref(`lb/daily-${game}/all/${pid}`).transaction(cur => { if (cur == null) return cur; if (cur !== want) moved = true; return want; });
    const again = await tally();
    if (JSON.stringify(again) === JSON.stringify(t)) return moved;
    t = again;
  }
  return moved;
}

/** every stored row of the paired dailies → { rows, moved } */
export async function fixAllTime(now = Date.now()) {
  let rows = 0, moved = 0;
  for (const game of GAMES) {
    const pids = Object.keys((await val(`lb/daily-${game}/all`)) || {});
    rows += pids.length;
    for (let i = 0; i < pids.length; i += BATCH) moved += (await Promise.all(pids.slice(i, i + BATCH).map(pid => fixRow(game, pid, now)))).filter(Boolean).length;
  }
  return { rows, moved };
}

/** THE ONE CALL a reader makes before it reads `board` · `period` (awaited: nobody sees the old numbers) */
export function allTimeIfDue(board, period, now = Date.now()) {
  if (done || period !== 'all' || !GAMES.some(g => board === `daily-${g}`)) return Promise.resolve(null);
  if (!running) running = (async () => {
    if (await val(MARK)) { done = true; return null; }
    const r = await fixAllTime(now);
    await ref(MARK).set({ t: now, ...r });
    done = true;
    return r;
  })().catch(e => { console.warn('alltime-fix', e && e.message); return null; }).finally(() => { running = null; });
  return running;
}
