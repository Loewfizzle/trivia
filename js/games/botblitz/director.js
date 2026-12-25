// BOT BLITZ — THE DIRECTOR (P4A — docs/botblitz.md "THE GAME"). PURE. SOLO only: `play` at once, `final` when this phone says its run is over (`game/x/{uid}` = what its
// own screen shows). NOTHING HERE COUNTS: the server replays the log it was sent (api/_lib/botblitz.js) — this only lets the console go on (PLAY AGAIN, CITY).
import { NONE } from './logic.js';

export const createGame = ({ matchId, participants, now }) => ({ id: 'botblitz', matchId, settings: {}, participants, mode: 'solo', phase: 'play', phaseStartAt: now, playAt: now });
const row = x => (x && typeof x === 'object' ? { ...NONE, s: Number(x.s) || 0, t: Number(x.t) || 0, p: Number(x.p) || 0, z: Number(x.z) || 0 } : { ...NONE });
const end = (game, now) => ({ phase: 'final', phaseStartAt: now, endAt: now, results: Object.fromEntries(Object.keys(game.participants || {}).map(u => [u, row(game.x && game.x[u])])) });
/** → a patch, or null */
export function nextStep(game, { now }) {
  if (!game || game.phase !== 'play') return null;
  const ids = Object.keys(game.participants || {});
  return ids.length && ids.every(u => game.x && game.x[u]) ? end(game, now) : null;
}
export const endNow = (game, { now }) => (game && game.phase === 'play' ? end(game, now) : null);
/** PLAY AGAIN (games/kit/again.js): the next run, a match of its own */
export const nextRun = (game, { matchId, now }) => (game && game.phase === 'final' && matchId ? createGame({ matchId, participants: game.participants, now }) : null);
