// COAST CLEAR ANY TIME — THE RULES of its own (docs/coastclear.md "ANY TIME"), PURE: the phone and the server run this same file. The harbor, the moves
// and the penalties are the daily's (../coastclear/logic.js); here are the three levels, the board of a seed, what a run was, and the best per level.
import { rngFrom } from '../../core/rng.js';
import { makeBoard } from '../coastclear/maker.js';
import { applyMove, countsOf, freshState, parseMove, fmtClock, safeCount, MAX_SPOTS, SPOT_S } from '../coastclear/logic.js';

/** a change of the levels / the maker / the moves = a new number: a run started on the old rules is refused, never judged on another board */
export const RULES = 1;
/** THE THREE LEVELS (the owner, Dec 26): the same 9 × 12 harbor, more searchlights · `k` = its letter in the account's stats · minDigs / minHard = maker.js */
export const LEVELS = Object.freeze({
  easy: Object.freeze({ k: 'e', name: 'EASY', lights: 12, make: Object.freeze({ lights: 12, minDigs: 18 }) }),
  normal: Object.freeze({ k: 'n', name: 'NORMAL', lights: 18, make: Object.freeze({ lights: 18 }) }),
  expert: Object.freeze({ k: 'x', name: 'EXPERT', lights: 24, make: Object.freeze({ lights: 24, minHard: 3 }) }),
});
export const isLevel = lv => typeof lv === 'string' && Object.hasOwn(LEVELS, lv);
/** a seed + a level → its board, the same on every phone and on the server */
export const boardOf = (seed, lv) => makeBoard(a => rngFrom(`${seed}:${lv}:${a}`), { max: 20000, ...LEVELS[lv].make }).board;

/** A CAUGHT run counts only after 20 s AND 10 digs that opened something (three quick wrong digs are no run); a CLEAR always counts */
export const COUNTS = Object.freeze({ ms: 20_000, digs: 10 });
export const worth = ({ out, ms, digs }) => out === 'clear' || (out === 'caught' && ms >= COUNTS.ms && digs >= COUNTS.digs);
/** the most moves a run can hold: every one opens a square or finds a light */
export const MOVES_MAX = 108;
/** the moves of a run played on its board → { out, spots, digs (the moves that opened water), safeLeft } | null (a move no run makes, or it is not over) */
export function playOf(board, moves) {
  if (!Array.isArray(moves) || !moves.length || moves.length > MOVES_MAX) return null;
  const counts = countsOf(board); let st = freshState(board, counts), digs = 0;
  for (const m of moves) {
    const r = applyMove(board, counts, st, parseMove(m));
    if (r.refused || !r.changed) return null;
    if (r.cells.length) digs++;
    st = r.st;
  }
  return st.done ? { out: st.out, spots: Math.min(MAX_SPOTS, st.lit.length), digs, safeLeft: safeCount(board) - st.open.size } : null;
}
/** the time the end screen shows, in whole seconds: the clock at the last dig + 30 s a searchlight (../coastclear/logic.js#finalMs's own sum) */
export const secondsOf = (ms, spots) => Math.round(Math.max(0, ms) / 1000) + SPOT_S * spots;

/** 101 → "1:41" */
export const clockOf = s => fmtClock(1000 * s);
/** the end screen's BEST line from the server's answer */
export const bestLine = r => (!r ? '' : r.first && r.nb ? `YOUR FIRST ${LEVELS[r.lv].name} CLEAR` : r.nb ? `NEW BEST · WAS ${clockOf(r.was)}` : r.best ? `BEST ${clockOf(r.best)}` : '');

/** what the server's report reads of a run: { o, lv, s, sp, d, t, w } | { bad } → its row (one player: never a win, never a placing) */
const rowOf = (game, uid) => ((game.results || {})[uid]) || {}, orderOf = r => (r.o === 'clear' ? 0 : 1e6) + (Number(r.s) || 0);
export const gameStandings = game => Object.keys((game && game.participants) || {}).map(uid => ({ uid, k: orderOf(rowOf(game, uid)), score: Number(rowOf(game, uid).d) || 0 })).sort((a, b) => a.k - b.k).map((r, i, all) => ({ uid: r.uid, rank: 1 + all.filter(x => x.k < r.k).length, score: r.score }));
export const ccPlayed = r => !!r && !r.bad && worth({ out: r.o, ms: Number(r.t) || 0, digs: Number(r.d) || 0 });
