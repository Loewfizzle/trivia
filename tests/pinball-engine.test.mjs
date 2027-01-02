// PINBALL — THE ENGINE (js/games/pinball/ — docs/pinball.md): whole numbers, real flippers, the layers, the rules, one result. The long proof (500 games a bot, 2449 places): scripts/pinball-proof.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame, press, plunge, step, replay, stateHash, powerOf, throwOf, EV, READY, PULLING, PLAY, WAIT, OVER, LIMITS, BOUNCE, CLAMPS, BEAM, LIFT, JACKS, SUPER, ESCAPE, IN_HOLE, SHOWS, needs, holding, saveLeft, highOf } from '../js/games/pinball/engine.js';
import { FINE, UNIT, TURN, sin, cos } from '../js/games/pinball/num.js';
import { HZ, FLIP, PTS, CAP, SAVE, RAIL, RAMP, PLUNGE, BOUNCES, MAT, GIVE, TWO } from '../js/games/pinball/tuning.js';
import { X, Y, MM, FLOOR, LEFT, RIGHT, RAILS, SHAPES, WALLS, RAIL_LINES, SHOTS, PIVOT, CREST, FOOT, MOUTH, TOPLANES, LANE, HELD, rampHigh, onRail } from '../js/games/pinball/table.js';
import { cradle, shotMap, createMasher, createAimer, playOut } from '../js/games/pinball/bot.js';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), code = f => read(`js/games/pinball/${f}`).replace(/\/\*[\s\S]*?\*\/|(^|[^:'"`])\/\/.*$/gm, '$1');
/** a game with its ball laid down at (x %, y %), moving (m/s) */
function lay(x, y, { vx = 0, vy = 0, seed = 'lay', practice = false, lane = 0, saved = 1, ...more } = {}) { const g = createGame(seed, { practice }), b = g.balls[0]; g.phase = b.ph = PLAY; b.lane = lane; if (saved) { b.saved = 1; b.saveTo = 0; } b.x = X(x) * FINE; b.y = Y(y) * FINE; b.vx = Math.round(vx * 1e6); b.vy = Math.round(vy * 1e6); Object.assign(g, more); return g; }
/** steps until `f(g, events)` says so → its step, or -1 */
const until = (g, f, s = 20) => { for (let i = 0; i < s * HZ; i++) { step(g); if (f(g, g.ev)) return i; } return -1; }, met = w => (g, ev) => ev.some(e => e[0] === w), xy = g => [g.balls[0].x / FINE / 4570, g.balls[0].y / FINE / 11200];

test('PURE + WHOLE NUMBERS: no Math.sin, cos, hypot, random, no clock in the rules; every number of a played game is a whole one', () => {
  for (const f of ['engine.js', 'table.js', 'num.js', 'tuning.js']) assert.doesNotMatch(code(f), /Math\.(sin|cos|tan|atan2?|hypot|random|pow|exp|log)|Date|performance|document|window|\bimport\s+[^;]*from\s+'(?!\.\/)/, f);
  const B = createMasher('whole'), g = createGame('whole'); for (let i = 0; i < 20 * HZ; i++) { B.act(g); step(g); for (const b of g.balls) for (const k of ['x', 'y', 'vx', 'vy', 's', 'sv', 'lay']) assert.ok(Number.isSafeInteger(b[k]), `${k} at ${g.t}`); for (const f of g.flip) assert.ok(Number.isSafeInteger(f.a) && Number.isSafeInteger(f.w)); } assert.ok(Array.isArray(g.balls));
  for (const d of [-90, -30, 0, 22, 45, 90]) { assert.ok(Math.abs(sin(d * TURN) / UNIT - Math.sin(d * Math.PI / 180)) < 2e-4); assert.ok(Math.abs(cos(d * TURN) / UNIT - Math.cos(d * Math.PI / 180)) < 2e-4); }
});

test('ONE RESULT: the 10 golden games end in their state; the same seed + presses twice = the same; a press one step later = another game', () => {
  const G = JSON.parse(read('tests/fixtures/pinball-golden.json')).runs, logOf = r => r.log.split(' ').map(s => [parseInt(s, 10), s.slice(-1)]); assert.equal(G.length, 10); for (const r of G) assert.ok(r.two > 480, `${r.seed}: two balls in it`);
  for (const r of G) assert.equal(stateHash(replay({ seed: r.seed, bounce: r.bounce, log: logOf(r) })), r.hash, r.seed);
  const r = G[0], L = logOf(r), L2 = L.map(e => [...e]), i = L2.findIndex((e, k) => e[1] === 'p' && L2[k + 1] && L2[k + 1][0] > e[0] + 2); L2[i][0] += 1; assert.notEqual(stateHash(replay({ seed: r.seed, bounce: r.bounce, log: L2 })), r.hash); assert.notEqual(stateHash(replay({ seed: r.seed, bounce: r.bounce === 'calm' ? 'calmest' : 'calm', log: L })), r.hash, 'the bounce belongs to the game');
  const a = playOut('again', createMasher('again')), b = replay({ seed: 'again', log: a.log }); assert.ok(a.over); assert.equal(stateHash(b), stateHash(a), 'a bot\'s game again from its presses alone');
});

test('THE FLIPPERS: -30 to +22 degrees, up in 48 ms speeding up evenly, down in 60; the tip hits harder than the base, never over 2.9 m/s; faster than a step is never a jump', () => {
  const g = lay(50, 40), f = g.flip[0], deg = () => f.a / TURN; g.balls[0].vy = -3e6; assert.equal(deg(), FLIP.rest); press(g, 'l', 1); let n = 0, turns = []; while (f.a < LIMITS.UP) { const a = f.a; step(g); turns.push(f.a - a); n++; assert.ok(n < 40); } assert.equal(deg(), FLIP.up); assert.ok(Math.abs(n - 0.048 * HZ) <= 1, `up in ${n} steps`);
  for (let i = 1; i < turns.length - 1; i++) assert.ok(turns[i] > turns[i - 1], 'faster every step'); press(g, 'l', 0); n = 0; while (f.a > LIMITS.REST) { step(g); n++; } assert.ok(Math.abs(n - 0.06 * HZ) <= 1, `down in ${n} steps`);
  // (the ball's middle where the flipper's upper face meets it at -4 degrees, `along` of its length out: the same turn for each, so only the place on it differs)
  const hit = along => { const q = lay(30, 87), a = -4 * Math.PI / 180, b = q.balls[0], L = along * 62, up = 13.5 + 9.5 - 3.5 * along; b.x = (PIVOT[0][0] + Math.round(1000 * (L * Math.cos(a) + up * Math.sin(-a)))) * FINE; b.y = (PIVOT[0][1] + Math.round(1000 * (-L * Math.sin(a) - up * Math.cos(a)))) * FINE; press(q, 'l', 1); assert.ok(until(q, met(EV.MET), 0.1) > 0); return Math.hypot(b.vx, b.vy) / 1e6; };   // (its FIRST hit)
  const base = hit(0.25), mid = hit(0.5), tip = hit(0.9); assert.ok(base * 1.8 < mid && mid * 1.6 < tip, `${base.toFixed(2)} < ${mid.toFixed(2)} < ${tip.toFixed(2)} m/s`);
  for (const x of [34, 37, 40, 42]) { const q = lay(x, 78, { vy: 3.9 }); press(q, 'l', 0); let v = 0; for (let i = 0; i < 0.3 * HZ; i++) { if (q.balls[0].y / FINE > Y(83.5) && !q.flip[0].on) press(q, 'l', 1); step(q); if (q.balls[0].vy < 0) v = Math.max(v, Math.hypot(q.balls[0].vx, q.balls[0].vy) / 1e6); } assert.ok(v < 3, `a fast ball at ${x} comes back with ${v.toFixed(2)}`); }
});

test('HELD UP, a ball comes to rest on it; let go, it rolls to the tip; a dead catch: a held flipper takes most of a ball\'s speed', () => {
  for (const k of [0, 1]) { const g = cradle(k), b = g.balls[0], [x0, y0] = [b.x, b.y]; for (let i = 0; i < HZ; i++) step(g); assert.ok(Math.hypot(b.x - x0, b.y - y0) / FINE < 300, 'it lies still'); assert.equal(g.phase, PLAY); press(g, k, 0); const d0 = Math.abs(b.x / FINE - PIVOT[k][0]); for (let i = 0; i < 0.4 * HZ; i++) step(g); assert.ok(Math.abs(b.x / FINE - PIVOT[k][0]) > d0 + 20000, 'it rolls along it'); }
  const g = lay(36, 70, { vy: 1.6 }); press(g, 'l', 1); assert.ok(until(g, met(EV.MET), 2) > 0); const b = g.balls[0]; for (let i = 0; i < 8; i++) step(g); assert.ok(Math.hypot(b.vx, b.vy) / 1e6 < 1.3, 'most of it is gone');
});

test('NEVER THROUGH A WALL OR A FLIPPER: 4 m/s at every wall from every side of the open floor, 4 m/s onto a flipper that comes up', () => {
  for (let i = 0; i < 72; i++) { const a = i * 5 * Math.PI / 180, g = lay(46, 60, { vx: 4 * Math.sin(a), vy: 4 * Math.cos(a), practice: true }), b = g.balls[0]; for (let n = 0; n < HZ && g.phase === PLAY; n++) { step(g); const [x, y] = xy(g); assert.ok(x > 1.9 && x < 99.6 && y > 0.9 && y < 101, `out at ${x.toFixed(1)}, ${y.toFixed(1)} (${i * 5})`); assert.ok(Math.hypot(b.vx, b.vy) <= CAP * 1e6 + 2000); } }
  for (let w = 0; w < 30; w++) { const g = lay(35, 78, { vy: 4, practice: true }), b = g.balls[0]; for (let i = 0; i < 60; i++) { if (i === w) press(g, 'l', 1); step(g); } assert.ok(b.y / FINE < Y(91), `pressed at ${w}: the ball is above the flipper (${(b.y / FINE / 11200).toFixed(1)})`); }
});

test('THE SHOT MAP: each flipper makes the other side\'s ramp and loop (20 ms or more each); one step later turns a shot under 3 degrees', () => {
  for (const [k, ramp, loop] of [[0, 'rr', 'rl'], [1, 'lr', 'll']]) { const m = shotMap(k), ms = s => Math.max(0, ...m.runs.filter(r => r.shot === s).map(r => r.ms)); assert.ok(ms(ramp) >= 20, `${ramp}: ${ms(ramp)} ms`); assert.ok(ms(loop) >= 20, `${loop}: ${ms(loop)} ms`); const R = m.raw.filter(r => r.v > 1.5); for (let i = 1; i < R.length; i++) if (R[i].w === R[i - 1].w + 1 && R[i].at > 30 && R[i].at < 55) assert.ok(Math.abs(R[i].turn - R[i - 1].turn) < 3, `step ${R[i].w}`); }
});

test('THE LAYERS: a ramp\'s mouth changes the layer, a weak ball rolls back onto the floor, a strong one rides the rail and comes off at 0.8 m/s at most, above its inlane', () => {
  for (const [x, L, side] of [[19, LEFT, 0], [74, RIGHT, 1]]) {
    const weak = lay(x, 49, { vy: -0.8 }); assert.ok(until(weak, g => g.balls[0].lay === L, 2) >= 0); assert.ok(until(weak, g => g.balls[0].lay === FLOOR, 4) > 0, 'it rolls back'); assert.equal(weak.made.join(), '0,0,0,0');
    const g = lay(x, 49, { vy: -2.4 }), b = g.balls[0]; assert.ok(until(g, () => b.lay === RAILS, 2) >= 0); assert.equal(g.made[side ? 3 : 0], 1); const n = until(g, () => b.lay === FLOOR, 12), most = g.ev.find(e => e[0] === EV.OFF)[2]; assert.ok(n > HZ / 2, `${(n / HZ).toFixed(1)} s on the rail`); assert.ok(most <= RAIL.most * 1e6, `${most}`);
    const [px, py] = xy(g); assert.ok(side ? px > 70 && px < 88 : px > 5 && px < 23, `off at ${px.toFixed(1)}`); assert.ok(py > 60 && py < 82); assert.ok(until(g, met(EV.MET), 3) > 0, 'and reaches the flipper');
  }
  assert.equal(rampHigh(FOOT), 0); assert.equal(rampHigh(CREST), MM(RAMP.high)); const P = [0, 0, 0, 0]; for (const side of [0, 1]) { const end = RAIL_LINES[side].at(-1)[3]; onRail(side, 0, P); assert.ok(Math.abs(P[1] - CREST) < 3000); onRail(side, end, P); assert.ok(P[1] > Y(65)); }
});

test('THE TABLE: one list of shapes makes the walls and the picture; each has its heights + a material; only walls of one layer touch a ball; mirrored about 46.5', () => {
  for (const s of SHAPES) { assert.ok(s.h1 > s.h0 || s.z1 > s.z0 || Object.keys(s).some(k => /^(top|high|h|z)/.test(k)), JSON.stringify(Object.keys(s))); } for (const w of WALLS) assert.ok([FLOOR, LEFT, RIGHT].includes(w.layer)); assert.ok(WALLS.length > 60);
  assert.deepEqual(SHOTS, ['lr', 'rl', 'll', 'rr']); assert.equal(PIVOT[0][0] + PIVOT[1][0], X(93)); for (const [a, b] of [['ll', 'rl'], ['lr', 'rr']]) assert.ok(Math.abs(MOUTH[a][0] + MOUTH[b][1] - 93) < 1e-9);
});

test('THE PLUNGER: longer = harder, full in 1.4 s; too weak rolls back + may try again; each top lane has its own piece of the bar, 170 ms or more', () => {
  const g = createGame('pull'); assert.equal(g.phase, READY); assert.ok(plunge(g, 1)); assert.equal(g.phase, PULLING); let last = 0; for (let i = 0; i < 1.5 * HZ; i++) { step(g); assert.ok(powerOf(g) >= last); last = powerOf(g); } assert.equal(last, 1000); plunge(g, 0); assert.equal(g.phase, PLAY); assert.equal(Math.max(...g.balls.map(b => -b.vy)), throwOf(1000));
  const w = createGame('weak'); plunge(w, 1); step(w); plunge(w, 0); assert.ok(until(w, met(EV.BACK), 6) > 0, 'it comes back'); assert.equal(w.phase, READY); assert.equal(w.ball, 1); assert.ok(plunge(w, 1)); assert.ok(plunge(w, null), 'put back'); assert.equal(w.phase, READY); assert.equal(w.log.at(-1)[1], 'x');
  const zones = new Map(); const lane = p => { const q = createGame('zone'); q.phase = q.balls[0].ph = PULLING; q.pull = q.t - Math.round(p * PLUNGE.full * HZ); plunge(q, 0); let k = -1; for (let i = 0; i < 5 * HZ && k < 0; i++) { const y0 = q.balls[0].y / FINE; step(q); const b = q.balls[0], x = b.x / FINE, y = b.y / FINE; if (y0 < TOPLANES.y && y >= TOPLANES.y && x > TOPLANES.x[0] && x < TOPLANES.x[3]) k = TOPLANES.x.filter(v => v < x).length - 1; } return k; };
  for (const [k, [a, b]] of [[0.7, 0.83], [0.42, 0.585], [0.12, 0.32]].entries()) { for (const p of [a + 0.005, (a + b) / 2, b - 0.005]) assert.equal(lane(p), k, `lane ${k} at ${p}`); zones.set(k, (b - a) * PLUNGE.full * 1000); } for (const ms of zones.values()) assert.ok(ms >= 170, `${ms} ms`);
  assert.match(read('js/games/pinball/lab.js'), /ZONES = \[\[0\.7, 0\.83\], \[0\.42, 0\.585\], \[0\.12, 0\.32\]\]/, 'the bar shows these');
});

/** a second ball laid down beside the first */
const also = (g, x, y, { vx = 0, vy = 0, lay: l = FLOOR } = {}) => { const o = { ...g.balls[0], id: 2, x: X(x) * FINE, y: Y(y) * FINE, vx: Math.round(vx * 1e6), vy: Math.round(vy * 1e6), lay: l }; g.balls.push(o); return o; };
const SHOOT = { 0: [19, 49, -2.4], 3: [74, 49, -2.4], 1: [86, 47, -3.2], 2: [7, 47, -3.2] }, BEAMED = { mode: BEAM, clamp: [0, 0, 0], pocket: 1 }, gap = g => Math.sqrt(((g.balls[0].x - g.balls[1].x) / FINE) ** 2 + ((g.balls[0].y - g.balls[1].y) / FINE) ** 2 + (highOf(g.balls[0]) - highOf(g.balls[1])) ** 2), said = (ev, w) => ev.find(e => e[0] === w);

test('THE POINTS: a needed shot 5,000, another made shot 1,000; skill shot 2,000, a top lane 500, a target 500, a bumper 100, a slingshot 10, the bunker 1,500, the spinner 100 a turn, only on the way up', () => {
  assert.deepEqual(PTS, { lit: 5000, shot: 1000, target: 500, lane: 500, bumper: 100, sling: 10, skill: 2000, jackpot: [10000, 15000, 20000], super: 50000, hole: 1500, spin: 100 });
  for (const k of [0, 1, 2, 3]) { const [x, y, vy] = SHOOT[k], g = lay(x, y, { vy, practice: true }); let spins = 0; assert.ok(until(g, (q, ev) => { spins += ev.filter(e => e[0] === EV.SPIN && e[1]).length; return said(ev, EV.SHOT); }, 5) >= 0, `shot ${k}`); const e = said(g.ev, EV.SHOT), lit = k === 0 || k === 3; assert.deepEqual(e.slice(1, 3), [k, lit ? 1 : 0]); assert.equal(g.score - 100 * spins, lit ? 5000 : 1000, `${k}`); assert.equal(spins > 2, k === 1, `${spins} turns`); }
  const gain = (g, w, s) => { let was = 0; for (let i = 0; i < s * HZ; i++) { was = g.score; step(g); if (g.ev.some(e => e[0] === w)) return g.score - was; } return -1; };
  assert.equal(gain(lay(37, 50, { vy: -1.5 }), EV.TARGET, 3), 500); assert.equal(gain(lay(24, 76, { vx: -1, vy: 0 }), EV.SLING, 2) % 10, 0); assert.equal(gain(lay(29, 27, { vy: 1, skillOn: 0 }), EV.BUMPER, 3), 100);
  const t = lay(28, 10, { skill: 1, skillOn: 1 }); assert.equal(gain(t, EV.SKILL, 3), 2000); const u = lay(28, 10, { skill: 0, skillOn: 1 }); assert.equal(gain(u, EV.LANE, 3), 500);
  const d = lay(87, 36, { vy: 0.8 }); let down = 0; for (let i = 0; i < HZ; i++) { step(d); for (const e of d.ev) if (e[0] === EV.SPIN) { down++; assert.equal(e[1], 0); } } assert.ok(down > 0); assert.equal(d.score, 0, 'the way down pays nothing');
});

test('THE CLAMPS: left ramp, right ramp, all three targets; one hit each on ship 1, two from ship 2 on; every needed shot is lit; the third opens the beam', () => {
  const g = lay(19, 49, { vy: -2.4 }), b = g.balls[0]; assert.equal(needs(g), 1 | 8 | 16); assert.ok(until(g, met(EV.CLAMP), 3) >= 0); assert.deepEqual(said(g.ev, EV.CLAMP), [EV.CLAMP, 0, 1, 2]); assert.ok(said(g.ev, EV.SHOT), 'the laser in the very step of the shot'); assert.equal(needs(g), 8 | 16);
  const hit = (k, q = g) => { const o = q.balls[0]; o.lay = FLOOR; o.s = o.sv = 0; o.x = X(34.3 + 3.75 * k) * FINE; o.y = Y(44) * FINE; o.vx = 0; o.vy = -1.2e6; return until(q, met(EV.TARGET), 1); };
  assert.ok(hit(1) >= 0); assert.equal(g.down, 2); assert.ok(hit(0) >= 0); assert.equal(g.down, 3); const at = hit(0); assert.equal(at, -1, 'one that is down is not there any more'); assert.equal(g.clamp[2], 1); assert.ok(hit(2) >= 0); assert.deepEqual(said(g.ev, EV.CLAMP), [EV.CLAMP, 2, 1, 1]); assert.equal(g.down, 7, 'they wait for the ball to leave'); assert.ok(until(g, met(EV.UP), 2) > 0); assert.equal(g.down, 0); assert.ok(Math.abs(b.y / FINE - Y(41.35)) >= 33000, 'nobody within 20 mm');
  b.lay = FLOOR; b.x = X(74) * FINE; b.y = Y(49) * FINE; b.vx = 0; b.vy = -2.4e6; assert.ok(until(g, met(EV.OPEN), 3) >= 0); assert.equal(g.mode, BEAM); assert.equal(needs(g), 32); assert.equal(holding(g), 0); step(g); assert.equal(g.pocket, 1);
  const two = lay(19, 49, { vy: -2.4, ship: 2, clamp: [2, 2, 2] }); assert.ok(until(two, met(EV.CLAMP), 3) >= 0); assert.deepEqual(said(two.ev, EV.CLAMP), [EV.CLAMP, 0, 0, 3], 'the first one cracks it'); assert.equal(needs(two), 1 | 8 | 16); two.clamp = [0, 0, 2]; for (const k of [0, 1, 2]) assert.ok(hit(k, two) >= 0); assert.equal(two.clamp[2], 1); assert.ok(until(two, met(EV.UP), 2) > 0); for (const k of [2, 1, 0]) assert.ok(hit(k, two) >= 0); assert.equal(two.mode, BEAM);
  const c = lay(46.5, 92, { vy: 1, down: 5, clamp: [0, 1, 1] }); assert.ok(until(c, met(EV.BALL), 3) >= 0); assert.equal(c.down, 5); assert.deepEqual(c.clamp, [0, 1, 1], 'all of it carries over to the next ball'); const o = lay(46.5, 92, { vy: 1, ...BEAMED }); assert.ok(until(o, met(EV.BALL), 3) >= 0); assert.equal(o.mode, BEAM); assert.equal(o.pocket, 1);
});

test('THE BEAM: closed it is a rubber face; open it takes a ball at any speed, lifts it 1.2 s, and the ship gives back two: one to the left flipper, one 0.8 s later to the right one', () => {
  const shut = lay(61, 47, { vy: -2 }); assert.equal(until(shut, met(EV.CAUGHT), 2), -1); assert.ok(shut.balls[0].y / FINE > Y(41)); for (const v of [0.6, 1.5, 3, 4]) for (const x of [59, 61, 63]) { const g = lay(x, 47, { vy: -v, ...BEAMED }); assert.ok(until(g, met(EV.CAUGHT), 2) >= 0, `${v} m/s at ${x}`); assert.equal(g.mode, LIFT); assert.equal(g.score, 5000); }
  const g = lay(61, 47, { vy: -2, ...BEAMED }); until(g, met(EV.CAUGHT), 2); assert.equal(g.balls[0].lay, HELD); const n = until(g, met(EV.MULTI), 3); assert.ok(Math.abs(n + 1 - GIVE.lift * HZ) <= 1, `${n}`); assert.ok(said(g.ev, EV.GIVE)); assert.equal(g.pocket, 0); assert.equal(g.balls.length, 2); assert.equal(g.mode, JACKS); assert.equal(needs(g), 15);
  const m = until(g, met(EV.GIVE), 3); assert.ok(Math.abs(m + 1 - GIVE.gap * HZ) <= 1, `${m}`); for (const [vx, k] of [[-GIVE.left, 0], [0, 1]]) { const q = lay(61, 42.8, { vx, vy: GIVE.down }); assert.ok(until(q, met(EV.MET), 3) > 0); assert.equal(said(q.ev, EV.MET)[1], k, 'its flipper'); }
  const h = lay(61, 47, { vy: -2, ...BEAMED }); also(h, 20, 60); until(h, met(EV.CAUGHT), 2); until(h, met(EV.MULTI), 3); assert.equal(h.balls.length, 2, 'never more than two');
  const w = lay(61, 42.8, { ...BEAMED, mode: LIFT }); w.balls[0].lay = HELD; w.balls[0].hk = 1; w.balls[0].ht = 2; also(w, 61, 44); w.balls[1].hk = w.balls[1].ht = 0; const t = until(w, met(EV.GIVE), 3); assert.ok(t > 3, 'it waits while a ball is within 40 mm');
});

test('TWO BALLS: 15 s long every lost one comes back; each has its own launch, save and loss; only the last one lost ends the turn', () => {
  const g = createGame('two', { practice: false, show: 'two' }); until(g, met(EV.MULTI), 4); assert.ok(saveLeft(g) >= TWO.save * HZ); let saved = 0, t0 = g.t; until(g, (q, ev) => { saved += ev.filter(e => e[0] === EV.SAVED).length; assert.ok(q.balls.length === 2 || q.t - t0 > TWO.save * HZ); return q.balls.length < 2; }, 60); assert.ok(saved >= 3, `${saved} times`); assert.equal(g.ball, 1, 'the other one plays on'); assert.equal(g.lost.length, 0); assert.ok(said(g.ev, EV.LOCK)); assert.ok(until(g, met(EV.BALL), 60) > 0); assert.equal(g.ball, 2); assert.equal(g.lost.length, 1); assert.equal(g.balls.length, 1); assert.equal(g.phase, READY);
  const w = lay(46.5, 97.9, { vy: 1, keepTo: 9999, mode: JACKS, clamp: [0, 0, 0] }), o = also(w, 44, 97.8, { vy: 1 }); until(w, q => q.balls.every(b => b.ph === WAIT), 1); let thrown = [], most = 9; until(w, (q, ev) => { for (const e of ev) if (e[0] === EV.LAUNCH) thrown.push(q.t); if (q.balls.every(b => b.ph === PLAY)) most = Math.min(most, gap(q) / 27000); return thrown.length === 2; }, 5); assert.equal(thrown.length, 2); assert.ok(thrown[1] - thrown[0] > 60 && most > 0.99, 'one after the other up the lane'); assert.equal(o.id, 2);
});

test('TWO BALLS MEET: equal weight, 80 % kept, seen along the whole way; never one inside the other; height counts on a ramp; two on a rail stay a ball apart; a ball that lies on a resting one is at rest', () => {
  const g = lay(46, 60, { vx: 1, vy: 0 }), o = also(g, 56, 60), b = g.balls[0]; assert.ok(until(g, met(EV.CLACK), 1) > 0); assert.ok(Math.abs(o.vx / 1e6 - 0.9) < 0.03 && Math.abs(b.vx / 1e6 - 0.1) < 0.03, `${b.vx} ${o.vx}`); assert.ok(gap(g) >= 26990);
  for (let i = 0; i < 40; i++) { const q = lay(40, 55, { vx: 4, vy: 0 }); also(q, 52, 55 + (i - 20) * 0.11, { vx: -4 }); let least = 1e9, hit = false; for (let n = 0; n < 40; n++) { step(q); least = Math.min(least, gap(q)); hit ||= !!said(q.ev, EV.CLACK); } assert.ok(least > 26900, `${i}: ${least}`); const off = Math.abs(i - 20) * 0.11 * 11.2; if (off < 24) assert.ok(hit, `a graze of ${off.toFixed(1)} mm is a hit at 8 m/s`); if (off > 28) assert.ok(!hit); }
  const high = lay(19, 44, { vy: 0 }); also(high, 19, 47.5, {}); high.balls[0].lay = LEFT; assert.ok(highOf(high.balls[0]) < 27000); assert.ok(until(high, met(EV.CLACK), 1) > 0, 'low on the ramp it touches one on the floor'); const r = lay(19, 36, { vy: 0.1 }); r.balls[0].lay = LEFT; also(r, 20.5, 48); assert.ok(highOf(r.balls[0]) > 27000);
  const two = lay(19, 49, { vy: -2.4 }); also(two, 19, 53, { vy: -2.9 }); let close = 1e9, rode = 0; for (let n = 0; n < 2 * HZ; n++) { step(two); const [p, q] = two.balls; if (p.lay === RAILS && q.lay === RAILS) { rode++; close = Math.min(close, Math.abs(p.s - q.s) / 480); } } assert.ok(rode > 60 && close >= 26990, `${rode} steps, ${close}`);
  const c = cradle(0), d = also(c, 14, 76); d.ph = PLAY; assert.equal(until(c, (q, ev) => ev.some(e => e[0] === EV.NUDGE || e[0] === EV.BACK), 12), -1, 'two balls held on one flipper as long as you like'); assert.ok(d.y / FINE > Y(78) && c.balls.length === 2);
});

test('THE JACKPOTS: any ramp or loop, 10,000, 15,000, 20,000, then the beam again: 50,000 and he is free; the next ship stands, two hits a clamp; only one ball left before that: one target cuts him loose again', () => {
  const g = lay(19, 49, { vy: -2.4, mode: JACKS, clamp: [0, 0, 0] }); also(g, 46, 20); const o = g.balls[1], b = g.balls[0]; const park = () => { o.lay = HELD; o.hk = IN_HOLE; o.ht = 99999; }; park();
  for (const [i, k] of [0, 0, 1].entries()) { const [x, y, vy] = SHOOT[k]; b.lay = FLOOR; b.s = b.sv = b.loop = b.lanes = 0; b.x = X(x) * FINE; b.y = Y(y) * FINE; b.vx = 0; b.vy = vy * 1e6; assert.ok(until(g, met(EV.JACKPOT), 5) >= 0); assert.deepEqual(said(g.ev, EV.JACKPOT).slice(1), [i + 1, PTS.jackpot[i], k]); } assert.equal(g.mode, SUPER); assert.equal(needs(g), 32);
  const s0 = g.score, put = () => { b.lay = FLOOR; b.x = X(61) * FINE; b.y = Y(46) * FINE; b.vx = 0; b.vy = -2e6; b.loop = 0; }; put(); g.spinV = 0; assert.ok(until(g, met(EV.SUPER), 2) >= 0); assert.equal(g.score - s0, 50000); assert.equal(g.freed, 1); assert.equal(g.mode, ESCAPE); assert.ok(until(g, met(EV.FREE), 2) > 0); assert.ok(until(g, met(EV.ARRIVE), 3) > 0); assert.equal(b.lay, HELD); assert.ok(until(g, met(EV.LAND), 3) > 0); assert.equal(g.ship, 2); assert.deepEqual(g.clamp, [2, 2, 2]); assert.equal(needs(g), 25); assert.ok(said(g.ev, EV.GIVE) || until(g, met(EV.GIVE), 1) >= 0); assert.ok(Math.abs(b.vy) < 0.3e6, 'gently');
  const l = lay(46.5, 97, { vy: 1, mode: JACKS, clamp: [0, 0, 0], jack: 2 }); also(l, 40, 60, { vy: -1 }); assert.ok(until(l, met(EV.LOCK), 2) >= 0); assert.equal(l.mode, CLAMPS); assert.equal(needs(l), 16); assert.equal(l.jack, 0); assert.equal(l.balls.length, 1); const q = l.balls[0]; q.x = X(38) * FINE; q.y = Y(44) * FINE; q.vx = 0; q.vy = -1.2e6; assert.ok(until(l, met(EV.OPEN), 1) >= 0, 'ANY ONE target'); assert.equal(l.mode, BEAM);
});

test('THE BUNKER HOLE: takes a ball, holds it 1 s, throws it to the right flipper, makes the left kickback ready again, then the right one, each once a ball', () => {
  const g = lay(49, 45, { vy: -1.5, kickback: 0 }); assert.ok(until(g, met(EV.HOLE), 1) >= 0); assert.equal(g.score, 1500); assert.equal(g.kickback, 1, 'the left one first'); const n = until(g, met(EV.KICK), 3); assert.ok(Math.abs(n + 1 - HZ) <= 1); assert.ok(until(g, met(EV.MET), 3) > 0); assert.equal(said(g.ev, EV.MET)[1], 1, 'the right one'); const b = g.balls[0], again = () => { g.kickback = g.kickback & 2; b.x = X(49) * FINE; b.y = Y(45) * FINE; b.vx = 0; b.vy = -1.5e6; assert.ok(until(g, met(EV.HOLE), 2) >= 0); until(g, met(EV.KICK), 3); }; again(); assert.equal(g.kickback, 2, 'then the right one; the left one once a ball'); g.kickback = 0; again(); assert.equal(g.kickback, 0, 'each once a ball');
  const f = lay(49, 45, { vy: -1.5, kickback: 1 }); until(f, met(EV.HOLE), 1); assert.equal(f.kickback, 3, 'the left one is ready already: the right one');
});

test('THE LAB\'s six moments: each begins right there and shows it', () => {
  assert.deepEqual(SHOWS, ['clamps', 'beam', 'two', 'jackpot', 'super', 'escape']); for (const [show, w] of [['clamps', EV.CLAMP], ['beam', EV.OPEN], ['two', EV.MULTI], ['jackpot', EV.JACKPOT], ['super', EV.SHOT], ['escape', EV.FREE]]) { const g = createGame('show', { practice: true, show }); assert.ok(until(g, met(w), 4) > 0, show); } assert.equal(createGame('x', { show: 'nonsense' }).phase, READY);
});

test('3 BALLS, BALL SAVED once a ball for 20 + 2 s, the two kickbacks once a game, GAME OVER; practice never ends; no push while a ball lies on a flipper', () => {
  const g = lay(46.5, 92, { vy: 1, saved: 0 }), b = g.balls[0]; b.saveTo = 9999; assert.ok(until(g, met(EV.SAVED), 3) >= 0); assert.equal(g.phase, WAIT); assert.equal(g.ball, 1); assert.ok(until(g, met(EV.LAUNCH), 2) > 0, 'it launches itself'); assert.ok(until(g, q => !q.balls[0].lane, 6) > 0, 'and comes in'); b.x = X(46.5) * FINE; b.y = Y(95) * FINE; b.vx = 0; b.vy = 1e6; assert.ok(until(g, met(EV.DRAIN), 3) >= 0, 'once a ball'); assert.equal(g.ball, 2); assert.equal(g.phase, READY);
  const s = createGame('save'); plunge(s, 1); for (let i = 0; i < 0.5 * HZ; i++) step(s); plunge(s, 0); assert.ok(until(s, q => q.balls[0].saveTo > 0, 5) > 0); assert.equal(s.balls[0].saveTo - s.t, (SAVE.time + SAVE.grace) * HZ - 1); assert.equal(SAVE.time + SAVE.grace, 22);
  const k = lay(5, 80, { vy: 0.5 }); assert.ok(until(k, met(EV.KICKBACK), 3) >= 0); assert.equal(k.kickback, 2); const kb = k.balls[0]; assert.ok(kb.vy < 0); kb.x = X(5) * FINE; kb.y = Y(80) * FINE; kb.vx = 0; kb.vy = 5e5; assert.ok(until(k, met(EV.DRAIN), 4) >= 0); assert.equal(k.lost[0][0], 'left');
  const r = lay(88, 80, { vy: 0.5 }); assert.ok(until(r, met(EV.KICKBACK), 3) >= 0); assert.equal(said(r.ev, EV.KICKBACK)[1], 1); assert.equal(r.kickback, 1); const rb = r.balls[0]; rb.x = X(88) * FINE; rb.y = Y(80) * FINE; rb.vx = 0; rb.vy = 5e5; assert.ok(until(r, met(EV.DRAIN), 4) >= 0); assert.equal(r.lost[0][0], 'right');
  const mid = lay(46.5, 92, { vx: -3, vy: 0.5, kickback: 0 }); assert.ok(until(mid, met(EV.DRAIN), 3) >= 0); assert.equal(mid.lost[0][0], 'middle', 'one that rolls to the side UNDER the flippers was lost in the middle');
  const o = lay(46.5, 92, { vy: 1, ball: 3 }); assert.ok(until(o, met(EV.OVER), 3) >= 0); assert.ok(o.over); assert.equal(o.phase, OVER); assert.equal(press(o, 'l', 1), false); const t = o.t; step(o); assert.equal(o.t, t);
  const p = lay(46.5, 92, { vy: 1, ball: 9, practice: true }); assert.ok(until(p, met(EV.DRAIN), 3) >= 0); assert.equal(p.ball, 10); assert.ok(!p.over);
  const c = cradle(0); assert.equal(until(c, (q, ev) => ev.some(e => e[0] === EV.NUDGE || e[0] === EV.BACK), 15), -1, 'held as long as you like'); assert.ok(LANE.y > Y(85));
});

test('KINDER SIDES: the mouth of a side lane is 30 mm wide, a ball gets through it everywhere; what falls down along the wall or onto the post lands on the flipper\'s side; nothing rests there; a kicked ball always gets out', () => {
  for (const side of [0, 1]) { const P = WALLS.find(w => w.shape === `${side ? 'right' : 'left'} guide post`), others = WALLS.filter(w => w.shape === (side ? 'divider' : 'outside') && w.t === 0 && w.ay > Y(60)); let free = 1e9; for (const w of others) { const k = Math.max(0, Math.min(1, ((P.ax - w.ax) * w.dx + (P.ay - w.ay) * w.dy) / w.l2)); free = Math.min(free, Math.hypot(P.ax - w.ax - w.dx * k, P.ay - w.ay - w.dy * k) - P.r); } assert.ok(free >= 29500 && free < 30500, `${(free / 1000).toFixed(1)} mm`); assert.equal(MAT.post.keep, 0.3); assert.ok(P.r >= 2500, 'round');
    const m = x => (side ? 93 - x : x); let all = 0, good = 0; for (let x = 11; x < 14.1; x += 0.25) for (const vx of [-0.3, -0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2, 0.3]) { const g = lay(m(x), 62, { vx: side ? -vx : vx, vy: 0.2, kickback: 0 }), b = g.balls[0]; assert.ok(until(g, () => b.y / FINE > Y(78), 6) > 0, `it rests at ${x}`); const at = m(b.x / FINE / 4570); all++; if (at > 10) good++; if (!vx) assert.ok(at > 10, `straight down at ${x}: ${at.toFixed(1)}`); } assert.ok(good / all > 0.8, `${good} of ${all} to the flipper's side`);
    let n = 0; for (let mm = 23; mm <= 30.5; mm += 0.5) for (const vy of [0.2, 0.8, 1.6]) { const g = lay(m(mm / 4.57), 82, { vy, practice: true }), b = g.balls[0]; assert.ok(until(g, met(EV.KICKBACK), 1) >= 0); assert.ok(until(g, () => m(b.x / FINE / 4570) > 11 && b.y / FINE < Y(72), 1.5) > 0, `kicked at ${mm} mm with ${vy}: still in its lane`); n++; } assert.equal(n, 48); }
});

test('A BALL ON A WIRE + ONE BELOW IT never wait for each other for good, not even wedged between the wire and the slingshot; two on one wire never stand in each other where it bends', () => {
  const at = (L, s) => { let i = 0; while (i < L.length - 2 && L[i + 1][3] < s) i++; const p = L[i], e = L[i + 1], t = (s - p[3]) / (e[3] - p[3]); return [0, 1, 2].map(k => p[k] + (e[k] - p[k]) * t); };
  for (const side of [0, 1]) for (let back = 40; back <= 60; back += 4) for (let dx = -24; dx <= 24; dx += 4) for (let dy = -60; dy <= -44; dy += 4) {
    const L = RAIL_LINES[side], end = L[L.length - 1], g = lay(50, 50, { practice: true }), b = g.balls[0]; b.x = Math.round(end[0] + dx * 1000) * FINE; b.y = Math.round(end[1] + dy * 1000) * FINE; if (WALLS.some(w => w.layer === 0 && w.l2 && Math.hypot(...(k => [b.x / FINE - w.ax - w.dx * k, b.y / FINE - w.ay - w.dy * k])(Math.max(0, Math.min(1, ((b.x / FINE - w.ax) * w.dx + (b.y / FINE - w.ay) * w.dy) / w.l2)))) < 13500 + w.r)) continue;
    const s = end[3] - back * 1000, p = at(L, s), o = { ...b, id: 2, lay: RAILS, side, s: Math.round(s) * 480, sv: 200000, x: Math.round(p[0]) * FINE, y: Math.round(p[1]) * FINE }; g.balls.push(o); let n = 0; while (g.balls.some(q => q.lay === RAILS)) { step(g); const [p1, p2] = g.balls; if (n > 4) assert.ok(Math.hypot((p1.x - p2.x) / FINE, (p1.y - p2.y) / FINE, highOf(p1) - highOf(p2)) > 26500, `side ${side}, ${back}, ${dx}, ${dy}: one in the other`); assert.ok(!said(g.ev, EV.NUDGE) && ++n < 2 * HZ, `side ${side}, ${back} mm before the end, the other at ${dx}, ${dy}: both wait`); }
  }
  for (const side of [0, 1]) { const L = RAIL_LINES[side], g = lay(50, 50, { practice: true }), b = g.balls[0], put = (q, s) => { const p = at(L, s); Object.assign(q, { lay: RAILS, side, s: Math.round(s) * 480, sv: 200000, vx: 0, vy: 0, x: Math.round(p[0]) * FINE, y: Math.round(p[1]) * FINE }); }, o = { ...b, id: 2 }; g.balls.push(o); put(b, 40000); put(o, 5000); o.sv = 1700000; let least = 1e9; while (b.lay === RAILS && o.lay === RAILS) { step(g); if (b.lay === RAILS) least = Math.min(least, Math.hypot((b.x - o.x) / FINE, (b.y - o.y) / FINE, highOf(b) - highOf(o))); } assert.ok(least > 26800, `${(least / 1000).toFixed(2)} mm from middle to middle`); }
});

test('A CORNER IS NO RESTING PLACE: a ball that comes to a stop where the guide bends rolls on to its flipper', () => {
  for (const side of [0, 1]) { const L = WALLS.filter(w => w.shape === `${side ? 'right' : 'left'} guide`), low = L.reduce((a, w) => (Math.max(w.ay, w.by) > Math.max(a.ay, a.by) ? w : a)), top = Math.min(low.ay, low.by), x = low.ay === top ? low.ax : low.bx; for (let d = 11; d < 20; d += 0.5) for (let e = 4; e < 14; e += 0.5) { const g = lay(50, 50, { practice: true }), b = g.balls[0]; b.x = Math.round(x + (side ? -1 : 1) * d * 1000) * FINE; b.y = Math.round(top - e * 1000) * FINE; assert.ok(until(g, () => b.y / FINE > Y(83), 3) > 0, `side ${side}: it lies at ${d}, ${e} from the bend`); } }
});

test('THE BOUNCE: two settings, a game\'s own; a top lane\'s gate lets a ball down and never up; the bumpers tire in one visit and are fresh below y42', () => {
  assert.deepEqual(BOUNCE, ['calm', 'calmest']); assert.equal(createGame('b').bounce, 0); assert.equal(createGame('b', { bounce: 'calmest' }).bounce, 1); assert.notEqual(stateHash(createGame('b')), stateHash(createGame('b', { bounce: 'calmest' }))); for (const n of BOUNCE) assert.ok((BOUNCES[n].mat.rubber?.keep ?? MAT.rubber.keep) >= 0.5, 'never rubber under 0.5');
  for (const x of [20, 28.5, 37]) { const d = lay(x, 13, { vy: 0.3, skillOn: 0 }); assert.ok(until(d, () => xy(d)[1] > 18, 2) > 0, `down at ${x}`); for (const v of [0.4, 1.5, 3.5]) { const u = lay(x, 19, { vy: -v, skillOn: 0 }); let top = 99, back = 0; for (let i = 0; i < 0.5 * HZ; i++) { const was = u.balls[0].vy; step(u); top = Math.min(top, xy(u)[1]); if (!back && was < 0 && u.balls[0].vy > 0) back = -u.balls[0].vy / was; } assert.ok(top > 15.6, `never up at ${x} with ${v}: ${top.toFixed(1)}`); if (v > 1) assert.ok(back > 0.28 && back < 0.42, `${back.toFixed(2)} of its speed`); } }
  const g = lay(29.5, 24, { vy: 0.5, practice: true, skillOn: 0 }), b = g.balls[0], kicks = []; for (let n = 0; n < 9; n++) { b.x = X(29.5) * FINE; b.y = Y(25.5) * FINE; b.vx = 0; b.vy = 5e5; assert.ok(until(g, met(EV.BUMPER), 2) >= 0); kicks.push(-b.vy / 1e6); } for (let i = 1; i < 7; i++) assert.ok(kicks[i] < kicks[i - 1] - 0.02, kicks.map(v => v.toFixed(2)).join(' ')); assert.ok(Math.abs(kicks[0] - 1.3) < 0.1 && kicks[8] > 1.3 * 0.28, kicks.join(' ')); b.y = Y(43) * FINE; b.x = X(30) * FINE; step(g); assert.equal(b.tired, 0);
});

test('THE BOTS play through the same presses: every game of the masher ends, the aimer makes more of the needed shots than the masher', () => {
  let m = 0, a = 0; for (let i = 0; i < 6; i++) { const M = playOut(`m${i}`, createMasher(`m${i}`)); assert.ok(M.over); m += M.litMade; } for (let i = 0; i < 4; i++) { const A = playOut(`a${i}`, createAimer(`a${i}`), { most: 70 * HZ }); a += A.litMade; } assert.ok(a / 4 > m / 6, `${a / 4} > ${m / 6}`);   // (the aimer's first 70 s: a whole game of it lasts a quarter of an hour; that each ends: scripts/pinball-proof.mjs)
});
