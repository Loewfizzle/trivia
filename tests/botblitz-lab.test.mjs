// BOT BLITZ — THE LAB + THE SWARM (botblitz-lab.html · css/botblitz.css · js/games/botblitz/*.js — docs/botblitz.md): the page read as source (hidden, not a
// game yet, no server call, no pill, the working label nowhere), the bodies stepped for real (swarm.js knows no three.js), the camera's numbers.
// The rules + the golden run: tests/botblitz-engine.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createSwarm, packSlots, bodiesOf, MOST, PACK, CAP, BOLTS, BY_CUT, HOLE_X, HOLE_F } from '../js/games/botblitz/swarm.js';
import { CAM, ZONES, BLUE, RED, TEAM, FOE, PRIZE, STONE, widthFor, rigFor, bendFor, SKY_SHARE, ease } from '../js/games/botblitz/look.js';
import { CUES, GATE_CUE, EVENT_CUE, setPlayer, quietly, cue, music } from '../js/games/botblitz/cues.js';
import { halfWidth, halfLength, reachOf, createRun, step, steer, isOver, replay, resultOf } from '../js/games/botblitz/engine.js';
import { autopilot } from '../js/games/botblitz/bot.js';
import { causeOf, clockOf } from '../js/games/botblitz/endscreen.js';
import { poseOf, HOVER, SWAP_S, LAND_S } from '../js/games/botblitz/pose.js';
import { LANE_HALF, ADD, SUB, MUL, DIV, GUN, BY, ENEMIES, DOCK, ZONES_N, STEEL, LASER, BEAM, LEAD, FP } from '../js/games/botblitz/tuning.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const BB = 'js/games/botblitz/', files = readdirSync(new URL(`../${BB}`, import.meta.url)).filter(f => f.endsWith('.js'));
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

test('THE PAGE: noindex, linked from nowhere, mapped like cleanUrls, in THE PAGES LOAD list; its own files only', () => {
  const html = read('botblitz-lab.html');
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/, 'no user-scalable=no');
  assert.match(html, /three@0\.160\.0\/build\/three\.module\.js/, 'the readable build every 3D page uses');
  const urls = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith('https://fonts.'));
  assert.deepEqual(urls, ['assets/favicon-64.png', 'css/base.css', 'css/components.css', 'css/botblitz.css', 'js/games/botblitz/lab-start.js']);
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', 'daychart.html', 'jaywalk-lab.html', 'lightsout-lab.html', 'sideways-lab.html', 'bouncer-lab.html', 'breach-lab.html', '404.html', 'manifest.webmanifest', 'sw.js', 'vercel.json'])
    assert.ok(!/bot-?\s?blitz/i.test(read(f)), `${f} does not name it`);
  // (P4A: the hidden game has its rows — nothing there links to the LAB)
  for (const f of ['js/config.js', 'js/games/metas.js', 'js/games/registry.js']) assert.ok(!/botblitz-lab/.test(read(f)), `${f} does not link the lab`);
  assert.match(read('scripts/serve.mjs'), /path === '\/botblitz-lab'/);
  assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/botblitz-lab', /);
});

test('NO SERVER, NO COUNTING ON THE LAB: no Firebase, no /api call, no board, no room in anything the lab loads (P4A: the site’s half is screen.js + the cartridge’s own files, which the lab never imports)', () => {
  const SITE = ['screen.js', 'index.js', 'meta.js', 'director.js'], seen = new Set(), todo = ['lab.js'];
  while (todo.length) { const f = todo.pop(); if (seen.has(f)) continue; seen.add(f); for (const m of code(BB + f).matchAll(/(?:from|import\()\s*'\.\/([\w-]+\.js)'/g)) todo.push(m[1]); }
  for (const f of SITE) assert.ok(!seen.has(f), `the lab never loads ${f}`);
  assert.ok(seen.has('stage.js') && seen.has('engine.js') && seen.size > 20, 'the lab runs the same game');
  for (const f of files.filter(x => !SITE.includes(x))) {
    const s = code(BB + f);
    assert.doesNotMatch(s, /firebase|\broom\.js|report\.js|match-report|core\/progress/, f);
    if (f !== 'lab.js') assert.doesNotMatch(s, /\/api\//, f);
  }
  assert.match(code(`${BB}lab.js`), /startsWith\('\/api\/'\)[\s\S]*Promise\.reject/, 'the lab shuts the door on /api');
});

test('THE WORKING LABEL is shown nowhere; no emoji; NO PILLS (no radius over 12 px, none in %)', () => {
  for (const p of ['botblitz-lab.html', 'css/botblitz.css', ...files.map(f => BB + f)]) {
    const s = read(p);
    assert.doesNotMatch(s, /roll-?\s?out/i, p); assert.doesNotMatch(s, /\p{Extended_Pictographic}/u, p);
  }
  const r = [...read('css/botblitz.css').matchAll(/border-radius:\s*([^;}]+)/g)].map(m => m[1]);
  assert.ok(r.length > 3);
  for (const v of r) assert.ok(/^\d+px$/.test(v.trim()) && parseInt(v, 10) <= 12, `border-radius: ${v}`);
});

test('ONLY THIS ZONE\'s SKY + THE NEXT ONE\'s are ever on the phone, the old one is freed; the credits are on the served page (a .md never ships); the models the lab loads are the packed ones', () => {
  const w = code(`${BB}world.js`); assert.equal([...w.matchAll(/new THREE\.Texture\(/g)].length, 1, 'one place makes a painting'); assert.match(w, /old !== t\) drop\(old\)/); assert.match(w, /t\.dispose\(\); if \(t\.bolts\) t\.bolts\.dispose\(\)/); assert.match(w, /await chip\(t\)/, 'on the GPU before it is needed, in a frame of its own'); assert.match(code(`${BB}view.js`), /function chip\(tex\) \{ return job\(\(\) => renderer\.initTexture\(tex\)\)/);
  for (const Z of Object.values(ZONES)) assert.ok(statSync(new URL(`../assets/botblitz/sky/${Z.sky}`, import.meta.url)).size < 260_000, Z.sky);
  assert.match(code(`${BB}lab.js`), /Hero bot, UFO, brute, mothership, MEGA BOT and the boss: 3D models generated with Meshy/); assert.match(code(`${BB}lab.js`), /The seven skies and the lightning: made with Grok for this game/);
  for (const f of ['hero-bot', 'ufo', 'brute', 'mothership', 'megabot', 'boss']) assert.ok(statSync(new URL(`../assets/botblitz/models/${f}.glb`, import.meta.url)).size < 330_000, `${f}: small enough for a phone`);
});

const swarm = (n, at = 0) => { const P = new Float32Array(CAP * 4), F = new Float32Array(CAP * 4), S = createSwarm({ P, F, size: 0.54, onShot: (x, f, k, far, gun) => shots.push([x, f, far, gun]) }), shots = []; S.stand(n, at); return { S, P, F, shots, run(s, x = at, push = 0, roll = 0.12) { let t = 0; for (let i = 0; i < s * 60; i++) S.step(1 / 60, x, push, roll, t += 1 / 60); } }; };

test('THE SWARM: one body a bot up to twelve, then fewer + bigger ones with gaps (187 at most, 115 at 300); new ones run in from the gate, never pop into place; the crowd settles back to its size', () => {
  assert.equal(packSlots().length, MOST * 2); assert.deepEqual([PACK, bodiesOf(150), bodiesOf(300), bodiesOf(500)], [61, 61, 115, 187]); for (let n = 0; n <= 12; n++) assert.equal(bodiesOf(n), n); for (let n = 1; n < 400; n++) assert.ok(bodiesOf(n) >= bodiesOf(n - 1)); assert.equal(bodiesOf(1999), MOST); assert.equal(MOST, 187);
  const { S, run } = swarm(10), m = bodiesOf(65);
  assert.equal(S.count(), 10);
  S.grow(65, -2.25, 1.6); assert.equal(S.pack(), m); assert.deepEqual(S.states(), [10, m - 10, 0, 0, 0, 0], 'the new ones are COMING');
  for (let i = 10; i < m; i++) { const [x, f] = S.at(i); assert.ok(Math.abs(x + 2.25) <= 1.61 && f >= 0 && f < 0.3, 'born in the gate\'s own line'); }
  run(2); assert.deepEqual(S.states(), [m, 0, 0, 0, 0, 0]);
  S.grow(1812, 2.25, 1.6, 60); assert.equal(S.pack(), MOST); run(2.5); assert.equal(S.count(), MOST, 'the spray past the cap joined the crowd');
});

test('CLEAR GAPS: two neighbours of a settled army stand a body or more apart, and the rows further than the files', () => {
  for (const n of [30, 100, 300, 3000]) {
    const { S, run } = swarm(n); run(2); const L = Array.from({ length: S.count() }, (_, i) => S.at(i)), w = 0.62 * 0.8 * S.kin(), near = L.map((a, i) => Math.min(...L.map((b, j) => (i === j ? 9 : Math.hypot(a[0] - b[0], a[1] - b[1]))))).sort((p, q) => p - q);
    assert.ok(near[Math.floor(near.length / 5)] > w * 0.95, `${n}: ${near[Math.floor(near.length / 5)].toFixed(2)} against a body of ${w.toFixed(2)}`);
  }
});

test('THE SWARM: the lost leave over the rail on the side that was hit, a loss the bodies hide is still seen, and everybody can go', () => {
  for (const side of [-1, 1]) {
    const { S, run } = swarm(100), a = bodiesOf(100), b = bodiesOf(40);
    S.shrink(40, side, a - b); assert.deepEqual(S.states(), [b, 0, a - b, 0, 0, 0]);
    run(0.6); let out = 0, n = 0; for (let i = 0; i < S.count(); i++) { const q = S.at(i); if (q[3] === 2) { n++; if (q[0] * side > 0.5) out++; } }
    assert.ok(out > n * 0.8, `${out} of ${n} went to that side`);
    run(1.8); assert.equal(S.count(), b);
  }
  const b = swarm(1812); b.S.shrink(601, 1, 70); assert.equal(b.S.pack(), MOST); assert.equal(b.S.states()[2], 70); b.run(2); assert.equal(b.S.count(), MOST);
  const c = swarm(3); c.S.shrink(0, -1, 3); c.run(2); assert.equal(c.S.count(), 0);
});

test('THE SHAPE THAT IS DRAWN IS THE RULES\': as wide + as long as they say in the open, past 150 the shape in front stays as it is, the tail grows straight back (P4B); at a rail only that side is squashed; nobody stands past the rails', () => {
  for (const n of [1, 30, 100, 150, 300, 1000, 1999]) for (const at of [0, reachOf(n) / 1000, -reachOf(n) / 1000]) {
    const { S, run } = swarm(n, at); run(1.5, at, 1); const [front, back, l, r] = S.reach(), W = halfWidth(n) / 1000, half = 0.24 * S.kin(), name = `${n} at ${at}: ${[l, r, front, back].map(v => v.toFixed(2))}`;
    assert.ok(l >= -4.31 && r <= 4.31, name);
    assert.ok(at - l + half <= Math.min(W, LANE_HALF / 1000 + at) + 0.45 && r - at + half <= Math.min(W, LANE_HALF / 1000 - at) + 0.45, `never wider than the rules: ${name}`);
    if (!at && n >= 100) { assert.ok((r - l) / 2 + half > W - 0.45, `nor narrower: ${name}`); assert.ok(Math.abs((front - back) / 2 + half - halfLength(n) / 1000) < 0.75, `its length: ${name} against ${halfLength(n)}`); }
  }
  const kin = n => { const { S, run } = swarm(n); run(1.5); return S.kin(); }; assert.equal(kin(300), kin(1000));
  assert.deepEqual(swarm(1).S.first().map(v => Math.abs(v) < 0.3), [true, true], 'bot number one stands at the centre');
});

test('MEGA BOT\'S JOIN + BURST, the bodies: they run together on the spot (nobody is lost), are not drawn while he stands, new ones still run to him, and all are back in their places within a second', () => {
  const { S, run } = swarm(300), m = bodiesOf(300), wide = () => { const r = S.reach(); return r[3] - r[2]; }, w0 = wide();
  S.gather(1, false); run(0.8); assert.ok(wide() < w0 * 0.4, `${wide()} of ${w0}`); assert.equal(S.write(0), m); S.gather(1, true); assert.equal(S.write(0), 0, 'he stands for all of them'); assert.ok(wide() < 2.3);
  S.shrink(200, 1, 20); assert.ok(S.write(0) >= 20, 'what is lost is seen leaving him'); S.grow(300, 2.25, 1.6); run(2.4); assert.equal(S.write(0), 0);
  S.burst(); S.gather(0, false); assert.equal(S.write(0), m); run(1); assert.deepEqual(S.states(), [m, 0, 0, 0, 0, 0]); assert.ok(Math.abs(wide() - w0) < 0.5);
});

test('A LASER GATE takes the OUTER ones: whoever stands furthest outside the gap leaves, over that side', () => {
  const { S, run } = swarm(100), before = Array.from({ length: S.count() }, (_, i) => S.at(i)[0]), n = 12; S.shrink(100, 0, 0); S.shrink(66, 0, n, BY_CUT, 0.6, 0.9);
  const gone = Array.from({ length: S.count() }, (_, i) => S.at(i)).filter(q => q[3] === 2).map(q => Math.abs(q[0] - 0.6)), kept = before.map(x => Math.abs(x - 0.6)).sort((a, b) => b - a); assert.equal(gone.length, n); assert.ok(Math.min(...gone) >= kept[n] - 0.01, 'the outermost ones'); assert.ok(readFileSync(new URL('../js/games/botblitz/swarm.js', import.meta.url), 'utf8').includes('fl[i] = -1'), 'drawn red as they go'); run(2); assert.equal(S.count(), bodiesOf(66));
});

test('MEGA BOT\'S MODEL: his seven parts apart, each on its own pivot; the lamp at the cannon\'s back end is dark', () => {
  const b = readFileSync(new URL('../assets/botblitz/models/megabot.glb', import.meta.url)), J = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()); assert.deepEqual(J.nodes.map(n => n.name), ['torso', 'head', 'arm_L', 'arm_R', 'leg_L', 'leg_R', 'cannon']);
  assert.ok(J.nodes.slice(1).every(n => n.translation[1] > 1.5)); assert.match(read('scripts/build-botblitz-assets.py'), /back = .*X\[:, :, 2\] < -0\.5/); assert.ok(J.accessors.length === 28);
  const m = code(`${BB}mega.js`); assert.match(m, /'torso', 'head', 'arm_L', 'arm_R', 'leg_L', 'leg_R', 'cannon'/);
});

test('THE FIRE: the two front rows, across the whole width, one after another, faster with each gun, ending where the rules\' shot lands; never more than the bolts\' own pool in the air', () => {
  const rate = [0, 1, 2].map(gun => { const { S, shots } = swarm(300); let t = 0, most = 0; for (let i = 0; i < 60; i++) { S.step(1 / 60, 0, 0, 0.12, t += 1 / 60); const n = shots.length; S.fire(1 / 60, gun, 12, () => 7); most = Math.max(most, shots.length - n); } assert.ok(most <= 5, 'never a volley'); assert.ok(shots.every(s => s[2] === 7 && s[3] === gun)); return shots.length; });
  assert.ok(rate[0] > 30 && rate[1] > rate[0] * 1.6 && rate[2] > rate[1] * 1.6, `${rate} shots a second`);
  const { S, shots } = swarm(300); let t = 0; for (let i = 0; i < 60; i++) { S.step(1 / 60, 0, 0, 0.12, t += 1 / 60); S.fire(1 / 60, 2, 12); }
  const xs = shots.map(s => s[0]); assert.ok(Math.min(...xs) < -1.9 && Math.max(...xs) > 1.9, 'the whole front');
  // (a bolt lives BOLT.reach / BOLT.v = 0.47 s: what is in the air fits the pool, the minigun's too)
  assert.ok(shots.length * 0.47 <= BOLTS);
});

test('THE CAMERA: 55° lens, 35–40° down, the army at 68–72 % of the height, the pull-back ends at the 300 bodies, a tiny army is close', () => {
  assert.equal(CAM.fov, 55); assert.ok(CAM.pitch >= 35 && CAM.pitch <= 40); assert.ok(CAM.armyAt >= 0.68 && CAM.armyAt <= 0.72);
  const at = (rig, y, f) => { const p = CAM.pitch * Math.PI / 180, dy = y - rig.h, dz = f + rig.b, d = dz * Math.cos(p) - dy * Math.sin(p), u = dy * Math.cos(p) + dz * Math.sin(p); return (1 - u / d / Math.tan(CAM.fov / 2 * Math.PI / 180)) / 2; };
  for (const half of [0.4, 0.928, 2.15, 3.444]) {
    const rig = rigFor(widthFor(half), 390 / 844), B = bendFor(rig.h, rig.b);
    assert.ok(Math.abs(at(rig, 0, 0) - CAM.armyAt) < 0.002, 'the army');
    assert.ok(Math.abs(at(rig, -B.crest * B.crest * B.bend, B.crest) - SKY_SHARE) < 0.01, 'the crest: the sky\'s own share above it');
  }
  assert.ok(widthFor(0.4) < widthFor(0.928) && widthFor(0.928) < widthFor(2.15)); assert.equal(widthFor(3.444), widthFor(9), 'no further');
  const Z = [7, 0]; let v = 0; for (let i = 0; i < 300; i++) { const a = Z[0]; ease(Z, 0, 12, CAM.zoomS, 1 / 60, CAM.zoomMax); v = Math.max(v, (Z[0] - a) * 60); assert.ok(Z[0] <= 12.0001); }
  assert.ok(v <= CAM.zoomMax * 1.01, `the zoom's top speed ${v}`); assert.ok(Math.abs(Z[0] - 12) < 0.01);
});

test('THE ZONES: seven looks, one shape, in the owner\'s order; Mars alone has no bloom; the rules know as many; looks only', () => {
  assert.deepEqual(Object.values(ZONES).map(z => z.name), ['DEEP SPACE', 'MARS', 'FROZEN MOON', 'ALIEN CITY', 'STORM WORLD', 'BLACK HOLE', 'WARP TUNNEL']); assert.equal(Object.keys(ZONES).length, ZONES_N); assert.equal(new Set(Object.values(ZONES).map(z => z.sky)).size, 7);
  const keys = Object.keys(ZONES[1]).sort(), own = z => Object.keys(z).filter(k => k !== 'fall').sort(); for (const [k, z] of Object.entries(ZONES)) { assert.deepEqual(own(z), keys, k); assert.equal(z.glow, k !== '2'); assert.equal(z.streak, k === '7' ? 1 : 0); assert.equal(z.fall || 0, { 3: 1, 5: 2 }[k] || 0, 'snow on the moon, rain in the storm'); }
  // (P3E: gray steel must stand out: no road is as bright as it but Mars’s own — the moon’s is DARK slate)
  for (const k of [3, 5]) for (const c of ZONES[k].road) assert.ok(Math.max(...c) < 0.45, `${ZONES[k].name}: a dark road`);
  for (const f of ['engine', 'army', 'course', 'tuning', 'bot']) assert.doesNotMatch(code(`${BB}${f}.js`), /look\.js|ride\.js|pose\.js/, `${f}: the rules never see a look`);
  // the enemies' colours are nobody's rail or seam
  for (const z of Object.values(ZONES)) for (const c of [z.seam, z.mid, z.railGlow]) { const [r, g, b] = c; assert.ok(!(g > r + 0.25 && g > b + 0.25) && !(r > g + 0.25 && b > g + 0.25), `${z.name}: no green, no magenta, no purple`); }
});

test('A STOP + A RIDE, the picture: the ship is over the army when its number is banked and gone at the end; a ride has them all up before the full warp, the look changes only behind it, and they stand again before the rules go on', () => {
  const at = (t, ride) => ({ ...poseOf(t / 60, ride, {}) });
  for (const ride of [false, true]) {
    const end = ride ? DOCK.ride : DOCK.ticks, a = at(0, ride), z = at(end, ride), b = at(DOCK.bank, ride);
    assert.ok(a.y > 15 && a.f > 40 && a.light === 0 && !a.lift && !a.warp, 'from out of the sky'); assert.ok(z.y > 15 && z.light === 0 && z.lift === 0 && z.warp === 0, 'gone');
    assert.ok(Math.abs(b.y - HOVER.y) < 0.2 && b.light > 0.95, 'over them, its light on');
    // gone = OFF THE SCREEN, on a phone + on a desk, over any army (it is put away there: never a pop) · it left to the right of the score
    for (const [w, h] of [[360, 640], [390, 844], [1440, 900]]) for (const half of [0.3, 2, 4.4]) for (const cx of [-3, 3]) {
      const r = rigFor(widthFor(half), w / h), up = z.y - z.f * z.f * bendFor(r.h, r.b).bend - r.h, back = z.f + r.b, R = CAM.pitch * Math.PI / 180, T = Math.tan(CAM.fov / 2 * Math.PI / 180), d = back * Math.cos(R) - up * Math.sin(R);
      const left = (cx * 0.7 + z.x - cx * CAM.follow - 3) / (d * T * w / h), low = ((up - 1.2) * Math.cos(R) + back * Math.sin(R)) / (d * T); assert.ok(left > 1 || low > 1, `${w} × ${h}, an army ${half} wide at ${cx}: still there at the end (${left.toFixed(2)}, ${low.toFixed(2)})`);
    }
    let was = a; for (let t = 1; t <= end; t++) { const q = at(t, ride); for (const k of ['light', 'lift', 'warp']) { assert.ok(q[k] >= 0 && q[k] <= 1); assert.ok(Math.abs(q[k] - was[k]) < 0.13, `${k} at ${t}: no jump`); } if (!ride) assert.ok(!q.lift && !q.warp); was = q; }
  }
  const s = Math.round(SWAP_S * 60); assert.equal(at(s, true).warp, 1); assert.equal(at(s + 2, true).warp, 1); assert.equal(at(s, true).lift, 1); assert.ok(LAND_S * 60 <= DOCK.ride - 20); assert.equal(at(Math.ceil(LAND_S * 60), true).lift, 0);
});

test('THE BEST is a SCORE, kept only by a run with no switch: every other key of the address = a lab run; a new course every run', () => {
  const s = code(`${BB}stage.js`), l = code(`${BB}lab.js`); assert.match(s, /BEST_KEY = 'bb:score-p3e'/, 'P3E, the owner: a harder game, best scores start fresh'); assert.match(s, /isNew = counts && !G && R\.score > was/, 'the lab’s own best (the site’s is the server’s)'); assert.match(s, /seed: seed \|\| newSeed\(\)/); assert.match(s, /drawAhead\(run\.seed, run\.next\)/);
  assert.match(l, /counts: \[\.\.\.q\.keys\(\)\]\.every\(k => k === 'sound' \|\| k === 'panel'\)/); assert.match(l, /'A STOP', \{ show: 'stop'/); assert.match(l, /'A RIDE', \{ show: 'ride'/); assert.match(l, /Object\.keys\(ZONES\)\.map/); assert.doesNotMatch(l, /'look'|sunUpNow|AUTO/); assert.doesNotMatch(read('css/botblitz.css'), /data-look/);
  const e = code(`${BB}endscreen.js`); assert.match(e, /NEW RECORD/); assert.match(e, /BIGGEST ARMY/); assert.match(e, /place\.textContent = d\.place/, 'the zone reached');
});

test('THE COLOURS: blue + red gates, the count\'s colour is THE WARNING\'s alone (P4C), the enemies\' colours are theirs alone', () => {
  const hue = c => { const [r, g, b] = c, m = Math.max(r, g, b), d = m - Math.min(r, g, b); return ((m === r ? (g - b) / d : m === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360; }, near = (a, b) => Math.abs((a - b + 540) % 360 - 180);
  assert.ok(near(hue(BLUE), 225) < 12, `${hue(BLUE)}`); assert.ok(near(hue(RED), 355) < 15); assert.ok(near(hue(TEAM), 188) < 14);
  for (const [k, h] of [['green', 120], ['orange', 26], ['magenta', 318]]) { assert.ok(near(hue(FOE[k]), h) < 20, `${k} ${hue(FOE[k])}`); for (const c of [BLUE, RED, TEAM]) assert.ok(near(hue(FOE[k]), hue(c)) > 25 || k === 'orange' && near(hue(FOE[k]), hue(c)) > 20, `${k} is nobody else's`); }
  const s = code(`${BB}view.js`); assert.doesNotMatch(s, /\btint\b/, 'no loss + no gain colours the count (P4C: tests/botblitz-danger.test.mjs)'); assert.equal(s.match(/\bGOLD\b/g).length, 3, 'gold ink on prizes only: the x2 a RAMPAGE won (P3E) + THE BOSS\'s +10,000 (P3F)');
});

test('THE COUNT HANGS UNDER THE ARMY: from the last row down, inside the screen, above the home bar', () => {
  const s = code(`${BB}view.js`); assert.match(s, /foot = Math\.min\(-0\.86, R\[1\]\)/, 'a leader alone stands over it too'); assert.match(s, /E2\[1\] \+ hud\.tagH \/ 2 \+ 13/); assert.match(s, /vh - Math\.max\(safeB, 6\) - hud\.tagH \/ 2/);
});

test('NO NAMES YET: no enemy\'s working name in anything the page can show', () => {
  assert.ok(ENEMIES.every(e => e.name === ''));
  const shown = [...files.flatMap(f => [...code(BB + f).matchAll(/'([^'\n]*)'/g)].map(m => m[1])), read('botblitz-lab.html')].filter(t => /[A-Z]{2}/.test(t));
  for (const t of shown) assert.doesNotMatch(t, /\b(BLOB|SNATCHER|TRIPOD|ROGUES?|STOMPER)\b/, t); for (const f of ['stage.js', 'view.js', 'endscreen.js', 'labels.js']) for (const m of code(BB + f).matchAll(/'([^'\n]*)'/g)) assert.doesNotMatch(m[1], /\b(UFO|BRUTE)\b/, `${f}: the players see no name of theirs`);
  assert.deepEqual([SUB, DIV, BY + 1, BY + 2, BY + 3, BY + 4, BY + 5, BY + STEEL, BY + LASER, 0].map(causeOf), ['SUBTRACTED', 'DIVIDED AWAY', 'SWALLOWED', 'BLASTED', 'TRAMPLED', 'OVERRUN', 'FLATTENED', 'FLATTENED', 'SLICED', 'DESTROYED']);
  for (const f of files) assert.doesNotMatch(code(BB + f), /TIME.S UP/, `${f}: there is no clock to run out`);
});

test('THE SOUND HOOKS: one hook an event of the rules, silent until a player is handed over, a player that throws never reaches the game', () => {
  for (const k of ['FLIP', 'CRASH', 'ZAP']) assert.ok(CUES[k]);
  assert.equal(new Set(Object.values(CUES)).size, Object.keys(CUES).length);
  for (const [op, k] of [[ADD, 'PLUS'], [SUB, 'MINUS'], [MUL, 'TIMES'], [DIV, 'DIVIDE'], [GUN, 'GUN']]) assert.equal(GATE_CUE[op], CUES[k]);
  const told = new Set([...read(`${BB}engine.js`).matchAll(/(?:say\(ev, \{ k: |const e = \{ k: |lose\([^;]*?ev, )'(\w+)'/g)].map(m => m[1])); told.delete('gate'); told.delete('out'); const own = code(`${BB}ears.js`); for (const k of ['bump', 'freed', 'ambush', 'smite', 'melted', 'inside', 'fixed', 'mow', 'swept', 'clash', 'broke']) { assert.ok(told.delete(k) && own.includes(`e.k === '${k}'`), `${k}: heard in the sounds there were (P4I: ears.js)`); }
  assert.ok(told.size >= 13, `${[...told]}`); for (const k of told) assert.ok(EVENT_CUE[k], `${k} has its hook`); for (const v of Object.values(EVENT_CUE)) assert.ok(Object.values(CUES).includes(v));
  cue(CUES.PLUS); const got = []; setPlayer({ cue: (n, d) => { got.push([n, d]); throw new Error('x'); }, music: z => got.push(z) });
  cue(CUES.BURST, { from: 1 }); music(2); setPlayer(null); cue(CUES.LOST);
  assert.deepEqual(got, [[CUES.BURST, { from: 1 }], 2]);
  quietly(true); setPlayer({ cue: n => got.push(n) }); cue(CUES.LOST); quietly(false); setPlayer(null); assert.equal(got.length, 2, 'ticks nobody watches make no sound');
  const s = code(`${BB}stage.js`) + code(`${BB}ears.js`); for (const k of ['BURST', 'LOST', 'TICK', 'TREAD', 'HUM', 'START', 'OUT', 'COUNT', 'MISS', 'RECORD', 'FIRE', 'METAL', 'ROLL', 'CHIP', 'STEP', 'BEAM', 'CHARGE', 'STILL', 'HEART']) assert.match(s, new RegExp(`CUES\\.${k}`)); assert.match(s, /GATE_CUE\[/); assert.match(s, /EVENT_CUE\[/); assert.match(s, /music\(z\)/);
});

test('THE GATES ON THE SCREEN: glass that ticks against metal that is locked, digits of one width redrawn ≤ 10 a second, 0 is white, never a blend of red + blue; "+15 MORE" is small, white + short', () => {
  const g = code(`${BB}gates.js`), v = code(`${BB}view.js`), l = code(`${BB}labels.js`); assert.match(g, /flip\(/); assert.match(g, /STEP = 0\.1;/); assert.match(l, /more\(/); assert.match(v, /\.miss\b/);
  for (const f of files) assert.doesNotMatch(code(BB + f), /navigator\.vibrate/, `${f}: no buzz`);
});

test('THE HUNT, the pictures (P3B): ?enemy=steel, ?show=storm, P3E\'s six with their buttons; a gun\'s gate is steel like × + ÷; numbers always white; the death told from the run\'s own numbers; three big flashes a second at most', () => {
  const l = code(`${BB}lab.js`), s = code(`${BB}stage.js`), v = code(`${BB}view.js`), g = code(`${BB}gates.js`), css = read('css/botblitz.css');
  for (const m of [/'rock', 'steel', 'laser'/, /'storm', 'ufo', 'brute', 'armor', 'avalanche', 'rampage', 'door', 'mega', 'slam', 'missiles', 'boss', 'core', 'overtime', 'ends', 'wall', 'saved', 'column', 'pods', 'danger', 'claw', 'megalaser', 'lastchance', 'strike', 'lost', 'loading', 'crowd', 'spikes', 'labels', 'target', 'horde', 'flood', 'first', 'gate', 'stream', 'ambush', 'missing', 'barrier', 'giant'\]/, /pick: word\('pick', \['right', 'wrong'\]\)/, /group\('NEW: NO WAY BACK'/, /'SPACE', '1'\], \['MARS', '2'\], \['ICE', '3'/, /\{ show: 'target', at: null, zone,/, /\{ show: 'flood', pick: null, n: null, at: 'gold'/, /'RED OR BLUE', \{ show: 'danger'/, /'CLAW LASER', \{ show: 'claw'/, /'MEGA LASER', \{ show: 'megalaser'/, /'GETTING AWAY', \{ show: 'lastchance'/, /'STORM WORLD', \{ show: 'strike', zone: '5'/, /'IT SAVES YOU', \{ show: 'saved'/, /'THE COLUMN', \{ show: 'column'/, /'THE PODS', \{ show: 'pods'/, /whole\('zone', 1, 7\)/, /'AVALANCHE', \{ show: 'avalanche'/, /'RAMPAGE', \{ show: 'rampage'/, /'THE DOOR', \{ show: 'door'/, /'LASER', \{ show: 'mega'/, /'GROUND SLAM', \{ show: 'slam'/, /'MISSILE STORM', \{ show: 'missiles'/, /'THE UFO', \{ show: 'ufo'/, /'THE BRUTE', \{ show: 'brute'/, /'ROCK STORM', \{ show: 'storm'/, /'THE BOSS', \{ show: 'boss'/, /'HIS CORE', \{ show: 'core'/, /'OVERTIME', \{ show: 'overtime'/, /'END CARDS', \{ show: 'ends'/, /'GRAY ROCKS', \{ enemy: 'steel'/]) assert.match(l, m);
  // (the sum + the other gate's rest are the event's: what stood there, what the gate said, what the other would have left — nothing is worked out for show)
  assert.match(s, /\.miss > 0/); assert.match(s, /leftN\.textContent = `= \$\{nice\(e\.miss\)\}`/); assert.doesNotMatch(s, /'LEFT'|'RIGHT'/, 'the other gate says a number, never a word that could be a direction'); assert.match(css, /\.bb-sum \{/); assert.match(css, /\.bb-left-in \{/); assert.doesNotMatch(s, /Math\.random/);
  assert.match(v, /time - bigAt < FLASH_GAP/); const gap = Number((v.match(/FLASH_GAP = ([\d.]+)/) || [])[1]); assert.ok(gap >= 0.33, `${gap} s between two big flashes`);
  assert.ok(g.includes('GUN') && l.length > 0);
});

test('THE LEADER on the screen (P3C): he stands exactly at the rules\' centre at every size, on a swing and at a rail, 2.2 to 2.5 drones big; no drone comes into his hole; he is never the one that is lost', () => {
  const L = code(`${BB}leader.js`), k = Number(L.match(/LEAD_X = ([\d.]+)/)[1]); assert.ok(k >= 2.2 && k <= 2.5); assert.deepEqual(L.match(/HOLE = Object\.freeze\(\[([\d., ]+)\]/)[1].split(', ').map(Number), [HOLE_X, HOLE_F], 'one hole');
  for (const n of [2, 12, 20, 60, 100, 300, 3000]) {
    const { S, run } = swarm(n); run(2); const kin = S.kin(); assert.ok(k / kin >= 2.2 && k / kin <= 2.5, `${n}: ${k / kin} drones`);
    const near = () => { let m = 9; for (let i = 0; i < S.count(); i++) { const [x, f, , st] = S.at(i), c = S.first(); if (st || (x === c[0] && f === c[1])) continue; m = Math.min(m, Math.hypot((x - c[0]) / HOLE_X, (f - c[1]) / HOLE_F)); } return m; };
    assert.deepEqual([...S.first()], [0, 0]); assert.ok(near() > 0.9, `${n}: ${near()}`);
    let at = 0; for (let i = 0; i < 40; i++) { at += 0.045; S.step(1 / 60, at, 0, 0.12, i / 60); assert.ok(Math.abs(S.first()[0] - at) < 1e-5 && S.first()[1] === 0, 'on a swing too'); } assert.ok(near() > 0.62, `${n} on a swing: ${near()}`);
    S.shrink(1, 1, 5); assert.ok(S.first(), 'the drones go, he stays'); run(2, at); assert.equal(S.count(), 1); assert.equal(S.at(0)[3], 0);
  }
});

test('ONE COLOUR, ONE MEANING (P3C): gold is the weapon gates\' frame, the gold rock, the streak + its RAMPAGE (P3E), nothing else; plain rocks are sandstone; the warp takes the colour of the zone it leads to, never purple', () => {
  const near = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i]))); assert.ok(near(STONE, [0xb0 / 255, 0x8a / 255, 0x63 / 255]) < 0.01); assert.ok(PRIZE[0] > 0.95 && PRIZE[1] > 0.65 && PRIZE[2] < 0.2);
  for (const f of files) assert.doesNotMatch(code(BB + f), /\bAMBER\b/, `${f}: no amber left`); assert.match(code(`${BB}gates.js`), /PRIZE/); assert.match(code(`${BB}foes.js`), /if \(vS\.w > 0\.5\) \{/, 'the gold rock has a look of its own'); assert.match(code(`${BB}view.js`), /STONE/);
  const W = Object.values(ZONES).map(z => z.warp); assert.ok(W.every(w => w && w.length >= 1 && w.length <= 2), 'a new zone only names its colour');
  for (const w of W) for (const [r, g, b] of w) assert.ok(!(b > g + 0.15 && r > g), `purple: ${[r, g, b]}`);
  const [, mars, moon, city, storm, hole, tunnel] = W.map(w => w[0]); assert.ok(mars[0] > 0.9 && mars[1] < 0.55 && mars[2] < 0.2, 'hot orange'); assert.ok(city[0] > 0.9 && city[1] > 0.7 && city[2] < 0.2, 'gold'); assert.ok(moon[2] > 0.95 && moon[0] > 0.8, 'ice white'); assert.ok(storm[0] < 0.2 && storm[1] > storm[2] && storm[2] > 0.6, 'teal'); assert.ok(Math.min(...hole) > 0.9, 'white'); assert.ok(W[5][1][0] > 0.9 && W[5][1][2] < 0.3, 'a thin amber edge'); assert.ok(tunnel[0] < 0.2 && tunnel[1] > 0.8 && tunnel[2] > 0.9, 'electric cyan');
  assert.match(code(`${BB}ride.js`), /warpTo/); assert.match(code(`${BB}view.js`), /ship\.warpTo\(/);
});

test('THE WORDS (P3C): bots gained or lost say BOTS, losses are one number that adds up, the hint says DRAG LEFT OR RIGHT, the score has its commas', () => {
  const l = code(`${BB}labels.js`), v = code(`${BB}view.js`), s = code(`${BB}stage.js`); assert.match(code(`${BB}atlas.js`), /'BOTS'/); assert.match(l, /if \(gone\.at < ADD_UP\) \{ gone\.v \+= v/); assert.match(l, /COMMA/);
  assert.match(v, /labels\.gain\(/); assert.match(v, /labels\.loss\(/); assert.match(v, /labels\.tally\(/); assert.match(s, /DRAG LEFT OR RIGHT/); assert.doesNotMatch(s + v, /labels\.pop\(/);
});

test('MEGA BOT\'S LASER (P3D): a round beam in the air that ENDS where its reach ends, about 3/4 of the way up the road, in a burning tip; one and a half lanes wide, his cannon\'s own bolts are gone; at most three big flashes a second', () => {
  assert.ok(BEAM.half * 2 / FP > 3 && BEAM.half * 2 / FP < 3.6); assert.ok(BEAM.far >= 15 * FP && BEAM.far <= 20 * FP); const b = code(`${BB}beam.js`); assert.match(b, /TIP = BEAM\.far \/ FP/, 'the picture ends where the rules do'); assert.doesNotMatch(b, /crest|78/); assert.ok(Number(b.match(/HANG = ([\d.]+)/)[1]) >= 1, 'chest height'); assert.ok(BEAM.steel >= 18 && BEAM.steel <= 22, 'gray steel holds about a third of a second');
  const v = code(`${BB}view.js`); assert.match(v, /createBeam\(/); assert.ok(Number(v.match(/FLASH_GAP = ([\d.]+)/)[1]) >= 0.333);
});

test('THE TIME on the end card (P3D, the owner): right under the score, minutes + seconds out of the run\'s own ticks — the replay gives the same; the stops + the rides count; nothing like it during the run', () => {
  assert.deepEqual([0, 59, 60, 3599, 3600, 9660, 9719, 16084, 36000].map(clockOf), ['0:00', '0:00', '0:01', '0:59', '1:00', '2:41', '2:41', '4:28', '10:00']);
  const e = code(`${BB}endscreen.js`), s = code(`${BB}stage.js`), css = read('css/botblitz.css'); assert.match(e, /h\('div\.bb-fin-n', score\), best,\s*h\('div\.bb-fin-time'/, 'the number, its record line, the time (P3F, the owner\'s order)'); assert.match(s, /score: R\.score, ticks: R\.ticks/, 'the rules\' own number');
  const px = k => Number(css.match(new RegExp(`${k}[^{]*\\{[^}]*?(\\d+)px`))[1]); assert.ok(css.match(/\.bb-fin-time b \{ font: 700 (\d+)px/)[1] >= 22 && px('\\.bb-fin-time \\{ font') >= 0); assert.doesNotMatch(css.match(/\.bb-fin-time[^}]*\}/)[0], /border-radius|background/, 'no pill');
  for (const f of files.filter(n => n !== 'endscreen.js')) assert.doesNotMatch(code(BB + f), /clockOf|bb-fin-time/, `${f}: no clock in the run`);
  let run, held = 0; for (let n = 0; n < 9 && held < 400; n++) { run = createRun({ seed: `time-${n}` }); held = 0; while (!isOver(run)) { steer(run, autopilot(run, { rule: 0.8 })); step(run); if (run.dk) held++; } } const back = replay({ seed: run.seed, log: run.log }); assert.ok(held >= 400, 'stops + rides are in it'); assert.equal(resultOf(run).ticks, run.t); assert.equal(clockOf(resultOf(back).ticks), clockOf(resultOf(run).ticks));
});

test('THE LAST REPAIR (P3D; P3E: the 4th): the 4th mothership says LAST REPAIR, a later one NO REPAIRS while he is cracked; the bank\'s own number rolls into the score from right under it, never over a gate', () => {
  const s = code(`${BB}stage.js`), v = code(`${BB}view.js`); assert.match(s, /'LAST REPAIR' : 'NO REPAIRS'/); assert.match(v, /labels\.num\(B\.v, vw \/ 2, safeT \+ 38 \+ 50 \* \(1 - e\)/); assert.equal(LEAD.mends, 4);
  const run = createRun({ seed: 'last' }), told = []; while (told.length < 10 && !isOver(run) && run.t < 40000) { run.count = Math.max(run.count, 90); run.cr = 1; run.sf = 9; const ev = []; step(run, ev); for (const e of ev) if (e.k === 'bank') told.push(e.last || 0); } assert.deepEqual(told, [0, 0, 0, 1, 2, 2, 2, 2, 2, 2]);
});

test('ARMOR REPAIRED (P3E, the owner): said as the last plate snaps on, only when he was cracked; one shout at a time; NEW RECORD on one line', () => {
  const s = code(`${BB}stage.js`), v = code(`${BB}view.js`), css = read('css/botblitz.css');
  assert.match(s, /'ARMOR REPAIRED'/); assert.match(s, /onMended: \(\) => mended\(\)/); assert.match(v, /onMended\(\)/); assert.match(s, /lastToo = true/, 'LAST REPAIR goes with it, under it');
  assert.equal((s.match(/shout\.textContent = /g) || []).length, 1, 'one builder'); for (const [t, kind] of [['AVALANCHE!', 'red'], ['RAMPAGE!', 'rage'], ['MEGA BOT!', '']]) assert.ok(s.includes(`call('${t}', '${kind}'`), t);
  assert.match(css, /\.bb-shout\.is-red \{/); assert.match(css, /\.bb-shout\.is-gold \{/); assert.match(css, /\.bb-fin > \* \{[^}]*white-space: nowrap;/, 'every line of the end card is one line');
  // it is never said without a crack: a repair is only told by the rules when there was one
  for (const how of ['ship', 'shield']) { const run = createRun({ seed: 'mended', count: 200 }), ev = []; for (let i = 0; i < 2600 && !isOver(run); i++) { run.count = 200; run.sf = 9; run.cr = 0; if (how === 'shield') { run.sp = 1; } step(run, ev); } assert.ok(!ev.some(e => e.k === 'repair'), how); }
});
