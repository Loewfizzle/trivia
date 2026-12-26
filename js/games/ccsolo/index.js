// COAST CLEAR ANY TIME — THE CARTRIDGE (docs/coastclear.md "ANY TIME"; THE CONTRACT: docs/cartridge.md): the daily's game, alone, whenever you like, on
// three levels. HIDDEN (config.js: `preview`): the owner's phone only. A THIN one: the harbor, its rules, art + sounds are ../coastclear/'s; here are the
// levels, the phone's own judge and the two ends of the server's check. The daily keeps its own id, records + cards: this one is `ccsolo`.
import { createGame, nextStep, nextRun, endNow as endNow0 } from './director.js';
import { gameStandings } from './logic.js';
export * from './meta.js';
import { lazyView, gameSheets } from '../lazy-view.js';
import { lazyImport } from '../../ui/lazy-import.js';

export const createView = lazyView(() => lazyImport(import('./view.js'), './view.js'), gameSheets('coastclear'));
/** the one live path = the server's own stamp (rooms/{CODE}/cs — no phone writes it): nobody reads it, but the console directs a match only once a path has loaded (room.js#liveKey) */
export const livePaths = g => ({ go: `cs/${g.matchId}/${Object.keys(g.participants || {})[0]}/go` });
/** ONE player (two or more: refused) */
export const start = async ({ matchId, participants, settings, now }) => (Object.keys(participants || {}).length === 1 ? createGame({ matchId, participants, settings, now }) : null);
export function prepare() { /* the phone holds its own harbor */ }
export const step = (game, { now }) => nextStep(game, { now });
export const endNow = endNow0;
export const soloAgain = (game, { matchId, now }) => nextRun(game, { matchId, now });
/** its pop-up is open: the screen on its way + the bests in the small lines */
export function ahead() { createView.warm(); lazyImport(import('./card.js'), './card.js').then(C => C.fillCard()).catch(() => {}); }
export const shareOk = () => false;
export const finalRanks = game => gameStandings(game).map(r => ({ uid: r.uid, rank: r.rank }));
/** THE MUSIC FOLLOWS THE LOOK, as the daily's */
export { lookMusic as musicFor } from '../../daily/end.js';
