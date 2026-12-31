// THE PASSWORD, NORDHOUSE — THE DISSOLVE (the owner, Dec 30 — docs/password.md "NORDHOUSE"): a word solved = no zoom, no light. The board, the sign, the tag, the tray + the keys fade out; the bonfire
// fades in over the beach (scene.js#melt), slow, eased at both ends; word two's empty board fades in on it. Word two: the camp stands alone a moment (the tent by the lake), then the end screen
// comes in whole. PURE: the times (ms from the last tile's landing) + the frames; view.js#melt plays them. Opacity only.
export const MELT = Object.freeze({
  glow: 320, away: 300, cut: 640, in: 300,
  one: Object.freeze({ melt: 700, ms: 2600, board: 2150, keys: 2450, done: 3300 }),   // (the keys never later: the run's time counts in the tie-break)
  two: Object.freeze({ end: 2620, in: 350 }),
  most: 6000,                                                                          // (whatever failed: the end state)
});
const STILL = 160;
/** PURE: the same with Reduce Motion: every fade 160 ms, one after the other */
export const MELT_STILL = Object.freeze({
  glow: 0, away: STILL, cut: STILL, in: STILL,
  one: Object.freeze({ melt: STILL, ms: STILL, board: STILL * 2, keys: STILL * 3, done: STILL * 3 }),
  two: Object.freeze({ end: STILL * 2, in: STILL }), most: 6000,
});
/** PURE: how much of the bonfire at the share t of its way: eased at both ends */
export const shareAt = t => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); };
export const meltFrames = (n = 26) => Array.from({ length: n + 1 }, (_, i) => ({ offset: i / n, opacity: shareAt(i / n).toFixed(4) }));
