// LIGHTS OUT P2 — NET FEEL (docs/lightsout.md "THE FEEL RULE" · "THE INSTANT OWN TROOPER" · "ROLLBACK"), without a database:
// the lockstep's PICTURE world (lockstep.js#predict — the guesses, the wrong guess rolled back, THE MAX ROLLBACK WINDOW, zero garbage,
// the confirmed world untouched) and the view's math (feel.js — the instant own trooper never writes the world, the ease). The 2,000
// seeds: tests/lightsout-rollback-1…4.test.mjs. The net on the in-memory database: tests/lightsout-net.test.mjs. The browser: lightsout-lab.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createLockstep, copyState, runAll, packChunk, IDLE } from '../js/games/lightsout/lockstep.js';
import { createState, resetState, stepInto, hashOf, moveTrooper, viewsOf, packInput, STOP, STOP_BYTE, UP, DOWNED } from '../js/games/lightsout/engine.js';
import { ownAhead, createEase, createOwn } from '../js/games/lightsout/feel.js';
import { benchResim, crowdedState } from '../js/games/lightsout/lab-bench.js';
import { NET, FEEL, FP, TROOPER, ALIEN, TICK_MS } from '../js/games/lightsout/tuning.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const LO = 'js/games/lightsout/';
const W = NET.rollback, EAST = packInput(0), WEST = packInput(8), SOUTH = packInput(4);
const chunk = (a, b = a) => packChunk(a, b);
const fill = (L, seat, from, to, byte = STOP_BYTE) => { for (let k = from; k < to; k += 2) L.addChunk(seat, k, chunk(byte)); };
/** a lockstep's confirmed world as far as its log reaches, then its picture to the clock */
const pump = (L, wall, ownTo = 0) => { while (L.S.tick <= wall && L.step()); return L.predict(wall, ownTo); };

test('THE NUMBERS: the window is 30 ticks (1.5 s — it started at 10; the real hangs are longer); a woken seat is never inside it; the ease is 150 ms', () => {
  assert.equal(NET.rollback, 30); assert.equal(NET.rollback * TICK_MS, 1500);
  assert.ok(NET.rollback * TICK_MS < NET.idleMs, 'the picture has frozen long before a silent seat is marked idle');
  assert.ok(NET.rollbackMax >= NET.rollback && NET.rollbackMax <= 60);
  assert.ok(NET.wakeTicks >= NET.rollbackMax, 'a woken seat plays again 40 ticks after its ack: never inside a predicted stretch (the picture runs < window ticks past the confirmed one) — so the picture need not read the acks');
  assert.equal(FEEL.easeMs, 150); assert.ok(FEEL.snapPt >= 48);
  assert.ok(NET.delay >= NET.delayMin && NET.delay <= NET.delayMax);
});

test('WITHOUT ROLLBACK (the server\'s replay, P1): the picture IS the confirmed world and predict() does nothing', () => {
  const L = createLockstep({ seats: 2, seed: 3 });
  assert.equal(L.P, L.S); assert.equal(L.rollback, 0);
  fill(L, 0, 0, 40, EAST); fill(L, 1, 0, 20, EAST);
  assert.equal(pump(L, 100), 0);
  assert.deepEqual([L.S.tick, L.P.tick, L.rb.n], [20, 20, 0]);
  // (the replay + the server never ask for it: createLockstep's default)
  assert.doesNotMatch(code(`${LO}replay.js`), /rollback/); assert.doesNotMatch(code('api/_lib/lightsout.js'), /rollback|predict/);
  assert.match(read(`${LO}lockstep.js`), /export function createLockstep\(\{ seats, seed, ceiling = CEILING_TICKS, rollback = 0, lab = 0 \}\)/);
});

test('THE PICTURE RUNS AHEAD: a missing slot = that seat\'s last known move going on; this phone\'s own seat = its real input', () => {
  const L = createLockstep({ seats: 2, seed: 5, rollback: W }), own = new Uint8Array(200).fill(STOP_BYTE);
  L.own(0, own);
  for (let t = 0; t < 60; t++) own[t] = t < 20 ? EAST : SOUTH;     // (this phone: east, then south from tick 20 — sampled, none of it acknowledged past tick 20)
  fill(L, 0, 0, 20, EAST); fill(L, 1, 0, 20, WEST);                 // (the database holds both seats to tick 20)
  assert.equal(pump(L, 25, 30), 0, 'nothing was guessed wrong: no rollback');
  assert.deepEqual([L.S.tick, L.P.tick, L.stall], [20, 26, 0], 'the confirmed world waits at 20 (its own ack: THE STALL); the picture is at the clock');
  // the same world played with the bytes the picture should have used: own = the real south, the other seat = west going on
  const R = resetState(createState(), 5, 2), inp = new Uint8Array(4);
  for (let t = 0; t < 26; t++) { inp[0] = t < 20 ? EAST : SOUTH; inp[1] = WEST; stepInto(R, inp); }
  assert.equal(hashOf(L.P), hashOf(R), 'the picture = own real input + the other seat\'s last move');
  const C = resetState(createState(), 5, 2);
  for (let t = 0; t < 20; t++) { inp[0] = EAST; inp[1] = WEST; stepInto(C, inp); }
  assert.equal(hashOf(L.S), hashOf(C), 'the confirmed world is exactly the 20 ticks the database holds — nothing of the prediction reached it');
  assert.equal(L.hashes[2], hashOf(C), 'the hash log is the confirmed world\'s');
  // (a guess carries the MOVE only: a lock-on half is never repeated)
  const G = createLockstep({ seats: 2, seed: 5, rollback: W });
  fill(G, 0, 0, 40); G.addChunk(1, 0, chunk(packInput(2, 3))); fill(G, 0, 40, 60);
  pump(G, 6);
  const Q = resetState(createState(), 5, 2);
  for (let t = 0; t < 7; t++) { inp[0] = STOP_BYTE; inp[1] = t < 2 ? packInput(2, 3) : packInput(2, 0); stepInto(Q, inp); }
  assert.equal(hashOf(G.P), hashOf(Q));
});

test('A WRONG GUESS IS ROLLED BACK: the snapshot before that tick is restored and the rest runs again — in the same call', () => {
  const L = createLockstep({ seats: 2, seed: 8, rollback: W });
  fill(L, 0, 0, 100, EAST); fill(L, 1, 0, 10, EAST);
  pump(L, 15);
  assert.deepEqual([L.S.tick, L.P.tick, L.rb.n], [10, 16, 0]);
  const guessed = L.P.tx[1];
  // seat 1 really turned WEST at tick 12 (its chunks 10 … 14 arrive now): ticks 12 … 15 of the picture were wrong
  L.addChunk(1, 10, chunk(EAST)); L.addChunk(1, 12, chunk(WEST)); L.addChunk(1, 14, chunk(WEST));
  L.view = true;
  const back = pump(L, 15);
  assert.equal(back, 4, 'ticks 12, 13, 14, 15 went back');
  assert.deepEqual([L.S.tick, L.P.tick, L.rb.n, L.rb.deepest, L.rb.depth[4]], [16, 16, 1, 4, 1]);
  assert.equal(hashOf(L.P), hashOf(L.S), 'every slot is in: the picture IS the confirmed world again');
  assert.ok(L.P.tx[1] < guessed, 'seat 1 is drawn where it really went');
  // THE CORRECTION for the view: (where it was) − (where it is), at the same tick — and only until the view takes it
  assert.equal(L.fix, 1); assert.equal(L.ctx[1], guessed - L.P.tx[1]); assert.equal(L.ctx[0], 0, 'this phone\'s own seat was never guessed wrong');
  L.taken(); assert.equal(L.fix, 0);
  // a right guess costs nothing: the slot arrives, the picture is kept as it is
  fill(L, 1, 16, 20, WEST);
  pump(L, 17);                                   // (17 is in the database: the picture is the confirmed world)
  pump(L, 21);                                   // (20, 21 guessed: west going on)
  const n = L.rb.n; L.addChunk(1, 20, chunk(WEST));
  assert.equal(pump(L, 21), 0); assert.equal(L.rb.n, n, 'the guess was right: no rollback');
  // a guess that is still unknown later is looked at again when a NEWER real byte changes what "the last known move" is
  const M = createLockstep({ seats: 2, seed: 8, rollback: W });
  fill(M, 0, 0, 100, EAST); fill(M, 1, 0, 10, EAST);
  pump(M, 17);
  M.addChunk(1, 10, chunk(SOUTH));               // (10, 11 real = south: 12 … 17 are still guesses, now "south going on")
  assert.equal(pump(M, 17), 8, 'ticks 10 … 17 run again');
  const R = resetState(createState(), 8, 2), inp = new Uint8Array(4);
  for (let t = 0; t < 18; t++) { inp[0] = EAST; inp[1] = t < 10 ? EAST : SOUTH; stepInto(R, inp); }
  assert.equal(hashOf(M.P), hashOf(R));
});

test('THE MAX ROLLBACK WINDOW: the picture never runs more than the window past the confirmed world — past it, THE STALL (never unbounded)', () => {
  const L = createLockstep({ seats: 3, seed: 2, rollback: W });
  fill(L, 0, 0, 400, EAST); fill(L, 2, 0, 400, WEST); fill(L, 1, 0, 30, SOUTH);
  for (let wall = 0; wall < 200; wall++) { pump(L, wall); assert.ok(L.P.tick - L.S.tick <= W && L.P.tick >= L.S.tick, `at clock ${wall}`); }
  assert.deepEqual([L.S.tick, L.P.tick, L.stall], [30, 30 + W, 1], 'the confirmed world waits on seat 1 at tick 30; the picture stopped the window later and waits too');
  // an idle marker for the silent seat → it is STOPPED from tick 30 (not "south going on"): the picture goes back to the truth and runs on
  L.addIdle(1, 30);
  const back = pump(L, 200);
  assert.equal(back, W, 'the whole window was a wrong guess');
  assert.deepEqual([L.S.tick, L.P.tick, L.mode[1]], [201, 201, IDLE]);
  assert.equal(hashOf(L.P), hashOf(L.S));
  // (a window from the lab's switch is clamped; 0 = off)
  assert.equal(createLockstep({ seats: 1, seed: 1, rollback: 999 }).rollback, NET.rollbackMax); assert.equal(createLockstep({ seats: 1, seed: 1, rollback: -3 }).rollback, 0);
});

test('THE CONFIRMED WORLD NEVER SEES THE PICTURE: the same log gives the same hash log with rollback on, off, and predicted at every tick', () => {
  const mk = rb => { const L = createLockstep({ seats: 3, seed: 21, rollback: rb }); return L; };
  const A = mk(0), B = mk(W), own = new Uint8Array(900).fill(STOP_BYTE);
  B.own(0, own);
  let x = 99;
  const dice = () => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return x; };
  for (let k = 0; k < 600; k += 2) {
    const bs = [0, 1, 2].map(() => packInput(dice() % 17, (dice() % 9 === 0) ? 1 + dice() % 14 : 0));
    own[k] = own[k + 1] = bs[0];
    for (let s = 0; s < 3; s++) A.addChunk(s, k, chunk(bs[s]));
    // B hears seat s's chunk (s × 3 + 1) ticks late, and predicts at every clock tick on the way
    for (let s = 0; s < 3; s++) if (k - (s * 6 + 2) >= 0) { const kk = k - (s * 6 + 2); B.addChunk(s, kk, A.byteAt(s, kk) === undefined ? '' : chunk(A.byteAt(s, kk), A.byteAt(s, kk + 1))); }
    pump(B, k, k + 2); pump(B, k + 1, k + 2);
  }
  for (let s = 0; s < 3; s++) for (let k = 0; k < 600; k += 2) B.addChunk(s, k, chunk(A.byteAt(s, k), A.byteAt(s, k + 1)));
  runAll(A); pump(B, 700);
  assert.equal(A.S.tick, B.S.tick); assert.equal(A.hash(), B.hash());
  assert.deepEqual(Array.from(B.hashes.slice(0, 62)), Array.from(A.hashes.slice(0, 62)), 'the hash log — what net.js writes and compares — is the confirmed world\'s, unchanged');
  assert.ok(B.rb.n > 20, `${B.rb.n} rollbacks happened on the way`);
});

test('ZERO GARBAGE (HIGH RISE\'s LAG RULES): a snapshot is a typed-array copy into a state made once; predict + its helpers allocate nothing', () => {
  const src = code(`${LO}lockstep.js`);
  const body = (name, open = `function ${name}(`) => { const i = src.indexOf(open), j = src.indexOf('\n  }', i); assert.ok(i >= 0 && j > i, name); return src.slice(i, j); };
  const NO = /\bnew \w|=>|\[\s*\]|\{\s*\}|\.\.\.|\.(map|filter|slice|concat|push|forEach|keys|entries)\(|`/;
  for (const fn of ['guess', 'keep', 'fix']) assert.doesNotMatch(body(fn), NO, `${fn}: no object, array, closure or string is made`);
  assert.doesNotMatch(body('predict', '    predict(wall, ownTo = 0) {'), NO, 'predict: nothing is made');
  const cs = src.slice(src.indexOf('export function copyState('), src.indexOf('\n}\n', src.indexOf('export function copyState(')));
  assert.doesNotMatch(cs, NO); assert.match(cs, /dst\.mem\.set\(src\.mem\)/, 'ONE typed-array copy: every array of a state is a view on its one block');
  // copyState covers EVERY field the engine holds (it reads them off a made state — a new array is never forgotten)
  const a = crowdedState(3), b = createState();
  copyState(b, a);
  assert.equal(hashOf(b), hashOf(a));
  for (const k of Object.keys(a)) { if (ArrayBuffer.isView(a[k]) || k === 'd' || k === 'p') continue; assert.equal(b[k], a[k], k); }
  const vb = new Map(viewsOf(b)); for (const [k, v] of viewsOf(a)) { assert.notEqual(vb.get(k), v, `${k}: its own array`); assert.deepEqual(Array.from(vb.get(k)), Array.from(v), k); }
  // … and it holds at run time: 3,000 clock ticks of guessing + rolling back leave every array of the picture, the confirmed world and the ring the SAME object
  const L = createLockstep({ seats: 4, seed: 77, rollback: W }), own = new Uint8Array(4000).fill(EAST);
  L.own(0, own); L.view = true;
  const arrays = S => viewsOf(S).map(([, v]) => v);
  const before = [...arrays(L.S), ...arrays(L.P), L.ctx, L.cty, L.cax, L.cay, L.rb.depth];
  for (let wall = 0; wall < 3000 && !L.S.over; wall++) {
    for (let s = 0; s < 4; s++) { const k = (wall - s * 3) & ~1; if (k >= 0) L.addChunk(s, k, chunk(packInput((k >> 3) % 17 + s))); }
    pump(L, wall, wall + 3);
  }
  assert.ok(L.rb.n > 50 && L.S.tick > 300, `${L.rb.n} rollbacks over ${L.S.tick} ticks`);
  const after = [...arrays(L.S), ...arrays(L.P), L.ctx, L.cty, L.cax, L.cay, L.rb.depth];
  for (let i = 0; i < before.length; i++) assert.equal(after[i], before[i], 'still the array it was');
  // the engine: the walk both the tick and the view's own trooper run is ONE function
  const eng = code(`${LO}engine.js`);
  // (P5: the speed is ONE function too — spdOf: the stat + BERSERK — read by both)
  assert.match(eng, /if \(m < DIRS\) \{ S\.tdir\[i\] = m; walk\(tx, ty, i, m, st === UP \? spdOf\(S, i\) : CRAWL\); \}/); assert.match(eng, /walk\(xs, ys, i, m, S\.tst\[seat\] === UP \? spdOf\(S, seat\) : CRAWL\);/);
});

test('THE INSTANT OWN TROOPER: the world\'s own trooper + the pending inputs, on a scratch copy — it NEVER writes the world, and the world arrives exactly there', () => {
  const S = resetState(createState(), 4, 2), inp = new Uint8Array(4), mine = new Uint8Array(400).fill(STOP_BYTE), out = [0, 0];
  for (let t = 0; t < 400; t++) mine[t] = packInput(Math.floor(t / 7) % 17, t % 11 === 0 ? 5 : 0);   // (turns, stops, a lock-on half now and then)
  for (let t = 0; t < 30; t++) { inp[0] = mine[t]; inp[1] = STOP_BYTE; stepInto(S, inp); }
  const h0 = hashOf(S), delay = 4;
  ownAhead(S, 0, mine, S.tick + delay, STOP, 0, out);
  assert.equal(hashOf(S), h0, 'the world is untouched');
  const ax = out[0], ay = out[1];
  for (let t = 30; t < 30 + delay; t++) { inp[0] = mine[t]; stepInto(S, inp); }
  assert.deepEqual([S.tx[0], S.ty[0]], [ax, ay], 'the world\'s trooper is exactly where the picture drew it, `delay` ticks later — the same move code');
  // every tick of a long walk into the boxes and the railing: always exact
  let bad = 0;
  for (let t = S.tick; t < 380; t++) {
    ownAhead(S, 0, mine, t + 8, STOP, 0, out);
    const px = out[0], py = out[1], T = resetState(createState(), 4, 2);
    copyState(T, S);
    for (let k = t; k < t + 8; k++) { inp[0] = mine[k]; stepInto(T, inp); }
    if (T.tst[0] === UP && (T.tx[0] !== px || T.ty[0] !== py)) bad++;
    inp[0] = mine[t]; stepInto(S, inp);
  }
  assert.equal(bad, 0);
  // the thumb NOW: the part of the tick that is on — a blend toward one more step in that direction (0 at the tick's start, the whole step at its end)
  const x0 = (ownAhead(S, 0, mine, S.tick, STOP, 0.5, out), out[0]);
  assert.equal(x0, S.tx[0], 'no pending input, no thumb: the world\'s own spot');
  const step = Math.floor(TROOPER.speed * FP / 20);
  ownAhead(S, 0, mine, S.tick, 0, 0.5, out);
  const half = out[0] - S.tx[0];
  ownAhead(S, 0, mine, S.tick, 0, 1, out);
  assert.ok(Math.abs(half - step / 2) <= 1 && out[0] - S.tx[0] === step, `half a tick = half a step (${half} of ${step})`);
  // no thumb to read (a bot brain): the last sampled tick is blended in instead
  mine[S.tick] = EAST;
  ownAhead(S, 0, mine, S.tick + 1, -1, 0.5, out);
  assert.ok(Math.abs(out[0] - S.tx[0] - step / 2) <= 1);
  // source: the view math writes no state; it moves with the engine's own function
  const f = code(`${LO}feel.js`);
  assert.doesNotMatch(f, /\b[SW]\.\w+\[[^\]]*\]\s*[-+*]?=[^=]/, 'feel.js never assigns into a state');
  assert.match(f, /moveTrooper\(sx, sy, 0, mine\[t\], W, me\)/); assert.match(read(`${LO}feel.js`), /import \{ moveTrooper, packInput, STOP \} from '\.\/engine\.js';/);
  // moveTrooper = the tick's own move
  const A = resetState(createState(), 9, 1), xs = new Int32Array([A.tx[0]]), ys = new Int32Array([A.ty[0]]);
  for (let t = 0; t < 200; t++) { const b = packInput((t >> 2) % 17, t % 15); inp[0] = b; stepInto(A, inp); moveTrooper(xs, ys, 0, b, A, 0); assert.equal(xs[0], A.tx[0]); assert.equal(ys[0], A.ty[0]); }
  moveTrooper(xs, ys, 0, 255); moveTrooper(xs, ys, 0, STOP_BYTE); assert.equal(xs[0], A.tx[0], '255 and STOP move nothing');
  assert.equal(DOWNED, 1); assert.equal(STOP, 16);
});

test('THE EASE: a correction never jumps — the drawn spot keeps its place and reaches the truth within 150 ms; a big gap snaps', () => {
  const e = createEase(3);
  e.push(1, 10 * FP, -4 * FP, 1000);
  assert.deepEqual([e.ox[1], e.oy[1], e.eased, e.snapped], [10 * FP, -4 * FP, 1, 0], 'pushed = the picture stays where it was');
  e.tick(1000, 1075);
  assert.ok(Math.abs(e.ox[1] - 5 * FP) < 1 && Math.abs(e.oy[1] + 2 * FP) < 1, 'half the time, half the way');
  e.tick(1075, 1149); assert.ok(e.ox[1] > 0 && e.ox[1] < FP);
  e.tick(1149, 1150); assert.deepEqual([e.ox[1], e.oy[1]], [0, 0], `gone at ${FEEL.easeMs} ms`);
  e.push(0, 3 * FP, 0, 2000); e.tick(2000, 2400); assert.equal(e.ox[0], 0, 'a long frame never overshoots');
  // two corrections add up; the clock starts again with the newer one
  e.push(2, 4 * FP, 0, 3000); e.tick(3000, 3075); e.push(2, 4 * FP, 0, 3075);
  assert.ok(Math.abs(e.ox[2] - 6 * FP) < 1); e.tick(3075, 3224); assert.ok(e.ox[2] > 0); e.tick(3224, 3226); assert.equal(e.ox[2], 0);
  // a gap past FEEL.snapPt: no slide across the roof
  e.push(0, (FEEL.snapPt + 1) * FP, 0, 4000);
  assert.deepEqual([e.ox[0], e.snapped], [0, 1]);
  e.push(0, 0, 0, 4000); assert.equal(e.eased, 4, 'nothing to ease = not counted');
});

test('THE DRAWN OWN TROOPER: a walking target is followed exactly; a target that jumps is eased — and still answers in that very frame', () => {
  const o = createOwn(), v = TROOPER.speed * FP / 1000;
  let x = 1000, t = 0;
  o.aim(x, 0, t);
  for (let i = 0; i < 30; i++) { t += 16.7; x += v * 16.7; o.aim(x, 0, t); assert.equal(o.x, x, 'a walk: the drawn trooper IS the target'); }
  assert.equal(o.fixes, 0);
  // the world stopped the trooper (downed): the target falls back 24 pt at once
  const before = o.x;
  t += 16.7; x -= 24 * FP; o.aim(x, 0, t);
  assert.equal(o.fixes, 1);
  assert.ok(o.x < before && before - o.x <= v * 16.7 + 1, `the drawn spot moved one frame's walk toward it (${((before - o.x) / FP).toFixed(2)} pt), not the 24 pt`);
  let last = o.x;
  for (let i = 0; i < 8; i++) { t += 16.7; o.aim(x, 0, t); assert.ok(o.x <= last && o.x >= x); last = o.x; }
  assert.ok(o.x - x < 5 * FP, 'most of the way after 150 ms');
  t += 40; o.aim(x, 0, t); assert.equal(o.x, x, 'at the truth');
  // a gap bigger than the snap distance snaps
  t += 16.7; x += (FEEL.snapPt + 30) * FP; o.aim(x, 0, t);
  assert.equal(o.x, x); assert.equal(o.ease.snapped, 1);
  o.reset(); o.aim(5, 5, t + 1); assert.deepEqual([o.x, o.y], [5, 5]);
});

test('THE RE-SIMULATION COST: the deepest rollback (the whole window, the alien pool full) is a small part of a frame — and the lab + the view only read', () => {
  const r = benchResim({ window: W, reps: 200 });
  assert.equal(r.aliens, ALIEN.max, 'at the alien cap'); assert.equal(r.ticks, W);
  assert.ok(r.ms < 4, `${r.ms.toFixed(3)} ms a rollback in Node (a 60 fps frame = 16.7 ms)`);
  const view = code(`${LO}lab-view.js`), lab = read(`${LO}lab.js`);
  assert.doesNotMatch(view, /\bS\.\w+\[[^\]]*\]\s*[-+*]?=[^=]/, 'the view never assigns into the world');
  assert.match(view, /ease\.push\(NT \+ a, cx, cy, now\)/, 'an alien\'s correction is eased'); assert.match(view, /if \(i !== me\) ease\.push\(i, cx, cy, now\)/, 'another trooper\'s too');
  assert.match(view, /if \(eas\[a\] !== S\.asr\[a\]\) \{ ease\.drop\(NT \+ a\); eas\[a\] = S\.asr\[a\]; \}/, 'an offset belongs to an alien\'s serial, never to a re-used slot');
  assert.match(view, /const f = mine && S\.sow\[s\] === me \? Math\.min\(1, S\.stl\[s\] \/ ttl0\) : 0;/, 'the own slugs start from the DRAWN trooper and fly into their true line');
  assert.match(view, /S\.sx\[s\] - S\.svx\[s\] \* SHOT\.sub \* \(1 - a\) \+ leadX \* f/);
  assert.match(view, /ctx\.moveTo\(sx\(own\.x\), sy\(own\.y\)\); ctx\.lineTo\(lockX, lockY\)/, 'the aim line starts from the DRAWN trooper');
  for (const q of ["P.get('predict') !== '0'", "num('rollback', NET.rollback)", "num('spike', 0)", "ownDelay: P.has('delay')"]) assert.ok(lab.includes(q), q);
  assert.match(lab, /if \(OPT\.predict && W\.tst\[me\] === UP && L\.mode\[me\] === PLAYING && !W\.over\) \{/, 'predicted only while the own trooper stands and plays');
  assert.match(lab, /const W = L\.P, me = net\.stats\.me;/, 'the picture is the lockstep\'s predicted world');
  assert.match(lab, /view\.hold\(W\); net\.pump\(\); for \(let i = 0; i < bots\.length; i\+\+\) if \(bots\[i\]\.local\) bots\[i\]\.pump\(\); view\.stepped\(W, now, L, me\);/);
});
