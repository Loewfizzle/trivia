// GLOW WORDS ANY TIME — THE DIRECTOR (docs/glow.md "ANY TIME"). PURE: the host's phone asks it four times a second; any phone that takes over goes on from
// the room. The SERVER deals every board and judges every word (api/_lib/glowany.js): `boards` = rooms/{CODE}/gwb/{match}, `words` = rooms/{CODE}/gw/{match},
// neither of them any phone can write. The host only says which round is on and what the standings show.
//   play (round r: its board is here, or on its way) → closed: everyone here is judged, or 4 s after the 80 → stand (10 s) → the next board is here → play → … → final
import { GAME_ID, NO_BOARD_MS, bestWord, isClosed, resultsOf, roundOf, roundsOf } from './logic.js';

export const createGame = ({ matchId, participants, names = {}, now }) => ({ id: GAME_ID, matchId, settings: {}, participants, names, mode: Object.keys(participants).length === 1 ? 'solo' : 'match', rounds: roundsOf({ participants }), r: 0, phase: 'play', phaseStartAt: now });

/** the match is over with the rounds it has */
const over = (game, now, patch = {}, res = game.res) => ({ ...patch, phase: 'final', phaseStartAt: now, endAt: now, results: resultsOf({ ...game, res }) });
const putAt = (list, r, v) => { const o = {}; for (const k of Object.keys(list || {})) if (list[k] != null) o[k] = list[k]; o[r] = v; return o; };

/** ctx = { now, boards, words } → a patch, { lobby }, or null */
export function nextStep(game, { now, boards = null, words = null }) {
  if (!game || game.id !== GAME_ID) return null;
  const r = Number(game.r) || 0, uids = Object.keys(game.participants || {});
  if (game.phase === 'play') {
    const B = boards && boards[r];
    if (!B) return now < game.phaseStartAt + NO_BOARD_MS ? null : r > 0 ? over(game, now) : uids.length === 1 ? null : { lobby: true };   // (alone: the screen says so and goes back itself)
    if (!isClosed(B, words, r, now)) return null;
    const row = Object.fromEntries(uids.map(u => [u, roundOf(words, u, r) || { p: 0, n: 0, lg: 0 }])), best = bestWord(words, uids, r), told = { [`res/${r}`]: row, ...(best ? { [`bw/${r}`]: best } : {}) };
    return r + 1 >= game.rounds ? over(game, now, told, putAt(game.res, r, row)) : { ...told, phase: 'stand', phaseStartAt: now };
  }
  if (game.phase === 'stand') return boards && boards[r + 1] ? { phase: 'play', r: r + 1, phaseStartAt: now } : now >= game.phaseStartAt + NO_BOARD_MS ? over(game, now) : null;
  return null;
}
/** PLAY AGAIN alone (games/kit/again.js): the next board, a match of its own */
export const nextRun = (game, { matchId, now }) => (game && game.phase === 'final' && matchId && Object.keys(game.participants || {}).length === 1 ? createGame({ matchId, participants: game.participants, names: game.names, now }) : null);
