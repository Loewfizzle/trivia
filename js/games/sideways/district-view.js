// SIDEWAYS — THE DISTRICTS ON SCREEN (Dec 16 — docs/sideways.md "THE DISTRICTS"). A VIEW's file (three.js comes as its first argument):
// everything a district draws that DOWNTOWN does not — the view (view.js) asks it WHICH sky + palette a stage wears, WHICH roadside
// shapes stand in a slot, and lets it run its own small pieces a frame. LOOK ONLY: the road, the cars, the barrier + the lane markings are
// never touched here (THE FAIRNESS RULE).
//   THE SKIES     docks · desert · storm, a picture a look (district-data.js — fetched behind the run, handed to the GPU on a title / an
//                 OUT card / a bridge's straight: never in a corner); THE TUNNEL CITY wears the city's own sky behind its windows
//   THE ROADSIDE  the towers' own instanced draw, other templates: THE DOCKS' cranes + container stacks · THE DESERT's mesas (world.js's
//                 Deco blocks — a shape = a TEMPLATE laid behind the opening; where it stands = scenery.js#towerAt, f(the course))
//   THE STORM     rain = ONE instanced draw of thin streaks (a few px wide: no fill to speak of) · LIGHTNING = districts.js#boltAt (a slow
//                 swell — never a strobe) + its thunder's cue
//   THE TUNNEL    its walls' shader (the light strips that breathe with the beat, the ribs, the headlights' + the cop's wash), THE RINGS
//                 overhead (ONE instanced draw), THE PORTAL's shape, the vault behind it all, THE WINDOWS TO THE CITY
import { DISTRICT_SKY, DISTRICT_REV } from './district-data.js';
import { districtOf, STORM, TUNNEL, tunnelLight, TUNNEL_DAY, boltAt, boltLight, breathe, CALM, DST } from './districts.js';
import { bakeShape, linRGB } from './world.js';

const SKY_URL = 'assets/sideways/sky/', IDS = ['', 'docks', 'desert', 'storm'];
/** what a district changes beside its sky: the clouds' share · how DRY the ground under the deck is (the desert: sand, no water) · rain ·
 *  the big moon / the hot sun · how much light the roadside's bodies keep by NIGHT (the docks' floodlit boxes, the desert's moonlit rock) */
const LOOK = [[1, 0, 0, 0, 1], [0.5, 0, 0, 0, 1.9], [0.14, 1, 0, 1, 2.6], [1, 0, 1, 0, 1], [0.7, 0, 0, 0, 1]];
/** THE TUNNEL CITY's own haze (the fog's colour on its road + walls): the vault's dark by night, warm concrete by day — its sky, water,
 *  clouds + towers are THE CITY's own (seen through its windows only: the neon skyline as DOWNTOWN shows it) */
const TUN_HAZE = { night: 0x10142a, day: 0xbdb4a4 };
export { DST };
/** THE TUNNEL's shape (metres): the ledge beside the barrier · the wall's reach + rise past it · THE RINGS: how high, how thick · a WINDOW
 *  every `winEvery` m, `win` m long, on alternate sides · THE PORTAL stands this many samples past the entrance bridge's end */
export const TUN = Object.freeze({ ledge: 3.4, reach: 12, rise: 0.74, ringH: 12.5, ringT: 0.5, winEvery: 420, winAt: 300, win: 46, portal: 12, rings: 8 });
/** the rain: streaks a soft level (the lowest tier drops them first), their box round the camera's target (m), a streak's length + width (m) */
export const RAIN = Object.freeze({ n: [70, 130, 210], box: [48, 20, 66], len: 2.3, w: 0.085, fall: [-5, -31, 4], a: [0.3, 0.2] });

// ---- THE ROADSIDE's SHAPES (a template's y = 0 is its TIP — the towers' rule; `floor` = it runs down into the mist). Colours are ROLES.
//   THE DOCKS: 0 the crane's paint · 1 its lights (a trim) · 2 pale walls · 3 · 4 two containers' colours · 5 steel
const DOCK_SHAPES = [
  // THE GANTRY: a ship-to-shore crane — its boom along the quay, a string of lights, a container on the hook
  S => {
    S.top(0, 0, -5, 1, 8, 1, { col: 0 }).top(0, 0.7, -5, 0.9, 0.7, 0.9, { kind: 1, col: 1, glow: 2 });
    S.box(0, -4, 8, 0.6, 27, 0.6, { col: 0, rx: -1.27 });
    S.top(0, -8, 3, 2.6, 1.8, 36, { col: 0 }).box(1.5, -8.1, 3, 0.5, 0.4, 36, { kind: 1, col: 1, glow: 1 }).box(-1.5, -8.1, 3, 0.5, 0.4, 36, { kind: 1, col: 1, glow: 2 });
    S.top(0, -6.4, -7, 3.4, 3.4, 6, { col: 2, flag: 2 });
    S.top(0, -9.8, 9, 2.2, 1.6, 2.6, { col: 5 }).box(0, -14, 9, 0.2, 7, 0.2, { col: 5 }).top(0, -17.4, 9, 2.5, 2.6, 6.1, { col: 3 });
    for (const z of [-10, -1]) { S.top(0, -9.8, z, 12, 1.4, 1.4, { col: 0 }); for (const x of [-5.3, 5.3]) S.top(x, -11.2, z, 1.3, 1, 1.3, { col: 0, floor: true }); }
  },
  // THE TOWER CRANE: a mast out of the mist, its jib + counterweight
  S => S.top(0, -1.5, 0, 1.6, 1, 1.6, { col: 0, floor: true }).top(2, 0, 0, 1.2, 1.5, 1.2, { col: 2 })
    .top(0, -1.5, 5, 1.2, 1.2, 30, { col: 0 }).box(0.8, -1.8, 5, 0.45, 0.4, 30, { kind: 1, col: 1, glow: 1 })
    .top(0, -1.6, -7.5, 2.4, 2.2, 3, { col: 5 }).top(0, 3.2, 0, 0.5, 3.2, 0.5, { col: 0 }).top(0, 3.8, 0, 0.8, 0.6, 0.8, { kind: 1, col: 1, glow: 2 }),
  // THE STACKS: a quay with its edge lights, eight container stacks (one to four high)
  S => {
    S.top(0, -10.6, 0, 15, 1.4, 30, { col: 5, floor: true }).rim(0, -10.6, 0, 15, 30, { col: 1, glow: 1 });
    const H = [3, 4, 2, 4, 1, 3, 2, 4], K = [3, 4, 0, 2, 4, 3, 2, 0];
    for (let i = 0; i < 8; i++) {
      const x = (i % 4 - 1.5) * 3.1, z = i < 4 ? -7 : 7, h = H[i] * 2.6;
      S.top(x, -10.6 + h, z, 2.5, h, 12.2, { col: K[i] });
      if (H[i] > 2) S.top(x, -10.58 + h, z, 2.56, 2.62, 12.26, { col: K[(i + 3) % 8] });
    }
  },
  // THE SHED: a warehouse (lit windows, a ridged roof), a few boxes, a floodlight mast
  S => {
    S.top(0, -12, 0, 13, 1.4, 26, { col: 5, floor: true }).rim(0, -12, 0, 13, 26, { col: 1, glow: 2 });
    S.top(-2.6, -6, 0, 6.4, 6, 22, { col: 2, flag: 2 }).top(-2.6, -5, 0, 5.2, 1.2, 22, { col: 0, tx: 0.2 });
    for (let i = 0; i < 3; i++) S.top(4.2, -12 + (3 - i) * 2.6, (i - 1) * 8, 2.5, (3 - i) * 2.6, 6.1, { col: 3 + i % 2 });
    S.top(5.8, 0, 11.5, 0.4, 12, 0.4, { col: 5 }).top(5.8, 0.5, 11.5, 1.6, 0.5, 1.6, { kind: 1, col: 1, glow: 1 });
  },
];
const DOCK_TINTS = [
  [0xd9482b, 0xffd27a, 0xe8e4da, 0x2f7f86, 0xc9792b, 0x4a505c], [0xf0b429, 0xffe9b0, 0xe8e4da, 0xa33b2e, 0x2d5f9a, 0x4a505c],
  [0x2e6fb5, 0xffd27a, 0xdfe6ea, 0xc9792b, 0x3c8a5a, 0x4a505c], [0xe8e4da, 0xff9a4a, 0xcfd6dc, 0x2d5f9a, 0xa33b2e, 0x4a505c],
  [0xd9482b, 0xffd27a, 0xe8e4da, 0x3c8a5a, 0x2f7f86, 0x4a505c],
];
//   THE DESERT: 0 the rock · 1 a darker band of strata · 2 the caprock (lighter) — each a tapered slab: a mesa, a butte, twin spires, a table
const MESA_SHAPES = [
  S => S.top(0, 0, 0, 15, 4, 20, { col: 2, tx: 0.86, tz: 0.9 }).top(0, -4, 0, 17.5, 2.2, 23, { col: 1, tx: 0.9, tz: 0.92 })
    .top(0, -6.2, 0, 19, 7, 25, { col: 0, tx: 0.86, tz: 0.88 }).top(0, -13.2, 0, 21, 1.6, 27, { col: 1 }).top(0, -14.8, 0, 30, 1, 36, { col: 0, tx: 0.66, tz: 0.72, floor: true }),
  S => S.top(0, 0, 0, 6, 9, 7, { col: 2, tx: 0.7, tz: 0.7 }).top(0, -9, 0, 7.4, 2, 8.6, { col: 1 }).top(0, -11, 0, 9, 1, 10, { col: 0, tx: 0.5, tz: 0.5, floor: true }),
  S => S.top(-4.5, 0, -2, 4, 11, 4.6, { col: 2, tx: 0.55, tz: 0.6 }).top(4, -3.5, 3, 4.6, 8, 5, { col: 2, tx: 0.6, tz: 0.6 })
    .top(0, -11, 0, 16, 2.4, 14, { col: 1, tx: 0.86, tz: 0.86 }).top(0, -13.4, 0, 22, 1, 20, { col: 0, tx: 0.6, tz: 0.6, floor: true }),
  S => S.top(-3, 0, 0, 10, 3, 22, { col: 2, tx: 0.9, tz: 0.94 }).top(5.5, -1.4, -3, 6, 2, 13, { col: 2, tx: 0.86, tz: 0.9 }).top(0, -3.2, 0, 19, 1.8, 25, { col: 1, tx: 0.94, tz: 0.95 })
    .top(0, -5, 0, 21, 6, 27, { col: 0, tx: 0.88, tz: 0.9 }).top(0, -11, 0, 30, 1, 36, { col: 0, tx: 0.68, tz: 0.74, floor: true }),
];
const MESA_TINTS = [[0xb5532f, 0x8f3d24, 0xd98a52], [0xc46a3a, 0x9a4a2a, 0xe3a36a], [0xa8472e, 0x7d3422, 0xcf7d4c], [0xc97b4a, 0xa05a34, 0xe8b27c], [0xb86038, 0x8a4027, 0xdc9860]];
const tints = rows => { const w = rows[0].length * 3, t = new Float32Array(rows.length * w); rows.forEach((r, i) => r.forEach((hex, j) => t.set(linRGB(hex), i * w + j * 3))); return t; };
/** the roadside's template sets a district: { T, tint, neon, w (floats a tint row), nt (tints) } — [0] DOWNTOWN's towers (the view's own) */
export function roadsideSets(TT) {
  const own = { T: TT.T, tint: TT.tint, neon: TT.neon, w: 9, nt: TT.tint.length / 9 };
  const set = (shapes, rows) => ({ T: shapes.map(bakeShape), tint: tints(rows), neon: TT.neon, w: rows[0].length * 3, nt: rows.length });
  return [own, set(DOCK_SHAPES, DOCK_TINTS), set(MESA_SHAPES, MESA_TINTS), own, own];
}

// ---- THE PORTAL (the tunnel's GRAND ENTRANCE — Deco blocks, the bridge's own shader): a mountain's face either side of the mouth, stepped
// pylons, three neon arches over the road. Local axes: x across, y up, z = −(metres on). `o` = the deck's outer edge (m from the centre line).
// Its head (flag 1) spans the road — SOLID, as a bridge tower's: it stands on a straight.
export function portalTemplate(o) {
  return bakeShape(S => {
    const mw = o + 1.2, ROCK = 0, EDGE = 1;
    for (const sd of [-1, 1]) {
      S.box(sd * (mw + 33), 4, -7, 60, 44, 12, { col: ROCK, tz: 0.5 });
      S.top(sd * (mw + 2), 21, -1, 4, 26, 6, { col: 2 }).rim(sd * (mw + 2), 21, -1, 4, 6, { col: EDGE, glow: sd < 0 ? 1 : 2 });
      S.top(sd * (mw + 6.4), 15, -2, 4.8, 20, 6, { col: 2 }).rim(sd * (mw + 6.4), 15, -2, 4.8, 6, { col: EDGE, glow: sd < 0 ? 2 : 1 });
      S.top(sd * (mw + 11.6), 10, -3, 5.6, 15, 6, { col: 2 }).rim(sd * (mw + 11.6), 10, -3, 5.6, 6, { col: EDGE, glow: sd < 0 ? 1 : 2 });
      S.box(sd * (mw - 0.1), 5.2, 2.3, 0.45, 10.4, 0.45, { kind: 1, col: EDGE, glow: sd < 0 ? 1 : 2 });
    }
    // the mouth's three arches: half ellipses, a neon tube each (the pair's two colours in turn)
    for (let r = 0; r < 3; r++) {
      const a = mw + r * 1.5, b = 6.6 + r * 1.7, N = 9;
      for (let i = 0; i < N; i++) {
        const t0 = Math.PI * i / N, t1 = Math.PI * (i + 1) / N, x0 = -a * Math.cos(t0), y0 = 10.4 + b * Math.sin(t0), x1 = -a * Math.cos(t1), y1 = 10.4 + b * Math.sin(t1);
        S.box((x0 + x1) / 2, (y0 + y1) / 2, 2.3 - r * 0.7, Math.hypot(x1 - x0, y1 - y0) + 0.3, 0.5, 0.5, { rz: Math.atan2(y1 - y0, x1 - x0), kind: 1, col: EDGE, glow: r === 1 ? 2 : 1, flag: 1 });
      }
    }
    S.box(0, 24, -4, 2 * mw + 6, 9, 9, { col: ROCK, flag: 1 });
  });
}
/** THE PORTAL's colours (by day; the night's body is the shader's — its neon is the tunnel's pair): its rock · its lights · its pylons */
export const PORTAL_TINT = Object.freeze([0x7f7a74, 0xffe2a0, 0xa7a097]);

// ---- THE TUNNEL's WALLS (a ribbon beside the barrier, the view's road window lays it: its uv = [metres along · v across: − left, + right;
// |v| 0 … 1 the ledge, 1 … 2 the slope]). The twin in the glow's pass = its lights alone (SW_GLOW).
const WALL_V = 'varying vec2 vW; varying vec3 vP; varying float vD; void main() { vW = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }';
const WALL_F = `uniform vec3 uA; uniform vec3 uB; uniform vec3 uBody; uniform vec3 uHaze; uniform float uNight; uniform float uPulse; uniform vec4 uCar; uniform float uHead; uniform vec4 uCop; uniform vec2 uFog;
varying vec2 vW; varying vec3 vP; varying float vD;
void main() {
  float v = abs(vW.y), side = step(0.0, vW.y);
  vec3 lc = mix(uA, uB, side);
  // THE LIGHT STRIPS: one along the ledge, one where the slope begins (tubes 12 m long) — they breathe with the beat · THE RIBS: a ring's foot
  // (THE FAIRNESS RULE: THIN lines, dimmer than the barrier's own tubes beside them — the road's edge stays the brightest line on screen)
  float s1 = 1.0 - smoothstep(0.03, 0.065, abs(v - 0.5)), s2 = 1.0 - smoothstep(0.011, 0.024, abs(v - 1.05));
  float tube = 0.55 + 0.45 * smoothstep(0.02, 0.05, abs(fract(vW.x / 12.0) - 0.5) * 2.0 - 0.02);
  float rib = exp(-pow((fract(vW.x / ${CALM.ring.toFixed(1)} + 0.5) - 0.5) * ${CALM.ring.toFixed(1)} / 0.38, 2.0)) * step(1.0, v) * (1.0 - 0.7 * (v - 1.0));
  vec3 light = (lc * (s1 * 0.8 + s2 * 0.62) * tube + mix(uB, uA, side) * rib * 0.5) * uPulse * mix(1.0, 0.7, uNight);
  #ifdef SW_GLOW
  gl_FragColor = vec4(light * uNight * 0.45, 1.0);
  #else
  // the wall: panels (a seam every 6 m), darker up the slope; its strips' wash; the headlights ahead of the car; the cop's red + blue round him
  float seam = smoothstep(0.0, 0.06, abs(fract(vW.x / 6.0) - 0.5) * 2.0 - 0.01);
  vec3 c = uBody * (0.55 + 0.45 * smoothstep(2.0, 0.5, v)) * (0.8 + 0.2 * seam) * (0.9 + 0.1 * step(0.5, fract(v * 2.5 + 0.25)));
  c += lc * (exp(-abs(v - 0.5) * 5.0) * 0.1 + exp(-abs(v - 1.05) * 6.0) * 0.14) * uPulse * mix(0.25, 1.0, uNight);
  vec2 dp = vP.xz - uCar.xy; float ahead = dot(dp, uCar.zw), off = length(dp - uCar.zw * ahead);
  c += vec3(1.0, 0.9, 0.66) * uHead * 0.42 * smoothstep(-3.0, 9.0, ahead) * exp(-max(ahead, 0.0) / 24.0) * exp(-pow(max(off - 6.0, 0.0) / 8.0, 2.0));
  float dc = distance(vP.xz, uCop.xy);
  c += (vec3(1.0, 0.08, 0.1) * uCop.z * (1.0 - side) + vec3(0.15, 0.35, 1.0) * uCop.w * side) * exp(-dc * dc / 620.0) * 0.8;
  c = mix(c + light, uHaze, smoothstep(uFog.x, uFog.y, vD));
  gl_FragColor = vec4(c, 1.0);
  #endif
  #include <colorspace_fragment>
}`;
// THE RINGS: a half ellipse over the road (unit wide: an instance's scale is the deck's), a soft tube across its thickness — light added
// by night, a pale solid band by day (uSolid)
const RING_V = 'attribute float aSide; varying float vV; varying float vS; void main() { vV = uv.y; vS = aSide; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }';
const RING_F = `uniform vec3 uA; uniform vec3 uB; uniform float uPulse; uniform float uSolid; varying float vV; varying float vS;
void main() { float e = 1.0 - abs(vV * 2.0 - 1.0), a = smoothstep(0.0, 0.7, e); gl_FragColor = vec4(mix(uA, uB, vS) * a * uPulse, a * uSolid);
  #include <colorspace_fragment>
}`;
// THE RAIN: a streak = a thin quad along the fall, wrapped round the camera's target (its head bright, its tail gone)
const RAIN_V = `attribute vec4 aBase; uniform vec3 uCam; uniform float uT; uniform vec3 uFall; uniform vec3 uBox; uniform vec2 uSize; varying vec2 vQ;
void main() {
  vec3 p = aBase.xyz + uFall * (uT * aBase.w);
  p.xz = mod(p.xz - uCam.xz + 0.5 * uBox.xz, uBox.xz) - 0.5 * uBox.xz + uCam.xz; p.y = mod(p.y, uBox.y);
  vec3 w = p - normalize(uFall) * (uv.y * uSize.x * aBase.w) + vec3(position.x * uSize.y, 0.0, 0.0);
  vQ = uv; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const RAIN_F = 'uniform vec3 uC; uniform float uA; varying vec2 vQ; void main() { gl_FragColor = vec4(uC * (uA * (1.0 - vQ.y) * (1.0 - abs(vQ.x * 2.0 - 1.0))), 1.0); }';

/** the backdrop's extra lines (view.js#BACK_F reads them): THE ORB (the desert's big moon / hot sun) · THE LIGHTNING · THE VAULT (the tunnel) */
export const BACK_PARS = 'uniform vec4 uOrb; uniform vec4 uOrbC; uniform vec2 uFlash; uniform vec4 uVault; uniform vec2 uWin; uniform float uAsp; uniform float uT;';
export const BACK_SKY = `
  if (uOrb.w > 0.004) {
    vec2 q = vec2(vUv.x - uOrb.x, (top - uBand * (1.0 - uOrb.y)) / uAsp) / uOrb.z; float d = length(q);   // (in screen WIDTHS: a round disc on any screen)
    // (a moon: soft seas on its face; a sun: plain — uOrbC.a says which) + a wide soft halo
    float face = 1.0 - (1.0 - uOrbC.a) * 0.2 * (smoothstep(0.1, 0.5, sin(q.x * 3.1 + 1.0) * sin(q.y * 2.7 - 0.6)) + 0.6 * smoothstep(0.2, 0.6, sin(q.x * 6.3 - 2.0) * cos(q.y * 5.1)));
    sky = mix(sky, uOrbC.rgb * face, (1.0 - smoothstep(0.94, 1.0, d)) * uOrb.w) + uOrbC.rgb * (exp(-d * d * 0.42) * 0.3 + exp(-d * 0.9) * 0.12) * (1.0 + 1.3 * uOrbC.a) * uOrb.w * smoothstep(0.9, 1.3, d);
  }
  { float fl = uFlash.x * exp(-pow((vUv.x - uFlash.y) / 0.5, 2.0)); sky = sky * (1.0 + 2.2 * fl) + vec3(0.42, 0.52, 0.7) * fl * 0.55; soft *= 1.0 + 0.8 * uFlash.x; }`;
export const BACK_END = `
  if (uVault.a > 0.004) { float open = mix(uWin.x, uWin.y, smoothstep(0.4, 0.6, vUv.x)); c = mix(c, uVault.rgb * (0.7 + 0.3 * cos(top * 30.0 + uT * 0.7)), uVault.a * (1.0 - open)); }`;
/** the water's extra lines (view.js#WATER_F): THE DRY GROUND (the desert's sand — soft dunes off the ripple map, no mirror, no glitter) */
export const WATER_PARS = 'uniform vec4 uDry;';
export const WATER_DRY = `
  if (uDry.a > 0.004) { vec2 dn = texture2D(tN, vW.xz * 0.0036).xy * 2.0 - 1.0, dm = texture2D(tN, vW.zx * 0.013).xy * 2.0 - 1.0; c = mix(c, mix(uDry.rgb * (1.0 + dn.x * 0.34 + dn.y * 0.2 + dm.x * 0.12), refl, 0.26 * up), uDry.a); }`;

/**
 * createDistricts(THREE, { scene, ride, timeU, nightU, hazeU, camU, SKY, skyTex, loadPicture, upload, reduced }) → the districts' pieces.
 * `ride` puts a twin in the glow's pass (the view's own rule: a twin has ITS OWN material).
 */
export function createDistricts(THREE, { scene, ride, timeU, nightU, hazeU, camU, SKY, skyTex, loadPicture, upload, reduced = false }) {
  const S = new Float64Array(DST.n), W = new Float64Array(5), BO = new Float64Array(4), tex = { night: [null, null, null, null], day: [null, null, null, null] };
  // (I: [0] the bolt whose thunder was called (its window) · [1] the tunnel's first sample (−1 unknown) · [2] the rain's level asked · [3] the
  //  stage painted · [4] the frame a picture last went up)
  const I = new Int32Array([-1, -1, -1, -1, 0]), pend = [], asked = { night: [0, 0, 0, 0], day: [0, 0, 0, 0] };
  const OUT = { rec: null, tex: null, haze: 0 };
  const cA = new THREE.Color(), cB = new THREE.Color();
  // ---- the uniforms the view's own shaders read (the backdrop, the water, the clouds)
  const U = { uOrb: { value: new THREE.Vector4(0.72, 0.55, 0.11, 0) }, uOrbC: { value: new THREE.Vector4(1, 1, 1, 0) }, uFlash: { value: new THREE.Vector2(0, 0.5) }, uVault: { value: new THREE.Vector4(0, 0, 0, 0) },
    uWin: { value: new THREE.Vector2(0, 0) }, uAsp: { value: 0.46 }, uDry: { value: new THREE.Vector4(0.8, 0.6, 0.4, 0) }, uK: { value: 1 } };
  // ---- THE TUNNEL: the walls' two materials (the picture's + the glow twin's), THE RINGS
  const TA = new THREE.Color(), TB = new THREE.Color();
  const wallU = { uA: { value: TA }, uB: { value: TB }, uBody: { value: new THREE.Color() }, uHaze: hazeU, uNight: nightU, uPulse: { value: 1 }, uCar: { value: new THREE.Vector4(0, 0, 0, -1) }, uHead: { value: 0 },
    uCop: { value: new THREE.Vector4(0, 0, 0, 0) }, uFog: { value: new THREE.Vector2(140, 360) } };
  const wallM = new THREE.ShaderMaterial({ vertexShader: WALL_V, fragmentShader: WALL_F, uniforms: wallU, side: THREE.DoubleSide, fog: false });
  const wallGlowM = new THREE.ShaderMaterial({ vertexShader: WALL_V, fragmentShader: WALL_F, uniforms: wallU, side: THREE.DoubleSide, fog: false, defines: { SW_GLOW: 1 } });
  const ringG = new THREE.InstancedBufferGeometry();
  { const N = 22, P = new Float32Array((N + 1) * 6), UV = new Float32Array((N + 1) * 4), ix = [];
    for (let i = 0; i <= N; i++) {
      const t = Math.PI * i / N, c = -Math.cos(t), s = Math.sin(t);
      P.set([c, s * TUN.ringH, 0, c * (1 + TUN.ringT / 9), s * (TUN.ringH + TUN.ringT), 0], i * 6); UV.set([i / N, 0, i / N, 1], i * 4);
      if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    ringG.setAttribute('position', new THREE.BufferAttribute(P, 3)); ringG.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); ringG.setIndex(ix); }
  const ringSide = new Float32Array(TUN.rings), ringSideA = new THREE.InstancedBufferAttribute(ringSide, 1).setUsage(THREE.DynamicDrawUsage);
  ringG.setAttribute('aSide', ringSideA);
  const ringU = { uA: { value: TA }, uB: { value: TB }, uPulse: wallU.uPulse, uSolid: { value: 0 } };
  const ringMat = () => new THREE.ShaderMaterial({ vertexShader: RING_V, fragmentShader: RING_F, uniforms: ringU, side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  const rings = new THREE.InstancedMesh(ringG, ringMat(), TUN.rings);
  rings.frustumCulled = false; rings.count = 0; rings.renderOrder = 4; rings.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(rings);
  const ringsGlow = new THREE.InstancedMesh(ringG, ringMat(), TUN.rings);
  ringsGlow.instanceMatrix = rings.instanceMatrix; ringsGlow.count = 0; ride(ringsGlow, rings, false);
  // ---- THE RAIN: ONE instanced draw (its count = the soft level's; 0 = not drawn)
  const NR = RAIN.n[RAIN.n.length - 1], rainG = new THREE.InstancedBufferGeometry();
  { const q = new THREE.PlaneGeometry(1, 1); rainG.index = q.index; rainG.setAttribute('position', q.attributes.position); rainG.setAttribute('uv', q.attributes.uv);
    const b = new Float32Array(NR * 4); let s = 4711; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    for (let i = 0; i < NR; i++) { b[i * 4] = rnd() * RAIN.box[0]; b[i * 4 + 1] = rnd() * RAIN.box[1]; b[i * 4 + 2] = rnd() * RAIN.box[2]; b[i * 4 + 3] = 0.75 + rnd() * 0.5; }
    rainG.setAttribute('aBase', new THREE.InstancedBufferAttribute(b, 4)); rainG.instanceCount = 0; }
  const rainU = { uCam: camU, uT: timeU, uFall: { value: new THREE.Vector3(...RAIN.fall) }, uBox: { value: new THREE.Vector3(...RAIN.box) }, uSize: { value: new THREE.Vector2(RAIN.len, RAIN.w) }, uC: { value: new THREE.Color(0.72, 0.82, 1) }, uA: { value: 0 } };
  const rain = new THREE.Mesh(rainG, new THREE.ShaderMaterial({ vertexShader: RAIN_V, fragmentShader: RAIN_F, uniforms: rainU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }));
  rain.frustumCulled = false; rain.renderOrder = 6; rain.visible = false; scene.add(rain);

  /** a district's sky of a look → fetched now (decoded off the frame), handed to the GPU when the view may (feed) */
  function ask(look, d) {
    if (d < 1 || d > 3 || asked[look][d]) return null;
    asked[look][d] = 1;
    return loadPicture(`${SKY_URL}${DISTRICT_SKY[IDS[d]][look].file}?v=${DISTRICT_REV}`).then(im => { pend.push({ look, d, im }); }, () => { asked[look][d] = 0; });
  }
  const put = p => { tex[p.look][p.d] = upload(p.im, true, false, true); };
  const D = {
    S, U, W, TA, TB, rings, ringsGlow, rain, wallM, wallGlowM, wallU, ringSideA, ringSide,
    /** the sky a stage wears → OUT.rec (its palette: top · mid · hor · sun · sea + its horizon) · OUT.tex (null = not on the GPU yet) ·
     *  OUT.haze (the fog's colour: the sky at its horizon — the tunnel's own) */
    sky(look, stage) {
      const d = districtOf(stage);
      if (d === 0 || d === TUNNEL) { const i = d ? (look === 'night' ? 3 : 0) : ((stage % 4) + 4) % 4; OUT.rec = SKY[look][i]; OUT.tex = skyTex[look][i]; }
      else { OUT.rec = DISTRICT_SKY[IDS[d]][look]; OUT.tex = tex[look][d]; }
      OUT.haze = d === TUNNEL ? TUN_HAZE[look] : OUT.rec.hor;
      return OUT;
    },
    /** behind the opening: the skies a run starting at `from` needs AT ONCE are awaited (→ promises); every other one of the look is only asked for */
    warm(look, from) {
      const jobs = [], d0 = districtOf(from);
      for (let d = 1; d <= 3; d++) { const need = d === d0 || d === districtOf(from + 1), p = ask(look, d); if (need && p) jobs.push(p.then(() => { for (let i = pend.length - 1; i >= 0; i--) if (pend[i].look === look) put(pend.splice(i, 1)[0]); })); }
      return jobs;
    },
    /** a picture that has arrived goes up — one, on a frame the view calls quiet (no run · a bridge's straight); never two within half a second */
    feed(quiet, frame) { S[DST.loading] = pend.length; if (!pend.length || !quiet || frame - I[4] < 30) return false; I[4] = frame; put(pend.shift()); return true; },
    /** THE STAGE's PAINT (the view's paintStage, a stage / a fade's change): the district's own share of the palette — the weights, the
     *  clouds, the dry ground, the orb, the tunnel's lights → how much light the roadside's bodies keep (the night's gain; 1 by day) */
    paint(look, stage, fade, rec) {
      const a = districtOf(stage - 1), b = districtOf(stage), night = look === 'night';
      W.fill(0); W[a] += 1 - fade; W[b] += fade; I[3] = stage; S[DST.d] = b;
      const La = LOOK[a], Lb = LOOK[b], mix = i => La[i] + (Lb[i] - La[i]) * fade;
      U.uK.value = mix(0); U.uDry.value.w = mix(1);
      cA.set(rec.sea); U.uDry.value.set(cA.r, cA.g, cA.b, U.uDry.value.w);
      // THE ORB: the desert's BIG MOON (pale, low) by night · its HOT SUN (white-gold, a wide halo) by day
      const orb = mix(3);
      // (on the LEFT of the sky: the score's block is the top-right corner's — a pale disc behind white numbers would cost them)
      U.uOrb.value.set(night ? 0.3 : 0.27, night ? 0.5 : 0.6, night ? 0.13 : 0.085, orb);
      if (night) U.uOrbC.value.set(0.93, 0.96, 1.0, 0); else U.uOrbC.value.set(1.0, 0.99, 0.9, 1);
      // THE TUNNEL's lights: the stage's pair (the pair before it still fading out through a GEAR UP inside) — white-gold by day
      const p1 = night ? tunnelLight(stage) : TUNNEL_DAY, p0 = night && a === TUNNEL ? tunnelLight(stage - 1) : p1;
      TA.set(p0.a).lerp(cA.set(p1.a), fade); TB.set(p0.b).lerp(cB.set(p1.b), fade);
      wallU.uBody.value.set(night ? 0x1c2040 : 0x9d968a);
      ringU.uSolid.value = night ? 0 : 0.9;
      cA.set(night ? 0x0b0d1c : 0x7d786f); U.uVault.value.set(cA.r, cA.g, cA.b, U.uVault.value.w);
      return night ? mix(4) : 1;
      rainU.uC.value.setRGB(night ? 0.62 : 0.8, night ? 0.74 : 0.86, 1);
    },
    /** how far INSIDE the tunnel the car is, 0 … 1: eased over THE PORTAL's own metres in the tunnel's first stage, whole from the next (and
     *  in a run the lab starts inside) → the first tunnel stage's crossfade runs on it — the sky turns as the car goes in, not on the bridge */
    enter(stage, idx, from) {
      const t = stage > 20 || (stage === 20 && from >= 20) ? 1 : stage === 20 && I[1] >= 0 ? Math.max(0, Math.min(1, (idx - I[1] + 16) / 70)) : 0;
      return (S[DST.inside] = t * t * (3 - 2 * t));
    },
    /** the tunnel's first sample (the view's road found THE PORTAL) · −1: none known */
    tunnelAt(k) { I[1] = k; },
    tunnelFrom: () => I[1],
    /** is the road's sample k inside the tunnel? → 0 no · 1 both walls · 2 the LEFT one open (a window) · 3 the right one */
    wallsAt(k, stage, from) {
      if (stage < 20 || (stage === 20 && from < 20 && (I[1] < 0 || k < I[1]))) return 0;
      const m = k * 0.5, w = m % TUN.winEvery;
      return w >= TUN.winAt && w < TUN.winAt + TUN.win ? 2 + (Math.floor(m / TUN.winEvery) & 1) : 1;
    },
    /**
     * ONE FRAME: the drawn record `d` (DR its fields), the look, the run's seed, the car's place + its forward (three's axes), the lamps' factor,
     * the chase record (cars.js#CH), the song's place in its beat (0 … 1; −1 none), the soft level, the frame's number.
     */
    frame(d, DR, night, seed, cx, cz, fx, fz, headK, CH, beat, softL, softOn) {
      const t = d[DR.t], dt = d[DR.dt], idx = d[DR.idx];
      // THE STORM: the rain (in with the district's weight) · THE LIGHTNING (a slow swell; reduced motion: a faint one) + its thunder's cue
      const rainK = W[STORM]; S[DST.rain] = rainK;
      rain.visible = rainK > 0.02 && softOn;
      if (rain.visible) { const n = RAIN.n[softL < 0 ? 0 : softL > 2 ? 2 : softL]; rainG.instanceCount = Math.round(n * (reduced ? 0.5 : 1)); rainU.uA.value = RAIN.a[night ? 0 : 1] * rainK; }
      let fl = 0;
      if (rainK > 0.5 && d[DR.run] === 1) {
        boltAt(t, seed, BO);
        const dtb = t - BO[0], win = Math.floor(t / 9);
        fl = boltLight(dtb) * BO[3] * (reduced ? 0.25 : 1);
        U.uFlash.value.y = BO[1];
        if (dtb >= BO[2] && dtb < BO[2] + 0.5 && I[0] !== win) { I[0] = win; S[DST.thunders]++; S[DST.thK] = BO[3]; S[DST.thPan] = BO[1] * 2 - 1; }
      }
      S[DST.flash] = fl; U.uFlash.value.x = fl;
      // THE TUNNEL: the vault behind everything, the strips' breath (the song's beat — two beats a breath; none: a slow one of its own),
      // the headlights + the cop on the walls, a window's light
      U.uVault.value.w = S[DST.inside];
      if (S[DST.inside] > 0) {
        const ph = beat >= 0 ? beat / 2 : t / (CALM.beat * 2);
        wallU.uPulse.value = reduced ? 0.9 : breathe(ph);
        wallU.uCar.value.set(cx, cz, fx, fz); wallU.uHead.value = night ? headK : 0;
        const ca = CH ? CH[0] * CH[4] : 0, u = t * 1.3;
        if (ca > 0.01) wallU.uCop.value.set(CH[1], -CH[2], ca * (0.5 + 0.5 * Math.cos(u * Math.PI * 2)), ca * (0.5 - 0.5 * Math.cos(u * Math.PI * 2))); else { wallU.uCop.value.z = 0; wallU.uCop.value.w = 0; }
        // THE WINDOWS TO THE CITY: the wall's own gap + the vault letting the city through on that side — eased in + out (never a snap)
        const m = idx * 0.5, wm = m % TUN.winEvery, near = wm > TUN.winAt - 60 && wm < TUN.winAt + TUN.win + 14 ? 1 : 0, sd = Math.floor(m / TUN.winEvery) & 1, k = 1 - Math.exp(-dt * 5);
        U.uWin.value.x += ((near && !sd ? 1 : 0) - U.uWin.value.x) * k; U.uWin.value.y += ((near && sd ? 1 : 0) - U.uWin.value.y) * k;
      } else { U.uWin.value.set(0, 0); }
      rings.visible = rings.count > 0; ringsGlow.visible = rings.visible && night && softL > 0;
    },
    /** the soft pass is hidden whole (deep in the tunnel, no window near): the view may skip drawing it */
    softHidden: () => S[DST.inside] >= 1 && U.uWin.value.x < 0.004 && U.uWin.value.y < 0.004,
    size(w, h) { U.uAsp.value = w / h; },
    fog(near, far) { wallU.uFog.value.set(near, far); },
    reset() { I[0] = -1; I[1] = -1; S[DST.thunders] = 0; S[DST.inside] = 0; S[DST.flash] = 0; U.uFlash.value.x = 0; U.uWin.value.set(0, 0); rings.count = 0; ringsGlow.count = 0; },
    info: () => ({ district: S[DST.d], weights: Array.from(W), rain: rain.visible ? rainG.instanceCount : 0, flash: S[DST.flash], thunders: S[DST.thunders], inside: S[DST.inside], tunnelAt: I[1], rings: rings.count, vault: U.uVault.value.w, win: [U.uWin.value.x, U.uWin.value.y],
      orb: U.uOrb.value.w, dry: U.uDry.value.w, cloud: U.uK.value, pulse: wallU.uPulse.value, skies: { night: tex.night.filter(Boolean).length, day: tex.day.filter(Boolean).length }, pending: pend.length }),
    dispose() { ringG.dispose(); rainG.dispose(); wallM.dispose(); wallGlowM.dispose(); rings.material.dispose(); ringsGlow.material.dispose(); rain.material.dispose(); for (const l of ['night', 'day']) for (const t of tex[l]) if (t) t.dispose(); },
  };
  return D;
}
