// Global constants. Change APP_NAME here to rebrand the whole site.
export const APP_NAME = 'NEON SPEAKEASY';

// Where the music files (audio/music/*.mp3, the mood songs included) are fetched from: '' = this site; or a CDN folder with a trailing
// slash, e.g. 'https://cdn.example.com/music/' (docs/audio.md#city-20-music; js/audio/music-url.js). The ONE setting for moving the songs.
export const MUSIC_BASE = '';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const NAME_MAX = 12;

// Room codes are HUSH WORDS (data/hushwords.json, js/core/hush.js) — any 4 letters A–Z when typed. The old random codes
// (no I, O) are only the last-resort fallback when the word list can't load.
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export const CODE_LENGTH = 4;

// Host migration: a host that is offline (or silent during a game) this long is replaced.
export const HOST_TIMEOUT_MS = 10_000;
// Extra wait per rank so the 2nd candidate only claims if the 1st one is also stuck.
export const HOST_CANDIDATE_STAGGER_MS = 4_000;
export const HOST_BEAT_MS = 2_000;
// Director (host game loop) tick.
export const DIRECTOR_TICK_MS = 250;

// A room closes after an hour without a game: meta/activeAt is stamped when a game starts / ends (and every
// 10 min while one runs), so a lobby nobody plays in goes stale. Phones coming back to it land on the title.
export const ROOM_IDLE_MS = 60 * 60 * 1000;
// The lobby shows a countdown (and the host a KEEP OPEN button) this long before it closes.
export const ROOM_IDLE_WARN_MS = 10 * 60 * 1000;
// Rooms idle longer than this are deleted when someone creates a room (the rules allow it after ROOM_IDLE_MS).
export const ROOM_TTL_MS = ROOM_IDLE_MS;

export const COLORS = [
  { id: 'cyan', hex: '#00f0ff' },
  { id: 'magenta', hex: '#ff2bd6' },
  { id: 'yellow', hex: '#f3ff3a' },
  { id: 'green', hex: '#3dff8b' },
  { id: 'orange', hex: '#ff8c1a' },
  { id: 'violet', hex: '#a66bff' },
  { id: 'red', hex: '#ff3355' },
  { id: 'blue', hex: '#3d7bff' },
];
export const colorHex = id => (COLORS.find(c => c.id === id) || COLORS[0]).hex;

// Stroke icons on a 24x24 grid (fill none, stroke currentColor).
export const AVATARS = {
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  diamond: 'M6 9l3-4h6l3 4-6 11z M6 9h12 M10 5L9 9l3 11 3-11-1-4',
  hex: 'M12 2c3 2 5 6 5 10l-2 4H9l-2-4c0-4 2-8 5-10z M12 8.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z M9 16l-1.5 4.5L10.5 19 M15 16l1.5 4.5L13.5 19',
  ghost: 'M5 21V10a7 7 0 0 1 14 0v11l-3-2-2 2-2-2-2 2-2-2zM9.5 10h.01M14.5 10h.01',
  crown: 'M3 19h18M3 16 2 6l6 5 4-7 4 7 6-5-1 10z',
  star: 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
  cube: 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  alien: 'M12 2c5 0 8 3.5 8 8 0 5-5 12-8 12S4 15 4 10c0-4.5 3-8 8-8zM7 10.5l3.5 2M17 10.5l-3.5 2',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8zM12 12h.01',
  wave: 'M2 12h3l2-6 4 12 3-9 2 3h6',
};
export const AVATAR_IDS = Object.keys(AVATARS);

// Game registry metadata (UI + availability). Logic lives in js/games/<id>/.
// THE GAMES (lobby order): `playable` is the ONE switch — its notes: docs/harbor/boot-headers.md "js/config.js"
export const GAMES = [ // lobby order
  { id: 'rum', name: 'RUMRUNNER', theme: 'rum', tag: 'PROHIBITION TRADING', blurb: 'Buy low at the Docks, sell high Uptown. Dodge the feds. Pay Mr. Balboni. Richest at dawn wins.', playable: false },
  { id: 'stakes', name: 'HIGH STAKES', theme: 'stakes', tag: 'WAGER TRIVIA', blurb: 'See the category. Bet your chips. Then the question. Know what you know.', playable: false },
  { id: 'gridlock', name: 'GRIDLOCK', theme: 'gridlock', tag: 'FLEET BATTLE', blurb: 'Place your fleet. Call your shots. Last fleet standing.', playable: false },
  { id: 'slip', name: 'SLIPSTREAM', theme: 'slip', tag: 'SURVIVAL RIDE', blurb: 'One seeded course, everyone at once. Dive, fly, flip. Last rider riding wins.', playable: false },
  { id: 'prism', name: 'PRISM DROP', theme: 'prism', tag: 'FALLING-BLOCK BATTLE', blurb: 'Clear lines to the beat. Bury your rivals in junk — or race the song.', playable: true },
  { id: 'overclock', name: 'OVERCLOCK', theme: 'overclock', tag: 'MIND GAUNTLET', blurb: 'Rapid 30-second brain spikes. Live leaderboard.', playable: true },
  { id: 'golf', name: 'NEON PAR', theme: 'golf', tag: 'MINI GOLF', blurb: 'Nine neon holes at once. Ghost balls, power-ups, sabotage.', playable: false },
  { id: 'agent', name: 'DOUBLE AGENT', theme: 'agent', tag: 'SOCIAL DEDUCTION · 4–8', blurb: 'One of you doesn’t know the word. Find the leak.', playable: false },
  { id: 'pulse', name: 'PULSE', theme: 'pulse', tag: 'RHYTHM RUN', blurb: 'The road is the beat. Hit every note, chase the combo.', playable: false },
  { id: 'cipher', name: 'CIPHER BREACH', theme: 'cipher', tag: 'WORD RACE', blurb: 'Same hidden word. Everyone races. Watch their boards light up.', playable: false },
  { id: 'signal', name: 'LAST SIGNAL', theme: 'signal', tag: 'TRIVIA ROYALE', blurb: '100 HP. Answer fast, strike a rival. Last one standing.', playable: false },
  { id: 'bluff', name: 'NEURAL BLUFF', theme: 'bluff', tag: 'BLUFF TRIVIA', blurb: 'Fake the truth. Spot the truth. The Ministry is watching.', playable: false },
  // HOLD'EM (docs/holdem.md): HE10 (Nov 11 2026 — Ben, after the Fable review's fix pass) — ON FOR EVERYONE; its city sign + day face + THE
  // BOARD's tab since HOLD'EM IN THE CITY (Nov 11); the HE8 owner gate stays in the code for the next game being built
  { id: 'holdem', name: "HOLD'EM", theme: 'holdem', tag: 'TEXAS HOLD’EM · 2–8', blurb: 'Two cards each, five on the table. Bet, bluff or fold. Play chips only.', playable: true, live: '2026-11-08', boardUntil: '2026-12-25' },   // (`boardUntil`: its last day on the roof board, counted — THE ROOF SIGNS)   // (CITY H2: `live` = the go-live day — NEW on the games list its first 14 days: core/game-order.js)
  { id: 'jaywalk', name: 'JAYWALK', theme: 'jaywalk', tag: 'HOP THE HARBOR', blurb: 'Hop the lanes. Farthest wins.', playable: true, live: '2026-11-17' },   // (PLAYABLE since THE GO-LIVE PASS, Nov 17 — docs/jaywalk.md)
  { id: 'highrise', name: 'HIGH RISE', theme: 'highrise', tag: 'STACK THE TOWER', blurb: 'One tap drops each slab. Tallest tower wins.', playable: true, live: '2026-11-20' },   // (PLAYABLE since THE GO-LIVE, Nov 20; off the signs: harbor-neon.js#SIGN_HOLD)
  { id: 'freefall', name: 'FREEFALL', theme: 'freefall', tag: 'FALL AS DEEP AS YOU CAN', blurb: 'Drag to spin the tower. Drop through the gaps. Deepest fall wins.', playable: true, live: '2026-11-28' },   // (PLAYABLE since THE GO-LIVE, Nov 28 — docs/freefall.md; off the signs: harbor-neon.js#SIGN_HOLD)
  { id: 'sideways', name: 'SIDEWAYS', theme: 'sideways', tag: 'DRIFT THE HARBOR HIGHWAY', blurb: 'Hold a side to drift. Stay on the road. Most corners wins.', playable: true, live: '2026-12-06' },   // (PLAYABLE since THE GO-LIVE, Dec 6 — SIDEWAYS P5; docs/sideways.md "GO-LIVE (P5)")
  { id: 'botblitz', name: 'BOT BLITZ', theme: 'botblitz', tag: 'LEAD THE BOTS', blurb: 'Drag left or right. Pick the better gate, grow your army. Best score wins.', playable: false, preview: true },   // (BOT BLITZ P4A — HIDDEN: the owner's phone only until its go-live; docs/botblitz.md "THE GAME")
  { id: 'ccsolo', name: 'COAST CLEAR', theme: 'coastclear', tag: 'THE NIGHT HARBOR', blurb: 'Slip your boat across the harbor past the hidden searchlights. Mark the ones you find with a beacon.', playable: true, topUntil: '2027-01-01', board: '2026-12-27' },   // (COAST CLEAR ANY TIME — PLAYABLE since THE SWITCH-ON, Dec 26: no `live` day = never NEW; `board` = its first streak day on the roof board (core/harbor-trivision.js alone reads it); `topUntil` = the last streak day it is held right under the NEW games (core/game-order.js); off the signs: harbor-neon.js#SIGN_HOLD; the DAILY is a row of its own below; docs/coastclear.md "ANY TIME")
  { id: 'glowany', name: 'GLOW WORDS', theme: 'glowany', tag: '80 SECONDS A BOARD', blurb: 'Swipe letters that touch into words. Long words score big.', playable: true, topUntil: '2027-01-02', board: '2026-12-27' },   // (GLOW WORDS ANY TIME: no `live` day = never NEW; `board` = its first streak day on the roof board; `topUntil` = the last streak day it is held right under the NEW games. docs/glow.md "ANY TIME")
  { id: 'borderline', name: 'BORDERLINE', theme: 'borderline', tag: 'NAME IT ON THE GLOBE', blurb: 'Countries, capitals and the US states. Most right wins.', playable: true, live: '2026-12-26' },   // (PLAYABLE since BORDERLINE MULTIPLAYER 2B — docs/borderline.md "A MATCH"; its DAILY is a row of its own below; off the signs: harbor-neon.js#SIGN_HOLD)
];
/** THE FROZEN games (not playable, not being built) — ONE list; its notes: docs/harbor/boot-headers.md "js/config.js" */
export const FROZEN_IDS = Object.freeze(GAMES.filter(g => !g.playable && !g.preview && !g.daily).map(g => g.id));

// THE DAILIES (the DAILY-ONLY cartridges — never in GAMES): docs/harbor/boot-headers.md "js/config.js"
export const DAILIES = [
  { id: 'password', name: 'THE PASSWORD', theme: 'password', tag: 'DAILY · TWO DOORS', blurb: 'Two five-letter words stand between you and the back room. Six guesses each. Once a day.', hook: 'Two doors. Six guesses each.', playable: false, daily: true, order: 1, ticket: 'password', lesson: false, dayFrom: 4, on: true, measure: 'guesses' },
  { id: 'coastclear', name: 'COAST CLEAR', theme: 'coastclear', tag: 'DAILY · THE NIGHT HARBOR', blurb: 'Slip your boat across the harbor past the hidden searchlights. Mark the ones you find with a beacon. Once a day.', hook: 'Slip past the searchlights.', playable: false, daily: true, order: 2, measure: 'time', ticket: 'coastclear', lesson: true, on: true, days: [0, 1, 3, 5] },
  { id: 'glow', name: 'GLOW WORDS', theme: 'glow', hook: '80 seconds. One run.', daily: true, order: 2, measure: 'points', ticket: 'glow', lesson: false, roomEnds: true, on: false, liveFrom: 'd20261210', days: [2, 4, 6] },   // (GLOW WORDS — docs/glow.md: DAILY B GOES LIVE Thu Dec 10 — liveFrom = that day's line, so a deploy after 4 am is live at once; THE PAIR SCHEDULE (`days`) on with it · THE SLOT ORDER (Dec 10): COAST CLEAR's order 2 + its row right under COAST CLEAR's — the pair never runs the same day; dailyRows() sorts stable, so the tie keeps this array's order, and POINT_DAILIES reads the array as is)
  // THE DROP A (Nov 13 — docs/prism.md "THE DROP"): PRISM DROP's daily — SURVIVAL on the day's pieces + rows, the server REPLAYS the run's input
  // log. Ships OFF (`on: false` — THE DROP B gives it its ticket + TODAY's third row; the owner goes live only at a 4 am turn)
  { id: 'drop', name: 'PRISM DROP', theme: 'prism', tag: 'DAILY · SURVIVAL', blurb: 'Everyone gets the same pieces and the same rising rows. Survive as long as you can. Once a day.', hook: 'Same pieces. Same rows. Hold on.', playable: false, daily: true, order: 3, measure: 'time', ticket: 'drop', lesson: true, ownMusic: true, on: false, days: [0, 2, 4, 6] },   // (THE SIDEWAYS DAILY A — the second PAIR: THE DROP Tue · Thu · Sat · Sun once SIDEWAYS' daily is live; until then every day)
  { id: 'sideways', name: 'SIDEWAYS', theme: 'sideways', hook: 'Three tries.', daily: true, order: 3, measure: 'corners', ticket: 'sideways', lesson: true, ownMusic: true, on: false, liveFrom: 'd20261214', tries: 3, allDay: true, holds: 3, days: [1, 3, 5] },   // (THE SIDEWAYS DAILY A — docs/sideways.md "THE DAILY": THE DROP's slot (order 3 — the stable sort's tie, its row right under THE DROP's), Mon · Wed · Fri; three tries all day, each a HELD TRY (3 pauses) · DAILY B: GOES LIVE Mon Dec 14 at THE ONE DAY LINE (liveFrom = that day's line) — THE PAIR SCHEDULE for SIDEWAYS / THE DROP on with it)
  { id: 'jaywalk', name: 'JAYWALK', theme: 'jaywalk', hook: 'Three tries.', daily: true, order: 4, measure: 'lanes', ticket: 'jaywalk', lesson: false, on: false, tries: 3, allDay: true },   // (DAILY A — docs/jaywalk.md; J3: allDay = THREE TRIES ALL DAY — never ADMITTED before the last try)
  { id: 'borderline', name: 'BORDERLINE', theme: 'borderline', hook: '20 map questions. One try.', daily: true, order: 4, measure: 'right', ticket: 'borderline', lesson: false, on: false, liveFrom: 'd20261228' },   // (BORDERLINE — docs/borderline.md "THE DAILY": DAILY B: LIVE from Mon Dec 28 2026, 4 am New York, taking turns with JAYWALK in its slot. THE DAY IS js/core/alt-pairs.js#BORDERLINE_SWITCH's — the pair, the notice + the first look read that one; a test holds this row to it)
  { id: 'highrise', name: 'HIGH RISE', theme: 'highrise', hook: 'One shot.', daily: true, order: 5, measure: 'floors', ticket: 'highrise', lesson: false, on: false, liveFrom: 'd20261122' },   // (HIGH RISE DAILY A — docs/highrise.md "THE DAILY": ONE SHOT, THE HELD RUN · DAILY B: GOES LIVE BY ITSELF at the first 4 am Eastern after its deploy — liveFrom = that turn's day, core/daily.js#schedOf)
  { id: 'breach', name: 'BREACH', theme: 'breach', hook: 'One life. Crack the code.', daily: true, order: 5, measure: 'points', ticket: 'breach', lesson: false, ownMusic: true, look: 'night', on: false, liveFrom: 'd20261221' },   // (BREACH P4b — LIVE from MON DEC 21 2026 = js/core/alt-pairs.js#BREACH_SWITCH (the owner, Dec 20). BREACH P4a — docs/breach.md "THE DAILY": HIGH RISE's slot (order 5 — the stable sort's tie, its row right under HIGH RISE's); one try, one life, the server judges the run by replay. Ships OFF with NO go-live: P4b sets its liveFrom = BREACH's go-live MONDAY = js/core/alt-pairs.js#BREACH_SWITCH (then BREACH / HIGH RISE alternate, BREACH first))
  { id: 'freefall', name: 'FREEFALL', theme: 'freefall', hook: 'Three tries.', daily: true, order: 6, measure: 'floors', ticket: 'freefall', lesson: false, on: false, liveFrom: 'd20261129', tries: 3, allDay: true, holds: 3 },   // (FREEFALL DAILY A — docs/freefall.md "THE DAILY": three tries all day, each with 3 holds · DAILY B: GOES LIVE BY ITSELF at the first 4 am Eastern after its deploy — liveFrom, HIGH RISE's way)
];
// (a DAILIES row's fields — measure · order · ticket · lesson · on · hook · ownMusic · look (BREACH P4b: its run's ONE look): docs/harbor/boot-headers.md "js/config.js")
export const gameRow = id => GAMES.find(g => g.id === id) || DAILIES.find(g => g.id === id) || null;

/** WINDOWS: can a match of this game start? (the one switch: GAMES[].playable) */
export const isPlayable = id => !!GAMES.find(g => g.id === id && (g.playable || (g.preview && (localPreview() || isOwnerTest(id)))));
/** HE8 — THE OWNER'S LIVE TEST (a `preview` game on the owner's phone only) — its notes: docs/harbor/boot-headers.md "js/config.js" */
let ownerPhone = false;
export const setOwnerPhone = on => { ownerPhone = !!on; };
/** HE8: is this game offered to THIS phone only as the owner's TEST (built, not yet playable)? */
export const isOwnerTest = id => (ownerPhone || testing.has(id)) && !!GAMES.find(g => g.id === id && !g.playable && g.preview);
/** BOT BLITZ P4D — A FRIEND'S PRIVATE TEST: the hidden games THIS player tests, from the server's answer (docs/botblitz.md) — `asked`: when; an older answer never undoes a newer one */
const testing = new Set(); let toldAt = 0;
export const isFriendTest = id => testing.has(id) && isOwnerTest(id);
globalThis.__nsTester = (ids, asked = Date.now()) => { if (asked < toldAt) return; toldAt = asked; testing.clear(); for (const id of ids || []) testing.add(id); };
/** HE3 — a game still being built starts only on a LOCAL emulator page (localhost / 127.0.0.1 + ?emu) that asks for it: `&preview=1` in the
 *  host's link, or the E2E's own switch (window.__nsPreview) — a plain emulator page (the smoke test) still can't start it */
function localPreview() {
  const loc = globalThis.location;
  if (!loc || !/^(localhost|127\.0\.0\.1)$/.test(loc.hostname) || !/[?&]emu(?:&|=|$)/.test(loc.search || '')) return false;
  return /[?&]preview=1(?:&|$)/.test(loc.search || '') || globalThis.__nsPreview === true;
}
