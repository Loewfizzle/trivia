// PINBALL — THE MIX (docs/pinball.md "THE SOUNDS"): how loud each sound is, which one gives way, how the loops follow the ball, how everything dips under the announcer. PURE, no imports: every number of the sound lives here.
// (The files are all one loudness through a phone's speaker: scripts/build-pinball-sounds.py.) sfx.js plays, ears.js decides when.
/** THE PRIORITY, highest first (BIG = the moments he played for); each has its own voices: a full class drops its own oldest one. Together never more than VOICES, the loops and the announcer too.
 *  TALK = the announcer: one word at a time, above all of them (his rules: WORDS, WAITS, DIP) */
export const FLIP = 0, BIG = 1, TOP = 2, HIT = 3, SMALL = 4, LOOP = 5, TALK = 6;
export const MOST = Object.freeze([4, 3, 4, 5, 3]), VOICES = 14, LOOPS = 3;
/** [class, dB, how far its pitch strays (±), how much quieter its softest hit is (dB; 0 = always the same)] */
export const MIX = Object.freeze({
  'flip-up': [FLIP, -3, 0.03, 0], 'flip-down': [FLIP, -9, 0.03, 0],
  'plunger-pull': [HIT, -9, 0, 0], launch: [TOP, -4, 0.02, 0], kickback: [TOP, -3, 0, 0], drain: [TOP, -4, 0, 0], 'skill-shot': [TOP, -3, 0, 0], 'ball-saved': [TOP, -3, 0, 0], 'game-over': [BIG, -3, 0, 0], 'ramp-made': [TOP, -4, 0, 0],
  sling: [HIT, -5, 0.05, 6], 'bumper-1': [HIT, -5, 0.05, 5], 'bumper-2': [HIT, -5, 0.05, 5], 'bumper-3': [HIT, -5, 0.05, 5], 'drop-hit': [HIT, -5, 0.04, 8], 'lane-ding': [HIT, -8, 0.02, 0], 'rail-drop': [HIT, -7, 0.04, 6],
  'wall-tap': [SMALL, -8, 0.06, 18], 'ball-roll': [LOOP, -24, 0, 0], 'rail-roll': [LOOP, -20, 0, 0],
  // P2, FREE THE ALIEN: the laser + the clamp that breaks are the loudest things of the table; the beam's hum is a bed, under both rolls (a steady tone tires sooner than a roll)
  'laser-fire': [BIG, -1, 0.02, 0], 'clamp-break': [BIG, 0, 0.02, 0], 'multiball-start': [BIG, -2, 0, 0], jackpot: [BIG, -2, 0, 0], 'super-jackpot': [BIG, -0.5, 0, 0], 'ship-escape': [BIG, -2, 0, 0], 'new-best': [BIG, -2, 0, 0],
  'clamp-lock': [TOP, -3, 0.02, 0], 'ship-strain': [TOP, -6, 0.02, 0], 'beam-on': [TOP, -3, 0, 0], 'ball-lift': [TOP, -4, 0, 0], 'ship-arrive': [TOP, -4, 0, 0], 'door-open': [TOP, -4, 0, 0], 'hole-kick': [TOP, -3, 0.03, 0],
  'alien-worried': [TOP, -6, 0.02, 0], 'alien-excited': [TOP, -5, 0.02, 0], 'alien-cheer': [TOP, -3, 0, 0], 'alien-sad': [TOP, -5, 0.02, 0], 'alien-knock': [TOP, -7, 0.02, 0],
  'drop-reset': [HIT, -6, 0.02, 0], 'hole-in': [HIT, -5, 0.03, 0], 'ball-clack': [HIT, -5, 0.05, 12], 'spin-tick': [SMALL, -12, 0.05, 4], 'beam-hum': [LOOP, -27, 0, 0],
  'say-multiball': [TALK, 0, 0, 0], 'say-jackpot': [TALK, 0, 0, 0], 'say-super': [TALK, 0, 0, 0], 'say-saved': [TALK, -1, 0, 0], 'say-free': [TALK, 0, 0, 0], 'say-record': [TALK, 0, 0, 0],
});
export const lin = db => 10 ** (db / 20);
/** how hard a hit was (m/s) → how loud, 0 … 1 on the way from its softest to its loudest: full from HARD on */
export const SOFTEST = 0.15, HARD = 2.2;
export const forceOf = v => Math.max(0, Math.min(1, (v - SOFTEST) / (HARD - SOFTEST)));
/** slower than this (m/s) a tap on a wall or a rubber is silent */
export const TAP_FROM = 0.5;
/** a wall's tap at most every … steps (0.05 s), the roll's own speed: silent under the first, full from the second (m/s), its pitch from … to … */
export const TAP_EVERY = 24, ROLL = Object.freeze({ from: 0.12, full: 2.4, slow: 0.8, fast: 1.25 });
export const rollOf = v => Math.max(0, Math.min(1, (v - ROLL.from) / (ROLL.full - ROLL.from)));
/** THE ANNOUNCER: which word matters more (the higher one waits, the other is dropped) · a word that waited longer than this (s) is no longer true · everything else under him: how far down (dB),
 *  how fast down, how long it stays there after his last moment (the next word may follow), how softly back (s) */
export const WORDS = Object.freeze({ 'say-saved': 1, 'say-jackpot': 2, 'say-multiball': 3, 'say-record': 4, 'say-super': 5, 'say-free': 6 }), WAITS = 2.5, DIP = Object.freeze({ db: -8, down: 0.06, hold: 0.1, up: 0.25 });
/** WHAT COMES A MOMENT LATER (s, counted in the game's own steps): the clamp breaks after the laser · the beam opens after the clamp broke or the jackpot fell · he flies off after the door · his second knock */
export const AFTER = Object.freeze({ break: 0.1, beam: 0.35, escape: 0.25, knock: 0.3 });
/** THE ALIEN is heard at most once in … seconds of the game; only his cheer is always heard */
export const ALIEN_EVERY = 6;
/** THE LAST STAGE: a limiter (its make-up gain taken back by TRIM), then a ceiling: nothing leaves above −1 dBFS */
export const LIMITER = Object.freeze({ threshold: -9, knee: 6, ratio: 12, attack: 0.002, release: 0.11 }), TRIM = lin(-4.95), CEIL = lin(-1);
export const ceiling = x => { const a = Math.abs(x) / CEIL, k = 0.7; return Math.sign(x) * CEIL * (a <= k ? a : k + (1 - k) * Math.tanh((a - k) / (1 - k))); };
