// SIDEWAYS — THE CARTRIDGE (P4A — docs/sideways.md "THE GAME"; THE CONTRACT: docs/cartridge.md). HIDDEN: a `preview` row — THE OWNER'S
// LIVE TEST (his phone only, labelled TEST); THE SWITCH is OFF (api/_lib/sideways.js#SIDEWAYS_COUNTS): judged, never counted. SOLO only —
// THE MATCH (ghosts on one road) + THE CONTROLLER are 4B. Loaded ON DEMAND (registry.js#loadGame) — never in the boot.
import { createGame, nextStep, nextRun, endNow as endNow0 } from './director.js';
import { gameStandings } from './logic.js';
import { BOARD } from './lines.js';
// (THE THIN META: its row in js/games/metas.js)
export * from './meta.js';
import { lazyView } from '../lazy-view.js';
import { lazyImport } from '../../ui/lazy-import.js';

// THE MUSIC FOLLOWS THE LOOK (P3B's choice): DAY = the DAY deck · NIGHT = the LATE NIGHT deck
export const musicFor = () => [typeof document !== 'undefined' && document.body && document.body.dataset.look === 'day' ? 'mood:day' : 'mood:late', 'menu'];
// (the stage's own sheets: css/sideways-lab.css — the stage — + css/sideways.css — the end screen, the cartridge's bits)
export const createView = lazyView(() => lazyImport(import('./screen.js'), './screen.js'), ['kit', 'sideways-lab', 'sideways'], { needs: globalThis.__nsViewNeeds ? globalThis.__nsViewNeeds.importMaps('SIDEWAYS') : null });
// THE PROOF NODE (rooms/{CODE}/sw/{matchId}/{uid} — proof.js): the host's podium + the screen read it live
export const livePaths = g => ({ runs: `sw/${g.matchId}` });

/** ONE player = THE SOLO RUN. A room of two or more can not start it yet (4B: THE MATCH) → null (COULD NOT START). (WHO may start it is
 *  the console's gate — the owner's phone only while the game is hidden.) */
export async function start({ matchId, settings, participants, now }) {
  const n = Object.keys(participants || {}).length;
  if (n !== 1) return null;
  return createGame({ matchId, settings, participants, now, seed: `stand-in:${matchId}` });
}
export function prepare() { /* nothing to top up: the phone runs its own road */ }
export const step = (game, { now, live, code }) => nextStep(game, { now, live, code });
export const endNow = endNow0;
/** every phone, at the game start: the sounds' bytes into the cache — fetch, never build */
export function preload() {
  lazyImport(import('./sfx.js'), './sfx.js').then(S => S.fetchSounds()).catch(() => {});
}
// PLAY AGAIN after a solo run — the console's INSTANT AGAIN: the next run is a match of its own
export const soloAgain = (game, { matchId, now }) => nextRun(game, { matchId, now });
export { finalScene } from './final.js';
/** SHARE: THE SHARE CARD (card.js — the run's staged hero frame, the corners, the perfects) on the site's share kit */
export { shareNow as shareRun } from './final.js';
/** NO SHARE when the card would mislead — an unproven run, my row refused */
export const shareOk = (game, me) => !(game && game.unproven) && !((((game && game.results) || {})[me] || {}).bad);
// THE END-SCREEN BOARD (ui/end-board.js — the podium's shared block): GLOBAL TOP 10 · FRIENDS ONLY, BEST + AVG
export const END_BOARD = Object.freeze({ b: BOARD, word: 'CORNERS', avg: true });
export const finalRanks = game => gameStandings(game).map(r => ({ uid: r.uid, rank: r.rank }));
