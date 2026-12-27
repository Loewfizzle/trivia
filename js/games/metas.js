// THE ONE META MODULE (CITY PART 1 — docs/cartridge.md "THE ONE META MODULE"): every PLAYABLE game's thin meta, ONE ROW each — the only
// game data at boot (registry.js reads META). A game's own meta.js re-exports its row (its cartridge, core + the server import it there).
// A NEW GAME = A ROW here + its one-line meta.js — never a new boot module. PURE, no imports. Each row's long notes: docs/cartridge.md.
const OC_MODES = { quick: 6, standard: 12, marathon: 24 }, OC_CH = 30_000, OC_READY = 3_200, OC_ST = 8_000;
const PR_MODES = ['battle', 'rush', 'survival'], PR_DEF = { mode: 'battle' }, PR_SOLO = ['rush', 'survival'];
const prClean = (s = {}, players = 0) => { let mode = PR_MODES.includes(s.mode) ? s.mode : PR_DEF.mode; if (players === 1 && !PR_SOLO.includes(mode)) mode = PR_SOLO[0]; return { mode }; };
const HE_MODES = ['tournament', 'cash'], HE_SPEEDS = ['turbo', 'standard', 'deep'], HE_DEF = { mode: 'tournament', speed: 'turbo' }, HE_END = 8;
const heClean = (s = {}) => ({ mode: HE_MODES.includes(s.mode) ? s.mode : HE_DEF.mode, speed: HE_SPEEDS.includes(s.speed) ? s.speed : HE_DEF.speed });
const HE_LENGTHS = { turbo: { 2: 11, 4: 15, 6: 19, 8: 20 }, standard: { 2: 31, 4: 41, 6: 46, 8: 54 }, deep: { 2: 42, 4: 67, 6: 95, 8: 111 } };
// (BORDERLINE: choices.js#LIST — a test holds the two together)
const BL = { full: ['THE FULL GAME', '20 questions'], world: ['THE WHOLE WORLD', '147 countries'], africa: ['AFRICA', '44 countries'], asia: ['ASIA + OCEANIA', '42 countries'], europe: ['EUROPE', '37 countries'], americas: ['THE AMERICAS', '24 countries'], states: ['THE 50 STATES', '50 states'] };
const blClean = s => ({ what: s && Object.hasOwn(BL, s.what) ? s.what : 'full' });
// (JAYWALK + HIGH RISE: shut while your run is live (count + play), open once it ended (its `e`) or you watch)
const runLocked = (game, uid, live) => { if (game.phase !== 'count' && game.phase !== 'play') return false; if (!game.participants || !game.participants[uid]) return false; const r = live && live.runs ? live.runs[uid] : undefined; return !(r && r.e); };

// (NEON = the end screen's coloured neon, ONE row per game: ui/fin-neon.js; its parts: docs/match-kit.md "THE END NEON")
export const META = Object.freeze({
  // OVERCLOCK — THE TIMINGS ARE THE OWNER's (Nov 4): never change them (tests/overclock-oc1.test.mjs pins every one)
  overclock: Object.freeze({
    CHALLENGE_MS: OC_CH, READY_MS: OC_READY, STANDINGS_MS: OC_ST, MODES: OC_MODES, DEFAULT_SETTINGS: { mode: 'quick' },
    MUSIC: 'mood:evening', SOLO: true, BANNER_NAME: 'OVERCLOCK', LOOKS: ['night'], ACCENT: '#ff6a1a', OWN_VICTORY_SOUND: true, NEON: { name: [['OVERCLOCK', '#ff6a1a', '#ff3d00']], mode: ['#ffc29a', '#ff7a2a'], line: ['#ff6a1a', '#ff3d00'] },
    OPTIONS: [{ key: 'mode', label: 'MODE', type: 'list', choices: [
      { value: 'quick', label: `QUICK · ${OC_MODES.quick}`, sub: 'Six different challenges · about 4 min' },
      { value: 'standard', label: `STANDARD · ${OC_MODES.standard}`, sub: 'Twelve different challenges' },
      { value: 'marathon', label: `MARATHON · ${OC_MODES.marathon}`, sub: 'Every challenge, plus a few repeats' },
    ] }],
    estimateMinutes: s => Math.round(((OC_MODES[s.mode] || OC_MODES.quick) * (OC_CH * 0.8 + OC_READY + OC_ST + 1500)) / 60000),
    chatLocked: game => !!game && game.phase !== 'final',   // (no chat the whole match, until the podium — the owner, Nov 5)
  }),
  prism: Object.freeze({
    MODES: PR_MODES, DEFAULT_SETTINGS: PR_DEF, MIN_PLAYERS: 2, SOLO: true, SOLO_MODES: PR_SOLO,
    SOLO_RUNS: [{ mode: 'rush', label: 'SCORE RUSH', sub: 'ONE SONG' }, { mode: 'survival', label: 'SURVIVAL', sub: 'UNTIL YOU TOP OUT' }],
    MUSIC: null, BANNER_NAME: 'PRISM DROP', ACCENT: '#8fd8ff', NEON: { name: [['PRISM DROP', '#8fd8ff', '#2aa8ff']], mode: ['#cfe3ff', '#6a9cff'], line: ['#8fd8ff', '#2aa8ff'], modes: { rush: 'SCORE RUSH', battle: 'BATTLE', survival: 'SURVIVAL' }, day: { name: ['#1d5aa6'], mode: '#4a5670', line: '#1d5aa6', gold: '#7a4f00' } }, cleanSettings: prClean,
    OPTIONS: [{ key: 'mode', label: 'MODE', type: 'list', choices: [
      { value: 'battle', label: 'BATTLE', sub: 'Clear lines to attack your friends — last one standing wins', when: n => n >= 2 },
      { value: 'rush', label: 'SCORE RUSH', sub: 'No attacks — one song, highest score wins' },
      { value: 'survival', label: 'SURVIVAL', sub: 'Junk rises for everyone, faster and faster — last one standing wins' },
    ] }],
    estimateMinutes: (settings, songMinutes = 3.2) => { const m = prClean(settings).mode; return m === 'rush' ? Math.round(songMinutes + 1) : m === 'survival' ? 3 : 5; },
    chatLocked: (game, uid, live) => { if (game.phase !== 'count' && game.phase !== 'play') return false; if (game.out && game.out[uid]) return false; const n = live && live.boards ? live.boards[uid] : undefined; return !(n && n.st === 'out'); },
  }),
  // HOLD'EM — PLAY CHIPS ONLY: no money words anywhere ("CASH" is only the mode's name)
  holdem: Object.freeze({
    MODES: HE_MODES, SPEED_KEYS: HE_SPEEDS, DEFAULT_SETTINGS: HE_DEF, MIN_PLAYERS: 2, MAX_PLAYERS: 8,
    MUSIC: 'mood:late', BANNER_NAME: "HOLD'EM", ACCENT: '#f2c14e', NEON: { name: [["HOLD'EM", '#ff5a64', '#ff1f3d']], mode: ['#ffb6ba', '#ff5a64'], line: ['#ff5a64', '#ff1f3d'], modes: { cash: 'CASH', tournament: 'TOURNAMENT' } }, LOOKS: ['night'], OWN_VICTORY_SOUND: true,
    CHAT_CHIPS: ['NICE HAND', 'NO WAY', 'WELL PLAYED', 'UNLUCKY'], chatLocked: () => false, END_HANDS: HE_END,
    endGameLine: (node, now = Date.now()) => {
      const get = k => { try { return JSON.parse(node && node.m && node.m[k]); } catch { return null; } };
      if (!node || !node.m || get('ended')) return null;
      if (get('mode') === 'cash') return 'Ends the session · the ledger · XP from 10 hands';
      return (Number(get('hands')) || 0) >= HE_END && !(now - get('startAt') < 18e4) ? 'Places by chip count · XP for everyone' : `Under ${HE_END} hands + 3 min — NO RESULT for anyone`;
    },
    cleanSettings: heClean,
    OPTIONS: [
      { key: 'mode', label: 'MODE', type: 'list', choices: [
        { value: 'tournament', label: 'TOURNAMENT', sub: 'Everyone starts even · the blinds climb · last one with chips wins' },
        { value: 'cash', label: 'CASH', sub: 'Play chips · fixed blinds · rebuy at zero · the host ends it' },
      ] },
      { key: 'speed', label: 'SPEED', hint: 'TOURNAMENT ONLY', type: 'list', choices: [
        { value: 'turbo', label: 'TURBO', sub: 'The blinds climb every 90 seconds · 10–20 min' },
        { value: 'standard', label: 'STANDARD', sub: 'Every 6 minutes · 30–55 min' },
        { value: 'deep', label: 'DEEP', sub: 'Every 15 minutes, bigger stacks · 40 min – 2 h' },
      ] },
    ],
    LENGTHS: HE_LENGTHS,
    estimateMinutes: (settings, _, { players } = {}) => {
      const s = heClean(settings);
      if (s.mode === 'cash') return 'OPEN';
      const row = HE_LENGTHS[s.speed], n = Number(players) || 7, at = n <= 2 ? 2 : n <= 4 ? 4 : n <= 6 ? 6 : 8;
      return players ? row[at] : { turbo: 20, standard: 50, deep: 100 }[s.speed];
    },
  }),
  // JAYWALK — ONE LIFE EVERYWHERE (no options); both looks (body[data-look])
  jaywalk: Object.freeze({
    DEFAULT_SETTINGS: {}, SOLO: true, CONTROLLER: true, MUSIC: 'mood:evening', BANNER_NAME: 'JAYWALK', LOOKS: ['day', 'night'], OWN_VICTORY_SOUND: true, ACCENT: '#ff4fc4', END_ACCENT: '#ff3344', NEON: { name: [['JAYWALK', '#ff4252', '#ff1a2e']], mode: ['#ffb8bd', '#ff5a64'], line: ['#ff4252', '#ff1a2e'] },   // (THE FREEFALL CITY PASS — JAYWALK GOES RED: its END SCREENS in its sneaker's neon red — HIGH RISE keeps the pink; NEON = the end screens' only)
    cleanSettings: () => ({}), OPTIONS: [], estimateMinutes: () => 3, chatLocked: runLocked,
    scoreLine: s => `${Math.floor(Math.max(0, Number(s) || 0) / 1e5)} LANES`,   // (the daily's score as a line — core/daily-best.js#jwScore)
  }),
  highrise: Object.freeze({
    DEFAULT_SETTINGS: { tw: 'normal' }, SOLO: true, CONTROLLER: true, MUSIC: 'mood:evening', BANNER_NAME: 'HIGH RISE', LOOKS: ['day', 'night'], OWN_VICTORY_SOUND: true, ACCENT: '#ff4fd8', NEON: { name: [['HIGH', '#ff4fd8', '#ff2bd6'], ['RISE', '#36c9ff', '#0096ff']], mode: ['#c9b6ff', '#9e7eff'], line: ['#ff4fd8', '#ff2bd6'] },
    cleanSettings: (s = {}, n = 0) => ({ tw: s && s.tw === 'twist' && n !== 1 ? 'twist' : 'normal' }),   // (FUN PASS A: docs/highrise.md)
    OPTIONS: [{ key: 'tw', label: 'MODE', type: 'list', choices: [{ value: 'normal', label: 'NORMAL', sub: 'The classic climb' }, { value: 'twist', label: 'TWIST MODE', sub: 'A random twist each match', when: n => n >= 2 }] }],
    estimateMinutes: () => 3, chatLocked: runLocked,
    scoreLine: s => { const f = Math.floor(Math.max(0, Number(s) || 0) / 1e8); return `${f} ${f === 1 ? 'FLOOR' : 'FLOORS'}`; },   // (DAILY A — held.js#hrScore)
  }),
  // FREEFALL (F4A; PLAYABLE since THE GO-LIVE, Nov 28: docs/freefall.md)
  freefall: Object.freeze({
    DEFAULT_SETTINGS: {}, SOLO: true, MUSIC: 'mood:evening', BANNER_NAME: 'FREEFALL', LOOKS: ['day', 'night'], OWN_VICTORY_SOUND: true, ACCENT: '#27e0e6', NEON: { name: [['FREE', '#ff4fa8', '#ff4fa8'], ['FALL', '#27e0e6', '#27e0e6', 1]], mode: ['#cfeff5', '#27e0e6'], line: ['#27e0e6', '#27e0e6'] },
    cleanSettings: () => ({}), OPTIONS: [], estimateMinutes: () => 3, chatLocked: runLocked,
    scoreLine: s => { const f = Math.floor(Math.max(0, Number(s) || 0) / 1e5); return `${f} ${f === 1 ? 'FLOOR' : 'FLOORS'}`; },   // (FREEFALL DAILY A — legs.js#ffScore)
  }),
  // SIDEWAYS (docs/sideways.md "GO-LIVE (P5)"; its notes: docs/cartridge.md "MOVED FROM THE BOOT FILES")
  sideways: Object.freeze({
    DEFAULT_SETTINGS: {}, SOLO: true, CONTROLLER: true, MUSIC: 'mood:late', BANNER_NAME: 'SIDEWAYS', LOOKS: ['day', 'night'], OWN_VICTORY_SOUND: false, SOLO_STING: false, ACCENT: '#7614f5', NEON: { name: [['SIDEWAYS', '#a874ff', '#7614f5']], mode: ['#d9c8ff', '#9a5cff'], line: ['#a874ff', '#7614f5'], day: { name: ['#5a10c4'], mode: '#4a3a70', line: '#5a10c4', gold: '#7a4f00' } },   // (SIDEWAYS's GO-LIVE: the end neon's name + line #a874ff — 4.96 : 1 on the night veil; #9a5cff read 4.02)
    cleanSettings: () => ({}), OPTIONS: [], estimateMinutes: () => 3, chatLocked: runLocked,
    scoreLine: s => { const c = Math.floor(Math.max(0, Number(s) || 0) / 1e4); return `${c} ${c === 1 ? 'CORNER' : 'CORNERS'}`; },   // (daily.js#swScore)
  }),
  // BOT BLITZ (P4A — hidden, SOLO ONLY: docs/botblitz.md)
  botblitz: Object.freeze({
    DEFAULT_SETTINGS: {}, SOLO: true, SOLO_ONLY: true, MUSIC: 'mood:late', BANNER_NAME: 'BOT BLITZ', LOOKS: ['night'], ACCENT: '#22d3f5',
    cleanSettings: () => ({}), OPTIONS: [], estimateMinutes: () => 3, chatLocked: runLocked,
  }),
  // (COAST CLEAR ANY TIME: ccsolo/logic.js#LEVELS)
  ccsolo: Object.freeze({
    DEFAULT_SETTINGS: { mode: 'normal' }, SOLO: true, SOLO_ONLY: true, NO_BOARD: true, NO_ROOM_SETTINGS: true, MUSIC: 'mood:evening', BANNER_NAME: 'COAST CLEAR', LOOKS: ['day', 'night'], ACCENT: '#7fe8ff',
    SOLO_RUNS: [{ mode: 'easy', label: 'EASY', sub: '12 LIGHTS' }, { mode: 'normal', label: 'NORMAL', sub: '18 LIGHTS' }, { mode: 'expert', label: 'EXPERT', sub: '24 LIGHTS' }],
    cleanSettings: s => ({ mode: s && ['easy', 'expert'].includes(s.mode) ? s.mode : 'normal' }), OPTIONS: [], estimateMinutes: () => 2, chatLocked: runLocked,
  }),
  // (GLOW WORDS ANY TIME: one round alone, three in a match: glowany/logic.js)
  glowany: Object.freeze({
    DEFAULT_SETTINGS: {}, SOLO: true, SOLO_ONLY: true, NO_BOARD: true, CARD_LINE: true, NO_ROOM_SETTINGS: true, MUSIC: 'mood:evening', BANNER_NAME: 'GLOW WORDS', LOOKS: ['day', 'night'], ACCENT: '#6dff9a', NEON: { name: [['GLOW', '#6dff9a', '#1fbf62'], ['WORDS', '#ff5fd2', '#e02fae']], mode: ['#ffd0f0', '#ff5fd2'], line: ['#6dff9a', '#ff5fd2'] },
    cleanSettings: () => ({}), OPTIONS: [], estimateMinutes: () => 5, chatLocked: (game, uid) => game.phase !== 'final' && !!(game.participants && game.participants[uid]),
  }),
  borderline: Object.freeze({
    DEFAULT_SETTINGS: { what: 'full' }, SOLO: true, MUSIC: 'mood:evening', BANNER_NAME: 'BORDERLINE', LOOKS: ['night'], ACCENT: '#2f8dff', NEON: { name: [['BORDERLINE', '#46f08a', '#1fbf62']], mode: ['#bfe0ff', '#2f8dff'], line: ['#46f08a', '#1fbf62'] },
    cleanSettings: blClean, OPTIONS: [{ key: 'what', label: 'WHAT YOU PLAY', type: 'list', tell: 1, when: n => n > 1, choices: Object.keys(BL).map(value => ({ value, label: BL[value][0], sub: BL[value][1] })) }], estimateMinutes: s => (blClean(s).what === 'full' ? 5 : 2), chatLocked: game => !/final|solo/.test(game.phase) && globalThis.__blTell !== game.matchId,
  }),
});
