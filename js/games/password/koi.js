// THE PASSWORD BY DAY — THE KOI's swimming, tried and measured before this run and used AS IT IS (japan-target-2.zip, koi/koi.js; docs/password.md "THE KOI"): life.js calls it.
// THE KOI: two painted fish (300 x 700, head up) that swim one slow round, opposite each other, half of it under the board. Everything is a pure function of the time t
// (seconds): nothing to steer, nothing that can get stuck, the same picture for the same t (tests: draw at a fixed t).
// The fish's spine IS the path behind its nose, plus the tail's wave: it bends exactly as much as it turns. No pixel warping, only drawImage.
// Units: pt of the 402-wide screen. track = { cx, cy, a (half the straight), r (the turn's radius), v (pt a second) }
// The round: two lanes in the open water above and below the tag, wide turns at the sides (partly under the board and the tray). x mirrored round 201.
const HALF = [[201, 610], [262, 611], [312, 612], [349, 603], [369, 577], [356, 549], [318, 541], [262, 551]];
const RING = [...HALF, [201, 556], ...HALF.slice(1).reverse().map(([x, y]) => [402 - x, y + 3])];
export const TRACK = (() => {      // a smooth closed line through them, measured: 600 points the same distance apart
  const n = RING.length, fine = []; for (let i = 0; i < n; i++) for (let k = 0; k < 60; k++) { const u = k / 60, [a, b, c, d] = [-1, 0, 1, 2].map(j => RING[(i + j + n) % n]), f = m => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u ** 3); fine.push([f(0), f(1)]); }
  let P = fine; for (let r = 0; r < 60; r++) P = P.map((p, i) => { const a = P[(i + P.length - 6) % P.length], b = P[(i + 6) % P.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
  const D = [0]; for (let i = 1; i <= P.length; i++) { const p = P[i % P.length], q = P[i - 1]; D.push(D[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); }
  const L = D[P.length], pts = []; for (let i = 0, j = 0; i < 600; i++) { const s = i / 600 * L; while (D[j + 1] < s) j++; const u = (s - D[j]) / (D[j + 1] - D[j]), p = P[j], q = P[(j + 1) % P.length]; pts.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); }
  return { pts, L, v: 14 };
})();
const at = (T, s) => { const u = ((s / T.L % 1) + 1) % 1 * 600, i = Math.floor(u), p = T.pts[i % 600], q = T.pts[(i + 1) % 600]; return [p[0] + (q[0] - p[0]) * (u - i), p[1] + (q[1] - p[1]) * (u - i)]; };
export const lengthOf = T => T.L;
/** where fish j's nose is on the round at t: strokes and glides (never backwards), the two always about half a round apart */
export const sOf = (T, j, t) => T.v * (t + 1.5 * Math.sin(t * 0.42 + j * 2.1)) + j * lengthOf(T) * 0.5 + 9 * Math.sin(t * 0.07 + j * 3);
const strokeOf = (j, t) => 0.5 + 0.5 * Math.cos(t * 0.42 + j * 2.1);
/** ctx: a canvas m px a pt, its top left at (ox, oy) pt · img, shadow (the same picture filled dark + blurred ONCE beforehand, 2 pt) · off = a small canvas of its own · o = { len, alpha, m, ox, oy } */
export function drawKoi(ctx, j, t, img, shadow, off, o, T = TRACK) {
  const N = 30, L = o.len, S = L / N, sw = img.width, sh = img.height, w = sw * L / sh, cut = sh / N, M = o.m, s0 = sOf(T, j, t), v = strokeOf(j, t), ph = t * 3.1 + 1.6 * Math.sin(t * 0.42 + j * 2.1) + j * 2, P = [];
  for (let i = 0; i <= N; i++) { const p = at(T, s0 - i * S), q = at(T, s0 - i * S + 1), a = Math.atan2(q[0] - p[0], -(q[1] - p[1])), u = i / N, off_ = Math.sin(ph - u * 4) * (0.006 + 0.075 * u * u) * L * (0.55 + 0.45 * v); P.push([p[0] + Math.cos(a) * off_, p[1] + Math.sin(a) * off_]); }
  const D = Math.ceil(L * 1.45 * M), q = off.getContext('2d'), mid = P[N >> 1]; if (off.width !== D) off.width = off.height = D;
  const lay = src => { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, D, D); for (let i = N - 1; i >= 0; i--) { const A = P[i], B = P[i + 1], a = Math.atan2(A[0] - B[0], -(A[1] - B[1])), c = Math.cos(a), s = Math.sin(a), f = Math.min(1.25, (sh - i * cut) / cut); q.setTransform(M * c, M * s, -M * s, M * c, D / 2 + M * (A[0] - mid[0]), D / 2 + M * (A[1] - mid[1])); q.drawImage(src, 0, i * cut, sw, cut * f, -w / 2, 0, w, S * f); } };
  const put = (dx, dy, al) => { ctx.globalAlpha = al; ctx.drawImage(off, (mid[0] + dx - (o.ox || 0)) * M - D / 2, (mid[1] + dy - (o.oy || 0)) * M - D / 2); };
  lay(shadow); put(4, 12, 0.14); lay(img); put(0, 0, o.alpha); ctx.globalAlpha = 1;
}
