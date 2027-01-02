// PINBALL — WHOLE NUMBERS (docs/pinball.md "THE ENGINE"). PURE, no imports. Everything the game keeps is a whole number, so the same presses give the same game on every
// phone and on a server: no Math.sin / cos / hypot / random here or anywhere in the engine; a root is checked by multiplying it back; an angle comes from the stored table.
//   places  1/1000 mm (µm); a ball keeps its place finer, in FINE parts of a µm, so a slow ball loses nothing   ·   speeds  µm a second
//   a direction = two whole numbers, UNIT long   ·   angles  TURN parts of a degree
export const FINE = 15360, UNIT = 65536, TURN = 1024;
/** to the nearest whole number (never -0) */
export const rd = v => Math.floor(v + 0.5) + 0;
/** the whole root of a whole number: the browser's root is only a guess, the two lines under it make it exact */
export function root(n) { let r = Math.floor(Math.sqrt(n)); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++; return r; }
/** sine, a value a degree, × 1048576 */
const SINE = [0, 18300, 36595, 54878, 73145, 91389, 109606, 127789, 145934, 164033, 182083, 200078, 218011, 235878, 253673, 271391, 289027, 306574, 324028, 341383, 358634, 375776, 392803, 409711, 426494, 443147, 459665, 476044, 492277, 508360, 524288, 540057, 555661, 571095, 586356, 601438, 616338, 631049, 645568, 659890, 674012, 687928, 701634, 715127, 728402, 741455, 754282, 766880, 779244, 791370, 803256, 814897, 826289, 837430, 848316, 858943, 869309, 879410, 889243, 898805, 908093, 917105, 925838, 934288, 942454, 950333, 957922, 965219, 972223, 978930, 985339, 991448, 997255, 1002758, 1007956, 1012847, 1017429, 1021701, 1025662, 1029311, 1032646, 1035666, 1038371, 1040760, 1042832, 1044586, 1046022, 1047139, 1047937, 1048416, 1048576];
/** sine of a whole angle (TURN parts of a degree), UNIT = 1: between two degrees a straight line (off by 0.004 % at most) */
export function sin(a) {
  const full = 360 * TURN; a = ((a % full) + full) % full; let s = 1; if (a >= 180 * TURN) { a -= 180 * TURN; s = -1; } if (a > 90 * TURN) a = 180 * TURN - a;
  const i = Math.floor(a / TURN), f = a - i * TURN, v = i >= 90 ? SINE[90] : SINE[i] + (SINE[i + 1] - SINE[i]) * f / TURN; return s * rd(v / 16) + 0;
}
export const cos = a => sin(a + 90 * TURN);
/** the seed's own dice: a word → a number that is never 0; the next number of it */
export function seedOf(word) { let h = 2166136261; for (const c of String(word)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 2147483646 + 1; }
export const roll = s => (s * 48271) % 2147483647;
