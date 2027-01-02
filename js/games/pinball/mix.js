// PINBALL — THE MIX (docs/pinball.md "THE SOUNDS"): how loud each sound is, which one gives way, how the two rolls follow the ball. PURE, no imports: every number of the sound lives here.
// (The files are all one loudness through a phone's speaker: scripts/build-pinball-sounds.py.) sfx.js plays, ears.js decides when.
/** THE PRIORITY, highest first; each has its own voices: a full class drops its own oldest one. Together never more than VOICES, the loops too */
export const FLIP = 0, TOP = 1, HIT = 2, SMALL = 3, LOOP = 4;
export const MOST = Object.freeze([4, 3, 5, 3]), VOICES = 14, LOOPS = 2;
/** [class, dB, how far its pitch strays (±), how much quieter its softest hit is (dB; 0 = always the same)] */
export const MIX = Object.freeze({
  'flip-up': [FLIP, -3, 0.03, 0], 'flip-down': [FLIP, -9, 0.03, 0],
  'plunger-pull': [HIT, -9, 0, 0], launch: [TOP, -4, 0.02, 0], kickback: [TOP, -3, 0, 0], drain: [TOP, -4, 0, 0], 'skill-shot': [TOP, -3, 0, 0], 'ball-saved': [TOP, -3, 0, 0], 'game-over': [TOP, -3, 0, 0], 'ramp-made': [TOP, -4, 0, 0],
  sling: [HIT, -5, 0.05, 6], 'bumper-1': [HIT, -5, 0.05, 5], 'bumper-2': [HIT, -5, 0.05, 5], 'bumper-3': [HIT, -5, 0.05, 5], 'drop-hit': [HIT, -5, 0.04, 8], 'lane-ding': [HIT, -8, 0.02, 0], 'rail-drop': [HIT, -7, 0.04, 6],
  'wall-tap': [SMALL, -8, 0.06, 18], 'ball-roll': [LOOP, -24, 0, 0], 'rail-roll': [LOOP, -20, 0, 0],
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
/** THE LAST STAGE: a limiter (its make-up gain taken back by TRIM), then a ceiling: nothing leaves above −1 dBFS */
export const LIMITER = Object.freeze({ threshold: -9, knee: 6, ratio: 12, attack: 0.002, release: 0.11 }), TRIM = lin(-4.95), CEIL = lin(-1);
export const ceiling = x => { const a = Math.abs(x) / CEIL, k = 0.7; return Math.sign(x) * CEIL * (a <= k ? a : k + (1 - k) * Math.tanh((a - k) / (1 - k))); };
