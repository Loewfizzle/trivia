// JAYWALK — THE SKY'S COLOURS ON A BURST (DAY SMOOTH — docs/jaywalk.md "DAY SMOOTH"): the painted band wears a CSS filter + a `color` blend by the time of
// day (css/jaywalk.css `.jw-skyline[data-tod=…]`); the fireworks now stand OVER it, so they wear the same maths in their own colours. PURE — no DOM.
// The numbers ARE the css's (tests/jaywalk-sky-tint.test.mjs holds the two together). The snow needs none: `color` keeps white white.
export const TINTS = Object.freeze({
  sunrise: { filter: [['saturate', 0.9], ['brightness', 1.05]], opacity: 0.6, stops: [['#b48ef0', 0], ['#f39ad0', 40], ['#ffb0c4', 56], ['#e4a0dc', 66], ['#b49af2', 100]] },
  golden: { filter: [['sepia', 0.4], ['saturate', 1.25], ['brightness', 1.04]], opacity: 0.62, stops: [['#ffcf70', 0], ['#ffb050', 55], ['#ffc470', 66], ['#e0a060', 100]] },
  sunset: { filter: [['saturate', 1.15], ['brightness', 0.8]], opacity: 0.78, stops: [['#6a3ab0', 0], ['#c04a96', 28], ['#ff7a40', 52], ['#ff8a48', 58], ['#9a4aa8', 68], ['#5a3a9a', 100]] },
  overcast: { filter: [['saturate', 0.22], ['brightness', 0.92], ['contrast', 0.9]], opacity: 0.35, stops: [['#8e9cb0', 0], ['#a8b4c4', 100]] },
});
export const ROWS = 8;   // (the blend's gradient runs down the band: a colour is worked out for each eighth of it)
const c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
export const rgbOf = hx => [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16) / 255);
export const hexOf = c => `#${c.map(v => Math.round(c1(v) * 255).toString(16).padStart(2, '0')).join('')}`;
const mul = (m, c) => [0, 3, 6].map(i => c1(m[i] * c[0] + m[i + 1] * c[1] + m[i + 2] * c[2]));
const FN = {
  saturate: (s, c) => mul([0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s, 0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s, 0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s], c),
  sepia: (a, c) => { const q = 1 - a; return mul([0.393 + 0.607 * q, 0.769 - 0.769 * q, 0.189 - 0.189 * q, 0.349 - 0.349 * q, 0.686 + 0.314 * q, 0.168 - 0.168 * q, 0.272 - 0.272 * q, 0.534 - 0.534 * q, 0.131 + 0.869 * q], c); },
  brightness: (b, c) => c.map(v => c1(v * b)), contrast: (k, c) => c.map(v => c1((v - 0.5) * k + 0.5)),
};
const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
/** the `color` blend: the source's hue + saturation at the backdrop's own light */
function colorBlend(src, back) {
  const d = lum(back) - lum(src), c = src.map(v => v + d), l = lum(c), n = Math.min(...c), x = Math.max(...c);
  return c.map(v => { let q = v; if (n < 0) q = l + (q - l) * l / (l - n); if (x > 1) q = l + (q - l) * (1 - l) / (x - l); return c1(q); });
}
const stopAt = (S, y) => { let i = 0; while (i < S.length - 2 && y > S[i + 1][1]) i++; const a = S[i], b = S[i + 1], u = c1((y - a[1]) / (b[1] - a[1])), p = rgbOf(a[0]), q = rgbOf(b[0]); return p.map((v, k) => v + (q[k] - v) * u); };
/** a colour as the band shows it at `y` (0 the top … 1 the wall) · a look with no tint = as it is */
export function tintOf(key, hx, y) {
  const T = TINTS[key];
  if (!T) return hx;
  const b = T.filter.reduce((c, [f, v]) => FN[f](v, c), rgbOf(hx)), s = colorBlend(stopAt(T.stops, y * 100), b);
  return hexOf(b.map((v, i) => v + (s[i] - v) * T.opacity));
}
/** every colour at every row: table[row][i] · null = no tint (noon, night) */
export const tintTable = (key, list) => (TINTS[key] ? Array.from({ length: ROWS }, (_, r) => list.map(hx => tintOf(key, hx, (r + 0.5) / ROWS))) : null);
