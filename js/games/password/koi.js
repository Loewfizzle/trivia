// THE PASSWORD BY DAY — THE KOI's swimming, tried and measured before run B (japan-target-2.zip, koi/koi.js; docs/password.md "THE KOI"): life.js calls it. The round, the pace, the bend and the
// shadow's place are that file's; HOW a fish is painted was made cheaper on Dec 28 (drawKoi: its strips straight onto its own canvas, the blurred shadow at half the density).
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
/** ctx: a canvas m px a pt, its top left at (ox, oy) pt · img · shadow (the same picture filled dark + blurred ONCE beforehand, 2 pt, baked at HALF the density) · o = { len, alpha, m, ox, oy }
 *  tmp: { soft, off } = helper canvases of this fish's own. soft: the shadow's strips at half the density, laid on the fish's canvas in one piece (it is see-through: strip on strip would show).
 *  off: only for a picture that is see-through itself (alpha under 1); at alpha 1 the fish's strips go STRAIGHT onto ctx, over the shadow. */
export function drawKoi(ctx, j, t, img, shadow, tmp, o, T = TRACK) {
  const N = 30, L = o.len, S = L / N, W = L * img.width / img.height, M = o.m, s0 = sOf(T, j, t), v = strokeOf(j, t), ph = t * 3.1 + 1.6 * Math.sin(t * 0.42 + j * 2.1) + j * 2, P = [];
  for (let i = 0; i <= N; i++) { const p = at(T, s0 - i * S), q = at(T, s0 - i * S + 1), a = Math.atan2(q[0] - p[0], -(q[1] - p[1])), u = i / N, off_ = Math.sin(ph - u * 4) * (0.006 + 0.075 * u * u) * L * (0.55 + 0.45 * v); P.push([p[0] + Math.cos(a) * off_, p[1] + Math.sin(a) * off_]); }
  const mid = P[N >> 1], X = (mid[0] - (o.ox || 0)) * M, Y = (mid[1] - (o.oy || 0)) * M;   // (the middle of the fish on ctx, px)
  /** the picture in n strips along the spine, m px a pt, the fish's middle at (x, y) px — each strip reaches a quarter into the next: no crack in a bend */
  const lay = (q, src, n, m, x, y) => { const e = N / n, H = S * e, w = src.width, cut = src.height / n; for (let i = n - 1; i >= 0; i--) { const A = P[i * e], B = P[(i + 1) * e], a = Math.atan2(A[0] - B[0], -(A[1] - B[1])), c = Math.cos(a), s = Math.sin(a), f = Math.min(1.25, n - i); q.setTransform(m * c, m * s, -m * s, m * c, x + m * (A[0] - mid[0]), y + m * (A[1] - mid[1])); q.drawImage(src, 0, i * cut, w, cut * f, -W / 2, 0, W, H * f); } q.setTransform(1, 0, 0, 1, 0, 0); };
  const helper = (name, m) => { const c = tmp[name] || (tmp[name] = document.createElement('canvas')), D = Math.ceil(L * 1.45 * m), q = c.getContext('2d'); if (c.width !== D) c.width = c.height = D; else q.clearRect(0, 0, D, D); return { c, q, D }; };
  const s = helper('soft', M / 2); lay(s.q, shadow, 15, M / 2, s.D / 2, s.D / 2);
  ctx.globalAlpha = 0.14; ctx.drawImage(s.c, X + 4 * M - s.D, Y + 12 * M - s.D, s.D * 2, s.D * 2);
  ctx.globalAlpha = o.alpha;
  if (o.alpha < 1) { const f = helper('off', M); lay(f.q, img, N, M, f.D / 2, f.D / 2); ctx.drawImage(f.c, X - f.D / 2, Y - f.D / 2); }
  else lay(ctx, img, N, M, X, Y);
  ctx.globalAlpha = 1;   // (the transform is back too — lay's last line: the next clearRect wipes the whole canvas, or the fish would smear)
}
