// SIDEWAYS — THE WEATHER ZONES (Dec 17 — docs/sideways.md "THE WEATHER ZONES"; THE DISTRICTS' test, Dec 16, redone): the pure half — WHICH
// zone a stage is, THE MOMENT's stages, the end card's REACHED line + the share's ONE stat line (the daily's too), the old words as
// aliases, THE FAIRNESS RULE's numbers (the mist's ceiling over the road, the cars cut out of it, the flakes thin over the lane ahead,
// the flash's ceiling), THE WEATHER STOPS DEAD AT THE PORTAL, the tunnel's colours + THE DAY TUBE (the night's numbers untouched), NO
// STROBING (the lightning + every pulse: slow + smooth), LOOK ONLY (the rule files never read a zone), the built roadside props GONE,
// the assets (six skies, four sounds — never an .exr, never a backup sky) + the credits.
// The browser's half (every zone on a real page, THE FAIRNESS RULE off the picture, the fps): tests/integration/sideways-weather.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { DISTRICTS, TUNNEL_FROM, ALIASES, districtOf, districtFrom, enters, reachedLine, reachedShort, statLine, tunnelLight, TUNNEL_LIGHTS, TUNNEL_DAY, CALM, breathe, BOLT, boltAt, boltLight, DST, BEATS, CLEAR, FOG, SNOW, STORM, TUNNEL } from '../js/games/sideways/districts.js';
import { DISTRICT_SKY, DISTRICT_SOUND, DISTRICT_REV } from '../js/games/sideways/district-data.js';
import { LATE, STORM_SND, ECHO, SOUNDS, ENGINE, gainOf } from '../js/games/sideways/sounds.js';
import { SOUND_DATA } from '../js/games/sideways/sound-data.js';
import { SKY, SKY_W, SKY_H } from '../js/games/sideways/sky-data.js';
import * as DVIEW from '../js/games/sideways/district-view.js';
import { STAGES, COL, JUMP, CHASE } from '../js/games/sideways/tuning.js';
import { endWords, perfectsLine } from '../js/games/sideways/logic.js';
import { DAY_ONLY } from '../js/games/sideways/world.js';

const { portalTemplate, PORTAL_TINT, TUN, TUBE, RAIN, SNOWFALL, MIST, FLASH, fogNoise } = DVIEW;
// (cars.js is a VIEW's file — it imports three.js: its numbers are read off its source)
const carsSrc = readFileSync(new URL('../js/games/sideways/cars.js', import.meta.url), 'utf8');
const numsOf = (name, src = carsSrc) => { const m = new RegExp(`export const ${name} = Object\\.freeze\\((\\{[^;]*\\})\\);`).exec(src); if (!m) throw new Error(`${name} not found`); return Function(`return ${m[1]};`)(); };
const SPRAY = numsOf('SPRAY'), FOG_LAMP = numsOf('FOG_LAMP'), LAMP = numsOf('LAMP');
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const SW = 'js/games/sideways/';

test('THE ZONES (U1 — sooner): CLEAR 1–2 (DOWNTOWN as ever) · NEON FOG 3–4 · SNOW 5–7 · THE STORM 8–15 · THE TUNNEL CITY 16 + — THE FINAL ZONE, no loop back', () => {
  assert.deepEqual(DISTRICTS.map(d => [d.id, d.name, d.short, d.from]), [['clear', 'DOWNTOWN', 'DOWNTOWN', 0], ['fog', 'NEON FOG', 'THE NEON FOG', 2], ['snow', 'SNOW', 'THE SNOW', 4], ['storm', 'THE STORM', 'THE STORM', 7], ['tunnel', 'THE TUNNEL CITY', 'THE TUNNEL CITY', 15]]);
  assert.deepEqual([CLEAR, FOG, SNOW, STORM, TUNNEL], [0, 1, 2, 3, 4]);
  assert.equal(TUNNEL_FROM, DISTRICTS[TUNNEL].from);
  const want = s => (s < 2 ? 0 : s < 4 ? 1 : s < 7 ? 2 : s < 15 ? 3 : 4);
  for (let s = 0; s < 400; s++) assert.equal(districtOf(s), want(s), `stage ${s + 1}`);
  // (a run past the tunnel stays inside: stage 26 — the traffic's floor — 100, 1,000)
  for (const s of [25, 26, 99, 999, 1e6]) assert.equal(districtOf(s), TUNNEL);
  // (never a throw, never off the table: what a drawn record or a judge's row could ever hold)
  for (const s of [-1, -40, NaN, undefined, null, '', 'x', 4.9, Infinity]) assert.ok(districtOf(s) >= 0 && districtOf(s) <= 4, String(s));
  assert.equal(districtOf(1.9), 0); assert.equal(districtOf('3'), 1);
  // what the road does where a zone begins: the FOG at the first stage a JUMP can lie on; the late game's ramp in THE STORM; the traffic's floor in the Tunnel (26)
  assert.equal(DISTRICTS[FOG].from, JUMP.from); assert.equal(districtOf(JUMP.from - 1), CLEAR);
  assert.equal(districtOf(CHASE.lateFrom), STORM); assert.equal(districtOf(26 - 1), TUNNEL);
  // NO OTHER FILE keeps a stage number of its own: the picture's code asks TUNNEL_FROM
  for (const f of ['view', 'district-view', 'world', 'stage', 'sfx', 'hudgl']) assert.ok(!/(?:\bst|[sS]tage|I\[3\]|T\.from)\s*(?:[<>=!]=*)\s*(?:1[4-9]|2[01])\b/.test(read(`${SW}${f}.js`).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')), `${f}.js: a hard-coded stage`);
  assert.ok(STAGES.length >= 26, 'v12\'s table reaches the tunnel');
});

test('THE MOMENT: a zone is announced on the ONE GEAR UP that enters it (stages 3 · 5 · 8 · 16) — CLEAR never, a stage inside one never; the switch\'s words + the old ones', () => {
  const at = []; for (let s = 0; s < 60; s++) if (enters(s)) at.push([s, enters(s)]);
  assert.deepEqual(at, [[2, 1], [4, 2], [7, 3], [15, 4]]);
  assert.equal(enters(0), 0); assert.equal(enters(-3), 0); assert.equal(enters(NaN), 0);
  // the switch: ?district=clear|fog|snow|storm|tunnel → the stage a run starts in — and THE DISTRICTS' words (Dec 16) still open their bands
  assert.deepEqual(['clear', 'fog', 'snow', 'storm', 'tunnel'].map(districtFrom), [0, 2, 4, 7, 15]);
  assert.deepEqual(['downtown', 'docks', 'desert'].map(districtFrom), [0, 2, 4], 'every link the owner was given keeps working');
  assert.deepEqual(ALIASES, { downtown: 'clear', docks: 'fog', desert: 'snow' });
  for (const w of ['', 'FOG', 'DOCKS', 'moon', '__proto__', 'constructor', 'toString', 'hasOwnProperty', undefined, null, 7]) assert.equal(districtFrom(w), -1, String(w));
  const st = read(`${SW}stage.js`);
  assert.match(st, /if \(!CLOCKED\) \{ const f = districtFrom\(q\.get\('district'\) \|\| ''\); if \(f > 0\) over\.from = f; \}/, 'the switch is never a clocked run\'s (a counted run is the table\'s)');
  assert.match(st, /const e = enters\(K\.stage \+ T\.from\)/, 'the name is shown from the run\'s own stage');
  // every name fits a phone: two lines at the most, each ≤ 10 letters (GEAR UP's style, 33 px at 390)
  for (const d of DISTRICTS.slice(1)) { const w = d.name.split(' '), a = w.slice(0, 2).join(' '), b = w.slice(2).join(' '); assert.ok(a.length <= 10 && b.length <= 10, d.name); }
});

test('BRAGGING: the end card\'s ONE line "REACHED THE SNOW" (the judge\'s own stage, the zone\'s own name) — nothing in CLEAR; the share folds it into ITS ONE STAT LINE', () => {
  assert.equal(reachedLine(0), ''); assert.equal(reachedLine(1), '');
  assert.equal(reachedLine(2), 'REACHED THE NEON FOG'); assert.equal(reachedLine(6), 'REACHED THE SNOW'); assert.equal(reachedLine(14), 'REACHED THE STORM');
  assert.equal(reachedLine(15), 'REACHED THE TUNNEL CITY'); assert.equal(reachedLine(31), 'REACHED THE TUNNEL CITY');
  for (const bad of [undefined, null, NaN, -1, 'x']) assert.equal(reachedLine(bad), '');
  assert.equal(reachedShort(5), 'THE SNOW'); assert.equal(reachedShort(3), 'THE NEON FOG');
  for (const d of DISTRICTS.slice(1)) assert.ok(reachedLine(d.from).length <= 24 && /^REACHED THE /.test(reachedLine(d.from)), reachedLine(d.from));
  // the share: ONE line — the run's own stat, the district, NEW BEST (never a second line)
  assert.equal(statLine(perfectsLine(12), 1, false), perfectsLine(12));
  assert.equal(statLine(perfectsLine(12), 5, false), `${perfectsLine(12)} · THE SNOW`);
  assert.equal(statLine(perfectsLine(12), 22, true), `${perfectsLine(12)} · THE TUNNEL CITY · NEW BEST`);
  assert.ok(!statLine('A', 20, true).includes('\n'));
  // the end card reads the JUDGE's row (`g` — director.js#scoreNode: v.stage), never the phone's own memory of the run
  assert.match(read(`${SW}director.js`), /g: v\.stage/);
  const fin = read(`${SW}final.js`), es = read(`${SW}endscreen.js`), card = read(`${SW}card.js`), share = read(`${SW}share.js`);
  assert.match(fin, /reached: unproven \? -1 : r\.g/, 'final.js hands the judged stage to the card');
  assert.match(es, /reachedLine\(reached\)/); assert.match(card, /statLine\(/); assert.match(share, /stage: whole\(r\.g\)/);
  assert.ok(endWords('out') !== undefined);
});

test('THE TUNNEL CITY\'s LIGHT: a colour pair a stage from its first, never the same twice running; white-gold by day', () => {
  assert.ok(TUNNEL_LIGHTS.length >= 5);
  for (let s = TUNNEL_FROM; s < 200; s++) { const a = tunnelLight(s), b = tunnelLight(s + 1); assert.ok(a && b && (a.a !== b.a || a.b !== b.b), `stage ${s + 1} → ${s + 2}`); assert.notEqual(a.a, a.b); }
  assert.equal(tunnelLight(TUNNEL_FROM), TUNNEL_LIGHTS[0]); assert.equal(tunnelLight(TUNNEL_FROM + TUNNEL_LIGHTS.length), TUNNEL_LIGHTS[0]);
  assert.ok(tunnelLight(3) && tunnelLight(-5) && tunnelLight(NaN), 'never off the list');
  for (const c of [TUNNEL_DAY.a, TUNNEL_DAY.b]) { const r = c >> 16, g = c >> 8 & 255, b = c & 255; assert.ok(r > 240 && g > 200 && b > 100 && r >= g && g >= b, 'white-gold'); }
  assert.ok(BEATS.night > 0.4 && BEATS.night < 0.8 && BEATS.day > 0.4 && BEATS.day < 1);
});

test('NO STROBING — every pulse slow + smooth: the strips\' breath is a raised cosine; LIGHTNING at most once every few seconds, a slow swell, never a step', () => {
  // the breath: 1 … 1 − CALM.breathe, a beat's period, no step (its steepest change over a 120th of a beat is tiny)
  let lo = 9, hi = -9, step = 0;
  for (let i = 0; i <= 2400; i++) { const p = i / 1200, v = breathe(p); lo = Math.min(lo, v); hi = Math.max(hi, v); step = Math.max(step, Math.abs(breathe(p + 1 / 120) - v)); assert.ok(Math.abs(breathe(p + 1) - v) < 1e-9); }
  assert.ok(Math.abs(hi - 1) < 1e-6 && Math.abs(lo - (1 - CALM.breathe)) < 1e-4 && CALM.breathe <= 0.3, `the strips breathe ${lo.toFixed(2)} … ${hi.toFixed(2)}`);
  assert.ok(step < 0.012, `the breath's steepest 120th of a beat: ${step.toFixed(4)}`);
  assert.equal(breathe(-0.25), breathe(0.75));
  // a bolt's light: 0 before it, 0 … 1, back to 0 — and never faster than CALM.rise for a whole swell (a strobe is a step)
  assert.equal(boltLight(0), 0); assert.equal(boltLight(-1), 0);
  let top = 0, steep = 0, was = 0;
  for (let i = 1; i <= 4000; i++) { const t = i / 1000, v = boltLight(t); assert.ok(v >= 0 && v <= 1, `${t}: ${v}`); top = Math.max(top, v); steep = Math.max(steep, Math.abs(v - was) * 1000); was = v; }
  assert.ok(top > 0.9 && boltLight(BOLT.again + 0.1 + BOLT.fall + 0.01) < 1e-9 && boltLight(3.9) === 0, `a bolt swells to ${top.toFixed(2)} and is gone in ${(BOLT.again + 0.1 + BOLT.fall).toFixed(1)} s`);
  assert.ok(BOLT.rise >= CALM.rise && steep <= 1.5 / CALM.rise + 1e-6, `its steepest second: ${steep.toFixed(1)} of light — a whole swell never takes under ${CALM.rise} s (${BOLT.rise} s here)`);
  // AT MOST ONE EVERY FEW SECONDS: an hour of clock on many seeds — one bolt a window, never two closer than 4 s; the thunder comes after it
  const B = new Float64Array(4);
  for (const seed of [1, 7, 99991, 123456789, 0, -5]) {
    let last = -1e9, n = 0;
    for (let w = 0; w < 400; w++) {
      boltAt(w * BOLT.every + 0.01, seed, B);
      const again = boltAt(w * BOLT.every + BOLT.every - 0.01, seed, new Float64Array(4));
      assert.equal(again[0], B[0], 'one bolt a window, the same all window long');
      assert.ok(B[0] >= w * BOLT.every && B[0] + BOLT.again + 0.1 + BOLT.fall <= (w + 1) * BOLT.every + 1e-9, 'a bolt lives + dies inside its own window');
      assert.ok(B[0] - last >= 4, `two bolts ${(B[0] - last).toFixed(2)} s apart (seed ${seed})`);
      assert.ok(B[1] >= 0 && B[1] <= 1 && B[2] >= BOLT.thunder[0] && B[2] <= BOLT.thunder[1] && B[3] >= 0.6 && B[3] <= 1);
      last = B[0]; n++;
    }
    assert.equal(n, 400);
  }
  assert.ok(BOLT.every >= 6, 'a few seconds, at the least');
  // the rings + a window: a ring every 48 m, a window to the city a second or so at the tunnel's speeds
  assert.equal(CALM.ring, 48); assert.ok(TUN.win / 40.5 > 1 && TUN.win / 40.5 < 1.6 && TUN.winEvery >= 300, `a window = ${(TUN.win / 40.5).toFixed(2)} s at the top speed`);
  // the view's pulses are these functions (never a square wave of its own)
  const dv = read(`${SW}district-view.js`);
  assert.match(dv, /wallU\.uPulse\.value = reduced \? 0\.9 : breathe\(ph\)/); assert.match(dv, /boltLight\(dtb\)/);
  assert.ok(!/step\([^)]*fract\([^)]*uT/.test(dv), 'no on / off flash on the clock in the zones\' shaders');
  // THE FLASH on the whole screen is the same bolt's light (never a second clock): its level = the bolt's × its ceiling; a flake's twinkle is a slow sine of its own (≤ 9 rad/s: under 1.5 Hz)
  assert.match(dv, /flashU\.uF\.value\.set\(fl \* FLASH\.k\[night \? 0 : 1\], BO\[1\]\);/);
  assert.match(dv, /sin\(uT \* \(5\.0 \+ 4\.0 \* h1\) \+ h2 \* 60\.0\)/);
});

test('LOOK ONLY: the rules never read a zone — the engine, the course, the traffic, the judge + the proof do not import one', () => {
  for (const f of ['tables', 'tuning', 'course', 'engine', 'bot', 'traffic', 'streak', 'proof', 'logic', 'match', 'director', 'carsee', 'signature', 'sigline', 'ghosts', 'matchsim']) {
    const s = read(`${SW}${f}.js`);
    assert.ok(!/district/i.test(s), `${f}.js never names a district`);
  }
  for (const f of ['api/_lib/sideways.js', 'api/_lib/swrun-pure.js']) assert.ok(!/district/i.test(read(f)), `${f}: the server's judge never names a district`);
  // (the pure module itself: no DOM, no three.js, no clock, no dice of its own)
  const d = read(`${SW}districts.js`);
  assert.ok(!/from 'three'|document\.|window\.|Date\.now|performance\.now|Math\.random/.test(d));
  assert.match(d, /^\/\/ SIDEWAYS — THE WEATHER ZONES/);
  assert.deepEqual(Object.keys(DST), ['d', 'rain', 'thunders', 'thK', 'thPan', 'inside', 'flash', 'fog', 'snow', 'n']); assert.equal(DST.n, 9);
  // NOTHING IS LOADED IN A RUN: the look's three district skies are warmed with its own four (the view's warm awaits them)
  assert.match(read(`${SW}view.js`), /for \(const j of DV\.warm\(l\)\) jobs\.push\(j\);\s*await Promise\.all\(jobs\);/);
  assert.match(read(`${SW}district-view.js`), /warm\(look\) \{ return \[1, 2, 3\]\.map\(d => ask\(look, d\)\); \}/);
});

test('THE ROADSIDE PROPS ARE GONE (the owner: "they don\'t read and look cheap") — the city\'s towers in every zone; THE PORTAL stays, never over the road', () => {
  const dv = read(`${SW}district-view.js`), view = read(`${SW}view.js`), world = read(`${SW}world.js`);
  for (const word of ['DOCK_SHAPES', 'MESA_SHAPES', 'DOCK_TINTS', 'MESA_TINTS', 'roadsideSets', 'uOrb', 'crane', 'gantry', 'mesa', 'dune', 'container']) {
    assert.ok(!new RegExp(word, 'i').test(dv), `district-view.js: no "${word}"`);
    assert.ok(!new RegExp(`\\b${word}`, 'i').test(view), `view.js: no "${word}"`);
  }
  assert.equal(DVIEW.roadsideSets, undefined);
  // (the towers' own templates in every slot — a zone never swaps a shape in)
  assert.match(view, /const T = TT\.T\[SC\[TWR\.kind\]\];/);
  assert.match(view, /ti = SC\[TWR\.tint\] \* 9, ne = SC\[TWR\.neon\] \* 6;/);
  assert.ok(/export const bakeShape/.test(world), 'world.js#bakeShape stays: the portal is baked with it');
  // THE PORTAL: its mouth is wider than the deck (never a block over the road under the arch's clearance), within its blocks
  const o = STAGES[TUNNEL_FROM][COL.w] / 10 + 1.6 + 0.55, P = portalTemplate(o);
  assert.ok(P.n > 30 && P.n <= 96, `the portal: ${P.n} blocks`); assert.equal(PORTAL_TINT.length, 3);
  for (let b = 0; b < P.n; b++) {
    const m = P.m, q = b * 16, x = m[q + 12], y = m[q + 13], sx = Math.hypot(m[q], m[q + 1]), sy = Math.hypot(m[q + 4], m[q + 5]), flag = P.info[b * 4 + 3];
    const lowest = y - (Math.abs(m[q + 5]) + Math.abs(m[q + 1])) / 2, inner = Math.abs(x) - (Math.abs(m[q]) + Math.abs(m[q + 4])) / 2;
    // (a block is either OUTSIDE the deck — or over it, above a semi's roof: the car + the traffic drive under it)
    assert.ok(inner >= o - 0.4 || lowest >= 6.2, `the portal's block ${b}: ${inner.toFixed(1)} m from the centre line, its foot at ${lowest.toFixed(1)} m (the deck's edge: ${o.toFixed(1)})`);
    assert.ok(sx > 0 && sy > 0 && (flag === 0 || flag === 1 || Math.abs(flag - DAY_ONLY) < 0.01));   // (U7: the rock's foot in the water, by day)
  }
});

test('THE FAIRNESS RULE, in numbers: the mist never passes a third over the road + is cut out of every car; the flakes thin over the lane ahead; the flash adds a quarter of light at the most; lower tiers thin the weather first', () => {
  const dv = read(`${SW}district-view.js`), cars = read(`${SW}cars.js`), view = read(`${SW}view.js`);
  // THE MIST over the road band: floor … ceiling, both looks — a third at the very most; drawn BEFORE the cars' lamps, the fire + the rain
  for (const look of ['night', 'day']) { const [lo, hi] = MIST.road[look]; assert.ok(lo >= 0 && lo < hi && hi <= 1 / 3 + 1e-9, `the mist over the road by ${look}: ${lo} … ${hi}`); }
  assert.match(dv, /float a = uK \* mix\(uRoad\.x, uRoad\.y, d\)/, 'the mist\'s alpha is held between the two — nothing else scales it up');
  assert.match(dv, /stencilWrite: true, stencilFunc: THREE\.EqualStencilFunc, stencilRef: 0, stencilWriteMask: 0/, 'the mist is drawn only where NOTHING wrote the stencil');
  assert.match(dv, /mist\.renderOrder = 1\.5;/); assert.match(cars, /lamps\.renderOrder = 5;/);
  // … a car's own pixels are marked (its second value: the lamps' own test — "not 1" — still lets them through), as the road's edge, the ramp's chevrons, the lane call's arrows + your own car are
  assert.match(cars, /m\.stencilWrite = true; m\.stencilRef = 2; m\.stencilFunc = THREE\.AlwaysStencilFunc; m\.stencilZPass = THREE\.ReplaceStencilOp;/);
  assert.match(cars, /stencilWrite: true, stencilFunc: THREE\.NotEqualStencilFunc, stencilRef: 1, stencilWriteMask: 0/);
  assert.match(view, /for \(const m of \[topDayM, topNightM\]\) \{ m\.stencilWrite = true; m\.stencilRef = 1;/);
  assert.match(view, /for \(const m of \[ramp\.material, arrows\.material\]\) \{ m\.stencilWrite = true; m\.stencilRef = 1;/);
  // THE BANK lies UNDER the deck (the soft pass): it can never cross the road
  assert.ok(MIST.bankY < -2 && MIST.y > 0 && MIST.y < 3 && MIST.hi > MIST.y, 'the bank under the deck, the mist just over it');
  assert.match(dv, /bank\.position\.y = MIST\.bankY;[^\n]*soft\.add\(bank\);/);
  // THE SNOW: over the lane ahead only a third of the flakes are kept (each flake's own number decides — eased, no pop); the strip reaches up the road
  assert.ok(SNOWFALL.lane > 0 && SNOWFALL.lane <= 0.35 && SNOWFALL.laneM >= 45 && SNOWFALL.laneR[0] < SNOWFALL.laneR[1] && SNOWFALL.laneR[1] <= 0.16, `the lane ahead keeps ${SNOWFALL.lane} of the flakes for ${SNOWFALL.laneM} m`);
  assert.match(dv, /float lane = smoothstep\(uThin\.x, uThin\.y, swSeg\(sp, uLane\.xy, uLane\.zw\)\), keep = mix\(uThin\.z, 1\.0, lane\);/);
  assert.match(dv, /vA = clamp\(\(keep - h2\) \* 10\.0 \+ 1\.0, 0\.0, 1\.0\)/);
  assert.match(view, /sample\(didx \+ Math\.round\(SNOWFALL\.laneM \/ STEP_M\)\);/, 'the strip follows THE ROAD ahead (the course\'s own sample), not the car\'s nose');
  assert.ok(SNOWFALL.r <= 0.3 && SNOWFALL.streak <= 0.03, 'a flake is a small thing: a dot, a short streak');
  // THE FLASH: a bolt adds a quarter of light to a pixel at the most (the road's colours stay) — and only while a bolt is alight
  assert.ok(FLASH.k[0] <= 0.3 && FLASH.k[1] <= FLASH.k[0] && FLASH.hemi <= 0.6);
  assert.match(dv, /flash\.visible = fl > 0\.004 && softOn;/);
  // THE SPRAY: a pale plume on the DECK behind a car (never over a car: it is drawn with the lamps — after the cars, never on the road's edge)
  assert.ok(SPRAY.k[0] <= 1 && SPRAY.k[1] <= 1 && SPRAY.len >= 8 && LAMP.spray === 16 && FOG_LAMP.bloom > 0 && FOG_LAMP.day > 0 && FOG_LAMP.day <= 1);
  assert.match(cars, /lamp\(nl\+\+, x \+ fx \* \(lp\.zr - SPRAY\.len \/ 2 \+ 0\.6\), 0\.07,/, 'the plume lies on the deck, behind the tail');
  assert.equal(SPRAY.brake, 0.5); assert.match(cars, /sk \* fd \* \(PK\[o \+ 8\] === 3 \? SPRAY\.brake : 1\)/, 'U5: half of it while the semi brakes: his red shows');
  // LOWER TIERS THIN THE WEATHER FIRST (the soft level picks the count; the mist drops its second layer) — never the rule above
  for (const [name, n] of [['rain', RAIN.n], ['snow', SNOWFALL.n]]) assert.deepEqual([n.length, n[0] < n[1], n[1] < n[2], n[0] * 2.5 < n[2] + 1, n[2] <= 600], [3, true, true, true, true], `${name}: ${n.join(' · ')}`);
  assert.match(dv, /mistU\.uHi\.value\.set\(\(MIST\.hi - MIST\.y\) \/ Math\.max\(1, X\[1\] - MIST\.y\), lv > 0 \? 1 : 0\);/);
  assert.match(cars, /\(soft <= 0 \? 0 : soft === 1 \? 0\.6 : 1\)/);
  // THE NOISE the fog reads: made in code (never a file, never in a run), the same every time, and it TILES (no seam rolls across the road)
  const A = fogNoise(64), B = fogNoise(64);
  assert.equal(A.length, 64 * 64 * 4); assert.deepEqual(Array.from(A.subarray(0, 256)), Array.from(B.subarray(0, 256)));
  let seam = 0, inner = 0;
  for (let y = 0; y < 64; y++) for (let ch = 0; ch < 3; ch++) { seam += Math.abs(A[(y * 64 + 63) * 4 + ch] - A[(y * 64) * 4 + ch]); inner += Math.abs(A[(y * 64 + 31) * 4 + ch] - A[(y * 64 + 32) * 4 + ch]); }
  assert.ok(seam < inner * 2.2 + 64, `the picture's last column runs into its first (${seam} against ${inner} inside it)`);
  for (let ch = 0; ch < 3; ch++) { let lo = 255, hi = 0; for (let i = ch; i < A.length; i += 4) { lo = Math.min(lo, A[i]); hi = Math.max(hi, A[i]); } assert.deepEqual([lo, hi], [0, 255], 'each layer uses its whole range'); }
});

test('THE WEATHER STOPS DEAD AT THE PORTAL — a streak / a flake / a car\'s spray past its plane is not drawn; the rain is silent the moment the car is under it', () => {
  const dv = read(`${SW}district-view.js`), view = read(`${SW}view.js`), cars = read(`${SW}cars.js`);
  assert.match(dv, /float swOut\(vec3 p\) \{ return uClip\.w > 0\.5 && uClip\.x \* p\.x \+ uClip\.y \* p\.z \+ uClip\.z > 0\.0 \? 0\.0 : 1\.0; \}/);
  assert.equal((dv.match(/swOut\(p\)/g) || []).length, 2, 'the rain\'s + the snow\'s vertex shaders both ask');
  // (the plane holds from the moment the portal is in the window — the storm's last bridge sees it — to the end of the entrance stage)
  assert.match(dv, /const known = I\[2\] === 1 && I\[3\] <= TF, entering = known && I\[3\] === TF, under = entering && !D\.outside\(cx, cz\);/);
  assert.match(dv, /clipU\.value\.w = known \? 1 : 0;/);
  assert.match(dv, /S\[DST\.rain\] = under \? 0 : rainK;/, 'the rain\'s level (its sound) is 0 the moment the car is under the portal — never a fade through the wall');
  assert.match(dv, /if \(rainK > 0\.5 && run && !under\) \{/, 'no lightning under the tunnel\'s roof');
  assert.match(view, /DV\.portalAt\(SM\[0\], SM\[1\], Math\.sin\(SM\[2\]\), -Math\.cos\(SM\[2\]\)\);/);
  assert.match(cars, /if \(sk > 0\.01 && nl < LAMP_MAX && fd > 0\.05 && \(!outside \|\| outside\(x, -y\)\)\) \{/);
  // the plane's own arithmetic: a point up the road past the portal is inside (not drawn), one before it is out in the weather
  const px = 12, pz = -300, fx = 0, fz = -1, d = -(fx * px + fz * pz), side = (x, z) => fx * x + fz * z + d;
  assert.ok(side(12, -340) > 0 && side(12, -260) < 0 && side(-80, -301) > 0);
});

test('THE DAY TUBE (the owner: "a tube, not grey racetrack walls") — and THE NIGHT TUNNEL: Dec 16\'s numbers, its headlights VIOLET on the navy walls (U1 — a warm light there made GREY)', () => {
  // the night's: the strips' edges 0.03 … 0.065 · 0.011 … 0.024, their light × 0.7, their wash × 1, the walls 0x1c2040, the vault 0x0b0d1c + its slow bands (0.7 + 0.3 cos), the rings ADDED (no body), one every 48 m
  assert.deepEqual([TUBE.s1[0], TUBE.s2[0], TUBE.gain[0], TUBE.wash[0], TUBE.body[0], TUBE.vault[0], TUBE.bands[0], TUBE.solid[0], TUBE.top[0]], [[0.03, 0.065], [0.011, 0.024], 0.7, 1, 0x1c2040, 0x0b0d1c, 0.3, 0, 0]);
  assert.equal(CALM.ring, 48);
  assert.match(read(`${SW}district-view.js`), /c \+= vec3\(0\.22, 0\.16, 0\.75\) \* uHead \* 0\.35 \*/, 'the night\'s headlights on the walls: violet'); assert.match(read(`${SW}district-view.js`), /wallU\.uHead\.value = night \? headK : 0;/, 'the day\'s walls take none');
  const dv = read(`${SW}district-view.js`);
  assert.match(dv, /ringEvery: night => \(night \? CALM\.ring : TUN\.ringDay\)/);
  assert.match(dv, /uVault\.rgb \* \(1\.0 - uVaultK \+ uVaultK \* cos\(top \* 30\.0 \+ uT \* 0\.7\)\)/, 'the night\'s vault: 0.7 + 0.3 cos, as approved');
  // the day's: WARM tile (red over green over blue), strips at least half again as wide + twice the light, a ring twice as often, the
  // wall's top melting into ONE clean warm dark — NO GREY VOID: never a band, never a grey
  const rgb = c => [c >> 16, c >> 8 & 255, c & 255], [br, bg, bb] = rgb(TUBE.body[1]), [vr, vg, vb] = rgb(TUBE.vault[1]);
  assert.ok(br > bg && bg > bb && br - bb > 40 && br > 180, `the day wall is warm tile: ${br} ${bg} ${bb} (it was the grey 157 150 138)`);
  assert.ok(vr >= vg && vg >= vb && vr < 48 && vr - vb >= 6, `beyond the wall: a clean warm DARK — ${vr} ${vg} ${vb} (it was the grey 125 120 111, banded)`);
  assert.equal(TUBE.bands[1], 0, 'no bands by day'); assert.equal(TUBE.top[1], 1, 'the wall\'s top fades into it');
  assert.ok(TUBE.s1[1][1] >= TUBE.s1[0][1] * 1.5 && TUBE.s2[1][1] >= TUBE.s2[0][1] * 1.5 && TUBE.gain[1] > TUBE.gain[0] && TUBE.gain[1] <= 1, 'the day strips: wide, brighter than the night\'s — and never brighter than the road\'s own edge (U3: they outshone it)');
  assert.ok(TUN.ringDay * 2 <= CALM.ring && TUN.rings >= Math.ceil(272 / TUN.ringDay) + 1, `a ring every ${TUN.ringDay} m by day — ${TUN.rings} instances hold the window's`);
  assert.ok(TUBE.solid[1] > 0.8);
});

test('THE ROAD CORNER A ZONE BEGINS AT = the stage table summed; THE DAILY\'s REACHED (look only) goes by the try\'s STAGE, never by its score (that holds the gems)', async () => {
  const { ZONE_CORNERS, zoneOfCorners } = await import('../js/games/sideways/districts.js');
  // the table = the sum of v12's corners a stage up to each zone's first stage (a new rule set with other rows fails here — and gets its own table)
  const sums = DISTRICTS.map(d => { let n = 0; for (let i = 0; i < d.from; i++) n += STAGES[i][COL.n]; return n; });
  assert.deepEqual(Array.from(ZONE_CORNERS), sums); assert.deepEqual(sums, [0, 16, 34, 64, 153]);
  assert.deepEqual([0, 15, 16, 33, 34, 63, 64, 152, 153, 999].map(zoneOfCorners), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  for (const bad of [undefined, null, NaN, -4, 'x']) assert.equal(zoneOfCorners(bad), 0);
  const SWS = await import('../js/games/sideways/daily-share.js');
  assert.equal(SWS.statLine({ p: 14, e: 2, w: 'car', c: 48, g: 5 }), '14 PERFECT · THE SNOW · 2 COPS ESCAPED');
  assert.equal(SWS.statLine({ p: 14, e: 2, w: 'cop', c: 230, g: 21 }), '14 PERFECT · THE TUNNEL CITY · BUSTED');
  assert.equal(SWS.statLine({ p: 3, e: 0, w: 'out', c: 12 }), '3 PERFECT', 'nothing in CLEAR — the line as it always was');
  assert.equal(SWS.statLine({ p: 3, e: 1, w: 'out' }), '3 PERFECT · 1 COP ESCAPED');
  assert.equal(SWS.statLine({ p: 3, e: 0, w: 'out', c: 18 }), '3 PERFECT', 'a try with no stage names no zone: 18 may be 14 corners + 4 gems — still in CLEAR');
  const run = read(`${SW}daily-run.js`);
  assert.match(run, /C\.reach\.textContent = mine && Number\.isInteger\(mine\.g\) \? reachedLine\(mine\.g\) : '';/, 'by the try\'s stage alone (its corners hold the gems too)');
  assert.equal(SWS.statLine({ p: 3, e: 0, w: 'out', c: 99, g: 3 }), '3 PERFECT · THE NEON FOG', 'v13: the zone by the STAGE when the try has one');
  assert.match(run, /h\('div\.sw-ec', logo, cause, n, cap, stat, reach, cards, best, note\)/, 'the line sits under the stat, as on the solo card (THE CARDS PASS: a NEW CARD line under it)');
  // (nothing new on the server: the judge's files + the tries' record never name a zone)
  for (const f of ['api/_lib/sideways-daily.js', 'api/_lib/sideways-tries.js']) assert.ok(!/district|reachedLine|ZONE_CORNERS|zoneOf/i.test(read(f)), f);
});

test('THE ASSETS: six skies (the chosen JPGs, cropped, .webp — never an .exr, never a backup) + two sounds, sized like the game\'s own; the credits ride with them', () => {
  const dir = new URL('../assets/sideways/sky/', import.meta.url), files = readdirSync(dir);
  assert.ok(!files.some(f => /\.(exr|jpe?g|png|hdr)$/i.test(f)), 'no source picture in the repo');
  assert.ok(!files.some(f => /-b\./.test(f)), 'no backup sky in the repo');
  let total = 0;
  assert.deepEqual(Object.keys(DISTRICT_SKY), ['fog', 'snow', 'storm']);
  for (const f of ['docks-night.webp', 'docks-day.webp', 'desert-night.webp', 'desert-day.webp']) assert.ok(!files.includes(f), `${f}: THE DISTRICTS' sky is gone`);
  for (const d of ['fog', 'snow', 'storm']) for (const look of ['night', 'day']) {
    const r = DISTRICT_SKY[d][look];
    assert.equal(r.file, `${d}-${look}.webp`); assert.equal(r.horizon, look === 'day' ? 576 : 551, 'the horizon on the look\'s own row');
    assert.ok(Math.abs(r.horizon - SKY[look][0].horizon) <= 2, `${r.file}: its horizon (${r.horizon}) = the look's (${SKY[look][0].horizon}) — the band never jumps`);
    const b = readFileSync(new URL(r.file, dir)); total += b.length;
    assert.equal(b.subarray(0, 4).toString('latin1'), 'RIFF'); assert.equal(b.subarray(8, 12).toString('latin1'), 'WEBP');
    assert.ok(b.length < 120 * 1024, `${r.file}: ${Math.round(b.length / 1024)} KB (the game's own skies: 80 – 168 KB)`);
    for (const k of ['top', 'mid', 'hor', 'sun', 'sea']) assert.ok(Number.isInteger(r[k]) && r[k] >= 0 && r[k] <= 0xffffff, `${r.file}: ${k}`);
  }
  assert.ok(total < 400 * 1024, `the six skies: ${Math.round(total / 1024)} KB`);
  assert.equal(SKY_W, 1280); assert.equal(SKY_H, 720); assert.ok(Number.isInteger(DISTRICT_REV));
  // the sounds: LATE — never in the table every run decodes before its first drive
  assert.deepEqual(LATE.map(s => s.id), ['rain', 'thunder']);
  assert.ok(LATE.every(s => !SOUNDS.some(x => x.id === s.id || x.file === s.file)), 'a late sound is in neither set');
  let akb = 0;
  for (const s of LATE) {
    const f = new URL(`../assets/sideways/audio/${s.file}.mp3`, import.meta.url);
    assert.ok(existsSync(f), s.file); akb += statSync(f).size;
    assert.equal(readFileSync(f).subarray(0, 2).toString('hex').slice(0, 3), 'fff', `${s.file}.mp3 is an MP3`);
    assert.ok(s.data && s.data === DISTRICT_SOUND[s.file] && s.data.peak <= -0.9, `${s.id}: its numbers, a peak under −1 dB (${s.data && s.data.peak})`);
  }
  assert.ok(akb < 160 * 1024, `the two sounds: ${Math.round(akb / 1024)} KB`);
  assert.deepEqual(Object.keys(DISTRICT_SOUND), ['rain-loop', 'thunder'], 'no backup takes (U4)');
  { const d = DISTRICT_SOUND['rain-loop']; assert.ok(d.loop === 8 && d.at === 0.15 && Math.abs(d.s - (d.loop + 2 * d.at)) < 0.01, 'the rain: saved PADDED — any window of 8 s is the loop'); }
  // THE MIX: the rain WELL UNDER THE ENGINE at full pull · the thunder with the other moments, as heard (STORM_SND's are levels: dB) · the echo short
  // (over ALL frequencies, both: the rain's level is that one — the engine's own there: its file's `loud` + its gain, at the bottom of its revs)
  const engAll = SOUND_DATA['engine-loop'].loud + 20 * Math.log10(gainOf('engine')) + ENGINE.quiet;
  assert.ok(STORM_SND.rain < engAll - 6 && STORM_SND.rain > -36, `the rain at ${STORM_SND.rain} dB well under the engine's ${engAll.toFixed(1)}`);
  assert.ok(STORM_SND.thunder > -14 && STORM_SND.thunder < -8, `the thunder at ${STORM_SND.thunder} dB`);
  assert.ok(ECHO.delay > 0.05 && ECHO.delay < 0.2 && ECHO.feedback < 0.5 && ECHO.wet <= 0.6, 'a short, cheap echo');
  // THE CREDITS — on the page that serves them (a .md never ships) + the repo's copies
  const cr = read('js/ui/credits.js');
  assert.ok(!/InspectorJ|juskiddink|BlueDelta/.test(cr.split('\n').filter(l => /game: 'sideways'/.test(l)).join('\n')), 'U4: the storm\'s old sounds are gone, their credits too (the new ones: tests/sideways-sound-files.test.mjs)');
  assert.ok(/Poly Haven/.test(cr) && /ambientCG/.test(cr) && /Greg Zaal/.test(cr) && /Kloppenheim 02/.test(cr) && !/Qwantani|Overcast Soil|Kloofendal Overcast|DaySkyHDRI061B/.test(cr), 'the night skies\' authors (CC0 — a thank-you): the pictures that ship (U7: the day\'s three are the owner\'s paintings)');
  const lab = read(`${SW}lab.js`);
  assert.ok(lab.includes('Greg Zaal') && lab.includes('THE STORM’s rain + thunder') && !/InspectorJ|juskiddink/.test(lab), 'the lab page credits what it plays + shows');
  const skyCr = read('assets/sideways/sky/CREDITS.md');
  for (const w of ['kloppenheim_07_puresky', 'kloppenheim_02_puresky', 'EveningSkyHDRI028B', 'fog-night.webp', 'snow-day.webp', 'made with Grok for this game']) assert.ok(skyCr.includes(w), `the sky's credits: ${w}`);
  assert.match(read('assets/sideways/audio/CREDITS.md'), /`rain-loop\.mp3` — `rain-loop_3`, made with ElevenLabs/);
});
