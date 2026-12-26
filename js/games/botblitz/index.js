// BOT BLITZ — THE CARTRIDGE (P4A — docs/botblitz.md "THE GAME"; THE CONTRACT: docs/cartridge.md). HIDDEN until its go-live (config.js: `preview`): the owner's phone only.
// SOLO only. The run, its picture + its end card are the stage's (stage.js — the lab runs the same file); the server checks every run (api/_lib/botblitz.js).
import { createGame, nextStep, nextRun, endNow as endNow0 } from './director.js';
import { gameStandings } from './logic.js';
export * from './meta.js';
import { lazyView, loadSheet } from '../lazy-view.js';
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
/** at the game start: the first sky + the leader on their way (feed.js — once a page: what is on its way is not asked for again) — fetch, never build */
export function preload() { files(); }
const files = () => lazyImport(import('./feed.js'), './feed.js').then(F => F.ahead()).catch(() => {}), tap = () => lazyImport(import('./card-tap.js'), './card-tap.js').then(T => T.keepTap(document.querySelector('.nd-card[data-game="botblitz"]'))).catch(() => {}), picture = () => lazyImport(import('./loading.js'), './loading.js'), city = () => lazyImport(import('../../ui/city-hold.js'), '../../ui/city-hold.js');
/** its card is open (P4D, P4E — THE FIRST START): the loading picture, its modules, three.js, the first sky + the leader, then the mothership, on their way before the tap */
export function ahead() { tap(); picture().catch(() => {}); loadSheet('botblitz'); city().catch(() => {}); createView.warm(); lazyImport(import('three'), 'three').catch(() => {}); files(); }
/** PLAY NOW was tapped (host.js#playSolo): the dark blue at once, the loading picture on it, the city rests, the game is built under it while the room is made → { off() } a start that failed takes it all away */
export function atTap() {
  const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0b1230'; document.body.append(el); document.body.classList.add('bb-tap');
  let gone = false, wake = null, E = null, P = null; const at = performance.now(); const rest = () => { document.body.classList.remove('bb-tap'); if (wake) wake(); wake = null; };
  city().then(C => { if (!gone) wake = C.holdCity(); }).catch(() => {});
  picture().then(async L => {
    if (gone) return; P = L.createLoading(document.body, { el, sheet: loadSheet('botblitz') }); L.tap.pic = P; L.tap.at = at;
    await createView.warm(); P.set('code', 0.6); const S = await lazyImport(import('./screen.js'), './screen.js'); if (gone) return; E = S.ahead(); P.set('code', 1);
  }).catch(e => { console.warn('botblitz at the tap', e); if (P) P.off(); el.remove(); });
  return { off() { if (gone) return; gone = true; rest(); if (E) E.off(); if (P) P.off(); el.remove(); }, on() { setTimeout(rest, 1500); } };   // (by then the city is gone)
}
export const soloAgain = (game, { matchId, now }) => nextRun(game, { matchId, now });
/** no share card yet (the next pass) */
export const shareOk = () => false;
export { END_BOARD } from './lines.js';
export const finalRanks = game => gameStandings(game).map(r => ({ uid: r.uid, rank: r.rank }));
