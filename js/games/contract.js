// FIXES R2 — THE REVIEW B2 T5: THE CONTRACT's TABLES + THE CHECKER, out of the boot graph (js/games/cartridge.js keeps only the five readers
// the console needs at boot — ~10 KB of boot back, so JAYWALK's meta fits under the cap without a named raise). LOBBY 2.0 B — THE CARTRIDGE
// PLUG (the owner, Nov 1: "the 2.0 lobby is the NINTENDO CONSOLE, the mini games are the CARTRIDGES"): the ONE contract a game plugs into,
// written down as data + checked (tests/cartridge.test.mjs + the harbor's `cartridge` group + registry.js#loadGame on localhost run
// checkCartridge on every registered game). The console reads a game ONLY through it — never its id (tests grep the console for game ids).
// The full text: docs/cartridge.md (+ "THE GAME FRAME" — the `game` fields the console reads, and THE 3 S RULE). PURE (no DOM).
//
// A cartridge = js/games/<id>/ (logic + director + index + view — docs/match-kit.md), registered in games/registry.js + config.js GAMES
// (`playable` = the one switch). Its index.js exports:
import { LOOK_VALUES } from './cartridge.js';
export { LOOK_VALUES };
export const REQUIRED = Object.freeze({
  start: 'function',            // start({ code, matchId, settings, participants, now, used }) → Promise<game | null> — `now` = the moment the MATCH
                                //   begins (after the walk inside — core/room-show.js#START_MS); `used` = rooms/{CODE}/meta/used (OC1 — docs/cartridge.md)
  prepare: 'function',          // prepare(game, { code, host }) — idempotent, every host tick (asset / question top-ups, private host duties)
  step: 'function',             // step(game, { code, now, live, online }) → patch | { lobby: true } | null — the PURE director
  livePaths: 'function',        // livePaths(game) → { name: 'path/under/room' } — the player-written data to mirror into state.live
  createView: 'function',       // lazyView(() => import('./view.js'), gameSheets('<id>')) — { mount(el, state), update(state), unmount() }
  DEFAULT_SETTINGS: 'object',   // the options sheet's defaults
  OPTIONS: 'array',             // [{ key, label, type, choices, hint?, when?(onlineCount), tell? (every phone reads the choice at the start) }]
  estimateMinutes: 'function',  // estimateMinutes(settings, _, { players }?) → minutes (the options sheet's EST. MATCH LENGTH) — or a word (HE3: HOLD'EM's CASH → 'OPEN'); HE10: the connected count rides the optional third argument
  finalRanks: 'function',       // finalRanks(game) → [{ uid, rank }] — GAME NIGHT's points, THE WINNER's BANNER, the night's champion
});
export const OPTIONAL = Object.freeze({
  MUSIC: 'any',                 // its music id / playlist (audio/music.js) — null = no music (the song is the music)
  musicFor: 'function',         // musicFor(game) → [track, fallback] — a track that changes during the match
  FINAL_MUSIC: 'string',        // its podium music (default: the victory playlist)
  MIN_PLAYERS: 'number',        // more than the app-wide minimum (DOUBLE AGENT: 4)
  SOLO: 'boolean',              // true = one player may start it (THE SOLO LANE — SHELL 2.0 B1) — the console's minimum drops to 1
  SOLO_RUNS: 'array',           // PD-6: [{ mode, label, sub }] — THE GAME CARD's solo tubes (the first the MAIN); none = PLAY NOW
  nightBonus: 'function',       // nightBonus(game) → { uid: points } — game-night points that aren't a placing (PRISM DROP's Call the Winner)
  sealed: 'function',           // THE SEAL (kit/seal.js): sealed(game) → { name: 'node/{m}/{key}' } — the round's secrets
  chatLocked: 'function',       // chatLocked(game, uid, live) → true while this player is actively playing (no chat) — the chat asks the game
  CHAT_CHIPS: 'array',          // its own quick replies (≤ 4 short strings) on the chat's chips row while it runs
  BANNER_NAME: 'string',        // its name on THE WINNER's BANNER PLANE (default: config.js GAMES name)
  rematchSettings: 'function',  // rematchSettings(settings, lastGame) → the settings a REMATCH uses (default: the same)
  preload: 'function',          // preload({ settings, host }) — called on EVERY phone at the game start (the ~5 s start, 3 s for a rematch — THE PRELOAD BUDGET below): fetch its
                                //   pools / sounds / fonts so the view is ready when the push through the door ends (its view module +
                                //   stylesheets are warmed by the console itself). Everything a game needs loads ONLY when it is played.
  ahead: 'function',            // ahead() — BOT BLITZ P4D: its GAME CARD is open: begin fetching what its first screen needs (fetch, never build); a tap later the start is quicker
  atTap: 'function',            // atTap() → { on(), off() } — BOT BLITZ P4E: PLAY NOW was tapped and the cartridge is here already: it puts its OWN first picture over the city + builds under it; the start then has no walk inside (room-show.js 'inplace'). on() = the match is written, off() = the start failed: take it all away
  liveTrees: 'array',           // LAST MILE — the names in livePaths that are PROOF TREES ({ uid: { …, c: [chunks] } }): mirrored in place, chunk by chunk (core/room-logic.js#mirrorTree)
  finalScene: 'function',       // SHELL 2.0 A — finalScene(el, game, state): the game draws its own BODY inside the console's podium frame
                                //   (ui/final.js — the console keeps the XP box, the moment + the card reveal, BACK TO THE ROOM)
  daily: 'object',              // THE DAILY PLUG-IN (ships OFF — THE DAILY MODULE switches the dailies on): see DAILY below
  LOOKS: 'array',               // OC1 — its looks (default both); ONE = always that look, the setting shows LOCKED (lookLockOf; docs/cartridge.md)
  ownMusic: 'function',        // SIDEWAYS P5B — ownMusic(game) → true = the view plays the game's OWN music (THE DROP's ownMusic, for a cartridge): the console plays NOTHING — the match AND its podium (no fanfare over it)
  OWN_VICTORY_SOUND: 'boolean', // FRIENDS B (B2) — true = its body plays its OWN winner sound: the console's podium sting is skipped (OVERCLOCK's fanfare)
  SOLO_STING: 'boolean',        // SIDEWAYS FIX B — false = NO console sting + no winner buzz on a SOLO podium (the game's own music carries on); a match keeps them
  SOLO_ONLY: 'boolean',         // BOT BLITZ P4A — true = no room can play it: its card says PLAY NOW alone, it is never on a room's list; its start() refuses 2+
  NO_BOARD: 'boolean',          // COAST CLEAR ANY TIME — true = no leaderboard: its card has no BOARD block and keeps no room for one (META_KEYS)
  CARD_LINE: 'boolean',         // GLOW WORDS ANY TIME — true = its card keeps one line under the players (p.nd-pv-line) for the cartridge's own ahead() to fill: your best (META_KEYS)
  NO_ROOM_SETTINGS: 'boolean',  // COAST CLEAR ANY TIME — true = the start never writes meta/settings/{id} (the published rules' list lacks the game: the WHOLE start would be refused); its choice rides in the game itself (META_KEYS)
  ACCENT: 'string',             // FRIENDS B — the END SCREEN's colour (the console frame's main tube): a #hex; missing = THE NEON TUBE's pink
  END_ACCENT: 'string',         // (the Nov 28 city pass) the END SCREEN's own colour when it is NOT the game's ACCENT (JAYWALK's sneaker red: the bar, the block, the headline) — its share card + HUD keep ACCENT
  // (FIXES R2 — THE REVIEW B2 T2: what the console ALREADY reads, written down — nothing new is read)
  NO_INTERCOM: 'boolean',       // true = the room's intercom stays quiet during its match (META_KEYS)
  cleanSettings: 'function',    // cleanSettings(settings, onlineCount) → the settings the options sheet + a start may use (ui/settings-panel.js)
  endGame: 'function',          // endGame(game) → patch — the host's END GAME (☰ in a match: ui/settings-panel.js); with endGameLine
  endGameLine: 'function',      // endGameLine(game) → the END GAME row's confirm line
  soloPause: 'function',        // soloPause(game, now) → patch — a SOLO match paused while its one player is away (host.js)
  soloResume: 'function',       // soloResume(game, now) → patch — and resumed
  shareRun: 'function',         // shareRun(game, state) — the podium's SHARE for a solo run (ui/final.js)
  warmShare: 'function',        // warmShare(game, state) — that card BUILT BEFORE THE TAP (ui/final.js, once the podium has settled)
  shareOk: 'function',          // shareOk(game, me) → false = NO SHARE on this podium (an unproven match, a refused row, a missed start — no misleading card)
  UNCOUNTED: 'boolean',         // true = a finished match tells the server nothing (no report is queued, the podium has no XP line): a game being built whose own check comes later (META_KEYS)
  // (JAYWALK H3 — THE INSTANT AGAIN: games/kit/again.js)
  soloAgain: 'function',        // soloAgain(game, { matchId, now }) → the NEXT solo run's game (PURE; `play` at once) — the solo podium's first button starts it with no walk inside
  AGAIN_LABEL: 'string',        // that button's word (default PLAY AGAIN) — JAYWALK: HOP AGAIN (META_KEYS; 4–14 letters)
  // (F5B — THE END-SCREEN BOARD: ui/end-board.js — the podium's ONE leaderboard block, OPT-IN)
  END_BOARD: 'object',          // { b: its board id, word: the score's word ('FLOORS'), avg: true = AVG beside BEST, soloCounts: false = a board for ROOM matches only — its solo podium says THIS BOARD COUNTS ROOM MATCHES in place of the YOU line } — the podium shows the board's TOP 3 (THE WORLD · a FRIENDS tick) solo, the match's TOP 3 in a match
  //   (THE END-BOARD SWITCH-ON: + on(game) → false = not this match (PRISM DROP: SCORE RUSH only · OVERCLOCK: a QUICK solo run + every match) · match: false = solo only — a body whose own podium IS the match's top 3)
});
/** what host.js passes to start() (tested) */
export const START_ARGS = Object.freeze(['code', 'matchId', 'settings', 'participants', 'now', 'used']);
// THE DAILY PLUG-IN's shape (OVERCLOCK + the WORDLE-type + COAST CLEAR offer it; THE DAILY MODULE seeds, unlocks, streaks + ranks it):
//   daily = { on: false,                                        — the game never switches itself on
//             create({ date: 'YYYY-MM-DD', uid, now, daySet }) → game — today's puzzle for ONE player: the same content for everyone that
//                                                                 day — daySet = THE SERVER-PICKED, SEALED day set (a server secret, never
//                                                                 computable from the date — OC5 added the slot), never a party-only part (DUMB LUCK)
//             resumeKey(date, uid) → string }                     — one try a day: a refresh / an app switch resumes, never restarts
export const DAILY = Object.freeze({ on: 'boolean', create: 'function', resumeKey: 'function' });

// SHELL 2.0 B1 — THE CONTRACT (agreed with the Overclock chat — review-6.md D1 D2 D3 D8 D9 D12; docs/cartridge.md):
// D1 THE THIN META + LAZY LOGIC: these keys live in the game's js/games/<id>/meta.js — PURE + tiny (no imports), what the console reads
//   BEFORE a match (the registry imports only the metas at boot); index.js re-exports them (`export * from './meta.js'`) and everything
//   else (start, prepare, step, livePaths, finalRanks, finalScene, sealed, rematchSettings, daily.create, feats, createView) loads with the
//   cartridge (games/registry.js#loadGame — the host's start, every phone's walk inside, a refresh mid-match).
export const META_KEYS = Object.freeze(['DEFAULT_SETTINGS', 'OPTIONS', 'estimateMinutes', 'MUSIC', 'FINAL_MUSIC', 'MIN_PLAYERS', 'SOLO', 'SOLO_ONLY', 'NO_BOARD', 'CARD_LINE', 'NO_ROOM_SETTINGS', 'SOLO_RUNS', 'BANNER_NAME', 'CHAT_CHIPS', 'chatLocked', 'NO_INTERCOM', 'UNCOUNTED', 'LOOKS', 'OWN_VICTORY_SOUND', 'SOLO_STING', 'ACCENT', 'END_ACCENT', 'AGAIN_LABEL']);
// THE PRELOAD BUDGET: a game's preload() runs on EVERY phone during the start's ~5 s (the lit sign + the walk inside) — at most ~1.5 MB
//   (its sounds, its fonts, its FIRST content pool); the rest lazy. The start never waits past its 5 s for it: the game shows when its own
//   pieces are ready (its view says LOADING itself, never the console).
export const PRELOAD_BUDGET = 1.5 * 1024 * 1024;
// FEATS (D3 / the solo lane): a result row may carry the player's FEATS — small numbers the SERVER replays for unlocks (maxStreak,
//   longShotWin, soloScore…) — core/match-report.js reads them per game, with bounds; a client never writes an unlock.
// THE KIT (D9): js/games/kit/ — OC1's numpad · keyboard · tach · slam · answer (gk-, skinned by --gk-*; docs/cartridge.md). Built HERE (SHELL 2.0 B1): ready.js (THE READY HELPER —
//   "everyone tapped") + night.js (THE ROOM-NIGHT PATH: rooms/{CODE}/meta/used/{gameId}/{key}). Every kit class is prefixed gk-.

const kindOf = v => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);

/** a game module against the contract → a list of problems ([] = it plugs in). o.marks = core/marks.js MARKS (its tube logo for the sign
 *  at the game start + the city's signs), o.game = its config.js GAMES row */
export function checkCartridge(id, mod, o = {}) {
  const out = [];
  if (!mod) return [`${id}: no module registered (games/registry.js)`];
  for (const [k, t] of Object.entries(REQUIRED)) if (kindOf(mod[k]) !== t) out.push(`${id}: ${k} must be a ${t} (is ${kindOf(mod[k])})`);
  for (const [k, t] of Object.entries(OPTIONAL)) if (k in mod && mod[k] != null && t !== 'any' && kindOf(mod[k]) !== t) out.push(`${id}: ${k} (optional) must be a ${t}`);
  if (!('MUSIC' in mod) && typeof mod.musicFor !== 'function') out.push(`${id}: MUSIC (its music id, or null) or musicFor(game)`);
  if (Array.isArray(mod.CHAT_CHIPS) && (mod.CHAT_CHIPS.length > 4 || mod.CHAT_CHIPS.some(c => typeof c !== 'string' || !c.trim() || c.length > 24))) out.push(`${id}: CHAT_CHIPS — at most 4 short strings (≤ 24)`);
  if (typeof mod.BANNER_NAME === 'string' && (mod.BANNER_NAME.length < 2 || mod.BANNER_NAME.length > 14)) out.push(`${id}: BANNER_NAME — 2–14 letters (it shares a 24-letter banner panel with a name)`);
  if (mod.daily != null) {
    for (const [k, t] of Object.entries(DAILY)) if (kindOf(mod.daily[k]) !== t) out.push(`${id}: daily.${k} must be a ${t}`);
    if (mod.daily.on === true) out.push(`${id}: daily.on — the daily ships OFF (THE DAILY MODULE switches the dailies on together)`);
  }
  if (Array.isArray(mod.OPTIONS)) for (const op of mod.OPTIONS) if (!op || !op.key || !(op.key in (mod.DEFAULT_SETTINGS || {}))) out.push(`${id}: OPTIONS row "${op && op.key}" has no DEFAULT_SETTINGS value`);
  if (mod.ACCENT != null && !/^#[0-9a-f]{6}$/i.test(String(mod.ACCENT))) out.push(`${id}: ACCENT — a #rrggbb colour (the end screen's frame)`);
  if (mod.END_ACCENT != null && !/^#[0-9a-f]{6}$/i.test(String(mod.END_ACCENT))) out.push(`${id}: END_ACCENT — a #rrggbb colour (the end screen's own)`);
  if (mod.END_BOARD != null && !(mod.END_BOARD && typeof mod.END_BOARD.b === 'string' && /^[a-z0-9-]+$/.test(mod.END_BOARD.b) && /^[A-Z][A-Z ]{1,13}$/.test(String(mod.END_BOARD.word || '')) && (mod.END_BOARD.on == null || typeof mod.END_BOARD.on === 'function') && (mod.END_BOARD.match == null || typeof mod.END_BOARD.match === 'boolean'))) out.push(`${id}: END_BOARD — { b: a board id (dashes), word: 2–14 capital letters, avg?, on?(game), match? }`);
  if (mod.AGAIN_LABEL != null && !/^[A-Z][A-Z ]{3,13}$/.test(String(mod.AGAIN_LABEL))) out.push(`${id}: AGAIN_LABEL — 4–14 capital letters (the solo podium's first button)`);
  const sr = mod.SOLO_RUNS;   // (PD-6: a SOLO game's card tubes, 1–3; each mode one ONE player can play)
  if (Array.isArray(sr) && (mod.SOLO !== true || !sr.length || sr.length > 3 || sr.some(r => !r || typeof r.mode !== 'string' || typeof r.label !== 'string' || !r.label.trim() || r.label.length > 16 || (r.sub != null && String(r.sub).length > 24) || (typeof mod.cleanSettings === 'function' && mod.cleanSettings({ ...mod.DEFAULT_SETTINGS, mode: r.mode }, 1).mode !== r.mode)))) out.push(`${id}: SOLO_RUNS — SOLO only, 1–3 { mode (one-player), label ≤ 16, sub? ≤ 24 }`);
  if (mod.LOOKS != null && (!Array.isArray(mod.LOOKS) || !mod.LOOKS.length || mod.LOOKS.some(l => !LOOK_VALUES.includes(l)) || new Set(mod.LOOKS).size !== mod.LOOKS.length)) out.push(`${id}: LOOKS — one or both of 'day' / 'night', each once`);
  if (o.marks && !o.marks[id]) out.push(`${id}: no tube mark in core/marks.js (the sign at the game start + the city's signs)`);
  if (o.game && (!o.game.name || !o.game.theme)) out.push(`${id}: its config.js GAMES row needs a name + a theme`);
  return out;
}


// THE FIX PASS (Nov 22 — THE FABLE REVIEW's M6): FOUR CONVENTIONS THE CONSOLE RELIES ON, written down (the review found none of them in the
// contract — a new game learned them by breaking). tests/console-fix.test.mjs + tests/endscreen.test.mjs loop over these, never a literal list.
/** a PROOF game (core/proof.js#VERIFIED_SOLO — JAYWALK, HIGH RISE, the next ones): the server replays the players' own nodes */
export const PROOF = Object.freeze({
  LIVE_KEY: 'runs',          // livePaths(game) names the proof tree `runs` — app.js reads state.live.runs (THE RUN HOLD, the own-GO report)
  VIEW_HOLD: 'holdsRun',     // the view answers holdsRun() — app.js keeps a screen whose own live proven run is not over (THE RUN HOLD)
  SERVER_LIVE: 'liveOf',     // the cartridge's server side exports liveOf({ code, matchId, tree, now, online }) → { uids, until } (report.js holds)
  VIEW_FILE: 'view.js',      // where the view lives (js/games/<id>/view.js) — the run-hold wiring is checked there
});
/** THE SHEET NAME: a game's stylesheet is css/<id>.css unless named here (games/preload.js#wireGame + the cartridge's lazyView read it) */
export const SHEETS = Object.freeze({ highrise: 'highrise-play', ccsolo: 'coastclear', glowany: 'glow' });   // (COAST CLEAR + GLOW WORDS ANY TIME wear the dailies' own sheets)
export const sheetOf = id => SHEETS[id] || id;
