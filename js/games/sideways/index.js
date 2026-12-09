// SIDEWAYS — THE CARTRIDGE (P4A — docs/sideways.md "THE GAME"; THE CONTRACT: docs/cartridge.md). PLAYABLE since THE GO-LIVE (Dec 6 — P5):
// every phone, never a TEST; THE SWITCH is ON (api/_lib/sideways.js#SIDEWAYS_COUNTS): judged by the server, then counted. SOLO (4A) +
// P4B: THE MATCH (2 – 8: ghosts on one road, THE CAP 4:00) + THE CONTROLLER. Loaded ON DEMAND (registry.js#loadGame) — never in the boot.
import { createGame, nextStep, nextRun, endNow as endNow0 } from './director.js';
import { nightBonus as bonus, MATCH_MAX } from './match.js';
import { currentLook, resolveLook, sunUpNow } from '../kit/look.js';
import { gameStandings } from './logic.js';
import { BOARD } from './lines.js';
import { musicSet } from './drive-music.js';
// (THE THIN META: its row in js/games/metas.js)
export * from './meta.js';
import { lazyView } from '../lazy-view.js';
import { lazyImport } from '../../ui/lazy-import.js';

// P5B — THE MUSIC: the game's OWN driving tracks (drive-music.js — its view plays them by THE GAME LOOK, from GO, under the end screen too):
// the console plays NOTHING over them — the match AND its podium (ownMusic, the contract's). `?music=0` = the old shared music below.
export const ownMusic = () => typeof location === 'undefined' || musicSet(new URLSearchParams(location.search)) !== 'old';
// THE MUSIC FOLLOWS THE LOOK (P3B's choice — now only `?music=0`): DAY = the DAY deck · NIGHT = the LATE NIGHT deck
export const musicFor = () => [typeof document !== 'undefined' && document.body && document.body.dataset.look === 'day' ? 'mood:day' : 'mood:late', 'menu'];
// (the stage's own sheets: css/sideways-lab.css — the stage — + css/sideways.css — the end screen, the cartridge's bits)
export const createView = lazyView(() => lazyImport(import('./screen.js'), './screen.js'), ['kit', 'sideways-lab', 'sideways'], { needs: globalThis.__nsViewNeeds ? globalThis.__nsViewNeeds.importMaps('SIDEWAYS') : null });
// THE PROOF NODE (rooms/{CODE}/sw/{matchId}/{uid} — proof.js): the host's podium + the screen read it live
export const livePaths = g => ({ runs: `sw/${g.matchId}` });

/** ONE player = THE SOLO RUN · 2 … 8 = THE MATCH (P4B — the look LOCKED: the host's AUTO / DAY / NIGHT for every phone, the whole match).
 *  (WHO may start it is the console's gate — the owner's phone only while the game is hidden; a late joiner WATCHES until REMATCH.) */
export async function start({ matchId, settings, participants, now }) {
  const n = Object.keys(participants || {}).length;
  if (n < 1 || n > MATCH_MAX) return null;
  return createGame({ matchId, settings, participants, now, seed: `stand-in:${matchId}`, look: n > 1 ? await hostLook() : '' });
}
const hostLook = () => sunUpNow(Date.now()).then(up => resolveLook(currentLook(), up), () => resolveLook(currentLook(), true));
export function prepare() { /* nothing to top up: the phone runs its own road */ }
export const step = (game, { now, live, code, online }) => nextStep(game, { now, live, code, online });
/** Call the Winner's game-night points (P4B) */
export const nightBonus = bonus;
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
/** NO SHARE when the card would mislead — an unproven run, my row refused · FIX A — S7 (b): a SOLO row with no GO (NOT COUNTED) or 0 corners */
export const shareOk = (game, me) => { const r = ((game && game.results) || {})[me] || {}; return !(game && game.unproven) && !r.bad && (Number(r.c) || 0) > 0 && (!game || game.mode !== 'solo' || Number(r.go) > 0); };
// THE END-SCREEN BOARD (ui/end-board.js — the podium's shared block): GLOBAL TOP 10 · FRIENDS ONLY, BEST + AVG
export const END_BOARD = Object.freeze({ b: BOARD, word: 'CORNERS', avg: true });
export const finalRanks = game => gameStandings(game).map(r => ({ uid: r.uid, rank: r.rank }));
