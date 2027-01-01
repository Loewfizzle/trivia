// SIDEWAYS P3A — THE FIRE (js/games/sideways/fx.js — docs/sideways.md "THE FIRE" · "THE MOMENTS" · "THE EVENTS"): the pure halves read in
// Node (THE BACKFIRE's patterns, a release's class, THE CRASH's clock + pose, the corner's reach), the atlas + its build + its credit, and
// the effects as SOURCE (one pool of GPU sprites + one mesh of ribbons, their twins, ZERO GARBAGE, everything warmed behind the opening,
// THE CHASE LIGHTS, THE POP-UP HEADLIGHTS, YOUR BEST, PERFECT on the page, THE EVENT BUS). COSMETIC ONLY: the engine never reads it.
// The browser's half (the events fired by a real run, the pictures, the budget): tests/integration/sideways-lab.mjs --only=fx,title,speed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { CELLS, FX_FILE, FX_COLS, FX_ROWS, POOL, SKID, RIBBON, PUFF, EVENTS, POP, BURST, BACKFIRE, CRASH, SPLASH_AT, FXN, DROP_SEE, THROW, THROW_FAN, THROW_CLEAR, THROW_AT, popPlan, burstOf, ribbonStep, reachOf, crashScale, crashPose, warmer } from '../js/games/sideways/fx.js';
import { NEONS } from '../js/games/sideways/world.js';
import { NEON_TITLE } from '../js/games/sideways/scenery.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const SW = 'js/games/sideways/';
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

test('THE BACKFIRE\'s PATTERNS: one small pop · one BIG pop or two pops · a crackle of 3 – 4, sometimes ending on THE BIG BANG — from the run\'s seed + the tick', () => {
  const out = new Int32Array(13), seen = { small: new Set(), drift: new Set(), long: new Set(), perfect: new Set(), gear: new Set() };
  const plan = (sd, tick, cls) => { const n = popPlan(sd, tick, cls, out); assert.equal(n, out[0]); return Array.from({ length: n }, (_, i) => [out[1 + i * 2], out[2 + i * 2]]); };
  for (let sd = 1; sd <= 60; sd++) for (let tick = 30; tick < 3000; tick += 97) {
    for (const [name, cls] of Object.entries(BURST)) {
      const p = plan(sd, tick, cls);
      assert.deepEqual(p, plan(sd, tick, cls), 'the same seed + tick = the same pops (a ghost\'s run pops as the live one did)');
      assert.ok(p.length >= 1 && p.length <= 5); assert.equal(p[0][0], 0, 'the first pop at once');
      for (let i = 1; i < p.length; i++) assert.ok(p[i][0] - p[i - 1][0] >= 55 && p[i][0] - p[i - 1][0] <= 330, `${name}: pops ${p[i][0] - p[i - 1][0]} ms apart — quick, never a blur`);
      assert.ok(p.every(([, s]) => s >= POP.small && s <= POP.bang));
      seen[name].add(p.map(([, s]) => s).join(''));
      if (name === 'small') assert.deepEqual(p.map(x => x[1]), [POP.small], 'a small corner: a single pop');
      if (name === 'drift') assert.ok(p.length === 1 ? p[0][1] === POP.big : p.length === 2 && p.every(x => x[1] === POP.pop), 'a real drift: ONE BIG POP or TWO POPS');
      if (name === 'long') { const bang = p[p.length - 1][1] === POP.bang, k = p.length - (bang ? 1 : 0); assert.ok(k >= 3 && k <= 4 && p.slice(0, k).every(x => x[1] < POP.big), 'a long drift: a crackle of 3 – 4'); }
      if (name === 'perfect') assert.ok(p.length >= 4 && p[0][1] === POP.bang && p.slice(1).every(x => x[1] < POP.big), 'a PERFECT (U4): THE BIG BANG at once, on the blast\'s own tick, then its crackle');
      if (name === 'gear') assert.ok(p[0][1] === POP.bang && p.length === 3, 'a GEAR UP: THE BIG BANG at once (the shift\'s punch), then the afterburn');
      assert.ok(p.filter(x => x[1] === POP.bang).length <= 1, 'ONE big bang at the most');
    }
  }
  assert.ok(seen.drift.size === 2, `a drift's two patterns both come up (${[...seen.drift]})`);
  assert.ok(seen.long.size >= 4, `a long drift varies: ${[...seen.long].join(' · ')}`);
  assert.ok([...seen.long].some(s => s.endsWith('3')) && [...seen.long].some(s => !s.endsWith('3')), 'a long drift SOMETIMES ends on the big bang');
  // whole numbers only (the plan is a run's own: seed + tick)
  const src = code(`${SW}fx.js`), fn = src.slice(src.indexOf('export function popPlan('), src.indexOf('export function burstOf('));
  assert.doesNotMatch(fn, /Math\.(?!imul)\w+|\d\.\d/, 'popPlan: Math.imul, shifts, whole numbers');
});

test('A RELEASE AFTER A REAL SLIDE: a tap or a correction is no backfire; a small corner one pop; long drifts the crackle', () => {
  assert.equal(burstOf(3, 0.5), -1, 'a tap: too short'); assert.equal(burstOf(40, 0.05), -1, 'held, but the car never slid');
  assert.equal(burstOf(BACKFIRE.hold, BACKFIRE.slide), BURST.small); assert.equal(burstOf(BACKFIRE.mid - 1, 0.4), BURST.small);
  assert.equal(burstOf(BACKFIRE.mid, 0.4), BURST.drift); assert.equal(burstOf(BACKFIRE.long, 0.4), BURST.long); assert.equal(burstOf(400, 0.4), BURST.long);
  assert.ok(BACKFIRE.slide >= 0.1 && BACKFIRE.slide <= 0.2 && BACKFIRE.long / 60 >= 0.7, 'a real slide = the nose 8°+ off the moving direction; a long drift = most of a second held');
  // the corner's reach: how far the car's outermost corner is from its centre line — the barrier SPARKS are judged by it
  assert.ok(Math.abs(reachOf(0, 1.4, 2.75) - 1.4) < 1e-9 && Math.abs(reachOf(Math.PI / 2, 1.4, 2.75) - 2.75) < 1e-9);
  assert.ok(reachOf(0.42, 1.4, 2.75) > 2.3 && reachOf(-0.42, 1.4, 2.75) === reachOf(0.42, 1.4, 2.75), 'a car 24° sideways reaches 2.4 m — either way');
  // the flame takes the WARM colour of the pair
  const c = hex => ({ r: (hex >> 16 & 255) / 255, g: (hex >> 8 & 255) / 255, b: (hex & 255) / 255 });
  const warm = NEONS.map(n => (warmer(c(n.a), c(n.b)) === 0 ? n.a : n.b).toString(16));
  assert.deepEqual(warm, ['ff3fc0', 'ff8a1f', 'b866ff', 'b6ff2e', 'ff2a4f', 'f4fbff', 'ff6f61', 'ff5a2a'], 'MIAMI\'s pink · SUNSET\'s orange · ULTRAVIOLET\'s violet · TOXIC\'s lime · GOLD RUSH\'s crimson · ICE\'s white · LAGOON\'s coral · EMBER\'s flame');
});

test('THE CRASH: ≈ 1.5 s — through the barrier, a breath of slow motion as the car tips over the edge, the drop through the clouds, the splash', () => {
  // the clock: full speed, then slow, then full speed again — the OUT card at 1.5 s real
  assert.equal(crashScale(0), 1); assert.equal(crashScale(CRASH.slowFrom - 0.01), 1); assert.equal(crashScale(2), 1);
  assert.ok(Math.abs(crashScale((CRASH.slowFrom + CRASH.slowTo) / 2) - CRASH.slow) < 1e-9 && CRASH.slow >= 0.2 && CRASH.slow <= 0.5, 'slow motion in the middle');
  let tau = 0, at = { tip: -1, cloud: -1, gone: -1, splash: -1 };
  const S = new Float64Array([6, -24, 1.2, 1]), P = new Float64Array(8);
  let lastY = 0, top = 0, mono = true, prevScale = 1;
  for (let r = 0; r < 1.6; r += 1 / 240) {
    const sc = crashScale(r); assert.ok(Math.abs(sc - prevScale) < 0.08, 'the clock never jumps'); prevScale = sc;
    tau += sc / 240; crashPose(tau, S, P);
    if (P[2] > top) top = P[2];
    if (at.tip < 0 && tau >= CRASH.tip) at.tip = r;
    if (at.tip >= 0 && P[2] > lastY + 1e-9) mono = false;
    if (at.cloud < 0 && P[2] <= CRASH.cloud) at.cloud = r;
    if (at.gone < 0 && P[6] === 0) at.gone = r;
    if (at.splash < 0 && tau >= SPLASH_AT) at.splash = r;
    lastY = P[2];
  }
  assert.ok(Math.abs(top - CRASH.hop) < 0.01 && CRASH.hop > 0.95, `it rides ${top.toFixed(2)} m up: over the barrier (0.95 m)`);
  assert.ok(mono, 'from the edge it only falls');
  assert.ok(at.tip > 0.3 && at.tip < 0.62 && at.tip > CRASH.slowFrom && at.tip <= CRASH.slowTo + 0.02, `it tips over the edge ${at.tip.toFixed(2)} s in — inside the slow motion`);
  assert.ok(at.cloud > at.tip && at.gone > at.cloud && at.splash > at.gone, 'the edge → the clouds → hidden in them → the splash');
  assert.ok(at.splash > 1.0 && at.splash < CRASH.card, `the splash at ${at.splash.toFixed(2)} s — before the card (${CRASH.card} s)`);
  assert.ok(CRASH.card >= 1.3 && CRASH.card <= 1.7, 'about a second and a half');
  crashPose(SPLASH_AT + 1, S, P); assert.equal(P[2], CRASH.water, 'it stops at the water'); assert.ok(P[7] === -CRASH.water, 'the camera\'s drop = the fall\'s depth');
  // it rolls AWAY from the road (a car out on the right rolls right-side-down), its nose drops once it falls, it drifts on the way it went
  crashPose(0.5, S, P); assert.ok(P[4] < 0 && P[5] < 0 && P[0] > 0 && P[1] < 0);
  crashPose(0.5, new Float64Array([6, -24, 1.2, -1]), P); assert.ok(P[4] > 0, 'out on the left: the other way');
  crashPose(0, S, P); assert.deepEqual([...P.slice(0, 6)].map(v => v + 0), [0, 0, 0, 0, 0, 0], 'it starts where the run ended'); assert.equal(P[6], 1);
  // THE THROW: S[0], S[1] = where it meets the water, from where it was out — reached exactly at the splash, never overshot, eased both ends
  crashPose(SPLASH_AT, S, P); assert.ok(Math.abs(P[0] - 6) < 1e-9 && Math.abs(P[1] + 24) < 1e-9); crashPose(SPLASH_AT + 2, S, P); assert.ok(Math.abs(P[0] - 6) < 1e-9);
  let far = 0; for (let k = 0; k <= 100; k++) { crashPose(SPLASH_AT * k / 100, S, P); assert.ok(P[0] >= far - 1e-9 && P[0] <= 6 + 1e-9); far = P[0]; }
  // … picked from a fan so the fall + the splash are SEEN: a thing d below the deck is seen d / tan(58°) further down the screen
  assert.ok(Math.abs(DROP_SEE - 1 / Math.tan(58 * Math.PI / 180)) < 0.001); assert.deepEqual([...THROW], [18, 28, 38]); assert.equal(THROW_FAN[0], 0, 'straight out from the road first');
  assert.ok(THROW_CLEAR >= 2 && THROW_AT[THROW_AT.length - 1] === 1 && THROW_AT.every((t, k) => k === 0 || t > THROW_AT[k - 1]), 'checked down the fall + at the splash');
  const src = code(`${SW}fx.js`);
  assert.match(src, /ok = clearOfRoad\(P\[0\] \+ POSE\[0\], P\[1\] \+ POSE\[1\] \+ DROP_SEE \* \(POSE\[2\] < 0 \? -POSE\[2\] : 0\), idx\);/, 'the place it is SEEN at (the deck\'s level, down the screen by its depth) must be clear of the road');
});

test('THE ATLAS: twelve of Kenney\'s Particle Pack sprites (CC0) in ONE grey picture — built from the delivery (only read), credited in the repo AND on the page', () => {
  const build = read('scripts/build-sideways-assets.py'), at = new URL(`../assets/sideways/fx/${FX_FILE}`, import.meta.url);
  assert.ok(existsSync(at)); assert.ok(statSync(at).size < 60 * 1024, `the atlas is ${(statSync(at).size / 1024).toFixed(0)} KB`);
  const b = readFileSync(at); assert.equal(b.toString('latin1', 8, 16), 'WEBPVP8 ');
  assert.deepEqual([(b.readUInt16LE(26) & 0x3fff), (b.readUInt16LE(28) & 0x3fff)], [FX_COLS * 256, FX_ROWS * 256], '4 × 3 cells of 256');
  // the cells are the build's list, in its order
  const list = /^FX = \[([^\]]+)\]/m.exec(build)[1].split(',').map(x => x.trim().replace(/'/g, ''));
  assert.deepEqual(list, [...CELLS]); assert.equal(CELLS.length, FX_COLS * FX_ROWS); assert.equal(new Set(CELLS).size, CELLS.length);
  for (const kind of ['muzzle', 'flame', 'fire', 'smoke', 'spark', 'trace', 'circle', 'star', 'dirt']) if (kind !== 'spark') assert.ok(CELLS.some(c => c.startsWith(kind)), `a ${kind} sprite`);
  // the delivery is READ (in memory): never unpacked, moved, edited
  const fn = build.slice(build.indexOf('def fx():'), build.indexOf("ALONE = ('road'"));
  assert.match(fn, /z = zipfile\.ZipFile\(zp\)/); assert.match(fn, /assert 'Creative Commons Zero' in lic and 'Particle Pack' in lic/);
  assert.doesNotMatch(fn, /extractall|\.extract\(|os\.remove|shutil\.(move|rmtree)|open\(zp, 'w/);
  assert.match(fn, /light = a\[\.\.\., 3\] \* \(0\.2126/, 'a sprite\'s light is its alpha (FREEFALL\'s rule)');
  // the credit: a courtesy line in the repo — and on the page (a .md never ships)
  const cr = read('assets/sideways/fx/CREDITS.md');
  assert.match(cr, /Particle Pack \(1\.1\)\*\* by Kenney Vleugels \(Kenney\.nl \/ www\.kenney\.nl\), \*\*Creative Commons Zero \(CC0 1\.0\)\*\*/); for (const c of CELLS) assert.ok(cr.includes(c));
  assert.ok((read(`${SW}lab.js`) + read(`${SW}stage.js`)).includes('THE FIRE’s SPRITES: Particle Pack by Kenney (www.kenney.nl), CC0.'));
  // every cell the code names has a job (U5: the flames, the crash's shards and the scorch are drawn now — their cells rest in the picture, their names left the code)
  const fx = code(`${SW}fx.js`);
  assert.doesNotMatch(fx, /C_(TONGUE|LONG|WISP|HOT|SHARDS)/);
  for (const n of ['C_SMOKE', 'C_PUFF', 'C_DOT', 'C_GLINT', 'C_STREAK', 'C_RING', 'C_BURST']) assert.ok(fx.split(`= ${n}`).length + fx.split(`? ${n}`).length + fx.split(`: ${n}`).length > 3, `${n} is flown`);
});

test('THE DRIFT RIBBONS\' rule (U3): over 8 degrees for 8 ticks one starts, under 5 it ends; the other way is another ribbon; none in the air', () => {
  const run = (slips, ok = () => true) => { const S = new Int32Array(3); return slips.map((deg, t) => ribbonStep(S, deg * Math.PI / 180, 100 + t, ok(t))); };
  const flat = (deg, n) => Array(n).fill(deg);
  assert.deepEqual(run(flat(7.9, 40)), flat(0, 40), 'a small slide: none');
  const a = run([...flat(12, 20), ...flat(6, 5), 4.9, 6, 6]);
  assert.equal(a.indexOf(1), BACKFIRE.hold); assert.ok(a.slice(8, 25).every(x => x === 1), 'it holds between 5 and 8 degrees'); assert.deepEqual(a.slice(25), [0, 0, 0], 'ended: 6 degrees starts no new one');
  assert.deepEqual(run([...flat(12, 7), 7, ...flat(12, 7)]), flat(0, 15), 'eight ticks in a row');
  const b = run([...flat(15, 12), ...flat(-15, 12)]);
  assert.deepEqual(b.slice(8), [1, 1, 1, 1, ...flat(0, 8), -1, -1, -1, -1], 'the other way: the old one ends at once, the new one waits its own 8 ticks');
  const c = run(flat(15, 40), t => t < 12 || t >= 20);
  assert.ok(c.slice(12, 28).every(x => x === 0) && c[11] === 1 && c[28] === 1, 'none in the air, and a fresh one after the landing');
  // its size on a 390 pt screen (30 m across): at most 8 pt, never wider than the road edge's tube (view.js#WALL_T 0.55 m); gone after about a second
  assert.ok(RIBBON.half * 2 * 13 <= 8 && RIBBON.half * 2 < 0.55 && RIBBON.life >= 0.8 && RIBBON.life <= 1.1); assert.ok(SKID / 120 >= RIBBON.life, 'the ring holds a whole life at 120 frames a second');
  assert.deepEqual([...RIBBON.heat], [0x1e1430, 0xff8a1f, 0xffc928, 0x8f3bff]); assert.equal(RIBBON.flash, 0.15);
  // (U5: at the tyre 5 pt and more in a normal slide, full width at 0.2 rad; U6: NUCLEAR's core a quarter)
  assert.equal(RIBBON.full, 0.2); assert.ok(RIBBON.half * 2 * 13 * (0.17 - RIBBON.end) / (RIBBON.full - RIBBON.end) >= 5); assert.equal(RIBBON.nuke, 0x6fc4ff); assert.deepEqual([...RIBBON.core], [0.29, 0.25], 'U6: NUCLEAR\'s pale core a quarter of the width, the violet body apart from the jets');
});

test('THE FIRE in the view (as source): ONE pool of GPU sprites + ONE mesh of ribbons, their twins ride, warmed behind the opening, ZERO GARBAGE', () => {
  const fx = code(`${SW}fx.js`), view = code(`${SW}view.js`), lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`));
  assert.doesNotMatch(read(`${SW}fx.js`), /from 'three'/, 'the pure halves are read in Node: three.js is handed in');
  assert.ok(POOL >= 384 && POOL <= 768 && SKID === 128);
  // ONE instanced draw (a fixed pool, flown in its shader — nothing is moved on the CPU after its birth) + its twin by night
  assert.match(fx, /const ib = new THREE\.InstancedInterleavedBuffer\(data, STRIDE\)\.setUsage\(THREE\.DynamicDrawUsage\);/); assert.match(fx, /geo\.instanceCount = POOL;/);
  assert.match(fx, /vec3 p = aO \+ aV \* age \* \(1\.0 - 0\.25 \* k\) \+ vec3\(0\.0, -0\.5 \* aQ\.y \* age \* age, 0\.0\);/, 'its place = f(its birth, its throw, the clock)');
  assert.match(fx, /if \(age < 0\.0 \|\| k >= 1\.0\) \{ gl_Position = vec4\(2\.0, 2\.0, 2\.0, 1\.0\); return; \}/, 'a dead sprite draws nothing');
  assert.match(fx, /blending: THREE\.CustomBlending, blendSrc: THREE\.OneFactor, blendDst: THREE\.OneMinusSrcAlphaFactor/, 'light that may cover: a premultiplied blend');
  assert.match(fx, /float cover = max\(vK\.y, vK\.z \* \(1\.0 - uNight\) \* 0\.62\);/, 'by DAY fire covers (added light would wash out on a bright road)');
  assert.match(fx, /if \(ON\) \{ if \(PARTS\) \{ scene\.add\(sprites\); ride\(spritesGlow, sprites, false\); scene\.add\(jets\); \} if \(SKIDS\) scene\.add\(ribbons\); \}/, 'the twins ride (THE GHOSTING\'s rule: both matrices — P4A: each only when its own A/B switch has it on)');
  assert.equal(fx.split('new THREE.ShaderMaterial(').length - 1, 4, 'four materials: the sprites + their twin (ITS OWN), the ribbons + (U5) THE JETS (no twins — drawn, not glowing)');
  // THE DRIFT RIBBONS (U3): a piece starts with the last one's own end corners; the taper is the shader's, by age; HOT and on wear the streak's colour
  assert.match(fx, /rP\[o\] = RC\[c\]; rP\[o \+ 1\] = 0\.03; rP\[o \+ 2\] = RC\[c \+ 1\]; rP\[o \+ 3\] = RC\[c \+ 2\]; rP\[o \+ 4\] = 0\.03; rP\[o \+ 5\] = RC\[c \+ 3\];/);
  assert.match(fx, /w = vR\.z \* \(1\.0 - k \* k\)/); assert.match(fx, /worn = night && lvl === 0,/); assert.match(fx, /if \(lvl >= 3\) EDGE3\.copy\(HEAT\[3\]\)\.lerp\(PALE, N\[FXN\.nuke\]\); ribU\.uA\.value = worn \? neon\.a : lvl >= 3 \? EDGE3 : HEAT\[lvl\]; ribU\.uB\.value = worn \? neon\.b : ribU\.uA\.value;/, 'U11: pale in THE NUCLEAR WORLD');
  assert.match(fx, /F\[17\] = now \+ RIBBON\.flash;/, 'a PERFECT: both white, from the frame it is counted'); assert.doesNotMatch(fx, /trails|TRAIL\b|uTail/, 'the light trails are gone');
  // THE PUFFS (U3, U5: none in a slide — a landing, a lost streak, the crash, a missed jump): few, comic, two flat tones, never the road's neon; flat on the deck
  assert.deepEqual({ ...PUFF, light: [...PUFF.light], shade: [...PUFF.shade] }, { most: 6, life: 0.5, light: [0x8e7bb8, 0xfff1dc], shade: [0x4a3d73, 0xb9a3d6] });
  assert.match(fx, /if \(now < PB\[i\]\) return;\s*PB\[i\] = now \+ life; I\[2\]\+\+;/, 'never more than six at once');
  { const slide = fx.slice(fx.indexOf('const sliding = run === 1'), fx.indexOf('const lat = d[DR.lat]')); assert.ok(slide.length > 500); assert.doesNotMatch(slide, /puff\(|emit\(|C_SMOKE|C_PUFF/i, 'U5: a slide makes no smoke, only its ribbons'); }
  // (U3's fresh eyes: the width eased twice, so a tapped slide draws one smooth outline)
  assert.ok(fx.includes('const wide = F[14] + (F[13] - F[14]) * e;') && fx.includes('Math.min(1, dt * (forced ? 30 : RIBBON.ease))'), 'the width is eased twice');
  // THE RULE: nothing ever covers the road ahead — smoke + flame are born at the car's rear, embers beside the deck or below it
  assert.match(fx, /const ha = C\.ph\[m\] \* RAD_A, side = rnd\(\) < 0\.5 \? -1 : 1, off = \(C\.pw\[m\] \/ FP \+ 3\.4 \+ rnd\(\) \* 13\) \* side;/, 'an ember: outside the barrier of ITS piece of road');
  assert.match(fx, /tz = car\.tail\[0\]\[2\] - JETS\.root,/, 'the jets: their root tucked under the bumper'); assert.match(fx, /uBack\.value\.set\(-P\[3\], P\[2\]\)/, '… straight back from the car'); assert.match(fx, /uGo\.value\.set\(-P\[4\] \/ v, -P\[5\] \/ v\)/, '… the tip to where it came from');
  assert.match(fx, /fragmentShader: SPRITE_F, uniforms: spriteU, fog: false, side: THREE\.DoubleSide,/, 'a FLAT sprite (a ring) lies face down as its quad is laid: both sides are drawn');
  // the camera shake is tiny, and none with the calm camera / reduced motion
  for (const [, v] of fx.matchAll(/F\[23\] = Math\.max\(F\[23\], ([\d.]+)\);/g)) assert.ok(Number(v) <= 0.2, `a backfire's kick: ${v}`);
  assert.match(fx, /N\[FXN\.kick\] = calm \|\| reduced \? 0 : F\[23\];/);
  // behind the opening: the atlas uploaded with the rest, a sprite in the air for the warm frames, every emitter run hot
  assert.match(view, /jobs\.push\(loadPicture\(`\$\{FX_URL\}\$\{FX_FILE\}\?v=\$\{FX_REV\}`\)\.then\(im => \{ fxTex = upload\(im, false, false, false\); fx\.atlas\(fxTex\); \}, \(\) => \{\}\)\);/);
  assert.match(view, /prime\(on, idx\) \{\s*const k0 = [^\n]*\n\s*fx\.prime\(on\);/); assert.match(fx, /for \(let i = 0; i < 40; i\+\+\) \{ pop\(i & 3\); popPlan\(i, i \* 7, i % 5, PLAN\); crashPose\(i \/ 40, CS, POSE\); \}/);
  assert.match(fx, /coolPuff\(\); reach\(1 \+ \(i % 3\), false\); star\(0, 0, 0, 0, paintOf\(\)\); setJets\(1 \+ \(i % 3\), 5\); \} jets\.visible = PARTS;/, 'U5: the jets\' program, the ring\'s, the star\'s + the pieces\' branches too');
  // ZERO GARBAGE IN PLAY: the frame's emitters make no list, record, closure, spread or string
  const body = (from, to) => fx.slice(fx.indexOf(from), fx.indexOf(to, fx.indexOf(from)));
  for (const [name, src] of [['update', body('    update(d, roadH, pair) {', '    prime(on) {').slice(30)], ['emit … burst', body('  function rnd() {', '  const WHITE = {')], ['the throw + the star', body('  function clearOfRoad(x, z, idx) {', '  return fx;')]]) {
    assert.ok(src.length > 600, `${name} found`);
    assert.doesNotMatch(src, /=>|\bnew \w|\[\s*\.\.\.|\{\s*\.\.\.|`|\.map\(|\.filter\(|\.slice\(|\.push\(|\.subarray\(|Object\.\w+\(|JSON\./, `${name}: no closure, no new, no spread, no template, no list method`);
    assert.doesNotMatch(src, /=\s*\[[^\]]|=\s*\{[^}]/, `${name}: no list / record literal`);
  }
  // THE FIRE off = the A/B (P2C's picture): the events + the crash's pose still run
  assert.match(view, /const FX_ON = fxOn !== false, CHASE = FX_ON && chase !== false, REDUCED = !!reduced;/); assert.match(lab, /fx: AB\.fire, chase: AB\.chase, reduced: REDUCED, road: ROAD, gpu: GPU_OLD \? 'p3a' : '', soft: pinSoft, parts: AB\.parts, skid: AB\.skid, clouds: AB\.clouds, water: AB\.water, cardBurst: q\.get\('cardburst'\) !== '0', bridgeAhead: q\.get\('bridge'\) !== 'old' \}\);/);
  // (P4A: THE FIRE whole off is `?fire=0` now — P3A's old `?fx=0`; `?fx=0` = the sprites alone)
  assert.match(lab, /parts: !off\('fx'\), fire: !off\('fire'\), chase: !off\('chase'\),/); assert.match(lab, /const off = k => q\.get\(k\) === '0';/);
  // the shared numbers the view reads back are a typed record
  assert.equal(new Set(Object.values(FXN)).size, Object.keys(FXN).length); assert.equal(Math.max(...Object.values(FXN)), FXN.n);
});

test('THE MOMENTS (as source): THE CHASE LIGHTS, THE POP-UP HEADLIGHTS, YOUR BEST, PERFECT on the page, the GEAR UP\'s shockwave, the crash\'s card', () => {
  const fx = code(`${SW}fx.js`), view = code(`${SW}view.js`), lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), car = code(`${SW}car.js`), css = read('css/sideways-lab.css');
  // THE CHASE LIGHTS: the tube on the side of the corner that comes NEXT (the course's own `ps`) pulses toward it
  assert.match(view, /\{ const al = k \* STEP_M, ps = C\.ps\[k < 0 \? 0 : k & MASK\], c8 = slot \* 8;/, 'a tube\'s vertex: the metres along + the next corner\'s side');
  assert.match(view, /float mine = swSide\.x \* step\(vCh\.y, -0\.5\) \+ swSide\.y \* step\(0\.5, vCh\.y\);/, 'the LEFT tube for a left corner, the right one for a right');
  assert.match(view, /fract\(vCh\.x \/ \$\{CHASE_M\.toFixed\(1\)\} - uT \* \$\{CHASE_HZ\.toFixed\(1\)\}\)/, 'the pulses run UP the road (toward the corner)');
  assert.match(view, /const chaseU = \{ value: CHASE \? 1 : 0 \}/);
  // THE POP-UP HEADLIGHTS: the model's light pods ARE separate pieces — hinged, turned by the view; the lights snap on; day: they stay down
  assert.match(car, /pods\.position\.set\(0, E\.hinge\[0\], E\.hinge\[1\]\); add\(pods, geo\(\['pods'\], \[2\]\), paint\)/);
  assert.match(car, /export const POD_DOWN = -0\.36;/); assert.match(view, /car\.pods\.rotation\.x = \(1 - FN\[FXN\.pods\]\) \* POD_DOWN;/);
  assert.match(fx, /if \(run === 0\) \{ F\[24\] = 0; N\[FXN\.head\] = 0; F\[6\] = -1; \}\s*else if \(!night\) \{\s*const w = N\[FXN\.headDay\], up = w > 0\.02 \? 1 : 0;[\s\S]{0,160}N\[FXN\.head\] = w \* F\[24\];/, 'down on the start line, and all day under a clear sky (U7: up in bad weather, as bright as the zone asks)');
  assert.match(fx, /const u = Math\.min\(1, t \/ 0\.26\)/, 'the flip: a quarter of a second'); assert.match(fx, /N\[FXN\.head\] = t < 0\.2 \? 0 : t < 0\.26 \? \(t - 0\.2\) \/ 0\.06 \* 1\.9 : 1 \+ 0\.9 \* Math\.exp\(-\(t - 0\.26\) \* 9\);/, 'the lights snap on — over-bright for a moment; all of it under a second');
  assert.match(view, /car\.beam\.x = dout < 0\.5 \? Math\.min\(1, headK \+ dayK\) : 0; car\.beam\.z = night \|\| inCity > 0\.5 \? 0 : 1;/, 'the beams take the lights\' own factor (out: none)');
  // YOUR BEST: a gold line at the best run's distance (per device), drawn by the road's own shader; passing it flashes the road ahead
  assert.match(view, /float line = \(1\.0 - smoothstep\(0\.3, 0\.44, bd\)\) \* onRoad, halo = exp\(-bd \/ 2\.4\) \* onRoad \* \(0\.3 \+ 0\.7 \* uNight\);/);
  assert.match(view, /smoothstep\(-2\.0, 6\.0, ahb\) \* exp\(-max\(ahb, 0\.0\) \/ 70\.0\)/, 'the flash lies AHEAD of the car');
  assert.match(lab, /v\.best\(bestByC > 0 \? -1 : bestM >= BEST_MIN \? START_AT \+ bestM \* PER_M : -1\);/);   // (FIX B — Group 3: the distance is the fallback; by corners: bestFind) assert.match(lab, /if \(r\.distance > bestM\) bestM = r\.distance;\s*if \(o\.best && o\.best\.write\) \{ try \{ o\.best\.write\(best, bestM\); \}/);
  assert.match(lab, /write\(c, m\) \{ try \{ localStorage\.setItem\('sw:lab:best', String\(c\)\); localStorage\.setItem\(BEST_KEY, String\(m\)\); \}/, 'the lab keeps it in this browser');
  // PERFECT on the page: the word under the score for under a second (opacity + transform only, never a layout read), a tally, the OUT card's line
  assert.match(lab, /if \(K\.pf !== shownPf\) \{ shownPf = K\.pf; HM\[PF_AT\] = N\[CLOCK\]; if \(HUD_DOM\) \{ tallyEl\.textContent = String\(shownPf\) \+ ' PERFECT'; pfEl\.dataset\.k = shownPf & 1 \? 'a' : 'b'; N\[DOM_AT\] = performance\.now\(\); \} \}/, 'P4B: the GL HUD flashes it (its keyframes) — `?hud=dom` = P4A\'s page writes');
  const dur = [...css.matchAll(/\.sw-pf\[data-k='[ab]'\] \{ animation: sw-pf-[ab] ([\d.]+)s/g)].map(m => Number(m[1]));
  assert.equal(dur.length, 2); assert.ok(dur.every(d => d < 1), `the flash lasts ${dur[0]} s — under a second`);
  for (const kf of [...css.matchAll(/@keyframes sw-pf-[ab] \{([^@]*?)\}\s*(?=@|\.|\/\*|\})/g)]) assert.doesNotMatch(kf[1].replace(/opacity|transform|scale\([\d.]+\)|[\d.%{};:\s]/g, ''), /\w/, 'opacity + transform only');
  assert.doesNotMatch(lab, /offsetWidth;\s*\w+\.classList\.add|void \w+\.offset/, 'no layout read to restart it');
  // (THE WEATHER ZONES — GROUP 4: TWO lines — "3 CORNERS · 2 PERFECTS · BEST STREAK 3" on one ran off both edges of the card at 390)
  assert.match(lab, /outCap\.firstChild\.textContent = `\$\{r\.corners\} CORNER\$\{r\.corners === 1 \? '' : 'S'\} · \$\{r\.perfects\} PERFECT\$\{r\.perfects === 1 \? '' : 'S'\}`; outCap\.lastChild\.textContent = r\.streak >= STREAK\.at\[0\] \? `BEST STREAK \$\{r\.streak\}` : '';/, 'the OUT card: N CORNERS · M PERFECTS, and under it (P4D) BEST STREAK n from HOT');
  // GEAR UP: THE BIG BANG at once, the shockwave rings through the clouds BELOW the deck, the wave + the sky's fade (the view's)
  assert.match(fx, /const nt = nightU\.value > 0\.5, k = nt \? 1 : 0\.4;\s+ring\(P\[0\], -26, P\[1\] - 8, 5, 64, 1\.7, nt \? neon\.a : SEA_CREAM, 1\.0 \* k, 0\); ring\(P\[0\], -26, P\[1\] - 8, 5, 58, 1\.7, nt \? neon\.b : SEA_CREAM, 0\.95 \* k, 0\.24\);/, 'in the NEW pair\'s colours, 26 m under the road, a little ahead of the car (U7: by day one cream, over open water)');
  // THE CRASH on the page: the engine has stopped, the picture carries on; the card after 1.5 s — or at a tap
  assert.match(lab, /setState\('crash'\); N\[OUT_AT\] = performance\.now\(\); N\[CLOCK_OUT\] = N\[CLOCK\];/); assert.match(lab, /const setState = s => \{ state = s; el\.dataset\.state = s; if \(s !== 'run' && inputOn\) letGo\(\); if \(ilog\) ilog\.show\(s === 'out' \|\| s === 'end'\); el\.classList\.toggle\('sw-noscore', scoreOff\(\)\); \};/);
  assert.match(lab, /N\[CLOCK\] \+= dt \/ 1000 \* \(state === 'crash' && !REDUCED \? crashScale\(\(now - N\[OUT_AT\]\) \/ 1000\) : 1\);/, 'the slow motion is the whole picture\'s clock');
  assert.match(lab, /if \(now - N\[OUT_AT\] >= \(REDUCED \|\| capped \? 600 : CRASH\.card \* 1000\)\) showCard\(\);/, 'P4B: THE CAP (no crash) shows its card at once');
  assert.match(lab, /const REDUCED = typeof matchMedia === 'function' && matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches;/);
  assert.match(view, /\(REDUCED \? 0 : FN\[FXN\.drop\] \* DROP_K\)\);/, 'the camera watches the drop (never with reduced motion)');
  assert.match(view, /const cr = dout > 0\.5 && !REDUCED \? Math\.min\(1, d\[DRAWN\.ot\] \/ 0\.3\) : 0, crk = cr \* cr \* \(3 - 2 \* cr\);/, '… and lets go of the road ahead: it stays over the car');
  assert.match(view, /if \(uBreak\.z > 0\.0\) \{ float bd = distance\(vXZ, uBreak\.xy\);/, 'the barrier\'s tube is broken where the car went through');
  // the title's pair is the run's first (scenery.js#NEON_TITLE): the flame on the start line is a warm one
  assert.deepEqual([...NEON_TITLE].map(k => NEONS[k].name), ['SUNSET', 'GOLD RUSH', 'EMBER']);
});

test('THE EVENTS (3B\'s sounds hang on them): ONE bus — fx.on(name, fn); a payload is one object a name, reused', () => {
  const fx = code(`${SW}fx.js`), lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), doc = read('docs/sideways.md');
  assert.deepEqual([...EVENTS], ['popups', 'slide', 'pop', 'scrape', 'perfect', 'gear', 'best', 'crash', 'fall', 'splash', 'near', 'hit', 'streak', 'jump', 'land', 'chase', 'escape', 'wreck', 'gem', 'brake', 'mark'], 'v13: + THE GRAB (a gem) + a semi’s AIR BRAKE · P4C: + TRAFFIC’s near miss + its hit · P4D: + HOT STREAK · 7A: + the launch + the touchdown · 7B: + THE COP CHASE (lit · escaped) · v12: + THE WRECK (THE SHAKE — the view fires it at his hit)');
  assert.match(fx, /on\(name, fn\) \{ const c = EVN\[name\]; if \(c == null \|\| typeof fn !== 'function'\) return \(\) => \{\}; handlers\[c\]\.push\(fn\);/, 'fx.on → its off()');
  assert.match(fx, /const EV = \{ popups: \{\}, slide: \{ on: false \}, pop: \{ i: 0, n: 0, big: false, size: 0, cls: 0, hold: 0, peak: 0, snd: 0 \}, scrape: \{ on: false, side: 0 \}, perfect: \{ n: 0, tick: 0 \}, gear: \{ stage: 0, tick: 0, pair: 0, big: false \}, best: \{ m: 0 \}, crash: \{ side: 0, gap: false, cop: false \}, fall: \{\}, splash: \{\}, near: \{ side: 0, kind: 0 \}, hit: \{ kind: 0 \}, streak: \{ level: 0, was: 0, how: 0, demo: false, mark: 0 \}, jump: \{\}, land: \{\}, chase: \{ id: -1 \}, escape: \{ wreck: false \}, wreck: \{ side: 0 \}, gem: \{ n: 0 \}, brake: \{\}, mark: \{ n: 0 \} \};/);
  // every event is fired where its moment is
  for (const e of ['E_POPUPS', 'E_SLIDE', 'E_POP', 'E_SCRAPE', 'E_PERFECT', 'E_GEAR', 'E_BEST', 'E_CRASH', 'E_FALL', 'E_SPLASH']) assert.ok(fx.includes(`fire(${e})`), `${e} is fired`);
  assert.match(fx, /EV\.pop\.i = QI\[i\]; EV\.pop\.n = QN\[i\]; EV\.pop\.size = QS\[i\]; EV\.pop\.big = QS\[i\] >= POP\.big; EV\.pop\.cls = I\[19\]; EV\.pop\.snd = snd; I\[15\]\+\+; fire\(E_POP\);/, 'an event a POP: which of its burst, how big, whose burst, heard as what');
  assert.match(fx, /function burst\(cls, tick\) \{\s*if \(I\[4\] > 0 && I\[19\] >= BURST\.perfect && cls < BURST\.perfect\) return false;\s*const n = popPlan\(C \? C\.sd : 1, tick, cls, PLAN\), t0 = timeU\.value;\s*I\[4\] = 0; I\[19\] = cls;/, 'a new burst REPLACES what was still queued of the last one (bursts never run into each other) — but a release never cuts THE BIG BURST short');
  assert.match(fx, /if \(scr !== was\) \{ I\[8\] = scr \? side : 0; EV\.scrape\.on = scr; EV\.scrape\.side = side; fire\(E_SCRAPE\); \}/, 'scrape: its start + its stop');
  assert.match(fx, /EV\.gear\.stage = d\[DR\.gears\]; EV\.gear\.tick = tick; EV\.gear\.pair = pair; EV\.gear\.big = bigGear\(d\[DR\.stage\]\); burst\(BURST\.gear, tick\); shoot\(JETS\.big\);/, 'gear: fired in the frame that draws the car\'s gearTick — the punch');
  assert.match(lab, /api\.view = view; api\.fx = view\.fx;/, 'the lab hands the bus out'); assert.match(lab, /const hook = o\.hook \? \(window\[o\.hook\] = api\) : null;/); assert.match(lab, /hook: '__sw'/);
  // the doc names every event + its payload
  const sec = doc.slice(doc.indexOf('## THE EVENTS'));
  assert.ok(sec.length > 800, 'docs/sideways.md "THE EVENTS"');
  for (const e of EVENTS) assert.ok(sec.includes(`\`${e}\``), `the doc names \`${e}\``);
});
