// BOT BLITZ — THE MIX (docs/botblitz.md "THE MIX"): which sound is louder than which, who gives way to whom, how often a sound may play, the ding's climb.
// PURE, no imports: every number of the sound lives here (the files are all one loudness: scripts/build-botblitz-sounds.py). sfx.js plays, sound.js decides when.

/** THE PRIORITY, highest first: the announcer · the warnings · the flip + the big booms · the dings · the enemies + the small sounds · the guns. Each has its own
 *  voices (`most`): a full class drops its own oldest one, so nothing small can ever take a warning's place */
export const SAY = 0, WARN = 1, BIG = 2, DING = 3, FOE = 4, GUN = 5;
export const CLASSES = Object.freeze([['say', 2], ['warn', 3], ['big', 4], ['ding', 6], ['foe', 6], ['gun', 3]].map(([name, most]) => Object.freeze({ name, most })));
/** never more than this many sounds at once, the loops too */
export const VOICES = 26, LOOPS = 4;
/** WHO GIVES WAY (dB, by class): while the announcer speaks · while a warning sounds · for a moment under a big one */
export const DUCK = Object.freeze([
  Object.freeze({ by: SAY, hold: 0.8, down: [0, -4, -9, -10, -12, -15] }),
  Object.freeze({ by: WARN, hold: 0.8, down: [0, 0, -5, -8, -10, -12] }),
  Object.freeze({ by: BIG, hold: 0.35, down: [0, 0, 0, -2, -5, -8] }),
]);
/** the duck's own speed (s): down fast, back softly */
export const DUCK_DOWN = 0.04, DUCK_UP = 0.25;

/** THE SOUNDS: [class, dB, the shortest time between two (ms), how far its pitch strays (± a share), where it is cut (s; 0 = it rings out)] */
export const MIX = Object.freeze({
  'say-botblitz': [SAY, 1, 1000, 0, 0], 'say-record': [SAY, 1, 1000, 0, 0], 'say-megabot': [SAY, 1, 1000, 0, 0], 'say-avalanche': [SAY, 1, 1000, 0, 0], 'say-rampage': [SAY, 1, 1000, 0, 0], 'say-boss': [SAY, 1, 1000, 0, 0], 'say-overtime': [SAY, 1, 1000, 0, 0], 'say-getaway': [SAY, 1, 1000, 0, 0],
  'missile-lock': [WARN, 2, 400, 0, 0.96], 'tripod-warn': [WARN, 1, 250, 0, 0], 'rogue-charge': [WARN, 1, 900, 0, 0], 'saucer-beam': [WARN, -2, 0, 0, 0], 'laser-hum': [WARN, -7, 0, 0, 0], 'avalanche-rumble': [WARN, -8, 0, 0, 0], 'armor-crack': [WARN, 1, 300, 0, 0],
  'boss-charge': [WARN, 1, 300, 0, 0], 'boss-enter': [BIG, 0, 1000, 0, 0], 'boss-laser': [BIG, 0, 200, 0, 0], 'boss-claw-break': [BIG, 0, 200, 0, 0], 'boss-boom': [BIG, 1, 1000, 0, 0], 'boss-hit': [FOE, -8, 250, 0.06, 0],   // THE BOSS (P3F): his hits at most 4 a second
  'gate-flip': [BIG, -1, 120, 0, 0], 'rock-gold': [BIG, -2, 120, 0, 0], 'rock-boom': [BIG, -4, 110, 0.06, 0], 'rock-hit': [BIG, -2, 110, 0.05, 0], 'rocket-boom': [BIG, -7, 160, 0.08, 0],
  'missile-fire': [BIG, -5, 300, 0.03, 0], 'saucer-crash': [BIG, -3, 150, 0, 0], 'tripod-stomp': [BIG, -2, 200, 0.03, 0], 'tripod-death': [BIG, -3, 150, 0, 0], 'mega-join': [BIG, -3, 500, 0, 0], 'mega-burst': [BIG, -1, 500, 0, 0], 'laser-slice': [BIG, -3, 200, 0.03, 0],
  'run-over': [BIG, 0, 500, 0, 0], 'new-best': [BIG, -5, 500, 0, 0], 'run-start': [BIG, -4, 500, 0, 0],
  'ship-arrive': [BIG, -5, 500, 0, 0], 'ship-bank': [BIG, -3, 500, 0, 0], 'zone-warp': [BIG, -4, 500, 0, 0], 'armor-fix': [BIG, -2, 500, 0, 0],
  'gate-ding': [DING, -7, 0, 0, 0.42],
  'gate-good': [FOE, -5, 200, 0.02, 0], 'gate-bad': [FOE, -4, 200, 0.02, 0], 'rampage-ready': [BIG, -2, 500, 0, 0],   // (P4F: the button comes)
  'gun-up': [FOE, -3, 200, 0, 0], 'gun-down': [FOE, -4, 200, 0, 0], 'gate-metal': [FOE, -11, 240, 0.04, 0.4],
  'rock-crack': [FOE, -8, 90, 0.08, 0], 'rock-roll': [FOE, -11, 0, 0, 0], 'bots-join': [FOE, -9, 130, 0.05, 0], 'bot-lost': [FOE, -13, 110, 0.16, 0.45], 'bot-chirp': [FOE, -13, 9000, 0.12, 0],
  'blob-splat': [FOE, -8, 130, 0.1, 0], 'tripod-step-1': [FOE, -8, 150, 0.03, 0], 'tripod-step-2': [FOE, -8, 150, 0.03, 0], 'rogue-clash': [FOE, -9, 260, 0.09, 0.7], 'pod-open': [FOE, -4, 150, 0, 0],
  'mega-stomp': [FOE, -11, 200, 0.05, 0], 'alone-heart': [FOE, -8, 0, 0, 0],
  'rocket-launch': [FOE, -9, 300, 0.05, 0], 'lightning': [FOE, -8, 330, 0.07, 0], 'shield-up': [FOE, -4, 200, 0, 0], 'shield-down': [FOE, -4, 200, 0, 0],
  'gun-pistol': [GUN, -17, 0, 0.03, 0.4], 'gun-rifle': [GUN, -16, 0, 0.03, 0.4], 'gun-minigun': [GUN, -13, 0, 0, 0], 'mega-cannon': [GUN, -11, 0, 0.03, 0.7],
});
/** how long each word takes (s): two of them are never said at once — the later one waits for the end of the first, one that would wait longer than LATE_SAY is left out */
export const SAY_S = Object.freeze({ 'say-botblitz': 2.78, 'say-record': 2.43, 'say-megabot': 2.61, 'say-avalanche': 1.87, 'say-rampage': 2.1, 'say-boss': 1.65, 'say-overtime': 3.35, 'say-getaway': 1.59 }), LATE_SAY = 1.4, LATE_AWAY = 0.6;
export const lin = db => 10 ** (db / 20);

/** THE LAST STAGE: a limiter (its own make-up gain taken back by TRIM), then THE CEILING — nothing leaves above −1 dBFS, whatever piles up */
export const LIMITER = Object.freeze({ threshold: -9, knee: 6, ratio: 12, attack: 0.002, release: 0.11 });
export const TRIM = lin(-4.95), TOP = lin(-1);
/** straight up to 0.7 of the ceiling, then bent over: never a corner, never past TOP */
export const ceiling = x => { const a = Math.abs(x) / TOP, k = 0.7; return Math.sign(x) * TOP * (a <= k ? a : k + (1 - k) * Math.tanh((a - k) / (1 - k))); };

// ---- THE DING: one a count-up, DING_GAP apart at least (under 14 a second), climbing a five-note scale (semitones from the bell's own note, a high F sharp)
export const DING_GAP = 0.0725;
/** a red gate's notes, low · a blue one's, from an octave under the bell to a tone over it: the cap (higher turns shrill) */
export const RED_NOTES = Object.freeze([-24, -22, -20, -17, -15]), BLUE_NOTES = Object.freeze([-12, -10, -8, -5, -3, 0, 2]);
/** the ding (counted from 0) that reaches each next note: fast at first (one bot lands five in an approach), then slower */
export const CLIMB = Object.freeze([0, 1, 2, 4, 7, 11, 16]);
/** the `k`-th ding of a gate, in semitones: on the highest note reached, every other one a note under it (a held note would drill) */
export function noteOf(k, red) {
  const N = red ? RED_NOTES : BLUE_NOTES; let i = 0;
  while (i + 1 < N.length && k >= CLIMB[i + 1]) i++;
  return N[i > 0 && (k - CLIMB[i]) % 2 ? i - 1 : i];
}
export const rateOf = semis => 2 ** (semis / 12);

/** THE GUN: one voice for the whole army, as steady as a clock: the time between two shots (s) by the gun + its hits a second (at most 6 / 8 a second) */
export const gunEvery = (gun, hits) => 1 / Math.min(gun ? 8 : 6, Math.max(2, hits));
