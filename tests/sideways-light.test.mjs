// SIDEWAYS U6 — THE LIGHT, THE SHADOW, THE LEAN (js/games/sideways/light.js; docs/sideways.md "U6 — DEPTH"): one sun for the cars, the gem and every
// shadow; how dark a shade may be (the car stays hot pink); how far, how fast and under which switch the body leans. Pure + read as source.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LIGHT, SUN, SHADOW, LEAN, LIGHT_GLSL, SHADOW_GLSL, shadeOf, shadowAt, carShadowAt, leanTo, leanStep, leanLift, SHADE_DIR, SUN_DAY } from '../js/games/sideways/light.js';
import { GEM_LIGHT } from '../js/games/sideways/gemview.js';

const DIR = new URL('../js/games/sideways/', import.meta.url), read = f => readFileSync(new URL(f, DIR), 'utf8').replace(/\r\n/g, '\n');
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test('ONE SUN: from the lower left of the screen, above — and no other file of the game holds a direction of its own', () => {
  assert.ok(near(dot(LIGHT.dir, LIGHT.dir), 1)); const L = Math.hypot(-0.6, 0.62, 0.5);
  [-0.6, 0.62, 0.5].forEach((v, i) => assert.ok(near(LIGHT.dir[i], v / L)));
  assert.ok(near(dot(SUN, SUN), 1)); assert.ok(SUN[0] < 0 && SUN[2] > 0 && SUN[1] > LIGHT.dir[1], 'the scenery\'s: the same side, higher');
  const way = v => Math.atan2(v[0], v[2]); assert.ok(Math.abs(way(SUN) - way(LIGHT.dir)) < 0.06, 'the same compass direction: the two shadows are one shape');
  assert.ok(LIGHT_GLSL.includes(`const vec3 SW_L = vec3(${LIGHT.dir.map(v => v.toFixed(4)).join(', ')});`));
  // who uses it: your car + the rivals (CAR_GLSL), the traffic + the cop, the gem, the road's shadow, the scenery's sun
  const car = read('car.js'), cars = read('cars.js'), gem = read('gemview.js'), view = read('view.js');
  assert.match(car, /export const CAR_GLSL = `[^`]*\$\{LIGHT_GLSL\}[^`]*swLit\(col, n, y, nt\)[^`]*swGloss\(w0, n, nt\)/); assert.match(car, /swCar\(vUv, p, vN, vW, vY, uNight\)/);
  assert.match(view, /\$\{CAR_GLSL\}/); assert.match(view, /swCar\(vUv, p, vN, vW, vY, step\(1\.1, uK\)\)\.rgb/, 'the rivals');
  assert.match(cars, /\$\{LIGHT_GLSL\}\\n\$\{FORM_GLSL\}/); assert.match(cars, /c = swLit\(c, n, vP\.y \* \(semi \? 0\.45 : 1\.0\), nt\);/);
  assert.match(gem, /import \{ LIGHT, shadowAt \} from '\.\/light\.js';/); assert.match(gem, /sunR = round\(LIGHT\.dir\)/); assert.match(gem, /const SHAT = \[shadowAt\(0, true\), shadowAt\(0\)\]\.map\(p => p\.map\(v => v \* GEM_LIGHT\.shade\)\);/, 'its shadow falls where every other one falls, a look');
  assert.match(view, /const SUN_DIR = new THREE\.Vector3\(\.\.\.SUN\), SHADE_FROM = new THREE\.Vector3\(\.\.\.SUN_DAY\);/); assert.match(view, /SHN = carShadowAt\(0\)\.map\(v => v \/ SHADOW\.off\), SHD = carShadowAt\(0, true\)\.map\(v => v \/ SHADOW\.off\)/); assert.match(cars, /carShadowAt\(0, day\), b = carShadowAt\(1, day\)/);
  for (const f of readdirSync(DIR).filter(f => f.endsWith('.js') && f !== 'light.js')) assert.doesNotMatch(read(f), /-0\.45, 0\.(78|8), 0\.4|-0\.627|vec3\(0\.35, 1\.0, 0\.45\)|uSun; ?\nfloat swIn/, `${f}: a sun of its own`);
});

test('THE STEPS: four, flat, and the sides that face you change step as the car turns; the half shade never under 85 % of the paint by day, about 72 % by night — hot pink, never purple', () => {
  assert.ok(LIGHT.steps[0] < LIGHT.steps[1] && LIGHT.steps[1] < LIGHT.steps[2] && LIGHT.soft < 0.02, 'a step, never a gradient');
  for (const c of LIGHT.day.half) assert.ok(c >= 0.85, `day: ${c}`);
  for (const c of LIGHT.night.half) assert.ok(Math.abs(c - 0.72) <= 0.025, `night: ${c}`);
  for (const L of [LIGHT.day, LIGHT.night]) { assert.ok(L.dark.every((c, i) => c < L.half[i])); assert.ok(L.half[0] >= L.half[2] - 1e-9 && L.half[2] - L.half[1] <= 0.05, 'the red leads: never toward purple'); assert.ok(L.foot < 0.7 && L.foot >= 0.4); assert.ok(L.bright > 0 && L.bright < 0.35, 'never plain white'); }
  assert.ok(LIGHT.night.dark[1] < LIGHT.day.dark[1] && LIGHT.night.bright > LIGHT.day.bright, 'by night the steps are the stronger ones');
  // the hood (its normal in the file), the roof, the rear deck of car-e.glb — straight ahead, the nose up the screen
  const hood = [0, 0.92, -0.37], roof = [0, 1, 0], deck = [0, 0.98, 0.2], step = (n, y = 1.4) => { const s = shadeOf(n, y, false); return s[3] ? 3 : s[0] === 1 ? 2 : near(s[0], LIGHT.day.half[0]) ? 1 : 0; };
  assert.deepEqual([step(hood), step(roof), step(deck)], [1, 2, 3], 'the hood in half shade, the roof in full colour, the rear bright');
  const turn = (n, a) => [Math.cos(a) * n[0] - Math.sin(a) * n[2], n[1], Math.sin(a) * n[0] + Math.cos(a) * n[2]], seen = new Set();
  for (let a = -90; a <= 90; a += 45) seen.add([hood, roof, deck].map(n => step(turn(n, a * Math.PI / 180))).join());
  assert.deepEqual([...seen], ['3,2,1', '2,2,2', '1,2,3'], 'the light stays, the car turns under it (hood, roof, rear deck; the nose left … right)');
  const roll = (n, r) => [Math.cos(r) * n[0] - Math.sin(r) * n[1], Math.sin(r) * n[0] + Math.cos(r) * n[1], n[2]]; assert.deepEqual([step(roll(roof, 0.2)), step(roll(roof, -0.2))], [3, 1], 'and the lean turns the roof a step');
  // darker toward the wheels — a side, never the hood
  assert.ok(shadeOf([1, 0.1, 0], 0.15, false)[1] < shadeOf([1, 0.1, 0], 1, false)[1] * 0.75); assert.equal(shadeOf(hood, 0.6, false)[0], LIGHT.day.half[0]);
});

test('THE SHADOW: away from the light, one shape in the road\'s own shader, on the ground and in the air — your car throws none into the sun\'s map, no second mesh, no hand-over; further, bigger, paler with the height', () => {
  const s = shadowAt(0), flat = Math.hypot(LIGHT.dir[0], LIGHT.dir[2]); assert.ok(near(Math.hypot(...s), SHADOW.off)); assert.ok(near(s[0] * LIGHT.dir[0] + s[1] * LIGHT.dir[2], -SHADOW.off * flat), 'straight away from it');
  assert.equal(SHADOW.far, 1.4); for (const up of [0, 2]) { assert.deepEqual(carShadowAt(up), shadowAt(up).map(v => v * SHADOW.far), 'U8: a car\'s by night further out from under it, the same way'); assert.deepEqual(carShadowAt(up, true), shadowAt(up, true), 'by day as before'); }
  assert.ok(near(Math.hypot(...shadowAt(2)), SHADOW.off + 2 * SHADOW.rise) && SHADOW.rise > 0.5);
  // U7 — by day it falls to the right and a little toward you (about 1 : 0.3), never toward the sun ahead; the shadow map's light stands opposite; a tint, never a black hole
  const d = shadowAt(0, true); assert.ok(near(Math.hypot(...d), SHADOW.off) && d[0] > 0.9 && d[1] > 0 && near(d[1] / d[0], 0.3)); assert.ok(near(dot(SUN_DAY, SUN_DAY), 1) && SUN_DAY[1] > 0.6 && near(SUN_DAY[0] / SUN_DAY[2], SHADE_DIR.day[0] / SHADE_DIR.day[1]) && SUN_DAY[0] < 0);
  assert.equal(SHADOW.ink, 0x150e2a); assert.deepEqual([SHADOW.fog, SHADOW.fogNight], [0.5, 0.65]); assert.deepEqual([...SHADOW.k, ...SHADOW.road], [0.62, 0.85, 0.5, 0.62], 'the day\'s: U7 · the night\'s: U8'); assert.ok(SHADOW.k.every(k => k >= 0.5 && k < 1)); assert.ok(SHADOW.grow > 0 && SHADOW.fade > 0 && 1 - 2.9 * SHADOW.fade > 0.5, 'still seen at the top of a jump');
  const view = read('view.js'), cars = read('cars.js'), car = read('car.js');
  assert.match(view, /replace\('#include <opaque_fragment>', ROAD_SHADE\)/); assert.match(view, /return uShade\.z \* swShade\(vec2\(dot\(d, vec2\(-uCarF\.y, uCarF\.x\)\), dot\(d, uCarF\)\), uShadeH\); \}`;/, 'turned with the car');
  assert.ok(SHADOW_GLSL.includes('float swShade(vec2 p, vec2 h)')); assert.match(view, /float sk = carShade\(vec3\(vRW\.x, 0\.0, vRW\.z\)\);/);
  assert.doesNotMatch(car, /castShadow/, 'one shape, never two: the sun\'s map never sees your car'); assert.doesNotMatch(view, /\bblob\.|\bblob = |BLOB_/, 'no second shadow to hand over to');
  assert.match(view, /reflectedLight\.directDiffuse\.g \/ full/, 'by day weaker where another shadow lies already');
  assert.match(view, /const fl = Math\.max\(0, jy\), so = SHADOW\.rise \* fl \+ SHADOW\.off, bs = 1 \+ fl \* SHADOW\.grow, sd = night \? SHN : SHD, k = shown \? SHADOW\.k\[night \? 1 : 0\] \* \(1 - \(1 - \(night \? SHADOW\.fogNight : SHADOW\.fog\)\) \* DV\.levels\[0\]\) \* Math\.max\(0, 1 - fl \* SHADOW\.fade\) \* Math\.max\(0, 1 - 2 \* Math\.max\(0, dout\)\) : 0;/, 'one line for the ground, the ramp and the air: nothing can pop');
  assert.match(view, /const RAMP_F = `\$\{DAY_INK\} \$\{CAR_SHADE\}/); assert.match(view, /mix\(col, \$\{INK\}, uGlow > 0\.5 \? 0\.0 : carShade\(vRW\)\)/, 'the ramp under it too'); assert.match(view, /const rampU = \{ uCar: roadU\.uCar, uCarF: roadU\.uCarF, uShade: roadU\.uShade, uShadeH: roadU\.uShadeH,/);
  // the other cars': one more quad in the lamps' own draw — a light adds (alpha 0), a shadow takes away
  assert.match(cars, /blendSrc: THREE\.OneFactor, blendDst: THREE\.OneMinusSrcAlphaFactor, fog: false/); const F = cars.slice(cars.indexOf('const LAMP_F'), cars.indexOf('export function createTraffic')); assert.equal((F.match(/swHud\(\), 0\.0\);/g) || []).length, 2, 'both ways a light is written: alpha 0');
  assert.match(F, /if \(vL\.a >= 32\.0\) \{ float k = [^;]*; gl_FragColor = vec4\(\$\{SHADE_INK\} \* k, k\); return; \}/); const body = cars.slice(cars.indexOf('  function shade('), cars.indexOf('/** U7 — how much of a car\'s shadow')); assert.ok(body.length > 100); assert.doesNotMatch(body, /new |=>|\[\]|\{ \w+:/, 'nothing allocated a frame');
});

test('THE LEAN: to the outside of the slide, 0.2 rad at most, there in about 0.15 s (a quick tap never rocks it), none with reduced motion; its low side stays on the road', () => {
  assert.equal(leanTo(0, false), 0); assert.ok(leanTo(0.3, false) > 0 && leanTo(-0.3, false) < 0); assert.equal(leanTo(2, false), LEAN.max); assert.equal(leanTo(-2, false), -LEAN.max); assert.ok(LEAN.max === 0.2 && LEAN.k > 0.16);
  for (const s of [0.2, 1, -2]) assert.equal(leanTo(s, true), 0);
  const run = (to, secs, fps, x = 0) => { for (let t = 0; t < secs - 1e-9; t += 1 / fps) x = leanStep(x, to, 1 / fps); return x; };
  assert.ok(run(0.2, 0.15, 60) > 0.18, 'there'); assert.ok(run(0.2, 1 / 60, 60) < 0.06, 'one frame'); assert.ok(run(0.2, 1, 60) <= 0.2);
  assert.ok(near(run(0.2, 0.1, 60), run(0.2, 0.1, 120), 1e-6), 'the same at any frame rate'); assert.equal(leanStep(0.1, 0.2, 0), 0.1); assert.equal(leanStep(0.1, 0.2, -1), 0.1);
  let x = 0, top = 0; for (let i = 0; i < 60; i++) { x = leanStep(x, i % 6 < 2 ? 0.05 * (i % 12 < 6 ? 1 : -1) : 0, 1 / 60); top = Math.max(top, Math.abs(x)); } assert.ok(top < 0.05, `taps: ${top}`);
  // the lift: at every lean no wheel corner of the body is under the road, and the low one is on it (its half width 1.39 m)
  for (const r of [-0.2, -0.07, 0, 0.12, 0.2]) { const l = leanLift(r, 1.39), y = [-1.39, 1.39].map(w => w * Math.sin(r) + l); assert.ok(near(Math.min(...y), 0)); }
  const view = read('view.js');
  assert.match(view, /const to = dout \? 0 : leanTo\(dh - dv, CALM \|\| REDUCED\); LN\[1\] = SHOT\[0\] \? to : LN\[0\] = leanStep\(LN\[0\], to, dt\); FN\[FXN\.lean\] = LN\[1\]; \}\n\s*if \(!SHOT\[0\]\) fx\.update\(/, 'worked out before the fire: the jets hang on it');
  assert.match(view, /FN\[FXN\.y\] \+ jy \+ leanLift\(LN\[1\], car\.half\[0\]\)/); assert.match(view, /FN\[FXN\.roll\] \+ LN\[1\]\)/);
  for (const f of ['engine.js', 'tuning.js', 'traffic.js', 'course.js', 'proof.js', 'match.js']) assert.doesNotMatch(read(f), /light\.js/, `${f}: the rules never see it`);
});

test('THE GEM reads the same sun: its bright bearing on the light\'s side of your eye, its dark one on the other', () => {
  assert.ok(dot(GEM_LIGHT.lit, LIGHT.dir) > dot(GEM_LIGHT.off, LIGHT.dir)); assert.ok(GEM_LIGHT.lit[0] < 0 && GEM_LIGHT.off[0] > 0); assert.ok(near(dot(GEM_LIGHT.lit, GEM_LIGHT.lit), 1) && near(dot(GEM_LIGHT.off, GEM_LIGHT.off), 1));
});

test('U7 — THE CHASER over a gap: his shadow needs a deck under him, as yours does; the semi\'s stays clear of the lane line', () => {
  const cars = read('cars.js'), body = cars.slice(cars.indexOf('  function deck('), cars.indexOf('/** U3 — a car\'s two beams, one quad:'));
  assert.match(body, /C\.pj\[s & MASK\] === 2/); assert.doesNotMatch(body, /new |=>|\[\]|\{ \w+:/, 'nothing allocated a frame');
  assert.match(cars, /const dk = C \? deck\(C, D\[X\.idx\], x, y\) : 1; if \(nl < LAMP_MAX && dk > 0\.01\) shade\(nl\+\+, x, -y, th, 3, [^;]*shK \* a \* dk\);/);
  assert.match(cars, /tall = kind === 4 \? 1\.2 : 1;/); assert.match(cars, /shK = SHADOW\.road\[night \? 1 : 0\] \* \(1 - \(1 - \(night \? SHADOW\.fogNight : SHADOW\.fog\)\) \* fog\)/);
});
