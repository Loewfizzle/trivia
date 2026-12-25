// BORDERLINE — THE CARTRIDGE (docs/borderline.md "A MATCH"; the contract: js/games/contract.js). BEING BUILT: hidden (config.js: playable false, preview true). A match = match/director.js, pure; one player = the lab's own path (solo.js),
// which never ends for the console. The DAILY is not here: daily-run.js.
import { state, subscribe } from '../../store.js';
import { usedOf } from '../kit/night.js';
import { lazyView, gameSheets } from '../lazy-view.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { GAME_ID } from './match/logic.js';
import { createGame, createSolo, nextStep, waitedFor, NODE } from './match/director.js';
import { rulesOf } from './match/rules-words.js';

export * from './meta.js';
export { finalRanks } from './match/logic.js';
export { finalScene } from './match/podium.js';
(globalThis.__nsHelp ||= {})[GAME_ID] = rulesOf;

export const createView = lazyView(() => lazyImport(import('./view.js'), './view.js'), gameSheets(GAME_ID), { needs: globalThis.__nsViewNeeds ? globalThis.__nsViewNeeds.importMaps('BORDERLINE') : null });

/** who has locked in (the step that is on: `true`, never what) · before the first question: whose maps are here */
const on = g => g.phase === 'play';
export const livePaths = g => (on(g) ? { done: `${NODE}/${g.matchId}/${g.k}` } : { ready: `${NODE}/${g.matchId}/ready` });
/** WHAT WAS PICKED (kit/seal.js): your own envelope, and the host's look at all of them once the step is closed */
export const sealed = g => (on(g) ? { picks: `${NODE}/${g.matchId}/${g.k}` } : {});

const MOST = 8;
const newSeed = () => [...crypto.getRandomValues(new Uint32Array(2))].map(x => x.toString(36)).join('');
export async function start({ matchId, settings, participants, now, used }) {
  const ids = Object.keys(participants || {}); if (!ids.length || ids.length > MOST) return null; if (ids.length === 1) return createSolo({ matchId, settings, participants, now });
  const names = Object.fromEntries(ids.map(u => [u, String(((state.players || {})[u] || {}).name || 'GHOST')])), night = used && typeof used === 'object' ? used : (state.meta && state.meta.used) || {};
  return createGame({ matchId, settings, participants, names, now, seed: newSeed(), used: usedOf({ used: night }, GAME_ID) });
}
export function prepare() { /* nothing to top up: the shared state holds the whole deal */ }
export function step(game, { now, live, online }) { const l = live || {}; return nextStep(game, { now, online: waitedFor(game, online, state.presence, now), ready: l.ready || {}, done: l.done || {}, picks: l.seal_picks || {} }); }

/** THE WALK INSIDE, every phone: the globe, America and the sounds at once, the match's five countries the moment the deal is known (js/games/borderline/maps.js finds them in the cache) */
export function preload() {
  const got = lazyImport(import('./maps.js'), './maps.js'), take = names => got.then(M => Promise.all(names.map(n => fetch(M.file(n)).then(r => r.arrayBuffer())))).catch(() => {});
  take(['world.bin', 'maps.json', 'world-id.png', 'lights.webp', 'relief.webp', 'usa.bin', 'usa.json', 'usa-sdf.webp', 'usa-lights.webp']); lazyImport(import('./sfx.js'), './sfx.js').then(S => S.fetchSounds()).catch(() => {});
  let off = null; const look = () => { const g = state.game; if (!g || g.id !== GAME_ID || g.phase === 'final') return false; if (g.keys) take(g.keys.c.split(' ').map(k => `c/${k}.bin`)); return true; }; if (look()) return;
  off = subscribe(() => { if (off && look()) { off(); off = null; } }); setTimeout(() => { if (off) { off(); off = null; } }, 15_000);
}
