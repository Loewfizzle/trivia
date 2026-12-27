// GLOW WORDS ANY TIME — THE CARTRIDGE (docs/glow.md "ANY TIME"; THE CONTRACT: docs/cartridge.md): the daily's game whenever you like, alone (one round) or with friends (three).
// A THIN one: the machine, the board, the rules + the sounds are ../glow/'s; here are the rounds, the screen round them and the phone's ends of the server's check. The daily keeps
// its own id, records + cards: this one is `glowany`.
import { state } from '../../store.js';
import { createGame, nextStep, nextRun } from './director.js';
import { gameStandings } from './logic.js';
export * from './meta.js';
import { lazyView, gameSheets } from '../lazy-view.js';
import { lazyImport } from '../../ui/lazy-import.js';
export { finalScene } from './podium.js';

export const createView = lazyView(() => lazyImport(import('./view.js'), './view.js'), gameSheets('glow'));
/** the server's two nodes of this match (no phone writes them): its boards, and the words as judged · with friends: + how many words each has (the squares: live.js) */
export const livePaths = g => ({ boards: `gwb/${g.matchId}`, words: `gw/${g.matchId}`, ...(g.rounds > 1 ? { counts: `gwl/${g.matchId}` } : {}) });
export async function start({ matchId, participants, now }) {
  const ids = Object.keys(participants || {});
  if (!ids.length || ids.length > 8) return null;
  return createGame({ matchId, participants, names: Object.fromEntries(ids.map(u => [u, String(((state.players || {})[u] || {}).name || 'GHOST')])), now });
}
export function prepare() { /* the server deals */ }
export const step = (game, { now, live }) => nextStep(game, { now, boards: (live && live.boards) || null, words: (live && live.words) || null });
export const soloAgain = (game, { matchId, now }) => nextRun(game, { matchId, now });
/** THE WALK INSIDE, every phone: the machine's picture for the look that is on, and the three letters' faces */
export function preload() {
  const day = document.body.dataset.look === 'day';
  lazyImport(import('../glow/art.js'), '../glow/art.js').then(({ PICS }) => { const p = PICS[day ? 'day' : 'night'], w = Math.min(520, innerWidth) * Math.min(3, devicePixelRatio || 1); return fetch(w > 900 ? p.src : p.src2); }).catch(() => {});
}
/** its pop-up is open: the screen on its way + the best in the small line */
export function ahead() { createView.warm(); lazyImport(import('./card.js'), './card.js').then(C => C.fillCard()).catch(() => {}); }
export const shareOk = () => false;
export const finalRanks = game => gameStandings(game).map(r => ({ uid: r.uid, rank: r.rank }));
/** THE MUSIC FOLLOWS THE LOOK, as the daily's */
export { lookMusic as musicFor } from '../../daily/end.js';
