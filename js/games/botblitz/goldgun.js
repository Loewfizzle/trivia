// BOT BLITZ — THE GOLD GUN (P4G — docs/botblitz.md "THE BUTTON"): the leader's own MINIGUN, the very pieces of his model (leader.js builds him from this list), painted ONCE in gold light by the phone's
// plain 2D pen — a few hundred little faces, back to front. After that it is a picture that only moves + fades.
/** the minigun, along +z (his front): ['rod', radius, length, up, along, what (2 steel · 3 a dark part), aside, sides] · ['box', wide, high, deep, up, along, what, aside] */
export const MINI = Object.freeze([
  ['rod', 0.185, 0.3, 0.02, 0.14, 2, 0, 14], ['rod', 0.13, 0.12, 0.02, 0.33, 3, 0, 12],
  ...Array.from({ length: 6 }, (_, i) => ['rod', 0.042, 0.5, 0.02 + 0.105 * Math.sin(i * 1.0472), 0.6, i & 1 ? 3 : 2, 0.105 * Math.cos(i * 1.0472), 6]),
  ['rod', 0.16, 0.07, 0.02, 0.8, 2, 0, 14], ['box', 0.13, 0.12, 0.2, 0.22, 0.14, 3, 0], ['box', 0.2, 0.1, 0.14, 0, 0.14, 3, 0.14],
].map(Object.freeze));
/** the gold (P4H, much brighter): in the shade · lit · a glint. A bright band + a darker one run along every round piece (BAND): polished metal */
export const GOLD = Object.freeze([[0, 0xb86800], [0.16, 0xe89a00], [0.32, 0xffb900], [0.5, 0xffcf12], [0.68, 0xffe04a], [0.8, 0xffee90], [0.88, 0xffffff]]); const EDGE = '#241000', DARK = 0.7;
const hump = (d, m) => Math.exp(-(((d - m) / 0.13) ** 2)); /** how much light a face gets that looks `d` (−1 … 1) at the lamp */ export const lightOf = d => 0.3 + 0.62 * d + 0.16 * (hump(d, 0.62) - 0.6 * hump(d, 0.18));
function tint(t) { let i = 1; while (i < GOLD.length - 1 && GOLD[i][0] < t) i++; const [a, A] = GOLD[i - 1], [b, B] = GOLD[i], k = Math.max(0, Math.min(1, (t - a) / (b - a))), m = s => Math.round((A >> s & 255) + ((B >> s & 255) - (A >> s & 255)) * k); return `rgb(${m(16)},${m(8)},${m(0)})`; }
const TURN = 0.5, DIP = 0.42, L = [-0.42, 0.74, 0.52];
/** a point of the gun → [right, up, towards you]: its muzzle turned a little to you, seen from a little above */
const see = ([x, y, z]) => { const u = z * Math.cos(TURN) + x * Math.sin(TURN), w = z * Math.sin(TURN) - x * Math.cos(TURN); return [u, y * Math.cos(DIP) - w * Math.sin(DIP), w * Math.cos(DIP) + y * Math.sin(DIP)]; };
/** one piece → its faces that look at you: { p: the corners, t: how much light (0 … 1) } */
function faces(q) {
  const out = [], face = (P, N) => { const n = see(N); if (n[2] <= 0.001) return; const d = n[0] * L[0] + n[1] * L[1] + n[2] * L[2]; out.push({ p: P.map(see), t: Math.max(0, Math.min(1, lightOf(d))) }); };
  if (q[0] === 'rod') {
    const [, r, d, y, z, , x] = q, S = r > 0.1 ? 30 : 12, at = (a, k) => [x + r * Math.cos(a), y + r * Math.sin(a), z + k * d / 2], A = i => i * 2 * Math.PI / S;
    for (let i = 0; i < S; i++) { const m = A(i + 0.5); face([at(A(i), -1), at(A(i + 1), -1), at(A(i + 1), 1), at(A(i), 1)], [Math.cos(m), Math.sin(m), 0]); }
    for (const k of [-1, 1]) face(Array.from({ length: S }, (_, i) => at(A(i), k)), [0, 0, k]);
  } else {
    const [, w, h, d, y, z, , x] = q, c = (i, j, k) => [x + i * w / 2, y + j * h / 2, z + k * d / 2];
    for (const s of [-1, 1]) { face([c(s, -1, -1), c(s, 1, -1), c(s, 1, 1), c(s, -1, 1)], [s, 0, 0]); face([c(-1, s, -1), c(1, s, -1), c(1, s, 1), c(-1, s, 1)], [0, s, 0]); face([c(-1, -1, s), c(1, -1, s), c(1, 1, s), c(-1, 1, s)], [0, 0, s]); }
  }
  return out;
}
/** back to front, by hand: the side grip · the drum · its handle · the collar · the barrels, the far ones first · the ring round them · their mouths */
const deep = q => see([q[6], q[3], q[4]])[2], ORDER = [MINI[10], MINI[0], MINI[9], MINI[1], ...MINI.slice(2, 8).sort((p, q) => deep(p) - deep(q)), MINI[8]];
/** paints it into the pen `c`: `len` css px from end to end, its middle at (x, y), turned up by `tilt` */
export function drawGun(c, x, y, len, tilt) {
  const P = ORDER.map(q => ({ f: faces(q), k: (q[0] === 'rod' ? q[5] : q[6]) === 3 ? DARK : 1 })); let a = 9, b = -9, l = 9, h = -9; for (const q of P) for (const f of q.f) for (const [u, v] of f.p) { a = Math.min(a, u); b = Math.max(b, u); l = Math.min(l, v); h = Math.max(h, v); }
  const s = len / (b - a), mu = (a + b) / 2, mv = (l + h) / 2, trace = p => { c.beginPath(); p.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo']((u - mu) * s, -(v - mv) * s)); c.closePath(); };
  c.save(); c.translate(x, y); c.rotate(-tilt); c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = EDGE;
  c.lineWidth = len * 0.052; for (const q of P) for (const f of q.f) { trace(f.p); c.stroke(); }                             // (the thick dark line round all of it)
  for (const q of P) { c.lineWidth = len * 0.017; c.strokeStyle = EDGE; for (const f of q.f) { trace(f.p); c.stroke(); } c.lineWidth = 0.7; for (const f of q.f) { trace(f.p); c.fillStyle = c.strokeStyle = tint(f.t * q.k); c.fill(); c.stroke(); } }
  // (the six mouths, dark, in the ring's face)
  c.fillStyle = EDGE; for (let i = 0; i < 6; i++) { const m = i * 1.0472 + 0.26, r = 0.036; trace(Array.from({ length: 12 }, (_, j) => see([0.1 * Math.cos(m) + r * Math.cos(j * 0.5236), 0.02 + 0.1 * Math.sin(m) + r * Math.sin(j * 0.5236), 0.836]))); c.fill(); }
  c.restore();
}
