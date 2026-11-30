// PRISM DROP module entry (see games/registry.js for the contract).
import { createGame, nextStep, nightBonus as bonus } from './director.js';
import { LEAD_MS, SONGS_PER_MATCH, playlistAt, standings, cleanSettings, dealSongs, dayPos, setForLook, setOfSong, matchTiming, playlistAdvance } from './logic.js';
// (SHELL 2.0 B1 — THE THIN META: DEFAULT_SETTINGS, MIN_PLAYERS, OPTIONS, estimateMinutes, MUSIC, the banner, the chat's lock — meta.js)
export * from './meta.js';
import { loadManifest, loadSong } from './songs.js';
import { state } from '../../store.js';
import { lazyView, gameSheets } from '../lazy-view.js';
import { markUsed } from '../kit/night.js';
import { pickPaper } from './crayon.js';
import { dealSkin, soloSkin } from './skin-deal.js';
import { settings as phoneSettings, updateSettings } from '../../audio/settings.js';
import { currentLook, resolveLook, sunUpNow } from '../kit/look.js';
import { lazyImport } from '../../ui/lazy-import.js';

/** (PD-5A — THE HOST's SET) the look THIS phone resolves now: its THE GAME LOOK choice, AUTO = the real sun → 'day' | 'night' */
async function lookNow(ms) {
  const choice = currentLook();
  return resolveLook(choice, choice === 'auto' ? await sunUpNow(ms) : true);
}

export const createView = lazyView(() => lazyImport(import('./view.js'), './view.js'), gameSheets('prism'));
// the match plays its own songs (synced to the server clock, through a filter for the danger/duel effects)

// (PFIX-B: + the attack queues — the director credits a KO only to a sender whose attack is really in the victim's queue)
export const livePaths = g => ({ boards: `prism/${g.matchId}`, calls: `prismcall/${g.matchId}`, queues: `prismq/${g.matchId}` });

function newSeed() {
  const a = new Uint32Array(2);
  crypto.getRandomValues(a);
  return [...a].map(x => x.toString(36)).join('');
}

export async function start({ matchId, settings, participants, now, used }) {
  const s = cleanSettings(settings, Object.keys(participants || {}).length);   // (PD-2: one player never plays BATTLE)
  const songs = await loadManifest().catch(() => []);
  // the room's playlist: one seeded shuffle per room session and per SET, continuing match after match (PD-5A: the HOST's look picks the
  // set — stored in the game; every phone plays it, whatever it draws)
  const pm = (state.meta && state.meta.prism) || {};
  const roomSeed = pm.seed || newSeed();
  const set0 = setForLook(await lookNow(now).catch(() => 'night'));
  const usedP = (used && used.prism) || {};
  const pos = set => (set === 'day' ? dayPos(usedP) : pm.n || 0);
  const count = s.mode === 'rush' ? 1 : SONGS_PER_MATCH;
  const deal = dealSongs({ manifest: songs, set: set0, roomSeed, pos: pos(set0), count });
  const { set, songs: list, sd, cu, ff } = deal;
  const pl0 = pos(set);
  const songStartAt = now + LEAD_MS;
  // GO + SCORE RUSH's end on the first song's grid (its cue-in included — logic.js#matchTiming)
  const doc0 = list.length ? await loadSong(list[0]).catch(() => null) : null;
  const { playStartAt, endAt } = matchTiming({ songStartAt, doc0, cue0: cu ? cu[0] / 1000 : 0, sd0: sd[0] || 0, hasSongs: list.length > 0 });
  const seed = newSeed();
  // (PD-4 — THE PAPER: the host deals one page per match — the same for everyone, a different one every match; the night's memory remembers it)
  const paper = pickPaper(seed, (used && used.prism) || {});
  // (SKINS 1 — THE SKIN COUNTER: ONE k a match, stored on the game — every phone draws pool[k % its pool] (skins.js#skinOf). A ROOM's = the
  //  host's deal, +1 a match, from the night's memory (`sk<k>`); a SOLO run's (PLAY NOW / a room of one) = the PLAYER's own counter — this
  //  phone's settings, +1 a run)
  const soloRun = Object.keys(participants || {}).length === 1;
  let sk, skKey = null;
  if (soloRun) { const r = soloSkin(phoneSettings.prismSkinK); sk = r.k; updateSettings({ prismSkinK: r.next }); }
  else { const d = dealSkin(seed, (used && used.prism) || {}); sk = d.k; skKey = d.key; }
  const game = { ...createGame({
    matchId, settings: s, participants, now, seed, songs: list, sd, pl0,
    songStartAt, playStartAt, endAt, set, cu, ff,
  }), pp: paper.i, sk };
  // (PFIX-B — optional 12: the playlist moves past this match's first song NOW — an END GAME never deals it again; a room's first match also
  //  stores the room's seed + the NIGHT position it left)
  const $room = { ...markUsed('prism', skKey ? [paper.key, skKey] : [paper.key]), ...(pm.seed ? {} : { 'meta/prism': { seed: roomSeed, n: pm.n || 0 } }) };
  if (list.length) Object.assign($room, set === 'day' ? playlistAdvance('day', pl0) : playlistAdvance('night', pl0, pm.seed ? null : roomSeed));
  return { ...game, $room };
}

export function prepare() { /* nothing to top up: every phone runs its own board */ }

/** THE PRELOAD (PD-1 — docs/cartridge.md THE PRELOAD BUDGET, ≤ 1.5 MB): on every phone during the walk inside — the songs' manifest + the FIRST
 *  song's analysis (beat grid, key, world: ~5 KB), predicted from the room's playlist (meta/prism); a room's first match (no playlist yet —
 *  the host deals it at the start) takes all five (~25 KB). The worlds are shaders in code (worlds.js — in the view's module graph, already
 *  preloaded by js/games/preload.js); the song FILE itself (1.8–3.2 MB) is NOT preloaded — it streams in at the start (docs/prism.md). */
export function preload() {
  // (PD-5A: the set is the HOST's look — predicted here from this phone's: a room plays the same set as most of its phones' clocks)
  return Promise.all([loadManifest(), lookNow(Date.now()).catch(() => 'night')]).then(([songs, look]) => {
    const set = setForLook(look);
    const ids = songs.filter(x => setOfSong(x) === set).map(x => x.id);
    const pm = (state.meta && state.meta.prism) || {};
    const used = (state.meta && state.meta.used && state.meta.used.prism) || {};
    const pos = set === 'day' ? dayPos(used) : pm.n || 0;
    const first = pm.seed && ids.length ? playlistAt(set === 'day' ? `${pm.seed}:day` : pm.seed, pos, ids) : null;
    return Promise.all((first ? [first] : ids).map(id => loadSong(id).catch(() => null)));
  }).catch(() => null);
}

export const step = (game, { now, live, online }) => nextStep(game, { now, online, presence: state.presence, players: state.players, live });
/** THE DROP B add-on — A SOLO RUN PAUSES WHILE HIDDEN (logic.js): host.js calls these on the solo room's own phone (the host) — PURE patches */
export { soloPause, soloResume } from './logic.js';

export const finalRanks = game => standings(game).map(r => ({ uid: r.uid, rank: r.rank }));
// PLAY NOW's add-on — SHARE YOUR RUN: the console's solo podium offers SHARE when a cartridge has this (a lazy share.js draws the card ON THE
// PHONE through the kit's frame — js/games/kit/share-run.js) → 'shared' | 'saved' | 'copied' | 'none' | 'failed'
export const shareRun = (game, state) => lazyImport(import('./share.js'), './share.js').then(m => m.shareRun(game, state));
export const warmShare = (game, state) => lazyImport(import('./share.js'), './share.js').then(m => m.warmShare(game, state));   // (PRISM WRAP — built before the tap)
export const nightBonus = bonus;

// (PD-1 — THE CONSOLE'S PODIUM: PRISM draws only the BODY inside the console's frame — docs/cartridge.md D8)
export { finalScene } from './victory.js';
/** THE END-SCREEN BOARD (THE END-BOARD SWITCH-ON, Nov 27 — ui/end-board.js): SCORE RUSH (its board prism-rush — BEST SCORE, in POINTS) — solo =
 *  the board's TOP 3 (☐ FRIENDS ONLY), a match = its own TOP 3 · no AVG. BATTLE + SURVIVAL have no board: their end screens as they were.
 *  PRISM WRAP (Ben, Nov 30): a SOLO SCORE RUSH run COUNTS on it — the same song, rules + server bound (core/boards.js `both`) */
export const END_BOARD = Object.freeze({ b: 'prism-rush', word: 'POINTS', on: g => !!(g && g.settings && g.settings.mode === 'rush') });

// (THE CARTRIDGE PLUG's chat lock + BANNER_NAME + OPTIONS: meta.js)
