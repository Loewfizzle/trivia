// COAST CLEAR ANY TIME — THE DIRECTOR (docs/coastclear.md "ANY TIME"). PURE. SOLO only: `play` at once, `final` when this phone says its run is over
// (`game/x/{uid}`). NOTHING HERE COUNTS: the server makes the board again and plays the moves again (api/_lib/ccsolo.js).
import { isLevel } from './logic.js';
const levelIn = s => (s && isLevel(s.mode) ? s.mode : 'normal');
/** the level rides in the match itself (the room's own settings list has no place for this game: NO_ROOM_SETTINGS) */
export const createGame = ({ matchId, participants, settings, now }) => ({ id: 'ccsolo', matchId, settings: { mode: levelIn(settings) }, participants, mode: levelIn(settings), phase: 'play', phaseStartAt: now, playAt: now });
const end = (game, now) => ({ phase: 'final', phaseStartAt: now, endAt: now, results: Object.fromEntries(Object.keys(game.participants || {}).map(u => [u, { o: game.x && game.x[u] ? String(game.x[u].o || '') : '' }])) });
/** → a patch, or null */
export function nextStep(game, { now }) {
  if (!game || game.phase !== 'play') return null;
  const ids = Object.keys(game.participants || {});
  return ids.length && ids.every(u => game.x && game.x[u]) ? end(game, now) : null;
}
export const endNow = (game, { now }) => (game && game.phase === 'play' ? end(game, now) : null);
/** PLAY AGAIN (games/kit/again.js): the next harbor of the same level, a match of its own */
export const nextRun = (game, { matchId, now }) => (game && game.phase === 'final' && matchId ? createGame({ matchId, participants: game.participants, settings: game.settings, now }) : null);
