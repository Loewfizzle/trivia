// PINBALL — THE LAB (pinball-lab.html — docs/pinball.md): the page read as source, the fingers, the camera's numbers, the 20 sounds. The rules: tests/pinball-engine.test.mjs · in a browser: tests/integration/pinball-lab.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createHands, timeOf } from '../js/games/pinball/controls.js';
import { SET } from '../js/games/pinball/sfx-set.js';
import { MIX, MOST, VOICES, LOOP, CEIL, ceiling, forceOf, rollOf, TAP_EVERY } from '../js/games/pinball/mix.js';
import { createEars } from '../js/games/pinball/ears.js';
import { createSfx } from '../js/games/pinball/sfx.js';
import { createGame, step, EV, PLAY } from '../js/games/pinball/engine.js';
import { createMasher } from '../js/games/pinball/bot.js';
import { FINE } from '../js/games/pinball/num.js';
import { X, Y } from '../js/games/pinball/table.js';
const url = p => new URL(`../${p}`, import.meta.url), read = p => readFileSync(url(p), 'utf8'), DIR = 'js/games/pinball/', bare = s => s.replace(/\/\*[\s\S]*?\*\/|(^|[^:'"`])\/\/.*$/gm, '$1');

test('THE PAGE: noindex, linked from nowhere, in no list of games, no server, no pills, no name of the game on it', () => {
  const html = read('pinball-lab.html'), files = readdirSync(url(DIR)).filter(f => f.endsWith('.js')), css = read('css/pinball.css'), lab = read(`${DIR}lab.js`); assert.match(html, /<meta name="robots" content="noindex, nofollow">/); assert.match(html, /three@0\.160\.0\/build\/three\.module\.js/);
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', '404.html', 'sw.js', 'vercel.json', 'js/config.js', 'js/games/metas.js', 'js/games/registry.js', 'database.rules.json']) assert.ok(!/pinball/i.test(read(f)), f);
  assert.match(read('scripts/serve.mjs'), /'\/pinball-lab'/); assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/pinball-lab', /);
  for (const f of files) assert.ok(!/firebase|\/api\/(?!')|report\.js|room\.js/.test(bare(read(DIR + f))), `${f} talks to no server`); assert.ok(/startsWith\('\/api\/'\)[\s\S]*Promise\.reject/.test(lab), 'the lab shuts the door on /api');
  for (const m of css.matchAll(/border-radius:\s*([^;}]+)/g)) assert.ok(m[1].trim() === '50%' || (/^\d+px$/.test(m[1].trim()) && parseInt(m[1], 10) <= 12), m[1]); assert.equal([...css.matchAll(/border-radius:\s*50%/g)].length, 1, 'only the steel balls are round');
  for (const c of bare(css).matchAll(/\.([a-z][a-z-]+)/g)) assert.ok(/^(pn-|is-)/.test(c[1]), `.${c[1]}`); assert.ok(!/PINBALL/i.test(bare(html).replace(/<!--[\s\S]*?-->/g, '').replace(/(css|js)\/[^"]*/g, ''))); assert.ok(!/['>][^'\n]*PINBALL[^'\n]*'/.test(bare(lab)), 'its label is never shown');
  for (const w of ['TAP TO START', 'PRACTICE', 'HOLD, THEN LET GO', 'TAP LEFT OR RIGHT', 'HIT THE ARROW', 'BALL SAVED', 'GAME OVER', 'PLAY AGAIN', 'COPY MY RUNS']) assert.ok(lab.includes(`'${w}'`), w);
  for (const f of ['pinball-lab.html', 'css/pinball.css', ...files.map(x => DIR + x)]) assert.ok(!/\p{Extended_Pictographic}/u.test(read(f)), f);
});

const book = (ready = () => false) => { const L = [], H = createHands({ put: (c, t) => L.push(c + t), plunger: ready }); return { L, H }; };
test('THE FINGERS: left half, right half, both at once; a finger keeps its side; a side falls with its LAST finger; each press with its own time', () => {
  const { L, H } = book(); H.down(1, 100, 390, 10); H.down(2, 300, 390, 11); H.down(3, 50, 390, 12); H.up(1, 20); assert.deepEqual(L, ['L10', 'R11']); H.up(3, 21); H.up(2, 22); assert.deepEqual(L, ['L10', 'R11', 'l21', 'r22']); assert.deepEqual(H.sides(), [0, 0]); H.up(9, 30); assert.equal(L.length, 4, 'a finger it never saw');
  H.down(4, 10, 390, 40); H.cancel(4, 41); assert.deepEqual(L.slice(4), ['L40', 'l41'], 'cancelled = lifted'); H.down(5, 10, 390, 50); H.down(5, 380, 390, 51); H.up(5, 52); assert.deepEqual(L.slice(6), ['L50', 'l51', 'R51', 'r52'], 'a lift the phone never told');
  H.key('kl', 1, 60); H.key('kl', 1, 61); H.down(6, 5, 390, 62); H.key('kl', 0, 63); H.up(6, 64); assert.deepEqual(L.slice(10), ['L60', 'l64'], 'a key and a finger share a side'); H.down(7, 5, 390, 70); H.down(8, 385, 390, 70); H.empty(71); assert.deepEqual(L.slice(12), ['L70', 'R70', 'l71', 'r71']); assert.equal(H.count(), 0);
});
test('THE PLUNGER\'S FINGER never flips; a second finger does; taken away by the phone = put back, never thrown', () => {
  let ready = true; const { L, H } = book(() => ready); H.down(1, 50, 390, 1); ready = false; H.down(2, 300, 390, 2); H.up(1, 9); H.up(2, 10); assert.deepEqual(L, ['P1', 'R2', 'p9', 'r10']); ready = true; H.down(3, 300, 390, 20); H.cancel(3, 21); assert.deepEqual(L.slice(4), ['P20', 'x21']); H.key('kp', 1, 30); H.key('kp', 0, 31); assert.deepEqual(L.slice(6), ['P30', 'p31']); H.down(4, 20, 390, 40); H.empty(41, true); assert.deepEqual(L.slice(8), ['P40', 'x41']);
  assert.equal(timeOf({ timeStamp: 995 }, 1000), 995); assert.equal(timeOf({ timeStamp: 1000.5 }, 1000), 1000); assert.equal(timeOf({ timeStamp: 1.7e12 }, 1000), 1000, 'another clock: now'); assert.equal(timeOf({ timeStamp: 0 }, 1000), 1000);
  const c = read(`${DIR}controls.js`); assert.match(c, /on\(el, 'touchstart', e => \{ if \(live\(\)\) no\(e\); \}, \{ passive: false \}\)/, 'Safari\'s swipe back'); assert.match(read(`${DIR}lab.js`), /if \(code === 'L' \|\| code === 'R'\) \{ sound\('flip-up'\)/, 'the flipper sounds in the touch\'s own event');
});

test('THE CAMERA: 53 degrees down, 18.2 high: the table 390 points wide in front, 321 at the far end, y95 to y789; the ball 22 and 20 points; with Safari\'s bars all of it smaller, nothing cut off', () => {
  // (view.js draws with three.js from the page's import map, so its two pure functions are read out of the file here)
  const src = read(`${DIR}view.js`), cut = n => { const i = src.indexOf(`export function ${n}(`), j = src.indexOf('\n}', i); return src.slice(i + 7, j + 2); }, C = new Function(`return ${src.match(/CAMERA = Object\.freeze\((\{[^}]*\})\)/)[1]}`)(), F = new Function('CAMERA', 'W', 'H', `const DEG = Math.PI / 180; ${cut('layout')}\n${cut('spotOf')}\nreturn { layout, spotOf };`);
  let fns; for (const u of [[457, 1120], [457000, 1120000]]) { try { const f = F(C, ...u), L = f.layout(390, 844, 47), p = f.spotOf(L, 0, 1120); if (p.every(Number.isFinite)) { fns = f; break; } } catch { /* the other unit */ } } assert.ok(fns, 'the two functions stand alone');
  const at = (L, x, y, up = 0) => fns.spotOf(L, x, y, up), size = (L, y) => Math.hypot(at(L, 241.5, y, 13.5)[0] - at(L, 214.5, y, 13.5)[0]), L = fns.layout(390, 844, 47), near = (a, b, by, w) => assert.ok(Math.abs(a - b) <= by, `${w}: ${a.toFixed(1)}, asked ${b}`);
  near(at(L, 457, 1120)[0] - at(L, 0, 1120)[0], 390, 2, 'wide in front'); near(at(L, 457, 0)[0] - at(L, 0, 0)[0], 321, 2, 'wide at the far end'); near(at(L, 228, 0)[1], 95, 1, 'its far end'); near(at(L, 228, 1120)[1], 789, 1, 'its near end'); near(size(L, 974), 22, 1, 'the ball at the flippers'); near(size(L, 252), 20, 1, 'the ball at the ship');
  // the four arrows (34 x 57 mm on the floor): each 24 x 32 points at least, none on another
  const A = JSON.parse(src.match(/ARROWS = (\[\[.*?\]\]),/)[1]).map(([x, y]) => { const X0 = x * 4.57, Y0 = y * 11.2, l = at(L, X0 - 17, Y0 - 5), r = at(L, X0 + 17, Y0 - 5), t = at(L, X0, Y0 - 28.5), b = at(L, X0, Y0 + 28.5); return [l[0], t[1], r[0], b[1]]; }); assert.equal(A.length, 4); for (const a of A) assert.ok(a[2] - a[0] >= 24 && a[3] - a[1] >= 32, `${(a[2] - a[0]).toFixed(1)} x ${(a[3] - a[1]).toFixed(1)}`); for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) assert.ok(A[i][2] < A[j][0] || A[j][2] < A[i][0] || A[i][3] < A[j][1] || A[j][3] < A[i][1]);
  const S = fns.layout(390, 664, 0), a = at(S, 0, 0, 0), b = at(S, 457, 1120, 0); assert.ok(at(S, 228, 0, 20)[1] > 40, `under the score: ${at(S, 228, 0, 20)[1]}`); assert.ok(b[1] < 664 && at(S, 0, 1120)[0] > 0 && b[0] < 390 && a[0] > 0); near((b[0] - at(S, 0, 1120)[0]) / (at(S, 457, 0)[0] - a[0]), 390 / 321, 0.03, 'the same camera');
});

const PICKS = { 'flip-up': 1, 'flip-down': 2, 'plunger-pull': 2, launch: 2, 'ball-roll': 1, 'wall-tap': 2, sling: 3, 'bumper-1': 3, 'bumper-2': 2, 'bumper-3': 3, 'drop-hit': 2, 'lane-ding': 2, kickback: 1, drain: 3, 'rail-roll': 1, 'rail-drop': 3, 'ramp-made': 1, 'skill-shot': 2, 'ball-saved': 2, 'game-over': 3 };   // (the owner, Jan 1)
test('THE FILES: the 20 the owner picked, as built, small; each has its place in the mix; the credit stands on the page', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(SET).map(([n, s]) => [n, s.take])), PICKS); assert.deepEqual(readdirSync(url('assets/pinball/sound/')).sort(), Object.keys(PICKS).map(n => `${n}.mp3`).sort()); assert.deepEqual(Object.keys(MIX).sort(), Object.keys(PICKS).sort());
  let all = 0; for (const n in SET) { const b = readFileSync(url(`assets/pinball/sound/${n}.mp3`)); all += b.length; assert.equal(createHash('sha1').update(b).digest('hex').slice(0, 8), SET[n].h, n); assert.equal(!!SET[n].loop, MIX[n][0] === LOOP, n); } assert.ok(all < 400 * 1024, `${all}`);
  assert.match(read(`${DIR}lab.js`), /generated with ElevenLabs/); assert.doesNotMatch(read('scripts/build-pinball-sounds.py'), /xi-api-key|sk_[a-z0-9]/i);
});
test('THE EARS: a harder hit is louder, a wall tap at most every 50 ms, each moment its sound; the two rolls follow the speed and are silent at rest', () => {
  assert.ok(forceOf(0.1) === 0 && forceOf(1) < forceOf(2) && forceOf(5) === 1); assert.equal(rollOf(0), 0); assert.ok(rollOf(1) < rollOf(2)); for (const n of ['ball-roll', 'rail-roll']) for (const m in MIX) if (MIX[m][0] !== LOOP) assert.ok(MIX[n][1] <= MIX[m][1] - 8, `${n} under ${m}`);
  const L = [], loops = {}, E = createEars({ play: (n, f) => { L.push([n, f]); return { stop: () => L.push(['stop']) }; }, loop: (n, v) => { loops[n] = v; } }), g = createGame('ears'), B = createMasher('ears'); let taps = [], seen = new Set(); while (!g.over && g.t < 480 * 300) { B.act(g); step(g); const n = L.length; E.step(g); for (const [s] of L.slice(n)) { seen.add(s); if (s === 'wall-tap') taps.push(g.t); } } for (let i = 1; i < taps.length; i++) assert.ok(taps[i] - taps[i - 1] >= TAP_EVERY);
  for (const s of ['plunger-pull', 'launch', 'wall-tap', 'sling', 'bumper-1', 'bumper-2', 'bumper-3', 'lane-ding', 'drain', 'game-over']) assert.ok(seen.has(s), s); assert.ok(!seen.has('flip-up'), 'the flippers sound in the touch itself');
  const q = createGame('roll'); q.phase = PLAY; E.roll(q); assert.deepEqual(loops, { 'ball-roll': 0, 'rail-roll': 0 }); q.balls[0].vy = 1e6; E.roll(q); assert.ok(loops['ball-roll'] > 0); E.roll(q, false); assert.equal(loops['ball-roll'], 0);
  for (const [w, s] of [[EV.TARGET, 'drop-hit'], [EV.SHOT, 'ramp-made'], [EV.SKILL, 'skill-shot'], [EV.KICKBACK, 'kickback'], [EV.SAVED, 'ball-saved'], [EV.OFF, 'rail-drop']]) { L.length = 0; E.step({ t: 1e6, ev: [[w, 0, 1e6]], balls: [] }); assert.equal(L[0][0], s); }
});
test('THE PLAYER on a stand-in engine: locked, muted, off, held = nothing; never more than 14 voices; nothing leaves over -1 dB; without any engine nothing throws', async () => {
  const S = { on: true, fx: true, started: 0, now: 0 }, P = () => ({ value: 1, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {} }), N = () => ({ gain: P(), playbackRate: P(), threshold: P(), knee: P(), ratio: P(), attack: P(), release: P(), connect() {}, disconnect() {}, start() { S.started++; }, stop() {} });
  const ctx = { get currentTime() { return S.now; }, createDynamicsCompressor: N, createGain: N, createWaveShaper: N, createBufferSource: N, destination: {} }, eng = { getContext: () => ctx, getSfxBus: () => null, isUnlocked: () => S.on, onRebuild() {}, onUnlock() {}, onHush() {}, holdBed() {}, effects: () => S.fx }, buf = { duration: 0.5, sampleRate: 44100, numberOfChannels: 1, length: 22050, getChannelData: () => new Float32Array(22050).fill(0.5) };
  const X1 = createSfx({ eng, fetchFn: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }), decode: async () => buf }); assert.equal(await X1.load(), 20); assert.ok(X1.play('flip-up')); const n = S.started; S.on = false; assert.equal(X1.play('sling'), null); S.on = true; S.fx = false; assert.equal(X1.play('sling'), null); S.fx = true; X1.rest(true); assert.equal(X1.play('sling'), null); assert.equal(X1.loop('ball-roll', 1), false); X1.rest(false); X1.on = false; assert.equal(X1.play('sling'), null); assert.equal(S.started, n); X1.on = true;
  for (let i = 0; i < 60; i++) { for (const k in MIX) if (MIX[k][0] !== LOOP) X1.play(k, 1); X1.loop('ball-roll', 1); } assert.ok(X1.stats().voices <= VOICES && X1.stats().most <= VOICES); assert.equal(MOST.length, 4); for (const v of [-9, -1, 0.3, 1, 6]) assert.ok(Math.abs(ceiling(v)) <= CEIL + 1e-9);
  const dead = createSfx({ eng: { getContext() { throw new Error('no'); }, getSfxBus() {}, isUnlocked: () => true, onRebuild() {}, onUnlock() {}, onHush() {}, holdBed() {}, effects: () => true }, fetchFn: async () => { throw new Error('offline'); }, decode: async () => buf }); assert.equal(await dead.load(), 0); assert.equal(dead.play('sling'), null);
});
test('ONE SHORT LINE, NO SCORE POP-UPS: the picture needs the newest places of ball + flippers; the best is kept for these rules only', () => {
  const v = bare(read(`${DIR}view.js`)), lab = bare(read(`${DIR}lab.js`)); assert.doesNotMatch(v, /TextureLoader|CanvasTexture|THREE\.Points\b|new Points\(/, 'no textures, no particles'); assert.doesNotMatch(v + lab, /getBoundingClientRect[\s\S]{0,80}requestAnimationFrame/); assert.match(lab, /wantSize && \(mode !== 'run' \|\| g\.phase !== 2\)/, 'never resized while a ball moves'); assert.match(lab, /BEST = 'best2'/); assert.match(lab, /RULES = 'P2/); assert.match(lab, /\$\{BEST\}-\$\{bounce\}/, 'each bounce its own best'); assert.ok(FINE && X(1) && Y(1));
});
