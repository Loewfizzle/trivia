// LIGHTS OUT P6 — THE WORLD'S LOOK, read as numbers + source (docs/lightsout.md "THE WORLD"): THE LOOK RIDES IN THE SEED (the same sky on
// every phone), every MOMENT is a function of the engine's STATE (a refresh redraws it exactly), the world is a VIEW only (the rules, the
// lockstep, the net, the replay and the server never import it), its frame code makes nothing, its files are the packer's + under budget.
// The browser half (the pictures, the moments on a real run, 60 fps, the draw calls): tests/integration/lightsout-lab.mjs --only=p6…
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createState, resetState, stepInto, labOf, STOP_BYTE, K_OVERLORD, A_DROP, PH_WAVE } from '../js/games/lightsout/engine.js';
import { copyState } from '../js/games/lightsout/lockstep.js';
import { skyOf, seedFor, skyRow, SKIES, SKY_FILES, firstFiles, LATER_FILES, walkwayK, walkwayLamps, lowerK, crashFlight, wreckAge, crashFlash, crashShake, darkOn, padState, WALKWAY, CRASH_FX } from '../js/games/lightsout/look.js';
import { CRASH, OVERLORD, EVENTS } from '../js/games/lightsout/tuning.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const size = f => statSync(new URL(`../${f}`, import.meta.url)).size;
const LO = 'js/games/lightsout/', AS = 'assets/lightsout/';
const code = f => read(f).replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
/** a method's body by brace matching, from the first `{` after `head` */
function body(src, head) {
  const at = src.indexOf(head); assert.ok(at >= 0, `found: ${head}`);
  let d = 0;
  for (let j = src.indexOf('{', at + head.length - 1); j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) return src.slice(src.indexOf('{', at + head.length - 1), j + 1); }
  throw new Error(`unclosed: ${head}`);
}
const xs = x => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; return x >>> 0; };
const STOPS = new Uint8Array(4).fill(STOP_BYTE);
/** a solo lab state at a wave (GOD on: the events run their course whatever the aliens do), stepped on STOP until `until(S)` (or `max` ticks) */
function at(wave, until, max = 4000, seed = 4242) {
  const S = resetState(createState(), seed, 1, labOf(wave, true));
  for (let t = 0; t < max && !until(S); t++) stepInto(S, STOPS);
  return S;
}

test('THE LOOK RIDES IN THE SEED: bit 0 = night, bit 1 = the sky variant — the same match = the same sky on every phone; a host\'s pick is written in once', () => {
  let r = 0x9e3779b9;
  const seen = { '0:0': 0, '0:1': 0, '1:0': 0, '1:1': 0 };
  for (let i = 0; i < 4000; i++) {
    r = xs(r);
    const a = skyOf(r), b = skyOf(r);
    assert.deepEqual(a, b); assert.deepEqual(a, { night: r & 1, variant: (r >>> 1) & 1 });
    seen[`${a.night}:${a.variant}`]++;
    for (const night of [0, 1]) {
      const s = seedFor(r, night);
      assert.equal(skyOf(s).night, night); assert.equal((s ^ r) >>> 1, 0, 'only bit 0 is the look\'s: the other 31 stay the dice\'s');
      for (const v of [0, 1]) { const s2 = seedFor(r, night, v); assert.deepEqual(skyOf(s2), { night, variant: v }); assert.equal((s2 ^ r) >>> 2, 0); }
    }
    assert.ok(Number.isInteger(seedFor(r, 1)) && seedFor(r, 1) >= 0 && seedFor(r, 1) <= 0xffffffff, 'still a uint32 (the rules\' own range)');
  }
  for (const k of Object.keys(seen)) assert.ok(seen[k] > 800, `every sky comes up (${k}: ${seen[k]} of 4,000)`);
  // the four skies: DAY noon / golden hour · NIGHT deep blue / purple-pink — a grade of the two approved pictures, no third file
  assert.deepEqual([SKIES.day[0].id, SKIES.day[1].id, SKIES.night[0].id, SKIES.night[1].id], ['noon', 'golden', 'blue', 'pink']);
  assert.deepEqual([SKIES.day[0].name, SKIES.day[1].name, SKIES.night[0].name, SKIES.night[1].name], ['NOON', 'GOLDEN HOUR', 'DEEP BLUE', 'PURPLE-PINK']);
  assert.equal(skyRow(seedFor(12345678, 1, 1)), SKIES.night[1]); assert.equal(skyRow(seedFor(12345678, 0, 0)), SKIES.day[0]);
  assert.deepEqual(Object.keys(SKY_FILES).sort(), ['day', 'night'], 'two pictures: the variants are a grade');
  for (const look of ['day', 'night']) for (const row of SKIES[look]) {
    for (const k of ['sky', 'sun', 'hemi', 'floor', 'lower', 'rail', 'haze', 'city']) assert.ok(row[k], `${row.id}: ${k}`);
    assert.equal(row.railGlow, look === 'night' ? 1 : 0, `${row.id}: the railings glow by night, plain metal by day`);
    assert.equal(row.bloom, look === 'night' ? 1 : 0);
    for (const c of [row.floor, row.lower, row.rail, row.haze, row.sun.c, row.hemi.sky]) assert.ok(c.length === 3 && c.every(x => x >= 0 && x <= 1.3), `${row.id}: a colour`);
    if (look === 'night') assert.ok(row.rail[2] > 0.9 && row.rail[0] < 0.3, `${row.id}: the railings are CYAN (no gold, red = danger only)`);
  }
  // the roof must CONTRAST with the grey aliens: by day a warm light floor (not a grey), by night a dark cool one
  for (const row of SKIES.day) assert.ok(row.floor[0] > row.floor[2] + 0.1 && row.floor[0] > 0.5, `${row.id}: a warm, light roof`);
  for (const row of SKIES.night) assert.ok(Math.max(...row.floor) < 0.35, `${row.id}: a dark roof (the aliens' glow + the moon's rim read on it)`);
  // PURE: nothing but the seed + the state goes in
  const src = code(`${LO}look.js`);
  assert.doesNotMatch(src, /Math\.random|Date\.now|performance\.|document\.|window\.|localStorage|from 'three'/);
  assert.deepEqual([...src.matchAll(/from '([^']+)'/g)].map(m => m[1]), ['./tuning.js'], 'look.js reads the tuning only');
  // the lab: the host's AUTO · DAY · NIGHT goes into the seed it hosts with; a joiner reads the room's seed
  const lab = read(`${LO}lab.js`);
  assert.match(lab, /seedFor\(raw, given && !OPT\.look \? skyOf\(raw\)\.night : await nightNow\(\), OPT\.sky\)/);
  assert.match(lab, /V3\.createView3D\(canvas, \{ seed,/, 'the view is made from the match\'s seed');
  assert.match(read(`${LO}view3d.js`), /const sky = skyOf\(seed\), row = skyRow\(seed\), night = !!sky\.night;/);
});

test('THE MOMENTS ARE READ OFF THE STATE — WAVE 4, THE WALKWAY: shut until the gate opens, then the slide, the lamps one after the other, the lower roof lit; a refresh mid-slide lands on the same frame', () => {
  const shut = at(3, S => S.wave === 3 && S.ph === PH_WAVE);
  assert.deepEqual([shut.gate, walkwayK(shut), walkwayLamps(shut), lowerK(shut)], [1, 0, 0, 0], 'wave 3: up, dark, no lamp');
  const S = at(EVENTS.walkway, s => s.gate === 0);
  assert.equal(S.gate, 0); assert.equal(S.tick, S.walk, 'the tick it opened is kept in the state'); assert.equal(walkwayK(S), 0);
  const ks = [], lamps = [];
  let mid = null;
  for (let t = 0; t < WALKWAY.slide + WALKWAY.lamps * WALKWAY.lampGap + 40; t++) {
    stepInto(S, STOPS); ks.push(walkwayK(S)); lamps.push(walkwayLamps(S));
    if (t === 6) mid = copyState(createState(), S);
  }
  assert.ok(ks.every((k, i) => i === 0 || k >= ks[i - 1]) && ks[WALKWAY.slide - 1] === 1 && ks[3] > 0 && ks[3] < 1, 'the slide runs 0 → 1 in 0.8 s, never back');
  assert.ok(lamps[WALKWAY.slide - 2] === 0 && lamps.every((n, i) => i === 0 || (n >= lamps[i - 1] && n - lamps[i - 1] <= 1)) && lamps[lamps.length - 1] === WALKWAY.lamps, 'the lamps come on one after the other, all of them');
  assert.equal(lowerK(S), 1, 'the lower roof is in play');
  // A REFRESH: a fresh phone has only the state — the same numbers
  assert.equal(walkwayK(mid), ks[6]); assert.equal(walkwayLamps(mid), lamps[6]); assert.ok(lowerK(mid) > 0 && lowerK(mid) < 1);
  // … and long after (a rejoin in wave 6): simply open (a lab jump past wave 4 opens the gate as its wave begins — the same event, the same tick in the state)
  const late = at(6, s => s.wave === 6 && s.ph === PH_WAVE && s.gate === 0 && s.tick - s.walk > 100);
  assert.deepEqual([late.gate, walkwayK(late), walkwayLamps(late), lowerK(late)], [0, 1, WALKWAY.lamps, 1]);
});

test('WAVE 7, THE CRASH: the flight follows the engine\'s countdown, the hit\'s flash + shake are its first ticks, the wreck stays — from the state alone', () => {
  const before = at(6, s => s.wave === 6 && s.ph === PH_WAVE);
  assert.deepEqual([crashFlight(before), wreckAge(before), crashFlash(before), crashShake(before)], [-1, -1, 0, 0]);
  const S = at(EVENTS.crash, s => s.crash > 0);
  assert.equal(S.crash, CRASH.warn - (S.crash < CRASH.warn ? CRASH.warn - S.crash : 0));
  const fl = [];
  while (S.crash > 0) { fl.push(crashFlight(S)); assert.equal(wreckAge(S), -1); stepInto(S, STOPS); }
  assert.ok(fl.length >= CRASH.warn - 1 && fl[0] >= 0 && fl[0] < 0.05 && fl[fl.length - 1] > 0.95 && fl.every((f, i) => i === 0 || f > fl[i - 1]), `the scout is in the air for the whole 3 s warning, always nearer (${fl.length} ticks)`);
  assert.ok(S.wreck > 0 && crashFlight(S) === -1, 'it has landed: the tick is kept');
  const flash = [], shake = [];
  for (let t = 0; t < 14; t++) { flash.push(crashFlash(S)); shake.push(crashShake(S)); stepInto(S, STOPS); }
  assert.ok(flash[0] === 1 && flash[CRASH_FX.flash] === 0 && flash.every((f, i) => i === 0 || f <= flash[i - 1]), 'the flash: 1 → 0 in 0.4 s');
  assert.ok(shake[0] === 1 && shake[CRASH_FX.shake] === 0 && shake[13] === 0, 'the shake is SHORT (0.45 s) and over');
  // a refresh a minute later: the wreck, no flash, no shake
  const late = at(9, s => s.wreck > 0 && s.tick - s.wreck > 30);
  assert.ok(late.wreck > 0 && wreckAge(late) > 20 && crashFlash(late) === 0 && crashShake(late) === 0 && crashFlight(late) === -1);
});

test('WAVE 8, THE BLACKOUT + WAVE 10, THE HELIPAD: the engine\'s own event; the pad lit from the wave\'s start to the overlord\'s fall, at full blaze while it lands', () => {
  const S = at(EVENTS.blackout, s => s.wave === EVENTS.blackout && s.ph === PH_WAVE);
  assert.deepEqual([S.dark, darkOn(S)], [1, 1]);
  const day7 = at(7, s => s.wave === 7 && s.ph === PH_WAVE);
  assert.equal(darkOn(day7), 0);
  // THE OVERLORD: to come (S.lo) → landing (A_DROP) → alive → fallen
  const B = at(EVENTS.boss, s => s.wave === EVENTS.boss && s.ph === PH_WAVE);
  assert.ok(B.lo > 0 || B.boss > 0, 'wave 10 has THE OVERLORD still to come, or here');
  assert.ok(padState(B) >= 1, 'the pad lights up as the wave begins');
  const states = [];
  for (let t = 0; t < 600 && !(B.boss > 0 && B.ast[B.boss - 1] !== A_DROP); t++) { stepInto(S, STOPS); stepInto(B, STOPS); states.push(padState(B)); }
  assert.ok(B.boss > 0 && B.akd[B.boss - 1] === K_OVERLORD);
  const landing = states.filter(x => x === 2).length;
  assert.ok(landing >= OVERLORD.land - 2 && landing <= OVERLORD.land + 1 && !states.includes(0), `at full blaze for the landing's 1.6 s (${landing} ticks), never off before`);
  assert.equal(padState(B), 1, 'down: the pad stays lit while it lives');
  const noBoss = at(9, s => s.wave === 9 && s.ph === PH_WAVE);
  assert.equal(padState(noBoss), 0, 'a wave without it: the pad\'s plain look');
});

test('THE WORLD IS A VIEW ONLY: the rules, the lockstep, the net, the replay, the bots, the hold and the server never import it — and it never writes a state', () => {
  for (const f of ['engine.js', 'tuning.js', 'rng.js', 'lockstep.js', 'net.js', 'replay.js', 'bot.js', 'hold.js', 'feel.js', 'lab-local.js', 'lab-bench.js'].map(n => LO + n).concat(['api/_lib/lightsout.js', 'scripts/lightsout-sim.mjs'])) {
    assert.doesNotMatch(code(f), /['"/](look|world|view3d)\.js['"]|from 'three'/, `${f} knows nothing of the look`);
  }
  for (const f of ['world.js', 'view3d.js', 'look.js']) {
    const src = code(LO + f);
    assert.doesNotMatch(src, /\bS\.(?:[a-z]+\.)?[a-z0-9]+(?:\[[^\]]+\])?\s*(?:=(?!=)|\+=|-=|\+\+|--)/, `${f} never assigns into the world's state`);
    assert.doesNotMatch(src, /stepInto|resetState|firebase|\/api\//, `${f}: no rule run, no database, no server`);
  }
  // not a game yet: nothing in the city reaches it
  // (SIDEWAYS P4A — a hidden cartridge now: its engine's integer dice ARE js/games/lightsout/rng.js (since P1), so the preload graph names
  //  exactly that ONE file of LIGHTS OUT — SIDEWAYS's dice, never LIGHTS OUT itself)
  const loNamed = f => (f === 'js/games/preload-graph.js' ? read(f).replace(/"js\/games\/lightsout\/rng\.js",?/g, '') : read(f));
  assert.deepEqual(read('js/games/preload-graph.js').match(/lightsout[^"]*/gi) || [], ['lightsout/rng.js'], 'the preload graph names ONE lightsout file: rng.js (SIDEWAYS\'s dice)');
  for (const f of ['js/config.js', 'js/games/metas.js', 'js/games/registry.js', 'js/games/preload-graph.js', 'js/app.js']) assert.ok(!/lightsout/i.test(loNamed(f)), `${f} does not name it`);
  // the lab keeps the gray box as its fallback (no WebGL 2, three's CDN down, ?view=2d)
  const lab = read(`${LO}lab.js`), html = read('lightsout-lab.html');
  assert.ok(lab.includes("if (!OPT.view2d) V3P = lazyImport(import('./view3d.js'), './view3d.js').then(m => (m.can3D() ? m : null), () => null).then(m => (V3 = m));"), 'the 3D view comes in by itself (THE SKEW WRAPPER), behind the start screen; a failure = the gray box');
  assert.ok(lab.includes('await Promise.race([V3P, sleep(4000)]);'), 'a room waits at most 4 s for it — the lobby never');
  assert.doesNotMatch(lab, /^import [^\n]*(view3d|world)\.js/m, 'never a static import (three would block the lab)');
  assert.match(html, /<script type="importmap">\{ "imports": \{ "three": "https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/build\/three\.module\.js" \} \}<\/script>/);
});

test('ZERO GARBAGE in the world\'s frame code (source — HIGH RISE\'s LAG RULES): no object, no closure, no list, no string made in a frame', () => {
  const w = read(`${LO}world.js`), v = read(`${LO}view3d.js`), h = read(`${LO}horde.js`);
  const bodies = [body(w, 'frame(S, now, dt, snap, cam) {'), body(w, 'torch(i, x, z, dx, dz, on) {'), body(w, 'beam(q) {'),
    body(v, 'draw(S, o) {'), body(v, 'function placeAliens(S, a, now, dt, big) {'), body(v, 'put(x, y, z, ux, uz, vx, vz, c, a, type, p1, p2, add) {'), body(v, 'circle(x, y, z, r, c, a, type, p1, p2, add) {'),
    body(v, 'line(ax, az, bx, bz, y, w, c, a, add) {'), body(v, 'end() {'), body(v, 'hold(S) {'), body(v, 'stepped(S, now, L = null, me = -1) {'), body(h, 'emit(x, y, z, vx, vy, vz, life, size, cell, r, g, b, now) {')];
  for (const s of bodies) {
    const c = s.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(c, /\bnew\s+[A-Z]/, 'no new object');
    assert.doesNotMatch(c, /=>|\bfunction\b/, 'no closure made');
    assert.doesNotMatch(c, /[=(,]\s*\[|[=(,]\s*\{(?!\s*$)/m, 'no list / record literal');
    assert.doesNotMatch(c, /\.(map|filter|slice|concat|subarray|sort|join|split|forEach)\(|`/, 'no copying call, no string built');
  }
  // the marks ride INSIDE the 3D picture: one instanced mesh — nothing over the canvas changes in a wave's frame
  assert.match(v, /const mesh = new THREE\.InstancedMesh\(g, m, max\);/);
  assert.doesNotMatch(body(v, 'draw(S, o) {'), /textContent|\.style\.|classList|innerHTML|appendChild/, 'the frame touches no page element');
  // NO REAL LIGHT FOR A GLOW: the world adds none; the cast keeps its three (a sky light, the sun / the moon, a fill)
  assert.doesNotMatch(code(`${LO}world.js`), /PointLight|SpotLight|DirectionalLight|HemisphereLight|castShadow|shadowMap/, 'the neon, the pools and the flashlights are shaders, never a light');
  assert.equal((code(`${LO}view3d.js`).match(/new THREE\.(DirectionalLight|HemisphereLight)\(/g) || []).length, 3);
});

test('THE WORLD\'S FILES: the packer\'s own (the manifest), under their lines; the first wave\'s download under the cartridge\'s 1.5 MB; the credits', () => {
  const man = JSON.parse(read(`${AS}manifest.json`)), B = JSON.parse(read('tests/integration/game-budget.json')).games.lightsout;
  for (const f of ['world/sky-night.webp', 'world/sky-day.webp']) {
    assert.equal(createHash('sha256').update(readFileSync(new URL(`../${AS}${f}`, import.meta.url))).digest('hex'), man[f], `${f}: the packer's`);
    assert.ok(size(AS + f) <= B.assets[f] * 1024 && B.assets[f] <= 90, `${f}: ${Math.round(size(AS + f) / 1024)} KB ≤ its ${B.assets[f]} KB`);
  }
  assert.deepEqual(readdirSync(new URL(`../${AS}world/`, import.meta.url)).sort(), ['sky-day.webp', 'sky-night.webp'], 'two skylines: the roof, the cover, the streets are code');
  // what a match needs before its first wave (the trooper, the first two aliens, the mothership, the burst, the roof's concrete, ONE sky) — the rest loads behind the run
  for (const night of [0, 1]) {
    const files = firstFiles(night), kb = files.reduce((a, f) => a + size(AS + f), 0) / 1024;
    assert.ok(files.includes(night ? SKY_FILES.night : SKY_FILES.day) && !files.includes(night ? SKY_FILES.day : SKY_FILES.night), 'only this look\'s sky');
    assert.ok(kb <= B.firstKb && B.firstKb <= 1500, `${night ? 'night' : 'day'}: the first wave's files ${Math.round(kb)} KB ≤ ${B.firstKb} KB ≤ the cartridge's 1.5 MB`);
    for (const f of LATER_FILES) assert.ok(!files.includes(f), `${f} loads behind the run`);
  }
  assert.deepEqual([...LATER_FILES].sort(), ['models/brute.glb', 'models/overlord.glb', 'models/scout.glb']);
  const v = read(`${LO}view3d.js`);
  assert.match(v, /firstFiles\(night\)/); assert.match(v, /LATER_FILES/);
  // the credits: the skylines + the roof's concrete are listed (the sheet shows them once the game is playable)
  const credits = read('js/ui/credits.js'), md = read(`${AS}CREDITS.md`);
  assert.match(credits, /game: 'lightsout'[^\n]*skyline/i); assert.match(credits, /game: 'lightsout'[^\n]*Concrete 049[^\n]*ambientCG|game: 'lightsout'[^\n]*ambientCG[^\n]*Concrete/i);
  assert.match(md, /world\/sky-night\.webp/); assert.match(md, /Concrete 049/);
  // the would-be cartridge's graph (the lab's own files never): the engine + the net + the view + the sound
  const graph = ['engine', 'tuning', 'rng', 'lockstep', 'feel', 'replay', 'net', 'bot', 'models', 'horde', 'bosses', 'look', 'world', 'view3d', 'sounds', 'sound-data', 'sfx', 'cues'];
  const kb = graph.reduce((a, n) => a + size(`${LO}${n}.js`), 0) / 1024;
  assert.ok(graph.length <= B.modules && kb <= B.kb, `${graph.length} modules / ${Math.round(kb)} KB ≤ ${B.modules} / ${B.kb} KB`);
});
