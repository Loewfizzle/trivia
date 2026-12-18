// SIDEWAYS — THE FIRE (docs/sideways.md "THE FIRE" · "THE MOMENTS" · "THE EVENTS"): every visual effect of a run + the ONE EVENT BUS the
// sounds hang on. A VIEW's file: the engine, the replay and the hash never read it.
//   THE SPRITES   ONE fixed pool of GPU particles (Kenney's Particle Pack, CC0: assets/sideways/fx/fx.webp), flown in their shader — nothing
//                 moved on the CPU after its birth; ONE instanced draw (+ its glow twin)
//   THE RIBBONS   ONE mesh of quads laid a frame at a time: the SKID MARKS + the tail lamps' LIGHT TRAILS (+ its twin)
//   THE MOMENTS   BACKFIRE (popPlan) · PERFECT · GEAR UP · POP-UP HEADLIGHTS · YOUR BEST · THE CRASH (crashPose) · the chase · THE WRECK · the gem
//   THE EVENTS    fx.on(name, fn) → its off() (EVENTS). A payload is ONE object a name, reused: copy what you keep.
// ZERO GARBAGE IN PLAY. NOTHING EVER COVERS THE ROAD AHEAD. NO three.js of its own (the pure halves are read in Node): createFx takes THREE.
import { ranged } from './ranges.js';
import { MASK } from './course.js';
import { FP, A16, START_AT, PER_M } from './tuning.js';

/** the atlas's cells, in the build's order (scripts/build-sideways-assets.py FX — tests/sideways-fx.test.mjs holds the two together) */
export const CELLS = Object.freeze(['muzzle_02', 'muzzle_04', 'flame_01', 'fire_01', 'smoke_07', 'smoke_04', 'circle_05', 'star_07', 'trace_07', 'circle_02', 'scorch_01', 'dirt_01']);
export const FX_FILE = 'fx.webp', FX_COLS = 4, FX_ROWS = 3;
const C_TONGUE = 0, C_LONG = 1, C_WISP = 2, C_HOT = 3, C_SMOKE = 4, C_PUFF = 5, C_DOT = 6, C_GLINT = 7, C_STREAK = 8, C_RING = 9, C_BURST = 10, C_SHARDS = 11;
/** the pool: sprites · skid pieces a wheel · trail pieces a lamp */
export const POOL = 512, SKID = 320, TRAIL = 48;
/** THE EVENTS (3B's sounds — docs/sideways.md "THE EVENTS") */
export const EVENTS = Object.freeze(['popups', 'slide', 'pop', 'scrape', 'perfect', 'gear', 'best', 'crash', 'fall', 'splash', 'near', 'hit', 'streak', 'jump', 'land', 'chase', 'escape', 'wreck', 'gem', 'brake', 'bf']);
/** 7A — JUMPS' two (THE EVENTS' payloads): `jump` {} — the car leaves the ramp's lip · `land` {} — its touchdown past the gap (a clean jump) */
/** P4C — TRAFFIC's two (THE EVENTS' payloads): `near` { side (the side the car was on: −1 left), kind (0 sedan … 4 box truck) } · `hit` { kind } — the crash into a car (its own `crash` follows) */
/** P4D — HOT STREAK's one: `streak` { level (0 none · 1 HOT · 2 ON FIRE · 3 NUCLEAR — now), was (the level before), how (1 REACHED · 2 LOST — a corner not perfect · 3 SNUFFED — a scrape) } */
export const STREAK_HOW = Object.freeze({ up: 1, down: 2, snuff: 3 });
/** P4D — the light trails by the streak's level: their life × (night) · the tail lamps' light (r, g, b — over 1 = the bloom's) */
export const STREAK_TRAIL = Object.freeze([1, 1.5, 1.65, 1.8]), STREAK_TAIL = Object.freeze([Object.freeze([1, 0.1, 0.06]), Object.freeze([1.3, 0.3, 0.08]), Object.freeze([1.6, 0.52, 0.12]), Object.freeze([1.9, 0.9, 0.34])]);
/** P4D — the streak's fire: the steady exhaust flame's tongues a second (a pair) · the flame trail's puffs a second (a pair) · the rhythm's
 *  pops apart (s) ON FIRE / NUCLEAR · THE BURST's pulse apart (s) · the hot glow's sprites a second — by the level (index = the level) */
export const STREAK_FX = Object.freeze({ flame: Object.freeze([0, 30, 36, 44]), trail: Object.freeze([0, 0, 46, 56]), beat: Object.freeze([0, 0, 0.48, 0.34]), burst: 0.3, glow: 22 });

// =====================================================================================================================================
// THE PURE HALVES (whole numbers + plain maths — the unit tests read them)
// =====================================================================================================================================
/** a pop's size: a small pop · a pop · a big pop · THE BIG BANG (the biggest flame) */
export const POP = Object.freeze({ small: 0, pop: 1, big: 2, bang: 3 });
/** a burst's class: a small corner · a real drift · a long drift · THE BIG BURST (a PERFECT) · a GEAR UP (the bang first) */
export const BURST = Object.freeze({ small: 0, drift: 1, long: 2, perfect: 3, gear: 4 });
/** a release is a backfire when the slide was real: the nose at least SLIDE_MIN off the moving direction (radians) for a hold of at
 *  least HOLD_MIN ticks; a hold of LONG ticks and more is a long drift, under MID ticks a small corner */
export const BACKFIRE = Object.freeze({ slide: 0.14, hold: 8, mid: 26, long: 54 });
/**
 * THE BACKFIRE's PATTERN for one burst → out = [n, (delay ms, size) × n] (an Int32Array of 13 — made once). The dice are the run's seed +
 * the tick the burst begins (the same run, the same pops — a ghost's too):
 *   a small corner      ONE small pop
 *   a real drift        ONE BIG POP — or TWO POPS
 *   a long drift        A CRACKLE of 3 – 4 quick pops — half the time ending on ONE BIG BANG
 *   a PERFECT           the crackle, ALWAYS ending on THE BIG BANG
 *   a GEAR UP           THE BIG BANG at once (the shift's punch), two pops of afterburn
 */
export function popPlan(sd, tick, cls, out) {
  let h = Math.imul((sd ^ 0x9e3779b9) + Math.imul(tick + 1, 0x85ebca6b), 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 13; h >>>= 0;
  const d = h % 100, g = 62 + (h >>> 8) % 44;
  let n = 0;
  if (cls <= BURST.small) { out[1] = 0; out[2] = POP.small; n = 1; }
  else if (cls === BURST.drift) {
    if (d < 45) { out[1] = 0; out[2] = POP.big; n = 1; }
    else { out[1] = 0; out[2] = POP.pop; out[3] = g + 40; out[4] = POP.pop; n = 2; }
  } else if (cls === BURST.gear) {
    out[1] = 0; out[2] = POP.bang; out[3] = 150 + g; out[4] = POP.pop; out[5] = 230 + g + g; out[6] = POP.small; n = 3;
  } else {
    const k = 3 + (h >>> 16) % 2;
    let t = 0;
    for (let i = 0; i < k; i++) { out[1 + i * 2] = t; out[2 + i * 2] = i % 2 ? POP.small : POP.pop; t += g + ((h >>> (i * 3 + 20)) & 15); }
    n = k;
    if (cls >= BURST.perfect || d < 50) { out[1 + n * 2] = t + 70; out[2 + n * 2] = POP.bang; n++; }
  }
  out[0] = n;
  return n;
}
/** a release → its burst's class (BURST) — or −1: no backfire (a tap, a correction: the slide was never real) */
export function burstOf(holdTicks, peakSlip) {
  if (holdTicks < BACKFIRE.hold || peakSlip < BACKFIRE.slide) return -1;
  return holdTicks >= BACKFIRE.long ? BURST.long : holdTicks >= BACKFIRE.mid ? BURST.drift : BURST.small;
}
/** THE CARDS PASS — THE BACKFIRES (the owner's ElevenLabs takes — docs/sideways.md "THE BACKFIRES"; LOOK + SOUND only, fx's own dice, never
 *  the engine's): BIG GEAR = the GEAR UP into stage 12 · 15 · 18 (as shown) — a double pop, #5 then #4 `second` s later, in place of that
 *  gear's BIG BANG · a LONG drift's exit = ONE pop (#1 / #2 / #3 at random) 1 time in `odds`, never two within `gap` s (it voices that
 *  release: its crackle's flames stay, their sound is hushed) · each pop a tailpipe FLASH (`flash` s) */
export const BF = Object.freeze({ big: Object.freeze([12, 15, 18]), gap: 4, odds: 3, second: 0.2, flash: 0.12 });
/** is the GEAR UP into road stage `rs` (0-based — the shown stage is rs + 1) a BIG GEAR? */
export const bigGear = rs => BF.big.includes(rs + 1);
/** a long drift's exit pop? `since` s from the last one, `r` a die 0 … 1 */
export const driftPop = (since, r) => since >= BF.gap && r < 1 / BF.odds;
/** how far the car's outermost corner reaches sideways from its centre (metres): `a` = the nose's angle off the road (radians) */
export function reachOf(a, halfW, halfL) { const c = Math.cos(a), s = Math.sin(a); return halfW * (c < 0 ? -c : c) + halfL * (s < 0 ? -s : s); }

/** THE CRASH (the engine has stopped: a picture only) — its clock. `r` = REAL seconds since the car was out → how fast the picture's
 *  clock runs: a breath of SLOW MOTION as the car tips over the edge (0.1 … 0.55 s), then the drop at full speed */
export const CRASH = Object.freeze({
  slowFrom: 0.1, slowTo: 0.55, slow: 0.3,   // the slow motion: real seconds · the clock's speed in it
  tip: 0.235,                               // (crash seconds) the car is over the barrier: it falls from here — `fall`
  hop: 1.3,                                 // metres: how high it rides over the barrier
  g: 230,                                   // the drop (m / s²: an arcade's — the water is 70 m down: the splash 0.8 s after the edge)
  cloud: -17, gone: -27, water: -70,        // it meets the clouds · it is hidden in them · the water
  card: 1.5,                                // REAL seconds: the OUT card (a tap skips to it)
});
/** 7A — off the broken edge: the tip is at once + the car only lifts a hand's width (it was never riding over a barrier) */
export const GAP_TIP = 0.06, GAP_HOP = 0.15;
/** the crash clock (s) the water is met at */
export const SPLASH_AT = CRASH.tip + Math.sqrt(2 * (CRASH.hop - CRASH.water) / CRASH.g);
/** THE THROW (the car is flung clear of the road as it falls): the camera looks down from the south, so a thing `d` below the deck is
 *  seen where the deck is d × DROP_SEE further down the screen — a car that fell straight down beside a road that lies that way would
 *  drop BEHIND THE DECK. So its throw is picked from a fan (the way straight out from the road first, then round toward the nose and
 *  the tail; 18 … 38 m) — the first whose whole fall + splash is seen clear of the road by THROW_CLEAR metres */
export const DROP_SEE = 0.625, THROW = Object.freeze([18, 28, 38]), THROW_FAN = Object.freeze([0, 0.55, -0.55, 1.1, -1.1]), THROW_CLEAR = 3, THROW_AT = Object.freeze([0.42, 0.58, 0.74, 1]);
export function crashScale(r) {
  if (r < CRASH.slowFrom || r >= CRASH.slowTo) return 1;
  const e = 0.06, a = Math.min(1, (r - CRASH.slowFrom) / e), b = Math.min(1, (CRASH.slowTo - r) / e);
  return 1 - (1 - CRASH.slow) * Math.min(a, b);
}
/**
 * the car's pose `tau` crash-seconds after it was out → out = [dx, dz (metres from where it was out — three's axes), y (its height),
 * yaw (radians more), roll, pitch, shown (1 | 0), drop (how deep THE FALL is: 0 … 70 m — the camera's)].
 * S = [tx, tz (THE THROW: where it meets the water, metres from where it was out — three's axes), spin (rad / s), side (−1 | +1)].
 */
export function crashPose(tau, S, out) {
  const e = (1 - Math.exp(-3.2 * tau)) / 3.2, side = S[3], u = tau >= SPLASH_AT ? 1 : tau / SPLASH_AT, p = u * u * (3 - 2 * u);
  // 7A — MISSED THE JUMP (S[4] = 1): no barrier to ride over — it tips off the broken edge at once, nose first, a little roll
  const gap = S.length > 4 && S[4] === 1, tip = gap ? GAP_TIP : CRASH.tip, hop = gap ? GAP_HOP : CRASH.hop;
  out[0] = S[0] * p; out[1] = S[1] * p; out[3] = S[2] * e;
  let y = 0;
  if (tau <= tip) { const u = tau / tip; y = hop * u * u * (3 - 2 * u); }
  else { const f = tau - tip; y = hop - 0.5 * CRASH.g * f * f; }
  if (y < CRASH.water) y = CRASH.water;
  out[2] = y;
  out[4] = gap ? -side * Math.min(0.9, 1.4 * tau) : -side * Math.min(2.6, 3.4 * tau + (tau > CRASH.tip ? 5.5 * (tau - CRASH.tip) : 0));     // it rolls over, away from the road
  out[5] = gap ? -Math.min(1.35, 3.2 * tau) : tau > CRASH.tip ? -Math.min(1.1, 2.2 * (tau - CRASH.tip)) : 0;                            // … its nose drops
  out[6] = y > CRASH.gone ? 1 : 0;
  out[7] = y < 0 ? -y : 0;
  return out;
}
/** the warmer of two colours ({ r, g, b }): 0 = the first */
export function warmer(a, b) { return (a.r - a.b) + 0.4 * (a.r - a.g) >= (b.r - b.b) + 0.4 * (b.r - b.g) ? 0 : 1; }

/** THE SHARED NUMBERS the view reads back after fx.update (a typed record — never an object a frame) */
export const FXN = Object.freeze({
  kick: 0,        // a shake asked for this frame (0 = none)
  pods: 1,        // THE POP-UP HEADLIGHTS: 0 down … 1 up
  head: 2,        // … how bright the headlights are (0 off · 1 on · over 1: the snap)
  dx: 3, dz: 4,   // THE CRASH: the car's place, metres from where the lab drew it
  y: 5, yaw: 6, roll: 7, pitch: 8, shown: 9,
  drop: 10,       // … how deep the fall is (the camera watches it)
  best: 11,       // YOUR BEST: the gold flash, 1 → 0
  brkX: 12, brkZ: 13, brkR: 14,   // the barrier tube broken by the crash: where · how wide (0 = whole)
  trail: 15,      // the light trails' life, s (longer with speed)
  n: 16,
});

// =====================================================================================================================================
// THE SHADERS
// =====================================================================================================================================
/** a sprite: aO its start · aV its throw (m / s) · aT [birth, life, size, seed] · aC [r, g, b, gain — the light it adds] ·
 *  aP [cell, cover, heat, mode] · aQ [grow, gravity, aspect (a streak's width ÷ its length), spin].
 *  mode 0 a camera-facing quad, turned by its seed · 1 a STREAK along its own flight, its base where it is · 2 FLAT on the ground ·
 *  3 a STREAK along a direction of its own (aQ.w: its angle on the screen) — the exhaust's tongue points BACK from the car while it
 *  rides with it */
export const SPRITE_V = `attribute vec3 aO; attribute vec3 aV; attribute vec4 aT; attribute vec4 aC; attribute vec4 aP; attribute vec4 aQ;
uniform float uT; uniform vec3 uUp; uniform vec2 uGrid;
varying vec2 vUv; varying vec4 vCol; varying vec3 vK; varying vec3 vQ;
void main() {
  float age = uT - aT.x, k = age / aT.y;
  vUv = vec2(0.0); vCol = aC; vK = vec3(k, aP.y, aP.z); vQ = vec3(position.xy, aP.w);
  if (age < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 vel = aV * (1.0 - 0.5 * k) + vec3(0.0, -aQ.y * age, 0.0);
  vec3 p = aO + aV * age * (1.0 - 0.25 * k) + vec3(0.0, -0.5 * aQ.y * age * age, 0.0);
  float size = aT.z * max(0.0, 1.0 + aQ.x * k);
  vec3 w;
  if (aP.w > 1.5 && aP.w < 2.5) w = p + vec3(position.x, 0.0, position.y) * size;
  else if (aP.w > 0.5) {
    vec2 d = vec2(vel.x, dot(vel, uUp)); float l = length(d); d = l > 0.001 ? d / l : vec2(0.0, 1.0);
    if (aP.w > 2.5) d = vec2(cos(aQ.w), sin(aQ.w));
    vec2 q = vec2(-d.y, d.x) * (position.x * size * aQ.z) + d * ((position.y + 0.5) * size);
    w = p + vec3(q.x, 0.0, 0.0) + uUp * q.y;
  } else {
    float a = aT.w * 6.2832 + age * aQ.w, ca = cos(a), sa = sin(a);
    vec2 q = vec2(position.x * ca - position.y * sa, position.x * sa + position.y * ca) * size;
    w = p + vec3(q.x, 0.0, 0.0) + uUp * q.y;
  }
  float cell = floor(aP.x + 0.5), col = mod(cell, uGrid.x), row = floor(cell / uGrid.x);
  vUv = vec2((col + position.x + 0.5) / uGrid.x, 1.0 - (row + 0.5 - position.y) / uGrid.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  // (a standing sprite is a quad facing the camera: its lower half would be CUT OFF by the deck it stands on — a flame with a straight
  //  edge. Its depth is taken a little nearer the camera, by its own size: the ground under it never cuts it, a thing well in front still hides it)
  if (aP.w < 1.5 || aP.w > 2.5) { vec4 c2 = projectionMatrix * viewMatrix * vec4(w + normalize(cameraPosition - w) * (size * 0.6), 1.0); gl_Position.z = c2.z / c2.w * gl_Position.w; }
}`;
const SPRITE_COL = `float a = max(texture2D(tFx, vUv).r - 0.07, 0.0) * 1.075, k = vK.x;       // (a sprite's faint haze runs right out to its cell's edge: cut — a big bright sprite never shows its square)
  float al = a * smoothstep(0.0, 0.07, k) * pow(max(1.0 - k, 0.0), 1.4);
  vec3 hot = mix(vec3(1.0, 0.97, 0.86), vec3(1.0, 0.8, 0.3), smoothstep(0.0, 0.3, k));
  if (vQ.z < 0.5) al *= 1.0 - smoothstep(0.34, 0.5, length(vQ.xy));                              // (a turning quad never shows its corners)
  vec3 col = vK.z > 0.5 ? mix(hot, vCol.rgb, smoothstep(0.12, 0.62, k)) : vCol.rgb;`;
/** the picture: light that may cover (out = its light + (1 − its cover) × what is behind — a premultiplied blend). By DAY fire covers too */
/** FIX B — S2 THE DAY EFFECTS: a ring's cover by day · the drift smoke (grey + × its side's neon) · ON FIRE + NUCLEAR's sooty smoke · the
 *  skid's rubber by day (× its alpha) · NUCLEAR's heat pool by day */
export const DAY_FX = Object.freeze({ ringCover: 0.25, smokeG: 0.5, smokeK: 0.5, soot: 0.3, skid: 1.3, glow: 0.62 });
export const SPRITE_F = `uniform sampler2D tFx; uniform float uNight;
varying vec2 vUv; varying vec4 vCol; varying vec3 vK; varying vec3 vQ;
void main() {
  ${SPRITE_COL}
  float cover = max(vK.y, vK.z * (1.0 - uNight) * 0.62);
  if (al < 0.003) discard;
  gl_FragColor = vec4(col * al * (cover + vCol.a), al * cover);
  #include <colorspace_fragment>
}`;
/** the glow's twin: the light alone (what covers adds nothing) */
export const SPRITE_GLOW_F = `uniform sampler2D tFx;
varying vec2 vUv; varying vec4 vCol; varying vec3 vK; varying vec3 vQ;
void main() {
  ${SPRITE_COL}
  gl_FragColor = vec4(col * al * vCol.a * 0.8, 1.0);
  #include <colorspace_fragment>
}`;
/** the ribbons: aK 0 the left wheel's skid · 1 the right wheel's · 2 a tail lamp's light trail */
export const RIBBON_V = 'attribute float aT; attribute float aK; uniform float uT; varying float vAge; varying float vK; void main() { vAge = uT - aT; vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const RIBBON_LIGHT = `vec3 light = vec3(0.0);
  if (vK > 1.5) { float t = clamp(1.0 - vAge / uTrail, 0.0, 1.0); light = uTail * t * t * uNight; }
  else { float young = clamp(1.0 - vAge / 2.6, 0.0, 1.0); light = (vK < 0.5 ? uA : uB) * uNight * 0.85 * young * young; }`;
export const RIBBON_F = `uniform float uNight; uniform float uTrail; uniform vec3 uA; uniform vec3 uB; uniform vec3 uTail; varying float vAge; varying float vK;
void main() {
  ${RIBBON_LIGHT}
  float a = vK > 1.5 ? 0.0 : min(1.0, clamp(1.0 - vAge / 7.0, 0.0, 1.0) * 0.62 * (1.0 + ${(DAY_FX.skid - 1).toFixed(2)} * (1.0 - uNight)));   // (FIX B — S2: the rubber darker by day)
  if (vAge > 7.0) discard;
  gl_FragColor = vec4(vec3(0.02, 0.02, 0.03) * a + light, a);
  #include <colorspace_fragment>
}`;
export const RIBBON_GLOW_F = `uniform float uNight; uniform float uTrail; uniform vec3 uA; uniform vec3 uB; uniform vec3 uTail; varying float vAge; varying float vK;
void main() {
  ${RIBBON_LIGHT}
  gl_FragColor = vec4(light * 0.7, 1.0);
  #include <colorspace_fragment>
}`;

// =====================================================================================================================================
// THE EFFECTS (the view makes one: createFx(THREE, …))
// =====================================================================================================================================
const RAD_A = Math.PI * 2 / A16, STRIDE = 22;
/** the drawn car's record, as the view's DRAWN names it (the view hands the offsets in — one list, the view's) */
export function createFx(THREE, { scene, ride, timeU, nightU, up, neon, D: DR, calm = false, reduced = false, enabled = true, parts = true, skid = true, trails = true }) {
  const ON = enabled !== false;
  // P4A — THE HITCH HUNT's A/B switches (the lab + the test page): `?fx=0` the sprites (smoke, flames, sparks, embers) · `?skid=0` the skid
  // marks · `?trails=0` the light trails — each off ALONE (the events still fire: the sounds never depend on a picture)
  const PARTS = parts !== false, SKIDS = skid !== false, TRAILS = trails !== false;
  // ---- THE SPRITES: one interleaved instance buffer (a frame that emits uploads it once)
  const data = new Float32Array(POOL * STRIDE);
  for (let i = 0; i < POOL; i++) { data[i * STRIDE + 6] = -1e6; data[i * STRIDE + 7] = 1; }
  const ib = new THREE.InstancedInterleavedBuffer(data, STRIDE).setUsage(THREE.DynamicDrawUsage);
  // (P4A — THE HITCH HUNT: a frame that emits hands the GPU only the sprites it wrote — P3A uploaded the whole pool, 45 KB, on every
  //  frame that emitted one: every frame of a slide)
  const IBR = ranged(ib, 4);
  const geo = new THREE.InstancedBufferGeometry();
  { const q = new THREE.PlaneGeometry(1, 1); geo.index = q.index; geo.setAttribute('position', q.attributes.position); }
  geo.setAttribute('aO', new THREE.InterleavedBufferAttribute(ib, 3, 0)); geo.setAttribute('aV', new THREE.InterleavedBufferAttribute(ib, 3, 3));
  geo.setAttribute('aT', new THREE.InterleavedBufferAttribute(ib, 4, 6)); geo.setAttribute('aC', new THREE.InterleavedBufferAttribute(ib, 4, 10));
  geo.setAttribute('aP', new THREE.InterleavedBufferAttribute(ib, 4, 14)); geo.setAttribute('aQ', new THREE.InterleavedBufferAttribute(ib, 4, 18));
  geo.instanceCount = POOL; geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const spriteU = { tFx: { value: blank }, uT: timeU, uNight: nightU, uUp: { value: up }, uGrid: { value: new THREE.Vector2(FX_COLS, FX_ROWS) } };
  const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  // (a FLAT sprite — a ring on the deck, the clouds, the water — lies face DOWN as its quad is laid: both sides are drawn)
  const sprites = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: SPRITE_V, fragmentShader: SPRITE_F, uniforms: spriteU, fog: false, side: THREE.DoubleSide, ...blend }));
  sprites.frustumCulled = false; sprites.renderOrder = 5; sprites.visible = false;
  // (THE BLOOM PASS DRAWS TWINS — each has ITS OWN material)
  const spritesGlow = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: SPRITE_V, fragmentShader: SPRITE_GLOW_F, uniforms: spriteU, fog: false, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  spritesGlow.visible = false;
  // ---- THE RIBBONS: the skids (SKID pieces a wheel) then the trails (TRAIL pieces a lamp)
  const RQ = SKID * 2 + TRAIL * 2, rP = new Float32Array(RQ * 12), rT = new Float32Array(RQ * 4).fill(-100), rK = new Float32Array(RQ * 4);
  for (let q = 0; q < RQ; q++) { const k = q < SKID * 2 ? q % 2 : 2; rK[q * 4] = rK[q * 4 + 1] = rK[q * 4 + 2] = rK[q * 4 + 3] = k; }
  const ribG = new THREE.BufferGeometry();
  ribG.setAttribute('position', new THREE.BufferAttribute(rP, 3).setUsage(THREE.DynamicDrawUsage));
  ribG.setAttribute('aT', new THREE.BufferAttribute(rT, 1).setUsage(THREE.DynamicDrawUsage)); ribG.setAttribute('aK', new THREE.BufferAttribute(rK, 1));
  // (P4A: a frame's new pieces only — a skid pair + a trail pair; P3A uploaded all 736 pieces, 47 KB, on every frame of a slide AND every
  //  night frame at speed)
  const RPR = ranged(ribG.attributes.position, 6), RTR = ranged(ribG.attributes.aT, 6);
  { const idx = new Uint16Array(RQ * 6); for (let q = 0; q < RQ; q++) { const a = q * 4, o = q * 6; idx[o] = a; idx[o + 1] = a + 2; idx[o + 2] = a + 1; idx[o + 3] = a + 1; idx[o + 4] = a + 2; idx[o + 5] = a + 3; } ribG.setIndex(new THREE.BufferAttribute(idx, 1)); }
  ribG.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
  const N = new Float64Array(FXN.n);
  const ribU = { uT: timeU, uNight: nightU, uTrail: { value: 0.2 }, uA: { value: neon.a }, uB: { value: neon.b }, uTail: { value: new THREE.Color(1, 0.1, 0.06) } };
  const ribbons = new THREE.Mesh(ribG, new THREE.ShaderMaterial({ vertexShader: RIBBON_V, fragmentShader: RIBBON_F, uniforms: ribU, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...blend }));
  ribbons.frustumCulled = false; ribbons.renderOrder = 2;
  const ribbonsGlow = new THREE.Mesh(ribG, new THREE.ShaderMaterial({ vertexShader: RIBBON_V, fragmentShader: RIBBON_GLOW_F, uniforms: ribU, side: THREE.DoubleSide, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  if (ON) { if (PARTS) { scene.add(sprites); ride(spritesGlow, sprites, false); } if (SKIDS || TRAILS) { scene.add(ribbons); ride(ribbonsGlow, ribbons, false); } }

  // ---- the state (typed: a frame makes nothing)
  /** an emitter's numbers: [0-2] start · [3-5] throw · [6] life · [7] size · [8-10] colour · [11] gain · [12] cell · [13] cover ·
   *  [14] heat · [15] mode · [16] grow · [17] gravity · [18] aspect · [19] spin · [20] delay (s) */
  const E = new Float32Array(21);
  const RN = new Uint32Array([0x2545f491]);
  /** [0] the next sprite · [1] the next skid piece · [2] the next trail piece · [3] sprites born (for the tests) · [4] the pops queued ·
   *  [5] the hold's first tick · [6] was held · [7] sliding · [8] scraping (0 | ±1) · [9] perfects seen · [10] GEAR UPs seen ·
   *  [11] the run's state seen · [12] the crash's stage (0 none · 1 out · 2 falling · 3 in the clouds · 4 the splash) · [13] the best line
   *  passed · [14] the burst's count · [15] the pops fired · [16] skid on · [17] trail on · [19] the class of the burst that is popping */
  const I = new Int32Array(29);   // (v12: [28] the wrecks seen)   // (7A: [24] the clean jumps seen · [25] the launch seen: its tick + 1 · 7B: [26] the chases seen · [27] the escapes seen)
  //   // (P4C: [20] the near misses seen · [21] the hit's burst done · P4D: [22] the streak's level seen · [23] the rhythm's pops)
  /** [0] when the last sprite dies · [1] the hold's peak slide · [2-3] smoke owed a wheel · [4] sparks owed · [5] embers owed ·
   *  [6] the run's first frame (the clock) · [8] the best flash began · (the crash's S — where it was going, its spin, its side — is CS) ·
   *  [13] the last frame's clock · [14-17] the wheels' last places · [18-21] the lamps' last places · [22] the best line's sample ·
   *  [23] the shake asked · [24] where the pods are */
  const F = new Float64Array(30);   // (P4D: [26] the exhaust flame owed · [27] the rhythm's next pop · [28] the flame trail owed · [29] THE BURST's next pulse + the glow owed: [25])
  const QT = new Float64Array(8), QS = new Int8Array(8), QI = new Int8Array(8), QN = new Int8Array(8), PLAN = new Int32Array(13), POSE = new Float64Array(8), CS = new Float64Array(5);
  let C = null, car = null;
  const handlers = EVENTS.map(() => []), counts = new Uint32Array(EVENTS.length), LOG = new Float64Array(64 * 2);
  const EV = { popups: {}, slide: { on: false }, pop: { i: 0, n: 0, big: false, size: 0, beat: false, hush: false }, scrape: { on: false, side: 0 }, perfect: { n: 0, tick: 0 }, gear: { stage: 0, tick: 0, pair: 0, big: false }, best: { m: 0 }, crash: { side: 0, gap: false, cop: false }, fall: {}, splash: {}, near: { side: 0, kind: 0 }, hit: { kind: 0 }, streak: { level: 0, was: 0, how: 0 }, jump: {}, land: {}, chase: { id: -1 }, escape: { wreck: false }, wreck: { side: 0 }, gem: { n: 0 }, brake: {}, bf: { k: 0 } };
  // (THE BACKFIRES: [0] the last drift pop's time (the picture's clock) · [1] BIG GEAR's second pop due (0 none) · [2] the queued burst is HUSHED)
  const BFT = new Float64Array(3);
  const PAY = EVENTS.map(n => EV[n]);
  let logN = 0;
  function fire(code) {
    const hs = handlers[code], p = PAY[code];
    counts[code]++; LOG[(logN % 64) * 2] = code; LOG[(logN % 64) * 2 + 1] = timeU.value; logN++;
    for (let i = 0; i < hs.length; i++) hs[i](p);
  }
  const EVN = {}; EVENTS.forEach((n, i) => { EVN[n] = i; });
  const E_POPUPS = EVN.popups, E_SLIDE = EVN.slide, E_POP = EVN.pop, E_SCRAPE = EVN.scrape, E_PERFECT = EVN.perfect, E_GEAR = EVN.gear, E_BEST = EVN.best, E_CRASH = EVN.crash, E_FALL = EVN.fall, E_SPLASH = EVN.splash, E_NEAR = EVN.near, E_HIT = EVN.hit, E_STREAK = EVN.streak, E_JUMP = EVN.jump, E_LAND = EVN.land, E_CHASE = EVN.chase, E_ESCAPE = EVN.escape, E_WRECK = EVN.wreck, E_GEM = EVN.gem, E_BRAKE = EVN.brake, E_BF = EVN.bf;

  const FLAME = new Float32Array(3), HOTC = new Float32Array([1, 0.62, 0.2]);
  /** FIX B — S4 (+ N4): [0] 1 = the next frame ADOPTS the drawn record's counters (PERFECTs · GEAR UPs · near misses · the streak's level · the
   *  run's state · the best line passed) WITHOUT firing — a reset that is not a new run (WATCH THE LEADER's switch, a lost context's rebuild) */
  const ADOPT = new Int32Array(1);
  // the drawn car this frame (typed: [0] x · [1] z · [2] cos h · [3] sin h · [4] its velocity x · [5] z · [6] its height)
  const P = new Float64Array(8);

  /** the dice (the look's own — never the engine's): 0 … 1 */
  function rnd() { RN[0] = Math.imul(RN[0], 1664525) + 1013904223; return (RN[0] >>> 8) / 16777216; }
  /** ONE SPRITE is born from E (the scratch): written into the pool's next place */
  function emit() {
    const o = (I[0] % POOL) * STRIDE, life = E[6];
    I[0]++; I[3]++;
    data[o] = E[0]; data[o + 1] = E[1]; data[o + 2] = E[2]; data[o + 3] = E[3]; data[o + 4] = E[4]; data[o + 5] = E[5];
    data[o + 6] = timeU.value + E[20]; data[o + 7] = life; data[o + 8] = E[7]; data[o + 9] = rnd();
    data[o + 10] = E[8]; data[o + 11] = E[9]; data[o + 12] = E[10]; data[o + 13] = E[11];
    data[o + 14] = E[12]; data[o + 15] = E[13]; data[o + 16] = E[14]; data[o + 17] = E[15];
    data[o + 18] = E[16]; data[o + 19] = E[17]; data[o + 20] = E[18]; data[o + 21] = E[19];
    const end = timeU.value + E[20] + life;
    if (end > F[0]) F[0] = end;
    IBR.add(o, STRIDE);
  }
  /** the scratch, plain: a sprite at rest (the emitters change what they need) */
  function blankE() { E[3] = 0; E[4] = 0; E[5] = 0; E[11] = 0; E[13] = 0; E[14] = 0; E[15] = 0; E[16] = 0; E[17] = 0; E[18] = 0.2; E[19] = 0; E[20] = 0; }
  /** the flame's colour: by night the warm colour of the neon pair; by day a real fire's orange */
  function flameColour() {
    if (nightU.value > 0.5) { const w = warmer(neon.a, neon.b) === 0 ? neon.a : neon.b; FLAME[0] = w.r * 0.9 + 0.1; FLAME[1] = w.g * 0.9 + 0.04; FLAME[2] = w.b * 0.9; }
    else { FLAME[0] = 1; FLAME[1] = 0.34; FLAME[2] = 0.05; }
  }

  /** a point of the car (its own metres: x right, z back) → E's start */
  function at(lx, y, lz) { E[0] = P[0] + lx * P[2] - lz * P[3]; E[1] = P[6] + y; E[2] = P[1] + lx * P[3] + lz * P[2]; }

  /** THE BACKFIRES (THE CARDS PASS): ONE of the owner's pops — the tailpipe FLASH + its sound's event (`k` = the take, 1 … 5) */
  function backfire(k) { if (ON) tailFlash(); EV.bf.k = k; fire(E_BF); }
  /** … the FLASH: a tiny ADDITIVE burst at each tailpipe, BF.flash s — by night a blue-white core in an orange edge, by day warmer + smaller */
  function tailFlash() {
    const night = nightU.value > 0.5, s = night ? 1 : 0.72, tz = car.tail[0][2] + 0.25;
    for (let x = -1; x <= 1; x += 2) {
      blankE(); at(x * 0.52, 0.34, tz + 0.15);
      E[3] = P[4]; E[5] = P[5]; E[6] = BF.flash; E[7] = 2.4 * s; E[8] = 1; E[9] = night ? 0.5 : 0.62; E[10] = night ? 0.12 : 0.18; E[11] = night ? 1.1 : 0.9; E[12] = C_DOT; E[16] = 0.5; emit();
      blankE(); at(x * 0.52, 0.34, tz + 0.1);
      E[3] = P[4]; E[5] = P[5]; E[6] = BF.flash * 0.8; E[7] = 1.15 * s; E[8] = night ? 0.72 : 1; E[9] = night ? 0.86 : 0.96; E[10] = night ? 1 : 0.78; E[11] = night ? 2.0 : 1.5; E[12] = C_DOT; E[16] = 0.3; emit();
    }
  }
  /** ONE POP of THE BACKFIRE: a flame puff at each exhaust — layered sprites: a white-hot core, the tongue, a wisp, the speckle,
   *  smoke after a real pop, sparks; THE BIG BANG adds its flash */
  function pop(size) {
    const s = size === POP.small ? 1.05 : size === POP.pop ? 1.45 : size === POP.big ? 2.1 : 3.0, night = nightU.value > 0.5;
    const tz = car.tail[0][2] + 0.25, bx = P[3] * -1, bz = P[2];              // (backward on the ground)
    const back = Math.atan2(bz * up.z, bx);                                   // (… and on the screen: the tongue's own direction)
    flameColour();
    for (let x = -1; x <= 1; x += 2) {
      const ex = x * 0.52;
      // the core
      blankE(); at(ex, 0.34, tz + 0.1);
      E[3] = P[4]; E[5] = P[5]; E[6] = 0.07 + 0.02 * s; E[7] = 0.9 * s; E[8] = 1; E[9] = 0.95; E[10] = 0.8; E[11] = 1.5; E[12] = C_DOT; E[14] = 0; E[16] = 0.6; emit();
      // the tongue: a streak along its own flight — it stays with the car for its short life
      blankE(); at(ex, 0.3, tz);
      E[3] = P[4] * 0.92 + bx * 5; E[4] = 0.5; E[5] = P[5] * 0.92 + bz * 5; E[6] = 0.13 + 0.035 * s; E[7] = (2.0 + rnd() * 0.7) * s; E[8] = FLAME[0]; E[9] = FLAME[1]; E[10] = FLAME[2]; E[11] = 1.25;
      E[12] = size >= POP.big ? C_LONG : C_TONGUE; E[13] = 0.12; E[14] = 1; E[15] = 3; E[16] = 0.5; E[18] = 0.52; E[19] = back; emit();
      // the wisp: it falls behind, turns, cools
      blankE(); at(ex, 0.42, tz + 0.5 * s);
      E[3] = P[4] * 0.5 + bx * 2; E[4] = 1.1; E[5] = P[5] * 0.5 + bz * 2; E[6] = 0.22 + 0.07 * s; E[7] = 1.3 * s; E[8] = FLAME[0]; E[9] = FLAME[1]; E[10] = FLAME[2]; E[11] = 0.95;
      E[12] = C_WISP; E[13] = 0.1; E[14] = 1; E[16] = 1.3; E[19] = (rnd() - 0.5) * 5; emit();
      // the hot speckle
      blankE(); at(ex, 0.34, tz + 0.3);
      E[3] = P[4] * 0.8; E[5] = P[5] * 0.8; E[6] = 0.1 + 0.03 * s; E[7] = 0.85 * s; E[8] = 1; E[9] = 0.8; E[10] = 0.4; E[11] = 1.2; E[12] = C_HOT; E[14] = 1; E[16] = 0.8; E[19] = 3; emit();
      if (size >= POP.pop) {
        // smoke: it covers a little, it stays behind
        blankE(); at(ex, 0.5, tz + 0.7);
        const g = night ? 0.16 : 0.5;
        E[3] = P[4] * 0.18 + bx; E[4] = 1.2; E[5] = P[5] * 0.18 + bz; E[6] = 0.5 + 0.12 * s; E[7] = 0.9 * s; E[8] = g + FLAME[0] * 0.1; E[9] = g + FLAME[1] * 0.1; E[10] = g + FLAME[2] * 0.1 + 0.02;
        E[12] = C_PUFF; E[13] = 0.26; E[16] = 1.6; E[19] = (rnd() - 0.5) * 2; E[20] = 0.04; emit();
      }
      // sparks
      const ns = size === POP.small ? 1 : size === POP.bang ? 5 : 2 + (size === POP.big ? 1 : 0);
      for (let k = 0; k < ns; k++) {
        blankE(); at(ex, 0.32, tz + 0.1);
        const sp = 5 + rnd() * 9, sx = (rnd() - 0.5) * 6;
        E[3] = P[4] * 0.55 + bx * sp + P[2] * sx; E[4] = 1.5 + rnd() * 3.5; E[5] = P[5] * 0.55 + bz * sp + P[3] * sx; E[6] = 0.28 + rnd() * 0.25; E[7] = 0.75 + rnd() * 0.5;
        E[8] = FLAME[0]; E[9] = FLAME[1]; E[10] = FLAME[2]; E[11] = 1.4; E[12] = C_STREAK; E[14] = 1; E[15] = 1; E[17] = 13; E[18] = 0.2; emit();
      }
    }
    if (size === POP.bang) {
      // THE BIG BANG: its flash + its halo (the biggest flame)
      blankE(); at(0, 0.4, tz + 0.4);
      E[3] = P[4] * 0.9; E[5] = P[5] * 0.9; E[6] = 0.1; E[7] = 3.6; E[8] = 1; E[9] = 0.9; E[10] = 0.7; E[11] = 1.3; E[12] = C_BURST; E[16] = 0.5; emit();
      blankE(); at(0, 0.5, tz + 0.3);
      E[3] = P[4] * 0.9; E[5] = P[5] * 0.9; E[6] = 0.18; E[7] = 8; E[8] = FLAME[0]; E[9] = FLAME[1]; E[10] = FLAME[2]; E[11] = 0.6; E[12] = C_DOT; E[16] = 0.4; emit();
      F[23] = Math.max(F[23], 0.2);
    } else if (size === POP.big) F[23] = Math.max(F[23], 0.09);
  }
  /** a burst is queued: its pops fall due on the picture's clock. A NEW BURST REPLACES what was still queued of the last one (a new
   *  release, a PERFECT, a GEAR UP: the old crackle is over) — bursts never run into each other, a pop's `i` / `n` are its own burst's.
   *  THE BIG BURST is never cut short by a mere release: while a PERFECT's or a GEAR UP's pops are still due, a release's own are not taken */
  function burst(cls, tick, hush = false) {
    if (I[4] > 0 && I[19] >= BURST.perfect && cls < BURST.perfect) return false;
    const n = popPlan(C ? C.sd : 1, tick, cls, PLAN), t0 = timeU.value;
    I[4] = 0; I[19] = cls; BFT[2] = hush ? 1 : 0;
    for (let i = 0; i < n && I[4] < 8; i++) { QT[I[4]] = t0 + PLAN[1 + i * 2] / 1000; QS[I[4]] = PLAN[2 + i * 2]; QI[I[4]] = i; QN[I[4]] = n; I[4]++; }
    I[14] = n;
    return true;
  }
  /** a ring flat on a level (the deck, the clouds, the water): it widens */
  function ring(x, y, z, r0, r1, life, col, gain, delay) {
    blankE(); E[0] = x; E[1] = y; E[2] = z; E[6] = life; E[7] = r0 * 2; E[8] = col.r; E[9] = col.g; E[10] = col.b; E[11] = gain; E[12] = C_RING; E[15] = 2; E[16] = r1 / r0 - 1; E[20] = delay;
    // (FIX B — S2: by DAY a ring COVERS a little — added light washes out on the bright deck: PERFECT's gold read olive)
    if (nightU.value < 0.5) E[13] = DAY_FX.ringCover;
    emit();
  }
  const WHITE = { r: 1, g: 1, b: 1 }, GOLD = { r: 1, g: 0.78, b: 0.25 }, TMP = { r: 0, g: 0, b: 0 };

  const fx = {
    sprites, ribbons, N, enabled: ON,
    /** THE EVENT BUS: fx.on('pop', p => …) → its off(). The payload is ONE object a name, REUSED — copy what you keep */
    on(name, fn) { const c = EVN[name]; if (c == null || typeof fn !== 'function') return () => {}; handlers[c].push(fn); return () => { const i = handlers[c].indexOf(fn); if (i >= 0) handlers[c].splice(i, 1); }; },
    /** the atlas is in (uploaded by the view, behind the opening) */
    atlas(tex) { spriteU.tFx.value = tex; },
    setCar(c) { car = c; },
    /** a new run: its road; nothing of the last run is left in the air */
    reset(course, adopt = false) {
      C = course; ADOPT[0] = adopt ? 1 : 0;
      for (let i = 0; i < POOL; i++) data[i * STRIDE + 6] = -1e6;
      IBR.whole(); rT.fill(-100); RTR.whole();
      I.fill(0); F.fill(0); N.fill(0); BFT.fill(0); BFT[0] = -1e9; N[FXN.shown] = 1; N[FXN.trail] = 0.2; F[22] = -1; F[6] = -1; F[13] = -1;
      { const tc = STREAK_TAIL[0]; ribU.uTail.value.setRGB(tc[0], tc[1], tc[2]); }   // (P4D: the tail lamps' own light again)
      sprites.visible = false; spritesGlow.visible = false;
    },
    /** FIX B — S4: the next frame takes what the drawn record already shows as SEEN (nothing of it fires again) */
    adopt() { ADOPT[0] = 1; },
    /** 7A — THE BROKEN GAP's REBAR: a few sparks from a rod's hot tip at (x, y, z) (three's axes), dripping into the gap — the view's timer */
    rebar(x, y, z) {
      if (!ON) return;
      for (let k = 0; k < 3; k++) {
        blankE(); E[0] = x; E[1] = y; E[2] = z; E[3] = (rnd() - 0.5) * 2.2; E[4] = 0.5 + rnd() * 2.2; E[5] = (rnd() - 0.5) * 2.2; E[6] = 0.45 + rnd() * 0.5; E[7] = 0.5 + rnd() * 0.5;
        E[8] = 1; E[9] = 0.7 + rnd() * 0.2; E[10] = 0.3; E[11] = 1.6; E[12] = C_STREAK; E[14] = 1; E[15] = 1; E[17] = 9; E[18] = 0.12; emit();
      }
    },
    /** v12 — THE WRECK (the view, the frame the tumbling cop meets the car you threaded): at (x, z) — three's axes — moving (vx, vz) m/s:
     *  a hit flash, the crash's sparks + shards, a short FIREBALL (night: neon-hot orange-pink · day: a white-gold flash) + smoke (day grey),
     *  then the event (the sound's crunch + boom, the siren cut). `side` = the way he tumbles */
    wreck(x, z, vx, vz, side) {
      EV.wreck.side = side;
      if (ON) wreckBurst(x, z, vx, vz, side);
      fire(E_WRECK);
    },
    /** v13 — GOLD GEMS: THE GRAB at (x, y, z) (three's axes — the gem's place, the view's): a gold-white flash, a gold ring racing out on the deck,
     *  gold sparks bursting up + out with a few glints — then the event (the chime). SMART TRAFFIC: a semi starts to BRAKE (the air brake) */
    gem(x, y, z) {
      if (ON) gemBurst(x, y, z);
      EV.gem.n++; fire(E_GEM);
    },
    brake() { fire(E_BRAKE); },
    /** YOUR BEST: the sample the gold line lies on (−1 = none) */
    best(k) { F[22] = k; },
    /**
     * ONE FRAME, before the picture is drawn. d = the drawn car (the view's DRAWN record), `roadH` = the road's own heading at its
     * sample (radians), `pair` = the neon pair worn now. It writes N (the view reads it back: the shake, the pods, the crash's pose) and gives birth to what the frame needs.
     */
    update(d, roadH, pair) {
      const now = d[DR.t], dt = d[DR.dt], run = d[DR.run], night = nightU.value > 0.5;
      const ch = Math.cos(d[DR.h]), sh = Math.sin(d[DR.h]), spd = d[DR.spd], slip = d[DR.h] - d[DR.v], tick = d[DR.tick];
      N[FXN.kick] = 0; F[23] = 0;
      // (FIX B — S4: ADOPT — the watched car's totals (or a rebuilt view's run so far) are the fire's "seen" counts, quietly: no BIG BANG, no
      //  PERFECT burst, no pop-ups, no stale near miss)
      if (ADOPT[0]) {
        ADOPT[0] = 0;
        I[9] = d[DR.pf]; I[10] = d[DR.gears]; I[20] = d[DR.nm]; I[11] = run; I[6] = d[DR.held] > 0.5 && run === 1 ? 1 : 0;
        I[22] = run === 1 ? d[DR.skl] | 0 : 0; { const tc = STREAK_TAIL[I[22]]; ribU.uTail.value.setRGB(tc[0], tc[1], tc[2]); }
        if (F[22] > 0 && d[DR.idx] >= F[22]) I[13] = 1;
        I[24] = d[DR.jn] | 0; I[25] = (d[DR.jt] | 0) + 1;   // (7A — a watched car's jumps so far: never a false launch / touchdown)
        I[26] = d[DR.chn] | 0; I[27] = d[DR.ces] | 0; I[28] = d[DR.cwn] | 0;   // (7B — its chases so far: never a false whoop)
      }
      // ---- THE CRASH's pose (the engine has stopped: the car is the picture's)
      if (run === 2) {
        if (I[12] === 0) {
          // the out: where it was going, how it spins — and the burst where it meets the barrier
          // (7A — MISSED THE JUMP: off the broken edge, nose first — no barrier to break; the side it leans to = the side of the road it was on)
          const gap = d[DR.why] === 2, sv = Math.sin(d[DR.v]), cv = Math.cos(d[DR.v]), side = gap ? (d[DR.lat] < 0 ? -1 : 1) : d[DR.side] < 0 ? -1 : 1;
          CS[2] = gap ? slip * 1.5 + side * 0.25 : slip * 3 + side * 0.6; CS[3] = side; CS[4] = gap ? 1 : 0; I[12] = 1;
          P[0] = d[DR.x]; P[1] = -d[DR.y]; P[2] = ch; P[3] = sh; P[4] = sv * spd; P[5] = -cv * spd; P[6] = 0;
          throwClear(side, roadH, d[DR.idx]);
          // P4C — HIT A CAR: the impact where the two met first (sparks + debris), its own event — then the crash as ever
          if (d[DR.hid] >= 0) { if (ON) carBurst(d[DR.hx], -d[DR.hy], side); EV.hit.kind = d[DR.nmk] | 0; fire(E_HIT); }
          if (ON) { if (gap) gapDust(); else crashBurst(side, roadH); }
          // 7B — BUSTED: he rams you from behind — the impact's burst at your tail, then the crash as ever
          const cop = d[DR.why] === 3;
          if (cop && ON) carBurst(d[DR.x] - Math.sin(d[DR.h]) * 2.6, -d[DR.y] + Math.cos(d[DR.h]) * 2.6, side);
          EV.crash.side = side; EV.crash.gap = gap; EV.crash.cop = cop; fire(E_CRASH);
          F[23] = 1;
        }
        const tau = d[DR.ot];
        crashPose(tau, CS, POSE);
        N[FXN.dx] = POSE[0]; N[FXN.dz] = POSE[1]; N[FXN.y] = POSE[2]; N[FXN.yaw] = POSE[3]; N[FXN.roll] = POSE[4]; N[FXN.pitch] = POSE[5]; N[FXN.shown] = POSE[6]; N[FXN.drop] = POSE[7];
        const cxn = d[DR.x] + POSE[0], czn = -d[DR.y] + POSE[1];
        if (I[12] === 1 && tau >= CRASH.tip) { I[12] = 2; fire(E_FALL); }
        if (I[12] === 2 && POSE[2] <= CRASH.cloud) {
          I[12] = 3;
          // it meets the clouds: a puff swallows it
          if (ON) for (let k = 0; k < 7; k++) {
            blankE(); E[0] = cxn + (rnd() - 0.5) * 7; E[1] = CRASH.cloud - 2 - rnd() * 5; E[2] = czn + (rnd() - 0.5) * 7 + 3;
            const g = night ? 0.3 : 0.92; TMP.r = g + neon.a.r * 0.12; TMP.g = g + neon.a.g * 0.08; TMP.b = g + 0.06;
            E[3] = (rnd() - 0.5) * 5; E[4] = 3 + rnd() * 3; E[5] = (rnd() - 0.5) * 5; E[6] = 0.9 + rnd() * 0.4; E[7] = 9 + rnd() * 5; E[8] = TMP.r; E[9] = TMP.g; E[10] = TMP.b; E[12] = k % 2 ? C_SMOKE : C_PUFF; E[13] = 0.7; E[16] = 0.9; E[19] = (rnd() - 0.5); emit();
          }
        }
        if (I[12] === 3 && tau >= SPLASH_AT) {
          I[12] = 4;
          // the splash, far below: a white burst + rings on the water
          if (ON) {
            const wy = CRASH.water + 0.5;
            TMP.r = 0.85; TMP.g = 0.95; TMP.b = 1;
            ring(cxn, wy, czn, 3, 26, 0.9, TMP, 1.1, 0); ring(cxn, wy, czn, 2, 15, 0.8, WHITE, 0.9, 0.12);
            blankE(); E[0] = cxn; E[1] = wy + 1; E[2] = czn; E[6] = 0.5; E[7] = 11; E[8] = 0.9; E[9] = 0.97; E[10] = 1; E[11] = 1.2; E[12] = C_BURST; E[16] = 0.7; emit();
            for (let k = 0; k < 9; k++) {
              blankE(); E[0] = cxn; E[1] = wy; E[2] = czn; const a = rnd() * 6.2832, v = 4 + rnd() * 6;
              E[3] = Math.cos(a) * v; E[4] = 14 + rnd() * 12; E[5] = Math.sin(a) * v; E[6] = 0.6 + rnd() * 0.3; E[7] = 2.4 + rnd() * 1.6; E[8] = 0.9; E[9] = 0.97; E[10] = 1; E[11] = 1; E[12] = C_STREAK; E[15] = 1; E[17] = 40; E[18] = 0.3; emit();
            }
          }
          fire(E_SPLASH);
        }
      } else { I[12] = 0; N[FXN.dx] = 0; N[FXN.dz] = 0; N[FXN.y] = 0; N[FXN.yaw] = 0; N[FXN.roll] = 0; N[FXN.pitch] = 0; N[FXN.shown] = 1; N[FXN.drop] = 0; N[FXN.brkR] = 0; }
      // the drawn car, for every emitter of this frame
      P[0] = d[DR.x] + N[FXN.dx]; P[1] = -d[DR.y] + N[FXN.dz]; P[2] = ch; P[3] = sh; P[6] = N[FXN.y];
      { const sv = Math.sin(d[DR.v]), cv = Math.cos(d[DR.v]); P[4] = run === 1 ? sv * spd : 0; P[5] = run === 1 ? -cv * spd : 0; }

      // ---- THE POP-UP HEADLIGHTS: at the start of every NIGHT run they flip up + snap on (day: they stay down)
      if (run === 1 && I[11] !== 1) { F[6] = now; if (night) fire(E_POPUPS); }
      if (run === 0) { F[24] = 0; N[FXN.head] = 0; F[6] = -1; }
      else if (!night) { F[24] = 0; N[FXN.head] = 0; }
      else {
        const t = F[6] < 0 ? 9 : now - F[6];
        if (reduced) { F[24] = 1; N[FXN.head] = 1; }
        else {
          // the flip (0 … 0.26 s, a little past the top and back), then the lights snap on — over-bright for a moment
          const u = Math.min(1, t / 0.26), back = 1 + 2.2 * (u - 1) * (u - 1) * (u - 1) + 1.2 * (u - 1) * (u - 1);
          F[24] = u >= 1 ? 1 : back;
          N[FXN.head] = t < 0.2 ? 0 : t < 0.26 ? (t - 0.2) / 0.06 * 1.9 : 1 + 0.9 * Math.exp(-(t - 0.26) * 9);
        }
      }
      N[FXN.pods] = F[24];
      I[11] = run;

      // ---- THE BACKFIRE: a release after a real slide — the exhausts spit flame, in patterns (the engine's ticks time the hold)
      const held = d[DR.held] > 0.5 && run === 1;
      if (run === 1) {
        if (held && !I[6]) { I[5] = tick; F[1] = 0; }
        if (held) { const a = slip < 0 ? -slip : slip; if (a > F[1]) F[1] = a; }
        if (!held && I[6]) {
          const cls = burstOf(tick - I[5], F[1]), bf = cls === BURST.long && driftPop(now - BFT[0], rnd());
          if (cls >= 0 && burst(cls, tick, bf) && bf) { BFT[0] = now; backfire(1 + Math.floor(rnd() * 3)); }
        }
        // PERFECT: the big burst, a ring on the deck round the car
        if (d[DR.pf] > I[9]) {
          EV.perfect.n = d[DR.pf]; EV.perfect.tick = tick; burst(BURST.perfect, tick);
          if (ON) { ring(P[0], 0.06, P[1], 2.5, 9, 0.4, night ? neon.b : GOLD, 0.8, 0); ring(P[0], 0.06, P[1], 2, 6, 0.3, WHITE, 0.6, 0.05); }
          fire(E_PERFECT);
        }
        // GEAR UP: THE BIG BANG at once, the shockwave rippling out through the clouds below (the wave + the sky's fade are the view's)
        if (d[DR.gears] > I[10]) {
          EV.gear.stage = d[DR.gears]; EV.gear.tick = tick; EV.gear.pair = pair; EV.gear.big = bigGear(d[DR.stage]); burst(BURST.gear, tick);
          if (EV.gear.big) { backfire(5); BFT[1] = now + BF.second; }   // (THE BACKFIRES — BIG GEAR: #5 now, #4 a beat later)
          if (ON) {
            ring(P[0], -26, P[1] - 8, 5, 64, 1.7, neon.a, 1.0, 0); ring(P[0], -26, P[1] - 8, 5, 58, 1.7, neon.b, 0.95, 0.24); ring(P[0], -27, P[1] - 8, 4, 50, 1.6, WHITE, 0.55, 0.48);
            // (… and one racing out along the DECK: on a bridge a phone sees the clouds only as two thin strips)
            ring(P[0], 0.07, P[1], 3, 46, 0.6, neon.a, 0.45, 0);
          }
          fire(E_GEAR);
        }
      }
      I[6] = held ? 1 : 0; I[9] = d[DR.pf]; I[10] = d[DR.gears];
      if (BFT[1] > 0 && now >= BFT[1]) { BFT[1] = 0; if (run === 1) backfire(4); }
      // the pops that are due
      if (I[4] > 0) {
        let keep = 0;
        for (let i = 0; i < I[4]; i++) {
          if (now >= QT[i] && run === 1) {
            if (ON) pop(QS[i]);
            EV.pop.i = QI[i]; EV.pop.n = QN[i]; EV.pop.size = QS[i]; EV.pop.big = QS[i] >= POP.big; EV.pop.beat = false; EV.pop.hush = BFT[2] > 0; I[15]++; fire(E_POP);
          } else if (run === 1) { QT[keep] = QT[i]; QS[keep] = QS[i]; QI[keep] = QI[i]; QN[keep] = QN[i]; keep++; }
        }
        I[4] = keep;
      }

      // ---- P4D — HOT STREAK (streak.js's count, through the drawn record — LOOK + SOUND ONLY): a level REACHED = its pop (+ rings · NUCLEAR:
      // THE BIG BANG) · LOST = a cool-down puff off the exhaust · SNUFFED (a scrape) = the flame out + a smaller puff. While it lasts: HOT a
      // steady exhaust flame + the trails longer + brighter · ON FIRE + backfire pops on a rhythm + the trail itself in flames · NUCLEAR +
      // THE BURST pulsing on the car + a hot glow round it. A ghost's car is never in the record: only YOUR streak burns
      {
        const lvl = run === 1 ? d[DR.skl] | 0 : 0;
        if (lvl !== I[22]) {
          const was = I[22];
          I[22] = lvl;
          const tc = STREAK_TAIL[lvl]; ribU.uTail.value.setRGB(tc[0], tc[1], tc[2]);
          if (run === 1) {
            EV.streak.level = lvl; EV.streak.was = was;
            if (lvl > was) { EV.streak.how = STREAK_HOW.up; if (ON && car) streakReach(lvl); F[27] = now + 0.3; F[29] = now; }
            else { const snuff = d[DR.skw] === 3; EV.streak.how = snuff ? STREAK_HOW.snuff : STREAK_HOW.down; if (ON && car) coolPuff(snuff); }
            fire(E_STREAK);
          }
        }
        if (lvl > 0 && ON && car) {
          F[26] += dt * STREAK_FX.flame[lvl];
          while (F[26] >= 1) { F[26] -= 1; exhaustFlame(lvl); }
          if (lvl >= 2) {
            F[28] += dt * STREAK_FX.trail[lvl];
            while (F[28] >= 1) { F[28] -= 1; flameTrail(lvl); }
          }
          if (lvl >= 3) {
            F[25] += dt * STREAK_FX.glow;
            while (F[25] >= 1) { F[25] -= 1; nukeGlow(); }
            if (now >= F[29]) { F[29] = now + STREAK_FX.burst; nukeBurst(); }
          }
        } else { F[26] = 0; F[28] = 0; F[25] = 0; }
        // ON FIRE: the pops on a rhythm (never over a burst's own pops) — P5B (the owner: "the constant rhythm pops are annoying"): LOOK ONLY —
        // the event says `beat`, the sound skips it (sfx.js): a backfire is HEARD only at its usual moments, as before the streak
        if (lvl >= 2 && now >= F[27]) {
          F[27] = now + STREAK_FX.beat[lvl] + rnd() * 0.06;
          if (I[4] === 0) {
            const size = (I[23] & 3) === 3 ? POP.pop : POP.small;
            I[23]++;
            if (ON && car) pop(size);
            EV.pop.i = 0; EV.pop.n = 1; EV.pop.size = size; EV.pop.big = false; EV.pop.beat = true; I[15]++; fire(E_POP);
          }
        }
      }

      // ---- THE SLIDE: tyre smoke off the rear wheels, the skid marks, the light trails
      const sliding = run === 1 && (slip > 0.1 || slip < -0.1);
      if (sliding !== (I[7] === 1)) { I[7] = sliding ? 1 : 0; EV.slide.on = sliding; fire(E_SLIDE); }
      if (ON && car) {
        const deep = Math.min(1, ((slip < 0 ? -slip : slip) - 0.1) / 0.3);
        for (let r = 0; r < 2; r++) {
          const lx = car.rear[r][0], lz = car.rear[r][1], wx = P[0] + lx * ch - lz * sh, wz = P[1] + lx * sh + lz * ch;
          if (sliding) {
            // the smoke: soft, billowing, short-lived — lit by its side's neon by night
            F[2 + r] += dt * (14 + 16 * deep);
            while (F[2 + r] >= 1) {
              F[2 + r] -= 1;
              // (FIX B — S2: by DAY the smoke wears its side's colour — a pastel of the pair, never grey on the grey deck; ON FIRE + NUCLEAR
              //  burn it SOOTY — the levels read apart by day)
              const nc = r === 0 ? neon.a : neon.b, soot = !night && I[22] >= 2, g = night ? 0.2 : soot ? DAY_FX.soot : DAY_FX.smokeG, k = night ? 0.3 : soot ? 0.06 : DAY_FX.smokeK;
              blankE(); E[0] = wx + (rnd() - 0.5) * 0.5; E[1] = 0.25; E[2] = wz + (rnd() - 0.5) * 0.5;
              E[3] = P[4] * 0.14 + (rnd() - 0.5) * 2.4; E[4] = 0.9 + rnd() * 0.9; E[5] = P[5] * 0.14 + (rnd() - 0.5) * 2.4; E[6] = 0.6 + rnd() * 0.35; E[7] = 1.1 + rnd() * 0.5;
              E[8] = g + nc.r * k; E[9] = g + nc.g * k; E[10] = g + nc.b * k; E[11] = night ? 0.1 : 0; E[12] = rnd() < 0.5 ? C_SMOKE : C_PUFF; E[13] = (night ? 0.16 : 0.13) + 0.1 * deep; E[16] = 1.5; E[19] = (rnd() - 0.5) * 2.4; emit();
            }
            // the skid mark: a piece a frame from the wheel's own place
            if (I[16] && SKIDS) {
              const px = F[14 + r * 2], pz = F[15 + r * 2], dx = wx - px, dz = wz - pz, len = Math.hypot(dx, dz) || 1, nx = -dz / len * 0.34, nz = dx / len * 0.34;
              const q = (I[1] % SKID) * 2 + r, o = q * 12;
              rP[o] = px - nx; rP[o + 1] = 0.03; rP[o + 2] = pz - nz; rP[o + 3] = px + nx; rP[o + 4] = 0.03; rP[o + 5] = pz + nz;
              rP[o + 6] = wx - nx; rP[o + 7] = 0.03; rP[o + 8] = wz - nz; rP[o + 9] = wx + nx; rP[o + 10] = 0.03; rP[o + 11] = wz + nz;
              rT[q * 4] = rT[q * 4 + 1] = rT[q * 4 + 2] = rT[q * 4 + 3] = now;
            }
          }
          F[14 + r * 2] = wx; F[15 + r * 2] = wz;
        }
        if (sliding && I[16] && SKIDS) { const q = (I[1] % SKID) * 2; RPR.add(q * 12, 24); RTR.add(q * 4, 8); I[1]++; }
        I[16] = sliding ? 1 : 0;
        // THE LIGHT TRAILS: from the tail lamps, by night — longer with speed
        const trailing = TRAILS && night && run === 1 && spd > 6;
        N[FXN.trail] = Math.min(0.78, (0.14 + 0.36 * Math.max(0, Math.min(1, (spd - 22) / 11))) * STREAK_TRAIL[I[22]]); ribU.uTrail.value = N[FXN.trail];   // (P4D: longer with the streak)
        for (let r = 0; r < 2; r++) {
          const p = car.tail[r], wx = P[0] + p[0] * ch - p[2] * sh, wz = P[1] + p[0] * sh + p[2] * ch;
          if (trailing && I[17]) {
            const px = F[18 + r * 2], pz = F[19 + r * 2], dx = wx - px, dz = wz - pz, len = Math.hypot(dx, dz) || 1, nx = -dz / len * 0.2, nz = dx / len * 0.2, y = p[1];
            const q = SKID * 2 + (I[2] % TRAIL) * 2 + r, o = q * 12;
            rP[o] = px - nx; rP[o + 1] = y; rP[o + 2] = pz - nz; rP[o + 3] = px + nx; rP[o + 4] = y; rP[o + 5] = pz + nz;
            rP[o + 6] = wx - nx; rP[o + 7] = y; rP[o + 8] = wz - nz; rP[o + 9] = wx + nx; rP[o + 10] = y; rP[o + 11] = wz + nz;
            rT[q * 4] = rT[q * 4 + 1] = rT[q * 4 + 2] = rT[q * 4 + 3] = now;
          }
          F[18 + r * 2] = wx; F[19 + r * 2] = wz;
        }
        if (trailing && I[17]) { const q = SKID * 2 + (I[2] % TRAIL) * 2; RPR.add(q * 12, 24); RTR.add(q * 4, 8); I[2]++; }
        I[17] = trailing ? 1 : 0;
      }

      // ---- THE SPARKS: the car's outermost corner within a hair of a barrier — a spray off its side
      {
        const lat = d[DR.lat], hw = d[DR.hw], a = d[DR.h] - roadH, reach = car ? reachOf(a, car.half[0], car.half[1]) : 2, wall = hw + 1.6;
        const al = lat < 0 ? -lat : lat, side = lat < 0 ? -1 : 1, gap = wall - (al + reach);
        const was = I[8] !== 0, scr = run === 1 && (was ? gap < 0.42 : gap < 0.1);
        if (scr !== was) { I[8] = scr ? side : 0; EV.scrape.on = scr; EV.scrape.side = side; fire(E_SCRAPE); }
        if (scr && ON && car) {
          F[4] += dt * 46;
          // (which corner: the nose's when it points at that wall, else the tail's)
          const front = Math.sin(a) * side > 0 ? -1 : 1;
          flameColour();
          while (F[4] >= 1) {
            F[4] -= 1;
            blankE(); at(side * car.half[0], 0.5, front * car.half[1] * (0.6 + rnd() * 0.4));
            const sp = 0.25 + rnd() * 0.3, inx = -side * (2 + rnd() * 5);
            E[3] = P[4] * sp + P[2] * inx; E[4] = 2 + rnd() * 5; E[5] = P[5] * sp + P[3] * inx; E[6] = 0.3 + rnd() * 0.3; E[7] = 0.9 + rnd() * 0.7;
            E[8] = night ? (side < 0 ? neon.a.r : neon.b.r) * 0.6 + 0.4 : HOTC[0]; E[9] = night ? (side < 0 ? neon.a.g : neon.b.g) * 0.6 + 0.25 : HOTC[1]; E[10] = night ? (side < 0 ? neon.a.b : neon.b.b) * 0.6 + 0.1 : HOTC[2];
            E[11] = 1.5; E[12] = rnd() < 0.2 ? C_GLINT : C_STREAK; E[14] = 1; E[15] = E[12] === C_GLINT ? 0 : 1; E[17] = 15; E[18] = 0.2; if (E[12] === C_GLINT) E[7] = 0.9; emit();
          }
        } else F[4] = 0;
      }

      // ---- THE EMBERS: a few, drifting in the night air — beside the deck or below it, never over the road
      if (ON && night && C && run !== 2) {
        F[5] += dt * 7;
        while (F[5] >= 1) {
          F[5] -= 1;
          const k = (d[DR.idx] - 40 + Math.floor(rnd() * 240)), m = k < 0 ? 0 : k & MASK;
          if (k >= C.n) continue;
          const ha = C.ph[m] * RAD_A, side = rnd() < 0.5 ? -1 : 1, off = (C.pw[m] / FP + 3.4 + rnd() * 13) * side;
          flameColour();
          blankE(); E[0] = C.px[m] / FP + Math.cos(ha) * off; E[1] = -7 + rnd() * 10; E[2] = -C.py[m] / FP + Math.sin(ha) * off;
          E[3] = (rnd() - 0.3) * 1.6; E[4] = 0.5 + rnd() * 1.1; E[5] = (rnd() - 0.5) * 1.2; E[6] = 2.6 + rnd() * 1.8; E[7] = 0.34 + rnd() * 0.3;
          const gold = rnd() < 0.4; E[8] = gold ? 1 : FLAME[0]; E[9] = gold ? 0.74 : FLAME[1]; E[10] = gold ? 0.3 : FLAME[2]; E[11] = 1.1; E[12] = C_DOT; E[19] = 1; emit();
        }
      }

      // ---- 7A — THE JUMP: the launch (sparks off the ramp's lip + the event) · the touchdown (a spark burst under the car, a dust ring, the event)
      if (run === 1) {
        const jt1 = (d[DR.jt] | 0) + 1;
        if (jt1 > I[25]) { I[25] = jt1; if (jt1 > 0) { if (ON) lipSparks(); fire(E_JUMP); } }
        if (d[DR.jn] > I[24]) { I[24] = d[DR.jn] | 0; if (ON) landBurst(night); fire(E_LAND); }
      } else if (run === 0) { I[24] = 0; I[25] = 0; }
      // ---- 7B — THE COP CHASE: he lights up (the event — the whoop + the siren are the sound's) · ESCAPED at the bridge (the event)
      if (run === 1) {
        if (d[DR.chn] > I[26]) { I[26] = d[DR.chn] | 0; EV.chase.id = d[DR.cid]; fire(E_CHASE); }
        // (v12 — THE SHAKE: an escape by THE WRECK says so — the siren cuts at his hit, never a fade behind you)
        if (d[DR.ces] > I[27]) { I[27] = d[DR.ces] | 0; EV.escape.wreck = d[DR.cwn] > I[28]; if (EV.escape.wreck) I[28] = d[DR.cwn] | 0; fire(E_ESCAPE); }
      } else if (run === 0) { I[26] = 0; I[27] = 0; I[28] = 0; }
      // ---- P4C — THE NEAR MISS (the engine's own: a car passed with a hand's width of air): a few sparks off that side + the event
      if (run === 1 && d[DR.nm] > I[20]) {
        I[20] = d[DR.nm];
        const sd = d[DR.nms] < 0 ? -1 : 1;
        if (ON) nearSparks(d[DR.x], -d[DR.y], ch, sh, sd, spd);
        EV.near.side = sd; EV.near.kind = d[DR.nmk] | 0; fire(E_NEAR);
      } else if (run === 0) I[20] = 0;
      // ---- YOUR BEST: the gold line is passed — the road ahead flashes gold
      if (run === 1 && F[22] > 0 && !I[13] && d[DR.idx] >= F[22]) { I[13] = 1; F[8] = now; EV.best.m = Math.floor((F[22] - START_AT) / PER_M); fire(E_BEST); }
      N[FXN.best] = I[13] && !reduced ? Math.max(0, 1 - (now - F[8]) / 0.9) : 0;

      N[FXN.kick] = calm || reduced ? 0 : F[23];
      const alive = now < F[0];
      sprites.visible = alive; spritesGlow.visible = alive && night;
      ribbonsGlow.visible = night;
      F[13] = now;
    },
    /** EVERYTHING COMPILED + WARM BEHIND THE OPENING: one sprite of every kind is born (the frame that follows draws them — the
     *  picture's program + the glow twin's), every emitter has run a few dozen times; then the air is cleared */
    prime(on) {
      if (!ON) return;
      if (on) {
        P[0] = 0; P[1] = 0; P[2] = 1; P[3] = 0; P[4] = 0; P[5] = -20; P[6] = 0;
        if (car) for (let i = 0; i < 40; i++) { pop(i & 3); popPlan(i, i * 7, i % 5, PLAN); crashPose(i / 40, CS, POSE); }
        // (P4D — HOT STREAK's every emitter, warm behind the opening: nothing of a level's fire is a first run in the drive)
        if (car) for (let i = 0; i < 12; i++) { exhaustFlame(1 + (i % 3)); flameTrail(2 + (i & 1)); nukeGlow(); nukeBurst(); coolPuff(i % 2 === 0); streakReach(1 + (i % 3)); }
        blankE(); E[0] = 0; E[1] = 1; E[2] = 0; E[6] = 30; E[7] = 2; E[8] = 0.02; E[9] = 0.02; E[10] = 0.02; E[11] = 0.05; E[12] = C_SHARDS; emit();
        sprites.visible = true; spritesGlow.visible = nightU.value > 0.5;
      } else { const k = F[22]; fx.reset(C); F[22] = k; }
    },
    /**
     * P5 — THE SHARE CARD's BURST (the owner: "the hero car gets THE BURST — its exhaust flames"): the posed car `d` (the replayed moment
     * view.shot draws) gets THE BIG BANG's backfire + the exhaust flame + NUCLEAR's tail burst — the game's own flame look, its own
     * emitters — born `age` s ago (the frame catches them flaring), the car held still (no throw of its own: the picture is frozen). For the
     * card ALONE: → a restore() the shot calls after its one render (the pool, the dice + the clocks put back as they were; the whole pool
     * re-sent once — at the END only, never in a run). null = no sprites (`?fx=0` · THE FIRE off · no car yet).
     */
    heroBurst(d, age = 0.05) {
      if (!ON || !PARTS || !car) return null;
      const keep = data.slice(), k0 = I[0], k3 = I[3], f0 = F[0], f23 = F[23], rn = RN[0], t = timeU.value;
      P[0] = d[DR.x]; P[1] = -d[DR.y]; P[2] = Math.cos(d[DR.h]); P[3] = Math.sin(d[DR.h]); P[4] = 0; P[5] = 0; P[6] = 0;
      timeU.value = t - age;
      try { pop(POP.bang); exhaustFlame(3); nukeBurst(); nukeGlow(); } finally { timeU.value = t; }
      sprites.visible = true; spritesGlow.visible = nightU.value > 0.5;
      return () => { data.set(keep); I[0] = k0; I[3] = k3; F[0] = f0; F[23] = f23; RN[0] = rn; IBR.whole(); const alive = timeU.value < F[0]; sprites.visible = alive; spritesGlow.visible = alive && nightU.value > 0.5; };
    },
    /** the tests' eyes: the events so far by name · the sprites born · the sprites alive now · the pops queued · the last events [name, clock] */
    stats() {
      let alive = 0; const now = timeU.value;
      for (let i = 0; i < POOL; i++) { const t = data[i * STRIDE + 6]; if (now >= t && now < t + data[i * STRIDE + 7]) alive++; }
      return { on: ON, born: I[3], alive, queued: I[4], pops: I[15], scraping: I[8], sliding: I[7], crash: I[12], best: F[22], streak: I[22], trail: N[FXN.trail], events: Object.fromEntries(EVENTS.map((n, i) => [n, counts[i]])),
        log: Array.from({ length: Math.min(logN, 64) }, (_, k) => { const i = (logN - 1 - k) % 64; return [EVENTS[LOG[i * 2]], LOG[i * 2 + 1]]; }), skids: I[1], trails: I[2] };
    },
    /** a sprite's cells in use (the tests': every cell of the atlas has a job) */
    cells: () => [C_TONGUE, C_LONG, C_WISP, C_HOT, C_SMOKE, C_PUFF, C_DOT, C_GLINT, C_STREAK, C_RING, C_BURST, C_SHARDS],
    dispose() { geo.dispose(); ribG.dispose(); sprites.material.dispose(); spritesGlow.material.dispose(); ribbons.material.dispose(); ribbonsGlow.material.dispose(); blank.dispose(); },
  };
  /** is a point of the deck's level (metres, three's axes) clear of the road — its barriers + THROW_CLEAR — near sample `idx`? */
  function clearOfRoad(x, z, idx) {
    if (!C) return true;
    for (let k = idx - 300; k <= idx + 300; k += 3) {
      if (k < 0 || k >= C.n || k <= C.n - MASK) continue;
      const m = k & MASK, dx = x - C.px[m] / FP, dz = z + C.py[m] / FP, r = C.pw[m] / FP + 2.15 + THROW_CLEAR;
      if (dx * dx + dz * dz < r * r) return false;
    }
    return true;
  }
  /** THE THROW of this crash → CS[0], CS[1]: the first of the fan whose fall + splash the camera sees clear of the road */
  function throwClear(side, roadH, idx) {
    const ox = Math.cos(roadH) * side, oz = Math.sin(roadH) * side;         // (straight out from the road, on the side it went out)
    CS[0] = ox * THROW[1]; CS[1] = oz * THROW[1];
    for (let di = 0; di < THROW.length; di++) for (let ai = 0; ai < THROW_FAN.length; ai++) {
      const a = THROW_FAN[ai] * side, ca = Math.cos(a), sa = Math.sin(a), tx = (ox * ca - oz * sa) * THROW[di], tz = (ox * sa + oz * ca) * THROW[di];
      CS[0] = tx; CS[1] = tz;
      let ok = true;
      for (let q = 0; q < THROW_AT.length && ok; q++) { crashPose(THROW_AT[q] * SPLASH_AT, CS, POSE); ok = clearOfRoad(P[0] + POSE[0], P[1] + POSE[1] + DROP_SEE * (POSE[2] < 0 ? -POSE[2] : 0), idx); }
      if (ok) return;
    }
    CS[0] = ox * THROW[1]; CS[1] = oz * THROW[1];
  }
  /** P4D — HOT's STEADY FLAME: one short tongue at each exhaust, riding with the car (its throw = the car's own) — a flame that never goes out
   *  while the streak lasts (by day the fire covers: a real fire's orange; by night the warm colour of the pair, + its glow twin) */
  function exhaustFlame(lvl) {
    // (refine 1: P4D's first look was a pair of thin tongues — too small at 390 by day; now bigger + a white-hot core at each pipe)
    const s = lvl >= 3 ? 2.1 : lvl >= 2 ? 1.85 : 1.6, tz = car.tail[0][2] + 0.25, bx = -P[3], bz = P[2], back = Math.atan2(bz * up.z, bx);
    flameColour();
    for (let x = -1; x <= 1; x += 2) {
      blankE(); at(x * 0.52, 0.3, tz);
      E[3] = P[4] + bx * 3; E[4] = 0.2; E[5] = P[5] + bz * 3; E[6] = 0.1 + 0.035 * rnd(); E[7] = (1.15 + rnd() * 0.5) * s; E[8] = FLAME[0]; E[9] = FLAME[1]; E[10] = FLAME[2]; E[11] = 1.15;
      E[12] = rnd() < 0.5 ? C_TONGUE : C_LONG; E[13] = 0.1; E[14] = 1; E[15] = 3; E[16] = 0.3; E[18] = 0.55; E[19] = back; emit();
      blankE(); at(x * 0.52, 0.32, tz + 0.05);
      E[3] = P[4]; E[5] = P[5]; E[6] = 0.07; E[7] = 0.42 * s; E[8] = 1; E[9] = 0.93; E[10] = 0.72; E[11] = 1.3; E[12] = C_DOT; E[14] = 1; E[16] = 0.4; emit();
    }
  }
  /** P4D — ON FIRE's FLAME TRAIL: flame left on the road behind each tail lamp (it stays where it was born, rises a little, cools) */
  function flameTrail(lvl) {
    const k = lvl >= 3 ? 1.3 : 1;
    flameColour();
    for (let r = 0; r < 2; r++) {
      const tp = car.tail[r];
      blankE(); at(tp[0] * 0.8, 0.3, tp[2] + 0.35);
      E[3] = P[4] * 0.08 + (rnd() - 0.5) * 0.8; E[4] = 0.7 + rnd() * 0.9; E[5] = P[5] * 0.08 + (rnd() - 0.5) * 0.8; E[6] = 0.3 + rnd() * 0.18; E[7] = (0.85 + rnd() * 0.5) * k;
      E[8] = FLAME[0]; E[9] = FLAME[1]; E[10] = FLAME[2]; E[11] = 1; E[12] = rnd() < 0.5 ? C_WISP : C_HOT; E[13] = 0.08; E[14] = 1; E[16] = 0.6; E[19] = (rnd() - 0.5) * 3; emit();
    }
  }
  /** P4D — NUCLEAR's HOT GLOW: a big soft pool of light on the deck round the car, riding with it (short-lived, laid ~22 a second: a steady glow) — less by day */
  function nukeGlow() {
    const night = nightU.value > 0.5;
    flameColour();
    // (refine 2: a standing glow covered the car — its roof went orange; it lies FLAT on the deck now: a pool of heat the car sits in)
    blankE(); at(0, 0.07, 0.3);
    E[3] = P[4]; E[5] = P[5]; E[6] = 0.14; E[7] = 9 + rnd() * 1.5; E[8] = night ? FLAME[0] : 1; E[9] = night ? FLAME[1] * 0.8 + 0.12 : 0.5; E[10] = night ? FLAME[2] * 0.6 + 0.08 : 0.08;
    E[11] = night ? 0.5 : DAY_FX.glow; if (!night) E[13] = 0.22; E[12] = C_DOT; E[15] = 2; E[16] = 0.2; emit();   // (FIX B — S2: by day a real heat pool — it covers a little)
  }
  /** P4D — NUCLEAR's BURST: a fire burst pulsing at the car's tail (every STREAK_FX.burst s) — light, never paint */
  function nukeBurst() {
    flameColour();
    // (refine 1: born ON the roof it read as a muddy decal — by day worst; now it flares round the TAIL, as light: never paint on the car)
    const night = nightU.value > 0.5;
    blankE(); at(0, 0.6, car.tail[0][2] + 1.1);
    E[3] = P[4]; E[5] = P[5]; E[6] = 0.2; E[7] = 6 + rnd() * 1.5; E[8] = FLAME[0]; E[9] = FLAME[1]; E[10] = FLAME[2]; E[11] = night ? 0.9 : 0.55; E[12] = C_BURST; E[16] = 0.7; E[19] = (rnd() - 0.5) * 4; emit();
  }
  /** P4D — a level REACHED: its pop (HOT a pop · ON FIRE a big pop + a ring · NUCLEAR THE BIG BANG + two wide rings + a kick) */
  function streakReach(lvl) {
    pop(lvl >= 3 ? POP.bang : lvl >= 2 ? POP.big : POP.pop);
    if (lvl >= 2) { flameColour(); TMP.r = FLAME[0]; TMP.g = FLAME[1]; TMP.b = FLAME[2]; ring(P[0], 0.06, P[1], 2.5, lvl >= 3 ? 13 : 9, 0.45, TMP, 0.9, 0); }
    if (lvl >= 3) { ring(P[0], 0.06, P[1], 2, 18, 0.6, GOLD, 0.8, 0.06); ring(P[0], 0.06, P[1], 2, 10, 0.4, WHITE, 0.6, 0.12); }   // (THE BIG BANG kicks the camera its own 0.2: the shake stays tiny)
  }
  /** P4D — a level LOST: a cool-down puff of smoke off each exhaust (SNUFFED by a scrape: smaller, quicker — the flame simply goes out) */
  function coolPuff(snuff) {
    const night = nightU.value > 0.5, tz = car.tail[0][2] + 0.3, bx = -P[3], bz = P[2], g = night ? 0.22 : 0.64, n = snuff ? 2 : 3;
    for (let x = -1; x <= 1; x += 2) for (let k = 0; k < n; k++) {
      blankE(); at(x * 0.52, 0.4, tz);
      E[3] = P[4] * 0.3 + bx * 1.5 + (rnd() - 0.5); E[4] = 1.3 + rnd(); E[5] = P[5] * 0.3 + bz * 1.5 + (rnd() - 0.5); E[6] = snuff ? 0.45 + rnd() * 0.2 : 0.7 + rnd() * 0.4; E[7] = snuff ? 0.9 + rnd() * 0.4 : 1.2 + rnd() * 0.6;
      E[8] = g; E[9] = g; E[10] = g + 0.03; E[11] = night ? 0.05 : 0; E[12] = k % 2 ? C_SMOKE : C_PUFF; E[13] = snuff ? 0.4 : 0.3; E[16] = 1.4; E[19] = (rnd() - 0.5) * 2; E[20] = k * 0.04; emit();
    }
  }
  /** P4C — THE NEAR MISS's sparks: a short fan off the side of your car the passed car was on (x, z three's; ch / sh the car's heading) */
  function nearSparks(x, z, ch, sh, side, spd) {
    const rx = ch * side, rz = sh * side, fx2 = sh, fz2 = -ch;
    for (let k = 0; k < 9; k++) {
      blankE(); const along = (rnd() - 0.3) * 3.2;
      E[0] = x + rx * 1.35 + fx2 * along; E[1] = 0.5 + rnd() * 0.5; E[2] = z + rz * 1.35 + fz2 * along;
      E[3] = rx * (2 + rnd() * 5) - fx2 * spd * (0.3 + rnd() * 0.3); E[4] = 1.5 + rnd() * 3; E[5] = rz * (2 + rnd() * 5) - fz2 * spd * (0.3 + rnd() * 0.3);
      E[6] = 0.22 + rnd() * 0.22; E[7] = 0.7 + rnd() * 0.6; E[8] = 1; E[9] = 0.85; E[10] = 0.45; E[11] = 1.5; E[12] = C_STREAK; E[14] = 1; E[15] = 1; E[17] = 14; E[18] = 0.2; emit();
    }
  }
  /** P4C — HIT A CAR's impact: where your car met the other (x, z three's) — a white-hot burst, sparks both ways, a few shards + smoke */
  /** 7A — the launch: a spray of sparks off the ramp's lip under the tail, thrown back + down */
  function lipSparks() {
    flameColour();
    for (let k = 0; k < 12; k++) {
      blankE(); const sx = (rnd() - 0.5) * 2.4;
      E[0] = P[0] + P[2] * sx - P[3] * 2.2; E[1] = 0.85 + rnd() * 0.2; E[2] = P[1] + P[3] * sx + P[2] * 2.2;   // (across the tail: right = (cos h, sin h), back = (−sin h, cos h))
      E[3] = -P[4] * 0.35 + (rnd() - 0.5) * 3; E[4] = -1 + rnd() * 3; E[5] = -P[5] * 0.35 + (rnd() - 0.5) * 3; E[6] = 0.25 + rnd() * 0.3; E[7] = 0.8 + rnd() * 0.7;
      E[8] = 1; E[9] = 0.78; E[10] = 0.4; E[11] = 1.4; E[12] = C_STREAK; E[14] = 1; E[15] = 1; E[17] = 22; E[18] = 0.16; emit();
    }
  }
  /** 7A — the touchdown: sparks out from under the car, low + fast, + a dust ring on the deck (by night in the pair's colour) */
  function landBurst(night) {
    flameColour();
    for (let k = 0; k < 22; k++) {
      blankE(); const a = rnd() * Math.PI * 2, v = 5 + rnd() * 10;
      E[0] = P[0] + Math.cos(a) * 1.2; E[1] = 0.15 + rnd() * 0.3; E[2] = P[1] + Math.sin(a) * 1.8;
      E[3] = Math.cos(a) * v + P[4] * 0.5; E[4] = 1 + rnd() * 4; E[5] = Math.sin(a) * v + P[5] * 0.5; E[6] = 0.3 + rnd() * 0.35; E[7] = 0.9 + rnd() * 0.8;
      E[8] = k % 3 ? 1 : FLAME[0]; E[9] = k % 3 ? 0.82 : FLAME[1]; E[10] = k % 3 ? 0.45 : FLAME[2]; E[11] = 1.5; E[12] = C_STREAK; E[14] = 1; E[15] = 1; E[17] = 26; E[18] = 0.18; emit();
    }
    const g = night ? 0.2 : 0.62;
    TMP.r = night ? neon.a.r : g; TMP.g = night ? neon.a.g : g; TMP.b = night ? neon.a.b : g - 0.04;
    ring(P[0], 0.07, P[1], 1.6, 7.5, 0.45, TMP, night ? 0.9 : 0.55, 0);
    for (let k = 0; k < 5; k++) {
      blankE(); E[0] = P[0] + (rnd() - 0.5) * 3; E[1] = 0.4 + rnd() * 0.5; E[2] = P[1] + (rnd() - 0.5) * 4; E[3] = (rnd() - 0.5) * 4 + P[4] * 0.2; E[4] = 1 + rnd() * 1.5; E[5] = (rnd() - 0.5) * 4 + P[5] * 0.2;
      E[6] = 0.7 + rnd() * 0.4; E[7] = 2.2 + rnd() * 1.2; E[8] = g; E[9] = g; E[10] = g + 0.03; E[12] = k % 2 ? C_SMOKE : C_PUFF; E[13] = 0.35; E[16] = 1.4; E[19] = rnd() - 0.5; E[20] = 0.02; emit();
    }
  }
  /** 7A — MISSED THE JUMP: a puff of concrete dust where the car went over the broken edge (no barrier, no fire) */
  function gapDust() {
    const night = nightU.value > 0.5, g = night ? 0.18 : 0.6;
    for (let k = 0; k < 6; k++) {
      blankE(); E[0] = P[0] + (rnd() - 0.5) * 3; E[1] = 0.2 + rnd() * 0.6; E[2] = P[1] + (rnd() - 0.5) * 2; E[3] = P[4] * 0.2 + (rnd() - 0.5) * 3; E[4] = 0.5 + rnd() * 1.5; E[5] = P[5] * 0.2 + (rnd() - 0.5) * 3;
      E[6] = 0.8 + rnd() * 0.5; E[7] = 2 + rnd() * 1.4; E[8] = g; E[9] = g; E[10] = g + 0.02; E[12] = k % 2 ? C_SMOKE : C_PUFF; E[13] = 0.4; E[16] = 1.5; E[19] = rnd() - 0.5; emit();
    }
  }
  function carBurst(x, z, side) {
    const night = nightU.value > 0.5;
    flameColour();
    blankE(); E[0] = x; E[1] = 0.9; E[2] = z; E[6] = 0.2; E[7] = 6; E[8] = 1; E[9] = 0.95; E[10] = 0.85; E[11] = 1.5; E[12] = C_BURST; E[16] = 0.6; emit();
    for (let k = 0; k < 26; k++) {
      blankE(); const a = rnd() * Math.PI * 2, v = 4 + rnd() * 12, shard = k % 4 === 0;
      E[0] = x + (rnd() - 0.5) * 1.2; E[1] = 0.6 + rnd() * 0.8; E[2] = z + (rnd() - 0.5) * 1.2;
      E[3] = Math.cos(a) * v + P[4] * 0.25; E[4] = 2 + rnd() * 8; E[5] = Math.sin(a) * v + P[5] * 0.25; E[6] = 0.35 + rnd() * 0.45; E[7] = shard ? 1.3 + rnd() : 0.9 + rnd();
      E[8] = shard ? 0.92 : FLAME[0]; E[9] = shard ? 0.9 : FLAME[1]; E[10] = shard ? 0.86 : FLAME[2];
      E[11] = shard ? (night ? 1 : 0) : 1.5; E[12] = shard ? C_SHARDS : C_STREAK; E[13] = shard && !night ? 0.9 : 0; E[14] = shard ? 0 : 1; E[15] = shard ? 0 : 1; E[17] = 20; E[18] = 0.18; E[19] = shard ? (rnd() - 0.5) * 12 : 0; emit();
    }
    for (let k = 0; k < 3; k++) {
      const g = night ? 0.16 : 0.5;
      blankE(); E[0] = x + (rnd() - 0.5) * 1.5; E[1] = 0.8 + rnd(); E[2] = z + (rnd() - 0.5) * 1.5; E[3] = (rnd() - 0.5) * 2; E[4] = 1.5 + rnd() * 2; E[5] = (rnd() - 0.5) * 2;
      E[6] = 0.8 + rnd() * 0.4; E[7] = 2 + rnd() * 1.2; E[8] = g; E[9] = g; E[10] = g + 0.03; E[12] = k % 2 ? C_SMOKE : C_PUFF; E[13] = 0.4; E[16] = 1.5; E[19] = rnd() - 0.5; E[20] = 0.03; emit();
    }
  }
  function gemBurst(x, y, z) {
    const night = nightU.value > 0.5;
    blankE(); E[0] = x; E[1] = y; E[2] = z; E[3] = P[4] * 0.5; E[5] = P[5] * 0.5; E[6] = 0.3; E[7] = night ? 9 : 10; E[8] = 1; E[9] = 0.86; E[10] = 0.42; E[11] = night ? 1.6 : 1.2; E[12] = C_BURST; E[16] = 0.5; emit();
    ring(x, 0.07, z, 1, 10, 0.5, GOLD, night ? 1 : 0.9, 0); ring(x, 0.07, z, 0.6, 6.5, 0.36, WHITE, 0.7, 0.05);
    for (let k = 0; k < 28; k++) {
      blankE(); const a = rnd() * Math.PI * 2, v = 3 + rnd() * 7, glint = k % 5 === 0;
      E[0] = x; E[1] = y + (rnd() - 0.5) * 0.4; E[2] = z; E[3] = Math.cos(a) * v + P[4] * 0.6; E[4] = 3 + rnd() * 7; E[5] = Math.sin(a) * v + P[5] * 0.6;
      E[6] = 0.4 + rnd() * 0.45; E[7] = glint ? 1.3 + rnd() * 0.7 : 0.8 + rnd() * 0.5; E[8] = 1; E[9] = 0.72 + rnd() * 0.22; E[10] = 0.2 + rnd() * 0.25; E[11] = 1.5;
      E[12] = glint ? C_GLINT : C_STREAK; E[14] = 1; E[15] = glint ? 0 : 1; E[17] = 14; E[18] = 0.16; emit();
    }
  }
  /** v12 — THE WRECK's burst behind you: carBurst's flash, sparks + shards — moving with him — then a short fireball + a smoke puff */
  function wreckBurst(x, z, vx, vz, side) {
    const night = nightU.value > 0.5, p4 = P[4], p5 = P[5];
    P[4] = vx; P[5] = vz;
    carBurst(x, z, side);
    P[4] = p4; P[5] = p5;   // (the crash's own pose keeps its numbers)
    // the hit flash: a big white-hot burst (day: white-gold) — readable at the screen's bottom edge on a phone
    blankE(); E[0] = x; E[1] = 1.2; E[2] = z; E[3] = vx * 0.85; E[5] = vz * 0.85; E[6] = 0.3; E[7] = night ? 9 : 10; E[8] = 1; E[9] = night ? 0.5 : 0.9; E[10] = night ? 0.62 : 0.55; E[11] = night ? 1.7 : 1.3; E[12] = C_BURST; E[16] = 0.6; emit();   // (night: neon-hot pink-orange · day: white-gold)
    // the fireball: hot tongues rolling up + back (night: orange-pink neon · day: gold → orange)
    for (let k = 0; k < 9; k++) {
      blankE(); E[0] = x + (rnd() - 0.5) * 2.2; E[1] = 0.8 + rnd() * 1.4; E[2] = z + (rnd() - 0.5) * 2.2;
      E[3] = vx * 0.85 + (rnd() - 0.5) * 5; E[4] = 2.5 + rnd() * 4; E[5] = vz * 0.85 + (rnd() - 0.5) * 5; E[6] = 0.55 + rnd() * 0.35; E[7] = 3.6 + rnd() * 2.8;   // (they ride his momentum: near him, at the screen's foot)
      if (night) { E[8] = 1; E[9] = 0.32 + rnd() * 0.25; E[10] = 0.3 + rnd() * 0.3; } else { E[8] = 1; E[9] = 0.62 + rnd() * 0.25; E[10] = 0.18 + rnd() * 0.15; }
      E[11] = night ? 1.5 : 1.1; E[12] = k % 2 ? C_WISP : C_HOT; E[13] = 0.1; E[14] = 1; E[16] = 1.1; E[19] = (rnd() - 0.5) * 6; emit();
    }
    // the smoke puff: dark by night (it reads on the neon), grey by day
    for (let k = 0; k < 5; k++) {
      const g = night ? 0.12 : 0.46;
      blankE(); E[0] = x + (rnd() - 0.5) * 2; E[1] = 1.2 + rnd() * 1.2; E[2] = z + (rnd() - 0.5) * 2; E[3] = vx * 0.75 + (rnd() - 0.5) * 2.5; E[4] = 2 + rnd() * 2.5; E[5] = vz * 0.75 + (rnd() - 0.5) * 2.5;
      E[6] = 1 + rnd() * 0.5; E[7] = 3.2 + rnd() * 1.6; E[8] = g; E[9] = g; E[10] = g + 0.03; E[12] = k % 2 ? C_SMOKE : C_PUFF; E[13] = night ? 0.5 : 0.6; E[16] = 1.4; E[19] = rnd() - 0.5; E[20] = 0.03; emit();
    }
  }
  /** THE CRASH's burst: where the car meets the barrier — sparks, shards, a fire burst; the tube breaks there */
  function crashBurst(side, roadH) {
    const night = nightU.value > 0.5, rx = Math.cos(roadH), rz = Math.sin(roadH), bxm = P[0] + rx * side * 2.2, bzm = P[1] + rz * side * 2.2;
    N[FXN.brkX] = bxm; N[FXN.brkZ] = bzm; N[FXN.brkR] = 5.5;
    flameColour();
    // the fire burst
    blankE(); E[0] = bxm; E[1] = 1.2; E[2] = bzm; E[3] = P[4] * 0.3; E[5] = P[5] * 0.3; E[6] = 0.22; E[7] = 7.5; E[8] = 1; E[9] = 0.9; E[10] = 0.7; E[11] = 1.4; E[12] = C_BURST; E[16] = 0.6; emit();
    blankE(); E[0] = bxm; E[1] = 1.2; E[2] = bzm; E[3] = P[4] * 0.3; E[5] = P[5] * 0.3; E[6] = 0.3; E[7] = 12; E[8] = FLAME[0]; E[9] = FLAME[1]; E[10] = FLAME[2]; E[11] = 0.6; E[12] = C_DOT; E[16] = 0.5; emit();
    for (let k = 0; k < 6; k++) {
      blankE(); E[0] = bxm + (rnd() - 0.5) * 2.4; E[1] = 0.8 + rnd() * 1.2; E[2] = bzm + (rnd() - 0.5) * 2.4;
      E[3] = P[4] * 0.3 + (rnd() - 0.5) * 6; E[4] = 2 + rnd() * 4; E[5] = P[5] * 0.3 + (rnd() - 0.5) * 6; E[6] = 0.35 + rnd() * 0.25; E[7] = 2.6 + rnd() * 1.8; E[8] = FLAME[0]; E[9] = FLAME[1]; E[10] = FLAME[2]; E[11] = 1;
      E[12] = k % 2 ? C_WISP : C_HOT; E[13] = 0.1; E[14] = 1; E[16] = 1.2; E[19] = (rnd() - 0.5) * 6; emit();
    }
    // smoke
    for (let k = 0; k < 4; k++) {
      const g = night ? 0.15 : 0.45;
      blankE(); E[0] = bxm + (rnd() - 0.5) * 2; E[1] = 1 + rnd(); E[2] = bzm + (rnd() - 0.5) * 2; E[3] = P[4] * 0.12 + (rnd() - 0.5) * 3; E[4] = 2 + rnd() * 2; E[5] = P[5] * 0.12 + (rnd() - 0.5) * 3;
      E[6] = 0.9 + rnd() * 0.4; E[7] = 2.4 + rnd() * 1.4; E[8] = g; E[9] = g; E[10] = g + 0.03; E[12] = k % 2 ? C_SMOKE : C_PUFF; E[13] = 0.4; E[16] = 1.6; E[19] = rnd() - 0.5; E[20] = 0.05; emit();
    }
    // sparks + shards: thrown outward, over the edge
    for (let k = 0; k < 34; k++) {
      blankE(); E[0] = bxm + (rnd() - 0.5) * 1.6; E[1] = 0.7 + rnd() * 0.9; E[2] = bzm + (rnd() - 0.5) * 1.6;
      const out = (3 + rnd() * 13) * side, fw = 0.2 + rnd() * 0.5, shard = k % 5 === 0;
      E[3] = P[4] * fw + rx * out + (rnd() - 0.5) * 6; E[4] = 3 + rnd() * 11; E[5] = P[5] * fw + rz * out + (rnd() - 0.5) * 6; E[6] = 0.45 + rnd() * 0.5; E[7] = shard ? 1.5 + rnd() * 1.1 : 1 + rnd() * 1.1;
      const nc = side < 0 ? neon.a : neon.b;
      E[8] = shard ? (night ? nc.r : 0.9) : FLAME[0]; E[9] = shard ? (night ? nc.g : 0.88) : FLAME[1]; E[10] = shard ? (night ? nc.b : 0.82) : FLAME[2];
      E[11] = shard ? (night ? 1.2 : 0) : 1.5; E[12] = shard ? C_SHARDS : C_STREAK; E[13] = shard && !night ? 0.9 : 0; E[14] = shard ? 0 : 1; E[15] = shard ? 0 : 1; E[17] = 22; E[18] = 0.18; E[19] = shard ? (rnd() - 0.5) * 14 : 0; emit();
    }
  }
  return fx;
}
