// LIGHTS OUT P6 — THE WORLD (a VIEW only: the engine, the lockstep, the net and the replay never import it — docs/lightsout.md "THE WORLD").
// THE ROOFTOP at the arena's real size (tuning.js: 360 × 640 pt = 10 × 17.8 m): the two roofs, the gap, THE WALKWAY (a drawbridge that
// slams down at wave 4), the cover on P4's footprints (AC units, a vent, a water tank, crates, the radio antenna), THE HELIPAD, the
// railings (cyan + glowing by night, plain metal by day), the beam points — and round it THE SKY (the approved skyline as a far backdrop
// band, graded by the match's SKY VARIANT) + THE STREETS BELOW in code (instanced blocks, lit windows, street lamps, moving traffic).
// NO REAL LIGHTS FOR THE GLOWS (JAYWALK's way): the night's neon = emissive tubes on the bloom's layer 1 + LIGHT POOLS painted into the
// floor's own shader (one glow map, four channels: the central railings · the helipad · the lower roof · the wreck's fire) — every moment
// is a few uniforms. THE FLASHLIGHTS (the blackout) are cones computed in the floor's + the props' shader: no light, no shadow map.
// EVERY MOMENT IS READ OFF THE ENGINE's STATE (look.js): a refresh / a rejoin redraws it exactly — nothing here remembers "I saw it happen"
// but an ease that starts AT its target. ZERO GARBAGE IN A FRAME (HIGH RISE's LAG RULES): `frame` + `torch` write numbers into uniforms
// and matrices made once. Draw calls: the world is 9 (floor · props · glow · walkway · sky · blocks · streets · cars · the corner rails / the wreck)
// + the glow's twin in the bloom pass (HIGH RISE's LAG RULE 2: nothing is drawn to the screen AND into a target with one material).
import * as THREE from 'three';
import { ARENA, GAP, BOXES, WRECK, BEAMS, HELIPAD } from './tuning.js';
import { walkwayK, walkwayLamps, lowerK, crashFlight, wreckAge, crashFlash, crashShake, darkOn, padState, WALKWAY } from './look.js';

export const PT_PER_M = 36;
/** the lower roof sits half a metre lower (a VIEW's number: the rules are flat) */
export const LOWER_Y = -0.5;
export const wx = px => (px - ARENA.w / 2) / PT_PER_M, wz = py => (py - ARENA.h / 2) / PT_PER_M;
const HW = ARENA.w / 2 / PT_PER_M, Z0 = wz(0), ZG0 = wz(GAP.y0), ZG1 = wz(GAP.y1), Z1 = wz(ARENA.h), WX0 = wx(GAP.x0), WX1 = wx(GAP.x1);
/** the floor's height under a spot (the central roof 0 · the walkway's ramp · the lower roof) */
export const floorY = z => (z <= ZG0 ? 0 : z >= ZG1 ? LOWER_Y : LOWER_Y * (z - ZG0) / (ZG1 - ZG0));
/** the streets lie this far under the roof · the blocks' grid (a block 32 m + a street 14 m) */
const STREET_Y = -220, CELL = 46, ROAD = 14, GRID_X = -7, GRID_Z = -119;
/** the bloom's layer · the background's layer (the sky + the streets: drawn apart, at a lower resolution when the tier says so) */
export const LAYER_GLOW = 1, LAYER_BG = 2;

// ---------------------------------------------------------------- the shared GLSL: one sun, one sky light, the lower roof's dim, THE BLACKOUT + THE FLASHLIGHTS
const LIGHT_GLSL = `
uniform vec3 uSunD; uniform vec3 uSunC; uniform vec3 uHemiS; uniform vec3 uHemiG; uniform float uHemiK;
uniform float uDark; uniform vec3 uDarkC; uniform vec4 uTorch[4]; uniform float uTorchK[4]; uniform vec3 uTorchC;
uniform float uLower; uniform float uLowerDim; uniform float uGapZ;
float loTorch(vec3 wp) {
  float t = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 T = uTorch[i]; vec2 d = wp.xz - T.xy; float al = dot(d, T.zw); float pe = abs(d.x * T.w - d.y * T.z);
    float cone = smoothstep(al * 0.52 + 0.32, al * 0.24 + 0.04, pe) * smoothstep(-0.3, 0.7, al) * smoothstep(9.0, 2.2, al);
    float near = smoothstep(1.5, 0.2, length(d)) * 0.5;
    t += uTorchK[i] * max(cone, near);
  }
  return min(t, 1.5);
}
vec3 loShade(vec3 alb, vec3 n, vec3 wp) {
  vec3 l = mix(uHemiG, uHemiS, n.y * 0.5 + 0.5) * uHemiK + uSunC * max(dot(n, uSunD), 0.0);
  l *= mix(1.0, mix(uLowerDim, 1.0, uLower), step(uGapZ, wp.z));
  l = mix(l, uDarkC * (0.35 + 0.65 * max(n.y, 0.0)), uDark);
  if (uDark > 0.002) l += uTorchC * (loTorch(wp) * uDark) * (0.45 + 0.55 * max(n.y, 0.0));
  return alb * l;
}`;
const WORLD_V = 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
/** an ease that STARTS AT ITS TARGET (k = 1 on the first frame / a jump; a value never set yet = −1) */
const easeTo = (cur, to, k) => (k >= 1 || cur < 0 ? to : cur + (to - cur) * k);
const hashGLSL = 'float loHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }';

// ---------------------------------------------------------------- a small merged-mesh builder (boot only — arrays grow here, never in a frame)
function builder(extra = 0) {
  const P = [], C = [], I = [], E = [];
  const v = (x, y, z, c, k, e0, e1) => { P.push(x, y, z); C.push(c[0] * k, c[1] * k, c[2] * k); if (extra) E.push(e0 || 0, e1 || 0); return P.length / 3 - 1; };
  const quad = (a, b, c, d) => { I.push(a, b, c, a, c, d); };
  const B = {
    /** a box on the floor: its foot (cx, cz) + y0, its size; the sides darken toward the foot (a baked contact shade), the top is `top` × the colour */
    box(cx, y0, cz, w, h, d, col, o = {}) {
      const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y1 = y0 + h, lo = o.ao == null ? 0.62 : o.ao, tk = o.top == null ? 1.12 : o.top, g = o.g, e = o.e;
      const side = (ax, az, bx, bz) => quad(v(ax, y0, az, col, lo, g, e), v(bx, y0, bz, col, lo, g, e), v(bx, y1, bz, col, 1, g, e), v(ax, y1, az, col, 1, g, e));
      side(x0, z1, x1, z1); side(x1, z1, x1, z0); side(x1, z0, x0, z0); side(x0, z0, x0, z1);
      const tc = o.topCol || col;
      quad(v(x0, y1, z1, tc, tk, g, e), v(x1, y1, z1, tc, tk, g, e), v(x1, y1, z0, tc, tk, g, e), v(x0, y1, z0, tc, tk, g, e));
      return B;
    },
    /** a cylinder (n sides) standing on y0; `r1` = its top radius (a cone / a cap when it differs) */
    cyl(cx, y0, cz, r, h, col, n = 10, o = {}) {
      const r1 = o.r1 == null ? r : o.r1, y1 = y0 + h, lo = o.ao == null ? 0.66 : o.ao, tk = o.top == null ? 1.12 : o.top, g = o.g, e = o.e, tc = o.topCol || col;
      const c0 = v(cx, y1, cz, tc, tk, g, e);
      for (let i = 0; i < n; i++) {
        const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832, s0 = Math.sin(a0), q0 = Math.cos(a0), s1 = Math.sin(a1), q1 = Math.cos(a1);
        quad(v(cx + q0 * r, y0, cz + s0 * r, col, lo, g, e), v(cx + q1 * r, y0, cz + s1 * r, col, lo, g, e), v(cx + q1 * r1, y1, cz + s1 * r1, col, 1, g, e), v(cx + q0 * r1, y1, cz + s0 * r1, col, 1, g, e));
        I.push(c0, v(cx + q0 * r1, y1, cz + s0 * r1, tc, tk, g, e), v(cx + q1 * r1, y1, cz + s1 * r1, tc, tk, g, e));
      }
      return B;
    },
    /** a thin square tube from a to b (a railing's bar, a mast, a leg) */
    tube(ax, ay, az, bx, by, bz, r, col, o = {}) {
      const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz) || 1, g = o.g, e = o.e, k = o.k == null ? 1 : o.k;
      // two unit vectors across it
      let ux = -dz, uy = 0, uz = dx; const ul = Math.hypot(ux, uz);
      if (ul < 1e-4) { ux = 1; uz = 0; } else { ux /= ul; uz /= ul; }
      const vx = (dy * uz - dz * uy) / L, vy = (dz * ux - dx * uz) / L, vz = (dx * uy - dy * ux) / L;
      const ring = (x, y, z) => [v(x + (ux + vx) * r, y + (uy + vy) * r, z + (uz + vz) * r, col, k, g, e), v(x + (ux - vx) * r, y + (uy - vy) * r, z + (uz - vz) * r, col, k * 0.8, g, e),
        v(x - (ux + vx) * r, y - (uy + vy) * r, z - (uz + vz) * r, col, k * 0.7, g, e), v(x - (ux - vx) * r, y - (uy - vy) * r, z - (uz - vz) * r, col, k * 0.9, g, e)];
      const A = ring(ax, ay, az), Q = ring(bx, by, bz);
      for (let i = 0; i < 4; i++) quad(A[i], A[(i + 1) % 4], Q[(i + 1) % 4], Q[i]);
      return B;
    },
    /** a flat quad on a height (a mark, a lamp's face) — a b c d round its edge */
    flat(x0, z0, x1, z1, y, col, o = {}) { quad(v(x0, y, z1, col, 1, o.g, o.e), v(x1, y, z1, col, 1, o.g, o.e), v(x1, y, z0, col, 1, o.g, o.e), v(x0, y, z0, col, 1, o.g, o.e)); return B; },
    /** a standing quad from (ax, az) to (bx, bz), y0 … y1 — its colour fades to `fade` × at the top (a beam) */
    wall(ax, az, bx, bz, y0, y1, col, o = {}) { const f = o.fade == null ? 1 : o.fade; quad(v(ax, y0, az, col, 1, o.g, o.e), v(bx, y0, bz, col, 1, o.g, o.e), v(bx, y1, bz, col, f, o.g, o.e), v(ax, y1, az, col, f, o.g, o.e)); return B; },
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3));
      if (extra) g.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(E), 2));
      g.setIndex(P.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(I), 1) : new THREE.BufferAttribute(new Uint16Array(I), 1));
      g.computeBoundingSphere();
      return g;
    },
  };
  return B;
}

// ---------------------------------------------------------------- the floor's two maps (made ONCE at the start, by distance — no canvas, no blur filter)
/** what the two maps cover (metres): the arena + a ledge */
const MAP = Object.freeze({ x0: -HW - 0.7, z0: Z0 - 0.7, w: 2 * HW + 1.4, h: (Z1 - Z0) + 1.4, pw: 512, ph: 1024, gw: 256, gh: 512 });
const sdBox = (x, z, cx, cz, hx, hz) => { const dx = Math.abs(x - cx) - hx, dz = Math.abs(z - cz) - hz; return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0); };
const sdSeg = (x, z, ax, az, bx, bz) => { const px = x - ax, pz = z - az, dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, (px * dx + pz * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - dx * t, pz - dz * t); };
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const h2 = (x, y) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** the wreck's fire: its dice by the tick (the same sprites on every phone — a view's dice, never the rules') */
const fr = (t, a, b) => h2(t * 3 + a, b);
const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy);
  return (h2(xi, yi) * (1 - u) + h2(xi + 1, yi) * u) * (1 - w) + (h2(xi, yi + 1) * (1 - u) + h2(xi + 1, yi + 1) * u) * w; };
/** every rail line of the two roofs [ax, az, bx, bz, part] — part 0 = the central roof · 1 = the lower roof · 2 = the wreck's corner (gone once it lands) */
export function railLines() {
  const o = 0.12, wxr = wx(WRECK[0]), wzr = wz(WRECK[1] + WRECK[3]), L = [];
  L.push([-HW - o, Z0 - o, wxr, Z0 - o, 0], [wxr, Z0 - o, HW + o, Z0 - o, 2], [HW + o, Z0 - o, HW + o, wzr, 2], [HW + o, wzr, HW + o, ZG0 + o, 0], [-HW - o, Z0 - o, -HW - o, ZG0 + o, 0]);
  L.push([-HW - o, ZG0 + o, WX0, ZG0 + o, 0], [WX1, ZG0 + o, HW + o, ZG0 + o, 0]);
  L.push([-HW - o, ZG1 - o, WX0, ZG1 - o, 1], [WX1, ZG1 - o, HW + o, ZG1 - o, 1], [-HW - o, ZG1 - o, -HW - o, Z1 + o, 1], [HW + o, ZG1 - o, HW + o, Z1 + o, 1], [-HW - o, Z1 + o, HW + o, Z1 + o, 1]);
  return L;
}
/** the lower roof's lamps, in the order they switch on (from the walkway's mouth outward) → [x, z, order 0 … 1] */
export function lowerLamps() {
  const pts = [], edge = (ax, az, bx, bz, n) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; pts.push([ax + (bx - ax) * t, az + (bz - az) * t]); } };
  const o = 0.42;
  edge(WX0 - 0.25, ZG1 + o, -HW + o, ZG1 + o, 3); edge(WX1 + 0.25, ZG1 + o, HW - o, ZG1 + o, 3);
  edge(-HW + o, ZG1 + 1.2, -HW + o, Z1 - o, 4); edge(HW - o, ZG1 + 1.2, HW - o, Z1 - o, 4);
  edge(-HW + 1.2, Z1 - o, HW - 1.2, Z1 - o, 6);
  const far = p => Math.abs(p[0]) + (p[1] - ZG1) * 0.9;
  pts.sort((a, b) => far(a) - far(b));
  return pts.map((p, i) => [p[0], p[1], i / Math.max(1, pts.length - 1)]);
}
/** THE COVER (P4's boxes, the same footprints) — what stands on each: [kind, height] */
export const COVER = Object.freeze(['ac', 'tank', 'crates', 'vent', 'antenna', 'duct']);
const COVER_H = Object.freeze({ ac: 1.25, tank: 1.75, crates: 0.85, vent: 1.0, antenna: 1.05, duct: 0.95 });

function paintMap(row, night) {
  const W = MAP.pw, H = MAP.ph, d = new Uint8Array(W * H * 4), sx = MAP.w / W, sz = MAP.h / H;
  // (the sun's shadow on the floor by day: away from the sun, as long as the thing is tall ÷ the sun's height)
  const sd = row.sun.dir, sl = night ? 0 : 1 / Math.max(0.35, sd[1] / Math.hypot(sd[0], sd[2]) || 1), sdx = night ? 0 : -sd[0] / (Math.hypot(sd[0], sd[2]) || 1), sdz = night ? 0 : -sd[2] / (Math.hypot(sd[0], sd[2]) || 1);
  const px = wx(HELIPAD.x), pz = wz(HELIPAD.y), pr = HELIPAD.r / PT_PER_M, rails = railLines();
  for (let j = 0; j < H; j++) {
    const z = MAP.z0 + (j + 0.5) * sz;
    for (let i = 0; i < W; i++) {
      const x = MAP.x0 + (i + 0.5) * sx;
      // the roof's membrane: panels 2.5 m wide, each a little lighter / darker, a seam between; slow stains; a fine grain
      const pcx = Math.floor((x + 40) / 2.5), pcz = Math.floor((z + 40) / 2.5), fxp = (x + 40) / 2.5 - pcx, fzp = (z + 40) / 2.5 - pcz;
      let k = 0.94 + 0.12 * h2(pcx, pcz);
      const seam = Math.min(fxp, 1 - fxp, fzp, 1 - fzp) * 2.5;
      k *= 0.84 + 0.16 * sm(0.0, 0.05, seam);
      k *= 0.86 + 0.2 * vnoise(x * 0.55 + 7, z * 0.55 + 3) + 0.08 * vnoise(x * 2.3, z * 2.3);
      let r = k, g = k, b = k;
      // THE HELIPAD: a ring + the H in white paint on a slightly cooler disc
      const dp = Math.hypot(x - px, z - pz);
      if (dp < pr + 0.3) {
        const disc = 1 - sm(pr - 0.02, pr + 0.02, dp); r *= 1 - 0.1 * disc; g *= 1 - 0.04 * disc; b *= 1 + 0.05 * disc;
        const ring = 1 - sm(0.045, 0.07, Math.abs(dp - (pr - 0.14)));
        const hb = Math.min(sdBox(x, z, px - 0.36, pz, 0.075, 0.5), sdBox(x, z, px + 0.36, pz, 0.075, 0.5), sdBox(x, z, px, pz, 0.36, 0.075));
        const mark = Math.max(ring, 1 - sm(0.0, 0.025, hb));
        r += (1.75 - r) * mark; g += (1.8 - g) * mark; b += (1.85 - b) * mark;
      }
      // the beam points on the lower roof + beside the wreck: a painted target (teal)
      for (let q = 1; q < 2; q++) {
        const dq = Math.hypot(x - wx(BEAMS[q][0]), z - wz(BEAMS[q][1])), m = Math.max(1 - sm(0.03, 0.05, Math.abs(dq - 0.5)), 1 - sm(0.03, 0.05, Math.abs(dq - 0.24))) * 0.75;
        r += (0.5 - r) * m; g += (1.25 - g) * m; b += (1.3 - b) * m;
      }
      // a white safety line 0.32 m inside every edge of the two roofs (broken at the walkway's mouth)
      { const inC = z < ZG0, inL = z > ZG1;
        if (inC || inL) {
          const za = inC ? Z0 : ZG1, zb = inC ? ZG0 : Z1, e = Math.min(x + HW, HW - x, z - za, zb - z), atMouth = x > WX0 - 0.15 && x < WX1 + 0.15 && (inC ? zb - z < 0.6 : z - za < 0.6);
          const ln = atMouth ? 0 : (1 - sm(0.035, 0.055, Math.abs(e - 0.32))) * 0.6;
          r += (1.55 - r) * ln; g += (1.58 - g) * ln; b += (1.6 - b) * ln;
        } }
      // the cover's foot (a soft dark contact shade) + by day its sun shadow
      let sh = 0;
      for (let q = 0; q < BOXES.length; q++) {
        const Bq = BOXES[q], cx = wx(Bq[0] + Bq[2] / 2), cz = wz(Bq[1] + Bq[3] / 2), hx = Bq[2] / 2 / PT_PER_M, hz = Bq[3] / 2 / PT_PER_M, dd = sdBox(x, z, cx, cz, hx, hz);
        if (dd > 3.2) continue;
        sh = Math.max(sh, (1 - sm(0.0, 0.42, dd)) * 0.55);
        if (!night) { const hgt = COVER_H[COVER[q]] * sl; let best = 9; for (let s = 0; s <= 12; s++) { const o = hgt * s / 12, v = sdBox(x, z, cx + sdx * o, cz + sdz * o, hx * (1 - 0.1 * s / 12), hz * (1 - 0.1 * s / 12)); if (v < best) best = v; } sh = Math.max(sh, (1 - sm(-0.02, 0.16, best)) * row.shadow); }
      }
      // the railings' thin shadow by day, the ledge's contact shade always
      if (!night) for (let q = 0; q < rails.length; q++) { const R = rails[q], o = 0.9 * sl, v = sdSeg(x, z, R[0] + sdx * o, R[1] + sdz * o, R[2] + sdx * o, R[3] + sdz * o); if (v < 0.12) sh = Math.max(sh, (1 - sm(0.02, 0.1, v)) * row.shadow * 0.55); }
      const m = 1 - sh;
      r *= m; g *= m; b *= m * (1 + 0.12 * sh);
      const o = (j * W + i) * 4;
      d[o] = Math.max(0, Math.min(255, r * 127.5)); d[o + 1] = Math.max(0, Math.min(255, g * 127.5)); d[o + 2] = Math.max(0, Math.min(255, b * 127.5)); d[o + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
/** THE LIGHT POOLS: R = the central roof's railings · G = the helipad (the ring + the H + its pool) · B = the lower roof (its railings + its lamps + its beam point) · A = the wreck's fire + its beam point */
function glowMap() {
  const W = MAP.gw, H = MAP.gh, d = new Uint8Array(W * H * 4), sx = MAP.w / W, sz = MAP.h / H, rails = railLines(), lamps = lowerLamps();
  const px = wx(HELIPAD.x), pz = wz(HELIPAD.y), pr = HELIPAD.r / PT_PER_M, fx = wx(WRECK[0] + WRECK[2] / 2), fz = wz(WRECK[1] + WRECK[3] / 2);
  for (let j = 0; j < H; j++) {
    const z = MAP.z0 + (j + 0.5) * sz;
    for (let i = 0; i < W; i++) {
      const x = MAP.x0 + (i + 0.5) * sx;
      let r = 0, b = 0;
      for (let q = 0; q < rails.length; q++) { const R = rails[q], v = sdSeg(x, z, R[0], R[1], R[2], R[3]), p = Math.exp(-v * v * 1.1) * 0.85 + Math.exp(-v * v * 14) * 0.5; if (R[4] === 1) b = Math.max(b, p); else r = Math.max(r, p); }
      for (let q = 0; q < lamps.length; q++) { const v = Math.hypot(x - lamps[q][0], z - lamps[q][1]); b = Math.max(b, Math.exp(-v * v * 2.2)); }
      { const v = Math.hypot(x - wx(BEAMS[1][0]), z - wz(BEAMS[1][1])); b = Math.max(b, (1 - sm(0.04, 0.09, Math.abs(v - 0.5))) * 0.9, Math.exp(-v * v * 1.6) * 0.5); }
      const dp = Math.hypot(x - px, z - pz);
      const hb = Math.min(sdBox(x, z, px - 0.36, pz, 0.075, 0.5), sdBox(x, z, px + 0.36, pz, 0.075, 0.5), sdBox(x, z, px, pz, 0.36, 0.075));
      const g = Math.max(1 - sm(0.04, 0.1, Math.abs(dp - (pr - 0.14))), 1 - sm(0.0, 0.06, hb), Math.exp(-dp * dp * 0.55) * 0.55);
      const df = Math.hypot((x - fx) * 0.85, z - fz), dq = Math.hypot(x - wx(BEAMS[2][0]), z - wz(BEAMS[2][1]));
      const a = Math.max(Math.exp(-df * df * 0.5), (1 - sm(0.04, 0.09, Math.abs(dq - 0.5))) * 0.8);
      const o = (j * W + i) * 4;
      d[o] = Math.min(255, r * 255); d[o + 1] = Math.min(255, g * 255); d[o + 2] = Math.min(255, b * 255); d[o + 3] = Math.min(255, a * 255);
    }
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
}

// ---------------------------------------------------------------- the props (ONE merged mesh) + everything that glows (ONE merged mesh, on the bloom's layer too)
const C = Object.freeze({
  curb: [0.2, 0.21, 0.24], fascia: [0.13, 0.14, 0.17], body: [0.07, 0.075, 0.1], metal: [0.5, 0.53, 0.57], dark: [0.09, 0.1, 0.12],
  ac: [0.84, 0.86, 0.84], acTrim: [0.1, 0.5, 0.56], fan: [0.12, 0.13, 0.15], tank: [0.16, 0.42, 0.5], tankCap: [0.72, 0.78, 0.8], leg: [0.3, 0.32, 0.35],
  crate: [0.26, 0.36, 0.58], crate2: [0.34, 0.44, 0.66], strap: [0.9, 0.92, 0.95], vent: [0.74, 0.77, 0.8], ventIn: [0.05, 0.05, 0.06],
  cab: [0.14, 0.34, 0.4], mast: [0.78, 0.8, 0.84], duct: [0.8, 0.82, 0.8], grate: [0.34, 0.37, 0.42], wreck: [0.16, 0.18, 0.2],
});
/** group numbers of the glow mesh (its uniform array) */
export const G = Object.freeze({ rails: 0, railsLower: 1, pad: 2, lamps: 3, beam0: 4, beam1: 5, beam2: 6, led: 7, gate: 8, corner: 9, fire: 10 });

function buildProps(row) {
  const B = builder(), o = 0.12;
  // the two slabs' ledges (a low curb the railings stand on) + their fascias (the central roof's body shows in the gap; the lower roof is a thin slab: the streets show under it)
  const curb = (x0, z0, x1, z1) => B.box((x0 + x1) / 2, floorY((z0 + z1) / 2) - 0.02, (z0 + z1) / 2, Math.abs(x1 - x0), 0.16, Math.abs(z1 - z0), C.curb, { ao: 0.8 });
  curb(-HW - 0.45, Z0 - 0.45, HW + 0.45, Z0 - 0.02); curb(-HW - 0.45, Z0 - 0.02, -HW - 0.02, ZG0 + 0.3); curb(HW + 0.02, Z0 - 0.02, HW + 0.45, ZG0 + 0.3);
  curb(-HW - 0.02, ZG0 + 0.02, WX0, ZG0 + 0.3); curb(WX1, ZG0 + 0.02, HW + 0.02, ZG0 + 0.3);
  curb(-HW - 0.45, ZG1 - 0.3, WX0, ZG1 - 0.02); curb(WX1, ZG1 - 0.3, HW + 0.45, ZG1 - 0.02); curb(-HW - 0.45, ZG1 - 0.02, -HW - 0.02, Z1 + 0.45); curb(HW + 0.02, ZG1 - 0.02, HW + 0.45, Z1 + 0.45); curb(-HW - 0.02, Z1 + 0.02, HW + 0.02, Z1 + 0.45);
  B.box(0, -6, (Z0 - 0.45 + ZG0 + 0.3) / 2, 2 * HW + 0.9, 5.98, ZG0 + 0.3 - (Z0 - 0.45), C.body, { ao: 0.45, top: 1 });           // the central roof's body (the gap's far wall)
  B.box(0, LOWER_Y - 1.3, (ZG1 - 0.3 + Z1 + 0.45) / 2, 2 * HW + 0.9, 1.28, Z1 + 0.45 - (ZG1 - 0.3), C.fascia, { ao: 0.6, top: 1 });   // the lower roof: a slab
  // the railings: a post every ~1.3 m, a top bar + a mid bar (metal: the night's glow is the other mesh, over the top bar)
  for (const R of railLines()) {
    if (R[4] === 2) continue;
    const L = Math.hypot(R[2] - R[0], R[3] - R[1]), n = Math.max(1, Math.round(L / 1.3)), y = floorY((R[1] + R[3]) / 2) + 0.14;
    for (let i = 0; i <= n; i++) { const t = i / n, x = R[0] + (R[2] - R[0]) * t, z = R[1] + (R[3] - R[1]) * t; B.tube(x, y, z, x, y + 0.92, z, 0.035, row.rail); }
    B.tube(R[0], y + 0.92, R[1], R[2], y + 0.92, R[3], 0.03, row.rail); B.tube(R[0], y + 0.5, R[1], R[2], y + 0.5, R[3], 0.02, row.rail, { k: 0.8 });
  }
  // THE COVER — each on a plinth of its EXACT footprint (what stops a body is what you see)
  BOXES.forEach((Bq, q) => {
    const cx = wx(Bq[0] + Bq[2] / 2), cz = wz(Bq[1] + Bq[3] / 2), w = Bq[2] / PT_PER_M, d = Bq[3] / PT_PER_M, y = floorY(cz), kind = COVER[q];
    if (kind === 'ac' || kind === 'duct') {
      const h = COVER_H[kind];
      B.box(cx, y, cz, w, 0.16, d, C.dark, { ao: 0.9 }); B.box(cx, y + 0.16, cz, w - 0.06, h - 0.16, d - 0.06, kind === 'ac' ? C.ac : C.duct, { topCol: C.ac, top: 1.0 });
      B.box(cx, y + 0.34, cz + d / 2 - 0.035, w - 0.2, 0.42, 0.03, C.fan, { ao: 1 });                         // the grille on its near face
      B.box(cx, y + h - 0.22, cz + d / 2 - 0.03, w - 0.06, 0.09, 0.03, C.acTrim, { ao: 1 });                 // a teal stripe
      const fans = kind === 'ac' ? [[0, 0]] : [[-w / 4, 0], [w / 4, 0]], fr = kind === 'ac' ? Math.min(w, d) * 0.36 : Math.min(w / 2, d) * 0.38;
      for (const [fx, fz] of fans) { B.cyl(cx + fx, y + h, cz + fz, fr, 0.07, C.metal, 12, { topCol: C.fan, top: 1 }); B.cyl(cx + fx, y + h + 0.07, cz + fz, fr * 0.26, 0.04, C.metal, 8); }
    } else if (kind === 'tank') {
      B.box(cx, y, cz, w, 0.2, d, C.dark, { ao: 0.9, top: 1.5 });
      for (const [lx, lz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.tube(cx + lx * w * 0.36, y + 0.2, cz + lz * d * 0.36, cx + lx * w * 0.3, y + 0.62, cz + lz * d * 0.3, 0.045, C.leg);
      B.cyl(cx, y + 0.6, cz, w * 0.46, 0.9, C.tank, 14, { topCol: C.tank }); B.cyl(cx, y + 1.5, cz, w * 0.46, 0.25, C.tankCap, 14, { r1: 0.1, top: 1 });
      B.cyl(cx, y + 0.98, cz, w * 0.475, 0.07, C.tankCap, 14, { ao: 1 });
    } else if (kind === 'crates') {
      const n = 3, cw = (w - 0.04) / n;
      for (let i = 0; i < n; i++) { const x = cx - w / 2 + 0.02 + cw * (i + 0.5), h = i === 1 ? 0.85 : 0.7, col = i === 1 ? C.crate2 : C.crate;
        B.box(x, y, cz, cw - 0.02, h, d - 0.02, col); B.box(x, y + h * 0.5, cz, cw + 0.004, 0.07, d + 0.004, C.strap, { ao: 1 }); B.box(x, y, cz, cw + 0.004, 0.07, d + 0.004, C.dark, { ao: 1 }); }
    } else if (kind === 'vent') {
      B.box(cx, y, cz, w, 0.3, d, C.curb, { ao: 0.85, top: 1.3 }); B.cyl(cx, y + 0.3, cz, w * 0.36, 0.42, C.vent, 12, { topCol: C.ventIn, top: 1 });
      B.cyl(cx, y + 0.78, cz, w * 0.47, 0.2, C.vent, 12, { r1: 0.12, top: 1 }); B.tube(cx, y + 0.7, cz, cx, y + 0.8, cz, 0.05, C.metal);
    } else if (kind === 'antenna') {
      B.box(cx, y, cz, w, 0.14, d, C.dark, { ao: 0.9 }); B.box(cx, y + 0.14, cz, w - 0.08, COVER_H.antenna - 0.14, d - 0.08, C.cab, { top: 1.2 });
      B.box(cx, y + 0.5, cz + d / 2 - 0.045, w - 0.3, 0.3, 0.03, C.fan, { ao: 1 });
      // the mast: three legs to a point, rungs, a dish
      const my = y + COVER_H.antenna, top = my + 3.0;
      for (const a of [0.5, 2.6, 4.7]) B.tube(cx + Math.cos(a) * 0.22, my, cz + Math.sin(a) * 0.22, cx, top, cz, 0.028, C.mast);
      for (let k2 = 1; k2 < 5; k2++) { const f = k2 / 5, r = 0.22 * (1 - f), yy = my + 3.0 * f; for (const [a, b] of [[0.5, 2.6], [2.6, 4.7], [4.7, 0.5]]) B.tube(cx + Math.cos(a) * r, yy, cz + Math.sin(a) * r, cx + Math.cos(b) * r, yy, cz + Math.sin(b) * r, 0.016, C.mast, { k: 0.85 }); }
      B.tube(cx, top, cz, cx, top + 0.7, cz, 0.02, C.mast); B.cyl(cx + 0.2, my + 1.5, cz + 0.12, 0.26, 0.07, C.tankCap, 10, { r1: 0.1, top: 0.7 });
    }
  });
  // THE GATE's two posts at the walkway's mouth (its bar is the walkway's own mesh: it lifts with it)
  for (const x of [WX0, WX1]) B.box(x, 0.12, ZG0 + o, 0.12, 1.0, 0.12, C.dark, { top: 1.6 });
  return B.geo();
}
function buildGlow(row, night) {
  const B = builder(2), rc = row.rail, white = [1, 1, 1], pad = [0.82, 1, 0.98], green = [0.3, 1, 0.5], cyan = [0.25, 0.95, 1];
  for (const R of railLines()) {
    const y = floorY((R[1] + R[3]) / 2) + 0.14 + 0.92, g = R[4] === 1 ? G.railsLower : R[4] === 2 ? G.corner : G.rails;
    B.tube(R[0], y, R[1], R[2], y, R[3], 0.045, rc, { g });
  }
  // THE HELIPAD's ring of lamps (12) — small boxes that light up for the overlord
  { const px = wx(HELIPAD.x), pz = wz(HELIPAD.y), pr = HELIPAD.r / PT_PER_M;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; B.box(px + Math.cos(a) * (pr + 0.12), 0.0, pz + Math.sin(a) * (pr + 0.12), 0.11, 0.07, 0.11, pad, { g: G.pad, e: i / 12, ao: 1, top: 1 }); } }
  // the lower roof's lamps (they switch on one after the other from the walkway's mouth: `e` = the order)
  for (const [x, z, e] of lowerLamps()) B.box(x, LOWER_Y, z, 0.085, 0.06, 0.085, night ? cyan : white, { g: G.lamps, e, ao: 1, top: 1 });
  // THE BEAMS (where the aliens arrive): two crossed standing quads a beam point, fading upward
  BEAMS.forEach((Bq, q) => { const x = wx(Bq[0]), z = wz(Bq[1]), y = floorY(z), w = q === 0 ? 0.7 : 0.5, h = q === 0 ? 18 : 12;
    B.wall(x - w, z, x + w, z, y, y + h, green, { g: G.beam0 + q, fade: 0.5 }); B.wall(x - w * 0.4, z + 0.01, x + w * 0.4, z + 0.01, y, y + h, green, { g: G.beam0 + q, fade: 0.5 }); });
  // the cover's small lights: the antenna's beacon (white — red is danger only), an AC's status light, the tank's
  BOXES.forEach((Bq, q) => { const cx = wx(Bq[0] + Bq[2] / 2), cz = wz(Bq[1] + Bq[3] / 2), y = floorY(cz), kind = COVER[q];
    if (kind === 'antenna') B.box(cx, y + COVER_H.antenna + 3.68, cz, 0.1, 0.1, 0.1, white, { g: G.led, e: 0.1, ao: 1, top: 1 });
    else if (kind === 'ac' || kind === 'duct') B.box(cx - Bq[2] / 2 / PT_PER_M + 0.12, y + COVER_H[kind] - 0.36, cz + Bq[3] / 2 / PT_PER_M - 0.02, 0.07, 0.05, 0.03, cyan, { g: G.led, e: 0.5 + q * 0.07, ao: 1, top: 1 }); });
  // THE GATE's lamps (cyan once the walkway is down)
  for (const x of [WX0, WX1]) B.box(x, 1.12, ZG0 + 0.12, 0.1, 0.1, 0.1, cyan, { g: G.gate, ao: 1, top: 1 });
  return B.geo();
}
/** the wreck's corner railings (their own little mesh: gone once the ship has landed) */
function buildCorner(row) {
  const B = builder();
  for (const R of railLines()) {
    if (R[4] !== 2) continue;
    const L = Math.hypot(R[2] - R[0], R[3] - R[1]), n = Math.max(1, Math.round(L / 1.3)), y = 0.14;
    for (let i = 0; i <= n; i++) { const t = i / n, x = R[0] + (R[2] - R[0]) * t, z = R[1] + (R[3] - R[1]) * t; B.tube(x, y, z, x, y + 0.92, z, 0.035, row.rail); }
    B.tube(R[0], y + 0.92, R[1], R[2], y + 0.92, R[3], 0.03, row.rail); B.tube(R[0], y + 0.5, R[1], R[2], y + 0.5, R[3], 0.02, row.rail, { k: 0.8 });
  }
  return B.geo();
}
/** THE WALKWAY (a drawbridge hinged on the lower roof's edge: up until wave 4) — built lying DOWN from its hinge toward −z; its bar across the central side */
function buildWalkway() {
  const B = builder(), w = WX1 - WX0, len = Math.hypot(ZG1 - ZG0, LOWER_Y) + 0.12;
  B.box(0, -0.07, -len / 2, w, 0.07, len, C.grate, { ao: 0.9, top: 1 });
  for (let i = 0; i < 6; i++) B.box(0, 0, -len * (i + 0.5) / 6, w - 0.1, 0.012, 0.035, C.metal, { ao: 1, top: 1.2 });
  for (const s of [-1, 1]) { B.box(s * (w / 2 - 0.04), 0, -len / 2, 0.06, 0.1, len, C.metal, { top: 1.3 }); for (const t of [0.15, 0.5, 0.85]) B.tube(s * (w / 2 - 0.04), 0.05, -len * t, s * (w / 2 - 0.04), 0.8, -len * t, 0.025, C.metal); B.tube(s * (w / 2 - 0.04), 0.8, -len * 0.1, s * (w / 2 - 0.04), 0.8, -len * 0.9, 0.025, C.metal); }
  return B.geo();
}
/** the wreck's own debris (always there once it has landed: the cover you bump into is what you see — the scout's model lies on it) */
function buildWreck() {
  const B = builder(), x0 = wx(WRECK[0]), x1 = wx(WRECK[0] + WRECK[2]), z0 = wz(WRECK[1]), z1 = wz(WRECK[1] + WRECK[3]), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  B.box(cx, 0, cz, x1 - x0, 0.34, z1 - z0, C.wreck, { ao: 0.5, top: 0.9 });
  B.box(cx - 0.5, 0.34, cz + 0.2, 1.1, 0.5, 1.0, C.wreck, { ao: 0.7 }); B.box(cx + 0.55, 0.34, cz - 0.3, 0.8, 0.85, 1.2, C.dark, { ao: 0.7, top: 1.6 });
  B.box(cx + 0.1, 0.34, cz + 0.75, 1.6, 0.3, 0.4, C.metal, { ao: 0.6 }); B.tube(cx - 0.9, 0.3, cz - 0.6, cx - 0.3, 1.5, cz - 0.9, 0.06, C.metal); B.tube(cx + 0.2, 0.3, cz + 0.9, cx + 0.9, 1.2, cz + 0.5, 0.05, C.metal);
  return B.geo();
}

// ---------------------------------------------------------------- THE STREETS BELOW (in code): blocks, the ground, the traffic
/** the blocks: a fixed seeded layout (every phone the same city) → [cx, cz, w, d, top y, seed] */
function cityBlocks() {
  const out = [];
  for (let i = -5; i <= 5; i++) for (let j = -7; j <= 3; j++) {
    const cx = GRID_X + 30 + CELL * (i - 1), cz = GRID_Z + 30 + CELL * (j - 1), r = h2(i * 7 + 3, j * 13 + 5), r2 = h2(i * 31 + 11, j * 17 + 2);
    // (tall near the horizon, lower close under the roof: the avenue stays in view)
    const far = Math.max(0, Math.min(1, (-cz - 150) / 260)), near = Math.abs(cx) < 30 && cz > -160 ? 0.55 : 1, h = (30 + r * 46 + far * 90 * r2 + (r2 > 0.86 && far > 0.2 ? 50 : 0)) * near;
    const inset = 2 + r2 * 5;
    out.push([cx, cz, CELL - ROAD - inset, CELL - ROAD - inset * (0.5 + r), STREET_Y + h, r]);
    if (r > 0.45 && near === 1) out.push([cx + (r2 - 0.5) * 8, cz + (r - 0.5) * 6, (CELL - ROAD) * 0.42, (CELL - ROAD) * 0.4, STREET_Y + h + 10 + r2 * 26, r2]);   // a tower on its roof
  }
  return out;
}
const CITY_F = `${hashGLSL}
uniform vec3 uSunD; uniform vec3 uSunC; uniform vec3 uHemiS; uniform vec3 uHemiG; uniform float uHemiK;
uniform vec3 uWall; uniform float uWin; uniform float uCityDark; uniform vec3 uHaze; uniform float uNight;
varying vec3 vW; varying vec3 vN; varying float vSeed; varying float vDist;
void main() {
  vec3 n = normalize(vN);
  vec3 l = mix(uHemiG, uHemiS, n.y * 0.5 + 0.5) * uHemiK + uSunC * max(dot(n, uSunD), 0.0);
  vec3 tone = mix(mix(vec3(1.0, 0.92, 0.8), vec3(0.8, 0.9, 1.05), step(0.4, fract(vSeed * 5.3))), vec3(1.05, 0.72, 0.6), step(0.78, fract(vSeed * 9.7)));
  vec3 wall = uWall * (0.7 + 0.6 * vSeed) * mix(vec3(1.0), tone, 0.75);
  vec3 col;
  if (n.y > 0.5) {
    // a roof: its own tone, a darker rim, a few plant boxes
    vec2 q = vW.xz * 0.5; float box = step(0.82, loHash(floor(q))) * step(0.2, fract(q.x)) * step(0.2, fract(q.y));
    col = wall * (0.8 + 0.5 * box) * l;
  } else {
    vec2 q = (abs(n.x) > 0.5 ? vW.zy : vW.xy) / vec2(2.6, 3.4);
    vec2 cell = floor(q), f = fract(q);
    float win = step(0.2, f.x) * step(f.x, 0.8) * step(0.26, f.y) * step(f.y, 0.78);
    float h = loHash(cell + vSeed * 91.0);
    float lit = step(0.56, h);
    float aa = clamp(fwidth(q.y) * 1.6, 0.0, 1.0);
    win = mix(win, 0.31, aa); lit = mix(lit, 0.44, aa);
    vec3 wc = mix(vec3(1.0, 0.74, 0.44), vec3(0.3, 0.86, 1.0), step(0.8, fract(h * 7.31)));
    wc = mix(wc, vec3(1.0, 0.3, 0.85), step(0.93, fract(h * 13.7)));
    vec3 glass = vec3(0.05, 0.08, 0.12) * (0.5 + 1.4 * h) * (0.4 + 0.6 * l) * (1.0 - uNight * 0.85);
    col = wall * l * (1.0 - win) + win * (glass + lit * wc * uWin * (1.0 - uCityDark) * 1.25);
  }
  col = mix(col, uHaze, smoothstep(330.0, 860.0, vDist) * 0.92);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
const CITY_V = `attribute float aSeed; varying vec3 vW; varying vec3 vN; varying float vSeed; varying float vDist;
void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; vSeed = aSeed; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`;
const STREET_F = `${hashGLSL}
uniform vec3 uHemiS; uniform float uHemiK; uniform vec3 uSunC; uniform vec3 uHaze; uniform float uLamp; uniform float uCityDark; uniform float uNight; uniform vec2 uGrid;
varying vec3 vW; varying float vDist;
void main() {
  vec2 p = vW.xz - uGrid; vec2 c = mod(p, ${CELL}.0);
  float rx = step(c.x, ${ROAD}.0), rz = step(c.y, ${ROAD}.0), road = max(rx, rz);
  float day = 1.0 - uNight;
  vec3 l = uHemiS * uHemiK + uSunC * 0.8;
  vec3 ground = mix(vec3(0.07, 0.075, 0.09), vec3(0.3, 0.31, 0.33), day) * 0.8;
  vec3 asph = mix(vec3(0.035, 0.04, 0.055), vec3(0.2, 0.21, 0.23), day);
  // a walkway either side of every street, the lane dashes down its middle
  float side = max(rx * (step(c.x, 1.6) + step(${(ROAD - 1.6).toFixed(1)}, c.x)), rz * (step(c.y, 1.6) + step(${(ROAD - 1.6).toFixed(1)}, c.y)));
  side *= 1.0 - rx * rz;
  float dashX = rx * (1.0 - rz) * step(abs(c.x - ${ROAD / 2}.0), 0.22) * step(fract(p.y / 7.0), 0.5);
  float dashZ = rz * (1.0 - rx) * step(abs(c.y - ${ROAD / 2}.0), 0.22) * step(fract(p.x / 7.0), 0.5);
  vec3 col = mix(ground, asph, road);
  col = mix(col, mix(vec3(0.1, 0.11, 0.13), vec3(0.42, 0.43, 0.45), day), min(side, 1.0));
  col = mix(col, vec3(0.75), (dashX + dashZ) * (0.35 + 0.65 * day));
  col *= l * (0.4 + 0.6 * day) + uNight * 0.6;
  // the street lamps (night): a pool every 23 m along both kerbs
  vec2 m1 = vec2(mod(p.x, 23.0) - 11.5, c.y - 1.2), m2 = vec2(mod(p.x, 23.0) - 11.5, c.y - ${(ROAD - 1.2).toFixed(1)});
  vec2 m3 = vec2(c.x - 1.2, mod(p.y, 23.0) - 11.5), m4 = vec2(c.x - ${(ROAD - 1.2).toFixed(1)}, mod(p.y, 23.0) - 11.5);
  float lamp = rz * (exp(-dot(m1, m1) * 0.05) + exp(-dot(m2, m2) * 0.05)) + rx * (exp(-dot(m3, m3) * 0.05) + exp(-dot(m4, m4) * 0.05));
  float core = rz * (exp(-dot(m1, m1) * 1.2) + exp(-dot(m2, m2) * 1.2)) + rx * (exp(-dot(m3, m3) * 1.2) + exp(-dot(m4, m4) * 1.2));
  col += (vec3(0.5, 0.78, 1.0) * lamp * 0.34 + vec3(1.0) * core * 0.9) * uLamp * (1.0 - uCityDark);
  col = mix(col, uHaze, smoothstep(330.0, 860.0, vDist) * 0.92);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
const STREET_V = 'varying vec3 vW; varying float vDist; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }';
/** THE TRAFFIC: every car's place is worked out in the VERTEX shader from the clock (nothing on the CPU a frame) */
const CAR_V = `uniform float uTime; attribute vec4 aL; attribute vec4 aC; varying vec2 vUv; varying vec3 vC; varying float vDist;
void main() {
  float s = mod(aL.w + uTime * aC.w, 460.0);
  vec2 along = aL.x < 0.5 ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec2 o = aL.x < 0.5 ? vec2(-230.0 + s, aL.y) : vec2(aL.y, -420.0 + s);
  if (aL.z < 0.0) o = aL.x < 0.5 ? vec2(230.0 - s, aL.y) : vec2(aL.y, 40.0 - s);
  vec2 f = along * aL.z, r = vec2(-f.y, f.x);
  vec2 q = o + f * position.x * 4.6 + r * position.z * 2.0;
  vUv = vec2(position.x, position.z) * 0.5 + 0.5; vC = aC.rgb;
  vec4 mv = viewMatrix * vec4(q.x, ${STREET_Y + 0.6}, q.y, 1.0); vDist = -mv.z; gl_Position = projectionMatrix * mv;
}`;
const CAR_F = `uniform float uNight; uniform vec3 uHaze; uniform vec3 uSunC; varying vec2 vUv; varying vec3 vC; varying float vDist;
void main() {
  vec2 b = abs(vUv - 0.5); float body = step(b.x, 0.34) * step(b.y, 0.3);
  float cab = step(abs(vUv.x - 0.46), 0.13) * step(b.y, 0.24);
  vec3 col = (vC * (1.0 - 0.55 * cab)) * (0.2 + 1.1 * (1.0 - uNight)) * (0.5 + uSunC * 0.5) * body;
  vec2 h1 = vUv - vec2(0.86, 0.3), h2 = vUv - vec2(0.86, 0.7), t1 = vUv - vec2(0.14, 0.3), t2 = vUv - vec2(0.14, 0.7);
  float head = exp(-dot(h1, h1) * 220.0) + exp(-dot(h2, h2) * 220.0) + 0.5 * exp(-dot(vUv - vec2(1.0, 0.5), vUv - vec2(1.0, 0.5)) * 14.0);
  float tail = exp(-dot(t1, t1) * 260.0) + exp(-dot(t2, t2) * 260.0);
  vec3 lights = (vec3(1.0, 0.97, 0.86) * head * 1.6 + vec3(1.0, 0.1, 0.12) * tail * 1.3) * (0.25 + 0.75 * uNight);
  float fog = 1.0 - smoothstep(330.0, 860.0, vDist) * 0.92;
  gl_FragColor = vec4((col + lights) * fog + uHaze * body * (1.0 - fog), body);
  #include <colorspace_fragment>
}`;

// ---------------------------------------------------------------- THE SKY: the approved skyline as a far backdrop band (it rides on the camera), graded by the variant
const SKY_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const SKY_F = `uniform sampler2D tSky; uniform vec4 uUV; uniform vec3 uMul; uniform vec3 uAdd; uniform float uSat; uniform vec3 uHaze; uniform float uDarkSky; uniform float uNight; uniform vec3 uOrb;
varying vec2 vUv;
void main() {
  vec2 uv = vec2(uUV.x + vUv.x * uUV.z, uUV.y + (1.0 - vUv.y) * uUV.w);
  vec3 c = texture2D(tSky, uv).rgb;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = max(mix(vec3(l), c, uSat) * uMul + uAdd, 0.0);
  // THE BLACKOUT: by night the city's lights are CUT (the skyline a dark shape under the moon); by day the mothership covers the sun (a dusk)
  float orb = 1.0 - smoothstep(uOrb.z, uOrb.z * 1.6, distance(uv * vec2(3.0, 1.0), uOrb.xy * vec2(3.0, 1.0)));
  vec3 cut = mix(min(c, vec3(0.02, 0.024, 0.045)) + c * 0.05, c, orb * uNight);
  vec3 dusk = c * vec3(0.42, 0.46, 0.6);
  c = mix(c, mix(dusk, cut, uNight), uDarkSky);
  gl_FragColor = vec4(c, smoothstep(0.0, 0.16, vUv.y));
  #include <colorspace_fragment>
}`;
/** what the shipped skyline pictures hold (the packer's crop): where the moon / the sun sits (u, v from the top, its radius in v) + the picture's middle on a phone */
export const SKY_ART = Object.freeze({
  night: Object.freeze({ cx: 0.42, orb: Object.freeze([0.502, 0.106, 0.085]) }),
  day: Object.freeze({ cx: 0.39, orb: Object.freeze([0.202, 0.112, 0.1]) }),
});

// ---------------------------------------------------------------- THE WORLD
/**
 * createWorld({ night, row, detail, sky }) — `row` = look.js#skyRow(seed) · `detail` = the roof's concrete (a tiling texture) · `sky` =
 * that look's skyline (null until it has loaded: `setSky`) →
 *   root (layer 0 + the glow on layer 1) · bg (the streets: LAYER_BG) · skyMesh (add it to the CAMERA) · U (the shared uniforms)
 *   light { hemi, sun, fill } — what the characters' real lights should be this frame (the blackout dims them)
 *   place(cam, tanV, aspect, ndcY, band) — the sky band: from that screen line up, past the top (P7: `band` = a fixed half height for a camera that moves)
 *   torch(i, x, z, dx, dz, on) · beam(q, k) · frame(S, now, dt, snap) · shake { x, y } · ships(mothership, scout) · emitter(burst)
 */
export function createWorld({ night, row, detail, sky = null }) {
  const art = SKY_ART[night ? 'night' : 'day'], v3 = a => new THREE.Vector3(a[0], a[1], a[2]);
  const torchP = [new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 1)];
  const sunD = v3(row.sun.dir).normalize();
  const U = {
    uSunD: { value: sunD }, uSunC: { value: v3(row.sun.c).multiplyScalar(row.sun.k * (night ? 0.5 : 0.36)) }, uHemiS: { value: v3(row.hemi.sky) }, uHemiG: { value: v3(row.hemi.ground) }, uHemiK: { value: row.hemi.k * (night ? 0.52 : 0.4) },
    uDark: { value: 0 }, uDarkC: { value: night ? new THREE.Vector3(0.02, 0.026, 0.05) : new THREE.Vector3(0.17, 0.2, 0.3) }, uTorch: { value: torchP }, uTorchK: { value: new Float32Array(4) }, uTorchC: { value: new THREE.Vector3(1.25, 1.2, 1.05) },
    uLower: { value: 0 }, uLowerDim: { value: night ? 0.2 : 0.5 }, uGapZ: { value: (ZG0 + ZG1) / 2 },
    uHaze: { value: v3(row.haze) }, uNight: { value: night ? 1 : 0 }, uTime: { value: 0 },
    uCityDark: { value: 0 }, uWall: { value: v3(row.city.wall) }, uWin: { value: row.city.win }, uLamp: { value: row.city.lamp }, uGrid: { value: new THREE.Vector2(GRID_X, GRID_Z) },
  };
  const root = new THREE.Group(), bg = new THREE.Group();

  // ---- the floor (the two roofs: one mesh)
  const FU = {
    tDetail: { value: detail }, tPaint: { value: paintMap(row, night) }, tGlow: { value: glowMap() },
    uTint: { value: v3(row.floor) }, uTintLower: { value: v3(row.lower) }, uMapBox: { value: new THREE.Vector4(MAP.x0, MAP.z0, 1 / MAP.w, 1 / MAP.h) },
    uRailC: { value: v3(row.rail) }, uPadC: { value: new THREE.Vector3(0.8, 1, 0.98) }, uFireC: { value: new THREE.Vector3(0.25, 1, 0.5) },
    uRailK: { value: 0 }, uPadK: { value: 0 }, uLowerGlowK: { value: 0 }, uFireK: { value: 0 }, uFlash: { value: 0 },
  };
  const floorMat = new THREE.ShaderMaterial({
    uniforms: { ...U, ...FU }, vertexShader: WORLD_V,
    fragmentShader: `${LIGHT_GLSL}
uniform sampler2D tDetail; uniform sampler2D tPaint; uniform sampler2D tGlow; uniform vec3 uTint; uniform vec3 uTintLower; uniform vec4 uMapBox;
uniform vec3 uRailC; uniform vec3 uPadC; uniform vec3 uFireC; uniform float uRailK; uniform float uPadK; uniform float uLowerGlowK; uniform float uFireK; uniform float uFlash;
varying vec3 vW;
void main() {
  vec2 uvm = (vW.xz - uMapBox.xy) * uMapBox.zw;
  float d1 = dot(texture2D(tDetail, vW.xz * 0.43).rgb, vec3(0.3, 0.5, 0.2)), d2 = dot(texture2D(tDetail, vW.zx * 0.093 + 0.37).rgb, vec3(0.3, 0.5, 0.2));
  float det = mix(1.0, clamp((d1 * 0.7 + d2 * 0.5) / 0.19, 0.45, 1.7), 0.42);
  vec3 alb = mix(uTint, uTintLower, step(uGapZ, vW.z)) * det * texture2D(tPaint, uvm).rgb * 2.0;
  vec3 col = loShade(alb, vec3(0.0, 1.0, 0.0), vW);
  vec4 g = texture2D(tGlow, uvm);
  vec3 glow = uRailC * (g.r * uRailK + g.b * uLowerGlowK) + uPadC * (g.g * uPadK) + uFireC * (g.a * uFireK);
  col += glow * (0.22 + alb * 1.5) + vec3(0.7, 1.0, 0.8) * uFlash * (0.3 + alb);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`,
  });
  { const g = new THREE.BufferGeometry(), e = 0.02;
    const q = (x0, z0, x1, z1, y) => [x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...q(-HW - e, Z0 - e, HW + e, ZG0 + e, 0), ...q(-HW - e, ZG1 - e, HW + e, Z1 + e, LOWER_Y)]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, floorMat); m.frustumCulled = false; root.add(m); }

  // ---- the props · the wreck's corner railings · the walkway · the wreck's debris (one material: flat-shaded from the picture's own slopes)
  const propMat = new THREE.ShaderMaterial({
    uniforms: U, vertexShader: 'attribute vec3 color; varying vec3 vW; varying vec3 vC; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vC = color; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${LIGHT_GLSL}
varying vec3 vW; varying vec3 vC;
void main() { vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); gl_FragColor = vec4(loShade(vC, n, vW), 1.0);
  #include <colorspace_fragment>
}`, side: THREE.DoubleSide,
  });
  const props = new THREE.Mesh(buildProps(row), propMat); props.frustumCulled = false; root.add(props);
  const corner = new THREE.Mesh(buildCorner(row), propMat); corner.frustumCulled = false; root.add(corner);
  const walkway = new THREE.Mesh(buildWalkway(), propMat); walkway.frustumCulled = false; walkway.position.set((WX0 + WX1) / 2, LOWER_Y + 0.02, ZG1 + 0.04); root.add(walkway);
  const wreck = new THREE.Mesh(buildWreck(), propMat); wreck.frustumCulled = false; wreck.visible = false; root.add(wreck);
  const walkDown = Math.atan2(-LOWER_Y, ZG1 - ZG0);   // (down: it slopes up to the central roof)

  // ---- everything that glows (additive: black adds nothing — by day the tubes are plain metal)
  const GK = new Float32Array(12);
  const glowU = { uG: { value: GK }, uLamps: { value: 0 }, uTime: U.uTime };
  const glowMat = new THREE.ShaderMaterial({
    uniforms: glowU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `uniform float uG[12]; uniform float uLamps; uniform float uTime; attribute vec3 color; attribute vec2 aG; varying vec3 vC;
void main() { int g = int(aG.x + 0.5); float k = uG[g];
  if (g == ${G.lamps}) k *= step(aG.y, uLamps - 0.001);
  if (g == ${G.led}) k *= 0.35 + 0.65 * step(0.6, fract(uTime * 0.7 + aG.y * 3.0));
  if (g == ${G.pad}) k *= 0.7 + 0.3 * sin(uTime * 5.0 - aG.y * 6.2832);
  vC = color * k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0);
  #include <colorspace_fragment>
}`,
  });
  const glow = new THREE.Mesh(buildGlow(row, night), glowMat); glow.frustumCulled = false; glow.renderOrder = 3; root.add(glow);
  // (THE BLOOM PASS DRAWS TWINS — HIGH RISE's LAG RULE 2: the same geometry + the same uniforms, its own material, on the glow's layer only)
  const glowMat2 = new THREE.ShaderMaterial({ uniforms: glowU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: glowMat.vertexShader, fragmentShader: glowMat.fragmentShader });
  const glowTwin = new THREE.Mesh(glow.geometry, glowMat2); glowTwin.frustumCulled = false; glowTwin.renderOrder = 3; glowTwin.layers.set(LAYER_GLOW); root.add(glowTwin);

  // ---- THE STREETS BELOW (the background's layer)
  const blocks = cityBlocks();
  { const g = new THREE.BoxGeometry(1, 1, 1), seeds = new Float32Array(blocks.length);
    const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: CITY_V, fragmentShader: CITY_F });
    const mesh = new THREE.InstancedMesh(g, mat, blocks.length), m4 = new THREE.Matrix4();
    blocks.forEach((b, i) => { const h = b[4] - STREET_Y; m4.makeScale(b[2], h, b[3]); m4.setPosition(b[0], STREET_Y + h / 2, b[1]); mesh.setMatrixAt(i, m4); seeds[i] = b[5]; });
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
    mesh.frustumCulled = false; mesh.layers.set(LAYER_BG); bg.add(mesh); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: STREET_V, fragmentShader: STREET_F }));
    m.position.set(0, STREET_Y, -260); m.frustumCulled = false; m.layers.set(LAYER_BG); bg.add(m); }
  { const N = 150, g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), aL = new Float32Array(N * 4), aC = new Float32Array(N * 4);
    const pal = [[0.85, 0.87, 0.9], [0.12, 0.13, 0.16], [0.2, 0.42, 0.75], [0.7, 0.72, 0.74], [0.1, 0.5, 0.48], [0.55, 0.2, 0.6]];
    for (let i = 0; i < N; i++) {
      const r = h2(i * 3 + 1, 77), r2 = h2(i * 5 + 2, 191), r3 = h2(i * 7 + 3, 311), alongX = r < 0.62, lane = (r2 < 0.5 ? 2.1 : 5.2) * (r3 < 0.5 ? 1 : -1);
      const street = alongX ? GRID_Z + ROAD / 2 + CELL * (Math.floor(r2 * 97) % 5 - 3 + (i % 3 === 0 ? 3 : 0)) : GRID_X + ROAD / 2 + CELL * (Math.floor(r3 * 89) % 5 - 2);
      // (it drives on the right: a lane on one side of the middle goes one way)
      const dir = alongX ? (lane > 0 ? 1 : -1) : (lane > 0 ? -1 : 1), c = pal[i % pal.length];
      aL[i * 4] = alongX ? 0 : 1; aL[i * 4 + 1] = street + lane; aL[i * 4 + 2] = dir; aL[i * 4 + 3] = h2(i, 911) * 460;
      aC[i * 4] = c[0]; aC[i * 4 + 1] = c[1]; aC[i * 4 + 2] = c[2]; aC[i * 4 + 3] = 9 + 8 * h2(i, 517);
    }
    g.setAttribute('aL', new THREE.InstancedBufferAttribute(aL, 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(aC, 4));
    const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: CAR_V, fragmentShader: CAR_F, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    const mesh = new THREE.InstancedMesh(g, mat, N); mesh.frustumCulled = false; mesh.layers.set(LAYER_BG); mesh.renderOrder = 1; bg.add(mesh); }

  // ---- THE SKY (a quad that rides on the camera, far behind everything)
  const SU = { tSky: { value: sky }, uUV: { value: new THREE.Vector4(0, 0, 1, 1) }, uMul: { value: v3(row.sky.mul) }, uAdd: { value: v3(row.sky.add) }, uSat: { value: row.sky.sat }, uHaze: U.uHaze, uDarkSky: { value: 0 }, uNight: U.uNight, uOrb: { value: v3(art.orb) } };
  const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: SU, vertexShader: SKY_V, fragmentShader: SKY_F, depthWrite: false, transparent: true }));
  skyMesh.frustumCulled = false; skyMesh.layers.set(LAYER_BG); skyMesh.renderOrder = 2; skyMesh.visible = !!sky;
  // (220 m out: in FRONT of the far city — the top band looks DOWN at it — and behind the roof, the mothership and the scout's whole flight)
  const SKY_D = 220;
  let orbX = 0, orbY = 0;   // (where the moon / the sun sits in the camera's own space at the sky's depth — the day's blackout sends the mothership there)

  // ---- the moments' own memory: eases that START AT THEIR TARGET (a refresh shows the state as it is, at once)
  let darkK = -1, padK = -1, railK = 0, fireK = 0, ms = null, sc = null, burst = null, fireAt = 0, lastTick = -1, beamK0 = 0, beamK1 = 0, beamK2 = 0;
  const light = { hemi: row.hemi.k, sun: row.sun.k, fill: night ? 0.9 : 0, glow: night ? 1 : 0.45 }, shake = { x: 0, y: 0 };
  const msHome = new THREE.Vector3(0, 15, Z0 - 13), tmp = new THREE.Vector3(), tmpQ = new THREE.Vector3();
  let camTan = 0.268, camAsp = 0.46, bandY = 0.78;
  const wcx = wx(WRECK[0] + WRECK[2] / 2), wcz = wz(WRECK[1] + WRECK[3] / 2);

  const W = {
    root, bg, skyMesh, U, light, shake, night, row,
    /** the look's skyline once it has loaded (a wide screen sees past its ends: mirrored there) · the roof's concrete */
    setSky(tex) { if (tex) { tex.wrapS = THREE.MirroredRepeatWrapping; tex.needsUpdate = true; } SU.tSky.value = tex; skyMesh.visible = !!tex; },
    setDetail(tex) { if (tex) FU.tDetail.value = tex; },
    ships(mothership, scout) { ms = mothership; sc = scout; if (sc) sc.root.visible = false; },
    /** the scout ship's own object (null until its model is in) — the checks read where it is */
    scout: () => (sc ? sc.root : null),
    emitter(b) { burst = b; },
    /** the sky band: the camera's vertical tan, its aspect, and the screen line (NDC y) the far railing sits on — the picture's foot hides just under it */
    place(cam, tanV, aspect, lineY, band = 0) {
      // (P7 — `band` = the band's own half height, FIXED while a camera that follows moves the line: the picture never stretches; 0 = from the line to the top)
      const y0 = lineY - 0.16, hh = band > 0 ? band : (1.0 - y0) / 2, hw = 1.02;
      camTan = tanV; camAsp = aspect; bandY = lineY + (1 - lineY) * 0.6;
      skyMesh.position.set(0, (y0 + hh) * tanV * SKY_D, -SKY_D); skyMesh.scale.set(hw * tanV * aspect * SKY_D, hh * tanV * SKY_D, 1);
      // the picture: on a phone its whole height, a window of its width round the look's own middle; on a WIDE screen its whole width and only
      // its top rows (the sky, the horizon, the towers' tops) — never stretched, never repeated (a mirrored copy showed a second moon)
      const want = (hw * aspect) / hh * (680 / 2048), vis = Math.min(1, want), rows = vis / want, u0 = Math.max(0, Math.min(1 - vis, art.cx - vis / 2));
      SU.uUV.value.set(u0, 0, vis, rows);
      const ou = (art.orb[0] - u0) / vis, ov = art.orb[1] / rows;
      orbX = (ou * 2 - 1) * hw * tanV * aspect; orbY = (y0 + hh) * tanV + (1 - ov * 2) * hh * tanV;
      if (cam) cam.updateMatrixWorld();
    },
    /** THE FLASHLIGHT of trooper i: where it stands, which way it faces (a unit vector), on / off (the blackout turns them all on) */
    torch(i, x, z, dx, dz, on) { const T = torchP[i]; T.x = x; T.y = z; T.z = dx; T.w = dz; U.uTorchK.value[i] = on; },
    /** an alien is coming down beam q: the column flares (it fades by itself) */
    beam(q) { if (q === 0) beamK0 = 1; else if (q === 1) beamK1 = 1; else beamK2 = 1; },
    /**
     * once a frame: every moment from the STATE. `snap` = the first frame (or a jump: a refresh, a new match) — the eases start at their target.
     * `cam` = the camera (the day's blackout needs the sun's place in the world).
     */
    frame(S, now, dt, snap, cam) {
      U.uTime.value = now;
      // WAVE 4 — THE WALKWAY slams down (a drawbridge, eased with a small bounce), the lower roof lights up, its lamps one after the other
      const wk = walkwayK(S), lk = lowerK(S), bounce = wk >= 1 ? 0 : wk > 0.8 ? Math.sin((wk - 0.8) / 0.2 * Math.PI) * 0.06 : 0, drop = wk * wk;
      walkway.rotation.x = -(1.45 * (1 - drop) + walkDown * drop) + bounce - 0.0;
      U.uLower.value = lk;
      const lampsOn = walkwayLamps(S) / WALKWAY.lamps;
      glowU.uLamps.value = lampsOn * 1.05;
      // WAVE 8 — THE BLACKOUT
      darkK = easeTo(darkK, darkOn(S), snap ? 1 : Math.min(1, dt * 2.2));
      U.uDark.value = darkK; SU.uDarkSky.value = darkK; U.uCityDark.value = night ? darkK : 0;
      const lit = 1 - darkK;
      light.hemi = row.hemi.k * (1 - darkK * (night ? 0.8 : 0.5)); light.sun = row.sun.k * (1 - darkK * (night ? 0.95 : 0.9)); light.fill = (night ? 0.9 : 0) * lit; light.glow = (night ? 1 : 0.45) + darkK * (night ? 0.5 : 1.1);
      // the railings, the lamps, the gate (by night; cut in the blackout)
      railK = row.railGlow * lit;
      GK[G.rails] = railK * 0.8; GK[G.corner] = S.wreck ? 0 : railK * 0.8; GK[G.railsLower] = railK * 0.8 * lk; GK[G.lamps] = (night ? 1.6 : 0.45) * lit; GK[G.led] = (night ? 1.3 : 0.5) * lit; GK[G.gate] = (night ? 1.5 : 0.8) * lit * wk;
      FU.uRailK.value = railK * 0.5; FU.uLowerGlowK.value = railK * 0.5 * lk * (0.35 + 0.65 * lampsOn);
      // WAVE 10 — THE HELIPAD lights up for the overlord (2 = it is landing: full blaze)
      const ps = padState(S), pulse = 0.8 + 0.2 * Math.sin(now * 5);
      padK = easeTo(padK, ps === 2 ? 2.6 : ps === 1 ? 1.5 : night ? 0.55 * lit : 0, snap ? 1 : Math.min(1, dt * 3.5));
      FU.uPadK.value = padK * (ps ? pulse : 1) * (night ? 1 : 0.55); GK[G.pad] = ps ? padK * (night ? 1.2 : 0.8) : night ? 0.25 * lit : 0;
      // the beams: a flare when something comes down them (the mothership's main beam stays faintly on while a boss is coming)
      beamK0 = Math.max(ps === 2 ? 1 : 0, beamK0 - dt * 2.4); beamK1 = Math.max(0, beamK1 - dt * 2.4); beamK2 = Math.max(0, beamK2 - dt * 2.4);
      const bk = night ? 0.07 : 0.035;
      GK[G.beam0] = beamK0 * bk; GK[G.beam1] = beamK1 * bk; GK[G.beam2] = beamK2 * bk;
      // WAVE 7 — THE CRASH: the scout streaks across the skyline into the corner; the hit = a flash + a short shake; then the wreck burns green
      const fl = crashFlight(S), age = wreckAge(S), flash = crashFlash(S), sh = crashShake(S);
      wreck.visible = age >= 0; corner.visible = age < 0;
      FU.uFlash.value = flash * 0.9;
      shake.x = sh > 0 ? Math.sin(now * 91) * 0.22 * sh : 0; shake.y = sh > 0 ? Math.cos(now * 113) * 0.3 * sh : 0;
      fireK = easeTo(fireK, age >= 0 ? 1 : 0, snap ? 1 : Math.min(1, dt * 3));
      FU.uFireK.value = fireK * (0.75 + 0.25 * Math.sin(now * 11) * Math.sin(now * 7.3)) * (night ? 1.25 : 0.6) + flash * 2;
      if (sc) {
        if (fl >= 0) {
          // (it streaks ACROSS THE SKYLINE — from the far left of the sky band, 200 m out — down an arc over the roof's far edge into the corner:
          //  the same place for the same countdown on every phone; it grows as it comes)
          const k = fl * fl, u = 1 - k, mx = wcx - 4, my = 9, mz = wcz - 15;
          if (cam) tmpQ.set(-0.82 * camTan * camAsp * 200, (bandY + 0.1) * camTan * 200, -200).applyMatrix4(cam.matrixWorld); else tmpQ.set(wcx - 70, 70, wcz - 150);
          sc.root.visible = true; sc.root.position.set(u * u * tmpQ.x + 2 * u * k * mx + k * k * wcx, u * u * tmpQ.y + 2 * u * k * my + k * k * 1.0, u * u * tmpQ.z + 2 * u * k * mz + k * k * wcz);
          sc.root.rotation.set(0.35 + 0.3 * k, 1.1, now * 9, 'YXZ'); sc.root.scale.setScalar(0.5 + u * u * u * 1.2);
          if (burst && S.tick !== lastTick) { const P = sc.root.position; burst.emit(P.x, P.y, P.z, 0, 0.4, 0, 0.7, 2.2 + u * 5, 0, 0.3, 1, 0.55, now); burst.emit(P.x, P.y, P.z, 0, 0, 0, 0.35, 1.2 + u * 3, 0, 0.9, 1, 0.9, now); }
        } else if (age >= 0) { sc.root.visible = true; sc.root.position.set(wcx + 0.15, 0.95, wcz - 0.1); sc.root.rotation.set(0.62, -0.62, 0.38, 'YXZ'); sc.root.scale.setScalar(0.5); }
        else sc.root.visible = false;
      }
      // the alien fire (the burst's own pool: white-hot → green → cyan, a dark puff — never orange): a few sprites a tick while it burns
      if (burst && age >= 0 && S.tick !== lastTick) {
        const t = S.tick;
        for (let q = 0; q < 2; q++) burst.emit(wcx + (fr(t, q, 1) - 0.5) * 1.7, 0.5 + fr(t, q, 2) * 0.5, wcz + (fr(t, q, 3) - 0.5) * 1.3, (fr(t, q, 4) - 0.5) * 0.4, 1.5 + fr(t, q, 5) * 1.2, (fr(t, q, 6) - 0.5) * 0.4, 0.5 + fr(t, q, 7) * 0.3, 0.6 + fr(t, q, 8) * 0.4, 0, 0.2 + 0.4 * fr(t, q, 9), 0.9, 0.4 + 0.4 * fr(t, q, 10), now);
        if (t % 3 === 0) burst.emit(wcx + (fr(t, 20, 1) - 0.5) * 1.2, 1.1, wcz + (fr(t, 21, 1) - 0.5), 0.2, 1.1, 0, 1.3, 1.5, 3, 0.05, 0.1, 0.08, now);
        if (t % 7 === 0) burst.emit(wcx + (fr(t, 30, 1) - 0.5), 0.8, wcz, (fr(t, 31, 1) - 0.5) * 4, 2.5 + fr(t, 32, 1) * 2, (fr(t, 33, 1) - 0.5) * 4, 0.5, 0.2, 1, 0.6, 1, 0.8, now);
      }
      if (burst && flash > 0 && S.tick !== lastTick && age < 3) for (let q = 0; q < 3; q++) burst.spawn(wcx + (q - 1) * 0.7, 0.8, wcz + (q - 1) * 0.3, true, now);
      lastTick = S.tick;
      // THE MOTHERSHIP: a slow drift overhead; by DAY the blackout sends it over the sun
      if (ms) {
        // (its home: a spot in the sky band, 72 m out along the camera's own view — over the far end of the roof; a slow drift)
        if (cam) tmp.set(Math.sin(now * 0.11) * 2.2, (bandY + Math.sin(now * 0.23) * 0.03) * camTan * 72, -72).applyMatrix4(cam.matrixWorld); else tmp.copy(msHome);
        if (!night && darkK > 0.001 && cam) { tmpQ.set(orbX * 150, orbY * 150, -150).applyMatrix4(cam.matrixWorld); tmp.lerp(tmpQ, darkK * darkK * (3 - 2 * darkK)); }
        ms.root.position.copy(tmp); ms.root.rotation.y = now * 0.07; ms.root.rotation.x = 0.0;
        ms.root.scale.setScalar(0.52 + (!night ? darkK * 1.1 : 0));
      }
    },
    dispose() { root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); bg.traverse(o => { if (o.geometry) o.geometry.dispose(); }); FU.tPaint.value.dispose(); FU.tGlow.value.dispose(); floorMat.dispose(); propMat.dispose(); glowMat.dispose(); glowMat2.dispose(); skyMesh.material.dispose(); },
  };
  return W;
}
