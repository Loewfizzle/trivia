// BOT BLITZ — THE LAB + THE SWARM (botblitz-lab.html · css/botblitz.css · js/games/botblitz/*.js — docs/botblitz.md): the page read as source (hidden, not a
// game yet, no server call, no pill, the working label nowhere), the bodies stepped for real (swarm.js knows no three.js), the camera's numbers.
// The rules + the golden run: tests/botblitz-engine.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createSwarm, packSlots, CAP, BOLTS } from '../js/games/botblitz/swarm.js';
import { CAM, ZONES, BLUE, RED, TEAM, FOE, widthFor, rigFor, bendFor, SKY_SHARE, ease } from '../js/games/botblitz/look.js';
import { CUES, GATE_CUE, EVENT_CUE, setPlayer, cue, music } from '../js/games/botblitz/cues.js';
import { halfWidth } from '../js/games/botblitz/engine.js';
import { causeOf } from '../js/games/botblitz/endscreen.js';
import { BODIES, ADD, SUB, MUL, DIV, GUN, BY, ENEMIES } from '../js/games/botblitz/tuning.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const BB = 'js/games/botblitz/', files = readdirSync(new URL(`../${BB}`, import.meta.url)).filter(f => f.endsWith('.js'));
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

test('THE PAGE: noindex, linked from nowhere, not a game yet, mapped like cleanUrls, in THE PAGES LOAD list; its own files only', () => {
  const html = read('botblitz-lab.html');
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/, 'no user-scalable=no');
  assert.match(html, /three@0\.160\.0\/build\/three\.module\.js/, 'the readable build every 3D page uses');
  const urls = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith('https://fonts.'));
  assert.deepEqual(urls, ['assets/favicon-64.png', 'css/base.css', 'css/components.css', 'css/botblitz.css', 'js/games/botblitz/lab.js']);
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', 'daychart.html', 'jaywalk-lab.html', 'lightsout-lab.html', 'sideways-lab.html', 'bouncer-lab.html', 'breach-lab.html', '404.html', 'manifest.webmanifest', 'sw.js', 'vercel.json', 'js/config.js', 'js/games/metas.js', 'js/games/registry.js'])
    assert.ok(!/bot-?\s?blitz/i.test(read(f)), `${f} does not name it`);
  assert.match(read('scripts/serve.mjs'), /path === '\/botblitz-lab'/);
  assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/botblitz-lab', /);
});

test('NO SERVER, NO COUNTING: no Firebase, no /api call, no board, no room anywhere in the game', () => {
  for (const f of files) {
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

test('ONLY THE ACTIVE ZONE\'s SKY is asked for; the credits are on the served page (a .md never ships); the models the lab loads are the packed ones', () => {
  assert.equal([...code(`${BB}world.js`).matchAll(/TextureLoader\(\)\.load/g)].length, 1);
  assert.match(code(`${BB}lab.js`), /Hero bot, saucer, walker, supply pod and mothership: 3D models generated with Meshy/); assert.match(code(`${BB}lab.js`), /made with Grok for this game/);
  for (const f of ['hero-bot', 'saucer', 'stomper', 'supply-pod', 'mothership']) assert.ok(statSync(new URL(`../assets/botblitz/models/${f}.glb`, import.meta.url)).size < 330_000, `${f}: small enough for a phone`);
});

const swarm = (n, at = 0) => { const P = new Float32Array(CAP * 4), F = new Float32Array(CAP * 4), S = createSwarm({ P, F, size: 0.54, onShot: (x, f, k, far, gun) => shots.push([x, f, far, gun]) }), shots = []; S.stand(n, at); return { S, P, F, shots, run(s, x = at, push = 0, roll = 0.12) { let t = 0; for (let i = 0; i < s * 60; i++) S.step(1 / 60, x, push, roll, t += 1 / 60); } }; };

test('THE SWARM: as many bodies as the count up to 300; new ones run in from the gate, never pop into place; the crowd settles back to its size', () => {
  assert.equal(packSlots().length, BODIES * 2);
  const { S, run } = swarm(10);
  assert.equal(S.count(), 10);
  S.grow(65, -2.25, 1.6); assert.equal(S.pack(), 65); assert.deepEqual(S.states(), [10, 55, 0, 0, 0], 'the new ones are COMING');
  for (let i = 10; i < 65; i++) { const [x, f] = S.at(i); assert.ok(Math.abs(x + 2.25) <= 1.61 && f >= 0 && f < 0.3, 'born in the gate\'s own line'); }
  run(2); assert.deepEqual(S.states(), [65, 0, 0, 0, 0]);
  S.grow(4812, 2.25, 1.6, 60); assert.equal(S.pack(), 300); run(2.5); assert.equal(S.count(), 300, 'the spray past the cap joined the crowd');
});

test('THE SWARM: the lost leave over the rail on the side that was hit, a loss the bodies hide is still seen, and everybody can go', () => {
  for (const side of [-1, 1]) {
    const { S, run } = swarm(100);
    S.shrink(40, side, 60); assert.deepEqual(S.states(), [40, 0, 60, 0, 0]);
    run(0.6); let out = 0, n = 0; for (let i = 0; i < S.count(); i++) { const a = S.at(i); if (a[3] === 2) { n++; if (a[0] * side > 0.5) out++; } }
    assert.ok(out > n * 0.8, `${out} of ${n} went to that side`);
    run(1.8); assert.equal(S.count(), 40);
  }
  const b = swarm(300); b.S.shrink(300, 1, 70); assert.equal(b.S.pack(), 300); assert.equal(b.S.states()[2], 70); b.run(2); assert.equal(b.S.count(), 300);
  const c = swarm(3); c.S.shrink(0, -1, 3); c.run(2); assert.equal(c.S.count(), 0);
});

test('THE SWARM: nobody stands past the rails, however hard it is pressed; pressed = narrower + longer', () => {
  const { S, run } = swarm(300, 1.05);
  run(1); const a = [...S.reach()]; run(1.5, 1.05, 1); const b = [...S.reach()];
  assert.ok(b[3] <= 4.31 && b[2] >= -4.31); assert.ok(b[3] - b[2] < a[3] - a[2], 'narrower'); assert.ok(b[0] - b[1] > a[0] - a[1], 'longer');
});

test('THE FIRE: the two front rows, across the whole width, one after another, faster with each gun, ending where the rules\' shot lands; never more than the bolts\' own pool in the air', () => {
  const rate = [0, 1, 2].map(gun => { const { S, shots } = swarm(300); let t = 0, most = 0; for (let i = 0; i < 60; i++) { S.step(1 / 60, 0, 0, 0.12, t += 1 / 60); const n = shots.length; S.fire(1 / 60, gun, 12, () => 7); most = Math.max(most, shots.length - n); } assert.ok(most <= 5, 'never a volley'); assert.ok(shots.every(s => s[2] === 7 && s[3] === gun)); return shots.length; });
  assert.ok(rate[0] > 30 && rate[1] > rate[0] * 1.6 && rate[2] > rate[1] * 1.6, `${rate} shots a second`);
  const { S, shots } = swarm(300); let t = 0; for (let i = 0; i < 60; i++) { S.step(1 / 60, 0, 0, 0.12, t += 1 / 60); S.fire(1 / 60, 2, 12); }
  const xs = shots.map(s => s[0]); assert.ok(Math.min(...xs) < -2.6 && Math.max(...xs) > 2.6, 'the whole front');
  // (a bolt lives BOLT.reach / BOLT.v = 0.47 s: what is in the air fits the pool, the minigun's too)
  assert.ok(shots.length * 0.47 <= BOLTS);
});

test('THE CAMERA: 55° lens, 35–40° down, the army at 68–72 % of the height, the pull-back ends at the 300 bodies, a tiny army is close', () => {
  assert.equal(CAM.fov, 55); assert.ok(CAM.pitch >= 35 && CAM.pitch <= 40); assert.ok(CAM.armyAt >= 0.68 && CAM.armyAt <= 0.72);
  const at = (rig, y, f) => { const p = CAM.pitch * Math.PI / 180, dy = y - rig.h, dz = f + rig.b, d = dz * Math.cos(p) - dy * Math.sin(p), u = dy * Math.cos(p) + dz * Math.sin(p); return (1 - u / d / Math.tan(CAM.fov / 2 * Math.PI / 180)) / 2; };
  for (const half of [0.21, 0.771, 2, 3.444]) {
    const rig = rigFor(widthFor(half), 390 / 844), B = bendFor(rig.h, rig.b);
    assert.ok(Math.abs(at(rig, 0, 0) - CAM.armyAt) < 0.002, 'the army');
    assert.ok(Math.abs(at(rig, -B.crest * B.crest * B.bend, B.crest) - SKY_SHARE) < 0.01, 'the crest: the sky\'s own share above it');
  }
  assert.ok(widthFor(0.21) < widthFor(0.771) && widthFor(0.771) < widthFor(2)); assert.equal(widthFor(3.444), widthFor(9), 'no further');
  const Z = [7, 0]; let v = 0; for (let i = 0; i < 300; i++) { const a = Z[0]; ease(Z, 0, 12, CAM.zoomS, 1 / 60, CAM.zoomMax); v = Math.max(v, (Z[0] - a) * 60); assert.ok(Z[0] <= 12.0001); }
  assert.ok(v <= CAM.zoomMax * 1.01, `the zoom's top speed ${v}`); assert.ok(Math.abs(Z[0] - 12) < 0.01);
});

test('THE ARMY STANDS AS WIDE AS THE RULES SAY: past 300 the same bodies spread + grow with the count', () => {
  for (const n of [300, 1000, 4812]) { const { S, run } = swarm(n); run(1.5); const [, , l, r] = S.reach(), w = (r - l) / 2 * 1000; assert.equal(S.count(), BODIES); assert.ok(Math.abs(w - halfWidth(n)) < 420, `${n}: ${Math.round(w)} against ${halfWidth(n)}`); }
  const kin = n => { const { S, run } = swarm(n); run(1.5); return S.kin(); }; assert.ok(kin(300) <= kin(1000) && kin(1000) < kin(4812));
  assert.deepEqual(swarm(1).S.first().map(v => Math.abs(v) < 0.3), [true, true], 'bot number one stands at the centre');
});

test('THE ZONES: 1 = deep space, 2 = Mars, the bloom is the dark one\'s; the old day / night switch is gone from the lab', () => {
  assert.deepEqual(Object.keys(ZONES), ['1', '2']); assert.ok(ZONES[1].glow && !ZONES[2].glow);
  const s = code(`${BB}lab.js`); assert.match(s, /get\('zone'\) === '2' \? 2 : 1/); assert.doesNotMatch(s, /'look'|sunUpNow|AUTO/); assert.doesNotMatch(read('css/botblitz.css'), /data-look/);
});

test('THE COLOURS: blue + red gates, the count fades through WHITE, the enemies\' colours are theirs alone', () => {
  const hue = c => { const [r, g, b] = c, m = Math.max(r, g, b), d = m - Math.min(r, g, b); return ((m === r ? (g - b) / d : m === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360; }, near = (a, b) => Math.abs((a - b + 540) % 360 - 180);
  assert.ok(near(hue(BLUE), 225) < 12, `${hue(BLUE)}`); assert.ok(near(hue(RED), 355) < 15); assert.ok(near(hue(TEAM), 188) < 14);
  for (const [k, h] of [['green', 120], ['purple', 275], ['magenta', 318]]) { assert.ok(near(hue(FOE[k]), h) < 20, `${k} ${hue(FOE[k])}`); for (const c of [BLUE, RED, TEAM]) assert.ok(near(hue(FOE[k]), hue(c)) > 25, `${k} is nobody else's`); }
  const s = code(`${BB}view.js`); assert.match(s, /1 \+ \(e\[i\] - 1\) \* q/, 'the tag\'s edge goes through white'); assert.doesNotMatch(s, /GOLD/);
});

test('THE COUNT HANGS UNDER THE ARMY: from the last row down, inside the screen, above the home bar', () => {
  const s = code(`${BB}view.js`); assert.match(s, /foot = Math\.min\(-0\.3, R\[1\]\)/); assert.match(s, /E2\[1\] \+ hud\.tagH \/ 2 \+ 13/); assert.match(s, /vh - Math\.max\(safeB, 10\) - hud\.tagH \/ 2/);
});

test('NO NAMES YET: no enemy\'s working name in anything the page can show', () => {
  assert.ok(ENEMIES.every(e => e.name === ''));
  const shown = [...files.flatMap(f => [...code(BB + f).matchAll(/'([^'\n]*)'/g)].map(m => m[1])), read('botblitz-lab.html')].filter(t => /[A-Z]{2}/.test(t));
  for (const t of shown) assert.doesNotMatch(t, /\b(BLOB|SNATCHER|TRIPOD|ROGUES?|STOMPER)\b/, t);
  assert.deepEqual([SUB, DIV, BY + 1, BY + 2, BY + 3, BY + 4, BY + 5, 0].map(causeOf), ['SUBTRACTED', 'DIVIDED AWAY', 'SWALLOWED', 'BEAMED UP', 'STOMPED', 'OVERRUN', 'HIT THE VAULT', 'TIME’S UP']);
});

test('THE SOUND HOOKS: one hook an event of the rules, silent until a player is handed over, a player that throws never reaches the game', () => {
  assert.equal(new Set(Object.values(CUES)).size, Object.keys(CUES).length);
  for (const [op, k] of [[ADD, 'PLUS'], [SUB, 'MINUS'], [MUL, 'TIMES'], [DIV, 'DIVIDE'], [GUN, 'GUN']]) assert.equal(GATE_CUE[op], CUES[k]);
  const told = new Set([...read(`${BB}engine.js`).matchAll(/(?:say\(ev, \{ k: |const e = \{ k: |lose\([^;]*?ev, )'(\w+)'/g)].map(m => m[1])); told.delete('gate'); told.delete('out');
  assert.ok(told.size >= 13, `${[...told]}`); for (const k of told) assert.ok(EVENT_CUE[k], `${k} has its hook`); for (const v of Object.values(EVENT_CUE)) assert.ok(Object.values(CUES).includes(v));
  cue(CUES.PLUS); const got = []; setPlayer({ cue: (n, d) => { got.push([n, d]); throw new Error('x'); }, music: z => got.push(z) });
  cue(CUES.BURST, { from: 1 }); music(2); setPlayer(null); cue(CUES.LOST);
  assert.deepEqual(got, [[CUES.BURST, { from: 1 }], 2]);
  const s = code(`${BB}stage.js`); for (const k of ['BURST', 'LOST', 'TICK', 'START', 'OUT', 'FILL', 'WALL']) assert.match(s, new RegExp(`CUES\\.${k}`)); assert.match(s, /GATE_CUE\[/); assert.match(s, /EVENT_CUE\[/); assert.match(s, /music\(z\)/);
});
