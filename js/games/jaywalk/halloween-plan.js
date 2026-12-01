// JAYWALK — HALLOWEEN, the PURE half (SEASONS 2 — docs/jaywalk.md "SEASONS 2"): which pumpkin stands on which edge, which gravestone on which cell — the
// course's seed, the lane, the cell + the day's stage alone (tests/jaywalk-seasons2.test.mjs). The scene's half: halloween.js.
export const MODELS = Object.freeze(['pumpkin', 'jack-o-lantern', 'gravestone-a', 'gravestone-b', 'gravestone-c', 'bare-tree']);
export const COLS = 9;
/** THE SIZES (cells): a pumpkin's base scale + its spread (the model is 0.377 across, 0.321 high → ≈ 0.6–0.8 across: bigger than the edge crates +
 *  barrels) · a gravestone's scale [x, y, z] (each fills its cell as the prop it stands for) · the bare tree's height + its across */
export const SIZE = Object.freeze({ pumpkin: 1.75, spread: 0.45, 'gravestone-a': [1.8, 1.7, 2.1], 'gravestone-b': [1.75, 1.32, 1.75], 'gravestone-c': [1.02, 1.5, 1.9], tree: [1.55, 1.35] });
/** which gravestone stands on a cell (0 · 1 · 2 → a · b · c) — PURE: the course's seed + the lane + the cell */
export const stoneOf = (hsh, vseed, lane, c) => Math.floor(hsh(vseed ^ (lane * 613), c * 37 + 19) * 2.9999);
/** the pumpkins at one edge of a ground lane (side −1 · 1) on a day of this season — PURE: [] or 1–2 of { x (cells from the play area's edge, outward), dz, s,
 *  ry, jack }. A day's bigger share only ADDS to the day before's (the same spots, the same turns). */
export function pumpkinsAt(hsh, vseed, lane, side, SZ, out = []) {
  out.length = 0;
  const hk = vseed ^ (lane * 4391), k = side < 0 ? 3 : 71;
  if (lane < 1 || !(SZ.pumpkins > 0) || hsh(hk, k) >= SZ.pumpkins) return out;
  const one = n => ({ x: 0.36 + 0.16 * hsh(hk, k + 11 + n), dz: n ? -0.2 : 0.2 + 0.12 * hsh(hk, k + 13), s: n ? 0.78 : 0.86 + SIZE.spread * hsh(hk, k + 17), ry: (hsh(hk, k + 19 + n) - 0.5) * 0.9 - side * 0.25, jack: hsh(hk, k + 23 + n) < SZ.jacks });
  out.push(one(0));
  if (hsh(hk, k + 29) < 0.45 * SZ.pumpkins) { const b = one(1); b.x += 0.52; out.push(b); }   // (a pair: the second one behind, farther out)
  return out;
}
