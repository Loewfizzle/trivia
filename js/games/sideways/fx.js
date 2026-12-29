// SIDEWAYS — THE FIRE (docs/sideways.md "THE FIRE" · "THE MOMENTS" · "THE EVENTS"): every visual effect of a run + the ONE EVENT BUS the
// sounds hang on. A VIEW's file: the engine, the replay and the hash never read it. …
import { ranged } from './ranges.js';
import { MASK } from './course.js';
import { FP, A16, START_AT, PER_M } from './tuning.js';
import { bigStreak } from './sounds.js';

/** the atlas's cells, in the build's order (scripts/build-sideways-assets.py FX — tests/sideways-fx.test.mjs holds the two together) */
export const CELLS = Object.freeze(['muzzle_02', 'muzzle_04', 'flame_01', 'fire_01', 'smoke_07', 'smoke_04', 'circle_05', 'star_07', 'trace_07', 'circle_02', 'scorch_01', 'dirt_01']);
export const FX_FILE = 'fx.webp', FX_COLS = 4, FX_ROWS = 3;
const C_SMOKE = 4, C_PUFF = 5, C_DOT = 6, C_GLINT = 7, C_STREAK = 8, C_RING = 9, C_BURST = 10;   // (U5: the flames, the crash and the shards are drawn, not pictures: 0 – 3 + 11 have no job)
/** the pool: sprites · ribbon pieces a wheel */
export const POOL = 512, SKID = 128;
/** THE EVENTS (3B's sounds — docs/sideways.md "THE EVENTS") */
export const EVENTS = Object.freeze(['popups', 'slide', 'pop', 'scrape', 'perfect', 'gear', 'best', 'crash', 'fall', 'splash', 'near', 'hit', 'streak', 'jump', 'land', 'chase', 'escape', 'wreck', 'gem', 'brake']);
export const STREAK_HOW = Object.freeze({ up: 1, down: 2, snuff: 3 });
/** THE JETS (U5; U6: real fire): two flames, one a pipe, ONE mesh. By level (0 = no streak, wears HOT's): `col` core · body · outer · `len` metres,
 *  `grow` [streak, metres] at NUCLEAR (length only) · `wid` half width · `full` how thick it burns in that width · `hot` never shorter · length ×
 *  (rev[0] + rev[1] × the engine) · A BURST: at once, held `hold` s, back over `back` s: `big` a PERFECT, a clean jump, GEAR UP, a near miss at NUCLEAR · `small` / `long` a release, `long` a near miss under NUCLEAR · `cap` all in all ·
 *  `stutter` s a lost streak's · `root` how far under the bumper it starts */
export const JETS = Object.freeze({
  col: Object.freeze([null, Object.freeze([0xfff3d0, 0xffa62b, 0xf0522a]), Object.freeze([0xffffff, 0xffd63a, 0xff7a1f]), Object.freeze([0xf4f7ff, 0x4aa8ff, 0x9a35ff])]),
  len: Object.freeze([0, 2.2, 3.7, 5.5]), grow: Object.freeze([Object.freeze([20, 6.9]), Object.freeze([30, 8.25])]), wid: Object.freeze([0, 0.42, 0.5, 0.6]),
  full: Object.freeze([0, 0, 0.16, 0.06]),
  hot: 2, rev: Object.freeze([0.6, 0.4]), big: 5.5, small: 2, long: 2.75, hold: 0.24, back: 0.16, cap: 13.75, stutter: 0.3, root: 0.42,
});
/** THE FIRE's NOISE (U6) repeats every `cells`; `rate` = how many cells a second its three layers run back (whole numbers; the finer octaves are × 2 + × 4 of the same grid).
 *  jetFlow: the clock (s) → each layer's place, always under `cells`: where it wraps it has run exactly one whole grid, so nothing jumps — and it never grows, so nothing gets coarse */
export const JET_FLOW = Object.freeze({ cells: 64, rate: Object.freeze([7, 10, 15]) });
export const jetFlow = (now, i) => now * JET_FLOW.rate[i] % JET_FLOW.cells;
/** how long the flame of a level burns (m) at this streak + these revs, without a burst */
export function jetLength(lvl, streak, rev) {
  if (lvl <= 0) return 0;
  const L = lvl < 3 ? JETS.len[lvl] : streak >= JETS.grow[1][0] ? JETS.grow[1][1] : streak >= JETS.grow[0][0] ? JETS.grow[0][1] : JETS.len[3], l = L * (JETS.rev[0] + JETS.rev[1] * rev);
  return l < JETS.hot ? JETS.hot : l;
}
/** THE BURST's record B = [since (s), its metres] → the metres it adds now; … one more: the bigger one wins, an equal one starts the clock again, never added up */
export function burstNow(B, now) { const u = now - B[0]; return u < 0 || u >= JETS.hold + JETS.back ? 0 : u <= JETS.hold ? B[1] : B[1] * (1 - (u - JETS.hold) / JETS.back); }
export function burstOn(B, m, now) { if (m < burstNow(B, now)) return false; B[0] = now; B[1] = m; return true; }
/** THE IGNITION: the dim's envelope (s in · held · out) · both ribbons laid for `lay` s · THE RING: its quad (m) from … to in `s` s = 40 → 220 pt at 390 */
export const IGNITE = Object.freeze({ dimIn: 0.1, dimHold: 0.3, dimOut: 0.3, lay: 1, ring: Object.freeze([3.98, 17.82]), s: 0.4 });
/** U7 — THE SUN's glide: S = [the road corners as the sky has them · how fast they move · where to · the frame's seconds] — critically damped: smooth off the mark, there in
 *  about 1.3 s, the same at any frame rate. The numbers stay in S (no decimal in or out: no garbage) */
export function sunStep(S) {
  const w = 4.5, d = S[0] - S[2], k = (S[1] + w * d) * S[3], e = Math.exp(-w * S[3]);
  S[0] = S[2] + (d + k) * e; S[1] = (S[1] - w * k) * e;
}
/** … the road corners of the first `n` stages of a table (tuning.js#STAGES; past its end = its last row): what a run that starts further up would have behind it */
export const cornersOf = (stages, n) => { let c = 0; for (let i = 0; i < n; i++) c += stages[Math.min(i, stages.length - 1)][0]; return c; };
export const dimAt = u => (u < 0 || u >= IGNITE.dimIn + IGNITE.dimHold + IGNITE.dimOut ? 0 : u < IGNITE.dimIn ? u / IGNITE.dimIn : u <= IGNITE.dimIn + IGNITE.dimHold ? 1 : 1 - (u - IGNITE.dimIn - IGNITE.dimHold) / IGNITE.dimOut);
/** THE CRASH's STAR (U5): its quad (m: ≈ 100 pt), its life (s) · the pieces, how far out they start (outside the white core) · the puffs outlive it */
export const STAR = Object.freeze({ size: 8.8, life: 0.34, pieces: 6, out: 2, puffs: 4, after: 0.3 });

// THE PURE HALVES (whole numbers + plain maths — the unit tests read them)
/** a pop's size: a small pop · a pop · a big pop · THE BIG BANG (the biggest flame) */
export const POP = Object.freeze({ small: 0, pop: 1, big: 2, bang: 3 });
/** a burst's class: a small corner · a real drift · a long drift · THE BIG BURST (a PERFECT) · a GEAR UP (the bang first) */
export const BURST = Object.freeze({ small: 0, drift: 1, long: 2, perfect: 3, gear: 4 });
/** a release is a backfire when the slide was real: the nose at least SLIDE_MIN off the moving direction (radians) for a hold of at
 *  least HOLD_MIN ticks; a hold of LONG ticks and more is a long drift, under MID ticks a small corner */
export const BACKFIRE = Object.freeze({ slide: 0.14, hold: 8, mid: 26, long: 54 });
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
    // (U4 — a PERFECT: THE BIG BANG first, on the blast's own tick, its crackle after)
    const pf = cls >= BURST.perfect ? 1 : 0, k = 3 + pf + (h >>> 16) % 2;
    let t = 0;
    for (let i = 0; i < k; i++) { out[1 + i * 2] = t; out[2 + i * 2] = pf && i === 0 ? POP.bang : i % 2 ? POP.small : POP.pop; t += g + ((h >>> (i * 3 + 20)) & 15); }
    n = k;
    if (!pf && d < 50) { out[1 + n * 2] = t + 70; out[2 + n * 2] = POP.bang; n++; }
  }
  out[0] = n;
  return n;
}
/** a release → its burst's class (BURST) — or −1: no backfire (a tap, a correction: the slide was never real) */
export function burstOf(holdTicks, peakSlip) {
  if (holdTicks < BACKFIRE.hold || peakSlip < BACKFIRE.slide) return -1;
  return holdTicks >= BACKFIRE.long ? BURST.long : holdTicks >= BACKFIRE.mid ? BURST.drift : BURST.small;
}
export const BF = Object.freeze({ big: Object.freeze([12, 15, 18]) });
/** is the GEAR UP into road stage `rs` (0-based — the shown stage is rs + 1) a BIG GEAR? */
export const bigGear = rs => BF.big.includes(rs + 1);
/** THE DRIFT RIBBONS (U3): one a rear wheel, only in a real slide. `end` the slip (radians) one ends under · `full` the slip it is widest at ·
 *  `half` that half width (m: 0.54 m in all = 7 pt on a 390 pt screen, 13 pt a metre: a hair under the road edge's tube, 0.55) · `ease` how fast its width follows the slide (1 / s, twice over: a tapped slide's saw never shows) ·
 *  `life` s · `flash` s (a PERFECT: both white) · `ink` the day's cover · `heat` the streak's colour by its level · `core` the pale middle's share of it (at NUCLEAR `nuke`, a quarter of its width: the violet body stands apart from the blue jets) */
export const RIBBON = Object.freeze({ end: 0.087, full: 0.2, half: 0.27, ease: 10, life: 0.9, flash: 0.15, ink: 0.9, core: Object.freeze([0.29, 0.25]), heat: Object.freeze([0x1e1430, 0xff8a1f, 0xffc928, 0x8f3bff]), nuke: 0x6fc4ff });
/** THE SMOKE: a few comic puffs — `most` alive, `life` s; two flat tones by [night, day]: its light, its shade. U5: never in a slide (the ribbons are the slide): a landing, a lost streak, the crash */
export const PUFF = Object.freeze({ most: 6, life: 0.5, light: Object.freeze([0x8e7bb8, 0xfff1dc]), shade: Object.freeze([0x4a3d73, 0xb9a3d6]) });
/** … a ribbon's start + its end: over BACKFIRE.slide for BACKFIRE.hold ticks one starts, under `end` it ends; the other way is ANOTHER ribbon; none
 *  while `ok` is false (in the air, no run). S = [the side laid now (0 none), the side waiting, since which tick] → the side laid */
export function ribbonStep(S, slip, tick, ok) {
  const a = slip < 0 ? -slip : slip, side = slip < 0 ? -1 : 1;
  if (!ok || a < RIBBON.end || side !== S[0]) S[0] = 0;
  if (!ok || a < BACKFIRE.slide) S[1] = 0;
  else if (side !== S[1]) { S[1] = side; S[2] = tick; }
  else if (tick - S[2] >= BACKFIRE.hold) S[0] = side;
  return S[0];
}
/** THE ENGINE's REVS (U5): one number, 0 (bottom) … 1 (top), for the sound's pitch and the jets' length — never the rules, never the replay. A slide
 *  (over `slip` rad under the thumb; the other side = a new one) drops to `drop` for `wait` s, then climbs to `top` over `climb` s; the release = a
 *  breath at `breath` for `wait` s, then the pull from `from` to 1 over `pull` s. `tau` = how fast each is followed (s): never a jump */
export const REV = Object.freeze({ slip: 6 * Math.PI / 180, end: 3 * Math.PI / 180, drop: 0.35, top: 0.85, climb: 0.55, breath: 0.3, wait: 0.12, from: 0.55, pull: 1.1, tauDrop: 0.05, tauClimb: 0.12, tauPull: 0.22, tauOut: 0.012 });
/** its record: [0] the answer · [1] before the last smoothing · [2] in a slide · [3] since (s) · [4] the slide's side · [5] the clock · [6] the last frame's slip */
export const revNew = () => revReset(new Float64Array(7), 0);
export function revReset(S, t) { S.fill(0); S[0] = S[1] = REV.from; S[3] = S[5] = t; return S; }
export function revStep(S, held, slip, t) {
  const a = slip < 0 ? -slip : slip, side = slip < 0 ? -1 : 1, dt = t > S[5] ? t - S[5] : 0;
  // (a press while the LAST slide still swings out is a new one only once its angle grows again)
  if (held && a > REV.slip && (side !== S[4] || (S[2] === 0 && a > S[6] + 1e-4))) { S[2] = 1; S[3] = t; S[4] = side; }
  else if (S[2] === 1 && !held) { S[2] = 0; S[3] = t; }
  else if (S[2] === 1 && a < REV.end) { S[2] = 0; S[3] = t - REV.wait; S[4] = 0; }   // (straight again under the thumb: no breath, it pulls)
  const u = t - S[3], early = u < REV.wait, up = (u - REV.wait) / REV.climb;
  const goal = S[2] === 1 ? (early ? REV.drop : REV.drop + (REV.top - REV.drop) * (up < 1 ? up : 1)) : S[4] !== 0 && early ? REV.breath : REV.from + (1 - REV.from) * (u < REV.pull ? u / REV.pull : 1);
  S[1] += (goal - S[1]) * (1 - Math.exp(-dt / (early && S[4] !== 0 ? REV.tauDrop : S[2] === 1 ? REV.tauClimb : REV.tauPull)));
  S[0] += (S[1] - S[0]) * (1 - Math.exp(-dt / REV.tauOut));
  S[5] = t; S[6] = a;
  return S[0];
}
/** ONE RULE for a release's sound + its flame (U5): after a real slide of `ticks` and more = 2 (pop-big), always · after a shorter one = 1 (pop-small),
 *  only if no pop and no blast was heard for `gap` s · else 0: nothing is heard, nothing shoots out */
export const RELEASE = Object.freeze({ ticks: 36, gap: 1.5 });
export const releasePop = (holdTicks, since) => (holdTicks >= RELEASE.ticks ? 2 : since >= RELEASE.gap ? 1 : 0);
/** how far the car's outermost corner reaches sideways from its centre (metres): `a` = the nose's angle off the road (radians) */
export function reachOf(a, halfW, halfL) { const c = Math.cos(a), s = Math.sin(a); return halfW * (c < 0 ? -c : c) + halfL * (s < 0 ? -s : s); }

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
  dim: 15,        // U5 — NUCLEAR's ignition: the world behind the road goes dark, 0 … 1 (1 = × 0.55; the view's)
  cop: 16,        // … written by THE VIEW: the chaser's middle behind the car's, metres (0 = none) — the jets end there
  jet: 17,        // … how long the jets are drawn this frame, metres (0 = not lit)
  lean: 18,       // U6 — written by THE VIEW before fx.update: the body's roll, rad (+ = its right side up): the pipes go with it
  headDay: 19,    // U7 — written by THE VIEW: the headlights a DAY in bad weather asks for, 0 (a clear sky) … 1
  n: 20,
});

// THE SHADERS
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
export const DAY_FX = Object.freeze({ ringCover: 0.25 });
export const SPRITE_F = `uniform sampler2D tFx; uniform float uNight; uniform vec3 uShade;
varying vec2 vUv; varying vec4 vCol; varying vec3 vK; varying vec3 vQ;
float puff(vec2 q, float r) { return min(min(length(q) - 0.3 * r, length(q - vec2(0.22, 0.07) * r) - 0.21 * r), min(length(q - vec2(-0.2, 0.1) * r) - 0.23 * r, length(q - vec2(-0.03, -0.2) * r) - 0.22 * r)); }
void main() {
  if (vK.z > 4.5) {   // (U5 — ONE FLAT RING on the road, in metres: a 3 pt line, a 2 pt rim outside it (vK.y); hard edges; U6: it thins only from 0.88 of its life and stops at 1.5 pt)
    float d = length(vQ.xy) * mix(${IGNITE.ring[0].toFixed(2)}, ${IGNITE.ring[1].toFixed(2)}, vK.x) - (mix(${IGNITE.ring[0].toFixed(2)}, ${IGNITE.ring[1].toFixed(2)}, vK.x) * 0.5 - 0.45), px = fwidth(d), z = 1.0 - 0.5 * smoothstep(0.88, 1.0, vK.x);
    float a = clamp((0.115 * z - abs(d)) / px + 0.5, 0.0, 1.0), b = clamp((0.077 * z - abs(d - 0.192 * z)) / px + 0.5, 0.0, 1.0) * step(0.5, vK.y);
    if (max(a, b) <= 0.0) discard;
    gl_FragColor = vec4(mix(vec3(0.323, 0.036, 1.0), vCol.rgb, a), max(a, b));
    #include <colorspace_fragment>
    gl_FragColor.rgb *= gl_FragColor.a; return;
  }
  if (vK.z > 3.5) {   // (U5 — a chunky piece in the car's paint: two flat tones, a dark edge)
    float z = 1.0 - smoothstep(0.7, 1.0, vK.x), g = max(abs(vQ.x + vQ.y * 0.25) / 0.4, abs(vQ.y - vQ.x * 0.15) / 0.29) / max(z, 0.01), px = fwidth(g), a = clamp((1.0 - g) / px + 0.5, 0.0, 1.0);
    if (a <= 0.0) discard;
    gl_FragColor = vec4(mix(vec3(0.023, 0.005, 0.013), mix(vCol.rgb * 0.45, vCol.rgb, step(0.0, vQ.y)), clamp((0.74 - g) / px + 0.5, 0.0, 1.0)), a);
    #include <colorspace_fragment>
    gl_FragColor.rgb *= a; return;
  }
  if (vK.z > 2.5) {   // (U5 — THE CRASH's STAR: eleven spikes — their number MOD 11, or one is cut at the seam — flat steps white, gold, orange, a dark edge)
    float k = vK.x, an = (atan(vQ.y, vQ.x) / 6.2832 + vK.y) * 11.0, r = length(vQ.xy), s = abs(fract(an) * 2.0 - 1.0), id = mod(floor(an + 0.5), 11.0), v = 0.82 + 0.18 * sin(id * 2.4 + vK.y * 9.0);
    float R = 0.49 * smoothstep(-0.08, 0.12, k) * (1.0 - smoothstep(0.6, 1.0, k)) * mix(0.52, 1.0, s * s * 0.7 + s * 0.3) * v, px = fwidth(r), a = clamp((R - r) / px + 0.5, 0.0, 1.0);
    if (a <= 0.0) discard;
    float m = r / max(R, 0.001), pm = px / max(R, 0.001); vec3 c = vec3(0.023, 0.005, 0.013);
    c = mix(c, vec3(1.0, 0.102, 0.023), clamp((0.9 - m) / pm + 0.5, 0.0, 1.0)); c = mix(c, vec3(1.0, 0.584, 0.021), clamp((0.68 - m) / pm + 0.5, 0.0, 1.0)); c = mix(c, vec3(1.0, 0.98, 0.92), clamp((0.4 - m) / pm + 0.5, 0.0, 1.0));
    gl_FragColor = vec4(c, a);
    #include <colorspace_fragment>
    gl_FragColor.rgb *= a; return;
  }
  if (vK.z > 1.5) {   // (THE SMOKE's puff: flat tones, a clear edge; it shrinks away. vK.y = which way round it is)
    vec2 q = vec2(vK.y > 0.5 ? vQ.x : -vQ.x, vQ.y); float px = fwidth(q.x), r = 1.0 - smoothstep(0.55, 1.0, vK.x), a = clamp(0.5 - puff(q, r) / px, 0.0, 1.0);
    if (a <= 0.0) discard;
    gl_FragColor = vec4(mix(uShade, vCol.rgb, clamp(0.5 - puff(q + vec2(0.0, 0.13) * r, r * 0.88) / px, 0.0, 1.0)), a);
    #include <colorspace_fragment>
    gl_FragColor.rgb *= a; return;
  }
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
/** THE DRIFT RIBBONS: aT = [its birth, its width 0 … 1] · aK = the corner's side −1 | +1 (+ 4 on the right wheel). The strip is laid at ONE width;
 *  the shader cuts the ribbon out of it: as wide as the slide was deep, to a point with its age. uK = [the pale core's share, the cover, the flash] */
const STRIP = 1.2;
export const RIBBON_V = 'attribute vec2 aT; attribute float aK; uniform float uT; varying vec4 vR; void main() { float r = step(2.0, aK); vR = vec4(aK - 4.0 * r, uT - aT.x, aT.y, r); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
export const RIBBON_F = `uniform vec3 uA; uniform vec3 uB; uniform vec3 uCore; uniform vec3 uK; varying vec4 vR;
void main() {
  float k = vR.y / ${RIBBON.life.toFixed(2)}, s = abs(vR.x) * ${STRIP.toFixed(1)}, w = vR.z * (1.0 - k * k), px = fwidth(s);
  float a = clamp((w - s) / px + 0.5, 0.0, 1.0) * min(1.0, w / px);
  if (k >= 1.0 || a <= 0.0) discard;
  vec3 c = mix(vR.w < 0.5 ? uA : uB, uCore, step(0.01, uK.x) * clamp((w * uK.x - s) / px + 0.5, 0.0, 1.0));
  gl_FragColor = vec4(mix(c, vec3(1.0), uK.z), a * mix(uK.y, 1.0, uK.z));
  #include <colorspace_fragment>
  gl_FragColor.rgb *= gl_FragColor.a;
}`;

/** THE JETS (U5): aS = [side −1 | +1, along 0 … 1, which pipe −1 | +1]. uJ = [length, half width (m), how thick it burns, –]; the root points straight back from the car,
 *  the tip bends to where the car came from. Their own light lies on the road beside them (by day faint), in the same draw (added: alpha 0) */
export const JET_V = `attribute vec3 aS; uniform vec3 uP0; uniform vec3 uP1; uniform vec2 uBack; uniform vec2 uGo; uniform vec4 uJ; varying vec4 vJ;
void main() {
  float t = aS.y, w = uJ.y + 0.75; vec3 o = aS.z < 0.0 ? uP0 : uP1; vec2 g = normalize(uBack * (1.0 - 1.1 * t) + uGo * 1.1 * t + uBack * 0.001);
  vec2 c = o.xz + mix(uBack, uGo, 0.55 * t) * t * uJ.x + vec2(-g.y, g.x) * aS.x * w;
  vJ = vec4(aS.x * w, t * uJ.x, t, aS.z);
  gl_Position = projectionMatrix * viewMatrix * vec4(c.x, o.y, c.y, 1.0);
}`;
/** U6 — REAL FIRE: one `heat` (hot in the middle of the pipe's stream, cold at its side and its tip, eaten by a noise that runs back, more the further out: the tips tear off)
 *  → outer, body, white core. `rnd4`: a cell's four corners, whole numbers all the way (under 2^24: the same on every phone), the grid repeating every 64 cells. uF = jetFlow's three */
export const JET_F = `uniform vec4 uJ; uniform vec3 uF; uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform float uNight; varying vec4 vJ;
vec4 rnd4(vec2 i) { vec4 x = mod(vec4(i.x, i.x + 1.0, i.x, i.x + 1.0), 64.0), q = mod(vec4(i.yy, i.yy + 1.0), 64.0); q = mod((34.0 * q + 1.0) * q, 289.0) + x; return mod((34.0 * q + 1.0) * q, 289.0) / 289.0; }
float ns(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3.0 - 2.0 * f); vec4 r = rnd4(i); return mix(mix(r.x, r.y, f.x), mix(r.z, r.w, f.x), f.y); }
void main() {
  float s = vJ.x, y = vJ.y, t = vJ.z, id = vJ.w * 9.0 + 20.0, W = uJ.y, a0 = abs(s), heat = 0.0;
  if (a0 < W * 1.9) {
    s += (ns(vec2(id, y * 0.9 - uF.x)) - 0.5) * 1.3 * W * smoothstep(0.05, 0.9, t);
    float d = 1.0 - abs(s) / (W * mix(0.86, 1.25, smoothstep(0.0, 0.22, t)) * (1.0 - 0.4 * t));
    vec2 p = vec2(s * 2.6 + id, y * 1.25 - uF.y), q = vec2(s * 5.5 - id, y * 2.4 - uF.z);
    float n = ns(p) * 0.62 + ns(p * 2.0 + 7.0) * 0.38, f = ns(q) * 0.65 + ns(q * 2.0 + 3.0) * 0.35;
    heat = min(d * 1.25, 1.0) * (1.1 + uJ.z - 0.55 * t) + (n - 0.5) * (0.5 + 1.6 * t) + (f - 0.5) * (0.24 + 0.95 * t) - 0.24 * t * t;
    heat *= 1.0 - smoothstep(0.65, 1.0, t);
  }
  float a = smoothstep(0.03, 0.34, heat);
  float gl = mix(0.2, 0.6, uNight) * exp(-pow(max(a0 - W * 0.6, 0.0) / 0.4, 2.0)) * smoothstep(0.0, 0.08, t) * (1.0 - t * t) * (1.0 - smoothstep(0.7, 1.0, t)) * (1.0 - smoothstep(W + 0.45, W + 0.74, a0));
  if (a <= 0.004 && gl < 0.004) discard;
  vec3 c = mix(uC2 * vec3(0.6, 0.42, 0.6), uC2, smoothstep(0.06, 0.32, heat));
  c = mix(c, uC1, smoothstep(0.24, 0.64, heat)); c = mix(c, uC0, smoothstep(0.66, 1.0, heat - uJ.z - 0.5 * t));
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a + mix(uC1, uC2, 0.6) * gl * (1.0 - a), a * mix(0.94, 0.75, uNight));
}`;

// THE EFFECTS (the view makes one: createFx(THREE, …))
const RAD_A = Math.PI * 2 / A16, STRIDE = 22;
/** the drawn car's record, as the view's DRAWN names it (the view hands the offsets in — one list, the view's) */
export function createFx(THREE, { scene, ride, timeU, nightU, up, neon, D: DR, jump = null, calm = false, reduced = false, enabled = true, parts = true, skid = true }) {
  const ON = enabled !== false;
  const PARTS = parts !== false, SKIDS = skid !== false;
  // ---- THE SPRITES: one interleaved instance buffer (a frame that emits uploads it once)
  const data = new Float32Array(POOL * STRIDE);
  for (let i = 0; i < POOL; i++) { data[i * STRIDE + 6] = -1e6; data[i * STRIDE + 7] = 1; }
  const ib = new THREE.InstancedInterleavedBuffer(data, STRIDE).setUsage(THREE.DynamicDrawUsage);
  //  frame that emitted one: every frame of a slide)
  const IBR = ranged(ib, 4);
  const geo = new THREE.InstancedBufferGeometry();
  { const q = new THREE.PlaneGeometry(1, 1); geo.index = q.index; geo.setAttribute('position', q.attributes.position); }
  geo.setAttribute('aO', new THREE.InterleavedBufferAttribute(ib, 3, 0)); geo.setAttribute('aV', new THREE.InterleavedBufferAttribute(ib, 3, 3));
  geo.setAttribute('aT', new THREE.InterleavedBufferAttribute(ib, 4, 6)); geo.setAttribute('aC', new THREE.InterleavedBufferAttribute(ib, 4, 10));
  geo.setAttribute('aP', new THREE.InterleavedBufferAttribute(ib, 4, 14)); geo.setAttribute('aQ', new THREE.InterleavedBufferAttribute(ib, 4, 18));
  geo.instanceCount = POOL; geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const spriteU = { tFx: { value: blank }, uT: timeU, uNight: nightU, uUp: { value: up }, uGrid: { value: new THREE.Vector2(FX_COLS, FX_ROWS) }, uShade: { value: null } };
  const PLIGHT = PUFF.light.map(c => new THREE.Color(c)), PSHADE = PUFF.shade.map(c => new THREE.Color(c)); spriteU.uShade.value = PSHADE[0];
  const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  // (a FLAT sprite — a ring on the deck, the clouds, the water — lies face DOWN as its quad is laid: both sides are drawn)
  const sprites = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: SPRITE_V, fragmentShader: SPRITE_F, uniforms: spriteU, fog: false, side: THREE.DoubleSide, ...blend }));
  sprites.frustumCulled = false; sprites.renderOrder = 5; sprites.visible = false;
  // (THE BLOOM PASS DRAWS TWINS — each has ITS OWN material)
  const spritesGlow = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: SPRITE_V, fragmentShader: SPRITE_GLOW_F, uniforms: spriteU, fog: false, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  spritesGlow.visible = false;
  // ---- THE DRIFT RIBBONS: SKID pieces a wheel, the two wheels' side by side
  const RQ = SKID * 2, rP = new Float32Array(RQ * 12), rT = new Float32Array(RQ * 8).fill(-100), rK = new Float32Array(RQ * 4);
  for (let i = 0; i < RQ * 4; i++) rK[i] = (i & 1 ? 1 : -1) + (i & 4);
  const ribG = new THREE.BufferGeometry();
  ribG.setAttribute('position', new THREE.BufferAttribute(rP, 3).setUsage(THREE.DynamicDrawUsage));
  ribG.setAttribute('aT', new THREE.BufferAttribute(rT, 2).setUsage(THREE.DynamicDrawUsage)); ribG.setAttribute('aK', new THREE.BufferAttribute(rK, 1));
  const RPR = ranged(ribG.attributes.position, 6), RTR = ranged(ribG.attributes.aT, 6);
  { const idx = new Uint16Array(RQ * 6); for (let q = 0; q < RQ; q++) { const a = q * 4, o = q * 6; idx[o] = a; idx[o + 1] = a + 2; idx[o + 2] = a + 1; idx[o + 3] = a + 1; idx[o + 4] = a + 2; idx[o + 5] = a + 3; } ribG.setIndex(new THREE.BufferAttribute(idx, 1)); }
  const N = new Float64Array(FXN.n), HEAT = RIBBON.heat.map(c => new THREE.Color(c)), CORE = [new THREE.Color(0xfff6e8), new THREE.Color(RIBBON.nuke)];
  const ribU = { uT: timeU, uA: { value: neon.a }, uB: { value: neon.b }, uCore: { value: CORE[0] }, uK: { value: new THREE.Vector3() } };
  const ribbons = new THREE.Mesh(ribG, new THREE.ShaderMaterial({ vertexShader: RIBBON_V, fragmentShader: RIBBON_F, uniforms: ribU, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...blend }));
  ribbons.frustumCulled = false; ribbons.renderOrder = 2;
  // ---- THE JETS (U5): one mesh, one draw — over the ring and the sparks, under whatever stands higher (they lie low and test the depth: traffic, gems, the cop)
  const JN = 14, jetG = new THREE.BufferGeometry(), jetU = { uF: { value: new THREE.Vector3() }, uNight: nightU, uP0: { value: new THREE.Vector3() }, uP1: { value: new THREE.Vector3() }, uBack: { value: new THREE.Vector2(0, 1) }, uGo: { value: new THREE.Vector2(0, 1) }, uJ: { value: new THREE.Vector4() }, uC0: { value: null }, uC1: { value: null }, uC2: { value: null } };
  const cols = a => a.map(c => new THREE.Color(c)), JC = JETS.col.map(c => c && cols(c)), RINGC = new THREE.Color(0xeef2ff), COPC = new THREE.Color(0xdce4ff);
  {
    const aS = [], idx = [];
    for (let e = -1; e <= 1; e += 2) { const b = aS.length / 3; for (let i = 0; i <= JN; i++) aS.push(-1, i / JN, e, 1, i / JN, e); for (let i = 0; i < JN; i++) { const a = b + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    jetG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(aS.length), 3)); jetG.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(aS), 3)); jetG.setIndex(idx);
  }
  const jets = new THREE.Mesh(jetG, new THREE.ShaderMaterial({ vertexShader: JET_V, fragmentShader: JET_F, uniforms: jetU, precision: 'highp', side: THREE.DoubleSide, ...blend }));
  jets.frustumCulled = false; jets.renderOrder = 5.2; jets.visible = false;
  if (ON) { if (PARTS) { scene.add(sprites); ride(spritesGlow, sprites, false); scene.add(jets); } if (SKIDS) scene.add(ribbons); }

  // ---- the state (typed: a frame makes nothing)
  /** an emitter's numbers: [0-2] start · [3-5] throw · [6] life · [7] size · [8-10] colour · [11] gain · [12] cell · [13] cover ·
   *  [14] heat · [15] mode · [16] grow · [17] gravity · [18] aspect · [19] spin · [20] delay (s) */
  const E = new Float32Array(21);
  /** THE RIBBONS: the rule's own numbers · a wheel's last end corners [x, z, x, z] + its last place [x, z] */
  const RS = new Int32Array(3), RC = new Float64Array(12), PB = new Float64Array(PUFF.most);
  const RN = new Uint32Array([0x2545f491]);
  /** [0] the next sprite · [1] the next ribbon piece · [2] the next puff · [3] sprites born (for the tests) · [4] the pops queued ·
   *  [5] the hold's first tick · [6] was held · [7] sliding · [8] scraping (0 | ±1) · [9] perfects seen · [10] GEAR UPs seen ·
   *  [2] the smoke's next slot · [17] what this release's pop is heard as (releasePop) · [18] the streak seen · [23] the run's highest level ·
   *  [11] the run's state seen · [12] the crash's stage (0 none · 1 out · 2 falling · 3 in the clouds · 4 the splash) · [13] the best line
   *  passed · [14] the burst's count · [15] the pops fired · [16] the side the ribbons are laid on · [19] the class of the burst that is popping */
  const I = new Int32Array(29);   // (v12: [28] the wrecks seen)   // (7A: [24] the clean jumps seen · [25] the launch seen: its tick + 1 · 7B: [26] the chases seen · [27] the escapes seen)
  //   // (P4C: [20] the near misses seen · [21] the hit's burst done · P4D: [22] the streak's level seen · [23] the rhythm's pops)
  /** [0] when the last sprite dies · [1] the hold's peak slide · [4] sparks owed · [5] embers owed ·
   *  [6] the run's first frame (the clock) · [8] the best flash began · (the crash's S — where it was going, its spin, its side — is CS) ·
   *  [13-14] the ribbons' width (eased once · twice) · [15] their last piece's clock · [17] PERFECT's flash until · [22] the best line's sample ·
   *  [23] the shake asked · [24] where the pods are */
  const F = new Float64Array(30);
  /** THE JETS: [0] the burst's start · [1] its metres (burstOn) · [2] the last pop or blast that was heard · [3] both ribbons laid until · [4] the dim's start · [5] a lost streak stutters until (0 no) */
  const J = new Float64Array(6);
  function calmJets() { J.fill(-1e9); J[1] = 0; J[5] = 0; jets.visible = false; }
  calmJets();
  let WARM = false;   // (the frames drawn behind the opening: the jets stay in the picture, or their program compiles in the run)
  let PIN = false;   // (`?streak=nuclear`: the level is held from the start, the ignition comes when the stage asks for it)
  const QT = new Float64Array(8), QS = new Int8Array(8), QI = new Int8Array(8), QN = new Int8Array(8), PLAN = new Int32Array(13), POSE = new Float64Array(8), CS = new Float64Array(5);
  let C = null, car = null;
  const handlers = EVENTS.map(() => []), counts = new Uint32Array(EVENTS.length), LOG = new Float64Array(64 * 2);
  const EV = { popups: {}, slide: { on: false }, pop: { i: 0, n: 0, big: false, size: 0, cls: 0, hold: 0, peak: 0, snd: 0 }, scrape: { on: false, side: 0 }, perfect: { n: 0, tick: 0 }, gear: { stage: 0, tick: 0, pair: 0, big: false }, best: { m: 0 }, crash: { side: 0, gap: false, cop: false }, fall: {}, splash: {}, near: { side: 0, kind: 0 }, hit: { kind: 0 }, streak: { level: 0, was: 0, how: 0, demo: false }, jump: {}, land: {}, chase: { id: -1 }, escape: { wreck: false }, wreck: { side: 0 }, gem: { n: 0 }, brake: {} };
  const PAY = EVENTS.map(n => EV[n]);
  let logN = 0;
  function fire(code) {
    const hs = handlers[code], p = PAY[code];
    counts[code]++; LOG[(logN % 64) * 2] = code; LOG[(logN % 64) * 2 + 1] = timeU.value; logN++;
    for (let i = 0; i < hs.length; i++) hs[i](p);
  }
  const EVN = {}; EVENTS.forEach((n, i) => { EVN[n] = i; });
  const E_POPUPS = EVN.popups, E_SLIDE = EVN.slide, E_POP = EVN.pop, E_SCRAPE = EVN.scrape, E_PERFECT = EVN.perfect, E_GEAR = EVN.gear, E_BEST = EVN.best, E_CRASH = EVN.crash, E_FALL = EVN.fall, E_SPLASH = EVN.splash, E_NEAR = EVN.near, E_HIT = EVN.hit, E_STREAK = EVN.streak, E_JUMP = EVN.jump, E_LAND = EVN.land, E_CHASE = EVN.chase, E_ESCAPE = EVN.escape, E_WRECK = EVN.wreck, E_GEM = EVN.gem, E_BRAKE = EVN.brake;

  const FLAME = new Float32Array(3), HOTC = new Float32Array([1, 0.62, 0.2]);
  /** FIX B — S4 (+ N4): [0] 1 = the next frame ADOPTS the drawn record's counters (PERFECTs · GEAR UPs · near misses · the streak's level · the
   *  run's state · the best line passed) WITHOUT firing — a reset that is not a new run (WATCH THE LEADER's switch, a lost context's rebuild) */
  const ADOPT = new Int32Array(1);
  // the drawn car this frame (typed: [0] x · [1] z · [2] cos h · [3] sin h · [4] its velocity x · [5] z · [6] its height)
  const P = new Float64Array(8);

  /** the dice (the look's own — never the engine's): 0 … 1 */
  function rnd() { RN[0] = Math.imul(RN[0], 1664525) + 1013904223; return (RN[0] >>> 8) / 16777216; }
  /** a ribbon that ends still wide: its last pieces narrow to a point — never a straight cut */
  function point() {
    for (let k = 0; k < 14 && k < I[1]; k++) {
      const u = (k + 1) / 14, v = k / 14, a = u * (2 - u), b = v * (2 - v);
      for (let r = 0, t = ((I[1] - 1 - k) % SKID) * 16; r < 2; r++, t += 8) { rT[t + 1] *= a; rT[t + 3] *= a; rT[t + 5] *= b; rT[t + 7] *= b; }
    }
    RTR.whole();
  }
  /** ONE COMIC PUFF at (x, y, z), drifting (vx, vz) m/s, `s` × its size (0.85 → 1.4 m: 11 … 18 pt). It lies FLAT: a car, a gem are always over it. Never more
   *  than PUFF.most at once (PB = until when each lives) */
  function puff(x, z, vx, vz, s, y = 0.12, life = PUFF.life) {
    const now = timeU.value, i = I[2] % PUFF.most, c = PLIGHT[nightU.value > 0.5 ? 0 : 1];
    if (now < PB[i]) return;
    PB[i] = now + life; I[2]++;
    blankE(); E[0] = x; E[1] = y; E[2] = z; E[3] = vx; E[5] = vz; E[6] = life; E[7] = s * (1 + rnd() * 0.2); E[8] = c.r; E[9] = c.g; E[10] = c.b; E[12] = C_PUFF; E[13] = rnd(); E[14] = 2; E[15] = 2; E[16] = 0.7; emit();
  }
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

  let PX = 0.52, PY = 0.34;   // (the exhausts: how far out · how high — U2: at the two round pipes)
  /** a pipe's mouth (`x` −1 | +1) on the body as it leans (FXN.lean) → E's start */
  function pipe(x, tz) { const r = N[FXN.lean], c = Math.cos(r), s = Math.sin(r), lx = x * PX; at(lx * c - PY * s, lx * s + PY * c + (s < 0 ? -s : s) * car.half[0], tz); }
  /** a pop's SPARKS, a few a pipe, in the flame's own colour (U5: its flame = THE JETS) */
  function pop(size) {
    const tz = car.tail[0][2] + 0.1, bx = -P[3], bz = P[2], ns = size === POP.small ? 1 : size === POP.bang ? 4 : 2, c = JC[I[22] || 1][1];
    for (let x = -1; x <= 1; x += 2) for (let k = 0; k < ns; k++) {
      blankE(); pipe(x, tz);
      const sp = 5 + rnd() * 9, sx = (rnd() - 0.5) * 6;
      E[3] = P[4] * 0.55 + bx * sp + P[2] * sx; E[4] = 1.5 + rnd() * 3.5; E[5] = P[5] * 0.55 + bz * sp + P[3] * sx; E[6] = 0.28 + rnd() * 0.25; E[7] = 0.75 + rnd() * 0.5;
      E[8] = c.r; E[9] = c.g; E[10] = c.b; E[11] = 1.4; E[12] = C_STREAK; E[14] = 1; E[15] = 1; E[17] = 13; E[18] = 0.2; emit();
    }
    if (size === POP.bang) F[23] = Math.max(F[23], 0.2); else if (size === POP.big) F[23] = Math.max(F[23], 0.09);
  }
  /** THE JETS SHOOT OUT by `m` metres (reduced motion: they burn steady) */
  function shoot(m) { if (!reduced) burstOn(J, m, timeU.value); }
  /** the flame's place, length + colours for this one picture (`lvl` 1 … 3) */
  function setJets(lvl, len) {
    const tz = car.tail[0][2] - JETS.root, now = reduced ? 0 : timeU.value, v = Math.sqrt(P[4] * P[4] + P[5] * P[5]);
    pipe(-1, tz); jetU.uP0.value.set(E[0], E[1], E[2]); pipe(1, tz); jetU.uP1.value.set(E[0], E[1], E[2]);
    jetU.uBack.value.set(-P[3], P[2]); if (v > 1) jetU.uGo.value.set(-P[4] / v, -P[5] / v); else jetU.uGo.value.copy(jetU.uBack.value);   // (a car at rest: straight back)
    jetU.uJ.value.set(len + JETS.root, JETS.wid[lvl], JETS.full[lvl], 0); jetU.uF.value.set(jetFlow(now, 0), jetFlow(now, 1), jetFlow(now, 2));
    jetU.uC0.value = JC[lvl][0]; jetU.uC1.value = JC[lvl][1]; jetU.uC2.value = JC[lvl][2];
  }
  /** ONE FRAME of THE JETS: the level's flame × the engine + the burst · a lost streak stutters orange, then the puff · a cop on your tail: they end at his middle */
  function jetsFrame(d, now, run) {
    let lvl = I[22], len = jetLength(lvl, d[DR.sk], reduced ? 1 : d[DR.rev]);
    if (J[5] > 0 && lvl === 0) {
      const u = 1 - (J[5] - now) / JETS.stutter;
      if (u >= 1) { J[5] = 0; if (run === 1) coolPuff(); } else if (u * 3 % 1 < 0.62) len = JETS.len[1] * (1 - 0.45 * u);
    } else J[5] = 0;
    len = Math.min(JETS.cap, len + burstNow(J, now));
    if (N[FXN.cop] > 0) len = Math.min(len, N[FXN.cop] - car.tail[0][2]);
    if (WARM) { jets.visible = true; return; }
    jets.visible = run === 1 && len > 0.25; N[FXN.jet] = jets.visible ? len : run === 1 && J[5] > 0 ? 0.01 : 0;   // (between two licks of the stutter the tail light on the road stays out)
    if (jets.visible) setJets(lvl || 1, len);
  }
  /** a burst is queued: its pops fall due on the picture's clock. A NEW BURST REPLACES what was still queued of the last one (a new
   *  release, a PERFECT, a GEAR UP: the old crackle is over) — bursts never run into each other, a pop's `i` / `n` are its own burst's.
   *  THE BIG BURST is never cut short by a mere release: while a PERFECT's or a GEAR UP's pops are still due, a release's own are not taken */
  function burst(cls, tick) {
    if (I[4] > 0 && I[19] >= BURST.perfect && cls < BURST.perfect) return false;
    const n = popPlan(C ? C.sd : 1, tick, cls, PLAN), t0 = timeU.value;
    I[4] = 0; I[19] = cls;
    for (let i = 0; i < n && I[4] < 8; i++) { QT[I[4]] = t0 + PLAN[1 + i * 2] / 1000; QS[I[4]] = PLAN[2 + i * 2]; QI[I[4]] = i; QN[I[4]] = n; I[4]++; }
    I[14] = n;
    return true;
  }
  /** a ring flat on a level (the deck, the clouds, the water): it widens */
  function ring(x, y, z, r0, r1, life, col, gain, delay) {
    blankE(); E[0] = x; E[1] = y; E[2] = z; E[6] = life; E[7] = r0 * 2; E[8] = col.r; E[9] = col.g; E[10] = col.b; E[11] = gain; E[12] = C_RING; E[15] = 2; E[16] = r1 / r0 - 1; E[20] = delay;
    if (nightU.value < 0.5) E[13] = DAY_FX.ringCover;
    emit();
  }
  const WHITE = { r: 1, g: 1, b: 1 }, GOLD = { r: 1, g: 0.78, b: 0.25 }, SEA_CREAM = { r: 1, g: 0.86, b: 0.72 }, TMP = { r: 0, g: 0, b: 0 };

  const fx = {
    sprites, ribbons, jets, N, enabled: ON,
    /** THE EVENT BUS: fx.on('pop', p => …) → its off(). The payload is ONE object a name, REUSED — copy what you keep */
    on(name, fn) { const c = EVN[name]; if (c == null || typeof fn !== 'function') return () => {}; handlers[c].push(fn); return () => { const i = handlers[c].indexOf(fn); if (i >= 0) handlers[c].splice(i, 1); }; },
    /** the atlas is in (uploaded by the view, behind the opening) */
    atlas(tex) { spriteU.tFx.value = tex; },
    setCar(c) { car = c; PX = c.pipes ? c.pipes[1][0] : 0.52; PY = c.pipes ? c.pipes[1][1] : 0.34; },
    /** a new run: its road; nothing of the last run is left in the air */
    reset(course, adopt = false) {
      C = course; ADOPT[0] = adopt ? 1 : 0;
      for (let i = 0; i < POOL; i++) data[i * STRIDE + 6] = -1e6;
      IBR.whole(); rT.fill(-100); RTR.whole();
      I.fill(0); F.fill(0); N.fill(0); calmJets(); PB.fill(-1e9); RS.fill(0); N[FXN.shown] = 1; F[22] = -1; F[6] = -1;
      sprites.visible = false; spritesGlow.visible = false;
    },
    adopt() { ADOPT[0] = 1; },
    /** `?streak=nuclear` (the test page): the held level lights nothing by itself · NUCLEAR's whole ignition, now */
    pinned(on) { PIN = !!on; },
    ignite() { if (I[11] !== 1) return; EV.streak.level = 3; EV.streak.was = 2; EV.streak.how = STREAK_HOW.up; EV.streak.demo = true; if (ON && car) reach(3); fire(E_STREAK); EV.streak.demo = false; },
    rebar(x, y, z) {
      if (!ON) return;
      for (let k = 0; k < 3; k++) {
        blankE(); E[0] = x; E[1] = y; E[2] = z; E[3] = (rnd() - 0.5) * 2.2; E[4] = 0.5 + rnd() * 2.2; E[5] = (rnd() - 0.5) * 2.2; E[6] = 0.45 + rnd() * 0.5; E[7] = 0.5 + rnd() * 0.5;
        E[8] = 1; E[9] = 0.7 + rnd() * 0.2; E[10] = 0.3; E[11] = 1.6; E[12] = C_STREAK; E[14] = 1; E[15] = 1; E[17] = 9; E[18] = 0.12; emit();
      }
    },
    wreck(x, z, vx, vz, side) {
      EV.wreck.side = side;
      if (ON) star(x, z, vx * 0.85, vz * 0.85, COPC);
      fire(E_WRECK);
    },
    gem(x, y, z) {
      if (ON) gemBurst(x, y, z);
      EV.gem.n++; fire(E_GEM);
    },
    brake() { fire(E_BRAKE); },
    /** YOUR BEST: the sample the gold line lies on (−1 = none) */
    best(k) { F[22] = k; },
    update(d, roadH, pair) {
      spriteU.uShade.value = PSHADE[nightU.value > 0.5 ? 0 : 1];
      const now = d[DR.t], dt = d[DR.dt], run = d[DR.run], night = nightU.value > 0.5;
      const ch = Math.cos(d[DR.h]), sh = Math.sin(d[DR.h]), spd = d[DR.spd], slip = d[DR.h] - d[DR.v], tick = d[DR.tick];
      N[FXN.kick] = 0; F[23] = 0;
      //  PERFECT burst, no pop-ups, no stale near miss)
      if (ADOPT[0]) {
        ADOPT[0] = 0; I[16] = 0; RS.fill(0);
        I[9] = d[DR.pf]; I[10] = d[DR.gears]; I[20] = d[DR.nm]; I[11] = run; I[6] = d[DR.held] > 0.5 && run === 1 ? 1 : 0;
        I[22] = run === 1 ? d[DR.skl] | 0 : 0; I[18] = d[DR.sk] | 0; I[23] = I[22]; calmJets();   // (U5: never a stuck flame)
        if (F[22] > 0 && d[DR.idx] >= F[22]) I[13] = 1;
        I[24] = d[DR.jn] | 0; I[25] = (d[DR.jt] | 0) + 1;
        I[26] = d[DR.chn] | 0; I[27] = d[DR.ces] | 0; I[28] = d[DR.cwn] | 0;   // (7B — its chases so far: never a false whoop)
      }
      // ---- THE CRASH's pose (the engine has stopped: the car is the picture's)
      if (run === 2) {
        if (I[12] === 0) {
          const gap = d[DR.why] === 2, sv = Math.sin(d[DR.v]), cv = Math.cos(d[DR.v]), side = gap ? (d[DR.lat] < 0 ? -1 : 1) : d[DR.side] < 0 ? -1 : 1;
          CS[2] = gap ? slip * 1.5 + side * 0.25 : slip * 3 + side * 0.6; CS[3] = side; CS[4] = gap ? 1 : 0; I[12] = 1;
          P[0] = d[DR.x]; P[1] = -d[DR.y]; P[2] = ch; P[3] = sh; P[4] = sv * spd; P[5] = -cv * spd; P[6] = 0;
          throwClear(side, roadH, d[DR.idx]);
          // ONE STAR, at THE POINT OF CONTACT (U5): the car you hit · the cop on your tail · the barrier (none off the broken edge: its dust)
          const cop = d[DR.why] === 3, hitCar = d[DR.hid] >= 0;
          if (hitCar) { EV.hit.kind = d[DR.nmk] | 0; fire(E_HIT); }
          if (ON) {
            if (gap) gapDust();
            else { breakBar(side, roadH); if (hitCar) star(d[DR.hx], -d[DR.hy], 0, 0, paintOf()); else if (cop) star(P[0] - sh * 2.7, P[1] + ch * 2.7, 0, 0, paintOf()); else { corner(side, roadH); star(E[0], E[2], 0, 0, paintOf()); } }
          }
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
      if (run === 1 && jump) { const u = d[DR.ju], r = d[DR.jr]; if (u >= 0) P[6] += jump.rampH * (1 - u) + 4 * jump.h * u * (1 - u); else if (r >= 0) P[6] += jump.rampH * r; }   // (over the ramp + in the air the flames ride up with the car)
      { const sv = Math.sin(d[DR.v]), cv = Math.cos(d[DR.v]); P[4] = run === 1 ? sv * spd : 0; P[5] = run === 1 ? -cv * spd : 0; }

      // ---- THE POP-UP HEADLIGHTS: at the start of every NIGHT run they flip up + snap on (U7 — by day they rise with bad weather, as bright as the zone asks, and go down with it)
      if (run === 1 && I[11] !== 1) { F[6] = now; if (night) fire(E_POPUPS); }
      if (run === 0) { F[24] = 0; N[FXN.head] = 0; F[6] = -1; }
      else if (!night) {
        const w = N[FXN.headDay], up = w > 0.02 ? 1 : 0;
        F[24] = reduced ? up : up > F[24] ? Math.min(1, F[24] + dt * 3) : Math.max(up, F[24] - dt * 3); N[FXN.head] = w * F[24];
      }
      else {
        const t = F[6] < 0 ? 9 : now - F[6];
        if (reduced) { F[24] = 1; N[FXN.head] = 1; }
        else {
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
          const cls = burstOf(tick - I[5], F[1]);
          EV.pop.hold = tick - I[5]; EV.pop.peak = F[1];
          if (cls >= 0 && burst(cls, tick)) I[17] = releasePop(tick - I[5], now - J[2]);   // (ONE RULE: what is not heard shoots nothing)
        }
        // PERFECT: the big burst (its ring only with a level reached or an explosion: U5)
        if (d[DR.pf] > I[9]) {
          F[17] = now + RIBBON.flash;
          EV.perfect.n = d[DR.pf]; EV.perfect.tick = tick; burst(BURST.perfect, tick); shoot(JETS.big); J[2] = now;
          fire(E_PERFECT);
        }
        // GEAR UP: THE BIG BANG at once, the shockwave rippling out through the clouds below (the wave + the sky's fade are the view's)
        if (d[DR.gears] > I[10]) {
          EV.gear.stage = d[DR.gears]; EV.gear.tick = tick; EV.gear.pair = pair; EV.gear.big = bigGear(d[DR.stage]); burst(BURST.gear, tick); shoot(JETS.big); J[2] = now;
          if (ON) {
            // (U7: by day it runs over open water — one warm cream, half as strong: the pair's own colours read as a stain there)
            const nt = nightU.value > 0.5, k = nt ? 1 : 0.4;
            ring(P[0], -26, P[1] - 8, 5, 64, 1.7, nt ? neon.a : SEA_CREAM, 1.0 * k, 0); ring(P[0], -26, P[1] - 8, 5, 58, 1.7, nt ? neon.b : SEA_CREAM, 0.95 * k, 0.24); ring(P[0], -27, P[1] - 8, 4, 50, 1.6, WHITE, 0.55 * k, 0.48);
            flatRing(false, neon.a);
          }
          fire(E_GEAR);
        }
      }
      I[6] = held ? 1 : 0; I[9] = d[DR.pf]; I[10] = d[DR.gears];
      // the pops that are due
      if (I[4] > 0) {
        let keep = 0;
        for (let i = 0; i < I[4]; i++) {
          if (now >= QT[i] && run === 1) {
            if (ON) pop(QS[i]);
            const snd = QI[i] === 0 && I[19] < BURST.perfect ? I[17] : 0;   // (a release: its FIRST pop alone is heard + shoots, the later ones only throw sparks)
            if (snd) { shoot(snd === 2 ? JETS.long : JETS.small); J[2] = now; }
            EV.pop.i = QI[i]; EV.pop.n = QN[i]; EV.pop.size = QS[i]; EV.pop.big = QS[i] >= POP.big; EV.pop.cls = I[19]; EV.pop.snd = snd; I[15]++; fire(E_POP);
          } else if (run === 1) { QT[keep] = QT[i]; QS[keep] = QS[i]; QI[keep] = QI[i]; QN[keep] = QN[i]; keep++; }
        }
        I[4] = keep;
      }

      // ---- HOT STREAK: a level reached = its ring (NUCLEAR: THE IGNITION), lost = the stutter · an explosion's ring (15, 20, 30 …)
      {
        const lvl = run === 1 ? d[DR.skl] | 0 : 0, sk = run === 1 ? d[DR.sk] | 0 : 0;
        if (lvl !== I[22]) {
          const was = I[22];
          I[22] = lvl; if (lvl > I[23]) I[23] = lvl;
          if (run === 1 && !(PIN && was === 0)) {
            EV.streak.level = lvl; EV.streak.was = was; EV.streak.how = lvl > was ? STREAK_HOW.up : d[DR.skw] === 3 ? STREAK_HOW.snuff : STREAK_HOW.down;
            if (lvl > was) { if (ON && car) reach(lvl, false); } else if (ON && car) { if (lvl === 0 && !reduced) { J[5] = now + JETS.stutter; J[1] = 0; } else coolPuff(); }
            fire(E_STREAK);
          }
        }
        if (sk > I[18] && bigStreak(sk) && ON && run === 1) flatRing(true);
        I[18] = sk;
      }

      // ---- THE SLIDE: tyre smoke off the rear wheels, the drift ribbons
      const sliding = run === 1 && (slip > 0.1 || slip < -0.1);
      if (sliding !== (I[7] === 1)) { I[7] = sliding ? 1 : 0; EV.slide.on = sliding; fire(E_SLIDE); }
      if (ON && car) {
        const ground = !(d[DR.ju] >= 0), forced = run === 1 && ground && SKIDS && now < J[3];   // (THE IGNITION lays both for a second, slide or not; none in the air)
        // (as wide as the slide is deep; a ribbon grows from nothing — one frame that lays nothing gives it its first place)
        let side = ribbonStep(RS, slip, tick, SKIDS && ground && run === 1);
        if (forced) side = I[16] || 2; else if (I[16] === 2 && side) I[16] = side;
        const going = side !== 0 && side === I[16], q0 = (I[1] % SKID) * 2;
        if (I[16] && !going) point();
        const e = going ? Math.min(1, dt * (forced ? 30 : RIBBON.ease)) : 1;
        F[13] += ((!going ? 0 : forced ? 1 : Math.min(1, (Math.abs(slip) - RIBBON.end) / (RIBBON.full - RIBBON.end))) - F[13]) * e;
        const wide = F[14] + (F[13] - F[14]) * e;
        for (let r = 0; r < 2; r++) {
          const lx = car.rear[r][0], lz = car.rear[r][1], wx = P[0] + lx * ch - lz * sh, wz = P[1] + lx * sh + lz * ch;
          if (side && dt > 0) {
            // a piece a frame: it starts with the last piece's own end corners (no step between two)
            const c = r * 6, q = q0 + r, o = q * 12, t = q * 8, dx = wx - RC[c + 4], dz = wz - RC[c + 5], k = going ? RIBBON.half * STRIP / (Math.hypot(dx, dz) || 1) : 0;
            rP[o] = RC[c]; rP[o + 1] = 0.03; rP[o + 2] = RC[c + 1]; rP[o + 3] = RC[c + 2]; rP[o + 4] = 0.03; rP[o + 5] = RC[c + 3];
            rP[o + 6] = RC[c] = wx + dz * k; rP[o + 7] = 0.03; rP[o + 8] = RC[c + 1] = wz - dx * k; rP[o + 9] = RC[c + 2] = wx - dz * k; rP[o + 10] = 0.03; rP[o + 11] = RC[c + 3] = wz + dx * k;
            RC[c + 4] = wx; RC[c + 5] = wz;
            rT[t] = rT[t + 2] = F[15]; rT[t + 1] = rT[t + 3] = F[14]; rT[t + 4] = rT[t + 6] = now; rT[t + 5] = rT[t + 7] = wide;
          }
        }
        if (going && dt > 0) { RPR.add(q0 * 12, 24); RTR.add(q0 * 8, 16); I[1]++; }
        if (side) F[15] = now;
        I[16] = side; F[14] = wide;
        // (HOT and on: both in the streak's colour, day + night)
        const lvl = I[22], worn = night && lvl === 0, K = ribU.uK.value;
        ribU.uA.value = worn ? neon.a : HEAT[lvl]; ribU.uB.value = worn ? neon.b : HEAT[lvl];
        ribU.uCore.value = CORE[lvl >= 3 ? 1 : 0]; K.x = lvl >= 3 ? RIBBON.core[1] : night ? RIBBON.core[0] : 0; K.y = night || lvl > 0 ? 1 : RIBBON.ink; K.z = now < F[17] && !forced ? 1 : 0;   // (the ignition's are NUCLEAR's from their first piece, never the PERFECT's white)
        ribbons.visible = now < F[15] + RIBBON.life;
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

      if (run === 1) {
        const jt1 = (d[DR.jt] | 0) + 1;
        if (jt1 > I[25]) { I[25] = jt1; if (jt1 > 0) { if (ON) lipSparks(); fire(E_JUMP); } }
        if (d[DR.jn] > I[24]) { I[24] = d[DR.jn] | 0; if (ON) landBurst(); shoot(JETS.big); if (I[22] >= 3) J[2] = now; fire(E_LAND); }
      } else if (run === 0) { I[24] = 0; I[25] = 0; }
      if (run === 1) {
        if (d[DR.chn] > I[26]) { I[26] = d[DR.chn] | 0; EV.chase.id = d[DR.cid]; fire(E_CHASE); }
        if (d[DR.ces] > I[27]) { I[27] = d[DR.ces] | 0; EV.escape.wreck = d[DR.cwn] > I[28]; if (EV.escape.wreck) I[28] = d[DR.cwn] | 0; fire(E_ESCAPE); }
      } else if (run === 0) { I[26] = 0; I[27] = 0; I[28] = 0; }
      if (run === 1 && d[DR.nm] > I[20]) {
        I[20] = d[DR.nm];
        const sd = d[DR.nms] < 0 ? -1 : 1;
        if (ON) nearSparks(d[DR.x], -d[DR.y], ch, sh, sd, spd);
        shoot(I[22] >= 3 ? JETS.big : JETS.long); if (I[22] >= 3) J[2] = now;   // (U6: under NUCLEAR it has no bang, so half the flame)
        EV.near.side = sd; EV.near.kind = d[DR.nmk] | 0; fire(E_NEAR);
      } else if (run === 0) I[20] = 0;
      if (run === 1 && F[22] > 0 && !I[13] && d[DR.idx] >= F[22]) { I[13] = 1; F[8] = now; EV.best.m = Math.floor((F[22] - START_AT) / PER_M); fire(E_BEST); }
      N[FXN.best] = I[13] && !reduced ? Math.max(0, 1 - (now - F[8]) / 0.9) : 0;

      if (ON && car && PARTS) jetsFrame(d, now, run);
      N[FXN.dim] = run === 1 ? dimAt(now - J[4]) : 0;
      N[FXN.kick] = calm || reduced ? 0 : F[23];
      const alive = now < F[0];
      // (THE DRAW CALLS' LINE: at NUCLEAR the sprites' bloom twin rests while the jets are lit; U6: under it never, or the sparks blink with every burst; the placeholder box draws two more, there it rests under any flame)
      sprites.visible = alive; spritesGlow.visible = alive && night && (WARM || !jets.visible || (!!car.cel && I[22] < 3));
    },
    /** EVERYTHING COMPILED + WARM BEHIND THE OPENING: one sprite of every kind is born (the frame that follows draws them — the
     *  picture's program + the glow twin's), every emitter has run a few dozen times; then the air is cleared */
    prime(on) {
      if (!ON) return;
      WARM = on && PARTS && !!car;
      if (on) {
        P[0] = 0; P[1] = 0; P[2] = 1; P[3] = 0; P[4] = 0; P[5] = -20; P[6] = 0;
        if (car) for (let i = 0; i < 40; i++) { pop(i & 3); popPlan(i, i * 7, i % 5, PLAN); crashPose(i / 40, CS, POSE); }
        if (car) { for (let i = 0; i < 12; i++) { coolPuff(); reach(1 + (i % 3), false); star(0, 0, 0, 0, paintOf()); setJets(1 + (i % 3), 5); } jets.visible = PARTS; }   // (THE JETS' program + the ring's, the star's, the pieces' branches)
        blankE(); E[0] = 0; E[1] = 1; E[2] = 0; E[6] = 30; E[7] = 2; E[8] = 0.02; E[9] = 0.02; E[10] = 0.02; E[11] = 0.05; E[12] = C_DOT; emit();
        sprites.visible = true; spritesGlow.visible = nightU.value > 0.5; F[15] = timeU.value + 30;   // (… the ribbons' program too)
      } else { const k = F[22]; fx.reset(C); F[22] = k; }
    },
    /** THE SHARE PICTURE: the car at rest, its jets shot out (the run's own highest level's, straight back) + a pop's sparks, for one render → puts everything back */
    heroBurst(d, age = 0.05) {
      if (!ON || !PARTS || !car) return null;
      const keep = data.slice(), k0 = I[0], k3 = I[3], f0 = F[0], f23 = F[23], rn = RN[0], t = timeU.value, lit = jets.visible, lvl = Math.max(1, I[23]);
      P[0] = d[DR.x]; P[1] = -d[DR.y]; P[2] = Math.cos(d[DR.h]); P[3] = Math.sin(d[DR.h]); P[4] = 0; P[5] = 0; P[6] = 0;
      timeU.value = t - age;
      try { pop(POP.bang); } finally { timeU.value = t; }
      setJets(lvl, jetLength(lvl, 0, 1) + JETS.long); jets.visible = true;
      sprites.visible = true; spritesGlow.visible = nightU.value > 0.5;
      return () => { data.set(keep); I[0] = k0; I[3] = k3; F[0] = f0; F[23] = f23; RN[0] = rn; IBR.whole(); jets.visible = lit; const alive = timeU.value < F[0]; sprites.visible = alive; spritesGlow.visible = alive && nightU.value > 0.5; };
    },
    /** the tests' eyes: the events so far by name · the sprites born · the sprites alive now · the pops queued · the last events [name, clock] */
    stats() {
      let alive = 0; const now = timeU.value;
      for (let i = 0; i < POOL; i++) { const t = data[i * STRIDE + 6]; if (now >= t && now < t + data[i * STRIDE + 7]) alive++; }
      return { on: ON, born: I[3], alive, queued: I[4], pops: I[15], scraping: I[8], sliding: I[7], crash: I[12], best: F[22], streak: I[22], jet: N[FXN.jet], jets: jets.visible, dim: N[FXN.dim], events: Object.fromEntries(EVENTS.map((n, i) => [n, counts[i]])),
        log: Array.from({ length: Math.min(logN, 64) }, (_, k) => { const i = (logN - 1 - k) % 64; return [EVENTS[LOG[i * 2]], LOG[i * 2 + 1]]; }), skids: I[1] };
    },
    /** a sprite's cells in use (the tests': every cell of the atlas has a job) */
    cells: () => [C_SMOKE, C_PUFF, C_DOT, C_GLINT, C_STREAK, C_RING, C_BURST],
    dispose() { geo.dispose(); ribG.dispose(); jetG.dispose(); jets.material.dispose(); sprites.material.dispose(); spritesGlow.material.dispose(); ribbons.material.dispose(); blank.dispose(); },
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
  /** ONE FLAT RING runs out over the road, with the car (U5): `rim` = NUCLEAR's violet one (GEAR UP's: in the new pair's colour) */
  function flatRing(rim, c = RINGC) {
    blankE(); E[0] = P[0]; E[1] = 0.05; E[2] = P[1]; E[3] = P[4] * 1.12; E[5] = P[5] * 1.12; E[6] = IGNITE.s; E[7] = IGNITE.ring[0]; E[8] = c.r; E[9] = c.g; E[10] = c.b; E[12] = C_RING; E[13] = rim ? 1 : 0; E[14] = 5; E[15] = 2; E[16] = IGNITE.ring[1] / IGNITE.ring[0] - 1; emit();
  }
  /** a level REACHED: its ring · NUCLEAR, every time (U7): the jets shoot out, both ribbons are laid, the world behind the road goes dark */
  function reach(lvl) {
    pop(lvl >= 3 ? POP.bang : lvl >= 2 ? POP.big : POP.pop); flatRing(lvl >= 3);
    if (lvl < 3) return;
    const now = timeU.value; shoot(JETS.big); J[2] = now; J[3] = now + IGNITE.lay; if (!reduced) J[4] = now;
  }
  function coolPuff() {
    for (let x = -1; x <= 1; x += 2) { at(x * PX, 0, car.tail[0][2] + 0.9); puff(E[0], E[2], P[4] * 0.3, P[5] * 0.3, 1); }
  }
  function nearSparks(x, z, ch, sh, side, spd) {
    const rx = ch * side, rz = sh * side, fx2 = sh, fz2 = -ch;
    for (let k = 0; k < 9; k++) {
      blankE(); const along = (rnd() - 0.3) * 3.2;
      E[0] = x + rx * 1.35 + fx2 * along; E[1] = 0.5 + rnd() * 0.5; E[2] = z + rz * 1.35 + fz2 * along;
      E[3] = rx * (2 + rnd() * 5) - fx2 * spd * (0.3 + rnd() * 0.3); E[4] = 1.5 + rnd() * 3; E[5] = rz * (2 + rnd() * 5) - fz2 * spd * (0.3 + rnd() * 0.3);
      E[6] = 0.22 + rnd() * 0.22; E[7] = 0.7 + rnd() * 0.6; E[8] = 1; E[9] = 0.85; E[10] = 0.45; E[11] = 1.5; E[12] = C_STREAK; E[14] = 1; E[15] = 1; E[17] = 14; E[18] = 0.2; emit();
    }
  }
  function lipSparks() {
    flameColour();
    for (let k = 0; k < 12; k++) {
      blankE(); const sx = (rnd() - 0.5) * 2.4;
      E[0] = P[0] + P[2] * sx - P[3] * 2.2; E[1] = 0.85 + rnd() * 0.2; E[2] = P[1] + P[3] * sx + P[2] * 2.2;   // (across the tail: right = (cos h, sin h), back = (−sin h, cos h))
      E[3] = -P[4] * 0.35 + (rnd() - 0.5) * 3; E[4] = -1 + rnd() * 3; E[5] = -P[5] * 0.35 + (rnd() - 0.5) * 3; E[6] = 0.25 + rnd() * 0.3; E[7] = 0.8 + rnd() * 0.7;
      E[8] = 1; E[9] = 0.78; E[10] = 0.4; E[11] = 1.4; E[12] = C_STREAK; E[14] = 1; E[15] = 1; E[17] = 22; E[18] = 0.16; emit();
    }
  }
  function landBurst() {
    flameColour();
    for (let k = 0; k < 22; k++) {
      blankE(); const a = rnd() * Math.PI * 2, v = 5 + rnd() * 10;
      E[0] = P[0] + Math.cos(a) * 1.2; E[1] = 0.15 + rnd() * 0.3; E[2] = P[1] + Math.sin(a) * 1.8;
      E[3] = Math.cos(a) * v + P[4] * 0.5; E[4] = 1 + rnd() * 4; E[5] = Math.sin(a) * v + P[5] * 0.5; E[6] = 0.3 + rnd() * 0.35; E[7] = 0.9 + rnd() * 0.8;
      E[8] = k % 3 ? 1 : FLAME[0]; E[9] = k % 3 ? 0.82 : FLAME[1]; E[10] = k % 3 ? 0.45 : FLAME[2]; E[11] = 1.5; E[12] = C_STREAK; E[14] = 1; E[15] = 1; E[17] = 26; E[18] = 0.18; emit();
    }
    for (let x = -1; x <= 1; x += 2) for (let z = -1; z <= 1; z += 2) { at(x * 1.5, 0, 1.2 + z * 1.4); puff(E[0], E[2], P[4] * 0.2 + x * P[2] * 3, P[5] * 0.2 + x * P[3] * 3, 1); }
  }
  /** MISSED THE JUMP: the dust off the broken edge, as comic puffs */
  function gapDust() {
    PB.fill(-1e9);
    for (let k = 0; k < PUFF.most; k++) puff(P[0] + (rnd() - 0.5) * 3, P[1] + (rnd() - 0.5) * 2, P[4] * 0.2 + (rnd() - 0.5) * 3, P[5] * 0.2 + (rnd() - 0.5) * 3, 1.3, 0.3, 0.7);
  }
  /** the pieces' paint: your own car's */
  function paintOf() { return car && car.paint && car.paint.uniforms && car.paint.uniforms.uPaint ? car.paint.uniforms.uPaint.value : RINGC; }
  /** ONE JAGGED STAR (U5) at a point of contact, drifting (vx, vz): four puffs that outlive it, the star, six chunky pieces flying out of it */
  function star(x, z, vx, vz, c) {
    PB.fill(-1e9);
    for (let k = 0; k < STAR.puffs; k++) { const sx = k & 1 ? 1 : -1, sz = k & 2 ? 1 : -1; puff(x + sx * 2.3, z + sz * 1.9, vx + sx * 3.2, vz + sz * 2.6, 1.25, 1.1, STAR.life + STAR.after); }
    blankE(); E[0] = x; E[1] = 1.3; E[2] = z; E[3] = vx; E[5] = vz; E[6] = STAR.life; E[7] = STAR.size; E[12] = C_BURST; E[13] = rnd(); E[14] = 3; emit();
    const a0 = rnd() * 6.2832;
    for (let k = 0; k < STAR.pieces; k++) {
      const a = a0 + (k + rnd() * 0.5) / STAR.pieces * 6.2832, ca = Math.cos(a), sa = Math.sin(a), v = 9 + rnd() * 6;
      blankE(); E[0] = x + ca * STAR.out; E[1] = 1.5; E[2] = z + sa * STAR.out; E[3] = vx + ca * v; E[4] = 4 + rnd() * 5; E[5] = vz + sa * v; E[6] = 0.6 + rnd() * 0.15; E[7] = 1.25 + rnd() * 0.5; E[8] = c.r; E[9] = c.g; E[10] = c.b; E[12] = C_BURST; E[14] = 4; E[17] = 16; E[19] = (rnd() - 0.5) * 16; emit();
    }
    F[23] = 1;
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
  /** the car's corner that met the barrier → E's start */
  function corner(side, roadH) {
    const a = Math.atan2(P[3], P[2]) - roadH; at(side * car.half[0], 1, (Math.sin(a) * side > 0 ? -1 : 1) * car.half[1]);
  }
  /** the barrier's tube is broken where the car goes over it */
  function breakBar(side, roadH) { N[FXN.brkX] = P[0] + Math.cos(roadH) * side * 2.2; N[FXN.brkZ] = P[1] + Math.sin(roadH) * side * 2.2; N[FXN.brkR] = 5.5; }
  return fx;
}
