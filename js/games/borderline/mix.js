// BORDERLINE — THE MIX (docs/borderline.md "THE SOUND"): which sound is louder than which, how often one may play, the climb of the state reveals. PURE, no imports. The files are all one
// loudness through a phone's speaker (scripts/build-borderline-sounds.py) but `place`: a thin click, 7 dB under the rest — made up for here.
/** [dB, the shortest time between two of it (ms), how far its pitch strays (± a share)] */
export const MIX = Object.freeze({
  'spin-whoosh': [-10, 300, 0], tick: [-20, 66.7, 0.03], drop: [-10, 300, 0], lock: [-6, 200, 0], tap: [-9, 40, 0], pulse: [-10, 400, 0], right: [-7, 300, 0], wrong: [-8, 110, 0], wave: [-7, 500, 0],
  capital: [-9, 200, 0], burst: [-8, 300, 0], place: [-10 + 7, 40, 0.02], unplace: [-10, 40, 0.02], lockin: [-6, 300, 0], 'reveal-note': [-8, 110, 0], finish: [-7, 900, 0], perfect: [-5, 900, 0],
});
/** a quiet wrong (after the first reveal's own): this many dB under it */
export const QUIET = -6;
/** THE CLIMB: every RIGHT state is a step higher; a miss does not climb */
export const CLIMB = Object.freeze([0, 3, 5, 7, 12]);
export const VOICES = 14, lin = db => 10 ** (db / 20), rateOf = semis => 2 ** (semis / 12);
/** THE LAST STAGE: a limiter (its own make-up gain taken back by TRIM), then THE CEILING: nothing leaves above −1 dBFS, whatever piles up */
export const LIMITER = Object.freeze({ threshold: -9, knee: 6, ratio: 12, attack: 0.002, release: 0.11 }), TRIM = lin(-4.95), TOP = lin(-1);
export const ceiling = x => { const a = Math.abs(x) / TOP, k = 0.7; return Math.sign(x) * TOP * (a <= k ? a : k + (1 - k) * Math.tanh((a - k) / (1 - k))); };
