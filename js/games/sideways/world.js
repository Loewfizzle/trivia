// SIDEWAYS — THE WORLD's SHAPES (P2C — docs/sideways.md "THE WORLD"): THE BRIDGE (the owner's two approved paintings, built in code) + THE
// TOWERS THROUGH THE CLOUDS. A VIEW's file: WHERE they stand is scenery.js's (pure, f(the course)); this file is WHAT they are.
// Everything is DECO BLOCKS — ONE instanced unit box a draw, each block with its own place + turn, a TAPER (its top narrower or wider:
// a spire, a pyramid, a sunburst's ray), its day colour, its night NEON, and what it is:
//   kind 0  a BODY (lit; by night a dark silhouette — with rows of lit WINDOWS when flagged)
//        1  a TRIM (by day an accent — mint, salmon; by night a NEON TUBE: unlit, it glows through the bloom)
//        2  a CABLE piece (by night a string of lights: a bead of its neon at each piece's middle)
//        3  a HANGER (by night a soft glow)
//   flag 1  THE HEAD of a bridge tower — the part that spans the road (P3A, the owner: it stays SOLID — the car drives under it; P2C faded it)
//        2  WINDOWS on its upright faces (a baked picture — never a window's own geometry)
// THE SHAPES ARE TEMPLATES, laid once behind the opening (plain code, garbage and all — nothing is driving yet): a bridge for every row
// of THE STAGES (its length + its deck's width are the row's), six tower variants. In a run a bridge is ONE copy of its template into
// the instance buffers; a tower is one tight loop over its template (scaled, moved, tinted) — typed arrays only: ZERO GARBAGE IN PLAY.
// NO three.js HERE (the shapes are numbers: the unit tests read them in Node) — the two things that are three's take it as their first
// argument: createBlocks(THREE, max) · windowTexture(THREE).
import { ranged } from './ranges.js';
import { STAGES, COL, GEAR_AT, PER_M, DS, FP } from './tuning.js';
import { TOWER_A, TOWER_B, TOWER_KINDS, TOWER_TINTS } from './scenery.js';

const STEP_M = DS / FP;
/** the numbers of one block (floats): its matrix (16) · its day colour (3) · its neon (3) · [kind, the top's taper across, along, flag] (4) */
const NM = 16;
/** the most blocks: a bridge · the skyline (≈ 20 towers in the window) */
export const BRIDGE_MAX = 448, SKY_MAX = 640;

// ---- the colours (the paintings': cream with mint + salmon by day; pink + cyan neon by night)
// (the cables + hangers a shade of sand: seen from above they lie over the cream walk — the painting's pale cables would vanish on it)
const CREAM = 0xf3e6d0, DECK = 0xe2d5c0, CABLE = 0xb99f7c;
/** THE NEON PALETTES (the add-on, Dec 4 — the owner: "always the same pink + cyan"): nothing in a shape names a neon colour — a block's
 *  neon is a ROLE (GLOW_A the pair's first colour: the LEFT tube's · GLOW_B its second: the right tube's) and a trim's DAY colour is a role too
 *  (ACC_A · ACC_B: the pair's pastels — MIAMI's are the paintings' salmon + mint). The view holds the pair as uniforms: a GEAR UP
 *  changes two colours, nothing is rebuilt. */
const GLOW_A = 1, GLOW_B = 2, ACC_A = -1, ACC_B = -2;
/** the pairs (scenery.js#NEON_OK says which sky stage may wear which; `a` · `b` the night's tubes, `da` · `db` the day's pastels) */
const pastel = (hex, k = 0.56) => { const m = (c, w) => Math.round(c + (w - c) * k); return (m(hex >> 16 & 255, 0xf3) << 16) | (m(hex >> 8 & 255, 0xe6) << 8) | m(hex & 255, 0xd0); };
export const NEONS = Object.freeze([
  { name: 'MIAMI', a: 0xff3fc0, b: 0x2fe9ff, da: 0xf4a68c, db: 0x8fd6bf },          // (pink + cyan — by day the paintings' salmon + mint)
  { name: 'SUNSET', a: 0xff8a1f, b: 0xff2f8e },
  { name: 'ULTRAVIOLET', a: 0xa64dff, b: 0x2f7bff },
  { name: 'TOXIC', a: 0xb6ff2e, b: 0x19e6c2 },
  { name: 'GOLD RUSH', a: 0xffc928, b: 0xff2a4f },
  { name: 'ICE', a: 0xf4fbff, b: 0x8fd8ff },
  { name: 'LAGOON', a: 0xff6f61, b: 0x27f0d8 },
  { name: 'EMBER', a: 0xff5a2a, b: 0xffe14a },
].map(n => Object.freeze({ da: pastel(n.a), db: pastel(n.b), ...n })));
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

// =====================================================================================================================================
// THE BRIDGE (the look target: Downloads\grok\sideways\look\bridge\bridge-day.png + bridge-night.png — two tall stepped ART DECO towers
// with setbacks, fins, the tall arch for the road, a SUNBURST CROWN; cream with mint + salmon; the main cables in big sweeping curves
// tower to tower and down to the deck's ends; thin hangers at EVEN spacing; by night neon outlines, strings of lights, lit deck edges).
// OURS RUNS STRAIGHT UP THE SCREEN under an overhead camera, so:
//   THE LEGS stand OUTSIDE the deck (never over the road), stepped, sinking into the clouds like the piers
//   THE HEAD (the arch, the beam over it, its setbacks, the sunburst) spans the road — SOLID: the bridge is a straight, the car drives under it
//   THE CABLES hang in the legs' own plane, outside the barrier; the hangers drop to a SIDE DECK (a cream walk either side, its outer
//   rail lit by night) — the road's own deck + barriers + tubes run straight through
// Local axes: x across (0 = the centre line), y up (0 = the road), z = −(metres along) from the bridge's first sample.
// =====================================================================================================================================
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
  // ---- the two towers
  for (const [t, zt] of [[tA, zA], [tB, zB]]) {
    const o = oAt(t), hs = o + B.legIn, lx = hs + B.legW / 2;
    for (const sd of [-1, 1]) {
      const x = sd * lx;
      // a leg: its pier (down into the clouds), three setbacks, the saddle
      S.box(x, FOOT / 2, zt, B.legW + 0.6, -FOOT, B.legD + 0.5, { col: CREAM });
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
    // THE SUNBURST CROWN: nine rays fanning from the top setback (each wider at its tip), the middle one the tallest
    for (let i = -4; i <= 4; i++) {
      const al = i * 16 * Math.PI / 180, L = 4.0 - 0.34 * Math.abs(i), r0 = 0.5, cx = Math.sin(al) * (r0 + L / 2), cy = 18.8 + Math.cos(al) * (r0 + L / 2);
      // (every other ray is a tube: by night the fan is five pink rays with dark ones between — a fan, never a blob)
      if (i % 2) S.box(cx, cy, zt - 0.1, 0.4, L, 0.7, { ...H, rz: -al, tx: 1.9, col: CREAM });
      else S.box(cx, cy, zt, 0.4, L, 0.8, { ...H, rz: -al, tx: 1.9, kind: 1, col: ACC_A, glow: GLOW_A });
    }
    S.box(0, 19.15, zt, 2.2, 0.9, 1.1, { ...H, col: ACC_B, kind: 1, glow: GLOW_B, tx: 0.6 });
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
  return { n, m, col, glow, info, len: STAGES[row][COL.b], samples: STAGES[row][COL.b] * PER_M, head: rows.filter(r => r.flag === 1).length };
}
/** every row's bridge (made once, behind the opening) */
export function bridgeTemplates() { return STAGES.map((_, row) => bakeBridge(row)); }
/** (the tests' eyes: a bridge's blocks as plain records — its legs' reach, its head's, its cables') */
export function bridgeBlocks(row) { return bridgeShape(row).rows; }
export { STEP_M as BRIDGE_STEP_M };

// =====================================================================================================================================
// THE TOWERS THROUGH THE CLOUDS: Art Deco skyscraper TOPS — stepped setbacks, fins, spires, a sunburst or a stepped crown — six variants.
// A template's y = 0 is its TIP (everything is below it); its shaft runs down into the clouds (`floor`). Its colours are ROLES:
//   col  0 the body · 1 its accent (the rims, the fins — the trim's day colour) · 2 its roof (a shade lighter)
//   glow 0 none · 1 its neon · 2 its second neon
// =====================================================================================================================================
const WIN = { flag: 2 };
const TOWERS = [
  // 0 — THE ZIGGURAT: three setbacks + a needle
  S => S.top(0, 0, 0, 1.1, 7, 1.1, { kind: 1, col: 1, glow: 2, tx: 0.12, tz: 0.12 })
    .top(0, -7, 0, 4.2, 4, 4.2, { ...WIN }).rim(0, -7, 0, 4.2, 4.2, { col: 1, glow: 1 })
    .top(0, -11, 0, 7.2, 5, 7.2, { ...WIN }).rim(0, -11, 0, 7.2, 7.2, { col: 1, glow: 2 })
    .top(0, -16, 0, 10, 6, 10, { ...WIN }).rim(0, -16, 0, 10, 10, { col: 1, glow: 1 })
    .top(0, -22, 0, 13, 1, 13, { ...WIN, floor: true }).rim(0, -22, 0, 13, 13, { col: 1, glow: 2 }),
  // 1 — THE SUNBURST: a slab whose camera-side top carries a fan of rays; fins down its face
  S => {
    for (let i = -3; i <= 3; i++) { const al = i * 19 * Math.PI / 180, L = 8.4 - 0.9 * Math.abs(i), cx = Math.sin(al) * (0.6 + L / 2), cy = -9.6 + Math.cos(al) * (0.6 + L / 2); S.box(cx, cy, 3.2, 0.7, L, 0.9, { rz: -al, tx: 2.0, kind: 1, col: i % 2 ? 2 : 1, glow: 1 }); }
    S.top(0, -4.6, -0.6, 7, 4.4, 5, { ...WIN }).rim(0, -4.6, -0.6, 7, 5, { col: 1, glow: 2 });
    S.top(0, -9, 0, 13, 1, 9, { ...WIN, floor: true }).rim(0, -9, 0, 13, 9, { col: 1, glow: 2 });
    for (let i = -2; i <= 2; i++) S.box(i * 2.6, -15.5, 4.66, 0.55, 12.4, 0.36, { kind: 1, col: 1, glow: 1 });
  },
  // 2 — THE SHOULDERS: a tall middle shaft between two lower blocks, a capped needle
  S => S.top(0, 0, 0, 0.6, 3, 0.6, { kind: 1, col: 1, glow: 1, tx: 0.2, tz: 0.2 })
    .top(0, -3, 0, 3.4, 2.2, 3.4, { col: 2, tx: 0.55, tz: 0.55 }).rim(0, -5.2, 0, 3.6, 3.6, { col: 1, glow: 1 })
    .top(0, -5.2, 0, 6, 8.8, 6.4, { ...WIN }).rim(0, -9.5, 0, 6.3, 6.7, { col: 1, glow: 2 })
    .top(-5, -9.5, 0, 3.8, 4.5, 7, { ...WIN }).rim(-5, -9.5, 0, 3.8, 7, { col: 1, glow: 2 })
    .top(5, -9.5, 0, 3.8, 4.5, 7, { ...WIN }).rim(5, -9.5, 0, 3.8, 7, { col: 1, glow: 2 })
    .top(0, -14, 0, 14, 1, 8, { ...WIN, floor: true }).rim(0, -14, 0, 14, 8, { col: 1, glow: 1 }),
  // 3 — THE CROSS: two crossed slabs (an eight-sided plan), a stepped dome, a needle
  S => S.top(0, 0, 0, 0.5, 2.4, 0.5, { kind: 1, col: 1, glow: 2, tx: 0.2, tz: 0.2 })
    .top(0, -2.4, 0, 3, 1.6, 3, { col: 2, tx: 0.5, tz: 0.5 }).top(0, -4, 0, 5, 2.6, 5, { col: 2, tx: 0.7, tz: 0.7 }).rim(0, -6.6, 0, 5.2, 5.2, { col: 1, glow: 1 })
    .top(0, -6.6, 0, 9.6, 5.6, 5, { ...WIN }).top(0, -6.6, 0, 5, 5.6, 9.6, { ...WIN }).rim(0, -6.6, 0, 9.6, 5, { col: 1, glow: 2 }).rim(0, -6.6, 0, 5, 9.6, { col: 1, glow: 2 })
    .top(0, -12.2, 0, 13, 1, 7, { ...WIN, floor: true }).top(0, -12.2, 0, 7, 1, 13, { ...WIN, floor: true }).rim(0, -12.2, 0, 13, 7, { col: 1, glow: 1 }).rim(0, -12.2, 0, 7, 13, { col: 1, glow: 1 }),
  // 4 — THE STEPPED CROWN: a narrow slab, three steps to a mast, fins down its face
  S => {
    S.top(0, 0, 0, 0.6, 1.8, 0.6, { kind: 1, col: 1, glow: 1, tx: 0.3, tz: 0.3 })
      .top(0, -1.8, 0, 3.2, 2.5, 4, { col: 2 }).rim(0, -1.8, 0, 3.2, 4, { col: 1, glow: 1 })
      .top(0, -4.3, 0, 6.6, 3, 4.8, { ...WIN }).rim(0, -4.3, 0, 6.6, 4.8, { col: 1, glow: 2 })
      .top(0, -7.3, 0, 10, 3, 5.6, { ...WIN }).rim(0, -7.3, 0, 10, 5.6, { col: 1, glow: 1 })
      .top(0, -10.3, 0, 14, 1, 6.6, { ...WIN, floor: true }).rim(0, -10.3, 0, 14, 6.6, { col: 1, glow: 2 });
    for (let i = -3; i <= 3; i++) S.box(i * 2, -17, 3.46, 0.5, 13, 0.34, { kind: 1, col: 1, glow: i % 2 ? 2 : 1 });
  },
  // 5 — THE OBELISK: a tapering shaft under a glowing pyramid, four corner pylons
  S => {
    S.top(0, 0, 0, 6.5, 3.6, 6.5, { kind: 1, col: 1, glow: 2, tx: 0.06, tz: 0.06 })
      .top(0, -3.6, 0, 8.4, 9.6, 8.4, { ...WIN, tx: 0.78, tz: 0.78 }).rim(0, -13.2, 0, 8.6, 8.6, { col: 1, glow: 1 })
      .top(0, -13.2, 0, 11, 1, 11, { ...WIN, floor: true }).rim(0, -13.2, 0, 11, 11, { col: 1, glow: 2 });
    for (const [px, pz] of [[-4.6, -4.6], [4.6, -4.6], [-4.6, 4.6], [4.6, 4.6]]) S.top(px, -9.4, pz, 2, 3.8, 2, { col: 2 }).top(px, -8.2, pz, 1.2, 1.2, 1.2, { kind: 1, col: 1, glow: 1, tx: 0.2, tz: 0.2 });
  },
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
export const bakeShape = fn => bakeTower(0, fn);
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
  // (P4A — THE HITCH HUNT: a layout hands the GPU only the blocks it uses — ranges.js, zero garbage)
  const RM = ranged(aM), RC = ranged(aCol), RG = ranged(aGlow), RI = ranged(aInfo);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  return {
    geo, m, col, glow, info, max,
    /** a mesh of these blocks (the main one, its glow twin, …): each has ITS OWN material, all share the blocks + their matrices */
    mesh(material) { const im = new THREE.InstancedMesh(geo, material, 1); im.instanceMatrix = aM; im.frustumCulled = false; im.count = 0; return im; },
    /** the blocks changed: hand them to the GPU */
    flush(n = max) { const k = n < 1 ? 1 : n > max ? max : n; RM.add(0, k * NM); RC.add(0, k * 3); RG.add(0, k * 3); RI.add(0, k * 4); },
    /** P5 — blocks a … b − 1 changed (THE BRIDGE AHEAD hands a new bridge to the GPU a slice a frame, never whole in one) */
    flushRange(a, b) { const lo = a < 0 ? 0 : a, hi = b > max ? max : b; if (hi <= lo) return; RM.add(lo * NM, (hi - lo) * NM); RC.add(lo * 3, (hi - lo) * 3); RG.add(lo * 3, (hi - lo) * 3); RI.add(lo * 4, (hi - lo) * 4); },
  };
}

// ---- the blocks' shaders. uSeq = THE WAVE: x the bridge's
// first z · y 1 / its length · z the wave's front along it (in bridge lengths; far past it = the new pair everywhere) · w how bright
// the front itself flashes. uNeonA0 · B0 = the pair before the wave, uNeonA1 · B1 = the pair behind it; uAccA · B = the day's pastels. uFog: x, y a block sinks into the clouds between these
// heights · z how much haze it always carries · w how much of it the clouds' haze takes with its depth.
const DECO_PARS = `varying vec3 vCol; varying vec3 vGlow; varying vec4 vInfo; varying vec3 vW; varying float vLight; varying vec2 vWin; varying float vAlong; varying float vFlash; varying vec2 vCu;`;
export const DECO_V = `attribute vec3 aCol; attribute vec3 aGlow; attribute vec4 aInfo;
uniform vec3 uSunDir; uniform vec4 uSeq; uniform vec3 uNeonA0; uniform vec3 uNeonB0; uniform vec3 uNeonA1; uniform vec3 uNeonB1; uniform vec3 uAccA; uniform vec3 uAccB;
${DECO_PARS}
void main() {
  vec3 p = position; p.xz *= mix(vec2(1.0), aInfo.yz, position.y + 0.5);
  mat4 m = modelMatrix * instanceMatrix;
  vec4 w = m * vec4(p, 1.0);
  vec3 n = normalize(mat3(m) * normal);
  vLight = 0.52 + 0.5 * max(dot(n, uSunDir), 0.0) + 0.14 * n.y;
  vec3 s = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vWin = abs(normal.y) > 0.5 ? vec2(-1.0) : vec2(uv.x * (abs(normal.x) > 0.5 ? s.z : s.x), (position.y + 0.5) * s.y);
  vAlong = position.z;
  // THE WAVE (a GEAR UP's colour change runs up the bridge): behind its front the NEW pair, ahead of it the old one still
  float seq = (uSeq.x - w.z) * uSeq.y, old = smoothstep(uSeq.z - 0.1, uSeq.z, seq);
  vFlash = uSeq.w * exp(-pow((seq - uSeq.z) / 0.075, 2.0));
  vGlow = mix(uNeonA1, uNeonA0, old) * aGlow.r + mix(uNeonB1, uNeonB0, old) * aGlow.g;
  vCol = aCol.r < -1.5 ? uAccB : aCol.r < -0.5 ? uAccA : aCol; vInfo = aInfo; vW = w.xyz; vCu = vec2(w.x + w.z, w.y) / 3.0;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const DECO_WIN = `vec4 windowAt() { return vInfo.w > 1.5 && vWin.x >= 0.0 ? texture2D(tWin, vWin / vec2(10.4, 15.2)) : vec4(0.0); }`;
export const DECO_F = `uniform float uNight; uniform vec3 uHaze; uniform vec3 uNightBody; uniform vec3 uTint; uniform vec4 uFog; uniform float uNeonK; uniform sampler2D tConc; uniform sampler2D tWin;
${DECO_PARS}
${DECO_WIN}
void main() {
  float base = smoothstep(uFog.x, uFog.y, vW.y), a = base, kind = vInfo.x;
  if (a < 0.004) discard;
  vec4 wn = windowAt();
  vec3 c;
  if (uNight < 0.5) {
    c = vCol * uTint * vLight * (kind < 0.5 ? 0.66 + 0.46 * texture2D(tConc, vCu).g : 1.0) * (1.0 - 0.2 * wn.a);
  } else {
    // (uNeonK: how bright this mesh's neon is in the picture — the bridge's whole, the towers' under the road's own tubes)
    float flash = (1.0 + 2.6 * vFlash) * uNeonK;
    vec3 dark = vCol * uNightBody * vLight;
    if (kind < 0.5) c = dark * (1.0 - 0.4 * wn.a) + wn.rgb * wn.a * 0.5;
    else if (kind < 1.5) c = vGlow * flash;
    else if (kind < 2.5) c = dark * 0.7 + vGlow * smoothstep(0.36, 0.1, abs(vAlong)) * flash;
    else c = dark * 0.6 + vGlow * 0.42 * flash;
  }
  c = mix(uHaze, c, (base * uFog.w + 1.0 - uFog.w) * (1.0 - uFog.z));
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;
/** the glow's twin: the neon alone — a body is BLACK (it hides what is behind it). uCut: x the glow
 *  target's height (px) · y the sky band's share of the screen · z 1 = keep under the horizon line (the skyline's) */
export const DECO_GLOW_F = `uniform vec4 uFog; uniform float uGlowK; uniform vec3 uCut; uniform sampler2D tWin;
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
  gl_FragColor = vec4(c * a * uGlowK, 1.0);
  #include <colorspace_fragment>
}`;

/** THE WINDOWS' picture (baked once — never a window's own geometry): 8 × 8 windows; rgb = a window's LIGHT (warm, a few cyan + pink;
 *  an unlit one near-black), alpha = "this is glass" (by day: a darker band) */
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
