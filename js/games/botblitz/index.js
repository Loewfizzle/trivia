// BOT BLITZ — THE CARTRIDGE (P4A — docs/botblitz.md "THE GAME"; THE CONTRACT: docs/cartridge.md). HIDDEN until its go-live (config.js: `preview`): the owner's phone only.
// SOLO only. The run, its picture + its end card are the stage's (stage.js — the lab runs the same file); the server checks every run (api/_lib/botblitz.js).
import { createGame, nextStep, nextRun, endNow as endNow0 } from './director.js';
import { gameStandings } from './logic.js';
export * from './meta.js';
import { lazyView } from '../lazy-view.js';
import { lazyImport } from '../../ui/lazy-import.js';

/** THE MUSIC: the site's own (the late-night songs), the run + its end card: no file of its own */
export const musicFor = () => ['mood:late', 'menu'];
export const createView = lazyView(() => lazyImport(import('./screen.js'), './screen.js'), ['botblitz'], { needs: globalThis.__nsViewNeeds ? globalThis.__nsViewNeeds.importMaps('BOT BLITZ') : null });
/** the server's own stamp of the run (rooms/{CODE}/bb — no phone writes it, the log beside it is never read here) */
export const livePaths = g => ({ go: `bb/${g.matchId}/${Object.keys(g.participants || {})[0]}/go` });
/** ONE player (two or more: refused — there is no match yet) */
export const start = async ({ matchId, participants, now }) => (Object.keys(participants || {}).length === 1 ? createGame({ matchId, participants, now }) : null);
export function prepare() { /* the phone runs its own road */ }
export const step = (game, { now }) => nextStep(game, { now });
export const endNow = endNow0;
/** at the game start: the sounds' bytes into the cache — fetch, never build */
export function preload() { lazyImport(import('./sfx.js'), './sfx.js').then(S => S.fetchSounds()).catch(() => {}); }
/** its card is open (P4D — THE FIRST START): its modules, three.js, the first sky + the leader on their way before the tap */
export function ahead() { createView.warm(); lazyImport(import('three'), 'three').catch(() => {}); lazyImport(import('./needs.js'), './needs.js').then(N => N.ahead()).catch(() => {}); }
export const soloAgain = (game, { matchId, now }) => nextRun(game, { matchId, now });
/** no share card yet (the next pass) */
export const shareOk = () => false;
export { END_BOARD } from './lines.js';
export const finalRanks = game => gameStandings(game).map(r => ({ uid: r.uid, rank: r.rank }));
