// PINBALL — THE TABLE (docs/pinball.md "THE TABLE"). PURE: this one file makes BOTH the walls the ball hits (WALLS) and the shapes you see (SHAPES).
// Places in percent of the table, top left = 0, 0. Every shape: id · mat (tuning.js MAT: what it gives back; the view picks its color by it) · z = its base + top height (mm) · layer.
// A look can change without moving a wall: the view reads SHAPES, the ball only WALLS. form: 'wall' = a line with a thickness · 'solid' = a closed block · 'post' = a round one · 'see' = never hit
import { UNIT, TURN, rd, root, sin, cos } from './num.js';
import { TABLE, FLIP, RAMP, RAIL } from './tuning.js';

export const FLOOR = 0, LEFT = 1, RIGHT = 2, RAILS = 3, HELD = 4;
const W = TABLE.w * 10, H = TABLE.h * 10;   // (one percent, µm)
export const X = p => rd(p * W), Y = p => rd(p * H), MM = v => rd(v * 1000);
const at = (x, y) => [X(x), Y(y)], deg = a => rd(a * TURN);
/** a bow: centre, radius, from … to (degrees, 0 = right, 90 = up) */
const bow = (c, R, from, to) => ({ c, R, from: deg(from), to: deg(to) });
export const onBow = (b, a) => [b.c[0] + rd(b.R * cos(a) / UNIT), b.c[1] - rd(b.R * sin(a) / UNIT)];

// ---- THE TOP: three bows that run into each other without a corner, from x4 over the middle to x91
const TOPY = MM(15), L0 = X(4), R0 = X(91), MID = rd((L0 + R0) / 2), HALF = R0 - MID, CORNER = MM(120), SPLIT = 23;
const WIDE = CORNER + rd((HALF - CORNER) * UNIT / sin(deg(SPLIT))), HIGH = TOPY + WIDE, SHOULDER = HIGH - rd((WIDE - CORNER) * cos(deg(SPLIT)) / UNIT);
const cl = [L0 + CORNER, SHOULDER], cr = [R0 - CORNER, SHOULDER], top = [MID, HIGH];
export const ARCH = Object.freeze({ y: SHOULDER, l: cl, r: cr, top, R: CORNER, wide: WIDE, split: SPLIT });
// the launch lane's own outer wall runs into the same bow farther left; between the two: the gate
const MEET = 31, LANE1 = X(99.5), R2 = rd((LANE1 - MID - WIDE * sin(deg(MEET)) / UNIT) * UNIT / (UNIT - sin(deg(MEET)))), c2 = [LANE1 - R2, HIGH - rd((WIDE - R2) * cos(deg(MEET)) / UNIT)];
const IN = CORNER - X(8), inL = bow(cl, IN, 180, 141), inR = bow(cr, IN, 98, 0);

/** the two flippers' pivots (x, y in percent); the left one turns one way, the right one is its mirror image */
export const PIVOT = Object.freeze([at(30, 87), at(63, 87)]);
export const MOUTH = Object.freeze({ ll: [2, 12, 46], lr: [14, 24, 47], rr: [69, 79, 47], rl: [81, 91, 46] });
export const SHOTS = Object.freeze(['lr', 'rl', 'll', 'rr']);   // (left ramp, right loop, left loop, right ramp: the order of g.made + of the bits in needs())
export const CREST = Y(34), FOOT = Y(47);
/** the launch lane, the plunger's place, the middle of the lane */
export const LANE = Object.freeze({ x0: X(93), x1: X(99.5), x: X(96.25), y: Y(90) });
export const LOST = Y(98), OUTLANE = Object.freeze({ l: X(9.75), r: X(83.25), y: Y(86) });
/** THE BEAM's pocket behind the ship's rubber face: caught above y · THE BUNKER HOLE: caught above y · where the two let a ball out again · THE SPINNER across the right loop · the targets' line (x from … to, y) */
export const POCKET = Object.freeze({ x0: X(54.6), x1: X(67.4), y: Y(39.5), lid: Y(41.1), out: at(61, 42.8) }), HOLE = Object.freeze({ x0: X(44.2), x1: X(53.8), y: Y(39.9), mid: at(49, 40.1), out: at(49, 42.6) });
export const SPINNER = Object.freeze({ x0: X(83), x1: X(91), y: Y(39) }), BANK = Object.freeze({ x0: X(32.9), x1: X(43.1), y: Y(41.35) });
/** where the three clamps hold the ship (the view's + the laser's): x, y in percent, left, right, front */
export const CLAMPS_AT = Object.freeze([[50, 21.5], [79, 21.5], [64.5, 30.6]]);
export const TOPLANES = Object.freeze({ x: [X(16), X(24.35), X(32.65), X(41)], y: Y(12.5) });

const m = x => 93 - x;   // (the lower half is a mirror image about x46.5)
const LOW = [0, 20], S = [], back = i => at(m(BULGE[i][0]), BULGE[i][1]);
const add = (id, form, mat, line, more = {}) => S.push({ id, form, mat, line, r: 0, z: LOW, layer: FLOOR, ...more });

/** THE BULGE of the left wall (the right one is its mirror image): over a side lane it stands out like a roof, 8 percent in: a ball that falls down along the wall lands on the flipper's side of the guide.
 *  Its slanted under side is smooth (flare): it leads a kicked ball out of its lane, over the guide, back into play */
export const BULGE = Object.freeze([[2, 69.9], [8, 66.8], [8, 54.4], [7.6, 53.4], [2, 50]]), POST = Object.freeze([9.11, 71]);
// ---- THE OUTSIDE
add('outside', 'wall', 'metal', [at(2, 100), at(...BULGE[0]), { mat: 'flare' }, at(...BULGE[1]), { mat: 'metal' }, at(...BULGE[2]), { mat: 'flare' }, at(...BULGE[3]), at(...BULGE[4]), at(2, 45.6), at(4, 41), at(4, 34), { mat: 'metal' }, [L0, SHOULDER], bow(cl, CORNER, 180, 90 + SPLIT), bow(top, WIDE, 90 + SPLIT, 90 - MEET), bow(c2, R2, 90 - MEET, 0), at(99.5, 91.6)], { out: 1 });
add('plunger', 'wall', 'metal', [at(93, 91.3), at(99.5, 91.3)], { see: 'plunger' });
add('divider', 'solid', 'metal', [at(91, 100), back(0), { mat: 'flare' }, back(1), { mat: 'metal' }, back(2), { mat: 'flare' }, back(3), back(4), at(91, 34), { mat: 'metal' }, [R0, SHOULDER], at(91.35, 13.5), at(92.1, 15.4), at(93, 19), at(93, 100)]);
add('gate', 'wall', 'gate', [bow(cr, CORNER, 90 - SPLIT, 0)], { gate: 1, z: [0, 18] });

// ---- THE LEFT BLOCK: between the left loop and the top lanes, the bumpers, the left ramp
add('left block', 'solid', 'metal', [{ mat: 'flare' }, at(12, 42.5), at(12, 34), { mat: 'metal' }, [L0 + X(8), SHOULDER], inL, at(16.1, 15), at(12.5, 30), at(24.5, 37), at(24.5, 44.6), at(24.3, 45.6), at(23.9, 45.6), at(23.9, 38), at(14.1, 38), at(14.1, 45.3)]);
add('left post', 'post', 'flare', [at(13, 45.3)], { r: MM(4) });
add('left post wall', 'wall', 'flare', [at(12.1, 45.2), at(12, 42)], { see: '' });
// ---- THE RIGHT BLOCK: the ship stands on it
add('right block', 'solid', 'metal', [{ mat: 'flare' }, at(83, 42.5), at(83, 34), { mat: 'metal' }, [R0 - X(8), SHOULDER], { ...inR, from: inR.to, to: inR.from }, at(41, 10.5), at(44, 16), at(45, 30), at(32.5, 41), at(44, 41), at(44.3, 37.6), at(53.7, 37.6), at(54, 41), at(54.6, 41), at(56, 36.5), at(66, 36.5), at(67.4, 41), at(68.5, 44.6), at(68.7, 45.6), at(69.1, 45.6), at(69.1, 38), at(78.9, 38), at(78.9, 45.3)]);
add('right post', 'post', 'flare', [at(80, 45.3)], { r: MM(4) });
add('right post wall', 'wall', 'flare', [at(80.9, 45.2), at(83, 42)], { see: '' });
add('ship face', 'wall', 'rubber', [at(54.6, 41.1), at(67.4, 41.1)], { r: MM(2), lid: 1 });   // (the lid of the beam's pocket: it sinks when the beam is open)
for (const k of [0, 1, 2]) add(`target ${k}`, 'wall', 'target', [at(32.9 + 3.75 * k, 41.35), at(35.6 + 3.75 * k, 41.35)], { r: MM(2), target: k, z: [0, 26] });

// ---- THE TOP LANES + THE BUMPERS
add('lane post 0', 'wall', 'rubber', [at(24.35, 9), at(24.35, 14.6)], { r: MM(2.4) });
add('lane post 1', 'wall', 'rubber', [at(32.65, 11.4), at(32.65, 14.6)], { r: MM(2.4) });
add('lane gate', 'wall', 'lanegate', [at(16, 15.6), at(43.9, 15.6)], { gate: 2, z: [10, 18] });   // (the three lanes' one-way gates, one line: down through it, never up)
for (const [k, x, y] of [[0, 19.5, 25], [1, 40, 25], [2, 29.5, 31.5]]) add(`bumper ${k}`, 'post', 'bumper', [at(x, y)], { r: X(5), bumper: k, z: [0, 34] });

// ---- THE LOWER THIRD
for (const side of [0, 1]) {
  const f = side ? m : x => x, n = side ? 'right' : 'left';
  add(`${n} sling`, 'solid', 'rubber', [at(f(19), 70), at(f(19), 79), at(f(29), 82)], { r: MM(3), sling: side, face: 2 });
  add(`${n} guide`, 'wall', 'metal', [at(f(POST[0]), POST[1]), at(f(10.3), 81.4), [side ? PIVOT[1][0] + MM(5.6) : PIVOT[0][0] - MM(5.6), PIVOT[0][1] - MM(10.6)]], { r: MM(2) });
  add(`${n} guide post`, 'post', 'post', [at(f(POST[0]), POST[1])], { r: MM(2.5), z: [0, 22] });   // (the side lane's mouth, between this post and the wall over it: 30 mm for a ball of 27)
}
/** THE RAMPS' own walls: a wide smooth mouth, then the lane. Only a ball on that layer meets them */
for (const side of [0, 1]) {
  const f = side ? m : x => x, n = side ? 'right' : 'left', L = side ? RIGHT : LEFT;
  add(`${n} ramp wall 0`, 'wall', 'ramp', [at(f(10.9), 47.6), at(f(14.6), 42), at(f(14.6), 33)], { layer: L, see: 'ramp' });
  add(`${n} ramp wall 1`, 'wall', 'ramp', [at(f(27.1), 47.6), at(f(23.4), 42), at(f(23.4), 33)], { layer: L, see: 'ramp' });
}

// ---- THE WIRE RAILS: a line of places with their height; the ball only knows how far along it is
const railOf = f => {
  const P = [[19, 34, 64], [18.4, 31.6, 64], [16, 29.6, 63], [12, 28.6, 62], [7.6, 29.2, 60], [4.2, 31.4, 58], [2.7, 35, 56], [2.5, 42, 51], [2.5, 52, 44], [2.7, 60, 38], [4.4, 65, 33], [8, 68.6, 29], [12, 71, 25], [14.3, 73.4, 21], [14.7, 76, 16]], out = [];
  // (a smooth line through them: whole-number thirds of a Catmull-Rom curve, 8 pieces a span)
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 8; k++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], t = k / 8, q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
    out.push([X(f(q(0))), Y(q(1)), MM(q(2))]);
  }
  const e = P[P.length - 1]; out.push([X(f(e[0])), Y(e[1]), MM(e[2])]);
  let s = 0; return out.map((p, i) => { if (i) { const o = out[i - 1]; s += root((p[0] - o[0]) ** 2 + (p[1] - o[1]) ** 2 + (p[2] - o[2]) ** 2); } return [p[0], p[1], p[2], s]; });
};
export const RAIL_LINES = Object.freeze([railOf(x => x), railOf(m)]);
/** where a ball is at `s` µm along a rail → [x, y, z, piece] */
export function onRail(side, s, out = [0, 0, 0, 0]) {
  const R = RAIL_LINES[side]; let a = 0, b = R.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (R[c][3] <= s) a = c; else b = c; }
  const p = R[a], q = R[a + 1], n = q[3] - p[3], k = Math.max(0, Math.min(n, s - p[3])); for (let j = 0; j < 3; j++) out[j] = p[j] + rd((q[j] - p[j]) * k / n); out[3] = a; return out;
}
/** how high the ramp's bed is at y (µm) */
export const rampHigh = y => (y >= FOOT ? 0 : y <= CREST ? MM(RAMP.high) : rd(MM(RAMP.high) * (FOOT - y) / (FOOT - CREST)));

export const SHAPES = Object.freeze(S);

// ---- THE WALLS the ball hits, made from the same shapes: straight pieces (with a radius) + bows
export const SEG = 0, BOW = 1;
const dir = a => [cos(a), -sin(a)];
function wallsOf() {
  const out = [];
  for (const s of S) {
    const base = { shape: s.id, mat: s.mat, layer: s.layer, r: s.r, gate: s.gate || 0, target: s.target ?? -1, lid: s.lid || 0, bumper: s.bumper ?? -1, sling: -1 };
    if (s.form === 'post') { const [x, y] = s.line[0]; out.push({ ...base, t: SEG, ax: x, ay: y, bx: x, by: y }); continue; }
    let last = null, first = null, n = 0, mat = s.mat;
    const seg = (a, b) => { if (a[0] === b[0] && a[1] === b[1]) return; const kick = s.face != null && n === s.face; out.push({ ...base, t: SEG, ax: a[0], ay: a[1], bx: b[0], by: b[1], mat, ...(kick ? { mat: 'sling', sling: s.sling } : {}) }); n++; };
    for (const e of s.line) {
      if (e.mat) mat = e.mat; else if (e.c) {   // (a { mat } in a line: what follows is made of that)
        const a = onBow(e, e.from), b = onBow(e, e.to); if (last) seg(last, a); else first = a; n++;
        const lo = Math.min(e.from, e.to), hi = Math.max(e.from, e.to); out.push({ ...base, mat, t: BOW, cx: e.c[0], cy: e.c[1], R: e.R, d0: dir(lo), d1: dir(hi), ax: a[0], ay: a[1], bx: b[0], by: b[1] }); last = b;
      } else { if (last) seg(last, e); else first = e; last = e; }
    }
    if (s.form === 'solid') seg(last, first);
  }
  return out;
}
export const WALLS = Object.freeze(wallsOf().map((w, i) => {
  w.i = i; if (w.t === SEG) { w.dx = w.bx - w.ax; w.dy = w.by - w.ay; w.l2 = w.dx * w.dx + w.dy * w.dy; }
  const p = w.t === BOW ? [w.cx - w.R, w.cy - w.R, w.cx + w.R, w.cy + w.R] : [Math.min(w.ax, w.bx) - w.r, Math.min(w.ay, w.by) - w.r, Math.max(w.ax, w.bx) + w.r, Math.max(w.ay, w.by) + w.r]; w.box = p; return Object.freeze(w);
}));

/** THE GRID: which walls a ball in a square can touch (a list a square, a layer) */
export const CELL = 32000, COLS = 15, ROWS = 36;
export const GRID = [FLOOR, LEFT, RIGHT].map(L => {
  const g = Array.from({ length: COLS * ROWS }, () => []), near = MM(TABLE.ball + 2);
  const gap = (w, x0, y0) => { // (is the wall within reach of any place in the square? the square as a circle round its middle)
    const cx = x0 + CELL / 2, cy = y0 + CELL / 2, far = near + w.r + CELL * 0.7072; if (w.t === BOW) { const d = root((cx - w.cx) ** 2 + (cy - w.cy) ** 2); return Math.abs(d - w.R) <= far; }
    const k = w.l2 ? Math.max(0, Math.min(1, ((cx - w.ax) * w.dx + (cy - w.ay) * w.dy) / w.l2)) : 0; return root(rd((cx - w.ax - w.dx * k) ** 2 + (cy - w.ay - w.dy * k) ** 2)) <= far;
  };
  for (const w of WALLS) if (w.layer === L) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (gap(w, c * CELL, r * CELL)) g[r * COLS + c].push(w);
  return g;
});
