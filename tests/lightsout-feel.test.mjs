// LIGHTS OUT P2 — NET FEEL (docs/lightsout.md "THE FEEL RULE" · "THE INSTANT OWN TROOPER" · "ROLLBACK"), without a database:
// the lockstep's PICTURE world (lockstep.js#predict — the guesses, the wrong guess rolled back, THE MAX ROLLBACK WINDOW, zero garbage,
// the confirmed world untouched) and the view's math (feel.js — the instant own trooper never writes the world, the ease). The 2,000
// seeds: tests/lightsout-rollback-1…4.test.mjs. The net on the in-memory database: tests/lightsout-net.test.mjs. The browser: lightsout-lab.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createLockstep, copyState, runAll, packChunk, IDLE } from '../js/games/lightsout/lockstep.js';
import { createState, resetState, stepInto, hashOf, moveTrooper, speedOf, viewsOf, packInput, packMove, packHalf, moveOf, halfOf, STOP, STOP_BYTE, KEEP_BYTE, MOVES, MAGS, MDIRS, MVX, MVY, UP, DOWNED } from '../js/games/lightsout/engine.js';
import { ownAhead, ownNow, createThumb, createEase, createOwn } from '../js/games/lightsout/feel.js';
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
  // (P7: a half's byte = "the move of the tick before goes on" — the guess after it = KEEP: the same walk, no half)
  fill(G, 0, 0, 40); G.addChunk(1, 0, chunk(packInput(2), packHalf(3, true))); fill(G, 0, 40, 60);
  pump(G, 6);
  const Q = resetState(createState(), 5, 2);
  for (let t = 0; t < 7; t++) { inp[0] = STOP_BYTE; inp[1] = t < 1 ? packInput(2) : t < 2 ? packHalf(3, true) : packInput(2); stepInto(Q, inp); }
  assert.ok(Q.tx[1] !== resetState(createState(), 5, 2).tx[1] || Q.ty[1] !== resetState(createState(), 5, 2).ty[1], 'it walked on');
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
  assert.match(eng, /if \(m < MOVES\) \{ S\.tdir\[i\] = \(m \/ MAGS\) \| 0; walk\(tx, ty, i, m, st === UP \? spdOf\(S, i\) : CRAWL\); \}/); assert.match(eng, /walk\(xs, ys, i, mv, S\.tst\[seat\] === UP \? spdOf\(S, seat\) : CRAWL\);/);
});

test('THE INSTANT OWN TROOPER: the world\'s own trooper + the pending inputs, on a scratch copy — it NEVER writes the world, and the world arrives exactly there', () => {
  const S = resetState(createState(), 4, 2), inp = new Uint8Array(4), mine = new Uint8Array(400).fill(STOP_BYTE), out = [0, 0];
  for (let t = 0; t < 400; t++) mine[t] = packInput(Math.floor(t / 7) % 17, t % 11 === 0 ? 5 : 0);   // (turns, stops, a lock-on half now and then)
  for (let t = 0; t < 30; t++) { inp[0] = mine[t]; inp[1] = STOP_BYTE; stepInto(S, inp); }
  const h0 = hashOf(S), delay = 4;
  ownAhead(S, 0, mine, S.tick + delay, STOP_BYTE, 0, out);
  assert.equal(hashOf(S), h0, 'the world is untouched');
  const ax = out[0], ay = out[1];
  for (let t = 30; t < 30 + delay; t++) { inp[0] = mine[t]; stepInto(S, inp); }
  assert.deepEqual([S.tx[0], S.ty[0]], [ax, ay], 'the world\'s trooper is exactly where the picture drew it, `delay` ticks later — the same move code');
  // every tick of a long walk into the boxes and the railing: always exact
  let bad = 0;
  for (let t = S.tick; t < 380; t++) {
    ownAhead(S, 0, mine, t + 8, STOP_BYTE, 0, out);
    const px = out[0], py = out[1], T = resetState(createState(), 4, 2);
    copyState(T, S);
    for (let k = t; k < t + 8; k++) { inp[0] = mine[k]; stepInto(T, inp); }
    if (T.tst[0] === UP && (T.tx[0] !== px || T.ty[0] !== py)) bad++;
    inp[0] = mine[t]; stepInto(S, inp);
  }
  assert.equal(bad, 0);
  // the thumb NOW: the part of the tick that is on — a blend toward one more step in that direction (0 at the tick's start, the whole step at its end)
  const x0 = (ownAhead(S, 0, mine, S.tick, STOP_BYTE, 0.5, out), out[0]);
  assert.equal(x0, S.tx[0], 'no pending input, no thumb: the world\'s own spot');
  const step = Math.floor(TROOPER.speed * FP / 20);
  ownAhead(S, 0, mine, S.tick, EAST, 0.5, out);
  const half = out[0] - S.tx[0];
  ownAhead(S, 0, mine, S.tick, EAST, 1, out);
  assert.ok(Math.abs(half - step / 2) <= 1 && out[0] - S.tx[0] === step, `half a tick = half a step (${half} of ${step})`);
  // no thumb to read (a bot brain): the last sampled tick is blended in instead
  mine[S.tick] = EAST;
  ownAhead(S, 0, mine, S.tick + 1, -1, 0.5, out);
  assert.ok(Math.abs(out[0] - S.tx[0] - step / 2) <= 1);
  // source: the view math writes no state; it moves with the engine's own function
  const f = code(`${LO}feel.js`);
  assert.doesNotMatch(f, /\b[SW]\.\w+\[[^\]]*\]\s*[-+*]?=[^=]/, 'feel.js never assigns into a state');
  assert.match(f, /prev = moveTrooper\(sx, sy, 0, mine\[t\], W, me, prev\)/); assert.match(read(`${LO}feel.js`), /import \{ moveTrooper, slideTrooper, packHalf, STOP_BYTE, MOVES, MAGS, MDIRS, MVX, MVY \} from '\.\/engine\.js';/);
  // moveTrooper = the tick's own move
  const A = resetState(createState(), 9, 1), xs = new Int32Array([A.tx[0]]), ys = new Int32Array([A.ty[0]]);
  for (let t = 0; t < 200; t++) { const b = packInput((t >> 2) % 17, t % 15); inp[0] = b; stepInto(A, inp); moveTrooper(xs, ys, 0, b, A, 0); assert.equal(xs[0], A.tx[0]); assert.equal(ys[0], A.ty[0]); }
  moveTrooper(xs, ys, 0, 255, A, 0); moveTrooper(xs, ys, 0, STOP_BYTE, A, 0); assert.equal(xs[0], A.tx[0], '255 and STOP move nothing');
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

// ---------------------------------------------------------------- P7 — FEEL: THE THUMB'S INTEGRAL
/** a thumb played at `fps` against a world: each frame feeds; each tick's boundary samples a byte that the world runs `delay` ticks later → the drawn own trooper every frame */
function playThumb({ vec, seconds = 4, fps = 60, delay = 1, jitter = 0, start = [180, 160] }) {
  const S = resetState(createState(), 4, 1), inp = new Uint8Array(4).fill(STOP_BYTE), mine = new Uint8Array(4000).fill(STOP_BYTE), out = [0, 0], T = createThumb();
  while (S.ph === 0) stepInto(S, inp);
  S.tx[0] = start[0] * FP; S.ty[0] = start[1] * FP;
  const t0 = S.tick, frames = [], dtF = 1000 / fps;
  let prod = t0, clock = 0, seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  T.set(0, 0, 0, speedOf(S, 0));
  for (let f = 1; f <= seconds * fps; f++) {
    const now = f * dtF + (jitter ? (rnd() - 0.5) * jitter : 0);
    const v = vec(now); T.set(v[0], v[1], now, speedOf(S, 0));
    // (the net's pump: every tick the clock has reached is sampled — it plays `delay` ticks later — and the world runs what is due)
    const wall = t0 + Math.floor(now / TICK_MS);
    while (prod <= wall + delay) { mine[prod] = T.take(now, speedOf(S, 0), 0, now - (prod - delay - t0) * TICK_MS); prod++; }
    while (S.tick <= wall) { inp[0] = mine[S.tick]; stepInto(S, inp); }
    T.feed(now, speedOf(S, 0));
    ownNow(S, 0, mine, prod, T, out);
    frames.push({ now, x: out[0], y: out[1], wx: S.tx[0], wy: S.ty[0] }); clock = now;
  }
  // (the thumb is lifted for good: the world runs out what is pending)
  T.set(0, 0, clock, speedOf(S, 0));
  while (prod <= S.tick + 6) { mine[prod] = T.take(clock, speedOf(S, 0)); prod++; }
  for (let k = 0; k < 6; k++) { inp[0] = mine[S.tick]; stepInto(S, inp); }
  return { S, frames, T, mine, t0 };
}

test('P7 — THE THUMB\'S INTEGRAL: the drawn own trooper is the thumb\'s whole walk up to this frame — it starts in the frame the thumb moves, STOPS DEAD in the frame it lifts, never slides back; the world arrives there', () => {
  const step = Math.floor(TROOPER.speed * FP / 20), perMs = step / TICK_MS;
  // a push east from 0.5 s to 2.02 s (lifted mid-tick), then nothing
  const r = playThumb({ vec: t => (t >= 500 && t < 2020 ? [1, 0] : [0, 0]), seconds: 3, start: [60, 160] });   // (a clear run east: nothing in its way)
  const F = r.frames, at = ms => F.findIndex(f => f.now >= ms);
  const a = at(500), b = at(2020);
  assert.equal(F[a - 1].x, F[0].x, 'still before the thumb moves');
  assert.ok(F[a + 1].x > F[a].x && F[a + 1].x - F[a].x >= perMs * 16 * 0.9, 'it moves in the very next frame, at full speed (no ramp)');
  for (let i = a + 1; i < b; i++) {
    const d = F[i].x - F[i - 1].x;
    assert.ok(d >= perMs * 16.6 * 0.7 && d <= perMs * 16.7 * 1.3, `frame ${i}: one frame's walk (${Math.round(d)} sub-units), never a jump, never a stall`);
    assert.ok(F[i].x >= F[i].wx, 'the drawn trooper leads the world (the input delay), never trails it');
  }
  const stop = F[b + 1].x;
  for (let i = b + 1; i < F.length; i++) assert.ok(Math.abs(F[i].x - stop) <= FP, `frame ${i}: it stopped dead where the thumb lifted — never a step back, never a slide on (${F[i].x - stop})`);
  assert.ok(Math.abs(r.S.tx[0] - stop) <= step / 6 + FP, `the world arrives where it was drawn (${r.S.tx[0] - stop} sub-units off — under a sixth of a step)`);
  // … at every delay, with frame times that jitter, at 120 Hz and at 30
  for (const [delay, fps, jitter] of [[1, 60, 6], [4, 60, 6], [1, 120, 3], [2, 30, 10]]) {
    const q = playThumb({ vec: t => (t >= 300 && t < 1710 ? [0.6, -0.8] : [0, 0]), seconds: 2.5, delay, fps, jitter, start: [120, 200] });
    const G = q.frames, e = G.findIndex(f => f.now >= 1710), sx = G[e + 1].x, sy = G[e + 1].y;
    let back = 0;
    for (let i = 1; i < G.length; i++) { const dx = G[i].x - G[i - 1].x, dy = G[i].y - G[i - 1].y; if (dx * 0.6 - dy * 0.8 < -FP / 2) back++; }
    assert.equal(back, 0, `delay ${delay} · ${fps} fps: it never steps back`);
    for (let i = e + 1; i < G.length; i++) assert.ok(Math.hypot(G[i].x - sx, G[i].y - sy) <= FP * 1.5, `delay ${delay} · ${fps} fps: stopped dead`);
    assert.ok(Math.hypot(q.S.tx[0] - sx, q.S.ty[0] - sy) <= step / 3, `delay ${delay} · ${fps} fps: the world arrives there (${Math.round(Math.hypot(q.S.tx[0] - sx, q.S.ty[0] - sy))} of a ${step} step)`);
  }
});

test('P7 — FULL-ANALOG: the walk averages out to the thumb\'s EXACT direction (finer than the 64) and its speed; a small flick reverses it at once; the bytes are 64 directions × 3 speeds', () => {
  const step = Math.floor(TROOPER.speed * FP / 20);
  for (const deg of [0, 3, 7.3, 22.5, 41, 88.8, 133, 201.7, 359]) {
    const a = deg * Math.PI / 180, r = playThumb({ vec: t => (t < 500 ? [Math.cos(a), Math.sin(a)] : [0, 0]), seconds: 1, start: [180, 200] });   // (10 steps = 60 pt: clear all round)
    const dx = r.S.tx[0] - 180 * FP, dy = r.S.ty[0] - 200 * FP, got = Math.atan2(dy, dx), len = Math.hypot(dx, dy);
    let off = (got - a) * 180 / Math.PI; off -= Math.round(off / 360) * 360;
    assert.ok(Math.abs(off) < 1.2, `${deg}°: walked at ${(got * 180 / Math.PI).toFixed(2)}° (${off.toFixed(2)}° off — the 64 alone are up to 2.8° off, the 16 up to 11.25°)`);
    assert.ok(Math.abs(len - 10 * step) <= step * 0.4, `${deg}°: half a second at full speed = 10 steps (${(len / step).toFixed(2)})`);
  }
  // half a throw = half the speed (the three speeds dithered)
  const h = playThumb({ vec: t => (t < 2000 ? [0.5, 0] : [0, 0]), seconds: 2.5 });
  assert.ok(Math.abs(h.S.tx[0] - 180 * FP - 20 * step) <= step * 0.6, `a thumb at half its throw walks half as far (${((h.S.tx[0] - 180 * FP) / step).toFixed(2)} of 20 steps)`);
  const used = new Set(); for (let t = h.t0; t < h.t0 + 40; t++) used.add(h.mine[t] % 3);
  assert.ok(used.size >= 2, 'the speed steps are mixed to say a speed between them');
  // a reversal: east, then west at 1.0 s — the drawn trooper turns in that very frame
  const v = playThumb({ vec: t => (t < 1000 ? [1, 0] : t < 1600 ? [-1, 0] : [0, 0]), seconds: 2 });
  const k = v.frames.findIndex(f => f.now >= 1000);
  assert.ok(v.frames[k + 1].x < v.frames[k].x && v.frames[k].x >= v.frames[k - 1].x, 'it turns back the frame after the thumb does');
  // every byte a thumb makes is a move (0 … 191) or STOP; with a half: keep / stop
  const T = createThumb(); T.set(0.7, -0.7, 0, 1536);
  for (let i = 1; i < 200; i++) { const b = T.take(i * 50, 1536, i % 17 === 0 ? 3 : 0); assert.ok(i % 17 === 0 ? halfOf(b) === 3 && moveOf(b, 5) === 5 : b < MOVES, `byte ${b}`); }
  T.set(0, 0, 10000, 1536); T.take(10050, 1536); T.take(10100, 1536);
  assert.equal(T.take(10150, 1536), STOP_BYTE); assert.equal(halfOf(T.take(10200, 1536, 4)), 4); assert.equal(moveOf(T.take(10250, 1536, 4), 9), MOVES, 'a half with the thumb lifted = stop');
  assert.deepEqual([T.peek(), T.plain()], [STOP_BYTE, STOP_BYTE]);
  T.set(1, 0, 10300, 0); assert.deepEqual([T.peek(), T.plain()], [packMove(0, 3), packMove(0, 3)]); T.set(0, 0.2, 10300, 0); assert.equal(T.peek(), packMove(16, 1));
});

test('P7 — THE THUMB\'S INTEGRAL into the boxes: the drawn trooper never enters cover; a late frame (two ticks sampled at once) loses nothing; a long gap walked nothing; the view math makes no garbage', () => {
  // south-east into the crates (150 … 210 × 300 … 328) from above: it slides along them, never inside
  const r = playThumb({ vec: t => (t < 2500 ? [0.5, 0.86] : [0, 0]), seconds: 3, start: [160, 250] });
  for (const f of r.frames) assert.ok(!(f.x > (150 - 10.5) * FP && f.x < (210 + 10.5) * FP && f.y > (300 - 10.5) * FP && f.y < (328 + 10.5) * FP), `drawn inside the crates at ${f.x / FP}, ${f.y / FP}`);
  // a late frame: 100 ms between two frames → two ticks sampled in one pump: the second is paid from THE CARRY
  const T = createThumb(), spd = 1536;
  T.set(1, 0, 0, spd); let walked = 0;
  const q = b => { walked += b < MOVES ? Math.trunc((b % 3 === 2 ? spd : Math.floor(spd * (b % 3 + 1) / 3)) * MVX[(b / 3) | 0] / 1024) : 0; };
  q(T.take(50, spd)); q(T.take(150, spd, 0, 50)); q(T.take(150, spd)); q(T.take(200, spd));
  assert.ok(Math.abs(walked + T.ax - 4 * spd) <= spd * 0.12, `200 ms of pushing = 4 steps, said or carried (${((walked + T.ax) / spd).toFixed(2)})`);
  // a gap longer than FEEL.gapMs (a hidden tab) walked nothing; the carry is capped; at full speed it leaks
  const G = createThumb(); G.set(1, 0, 0, spd); G.feed(5000, spd); assert.equal(G.ax, 0);
  G.feed(5100, spd); G.feed(5200, spd); G.feed(5300, spd); G.take(5300, spd); assert.ok(Math.hypot(G.ax, G.ay) <= spd * FEEL.carry / 100 + 1);
  const Lk = createThumb(); Lk.set(1, 0, 0, spd); for (let i = 1; i <= 2000; i++) Lk.take(i * 50, spd); assert.ok(Math.abs(Lk.ax) < spd * 0.2, `40 minutes of running east: the carry stays small (${Math.round(Lk.ax)})`);
  // source: zero garbage in the thumb + the own trooper's frame code
  const f = code(`${LO}feel.js`), body = f.slice(f.indexOf('function pending'), f.indexOf('export function createEase'));
  const frameCode = body.replace(/export function createThumb\(\) \{\s*let at = -1, last = MOVES;\s*const T = \{/, '');
  assert.doesNotMatch(frameCode, /\bnew\b|\[\s*\]|=>|\{\s*\w+:|`|\.map\(|\.slice\(|\.push\(/, 'no object, no list, no closure, no string in a frame');
});
