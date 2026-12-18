// SIDEWAYS — THE WEATHER ZONES ON SCREEN (Dec 17 — docs/sideways.md "THE WEATHER ZONES"; THE DISTRICTS' file, Dec 16, redone as WEATHER).
// A VIEW's file (three.js comes as its first argument): everything a zone draws that CLEAR does not — the view (view.js) asks it WHICH sky
// + palette a stage wears and lets it run its own pieces a frame. THE LESSON (the owner): the camera looks DOWN at the road — scenery
// beside it never read; what read was WEATHER: on the screen, over the road, moving. So a zone = its ATMOSPHERE:
//   NEON FOG   THE BANK — a thick glowing sheet under the deck (the SOFT PASS: a third of the pixels, it is soft anyway) + THE MIST — ONE
//              thin sheet rolling over the road itself (two reads of a small noise picture made here)
//   SNOW       THE SNOWFIELD under the deck (the water's own shader, dry + white) + THE FLAKES — ONE instanced draw of small quads that
//              streak past the camera as the car drives, glittering in the headlights
//   THE STORM  the RAIN (ONE instanced draw of thin streaks — heavier now) · LIGHTNING = districts.js#boltAt (a slow swell that lights
//              the WHOLE screen — never a strobe) + its thunder's cue · the cars' tire spray is cars.js's
//   THE TUNNEL its walls' shader, THE RINGS overhead, THE PORTAL, the vault behind it all, THE WINDOWS TO THE CITY — and THE WEATHER
//              STOPS DEAD AT THE PORTAL (a streak past its plane is not drawn; the rain's level is 0 the moment the car is under it)
// LOOK ONLY — and THE FAIRNESS RULE, in code: the road, the cars, the barrier + the lane markings are never touched here;
//   · THE MIST is drawn BEFORE the cars' lamps + the fire and is CUT OUT of every car, the barrier's tops, the ramp's chevrons + the lane
//     call's arrows (the view's stencil): cars + their lights always cut through it; over the road band it never passes MIST.road
//   · THE FLAKES thin to SNOW.lane of their number over the lane ahead of the car (the picture's own strip from the car up the road)
//   · THE FLASH adds at most FLASH.k of light to a pixel — the road's colours stay
import { DISTRICT_SKY, DISTRICT_REV } from './district-data.js';
import { districtOf, FOG, SNOW, STORM, TUNNEL, tunnelLight, TUNNEL_DAY, boltAt, boltLight, breathe, CALM, DST } from './districts.js';
import { bakeShape } from './world.js';

const SKY_URL = 'assets/sideways/sky/', IDS = ['', 'fog', 'snow', 'storm'];
/** what a zone changes beside its sky: the clouds' share · THE SNOWFIELD under the deck (no water) · rain · fog · snow */
const LOOK = [[1, 0, 0, 0, 0], [0.5, 0, 0, 1, 0], [0.4, 1, 0, 0, 1], [1, 0, 1, 0, 0], [0.7, 0, 0, 0, 0]];
/** THE TUNNEL CITY's own haze (the fog's colour on its road + walls): the vault's dark by night, warm light by day — its sky, water,
 *  clouds + towers are THE CITY's own (seen through its windows only: the neon skyline as DOWNTOWN shows it) */
const TUN_HAZE = { night: 0x10142a, day: 0xcdb892 };
export { DST };
/** THE TUNNEL's shape (metres): the ledge beside the barrier · the wall's reach + rise past it · THE RINGS: how high, how thick · a WINDOW
 *  every `winEvery` m, `win` m long, on alternate sides · THE PORTAL stands this many samples past the entrance bridge's end · the most
 *  rings in the window · by DAY a ring every `ringDay` m (the night's: districts.js#CALM.ring — approved as it is) */
export const TUN = Object.freeze({ ledge: 3.4, reach: 12, rise: 0.74, ringH: 12.5, ringT: 0.5, winEvery: 420, winAt: 300, win: 46, portal: 12, rings: 14, ringDay: 24 });
/** THE DAY TUNNEL (the owner, Dec 17: "a tube, not grey racetrack walls"): warm tile, BRIGHT warm strips, a ring twice as often, and
 *  beyond the wall a clean warm dark (NO GREY VOID — never a banded haze). [night, day] — the night's numbers are Dec 16's, untouched:
 *  the walls' body · the vault · the strips' edges, inner … outer (ledge · slope) · their gain · their wash on the wall · how far the wall's top
 *  melts into the vault · the vault's slow bands (night only) · the rings' body by day */
export const TUBE = Object.freeze({ body: [0x1c2040, 0xcbb588], vault: [0x0b0d1c, 0x1c1611], s1: [[0.03, 0.065], [0.046, 0.1]], s2: [[0.011, 0.024], [0.023, 0.05]], gain: [0.7, 1.5], wash: [1, 0.85], top: [0, 1], bands: [0.3, 0], solid: [0, 0.94] });
/** THE RAIN (heavier — Dec 17): streaks a soft level (the lowest tier drops them first), their box round the camera's target (m), a
 *  streak's length + width (m), its fall (m/s), its light [night, day] */
export const RAIN = Object.freeze({ n: [140, 260, 440], box: [52, 30, 70], len: 3.4, w: 0.13, fall: [-6, -34, 5], a: [0.4, 0.3] });
/** THE SNOW: flakes a soft level · their box (m) · a flake's radius (m) · its fall + drift (m/s) · `streak` = the seconds of its own path
 *  a flake is drawn along (it streaks past as the car drives; a dot when the car stands) · its light [night, day] · THE FAIRNESS RULE —
 *  `lane`: the share of the flakes kept over the lane ahead of the car · `laneR`: that strip's half width, inner … outer (of the
 *  picture's height) · `laneM`: how far up the road it reaches (m) · `beam`: the headlights' reach (m) — flakes glitter there by night */
export const SNOWFALL = Object.freeze({ n: [170, 320, 540], box: [64, 46, 96], r: 0.2, fall: [2.6, -4.2, 1.2], streak: 0.018, a: [0.92, 0.95], lane: 0.3, laneR: [0.05, 0.12], laneM: 60, beam: 24 });
/** THE BANK (under the deck, the soft pass) + THE MIST (over the road): the bank's height (m) + its body's alpha · the mist's height (m),
 *  its second layer's (it slides faster: the fog has depth), its wind (m/s) · THE FAIRNESS RULE — `road`: the mist's alpha over the road
 *  band, floor … ceiling [night, day] (a third at the very most: the lane markings always read) */
export const MIST = Object.freeze({ bankY: -7, bank: [0.8, 0.98], y: 1.6, hi: 11, wind: [5.5, 2.4], road: Object.freeze({ night: [0.04, 0.33], day: [0.04, 0.3] }), size: [640, 760], ahead: 96 });
/** THE LIGHTNING ON THE WHOLE SCREEN: the most light a bolt adds to a pixel [night, day] · its colour · the sky's own lift */
export const FLASH = Object.freeze({ k: [0.26, 0.15], c: [0.72, 0.82, 1], hemi: 0.5 });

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
// |v| 0 … 1 the ledge, 1 … 2 the slope]). The twin in the glow's pass = its lights alone (SW_GLOW). The numbers a LOOK changes are
// uniforms (TUBE): the night's are Dec 16's own — its picture is the approved one, to the pixel.
const WALL_V = 'varying vec2 vW; varying vec3 vP; varying float vD; void main() { vW = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }';
const WALL_F = `uniform vec3 uA; uniform vec3 uB; uniform vec3 uBody; uniform vec3 uHaze; uniform float uNight; uniform float uPulse; uniform vec4 uCar; uniform float uHead; uniform vec4 uCop; uniform vec2 uFog;
uniform float uRing; uniform vec4 uStrip; uniform vec4 uTube; uniform vec3 uVaultC;
varying vec2 vW; varying vec3 vP; varying float vD;
void main() {
  float v = abs(vW.y), side = step(0.0, vW.y);
  vec3 lc = mix(uA, uB, side);
  // THE LIGHT STRIPS: one along the ledge, one where the slope begins (tubes 12 m long) — they breathe with the beat · THE RIBS: a ring's foot
  // (THE FAIRNESS RULE: by NIGHT thin lines, dimmer than the barrier's own tubes beside them — the road's edge stays the brightest line
  //  on screen; by DAY the edge is paint + a kerb, never a light: the strips are WIDE + warm — the tube's own lamps)
  float s1 = 1.0 - smoothstep(uStrip.x, uStrip.y, abs(v - 0.5)), s2 = 1.0 - smoothstep(uStrip.z, uStrip.w, abs(v - 1.05));
  float tube = 0.55 + 0.45 * smoothstep(0.02, 0.05, abs(fract(vW.x / 12.0) - 0.5) * 2.0 - 0.02);
  float rib = exp(-pow((fract(vW.x / uRing + 0.5) - 0.5) * uRing / 0.38, 2.0)) * step(1.0, v) * (1.0 - 0.7 * (v - 1.0));
  vec3 light = (lc * (s1 * 0.8 + s2 * 0.62) * tube + mix(uB, uA, side) * rib * 0.5) * uPulse * uTube.y;
  #ifdef SW_GLOW
  gl_FragColor = vec4(light * uNight * 0.45, 1.0);
  #else
  // the wall: panels (a seam every 6 m), darker up the slope; its strips' wash; the headlights ahead of the car; the cop's red + blue round him
  float seam = smoothstep(0.0, 0.06, abs(fract(vW.x / 6.0) - 0.5) * 2.0 - 0.01);
  vec3 c = uBody * (0.55 + 0.45 * (1.0 - smoothstep(0.5, 2.0, v))) * (0.8 + 0.2 * seam) * (0.9 + 0.1 * step(0.5, fract(v * 2.5 + 0.25)));
  c += lc * (exp(-abs(v - 0.5) * 5.0) * 0.1 + exp(-abs(v - 1.05) * 6.0) * 0.14) * uPulse * uTube.z;
  vec2 dp = vP.xz - uCar.xy; float ahead = dot(dp, uCar.zw), off = length(dp - uCar.zw * ahead);
  c += vec3(1.0, 0.9, 0.66) * uHead * 0.42 * smoothstep(-3.0, 9.0, ahead) * exp(-max(ahead, 0.0) / 24.0) * exp(-pow(max(off - 6.0, 0.0) / 8.0, 2.0));
  float dc = distance(vP.xz, uCop.xy);
  c += (vec3(1.0, 0.08, 0.1) * uCop.z * (1.0 - side) + vec3(0.15, 0.35, 1.0) * uCop.w * side) * exp(-dc * dc / 620.0) * 0.8;
  c = mix(c + light, uHaze, smoothstep(uFog.x, uFog.y, vD));
  // (THE DAY TUBE — NO GREY VOID: the wall's top melts into the vault's own clean dark: the lit tube ends in a fade, never a grey slab's edge)
  c = mix(c, uVaultC, uTube.x * smoothstep(1.3, 2.0, v));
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
// ---- THE WEATHER STOPS DEAD AT THE PORTAL: uClip = the portal's plane (xz normal · its offset · on) — a streak / a flake past it is not drawn
const CLIP_GLSL = 'uniform vec4 uClip; float swOut(vec3 p) { return uClip.w > 0.5 && uClip.x * p.x + uClip.y * p.z + uClip.z > 0.0 ? 0.0 : 1.0; }';
// THE RAIN: a streak = a thin quad along the fall, wrapped round the camera's target (its head bright, its tail gone)
const RAIN_V = `attribute vec4 aBase; uniform vec3 uCam; uniform float uT; uniform vec3 uFall; uniform vec3 uBox; uniform vec2 uSize; varying vec2 vQ; varying float vK;
${CLIP_GLSL}
void main() {
  vec3 p = aBase.xyz + uFall * (uT * aBase.w);
  p.xz = mod(p.xz - uCam.xz + 0.5 * uBox.xz, uBox.xz) - 0.5 * uBox.xz + uCam.xz; p.y = mod(p.y, uBox.y);
  vec3 w = p - normalize(uFall) * (uv.y * uSize.x * aBase.w) + vec3(position.x * uSize.y, 0.0, 0.0);
  vQ = uv; vK = swOut(p); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const RAIN_F = 'uniform vec3 uC; uniform float uA; varying vec2 vQ; varying float vK; void main() { gl_FragColor = vec4(uC * (uA * vK * (1.0 - vQ.y) * (1.0 - abs(vQ.x * 2.0 - 1.0))), 1.0); }';
// THE SNOW: a flake = a small soft quad drawn along a moment of ITS OWN PATH ACROSS THE PICTURE (its fall + drift against the camera's
// own motion: it streaks past as the car drives, a dot when it stands). THE FAIRNESS RULE: over the lane ahead of the car (uLane: the
// picture's strip from the car up the road) only SNOWFALL.lane of the flakes are kept — each flake's own number decides, softly (no pop).
// By night a flake in the headlights' reach GLITTERS (uBeam; a slow twinkle of its own — a dot, never the screen).
const seg = 'float swSeg(vec2 p, vec2 a, vec2 b) { vec2 ab = b - a; float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0); return length(p - a - ab * t); }';
const SNOW_V = `attribute vec4 aBase; uniform vec3 uCam; uniform float uT; uniform vec3 uFall; uniform vec3 uVel; uniform vec3 uBox; uniform vec2 uSize; uniform float uAsp;
uniform vec4 uLane; uniform vec4 uBeam; uniform vec3 uThin; uniform float uGlit;
varying vec2 vQ; varying float vA; varying float vG;
${CLIP_GLSL}
${seg}
void main() {
  float h1 = fract(aBase.w * 7.31), h2 = fract(aBase.w * 91.7);
  vec3 p = aBase.xyz + uFall * (uT * (0.7 + 0.6 * h1));
  p.x += sin(uT * 0.9 + h2 * 40.0) * 0.7;
  p.xz = mod(p.xz - uCam.xz + 0.5 * uBox.xz, uBox.xz) - 0.5 * uBox.xz + uCam.xz; p.y = mod(p.y, uBox.y);
  vec3 rel = uFall - uVel;
  vec4 c0 = projectionMatrix * viewMatrix * vec4(p, 1.0), c1 = projectionMatrix * viewMatrix * vec4(p - rel * uSize.y, 1.0);
  vec2 s0 = c0.xy / c0.w, s1 = c1.xy / max(c1.w, 0.01);
  vec2 dir = (s1 - s0) * vec2(uAsp, 1.0); float len = length(dir); dir = len > 1e-5 ? dir / len : vec2(0.0, 1.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  float r = uSize.x * aBase.w * (0.5 + 1.15 * h1 * h1) * projectionMatrix[1][1] / c0.w;   // (most of them small, a few big ones)
  vec2 q = mix(s0, s1, uv.y) * vec2(uAsp, 1.0) + nrm * (position.x * 2.0 * r) + dir * ((uv.y * 2.0 - 1.0) * r);
  // the lane ahead: thin (a flake's own number against the share kept there — eased over a sixth: never a pop)
  vec2 sp = s0 * vec2(uAsp, 1.0);
  float lane = smoothstep(uThin.x, uThin.y, swSeg(sp, uLane.xy, uLane.zw)), keep = mix(uThin.z, 1.0, lane);
  vA = clamp((keep - h2) * 6.0 + 1.0, 0.0, 1.0) * swOut(p) * step(0.0, c0.w);
  vG = uGlit * (1.0 - smoothstep(uThin.x, uThin.y * 1.5, swSeg(sp, uBeam.xy, uBeam.zw))) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uT * (5.0 + 4.0 * h1) + h2 * 60.0), 3.0));
  vQ = vec2(position.x + 0.5, uv.y);
  gl_Position = vec4(q / vec2(uAsp, 1.0) * c0.w, c0.z, c0.w);
}`;
const SNOW_F = `uniform vec3 uC; uniform float uA; varying vec2 vQ; varying float vA; varying float vG;
void main() { float e = 1.0 - abs(vQ.x * 2.0 - 1.0), a = uA * vA * smoothstep(0.0, 0.7, e) * smoothstep(0.0, 0.3, vQ.y) * (1.0 - smoothstep(0.7, 1.0, vQ.y));
  if (a < 0.004) discard;
  // (the colour goes to the picture's own space BEFORE its alpha: a premultiplied light must not be brightened twice)
  gl_FragColor = vec4(linearToOutputTexel(vec4(uC, 1.0)).rgb * a + vec3(1.0, 0.96, 0.84) * (a * vG * 1.6), a);
}`;
// ---- NEON FOG. THE BANK (the soft pass — under the deck): a thick sheet of slow billows, lit from inside by the stage's own neon pair by
// night (the city under it), milk-pale by day; the towers rise out of it (it tests the soft pass's depth), the far of it melts into the haze.
const FOG_V = 'varying vec3 vW; varying float vD; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }';
const BANK_F = `uniform sampler2D tF; uniform float uT; uniform float uK; uniform vec3 uBase; uniform vec3 uA; uniform vec3 uB; uniform vec3 uHaze; uniform vec2 uFog; uniform float uNight; uniform vec2 uWind; uniform vec2 uBody;
varying vec3 vW; varying float vD;
void main() {
  vec2 p = vW.xz;
  // (three reads, at the soft pass's own small size: the billows · their detail · the big slow zones the colours live in)
  vec3 n1 = texture2D(tF, p * 0.0058 + uWind * (uT * 0.0011)).rgb;
  vec3 n2 = texture2D(tF, p * 0.0173 - uWind.yx * (uT * 0.0021) + n1.gb * 0.06).rgb;
  vec3 n0 = texture2D(tF, p * 0.0017 + uWind * (uT * 0.0002) + 0.31).rgb;
  float bank = smoothstep(0.3, 0.72, n1.r * 0.66 + n2.g * 0.34);
  vec3 pair = mix(uA, uB, smoothstep(0.42, 0.58, n0.b));
  float pool = smoothstep(0.42, 0.8, n0.r * 0.62 + n1.g * 0.46);
  // NIGHT: a dark body, its billows' tops paler — and THE CITY GLOWING UP THROUGH IT in pools of the pair's two colours
  // DAY: milk, its billows' tops white, a breath of the pair's pastel in the pools
  vec3 night = uBase * (0.45 + 1.25 * bank) + pair * pool * (0.1 + 0.52 * bank + 0.2 * n2.r);
  vec3 day = mix(mix(uBase * 0.5, pair, 0.3 + 0.5 * pool) * (0.8 + 0.3 * n2.b), mix(vec3(1.0), pair, 0.2 + 0.3 * pool), smoothstep(0.1, 0.9, bank) * (0.72 + 0.28 * n2.r));
  vec3 c = mix(mix(day, night, uNight), uHaze, 0.8 * smoothstep(uFog.x, uFog.y, vD));
  gl_FragColor = vec4(c, uK * mix(uBody.x, uBody.y, bank));
  #include <colorspace_fragment>
}`;
// THE MIST (the main picture — OVER the road): ONE sheet a little above the deck; its second read is the same noise where the eye's ray
// is `hi` metres higher (nearer the camera: it slides faster as the car drives — the fog has depth). Its alpha over the road band is held
// between uRoad.x … uRoad.y (THE FAIRNESS RULE); the cars, the road's edge + its signals are cut out of it (the stencil).
const MIST_F = `uniform sampler2D tF; uniform float uT; uniform float uK; uniform vec3 uTint; uniform vec3 uA; uniform vec3 uB; uniform float uNight; uniform vec2 uWind; uniform vec2 uRoad; uniform vec3 uEye; uniform vec2 uHi;
varying vec3 vW; varying float vD;
void main() {
  vec2 p = vW.xz;
  vec3 n1 = texture2D(tF, p * 0.0071 + uWind * (uT * 0.0024)).rgb;
  float d = n1.r;
  vec3 n2 = n1.gbr;
  if (uHi.y > 0.5) { n2 = texture2D(tF, (p + (uEye.xz - p) * uHi.x) * 0.0041 - uWind.yx * (uT * 0.0015) + 0.37).rgb; d = n1.r * 0.5 + n2.g * 0.62 + (n1.b - 0.5) * 0.22; }
  d = smoothstep(0.4, 0.72, d);
  float a = uK * mix(uRoad.x, uRoad.y, d) * (1.0 - smoothstep(230.0, 330.0, vD));
  // (pale + only a breath of the pair: a veil over the road, never a tint of it)
  vec3 c = mix(uTint, mix(uA, uB, smoothstep(0.35, 0.65, n2.b)), mix(0.26, 0.24, uNight)) * (0.86 + 0.28 * d);
  gl_FragColor = vec4(linearToOutputTexel(vec4(c, 1.0)).rgb * a, a);   // (its colour in the picture's own space BEFORE the alpha: the veil is exactly its alpha)
}`;
// THE FLASH (the lightning on the WHOLE screen): one soft sheet of light ADDED over the picture, brightest toward the bolt's side of the sky
const FLASH_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FLASH_F = 'uniform vec3 uC; uniform vec2 uF; varying vec2 vUv; void main() { gl_FragColor = vec4(uC * (uF.x * (0.62 + 0.38 * exp(-pow((vUv.x - uF.y) / 0.6, 2.0))) * (0.8 + 0.2 * vUv.y)), 1.0); }';

/** the backdrop's extra lines (view.js#BACK_F reads them): THE LIGHTNING in the sky's band · THE VAULT (the tunnel — by night its slow dark
 *  bands as approved; by day ONE clean warm dark: uVaultK = the bands' depth) */
export const BACK_PARS = 'uniform vec2 uFlash; uniform vec4 uVault; uniform float uVaultK; uniform vec2 uWin; uniform float uAsp; uniform float uT;';
export const BACK_SKY = `
  { float fl = uFlash.x * exp(-pow((vUv.x - uFlash.y) / 0.5, 2.0)); sky = sky * (1.0 + 2.2 * fl) + vec3(0.42, 0.52, 0.7) * fl * 0.55; soft *= 1.0 + 0.8 * uFlash.x; }`;
export const BACK_END = `
  if (uVault.a > 0.004) { float open = mix(uWin.x, uWin.y, smoothstep(0.4, 0.6, vUv.x)); c = mix(c, uVault.rgb * (1.0 - uVaultK + uVaultK * cos(top * 30.0 + uT * 0.7)), uVault.a * (1.0 - open)); }`;
/** the water's extra lines (view.js#WATER_F): THE SNOWFIELD (the ground under the deck in SNOW — soft drifts off the ripple map, no mirror;
 *  a fine sparkle where two ripples cross: the moon's / the sun's on the snow) */
export const WATER_PARS = 'uniform vec4 uDry;';
export const WATER_DRY = `
  if (uDry.a > 0.004) { vec2 dn = texture2D(tN, vW.xz * 0.0036).xy * 2.0 - 1.0, dm = texture2D(tN, vW.zx * 0.013).xy * 2.0 - 1.0; c = mix(c, mix(uDry.rgb * (1.0 + dn.x * 0.2 + dn.y * 0.12 + dm.x * 0.08), refl, 0.14 * up) + uSun * (0.1 * smoothstep(0.55, 0.9, dm.x * dn.y * 4.0 + dm.y)), uDry.a); }`;

/** THE NOISE the fog reads: a small tileable picture made HERE, behind the opening (never loaded, never in a run) — r · g · b = three
 *  layers of soft billows (value noise that wraps, four octaves), each stretched to its whole range */
export function fogNoise(n = 128) {
  const px = new Uint8Array(n * n * 4), f = new Float32Array(n * n);
  const hash = (x, y, s) => { let h = (Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(s, 0x9e3779b1)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; return (h >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t);
  for (let ch = 0; ch < 3; ch++) {
    let lo = 1e9, hi = -1e9;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let v = 0, amp = 0.5;
      for (let o = 0, cells = 4; o < 4; o++, cells *= 2, amp *= 0.5) {
        const gx = x / n * cells, gy = y / n * cells, x0 = Math.floor(gx), y0 = Math.floor(gy), tx = sm(gx - x0), ty = sm(gy - y0), x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells, s = ch * 17 + o * 5 + 1;
        v += amp * ((hash(x0, y0, s) * (1 - tx) + hash(x1, y0, s) * tx) * (1 - ty) + (hash(x0, y1, s) * (1 - tx) + hash(x1, y1, s) * tx) * ty);
      }
      f[y * n + x] = v; if (v < lo) lo = v; if (v > hi) hi = v;
    }
    for (let i = 0; i < n * n; i++) px[i * 4 + ch] = Math.round((f[i] - lo) / (hi - lo) * 255);
  }
  for (let i = 0; i < n * n; i++) px[i * 4 + 3] = 255;
  return px;
}

/**
 * createDistricts(THREE, { scene, soft, ride, timeU, nightU, hazeU, camU, neon, SKY, skyTex, loadPicture, upload, reduced }) → the zones' pieces.
 * `soft` = the soft pass's own scene (THE BANK lies there) · `ride` puts a twin in the glow's pass (the view's own rule: a twin has ITS
 * OWN material) · `neon` = the view's pair (a · b by night, da · db the day's pastels — the very Color objects: a change is a few numbers).
 */
export function createDistricts(THREE, { scene, soft, ride, timeU, nightU, hazeU, camU, neon, SKY, skyTex, loadPicture, upload, reduced = false }) {
  const S = new Float64Array(DST.n), W = new Float64Array(5), BO = new Float64Array(4), tex = { night: [null, null, null, null], day: [null, null, null, null] };
  // (I: [0] the bolt whose thunder was called (its window) · [1] the tunnel's first sample (−1 unknown) · [2] 1 = the portal's plane is known ·
  //  [3] the stage painted · [4] the look painted, 1 = night)
  const I = new Int32Array([-1, -1, 0, -1, 1]), asked = { night: [null, null, null, null], day: [null, null, null, null] };
  // (K: the zone's levels as painted — [0] fog · [1] snow · [2] rain (the storm's weight))
  const K = new Float64Array(3), PL = new Float64Array(4);   // (PL: THE PORTAL's place x, z + the road's way on there x, z)
  const OUT = { rec: null, tex: null, haze: 0 };
  const cA = new THREE.Color(), cB = new THREE.Color();
  // ---- the uniforms the view's own shaders read (the backdrop, the water, the clouds)
  const U = { uFlash: { value: new THREE.Vector2(0, 0.5) }, uVault: { value: new THREE.Vector4(0, 0, 0, 0) }, uVaultK: { value: TUBE.bands[0] },
    uWin: { value: new THREE.Vector2(0, 0) }, uAsp: { value: 0.46 }, uDry: { value: new THREE.Vector4(0.8, 0.6, 0.4, 0) }, uK: { value: 1 } };
  const clipU = { value: new THREE.Vector4(0, -1, 0, 0) }, velU = { value: new THREE.Vector3() }, eyeU = { value: new THREE.Vector3(0, 64, 40) }, windU = { value: new THREE.Vector2(...MIST.wind) };
  // ---- THE TUNNEL: the walls' two materials (the picture's + the glow twin's), THE RINGS
  const TA = new THREE.Color(), TB = new THREE.Color();
  const wallU = { uA: { value: TA }, uB: { value: TB }, uBody: { value: new THREE.Color() }, uHaze: hazeU, uNight: nightU, uPulse: { value: 1 }, uCar: { value: new THREE.Vector4(0, 0, 0, -1) }, uHead: { value: 0 },
    uCop: { value: new THREE.Vector4(0, 0, 0, 0) }, uFog: { value: new THREE.Vector2(140, 360) },
    uRing: { value: CALM.ring }, uStrip: { value: new THREE.Vector4(...TUBE.s1[0], ...TUBE.s2[0]) }, uTube: { value: new THREE.Vector4(0, TUBE.gain[0], TUBE.wash[0], 0) }, uVaultC: { value: new THREE.Color() } };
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
  // ---- THE RAIN + THE SNOW: ONE instanced draw each (its count = the soft level's; 0 = not drawn)
  const PRE = { transparent: true, depthWrite: false, depthTest: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  const drops = (n, box, seed) => {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), b = new Float32Array(n * 4);
    g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    let s = seed; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    for (let i = 0; i < n; i++) { b[i * 4] = rnd() * box[0]; b[i * 4 + 1] = rnd() * box[1]; b[i * 4 + 2] = rnd() * box[2]; b[i * 4 + 3] = 0.75 + rnd() * 0.5; }
    g.setAttribute('aBase', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = 0;
    return g;
  };
  const rainG = drops(RAIN.n[2], RAIN.box, 4711);
  const rainU = { uCam: camU, uT: timeU, uFall: { value: new THREE.Vector3(...RAIN.fall) }, uBox: { value: new THREE.Vector3(...RAIN.box) }, uSize: { value: new THREE.Vector2(RAIN.len, RAIN.w) }, uC: { value: new THREE.Color(0.72, 0.82, 1) }, uA: { value: 0 }, uClip: clipU };
  const rain = new THREE.Mesh(rainG, new THREE.ShaderMaterial({ vertexShader: RAIN_V, fragmentShader: RAIN_F, uniforms: rainU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }));
  rain.frustumCulled = false; rain.renderOrder = 6; rain.visible = false; scene.add(rain);
  const snowG = drops(SNOWFALL.n[2], SNOWFALL.box, 90210);
  const snowU = { uCam: camU, uT: timeU, uFall: { value: new THREE.Vector3(...SNOWFALL.fall) }, uVel: velU, uBox: { value: new THREE.Vector3(...SNOWFALL.box) }, uSize: { value: new THREE.Vector2(SNOWFALL.r, reduced ? 0 : SNOWFALL.streak) }, uAsp: U.uAsp,
    uLane: { value: new THREE.Vector4(0, -9, 0, -9) }, uBeam: { value: new THREE.Vector4(0, -9, 0, -9) }, uThin: { value: new THREE.Vector3(SNOWFALL.laneR[0] * 2, SNOWFALL.laneR[1] * 2, SNOWFALL.lane) }, uGlit: { value: 0 },
    uC: { value: new THREE.Color(1, 1, 1) }, uA: { value: 0 }, uClip: clipU };
  const snow = new THREE.Mesh(snowG, new THREE.ShaderMaterial({ vertexShader: SNOW_V, fragmentShader: SNOW_F, uniforms: snowU, side: THREE.DoubleSide, ...PRE }));   // (a quad laid on the picture has no facing)
  snow.frustumCulled = false; snow.renderOrder = 6; snow.visible = false; scene.add(snow);
  // ---- NEON FOG: the noise (made here), THE BANK under the deck (the soft pass), THE MIST over the road (the main picture, cut out of the cars)
  const noise = new THREE.DataTexture(fogNoise(128), 128, 128, THREE.RGBAFormat);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.magFilter = THREE.LinearFilter; noise.minFilter = THREE.LinearMipmapLinearFilter; noise.generateMipmaps = true; noise.needsUpdate = true;
  const pairA = { value: neon.a }, pairB = { value: neon.b };
  const bankU = { tF: { value: noise }, uT: timeU, uK: { value: 0 }, uBase: { value: new THREE.Color() }, uA: pairA, uB: pairB, uHaze: hazeU, uFog: wallU.uFog, uNight: nightU, uWind: windU, uBody: { value: new THREE.Vector2(...MIST.bank) } };
  const bank = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: FOG_V, fragmentShader: BANK_F, uniforms: bankU, transparent: true, depthWrite: false, depthTest: true, fog: false }));
  bank.position.y = MIST.bankY; bank.frustumCulled = false; bank.renderOrder = -2; bank.visible = false; soft.add(bank);
  const mistU = { tF: { value: noise }, uT: timeU, uK: { value: 0 }, uTint: { value: new THREE.Color() }, uA: pairA, uB: pairB, uNight: nightU, uWind: windU, uRoad: { value: new THREE.Vector2(...MIST.road.night) }, uEye: eyeU, uHi: { value: new THREE.Vector2(0, 1) } };
  const mist = new THREE.Mesh(new THREE.PlaneGeometry(MIST.size[0], MIST.size[1]).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: FOG_V, fragmentShader: MIST_F, uniforms: mistU, ...PRE,
    // (THE FAIRNESS RULE: never over a car, the road's edge, the ramp's chevrons, the lane call's arrows — whatever wrote the view's stencil)
    stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilWriteMask: 0 }));
  mist.position.y = MIST.y; mist.frustumCulled = false; mist.renderOrder = 1.5; mist.visible = false; scene.add(mist);
  // ---- THE FLASH: the lightning's light on the whole screen (drawn only while a bolt is alight)
  const flashU = { uC: { value: new THREE.Color(...FLASH.c) }, uF: { value: new THREE.Vector2(0, 0.5) } };
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: FLASH_V, fragmentShader: FLASH_F, uniforms: flashU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }));
  flash.frustumCulled = false; flash.renderOrder = 7; flash.visible = false; scene.add(flash);

  /** a zone's sky of a look → fetched, decoded off the frame, on the GPU when it lands (behind the opening: the view's warm awaits it) */
  function ask(look, d) {
    if (!asked[look][d]) asked[look][d] = loadPicture(`${SKY_URL}${DISTRICT_SKY[IDS[d]][look].file}?v=${DISTRICT_REV}`).then(im => { tex[look][d] = upload(im, true, false, true); }, () => { asked[look][d] = null; });
    return asked[look][d];
  }
  const D = {
    S, U, W, TA, TB, rings, ringsGlow, rain, snow, bank, mist, flash, wallM, wallGlowM, wallU, ringSideA, ringSide,
    /** the sky a stage wears → OUT.rec (its palette: top · mid · hor · sun · sea + its horizon) · OUT.tex (null = not on the GPU yet) ·
     *  OUT.haze (the fog's colour: the sky at its horizon — the tunnel's own) */
    sky(look, stage) {
      const d = districtOf(stage);
      if (d === 0 || d === TUNNEL) { const i = d ? (look === 'night' ? 3 : 0) : ((stage % 4) + 4) % 4; OUT.rec = SKY[look][i]; OUT.tex = skyTex[look][i]; }
      else { OUT.rec = DISTRICT_SKY[IDS[d]][look]; OUT.tex = tex[look][d]; }
      OUT.haze = d === TUNNEL ? TUN_HAZE[look] : OUT.rec.hor;
      return OUT;
    },
    /** behind the opening: the look's three zone skies, each on the GPU as it lands (→ the promises the view's warm awaits — NOTHING is
     *  loaded or uploaded in a run: a crossfade into a zone only mixes two pictures that are there; one that will not load leaves the
     *  sky before it standing) */
    warm(look) { return [1, 2, 3].map(d => ask(look, d)); },
    /** THE STAGE's PAINT (the view's paintStage, a stage / a fade's change): the zone's own share of the palette — the weights, the
     *  clouds, the snowfield, the fog's + the snow's + the rain's levels, the tunnel's lights → the clouds' own light (1 = the sky's) */
    paint(look, stage, fade, rec) {
      const a = districtOf(stage - 1), b = districtOf(stage), night = look === 'night', n = night ? 0 : 1;
      W.fill(0); W[a] += 1 - fade; W[b] += fade; I[3] = stage; I[4] = night ? 1 : 0; S[DST.d] = b;
      const La = LOOK[a], Lb = LOOK[b], mix = i => La[i] + (Lb[i] - La[i]) * fade;
      U.uK.value = mix(0); U.uDry.value.w = mix(1); K[2] = mix(2); K[0] = mix(3); K[1] = mix(4);
      // THE SNOWFIELD: the snow sky's own ground colour (it is the only zone with one — the colour never fades, its share does)
      cA.set(DISTRICT_SKY.snow[look].sea); U.uDry.value.set(cA.r, cA.g, cA.b, U.uDry.value.w);
      // NEON FOG: the bank's dark (its sky's ground) + the mist's own tint (the sky's middle, lifted) · the pair: the neon by night, its pastels by day
      bankU.uBase.value.set(DISTRICT_SKY.fog[look].sea);
      mistU.uTint.value.set(DISTRICT_SKY.fog[look].mid).lerp(cA.set(0xffffff), night ? 0.3 : 0.8);
      pairA.value = night ? neon.a : neon.da; pairB.value = night ? neon.b : neon.db;
      mistU.uRoad.value.set(...MIST.road[look]);
      snowU.uC.value.setRGB(night ? 0.86 : 1, night ? 0.92 : 1, 1); rainU.uC.value.setRGB(night ? 0.72 : 0.84, night ? 0.82 : 0.9, 1);
      flashU.uC.value.setRGB(...FLASH.c);
      // THE TUNNEL's lights: the stage's pair (the pair before it still fading out through a GEAR UP inside) — white-gold by day
      const p1 = night ? tunnelLight(stage) : TUNNEL_DAY, p0 = night && a === TUNNEL ? tunnelLight(stage - 1) : p1;
      TA.set(p0.a).lerp(cA.set(p1.a), fade); TB.set(p0.b).lerp(cB.set(p1.b), fade);
      // (THE TUBE: the night's numbers are Dec 16's — approved as it is; the day's: warm tile, bright strips, a clean dark beyond the wall)
      wallU.uBody.value.set(TUBE.body[n]); wallU.uStrip.value.set(TUBE.s1[n][0], TUBE.s1[n][1], TUBE.s2[n][0], TUBE.s2[n][1]); wallU.uTube.value.set(TUBE.top[n], TUBE.gain[n], TUBE.wash[n], 0);
      wallU.uRing.value = night ? CALM.ring : TUN.ringDay; wallU.uVaultC.value.set(TUBE.vault[n]);
      ringU.uSolid.value = TUBE.solid[n]; U.uVaultK.value = TUBE.bands[n];
      cA.set(TUBE.vault[n]); U.uVault.value.set(cA.r, cA.g, cA.b, U.uVault.value.w);
      // → how lit the clouds under the deck are: THE STORM's are storm clouds by day too (never a white puff in a black sky)
      return night ? 1 : 1 - 0.56 * K[2];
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
    /** THE PORTAL's place (x, z) + the road's way on there (fx, fz) — THE WEATHER STOPS DEAD at this plane: a streak, a flake, a car's
     *  spray past it is not drawn */
    portalAt(x, z, fx, fz) { PL[0] = x; PL[1] = z; PL[2] = fx; PL[3] = fz; I[2] = 1; clipU.value.set(fx, fz, -(fx * x + fz * z), 1); },
    /** is the point (x, z) out in the weather? (never past THE PORTAL's plane — the cars' spray asks) */
    outside: (x, z) => I[2] === 0 || I[3] > 20 || PL[2] * (x - PL[0]) + PL[3] * (z - PL[1]) <= 0,
    /** is the road's sample k inside the tunnel? → 0 no · 1 both walls · 2 the LEFT one open (a window) · 3 the right one */
    wallsAt(k, stage, from) {
      if (stage < 20 || (stage === 20 && from < 20 && (I[1] < 0 || k < I[1]))) return 0;
      const m = k * 0.5, w = m % TUN.winEvery;
      return w >= TUN.winAt && w < TUN.winAt + TUN.win ? 2 + (Math.floor(m / TUN.winEvery) & 1) : 1;
    },
    /**
     * ONE FRAME: the drawn record `d` (DR its fields), the look, the run's seed, the car's place + its forward (three's axes), the lamps' factor,
     * the chase record (cars.js#CH), the song's place in its beat (0 … 1; −1 none), the soft level, the weather drawn at all (never in the
     * share card's hero frame), and `X` — the picture's own numbers this frame: [0 … 2] the camera's place · [3, 4] the camera target's
     * velocity (m/s, x · z) · [5 … 8] THE LANE AHEAD on the picture (the car → the road `laneM` on; x across in screen HEIGHTS, y up) ·
     * [9, 10] the headlights' far end (the same frame).
     */
    frame(d, DR, night, seed, cx, cz, fx, fz, headK, CH, beat, softL, softOn, X) {
      const t = d[DR.t], dt = d[DR.dt], idx = d[DR.idx], lv = softL < 0 ? 0 : softL > 2 ? 2 : softL, run = d[DR.run] === 1;
      // THE WEATHER STOPS DEAD AT THE PORTAL: in the tunnel's entrance stage the storm's weather is WHOLE on the outside of the portal's
      // plane (the streaks past it are not drawn) and gone the moment the car is under it — never a fade through the wall
      const known = I[2] === 1 && I[3] <= 20, entering = known && I[3] === 20, under = entering && !D.outside(cx, cz);
      const rainK = entering ? (idx < I[1] + 130 ? 1 : 0) : K[2];
      S[DST.rain] = under ? 0 : rainK; S[DST.fog] = K[0]; S[DST.snow] = K[1];
      clipU.value.w = known ? 1 : 0;
      rain.visible = rainK > 0.02 && softOn;
      if (rain.visible) { rainG.instanceCount = Math.round(RAIN.n[lv] * (reduced ? 0.5 : 1)); rainU.uA.value = RAIN.a[night ? 0 : 1] * rainK; }
      // THE SNOW: the flakes (their streak = the camera's own motion), thin over the lane ahead, glittering in the headlights by night
      snow.visible = K[1] > 0.02 && softOn;
      if (snow.visible) {
        snowG.instanceCount = Math.round(SNOWFALL.n[lv] * (reduced ? 0.5 : 1)); snowU.uA.value = SNOWFALL.a[night ? 0 : 1] * K[1];
        velU.value.set(X[3], 0, X[4]);
        snowU.uLane.value.set(X[5], X[6], X[7], X[8]); snowU.uBeam.value.set(X[5], X[6], X[9], X[10]); snowU.uGlit.value = night ? Math.min(1, headK) : 0;
      }
      // NEON FOG: the bank under the deck, the mist over the road (its second layer dropped at the lowest soft level — the fairness rule never)
      bank.visible = K[0] > 0.02; mist.visible = K[0] > 0.02 && softOn;
      if (bank.visible) {
        bankU.uK.value = K[0]; mistU.uK.value = K[0];
        bank.position.x = Math.round(camU.value.x / 40) * 40; bank.position.z = Math.round(camU.value.z / 40) * 40;
        mist.position.x = camU.value.x; mist.position.z = camU.value.z - MIST.ahead;
        eyeU.value.set(X[0], X[1], X[2]); mistU.uHi.value.set((MIST.hi - MIST.y) / Math.max(1, X[1] - MIST.y), lv > 0 ? 1 : 0);
        windU.value.set(MIST.wind[0] * (reduced ? 0.4 : 1), MIST.wind[1] * (reduced ? 0.4 : 1));
      }
      // THE LIGHTNING (a slow swell; reduced motion: a faint one) + its thunder's cue — never under the tunnel's roof
      let fl = 0;
      if (rainK > 0.5 && run && !under) {
        boltAt(t, seed, BO);
        const dtb = t - BO[0], win = Math.floor(t / 9);
        fl = boltLight(dtb) * BO[3] * (reduced ? 0.25 : 1);
        U.uFlash.value.y = BO[1];
        if (dtb >= BO[2] && dtb < BO[2] + 0.5 && I[0] !== win) { I[0] = win; S[DST.thunders]++; S[DST.thK] = BO[3]; S[DST.thPan] = BO[1] * 2 - 1; }
      }
      S[DST.flash] = fl; U.uFlash.value.x = fl;
      // … ON THE WHOLE SCREEN: one sheet of light added over the picture (drawn only while a bolt is alight)
      flash.visible = fl > 0.004 && softOn;
      if (flash.visible) flashU.uF.value.set(fl * FLASH.k[night ? 0 : 1], BO[1]);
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
    /** the zone's levels now: [0] fog · [1] snow · [2] the storm's weight (the cars' lamps bloom in the fog, their tires spray in the rain) */
    levels: K,
    /** the rain where the CARS are (their spray): the storm's weight — the plane's test is `outside` */
    wet: () => (I[3] === 20 && I[2] === 1 ? 1 : K[2]),
    /** a ring every … metres in this look (the night's: approved as it is · the day's: twice as often) */
    ringEvery: night => (night ? CALM.ring : TUN.ringDay),
    /** the soft pass is hidden whole (deep in the tunnel, no window near): the view may skip drawing it */
    softHidden: () => S[DST.inside] >= 1 && U.uWin.value.x < 0.004 && U.uWin.value.y < 0.004,
    size(w, h) { U.uAsp.value = w / h; },
    fog(near, far) { wallU.uFog.value.set(near, far); },
    reset() { I[0] = -1; I[1] = -1; I[2] = 0; clipU.value.w = 0; S[DST.thunders] = 0; S[DST.inside] = 0; S[DST.flash] = 0; U.uFlash.value.x = 0; U.uWin.value.set(0, 0); rings.count = 0; ringsGlow.count = 0; flash.visible = false; },
    info: () => ({ district: S[DST.d], weights: Array.from(W), rain: rain.visible ? rainG.instanceCount : 0, snow: snow.visible ? snowG.instanceCount : 0, fog: K[0], mist: mist.visible, bank: bank.visible, flakes: K[1], rainK: S[DST.rain],
      flash: S[DST.flash], flashOn: flash.visible, thunders: S[DST.thunders], inside: S[DST.inside], tunnelAt: I[1], clip: clipU.value.w, portalKnown: I[2], rings: rings.count, vault: U.uVault.value.w, win: [U.uWin.value.x, U.uWin.value.y],
      ground: U.uDry.value.w, cloud: U.uK.value, pulse: wallU.uPulse.value, mistRoad: [mistU.uRoad.value.x, mistU.uRoad.value.y], lane: [snowU.uLane.value.x, snowU.uLane.value.y, snowU.uLane.value.z, snowU.uLane.value.w],
      skies: { night: tex.night.filter(Boolean).length, day: tex.day.filter(Boolean).length } }),
    dispose() { ringG.dispose(); rainG.dispose(); snowG.dispose(); noise.dispose(); wallM.dispose(); wallGlowM.dispose(); rings.material.dispose(); ringsGlow.material.dispose(); rain.material.dispose(); snow.material.dispose();
      bank.geometry.dispose(); bank.material.dispose(); mist.geometry.dispose(); mist.material.dispose(); flash.geometry.dispose(); flash.material.dispose(); for (const l of ['night', 'day']) for (const t of tex[l]) if (t) t.dispose(); },
  };
  return D;
}
