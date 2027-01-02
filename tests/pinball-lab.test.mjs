// PINBALL — THE LAB (pinball-lab.html — docs/pinball.md): the page read as source, the fingers, the camera's numbers. The rules: tests/pinball-engine.test.mjs · the sounds: tests/pinball-sounds.test.mjs · in a browser: tests/integration/pinball-lab.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHands, timeOf } from '../js/games/pinball/controls.js';
import { FINE } from '../js/games/pinball/num.js';
import { X, Y } from '../js/games/pinball/table.js';
import { createHash } from 'node:crypto';
import { RULES } from '../js/games/pinball/tuning.js';
import { replay, stateHash } from '../js/games/pinball/engine.js';
import { createMasher, playOut } from '../js/games/pinball/bot.js';
import { pack, unpack, keep, add, textOf, gamesOf, versionOf } from '../js/games/pinball/record.js';
import { report } from '../scripts/pinball-replay.mjs';
import * as fns from '../js/games/pinball/frame.js';
import { ARROWS, LAMPS, LAMP, RUNWAYS } from '../js/games/pinball/places.js';
const url = p => new URL(`../${p}`, import.meta.url), read = p => readFileSync(url(p), 'utf8'), DIR = 'js/games/pinball/', bare = s => s.replace(/\/\*[\s\S]*?\*\/|(^|[^:'"`])\/\/.*$/gm, '$1');

/** the rules by their name: the four files (engine, table, tuning, num) as they were when it was given */
const NAMED = { name: 'P3B', files: ['d39c0912707b48fc', '90002414a15346be', 'f3de8c709f05ccac', '486385cbf5284abb'] };

test('THE PAGE: noindex, linked from nowhere, in no list of games, no server, no pills, no name of the game on it', () => {
  const html = read('pinball-lab.html'), files = readdirSync(url(DIR)).filter(f => f.endsWith('.js')), css = read('css/pinball.css'), lab = read(`${DIR}lab.js`); assert.match(html, /<meta name="robots" content="noindex, nofollow">/); assert.match(html, /three@0\.160\.0\/build\/three\.module\.js/);
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', '404.html', 'sw.js', 'vercel.json', 'js/config.js', 'js/games/metas.js', 'js/games/registry.js', 'database.rules.json']) assert.ok(!/pinball/i.test(read(f)), f);
  assert.match(read('scripts/serve.mjs'), /'\/pinball-lab'/); assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/pinball-lab', /);
  for (const f of files) assert.ok(!/firebase|\/api\/(?!')|report\.js|room\.js/.test(bare(read(DIR + f))), `${f} talks to no server`); assert.ok(/startsWith\('\/api\/'\)[\s\S]*Promise\.reject/.test(lab), 'the lab shuts the door on /api');
  for (const m of css.matchAll(/border-radius:\s*([^;}]+)/g)) assert.ok(m[1].trim() === '50%' || (/^\d+px$/.test(m[1].trim()) && parseInt(m[1], 10) <= 12), m[1]); assert.equal([...css.matchAll(/border-radius:\s*50%/g)].length, 1, 'only the steel balls are round');
  for (const c of bare(css).matchAll(/\.([a-z][a-z-]+)/g)) assert.ok(/^(pn-|is-)/.test(c[1]), `.${c[1]}`); assert.ok(!/PINBALL/i.test(bare(html).replace(/<!--[\s\S]*?-->/g, '').replace(/(css|js)\/[^"]*/g, ''))); assert.ok(!/['>][^'\n]*PINBALL[^'\n]*'/.test(bare(lab)), 'its label is never shown');
  for (const w of ['TAP TO START', 'PRACTICE', 'HOLD, THEN LET GO', 'TAP LEFT OR RIGHT', 'HIT THE WHITE ARROWS', 'HIT THE WHITE ARROW', 'SHOOT THE BEAM', 'JACKPOT: RAMPS + LOOPS', 'SUPER JACKPOT: THE BEAM', 'GAME OVER', 'PLAY AGAIN', 'COPY MY RUNS', 'COPY FOR CLAUDE']) assert.ok(lab.includes(`'${w}'`), w);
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
  const at = (L, x, y, up = 0) => fns.spotOf(L, x, y, up), size = (L, y) => Math.hypot(at(L, 241.5, y, 13.5)[0] - at(L, 214.5, y, 13.5)[0]), L = fns.layout(390, 844, 47), near = (a, b, by, w) => assert.ok(Math.abs(a - b) <= by, `${w}: ${a.toFixed(1)}, asked ${b}`);
  near(at(L, 457, 1120)[0] - at(L, 0, 1120)[0], 390, 2, 'wide in front'); near(at(L, 457, 0)[0] - at(L, 0, 0)[0], 321, 2, 'wide at the far end'); near(at(L, 228, 0)[1], 95, 1, 'its far end'); near(at(L, 228, 1120)[1], 789, 1, 'its near end'); near(size(L, 974), 22, 1, 'the ball at the flippers'); near(size(L, 252), 20, 1, 'the ball at the ship');
  // the six arrows (34 x 57 mm on the floor): each 24 x 32 points at least, none on another
  const A = ARROWS.map(([x, y]) => { const X0 = x * 4.57, Y0 = y * 11.2, l = at(L, X0 - 17, Y0 - 5), r = at(L, X0 + 17, Y0 - 5), t = at(L, X0, Y0 - 28.5), b = at(L, X0, Y0 + 28.5); return [l[0], t[1], r[0], b[1]]; }); assert.equal(A.length, 6); for (const a of A) assert.ok(a[2] - a[0] >= 24 && a[3] - a[1] >= 32, `${(a[2] - a[0]).toFixed(1)} x ${(a[3] - a[1]).toFixed(1)}`); for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) assert.ok(A[i][2] < A[j][0] || A[j][2] < A[i][0] || A[i][3] < A[j][1] || A[j][3] < A[i][1]);
  const S = fns.layout(390, 664, 0), a = at(S, 0, 0, 0), b = at(S, 457, 1120, 0); assert.ok(at(S, 228, 0, 20)[1] > 40, `under the score: ${at(S, 228, 0, 20)[1]}`); assert.ok(b[1] < 664 && at(S, 0, 1120)[0] > 0 && b[0] < 390 && a[0] > 0); near((b[0] - at(S, 0, 1120)[0]) / (at(S, 457, 0)[0] - a[0]), 390 / 321, 0.03, 'the same camera');
});

test('THE GRAY TABLE (?look=gray): ONE SHORT LINE, NO SCORE POP-UPS: the picture needs the newest places of ball + flippers; the best is kept for these rules only', () => {
  const v = bare(read(`${DIR}gray.js`)), words = read(`${DIR}frame.js`), lab = bare(read(`${DIR}lab.js`)); assert.doesNotMatch(v, /TextureLoader|THREE\.Points\b|new Points\(/, 'no pictures, no particles'); assert.equal([...v.matchAll(/CanvasTexture/g)].length, 1, 'only the words on the floor'); for (const w of ['CLAMP CUT|2 TO GO', 'MULTIBALL', 'JACKPOT', 'SUPER|JACKPOT', 'HE’S FREE', 'BALL SAVED']) assert.ok(words.includes(`'${w}'`), w); assert.match(v, /wordMesh\.renderOrder = 1\.6/); assert.match(v, /b\.renderOrder = 4\.5/); assert.match(v, /transparent: true, depthFunc: THREE\.AlwaysDepth/, 'a ball is drawn over everything'); const yellow = [...read(`${DIR}look.js`).matchAll(/(\w+): 0x([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/g)].filter(m => parseInt(m[2], 16) > 170 && parseInt(m[3], 16) > 140 && parseInt(m[4], 16) < 110).map(m => m[1]); assert.deepEqual(yellow, ['clamp'], 'only the clamps are yellow'); assert.doesNotMatch(v + lab, /getBoundingClientRect[\s\S]{0,80}requestAnimationFrame/); assert.match(lab, /wantSize && \(mode !== 'run' \|\| g\.phase !== 2\)/, 'never resized while a ball moves'); assert.match(lab, /BEST = 'best4'/); assert.match(lab, /v: RULES/); assert.match(lab, /\$\{BEST\}-\$\{bounce\}/, 'each bounce its own best'); assert.ok(FINE && X(1) && Y(1));
});

test('ANOTHER RULE = ANOTHER NAME: a change of engine, table, tuning or num that changes a game needs a new RULES in tuning.js + a new BEST in lab.js, or his kept games end in another state; then the four numbers here', () => {
  const sha = f => createHash('sha256').update(read(`${DIR}${f}.js`)).digest('hex').slice(0, 16); assert.equal(RULES, NAMED.name); assert.deepEqual(['engine', 'table', 'tuning', 'num'].map(sha), NAMED.files); assert.match(read(`${DIR}lab.js`), /BEST = 'best4'/);
});
test('MY GAMES: a game packed + unpacked is the same presses; the text holds the last three real games, under 15 KB, without one sign a chat would change; played again each ends in its hash; a damaged text + another version say so', () => {
  const log = [[0, 'P'], [300, 'x'], [301, 'P'], [700, 'p'], [900, 'L'], [900, 'R'], [912, 'l'], [5000, 'L'], [5010, 'r'], [99999, 'l']]; assert.deepEqual(unpack(pack(log)), log); assert.match(pack(log), /^[0-9a-zA-Z]+$/); assert.throws(() => pack([[1, 'L'], [2, 'L']])); assert.throws(() => unpack('a-b'));
  let list = []; for (const [i, b] of ['calm', 'calmest', 'calm', 'calm'].entries()) { const g = playOut(`mine ${i}`, createMasher(`mine ${i}`), { bounce: b }); assert.deepEqual(unpack(pack(g.log)), g.log); list = add(list, keep(g, { at: '2027-01-02T10:00' })); } list = add(list, { ...list[0], pr: 1 }); const { text, games } = textOf(list); assert.equal(games, 3); assert.ok(text.length < 15000, `${text.length} letters`); assert.match(text.split('\n')[0], /^MY LAST GAMES, FOR CLAUDE/); assert.ok(text.split('\n').every(l => l.length < 220)); assert.doesNotMatch(text, /[_*~`"]|--/);
  for (const t of [text, text.replace(/\n/g, '\r\n'), `look at these:\n${text.replace(/\n/g, ' ')}\nthanks`]) { const G = gamesOf(t); assert.deepEqual(G.map(r => [r.seed, r.b, r.bad]), [['mine 1', 'calmest', ''], ['mine 2', 'calm', ''], ['mine 3', 'calm', '']]); for (const r of G) { const g = replay({ seed: r.seed, bounce: r.b, log: r.log, steps: r.t }); assert.equal(stateHash(g), r.h); assert.equal(g.score, r.s); } }
  const R = report(text); assert.equal(R.bad, 0, R.out); assert.equal(R.out.match(/the same game to the last step/g).length, 3); assert.equal(R.out.match(/BALL [123] LOST/g).length, 9); assert.equal(R.games.length, 3); for (const g of R.games) { assert.ok(g.off.every(v => v < 3)); for (const l of g.lost) { assert.ok(['left', 'right', 'middle'].includes(l.way) && l.last.length); if (l.chance) assert.ok(l.his && l.chance.ago >= 0); } }
  const at = text.indexOf('\n', text.indexOf('GAME 1')) + 40, cut = report(text.slice(0, at) + text.slice(at + 30)); assert.equal(cut.bad, 1); assert.match(cut.out, /DAMAGED|DOES NOT MATCH/); const old = report(text.replaceAll(versionOf(), 'P2x1')); assert.equal(old.bad, 3); assert.match(old.out, /ANOTHER VERSION/); assert.equal(report('hello').bad, 1);
  const many = []; let L = many; for (let i = 0; i < 14; i++) L = add(L, { n: i, pr: i % 3 === 0 ? 1 : 0, log: 'x'.repeat(9000), s: 0 }); assert.equal(L.length, 10); assert.equal(L.filter(r => !r.pr).length, 9, 'practice goes first'); assert.equal(textOf(L).games, 1, 'too long: the newest first');
  for (const f of ['scripts/pinball-replay.mjs', `${DIR}record.js`]) for (const m of bare(read(f)).matchAll(/from '([^']+)'/g)) assert.match(m[1], /^node:fs$|pinball\/(engine|num|tuning|table|bot|record)\.js$|^\.\/(engine|num|tuning|table)\.js$/, `${f}: ${m[1]}`);
});
test('THE REAL LOOK: every part drawn by its own file, the ball over everything, its files small, the steps never touch the sharpness', () => {
  const v = bare(read(`${DIR}view.js`)), balls = bare(read(`${DIR}balls.js`)), fx = bare(read(`${DIR}fx.js`)), show = bare(read(`${DIR}show.js`)), lab = bare(read(`${DIR}lab.js`)); assert.match(lab, /GRAY \? await lazyImport\(import\('\.\/gray\.js'\), '\.\/gray\.js'\) : REAL/); assert.match(balls, /depthFunc: THREE\.AlwaysDepth/); assert.match(balls, /add\(ballGeo, mat, 4\.5\)/); assert.doesNotMatch(v + fx, /THREE\.Points\b|new Points\(|castShadow|MeshPhysicalMaterial|transmission/, 'streaks, no dots; no live shadows, no refraction');
  const ap = v.match(/function apply\(n\) \{([^}]*)\}/)[1]; assert.doesNotMatch(ap, /[pP]ixelRatio|setSize/, 'a slow phone never loses sharpness'); assert.match(fx, /Math\.min\(0\.5, life/, 'no spark lives longer than half a second'); assert.match(fx, /LOW = PZ\(60\)/, 'none below y 60'); assert.match(fx, /MOST = 400/); assert.doesNotMatch(show + v, /shake|cam\.position\.(?!set)/, 'the camera never moves');
  const size = n => readFileSync(url(`assets/pinball/${n}`)).length, all = ['floor.webp', 'light.webp', 'beam.webp', 'ship.glb'].map(size); assert.ok(size('ship.glb') < 900e3); assert.ok(all.reduce((a, b) => a + b) < 3e6 / 2, `${all}`);
});
test('THE LAMPS lie on their runways, 45 mm apart, and an unlit one is never as big as a ball', () => {
  assert.equal(RUNWAYS.length, 7); assert.ok(LAMPS.length >= 30 && LAMPS.length <= 48, `${LAMPS.length}`); assert.ok(LAMP.r * 2 < 27 / 2); for (const a of LAMPS) for (const b of LAMPS) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 2 * LAMP.rim, 'no lamp on another');
});
