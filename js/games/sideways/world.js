// SIDEWAYS — THE WORLD's SHAPES (docs/sideways.md "THE WORLD"): THE BRIDGE (the owner's two approved paintings, built in code) + THE
// TOWERS THROUGH THE CLOUDS. A VIEW's file: WHERE they stand is scenery.js's (pure, f(the course)); this file is WHAT they are. …
import { ranged } from './ranges.js';
import { NUKE_GLSL } from './nuke.js';
import { STAGES, COL, GEAR_AT, PER_M, DS, FP } from './tuning.js';
import { TOWER_A, TOWER_B, TOWER_KINDS, TOWER_TINTS, neonAt, mix } from './scenery.js';
import { TUNNEL_FROM, TUNNEL_LIGHTS } from './districts.js';

const STEP_M = DS / FP;
/** the numbers of one block (floats): its matrix (16) · its day colour (3) · its neon (3) · [kind, the top's taper across, along, flag] (4) */
const NM = 16;
/** the most blocks: a bridge · the skyline (≈ 20 towers in the window) */
export const BRIDGE_MAX = 448, SKY_MAX = 640;

/** the water's height under the deck (m) */
export const WATER_Y = -70;
/** the sunburst fan's flag: by day it is not there (it sat on the road ahead) */
export const FAN = 1.25;
/** … a block that stands by day alone: with no clouds under it, the side decks' ends need pillars down to the water */
export const DAY_ONLY = 1.42;
const CREAM = 0xf3e6d0, DECK = 0xe2d5c0, CABLE = 0xb99f7c;
const GLOW_A = 1, GLOW_B = 2, ACC_A = -1, ACC_B = -2;
/** the pairs (scenery.js#NEON_OK says where each may be worn): `a` · `b` the night's tubes, `sa` · `sb` the day's stripes, `da` · `db` its pastels */
const pastel = (hex, k = 0.56) => { const m = (c, w) => Math.round(c + (w - c) * k); return (m(hex >> 16 & 255, 0xf3) << 16) | (m(hex >> 8 & 255, 0xe6) << 8) | m(hex & 255, 0xd0); };
export const NEONS = Object.freeze([
  { name: 'MIAMI', a: 0xff3fc0, b: 0x2fe9ff, da: 0xf4a68c, db: 0x8fd6bf },          // (pink + cyan — by day the paintings' salmon + mint)
  { name: 'SUNSET', a: 0xff8a1f, b: 0xff2f8e },
  { name: 'ULTRAVIOLET', a: 0xb866ff, b: 0x4d9bff },
  { name: 'TOXIC', a: 0xb6ff2e, b: 0x19e6c2 },
  { name: 'GOLD RUSH', a: 0xffc928, b: 0xff2a4f },
  { name: 'ICE', a: 0xf4fbff, b: 0x8fd8ff, sa: 0x2b3a8c, sb: 0x5cc8ff },
  { name: 'LAGOON', a: 0xff6f61, b: 0x27f0d8 },
  { name: 'EMBER', a: 0xff5a2a, b: 0xfff08a },
].map(n => Object.freeze({ sa: n.a, sb: n.b, da: pastel(n.a), db: pastel(n.b), ...n })));
/** a colour's hue, degrees */
export const hueOf = hex => { const r = hex >> 16 & 255, g = hex >> 8 & 255, b = hex & 255, m = Math.max(r, g, b), d = m - Math.min(r, g, b) || 1; return ((m === r ? (g - b) / d : m === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360; };
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
/** how near a city pair comes to a barrier pair: the least of its four hue distances (the night tubes' values, by day too) */
const CITY_GAP = TUNNEL_LIGHTS.map(c => NEONS.map(n => Math.min(...[c.a, c.b].flatMap(x => [n.a, n.b].map(y => hueGap(hueOf(x), hueOf(y)))))));
export const CITY_HUE = 18;   // (the owner's 15 — and the 2 pairs just past it, 15° + 17° from the cyan barrier: on the screen they were the same cyan)
/** THE CITY's pair at a stage → its place in TUNNEL_LIGHTS: counted on from the pair shown last, from the city's first stage; one that comes within CITY_HUE° of the stage's own barriers, by night or by day (it is the same city), is
 *  skipped; none free: the one furthest from them. Never the same twice running; the same road, the same colours for everybody */
export function cityPairAt(sd, stage, first = 0) {
  const N = TUNNEL_LIGHTS.length; let last = -1;
  for (let s = TUNNEL_FROM; s <= Math.max(stage, TUNNEL_FROM); s++) {
    const n = neonAt(sd, s, first, 'night'), d = neonAt(sd, s, first, 'day'); let pick = -1, far = -1;
    for (let i = 1; i <= N && pick < 0; i++) { const c = (last + i + N) % N; if (c !== last && Math.min(CITY_GAP[c][n], CITY_GAP[c][d]) >= CITY_HUE) pick = c; }
    if (pick < 0) for (let c = 0; c < N; c++) if (c !== last && Math.min(CITY_GAP[c][n], CITY_GAP[c][d]) > far) { far = Math.min(CITY_GAP[c][n], CITY_GAP[c][d]); pick = c; }
    last = pick;
  }
  return last;
}
/** a colour (sRGB hex) → linear rgb (three's working space: what an instanced colour attribute holds) */
const lin1 = v => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
const lin = hex => [lin1((hex >> 16 & 255) / 255), lin1((hex >> 8 & 255) / 255), lin1((hex & 255) / 255)];

// ---- a shape = a list of blocks (a template's working form)
function shape() {
  const rows = [];
  const S = {
    rows,
    /** a block: its middle, its size (across, up, along); o: rx · rz (its turn, radians — about X, then about Z), kind, tx · tz (the
     *  top's taper), flag, col · glow (a colour — or, in a tower's template, a ROLE: see TINTS), floor (it runs down into the clouds) */
    box(x, y, z, sx, sy, sz, o = {}) { rows.push({ x, y, z, sx, sy, sz, rx: o.rx || 0, rz: o.rz || 0, kind: o.kind || 0, tx: o.tx ?? 1, tz: o.tz ?? 1, flag: o.flag || 0, col: o.col ?? 0, glow: o.glow ?? 0, floor: !!o.floor }); return S; },
    /** a block by its TOP: (x, the top's y, z), its size */
    top(x, yTop, z, sx, h, sz, o) { return S.box(x, yTop - h / 2, z, sx, h, sz, o); },
    /** a RIM: four thin trims round a rectangle (its middle, its top edge's y, its size) — a setback's edge: mint by day, a neon line by night */
    rim(x, y, z, wx, wz, o = {}) {
      const t = o.t || 0.32, hgt = o.h || 0.36, out = 0.08, oo = { kind: 1, col: o.col, glow: o.glow, flag: o.flag || 0 };
      S.box(x, y + hgt / 2 - 0.12, z + wz / 2 + out, wx + t, hgt, t, oo); S.box(x, y + hgt / 2 - 0.12, z - wz / 2 - out, wx + t, hgt, t, oo);
      S.box(x + wx / 2 + out, y + hgt / 2 - 0.12, z, t, hgt, wz + t, oo); S.box(x - wx / 2 - out, y + hgt / 2 - 0.12, z, t, hgt, wz + t, oo);
      return S;
    },
  };
  return S;
}
/** a block's matrix (column-major) into `m` at `o`: T · Rz · Rx · S */
function matrixOf(r, m, o) {
  const c = Math.cos(r.rx), s = Math.sin(r.rx), C = Math.cos(r.rz), Sn = Math.sin(r.rz);
  m[o] = C * r.sx; m[o + 1] = Sn * r.sx; m[o + 2] = 0; m[o + 3] = 0;
  m[o + 4] = -Sn * c * r.sy; m[o + 5] = C * c * r.sy; m[o + 6] = s * r.sy; m[o + 7] = 0;
  m[o + 8] = Sn * s * r.sz; m[o + 9] = -C * s * r.sz; m[o + 10] = c * r.sz; m[o + 11] = 0;
  m[o + 12] = r.x; m[o + 13] = r.y; m[o + 14] = r.z; m[o + 15] = 1;
}

/** metres: the legs · the head · the cables (all the view + the tests need to know of the bridge's size) */
export const BRIDGE = Object.freeze({
  legIn: 0.2,          // a leg's inner face, past the barrier's outer face
  legW: 3.6, legD: 4.4, // its foot: across, along
  legTop: 14.4,        // the saddle: where the main cable crosses the leg
  spring: 8.6, apex: 13.0,   // the arch: where it springs from the legs · its top (the road's clearance)
  crown: 23.4,         // the sunburst's tip
  sag: 2.6,            // the main cable's lowest point above the road
  walk: 2.7,           // the side deck's width
  hang: 3,             // a hanger every … metres
});
const SHOULDER = 1.6, WALL_T = 0.55, FOOT = -46;
/** the deck's outer edge (the barrier's outer face) of a stage's row, metres from the centre line */
const outer = row => STAGES[row][COL.w] / 10 + SHOULDER + WALL_T;

function bridgeShape(row) {
  const S = shape(), R = STAGES[row], len = R[COL.b];
  const oA = outer(row), oN = outer(Math.min(row + 1, STAGES.length - 1)), g = GEAR_AT / 5;
  /** the deck's outer edge `t` of the way across (GEAR UP narrows it over the rest of the span) */
  const oAt = t => (t <= g ? oA : oA + (oN - oA) * (t - g) / (1 - g));
  const B = BRIDGE, tA = TOWER_A / 100, tB = TOWER_B / 100, zA = -len * tA, zB = -len * tB;
  // ---- the side decks + their outer rails (ten pieces a side: they follow the deck's width)
  for (let i = 0; i < 10; i++) {
    const t = (i + 0.5) / 10, o = oAt(t), z = -len * t, L = len / 10;
    for (const sd of [-1, 1]) {
      S.box(sd * (o + B.walk / 2 - 0.05), -0.5, z, B.walk + 0.1, 1.5, L, { col: DECK });
      S.box(sd * (o + B.walk - 0.12), 0.62, z, 0.24, 0.74, L, { kind: 1, col: CREAM, glow: sd < 0 ? GLOW_B : GLOW_A });
    }
  }
  for (const [t, z] of [[0, -1.5], [1, 1.5 - len]]) for (const sd of [-1, 1]) {
    const x = sd * (oAt(t) + B.walk / 2 - 0.05);
    S.box(x, (FOOT - 1.2) / 2, z, 2.4, -FOOT - 1.2, 2.6, { col: DECK, flag: DAY_ONLY }).box(x, WATER_Y + 0.2, z, 6.6, 0.02, 6.8, { kind: 4, col: CREAM });
  }
  // ---- the two towers
  for (const [t, zt] of [[tA, zA], [tB, zB]]) {
    const o = oAt(t), hs = o + B.legIn, lx = hs + B.legW / 2;
    for (const sd of [-1, 1]) {
      const x = sd * lx;
      // a leg: its pier (down into the clouds), three setbacks, the saddle
      S.box(x, FOOT / 2, zt, B.legW + 0.6, -FOOT, B.legD + 0.5, { col: CREAM });
      S.box(x, WATER_Y + 0.2, zt, B.legW + 4.8, 0.02, B.legD + 4.7, { kind: 4, col: CREAM });   // (by day the foam round its foot, on the water)
      S.top(x, 6.5, zt, B.legW, 6.5, B.legD, { col: CREAM }).rim(x, 6.5, zt, B.legW, B.legD, { col: ACC_B, glow: GLOW_B });
      S.top(x, 10.5, zt, 3.0, 4.0, 3.6, { col: CREAM }).rim(x, 10.5, zt, 3.0, 3.6, { col: ACC_B, glow: GLOW_A });
      S.top(x, 13.5, zt, 2.4, 3.0, 2.8, { col: CREAM }).rim(x, 13.5, zt, 2.4, 2.8, { col: ACC_B, glow: GLOW_B });
      S.top(x, B.legTop, zt, 1.5, B.legTop - 13.5, 1.8, { col: ACC_B, tx: 0.55, tz: 0.55, kind: 1, glow: GLOW_A });
      // its fins (the camera's side — south — and the outer side): salmon by day, pink tubes by night
      for (const fx of [-0.95, 0.95]) S.box(x + fx, 3.4, zt + B.legD / 2 + 0.14, 0.36, 5.7, 0.3, { kind: 1, col: ACC_A, glow: GLOW_A });
      S.box(x, 8.5, zt + 1.8 + 0.14, 0.42, 3.5, 0.3, { kind: 1, col: ACC_A, glow: GLOW_A });
      S.box(x + sd * (B.legW / 2 + 0.14), 3.4, zt, 0.3, 5.7, 0.4, { kind: 1, col: ACC_A, glow: GLOW_B });
      // (the deck's rim round the leg's foot: the walk meets the tower)
      S.rim(x, 0.3, zt, B.legW + 0.6, B.legD + 0.5, { col: ACC_B, glow: sd < 0 ? GLOW_B : GLOW_A, h: 0.3 });
    }
    // ---- THE HEAD (flag 1 — the part over the road; solid)
    const H = { flag: 1 };
    // the tall arch: a half ellipse from leg to leg — its body + a tube along its camera-side edge
    const NA = 12, rise = B.apex - B.spring;
    for (let i = 0; i < NA; i++) {
      const a0 = Math.PI * i / NA, a1 = Math.PI * (i + 1) / NA, x0 = hs * Math.cos(a0), y0 = B.spring + rise * Math.sin(a0), x1 = hs * Math.cos(a1), y1 = B.spring + rise * Math.sin(a1);
      const L = Math.hypot(x1 - x0, y1 - y0), rz = Math.atan2(-(x1 - x0), y1 - y0);
      S.box((x0 + x1) / 2, (y0 + y1) / 2 + 0.3, zt, 0.9, L + 0.25, 2.6, { ...H, rz, col: CREAM });
      S.box((x0 + x1) / 2, (y0 + y1) / 2 - 0.05, zt + 1.42, 0.34, L + 0.1, 0.3, { ...H, rz, kind: 1, col: ACC_B, glow: GLOW_B });
    }
    // the beam over the arch, leg to leg, and two setbacks above it
    const bw = (hs + 0.6) * 2;
    S.top(0, 15.2, zt, bw, 2.4, 2.8, { ...H, col: CREAM }).rim(0, 15.2, zt, bw, 2.8, { ...H, col: ACC_B, glow: GLOW_A });
    S.top(0, 17.2, zt, bw * 0.62, 2.0, 2.4, { ...H, col: CREAM }).rim(0, 17.2, zt, bw * 0.62, 2.4, { ...H, col: ACC_B, glow: GLOW_B });
    S.top(0, 18.8, zt, bw * 0.34, 1.6, 2.0, { ...H, col: CREAM }).rim(0, 18.8, zt, bw * 0.34, 2.0, { ...H, col: ACC_B, glow: GLOW_A });
    for (let i = -3; i <= 3; i++) S.box(i * bw * 0.125, 14.0, zt + 1.4 + 0.14, 0.36, 2.0, 0.3, { ...H, kind: 1, col: ACC_A, glow: i % 2 ? GLOW_B : GLOW_A });
    // THE SUNBURST CROWN (the night's: FAN): nine rays fanning from the top setback (each wider at its tip), the middle one the tallest
    for (let i = -4; i <= 4; i++) {
      const al = i * 16 * Math.PI / 180, L = 4.0 - 0.34 * Math.abs(i), r0 = 0.5, cx = Math.sin(al) * (r0 + L / 2), cy = 18.8 + Math.cos(al) * (r0 + L / 2);
      // (every other ray is a tube: by night the fan is five pink rays with dark ones between — a fan, never a blob)
      if (i % 2) S.box(cx, cy, zt - 0.1, 0.4, L, 0.7, { flag: FAN, rz: -al, tx: 1.9, col: CREAM });
      else S.box(cx, cy, zt, 0.4, L, 0.8, { flag: FAN, rz: -al, tx: 1.9, kind: 1, col: ACC_A, glow: GLOW_A });
    }
    S.box(0, 19.15, zt, 2.2, 0.9, 1.1, { flag: FAN, col: ACC_B, kind: 1, glow: GLOW_B, tx: 0.6 });
  }
  // ---- the main cables + the hangers (either side, in the legs' plane)
  const xc = t => oAt(t) + B.legIn + B.legW / 2;
  /** the cable's height `t` of the way across: the side spans climb from the deck's ends to the saddles, the main span sags between them */
  const yc = t => {
    if (t <= tA) return 0.7 + (B.legTop - 0.7) * Math.pow(t / tA, 1.35);
    if (t >= tB) return 0.7 + (B.legTop - 0.7) * Math.pow((1 - t) / (1 - tB), 1.35);
    const u = (t - tA) / (tB - tA) * 2 - 1;
    return B.sag + (B.legTop - B.sag) * u * u;
  };
  const spans = [[0, tA, 10], [tA, tB, 26], [tB, 1, 10]];
  for (const sd of [-1, 1]) {
    for (const [t0, t1, n] of spans) for (let i = 0; i < n; i++) {
      const a = t0 + (t1 - t0) * i / n, b = t0 + (t1 - t0) * (i + 1) / n, ya = yc(a), yb = yc(b), za = -len * a, zb = -len * b;
      const L = Math.hypot(yb - ya, zb - za);
      // (the piece's own Z runs along it: Rx(θ) turns (0, 0, 1) into (0, −sin θ, cos θ))
      S.box(sd * xc((a + b) / 2), (ya + yb) / 2, (za + zb) / 2, 0.56, 0.56, L + 0.06, { rx: Math.atan2(-(yb - ya), zb - za), kind: 2, col: CABLE, glow: GLOW_A });
    }
    // the hangers: EVEN spacing, the whole way across (none inside a leg, none where the cable is at the rail)
    const nh = Math.floor(len / B.hang);
    for (let i = 0; i < nh; i++) {
      const d = (i + 0.5) * len / nh, t = d / len, y = yc(t);
      if (Math.abs(d - len * tA) < B.legD / 2 + 0.3 || Math.abs(d - len * tB) < B.legD / 2 + 0.3 || y < 1.5) continue;
      S.box(sd * xc(t), (y + 0.25) / 2, -d, 0.26, y - 0.25, 0.26, { kind: 3, col: CABLE, glow: sd < 0 ? GLOW_A : GLOW_B });
    }
  }
  return S;
}

/** a bridge's template: the instance buffers' own numbers, in the bridge's local metres */
function bakeBridge(row) {
  const rows = bridgeShape(row).rows, n = rows.length;
  if (n > BRIDGE_MAX) throw new Error(`the bridge has ${n} blocks (the buffers hold ${BRIDGE_MAX})`);
  const m = new Float32Array(n * NM), col = new Float32Array(n * 3), glow = new Float32Array(n * 3), info = new Float32Array(n * 4);
  rows.forEach((r, i) => {
    matrixOf(r, m, i * NM);
    // (a day colour — or an accent ROLE, a negative first number: the shader reads the pair's pastel · the neon's ROLE: [first, second, 0])
    if (r.col < 0) col[i * 3] = r.col; else col.set(lin(r.col || CREAM), i * 3);
    if (r.glow) glow[i * 3 + r.glow - 1] = 1;
    info[i * 4] = r.kind; info[i * 4 + 1] = r.tx; info[i * 4 + 2] = r.tz; info[i * 4 + 3] = r.flag;
  });
  return { n, m, col, glow, info, len: STAGES[row][COL.b], samples: STAGES[row][COL.b] * PER_M, head: rows.filter(r => r.flag === 1 || r.flag === FAN).length };
}
/** every row's bridge (made once, behind the opening) */
export function bridgeTemplates() { return STAGES.map((_, row) => bakeBridge(row)); }
/** (the tests' eyes: a bridge's blocks as plain records — its legs' reach, its head's, its cables') */
export function bridgeBlocks(row) { return bridgeShape(row).rows; }
export { STEP_M as BRIDGE_STEP_M };

const WIN = { flag: 2 };
// THE CALM TOWERS (the owner: calmer than the road's edges): plain slabs, one setback at most, a dark roof each with only a THIN lit edge — no fan, no stepped crown, no glowing roof, no fins
const EDGE = g => ({ col: 1, glow: g, t: 0.24, h: 0.3 }), BASE = { ...WIN, floor: true }, TIP = -0.18;   // (TIP: the edge stands 0.18 m over its roof — the edge is the tower's top, y = 0)
const TOWERS = [
  // 0 — a square tower on a wider base
  S => S.top(0, TIP, 0, 7.2, 8, 7.2, WIN).rim(0, TIP, 0, 7.2, 7.2, EDGE(1)).top(0, -8, 0, 13, 1, 13, BASE).rim(0, -8, 0, 13, 13, EDGE(2)),
  // 1 — a plain slab
  S => S.top(0, TIP, 0, 13, 1, 9, BASE).rim(0, TIP, 0, 13, 9, EDGE(1)),
  // 2 — a shaft between two shoulders
  S => S.top(0, TIP, 0, 6, 9.5, 6.4, WIN).rim(0, TIP, 0, 6, 6.4, EDGE(1)).top(0, -9.5, 0, 14, 1, 8, BASE).rim(0, -9.5, 0, 14, 8, EDGE(2)),
  // 3 — two slabs side by side, one lower
  S => S.top(-3.2, TIP, 0, 6.4, 1, 12, BASE).rim(-3.2, TIP, 0, 6.4, 12, EDGE(1)).top(3.4, -6, 0, 6.6, 1, 8.4, BASE).rim(3.4, -6, 0, 6.6, 8.4, EDGE(2)),
  // 4 — a narrow slab
  S => S.top(0, TIP, 0, 14, 1, 6.6, BASE).rim(0, TIP, 0, 14, 6.6, EDGE(2)),
  // 5 — a tapering shaft on its base
  S => S.top(0, TIP, 0, 8.4, 11, 8.4, { ...WIN, tx: 0.78, tz: 0.78 }).rim(0, TIP, 0, 6.55, 6.55, EDGE(2)).top(0, -11, 0, 11, 1, 11, BASE).rim(0, -11, 0, 11, 11, EDGE(1)),
];
/** THE TINTS — DAY: pastel Deco (the body · its accent · its roof) */
const TINTS = [
  [0xf5b8a2, 0x8fd6bf, 0xfbe3d6],     // salmon, mint trim
  [0xa9decb, 0xf4a68c, 0xdff3ea],     // mint, salmon trim
  [0xf6ead2, 0x8fd6bf, 0xfffaf0],     // cream, mint trim
  [0xf7c9d2, 0xf6ead2, 0xfde9ee],     // rose, cream trim
  [0xc9d7f2, 0xf5b8a2, 0xe9eefb],     // powder blue, salmon trim
];
/** A TOWER's NEON — NIGHT: its first + second trim as ROLES of the pair ([first, second, 0] each): the pair as it is · the other way
 *  round · all its first colour · all its second */
const TOWER_NEON = [[[1, 0, 0], [0, 1, 0]], [[0, 1, 0], [1, 0, 0]], [[1, 0, 0], [1, 0, 0]], [[0, 1, 0], [0, 1, 0]]];

function bakeTower(kind, fn = TOWERS[kind]) {
  const S = shape(); fn(S);
  const rows = S.rows, n = rows.length, m = new Float32Array(n * NM), info = new Float32Array(n * 4), role = new Uint8Array(n * 2), floor = new Uint8Array(n);
  let half = 0, low = 0;
  rows.forEach((r, i) => {
    matrixOf(r, m, i * NM);
    info[i * 4] = r.kind; info[i * 4 + 1] = r.tx; info[i * 4 + 2] = r.tz; info[i * 4 + 3] = r.flag;
    role[i * 2] = r.col; role[i * 2 + 1] = r.glow; floor[i] = r.floor ? 1 : 0;
    half = Math.max(half, Math.abs(r.x) + r.sx / 2, Math.abs(r.z) + r.sz / 2); low = Math.min(low, r.y - r.sy / 2);
  });
  return { n, m, info, role, floor, half, low };
}
/** THE DISTRICTS (Dec 16 — district-view.js): a roadside shape of another district, baked the towers' way (its y = 0 is its TIP) · a colour → linear rgb */
export const linRGB = lin;
/** the six variants' templates + the palettes as flat numbers (linear rgb): TINT[tint * 9 + role * 3 …] · NEON[neon * 6 + (which − 1) * 3 …] */
export function towerTemplates() {
  const T = TOWERS.map((_, k) => bakeTower(k));
  if (T.length !== TOWER_KINDS || TINTS.length !== TOWER_TINTS) throw new Error('the towers\' variants + tints are scenery.js\'s counts');
  const tint = new Float32Array(TINTS.length * 9), neon = new Float32Array(TOWER_NEON.length * 6);
  TINTS.forEach((t, i) => t.forEach((hex, r) => tint.set(lin(hex), i * 9 + r * 3)));
  TOWER_NEON.forEach((t, i) => t.forEach((role, r) => neon.set(role, i * 6 + r * 3)));
  return { T, tint, neon, most: Math.max(...T.map(t => t.n)) };
}
/** how deep a tower's shaft runs (metres below the deck — far inside the clouds: it has faded out long before) */
export const SKY_FLOOR = -84;

// =====================================================================================================================================
// THE BLOCKS' MESH: one instanced unit box + the blocks' own numbers (made once; a layout only writes them)
// =====================================================================================================================================
export function createBlocks(THREE, max) {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const m = new Float32Array(max * NM), col = new Float32Array(max * 3), glow = new Float32Array(max * 3), info = new Float32Array(max * 4);
  const aCol = new THREE.InstancedBufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage), aGlow = new THREE.InstancedBufferAttribute(glow, 3).setUsage(THREE.DynamicDrawUsage), aInfo = new THREE.InstancedBufferAttribute(info, 4).setUsage(THREE.DynamicDrawUsage);
  const aM = new THREE.InstancedBufferAttribute(m, NM).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aCol', aCol); geo.setAttribute('aGlow', aGlow); geo.setAttribute('aInfo', aInfo);
  // (THE HITCH HUNT: a layout hands the GPU only the blocks it uses — ranges.js, zero garbage)
  const RM = ranged(aM), RC = ranged(aCol), RG = ranged(aGlow), RI = ranged(aInfo);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  return {
    geo, m, col, glow, info, max,
    /** a mesh of these blocks (the main one, its glow twin, …): each has ITS OWN material, all share the blocks + their matrices */
    mesh(material) { const im = new THREE.InstancedMesh(geo, material, 1); im.instanceMatrix = aM; im.frustumCulled = false; im.count = 0; return im; },
    /** the blocks changed: hand them to the GPU */
    flush(n = max) { const k = n < 1 ? 1 : n > max ? max : n; RM.add(0, k * NM); RC.add(0, k * 3); RG.add(0, k * 3); RI.add(0, k * 4); },
    /** blocks a … b − 1 changed (THE BRIDGE AHEAD hands a new bridge to the GPU a slice a frame, never whole in one) */
    flushRange(a, b) { const lo = a < 0 ? 0 : a, hi = b > max ? max : b; if (hi <= lo) return; RM.add(lo * NM, (hi - lo) * NM); RC.add(lo * 3, (hi - lo) * 3); RG.add(lo * 3, (hi - lo) * 3); RI.add(lo * 4, (hi - lo) * 4); },
  };
}

const DECO_PARS = `varying vec3 vCol; varying vec3 vGlow; varying vec4 vInfo; varying vec3 vW; varying float vLight; varying vec2 vWin; varying float vAlong; varying float vFlash; varying vec2 vCu; varying vec2 vHalf; varying float vFar;`;
/** where a pier stands in the water (by day; `dry` = the snowfield, view's uDry: there it melts into the field, no foam): swFoot = its stone darker + bluer toward the foot (`y` m, `sea` the water's colour) · swFoam = the thin pale ring round
 *  it (`p` m from its middle, `h` its half size) */
export const FOOT_GLSL = `vec3 swFoot(vec3 c, float y, vec3 sea, vec4 dry) { return mix(mix(c, c * 0.25 + sea * 0.42, 0.9 * smoothstep(-6.0, -62.0, y)), mix(c, dry.rgb, smoothstep(-14.0, -64.0, y)), dry.a); }
vec4 swFoam(vec2 p, vec2 h, float t, vec3 sea, vec4 dry) { vec2 q = max(abs(p) - h, 0.0); float d = length(q) + 0.2 * sin(p.x * 2.6 + t * 1.1) * sin(p.y * 2.1 - t * 0.9);
  return mix(vec4(mix(sea, vec3(1.0, 0.86, 0.78), 0.6), 0.62 * smoothstep(0.05, 0.4, d) * (1.0 - smoothstep(0.45, 1.35, d))), vec4(sea, 0.0), dry.a); }`;
export const DECO_V = `attribute vec3 aCol; attribute vec3 aGlow; attribute vec4 aInfo;
uniform float uNight; uniform float uFoot; uniform float uBand; uniform vec3 uSunDir; uniform vec4 uSeq; uniform vec3 uNeonA0; uniform vec3 uNeonB0; uniform vec3 uNeonA1; uniform vec3 uNeonB1; uniform vec3 uAccA; uniform vec3 uAccB;
${DECO_PARS}
void main() {
  vec3 p = position; p.xz *= mix(vec2(1.0), aInfo.yz, position.y + 0.5);
  if (uNight < 0.5 ? abs(aInfo.w - ${FAN.toFixed(2)}) < 0.05 || (aInfo.x > 3.5 && uFoot <= 0.0) : aInfo.x > 3.5 || abs(aInfo.w - ${DAY_ONLY.toFixed(2)}) < 0.05) p = vec3(0.0);   // (by day no fan · by night no foam)
  mat4 m = modelMatrix * instanceMatrix;
  vec4 w = m * vec4(p, 1.0); if (uFoot > 0.0 && w.y < -40.0) w.y = ${WATER_Y.toFixed(1)};
  // (what stands in the water shows only once its own top is under the horizon line: never a pillar in front of the sun)
  vFar = 1.0; if (uNight < 0.5 && uBand > 0.0 && instanceMatrix[3].y < -10.0) { vec4 dk = projectionMatrix * viewMatrix * modelMatrix * vec4(instanceMatrix[3].x, -2.0, instanceMatrix[3].z, 1.0); vFar = smoothstep(uBand - 0.02, uBand + 0.1, 0.5 - 0.5 * dk.y / dk.w); }
  vec3 n = normalize(mat3(m) * normal);
  vLight = 0.52 + 0.5 * max(dot(n, uSunDir), 0.0) + 0.14 * n.y;
  vec3 s = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vWin = abs(normal.y) > 0.5 ? vec2(-1.0) : vec2(uv.x * (abs(normal.x) > 0.5 ? s.z : s.x), (position.y + 0.5) * s.y);
  if (aInfo.x > 3.5) vWin = position.xz * s.xz;
  vHalf = s.xz * 0.5 - 2.1;
  vAlong = position.z;
  // THE WAVE (a GEAR UP's colour change runs up the bridge): behind its front the NEW pair, ahead of it the old one still
  float seq = (uSeq.x - w.z) * uSeq.y, old = smoothstep(uSeq.z - 0.1, uSeq.z, seq);
  vFlash = uSeq.w * exp(-pow((seq - uSeq.z) / 0.075, 2.0));
  vGlow = mix(uNeonA1, uNeonA0, old) * aGlow.r + mix(uNeonB1, uNeonB0, old) * aGlow.g;
  vCol = aCol.r < -1.5 ? uAccB : aCol.r < -0.5 ? uAccA : aCol; vInfo = aInfo; vW = w.xyz; vCu = vec2(w.x + w.z, w.y) / 3.0;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const DECO_WIN = `vec4 windowAt() { return vInfo.w > 1.5 && vWin.x >= 0.0 ? texture2D(tWin, vWin / vec2(10.4, 15.2)) : vec4(0.0); }`;
export const DECO_F = `uniform float uFoot; uniform vec3 uDeep; uniform vec4 uDry; uniform float uT; uniform float uNight; uniform vec3 uHaze; uniform vec3 uNightBody; uniform vec3 uTint; uniform vec4 uFog; uniform float uNeonK; uniform vec4 uRoof; uniform sampler2D tConc; uniform sampler2D tWin;
${DECO_PARS}
${DECO_WIN}
${FOOT_GLSL}
${NUKE_GLSL}
void main() {
  if (vInfo.x > 3.5) { vec4 f = swFoam(vWin, vHalf, uT, uDeep, uDry); if (f.a < 0.02) discard; gl_FragColor = vec4(f.rgb, f.a * uFoot * vFar);
  #include <colorspace_fragment>
  return; }
  float base = mix(smoothstep(uFog.x, uFog.y, vW.y), 1.0 - uDry.a * uFoot * smoothstep(-44.0, -66.0, vW.y), uFoot) * vFar, a = base, kind = vInfo.x;
  if (a < 0.004) discard;
  vec4 wn = windowAt();
  vec3 c; float clear = 0.0;
  if (uNight < 0.5) {
    c = vCol * uTint * vLight * (kind < 0.5 ? 0.66 + 0.46 * texture2D(tConc, vCu).g : 1.0) * (1.0 - 0.2 * wn.a);
  } else {
    // (uNeonK: how bright this mesh's neon is in the picture — the bridge's whole, the towers' under the road's own tubes)
    float flash = (1.0 + 2.6 * vFlash) * uNeonK;
    vec3 dark = vCol * uNightBody * vLight; if (uRoof.a > 0.5 && vWin.x < 0.0 && kind < 0.5) { dark = uRoof.rgb; clear = 0.7; }   // (the towers' roofs — dark, less of the haze on them)
    if (kind < 0.5) c = dark * (1.0 - 0.4 * wn.a) + wn.rgb * wn.a * 0.5;
    else if (kind < 1.5) c = vGlow * flash;
    else if (kind < 2.5) c = dark * 0.7 + vGlow * smoothstep(0.36, 0.1, abs(vAlong)) * flash;
    else c = dark * 0.6 + vGlow * 0.42 * flash;
  }
  c = mix(uHaze, c, ((uFoot > 0.0 ? 1.0 : base) * uFog.w + 1.0 - uFog.w) * (1.0 - uFog.z * (1.0 - clear)));
  if (uFoot > 0.0) c = mix(c, swFoot(c, vW.y, uDeep, uDry), uFoot);
  gl_FragColor = vec4(swNuke(c, 1.2), a);
  #include <colorspace_fragment>
}`;
export const DECO_GLOW_F = `uniform float uNv; uniform vec4 uFog; uniform float uGlowK; uniform vec3 uCut; uniform sampler2D tWin;
${DECO_PARS}
${DECO_WIN}
void main() {
  float a = smoothstep(uFog.x, uFog.y, vW.y), kind = vInfo.x, flash = 1.0 + 2.6 * vFlash;
  vec3 c = vec3(0.0);
  if (kind > 0.5 && kind < 1.5) c = vGlow * flash;
  else if (kind > 1.5 && kind < 2.5) c = vGlow * smoothstep(0.36, 0.1, abs(vAlong)) * flash;
  else if (kind > 2.5) c = vGlow * 0.3 * flash;
  else { vec4 wn = windowAt(); c = wn.rgb * wn.a * 0.22; }
  if (a < 0.5 && c.r + c.g + c.b < 0.002) discard;
  // (the towers through the clouds live BELOW the screen's horizon line — the soft pass is laid in there only: so is their glow)
  if (uCut.z > 0.5) a *= smoothstep(uCut.y - 0.012, uCut.y + 0.03, 1.0 - gl_FragCoord.y / uCut.x);
  gl_FragColor = vec4(mix(c, dot(c, vec3(0.4)) * vec3(0.3, 0.1, 1.0), uNv) * a * uGlowK, 1.0);
  #include <colorspace_fragment>
}`;

// ---- U10 — TUNNEL CITY: the towers under the road, a fixed grid of the world (never the road's): the same cell is the same tower, whenever it is laid
export const CITY = Object.freeze({ cell: 21, w: Object.freeze([12, 16]), d: Object.freeze([9, 11]), high: Object.freeze([-9, -21]), low: Object.freeze([-34, -50]), box: 55, off: Object.freeze([2, 2.4]) });
const span = (n, a) => a[0] + (a[1] - a[0]) * n / 255;
/** a cell's tower → out [x, z its middle · w, d its size · y its roof (all m) · 0 | 1 which of the pair its edge takes · 0 … 1 its own number · a box on its roof 0 | 1 · the box's place across, −1 … 1].
 *  Every second row stands half a cell aside (no street runs down the screen) and at least 13 m lower than the rows beside it (a lit wall shows between two roofs) */
export function cityAt(sd, gx, gz, out) {
  const h = mix(sd, gx * 911 + gz, 71), g = mix(sd, gx * 911 + gz, 72), low = gz & 1, y = low ? CITY.low : CITY.high;
  const j = mix(sd, gx * 911 + gz, 73);   // (each a little off its place: no rows of soldiers — and every street stays open)
  out[0] = (gx + 0.5 + low * 0.5) * CITY.cell + ((j & 255) / 127.5 - 1) * CITY.off[0]; out[1] = (gz + 0.5) * CITY.cell + ((j >>> 8 & 255) / 127.5 - 1) * CITY.off[1]; out[2] = span(h & 255, CITY.w); out[3] = span(h >>> 8 & 255, CITY.d); out[4] = span(h >>> 16 & 255, y);
  out[5] = h >>> 24 & 1; out[6] = (g & 1023) / 1023; out[7] = (g >>> 10) % 100 < CITY.box ? 1 : 0; out[8] = ((g >>> 17) % 201 - 100) / 100;
}

// =====================================================================================================================================
// TUNNEL CITY's towers: ONE block a tower (aInfo.x 0), a small dark box on some roofs (1), the road's own piers between them (2) — the skyline's buffer, its own shader, the same by day and by
// night. aCol: [which of the pair · the tower's own number · a box stands on it 0 | 1]. A roof has a thin edge in the pair's colour (drawn a pixel in from the block's own edge: no steps), a wall big lit windows that stand still.
// =====================================================================================================================================
/** the city's colours: a tower's body · what the far ones fade into (the skyline's feet stand in it too) · a window's warm + its cool light · WIN: a window's cell + its own size (m) */
export const CITY_INK = Object.freeze({ body: 0x15103a, haze: 0x24104a, warm: 0xffd08a, cool: 0x6fe9ff });
export const CITY_WIN = Object.freeze({ cell: Object.freeze([1.6, 2.7]), size: Object.freeze([0.92, 1.55]), lit: 0.34 });
export const glsl3 = hex => `vec3(${lin(hex).map(v => v.toFixed(5)).join(', ')})`;
/** the lights' reach at the mouth (uLit: m · brightness) + NUCLEAR's surge (uSurge: its front, m · how strong), both from the car (uAt) */
export const CITY_GLSL = `uniform vec2 uLit; uniform vec2 uSurge; uniform vec2 uAt;
float swLit(vec2 p) { float d = distance(p, uAt); return uLit.y * (1.0 - smoothstep(uLit.x - 16.0, uLit.x, d)) * (1.0 + uSurge.y * (1.0 - smoothstep(uSurge.x - 26.0, uSurge.x, d))); }
float swH2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`;
export const CITY_V = `attribute vec3 aCol; attribute vec4 aInfo; varying vec3 vW; varying vec4 vF; varying vec4 vK; varying float vH;
void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vec3 s = vec3(instanceMatrix[0].x, instanceMatrix[1].y, instanceMatrix[2].z); vW = w.xyz;
  // (vF: the place on the face, m: across from its middle, down from the roof (a roof: along) · its half width · 0 a roof, 1 a front, 2 a side)
  vF = abs(normal.y) > 0.5 ? vec4(position.xz * s.xz, s.x * 0.5, 0.0) : abs(normal.x) > 0.5 ? vec4(position.z * s.z, (0.5 - position.y) * s.y, s.z * 0.5, 2.0) : vec4(position.x * s.x, (0.5 - position.y) * s.y, s.x * 0.5, 1.0);
  vK = vec4(aCol.xy, aInfo.x, aCol.z); vH = s.z * 0.5;
  gl_Position = projectionMatrix * viewMatrix * w; }`;
export const CITY_F = `uniform vec3 uA; uniform vec3 uB; uniform vec3 uStreet; uniform float uBand; uniform vec2 uRes; varying vec3 vW; varying vec4 vF; varying vec4 vK; varying float vH;
${CITY_GLSL}
void main() {
  const vec3 BODY = ${glsl3(CITY_INK.body)}, HAZE = ${glsl3(CITY_INK.haze)};
  float on = swLit(vW.xz), far = smoothstep(-0.012, 0.13, 1.0 - gl_FragCoord.y / uRes.y - uBand), deep = smoothstep(-30.0, -72.0, vW.y); vec3 c, l = vec3(0.0);
  if (vF.w < 0.5) {
    vec2 q0 = vec2(vF.z, vH), q = q0 - abs(vF.xy); float e = min(q.x, q.y), px = max(fwidth(vF.x), fwidth(vF.y));
    c = BODY * (vK.z > 0.5 ? 1.5 : 1.12 - 0.22 * step(1.5, e));
    vec3 P = mix(uA, uB, vK.x);
    if (vK.z < 0.5) { l = P * (0.34 * smoothstep(0.5 * px, 1.3 * px, e) * (1.0 - smoothstep(2.0 * px, 2.9 * px, e)) + 0.06 * exp(-e * 0.9));
      // (what stands on it, by the tower's own number: a landing pad · rows of skylights · a sunken court — a roof with a box has the box)
      float k = fract(vK.y * 7.3); vec2 g = vF.xy;
      if (vK.w < 0.5 && k < 0.36) { float r = length(g); vec2 a = abs(g); l += P * 0.2 * (1.0 - smoothstep(0.0, px, abs(r - 3.1) - 0.2)) + P * 0.2 * (1.0 - smoothstep(0.0, px, min(max(abs(a.x - 0.95) - 0.22, a.y - 1.35), max(a.x - 0.95, a.y - 0.22)))); }
      else if (vK.w < 0.5 && k < 0.72) { vec2 i = floor(g / vec2(2.3, 2.7)), f = abs(fract(g / vec2(2.3, 2.7)) - 0.5) * vec2(2.3, 2.7), a = abs((i + 0.5) * vec2(2.3, 2.7)); float in1 = (1.0 - smoothstep(0.0, px, f.x - 0.75)) * (1.0 - smoothstep(0.0, px, f.y - 0.85)) * step(a.x, q0.x - 2.0) * step(a.y, q0.y - 1.9); float r = swH2(i + vK.y * 311.0); c += BODY * 0.5 * in1; l += ${glsl3(CITY_INK.warm)} * 0.2 * in1 * step(r, 0.4); }
      else if (vK.w < 0.5) c *= 1.0 - 0.45 * smoothstep(1.6, 1.6 + px, e); }
    else { l = P * 0.17 * smoothstep(0.4 * px, px, e) * (1.0 - smoothstep(1.4 * px, 2.2 * px, e)); vec2 a = abs(vF.xy);   // (a fan · two vents)
      c *= 1.0 - 0.6 * (fract(vK.y * 7.3) < 0.5 ? 1.0 - smoothstep(0.0, px, abs(length(a) - 1.05) - 0.3) : (1.0 - smoothstep(0.0, px, abs(a.x - 0.95) - 0.42)) * (1.0 - smoothstep(0.0, px, a.y - 1.25))); }
  } else {
    c = BODY * (vF.w > 1.5 ? 0.66 : 0.94) * (vK.z > 0.5 ? 1.25 : 1.0);
    if (vK.z < 1.5) {
      // (whole windows only: the columns stand in the middle of the wall)
      const vec2 CE = vec2(${CITY_WIN.cell.map(v => v.toFixed(2)).join(', ')}), SZ = vec2(${CITY_WIN.size.map(v => v.toFixed(2)).join(', ')}) * 0.5;
      float n = floor((vF.z * 2.0 - 0.9) / CE.x); vec2 p = vec2(vF.x + n * CE.x * 0.5, vF.y - 1.1), id = floor(p / CE), f = abs(p - (id + 0.5) * CE) - SZ, px = vec2(fwidth(vF.x), fwidth(vF.y));
      vec2 cv = clamp(0.5 - f / max(px, 0.001), 0.0, 1.0); float in1 = cv.x * cv.y * step(0.0, id.x) * step(id.x, n - 0.5) * step(0.0, p.y), see = smoothstep(2.4, 3.4, min(SZ.x / px.x, SZ.y / px.y) * 2.0) * (1.0 - smoothstep(-50.0, -77.0, vW.y));
      vec2 key = id + vec2(vK.y * 917.0, vK.y * 331.0 + vF.w * 57.0); float r = swH2(key), fl = swH2(key.yy * 0.73 + 5.0), lit = step(r, ${CITY_WIN.lit.toFixed(2)} * (0.45 + 1.1 * fl)), r2 = swH2(key.yx + 11.0);
      c += BODY * 0.42 * in1 * see * (1.0 - lit);
      l = mix(${glsl3(CITY_INK.warm)}, ${glsl3(CITY_INK.cool)}, step(0.76 - 0.3 * step(0.7, vK.y), r2)) * (0.42 + 0.5 * swH2(key + 23.0)) * in1 * lit * see;
    }
  }
  c = mix(c, BODY * 0.42, deep) + l * on * (vF.w < 0.5 ? far * far : sqrt(far)) + uStreet * (0.038 * deep * deep * (0.25 + 0.75 * vK.y) * min(on, 1.4));
  // (the last of them melt into the skyline's own feet: one soft line)
  gl_FragColor = vec4(mix(HAZE * min(uLit.y, 1.0), c, far), 1.0);
  #include <colorspace_fragment>
}`;
/** … the streets far down, in the water's own draw: very dark, a soft glow under the crossings — nothing in it that could be a road */
export const CITY_WATER = `
  { vec2 q = vW.xz / ${CITY.cell.toFixed(1)}; float a = swH2(floor(q)), g = exp(-dot(fract(q) - 0.5, fract(q) - 0.5) * 11.0) * (0.25 + 0.75 * a);
    vec3 k = ${glsl3(0x0d0724)} + uStreet * 0.075 * g * swLit(vW.xz); gl_FragColor = vec4(mix(${glsl3(CITY_INK.haze)}, k, smoothstep(-0.012, 0.13, top - uBand)), 1.0);
  #include <colorspace_fragment>
  }`;
/** … and ahead of it, in the sky's band: a dark violet sky with a very soft glow, two rows of towers with small lit windows, their feet in the haze. `uPtB`: the band's height, pt */
export const CITY_SKY = `
vec3 swCity(float top) {
  float b = top / uBand, x = (vUv.x - 0.5) * uAsp / uBand + uSkyS, on = uLit.y * smoothstep(${(210 * 0.55).toFixed(1)}, ${(210).toFixed(1)}, uLit.x) * (1.0 + 0.6 * uSurge.y * smoothstep(150.0, 300.0, uSurge.x)); const vec3 HAZE = ${glsl3(CITY_INK.haze)};
  vec3 c = mix(${glsl3(0x080418)}, HAZE * 1.25, pow(clamp(b, 0.0, 1.0), 2.6)) + ${glsl3(0x5a2a9a)} * 0.2 * exp(-pow((1.0 - b) / 0.34, 2.0)) * exp(-(x - uSkyS) * (x - uSkyS) * 0.7);
  for (int i = 0; i < 2; i++) {
    float near = float(i), w = i == 0 ? 0.105 : 0.165, k = floor(x / w + near * 0.37), h = swH2(vec2(k, 31.0 + near * 7.0)), foot = i == 0 ? 0.3 + 0.27 * h * h : 0.13 + 0.25 * h, step2 = swH2(vec2(k, 77.0)) > 0.55 && abs(fract(x / w + near * 0.37) - 0.5) > 0.27 ? 0.05 : 0.0;
    float e = 1.0 - foot + step2 - b, aa = fwidth(b) * 0.75;
    if (e < aa) {
      vec3 t = mix(i == 0 ? ${glsl3(0x1b1046)} : ${glsl3(0x0f0a2c)}, HAZE, smoothstep(i == 0 ? 0.62 : 0.8, 1.0, b));
      vec2 g = vec2((fract(x / w + near * 0.37) - 0.5) * w, 1.0 - b) * uPtB / (i == 0 ? vec2(4.4, 5.2) : vec2(5.6, 6.6)), id = floor(g), q = abs(fract(g) - 0.5), p1 = fwidth(g) * 0.75;
      float r = swH2(id + vec2(k * 13.0, k * 5.0 + near * 91.0)), in1 = (1.0 - smoothstep(0.25 - p1.x, 0.25 + p1.x, q.x)) * (1.0 - smoothstep(0.27 - p1.y, 0.27 + p1.y, q.y));
      if (abs(fract(x / w + near * 0.37) - 0.5) < 0.42 && e < -0.03) t += mix(${glsl3(CITY_INK.warm)}, ${glsl3(CITY_INK.cool)}, step(0.68, fract(r * 57.0))) * in1 * step(r, i == 0 ? 0.3 : 0.38) * (i == 0 ? 0.2 : 0.46) * on * (1.0 - smoothstep(0.86, 0.98, b));
      c = mix(c, t, 1.0 - smoothstep(-aa, aa, e));
    }
  }
  return c;
}`;

export function windowTexture(THREE) {
  const W = 64, d = new Uint8Array(W * W * 4);
  let s = 77123;
  const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
  const LIT = [[255, 214, 150], [255, 232, 190], [150, 232, 255], [255, 150, 214]];
  for (let cy = 0; cy < 8; cy++) for (let cx = 0; cx < 8; cx++) {
    const r = rnd(), lit = r < 0.26 ? LIT[0] : r < 0.36 ? LIT[1] : r < 0.42 ? LIT[2] : r < 0.47 ? LIT[3] : [14, 16, 30], k = 0.6 + rnd() * 0.4;
    for (let y = 2; y < 6; y++) for (let x = 2; x < 6; x++) { const o = ((cy * 8 + y) * W + cx * 8 + x) * 4; d[o] = lit[0] * k; d[o + 1] = lit[1] * k; d[o + 2] = lit[2] * k; d[o + 3] = 255; }
  }
  const t = new THREE.DataTexture(d, W, W, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
