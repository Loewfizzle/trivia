// THE ALIEN RUNNER — the thumb (controls.js) + the lab page read as source (alien-lab.html — docs/alienrun.md). The rules: tests/alienrun-engine.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { touchStory, SWIPE_PX } from '../js/games/alienrun/controls.js';
import { REAL, EDGES, EDGE_PT, LOOK, CYAN, COLOR, WHITE, FARMS, CITIES } from '../js/games/alienrun/colors.js';
import { KINDS, J, D } from '../js/games/alienrun/tuning.js';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
/** a thumb along these corners, 6 px and 8 ms a step → what fired; [x, y, rest ms] */
function drag(...pts) { const [[x0, y0]] = pts, s = touchStory(x0, y0, 0); let x = x0, y = y0, t = 0, out = ''; for (const [X, Y, rest = 0] of pts.slice(1)) { t += rest; const n = Math.max(1, Math.ceil(Math.hypot(X - x, Y - y) / 6)), bx = x, by = y; for (let i = 1; i <= n; i++) { t += 8; x = bx + (X - bx) * i / n; y = by + (Y - by) * i / n; out += s.move(x, y, t); } } return out; }

test('THE THUMB: a swipe fires at 18 px, while it still moves; a long flick, a bent one = one; one touch can fire several', () => {
  assert.equal(SWIPE_PX, 18); const s = touchStory(100, 100); assert.equal(s.move(117, 100, 8), ''); assert.equal(s.move(118, 100, 16), 'r');
  assert.equal(drag([200, 500], [40, 500]), 'l'); assert.equal(drag([200, 500], [120, 470], [60, 420]), 'l'); assert.equal(drag([200, 500], [205, 300]), 'u'); assert.equal(drag([200, 500], [190, 505]), '');
  assert.equal(drag([200, 500], [140, 500], [140, 440]), 'lu'); assert.equal(drag([200, 500], [200, 430], [200, 500]), 'ud'); assert.equal(drag([200, 500], [140, 500], [200, 500], [140, 500]), 'lrl');
  assert.equal(drag([300, 500], [250, 500], [200, 500, 160]), 'll', 'a rest, then the same way again'); assert.equal(drag([200, 500], [200, 440], [260, 440], [260, 500]), 'urd');
});

// ---- a color as people see it: how light (WCAG), its hue, how strong
const rgb = c => [c >> 16, (c >> 8) & 255, c & 255].map(v => v / 255), light = c => { const [r, g, b] = rgb(c).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const apart = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hue = c => { const [r, g, b] = rgb(c), hi = Math.max(r, g, b), lo = Math.min(r, g, b), n = hi - lo; return { h: !n ? 0 : 60 * (hi === r ? ((g - b) / n + 6) % 6 : hi === g ? (b - r) / n + 2 : (r - g) / n + 4), s: hi ? n / hi : 0, v: hi }; };

test('REAL COLORS: every prop has one, lighter or darker than its road (or with a mid-tone edge that is); no orange, no purple, no lime but his; cyan is the cells\'', () => {
  const ids = [...new Set(KINDS.map(k => k.id))]; assert.deepEqual(Object.keys(REAL).sort(), ids.sort());
  for (const [id, { c, edge, at }] of Object.entries(REAL)) {
    const road = LOOK[at].road; assert.ok(apart(c, road) >= 1.8 || (edge && apart(edge, road) >= 2.4), `${id}: ${apart(c, road).toFixed(2)} from its road${edge ? `, its edge ${apart(edge, road).toFixed(2)}` : ''}`);
    if (edge) assert.ok(light(edge) < 0.45, `${id}: a mid tone, never white`);
    for (const x of [c, edge].filter(Boolean)) { const { h, s, v } = hue(x); if (s < 0.35 || v < 0.2) continue; assert.ok(!(h > 12 && h < 40 && s > 0.6), `${id} is orange (${h.toFixed(0)})`); assert.ok(!(h > 255 && h < 330), `${id} is purple`); assert.ok(!(h > 70 && h < 160), `${id} is green`); assert.ok(!(h > 170 && h < 200), `${id} is cyan`); }
  }
  assert.ok(hue(CYAN).h > 175 && hue(CYAN).h < 195); const l = hue(COLOR.lime).h; assert.ok(l > 80 && l < 110);
});

test('THE WHITE EDGE: on top of everything he jumps, under everything he ducks, on nothing else; a cow has none; 3 points thick at least', () => {
  for (const k of KINDS) { const e = EDGES[k.id]; if (k.rule === J || k.rule === D) { assert.equal(e[0], k.rule === J ? 1 : 2, k.id); assert.ok(k.rule === J ? e[1] * 1000 >= k.h1 : e[1] * 1000 >= k.h0 - 120, `${k.id}: the edge lies at the edge`); if (REAL[k.id].c) assert.ok(apart(WHITE, REAL[k.id].c) >= 1.3, k.id); } else assert.equal(e, undefined, k.id); }
  assert.ok(EDGE_PT >= 3); const real = read('js/games/alienrun/real.js'); assert.ok(!/0xffffff|WHITE/.test(real.replace(/\/\/.*$/gm, '')), 'no white on a prop but the edges (the cow is off-white)');
});

test('THE START CARD: the four moves with an arrow + the white-edge rule; the color key only with the test colors on; the run list carries the new columns; the best starts over', () => {
  const lab = read('js/games/alienrun/lab.js'), css = read('css/alienrun.css'); for (const w of ['white edge on top', 'white edge underneath', 'no white edge', 'land on a cow']) assert.ok(lab.includes(`'${w}'`), w);
  assert.match(css, /\.is-real \.ar-key, \.ar-app:not\(\.is-real\) \.ar-moves \{ display: none; \}/); assert.match(lab, /big cells taken, big cells passed, stage reached, colors, crash shield, rules/); assert.match(lab, /r\.v \|\| 'R1'/); assert.match(lab, /kept\.set\('best9'/); assert.match(lab, /v: 'R9'/); assert.match(lab, /q\.get\('crashshield'\) === '0'/); assert.match(lab, /!run\.crashShield \|\| !!bot/);
});

test('THE PAGE: noindex, linked from nowhere, its own files only, no server, no pills, no name of the game on it', () => {
  const html = read('alien-lab.html'), files = readdirSync(new URL('../js/games/alienrun/', import.meta.url)).filter(f => f.endsWith('.js'));
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/); assert.match(html, /three@0\.160\.0\/build\/three\.module\.js/);
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', '404.html', 'sw.js', 'vercel.json', 'js/config.js', 'js/games/metas.js', 'js/games/registry.js']) assert.ok(!/alien-lab|alienrun/i.test(read(f)), f);
  assert.match(read('scripts/serve.mjs'), /path === '\/alien-lab'/); assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/alien-lab', /);
  for (const f of files) assert.ok(!/firebase|\/api\/(?!')|report\.js|room\.js/.test(read(`js/games/alienrun/${f}`).replace(/(^|[^:'"`])\/\/.*$/gm, '$1')), `${f} talks to no server`);
  assert.ok(/startsWith\('\/api\/'\)[\s\S]*Promise\.reject/.test(read('js/games/alienrun/lab.js')), 'the lab shuts the door on /api');
  for (const m of read('css/alienrun.css').matchAll(/border-radius:\s*([^;}]+)/g)) assert.ok(/^\d+px$/.test(m[1].trim()) && parseInt(m[1], 10) <= 12, m[1]);
  for (const f of ['alien-lab.html', 'css/alienrun.css', ...files.map(x => `js/games/alienrun/${x}`)]) assert.ok(!/\p{Extended_Pictographic}/u.test(read(f)), f);
  assert.ok(!/'[^'\n]*ALIEN RUNNER[^'\n]*'/.test(read('js/games/alienrun/lab.js')));
});

const JS = f => read(`js/games/alienrun/${f}`), hexes = s => [...s.replace(/\/\/.*$/gm, '').matchAll(/0x([0-9a-f]{6})\b/gi)].map(m => parseInt(m[1], 16));
const orange = c => { const { h, s, v } = hue(c); return h > 12 && h < 36 && s > 0.6 && v > 0.35; };
test('THE COLORS OF THE MODELS: purple = the crystals, the station\'s strips + mouth, the nebula, the re-entry sky, never a prop; no orange anywhere; what he goes around has no white of its own in the code (R6: the astronaut\'s white suit + the flag are in the packed model)', () => {
  const purple = c => { const { h, s, v } = hue(c); return h > 250 && h < 330 && s > 0.3 && v > 0.3; };
  for (const f of ['look.js', 'forge.js', 'alien.js', 'fx.js', 'props.js', 'ship.js', 'view.js', 'moon.js', 'flight.js', 'farm.js', 'city.js']) for (const c of hexes(JS(f))) assert.ok(!orange(c), `${f}: 0x${c.toString(16)} is orange`);
  for (const f of ['look.js', 'forge.js', 'alien.js', 'fx.js', 'props.js', 'ship.js', 'view.js', 'farm.js']) for (const c of hexes(JS(f))) assert.ok(!purple(c), `${f}: 0x${c.toString(16)} is purple`);
  const moon = JS('moon.js').split('\n').filter(l => hexes(l).some(purple)); assert.ok(moon.length >= 1); for (const l of moon) assert.match(l, /const crystals = /, 'purple is the crystals\'');
  const props = JS('props.js'), solid = props.slice(props.indexOf('const ROCK'), props.indexOf('const CELL')); for (const c of hexes(solid)) { const { s, v } = hue(c); assert.ok(!(s < 0.18 && v > 0.8), `props.js: 0x${c.toString(16)} is near white`); }
  // the flight: its purple hexes stand in ONE line; VIOLET is used by the sky and the station, never by a satellite, a door or a rock (R7: but the owner's own color for the rock's lit facets, 0x4a4270, a dark slate at the edge of purple)
  const fl = JS('flight.js').split('\n'), own = fl.filter(l => hexes(l).some(c => purple(c) && c !== 0x4a4270)); for (const l of own) assert.match(l, /const VIOLET = |const SKY_F|LOOKS = |\$\{glsl\(/, 'purple is the sky\'s + the station\'s');
  const src = fl.join('\n'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i > 0 && j > i, a); return src.slice(i, j); }, things = cut('// ---------------------------------------------------------------- THE SATELLITES', '// ---------------------------------------------------------------- THE STATION') + cut('// ---------------------------------------------------------------- THE BURNING ROCKS', 'const quad ='); assert.ok(!/VIOLET/.test(things)); for (const c of hexes(things)) { const { s, v } = hue(c); assert.ok(!purple(c) || c === 0x4a4270, `a prop of the flight is purple: 0x${c.toString(16)}`); assert.ok(!(s < 0.18 && v > 0.8), `flight.js: 0x${c.toString(16)} is near white`); }
});

test('R6, THE LOOK: the force field cannot speckle; the white astronaut; the moon is NASA\'s, credited on the page; the bale\'s white is paint; no bar over it; the score carries its own dark line', () => {
  const fl = JS('flight.js'), fa = JS('farm.js'), bub = fl.slice(fl.indexOf('const BUBBLE_F'), fl.indexOf('const quad = ')); assert.doesNotMatch(bub, /exp\(|pow\(/); assert.match(bub, /a = clamp\(a \* uF\.x, 0\.0, 1\.0\)/); assert.match(bub, /max\(d, 1e-4\)/);
  for (const f of ['flight.js', 'farm.js', 'city.js', 'moon.js', 'look.js', 'view.js', 'ship.js', 'fx.js', 'alien.js']) { const s = JS(f).replace(/\/\/ .*$|\(R6:[^)]*\)[^)]*\)[^;]*$/gm, ''); for (const m of s.matchAll(/\bexp\(([^-m])/g)) assert.fail(`${f}: exp( of something that may be over 0: ${s.slice(m.index, m.index + 50)}`); }
  const { h, s, v } = hue(REAL.astronaut.c); assert.ok(s < 0.1 && v > 0.9, `his suit ${h} ${s} ${v}`); assert.match(JS('props.js'), /add\('astronaut', models\.astronaut, 14, celMat\(\{ arms: true, shade: \[0xd3d7e2, 0x8e9ccb\] \}\), edgeMat\('arms', \{\}, 3,/);
  assert.match(fa, /uniform sampler2D uMoon/); assert.ok(!/float sea\(|float pit\(/.test(fa)); assert.match(JS('lab.js'), /NASA’s Scientific Visualization Studio/);
  const paint = ['bale', 'duster', 'barricade', 'drone']; for (const k in EDGES) assert.equal(EDGES[k][4], paint.includes(k) ? 1 : undefined, k); assert.match(fa, /\$\{EDGE_PT\.toFixed\(1\)\} \* uPt \* far/);
  const css = read('css/alienrun.css'); assert.match(css, /\.ar-hud::before \{[^}]*top: calc\(-12px[^}]*height: 48px/); assert.match(css, /--ol: #0b1028/);
});

test('R5, THE FARM: its colors stand in ONE table; the road (in the crash too) is no lighter than 0x4d4d4d and never brown; the grass teal; no orange, no white, no lime; yellow stays yellow in the shade', () => {
  const src = JS('farm.js'), T = FARMS.night, grey = light(0x4d4d4d); assert.ok(hexes(src).length === 0, 'farm.js reads its colors from the table'); assert.ok(!/brown/i.test(src));
  for (const st of [2, 3]) { assert.equal(LOOK[st].road, T.road); assert.equal(LOOK[st].sky, T.haze); } for (const k of ['road', 'rut', 'inside', 'tile', 'furrow']) assert.ok(light(T[k]) <= grey, `${k}: ${light(T[k]).toFixed(3)}`);
  for (const k of ['road', 'rut', 'lip', 'dirt', 'furrow']) { const { h } = hue(T[k]); assert.ok(h > 200 && h < 260, `${k} is not blue-gray (${h.toFixed(0)})`); } for (const k of ['grass', 'grassLit', 'grassS', 'bank', 'leaf', 'leafLit', 'tree']) { const { h } = hue(T[k]); assert.ok(h > 155 && h < 215, `${k} is not teal (${h.toFixed(0)})`); }
  for (const [k, c] of Object.entries(T)) { const { h, s, v } = hue(c); assert.ok(k === 'band' || !(h > 12 && h < 42 && s > 0.35 && v > 0.35), `${k} is orange or brown (${h.toFixed(0)})`); assert.ok(c !== 0xffffff && !(h > 70 && h < 150 && s > 0.4), k); assert.ok(!(h > 255 && h < 330 && s > 0.3 && v > 0.33), `${k} is purple`); }
  for (const k of ['duster', 'dusterS', 'bale', 'baleS', 'lamp']) { const { h } = hue(T[k]); assert.ok(h >= 43 && h <= 60, `${k}: ${h.toFixed(0)}`); } for (const k of ['fence', 'bale', 'combine', 'duster']) assert.equal(REAL[k].c, T[k], k); for (const k of ['fence', 'bale', 'combine', 'duster', 'trim', 'steel']) assert.ok(apart(WHITE, T[k]) >= 1.3, `${k} is too near the white edge`);
  assert.match(src, /max\(abs\(w\.x\), 3\.95\)/, 'no leaf nearer than 3.9 m'); assert.match(src, /wall: 3\.9, roof: 6\.2/); const files = JS('files.js'); assert.match(files, /REV = 6\b/);
});

test('R3, THE FILES: small, all there, none of them asked for by a path that does not exist; without them (or after 8 s) the blocks stand in', () => {
  const size = p => statSync(new URL(`../assets/alienrun/${p}`, import.meta.url)).size / 1024; assert.ok(size('models/alien.glb') < 320); assert.ok(size('models/props.glb') < 680); assert.ok(size('moon.webp') < 60); assert.ok(size('earth/day.webp') + size('earth/clouds.webp') < 700);
  const f = JS('files.js'); assert.match(f, /WAIT = 8000/); for (const w of ['alien', 'props']) assert.ok(f.includes(`model('${w}')`), w); for (const w of ['earth/day', 'earth/clouds', 'moon']) assert.ok(f.includes(`map('${w}'`), w);
  const glb = readFileSync(new URL('../assets/alienrun/models/alien.glb', import.meta.url)), X = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8')).extras;
  assert.deepEqual(Object.keys(X.clips).sort(), ['fall', 'hit', 'leap', 'run', 'slide']); assert.equal(X.parents.length, X.bones.length); X.parents.forEach((p, i) => assert.ok(p < i, 'a bone comes after the one it hangs on')); assert.equal(X.clips.run.loop, true); assert.ok(X.bones.length <= 24);
});

test('R3, THE CREDITS stand on the page itself (*.md never deploys); the run is saved at the hit, the end card comes after the fall', () => {
  const lab = JS('lab.js'); for (const w of ['Meshy', 'NASA Earth Observatory', 'Quaternius', 'CC0']) assert.ok(lab.includes(w), w); assert.match(lab, /webglcontextlost/); assert.match(lab, /webglcontextrestored/);
  assert.ok(/\b1000\b/.test(lab), 'the end card, a second after the hit');
});

test('R7, THE END CARD: one line, the first that fits: the next stage was 10 s away at most, else 10 % at most under the best, else nothing; never in a practice run', async () => {
  const { nearLine, nextStage } = await import('../js/games/alienrun/card.js'), { SEG, TRIP_LEN, speedAt } = await import('../js/games/alienrun/course.js'), { SQUARE } = await import('../js/games/alienrun/places.js');
  const back = (i, secs, trip = 0) => { let d = trip * TRIP_LEN + SEG[i].from; for (let t = 0; t < secs * 60; t++) d -= speedAt(d - 1); return d; };
  assert.equal(nearLine(back(4, 7), 500, 5000), 'NEW YORK WAS 7 SECONDS AWAY'); assert.equal(nearLine(back(3, 9, 1), 500, 5000), 'THE FARM WAS 9 SECONDS AWAY'); assert.equal(nearLine(back(5, 1), 500, 5000), 'TIMES SQUARE WAS 1 SECOND AWAY'); assert.equal(nearLine(back(1, 0.2), 9, 9), 'THE FLIGHT WAS 1 SECOND AWAY');
  // (R9: in Times Square it counts to the foot of the red steps, up to 20 s, never to the moon; 2 % under his best goes first)
  const foot = SEG[4].from + Math.round(SQUARE.foot * 60000), end = (secs, trip = 0) => { let d = trip * TRIP_LEN + foot; for (let t = 0; t < secs * 60; t++) d -= speedAt(d - 1); return d; };
  assert.equal(nearLine(end(14), 500, 5000), 'THE STEPS WERE 14 SECONDS AWAY'); assert.equal(nearLine(end(19.9), 500, 5000), 'THE STEPS WERE 20 SECONDS AWAY'); assert.equal(nearLine(end(20.5), 500, 5000), ''); assert.equal(nearLine(end(1, 2), 500, 5000), 'THE STEPS WERE 1 SECOND AWAY'); assert.equal(nearLine(end(14), 4900, 5000), '100 SHORT OF YOUR BEST'); assert.equal(nextStage(foot), null); for (let t = 0; t <= 40; t++) { const n = nextStage(end(t || 0.1)); assert.ok(!n || n.name === 'THE STEPS' || n.name === 'TIMES SQUARE', `${t}: ${n && n.name}`); }
  assert.equal(nearLine(back(4, 7), 4900, 5000), '100 SHORT OF YOUR BEST'); assert.equal(nearLine(back(4, 7), 4899, 5000), 'NEW YORK WAS 7 SECONDS AWAY');
  assert.equal(nextStage(back(4, 10.5)), null); assert.ok(nextStage(back(4, 9.9)));
  const far = back(4, 20); assert.equal(nearLine(far, 2790, 3100), '310 SHORT OF YOUR BEST'); assert.equal(nearLine(far, 2789, 3100), ''); assert.equal(nearLine(far, 3100, 3100), ''); assert.equal(nearLine(far, 3200, 3100), ''); assert.equal(nearLine(far, 0, 0), ''); assert.equal(nearLine(far, 19000, 20000), '1,000 SHORT OF YOUR BEST');
  assert.match(JS('lab.js'), /pr \? '' : nearLine\(run\.d, s, was\)/);
});

test('R8, NEW YORK: its colors stand in one table, no orange in it; cars are not painted white; the barricade and the drone carry their white; the ball has none', () => {
  const src = JS('city.js'), T = CITIES.night; assert.equal(hexes(src).length, 0, 'city.js reads its colors from the table'); for (const k in T) assert.ok(!orange(T[k]), `${k} is orange`);
  for (const [k, c] of [['taxi', 0xffd21a], ['bus', 0xd0202e], ['barricade', 0xd62a3a], ['ball', 0x7f8bc0], ['drone', 0xff5cab]]) { assert.equal(REAL[k].c, c, k); assert.ok(apart(c, T.road) >= 1.25, `${k} against the asphalt: ${apart(c, T.road)}`); }
  assert.equal(EDGES.ball, undefined); assert.equal(EDGES.taxi, undefined); assert.match(src, /clamp\(4 \* U\.uPt\.value/, 'the white is 4 points thick'); assert.ok(!/\bexp\(|\bpow\((?!min)/.test(src));
  const files = JS('files.js'); assert.match(files, /REV = 6\b/); assert.match(JS('lab.js'), /the taxi, the bus and the drone: made with Meshy/);
});
