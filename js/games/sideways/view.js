// SIDEWAYS — THE VIEW (docs/sideways.md "THE VIEW" · "THE SKY" · "THE WORLD" — every piece's whole story there): three.js (0.160, the
// READABLE build — the page's import map). A VIEW only: it reads the engine's road (the ring's integers) + the drawn car, and decides nothing. …
import * as THREE from 'three';
import { MASK, ensure, JUMP_RAMP, JUMP_GAP, laneCallAt } from './course.js';
import { createTraffic, HUD_GLSL, hudUniforms, CH_N } from './cars.js';
import { createGems } from './gemview.js';
import { poseOf, HIT_BACK, CH_STAGE, CH_LIFT, CH_ROLL, CH_PITCH, WRECK } from './carsee.js';
import { chaseCop, TRAFFIC_MAX } from './traffic.js';
import { FP, A16, DS, JUMP, RING, KINDS, CHASE as COP_CHASE, STAGES, COL } from './tuning.js';
import { SKY, SKY_W, SKY_H, CLOUD_ATLAS } from './sky-data.js';
import { LAMP_HEAD, FACE, SIGN_SCALE } from './props.js';
import { bridgeAt, towerAt, neonAt, BR, TW as TWR, TOWER_EVERY, NEON_PAIRS, REACH, BRIDGE_SAMPLES as BRIDGE_SPAN } from './scenery.js';
import { createBlocks, bridgeTemplates, towerTemplates, windowTexture, DECO_V, DECO_F, DECO_GLOW_F, BRIDGE_MAX, SKY_MAX, SKY_FLOOR, NEONS, WATER_Y, FOOT_GLSL, FAN, glsl3, cityAt, CITY } from './world.js';
import { createFx, FXN, FX_FILE, STREAK_HOW } from './fx.js';
import { POD_DOWN, CAR_GLSL, BEAM } from './car.js';
import { SUN, SUN_DAY, SHADOW, SHADOW_GLSL, carShadowAt, leanTo, leanStep, leanLift, SUNSET } from './light.js';
import { ranged } from './ranges.js';
import { createDistricts, FADE_GLSL, BACK_PARS, BACK_SKY, CITY_BACK_F, CITY_WATER_F, WATER_PARS, WATER_DRY, DST, TUN, FLASH, SNOWFALL, DAY_ZONES } from './district-view.js';
import { TUNNEL_FROM, TUNNEL, districtOf, CALM as SLOW } from './districts.js';
import { DISTRICT_SKY, DISTRICT_REV } from './district-data.js';
import { NUKE, NK, nukeNew, nukeOff, nukeLight, nukeCut, nukeStep, nukeUniforms, NUKE_GLSL } from './nuke.js';

const TAU = Math.PI * 2, RAD_A = TAU / A16, STEP_M = DS / FP;
const BACK = 96, FRONT = 448, NS_WIN = BACK + FRONT, CHUNK = 8;      // the ribbon's window: 48 m behind … 224 m ahead; a new one every 4 m
/** `?road=static`: ONE long window laid once at the start (1.5 km) — a test switch, never the game */
const NS_STATIC = 3072;
/** THE SHARE CARD's HERO FRAME: how much of the picture's width (at the card box's shape) it shows round the car */
const SHOT_ZOOM = 0.58;
/** the hero frame centres this far (m) behind the car's middle: car + THE BURST at its tail, in the middle of the card */
const SHOT_TAIL = 1.6;
/** THE ROAD IN SLICES: the NEXT window is built a slice a frame into the OTHER set of buffers; the frame that needs it only swaps the two */
const RS_NONE = -(1 << 30);
/** THE SOFT LEVELS: [the soft pass, the night's glow] as shares of the CSS size; 2 = the default; the AUTO rule steps DOWN these first. All made behind the opening */
export const SOFT = Object.freeze([Object.freeze([0.62, 0.5]), Object.freeze([0.8, 0.75]), Object.freeze([1, 1])]);
/** the day's shadow filter: three.js's soft one reads the shadow map SIXTEEN times a pixel of road; this is the same 2 × 2 box
 *  with the texel's own weights — FOUR reads, an edge one texel soft (≈ 2 px of a 3× phone) */
const SHADOW_4 = `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			vec2 uv = shadowCoord.xy * shadowMapSize - 0.5;
			vec2 f = fract( uv );
			uv = ( floor( uv ) + 0.5 ) * texelSize;
			shadow = mix( mix( texture2DCompare( shadowMap, uv, shadowCoord.z ), texture2DCompare( shadowMap, uv + vec2( texelSize.x, 0.0 ), shadowCoord.z ), f.x ),
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, texelSize.y ), shadowCoord.z ), texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ), f.x ), f.y );
		`;
const SHADOW_RE = /#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)[\s\S]*?(?=#elif defined\( SHADOWMAP_TYPE_VSM \))/;
let SHADOW_SOFT = null;                                             // (three.js's own chunk, kept: `?gpu=p3a` puts it back)
const SHOULDER = 1.6, WALL_H = 0.95, WALL_T = 0.55, DECK_T = 2.2;
/** THE DAY ROAD: THE KERB (its width, a block's length, m) · tint = the sky's share of the deck · kerb × the side's neon · line · lip (m) + shade = the contact line · sheen × the stage's sun */
export const KERB_W = 0.95, KERB_BLOCK = 1.6;
export const DAY_ROAD = Object.freeze({ tint: 0.2, kerb: Object.freeze([1.08, 1.12, 1.42]), white: Object.freeze([0.98, 1.0, 1.16]), line: Object.freeze([1, 0.98, 1.16]), lip: 0.16, shade: 0.62, sheen: 0.1 });     // metres: the edge line → the barrier; the barrier; the deck
const PIER_EVERY = 64, MAX_PIERS = 24, MAX_PARTS = MAX_PIERS * 3;
/** how far the foam reaches round a pier's foot (m) */
const FOAM = 2.2;
const PIER_FOOT = -44;                                                // (a pier's foot: deep in the clouds — it fades out long before)
const SKY_URL = 'assets/sideways/sky/', WATER_URL = 'assets/freefall/fx/water-normal.webp', ART_REV = 1, SKY_REV = { night: 2, day: 2 };
/** THE TITLE's picture: THE LOGO · THE FIRE's sprites (the atlas) */
const TITLE_URL = 'assets/sideways/title/', WORLD_REV = 1, FX_URL = 'assets/sideways/fx/', FX_REV = 1;
/** THE LOGO: the build's crop of the owner's picture, px (its own size — it is never drawn larger) · the most it is wide on a wide window (CSS px) */
export const LOGO = Object.freeze({ w: 1266, h: 274, file: 'logo.webp', most: 640 });
const ROAD_URL = 'assets/sideways/road/', ROAD_REV = 1;
/** a tile of the asphalt · of the concrete, metres (real-world scale: the pictures are a few metres of ground) */
const TILE_A = 5, TILE_C = 3;
/** THE STREET LAMPS: one a side every LAMP_EVERY samples (48 m), the two sides staggered · THE SIGNS: its foot below the deck's line, metres */
const LAMP_EVERY = 96, MAX_LAMPS = 16, MAX_SIGNS = 40, SIGN_Y = -0.6, SIGN_HALF = SIGN_SCALE / 2;
/** a sign faces the oncoming car — but only this share of the road's heading: the rest of the way it turns to the camera (which never turns), so its arrows read */
const SIGN_YAW = 0.4;
const V_TOP = (DECK_T + WALL_H) / TILE_C, V_T = WALL_T / TILE_C, V_IN = WALL_H / TILE_C;      // (the walls' own v, in tiles)
/** the most of the screen's height the sky band may take (an upright phone's is ≈ a fifth — the picture at its real size across the screen) */
const BAND_MAX = 0.26;
/** the drawn car's record (a Float64Array of DRAWN.n): where each number sits. what THE FIRE reads: `held` (0 | 1 — the thumb as … */
export const DRAWN = Object.freeze({ x: 0, y: 1, h: 2, v: 3, idx: 4, spd: 5, out: 6, t: 7, dt: 8, stage: 9, fade: 10, held: 11, lat: 12, hw: 13, tick: 14, pf: 15, gears: 16, run: 17, ot: 18, side: 19, ft: 20, hid: 21, otick: 22, nm: 23, nms: 24, nmk: 25, hx: 26, hy: 27, sk: 28, skl: 29, skw: 30, ju: 31, jr: 32, jn: 33, jt: 34, jl: 35, why: 36, ch: 37, cg: 38, cid: 39, ct0: 40, cte: 41, ces: 42, chn: 43, cwn: 44, cwid: 45, cwt: 46, gm: 47, gg: 48, rev: 49, sun: 50, n: 51 });   // sun the road corners cleared, eased · rev the engine's revs 0 … 1 · gm + gg the gems grabbed, the latest · cwn cwid cwt THE SHAKE's wrecks, his car, its tick · ch cg cid ct0 cte ces chn THE CHASE (on, THE GAP, his car, start, end, …) · ju jr jn jt jl THE JUMP (flight, ramp, landings, ticks)
/** the course is built this many samples past the drawn car: every stage's exit is known (traffic.js's PRUNE) before its cars can be on screen */
const VIEW_BUILD = 1200;
const LAMPLIGHT = 0xffdc9c;
/** THE JUMP's LOOK (docs/sideways.md "JUMPS" — the picture only: the engine flies the car flat along the road; the view lifts it). … */
export const JUMP_LOOK = Object.freeze({ h: 2.4, rampH: 0.95, lean: 0.11, bounce: 0.09, camLift: 0.09, thump: 0.3, edgeW: 16, arrowM: 6.5, arrowL: 3.4, arrowW: 0.62, markFrom: 30 });
const ARROWS_MAX = 18;
export const CHASER = Object.freeze({ near: 4.9, far: 12.5, ease: 3, blend: 0.9, peel: 1.6, peelM: 34, peelSide: 3.2, ram: 4.4, ramS: 0.22, path: 512, hold: 3 });
/** a car's height off the deck `u` of the way through its flight (0 … 1): off the lip's height, an arc, down on the far deck */
export const jumpLift = u => JUMP_LOOK.rampH * (1 - u) + 4 * JUMP_LOOK.h * u * (1 - u);
const RAMP_M = JUMP_RAMP * DS / FP;
/** THE CHASE LIGHTS: a pulse every CHASE_M metres of tube, running up the road CHASE_HZ of them a second past a point */
const CHASE_M = 14, CHASE_HZ = 4.3;
/** THE CRASH's camera: a thing `d` metres below the deck is seen d / tan(58°) further down the screen — the target slides that far, so
 *  the falling car stays where it was on the screen (it only gets smaller) */
const DROP_K = 0.6;
export const LEAN_FROM = 32, LEAN_AHEAD = 6, LEAN_REACH = 0.8;
export const CAM_FEEL = Object.freeze({ gear: 0.065, gearS: 0.6, nuke: -0.075, nukeS: 0.8, rise: 0.1, near: 0.32, nearGap: 0.6 });
/** a kick's envelope at t s after it (A its size): up over `rise` (eased out), then smoothly back to 0 by `dur` — 0 outside */
export function camKick(t, A, dur, rise = CAM_FEEL.rise) {
  if (!(t >= 0) || t >= dur) return 0;
  if (t < rise) { const u = t / rise; return A * (1 - (1 - u) * (1 - u)); }
  const u = (t - rise) / (dur - rise);
  return A * (1 - u * u * (3 - 2 * u));
}
/** YOUR BEST's line: gold */
const BEST_GOLD = 'vec3(1.0, 0.52, 0.06)';
/** THE WAVE: how far its front travels while the sky crossfades, in bridge lengths */
const WAVE = 3;

/** THE NUCLEAR WORLD: what lies beside + behind the road by its own light and dark, a zone each (clear, fog, snow, storm, tunnel): the light (its root) that is the darkest violet · the one that is the lightest */
const NUKE_RANGE = {
  night: [[0.03, 0.52], [0.17, 0.55], [0.08, 0.56], [0.03, 0.36], [0, 1]],
  day: [[0.18, 0.6], [0.62, 0.87], [0.58, 0.86], [0.1, 0.38], [0, 1]],
};
/** the wall of light's core at the car, pt · the walls' own violets (linear, before their light) */
const NUKE_TALL = 26, NUKE_WALL = { night: [0.09, 0.03, 0.42], day: [0.06, 0.03, 0.9] };
const LOOKS = {
  day: {
    // (THE SUNSET: a warm dark road, one plum barrier for every pair, a rose stone bridge)
    hemiSky: 0xffe2d2, hemiGround: 0x7a6a9c, hemi: 1.5, sun: 2.7, sunColor: 0xffcf9a,
    road: 0xa692c8, wall: 0x5b4668, pier: 0x8a6a90, trim: 0x8a6a94, bridge: 0xe2b3b0, bridgeTrim: 0x8e4a62,
    asK: 1.15, concK: 1.75, pole: 0x9a6f86, glass: 0xf4efe2, dark: 0x1c1d26, body: 0xffffff, titleBack: 0.6,
  },
  night: {
    hemiSky: 0x7a76d6, hemiGround: 0x2a1a4a, hemi: 2.1, sun: 0.9, sunColor: 0x9aa6ff,
    road: 0x8d88bd, wall: 0x5a5590, pier: 0x3d3868, tower: 0x6f66c4, cable: 0xff5fd0,
    asK: 1.25, concK: 1.7, pole: 0x4a4580, glass: LAMPLIGHT, dark: 0x0b0a14, body: 0x5a4aa8, titleBack: 0.8,
  },
};

/** THE SHADOW under your car, on the ground AND in a jump (light.js#SHADOW; uShade: its middle x, z from the car's · its strength · 1 = by day): the last word on the road's
 *  colour; never in the sun's map: one shape, never two. The ramp's shader asks the same (`y` m over the deck, uShadeR a metre) */
const lin1 = v => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)), INK = `vec3(${[16, 8, 0].map(s => lin1((SHADOW.ink >> s & 255) / 255).toFixed(5)).join(', ')})`;   // (the shadow's own colour, linear)
const CAR_SHADE = `uniform vec2 uCar; uniform vec2 uCarF; uniform vec4 uShade; uniform vec2 uShadeH; uniform vec2 uShadeR;
${SHADOW_GLSL}
float carShade(vec3 p) { vec2 d = p.xz - uCar - uShade.xy + uShadeR * p.y; return uShade.z * swShade(vec2(dot(d, vec2(-uCarF.y, uCarF.x)), dot(d, uCarF)), uShadeH); }`;
/** the road by day in TUNNEL CITY, on the screen: its asphalt · its lines */
export const CITY_ROAD = Object.freeze({ road: 0x2a2140, line: 0xb8a9d6 });
const ROAD_PARS = `varying vec3 vLane; varying vec3 vRW;
uniform vec3 uTint; uniform vec3 uSunC; uniform float uSheen;
uniform float uNight; uniform float uGloss; uniform float uAsK; uniform vec2 uBest; uniform vec3 uNA0; uniform vec3 uNB0; uniform vec3 uNA1; uniform vec3 uNB1; uniform vec4 uWave;
uniform float uTun; float swPaint = 0.0; float swRough = 0.7; float swKin = 0.0; vec3 swGold = vec3(0.0);
${CAR_SHADE}
${NUKE_GLSL}`;
const ROAD_SHADE = `
if (uTun > 0.0) { float tx = 1.0;
  #ifdef USE_MAP
  tx = clamp(0.55 + 0.45 * sampledDiffuseColor.g / 0.2, 0.78, 1.25);
  #endif
  vec3 cr = mix(${glsl3(CITY_ROAD.road)} * tx * (1.0 - 0.28 * smoothstep(0.2, 0.4, abs(vLane.x) - vLane.y)), ${glsl3(CITY_ROAD.line)}, swPaint) + swGold;
  outgoingLight = mix(outgoingLight, mix(cr, outgoingLight * vec3(0.6, 0.6, 0.7), swKin), uTun); }
if (uNa.z + uNb.w > 0.0) {   // (THE NUCLEAR MOMENT: in the dark the lines + the kerb stay lit; behind the wall the asphalt glows violet, toward each barrier in its own colour)
  float nr = swRow(), nk = swIn(nr), nf = vLane.y + 1.0, nt = 1.0, keep = max(swPaint, swKin);
  #ifdef USE_MAP
  nt = clamp(0.4 + 0.6 * sampledDiffuseColor.g / 0.2, 0.6, 1.5);
  #endif
  vec3 nl = vec3(0.069, 0.392, 1.0), nv = vec3(0.527, 0.0742, 1.0);
  vec3 n = mix(vec3(0.062, 0.0105, 0.29), vec3(0.0887, 0.0144, 0.3916), uNight) * nt + nl * 0.42 * exp(-(vLane.x + nf) / 1.9) + nv * 0.42 * exp(-(nf - vLane.x) / 1.9);
  n = mix(mix(n, vec3(0.672, 0.838, 1.0), swPaint), mix(vLane.x < 0.0 ? nl : nv, vec3(0.75, 0.88, 1.0), step(0.5, fract(vLane.z / 4.0))), swKin) + swGold;
  outgoingLight = swLight(mix(outgoingLight * mix(1.0, ${Math.pow(NUKE.k[0], 2.2).toFixed(4)}, uNb.w * (1.0 - keep)), n, nk), nr);
}
if (uShade.z > 0.0) {
  float sk = carShade(vec3(vRW.x, 0.0, vRW.z));
  #if NUM_DIR_LIGHTS > 0
  if (uShade.w > 0.5) { float full = max(BRDF_Lambert(diffuseColor.rgb).g * directionalLights[0].color.g * saturate(dot(normal, directionalLights[0].direction)), 1e-4); sk *= 0.5 + 0.5 * clamp(reflectedLight.directDiffuse.g / full, 0.0, 1.0); }
  #endif
  outgoingLight = mix(outgoingLight, ${INK}, sk);
}
#include <opaque_fragment>`;
const ROAD_PAINT = `
#ifdef USE_MAP
  swRough = sampledDiffuseColor.a;
#endif
diffuseColor.a = 1.0; diffuseColor.rgb *= uAsK;
{
  float ad = abs(vLane.x), hw = vLane.y, aa = fwidth(vLane.x) * 1.1 + 0.008;
  diffuseColor.rgb *= mix(1.0, 0.6, smoothstep(hw + 0.2, hw + 0.2 + aa * 2.0, ad));                       // the shoulders: a shade darker
  float edge = 1.0 - smoothstep(0.21 - aa, 0.21 + aa, abs(ad - hw));                                          // THE EDGE LINES = the rule's edge
  float dash = (1.0 - smoothstep(0.125 - aa, 0.125 + aa, abs(ad - hw / 3.0))) * step(fract(vLane.z / 8.0), 0.5);
  swPaint = max(edge, dash * 0.9);
  diffuseColor.rgb = mix(diffuseColor.rgb, uNight < 0.5 ? vec3(${DAY_ROAD.line.join(', ')}) : diffuse, swPaint);
}
if (uNight < 0.5) {
  float ad = abs(vLane.x), foot = vLane.y + ${SHOULDER.toFixed(1)}, aa = fwidth(vLane.x) * 1.1 + 0.008;
  float hue = max(max(uTint.r, uTint.g), max(uTint.b, 0.001));
  diffuseColor.rgb *= mix(vec3(1.0), uTint / hue, ${DAY_ROAD.tint.toFixed(2)} * (1.0 - swPaint));
  float kin = smoothstep(foot - ${KERB_W.toFixed(2)} - aa, foot - ${KERB_W.toFixed(2)} + aa, ad);
  float old = smoothstep(uWave.z - 0.1, uWave.z, (uWave.x - vRW.z) * uWave.y);
  vec3 side = vLane.x < 0.0 ? mix(uNA1, uNA0, old) : mix(uNB1, uNB0, old);
  float blk = step(0.5, fract(vLane.z / ${(KERB_BLOCK * 2).toFixed(1)}));
  swKin = kin; diffuseColor.rgb = mix(diffuseColor.rgb, mix(side * vec3(${DAY_ROAD.kerb.join(', ')}), vec3(${DAY_ROAD.white.join(', ')}), blk), kin);
  float lip = smoothstep(foot - ${DAY_ROAD.lip.toFixed(2)} - aa, foot - ${DAY_ROAD.lip.toFixed(2)} + aa, ad);
  diffuseColor.rgb *= 1.0 - ${DAY_ROAD.shade.toFixed(2)} * lip;
}`;
const ROAD_GLOSS = `
if (uNight > 0.5) {
  float foot = vLane.y + ${SHOULDER.toFixed(1)};
  float patchy = texture2D(map, vMapUv * 0.19 + 0.37).g;                       // (the asphalt's own picture, read large: the wet patches)
  vec2 wob = texture2D(normalMap, vNormalMapUv * 0.5).xy * 2.0 - 1.0;         // (… its bumps break the streaks up)
  float wet = (0.5 + 1.0 * smoothstep(0.36, 0.6, patchy)) * (1.0 + 2.4 * (0.7 - swRough)) * (0.85 + 0.7 * wob.y);
  float old = smoothstep(uWave.z - 0.1, uWave.z, (uWave.x - vRW.z) * uWave.y);          // (the tubes' own colours: the NEW pair behind the wave)
  vec3 g = mix(uNA1, uNA0, old) * 0.5 * exp(-(vLane.x + foot) / 2.3) + mix(uNB1, uNB0, old) * 0.5 * exp(-(foot - vLane.x) / 2.3);
  totalEmissiveRadiance += g * wet * uGloss * (1.0 - 0.6 * swPaint);
} else {
  // THE DAY's SHEEN — a soft glare of the stage's own sun on the deck, growing up the screen
  float up = uCar.y - vRW.z;
  float rough = 0.55 + 1.6 * (0.7 - swRough);
  totalEmissiveRadiance += uSunC * uSheen * smoothstep(-8.0, 70.0, up) * rough * (1.0 - 0.7 * swPaint);
}
// YOUR BEST: a glowing gold line across the road at the best run's distance (uBest.x: metres along; under 0 = none) — and, as the
// car passes it, the road AHEAD flashes gold (uBest.y: 1 → 0)
if (uBest.x > 0.0) {
  float bd = abs(vLane.z - uBest.x), onRoad = 1.0 - step(vLane.y + 0.2, abs(vLane.x));
  float line = (1.0 - smoothstep(0.3, 0.44, bd)) * onRoad, halo = exp(-bd / 2.4) * onRoad * (0.3 + 0.7 * uNight);
  diffuseColor.rgb *= 1.0 - 0.9 * line;                                              // (the line is GOLD by day too: the lit asphalt under it is taken out)
  swGold = ${BEST_GOLD} * (line * 1.0 + halo * 0.3);
  vec2 rb = vRW.xz - uCar; float ahb = dot(rb, uCarF);
  swGold += ${BEST_GOLD} * uBest.y * 0.6 * smoothstep(-2.0, 6.0, ahb) * exp(-max(ahb, 0.0) / 70.0) * (1.0 - 0.5 * swPaint); totalEmissiveRadiance += swGold;
}`;

// ---- THE CHEVRONS' picture (made once): the top row by day, the bottom row by night; TWO arrows pointing RIGHT (a left corner mirrors it)
function signTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const g = c.getContext('2d'), CW = 512, CH = 320;
  const cell = (cx, cy, bg, ink, rim) => {
    g.fillStyle = rim; g.fillRect(cx, cy, CW, CH);
    g.fillStyle = bg; g.fillRect(cx + 16, cy + 16, CW - 32, CH - 32);
    g.fillStyle = ink;
    for (let i = 0; i < 2; i++) {
      const x = cx + 62 + i * 200, y = cy + CH / 2, w = 190, h = 236, t = 100;
      g.beginPath(); g.moveTo(x, y - h / 2); g.lineTo(x + t, y - h / 2); g.lineTo(x + w, y); g.lineTo(x + t, y + h / 2); g.lineTo(x, y + h / 2); g.lineTo(x + w - t, y); g.closePath(); g.fill();
    }
  };
  cell(0, 0, '#ffd21f', '#0c0c10', '#0c0c10'); cell(CW, 0, '#e3242f', '#ffffff', '#ffffff');
  cell(0, CH, '#0b0a14', '#ffffff', '#3a3348'); cell(CW, CH, '#0b0a14', '#ff3355', '#2a2238');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
}

/** a picture, decoded OFF the frame (the upload is the warm-up's: view.warm) */
function loadPicture(url) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { if (im.decode) im.decode().then(() => res(im), () => res(im)); else res(im); };
    im.onerror = () => rej(new Error(`picture: ${url}`));
    im.src = url;
  });
}

// ---- the bloom: the glow layer at half size → blurred at a quarter → added over the picture
const QUAD_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const BLUR_F = `uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv;
void main() { vec3 c = texture2D(tMap, vUv).rgb * 0.227; c += (texture2D(tMap, vUv + uStep * 1.385).rgb + texture2D(tMap, vUv - uStep * 1.385).rgb) * 0.316;
  c += (texture2D(tMap, vUv + uStep * 3.231).rgb + texture2D(tMap, vUv - uStep * 3.231).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }`;
function createBloom(renderer) {
  const opt = { depthBuffer: false, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType };
  // (its first target HAS A DEPTH BUFFER: the occluders go in first, colour off — a glow is hidden exactly where its tube is) · a set of three A LEVEL
  const SETS = SOFT.map(() => [new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: true }), new THREE.WebGLRenderTarget(4, 4, opt), new THREE.WebGLRenderTarget(4, 4, opt)]);
  let a = SETS[2][0], b = SETS[2][1], c = SETS[2][2];
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera();
  quad.frustumCulled = false; qs.add(quad);
  const blur = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: BLUR_F, uniforms: { tMap: { value: null }, uStep: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false });
  const add = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: 'uniform sampler2D tMap; uniform float uK; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tMap, vUv).rgb * uK, 1.0); }',
    uniforms: { tMap: { value: null }, uK: { value: 1.25 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending });
  const black = new THREE.Color(0x000000), keep = new THREE.Color();
  return {
    /** `w` × `h` = the glow's full size (CSS px × the phone's ratio, 2 at the most); a level's set is its share of it. `old`: P3A's (one size) */
    size(w, h, old = false) {
      for (let l = 0; l < SETS.length; l++) {
        const k = old ? 1 : SOFT[l][1], W = Math.round(w * k), H = Math.round(h * k), S = SETS[l];
        S[0].setSize(Math.max(2, W >> 1), Math.max(2, H >> 1)); S[1].setSize(Math.max(2, W >> 2), Math.max(2, H >> 2)); S[2].setSize(Math.max(2, W >> 2), Math.max(2, H >> 2));
      }
    },
    /** THE SOFT LEVEL: the set the glow is drawn into from now on (made + drawn into behind the opening: nothing is allocated here) */
    level(l) { const S = SETS[l]; a = S[0]; b = S[1]; c = S[2]; },
    /** the offscreen passes BEFORE the main picture (JAYWALK's BLOOM SPLIT: a tiled GPU never breaks its canvas pass off). `scene` = the
     *  glow's own scene: the OCCLUDERS (depth only) + the TWINS */
    prepare(scene, cam) {
      const auto = renderer.autoClear;
      renderer.getClearColor(keep); const alpha = renderer.getClearAlpha();
      renderer.setClearColor(black, 1);
      renderer.setRenderTarget(a); renderer.clear();
      renderer.render(scene, cam);
      quad.material = blur;
      blur.uniforms.tMap.value = a.texture; blur.uniforms.uStep.value.set(1 / b.width, 0); renderer.setRenderTarget(b); renderer.render(qs, qc);
      blur.uniforms.tMap.value = b.texture; blur.uniforms.uStep.value.set(0, 1 / c.height); renderer.setRenderTarget(c); renderer.render(qs, qc);
      renderer.setRenderTarget(null); renderer.setClearColor(keep, alpha); renderer.autoClear = auto;
    },
    composite() {
      const auto = renderer.autoClear;
      quad.material = add; add.uniforms.tMap.value = c.texture;
      renderer.autoClear = false; renderer.render(qs, qc); renderer.autoClear = auto;
    },
    /** how much of the glow is added (1 = the look's own; NEON FOG lifts it: every light blooms through the fog) */
    gain(k) { add.uniforms.uK.value = 1.25 * k; },
    /** the glow target's height, px (the skyline's glow is cut at the screen's horizon line: its shader asks) */
    height: () => a.height,
    dispose() { for (const S of SETS) for (const t of S) t.dispose(); quad.geometry.dispose(); blur.dispose(); add.dispose(); },
  };
}

// ---- THE SKY: the two stages' pictures, mixed. `uv` = across the picture · rows from its top; `soft` = how much smaller a copy of it
// to read (a mipmap: the water's mirror is softer than the sky).
const SKY_FN = `uniform sampler2D tA; uniform sampler2D tB; uniform float uFade;
vec3 skyAt(vec2 uv, float soft) {
  vec2 c = vec2(clamp(uv.x, 0.002, 0.998), 1.0 - uv.y);
  // (between two GEAR UPs — nearly always — the stage's ONE picture is read, never both)
  #ifdef SW_ONE_SKY
  if (uFade >= 0.999) return texture2D(tB, c, soft).rgb;
  #endif
  return mix(texture2D(tA, c, soft).rgb, texture2D(tB, c, soft).rgb, uFade);
}`;
/** THE NUCLEAR SKY: night-1 in every zone, by day too — two copies shifted along the strokes, faded into each other (tFlow: red right, green down, blue how far a spot may move: none on the
 *  horizon), cooler than the picture. Its horizon is laid on this look's own row */
const NUKE_SKY = `uniform sampler2D tFlow; uniform sampler2D tNuke; uniform vec2 uVio;
vec3 swPic(vec2 u) { return texture2D(tNuke, vec2(clamp(u.x, 0.002, 0.998), 1.0 - u.y)).rgb; }
vec3 swSky(vec2 at) {
  at.y *= ${(SKY.night[0].horizon / SKY_H).toFixed(5)} / uHRow;
  vec3 f = texture2D(tFlow, vec2(at.x, 1.0 - at.y)).rgb; vec2 v = (f.rg - 0.502) * 2.8 * f.b * vec2(0.0385, 0.068);
  float p = uNg.y, q = fract(p + 0.5);
  vec3 c = mix(swPic(at - v * (q - 0.5)), swPic(at - v * (p - 0.5)), 1.0 - abs(2.0 * p - 1.0)); float l = dot(c, vec3(0.3, 0.5, 0.2));
  return mix(c, c * vec3(0.75, 0.9, 1.7) + vec3(0.12, 0.3, 1.32) * l + vec3(0.3, 0.45, 0.9) * smoothstep(0.12, 0.6, l), 0.7);
}`;
// THE BACKDROP: above the horizon line the picture at full sharpness, below it THE SOFT PASS. A grain of ± 1 level: a gradient never bands.
const BACK_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }';
const BACK_F = `${SKY_FN}
uniform sampler2D tSoft; uniform float uBand; uniform float uHRow; uniform float uTop; uniform vec3 uHaze; uniform vec4 uDisc; uniform vec3 uDiscC; uniform vec3 uDiscP; varying vec2 vUv;
uniform vec3 uSeam;
${NUKE_GLSL}
${NUKE_SKY}
${BACK_PARS}
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float top = 1.0 - vUv.y;
  vec2 at = vec2(vUv.x, uTop + min(top / uBand, 1.0) * (uHRow - uTop)); vec3 sky = skyAt(at, 0.0);        // (the band: the picture's rows uTop … the horizon)
  // (THE SUN, by day: drawn, never painted — it sinks with the road's corners. uDisc: its radius (of the width) · its middle (from the top) · the disc · its glow)
  float sunD = 9.0, sunY = 0.0;
  if (uDisc.w > 0.0) { vec2 q = vec2(vUv.x - 0.5, (uDisc.y - top) / uAsp) / uDisc.x; sunD = length(q); sunY = q.y; float o = max(sunD - 0.8, 0.0); sky += uDiscC * uDisc.w * (0.75 * exp(-o * 1.5) + 0.25 * exp(-o * 0.42)); }
  float sx = at.x * 0.99 + 0.005;   // (never into skyAt's clamp: there the step between two pixels is 0, the chip takes the SHARP picture — a light line down the screen's edge)
  vec3 soft = texture2D(tSoft, vUv).rgb, seam = uSeam.x > 0.0 ? skyAt(vec2(sx, uHRow - 0.02), 5.6) : vec3(0.0);
  // (by night no straight line: what lies under the horizon begins in the sky's own colour there — uSeam: how much, over what height)
  if (uSeam.x > 0.0 && top > uBand - 0.013) soft = mix(soft, seam, uSeam.x * exp(-max(top - uBand, 0.0) / uSeam.y));${BACK_SKY}
  // the horizon: the sky runs into the water over a short haze (the clouds dissolve into it — they never cover the sky)
  // (in the night's fog, snow and storm it ends AT the horizon: the band stops there, its last row smeared down read as a strip of upright blocks. In the clear that smear IS the skyline's reflection)
  float k = smoothstep(uBand - 0.012, uBand + (uSeam.x > 0.0 ? mix(0.02, 0.004, smoothstep(0.02, 0.035, uSeam.y)) : 0.02), top);
  vec3 c = mix(sky, soft, k);
  c += uHaze * exp(-abs(top - uBand) * 46.0) * 0.16;
  if (uGap.z > 0.0 && uGap.w > 0.0) { vec2 q = (vUv - uGap.xy) / uGap.zw; q.y *= q.y < 0.0 ? 1.3 : 1.0; c = mix(c, vec3(0.0035, 0.0018, 0.0125), max(1.0 - smoothstep(0.99, 1.05, length(q)), smoothstep(-0.03, 0.12, vUv.y - uGap.y) * (1.0 - smoothstep(0.72, 1.12, uGap.y)))); }   // (THE MOUTH: dark inside its ring, and beyond it as it comes near)
  if (uDisc.z > 0.0) { float px = fwidth(sunD); c = mix(c, mix(uDiscC, uDiscP, smoothstep(-0.55, 0.95, sunY)), uDisc.z * (1.0 - smoothstep(1.0 - px, 1.0 + px, sunD)) * (1.0 - smoothstep(uBand - 0.0008, uBand + 0.0008, top))); }
  if (uNa.z + uNb.w > 0.0) {   // (THE NUCLEAR MOMENT: violet by its own light and dark · dark under a jump's gap (uGap.w < 0) · the old sky stays dark until the painted one stands there)
    float kn = swIn(top), up = 1.0 - smoothstep(uBand - 0.003, uBand + 0.003, top);
    vec3 n = swVio(clamp((sqrt(dot(c, vec3(0.3, 0.5, 0.2))) - uVio.x) * uVio.y, 0.0, 1.0)) * mix(1.1, 0.5, smoothstep(uBand, 1.0, top)) + vec3(0.2, 0.035, 0.42) * exp(-max(top - uBand, 0.0) * 11.0);
    if (uGap.z > 0.0 && uGap.w < 0.0) { vec2 q = (vUv - uGap.xy) / uGap.zw; n = mix(vec3(0.005, 0.0017, 0.035), n, smoothstep(0.7, 1.9, length(q))); }
    if (uNg.y >= 0.0) { n = mix(n, swSky(at), up); kn = mix(kn, uNg.w, up); }
    c = swLight(mix(c * mix(1.0, ${Math.pow(NUKE.k[1], 2.2).toFixed(4)}, uNb.w), n, kn), top);
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb *= uDim;   // (THE MOUTH's black)
  gl_FragColor.rgb += (grain(gl_FragCoord.xy) - 0.5) * (2.0 / 255.0);
}`;

// ---- THE WATER (the soft pass): a plane far below; its ripples live in the WORLD, its picture is the SKY's, mirrored about the horizon line of the screen
const WATER_V = 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const WATER_F = `${SKY_FN}
uniform sampler2D tN; uniform float uBand; uniform float uHRow; uniform float uT; uniform float uNight;
uniform vec2 uRes; uniform vec3 uSea; uniform vec3 uSun; uniform float uPath; uniform vec3 uWet; varying vec3 vW;
${WATER_PARS}
void main() {
  vec2 sc = gl_FragCoord.xy / uRes; float top = 1.0 - sc.y;
  float t = max(top - uBand, 0.0) / uBand;                         // band heights below the horizon
  // (FREEFALL's ripple map — its slopes are stored × 10; two layers that drift across each other)
  // (by day the coarse one gives its place to the two fine ones that cross: g1 · g2)
  bool day = uNight < 0.5;
  vec2 n1 = day ? vec2(0.0) : texture2D(tN, vW.xz * 0.0125 + vec2(uT * 0.011, uT * 0.006)).xy * 2.0 - 1.0;
  vec2 n2 = texture2D(tN, vW.xz * 0.031 + vec2(-uT * 0.009, uT * 0.014)).xy * 2.0 - 1.0;
  vec2 q = vec2(vW.x * 0.94 + vW.z * 0.34, vW.z * 0.94 - vW.x * 0.34), r = vec2(vW.x * 0.94 - vW.z * 0.34, vW.z * 0.94 + vW.x * 0.34);
  vec2 g1 = day ? texture2D(tN, q * vec2(0.05, 0.15) + vec2(uT * 0.015, uT * 0.026)).xy * 2.0 - 1.0 : vec2(0.0), g2 = day ? texture2D(tN, r * vec2(0.08, 0.23) - vec2(uT * 0.02, uT * 0.024)).xy * 2.0 - 1.0 : vec2(0.0);
  vec2 n = day ? n2 * 0.7 + (g1 + g2) * vec2(1.6, 0.8) * (0.2 + 0.8 * smoothstep(0.0, 0.7, t)) : n1 + n2 * 0.7;                    // (by day the mirror is broken by its own ripples: a cloud's edge is never one long stroke)
  float up = 1.0 - exp(-t * 0.62);                                 // how far up the picture the mirror has climbed
  vec2 uv = vec2(sc.x + n.x * 0.03, clamp((1.0 - up) * uHRow - n.y * (0.035 + 0.03 * up) - 0.004, 0.01, uHRow));
  // (by night the painted sun is read very softly: its mirror image is a glow, never a block — the path below is its light)
  float sun = day ? 0.0 : exp(-pow((sc.x - 0.5) / 0.3, 4.0)) * exp(-t * 0.35); if (!day) uv.x -= n.x * 0.024 * sun;
  vec3 refl = skyAt(uv, day ? 2.4 + t * 0.8 : mix(1.2 + t * 0.8 + uWet.z * exp(-t * 5.0), 6.4, sun));
  // (the painted strokes, softly: the picture's own marks — a sharp read over a soft one — lying flat on the water, at their real size)
  if (uWet.x > 0.0) { vec2 q = vec2(0.2 + sc.x * 0.55 + n.x * 0.008, 0.04 + abs(fract(t * 0.42) * 2.0 - 1.0) * 0.56 + n.y * 0.006); vec3 w = vec3(0.3, 0.5, 0.2);
    refl *= mix(1.0, clamp(dot(skyAt(q, -0.5), w) / max(dot(skyAt(q, 4.0), w), 0.004), 0.45, 2.2), 0.6 * uWet.x * smoothstep(0.02, 0.2, t)); }
  vec3 c;
  if (day) {
    // THE SUNSET's SEA: the sky only near the horizon, deep + teal toward you; fine ripples that cross, light and dark; under the sun a narrow
    // column of short bright flecks, all the way down (uPath: weaker as it sinks)
    float rip = g1.y + g2.y, crest = smoothstep(0.16, 0.55, rip), near = smoothstep(0.0, 1.5, t);
    c = mix(refl, uSea, 0.12 + 0.86 * near) * (1.0 + 0.34 * clamp(rip, -1.0, 1.0)) + refl * crest * 0.16;
    float lane = exp(-pow((sc.x - 0.5 + n2.x * 0.02) / (0.026 + 0.022 * t), 2.0));
    c += uSun * uPath * lane * smoothstep(0.36, 0.6, rip + 0.2 * n2.y) * (1.0 - uDry.a);
  } else c = mix(refl, uSea, 0.22 + 0.38 * up) * (0.95 - 0.2 * up) * (1.0 + n.y * 0.1 + n1.x * 0.05);          // (the ripples catch the light)${WATER_DRY}
  // by night the sun's glitter path: a lane under the sun, widening toward the camera — sparks where two ripples cross
  if (!day) {
    float lane = exp(-pow((sc.x - 0.5) / (0.035 + 0.11 * t), 2.0));
    float spark = smoothstep(0.3, 0.7, n1.x * n2.y + n1.y * n2.x + 0.55 * n.y);
    float sheen = 0.5 + 0.5 * n.y;
    c += uSun * lane * (spark * 1.5 + sheen * 0.2) * (0.7 / (1.0 + t * 0.5)) * (1.0 - uDry.a);
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

// ---- THE CLOUDS (the soft pass): camera-facing quads, ONE instanced draw, far layer first; each in a tile of the world that wraps round the camera
const CLOUD_V = `attribute vec3 aBase; attribute vec4 aInfo; attribute vec4 aCell;
uniform vec3 uCam; uniform vec3 uUp; uniform vec2 uTile; uniform float uT;
varying vec2 vUv; varying vec2 vQ; varying float vA;
void main() {
  vec2 rel = mod(aBase.xz + vec2(aInfo.z * uT, aInfo.z * uT * 0.3) - uCam.xz + 0.5 * uTile, uTile) - 0.5 * uTile;
  vec3 mid = vec3(uCam.x + rel.x, aBase.y, uCam.z + rel.y);
  vec3 w = mid + vec3(position.x * aInfo.x, 0.0, 0.0) + uUp * (position.y * aInfo.y);
  vec2 e = 1.0 - smoothstep(0.4, 0.5, abs(rel) / uTile);
  vA = e.x * e.y * aInfo.w;
  vQ = uv; vUv = aCell.xy + uv * aCell.zw;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const CLOUD_F = `uniform sampler2D tC; uniform vec3 uLit; uniform vec3 uShade; uniform vec3 uGlow; uniform float uNight; uniform float uSoft; uniform float uK;
varying vec2 vUv; varying vec2 vQ; varying float vA;
void main() {
  float a = texture2D(tC, vUv).r;
  // (by day only the storm has clouds here — soft all round: over the open sea a sharp edge reads as a stain)
  if (uSoft > 0.5) { vec2 k = vec2(dFdx(vUv.x) / max(abs(dFdx(vQ.x)), 1e-5), dFdy(vUv.y) / max(abs(dFdy(vQ.y)), 1e-5)) * 0.09;
    a = (a + texture2D(tC, vUv + vec2(k.x, 0.0)).r + texture2D(tC, vUv - vec2(k.x, 0.0)).r + texture2D(tC, vUv + vec2(0.0, k.y)).r + texture2D(tC, vUv - vec2(0.0, k.y)).r) * 0.2 * smoothstep(1.2, 0.5, length(vQ * 2.0 - 1.0)); }
  float alpha = smoothstep(0.02, uSoft > 0.5 ? 0.4 : 0.42, a) * vA * uK;
  float lit = smoothstep(0.3, 0.95, a);
  // DAY: pastel bodies, their tops lit gold · NIGHT: dark bodies lit pink / violet FROM BELOW by the city
  vec3 day = mix(uShade, uLit, clamp(0.18 + 0.82 * vQ.y, 0.0, 1.0) * (0.62 + 0.38 * lit));
  vec3 night = mix(uShade * (0.75 + 0.35 * lit), uGlow, (1.0 - smoothstep(0.0, 0.5, vQ.y)) * (0.25 + 0.4 * lit));
  gl_FragColor = vec4(mix(day, night, uNight), alpha);
  #include <colorspace_fragment>
}`;

// ---- the piers: ONE instanced box (a column + a cap beam); it sinks into the clouds — where there are none (uFoot 1) it runs down to the water, kind 3 = the foam round its foot
const PART_V = `attribute float aKind; uniform vec3 uSunDir; uniform float uFoot; uniform float uBand; uniform float uNight; varying vec2 vFo; varying float vFar;
varying float vY; varying float vLight; varying float vKind; varying vec2 vCu;
void main() { vec3 p = aKind > 3.5 ? (uNight > 0.5 ? vec3(0.0) : position) : aKind > 2.5 && uFoot <= 0.0 ? vec3(0.0) : position; vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0); if (uFoot > 0.0 && w.y < -40.0) w.y = ${WATER_Y.toFixed(1)}; vY = w.y; vKind = aKind > 3.5 ? 0.0 : aKind; vFo = position.xz * ${(FOAM * 2 + 3.2).toFixed(1)};
  // (by day a pier whose deck still stands over the horizon line is not there yet: a pillar in front of the sun)
  vec4 dk = projectionMatrix * viewMatrix * modelMatrix * vec4(instanceMatrix[3].x, -2.0, instanceMatrix[3].z, 1.0); vFar = uNight > 0.5 ? 1.0 : smoothstep(uBand - 0.02, uBand + 0.1, 0.5 - 0.5 * dk.y / dk.w); vCu = vec2(w.x + w.z, w.y) / ${TILE_C.toFixed(1)};
  vec3 n = normalize(mat3(modelMatrix * instanceMatrix) * normal); vLight = 0.5 + 0.5 * max(dot(n, uSunDir), 0.0) + 0.12 * n.y;
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const PART_F = `uniform float uFoot; uniform vec3 uDeep; uniform vec4 uDry; uniform float uT; varying vec2 vFo; varying float vFar; ${FOOT_GLSL}
${NUKE_GLSL}
uniform vec3 uPier; uniform vec3 uTower; uniform vec3 uCable; uniform vec3 uHaze; uniform float uNight; uniform sampler2D tConc;
varying float vY; varying float vLight; varying float vKind; varying vec2 vCu;
void main() {
  if (vFar < 0.004) discard;
  if (vKind > 2.5) { vec4 f = swFoam(vFo, vec2(1.7), uT, uDeep, uDry); if (f.a < 0.02) discard; gl_FragColor = vec4(f.rgb, f.a * uFoot * vFar);
  #include <colorspace_fragment>
  return; }
  float a = mix(smoothstep(uNight > 0.5 ? -34.0 : -60.0, -9.0, vY), 1.0 - uDry.a * smoothstep(-44.0, -66.0, vY), uFoot) * vFar;   // (by day it is seen further down into the fog)
  float conc = 0.4 + 0.85 * texture2D(tConc, vCu).g;                         // (the concrete's own picture on the piers + the towers)
  // 0 a pier · 1 a tower (lit like the deck's walls) · 2 a cable (by night a neon line: unlit)
  vec3 c = vKind < 0.5 ? uPier * vLight * conc : vKind < 1.5 ? uTower * vLight * conc : uCable * mix(vLight, 1.0, uNight);
  c = mix(mix(uHaze, c, (uFoot > 0.0 ? 1.0 : a) * 0.7 + 0.3), swFoot(c, vY, uDeep, uDry), uFoot);
  gl_FragColor = vec4(swNuke(c, 1.1), a);
  #include <colorspace_fragment>
}`;

/** THE TAIL LIGHT on the road by night: ONE flat ellipse, `w` × `l` m, `back` m behind the lamps; two hard steps (`k`: middle · rim, `in` the middle's share) — NONE while the jets are lit */
export const TAIL_POOL = Object.freeze({ w: 2.9, l: 1.56, back: 0.25, in: 0.62, k: Object.freeze([0.35, 0.15]) });
// ---- the glows (night): additive quads — kind 2 the underglow (pulled to the front) · 3 THE TAIL LIGHT: it lies on the road, under every car (the headlights: car.js#BEAM)
const GLOW_V = `attribute vec3 aCol; attribute float aKind; varying vec2 vUv; varying vec3 vCol; varying float vKind;
void main() { vUv = uv; vCol = aCol; vKind = aKind; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); if (aKind < 2.5) gl_Position.z = -0.999 * gl_Position.w; }`;
const GLOW_F = `uniform vec3 uUnder; varying vec2 vUv; varying vec3 vCol; varying float vKind;
void main() {
  vec2 d = vUv * 2.0 - 1.0; float r = length(d);
  if (vKind > 2.5) {                                                     // (the screen's own colour: a step is exactly its share)
    float px = max(fwidth(r), 0.004) * 0.75, a = mix(${TAIL_POOL.k[1].toFixed(2)}, ${TAIL_POOL.k[0].toFixed(2)}, 1.0 - smoothstep(-px, px, r - ${TAIL_POOL.in.toFixed(2)})) * (1.0 - smoothstep(-px, px, r - 1.0 + px));
    gl_FragColor = vec4(vCol * a, 1.0); return;
  }
  gl_FragColor = vec4(uUnder * pow(max(1.0 - r * r, 0.0), 2.0), 1.0);          // (the underglow = the car's own PAINT, soft to nothing at its edge — U2: a uniform)
  #include <colorspace_fragment>
}`;

// ---- THE ROADSIDE: the lamps + the signs' frames (`aTone` 0 the pole, lit · 1 the lamp's glass, unlit · 2 the sign's panel, dark) · the lamps' glow twin (the glass alone) · the chevrons' faces
const PROP_V = `attribute float aTone; attribute float aSide; uniform vec3 uSunDir; varying float vL; varying float vT; varying float vS;
void main() { mat4 m = modelMatrix * instanceMatrix; vec3 n = normalize(mat3(m) * normal); vL = 0.42 + 0.58 * max(dot(n, uSunDir), 0.0) + 0.1 * n.y; vT = aTone; vS = aSide;
  gl_Position = projectionMatrix * viewMatrix * m * vec4(position, 1.0); }`;
// (a lamp's glass takes ITS SIDE's colour of the pair — `aSide` − 1 the left, + 1 the right; a mesh with no side: uGlass)
const PROP_GLASS = 'vS < -0.5 ? uGlassA : vS > 0.5 ? uGlassB : uGlass';
const PROP_F = `${FADE_GLSL}
${NUKE_GLSL}
uniform vec3 uPole; uniform vec3 uGlass; uniform vec3 uGlassA; uniform vec3 uGlassB; uniform vec3 uDark; varying float vL; varying float vT; varying float vS;
void main() { vec3 c = vT < 0.5 ? uPole * vL : vT < 1.5 ? (${PROP_GLASS}) : uDark * vL; if (vT < 0.5) c = swNuke(c, 1.5); gl_FragColor = vec4(c, swFade());
  #include <colorspace_fragment>
}`;
const PROP_GLOW_F = `uniform vec3 uGlass; uniform vec3 uGlassA; uniform vec3 uGlassB; varying float vL; varying float vT; varying float vS;
void main() { gl_FragColor = vec4(vT > 0.5 && vT < 1.5 ? (${PROP_GLASS}) : vec3(0.0), 1.0);
  #include <colorspace_fragment>
}`;
// (a face: column = sharp | hairpin, row = night | day; a corner that bends LEFT mirrors the arrows)
const FACE_V = `attribute float aDir; uniform float uNight; varying vec2 vUv; varying float vInk;
void main() { float u = aDir < 0.0 ? 1.0 - uv.x : uv.x; vInk = uNight * (1.0 - step(1.5, abs(aDir))); vUv = vec2((u + step(1.5, abs(aDir))) * 0.5, (uv.y + 1.0 - uNight) * 0.5);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`;
// (by night a sharp corner's arrows are drawn WHITE in the picture and take the pair's first colour here; a hairpin's stay hot red)
const FACE_F = `${FADE_GLSL}
uniform sampler2D tSign; uniform float uK; uniform vec3 uInk; varying vec2 vUv; varying float vInk;
void main() { gl_FragColor = vec4(texture2D(tSign, vUv).rgb * uK * mix(vec3(1.0), uInk, vInk), swFade());
  #include <colorspace_fragment>
}`;
const RAMP_V = `attribute float aTop; varying vec2 vUv; varying float vTop; varying vec3 vRW; void main() { vUv = uv; vTop = aTop; vRW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const DAY_INK = 'const vec3 DAY_CREAM = vec3(1.0, 0.939, 0.838), DAY_EDGE = vec3(0.0232, 0.0091, 0.0395);';   // (#FFF8EC · #2A1838, linear)
const RAMP_F = `${DAY_INK} ${CAR_SHADE} varying vec3 vRW; uniform vec3 uA; uniform vec3 uB; uniform vec3 uDa; uniform vec3 uDb; uniform float uNight; uniform float uGlow; uniform float uT; varying vec2 vUv; varying float vTop;
void main() {
  float x = abs(vUv.x - 0.5) * 2.0, c = fract(vUv.y * 3.0 + x * 0.75 - uT * 1.2), chev = step(0.5, c) * step(c, 0.84) * vTop;
  float rim = max(step(0.9, x), step(0.93, vUv.y)) * vTop;
  vec3 col;
  if (uNight > 0.5) {
    vec3 neon = mix(uA, uB, step(0.5, fract(vUv.y * 1.5 - uT * 0.4)));
    float on = max(chev, rim);
    col = uGlow > 0.5 ? neon * on * 1.5 : mix(vec3(0.04, 0.035, 0.07) * (0.5 + 0.5 * vTop), neon * 1.2, on);
  } else {
    // (the arrows' own cream + its 2 pt dark edge, on the pair's plain pastel)
    col = mix(vec3(0.56, 0.54, 0.57), mix(uDa, uDb, 0.4) * 0.8, vTop);
    col = mix(col, DAY_EDGE, step(0.42, c) * step(c, 0.92) * vTop);
    col = mix(col, DAY_CREAM, chev);
    col = mix(col, vec3(1.0), rim * 0.85);
    col *= 1.0 - uGlow;
  }
  gl_FragColor = vec4(mix(col, ${INK}, uGlow > 0.5 ? 0.0 : carShade(vRW)), 1.0);
  #include <colorspace_fragment>
}`;
const ARROW_V = `attribute float aI; varying vec2 vUv; varying float vI; void main() { vUv = uv; vI = aI; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const ARROW_F = `${DAY_INK} uniform vec3 uA; uniform vec3 uB; uniform vec3 uDa; uniform vec3 uDb; uniform float uNight; uniform float uGlow; uniform float uT; varying vec2 vUv; varying float vI;
void main() {
  float x = abs(vUv.x - 0.5) * 2.0, c = vUv.y + x * 0.62;
  float outer = step(0.34, c) * step(c, 1.0) * step(x, 1.0), inner = step(0.44, c) * step(c, 0.9) * step(x, 0.9);
  if (outer < 0.5) discard;
  vec3 col;
  if (uNight > 0.5) {
    float p = fract(vI * 0.17 - uT * 1.6), k = 0.62 + 0.38 * smoothstep(0.55, 1.0, p);
    vec3 neon = mix(uA, uB, mod(vI, 2.0)) * k;
    col = uGlow > 0.5 ? neon * 1.6 * inner : mix(neon * 0.35, neon * 1.25, inner);
  } else {
    col = mix(DAY_EDGE, DAY_CREAM, step(0.46, c) * step(c, 0.88) * step(x, 0.86));
    col *= 1.0 - uGlow;
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
/** THE LANE CALL's arrows: ARROWS_MAX flat quads (their places written when a jump is placed — never in a frame) */
function arrowGeometry(THREE) {
  const g = new THREE.BufferGeometry(), n = ARROWS_MAX, I = [], U = [], A = [];
  for (let i = 0; i < n; i++) { U.push(0, 0, 1, 0, 0, 1, 1, 1); A.push(i, i, i, i); const o = i * 4; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 12), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aI', new THREE.Float32BufferAttribute(A, 1));
  g.setIndex(I);
  return g;
}
/** THE BROKEN EDGES: the deck's teeth + its slab + the REBAR (aCol: over 1 = a rod's hot tip, its own light · .r under 0 = THE LIP, a pale strip by day in the storm alone) */
const EDGE_V = `attribute vec3 aCol; uniform float uLip; varying vec3 vC; varying vec3 vN; void main() { vC = aCol; vN = normalize(mat3(modelMatrix) * normal); vec3 p = position; if (aCol.r < 0.0) { if (uLip <= 0.0) p = vec3(0.0); else p.z *= uLip; } gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const EDGE_F = `${NUKE_GLSL}
uniform vec3 uSunDir; uniform float uNight; uniform float uTun; uniform float uPlum; varying vec3 vC; varying vec3 vN;
void main() {
  float l = uNight > 0.5 ? 0.5 + 0.3 * max(vN.y, 0.0) : 0.42 + 0.62 * max(dot(vN, normalize(uSunDir)), 0.0);
  vec3 c = vC.r > 1.0 ? vC : vC * l;
  if (uNight < 0.5 && vC.r <= 1.0) c *= vec3(1.12, 0.72, 0.7);   // (warm in the evening, never grey)
  if (vC.r < 0.0) c = vec3(0.84, 0.68, 0.62);
  if (vC.r <= 1.0) c = mix(c * mix(vec3(1.0), vec3(0.78, 0.64, 1.12), uPlum), dot(c, vec3(0.4)) * vec3(0.3, 0.22, 0.5), uTun), c = swNuke(c, 1.3);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
/** the ramp's wedge: 1 m wide (scaled to its lane), RAMP_M long up the road (local −z), JUMP_LOOK.rampH high at the lip */
function rampGeometry(THREE) {
  const L = RAMP_M, H = JUMP_LOOK.rampH;
  const P = [-0.5, 0, 0, 0.5, 0, 0, -0.5, H, -L, 0.5, H, -L,   -0.5, 0, 0, -0.5, H, -L, -0.5, 0, -L,   0.5, 0, 0, 0.5, 0, -L, 0.5, H, -L,   -0.5, 0, -L, 0.5, 0, -L, 0.5, H, -L, -0.5, H, -L];
  const U = [0, 0, 1, 0, 0, 1, 1, 1,   0, 0, 0, 1, 0, 1,   1, 0, 1, 1, 1, 1,   0, 1, 1, 1, 1, 1, 0, 1];
  const A = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aTop', new THREE.Float32BufferAttribute(A, 1));
  g.setIndex([0, 1, 2, 1, 3, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 10, 12, 13]);
  g.computeVertexNormals();
  return g;
}
function edgeGeometry(THREE, tips) {
  const W = JUMP_LOOK.edgeW, P = [], N = [], Cc = [], I = [];
  let s = 7;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 8) / 16777216; };
  const v = (x, y, z, nx, ny, nz, r, g, b) => { P.push(x, y, z); N.push(nx, ny, nz); Cc.push(r, g, b); return P.length / 3 - 1; };
  const tri = (a, b, c) => I.push(a, b, c);
  const quad = (a, b, c, d) => { I.push(a, b, c, a, c, d); };
  const SEG = 22, ASP = [0.2, 0.19, 0.21], CON = [0.5, 0.48, 0.47];
  for (let i = 0; i < SEG; i++) {
    const x0 = -W / 2 + W * i / SEG, x1 = -W / 2 + W * (i + 1) / SEG, xm = (x0 + x1) / 2 + (rnd() - 0.5) * 0.4, d = 0.25 + rnd() * 0.95, k = 0.85 + rnd() * 0.3;
    // the tooth (flat, just over the deck): its normal up
    tri(v(x0, 0.03, 0, 0, 1, 0, ASP[0] * k, ASP[1] * k, ASP[2] * k), v(xm, 0.03, -d, 0, 1, 0, ASP[0] * k, ASP[1] * k, ASP[2] * k), v(x1, 0.03, 0, 0, 1, 0, ASP[0] * k, ASP[1] * k, ASP[2] * k));
    // the cut face under it: from the tooth's line down to a ragged foot (its normal into the gap, −z)
    const f0 = -2.2 * (0.75 + rnd() * 0.25), f1 = -2.2 * (0.75 + rnd() * 0.25);
    quad(v(x0, 0.03, -0.02, 0, 0, -1, CON[0] * k, CON[1] * k, CON[2] * k), v(x1, 0.03, -0.02, 0, 0, -1, CON[0] * k, CON[1] * k, CON[2] * k), v(x1, f1, -0.02, 0, 0, -1, CON[0] * k * 0.7, CON[1] * k * 0.7, CON[2] * k * 0.7), v(x0, f0, -0.02, 0, 0, -1, CON[0] * k * 0.7, CON[1] * k * 0.7, CON[2] * k * 0.7));
  }
  quad(v(-W / 2, 0.045, 0.42, 0, 1, 0, -1, 0, 0), v(W / 2, 0.045, 0.42, 0, 1, 0, -1, 0, 0), v(W / 2, 0.045, 0, 0, 1, 0, -1, 0, 0), v(-W / 2, 0.045, 0, 0, 1, 0, -1, 0, 0));
  // THE REBAR: rods out of the slab, a box each (7 cm), some bent down
  const RODS = 11, RW = 0.035;
  for (let i = 0; i < RODS; i++) {
    const x = -W / 2 + 0.8 + (W - 1.6) * (i + rnd() * 0.6) / RODS, y = -0.35 - rnd() * 1.1, len = 0.6 + rnd() * 1.3, drop = rnd() < 0.45 ? 0.25 + rnd() * 0.7 : rnd() * 0.15;
    const tx = x + (rnd() - 0.5) * 0.4, ty = y - drop, tz = -len;
    const hot = 0.12 / len, mx = tx + (x - tx) * hot, my = ty + (y - ty) * hot, mz = tz * (1 - hot);
    const rod = (ax, ay, az, bx, by, bz, r, g, b) => {
      const o = [];
      for (const [dx, dy] of [[-RW, -RW], [RW, -RW], [RW, RW], [-RW, RW]]) { o.push(v(ax + dx, ay + dy, az, dx, dy, 0, r, g, b)); o.push(v(bx + dx, by + dy, bz, dx, dy, 0, r, g, b)); }
      for (let k = 0; k < 4; k++) { const a = o[k * 2], b2 = o[k * 2 + 1], c = o[((k + 1) % 4) * 2 + 1], d = o[((k + 1) % 4) * 2]; quad(a, b2, c, d); }
    };
    rod(x, y, 0.3, mx, my, mz, 0.4, 0.23, 0.15);
    rod(mx, my, mz, tx, ty, tz, 2.2, 0.95, 0.35);
    tips.push(tx, ty, tz);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(Cc, 3));
  g.setIndex(I);
  return g;
}
// ---- THE TITLE (P2C; P3A): THE LOGO — a picture on PURE BLACK, drawn so the black VANISHES: what the picture adds stays, and the scene shows …
const BAND_H = 1.9;
const TITLE_V = `uniform vec4 uRect; varying vec2 vQ; void main() { vQ = vec2((position.x - uRect.x) / uRect.z, position.y * ${BAND_H.toFixed(1)}); gl_Position = vec4(position.x, uRect.y + position.y * uRect.w * ${BAND_H.toFixed(1)}, 0.0, 1.0); }`;
const TITLE_F = `uniform sampler2D tLogo; uniform float uA; uniform float uBack; varying vec2 vQ;
void main() {
  vec2 q = vQ * 0.5 + 0.5;
  vec3 L = vec3(0.0);
  if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) L = max(texture2D(tLogo, q).rgb - 3.0 / 255.0, 0.0) * (255.0 / 252.0);
  float top = max(L.r, max(L.g, L.b));
  float back = uBack * (1.0 - smoothstep(0.85, ${(BAND_H - 0.05).toFixed(2)}, abs(vQ.y)));
  gl_FragColor = vec4((L + vec3(0.02, 0.012, 0.045) * back * (1.0 - top)) * uA, (1.0 - (1.0 - back) * (1.0 - top)) * uA);
}`;

/** THE CLOUDS' three layers: [depth (m), how many, width least … most (m), drift (m / s), opacity, wisps (share)] — far first; the tile is sized for a wide desktop window */
const CLOUD_LAYERS = [[-54, 6, 80, 120, 0.5, 0.74, 0.55], [-33, 11, 48, 76, 0.9, 0.88, 0.3], [-16, 22, 26, 44, 1.5, 0.95, 0.15]];
const CLOUD_N = CLOUD_LAYERS.reduce((a, l) => a + l[1], 0), TILE_X = 300, TILE_Z = 380;

export function createView({ canvas, car: car0, props, traffic: trafficKit = null, antialias = null, glow: glowMode = '', calm = false, world = true, neon: neonPin = -1, flash: flashK = 0.9, fx: fxOn = true, chase = true, reduced = false, road: roadMode = '', gpu: gpuMode = '', soft: softPin = -1, parts: partsOn = true, skid = true, clouds: cloudsOn = true, water: waterOn = true, cardBurst = true, bridgeAhead: bridgeAheadOn = true }) {
  const PRE = bridgeAheadOn !== false;   // (P5 — THE BRIDGE AHEAD; `?bridge=old` = P2C's one-frame copy, the A/B)
  const BURST_ON = cardBurst !== false;   // (P5 — THE BURST in the share card's hero frame; `?cardburst=0` = P4A's plain car, the A/B)
  const STATIC = roadMode === 'static', WHOLE = roadMode === 'whole' || STATIC, GPU_OLD = gpuMode === 'p3a';
  const NS = STATIC ? NS_STATIC : NS_WIN, SLICE = Math.ceil(NS / 3);
  if (SHADOW_SOFT == null) SHADOW_SOFT = THREE.ShaderChunk.shadowmap_pars_fragment;
  THREE.ShaderChunk.shadowmap_pars_fragment = GPU_OLD || !SHADOW_RE.test(SHADOW_SOFT) ? SHADOW_SOFT : SHADOW_SOFT.replace(SHADOW_RE, SHADOW_4);
  const SKY_DEF = GPU_OLD ? {} : { SW_ONE_SKY: 1 };
  let softL = Number.isInteger(softPin) && softPin >= 0 && softPin < SOFT.length ? softPin : SOFT.length - 1;
  const FX_ON = fxOn !== false, CHASE = FX_ON && chase !== false, REDUCED = !!reduced;
  const WORLD = world !== false;
  const CALM = !!calm, LEAD_K = CALM ? 0.36 : 0.62, LEAD_MAX = CALM ? 5.5 : 11, LEAD_EASE = 4.5;
  /** `?glow=p2a` — THE GHOSTING as P2A shipped it (the lab's A/B + the proof that the ghost test SEES it): the twins' places left to three.js, no occluders */
  const GLOW_OLD = glowMode === 'p2a', GLOW_FLAT = GLOW_OLD || glowMode === 'flat';      // (`?glow=flat` = the twins in place, no occluders: the depth pre-pass's A/B)
  const devDpr = Math.min(window.devicePixelRatio || 1, 3);
  // (NO MSAA ON A SHARP SCREEN — the site's 3D games' rule: a 2× / 3× phone's own pixels are the antialiasing)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: antialias == null ? devDpr < 2 : !!antialias, powerPreference: 'high-performance', alpha: false });
  renderer.info.autoReset = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;            // (a frame is three passes now: the sun's map is drawn ONCE, for the main picture)
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x000000, 150, 340);
  const cam = new THREE.PerspectiveCamera(46, 1, 4, 900);
  const PITCH = 58 * Math.PI / 180;
  // (CAMERA FEEL's state: [0] gears · [1] near misses · [2] streak level seen · [3] GEAR UP's moment · [4] NUCLEAR's · [5] the last near miss's shake · [6] on (1) / off · [7] the zoom now)
  const CF = new Float64Array(8); CF[3] = -1e9; CF[4] = -1e9; CF[5] = -1e9; CF[6] = CALM || REDUCED ? 0 : 1;
  let camDist = 76, look = 'night', L = LOOKS.night, w = 1, h = 1, dpr = 1, pxW = 1, pxH = 1;

  // ---- the lights (on every layer: a pass that saw no lights would re-key every material — the other games' rule)
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight();
  const SUN_DIR = new THREE.Vector3(...SUN), SHADE_FROM = new THREE.Vector3(...SUN_DAY);   // (light.js — the ONE sun · … by day the shadows' own, never toward the sun you see)
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 10; sun.shadow.camera.far = 160; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.updateProjectionMatrix();
  hemi.layers.enableAll(); sun.layers.enableAll();
  scene.add(hemi, sun, sun.target);

  // ---- THE SKY: the stages' pictures (two a look — asked for by warm(), uploaded there: nothing is decoded or uploaded in a run)
  const skyTex = { night: SKY.night.map(() => null), day: SKY.day.map(() => null) };
  const blank = new THREE.DataTexture(new Uint8Array([20, 12, 40, 255]), 1, 1); blank.colorSpace = THREE.SRGBColorSpace; blank.needsUpdate = true;
  const flat = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); flat.needsUpdate = true;
  const skyU = { tA: { value: blank }, tB: { value: blank }, uFade: { value: 1 }, uBand: { value: 0.2 }, uHRow: { value: 0.76 }, uTop: { value: 0 } };
  // THE NUCLEAR MOMENT: NS its record (nuke.js) · NU the uniforms every shader of it shares, NU0 the same at rest (what the soft pass draws: the backdrop colours it) · NPIC its painted sky's flow map ·
  // LATE what landed while a car drove: onto the GPU between two runs · LT: [0] a car drives · [1] the streak was seen this run (a view built anew, a try picked up: nothing starts)
  const NKS = nukeNew(), NU = nukeUniforms(THREE), NU0 = nukeUniforms(THREE), NPIC = [null, null], LATE = [], LT = new Int32Array(3), NV = { value: 0 }, V2 = r => new THREE.Vector2(...r), RANGE = { night: NUKE_RANGE.night.map(V2), day: NUKE_RANGE.day.map(V2) };
  const nukeU = { tFlow: { value: flat }, tNuke: { value: blank }, uVio: { value: new THREE.Vector2(0, 1) } }, seamU = { value: new THREE.Vector3(0, 0.03, 0) }, wetU = { value: new THREE.Vector3(0, 1, 0) };
  const PIC_WAIT = 1500;
  /** by day, where no clouds lie under the road, the piers + the bridge run down to the water (1) · else they sink into the clouds (0) */
  const footU = { value: 0 }, lipU = { value: 0 };
  const nightU = { value: 1 }, hazeU = { value: new THREE.Color() }, timeU = { value: 0 }, camU = { value: new THREE.Vector3() };
  // ---- THE NEON PALETTES (the add-on, Dec 4 — the owner: "always the same pink + cyan"): the neon is a PAIR (world.js#NEONS — its first …
  const NEON = { a0: new THREE.Color(), b0: new THREE.Color(), a1: new THREE.Color(), b1: new THREE.Color(), a: new THREE.Color(), b: new THREE.Color(), da: new THREE.Color(), db: new THREE.Color(), ta: new THREE.Color(), tb: new THREE.Color(), xa: new THREE.Color(), xb: new THREE.Color(),
    glassA: new THREE.Color(), glassB: new THREE.Color(), ink: new THREE.Color(), ember: new THREE.Color() };
  /** every pair's colours, made once (linear: what a uniform holds) */
  const pairs = (a, b) => NEONS.map(n => ({ a: new THREE.Color(n[a]), b: new THREE.Color(n[b]), da: new THREE.Color(n.da), db: new THREE.Color(n.db) })), PAIRS = { night: pairs('a', 'b'), day: pairs('sa', 'sb') };
  /** THE WAVE: x the bridge's first z · y 1 / its length · z its front (bridge lengths; far past = the new pair everywhere) · w how bright the front flashes */
  const waveU = { value: new THREE.Vector4(0, 1, 1e6, 0) };
  /** the pair pinned by the lab (`?neon=1..N` → 0 … N − 1; −1 = the seed's own progression) */
  const NEON_PIN = Number.isInteger(neonPin) && neonPin >= 0 && neonPin < NEON_PAIRS ? neonPin : -1;
  // (the soft pass has a DEPTH BUFFER: the towers are solid; a target A LEVEL, all drawn into behind the opening)
  const SOFT_RT = SOFT.map(() => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace }));
  let softRT = SOFT_RT[softL];
  // (THE BACKDROP IS DRAWN LAST of the solid things, ON the far plane: the road + the car hide ≈ 40 % of an upright phone)
  const backM = new THREE.ShaderMaterial({ vertexShader: BACK_V, fragmentShader: BACK_F, depthTest: !GPU_OLD, depthFunc: THREE.LessEqualDepth, depthWrite: false, fog: false, defines: SKY_DEF,
    uniforms: { ...skyU, tSoft: { value: softRT.texture }, uHaze: hazeU, uDisc: { value: new THREE.Vector4(0.06, 0.1, 0, 0) }, uDiscC: { value: new THREE.Color() }, uDiscP: { value: new THREE.Color() }, uSeam: seamU, ...nukeU, ...NU } });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backM);
  back.frustumCulled = false; back.renderOrder = GPU_OLD ? -100 : 100; scene.add(back);
  const cityBack = new THREE.Mesh(back.geometry, new THREE.ShaderMaterial({ vertexShader: BACK_V, fragmentShader: CITY_BACK_F, uniforms: backM.uniforms, depthTest: !GPU_OLD, depthFunc: THREE.LessEqualDepth, depthWrite: false, fog: false }));
  cityBack.frustumCulled = false; cityBack.renderOrder = back.renderOrder - 0.5; cityBack.visible = false; scene.add(cityBack);
  // ---- THE WATER
  const waterU = { ...skyU, uWet: wetU, tN: { value: flat }, uT: timeU, uNight: nightU, uRes: { value: new THREE.Vector2(4, 4) }, uSea: { value: new THREE.Color() }, uSun: { value: new THREE.Color() }, uPath: { value: 0 } };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: WATER_V, fragmentShader: WATER_F, uniforms: waterU, depthTest: false, depthWrite: false, defines: SKY_DEF }));
  const cityWater = new THREE.Mesh(water.geometry, new THREE.ShaderMaterial({ vertexShader: WATER_V, fragmentShader: CITY_WATER_F, uniforms: waterU, depthTest: false, depthWrite: false }));
  // THE SOFT PASS's own scene: the water + the clouds, nothing else (no light, no walk through the road's objects — a pass's own cost
  // in three.js is paid per object it has to look at)
  const soft = new THREE.Scene();
  water.position.y = WATER_Y; water.frustumCulled = false; water.renderOrder = -10; soft.add(water);
  cityWater.position.y = WATER_Y; cityWater.frustumCulled = false; cityWater.renderOrder = -11; cityWater.visible = false; soft.add(cityWater);
  water.visible = waterOn !== false;   // (P4A — `?water=0`: THE HITCH HUNT's A/B)
  // ---- THE CLOUDS
  const cloudG = new THREE.InstancedBufferGeometry();
  { const q = new THREE.PlaneGeometry(1, 1); cloudG.index = q.index; cloudG.setAttribute('position', q.attributes.position); cloudG.setAttribute('uv', q.attributes.uv); }
  const cBase = new Float32Array(CLOUD_N * 3), cInfo = new Float32Array(CLOUD_N * 4), cCell = new Float32Array(CLOUD_N * 4);
  {
    let s = 9001, i = 0;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    const cells = CLOUD_ATLAS.cells, puffs = [], wisps = [];
    cells.forEach((c, k) => (c[2] ? wisps : puffs).push(k));
    for (const [y, n, w0, w1, drift, alpha, wispy] of CLOUD_LAYERS) for (let k = 0; k < n; k++, i++) {
      const list = rnd() < wispy ? wisps : puffs, cell = list[Math.floor(rnd() * list.length)], c = cells[cell];
      // (spread through the tile on a loose grid: never all in one corner, never in rows)
      const across = n > 12 ? 4 : 3, gx = (k % across + 0.1 + rnd() * 0.8) / across, gz = (Math.floor(k / across) + 0.1 + rnd() * 0.8) / Math.ceil(n / across);
      const wide = w0 + rnd() * (w1 - w0), tall = wide * 0.5 * c[1] / c[0];        // (a cell is 2 : 1 — the cloud keeps its own shape)
      cBase[i * 3] = gx * TILE_X; cBase[i * 3 + 1] = y - rnd() * 5; cBase[i * 3 + 2] = gz * TILE_Z;
      cInfo[i * 4] = wide; cInfo[i * 4 + 1] = tall; cInfo[i * 4 + 2] = drift * (0.7 + rnd() * 0.6); cInfo[i * 4 + 3] = alpha;
      // the cloud's own box inside its cell (its cell is mostly empty: the quad is the cloud, never the cell)
      const cw = 1 / CLOUD_ATLAS.cols, ch = 1 / CLOUD_ATLAS.rows, col = cell % CLOUD_ATLAS.cols, row = Math.floor(cell / CLOUD_ATLAS.cols);
      cCell[i * 4] = (col + (1 - c[0]) / 2) * cw; cCell[i * 4 + 1] = 1 - (row + (1 + c[1]) / 2) * ch; cCell[i * 4 + 2] = c[0] * cw; cCell[i * 4 + 3] = c[1] * ch;
    }
  }
  cloudG.setAttribute('aBase', new THREE.InstancedBufferAttribute(cBase, 3)); cloudG.setAttribute('aInfo', new THREE.InstancedBufferAttribute(cInfo, 4)); cloudG.setAttribute('aCell', new THREE.InstancedBufferAttribute(cCell, 4));
  // (TWO draws of the one field — the far + the middle layer UNDER the towers through the clouds, the near layer OVER them: a
  //  tower rises out of the lower clouds, the near ones drift across it)
  const CLOUD_FAR = CLOUD_LAYERS[0][1] + CLOUD_LAYERS[1][1];
  cloudG.instanceCount = CLOUD_FAR;
  const cloudG2 = new THREE.InstancedBufferGeometry();
  cloudG2.index = cloudG.index; cloudG2.setAttribute('position', cloudG.attributes.position); cloudG2.setAttribute('uv', cloudG.attributes.uv);
  cloudG2.setAttribute('aBase', new THREE.InstancedBufferAttribute(cBase.subarray(CLOUD_FAR * 3), 3)); cloudG2.setAttribute('aInfo', new THREE.InstancedBufferAttribute(cInfo.subarray(CLOUD_FAR * 4), 4)); cloudG2.setAttribute('aCell', new THREE.InstancedBufferAttribute(cCell.subarray(CLOUD_FAR * 4), 4));
  cloudG2.instanceCount = CLOUD_N - CLOUD_FAR;
  const cloudU = { tC: { value: blank }, uCam: camU, uUp: { value: new THREE.Vector3(0, Math.cos(PITCH), -Math.sin(PITCH)) }, uTile: { value: new THREE.Vector2(TILE_X, TILE_Z) }, uT: timeU, uSoft: { value: 0 }, uNight: { value: 1 },   // (1 = lit from BELOW — the night, and by day the storm's)
    uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() } };
  const cloudM = new THREE.ShaderMaterial({ vertexShader: CLOUD_V, fragmentShader: CLOUD_F, uniforms: cloudU, transparent: true, depthTest: false, depthWrite: false });
  const clouds = new THREE.Mesh(cloudG, cloudM), cloudsNear = new THREE.Mesh(cloudG2, cloudM);
  clouds.frustumCulled = false; clouds.renderOrder = -5; soft.add(clouds);
  cloudsNear.frustumCulled = false; cloudsNear.renderOrder = -3; soft.add(cloudsNear);
  if (cloudsOn === false) { clouds.visible = false; cloudsNear.visible = false; }   // (P4A — `?clouds=0`: THE HITCH HUNT's A/B)
  let cloudTex = null, rippleTex = null;

  // ---- THE ROAD: one window of samples, buffers made once
  const mk = (verts, withUv, withCol) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * verts * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NS * verts * 3), 3).setUsage(THREE.DynamicDrawUsage));
    if (withUv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(NS * verts * 2), 2).setUsage(THREE.DynamicDrawUsage));
    if (withCol) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NS * verts * 3), 3));
    const idx = new Uint32Array((2 * NS - 1) * (verts / 2) * 6);
    let o = 0;
    for (let j = 0; j < 2 * NS - 1; j++) for (let p = 0; p < verts; p += 2) {
      const a = (j % NS) * verts + p, b = a + 1, c = ((j + 1) % NS) * verts + p, d = c + 1;
      idx[o++] = a; idx[o++] = b; idx[o++] = c; idx[o++] = b; idx[o++] = d; idx[o++] = c;
    }
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setDrawRange(0, (NS - 1) * (verts / 2) * 6); g.rowIdx = (verts / 2) * 6;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    return g;
  };
  const surfG = mk(2, true, false), wallG = mk(10, true, false), topG = mk(4, false, true);
  surfG.setAttribute('aLane', new THREE.BufferAttribute(new Float32Array(NS * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage));
  // (plain stand-ins until the pictures are in — the SAME programs: a picture swapped in compiles nothing)
  const px1 = (r, g, b, a, srgb) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
  const grey1 = px1(122, 121, 113, 178, true), conc1 = px1(184, 184, 184, 255, true), flat1 = px1(128, 128, 255, 255, false), flat2 = px1(128, 128, 255, 255, false);
  const roadU = { ...NU, uTint: hazeU, uSunC: { value: new THREE.Color() }, uTun: { value: 0 }, uSheen: { value: DAY_ROAD.sheen }, uNight: { value: 1 }, uGloss: { value: 1 }, uAsK: { value: 1 }, uCar: { value: new THREE.Vector2() }, uCarF: { value: new THREE.Vector2(0, -1) }, uShade: { value: new THREE.Vector4(0, 0, 0, 0) }, uShadeH: { value: new THREE.Vector2(1.39, 2.64) }, uShadeR: { value: new THREE.Vector2() }, uBest: { value: new THREE.Vector2(-1, 0) },
    uNA0: { value: NEON.a0 }, uNB0: { value: NEON.b0 }, uNA1: { value: NEON.a1 }, uNB1: { value: NEON.b1 }, uWave: waveU };
  const surfM = new THREE.MeshLambertMaterial({ map: grey1, normalMap: flat1 });
  surfM.normalScale.set(0.7, 0.7);
  surfM.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, roadU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLane; varying vec3 vLane; varying vec3 vRW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLane = aLane; vRW = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${ROAD_PARS}`).replace('#include <map_fragment>', `#include <map_fragment>\n${ROAD_PAINT}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${ROAD_GLOSS}`).replace('#include <opaque_fragment>', ROAD_SHADE);
  };
  const wallM = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: conc1, normalMap: flat2 });
  wallM.normalScale.set(0.6, 0.6);
  const chaseU = { value: CHASE ? 1 : 0 }, CHASE_GLSL = `float mine = swSide.x * step(vCh.y, -0.5) + swSide.y * step(0.5, vCh.y);
  float pulse = smoothstep(0.6, 0.95, fract(vCh.x / ${CHASE_M.toFixed(1)} - uT * ${CHASE_HZ.toFixed(1)})) * mine * uChase;`;
  topG.setAttribute('aCh', new THREE.BufferAttribute(new Float32Array(NS * 4 * 2), 2).setUsage(THREE.DynamicDrawUsage));
  const topDayM = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
  topDayM.onBeforeCompile = sh => {
    sh.uniforms.uTopA = { value: NEON.ta }; sh.uniforms.uTopB = { value: NEON.tb }; Object.assign(sh.uniforms, NU);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uTopA; uniform vec3 uTopB;\n${NUKE_GLSL}`)
      .replace('#include <opaque_fragment>', 'if (uNa.z > 0.0) { float nr = swRow(); outgoingLight = swLight(mix(outgoingLight, vec3(0.069, 0.392, 1.0) * vColor.r + vec3(0.527, 0.0742, 1.0) * vColor.g, swIn(nr)), nr); }\n#include <opaque_fragment>')
      .replace('#include <color_fragment>', `diffuseColor.rgb *= uTopA * vColor.r + uTopB * vColor.g;\n`);   // (no chase lights on it by day — on the one plum rail they read as loose bright pieces)
  };
  const TUBE_V = 'attribute vec3 color; attribute vec2 aCh; varying vec2 vSide; varying float vZ; varying vec2 vCh; varying vec2 vXZ; varying vec2 vCl; void main() { vSide = color.rg; vCh = aCh; vec4 w = modelMatrix * vec4(position, 1.0); vZ = w.z; vXZ = w.xz; gl_Position = projectionMatrix * viewMatrix * w; vCl = gl_Position.yw; }';
  const TUBE_F = `${NUKE_GLSL} varying vec2 vCl; uniform vec3 uA0; uniform vec3 uB0; uniform vec3 uA1; uniform vec3 uB1; uniform vec4 uWave; uniform float uT; uniform float uChase; uniform vec3 uBreak; varying vec2 vSide; varying float vZ; varying vec2 vCh; varying vec2 vXZ;
void main() { float seq = (uWave.x - vZ) * uWave.y, old = smoothstep(uWave.z - 0.1, uWave.z, seq);
  vec3 c = mix(uA1, uA0, old) * vSide.x + mix(uB1, uB0, old) * vSide.y;
  float nr = 0.5 - 0.5 * vCl.x / vCl.y; if (uNa.z > 0.0) c = swLight(mix(c, vec3(0.06, 0.27, 1.1) * vSide.x + vec3(0.33, 0.05, 1.05) * vSide.y, swIn(nr)), nr);   // (from the place itself: the bloom's twin is drawn at another size)
  vec2 swSide = vSide; ${CHASE_GLSL}
  c = mix(c, vec3(1.0), 0.5 * pulse) * (1.0 + 0.7 * pulse);
  // THE CRASH: the tube is BROKEN where the car went through — dark, its ends flickering (uBreak: x, z · how wide; 0 = whole)
  if (uBreak.z > 0.0) { float bd = distance(vXZ, uBreak.xy); c *= smoothstep(uBreak.z * 0.5, uBreak.z, bd) * (bd < uBreak.z * 1.7 ? 0.5 + 0.5 * step(0.45, fract(uT * 17.0 + bd * 0.37)) : 1.0); }
  gl_FragColor = vec4(c * (1.0 + 1.6 * uWave.w * exp(-pow((seq - uWave.z) / 0.075, 2.0))), 1.0);
  #include <colorspace_fragment>
}`;
  const tubeU = { ...NU, uA0: { value: NEON.a0 }, uB0: { value: NEON.b0 }, uA1: { value: NEON.a1 }, uB1: { value: NEON.b1 }, uWave: waveU, uT: timeU, uChase: chaseU, uBreak: { value: new THREE.Vector3(0, 0, 0) } };
  const topNightM = new THREE.ShaderMaterial({ vertexShader: TUBE_V, fragmentShader: TUBE_F, uniforms: tubeU, fog: false });
  const topGlowM = new THREE.ShaderMaterial({ vertexShader: TUBE_V, fragmentShader: TUBE_F, uniforms: tubeU, fog: false });      // (THE BLOOM PASS DRAWS TWINS: its own material)
  // THE FAIRNESS RULE: a light never RECOLOURS THE ROAD's EDGE: the barrier's tops write the stencil (as the player's own car does); every added light is drawn everywhere else
  for (const m of [topDayM, topNightM]) { m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp; }
  const road = new THREE.Group();
  const surf = new THREE.Mesh(surfG, surfM), wall = new THREE.Mesh(wallG, wallM), topDay = new THREE.Mesh(topG, topDayM), topNight = new THREE.Mesh(topG, topNightM), topGlow = new THREE.Mesh(topG, topGlowM);
  surf.receiveShadow = true; wall.castShadow = true; wall.receiveShadow = true;
  for (const m of [surf, wall, topDay, topNight]) { m.frustumCulled = false; road.add(m); }
  scene.add(road);
  // THE GLOW's own scene (the bloom's first pass): the TWINS only, each riding its original's place — its world matrix COPIED into BOTH its
  // matrices and the scene never works one out (P2B's GHOSTING: three.js forced the twins' own identity matrices — docs/sideways.md "THE VIEW");
  // the OCCLUDERS are drawn into its depth first, colour off. `?glow=p2a` = the old way.
  const glowScene = new THREE.Scene();
  if (!GLOW_OLD) { glowScene.matrixAutoUpdate = false; glowScene.matrixWorldAutoUpdate = false; }
  const occM = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, fog: false });
  // (ONE MATERIAL NEVER SERVES BOTH an instanced mesh and a plain one: three.js re-keys the material at every switch between the two —
  //  3 KB of garbage a switch, a megabyte a second. The instanced occluders have their own; so do the instanced shadow casters.)
  const occMI = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, fog: false });
  /** the twins (made once) + their originals: TW[i] rides TO[i] — its world matrix, this frame's, copied */
  const TW = [], TO = [];
  /** a twin in the glow's scene: an EMITTER (its own unlit material) or an OCCLUDER (occM: depth only, drawn first) */
  function ride(m, orig, occluder) {
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.renderOrder = occluder ? -1 : 0;
    if (occluder && GLOW_FLAT) return m;
    glowScene.add(m); TW.push(m); TO.push(orig);
    return m;
  }
  function unride(m) { const i = TW.indexOf(m); if (i >= 0) { TW.splice(i, 1); TO.splice(i, 1); } glowScene.remove(m); }
  ride(topGlow, road, false);
  const HUDU = hudUniforms(THREE), DV = createDistricts(THREE, { hudR: HUDU.uHudR, scene, soft, ride, timeU, nightU, hazeU, camU, neon: NEON, SKY, skyU, skyTex, loadPicture, upload, reduced: REDUCED });
  Object.assign(backM.uniforms, { uFlash: DV.U.uFlash, uPtB: DV.U.uPtB, uSkyS: DV.U.uSkyS, uGap: DV.U.uGap, uLit: DV.U.uLit, uSurge: DV.U.uSurge, uAt: DV.U.uAt, uAsp: DV.U.uAsp, uDim: DV.U.uDim });
  /** THE WEATHER's numbers a frame (district-view.js#frame's `X`): the camera's place · the target's velocity · the lane ahead + the beam's end on the picture */
  const WXA = new Float64Array(12), WXP = new Float64Array(3);
  /** … and what the cars ask (cars.js#frame's `WX`): [0] the rain where they drive (their tires spray) · [1] the fog (their lamps bloom) · [2 … 5] your own car's place + forward · [6] its own spray */
  const WET = new Float64Array(7);
  waterU.uDry = DV.U.uDry; waterU.uDryS = DV.U.uDryS; waterU.uDryL = DV.U.uDryL; for (const k of ['uLit', 'uSurge', 'uAt', 'uStreet']) waterU[k] = DV.U[k]; cloudU.uK = DV.U.uK;
  const occSurf = ride(new THREE.Mesh(surfG, occM), road, true), occWall = ride(new THREE.Mesh(wallG, occM), road, true);
  // the tubes' colours: pink on the left, cyan on the right (set once: the window only moves the positions)
  // (the tops' SIDES — set once: r = the left barrier, g = the right; the colours themselves are the pair's uniforms)
  { const col = topG.attributes.color.array;
    for (let s = 0; s < NS; s++) for (let v = 0; v < 4; v++) { const o = (s * 4 + v) * 3; col[o] = v < 2 ? 1 : 0; col[o + 1] = v < 2 ? 0 : 1; col[o + 2] = 0; } }
  { const sn = surfG.attributes.normal.array, tn = topG.attributes.normal.array; for (let i = 1; i < sn.length; i += 3) sn[i] = 1; for (let i = 1; i < tn.length; i += 3) tn[i] = 1; }
  const twinG = (g, share) => {
    const t = new THREE.BufferGeometry();
    for (const name of Object.keys(g.attributes)) { const a = g.attributes[name]; t.setAttribute(name, share.includes(name) ? a : new THREE.BufferAttribute(new Float32Array(a.array.length), a.itemSize).setUsage(THREE.DynamicDrawUsage)); }
    t.setIndex(g.index); t.boundingSphere = g.boundingSphere; t.rowIdx = g.rowIdx; t.setDrawRange(0, g.drawRange.count);
    return t;
  };
  const RG = [{ surf: surfG, wall: wallG, top: topG }, WHOLE ? null : { surf: twinG(surfG, ['normal']), wall: twinG(wallG, []), top: twinG(topG, ['normal', 'color']) }];
  const RANGED = ['position', 'normal', 'uv', 'aLane', 'aCh'];
  // (each set's ranged attributes in ONE flat list, made once: [ranged, floats a sample] — a frame's loop walks it by index: no list, no iterator)
  for (const G of RG) if (G) { G.ups = []; G.geos = [G.surf, G.wall, G.top]; for (const k of ['surf', 'wall', 'top']) { const g = G[k]; g.rr = {}; for (const a of RANGED) if (g.attributes[a] && !(k !== 'wall' && a === 'normal')) { g.rr[a] = ranged(g.attributes[a]); G.ups.push(g.rr[a], g.attributes[a].array.length / NS); } } }
  const uplM = new THREE.MeshBasicMaterial({ visible: false });
  const upl = WHOLE ? null : ['surf', 'wall', 'top'].map(k => { const m = new THREE.Mesh(RG[1][k], uplM); m.frustumCulled = false; m.renderOrder = -100; scene.add(m); return m; });
  /** a slice s0 … s1 of the staged set is written: its ranges go up (each attribute's floats a sample) */
  function sliceUp(G, s0, s1) {
    const a = RS[0] + s0 > RS[11] ? RS[0] + s0 : RS[11], b = RS[0] + s1;
    if (b <= a) return;
    const sa = ((a % NS) + NS) % NS, n = b - a, n1 = n < NS - sa ? n : NS - sa;
    const U = G.ups;
    for (let i = 0; i < U.length; i += 2) { const per = U[i + 1]; U[i].add(sa * per, n1 * per); if (n > n1) U[i].add(0, (n - n1) * per); }
  }

  // ---- the piers (a column, a cap — ONE instanced box)
  const partG = new THREE.BoxGeometry(1, 1, 1);
  const partKind = new Float32Array(MAX_PARTS);
  partG.setAttribute('aKind', new THREE.InstancedBufferAttribute(partKind, 1).setUsage(THREE.DynamicDrawUsage));
  const partU = { ...NU, uSunDir: { value: SUN_DIR }, uPier: { value: new THREE.Color() }, uTower: { value: new THREE.Color() }, uCable: { value: new THREE.Color() }, uHaze: hazeU, uNight: nightU, tConc: { value: conc1 }, uFoot: footU, uBand: skyU.uBand, uDeep: waterU.uSea, uDry: waterU.uDry, uT: timeU };
  const parts = new THREE.InstancedMesh(partG, new THREE.ShaderMaterial({ vertexShader: PART_V, fragmentShader: PART_F, uniforms: partU, transparent: true }), MAX_PARTS);
  parts.frustumCulled = false; parts.count = 0; scene.add(parts);

  // ---- THE WORLD: THE BRIDGE + THE TOWERS (world.js: ONE instanced unit box a draw, a TEMPLATE a shape) + their glow twins (a body is black: it hides what is behind it). WHERE = scenery.js, f(the course)
  const winTex = windowTexture(THREE), BT = bridgeTemplates(), TT = towerTemplates();
  const decoU = fog => ({ uSunDir: { value: SUN_DIR }, uSeq: waveU, uNeonA0: { value: NEON.a0 }, uNeonB0: { value: NEON.b0 }, uNeonA1: { value: NEON.a1 }, uNeonB1: { value: NEON.b1 }, uAccA: { value: NEON.da }, uAccB: { value: NEON.db }, uNight: nightU, uHaze: hazeU,
    uNightBody: { value: new THREE.Color() }, uTint: { value: new THREE.Color(1, 1, 1) }, uFog: { value: fog }, tConc: { value: conc1 }, tWin: { value: winTex }, uFoot: { value: 0 }, uDeep: waterU.uSea, uDry: waterU.uDry, uT: timeU, uGlowK: { value: 1 }, uNeonK: { value: 1 }, uRoof: { value: new THREE.Vector4(0, 0, 0, 0) }, uCut: { value: new THREE.Vector3(1, 0.2, 0) } });
  // THE BRIDGE: in the main picture (full sharpness), sinking into the clouds as the piers do; by day it casts its shadow on the deck
  const bridgeU = decoU(new THREE.Vector4(-34, -9, 0, 0.7)), bridgeB = createBlocks(THREE, BRIDGE_MAX);
  Object.assign(bridgeU, NU); bridgeU.uNv = NV; bridgeU.uFoot = footU; bridgeU.uBand = skyU.uBand; bridgeU.uAccA = { value: NEON.xa }; bridgeU.uAccB = { value: NEON.xb };
  const bridge = bridgeB.mesh(new THREE.ShaderMaterial({ vertexShader: DECO_V, fragmentShader: DECO_F, uniforms: bridgeU, transparent: true }));
  bridge.renderOrder = 1; bridge.visible = false; bridge.castShadow = true; scene.add(bridge);
  // (its shadow's own depth material: the blocks' taper. THE HEAD is solid — its shadow lies across the deck, the car drives through it)
  const bridgeDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  bridgeDepth.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aInfo;')
      // (by day the fan is not there, and foam throws no shadow)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed.xz *= mix(vec2(1.0), aInfo.yz, position.y + 0.5); if (aInfo.x > 3.5 || abs(aInfo.w - ${FAN.toFixed(2)}) < 0.05) transformed = vec3(0.0);`);
  };
  bridge.customDepthMaterial = bridgeDepth;
  const bridgeGlow = ride(bridgeB.mesh(new THREE.ShaderMaterial({ vertexShader: DECO_V, fragmentShader: DECO_GLOW_F, uniforms: bridgeU })), bridge, false);
  bridgeGlow.visible = false;
  // THE TOWERS THROUGH THE CLOUDS: in THE SOFT PASS (never across the deck or the barriers), between the lower clouds and the near ones
  const skyDecoU = decoU(new THREE.Vector4(-78, -42, 0.14, 0.85)), skyB = createBlocks(THREE, SKY_MAX);
  const SKY_GLOW = 0.24; skyDecoU.uGlowK.value = SKY_GLOW; skyDecoU.uNeonK.value = 0.275; { const c = new THREE.Color(0x140f2e); skyDecoU.uRoof.value.set(c.r, c.g, c.b, 1); }   // (57 % of the light before · dark roofs)
  skyDecoU.uCut.value.z = 1; Object.assign(skyDecoU, NU0); skyDecoU.uNv = { value: 0 };
  // (the towers stand beside the road, not along the bridge: no wave for them — the pair crossfaded with the sky, before = behind)
  skyDecoU.uSeq = { value: new THREE.Vector4(0, 1, 1e6, 0) }; skyDecoU.uNeonA0 = skyDecoU.uNeonA1 = { value: NEON.a }; skyDecoU.uNeonB0 = skyDecoU.uNeonB1 = { value: NEON.b };
  const skyline = skyB.mesh(new THREE.ShaderMaterial({ vertexShader: DECO_V, fragmentShader: DECO_F, uniforms: skyDecoU, transparent: true }));
  skyline.renderOrder = -4; skyline.visible = false; soft.add(skyline);
  const skyGlow = ride(skyB.mesh(new THREE.ShaderMaterial({ vertexShader: DECO_V, fragmentShader: DECO_GLOW_F, uniforms: skyDecoU })), skyline, false);
  skyGlow.visible = false;
  // (the city's towers lie in the skyline's own blocks — never both at once)
  const MOUTH_O = STAGES[Math.min(TUNNEL_FROM, STAGES.length - 1)][COL.w] / 10 + SHOULDER + WALL_T;   // (the deck's half width at THE MOUTH)
  const cityMesh = skyB.mesh(DV.cityM); cityMesh.renderOrder = -4; cityMesh.visible = false; soft.add(cityMesh); DV.cityMeshes.push(cityMesh);
  /** the towers standing now (the tests' eyes): x, z (metres, three's axes), its kind, its tip's height — four numbers a tower */
  const MAX_TOWERS = 40, TOWN = new Float32Array(MAX_TOWERS * 4);
  /** whole numbers a layout keeps: [0] the bridge that is laid (its first sample; −1 none) · [1] the slot the skyline was laid for ·
   *  [2] the towers standing · [3] the bridge's stage row */
  const NUMI = new Int32Array([-1, -1 << 30, 0, 0, 0, 0, 0]), SC = new Int32Array(8);      // (… [4] the window the skyline was laid for: its first sample · [5] the neon pair now · [6] the one before the wave)
  /** THE GHOST TEST's eyes: every block that glows → three points along it on screen + how far its light reaches (CSS px) — makes lists: never in a run */
  function blockLights(out, B, mesh, P) {
    const ox = mesh.position.x, oz = mesh.position.z;
    for (let i = 0; i < mesh.count; i++) {
      const kind = B.info[i * 4], flag = B.info[i * 4 + 3], o = i * 16;
      if (kind < 0.5 && flag < 1.5) continue;
      // its longest side (a column of its matrix), end to end
      let ax = 0, best = 0;
      for (let c = 0; c < 3; c++) { const l = Math.hypot(B.m[o + c * 4], B.m[o + c * 4 + 1], B.m[o + c * 4 + 2]); if (l > best) { best = l; ax = c; } }
      const cx = B.m[o + 12] + ox, cy = B.m[o + 13], cz = B.m[o + 14] + oz, n = flag > 1.5 ? 4 : 1;
      for (let t = -n; t <= n; t++) {
        const f = t / n * 0.5, x = cx + B.m[o + ax * 4] * f, y = cy + B.m[o + ax * 4 + 1] * f, z = cz + B.m[o + ax * 4 + 2] * f;
        P.set(x, y, z).project(cam); if (P.z >= 1) continue;
        const sx = (P.x + 1) / 2 * w, sy = (1 - P.y) / 2 * h;
        P.set(x + 1, y, z).project(cam);
        const ppm = Math.abs((P.x + 1) / 2 * w - sx);
        out.push([sx, sy, 8, 16 + ppm * (flag > 1.5 ? 7 : Math.max(0.6, best / (2 * n + 1)))]);
      }
    }
  }

  // ---- THE ROADSIDE: the lamps, the signs' frames, the chevrons' faces — THREE instanced meshes, placed by the road's rebuild; + their glow twins
  const propU = { ...NU, uSunDir: { value: SUN_DIR }, uPole: { value: new THREE.Color() }, uGlass: { value: new THREE.Color() }, uGlassA: { value: NEON.glassA }, uGlassB: { value: NEON.glassB }, uDark: { value: new THREE.Color() }, ...DV.fade };
  /** a lamp's SIDE (− 1 the left barrier's, + 1 the right's): its glass takes that tube's colour */
  const lampSide = new Float32Array(MAX_LAMPS), lampSideA = new THREE.InstancedBufferAttribute(lampSide, 1).setUsage(THREE.DynamicDrawUsage);
  props.lamp.setAttribute('aSide', lampSideA);
  const propM = new THREE.ShaderMaterial({ vertexShader: PROP_V, fragmentShader: PROP_F, uniforms: propU, transparent: true });   // (transparent: swFade)
  const lamps = new THREE.InstancedMesh(props.lamp, propM, MAX_LAMPS), signs = new THREE.InstancedMesh(props.sign, propM, MAX_SIGNS);
  const signTex = signTexture(), faceU = { tSign: { value: signTex }, uNight: nightU, uK: { value: 1 }, uInk: { value: NEON.ink }, ...DV.fade };
  const signDir = new Float32Array(MAX_SIGNS);
  props.face.setAttribute('aDir', new THREE.InstancedBufferAttribute(signDir, 1).setUsage(THREE.DynamicDrawUsage));
  const faceM = new THREE.ShaderMaterial({ vertexShader: FACE_V, fragmentShader: FACE_F, uniforms: faceU, side: THREE.DoubleSide, transparent: true });
  const faces = new THREE.InstancedMesh(props.face, faceM, MAX_SIGNS);
  faces.instanceMatrix = signs.instanceMatrix;
  for (const m of [lamps, signs, faces]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
  lamps.castShadow = true; signs.castShadow = true;                          // (by day: a real shadow on the deck)
  lamps.customDepthMaterial = signs.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });   // (their own: see occMI)
  const lampsGlow = new THREE.InstancedMesh(props.lamp, new THREE.ShaderMaterial({ vertexShader: PROP_V, fragmentShader: PROP_GLOW_F, uniforms: propU }), MAX_LAMPS);
  lampsGlow.instanceMatrix = lamps.instanceMatrix; lampsGlow.count = 0; ride(lampsGlow, lamps, false);
  // (THE BLOOM PASS DRAWS TWINS — a twin has ITS OWN material: one drawn to the canvas AND into the glow's target is re-keyed twice a frame,
  //  the two have different output colour spaces)
  const facesGlow = new THREE.InstancedMesh(props.face, new THREE.ShaderMaterial({ vertexShader: FACE_V, fragmentShader: FACE_F, uniforms: { ...faceU, uHk: DV.fadeGlow }, side: THREE.DoubleSide, transparent: true }), MAX_SIGNS);
  facesGlow.instanceMatrix = signs.instanceMatrix; facesGlow.count = 0; ride(facesGlow, faces, false);
  const signsOcc = new THREE.InstancedMesh(props.sign, occMI, MAX_SIGNS);
  signsOcc.instanceMatrix = signs.instanceMatrix; signsOcc.count = 0; ride(signsOcc, signs, true);
  /** where the roadside's lights are (the ghost test's eyes): the lamps' glass, the signs' faces — x, y, z a light */
  const LP = new Float32Array((MAX_LAMPS + MAX_SIGNS) * 3), ONE3 = new THREE.Vector3(1, 1, 1);
  // THE TITLE: THE LOGO over its dark BAND — one quad in the screen's own space, drawn AFTER the bloom is added, only while the title shows
  const titleU = { tLogo: { value: blank }, uA: { value: 0 }, uBack: { value: 0 }, uRect: { value: new THREE.Vector4(0, 0, 0.5, 0.1) } };
  const titleQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: TITLE_V, fragmentShader: TITLE_F, uniforms: titleU, depthTest: false, depthWrite: false, fog: false, transparent: true,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }));
  const titleScene = new THREE.Scene();
  titleScene.matrixAutoUpdate = false; titleScene.matrixWorldAutoUpdate = false;
  titleQ.frustumCulled = false; titleQ.visible = false; titleScene.add(titleQ);
  /** the logo's box on the page (CSS px: its middle across, its top, its width) — the lab lays it out, the view only draws it there */
  const TBOX = new Float64Array([195, 60, 360]);
  function placeTitle() {
    const lw = TBOX[2], lh = lw * LOGO.h / LOGO.w;
    // (uRect: the logo's middle + its half size, in the screen's own −1 … 1)
    titleU.uRect.value.set(TBOX[0] / w * 2 - 1, 1 - (TBOX[1] + lh / 2) / h * 2, lw / w, lh / h);
  }

  // ---- the glows (2 quads: the tail light's pool, the underglow)
  const underC = new THREE.Color(0xff2fa0).multiplyScalar(0.167), GQ = 2, glowG = new THREE.BufferGeometry(), glP = new Float32Array(GQ * 4 * 3), glC = new Float32Array(GQ * 4 * 3), glK = new Float32Array(GQ * 4), glUv = new Float32Array(GQ * 4 * 2);
  for (let q = 0; q < GQ; q++) { const u = [0, 0, 1, 0, 0, 1, 1, 1]; glUv.set(u, q * 8); const k = q < 1 ? 3 : 2; for (let v = 0; v < 4; v++) glK[q * 4 + v] = k; }
  glowG.setAttribute('position', new THREE.BufferAttribute(glP, 3).setUsage(THREE.DynamicDrawUsage));
  glowG.setAttribute('aCol', new THREE.BufferAttribute(glC, 3)); glowG.setAttribute('aKind', new THREE.BufferAttribute(glK, 1)); glowG.setAttribute('uv', new THREE.BufferAttribute(glUv, 2));
  { const idx = new Uint16Array(GQ * 6); for (let q = 0; q < GQ; q++) { const a = q * 4, o = q * 6; idx[o] = a; idx[o + 1] = a + 2; idx[o + 2] = a + 1; idx[o + 3] = a + 1; idx[o + 4] = a + 2; idx[o + 5] = a + 3; } glowG.setIndex(new THREE.BufferAttribute(idx, 1)); }
  const glow = new THREE.Mesh(glowG, new THREE.ShaderMaterial({ vertexShader: GLOW_V, fragmentShader: GLOW_F, uniforms: { uUnder: { value: underC } }, transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    // (THE SOFT LIGHTS: never clipped by the road, the barrier or another car — and never over ITS OWN car either: the car's body writes the
    //  stencil (setCar), its glows are drawn everywhere else — the paint stays the paint)
    stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilWriteMask: 0 }));
  glow.frustumCulled = false; glow.renderOrder = 3; scene.add(glow);
  const setGlowCol = (q, c, k) => { for (let v = 0; v < 4; v++) { const o = (q * 4 + v) * 3; glC[o] = c.r * k; glC[o + 1] = c.g * k; glC[o + 2] = c.b * k; } glowG.attributes.aCol.needsUpdate = true; };
  const TAILC = { r: 1, g: 0.165, b: 0.165 }, paintC = new THREE.Color(0xff2fa0);

  // ---- THE FIRE (fx.js): the sprites + the ribbons (+ their twins in the glow's scene), the moments, THE EVENT BUS
  const fx = createFx(THREE, { scene, ride, timeU, nightU, up: cloudU.uUp.value, neon: NEON, D: DRAWN, calm: CALM, reduced: REDUCED, enabled: FX_ON, parts: partsOn, skid, jump: JUMP_LOOK }), FN = fx.N;
  // THE NUCLEAR MOMENT hangs on the streak's own events (10 · 20 · 30: from 10 on its level stays 3, so the crossings have their own) — never on the first frame of a view or of a try picked up
  const nuke = n => { if (LT[1] === 0) return; nukeLight(NKS, timeU.value, n); DV.surge(timeU.value); };
  fx.on('streak', p => { if (p.level === 3 && p.how === STREAK_HOW.up) nuke(10); else if (p.was === 3) nukeCut(NKS, timeU.value, NUKE.lost); });
  fx.on('mark', p => { if (p.n === 20 || p.n === 30) nuke(p.n); });
  const SBOX = new Float64Array([-1, 0, 0, 0]);
  const HUD_EDGE = 28, HUD_PAD = 6, HUD_FLOOR = 1;   // (THE SCORE UP TOP: the score fades, never the cars — P5's 0.2; the box is THE COVER's)
  // THE COVER: is the deck ahead behind the score's box this frame? (separating axes; nothing allocated) COV[0] = 1 | 0
  const LASTD = new Float64Array(1), COV = new Float64Array(1), COV_AHEAD = 230, COV_STEP = 4, COV_PAD = 4, COV_CAR_H = 3.4;
  const QX = new Float64Array(5), QY = new Float64Array(5), RX = new Float64Array(4), RY = new Float64Array(4);
  function coverFrame(didx) { COV[0] = SBOX[0] < 0 ? 0 : coverOf(didx, SBOX[0], SBOX[1], SBOX[2], SBOX[3]); }
  // (the camera's whole matrix once a frame, the point through PT: a decimal handed to a call is boxed — 700 a frame, 6 KB of garbage, the heap's biggest filler)
  const VP = new Float64Array(16), PT = new Float64Array(3), LS = new Float64Array(5), AX = new Float64Array(2);   // (LS: the slice before — its two corners + its lift · AX: the axis)
  function camNow() { const p = cam.projectionMatrix.elements, m = cam.matrixWorldInverse.elements; for (let c = 0; c < 16; c += 4) for (let i = 0; i < 4; i++) VP[c + i] = p[i] * m[c] + p[i + 4] * m[c + 1] + p[i + 8] * m[c + 2] + p[i + 12] * m[c + 3]; }
  function onPic(q) {
    const x = PT[0], y = PT[1], z = PT[2], k = 1 / (VP[3] * x + VP[7] * y + VP[11] * z + VP[15]);
    if ((VP[2] * x + VP[6] * y + VP[10] * z + VP[14]) * k >= 1) return false;
    QX[q] = ((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) * k + 1) / 2 * w; QY[q] = (1 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) * k) / 2 * h; return true;
  }
  function sliceHits() {
    for (let i = 0; i < 6; i++) {
      if (i < 2) { AX[0] = 1 - i; AX[1] = i; } else { const p = i - 2, q = (p + 1) & 3; AX[0] = QY[q] - QY[p]; AX[1] = QX[p] - QX[q]; }
      const nx = AX[0], ny = AX[1];
      let q0 = 1e18, q1 = -1e18, r0 = 1e18, r1 = -1e18;
      for (let k = 0; k < 4; k++) { const dq = QX[k] * nx + QY[k] * ny, dr = RX[k] * nx + RY[k] * ny; if (dq < q0) q0 = dq; if (dq > q1) q1 = dq; if (dr < r0) r0 = dr; if (dr > r1) r1 = dr; }
      if (q1 < r0 || r1 < q0) return false;
    }
    return true;
  }
  function coverOf(didx, l, t, r, b) {
    if (!C) return 0;
    RX[0] = l - COV_PAD; RY[0] = t - COV_PAD; RX[1] = r + COV_PAD; RY[1] = t - COV_PAD; RX[2] = r + COV_PAD; RX[3] = l - COV_PAD;
    const foot = b + COV_PAD;
    camNow();
    const end = didx + COV_AHEAD / STEP_M;
    let have = false;
    for (let k = didx; k <= end; k += COV_STEP) {
      if (k >= C.n) break;
      sample(k);
      const ax = Math.cos(SM[2]), az = Math.sin(SM[2]), e = SM[3] + SHOULDER;   // (the deck a car can be on: the lanes + the shoulder, never the wall)
      PT[1] = 0; PT[0] = SM[0] + ax * e; PT[2] = SM[1] + az * e;
      if (!onPic(2)) { have = false; continue; }
      PT[0] = SM[0] - ax * e; PT[2] = SM[1] - az * e;
      if (!onPic(3)) { have = false; continue; }
      PT[0] = SM[0]; PT[1] = COV_CAR_H; PT[2] = SM[1]; QY[4] = 1e9;
      onPic(4);
      const up = Math.max(0.0, (QY[2] + QY[3]) / 2 - QY[4]);
      if (have) {
        QX[0] = LS[0]; QY[0] = LS[1]; QX[1] = LS[2]; QY[1] = LS[3]; RY[2] = foot + Math.max(up, LS[4]); RY[3] = RY[2];
        if (sliceHits()) return 1;
      }
      LS[0] = QX[3]; LS[1] = QY[3]; LS[2] = QX[2]; LS[3] = QY[2]; LS[4] = up; have = true;
    }
    return 0;
  }
  function placeHud() {
    if (SBOX[0] < 0) { HUDU.uHudR.value.set(-1e5, -1e5, -1e5, -1e5); return; }
    const k = pxW / Math.max(1, w);
    HUDU.uHudR.value.set((SBOX[0] - HUD_PAD) * k, pxH - (SBOX[3] + HUD_PAD) * k, (SBOX[2] + HUD_PAD) * k, pxH - (SBOX[1] - HUD_PAD) * k);
    HUDU.uHudF.value.set(HUD_EDGE * k, HUD_FLOOR);
  }
  const TR = trafficKit ? createTraffic(scene, trafficKit, REDUCED, HUDU) : null;
  // (the cop hides the glow layer behind him, as your own car does — in a chase your tyres' neon was drawn right across his black + white)
  const copOcc = TR ? new THREE.InstancedMesh(TR.meshes[3].geometry, occMI, TR.meshes[3].instanceMatrix.count) : null;
  if (copOcc) { copOcc.instanceMatrix = TR.meshes[3].instanceMatrix; copOcc.count = 0; ride(copOcc, TR.meshes[3], true); }
  // GOLD GEMS (gemview.js — LOOK ONLY: the engine grabs them) + SMART TRAFFIC's air brake (cars.js sees a semi start to brake → the event)
  const GM = createGems(THREE, { scene, ride, nightU, reduced: REDUCED, onGrab: (x, y, z) => fx.gem(x, y, z) });
  if (TR) TR.onBrake = () => fx.brake();
  let fxTex = null;

  // ---- THE CAR
  let car = null, lampGlow = null, glassGlow = null;
  // (THE POP-UP HEADLIGHTS: the headlights' glass is the pods' — its glow twin has its own material: dark until they snap on)
  const lampGlowM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), glassGlowM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), carOcc = [];
  function setCar(c) {
    if (car) { scene.remove(car.group); if (lampGlow) unride(lampGlow); if (glassGlow) unride(glassGlow); for (const m of carOcc) unride(m); carOcc.length = 0; }
    car = c; car.group.rotation.order = 'YXZ';
    car.group.traverse(o => { for (const m of o.material && !(car.beam && o === car.podGlass) ? [].concat(o.material) : []) { m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp; } });   // (THE SOFT LIGHTS: its own glows stay off its body)
    car.paint.color.copy(paintC);
    lampGlow = ride(new THREE.Mesh(car.lamps.geometry, lampGlowM), car.lamps, false);
    // (the beams are in the glass's mesh — its glow twin has the same points, without them)
    const gg = new THREE.BufferGeometry(), g0 = car.podGlass.geometry; for (const k in g0.attributes) gg.setAttribute(k, g0.attributes[k]); gg.setIndex(g0.index); if (car.beam) gg.setDrawRange(0, g0.userData.solid);
    glassGlow = ride(new THREE.Mesh(gg, glassGlowM), car.podGlass, false);
    if (fx) fx.setCar(car);
    // (the car's body hides the tube it is in front of — at the wall, and when it leaves the deck over it)
    for (const m of car.meshes) carOcc.push(ride(new THREE.Mesh(m.geometry, occM), m, true));
    if (car.cel) car.cel.uNight = nightU;
    CARH[0] = car.half[0] - 0.1; CARH[1] = car.half[1];
    scene.add(car.group);
    applyLook();
  }

  // ---- P4B — THE GHOSTS (docs/sideways.md "THE MATCH"): every rival = THE SAME CAR, see-through, its OWN paint (ghosts.js#PAINTS by seat) — …
  const rampU = { uCar: roadU.uCar, uCarF: roadU.uCarF, uShade: roadU.uShade, uShadeH: roadU.uShadeH, uShadeR: roadU.uShadeR, uA: { value: NEON.a }, uB: { value: NEON.b }, uDa: { value: NEON.da }, uDb: { value: NEON.db }, uNight: nightU, uGlow: { value: 0 }, uT: { value: 0 } };
  const rampGlowU = { ...rampU, uGlow: { value: 1 } };
  const rampG = rampGeometry(THREE);
  const ramp = new THREE.Mesh(rampG, new THREE.ShaderMaterial({ vertexShader: RAMP_V, fragmentShader: RAMP_F, uniforms: rampU, side: THREE.DoubleSide }));
  const rampGlow = new THREE.Mesh(rampG, new THREE.ShaderMaterial({ vertexShader: RAMP_V, fragmentShader: RAMP_F, uniforms: rampGlowU, side: THREE.DoubleSide }));
  // THE LANE CALL's arrows (made once, ALWAYS drawn — parked far under the world when no jump is near: compiled by the warm-up)
  const arrowU = { ...rampU, uGlow: { value: 0 } }, arrowGlowU = { ...rampU, uGlow: { value: 1 } }, arrowG = arrowGeometry(THREE), AP = arrowG.getAttribute('position').array;
  const arrows = new THREE.Mesh(arrowG, new THREE.ShaderMaterial({ vertexShader: ARROW_V, fragmentShader: ARROW_F, uniforms: arrowU, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  // (THE SOFT LIGHTS + THE FAIRNESS RULE: … nor the road's SIGNALS — the ramp's chevrons + THE LANE CALL's arrows keep their own colour under a
  //  headlight's beam: the same stencil as the barrier's tubes)
  for (const m of [ramp.material, arrows.material]) { m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp; }
  const arrowsGlow = new THREE.Mesh(arrowG, new THREE.ShaderMaterial({ vertexShader: ARROW_V, fragmentShader: ARROW_F, uniforms: arrowGlowU, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  arrows.renderOrder = 1;
  /** JC (THE LANE CALL): [0] the first arrow's sample (−1 none) · [1] the ramp's start sample · [2..3] the lane's point at the ramp's start (x, z) ·
   *  [4] the HUD marker's alpha now · [5] its x (CSS px) · [6] how many arrows */
  const JC = new Float64Array([-1, -1, 0, 0, 0, 0, 0]);
  const JTIP = [], edgeG = edgeGeometry(THREE, JTIP), edgeM = new THREE.ShaderMaterial({ vertexShader: EDGE_V, fragmentShader: EDGE_F, uniforms: { ...NU, uSunDir: { value: SUN_DIR }, uNight: nightU, uLip: lipU, uTun: roadU.uTun, uPlum: { value: 0 } } });
  const edgeNear = new THREE.Mesh(edgeG, edgeM), edgeFar = new THREE.Mesh(edgeG, edgeM);
  const CARH = [1.3, 2.6], SHN = carShadowAt(0).map(v => v / SHADOW.off), SHD = carShadowAt(0, true).map(v => v / SHADOW.off), AIR = [0];   // (AIR: how strong the shadow of a car in the air is — jumpState)
  /** LN — THE LEAN: [0] the body's roll now (rad, eased) · [1] as this picture shows it */
  const LN = new Float64Array(2);
  for (const m of [ramp, edgeNear, edgeFar, arrows]) { m.frustumCulled = false; m.position.set(0, -5000, 0); scene.add(m); }
  ramp.castShadow = true; edgeNear.receiveShadow = false;
  ride(rampGlow, ramp, false);
  ride(arrowsGlow, arrows, false);
  /** the rods' hot tips in the world (three's axes): [near edge's RODS × 3, far edge's RODS × 3] — written at the placing, read by the sparks */
  const JTW = new Float64Array(JTIP.length * 2);
  /** JP: [0] the placed jump's lip sample (−1 none) · JF: [0] the sparks' clock · [1] the touchdowns seen (the thump) · [2] the sparks' dice */
  const JP = new Int32Array([-1]), JF = new Float64Array([0, 0, 1]);
  function hideJump() { JP[0] = -1; ramp.position.y = -5000; edgeNear.position.y = -5000; edgeFar.position.y = -5000; arrows.position.y = -5000; JC[0] = -1; JC[4] = 0; JC[6] = 0; }
  /** the jump in the road's window (its lip within the window or just behind it) → the ramp + the two broken edges placed there */
  function placeJump(k0) {
    let j = -1;
    if (C && C.T.jump) for (let s = 0; s < 4; s++) { if (C.jK[s] < 0) continue; const L = C.jL[s]; if (L + JUMP_GAP >= k0 - 8 && L - JUMP_RAMP <= k0 + NS && L + JUMP_GAP < C.n) { j = s; break; } }
    if (j < 0) { if (JP[0] >= 0) hideJump(); return; }
    const L = C.jL[j];
    if (JP[0] === L) return;
    JP[0] = L;
    placeArrows(j, L);
    // the ramp: from L − RAMP to the lip, in its lane (the lane's middle: −1 · 0 · 1 lane steps right of the centre line)
    sample(L - JUMP_RAMP);
    const sa = SM[2], rx = Math.cos(sa), rz = Math.sin(sa), off = C.jN[j] * C.jW[j] / FP, lane = C.jW[j] / FP;
    ramp.position.set(SM[0] + rx * off, 0, SM[1] + rz * off); ramp.rotation.set(0, -sa, 0); ramp.scale.set(lane * 0.9, 1, 1);
    // the edges: the deck's whole width (the barriers' outer faces) — the near at the lip, the far turned round at the gap's end
    sample(L);
    const wide = (SM[3] + SHOULDER + WALL_T) * 2 / JUMP_LOOK.edgeW;
    edgeNear.position.set(SM[0], 0, SM[1]); edgeNear.rotation.set(0, -sa, 0); edgeNear.scale.set(wide, 1, 1);
    const nx = SM[0], nz = SM[1];
    sample(L + JUMP_GAP);
    edgeFar.position.set(SM[0], 0, SM[1]); edgeFar.rotation.set(0, -sa + Math.PI, 0); edgeFar.scale.set(wide, 1, 1);
    // the rods' tips in the world (for the sparks): local (x · wide, y, z) turned by the edge's yaw
    const n = JTIP.length / 3;
    for (let e = 0; e < 2; e++) {
      const th = e ? -sa + Math.PI : -sa, c = Math.cos(th), sn = Math.sin(th), ox = e ? SM[0] : nx, oz = e ? SM[1] : nz;
      for (let i = 0; i < n; i++) { const lx = JTIP[i * 3] * wide, lz = JTIP[i * 3 + 2], o = (e * n + i) * 3; JTW[o] = ox + lx * c + lz * sn; JTW[o + 1] = JTIP[i * 3 + 1]; JTW[o + 2] = oz - lx * sn + lz * c; }
    }
  }
  /** THE LANE CALL: the arrows of jump slot j (lip L), flat on the deck in the ramp's lane, every `arrowM` up to the ramp. A placing only — never a frame */
  function placeArrows(j, L) {
    const a0 = laneCallAt(C, j), r0 = L - JUMP_RAMP, stepS = JUMP_LOOK.arrowM / STEP_M, halfL = JUMP_LOOK.arrowL / 2, halfW = C.jW[j] / FP * JUMP_LOOK.arrowW / 2, off = C.jN[j] * C.jW[j] / FP;
    let n = 0, ox = 0, oz = 0;
    for (let k = a0; k < r0 - halfL / STEP_M && n < ARROWS_MAX; k += stepS) {
      const kk = Math.round(k);
      sample(kk);
      const sa = SM[2], rx = Math.cos(sa), rz = Math.sin(sa), fx = Math.sin(sa), fz = -Math.cos(sa);   // (across the road · up the road, three's axes)
      const cx = SM[0] + rx * off, cz = SM[1] + rz * off;
      if (n === 0) { ox = cx; oz = cz; }
      const o = n * 12, px = cx - ox, pz = cz - oz;
      // (corners: 0 tail-left · 1 tail-right · 2 tip-left · 3 tip-right — the uv's order)
      AP[o] = px - rx * halfW - fx * halfL; AP[o + 1] = 0.03; AP[o + 2] = pz - rz * halfW - fz * halfL;
      AP[o + 3] = px + rx * halfW - fx * halfL; AP[o + 4] = 0.03; AP[o + 5] = pz + rz * halfW - fz * halfL;
      AP[o + 6] = px - rx * halfW + fx * halfL; AP[o + 7] = 0.03; AP[o + 8] = pz - rz * halfW + fz * halfL;
      AP[o + 9] = px + rx * halfW + fx * halfL; AP[o + 10] = 0.03; AP[o + 11] = pz + rz * halfW + fz * halfL;
      n++;
    }
    for (let i = n * 12; i < AP.length; i++) AP[i] = 0;   // (the rest: no area)
    arrowG.getAttribute('position').needsUpdate = true;
    arrowG.setDrawRange(0, n * 6);
    arrows.position.set(ox, 0, oz); arrows.updateMatrixWorld();
    sample(r0);
    JC[0] = a0; JC[1] = r0; JC[2] = SM[0] + Math.cos(SM[2]) * off; JC[3] = SM[1] + Math.sin(SM[2]) * off; JC[6] = n;
  }
  /** THE BROKEN GAP in the deck's ribbon: a sample strictly inside a gap → the sample its geometry collapses onto (its first half the
   *  lip's, its second the far edge's: every quad touching it has no area — a clean hole, the world below seen through it), −1 = road */
  function gapTo(k) {
    if (!C || k < 0 || k >= C.n) return -1;
    const m = k & MASK;
    if (C.pj[m] !== 2) return -1;
    const j = C.pg[m] & 3, L = C.jL[j];
    if (C.jK[j] !== C.pg[m] || k <= L) return -1;
    return k - L < (JUMP_GAP >> 1) ? L : L + JUMP_GAP;
  }
  const CHR = new Float64Array(CH_N), CHS = new Float64Array(14), PR = new Float64Array(CHASER.path * 4), PRN = new Float64Array(3), CP = new Float64Array(3), CCK = new Int32Array(4).fill(-1);
  CHR[5] = -1; CHR[CH_STAGE] = -1; CHR[6] = CHR[7] = CHR[8] = CHR[9] = -1; CHS[7] = -1; CHS[9] = -1;
  const LP4 = new Float64Array(4);
  const GCOP = new Float64Array(7);
  /** THE WRECK: [0] its start (−1 none) · [1] wrecks seen · [2] the car he slams into · [3] the hit drawn (0 | 1 · 2 over) · [4 … 6] his place at the start · [7] his side · [8] his speed (m/s) · [9 … 11] the hit's place */
  const WR = new Float64Array(12); WR[0] = -1;
  /** a pattern car's place at a fractional tick (floats — the picture's: cars.js's own sums) → CP [x, y, h] (m, rad — the engine's axes) */
  function copAt(Cc, id, ft) {
    if (!poseOf(Cc, id, ft, LP4)) return false;   // (THE INVISIBLE CAR HOTFIX: carsee.js#poseOf — the SAME place the cars draw a pattern car at)
    CP[0] = LP4[0]; CP[1] = LP4[1]; CP[2] = LP4[2];
    return true;
  }
  /** YOUR PATH `back` metres behind its head → CP (eased between two points; the oldest kept point when it is shorter) */
  function pathAt(back) {
    const n = PRN[0], N = CHASER.path;
    if (n < 1) return false;
    const want = PRN[2] - back;
    let k = PRN[1], left = n;
    while (left > 1) { const p = ((k - 1) % N + N) % N; if (PR[p * 4 + 3] <= want) { const o = k * 4, q = p * 4, ds = PR[o + 3] - PR[q + 3], f = ds > 1e-6 ? (want - PR[q + 3]) / ds : 0; CP[0] = PR[q] + (PR[o] - PR[q]) * f; CP[1] = PR[q + 1] + (PR[o + 1] - PR[q + 1]) * f; CP[2] = PR[q + 2] + (PR[o + 2] - PR[q + 2]) * f; return true; } k = p; left--; }
    const o = k * 4; CP[0] = PR[o] - Math.sin(PR[o + 2]) * (PR[o + 3] - want); CP[1] = PR[o + 1] - Math.cos(PR[o + 2]) * (PR[o + 3] - want); CP[2] = PR[o + 2];
    return true;
  }
  /** ONE FRAME of THE CHASER: the path grows, the chase's moments are seen, his place + light written into CHR (nothing allocated) */
  function chaserFrame(Cc, d, now, dt) {
    const run = d[DRAWN.run];
    if (run === 0 || !Cc) { WR[0] = -1; WR[1] = 0; CHR[CH_LIFT] = 0; CHR[CH_ROLL] = 0; CHR[CH_PITCH] = 0; CHR[0] = 0; CHR[5] = -1; CHR[CH_STAGE] = -1; CHS[2] = 0; CHS[7] = -1; CHS[9] = -1; PRN[0] = 0; PRN[2] = 0; CHR[10] = 0; CCK.fill(-1); CHR[6] = CHR[7] = CHR[8] = CHR[9] = -1; ghostCops(); return; }
    // YOUR PATH (while you drive)
    if (run === 1) {
      const N = CHASER.path, x = d[DRAWN.x], y = d[DRAWN.y];
      if (PRN[0] === 0) { PRN[1] = 0; PRN[0] = 1; PR[0] = x; PR[1] = y; PR[2] = d[DRAWN.v]; PR[3] = 0; PRN[2] = 0; }
      else { const o = PRN[1] * 4, dx = x - PR[o], dy = y - PR[o + 1], ds = Math.sqrt(dx * dx + dy * dy); if (ds > 0.05) { const k = (PRN[1] + 1) % N, q = k * 4; PRN[2] += ds; PR[q] = x; PR[q + 1] = y; PR[q + 2] = d[DRAWN.v]; PR[q + 3] = PRN[2]; PRN[1] = k; if (PRN[0] < N) PRN[0]++; } }
    }
    // the stage's CHASE COPS (drawn as the cop car before they light) — asked a few times a second until each slot's is known
    if (now - CHS[11] > 0.1 || CHS[11] > now) {
      CHS[11] = now;
      for (let s = 0; s < 4; s++) { const k = Cc.tsK[s]; if (k < 0) { CHR[6 + s] = -1; continue; } if (CCK[s] === k && CHR[6 + s] >= 0) continue; CCK[s] = k; CHR[6 + s] = Cc.T && Cc.T.chase ? chaseCop(Cc, s, d[DRAWN.idx]) : -1; }
    }
    // a chase lights up: he comes off the lit car's own place
    if (run === 1 && d[DRAWN.chn] > CHS[2]) {
      CHS[2] = d[DRAWN.chn]; CHS[3] = now; CHS[7] = -1; CHS[9] = -1; CHS[10] = d[DRAWN.cid]; CHS[0] = d[DRAWN.ces]; WR[3] = 0;
      { const ls = Math.floor(CHS[10] / TRAFFIC_MAX); CHR[CH_STAGE] = ls >= 0 && ls < 4 ? Cc.tsK[ls] : -1; }   // (THE INVISIBLE CAR HOTFIX: HIS stage — the id is a slot's, reused every 4 stages)
      if (copAt(Cc, CHS[10], d[DRAWN.ft])) { CHS[4] = CP[0]; CHS[5] = CP[1]; CHS[6] = CP[2]; } else { CHS[4] = d[DRAWN.x]; CHS[5] = d[DRAWN.y]; CHS[6] = d[DRAWN.v]; }
      CHS[1] = CHASER.near + CHASER.far * Math.min(1, d[DRAWN.cg] / COP_CHASE.gapMax); CHS[12] = 0;
    }
    // THE INVISIBLE CAR HOTFIX: the lit car is hidden (he IS the chaser) only while his slot still holds HIS stage — carsee.js checks it again
    { const ls = Math.floor(CHS[10] / TRAFFIC_MAX); CHR[5] = CHS[2] > 0 && ls >= 0 && ls < 4 && Cc.tsK[ls] >= 0 && Cc.tsK[ls] === CHR[CH_STAGE] ? CHS[10] : -1; }
    if (CHS[2] <= 0) { CHR[0] = 0; ghostCops(); return; }
    // THE WRECK: the chase ended by THE SHAKE — he goes for the car you threaded, hits it, tumbles off behind you
    if (d[DRAWN.cwn] > WR[1]) {
      WR[1] = d[DRAWN.cwn]; WR[0] = now; WR[2] = d[DRAWN.cwid]; WR[3] = 0; WR[4] = CHR[1]; WR[5] = CHR[2]; WR[6] = CHR[3]; WR[8] = d[DRAWN.spd];
      WR[7] = copAt(Cc, WR[2], d[DRAWN.ft]) && (CP[0] - CHR[1]) * Math.cos(CHR[3]) - (CP[1] - CHR[2]) * Math.sin(CHR[3]) > 0 ? -1 : 1;   // (away from the car: it is on his right → he tumbles left)
      CHS[7] = now; CHS[9] = -1;
      if (CHR[0] < 0.01) { WR[4] = d[DRAWN.x] - Math.sin(d[DRAWN.v]) * CHASER.near; WR[5] = d[DRAWN.y] - Math.cos(d[DRAWN.v]) * CHASER.near; WR[6] = d[DRAWN.v]; }
    }
    if (WR[0] >= 0) { wreckFrame(Cc, d, now); ghostCops(); return; }
    // ESCAPED (the bridge) · BUSTED (the out)
    if (d[DRAWN.ch] !== 1 && CHS[7] < 0 && CHS[9] < 0) {
      if (d[DRAWN.why] === 3) { CHS[9] = performance.now() / 1000; if (CHS[12] > 0) CHS[1] = CHS[12]; }                                  // (BUSTED: the ram — on the page's clock: the crash's freeze-frame stops the picture's)
      else if (d[DRAWN.ces] > CHS[0]) { CHS[7] = now; CHS[8] = d[DRAWN.lat] > 0 ? -1 : 1; }      // (ESCAPED: he peels off, away from you)
      else CHS[7] = now;
    }
    let want = CHASER.near + CHASER.far * Math.max(0, Math.min(1, d[DRAWN.cg] / COP_CHASE.gapMax)), a = 1, side = 0;
    if (CHS[9] >= 0) { const w = performance.now() / 1000 - CHS[9], u = Math.min(1, w / CHASER.ramS); want = CHS[1] + (CHASER.ram - CHS[1]) * u; if (w > CHASER.hold) a = Math.max(0, 1 - (w - CHASER.hold)); }
    else if (CHS[7] >= 0) { const u = Math.min(1, (now - CHS[7]) / CHASER.peel); want = CHS[1] + CHASER.peelM * u * u; side = CHS[8] * CHASER.peelSide * (u * (2 - u)); a = 1 - u; }
    if (CHS[9] < 0 && CHS[7] < 0) CHS[1] += (want - CHS[1]) * (1 - Math.exp(-dt * CHASER.ease));
    else if (CHS[9] >= 0) CHS[1] = want;
    // ON THE SCREEN: in a sharp corner your line behind you can swing off the picture — he closes up along it (never nearer than `near`) until he is in view
    let dd = CHS[7] >= 0 ? want : CHS[1];
    if (CHS[7] < 0 && CHS[9] < 0) {
      cam.updateMatrixWorld();
      for (let i = 0; i < 8; i++) { pathAt(dd); V.set(CP[0], 0.8, -CP[1]).project(cam); if ((V.x > -0.86 && V.x < 0.86 && V.y > -0.9) || dd <= CHASER.near) break; dd = Math.max(CHASER.near, dd - 1.4); }
      CHS[12] = CHS[12] > 0 ? CHS[12] + (dd - CHS[12]) * (1 - Math.exp(-dt * (dd < CHS[12] ? 8 : CHASER.ease))) : dd;
      dd = CHS[12];
    }
    pathAt(dd);
    let x = CP[0], y = CP[1], h = CP[2];
    if (side) { x += Math.cos(h) * side; y -= Math.sin(h) * side; }
    // THE HOLD: while the lit pattern car can still be hit (HIT_BACK), he is drawn ON IT, whole (carsee.js: a car the engine can hit is drawn where it is)
    if (CHR[5] >= 0 && CHS[9] < 0 && CHS[7] < 0 && copAt(Cc, CHR[5], d[DRAWN.ft]) && (LP4[3] - d[DRAWN.idx] * DS) / FP >= -HIT_BACK) {
      CHS[3] = now; CHS[4] = CP[0]; CHS[5] = CP[1]; CHS[6] = CP[2]; a = 1;
    }
    // (the light-up: from the lit car's place onto your line)
    const b = Math.min(1, (now - CHS[3]) / CHASER.blend);
    if (b < 1) { const k = b * b * (3 - 2 * b); x = CHS[4] + (x - CHS[4]) * k; y = CHS[5] + (y - CHS[5]) * k; h = CHS[6] + (h - CHS[6]) * k; }
    CHR[0] = a; CHR[1] = x; CHR[2] = y; CHR[3] = h; CHR[4] = WR[3] === 2 ? 0 : 1;   // (a wrecked cop's lights stay out until the next chase lights)
    ghostCops();
  }
  /** how far THE CHASER's middle is from your car's, metres, while he drives on your tail (drawn whole, behind you); else 0 (fx's jets end before him) */
  function copBehind(cx, cz, v) {
    if (CHR[0] < 0.5 || WR[0] >= 0 || CHS[2] <= 0 || CHS[7] >= 0) return 0;
    const dx = CHR[1] - cx, dz = -CHR[2] - cz;
    return dx * Math.sin(v) - dz * Math.cos(v) < 0 ? Math.sqrt(dx * dx + dz * dz) : 0;
  }
  /** ONE FRAME of THE WRECK (WR): the lunge to the threaded car's tail · THE HIT (fx.wreck, once) · the tumble off behind you (CHR) */
  function wreckFrame(Cc, d, now) {
    const t = now - WR[0];
    if (t < 0 || t > WRECK.hit + WRECK.life) { CHR[0] = 0; CHR[4] = 0; CHR[CH_LIFT] = 0; CHR[CH_ROLL] = 0; CHR[CH_PITCH] = 0; if (t > WRECK.hit + WRECK.life) { WR[0] = -1; WR[3] = 2; } return; }
    if (t < WRECK.hit) {
      // THE LUNGE: from his place to the car's tail (it moves — read every frame), eased
      let tx = WR[4], ty = WR[5], th = WR[6];
      if (copAt(Cc, WR[2], d[DRAWN.ft])) {
        // (on its FLANK on your line's side, near its rear: a car's rear corner — beside a semi's trailer, never inside it)
        const k = Cc.tck[WR[2]] >= 0 ? Cc.tck[WR[2]] : 3, back = Math.min(KINDS[k][0] / 100 + 0.5, WRECK.back), lat = WR[7] * (KINDS[k][1] / 100 + WRECK.flank);
        tx = CP[0] - Math.sin(CP[2]) * back + Math.cos(CP[2]) * lat; ty = CP[1] - Math.cos(CP[2]) * back - Math.sin(CP[2]) * lat; th = CP[2];
      }
      const u = t / WRECK.hit, k = u * u * (3 - 2 * u);
      CHR[0] = 1; CHR[1] = WR[4] + (tx - WR[4]) * k; CHR[2] = WR[5] + (ty - WR[5]) * k; CHR[3] = WR[6] + (th - WR[6]) * k; CHR[4] = 1;
      CHR[CH_LIFT] = 0; CHR[CH_ROLL] = 0; CHR[CH_PITCH] = 0;
      return;
    }
    if (!WR[3]) {
      // THE HIT — the flash, the sparks, the fireball, the smoke where they meet (three's axes: z = −y), moving at his speed
      WR[3] = 1; WR[9] = CHR[1]; WR[10] = CHR[2]; WR[11] = CHR[3];
      // (the contact: his front corner on the car's side)
      const sp = WR[8] * 0.75, cx = WR[9] + Math.sin(WR[11]) * 1.6 - Math.cos(WR[11]) * WR[7] * 1.0, cy = WR[10] + Math.cos(WR[11]) * 1.6 + Math.sin(WR[11]) * WR[7] * 1.0;
      fx.wreck(cx, -cy, Math.sin(WR[11]) * sp, -Math.cos(WR[11]) * sp, WR[7]);
    }
    // THE TUMBLE: his speed bleeds off (you drive away from him), off to the side, up + over, lights out, fading
    const u = t - WRECK.hit, b = WRECK.brake, go = WR[8] * (1 - Math.exp(-b * u)) / b, sd = WR[7] * WRECK.side * (1 - Math.exp(-3 * u));
    const sn = Math.sin(WR[11]), cs = Math.cos(WR[11]);
    CHR[1] = WR[9] + sn * go + cs * sd; CHR[2] = WR[10] + cs * go - sn * sd; CHR[3] = WR[11] + WR[7] * 0.6 * (1 - Math.exp(-2.5 * u));
    const air = Math.min(1, u / 0.95);
    CHR[CH_LIFT] = REDUCED ? 0 : WRECK.lift * 4 * air * (1 - air);
    CHR[CH_ROLL] = REDUCED ? 0 : -WR[7] * WRECK.roll * (1 - Math.exp(-2.4 * u));
    CHR[CH_PITCH] = REDUCED ? 0 : -WRECK.pitch * Math.sin(Math.PI * air);
    CHR[4] = 0;
    CHR[0] = u > WRECK.life - WRECK.fade ? Math.max(0, (WRECK.life - u) / WRECK.fade) : 1;
  }
  /** THE MATCH: a ghost a cop chases → his bar, faint, behind it (cars.js) */
  function ghostCops() {
    let n = 0;
    for (let i = 0; i < ghostN && i < 7; i++) { if (GCOP[i] <= 0 || GP[i * 4 + 3] <= 0.004) continue; const o = 11 + n * 4; CHR[o] = GP[i * 4]; CHR[o + 1] = GP[i * 4 + 1]; CHR[o + 2] = GP[i * 4 + 2]; CHR[o + 3] = Math.min(1, GP[i * 4 + 3] * 2.5); n++; }
    CHR[10] = n;
  }
  const GHOST_MAX = 7, GP = new Float64Array(GHOST_MAX * 4), GL = new Float64Array(GHOST_MAX);   // (GL: a ghost's height in its flight)   // [x, y (metres, the engine's axes), h (radians), a (0 … 1)] a ghost
  let ghostMesh = null, ghostN = 0;
  const gM4 = new THREE.Matrix4(), gQ = new THREE.Quaternion(), gE = new THREE.Euler(0, 0, 0, 'YXZ'), gP = new THREE.Vector3(), gS = new THREE.Vector3(1, 1, 1);
  const GHOST_V = /* glsl */`
attribute vec3 aC; attribute float aT; attribute vec4 aG; uniform float uK;
varying vec3 vC; varying float vA; varying vec3 vN; varying vec2 vUv; varying float vT; varying vec3 vW; varying float vY;
void main() {
  vUv = uv; vT = aT; vW = mat3(modelMatrix * instanceMatrix) * position; vY = position.y;
  vC = aT > 4.5 ? vec3(1.0) : aT > 2.5 ? aG.rgb : aT > 1.5 ? aC * 1.4 : aT > 0.5 ? aG.rgb : aC;
  vA = aG.a;
  vN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
  vec4 q = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position + normal * (aT > 3.5 && aT < 4.5 ? min(0.16, 0.00356 * q.w / projectionMatrix[1][1]) : 0.0), 1.0);
  if (aT > 4.5 && uK < 1.1) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);   // (the lamps' round lights: by night)
}`;
  const GHOST_F = /* glsl */`
uniform float uK;
varying vec3 vC; varying float vA; varying vec3 vN; varying vec2 vUv; varying float vT; varying vec3 vW; varying float vY;
${HUD_GLSL}
${CAR_GLSL}
void main() {
  if (vA < 0.004) discard;
  // (the new car: its picture in the rival's own paint · the outline: by night a pale tint of it)
  if (vT > 2.5 && vT < 4.5) { vec3 p = sRGBTransferOETF(vec4(vC, 1.0)).rgb; gl_FragColor = vec4(vT > 3.5 ? (uK > 1.1 ? swPale(p) : vec3(0.102, 0.059, 0.141)) : swCar(vUv, p, vN, vW, vY, step(1.1, uK)).rgb, vA * swHud()); return; }
  gl_FragColor = vec4(min(swLit(vC * uK, vN, vY, step(1.1, uK)), vec3(1.0)), vA * swHud());
}`;
  /** the car's pieces → ONE geometry (metres, the car's own frame): position · normal · aC (its colour) · aT (0 its own · 1 THE PAINT · 2 a lamp) */
  function ghostGeometry(c) {
    const g0 = c.group, keep = [g0.position.clone(), g0.rotation.clone()];
    g0.position.set(0, 0, 0); g0.rotation.set(0, 0, 0); g0.updateMatrixWorld(true);
    const P = [], N = [], C = [], T = [], U = [], I = [], nm = new THREE.Matrix3(), v = new THREE.Vector3();
    g0.traverse(o => {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
      const ga = o.geometry.attributes, base = P.length / 3, tone = o.material === c.paint ? 1 : o.material === c.lampMat || o.material === c.glassMat ? 2 : 0;
      nm.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < ga.position.count; i++) {
        v.fromBufferAttribute(ga.position, i).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z);
        if (ga.normal) { v.fromBufferAttribute(ga.normal, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); } else N.push(0, 1, 0);
        if (ga.color) C.push(ga.color.getX(i), ga.color.getY(i), ga.color.getZ(i)); else C.push(0.1, 0.1, 0.12);
        T.push(ga.aO && tone === 1 && ga.aO.getX(i) < 1.5 ? 3 + ga.aO.getX(i) : ga.aO && ga.aO.getX(i) > 2.5 ? 5 : tone); if (ga.uv) U.push(ga.uv.getX(i), ga.uv.getY(i)); else U.push(0, 0);
      }
      const ix = o.geometry.index, ixN = o.geometry.userData.solid || (ix ? ix.count : 0);
      if (ix) for (let i = 0; i < ixN; i++) I.push(base + ix.getX(i)); else for (let i = 0; i < ga.position.count; i++) I.push(base + i);
    });
    g0.position.copy(keep[0]); g0.rotation.copy(keep[1]); g0.updateMatrixWorld(true);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1));
    return g;
  }
  function ghostsMake() {
    if (ghostMesh) return ghostMesh;
    const g = ghostGeometry(car), aG = new THREE.InstancedBufferAttribute(new Float32Array(GHOST_MAX * 4), 4);
    aG.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aG', aG);
    const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ vertexShader: GHOST_V, fragmentShader: GHOST_F, uniforms: { uK: { value: 1 }, uHudR: HUDU.uHudR, uHudF: HUDU.uHudF, uMap: car.cel ? car.cel.uMap : { value: null }, uWing: car.cel ? car.cel.uWing : { value: new THREE.Vector4() }, uTail: car.cel ? car.cel.uTail : { value: new THREE.Vector4() } }, transparent: true, depthWrite: !!car.cel, depthTest: true, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8, fog: false }), GHOST_MAX);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.renderOrder = car.cel ? 5.5 : 4; m.count = 0; m.visible = false;
    // (ONE layer of a see-through car — the body first, its outline only outside it: it writes its depth, so it is drawn after the fire + the smoke)
    scene.add(m);
    ghostMesh = m;
    return m;
  }
  // (the car's PAINT is the car's — `?paint=`; and so is its underglow; its skid's ember is the pair's)
  function setPaint(hex) { paintC.set(hex); underC.copy(paintC).multiplyScalar(0.167); if (car) { car.paint.color.copy(paintC); car.paint.emissive.copy(paintC).multiplyScalar(look === 'night' ? 0.42 : 0); } }

  const bloom = createBloom(renderer);
  // (the stage the palette was last painted for: [0] the stage, [1] the fade — a frame repaints it only when one moved)
  const PAL = new Float64Array([-1, -1]);
  function applyLook() {
    L = LOOKS[look];
    const night = look === 'night';
    hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGround); hemi.intensity = L.hemi;
    sun.color.set(L.sunColor); sun.intensity = L.sun; sun.castShadow = !night;
    renderer.shadowMap.enabled = !night;
    surfM.color.set(L.road); wallM.color.set(L.wall).multiplyScalar(L.concK); partU.uPier.value.set(L.pier); partU.uTower.value.set(L.tower); partU.uCable.value.set(L.cable);
    roadU.uNight.value = night ? 1 : 0; roadU.uAsK.value = L.asK;
    propU.uPole.value.set(L.pole); propU.uGlass.value.set(L.glass); propU.uDark.value.set(L.dark);
    // THE WORLD: the bridge's night body (the painting's: a violet tower washed by its own neon) · the logo's dark band (both looks)
    bridgeU.uNightBody.value.set(L.body); titleU.uBack.value = L.titleBack;
    topDay.visible = !night; topNight.visible = night; topGlow.visible = night; glow.visible = night;
    nightU.value = night ? 1 : 0;
    if (car) { car.lampMat.color.setScalar(night || car.cel ? 1 : 0.62); if (lampGlow) lampGlow.visible = night; if (glassGlow) glassGlow.visible = night; car.paint.emissive.copy(paintC).multiplyScalar(night ? 0.42 : 0); }
    setGlowCol(0, TAILC, 1);
    bridgeU.uTint.value.set(night ? 0xffffff : L.bridge); if (night) { backM.uniforms.uDisc.value.z = 0; backM.uniforms.uDisc.value.w = 0; }
    PAL[0] = -1; layoutSky();
    // (a look change re-keys the lit materials once — never in a frame of play)
    scene.traverse(o => { if (o.material && o.material.isMaterial) o.material.needsUpdate = true; });
  }
  setCar(car0);

  /** the sun after `n` of the road's corners: gold → deep orange; its path on the water weaker as it sinks; the clear zone's alone */
  const SUN_A = new THREE.Color(SUNSET.from), SUN_B = new THREE.Color(SUNSET.to), SUN_PA = new THREE.Color(SUNSET.pale[0]), SUN_PB = new THREE.Color(SUNSET.pale[1]);
  function sunFrame(n) {
    const s = n < 0 ? 0 : n > SUNSET.corners ? 1 : n / SUNSET.corners, k = DV.W[0], r = SUNSET.r * Math.min(w, h * 0.55) / w, D4 = backM.uniforms.uDisc.value;
    // (in the fog: no disc, a wide pale glow behind the mist)
    const fog = DV.W[1];
    D4.set(r, skyU.uBand.value - r * (SUNSET.up[0] + (SUNSET.up[1] - SUNSET.up[0]) * s) * w / h, k, k * SUNSET.glow + fog * SUNSET.mist);
    backM.uniforms.uDiscC.value.copy(SUN_A).lerp(SUN_B, s); if (fog > 0) backM.uniforms.uDiscC.value.lerp(SUN_PA, fog); backM.uniforms.uDiscP.value.copy(SUN_PA).lerp(SUN_PB, s); waterU.uPath.value = (k + DV.W[3] * 0.5) * (SUNSET.path[0] + (SUNSET.path[1] - SUNSET.path[0]) * s) * (SHOT[0] ? 1 : 1 - NKS[NK.world]);
  }

  function layoutSky() {
    const hRow = SKY[look][0].horizon / SKY_H, scale = pxW / SKY_W, whole = hRow * SKY_H * scale, band = Math.min(whole, BAND_MAX * pxH);
    skyU.uHRow.value = hRow; skyU.uBand.value = band / pxH; skyU.uTop.value = hRow * (1 - band / whole);
    skyDecoU.uCut.value.x = bloom.height(); skyDecoU.uCut.value.y = band / pxH;
  }
  // ---- THE STAGE's PALETTE (sky-data.js — measured off each picture): the haze, the water's own colour, the sun's glitter, the clouds
  const CASTERS = [], DC = new Float64Array(2), PLUM = new THREE.Color(0x1c1238), casters = () => scene.traverse(o => { if (o.castShadow && o.isMesh) CASTERS.push(o); });   // (dayCity's)
  const cA = new THREE.Color(), cB = new THREE.Color(), WHITE = new THREE.Color(0xffffff);
  const WALL_N = { night: new THREE.Color().setRGB(...NUKE_WALL.night), day: new THREE.Color().setRGB(...NUKE_WALL.day) };
  function paintStage(stage, fade) {
    // (THE DISTRICTS: a stage's sky + palette = its district's — DOWNTOWN's four in turn, as ever; a district's first GEAR UP crossfades into it)
    const A0 = DV.sky(look, stage - 1), a = A0.rec, ta = A0.tex, ha = A0.haze, B0 = DV.sky(look, stage), b = B0.rec, tb = B0.tex, hb = B0.haze, night = look === 'night';
    skyU.tA.value = ta || tb || blank; skyU.tB.value = tb || ta || blank; skyU.uFade.value = fade;
    hazeU.value.copy(cA.set(ha)).lerp(cB.set(hb), fade); scene.fog.color.copy(hazeU.value);
    waterU.uSea.value.copy(cA.set(a.sea)).lerp(cB.set(b.sea), fade);
    waterU.uSun.value.copy(cA.set(a.sun)).lerp(cB.set(b.sun), fade);
    roadU.uSunC.value.copy(waterU.uSun.value);   // (the day deck's sheen = this stage's sun)
    // the clouds: DAY — pastel bodies (the upper sky, lightened), tops lit by the sun's own colour · NIGHT — dark bodies (the upper sky),
    // lit from below by the colour of the sky at the horizon (the city's glow)
    cloudU.uShade.value.copy(cA.set(a.top)).lerp(cB.set(b.top), fade);
    cloudU.uLit.value.copy(cA.set(a.sun)).lerp(cB.set(b.sun), fade);
    cloudU.uGlow.value.copy(cA.set(a.hor)).lerp(cB.set(b.hor), fade);
    if (night) { cloudU.uShade.value.lerp(cA.set(a.mid), 0.3).multiplyScalar(0.8); cloudU.uGlow.value.lerp(WHITE, 0.1); }
    else { cloudU.uShade.value.lerp(cA.set(a.mid), 0.5).lerp(WHITE, 0.3); cloudU.uLit.value.lerp(WHITE, 0.55); }
    {
      // (the stage a run STARTS in — the one the title shows — wears one of THE TITLE's PAIRS: no cyan, aqua or violet beside the logo)
      const sd = C ? C.sd : 1, first = C ? C.T.from : 0, st = stage < first ? first : stage;
      const n1 = NEON_PIN >= 0 ? NEON_PIN : neonAt(sd, st, first, look), n0 = NEON_PIN >= 0 || st <= first ? n1 : neonAt(sd, st - 1, first, look), P0 = PAIRS[look][n0], P1 = PAIRS[look][n1];
      NUMI[5] = n1; NUMI[6] = n0; DV.pair(sd, stage, first);
      NEON.a0.copy(P0.a); NEON.b0.copy(P0.b); NEON.a1.copy(P1.a); NEON.b1.copy(P1.b);
      NEON.a.copy(P0.a).lerp(P1.a, fade); NEON.b.copy(P0.b).lerp(P1.b, fade);
      NEON.da.copy(P0.da).lerp(P1.da, fade); NEON.db.copy(P0.db).lerp(P1.db, fade);
      // the barrier tops: by night the pastels toward cream · by day one plum for every pair (the kerb carries the pair's colours), the bridge's trims its own
      if (night) { NEON.ta.copy(NEON.da).lerp(cA.set(0xfff6e6), 0.25); NEON.tb.copy(NEON.db).lerp(cA, 0.25); NEON.xa.copy(NEON.da); NEON.xb.copy(NEON.db); }
      else { NEON.ta.set(L.trim); NEON.tb.set(L.trim); NEON.xa.set(L.bridgeTrim); NEON.xb.copy(NEON.xa); }
      // the lamps: by night their glass is their side's colour, lightened (it still reads as a lamp);
      // by day plain pale glass
      if (night) { NEON.glassA.copy(NEON.a).lerp(WHITE, 0.45); NEON.glassB.copy(NEON.b).lerp(WHITE, 0.45); }
      else { NEON.glassA.set(L.glass); NEON.glassB.set(L.glass); }
      NEON.ink.copy(NEON.a).lerp(WHITE, 0.12); NEON.ember.copy(NEON.b);
    }
    // THE TOWERS THROUGH THE CLOUDS follow the stage (the same two colours, the same fade; the night's alone: U7) — silhouettes in the stage's own upper sky (their neon + their windows are theirs)
    if (night) skyDecoU.uNightBody.value.copy(cA.set(a.top)).lerp(cB.set(b.top), fade).lerp(cA.set(a.mid), 0.3).multiplyScalar(0.62).addScalar(0.01);
    // (… and the zone's own share: its weights, clouds, the snowfield, the weather's levels, the tunnel's lights)
    DV.paint(look, stage, fade, b);
    // by day THE STORM's clouds are its own: violet bodies, the red strip's light on their undersides
    cloudU.uNight.value = night ? 1 : DV.W[3]; cloudU.uSoft.value = night ? 0 : 1;
    if (!night && DV.W[3] > 0) { cloudU.uShade.value.lerp(cA.set(DAY_ZONES.storm), DV.W[3]); cloudU.uGlow.value.lerp(cA.set(DAY_ZONES.under), DV.W[3]); }
    // by night the horizon melts into what lies under it (in the fog + the snow all of it), the painted strokes lie in the water of every zone but the snow · the nuclear violets' range
    { const Z = DV.W; seamU.value.set(night ? 0.55 * Z[0] + 0.95 * Z[1] + 0.95 * Z[2] + 0.92 * Z[3] : 0, 0.02 + 0.05 * Z[1] + 0.035 * Z[2] + 0.015 * Z[3], 0.55 * Z[1]);
      wetU.value.set(night ? Z[0] + Z[1] + Z[3] : 0, night ? 1.5 : 1.25 + 1.6 * Z[3], night ? 4 * (Z[1] + Z[2] + Z[3]) : 0); const R = RANGE[look], u = nukeU.uVio.value; u.set(0, 0).addScaledVector(R[0], Z[0]).addScaledVector(R[1], Z[1]).addScaledVector(R[2], Z[2]).addScaledVector(R[3], Z[3]).addScaledVector(R[4], Z[4]); u.y = 1 / Math.max(0.05, u.y - u.x); }
    lipU.value = night ? 0 : DV.W[3]; footU.value = night ? 0 : 1 - DV.W[1];   // (in the fog they sink into its bank, as ever)
    dayCity(night ? 0 : DV.S[DST.inside]);
  }
  /** THE NUCLEAR WORLD on what the sun + the lamps light (the deck's sides, the barriers' outer walls), over what the city set: v: how violet · k: what the dark leaves */
  function tone(v, k) { wallM.color.set(L.wall).multiplyScalar(L.concK).lerp(PLUM, 0.75 * DC[0]).multiplyScalar(k).lerp(WALL_N[look], v); }

  /** BY DAY in the city: the road, the barriers, the signs dimmed into its night (numbers only) · no sun shadow: its map drawn once more, empty */
  function dayCity(k) {
    if (look === 'day' && k > 0) { NEON.ta.lerp(cA.set(0x3c2c66), k); NEON.tb.copy(NEON.ta); }
    edgeM.uniforms.uPlum.value = DV.S[DST.inside]; if (k === DC[0] && k === 0) return;
    roadU.uTun.value = k; faceU.uK.value = 1 - 0.35 * k; propU.uPole.value.set(L.pole).multiplyScalar(1 - 0.5 * k);
    if (!CASTERS.length) casters();
    if ((k > 0) !== (DC[0] > 0)) { for (const o of CASTERS) o.castShadow = !(k > 0); DC[1] = 0; }
    DC[0] = k; tone(SHOT[0] ? 0 : NKS[NK.world], 1);
  }

  // ---- the window: the road's samples → the ribbon, the piers, the bridge
  let C = null, TC = null, base = -1e9;   // (TC: the course whose CARS are drawn while I watch a rival; null = C)
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S3 = new THREE.Vector3(), YUP = new THREE.Vector3(0, 1, 0), XAX = new THREE.Vector3(1, 0, 0);
  // a sample → its place (metres, three's axes: x right, z = −up-the-screen), its heading, its half width; before the road's first sample: straight back
  // (ZERO GARBAGE: every number that changes in a frame lives in a typed array or a local — a float written to a closure's variable or a
  //  fresh object's field is a new box on the heap, 20 KB a frame before this)
  const SM = new Float64Array(4), NUM = new Float64Array(3);          // SM: x, z, heading, half width · NUM: [0] the shake · [1] the calm camera's eased lead · [2] THE FLASH's place along the bridge (under 0 = none)
  NUM[2] = -1;
  const WORK = new Float64Array(7);
  /** [0] 1 while THE SHARE CARD's hero frame is drawn (view.shot) */
  const SHOT = new Int32Array(1);
  function sample(k) {
    if (k < 0) { SM[0] = C.px[0] / FP; SM[1] = -(C.py[0] / FP + k * STEP_M); SM[2] = 0; SM[3] = C.pw[0] / FP; return; }
    const m = k & MASK; SM[0] = C.px[m] / FP; SM[1] = -C.py[m] / FP; SM[2] = C.ph[m] * RAD_A; SM[3] = C.pw[m] / FP;
  }
  /** THE BEAMS END BEFORE THE BARRIER (light on empty air looks like a mistake): how far from the lamps, straight on where the nose points, the nearer
   *  cone's outer side meets the road's edge → car.beam.y (m; 99 = nowhere near). One distance a frame */
  function beamEnd(k0, cx, cz, fx, fz) {
    let was = 9, end = 99;
    for (let m = 2; m < 14; m++) {
      const px = cx + fx * m, pz = cz + fz * m; sample(k0);
      sample(k0 + Math.round(((px - SM[0]) * Math.sin(SM[2]) - (pz - SM[1]) * Math.cos(SM[2])) / STEP_M));
      const rx = Math.cos(SM[2]), rz = Math.sin(SM[2]), left = SM[3] + SHOULDER - Math.abs((px - SM[0]) * rx + (pz - SM[1]) * rz) - Math.abs(fx * rz - fz * rx) * (BEAM.x + (BEAM.w1 - 0.2) * m / 14);
      if (left <= 0) { end = m - 1 + (was > 0 ? was / (was - left) : 0) - BEAM.z; break; }
      was = left;
    }
    car.beam.y = Math.max(0, end);
  }
  // (the ribbon's writers — made once: a rebuild allocates nothing)
  function put(P, N, q, x, y, z, nx, ny, nz) { P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = nx; N[q + 1] = ny; N[q + 2] = nz; }
  // ---- THE ROAD IN SLICES (THE STUTTERS; docs/sideways.md): the NEXT window is built AHEAD, a SLICE a frame, into THE OTHER SET of …
  const RS = new Int32Array(13), RF = new Float64Array(2), SETK = new Int32Array([RS_NONE, RS_NONE]), RFI = new Int32Array(1);          // RF: the staged window's own place (x, z — its first sample)
  RS[0] = RS_NONE;
  const sLamp = new Float32Array(MAX_LAMPS * 16), sSign = new Float32Array(MAX_SIGNS * 16), sPart = new Float32Array(MAX_PARTS * 16);
  const sRing = new Float32Array(TUN.rings * 16), sRingSide = new Float32Array(TUN.rings), RING_K = SLOW.ring * 2;   // (THE TUNNEL's rings as staged — a ring every … samples: the look's own · RS[12] = the rings staged)
  const sLampSide = new Float32Array(MAX_LAMPS), sSignDir = new Float32Array(MAX_SIGNS), sPartKind = new Float32Array(MAX_PARTS), sLP = new Float32Array(LP.length);
  const sSkyM = new Float32Array(skyB.m.length), sSkyC = new Float32Array(skyB.col.length), sSkyG = new Float32Array(skyB.glow.length), sSkyI = new Float32Array(skyB.info.length), sTown = new Float32Array(TOWN.length);
  /** THE TOWERS: every slot of the window, either side (scenery.js#towerAt) → its variant's template, scaled, moved, tinted (typed arrays only: no call carries a float) */
  function laySky(k0, ox, oz) {
    { const k = k0 + BACK + TOWER_EVERY + 2 * CHUNK, m = k < C.n ? k : C.n - 1; SK[0] = DV.wallsAt(k, C.pg[m & MASK] + C.T.from, C.T.from) ? 1 : 0; if (SK[0] === 1) { layCity(k0, ox, oz); return; } }
    const M = sSkyM, CC = sSkyC, GG = sSkyG, II = sSkyI, tint = TT.tint, neon = TT.neon;
    const s0 = Math.ceil(k0 / TOWER_EVERY), s1 = Math.floor((k0 + NS - 1) / TOWER_EVERY);
    let n = 0, nt = 0;
    if (look === 'day') { RS[7] = 0; RS[8] = 0; return; }   // (by day the sunset + the water alone: none is built)
    for (let slot = s0 < 0 ? 0 : s0; slot <= s1; slot++) for (let side = -1; side <= 1; side += 2) {
      if (!towerAt(C, slot, side, SC)) continue;
      // (THE WEATHER ZONES: the city's towers in every zone — the built roadside props are gone: weather tells the zones apart)
      const T = TT.T[SC[TWR.kind]];
      if (n + T.n > SKY_MAX || nt >= MAX_TOWERS) continue;
      const s = SC[TWR.size] / 100, x = SC[TWR.x] / FP - ox, z = -SC[TWR.y] / FP - oz, tip = -SC[TWR.tip] / 10, ti = SC[TWR.tint] * 9, ne = SC[TWR.neon] * 6;
      const tm = T.m, tinfo = T.info, role = T.role, fl = T.floor;
      sTown[nt * 4] = x + ox; sTown[nt * 4 + 1] = z + oz; sTown[nt * 4 + 2] = SC[TWR.kind]; sTown[nt * 4 + 3] = tip; nt++;
      for (let b = 0; b < T.n; b++, n++) {
        const o = n * 16, p = b * 16, c = n * 3, r = ti + role[b * 2] * 3, g = role[b * 2 + 1], i4 = n * 4, j4 = b * 4;
        for (let e = 0; e < 12; e++) M[o + e] = tm[p + e] * s;
        M[o + 12] = x + tm[p + 12] * s; M[o + 13] = tip + tm[p + 13] * s; M[o + 14] = z + tm[p + 14] * s; M[o + 15] = 1;
        // (its shaft: from its roof down into the clouds)
        if (fl[b] === 1) { const top = M[o + 13] + M[o + 5] / 2; M[o + 5] = top - SKY_FLOOR; M[o + 13] = (top + SKY_FLOOR) / 2; }
        CC[c] = tint[r]; CC[c + 1] = tint[r + 1]; CC[c + 2] = tint[r + 2];
        if (g === 0) { GG[c] = 0; GG[c + 1] = 0; GG[c + 2] = 0; } else { const q = ne + (g - 1) * 3; GG[c] = neon[q]; GG[c + 1] = neon[q + 1]; GG[c + 2] = neon[q + 2]; }
        II[i4] = tinfo[j4]; II[i4 + 1] = tinfo[j4 + 1]; II[i4 + 2] = tinfo[j4 + 2]; II[i4 + 3] = tinfo[j4 + 3];
      }
    }
    RS[7] = n; RS[8] = nt;
  }
  // ---- U10 — TUNNEL CITY: every cell (world.js#cityAt) the camera can see from this window; the piers in the streets between the rows
  /** SK: [0] what is staged: 0 the storm's towers · 1 the city · [1] the city is staged, waiting for THE MOUTH's black · [2] cells that found no room · [3] the first row · [4] the rows — CR: each row's first + last cell */
  const SK = new Int32Array(5), CR = new Int32Array(64), CO = new Float64Array(9), EY = new Float64Array(4);
  /** how far to either side the camera sees at the towers' feet, for a row `EY[0]` m behind its middle, from `EY[1]` m away → EY[2] */
  function eyeWide() { const sp = Math.sin(PITCH), cp = Math.cos(PITCH), D = EY[1]; EY[2] = ((sp * D - SKY_FLOOR) * sp + (cp * D - EY[0]) * cp) * Math.tan(cam.fov * Math.PI / 360) * w / h; }
  function cityBlock(n, kind, x, y, z, sx, sy, sz, side, own) {
    const M = sSkyM, o = n * 16, c = n * 3, i = n * 4;
    M[o] = sx; M[o + 1] = 0; M[o + 2] = 0; M[o + 3] = 0; M[o + 4] = 0; M[o + 5] = sy; M[o + 6] = 0; M[o + 7] = 0; M[o + 8] = 0; M[o + 9] = 0; M[o + 10] = sz; M[o + 11] = 0; M[o + 12] = x; M[o + 13] = y; M[o + 14] = z; M[o + 15] = 1;
    sSkyC[c] = side; sSkyC[c + 1] = own; sSkyC[c + 2] = kind === 0 ? CO[7] : 0; sSkyG[c] = 0; sSkyG[c + 1] = 0; sSkyG[c + 2] = 0; sSkyI[i] = kind; sSkyI[i + 1] = 1; sSkyI[i + 2] = 1; sSkyI[i + 3] = 0;
  }
  function layCity(k0, ox, oz) {
    const S = CITY.cell; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, n = 0;
    for (let i = -3; i <= 10; i++) { sample(k0 + BACK + i * 10); if (SM[0] < x0) x0 = SM[0]; if (SM[0] > x1) x1 = SM[0]; if (SM[1] < z0) z0 = SM[1]; if (SM[1] > z1) z1 = SM[1]; }
    x0 -= LEAD_MAX + 7; x1 += LEAD_MAX + 7; z0 -= camDist * 0.14; z1 += 44 - camDist * 0.14;   // (… and the rows a crash shows: the camera falls back as far as 53 m)
    const g0 = Math.floor((z0 - 1.66 * camDist) / S), g1 = Math.floor((z1 + 0.62 * camDist) / S); SK[2] = 0; SK[3] = g0; SK[4] = Math.min(32, g1 - g0 + 1);
    // (the piers first: they stand where the road crosses the middle of a street between two rows — never on a roof)
    let was = 1 << 30;
    for (let k = k0 < 0 ? 0 : k0; k < k0 + NS && k < C.n; k++) { const m = k & MASK, r = Math.floor(-C.py[m] / FP / S); if (r !== was && was !== 1 << 30 && C.pj[m] !== 2 && C.pb[m] !== 1) { cityBlock(n, 2, C.px[m] / FP - ox, (SKY_FLOOR - DECK_T) / 2, -C.py[m] / FP - oz, 3, -SKY_FLOOR - DECK_T, 3, 0, 0); n++; } was = r; }
    for (let gz = g1; gz >= g0 && g1 - gz < 32; gz--) {
      EY[0] = (gz + 0.5) * S - z1; EY[1] = camDist * 1.1; eyeWide();
      const a = Math.floor((x0 - EY[2] - 8) / S - 0.5), b = Math.ceil((x1 + EY[2] + 8) / S); CR[(gz - g0) * 2] = a; CR[(gz - g0) * 2 + 1] = b;
      for (let gx = a; gx <= b; gx++) {
        if (n >= SKY_MAX) { SK[2]++; continue; }
        cityAt(C.sd, gx, gz, CO); const x = CO[0] - ox, z = CO[1] - oz, y = CO[4];
        cityBlock(n, 0, x, (y + SKY_FLOOR) / 2, z, CO[2], y - SKY_FLOOR, CO[3], CO[5], CO[6]); n++;
        if (CO[7] === 1 && n < SKY_MAX - 120) { const bw = 5 + 3 * CO[6], bh = 3.6 + 3.4 * CO[6]; cityBlock(n, 1, x + CO[8] * (CO[2] / 2 - bw / 2 - 1.8), y + bh / 2, z - 0.9, bw, bh, 5.2, CO[5], CO[6]); n++; }
      }
    }
    RS[7] = n; RS[8] = 0;
  }
  /** the staged towers go on screen (the storm's or the city's: one set of blocks) */
  function skyUp() {
    const n = RS[7], city = SK[0] === 1; SK[1] = 0; NUMI[2] = RS[8];
    skyB.m.set(sSkyM); skyB.col.set(sSkyC); skyB.glow.set(sSkyG); skyB.info.set(sSkyI); TOWN.set(sTown);
    skyline.position.set(RF[0], 0, RF[1]); cityMesh.position.copy(skyline.position);
    skyline.count = n; skyGlow.count = n; cityMesh.count = n; skyline.visible = n > 0 && !city; skyGlow.visible = skyline.visible; cityMesh.visible = city; parts.visible = !city; skyB.flush(n);
  }
  function noBridge() { NUMI[0] = -1; bridge.count = 0; bridgeGlow.count = 0; bridge.visible = false; bridgeGlow.visible = false; }
  const PB = new Int32Array([-1, 0, 0, 0, -1, 0]), PB_SCAN = 96, PB_SLICE = 48;   // ([5] bridges that went up in their own frame — 0 in a run)
  function bridgeAheadReset() { PB[0] = -1; PB[2] = 0; PB[3] = 0; PB[4] = -1; }
  function bridgeAhead() {
    if (PB[0] < 0) {
      // the scan: from the window's end (a bridge already in it would be laid), never back over one passed
      let k = PB[4] > base + NS - CHUNK ? PB[4] : base + NS - CHUNK;
      const lim = Math.min(k + PB_SCAN, C.n - 1);
      for (; k < lim; k++) if (C.pb[k & MASK] === 1 && bridgeAt(C, k, SC)) break;
      PB[4] = k;
      if (k >= lim) return;
      const m = SC[BR.k0] & MASK, st = C.pg[m] + C.T.from, row = st < 0 ? 0 : st >= BT.length ? BT.length - 1 : st, T = BT[row];
      if (st >= TUNNEL_FROM) { PB[4] = SC[BR.k0] + BRIDGE_SPAN; return; }   // (a bridge inside the tunnel: nothing to stage)
      PB[0] = SC[BR.k0]; PB[1] = row; PB[2] = 0; PB[3] = T.n; PB[4] = SC[BR.k0] + BRIDGE_SPAN;
      bridgeB.m.set(T.m); bridgeB.col.set(T.col); bridgeB.glow.set(T.glow); bridgeB.info.set(T.info);
    }
    if (PB[2] < PB[3]) {
      const a = PB[2], b = Math.min(PB[3], a + PB_SLICE);
      bridgeB.flushRange(a, b); PB[2] = b;
      bridge.count = 0; bridge.visible = true;   // (drawn with no instance: its buffers go up, nothing is drawn — bridgeGlow stays off)
    } else if (bridge.visible && bridge.count === 0) bridge.visible = false;
  }
  /** THE CITY'S START when its entrance bridge lies BEHIND the window already (a rebuilt picture, a daily picked up, a phone that slept, a watcher who joins): found back along the road, before
   *  the first DV.enter() asks. A bridge that has left the road's ring: the ring's own first sample (he is deep inside) */
  function mouthBehind(k0) {
    if (DV.tunnelFrom() >= 0 || C.T.from >= TUNNEL_FROM || k0 < 0 || C.pg[k0 & MASK] + C.T.from !== TUNNEL_FROM) return;
    const lo = Math.max(0, C.n - MASK); let k = k0;
    while (k > lo) { if (C.pb[k & MASK] !== 1) k--; else if (bridgeAt(C, k, SC) && C.pg[SC[BR.k0] & MASK] + C.T.from === TUNNEL_FROM - 1) break; else k = SC[BR.k0] - 1; }
    DV.tunnelAt(k > lo ? SC[BR.k0] + SC[BR.len] + TUN.portal : lo);
  }
  /** a window's build BEGINS: its first sample `k0` — its road is built first (every slot of it reads its own road: the same towers
   *  whenever they are laid — scenery.js's promise), its place taken, its counts cleared */
  function stageBegin(k0) {
    ensure(C, k0 + NS - 1 + REACH + 1); mouthBehind(k0);
    RS[0] = k0; RS[1] = 0; RS[2] = 0; RS[3] = 0; RS[4] = 0; RS[5] = -1; RS[12] = 0;
    RS[6] = WORLD && Math.floor(k0 / TOWER_EVERY) !== NUMI[1] ? 0 : 1;
    RS[9] = WHOLE ? 0 : 1 - RS[10];
    if (upl) { const G = RG[RS[9]]; upl[0].geometry = G.surf; upl[1].geometry = G.wall; upl[2].geometry = G.top; }
    // THE RING: the set holds window SETK — only the samples past its end are written (a window's move = CHUNK new samples, the
    // ribbon a set missed the move before = CHUNK more); a set that holds nothing, or too far back, is written whole
    // (a set being written holds NO window until its swap: a build left half-way — a restart, a skipped window — is written whole next time)
    if (!WHOLE) { const sk = SETK[RS[9]]; RS[11] = sk !== RS_NONE && k0 >= sk && k0 - sk < NS ? sk + NS : k0; SETK[RS[9]] = RS_NONE; } else RS[11] = k0;
    if (WHOLE || !RFI[0]) { sample(k0); RF[0] = SM[0]; RF[1] = SM[1]; RFI[0] = 1; }
  }
  const staged = () => RS[1] >= NS && RS[6] !== 0;
  /** ONE SLICE of the window being built: `SLICE` samples of ribbon — or, once the ribbon is whole, its towers */
  function stageStep() {
    if (RS[1] < NS) { const s1 = RS[1] + SLICE < NS ? RS[1] + SLICE : NS; build(RS[0], RS[1], s1); if (!WHOLE) sliceUp(RG[RS[9]], RS[1], s1); RS[1] = s1; }
    else if (RS[6] === 0) { laySky(RS[0], RF[0], RF[1]); RS[6] = 2; }
  }
  /** samples s0 … s1 of the window at k0 → the staged set's ribbon + the stage's lamps, signs, piers */
  function build(k0, s0, s1) {
    const ox = RF[0], oz = RF[1], G = RG[RS[9]];
    const sp = G.surf.attributes.position.array, su = G.surf.attributes.uv.array;
    const wp = G.wall.attributes.position.array, wn = G.wall.attributes.normal.array, tp = G.top.attributes.position.array;
    const sl = G.surf.attributes.aLane.array, wu = G.wall.attributes.uv.array, reach = LAMP_HEAD.reach, headY = LAMP_HEAD.y, tc = G.top.attributes.aCh.array;
    let np = RS[2], firstB = RS[5], nl = RS[3], ng = RS[4];
    for (let s = s0; s < s1; s++) {
      const k = k0 + s, gt = gapTo(k); sample(gt >= 0 ? gt : k);   // (a sample inside THE BROKEN GAP is written as its edge's, then collapsed)
      const sx = SM[0], sz = SM[1], sa = SM[2], rx = Math.cos(sa), rz = Math.sin(sa), x = sx - ox, z = sz - oz, e = SM[3] + SHOULDER, o = e + WALL_T;
      // (THE RING: a sample's slot; its ribbon only when the staged set does not hold it yet)
      const slot = WHOLE ? s : ((k % NS) + NS) % NS;
      // THE TUNNEL CITY: is this sample inside ? THE MOUTH stands just past the entrance bridge's end
      const kk = k < 0 ? 0 : k >= C.n ? C.n - 1 : k, stg = C.pg[kk & MASK] + C.T.from;
      if (C.pb[kk & MASK] === 1 && DV.tunnelFrom() < 0 && (s === 0 || C.pb[(kk - 1) & MASK] !== 1) && bridgeAt(C, kk, SC) && C.pg[SC[BR.k0] & MASK] + C.T.from === TUNNEL_FROM - 1) DV.tunnelAt(SC[BR.k0] + SC[BR.len] + TUN.portal);
      const tw = DV.wallsAt(k, stg, C.T.from);
      if (k >= RS[11]) {
      // the surface: left edge, right edge (its normal is straight up: written once, shared by both sets)
      let i = slot * 6;
      sp[i] = x - rx * e; sp[i + 1] = 0; sp[i + 2] = z - rz * e; sp[i + 3] = x + rx * e; sp[i + 4] = 0; sp[i + 5] = z + rz * e;
      // the asphalt tiles in the WORLD (it never bends with the road); THE PAINT rides its own numbers: metres from the centre line ·
      // the rule's half width · metres along
      su[slot * 4] = (sx - rx * e) / TILE_A; su[slot * 4 + 1] = (sz - rz * e) / TILE_A; su[slot * 4 + 2] = (sx + rx * e) / TILE_A; su[slot * 4 + 3] = (sz + rz * e) / TILE_A;
      sl[i] = -e; sl[i + 1] = SM[3]; sl[i + 2] = k * STEP_M; sl[i + 3] = e; sl[i + 4] = SM[3]; sl[i + 5] = k * STEP_M;
      // the walls: [left outer: bottom, top] [left inner: top, bottom] [right inner: bottom, top] [right outer: top, bottom] [underside: left, right]
      i = slot * 30;
      put(wp, wn, i, x - rx * o, -DECK_T, z - rz * o, -rx, 0, -rz); put(wp, wn, i + 3, x - rx * o, WALL_H, z - rz * o, -rx, 0, -rz);
      put(wp, wn, i + 6, x - rx * e, WALL_H, z - rz * e, rx, 0, rz); put(wp, wn, i + 9, x - rx * e, 0, z - rz * e, rx, 0, rz);
      put(wp, wn, i + 12, x + rx * e, 0, z + rz * e, -rx, 0, -rz); put(wp, wn, i + 15, x + rx * e, WALL_H, z + rz * e, -rx, 0, -rz);
      put(wp, wn, i + 18, x + rx * o, WALL_H, z + rz * o, rx, 0, rz); put(wp, wn, i + 21, x + rx * o, -DECK_T, z + rz * o, rx, 0, rz);
      put(wp, wn, i + 24, x - rx * o, -DECK_T, z - rz * o, 0, -1, 0); put(wp, wn, i + 27, x + rx * o, -DECK_T, z + rz * o, 0, -1, 0);
      // (the concrete: along the road · up the wall — in tiles)
      const ua = k * STEP_M / TILE_C, j = slot * 20;
      wu[j] = ua; wu[j + 1] = 0; wu[j + 2] = ua; wu[j + 3] = V_TOP; wu[j + 4] = ua; wu[j + 5] = V_TOP + V_T; wu[j + 6] = ua; wu[j + 7] = V_TOP + V_T + V_IN; wu[j + 8] = ua; wu[j + 9] = 0;
      wu[j + 10] = ua; wu[j + 11] = V_IN; wu[j + 12] = ua; wu[j + 13] = V_IN + V_T; wu[j + 14] = ua; wu[j + 15] = V_IN + V_T + V_TOP; wu[j + 16] = ua; wu[j + 17] = 0; wu[j + 18] = ua; wu[j + 19] = (o + o) / TILE_C;
      // the barrier tops: left (outer, inner), right (inner, outer) — their normal is straight up too (shared)
      i = slot * 12;
      const ty = WALL_H + 0.02;
      tp[i] = x - rx * o; tp[i + 1] = ty; tp[i + 2] = z - rz * o; tp[i + 3] = x - rx * e; tp[i + 4] = ty; tp[i + 5] = z - rz * e; tp[i + 6] = x + rx * e; tp[i + 7] = ty; tp[i + 8] = z + rz * e; tp[i + 9] = x + rx * o; tp[i + 10] = ty; tp[i + 11] = z + rz * o;
      // THE CHASE LIGHTS: the metres along · the side of the corner that comes next (the course's own `ps`)
      { const al = k * STEP_M, ps = C.ps[k < 0 ? 0 : k & MASK], c8 = slot * 8; tc[c8] = al; tc[c8 + 1] = ps; tc[c8 + 2] = al; tc[c8 + 3] = ps; tc[c8 + 4] = al; tc[c8 + 5] = ps; tc[c8 + 6] = al; tc[c8 + 7] = ps; }
      // THE BROKEN GAP: each pair of the cross-section onto its FIRST vertex — no quad that touches this sample has an area
      if (gt >= 0) {
        let q = slot * 6; sp[q + 3] = sp[q]; sp[q + 4] = sp[q + 1]; sp[q + 5] = sp[q + 2];
        q = slot * 30; for (let f = 0; f < 5; f++) { const a = q + f * 6; wp[a + 3] = wp[a]; wp[a + 4] = wp[a + 1]; wp[a + 5] = wp[a + 2]; }
        q = slot * 12; tp[q + 3] = tp[q]; tp[q + 4] = tp[q + 1]; tp[q + 5] = tp[q + 2]; tp[q + 9] = tp[q + 6]; tp[q + 10] = tp[q + 7]; tp[q + 11] = tp[q + 8];
      }
      }
      if (gt >= 0) continue;   // (nothing stands on a gap: no lamp, sign or pier)
      const onBridge = k >= 0 && k < C.n && C.pb[k & MASK] === 1;
      if (onBridge && firstB < 0) firstB = k;
      if (k >= 0 && k < C.n) {
        // THE CHEVRONS (the course's own `pt`: the same for every player): a sign on the OUTSIDE of the corner, facing the oncoming car
        const pt = C.pt[k & MASK];
        if (pt !== 0 && ng < MAX_SIGNS) {
          const d = (o - 0.6 + SIGN_HALF) * (pt > 0 ? -1 : 1), gx = sx + rx * d, gz = sz + rz * d;
          Q.setFromAxisAngle(YUP, Math.PI / 2 - sa * SIGN_YAW);
          M4.compose(V.set(gx, SIGN_Y, gz), Q, ONE3); M4.toArray(sSign, ng * 16); sSignDir[ng] = pt;
          sLP[(MAX_LAMPS + ng) * 3] = gx; sLP[(MAX_LAMPS + ng) * 3 + 1] = SIGN_Y + FACE.y; sLP[(MAX_LAMPS + ng) * 3 + 2] = gz;
          ng++;
        }
        // THE STREET LAMPS: one a side every 48 m, the two sides staggered (none on a bridge: it has its towers); its arm over the edge line
        const lm = k % LAMP_EVERY;
        if (!onBridge && !tw && !(k < DV.tunnelFrom() && k > DV.tunnelFrom() - 100) && (lm === 0 || lm === LAMP_EVERY / 2) && nl < MAX_LAMPS) {   // (… none in the city, none right before its mouth)
          const sd = lm === 0 ? -1 : 1, d = (e + WALL_T / 2) * sd, lx = sx + rx * d, lz = sz + rz * d, hx = lx - rx * sd * reach, hz = lz - rz * sd * reach;
          Q.setFromAxisAngle(YUP, Math.atan2(rx * sd, rz * sd));
          M4.compose(V.set(lx, WALL_H, lz), Q, ONE3); M4.toArray(sLamp, nl * 16); sLampSide[nl] = sd;
          sLP[nl * 3] = hx; sLP[nl * 3 + 1] = WALL_H + headY; sLP[nl * 3 + 2] = hz;
          nl++;
        }
        // THE RINGS overhead (TUNNEL CITY): one every 48 m, the pair's two colours in turn · THE MOUTH's one big ring (its upper half + its lower)
        if (tw && RS[12] + 2 <= TUN.rings) {
          const mouth = k === DV.tunnelFrom();
          if (mouth || (k % RING_K === 0 && k - DV.tunnelFrom() > 50)) for (let i = 0; i < (mouth ? 2 : 1); i++) {
            Q.setFromAxisAngle(YUP, -sa); M4.compose(V.set(sx, 0.9, sz), Q, mouth ? S3.set((o + 0.6) * TUN.mouth[0], TUN.mouth[1 + i], 1) : S3.set(o + 0.6, 1, 1)); M4.toArray(sRing, RS[12] * 16); sRingSide[RS[12]] = mouth ? 2 : (k / RING_K) & 1; RS[12]++;
          }
        }
      }
      // a pier every 32 m (none under a bridge) + one at each end of a jump's gap, by day alone (kind 4)
      const gp = !onBridge && k > 6 && k + 6 < C.n && C.pj[k & MASK] !== 2 && ((C.pj[(k - 6) & MASK] === 2 && C.pj[(k - 5) & MASK] !== 2) || (C.pj[(k + 6) & MASK] === 2 && C.pj[(k + 5) & MASK] !== 2)) ? 4 : 0;
      if (!onBridge && !tw && (gp || ((k % PIER_EVERY) + PIER_EVERY) % PIER_EVERY === 0) && np + 3 <= MAX_PARTS) {
        Q.setFromAxisAngle(YUP, -sa);
        M4.compose(V.set(sx, (PIER_FOOT - DECK_T) / 2 - 1, sz), Q, S3.set(3.2, -PIER_FOOT - DECK_T + 2, 3.2)); M4.toArray(sPart, np * 16); sPartKind[np] = gp;
        M4.compose(V.set(sx, -DECK_T - 0.9, sz), Q, S3.set(o * 2 - 1.5, 1.8, 2.6)); M4.toArray(sPart, (np + 1) * 16); sPartKind[np + 1] = gp;
        M4.compose(V.set(sx, WATER_Y + 0.2, sz), Q, S3.set(FOAM * 2 + 3.2, 0.02, FOAM * 2 + 3.2)); M4.toArray(sPart, (np + 2) * 16); sPartKind[np + 2] = 3;
        np += 3;
      }
    }
    RS[2] = np; RS[3] = nl; RS[4] = ng; RS[5] = firstB;
  }
  /** THE SWAP: the staged window goes on screen — its set of buffers is the one drawn, the small lists are copied, the bridge + the towers follow */
  function commit() {
    const k0 = RS[0], G = RG[RS[9]], firstB = RS[5], nl = RS[3], ng = RS[4], np = RS[2];
    // (the slices went up as they were built — sliceUp; P3A's whole build — `?road=whole` / `static` — goes up here, whole)
    if (WHOLE) { for (let i = 0; i < G.ups.length; i += 2) G.ups[i].whole(); }
    else { SETK[RS[9]] = k0; const s0 = ((k0 % NS) + NS) % NS; for (let i = 0; i < 3; i++) { const g = G.geos[i]; g.setDrawRange(s0 * g.rowIdx, (NS - 1) * g.rowIdx); } }
    if (RS[9] !== RS[10]) { RS[10] = RS[9]; surf.geometry = G.surf; occSurf.geometry = G.surf; wall.geometry = G.wall; occWall.geometry = G.wall; topDay.geometry = G.top; topNight.geometry = G.top; topGlow.geometry = G.top; }
    road.position.set(RF[0], 0, RF[1]);
    placeJump(k0);   // (the ramp + the broken edges: moved only when the window's jump changes)
    lamps.instanceMatrix.array.set(sLamp); signs.instanceMatrix.array.set(sSign); parts.instanceMatrix.array.set(sPart);
    lampSide.set(sLampSide); signDir.set(sSignDir); partKind.set(sPartKind); LP.set(sLP);
    // THE TUNNEL: its rings · THE MOUTH at its first sample
    DV.rings.instanceMatrix.array.set(sRing); DV.ringSide.set(sRingSide); DV.rings.count = RS[12]; DV.ringsGlow.count = RS[12]; DV.rings.instanceMatrix.needsUpdate = true; DV.ringSideA.needsUpdate = true;
    { const kp = DV.tunnelFrom(); if (kp >= 0 && kp > k0 - 160 && kp < k0 + NS) { sample(kp); DV.portalAt(SM[0], SM[1], Math.sin(SM[2]), -Math.cos(SM[2])); } }   // (THE MOUTH: the weather stops dead at its plane)
    // THE BRIDGE (the first in the window; scenery.js#bridgeAt): a new one = ONE copy of its row's TEMPLATE into the blocks' buffers; while it stays, nothing
    if (WORLD && firstB >= 0 && bridgeAt(C, firstB, SC)) {
      if (SC[BR.k0] !== NUMI[0]) {
        const m = SC[BR.k0] & MASK, st = C.pg[m] + C.T.from, row = st < 0 ? 0 : st >= BT.length ? BT.length - 1 : st, T = BT[row];
        NUMI[0] = SC[BR.k0]; NUMI[3] = row;
        // (THE BRIDGE AHEAD: handed over already → nothing to copy; half → the rest; none → whole) (inside the tunnel: no towers, no cables; THE WAVE still runs)
        if (st >= TUNNEL_FROM) { /* nothing to lay */ }
        else if (PRE && PB[0] === SC[BR.k0] && PB[1] === row) { if (PB[2] < PB[3]) { bridgeB.flushRange(PB[2], PB[3]); PB[5]++; } }
        else { bridgeB.m.set(T.m); bridgeB.col.set(T.col); bridgeB.glow.set(T.glow); bridgeB.info.set(T.info); bridgeB.flush(T.n); if (PRE) PB[5]++; }
        PB[0] = -1; PB[2] = 0; PB[3] = 0;
        { const bn = st >= TUNNEL_FROM ? 0 : T.n; bridge.count = bn; bridgeGlow.count = bn; bridge.visible = bn > 0; bridgeGlow.visible = bn > 0; }
        bridge.position.set(C.px[m] / FP, 0, -C.py[m] / FP);
        waveU.value.x = -C.py[m] / FP; waveU.value.y = 1 / T.len;
      }
    } else if (NUMI[0] >= 0) noBridge();
    // THE TOWERS THROUGH THE CLOUDS: laid again only when the window has moved on a whole slot (20 m) — the stage's, copied
    if (RS[6] === 2) {
      NUMI[1] = Math.floor(k0 / TOWER_EVERY); NUMI[4] = k0;
      if (SK[0] === 1 && !DV.city()) SK[1] = 1; else skyUp();   // (the city waits for THE MOUTH's black)
    }
    lamps.count = nl; lampsGlow.count = nl; signs.count = ng; faces.count = ng; facesGlow.count = ng; signsOcc.count = ng;
    lamps.instanceMatrix.needsUpdate = true; lampSideA.needsUpdate = true; signs.instanceMatrix.needsUpdate = true; props.face.attributes.aDir.needsUpdate = true;
    parts.count = np; parts.instanceMatrix.needsUpdate = true; partG.attributes.aKind.needsUpdate = true;
    WORK[2] = performance.now();
  }
  /** the window at k0 goes on screen NOW: what is not built yet is finished here (a new run's first window, a long stall — or every
   *  window with `?road=whole`: P3A's way), then the swap; the window after it begins */
  function roadTo(k0) {
    if (RS[0] !== k0) stageBegin(k0);
    let late = 0;
    while (!staged()) { stageStep(); late++; }
    if (late > 1) { WORK[0] = performance.now(); WORK[5]++; }
    commit(); base = k0;
    if (!WHOLE) stageBegin(k0 + CHUNK); else RS[0] = RS_NONE;
  }

  // ---- the camera: fixed orientation; its target is smoothed, the car never is
  const tgt = new THREE.Vector3(), want = new THREE.Vector3();
  let tgtSet = false;
  cam.rotation.order = 'YXZ'; cam.rotation.set(-PITCH, 0, 0);
  function fit() {
    const t = Math.tan(cam.fov * Math.PI / 360), aspect = w / h;
    // 30 m of road across on an upright phone; never less than 52 m up the screen on a wide one
    camDist = Math.max(30 / (2 * t * aspect), 52 / (2 * t));
    cam.aspect = aspect; cam.far = camDist + 900; cam.updateProjectionMatrix();
    scene.fog.near = camDist + 70; scene.fog.far = camDist + 290; DV.fog(scene.fog.near, scene.fog.far);
  }

  // a glow quad: its middle + its two half axes come through GV (nine floats handed as arguments are nine boxes at a call the engine's
  // optimizer has not folded in)
  const GV = new Float64Array(9);
  function quad(q) {
    const o = q * 12, mx = GV[0], my = GV[1], mz = GV[2], ax = GV[3], ay = GV[4], az = GV[5], bx = GV[6], by = GV[7], bz = GV[8];
    glP[o] = mx - ax - bx; glP[o + 1] = my - ay - by; glP[o + 2] = mz - az - bz; glP[o + 3] = mx + ax - bx; glP[o + 4] = my + ay - by; glP[o + 5] = mz + az - bz;
    glP[o + 6] = mx - ax + bx; glP[o + 7] = my - ay + by; glP[o + 8] = mz - az + bz; glP[o + 9] = mx + ax + bx; glP[o + 10] = my + ay + by; glP[o + 11] = mz + az + bz;
  }
  /** a picture → a texture ON THE GPU (uploaded now: the warm-up's work, never a frame's) */
  function upload(im, srgb, repeat, mips, aniso = 1) {
    const t = new THREE.Texture(im);
    t.anisotropy = Math.min(aniso, renderer.capabilities.getMaxAnisotropy());
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.generateMipmaps = mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    renderer.initTexture(t);
    WORK[1] = performance.now();
    return t;
  }
  /** the nuclear sky (0: night-1, the night's own first) + its flow map (1) → a promise kept when both stand or failed. They go onto the GPU between runs alone */
  function nukePics() {
    if (skyTex.night[0]) NPIC[0] = skyTex.night[0];
    const one = (i, x) => (NPIC[i] || LT[2] & 1 << i ? null : (LT[2] |= 1 << i, loadPicture(`${SKY_URL}${SKY.night[0].file.replace('.webp', x)}?v=${SKY_REV.night}`).then(im => { LATE.push([i, im]); if (LT[0] === 0) lateStep(); }, () => { LT[2] &= ~(1 << i); })));
    return Promise.all([one(0, '.webp'), one(1, '-flow.webp')]);
  }
  function lateStep() { const [i, im] = LATE.shift(); NPIC[i] = upload(im, i === 0, false, i === 0); }
  /** THE NUCLEAR MOMENT's frame: its clock, then where its walls stand on the picture (from the car's own row to the horizon's). The share picture is never in it */
  function nukeFrame(d, now, dt, didx, dout) {
    const a = NU.uNa.value, b = NU.uNb.value, c = NU.uNc.value, g = NU.uNg.value, was = a.z + b.w > 0, black = DV.black();
    if (!SHOT[0]) {
      if (d[DRAWN.run] === 0) nukeOff(NKS); else if (black > 0) nukeCut(NKS, now, NUKE.mouth);
      nukeStep(NKS, now, dt, dout > 0, REDUCED);
    }
    const on = NKS[NK.at] >= 0 && !SHOT[0], dark = on ? NKS[NK.dark] : 0, world = on ? NKS[NK.world] : 0;
    FN[FXN.nuke] = world; NV.value = world; WXA[11] = on ? 1 - Math.max(dark, NKS[NK.sky]) : 1;
    DV.U.uDim.value = 1 - black; skyDecoU.uGlowK.value = SKY_GLOW * (1 - black) * (1 - world) * (1 - 0.9 * dark);
    if (!on) { a.set(0, 0, 0, 0); b.set(0, 0, 0, 0); g.w = 0; if (was) tone(0, 1); return; }
    sample(didx); V.set(SM[0], 0, SM[1]); cam.updateMatrixWorld(); V.project(cam);
    const foot = Math.min(0.95, Math.max(0.35, (1 - V.y) / 2)), top = skyU.uBand.value, way = foot - top, r1 = foot - way * NKS[NK.p1], r2 = foot - way * NKS[NK.p2], tall = NUKE_TALL / h, pic = NPIC[0] && NPIC[1];
    a.set(REDUCED ? -1 : r1, REDUCED ? 3 : foot + (1.1 - foot) * NKS[NK.back], REDUCED ? world : NKS[NK.on], REDUCED ? 1 : NKS[NK.base]); b.set(NKS[NK.l1], r2, NKS[NK.l2], dark);
    c.x = tall * (0.45 + 0.55 * Math.max(0, r1 - top) / way); c.z = tall * (0.45 + 0.55 * Math.max(0, r2 - top) / way);
    g.set(NKS[NK.gold], pic ? NKS[NK.phase] : -1, 1 / pxH, pic ? NKS[NK.sky] : 0);
    if (pic) { nukeU.tNuke.value = NPIC[0]; nukeU.tFlow.value = NPIC[1]; }
    tone(world, 1 - 0.9 * dark);
  }
  const meter = { calls: 0, tris: 0 };
  /** (the tests' eyes) cells the camera sees now that were not laid */
  function cityMissing() {
    if (!cityMesh.visible) return 0; const S = CITY.cell; let miss = SK[2];
    for (let gz = Math.floor((tgt.z - 1.4 * camDist) / S); gz <= Math.floor((tgt.z + 0.42 * camDist) / S); gz++) { const r = gz - SK[3]; EY[0] = (gz + 0.5) * S - tgt.z; EY[1] = camDist; eyeWide();
      const a = Math.ceil((tgt.x - EY[2] - 6) / S - 0.5), b = Math.floor((tgt.x + EY[2] + 6) / S - 1); if (r < 0 || r >= SK[4]) miss += b - a + 1; else miss += Math.max(0, CR[r * 2] - a) + Math.max(0, b - CR[r * 2 + 1]); }
    return miss;
  }
  const cityInfo = o => { o.city.n = cityMesh.visible ? cityMesh.count : 0; o.city.missing = cityMissing(); o.city.held = SK[1]; return o; };
  let testBox = null, roadIn = false, roadPics = 0, worldIn = false, worldPics = 0, fxIn = false;
  const view = {
    canvas, renderer, scene,
    /** THE FIRE: the effects + THE EVENT BUS — view.fx.on('pop', p => …) (docs/sideways.md "THE EVENTS") */
    fx,
    size(W, H, capDpr = 3) {
      w = Math.max(1, W); h = Math.max(1, H); dpr = Math.min(devDpr, capDpr);
      renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      pxW = Math.round(w * dpr); pxH = Math.round(h * dpr); placeHud();
      for (let l = 0; l < SOFT_RT.length; l++) {
        if (GPU_OLD) SOFT_RT[l].setSize(Math.max(2, pxW >> 1), Math.max(2, pxH >> 1));
        else { const k = Math.min(dpr, 2) / 2 * SOFT[l][0]; SOFT_RT[l].setSize(Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k))); }
      }
      const gd = Math.min(dpr, 2);
      bloom.size(Math.round(w * gd), Math.round(h * gd), GPU_OLD);
      view.soft(softL);
      fit(); layoutSky(); placeTitle();
    },
    /** THE SOFT LEVEL: 0 … 2 — which of the soft pass's + the glow's targets a frame draws into (all made + drawn into behind
     *  the opening: a step in a run swaps a texture and two numbers). → the level now */
    soft(l) {
      if (l == null) return softL;
      softL = l < 0 ? 0 : l >= SOFT_RT.length ? SOFT_RT.length - 1 : Math.floor(l);
      softRT = SOFT_RT[softL]; backM.uniforms.tSoft.value = softRT.texture; waterU.uRes.value.set(softRT.width, softRT.height);
      bloom.level(softL); layoutSky(); DV.size(w, h, pxH, bloom.height(), softRT.width, softRT.height);
      return softL;
    },
    /** A LEVEL's targets drawn into once (behind the opening — the lab draws each level, a frame apart): a level's first frame
     *  in a run then makes nothing on the GPU */
    warmSoft(d, l) { const was = softL; view.soft(l); view.frame(d); view.soft(was); },
    async warm(l = look) {
      const jobs = [];
      for (let i = 0; i < SKY[l].length; i++) if (!skyTex[l][i]) jobs.push(loadPicture(`${SKY_URL}${SKY[l][i].file}?v=${SKY_REV[l]}`).then(im => { skyTex[l][i] = upload(im, true, false, true); }, () => {}));
      if (!cloudTex) jobs.push(loadPicture(`${SKY_URL}${CLOUD_ATLAS.file}?v=${ART_REV}`).then(im => { cloudTex = upload(im, false, false, true); cloudU.tC.value = cloudTex; }, () => {}));
      if (!rippleTex) jobs.push(loadPicture(`${WATER_URL}?v=${ART_REV}`).then(im => { rippleTex = upload(im, false, true, true); waterU.tN.value = rippleTex; }, () => {}));
      // THE ROAD's pictures + the chevrons' own; one that will not load leaves its plain stand-in
      if (!roadIn) {
        const one = (file, srgb, set) => loadPicture(`${ROAD_URL}${file}?v=${ROAD_REV}`).then(im => { set(upload(im, srgb, true, true, 8)); roadPics++; }, () => {});
        jobs.push(one('asphalt.webp', true, t => { surfM.map = t; }), one('asphalt-normal.webp', false, t => { surfM.normalMap = t; }), one('concrete.webp', true, t => { wallM.map = t; partU.tConc.value = t; bridgeU.tConc.value = t; skyDecoU.tConc.value = t; }), one('concrete-normal.webp', false, t => { wallM.normalMap = t; }));
        renderer.initTexture(signTex); WORK[1] = performance.now();
        roadIn = true;
      }
      // THE WORLD's picture: THE LOGO (its own bytes: never colour-managed — the title's blend hands them to the screen as they
      // are); the windows' picture is made in code — uploaded here too
      if (!worldIn) {
        jobs.push(loadPicture(`${TITLE_URL}${LOGO.file}?v=${WORLD_REV}`).then(im => { titleU.tLogo.value = upload(im, false, false, true); worldPics++; }, () => {}));
        renderer.initTexture(winTex); WORK[1] = performance.now();
        worldIn = true;
      }
      // THE FIRE's sprites: ONE grey atlas — a sprite's light is its alpha; uploaded here, with everything else
      if (!fxIn && FX_ON) {
        jobs.push(loadPicture(`${FX_URL}${FX_FILE}?v=${FX_REV}`).then(im => { fxTex = upload(im, false, false, false); fx.atlas(fxTex); }, () => {}));
        fxIn = true;
      }
      // (THE NUCLEAR SKY is there before TAP TO DRIVE, by day too; late or failed, the drive starts anyway: then the sky only takes the violet)
      const pics = l === 'night' ? null : nukePics();
      // THE DISTRICTS' skies (the look's three — 9 … 28 KB each): on the GPU here, with everything else — never in a run
      renderer.initTexture(DV.noise);   // (the fog's noise: made in code, on the GPU here)
      for (const j of DV.warm(l)) jobs.push(j);
      await Promise.all(jobs);
      await Promise.race([pics || nukePics(), new Promise(r => { setTimeout(r, PIC_WAIT); })]);
      PAL[0] = -1;
      return skyTex[l].every(Boolean) && !!cloudTex && !!rippleTex && roadPics === 4 && worldPics === 1 && (!FX_ON || !!fxTex);
    },
    // (… its window laid again: the night's towers)
    setLook(l) { if (l !== look && LOOKS[l]) { look = l; applyLook(); if (C && !WHOLE && base > -1e8) { NUMI[1] = -1 << 30; RS[0] = RS_NONE; roadTo(base); WORK[4] = 0; WORK[5] = 0; } } },
    look: () => look,
    setPaint, setCar,
    /** a new run: its road */
    /** CAMERA FEEL on / off (the stage: reduced motion · the site's Reduced effects · the calm camera = off) */
    feel(on) { CF[6] = on && !CALM && !REDUCED ? 1 : 0; if (!CF[6]) { CF[3] = -1e9; CF[4] = -1e9; } },
    /** WATCH THE LEADER: the cars drawn are the WATCHED rival's (their own road's copy — THE SEE LINE their own car decided); null = mine */
    trafficFrom(course) { TC = course || null; nukeOff(NKS); LT[1] = 0; DV.anew(); NUMI[1] = -1 << 30; RS[0] = RS_NONE; base = -1e9; },   // (… and where HE stands says whether it is the city, its road + towers laid anew: nobody crosses THE MOUTH by a switch)
    /** the run's end is on the screen: nothing of THE NUCLEAR MOMENT stays behind it */
    nukeOut() { nukeCut(NKS, timeU.value, NUKE.out); },
    reset(course) { nukeOff(NKS); LT[1] = 0; CF[3] = -1e9; CF[4] = -1e9; CF[5] = -1e9; C = course; TC = null; base = -1e9; bridgeAheadReset(); RS[0] = RS_NONE; SETK[0] = RS_NONE; SETK[1] = RS_NONE; RFI[0] = 0; WORK[4] = 0; WORK[5] = 0; tgtSet = false; NUM[0] = 0; NUM[1] = 0; NUM[2] = -1; noBridge(); NUMI[1] = -1 << 30; fx.reset(course); GM.reset(); roadU.uBest.value.set(-1, 0); tubeU.uBreak.value.z = 0; SK.fill(0); cityMesh.visible = false; parts.visible = true; hideJump(); JF[1] = 0; AIR[0] = 0; WXP[2] = 0; WXA[3] = 0; WXA[4] = 0; DV.reset(); PAL[0] = -1; },
    /** YOUR BEST: the gold line lies across the road at this sample of the run's road (0 or less = none) */
    best(k) { const on = k > 0; roadU.uBest.value.x = on ? k * STEP_M : -1; fx.best(on ? k : -1); },
    /** THE LAYOUTS RUN BEHIND THE OPENING: a new road is laid a few dozen times before the first drive (code that runs once is slow and makes garbage) */
    settle(idx, times = 60) {
      const k0 = Math.floor(idx / CHUNK) * CHUNK - BACK;
      // (THE RING: each lay is WHOLE here — the sets forget what they hold — so the ribbon's own code is run sixty times too)
      for (let i = 0; i < times; i++) { noBridge(); NUMI[1] = -1 << 30; RS[0] = RS_NONE; SETK[0] = RS_NONE; SETK[1] = RS_NONE; roadTo(k0); }
      // (… and the slices themselves, the way a run builds them: a window ahead, a slice at a time)
      for (let i = 0; i < times && !WHOLE; i++) { SETK[1 - RS[10]] = RS_NONE; stageBegin(k0 + CHUNK); while (!staged()) stageStep(); }
      SETK[1 - RS[10]] = RS_NONE;
      WORK[4] = 0; WORK[5] = 0;
    },
    prime(on, idx) {
      const k0 = Math.floor(idx / CHUNK) * CHUNK - BACK;
      fx.prime(on); DV.prime(on);   // (THE WEATHER ZONES: the fog's, the snow's, the rain's + the flash's programs compile here — never on a zone's bridge)
      if (TR) { sample(idx + 30); TR.prime(on, SM[0], -SM[1]); }
      sample(idx + 30); GM.prime(on, SM[0], SM[1]);
      if (!WORLD) return;
      if (on) {
        const T = BT[0];
        bridgeB.m.set(T.m); bridgeB.col.set(T.col); bridgeB.glow.set(T.glow); bridgeB.info.set(T.info); bridgeB.flush(T.n);
        bridge.count = T.n; bridgeGlow.count = T.n; bridge.visible = true; bridgeGlow.visible = true; NUMI[0] = 1 << 30;
        sample(idx + 60); bridge.position.set(SM[0], 0, SM[1]); cityMesh.count = 1; cityMesh.visible = true;
      } else { noBridge(); bridgeAheadReset(); NUMI[1] = -1 << 30; RS[0] = RS_NONE; roadTo(k0); WORK[4] = 0; WORK[5] = 0; PB[5] = 0; }
    },
    bridgeFlash(t) { NUM[2] = t < 0 || t >= 1 ? -1 : t; },
    /** THE DISTRICTS: the state the stage + the sounds read (district-view.js#DST — the record itself) · the tests' eyes */
    district: DV.S, weather: DV, districtInfo: () => ({ ...cityInfo(DV.info()), portal: DV.gate.visible, skyA: !!skyU.tA.value.image && skyU.tA.value !== blank, skyB: skyU.tB.value !== blank }),
    /** the OTHER set of the road's buffers goes on screen with the same window (behind the opening: both sets are drawn —
     *  handed to the GPU — before the first drive; a run's first swap then hands it nothing new) */
    flip() { if (!WHOLE && base > -1e8) { RS[0] = RS_NONE; roadTo(base); WORK[4] = 0; WORK[5] = 0; } },
    shot(d, into) {
      const keep = FN.slice(), sv = fx.sprites.visible, rv = fx.ribbons.visible, jv = !!fx.jets && fx.jets.visible, ts = tgtSet, tg = tgt.clone(), sh = NUM[0], ti = titleU.uA.value, tq = titleQ.visible;
      FN.fill(0); FN[FXN.shown] = 1; FN[FXN.head] = look === 'night' ? 1 : DV.headDay(); FN[FXN.pods] = FN[FXN.head] > 0 ? 1 : 0; FN[FXN.lean] = leanTo(d[DRAWN.h] - d[DRAWN.v], CALM || REDUCED); NUM[0] = 0;
      fx.sprites.visible = false; fx.ribbons.visible = false; if (fx.jets) fx.jets.visible = false; tgtSet = false; titleQ.visible = false;
      const bx = roadU.uBest.value.x; roadU.uBest.value.x = -1;   // (YOUR BEST's gold line is the screen's, not the card's)
      SHOT[0] = 1;
      // (THE BURST on the card: the car's own exhaust flames, posed at this moment for this one render — fx.heroBurst puts the pool back)
      let unBurst = null; const back = DV.apart();
      try {
        unBurst = BURST_ON ? fx.heroBurst(d) : null;
        this.frame(d);
        roadU.uBest.value.x = -1;
        const c = into.getContext('2d'), cw = canvas.width, chh = canvas.height, bw = into.width, bh = into.height;
        // (the box's shape round THE CAR — close in, as the owner's mockup frames it: SHOT_ZOOM of the picture's short side, the car in the
        //  middle across and a little under the middle down, never past an edge)
        V.set(car.group.position.x - Math.sin(d[DRAWN.h]) * SHOT_TAIL, 0.6, car.group.position.z + Math.cos(d[DRAWN.h]) * SHOT_TAIL).project(cam);
        const px = (V.x + 1) / 2 * cw, py = (1 - V.y) / 2 * chh;
        let w = Math.min(cw, chh * bw / bh) * SHOT_ZOOM, hh = w * bh / bw;
        if (hh > chh) { hh = chh; w = hh * bw / bh; }
        c.drawImage(canvas, Math.max(0, Math.min(cw - w, px - w / 2)), Math.max(0, Math.min(chh - hh, py - hh * 0.5)), w, hh, 0, 0, bw, bh);
      } finally {
        if (unBurst) unBurst();
        back(); PAL[0] = NaN; SHOT[0] = 0; roadU.uBest.value.x = bx; FN.set(keep); fx.sprites.visible = sv; fx.ribbons.visible = rv; if (fx.jets) fx.jets.visible = jv; tgtSet = ts; tgt.copy(tg); NUM[0] = sh; titleU.uA.value = ti; titleQ.visible = tq;
      }
      return into;
    },
    /** THE GHOSTS: the match's rivals' paints by seat (hex strings, ≤ 7) — the instanced car made (once a view) + coloured; [] = none */
    ghosts(paints) {
      const m = ghostsMake(), aG = m.geometry.attributes.aG, c = new THREE.Color();
      ghostN = Math.min(GHOST_MAX, (paints || []).length);
      for (let i = 0; i < GHOST_MAX; i++) { c.set(paints && paints[i] ? paints[i] : '#ffffff'); aG.array[i * 4] = c.r; aG.array[i * 4 + 1] = c.g; aG.array[i * 4 + 2] = c.b; aG.array[i * 4 + 3] = 0; }
      aG.needsUpdate = true; m.count = ghostN; m.visible = false;
    },
    /** … ghost `i` this frame: where (metres, the engine's axes), its heading (radians), how much of it shows (0 … 1) — no allocation */
    ghost(i, x, y, h, a, u = -1, cop = 0) { const o = i * 4; GP[o] = x; GP[o + 1] = y; GP[o + 2] = h; GP[o + 3] = a; GL[i] = u >= 0 ? jumpLift(u) : 0; GCOP[i] = cop; },   // (7B — `cop` 1: a cop chases this rival (his bar shows faint behind it))
    /** THE CHASER's tests' eyes: the record the cars draw from (cars.js#CH_N) + the path's length + the chase seen */
    chaseState: () => ({ a: CHR[0], x: CHR[1], y: CHR[2], h: CHR[3], bar: CHR[4], hide: CHR[5], cops: [CHR[6], CHR[7], CHR[8], CHR[9]], ghosts: CHR[10], dist: CHS[9] >= 0 ? CHS[1] : CHS[12] > 0 ? CHS[12] : CHS[1], gapDist: CHS[1], seen: CHS[2], escAt: CHS[7], path: PRN[0], wreck: WR[0], wrecks: WR[1], hit: WR[3], lift: CHR[CH_LIFT], roll: CHR[CH_ROLL] }),   // (7A — `u` its flight, 0 … 1; −1 on the ground)
    /** … where ghost `i`'s name tag sits on the screen (CSS px, over its roof) → into `out` [x, y, in front 1 | 0] — no allocation */
    ghostScreen(i, out) { const o = i * 4; V.set(GP[o], 1.6, -GP[o + 1]).project(cam); out[0] = (V.x + 1) / 2 * w; out[1] = (1 - V.y) / 2 * h; out[2] = V.z < 1 ? 1 : 0; return out; },
    /** the score's block on the page (CSS px from the canvas's top-left: l, t, r, b — measured at the HUD's bake, never in a frame) · left < 0 = nothing fades */
    scoreBox(l, t, r, b) { SBOX[0] = l; SBOX[1] = t; SBOX[2] = r; SBOX[3] = b; placeHud(); },
    /** the words that stand on the picture now (CSS px; r < l = none): in the city the rings + the signs fade out behind them */
    words(l, t, r, b) { DV.word(r > l, pxW / Math.max(1, w), l, h - b, r, h - t); },
    /** … the box now, in the picture's pixels (the tests' eyes) */
    hudFade: () => ({ box: Array.from(SBOX), rect: HUDU.uHudR.value.toArray(), edge: HUDU.uHudF.value.x, floor: HUDU.uHudF.value.y }),
    /** THE SCORE OUT OF THE WAY: 1 = the road ahead (or a car on it) is behind the score's box this frame · 0 = clear (a number — no allocation) */
    get scoreCover() { return COV[0]; },
    /** … the tests' eyes: the same test for ANY box, on the last frame's camera (the BEFORE box measured against the same frames) */
    coverOf: (l, t, r, b) => coverOf(LASTD[0], l, t, r, b),
    /** the car's paint for a moment (WATCH THE LEADER: the watched car wears its own colour) */
    paint(hex) { setPaint(hex); },
    /** THE TITLE: how much of the logo + its band shows (0 = none: the quad is not drawn) */
    title(a) { titleU.uA.value = a; titleQ.visible = a > 0.004; },
    /** … and where it is on the page (CSS px: its middle across, its top, its width — never wider than the picture's own pixels) */
    titleBox(cx, top, wide) { TBOX[0] = cx; TBOX[1] = top; TBOX[2] = wide; placeTitle(); },
    frame(d, plain = false) {
      renderer.info.reset();
      const dx0 = d[DRAWN.x], dy0 = d[DRAWN.y], dh = d[DRAWN.h], dv = d[DRAWN.v], didx = d[DRAWN.idx], dspd = d[DRAWN.spd], dout = d[DRAWN.out], dt0 = d[DRAWN.t], dt = d[DRAWN.dt];
      const dstage = d[DRAWN.stage], dfade = d[DRAWN.fade];
      const k0 = Math.floor(didx / CHUNK) * CHUNK - BACK;
      // THE ROAD IN SLICES: the window is swapped in when the car reaches it (built ahead, whole); else ONE slice of the next one
      // (two when the phone draws at half rate: a window lasts 4 m whatever the frame rate)
      const r0 = performance.now();
      if (k0 !== base && !(STATIC && base > -1e8)) roadTo(k0);
      else if (!WHOLE && !staged()) { stageStep(); if (dt > 0.025 && !staged()) stageStep(); }
      if (PRE && WORLD && NUMI[0] < 0 && !SHOT[0] && C) bridgeAhead();   // (THE BRIDGE AHEAD: a slice a frame while no bridge stands)
      WORK[3] = performance.now() - r0; if (WORK[3] > WORK[4]) WORK[4] = WORK[3];
      // TUNNEL CITY begins at THE MOUTH, not on the bridge before it
      const tin = DV.enter(dstage, didx, C ? C.T.from : 0, dt0), pfade = C && dstage === TUNNEL_FROM && C.T.from < TUNNEL_FROM ? tin : dfade;
      if (dstage !== PAL[0] || pfade !== PAL[1]) { PAL[0] = dstage; PAL[1] = pfade; paintStage(dstage, pfade); }
      const night = look === 'night', inCity = DV.S[DST.inside];
      if (SK[1] === 1 && DV.city()) skyUp();
      // THE FIRE: this frame's effects are born + the moments are read off the drawn car (the shake asked, the pods, the crash's pose come back in FN)
      timeU.value = dt0;
      sample(didx); if (!SHOT[0]) FN[FXN.headDay] = night ? 0 : DV.headDay();
      // THE LEAN: the body rolls out of its slide (light.js#LEAN), before fx.update: the jets hang on it (the share picture: there at once)
      { const to = dout ? 0 : leanTo(dh - dv, CALM || REDUCED); LN[1] = SHOT[0] ? to : LN[0] = leanStep(LN[0], to, dt); FN[FXN.lean] = LN[1]; }
      if (!SHOT[0]) fx.update(d, SM[2], NUMI[5]);
      if (FN[FXN.kick] > NUM[0]) NUM[0] = FN[FXN.kick];
      tubeU.uBreak.value.set(FN[FXN.brkX], FN[FXN.brkZ], FN[FXN.brkR]); roadU.uBest.value.y = FN[FXN.best];
      // the car — where the latest tick put it, never smoothed (out: THE CRASH's pose — over the barrier, down through the clouds)
      const cx = dx0 + FN[FXN.dx], cz = -dy0 + FN[FXN.dz], slip = dh - dv;
      const shown = FN[FXN.shown] > 0.5;
      car.group.visible = shown;
      // (out: its lamps die with it — and a car that has gone into the clouds hides nothing, glows nowhere)
      glow.visible = night && dout < 0.5; lampGlow.visible = night && shown; glassGlow.visible = night && shown; for (let i = 0; i < carOcc.length; i++) carOcc[i].visible = shown;
      // THE JUMP (the picture's): up the ramp, the flight's arc, THE SUSPENSION on touchdown (off under reduced motion)
      const ju = d[DRAWN.ju], jr = d[DRAWN.jr], tl = d[DRAWN.jl] >= 0 ? (d[DRAWN.ft] - d[DRAWN.jl]) / 60 : 9;
      let jy = 0, jp = 0;
      if (dout < 0.5) {
        if (ju >= 0) { jy = jumpLift(ju); jp = JUMP_LOOK.lean * (1 - 1.9 * ju); }
        else if (jr >= 0) { jy = JUMP_LOOK.rampH * jr; jp = JUMP_LOOK.lean * Math.min(1, jr * 3); }
        else if (tl < 0.6 && !REDUCED) { const b = Math.exp(-tl * 7); jy = -JUMP_LOOK.bounce * b * Math.cos(tl * 24); jp = -0.04 * b * Math.sin(tl * 24); }
      }
      car.group.position.set(cx, FN[FXN.y] + jy + leanLift(LN[1], car.half[0]), cz); car.group.rotation.set(FN[FXN.pitch] + jp, -dh - FN[FXN.yaw], FN[FXN.roll] + LN[1]);
      // THE SHADOW, away from the light, always the road's own shader (the ramp's too): bigger, paler, further off as the car climbs; it ends where the deck ends; gone as the car goes over the edge
      { const fl = Math.max(0, jy), so = SHADOW.rise * fl + SHADOW.off, bs = 1 + fl * SHADOW.grow, sd = night ? SHN : SHD, k = shown ? SHADOW.k[night ? 1 : 0] * (1 - (1 - (night ? SHADOW.fogNight : SHADOW.fog)) * DV.levels[0]) * Math.max(0, 1 - fl * SHADOW.fade) * Math.max(0, 1 - 2 * Math.max(0, dout)) : 0;
        roadU.uShade.value.set(sd[0] * so, sd[1] * so, k, night ? 0 : 1); roadU.uShadeR.value.set(sd[0] * SHADOW.rise, sd[1] * SHADOW.rise); roadU.uShadeH.value.set(CARH[0] * bs, CARH[1] * bs); AIR[0] = fl > 0.05 && !(C && C.pj[didx & MASK] === 2) ? k : 0;
        // (NO DRAW THAT SHOWS NOTHING: in a run a jump's pieces are drawn only while one is placed; the opening draws them all: compiled)
        const run = d[DRAWN.run] === 1, jp0 = !run || JP[0] >= 0; ramp.material.visible = jp0; rampGlow.material.visible = jp0; arrows.material.visible = jp0; arrowsGlow.material.visible = jp0; edgeM.visible = jp0; }
      // THE POP-UP HEADLIGHTS: the pods turn on their hinge (down … up); the glass, its glow + the beams take the lights' own factor · the tail light burns brighter in a slide
      // (by day only in bad weather: the zone's share of them, a pale cover instead of added light)
      const headK = night ? FN[FXN.head] : 0, dayK = night ? 0 : FN[FXN.head];
      car.pods.rotation.x = (1 - FN[FXN.pods]) * POD_DOWN;
      car.glassMat.color.setScalar(night ? 0.16 + 0.84 * Math.min(1, headK) : 0.62 + 0.38 * Math.min(1, dayK * 2)); glassGlowM.color.setScalar(Math.min(1.7, headK));
      if (car.beam) { car.beam.x = dout < 0.5 ? Math.min(1, headK + dayK) : 0; car.beam.z = night || inCity > 0.5 ? 0 : 1; if (car.beam.x > 0) beamEnd(didx, cx, cz, Math.sin(dh), -Math.cos(dh)); }
      if (car.cel) { car.podGlass.geometry.setDrawRange(0, headK + dayK > 0.01 ? Infinity : car.glassN); const s = night ? Math.min(1, Math.abs(slip) * 1.6) : 0; car.cel.uSlide.value = s; car.lampMat.color.setRGB(1, 1 + 7 * s, 1 + 4 * s); }
      const fast = dspd > LEAN_FROM ? Math.min(dspd - LEAN_FROM, 6) : 0, leadMax = LEAD_MAX + fast * LEAN_REACH;
      sample(didx + 52 + Math.round(fast * LEAN_AHEAD));
      const leadNow = Math.max(-leadMax, Math.min(leadMax, (SM[0] - dx0) * LEAD_K));
      if (CALM) NUM[1] = tgtSet ? NUM[1] + (leadNow - NUM[1]) * (1 - Math.exp(-dt * LEAD_EASE)) : leadNow;
      const lead = CALM ? NUM[1] : leadNow;
      const cr = dout > 0.5 && !REDUCED ? Math.min(1, d[DRAWN.ot] / 0.3) : 0, crk = cr * cr * (3 - 2 * cr);
      want.set(dx0 + FN[FXN.dx] * (0.8 + 0.2 * crk) + lead * (1 - crk), 0, -dy0 + FN[FXN.dz] * (0.8 + 0.2 * crk) - camDist * 0.14 * (1 - 0.6 * crk) + (REDUCED ? 0 : FN[FXN.drop] * DROP_K));
      if (SHOT[0]) want.set(dx0 - Math.sin(dh) * SHOT_TAIL, 0, -dy0 + Math.cos(dh) * SHOT_TAIL);
      if (!tgtSet) { tgt.copy(want); tgtSet = true; }
      else { const k = 1 - Math.exp(-dt * (5.5 + 6 * crk)); tgt.x += (want.x - tgt.x) * k; tgt.z += (want.z - tgt.z) * (1 - Math.exp(-dt * 14)); }
      LT[0] = d[DRAWN.run] === 1 || (d[DRAWN.run] === 2 && d[DRAWN.ot] < 2) ? 1 : 0; if (LT[0] === 0 && LATE.length) lateStep();
      if (!SHOT[0]) LT[1] = d[DRAWN.run] === 1 ? 1 : 0;
      // CAMERA FEEL: read off the drawn record (the gears, the near misses, the streak's level) — a kick the frame they rise
      if (d[DRAWN.run] === 1 && CF[6] > 0 && !SHOT[0]) {
        if (d[DRAWN.gears] > CF[0]) CF[3] = dt0;
        if (d[DRAWN.nm] > CF[1] && dt0 - CF[5] > CAM_FEEL.nearGap) { CF[5] = dt0; if (NUM[0] < CAM_FEEL.near) NUM[0] = CAM_FEEL.near; }
        if (d[DRAWN.skl] >= 3 && CF[2] < 3) CF[4] = dt0;
      }
      CF[0] = d[DRAWN.gears]; CF[1] = d[DRAWN.nm]; CF[2] = d[DRAWN.skl];
      // THE CAMERA LIFTS a touch in the air · a thump on touchdown (CAMERA FEEL's own switch: off under reduced motion)
      const zk = CF[6] > 0 && !SHOT[0] ? camKick(dt0 - CF[3], CAM_FEEL.gear, CAM_FEEL.gearS) + camKick(dt0 - CF[4], CAM_FEEL.nuke, CAM_FEEL.nukeS) + (ju >= 0 ? JUMP_LOOK.camLift * Math.sin(Math.PI * ju) : 0) : 0, dist = camDist * (1 + zk);
      if (d[DRAWN.jn] === JF[1] + 1 && d[DRAWN.run] === 1 && CF[6] > 0 && !SHOT[0] && NUM[0] < JUMP_LOOK.thump) NUM[0] = JUMP_LOOK.thump;
      JF[1] = d[DRAWN.jn];
      CF[7] = zk;
      NUM[0] *= Math.exp(-dt * 9);
      const sh = NUM[0] * 0.7;
      cam.position.set(tgt.x + Math.sin(dt0 * 71) * sh, Math.sin(PITCH) * dist, tgt.z + Math.cos(PITCH) * dist + Math.cos(dt0 * 53) * sh);
      camU.value.copy(tgt);
      nukeFrame(d, dt0, dt, didx, dout);
      // THE SUN (by day): clear of the horizon at corner 0, a little lower with every one of the ROAD's corners, just gone at the 16th, where the fog begins
      if (!night) sunFrame(d[DRAWN.sun]);
      { const on = DV.primed() || DV.U.uK.value > 0.004; clouds.visible = cloudsOn !== false && on; cloudsNear.visible = clouds.visible; }   // (none under the clear road by day: not drawn)
      water.position.x = Math.round(tgt.x / 40) * 40; water.position.z = Math.round(tgt.z / 40) * 40; cityWater.position.copy(water.position);
      // the sun rides with the car (its shadow map covers the road around it)
      if (look === 'day') { sun.target.position.set(cx, 0, cz); sun.position.set(cx + SHADE_FROM.x * 80, SHADE_FROM.y * 80, cz + SHADE_FROM.z * 80); }
      else { sun.position.copy(SUN_DIR).multiplyScalar(80); }
      const ch = Math.cos(dh + FN[FXN.yaw]), shh = Math.sin(dh + FN[FXN.yaw]);
      roadU.uCar.value.set(cx, cz); roadU.uCarF.value.set(shh, -ch);            // (NIGHT GLOSS: where the car's lamps lie on the wet deck)
      { const vk = dt > 0.001 && WXP[2] === 1 ? 1 / dt : 0, vx = (tgt.x - WXP[0]) * vk, vz = (tgt.z - WXP[1]) * vk, sp = Math.hypot(vx, vz), cl = sp > 60 ? 60 / sp : 1, ek = 1 - Math.exp(-dt * 8);
        WXA[3] += (vx * cl - WXA[3]) * ek; WXA[4] += (vz * cl - WXA[4]) * ek; WXP[0] = tgt.x; WXP[1] = tgt.z; WXP[2] = 1;
        WXA[0] = cam.position.x; WXA[1] = cam.position.y; WXA[2] = cam.position.z;
        if (DV.levels[1] > 0.02) {
          cam.updateMatrixWorld(); const asp = w / h;
          V.set(cx, 0.6, cz).project(cam); WXA[5] = V.x * asp; WXA[6] = V.y;
          sample(didx + Math.round(SNOWFALL.laneM / STEP_M)); V.set(SM[0], 0.6, SM[1]).project(cam); WXA[7] = V.x * asp; WXA[8] = V.y;
          V.set(cx + shh * SNOWFALL.beam, 0.6, cz - ch * SNOWFALL.beam).project(cam); WXA[9] = V.x * asp; WXA[10] = V.y;
        } }
      DV.frame(d, DRAWN, night, C ? C.sd : 1, cx, cz, shh, -ch, headK, CHR, softL, !SHOT[0], WXA);
      { const c = DV.U.uCity.value > 0.5, p = DV.primed(); back.visible = !c || p; cityBack.visible = c || p; water.visible = (!c || p) && waterOn !== false; cityWater.visible = c || p; }   // (the warm frames draw both: the city's programs compile behind the opening)
      hemi.intensity = L.hemi * (1 + FLASH.hemi * DV.S[DST.flash]);
      if (night) bloom.gain(1 + 0.25 * DV.levels[0]);   // (NEON FOG: every light blooms wider through it)
      // FAIRNESS FIRST: in a jump's gap the city below is darker (its middle on the picture)
      if (DV.gate.visible) { const g = DV.U.uGap.value, G = DV.gate.position, hw = (MOUTH_O + 0.6) * TUN.mouth[0]; V.set(G.x, 0.9, G.z).project(cam); g.x = (V.x + 1) / 2; g.y = (V.y + 1) / 2; V.set(G.x + hw, 0.9, G.z).project(cam); g.z = V.z < 1 ? Math.abs((V.x + 1) / 2 - g.x) : 0; V.set(G.x, 0.9 + TUN.ringH * TUN.mouth[1], G.z).project(cam); g.w = Math.max(0.01, Math.abs((V.y + 1) / 2 - g.y)); } else if (JP[0] >= 0 && (inCity > 0 || NKS[NK.on] > 0)) { sample(JP[0] + (JUMP_GAP >> 1)); const g = DV.U.uGap.value, hw = SM[3] + 5; V.set(SM[0], 0, SM[1]).project(cam); g.x = (V.x + 1) / 2; g.y = (V.y + 1) / 2; V.set(SM[0] + hw, 0, SM[1] - JUMP_GAP * STEP_M * 0.5 - 2).project(cam); g.z = Math.abs((V.x + 1) / 2 - g.x); g.w = Math.abs((V.y + 1) / 2 - g.y) * (inCity > 0 ? 1 : -1); } else DV.U.uGap.value.z = 0;
      // THE WAVE: while a GEAR UP's change runs (bridgeFlash's `t`), its front climbs the bridge + the road beyond; else the new pair everywhere
      waveU.value.z = NUM[2] < 0 ? 1e6 : NUM[2] * WAVE; waveU.value.w = NUM[2] < 0 ? 0 : flashK;
      // THE SOFT PASS — the water + the clouds, at half size (before the main picture: a tiled GPU never breaks its canvas pass off)
      WORK[6] = performance.now();   // (P4A — `?fps=2`: the frame's own build ends here, the render's submit begins)
      // (THE MOUTH's black hides it whole: not drawn)
      if (!(DV.black() >= 1 && d[DRAWN.run] === 1)) { renderer.setRenderTarget(softRT); renderer.render(soft, cam); renderer.setRenderTarget(null); }
      // the glows (night)
      if (look === 'night') {
        const fwx = shh, fz = -ch;                                               // the car's forward on the ground: where its NOSE points
        // THE TAIL LIGHT: flat on the road (up the ramp with him); none in the air, none while the jets are lit
        { const on = ju < 0 && FN[FXN.jet] <= 0 && !(SHOT[0] && fx.jets && fx.jets.visible) ? 0.5 : 0, z = car.tail[0][2] + TAIL_POOL.back, hw = TAIL_POOL.w * on, hl = TAIL_POOL.l * on;
          GV[0] = cx - fwx * z; GV[1] = 0.06 + (jr >= 0 ? jy : 0); GV[2] = cz - fz * z; GV[3] = ch * hw; GV[4] = 0; GV[5] = shh * hw; GV[6] = fwx * hl; GV[7] = 0; GV[8] = fz * hl; quad(0); }
        GV[0] = cx; GV[1] = 0.045; GV[2] = cz; GV[3] = ch * 2.27; GV[4] = 0; GV[5] = shh * 2.27; GV[6] = fwx * 3.47; GV[7] = 0; GV[8] = fz * 3.47; quad(1);
        glowG.attributes.position.needsUpdate = true;
        // the twins ride their originals (the car's lamps, the road's tubes): this frame's world matrices, copied
        car.group.updateMatrixWorld(); road.updateMatrixWorld(); bridge.updateMatrixWorld();
        for (let i = 0; i < TW.length; i++) { TW[i].matrixWorld.copy(TO[i].matrixWorld); if (!GLOW_OLD) TW[i].matrix.copy(TO[i].matrixWorld); }
        if (copOcc) { copOcc.count = TR.meshes[3].count; copOcc.visible = copOcc.count > 0; }
        bloom.prepare(glowScene, cam);
      } else if (inCity === 0 || DC[1] < 2) { DC[1]++; renderer.shadowMap.needsUpdate = true; }                                // (the sun's map: once, in the main picture's render)
      // THE JUMP in view: the ramp's chevrons chase (still under reduced motion) · the rods spark (a few at a time, while it is near)
      if (JP[0] >= 0) {
        rampU.uT.value = REDUCED ? 0 : dt0; rampGlowU.uT.value = rampU.uT.value; arrowU.uT.value = rampU.uT.value; arrowGlowU.uT.value = rampU.uT.value;
        // THE LANE CALL's HUD marker: from `markFrom` before the first arrow until the car reaches the ramp (eased) — over the ramp's lane
        { const on = JC[0] >= 0 && dout < 0.5 && !SHOT[0] && d[DRAWN.run] === 1 && didx >= JC[0] - JUMP_LOOK.markFrom / STEP_M && didx < JC[1] ? 1 : 0;
          JC[4] += (on - JC[4]) * (1 - Math.exp(-dt * 10)); if (JC[4] < 0.004) JC[4] = 0;
          if (JC[4] > 0) { V.set(JC[2], 0, JC[3]).project(cam); JC[5] = (V.x + 1) / 2 * w; } }
        const ahead = (JP[0] - didx) * STEP_M;
        if (FX_ON && !SHOT[0] && ahead > -30 && ahead < 140 && dt0 - JF[0] > (REDUCED ? 0.4 : 0.11)) {
          JF[0] = dt0; JF[2] = (JF[2] * 16807) % 2147483647;
          const i = Math.floor(JF[2] / 2147483647 * (JTW.length / 3)) * 3;
          fx.rebar(JTW[i], JTW[i + 1], JTW[i + 2]);
        }
      }
      // TRAFFIC: the cars in view (the course built far enough ahead that every exit in view is known — VIEW_BUILD)
      if (TR) { if (C && C.n < didx + VIEW_BUILD && !SHOT[0]) ensure(C, didx + VIEW_BUILD); chaserFrame(TC || C, d, dt0, dt); if (!SHOT[0]) FN[FXN.cop] = copBehind(cx, cz, d[DRAWN.v]); WET[0] = SHOT[0] ? 0 : DV.wet(); WET[1] = DV.levels[0]; WET[2] = cx; WET[3] = cz; WET[4] = shh; WET[5] = -ch; WET[6] = dout < 0.5 && shown && ju < 0 ? Math.min(1, dspd / 26) : 0; TR.frame(TC || C, d, night, DRAWN, CHR, softL, WET, DV.outside); }
      if (!SHOT[0]) GM.frame(TC || C, d, DRAWN, dt0);
      // THE GHOSTS: this frame's places + alphas (seven at the most; a hidden one draws nothing)
      if (ghostMesh) {
        let shown = 0;
        for (let i = 0; i < ghostN; i++) {
          const o = i * 4, a = SHOT[0] ? 0 : GP[o + 3];
          gP.set(GP[o], GL[i], -GP[o + 1]); gE.set(0, -GP[o + 2], 0); gQ.setFromEuler(gE); gM4.compose(gP, gQ, gS); ghostMesh.setMatrixAt(i, gM4);
          ghostMesh.geometry.attributes.aG.array[o + 3] = a; if (a > 0.004) shown++;
        }
        ghostMesh.count = ghostN; ghostMesh.visible = shown > 0;
        if (ghostN) { ghostMesh.instanceMatrix.needsUpdate = true; ghostMesh.geometry.attributes.aG.needsUpdate = true; }
        ghostMesh.material.uniforms.uK.value = night ? 1.25 : 1;
      }
      renderer.render(scene, cam);
      LASTD[0] = didx; if (SHOT[0]) COV[0] = 0; else coverFrame(didx);   // (THE SCORE OUT OF THE WAY: this frame's camera — the HUD drawn after it reads it)
      if (look === 'night' && !plain) bloom.composite();
      // THE TITLE: the logo over its dark band — after the bloom, so the glow fades under it too
      if (titleQ.visible) { const auto = renderer.autoClear; renderer.autoClear = false; renderer.render(titleScene, cam); renderer.autoClear = auto; }
      meter.calls = renderer.info.render.calls; meter.tris = renderer.info.render.triangles;
    },
    meter,
    /** THE STUTTER METER's eyes: when the road was last rebuilt · when a picture was last uploaded (ms) · the programs compiled so far */
    work: WORK,
    programs: () => (renderer.info.programs ? renderer.info.programs.length : 0),
    /** THE UPLOAD METER's eyes (ranges.js#uploadMeter wraps its calls) */
    gl: () => renderer.getContext(),
    /** the tests' eyes: the placed jump · screenOf(x, y, z, out) → the CSS px of a world point · the gems */
    gemState: () => GM.state(),
    jumpState: () => ({ lip: JP[0], ramp: [ramp.position.x, ramp.position.y, ramp.position.z], edge: [edgeNear.position.x, edgeNear.position.y, edgeNear.position.z], carY: car.group.position.y, zoom: CF[7], blob: AIR[0],
      call: { first: JC[0], rampAt: JC[1], arrows: JC[6], mark: JC[4], markX: JC[5], lane: [JC[2], JC[3]], at: [arrows.position.x, arrows.position.y, arrows.position.z], pts: Array.from(AP.subarray(0, JC[6] * 12)) } }),
    /** THE LANE CALL's HUD marker, read by the stage a frame: [alpha, x CSS px] (the record itself — nothing allocated) */
    laneCall: JC,
    screenOf(x, y, z, out) { V.set(x, y, z).project(cam); out[0] = (V.x + 1) / 2 * w; out[1] = (1 - V.y) / 2 * h; out[2] = V.z < 1 ? 1 : 0; return out; },
    info: () => ({ ab: { road: STATIC ? 'static' : WHOLE ? 'whole' : 'slices', water: water.visible, clouds: clouds.visible, parts: !!partsOn, skid: !!skid }, look, dpr, w, h, pxW, pxH, softW: softRT.width, softH: softRT.height, soft: softL, glowH: bloom.height(), gpu: GPU_OLD ? 'p3a' : '', road: WHOLE ? 'whole' : 'slices', roadSet: RS[10], roadMs: WORK[4], roadWhole: WORK[5], roadStaged: RS[0] === RS_NONE ? -1 : RS[1], camDist, calls: meter.calls, tris: meter.tris, carTris: car.tris, parts: parts.count,
      band: skyU.uBand.value, skyTop: skyU.uTop.value, skyScale: pxW / SKY_W, fade: skyU.uFade.value, stage: PAL[0], clouds: CLOUD_N, nuke: { on: NKS[NK.on], world: NKS[NK.world], sky: NKS[NK.sky], dark: NKS[NK.dark], p: NKS[NK.p1], light: NKS[NK.l1], light2: NKS[NK.l2], gold: NKS[NK.gold], base: NKS[NK.base], row: NU.uNa.value.x, shown: NU.uNa.value.z, lit: NKS[NK.at], pics: NPIC.filter(Boolean).length }, lamps: lamps.count, signs: signs.count, roadPics, worldPics, bridge: bridge.count, bridgeAt: NUMI[0], bridgeAhead: PRE ? { staged: PB[0], sent: PB[2], of: PB[3], missed: PB[5] } : null, bridgeRow: NUMI[3], towers: NUMI[2], window: base, skyAt: NUMI[4], skyNight: skyDecoU.uNightBody.value.getHex(), skyDay: skyDecoU.uTint.value.getHex(), skyBlocks: skyline.count, title: titleU.uA.value,
      traffic: TR ? TR.info() : null,
      camFeel: CF[6] > 0, camZoom: CF[7], camShake: NUM[0], fx: FX_ON, chase: chaseU.value, fxIn: !!fxTex, pods: FN[FXN.pods], head: FN[FXN.head], carY: FN[FXN.y], carShown: FN[FXN.shown], drop: FN[FXN.drop], bestAt: roadU.uBest.value.x, bestFlash: FN[FXN.best], broken: FN[FXN.brkR], shake: NUM[0], titleBack: titleU.uBack.value, flash: NUM[2], neon: NUMI[5], neonWas: NUMI[6], neonName: NEONS[NUMI[5]] ? NEONS[NUMI[5]].name : '', neonPin: NEON_PIN, wave: waveU.value.z, flashK, props: !!props.real, sky: skyTex[look].filter(Boolean).length, cloudsIn: !!cloudTex, ripplesIn: !!rippleTex, programs: renderer.info.programs ? renderer.info.programs.length : 0, textures: renderer.info.memory.textures }),
    /** THE GHOST TEST's eyes: how far each twin's world matrix (as the glow pass DREW it) is from its original's — 0 = it rides it;
     *  + the colours that glow (sRGB 0 … 255: what a visible glow source looks like in the picture) */
    twins: () => TW.map((m, i) => { let d = 0; const a = m.matrixWorld.elements, b = TO[i].matrixWorld.elements; for (let k = 0; k < 16; k++) d = Math.max(d, Math.abs(a[k] - b[k])); return { occluder: m.material === occM || m.material === occMI, off: d }; }),
    glowColors: () => [NEON.a1, NEON.b1, NEON.a0, NEON.b0].map(c => { const x = c.getHex(); return [x >> 16, (x >> 8) & 255, x & 255]; }),
    /** … and where the roadside's small lights stand on screen (px): the lamps' glass, the chevrons' faces — [x, y, 0 a lamp | the sign's `pt`] */
    lights: () => { const out = []; for (let i = 0; i < MAX_LAMPS + MAX_SIGNS; i++) { if (i < MAX_LAMPS ? i >= lamps.count : i - MAX_LAMPS >= signs.count) continue; V.set(LP[i * 3], LP[i * 3 + 1], LP[i * 3 + 2]).project(cam); if (V.z < 1) out.push([(V.x + 1) / 2 * w, (1 - V.y) / 2 * h, i < MAX_LAMPS ? 0 : signDir[i - MAX_LAMPS]]); } return out; },
    /** … and THE WORLD's lights: every glowing block of the bridge + the towers [x, y, 8, reach] (CSS px) */
    worldLights: () => { const out = []; blockLights(out, bridgeB, bridge, V); blockLights(out, skyB, skyline, V); return out; },
    /** THE WORLD's eyes (the tests'): the towers standing now [x, z, kind, tip] (metres, three's axes) ·
     *  the bridge laid now { k0 (its first sample), row, x, z (its first sample's place), len (m), blocks } — null when none is in the window */
    towersNow: () => Array.from({ length: NUMI[2] }, (_, i) => [TOWN[i * 4], TOWN[i * 4 + 1], TOWN[i * 4 + 2], TOWN[i * 4 + 3]]),
    bridgeNow: () => (NUMI[0] < 0 ? null : { k0: NUMI[0], row: NUMI[3], x: bridge.position.x, z: bridge.position.z, len: BT[NUMI[3]].len, blocks: bridge.count, head: BT[NUMI[3]].head }),
    /** a point of the world (metres, three's axes) → the screen (CSS px) + whether it is in front of the camera */
    screen(x, y, z) { V.set(x, y, z).project(cam); return [(V.x + 1) / 2 * w, (1 - V.y) / 2 * h, V.z < 1 ? 1 : 0]; },
    /** the logo's box as the view draws it (CSS px: left, top, width, height) · the BAND behind it: [its top, its foot] (CSS px, right across the screen) */
    titleRect: () => { const lh = TBOX[2] * LOGO.h / LOGO.w; return [TBOX[0] - TBOX[2] / 2, TBOX[1], TBOX[2], lh]; },
    titleBand: () => { const lh = TBOX[2] * LOGO.h / LOGO.w, mid = TBOX[1] + lh / 2; return [mid - lh / 2 * BAND_H, mid + lh / 2 * BAND_H]; },
    /** the car's box on the screen (CSS px: left, top, right, bottom — its four corners + its roof) — the title's layout check */
    carRect: () => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const g = car.group, c = Math.cos(g.rotation.y), sn = Math.sin(g.rotation.y); for (let i = 0; i < 8; i++) { const lx = (i & 1 ? 1 : -1) * car.half[0], lz = (i & 2 ? 1 : -1) * car.half[1], y = i & 4 ? 1.25 : 0; V.set(g.position.x + lx * c + lz * sn, g.position.y + y, g.position.z - lx * sn + lz * c).project(cam); const sx = (V.x + 1) / 2 * w, sy = (1 - V.y) / 2 * h; if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy; } return [x0, y0, x1, y1]; },
    signTex,
    glowMode: GLOW_OLD ? 'p2a' : GLOW_FLAT ? 'flat' : 'occluded', calm: CALM, world: WORLD, reduced: REDUCED,
    /** FAIR TRAFFIC's eyes (sideways-lab.mjs --only=fair): the traffic cars drawn the last frame [id, x, y (m), fade, metres ahead] */
    trafficDrawn: () => (TR ? TR.drawn() : []),
    /** the camera's target on the ground (metres: x right, z = −up the screen) — the camera test's eyes */
    camAt: () => [tgt.x, tgt.z],
    /** … and where the camera itself stands (x, z) — its shake is its distance from its own line */
    camPos: () => [cam.position.x, cam.position.z],
    /** THE GHOST TEST's wall: a tall dark box across the road at (x, z) — it hides a stretch of both tubes in the main picture; with
     *  the occluders in, their glow is hidden with them (a test's prop: never in a run) */
    testWall(x, z) {
      if (!testBox) { testBox = new THREE.Mesh(new THREE.BoxGeometry(44, 9, 1.5), new THREE.MeshBasicMaterial({ color: 0x0c0c14, fog: false })); testBox.frustumCulled = false; scene.add(testBox); ride(new THREE.Mesh(testBox.geometry, occM), testBox, true); }
      testBox.position.set(x, 4.5, z); testBox.updateMatrixWorld();
    },
    /** where a point of the road lands on screen (px) — the E2E's eyes: is the next corner on screen? */
    project(xm, ym) { V.set(xm, 0, -ym).project(cam); return { x: (V.x + 1) / 2 * w, y: (1 - V.y) / 2 * h, z: V.z }; },
    dispose() { DV.dispose(); fx.dispose(); bloom.dispose(); for (const t of SOFT_RT) t.dispose(); renderer.dispose(); },
  };
  return view;
}
