// LIGHTS OUT P1 — THE LOCKSTEP + THE NET (js/games/lightsout/lockstep.js · replay.js · net.js — docs/lightsout.md "THE NET"), without a
// database: the PURE lockstep's three rules (STALL · IDLE · WAKE), the replay of a recorded log, and whole matches of the real net.js on
// an in-memory database with a latency (tests/fixtures/lightsout-fakedb.mjs — the same limits database.rules.json sets; the real rules:
// tests/integration/rules.test.mjs; the real database + sockets: tests/integration/lightsout-lab.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createLockstep, runAll, packChunk, slotTick, CHUNK_RE, PLAYING, IDLE, WAKING } from '../js/games/lightsout/lockstep.js';
import { replayTree, rosterOf, loadLog } from '../js/games/lightsout/replay.js';
import { createHist, clampDelay, MATCH_RE, takeSeat, hostMatch } from '../js/games/lightsout/net.js';
import { STOP_BYTE, packInput, hashOf } from '../js/games/lightsout/engine.js';
import { NET, HASH_EVERY, CEILING_TICKS, TICK_MS } from '../js/games/lightsout/tuning.js';
import { createRoom, createFakeDb } from './fixtures/lightsout-fakedb.mjs';
import { recordRun } from './fixtures/lightsout-logs.mjs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const jit = (base, j, seed) => { let x = seed; return () => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return base + (x % 1000) / 1000 * j; }; };
const STOPS = packChunk(STOP_BYTE, STOP_BYTE), EAST = packChunk(packInput(0), packInput(0));
const fill = (L, seat, from, to, s = STOPS) => { for (let k = from; k < to; k += 2) L.addChunk(seat, k, s); };
const hashesOf = R => R.nets.filter(n => n.L).map(n => n.L.hash());
const inStep = R => R.nets.every(n => n.stats.hashBad === 0 && !n.stats.desync);

// ---- the pure lockstep
test('THE LOG: a slot = 2 ticks keyed by its first tick; a chunk = 4 hex (+ the seat it wakes) — the rules\' own patterns', () => {
  assert.deepEqual([slotTick('0'), slotTick('2'), slotTick(34), slotTick('35998')], [0, 2, 34, 35998]);
  assert.deepEqual([slotTick('3'), slotTick('02'), slotTick('-2'), slotTick('2.0'), slotTick('36000'), slotTick('x'), slotTick(null)], [-1, -1, -1, -1, -1, -1, -1], 'odd, padded, negative, past THE CEILING');
  assert.equal(packChunk(240, 15), 'f00f'); assert.equal(packChunk(0, 255, 2), '00ff2'); assert.equal(packChunk(1, 2, 9), '0102');
  for (const s of ['f0f0', '00003', 'abcd0']) assert.ok(CHUNK_RE.test(s));
  for (const s of ['F0F0', 'f0f', 'f0f04', 'f0f0f0', '', 'zzzz']) assert.ok(!CHUNK_RE.test(s), s);
  const L = createLockstep({ seats: 2, seed: 1 });
  assert.ok(L.addChunk(0, '0', 'f0f0')); assert.ok(!L.addChunk(0, '0', '0000'), 'a slot is filled once'); assert.ok(!L.addChunk(2, '0', 'f0f0'), 'no such seat');
  assert.ok(!L.addChunk(0, '1', 'f0f0')); assert.ok(!L.addChunk(0, '2', 'F0F0')); assert.ok(!L.addChunk(0, '2', 61680));
  assert.deepEqual([L.has(0, 0), L.has(0, 2), L.has(1, 0), L.byteAt(0, 0), L.byteAt(0, 1), L.byteAt(1, 0)], [true, false, false, 240, 240, 255]);
  // (the rules carry the SAME patterns + numbers — pinned: a change here is a rules change)
  const rules = read('database.rules.json'), lo = rules.slice(rules.indexOf('"lo": {'), rules.indexOf('"hole": {'));
  assert.ok(lo.includes('matches(/^[0-9a-f]{4}[0-3]?$/)'), 'the chunk pattern'); assert.ok(lo.includes('/^([02468]|[1-9][0-9]{0,3}[02468])$/'), 'an even tick');
  assert.ok(lo.includes(`< now - ${NET.idleMs}`) && lo.includes(`.val() + ${NET.leadMs}) < now`), 'the idle marker: 3 s of silence (from the heartbeat, else from tick 0)');
  assert.ok(lo.includes(`.val() + ${NET.lifeMs}`), 'a tree takes writes for 40 minutes'); assert.ok(lo.includes(`newData.val() <= ${NET.maxSeats}`), 'four seats');
  assert.ok(lo.includes(`newData.val() >= ${NET.delayMin} && newData.val() <= ${NET.delayMax}`), 'the delay 2 … 8');
  assert.ok(lo.includes('$m.matches(/^[a-z0-9]{3,16}$/)') && MATCH_RE.source === '^[a-z0-9]{3,16}$', 'a match id');
  assert.ok(NET.lifeMs > CEILING_TICKS * TICK_MS + NET.leadMs, 'the tree outlives THE CEILING');
  assert.deepEqual([clampDelay(1), clampDelay(4), clampDelay(99), clampDelay('x'), clampDelay(undefined)], [2, 4, 8, 4, 4]);
});

test('THE STALL RULE: a tick runs ONLY when every playing seat\'s slot for it is in — a missing one is never guessed', () => {
  const L = createLockstep({ seats: 3, seed: 9 });
  fill(L, 0, 0, 100); fill(L, 1, 0, 50); fill(L, 2, 0, 100);
  runAll(L);
  assert.deepEqual([L.tick(), L.stall], [50, 1], 'the world stops at the first tick seat 1 has not sent, and names the seat');
  assert.equal(L.step(), 0); assert.equal(L.tick(), 50, 'asking again changes nothing');
  L.addChunk(1, 52, STOPS);
  assert.equal(L.step(), 0, 'a later slot is no help: slot 50 is the one missing');
  L.addChunk(1, 50, STOPS);
  runAll(L);
  assert.deepEqual([L.tick(), L.stall], [54, 1], 'the slot arrives → exactly the ticks that are complete run');
  assert.equal(L.hashes[5], createHashAt(9, 3, 50), 'the hash log: hashes[n] = the state after n × 10 ticks');
});
function createHashAt(seed, seats, tick) { const L = createLockstep({ seats, seed }); for (let s = 0; s < seats; s++) fill(L, s, 0, tick); runAll(L); return hashOf(L.S); }

test('THE IDLE RULE: an idle marker where a chunk would be = that seat is stopped from that tick — the same tick for whoever reads the log', () => {
  const A = createLockstep({ seats: 2, seed: 4 });
  fill(A, 0, 0, 200, EAST); fill(A, 1, 0, 60, EAST);
  assert.ok(A.addIdle(1, 60)); assert.ok(A.marked(1, 60)); assert.ok(!A.addIdle(1, 61));
  A.addChunk(1, 64, EAST); A.addChunk(1, 70, EAST);   // (chunks the idle phone wrote before it knew: never read)
  runAll(A);
  assert.deepEqual([A.tick(), A.mode[1], A.idleFrom[1], A.stall], [200, IDLE, 60, 0], 'the world runs on without seat 1, from tick 60');
  // the SAME world as "seat 1 sent STOP from tick 60"
  const B = createLockstep({ seats: 2, seed: 4 });
  fill(B, 0, 0, 200, EAST); fill(B, 1, 0, 60, EAST); fill(B, 1, 60, 200, STOPS);
  runAll(B);
  assert.equal(A.hash(), B.hash());
  // the marker is read in any order of arrival: before the chunks, after them — the same tick
  const C = createLockstep({ seats: 2, seed: 4 });
  C.addIdle(1, 60); fill(C, 1, 0, 60, EAST); fill(C, 0, 0, 200, EAST);
  assert.equal(runAll(C).hash(), A.hash());
  // (the rules never let both be at one slot; if they were, the CHUNK counts — one answer for everyone)
  const D = createLockstep({ seats: 2, seed: 4 });
  fill(D, 0, 0, 200, EAST); fill(D, 1, 0, 62, EAST); D.addIdle(1, 60);
  runAll(D);
  assert.deepEqual([D.tick(), D.mode[1], D.stall], [62, PLAYING, 1]);
});

test('THE WAKE RULE: an idle seat plays again only through the log — a playing seat\'s chunk names it; it is back WAKE ticks later', () => {
  const mk = () => { const L = createLockstep({ seats: 3, seed: 6 }); fill(L, 0, 0, 100, EAST); fill(L, 1, 0, 300, EAST); fill(L, 2, 0, 40, EAST); L.addIdle(2, 40); return L; };
  const W = NET.wakeTicks;
  assert.ok(W % 2 === 0 && W >= 20, 'a woken seat starts on a slot\'s first tick, with time to get there');
  // seat 0 acks seat 2 at tick 100 → seat 2 plays from tick 100 + W
  const WEST = packChunk(packInput(8), packInput(8));
  let L = mk();
  L.addChunk(0, 100, packChunk(STOP_BYTE, STOP_BYTE, 2)); fill(L, 0, 102, 300, EAST);
  runAll(L);
  assert.deepEqual([L.tick(), L.mode[2], L.wakeAt[2], L.stall, L.wakes], [100 + W, WAKING, 100 + W, 2, 1], 'woken: the world waits for its slot at 100 + WAKE — nothing is guessed');
  const x = L.S.tx[2];
  fill(L, 2, 100 + W, 300, WEST);
  for (let i = 0; i < 10; i++) L.step();
  assert.deepEqual([L.tick(), L.mode[2], L.stall, L.S.tst[2]], [110 + W, PLAYING, -1, 0], 'its chunk is there → it plays');
  assert.ok(L.S.tx[2] < x, 'the woken seat really moves again (west)');
  runAll(L); assert.equal(L.tick(), 300);
  // it never came: a NEW idle marker at 100 + W → idle again, the world runs on
  L = mk(); L.addChunk(0, 100, packChunk(STOP_BYTE, STOP_BYTE, 2)); fill(L, 0, 102, 300, EAST); L.addIdle(2, 100 + W);
  runAll(L);
  assert.deepEqual([L.tick(), L.mode[2], L.idleFrom[2]], [300, IDLE, 100 + W]);
  // an ack for a seat that is not idle changes nothing; a second ack while it wakes changes nothing; an idle seat's own ack is not read
  L = mk(); L.addChunk(0, 100, packChunk(STOP_BYTE, STOP_BYTE, 1)); L.addChunk(0, 102, packChunk(STOP_BYTE, STOP_BYTE, 2)); L.addChunk(1, 104, packChunk(STOP_BYTE, STOP_BYTE, 2)); fill(L, 0, 104, 300, EAST);
  L.addChunk(2, 44, packChunk(STOP_BYTE, STOP_BYTE, 2));
  runAll(L);
  assert.deepEqual([L.wakes, L.wakeAt[2], L.mode[1]], [1, 102 + W, PLAYING]);
});

// ---- the replay
test('THE REPLAY: a recorded log replayed = the live result — the same tick, wave, hash; every hash on the way; the tree as Firebase hands it', () => {
  for (const [seed, seats, skill] of [[7, 2, 2], [3, 1, 1], [11, 4, 1], [5, 3, [2, 1, 0]]]) {
    const R = recordRun({ seed, seats, skill }), v = replayTree(R.tree);
    assert.deepEqual([v.ok, v.over, v.tick, v.wave, v.hash, v.seats, v.same], [true, true, R.tick, R.wave, R.hash, seats, true], `seed ${seed}, ${seats} seats`);
    assert.deepEqual([v.hashes.bad, v.hashes.first, v.hashes.n], [0, -1, seats * Math.floor(R.tick / HASH_EVERY)]);
    // (Firebase hands a list of whole-number keys back as an ARRAY with holes — the same answer)
    const arr = JSON.parse(JSON.stringify(R.tree));
    arr.in = Object.keys(arr.in).map(s => { const a = []; for (const k of Object.keys(arr.in[s])) a[Number(k)] = arr.in[s][k]; return JSON.parse(JSON.stringify(a)); });
    assert.equal(replayTree(arr).hash, R.hash);
  }
  const R = recordRun({ seed: 7, seats: 2 });
  // one byte changed = another run (the replay follows the log, not the claim)
  const t = JSON.parse(JSON.stringify(R.tree)); t.in[0][40] = t.in[0][40] === 'f0f0' ? '0000' : 'f0f0';
  const v = replayTree(t);
  assert.ok(v.ok && (v.hash !== R.hash) && !v.same && v.hashes.bad > 0 && v.hashes.first > 40, `a changed input → the phones' ends + hashes no longer agree (first at tick ${v.hashes.first})`);
  // a log that stops early: scored as it stands, never "over"
  const cut = recordRun({ seed: 7, seats: 2, maxTicks: 400 }), vc = replayTree(cut.tree);
  assert.deepEqual([vc.ok, vc.over, vc.tick, vc.same], [true, false, 400, false]);
  // what is refused
  assert.deepEqual(rosterOf({ a: '0', b: '1' }), ['a', 'b']); assert.deepEqual(rosterOf({ a: '0', b: '2' }), [], 'a hole'); assert.deepEqual(rosterOf({ a: '0', b: '0' }), [], 'a seat twice'); assert.deepEqual(rosterOf({ a: 0 }), []); assert.deepEqual(rosterOf(null), []);
  assert.equal(replayTree({}).why, 'seats'); assert.equal(replayTree({ seat: { a: '0' }, meta: { seed: 1.5 }, t0: 1 }).why, 'seed'); assert.equal(replayTree({ seat: { a: '0' }, meta: { seed: 1 } }).why, 'no start');
  const junk = loadLog({ ...R.tree, in: { 0: { ...R.tree.in[0], 3: 'f0f0', 8: 'nope', x: 'f0f0' }, 1: R.tree.in[1] } });
  assert.equal(junk.bad, 3, 'an odd key, a bad string, a key that is no tick: dropped, never read');
});

// ---- the net on the in-memory database
test('THE NET: 4 phones on jittery lines stay in step for a minute — the same hash everywhere, the replay of the database\'s log agrees', async () => {
  const R = await createRoom({ players: [{ up: jit(25, 30, 1), down: jit(25, 30, 2) }, { up: jit(35, 40, 3), down: jit(35, 40, 4) }, { up: 20, down: 20 }, { up: jit(30, 20, 5), down: jit(30, 20, 6), skew: 12 }] });
  await R.run(60_000);
  const ticks = R.nets.map(n => n.stats.tick);
  assert.ok(Math.min(...ticks) > 1080, `live for a minute (ticks ${ticks.join(' ')})`);
  assert.ok(inStep(R) && R.nets.every(n => n.stats.hashOk > 300), 'every hash compared agrees — on all four');
  await R.run(2000);
  const v = replayTree(R.db.read('lo/testm'));
  assert.ok(v.ok && v.hashes.bad === 0 && v.hashes.n > 400, `the replay of the log agrees with every hash the phones wrote (${v.hashes.n})`);
  assert.ok(R.nets.every(n => n.stats.rtt.count() > 500 && n.stats.rtt.pct(0.5) >= 40 && n.stats.rtt.pct(0.5) <= 130), `the round trip is measured (p50 ${R.nets.map(n => n.stats.rtt.pct(0.5)).join(' ')} ms)`);
  assert.ok(R.nets.every(n => n.stats.refused === 0 && n.stats.idleMarks === 0), 'nothing refused, nobody marked idle');
});

test('THE NET — THE STALL RULE: a line that hangs holds EVERY phone\'s world (counted, never guessed); a phone never plays ahead of its own unacknowledged chunk', async () => {
  const hang = { up: t => (t > 12_000 && t < 12_900 ? 700 : 30), down: 30 };
  const R = await createRoom({ players: [{}, hang, {}] });
  // (every 16 ms: no phone's world is past the slots the DATABASE holds for every seat)
  let ahead = 0;
  for (let t = 0; t < 20_000; t += 16) {
    await R.run(16);
    const tree = R.db.tree.lo.testm, top = Math.min(...[0, 1, 2].map(s => { const c = tree.in && tree.in[s]; return c ? Object.keys(c).length * 2 : 0; }));
    for (const n of R.nets) if (n.L && n.L.S.tick > top) ahead++;
  }
  assert.equal(ahead, 0, 'no tick ever ran before every seat\'s input for it was in the database');
  assert.ok(R.nets.every(n => n.stats.stalls >= 1 && n.stats.longest >= 400 && n.stats.longest < 2500), `the hang is a STALL on all three (longest ${R.nets.map(n => Math.round(n.stats.longest)).join(' ')} ms)`);
  assert.ok(R.nets[0].stats.bySeat[1] >= 1 && R.nets[2].stats.bySeat[1] >= 1, 'the others waited on seat 1'); assert.ok(R.nets[1].stats.bySeat[1] >= 1, '… and seat 1 on its OWN line (its chunk was not acknowledged yet)');
  assert.ok(inStep(R) && R.nets.every(n => n.stats.idleMarks === 0) && !R.db.tree.lo.testm.idle, 'in step all the way; under 3 s is never idle');
  assert.ok(R.nets.every(n => n.stats.live), 'caught up again');
});

test('THE NET — THE INPUT DELAY: with a 120 ms way from phone to phone, delay 8 never waits and delay 2 always does — and both stay in step', async () => {
  const line = { up: 60, down: 60 };
  const slow = await createRoom({ players: [line, line], delay: 8 }); await slow.run(20_000);
  const fast = await createRoom({ players: [line, line], delay: 2 }); await fast.run(20_000);
  assert.deepEqual(slow.nets.map(n => [n.stats.delay, n.stats.stalls, n.stats.lates]), [[8, 0, 0], [8, 0, 0]], 'delay 8 (400 ms): a 120 ms round trip is never late');
  assert.ok(fast.nets.every(n => n.stats.delay === 2 && n.stats.stalls > 100 && n.stats.longest < 200), `delay 2 (100 ms): every chunk comes after its tick was due — the world stalls ${fast.nets[0].stats.stalls} times in 17 s`);
  assert.ok(inStep(slow) && inStep(fast));
  // (the input sampled at clock tick T is written for tick T + delay: the log runs `delay` ahead of the clock)
  const n = slow.nets[0], ahead = Object.keys(slow.db.tree.lo.testm.in[0]).length * 2 - n.stats.wall;
  assert.ok(ahead >= 6 && ahead <= 10, `the log is ${ahead} ticks ahead of the clock at delay 8`);
});

test('THE NET — THE IDLE RULE: a phone vanishes → after 3 s ONE marker (first writer wins) and everyone agrees on the same idle tick', async () => {
  const R = await createRoom({ players: [{ up: jit(30, 20, 1), down: 30 }, { up: 40, down: jit(30, 30, 2) }, {}, { up: 25, down: 25 }] });
  await R.run(9000); R.kill(2); await R.run(9000);
  const A = [0, 1, 3].map(i => R.nets[i]);
  const idle = A.map(n => n.L.idleFrom[2]);
  assert.ok(idle[0] > 100 && idle.every(t => t === idle[0]), `the same idle tick on every phone (${idle.join(' ')})`);
  assert.ok(A.every(n => n.L.mode[2] === IDLE && n.stats.live && n.stats.hashBad === 0), 'the world runs on, in step');
  const marks = R.db.read('lo/testm/idle');
  assert.deepEqual(Object.keys(marks), ['2']); assert.deepEqual(Object.keys(marks[2]), [String(idle[0])], 'ONE marker in the database, at that slot');
  assert.equal(R.db.read(`lo/testm/in/2/${idle[0]}`), null, '… where no chunk is');
  assert.equal(A.reduce((a, n) => a + n.stats.idleMarks, 0), 1, 'one phone\'s stamp landed; the others\' were refused');
  assert.ok(A.every(n => n.stats.stalls === 1 && n.stats.longest >= 3000 && n.stats.longest < 4500), `one stall of ~3 s each (${A.map(n => Math.round(n.stats.longest)).join(' ')} ms)`);
  const v = replayTree(R.db.read('lo/testm'));
  assert.deepEqual([v.ok, v.idle[2], v.hashes.bad], [true, idle[0], 0], 'THE SERVER\'s replay reads the same idle tick');
  // a phone that only hiccups for 2 s is never marked
  const H = await createRoom({ players: [{}, { up: t => (t > 8000 && t < 10_000 ? 2000 : 30), down: 30 }] });
  await H.run(16_000);
  assert.ok(!H.db.tree.lo.testm.idle && H.nets.every(n => n.L.mode[1] === PLAYING && n.stats.hashBad === 0), 'a 2 s hang: a stall, never idle');
});

test('THE NET — A REFRESH: the phone replays the log from tick 0, takes its seat back (woken through the log if it was marked idle) and plays on in step', async () => {
  // a quick refresh (1.5 s): no idle marker — the others wait, the returning phone fills its missed slots at once
  let R = await createRoom({ players: [{}, { skill: 1 }] });
  await R.run(8000); R.kill(1); await R.run(1500);
  R.join(1, { skill: 1 }); await R.run(9000);
  assert.ok(!R.db.tree.lo.testm.idle && R.nets.every(n => n.stats.live && n.L.mode[1] === PLAYING), 'a 1.5 s refresh: never idle, both live');
  assert.equal(R.nets[0].L.hash(), R.nets[1].L.hash()); assert.ok(inStep(R) && R.nets[1].stats.hashOk > 5);
  assert.ok(R.nets[1].stats.tick > 280 && R.nets[1].stats.refused === 0, 'the fresh phone replayed every tick since 0');
  // a slow refresh (8 s): marked idle meanwhile → asks, is woken, plays again
  R = await createRoom({ players: [{}, {}, { skill: 1 }] });
  await R.run(6000); R.kill(2); await R.run(8000);
  const idleAt = R.nets[0].L.idleFrom[2];
  assert.ok(idleAt > 60 && R.nets[0].L.mode[2] === IDLE);
  const back = R.join(2, { skill: 1 });
  await R.run(7000);
  assert.ok(R.nets.every(n => n.L.mode[2] === PLAYING && n.L.wakes === 1 && n.stats.live), 'woken through the log — on every phone');
  const wakeAt = R.nets[0].L.wakeAt[2];
  assert.ok(R.nets.every(n => n.L.wakeAt[2] === wakeAt) && wakeAt > idleAt, `the same wake tick everywhere (${wakeAt})`);
  assert.ok(back.L.byteAt(2, wakeAt) !== 255 && R.db.read(`lo/testm/in/2/${wakeAt}`), 'its first chunk back is exactly at the wake tick');
  await R.run(15_000);
  assert.ok(inStep(R) && back.stats.hashOk > 20, 'in step to the end'); assert.equal(new Set(hashesOf(R)).size, 1);
  const v = replayTree(R.db.read('lo/testm'));
  assert.deepEqual([v.ok, v.wakes, v.hashes.bad], [true, 1, 0], 'THE SERVER\'s replay follows the same idle + wake');
  // a LATE JOIN that has no seat watches: catches up, compares, writes nothing
  const before = R.db.stats.writes, w = R.join(3, { watch: true });
  await R.run(5000);
  assert.ok(w.stats.me === -1 && w.stats.live && w.stats.hashBad === 0 && w.stats.hashOk > 3 && w.stats.writes === 0, 'a spectator is live, in step, silent');
  assert.ok(R.db.stats.writes > before);
});

test('THE NET — A WHOLE RUN: every phone writes the same end; the replay of the tree = the live result', async () => {
  const R = await createRoom({ players: [{ skill: 1 }, { skill: 1 }, { skill: 0 }], seed: 77 });
  assert.ok(await R.runUntil(() => R.nets.every(n => n.stats.state === 'over'), 400_000), 'the run ends (everyone down)');
  await R.run(1000);
  const v = replayTree(R.db.read('lo/testm')), h = hashesOf(R);
  assert.equal(new Set(h).size, 1);
  assert.deepEqual([v.ok, v.over, v.same, v.hash, v.tick, v.hashes.bad, Object.keys(v.ends).length], [true, true, true, h[0], R.nets[0].L.S.tick, 0, 3]);
  assert.ok(R.events.filter(e => e.name === 'over').length === 3 && !R.events.some(e => e.name === 'desync'));
});

test('THE NET — THE DESYNC ALARM: one bent world → every phone raises it, with the tick and both hashes — never silent', async () => {
  const R = await createRoom({ players: [{}, { bendAt: 100 }, {}] });
  await R.run(9000);
  const ev = R.events.filter(e => e.name === 'desync');
  assert.equal(ev.length, 3, 'all three phones raised it (once each)');
  for (const e of ev) { assert.equal(e.data.tick, 110, 'the first hash after the bend'); assert.notEqual(e.data.mine, e.data.theirs); assert.ok(Number.isInteger(e.data.seat)); }
  assert.ok(R.nets.every(n => n.stats.desync && n.stats.hashBad > 0));
  assert.equal(R.nets[0].L.hash(), R.nets[2].L.hash(), 'the two unbent phones still agree with each other');
  const v = replayTree(R.db.read('lo/testm'));
  assert.ok(v.hashes.bad > 0 && v.hashes.first === 110, 'the replay names the first tick the logs disagree at');
});

test('THE SEATS: five phones at once → seats 0 … 3, each once, the fifth told the room is full; no seat after the start', async () => {
  const db = createFakeDb(), dbs = ['a', 'b', 'c', 'd', 'e'].map(u => db.client(u, { up: jit(10, 40, u.charCodeAt(0)), down: 20 }));
  const hp = hostMatch(dbs[0], 'room1', 'a', { seed: 5, delay: 9 }); await db.run(200); await hp;
  assert.equal(db.read('lo/room1/meta/d'), 8, 'the delay is clamped to 2 … 8');
  const ps = dbs.map((d, i) => takeSeat(d, 'room1', 'abcde'[i]));
  await db.run(5000);
  const got = await Promise.all(ps);
  assert.deepEqual([...got].sort(), [-1, 0, 1, 2, 3]);
  assert.deepEqual(rosterOf(db.read('lo/room1/seat')).length, 4); assert.equal(db.read('lo/room1/n'), 4);
  const again = takeSeat(dbs[got.indexOf(2)], 'room1', 'abcde'[got.indexOf(2)]); await db.run(500);
  assert.equal(await again, 2, 'asking again = the seat it has');
});

test('THE COUNTS: the histogram is fixed-size (5 ms buckets to 2 s) and merges', () => {
  const h = createHist();
  for (let i = 1; i <= 100; i++) h.add(i);
  assert.deepEqual([h.count(), h.pct(0.5), h.pct(0.95), h.pct(1)], [100, 55, 100, 105]);
  h.add(-5); h.add(99999); assert.equal(h.count(), 102); assert.equal(h.pct(1), 2005);
  const g = createHist(); g.add(10); g.merge(h); assert.equal(g.count(), 103);
  const k = createHist(); k.load(Array.from(h.raw())); assert.equal(k.pct(0.5), h.pct(0.5));
  assert.equal(createHist().pct(0.5), 0);
});
