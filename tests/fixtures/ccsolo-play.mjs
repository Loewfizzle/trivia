// COAST CLEAR ANY TIME — a run's moves on a known board (the tests play the harbor with its searchlights in sight). PURE.
import { applyMove, countsOf, freshState } from '../../js/games/coastclear/logic.js';
/** → the moves that open `safe` squares (all of them = a clear) after `spots` searchlights were dug, one by one */
export function movesOf(board, { spots = 0, safe = Infinity, last = null } = {}) {
  const counts = countsOf(board), out = []; let st = freshState(board, counts), n = 0;
  const put = i => { const r = applyMove(board, counts, st, { kind: 'dig', cell: i }); if (r.refused || !r.changed) return false; st = r.st; out.push(`d${i}`); return true; };
  for (const i of [...board.lights].slice(0, spots)) put(i);
  for (let i = 0; i < board.w * board.h && n < safe && !st.done; i++) if (!board.lights.includes(i) && !st.open.has(i) && put(i)) n++;
  for (const i of last || []) put(i);
  return { moves: out, st };
}
/** a CAUGHT run: `safe` digs that open water, then three searchlights */
export const caughtMoves = (board, safe) => movesOf(board, { safe, last: [...board.lights].slice(0, 3) }).moves;
