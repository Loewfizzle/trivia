// THE ALIEN RUNNER — THE MIX (docs/alienrun.md "THE SOUNDS"): how loud each of the 38 sounds is, which ones give way, how the cells climb. PURE, no imports: every number of the sound lives here.
// (The files are all one loudness through a phone's speaker: scripts/build-alienrun-sounds.py.) sfx.js plays, ears.js decides when.

/** THE PRIORITY, highest first; each has its own voices: a full class drops its own oldest one. Together never more than VOICES, the loops too */
export const TOP = 0, WORLD = 1, MOVE = 2, SMALL = 3, LOOP = 4;
export const MOST = Object.freeze([4, 5, 4, 4]), VOICES = 16, LOOPS = 4;
/** what gives way (THE DUCK): the steps, the cells, the loops */
export const GIVES = Object.freeze([false, false, false, true, true]);
/** dB + how long (s) it holds: a hit · a warning; down in 0.03 s, back in 0.25 s */
export const DUCK = Object.freeze({ hit: [-6, 0.45], warn: [-4, 0.3] }), DUCK_DOWN = 0.03, DUCK_UP = 0.25;

/** THE SOUNDS: [class, dB, its moment: 'now' = the moment he does it (or it happens to him), a word = known before: its LOUDEST moment lands there, how far into the file it starts when it is 'now' (s), how far its pitch strays (±)] */
export const MIX = Object.freeze({
  hit: [TOP, 0, 'now'], knockout: [TOP, 0, 'now'], 'cell-big': [TOP, -2.5, 'now', 0.17], 'fence-break': [TOP, -4, 'now'], 'barricade-break': [TOP, -4, 'now', 0.03], 'new-best': [TOP, -3, 'now'], 'run-over': [TOP, -4, 'now'], 'ship-crash': [TOP, -1, 'touchdown'],
  'shield-back': [WORLD, -5, 'the leap out, the line of Times Square'], 'ship-board': [WORLD, -3, 'the line of the flight'], 'station-door': [WORLD, -6, 'shut'], 'station-exit': [WORLD, -4, 'the exit'], 'field-on': [WORLD, -5, '0.35 s behind the exit'], 'field-flare': [WORLD, -8, 'now', 0.03, 0.05],
  meteor: [WORLD, -8, 'it reaches him', 0, 0.05], plane: [WORLD, -5, 'it reaches him'], 'bus-pass': [WORLD, -7, 'it reaches him', 0, 0.03], 'wrecking-ball': [WORLD, -6, 'WARN'], 'taxi-horn': [WORLD, -9, 'its slide begins', 0, 0.03], 'cow-moo': [WORLD, -9, '1 s before her', 0, 0.04], beam: [WORLD, -4, '90 % of the beam'],
  jump: [MOVE, -5.5, 'now', 0, 0.03], land: [MOVE, -6, 'now', 0, 0.03], slam: [MOVE, -4.5, 'now'], slide: [MOVE, -8.5, 'now', 0, 0.03], 'ship-turn': [MOVE, -10.5, 'now', 0, 0.03], 'ship-climb': [MOVE, -8.5, 'now'], 'ship-dive': [MOVE, -8.5, 'now'], 'cow-bounce': [MOVE, -4, 'now', 0.04], 'near-miss': [MOVE, -9, 'now', 0, 0.05],
  lane: [SMALL, -12.5, 'now', 0, 0.05], cell: [SMALL, -12, 'now'], 'step-moon': [SMALL, -15.5, 'a foot lands', 0, 0.05], 'step-ground': [SMALL, -14.5, 'a foot lands', 0, 0.05],
  'ship-engine': [LOOP, -15, 'take-off to touchdown'], combine: [LOOP, -9.5, 'the nearest one'], drone: [LOOP, -12, 'the nearest one'], crowd: [LOOP, -11, 'the last 60 m of New York to the beam, its loudest in the last 10 s'],
});
/** what warns: the loops, the steps + the cells give way to it as it is loudest */
export const WARNS = Object.freeze(new Set(['plane', 'meteor', 'bus-pass', 'wrecking-ball', 'taxi-horn', 'station-door']));
export const lin = db => 10 ** (db / 20);

/** THE CELLS climb (semitones from the file's own note), then the last two in turn; from the bottom again after QUIET without one; never two within GAP (ticks: 0.35 s, 0.067 s) */
export const NOTES = Object.freeze([-9, -7, -5, -2, 0]), QUIET = 21, GAP = 4;
export const noteOf = k => NOTES[k < NOTES.length ? k : NOTES.length - 1 - (k - NOTES.length + 1) % 2];
export const rateOf = semis => 2 ** (semis / 12);

/** the crowd until the road is clear (a share of its loudest: 5 dB less) */
export const CROWD_LOW = 0.56;
/** A LOOP is heard this many seconds ahead, goes in this many behind · the crowd's meters · a taxi's horn at most every … (ticks) · how long before its start a sound is handed over (s) */
export const AHEAD = 1.6, BEHIND = 0.4, CROWD_M = 60, HORN_EVERY = 240, EARLY = 0.05;

/** THE LAST STAGE: a limiter (its make-up gain taken back by TRIM), then a ceiling: nothing leaves above −1 dBFS */
export const LIMITER = Object.freeze({ threshold: -9, knee: 6, ratio: 12, attack: 0.002, release: 0.11 }), TRIM = lin(-4.95), CEIL = lin(-1);
export const ceiling = x => { const a = Math.abs(x) / CEIL, k = 0.7; return Math.sign(x) * CEIL * (a <= k ? a : k + (1 - k) * Math.tanh((a - k) / (1 - k))); };
