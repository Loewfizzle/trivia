// LIGHTS OUT P1 — THE LOCKSTEP + THE NET (js/games/lightsout/lockstep.js · replay.js · net.js — docs/lightsout.md "THE NET"), without a
// database: the PURE lockstep's three rules (STALL · IDLE · WAKE), the replay of a recorded log, and whole matches of the real net.js on
// an in-memory database with a latency (tests/fixtures/lightsout-fakedb.mjs — the same limits database.rules.json sets; the real rules:
// tests/integration/rules.test.mjs; the real database + sockets: tests/integration/lightsout-lab.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createLockstep, runAll, packChunk, slotTick, CHUNK_RE, PLAYING, IDLE, WAKING } from '../js/games/lightsout/lockstep.js';
import { replayTree, rosterOf, loadLog } from '../js/games/lightsout/replay.js';
import { createHist, clampDelay, roomDelay, MATCH_RE, takeSeat, hostMatch } from '../js/games/lightsout/net.js';
import { STOP_BYTE, packInput, hashOf, labOf } from '../js/games/lightsout/engine.js';
const GOD = labOf(0, true);   // (a room that must outlive its test whatever the balance is: nothing hurts — the NET is what is tested)
import { NET, HASH_EVERY, CEILING_TICKS, TICK_MS } from '../js/games/lightsout/tuning.js';
import { createRoom, createFakeDb } from './fixtures/lightsout-fakedb.mjs';
import { recordRun } from './fixtures/lightsout-logs.mjs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const jit = (base, j, seed) => { let x = seed; return () => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return base + (x % 1000) / 1000 * j; }; };
const STOPS = packChunk(STOP_BYTE, STOP_BYTE), EAST = packChunk(packInput(0), packInput(0));
const fill = (L, seat, from, to, s = STOPS) => { for (let k = from; k < to; k += 2) L.addChunk(seat, k, s); };
const hashesOf = R => R.nets.filter(n => n.L).map(n => n.L.hash());
const inStep = R => R.nets.every(n => n.stats.hashBad === 0 && !n.stats.desync);
// (P2: the rules of the net hold with ROLLBACK on exactly as without — the tests marked BOTH run twice: plain lockstep, then the window)
const RB = NET.rollback, BOTH = [[0, 'plain lockstep'], [RB, `rollback ${RB}`]];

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
  // (THE LOCKDOWN PASS — A5: lo/ is SHUT in database.rules.json until the go-live; the lab's block = tests/fixtures/lo-lab-rules.json)
  const lo = read('tests/fixtures/lo-lab-rules.json');
  assert.ok(lo.includes('matches(/^[0-9a-f]{4}[0-3]?$/)'), 'the chunk pattern'); assert.ok(lo.includes('/^([02468]|[1-9][0-9]{0,3}[02468])$/'), 'an even tick');
  assert.ok(lo.includes(`< now - ${NET.idleMs}`) && lo.includes(`.val() + ${NET.leadMs}) < now`), 'the idle marker: 3 s of silence (from the heartbeat, else from tick 0)');
  assert.ok(lo.includes(`.val() + ${NET.lifeMs}`), 'a tree takes writes for 40 minutes'); assert.ok(lo.includes(`newData.val() <= ${NET.maxSeats}`), 'four seats');
  assert.ok(lo.includes(`newData.val() >= ${NET.roomDelayMin} && newData.val() <= ${NET.delayMax}`), 'the room\'s delay (meta.d) 2 … 8');
  assert.ok(lo.includes('$m.matches(/^[a-z0-9]{3,16}$/)') && MATCH_RE.source === '^[a-z0-9]{3,16}$', 'a match id');
  assert.ok(NET.lifeMs > CEILING_TICKS * TICK_MS + NET.leadMs, 'the tree outlives THE CEILING');
  // (P2: a phone's OWN delay is 1 … 8 — the tuning's when nothing is said; what the room's meta.d holds of it is 2 … 8, the rules unchanged)
  assert.deepEqual([clampDelay(0), clampDelay(1), clampDelay(4), clampDelay(99), clampDelay('x'), clampDelay(undefined)], [NET.delay, 1, 4, 8, NET.delay, NET.delay]);
  assert.deepEqual([roomDelay(1), roomDelay(2), roomDelay(5), roomDelay(99)], [2, 2, 5, 8]);
  assert.deepEqual([NET.delay, NET.delayMin, NET.roomDelayMin, NET.delayMax], [1, 1, 2, 8]);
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

test('THE IDLE RULE: an idle marker where a chunk would be = that seat is SET ASIDE from that tick (THE DROP-OUT RULE: away, protected) — the same tick for whoever reads the log', () => {
  const A = createLockstep({ seats: 2, seed: 4 });
  fill(A, 0, 0, 200, EAST); fill(A, 1, 0, 60, EAST);
  assert.ok(A.addIdle(1, 60)); assert.ok(A.marked(1, 60)); assert.ok(!A.addIdle(1, 61));
  A.addChunk(1, 64, EAST); A.addChunk(1, 70, EAST);   // (chunks the idle phone wrote before it knew: never read)
  runAll(A);
  assert.deepEqual([A.tick(), A.mode[1], A.idleFrom[1], A.stall], [200, IDLE, 60, 0], 'the world runs on without seat 1, from tick 60');
  // NOT the world of "seat 1 sent STOP from tick 60": an idle seat is AWAY (the engine protects it, counts it out) — it stands on the same spot
  const B = createLockstep({ seats: 2, seed: 4 });
  fill(B, 0, 0, 200, EAST); fill(B, 1, 0, 60, EAST); fill(B, 1, 60, 200, STOPS);
  runAll(B);
  assert.deepEqual([A.S.taw[1], B.S.taw[1], A.S.tx[1], A.S.ty[1]], [1, 0, B.S.tx[1], B.S.ty[1]]); assert.notEqual(A.hash(), B.hash());
  // … and ONLY the lockstep can say AWAY: a chunk that carries 255 is read as STOP (nobody can ask to be protected)
  const F = createLockstep({ seats: 2, seed: 4 });
  fill(F, 0, 0, 200, EAST); fill(F, 1, 0, 60, EAST); fill(F, 1, 60, 200, 'ffff');
  runAll(F);
  assert.deepEqual([F.byteAt(1, 100), F.S.taw[1], F.hash()], [STOP_BYTE, 0, B.hash()]);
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
  const t = JSON.parse(JSON.stringify(R.tree)); t.in[0][100] = t.in[0][100] === '0000' ? '7878' : '0000';   // (a step east / west in wave 1)
  const v = replayTree(t);
  assert.ok(v.ok && (v.hash !== R.hash) && !v.same && v.hashes.bad > 0 && v.hashes.first > 100, `a changed input → the phones' ends + hashes no longer agree (first at tick ${v.hashes.first})`);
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
  const two = { ...line, ownDelay: 2 };   // (P2: 2 is the rules' floor for meta.d — a phone that means 2 says so itself)
  const fast = await createRoom({ players: [two, two], delay: 2 }); await fast.run(20_000);
  assert.deepEqual(slow.nets.map(n => [n.stats.delay, n.stats.stalls, n.stats.lates]), [[8, 0, 0], [8, 0, 0]], 'delay 8 (400 ms): a 120 ms round trip is never late');
  assert.ok(fast.nets.every(n => n.stats.delay === 2 && n.stats.stalls > 100 && n.stats.longest < 200), `delay 2 (100 ms): every chunk comes after its tick was due — the world stalls ${fast.nets[0].stats.stalls} times in 17 s`);
  assert.ok(inStep(slow) && inStep(fast));
  // (the input sampled at clock tick T is written for tick T + delay: the log runs `delay` ahead of the clock)
  const n = slow.nets[0], ahead = Object.keys(slow.db.tree.lo.testm.in[0]).length * 2 - n.stats.wall;
  assert.ok(ahead >= 6 && ahead <= 10, `the log is ${ahead} ticks ahead of the clock at delay 8`);
});

for (const [rollback, how] of BOTH) test(`THE NET — THE DROP-OUT RULE (${how}): a phone vanishes → the room waits 8 s, then ONE marker (first writer wins): everyone agrees on the same idle tick, its trooper is set aside`, async () => {
  const R = await createRoom({ rollback, players: [{ up: jit(30, 20, 1), down: 30 }, { up: 40, down: jit(30, 30, 2) }, {}, { up: 25, down: 25 }] });
  await R.run(9000); R.kill(2); await R.run(NET.giveUpMs + 4000);
  const A = [0, 1, 3].map(i => R.nets[i]);
  const idle = A.map(n => n.L.idleFrom[2]);
  assert.ok(idle[0] > 100 && idle.every(t => t === idle[0]), `the same idle tick on every phone (${idle.join(' ')})`);
  assert.ok(A.every(n => n.L.mode[2] === IDLE && n.stats.live && n.stats.hashBad === 0), 'the world runs on, in step');
  const marks = R.db.read('lo/testm/idle');
  assert.deepEqual(Object.keys(marks), ['2']); assert.deepEqual(Object.keys(marks[2]), [String(idle[0])], 'ONE marker in the database, at that slot');
  assert.equal(R.db.read(`lo/testm/in/2/${idle[0]}`), null, '… where no chunk is');
  assert.equal(A.reduce((a, n) => a + n.stats.idleMarks, 0), 1, 'one phone\'s stamp landed; the others\' were refused');
  // (the picture: plain lockstep freezes the whole 8 s; with rollback it runs the window on first — a silent seat is the one wait it can not cover)
  const G = NET.giveUpMs;
  assert.ok(A.every(n => n.stats.stalls === 1 && n.stats.longest >= G - rollback * TICK_MS - 300 && n.stats.longest < G + 1500 - rollback * TICK_MS), `one freeze of ~${(G - rollback * TICK_MS) / 1000} s each (${A.map(n => Math.round(n.stats.longest)).join(' ')} ms)`);
  assert.ok(A.every(n => n.L.S.taw[2] === 1 && n.L.S.tst[2] === 0), 'THE DROP-OUT RULE: its trooper is away — standing, protected, not downed');
  assert.ok(A.every(n => n.L.P.tick >= n.L.S.tick && n.L.P.tick - n.L.S.tick <= rollback && n.L.P.tst[2] === n.L.S.tst[2]), 'the picture is the confirmed world again (the vanished trooper stands where the log stopped it)');
  const v = replayTree(R.db.read('lo/testm'));
  assert.deepEqual([v.ok, v.idle[2], v.hashes.bad], [true, idle[0], 0], 'THE SERVER\'s replay reads the same idle tick');
  // a phone that only hiccups for 5 s is never marked (the give-up time is 8 s — the rules' own floor is 3 s of silence)
  const H = await createRoom({ rollback, players: [{}, { up: t => (t > 8000 && t < 13_000 ? 5000 : 30), down: 30 }] });
  await H.run(22_000);
  assert.ok(!H.db.tree.lo.testm.idle && H.nets.every(n => n.L.mode[1] === PLAYING && n.stats.hashBad === 0), 'a 5 s hang: a stall, never idle');
});

for (const [rollback, how] of BOTH) test(`THE NET — A REFRESH (${how}): the phone replays the log from tick 0, takes its seat back (woken through the log if it was marked idle) and plays on in step`, async () => {
  // a quick refresh (1.5 s): no idle marker — the others wait, the returning phone fills its missed slots at once
  let R = await createRoom({ rollback, players: [{}, { skill: 1 }] });
  await R.run(8000); R.kill(1); await R.run(1500);
  R.join(1, { skill: 1 }); await R.run(9000);
  assert.ok(!R.db.tree.lo.testm.idle && R.nets.every(n => n.stats.live && n.L.mode[1] === PLAYING), 'a 1.5 s refresh: never idle, both live');
  assert.equal(R.nets[0].L.hash(), R.nets[1].L.hash()); assert.ok(inStep(R) && R.nets[1].stats.hashOk > 5);
  assert.ok(R.nets[1].stats.tick > 280 && R.nets[1].stats.refused === 0, 'the fresh phone replayed every tick since 0');
  // a slow refresh (12 s — past the 8 s give-up): marked idle meanwhile → asks, is woken, plays again
  R = await createRoom({ rollback, players: [{}, {}, { skill: 1 }], lab: GOD });
  await R.run(6000); R.kill(2); await R.run(NET.giveUpMs + 4000);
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
  assert.ok(w.L.P.tick >= w.L.S.tick && w.L.P.tick - w.L.S.tick <= rollback, 'a spectator\'s picture: the confirmed world, or the window ahead of it');
  assert.ok(R.db.stats.writes > before);
});

for (const [rollback, how] of BOTH) test(`THE NET — A WHOLE RUN (${how}): every phone writes the same end; the replay of the tree = the live result`, async () => {
  // (P4: the real run lasts a quarter of an hour — a minute in, every bot GIVES UP (walks into the aliens): the run comes to its own end)
  const players = [{ skill: 1, up: jit(40, 60, 7), down: 35 }, { skill: 1, up: 45, down: jit(30, 50, 8) }, { skill: 0 }];
  const R = await createRoom({ rollback, players, seed: 77 });
  await R.run(60_000); for (const p of players) p.skill = -1;
  assert.ok(R.nets.every(n => n.L.S.wave >= 2 && n.L.S.tgun[0] === 0 && n.L.S.tgun[1] === 1), 'a minute in: wave 2+, the starting guns picked through the log');
  assert.ok(await R.runUntil(() => R.nets.every(n => n.stats.state === 'over'), 400_000), 'the run ends (everyone down)');
  await R.run(1000);
  const v = replayTree(R.db.read('lo/testm')), h = hashesOf(R);
  assert.equal(new Set(h).size, 1);
  assert.deepEqual([v.ok, v.over, v.same, v.hash, v.tick, v.hashes.bad, Object.keys(v.ends).length], [true, true, true, h[0], R.nets[0].L.S.tick, 0, 3]);
  assert.ok(R.events.filter(e => e.name === 'over').length === 3 && !R.events.some(e => e.name === 'desync'));
  assert.ok(R.nets.every(n => hashOf(n.L.P) === h[0] && n.L.P.over === 1), 'the run is over: every phone\'s picture IS the end the log gives');
  if (rollback) assert.ok(R.nets.some(n => n.stats.rb.n > 0), `guesses were rolled back on the way (${R.nets.map(n => n.stats.rb.n).join(' ')})`);
});

for (const [rollback, how] of BOTH) test(`THE NET — THE DESYNC ALARM (${how}): one bent world → every phone raises it, with the tick and both hashes — never silent`, async () => {
  const R = await createRoom({ rollback, players: [{}, { bendAt: 100 }, {}] });
  await R.run(9000);
  const ev = R.events.filter(e => e.name === 'desync');
  assert.equal(ev.length, 3, 'all three phones raised it (once each)');
  for (const e of ev) { assert.equal(e.data.tick, 110, 'the first hash after the bend'); assert.notEqual(e.data.mine, e.data.theirs); assert.ok(Number.isInteger(e.data.seat)); }
  assert.ok(R.nets.every(n => n.stats.desync && n.stats.hashBad > 0));
  assert.equal(R.nets[0].L.hash(), R.nets[2].L.hash(), 'the two unbent phones still agree with each other');
  const v = replayTree(R.db.read('lo/testm'));
  assert.ok(v.hashes.bad > 0 && v.hashes.first === 110, 'the replay names the first tick the logs disagree at');
});

// ---- P2, NET FEEL: rollback on the net
test('ROLLBACK ON THE NET: a line that hangs 450 ms freezes every phone under plain lockstep — with rollback NOBODY freezes, and the own-ack gate still holds', async () => {
  const hang = { up: t => (t > 12_000 && t < 12_400 ? 450 : 30), down: 30 };
  const P = await createRoom({ players: [{}, hang, {}], rollback: 0 }), R = await createRoom({ players: [{}, hang, {}], rollback: RB });
  await P.run(20_000);
  // (every 16 ms: no phone's CONFIRMED world is past the slots the DATABASE holds for every seat — and its picture is never more than the window past it)
  let ahead = 0, past = 0;
  for (let t = 0; t < 20_000; t += 16) {
    await R.run(16);
    const tree = R.db.tree.lo.testm, top = Math.min(...[0, 1, 2].map(s => { const c = tree.in && tree.in[s]; return c ? Object.keys(c).length * 2 : 0; }));
    for (const n of R.nets) if (n.L) { if (n.L.S.tick > top) ahead++; if (n.L.P.tick - n.L.S.tick > RB || n.L.P.tick < n.L.S.tick) past++; }
  }
  assert.deepEqual([ahead, past], [0, 0], 'THE OWN-ACK GATE STAYS: no confirmed tick before the database held every seat\'s input; the picture stays inside the window');
  assert.ok(P.nets.every(n => n.stats.stalls >= 1 && n.stats.longest >= 250), `plain lockstep: the hang froze all three (longest ${P.nets.map(n => Math.round(n.stats.longest)).join(' ')} ms)`);
  assert.deepEqual(R.nets.map(n => n.stats.stalls), [0, 0, 0], 'rollback: no phone\'s picture ever fell a whole tick behind the clock');
  // … and the wait itself is still counted + classified on every phone
  assert.ok(R.nets[1].stats.waitOwn >= 1 && R.nets[1].stats.waitBySeat[1] >= 1 && R.nets[1].stats.waitRemote === 0, 'the hung phone: OWN ACK (its own write was slow)');
  assert.ok(R.nets[0].stats.waitRemote >= 1 && R.nets[2].stats.waitRemote >= 1 && R.nets[0].stats.waitBySeat[1] >= 1 && R.nets[0].stats.waitOwn === 0, 'the others: REMOTE, held by seat 1');
  assert.ok(R.nets.every(n => n.stats.waitLongest >= 250 && n.stats.waitLongest < 700 && n.stats.waitThrottled === 0), `the wait's length (${R.nets.map(n => Math.round(n.stats.waitLongest)).join(' ')} ms)`);
  assert.ok(inStep(R) && inStep(P) && R.nets.every(n => n.stats.live && !n.stats.frozen));
  await R.run(1500);
  const v = replayTree(R.db.read('lo/testm'));
  assert.ok(v.ok && v.hashes.bad === 0 && v.hashes.n > 80, `the replay of the log agrees with every hash the phones wrote (${v.hashes.n}) — a hash is the CONFIRMED world's`);
});

test('ROLLBACK ON THE NET — THE WINDOW: a 2 s hang is past it → the picture runs the window on, THEN freezes (the old stall rule), then is exact again', async () => {
  const R = await createRoom({ players: [{}, { up: t => (t > 10_000 && t < 10_200 ? 2000 : 30), down: 30 }], rollback: RB });
  let most = 0;
  for (let t = 0; t < 18_000; t += 16) { await R.run(16); for (const n of R.nets) if (n.L && n.L.P.tick - n.L.S.tick > most) most = n.L.P.tick - n.L.S.tick; }
  assert.equal(most, RB, 'the picture got exactly the window ahead, never further');
  const left = 2000 - RB * TICK_MS;   // (what the window does not cover; the delay's budget takes ~150 ms more off, the line's own way adds ~60)
  assert.ok(R.nets.every(n => n.stats.stalls === 1 && n.stats.longest >= left - 400 && n.stats.longest <= left + 200), `ONE freeze each, the hang less the window + the delay's budget (${R.nets.map(n => Math.round(n.stats.longest)).join(' ')} ms of ~2,000)`);
  assert.ok(R.nets.every(n => n.stats.waitLongest >= 1700), 'the wait itself was the whole hang');
  assert.ok(inStep(R) && !R.db.tree.lo.testm.idle && R.nets.every(n => n.stats.live), 'under 3 s: never idle; in step; live again');
  assert.equal(hashOf(R.nets[0].L.S), hashOf(R.nets[1].L.S));
});

test('THE WAIT CLASSES: OWN ACK · REMOTE · THROTTLED — a phone whose own timer slept SAMPLED late, and says so', async () => {
  const R = await createRoom({ players: [{}, {}, {}], rollback: RB });
  await R.run(8000);
  assert.ok(R.nets.every(n => n.stats.waitOwn + n.stats.waitRemote + n.stats.waitThrottled === 0 && n.stats.throttles === 0), 'a clean line at delay 4: no wait a tick long');
  R.nap(1, 400);                                   // (phone 1's timer sleeps 400 ms: a throttled worker, a hitching page)
  let told = 0;
  for (let t = 0; t < 3000; t += 16) {
    await R.run(16);
    // (what the lab does for its bots: the seat's own "late" note is handed to phone 0 — phone 2 is told nothing)
    for (; told < R.events.length; told++) { const e = R.events[told]; if (e.name === 'late') R.nets[0].noteLate(e.data.seat, e.data.from, e.data.to); }
  }
  const late = R.events.filter(e => e.name === 'late');
  assert.equal(late.length, 1); assert.equal(late[0].i, 1);
  assert.ok(late[0].data.seat === 1 && late[0].data.ms >= 380 && late[0].data.to - late[0].data.from >= 6, `phone 1 noticed its own timer: ${late[0].data.ms} ms late, ticks ${late[0].data.from} … ${late[0].data.to} sampled late`);
  assert.deepEqual([R.nets[1].stats.throttles, R.nets[1].stats.waitThrottled >= 1, R.nets[1].stats.waitOwn], [1, true, 0], 'on phone 1 the wait is THROTTLED, not OWN ACK (its line was fine)');
  assert.deepEqual([R.nets[0].stats.waitThrottled >= 1, R.nets[0].stats.waitRemote], [true, 0], 'phone 0 was told: THROTTLED');
  assert.deepEqual([R.nets[2].stats.waitThrottled, R.nets[2].stats.waitRemote >= 1], [0, true], 'phone 2 was not: REMOTE (all it can know)');
  assert.ok(R.nets.every(n => n.stats.stalls === 0), 'and with rollback none of the three froze (400 ms is inside the window)');
  assert.ok(inStep(R));
});

test('THE SPIKE SWITCH (?spike=N): seeded hangs of 150 … 600 ms in one phone\'s sends — the same every run; rollback covers what plain lockstep freezes on', async () => {
  const mk = rollback => createRoom({ players: [{ spike: 60, spikeSeed: 5 }, {}, {}], rollback, seed: 31 });
  const A = await mk(RB), B = await mk(RB), P = await mk(0);
  await A.run(40_000); await B.run(40_000); await P.run(40_000);
  const sp = A.nets[0].stats.spikes;
  assert.ok(sp >= 10 && A.nets[1].stats.spikes === 0, `${sp} hangs injected into phone 0's sends only`);
  assert.equal(B.nets[0].stats.spikes, sp); assert.equal(B.nets[0].L.hash(), A.nets[0].L.hash(), 'seeded: the same hangs, the same run');
  assert.ok(A.nets[0].stats.ack.pct(1) >= 150 && A.nets[0].stats.waitOwn >= sp / 2, 'a hang is a slow OWN ACK on that phone');
  assert.ok(A.nets[1].stats.waitRemote >= sp / 2 && A.nets[1].stats.waitBySeat[0] >= sp / 2, '… and REMOTE on the others, held by seat 0');
  const frozeP = P.nets.reduce((a, n) => a + n.stats.stalls, 0), frozeA = A.nets.reduce((a, n) => a + n.stats.stalls, 0);
  assert.ok(P.nets[0].stats.spikes >= 10 && frozeP >= P.nets[0].stats.spikes * 2, `plain lockstep: ${frozeP} freezes (3 phones) for ${P.nets[0].stats.spikes} hangs`);
  assert.ok(frozeA * 4 < frozeP, `rollback: ${frozeA} — only the hangs past the window`);
  assert.ok(A.nets.every(n => n.stats.longest < 250), `… each a short one (${A.nets.map(n => Math.round(n.stats.longest)).join(' ')} ms; a hang is at most 600 — inside the window)`);
  assert.ok(inStep(A) && inStep(P) && A.nets[0].stats.refused === 0);
  await A.run(1500);
  assert.equal(replayTree(A.db.read('lo/testm')).hashes.bad, 0);
});

test('A LOWER DELAY (the lab\'s ?delay=1): a phone\'s own delay under the room\'s — the log does not care; rollback guesses a tick or two and is exact', async () => {
  const line = { up: 40, down: 40, ownDelay: 1 };
  const R = await createRoom({ players: [line, line, line], delay: 2, rollback: RB, seed: 9 });
  await R.run(30_000);
  assert.equal(R.db.read('lo/testm/meta/d'), 2, 'the room\'s value is what the rules take (2 … 8)');
  assert.ok(R.nets.every(n => n.stats.delay === 1), 'every phone samples at its own delay 1');
  // (nothing said: the room's delay when its host set one above the floor — else the tuning's own)
  const D = await createRoom({ players: [{}, {}], delay: 2, rollback: RB }), E = await createRoom({ players: [{}, {}], delay: 5, rollback: RB });
  await D.run(4000); await E.run(4000);
  assert.deepEqual([D.nets.map(n => n.stats.delay), E.nets.map(n => n.stats.delay), E.db.read('lo/testm/meta/d')], [[NET.delay, NET.delay], [5, 5], 5]);
  const ahead = Object.keys(R.db.tree.lo.testm.in[0]).length * 2 - R.nets[0].stats.wall;
  assert.ok(ahead >= 0 && ahead <= 3, `the log is ${ahead} tick(s) ahead of the clock at delay 1`);
  assert.ok(R.nets.every(n => n.stats.stalls === 0 && !n.stats.frozen), 'an 80 ms line at delay 1: the confirmed world is always late — the picture never is');
  assert.ok(R.nets.every(n => n.stats.rb.n > 20 && n.stats.rb.deepest <= 4), `guesses, shallow (rollbacks ${R.nets.map(n => n.stats.rb.n).join(' ')}, the deepest ${Math.max(...R.nets.map(n => n.stats.rb.deepest))} ticks)`);
  assert.ok(R.nets.every(n => n.stats.tick < n.stats.ptick && n.stats.ptick === n.stats.wall + 1), 'confirmed behind, picture at the clock');
  assert.ok(inStep(R) && R.nets.every(n => n.stats.hashOk > 100));
  const P = await createRoom({ players: [line, line, line], delay: 2, rollback: 0, seed: 9 });
  await P.run(30_000);
  assert.ok(P.nets.every(n => n.stats.stalls >= 1 && n.stats.stallMs > 20_000), 'the same line without rollback: the picture (= the confirmed world) is behind the clock nearly all the time');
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

// ---- P6 — SOLO NEVER WAITS ON THE NETWORK (docs/lightsout.md "SOLO RUNS ON THE PHONE")
for (const [rollback, how] of BOTH) test(`SOLO NEVER WAITS ON THE NETWORK (${how}): the line CUT for most of the run → 0 freezes, 0 waits, the world on the clock every frame; the log lands when the line is back and THE REPLAY = LIVE`, async () => {
  // (the line is cut from 8 s to 150 s: everything sent meanwhile arrives when it is back — what a dead socket's queue does)
  const CUT0 = 8000, CUT1 = 150_000, player = { skill: 1, up: t => (t > CUT0 && t < CUT1 ? CUT1 - t + 30 : 30), down: 30 };
  const R = await createRoom({ rollback, players: [player], seed: 4242 }), n = R.nets[0];
  let behind = 0, frames = 0;
  const watch = async ms => { for (let t = 0; t < ms; t += 16) { await R.run(16); if (n.L && n.L.S.tick > 0 && !n.L.S.over) { frames++; if (n.L.S.tick <= n.stats.wall || n.L.P.tick <= n.stats.wall) behind++; } } };
  await watch(30_000);
  assert.ok(n.stats.solo, 'one seat = SOLO');
  player.skill = -1;                                  // (the bot gives up: the run comes to its own end — INSIDE the cut)
  for (let t = 0; t < 110_000 && n.stats.state !== 'over'; t += 16) await watch(16);
  assert.equal(n.stats.state, 'over', 'the run ended'); assert.ok(R.db.now() - 1_700_000_000_000 < CUT1, 'while the line was still cut');
  assert.ok(frames > 1500 && behind === 0, `the confirmed world AND the picture were on the clock in every one of ${frames} frames (behind: ${behind})`);
  assert.deepEqual([n.stats.stalls, n.stats.lates, n.stats.waitOwn, n.stats.waitRemote, n.stats.waitThrottled, n.stats.waitShort, n.stats.hangs, Math.round(n.stats.longest)], [0, 0, 0, 0, 0, 0, 0, 0], '0 freezes · 0 waits of any class');
  const live = { tick: n.L.S.tick, hash: n.L.hash(), wave: n.L.S.wave };
  // the database holds only what left before the cut — the rest is on its way
  const before = Object.keys(R.db.read('lo/testm/in/0') || {}).length * 2;
  assert.ok(before < live.tick - 200 && n.stats.pending > 100 && R.db.read('lo/testm/e') === null, `the log is BEHIND the run (${before} of ${live.tick} ticks in the database, ${n.stats.pending} entries waiting)`);
  let done = false; n.settled().then(() => { done = true; });
  await R.run(CUT1 - (R.db.now() - 1_700_000_000_000) + 3000);
  assert.ok(done && n.stats.pending === 0, 'the line is back: the whole log landed (settled)');
  const v = replayTree(R.db.read('lo/testm'));
  assert.deepEqual([v.ok, v.over, v.same, v.tick, v.hash, v.wave, v.hashes.bad], [true, true, true, live.tick, live.hash, live.wave, 0], 'THE REPLAY of the database\'s log = the live run (its end + every hash it wrote)');
  assert.ok(v.hashes.n > 50 && n.stats.refused === 0, 'the hashes rode along; nothing was refused');
});

test('SOLO — THE LOG LEAVES BEHIND THE RUN: one write a second (was twelve); a REFRESH resumes from the log with no hole; a room of two still waits for its own acks', async () => {
  const R = await createRoom({ rollback: RB, players: [{ skill: 1 }], seed: 99, lab: GOD }), n = R.nets[0];
  await R.run(20_000);
  const w = R.db.stats.writes;
  await R.run(20_000);
  assert.ok(R.db.stats.writes - w >= 18 && R.db.stats.writes - w <= 23, `~1 write a second (${R.db.stats.writes - w} in 20 s)`);
  assert.ok(n.stats.pending <= 14 && n.stats.ack.count() > 30, 'at most a second of the log waits; every write\'s answer is timed');
  // a refresh: the fresh phone reads the log back, plays on from the first slot the database does not hold
  R.kill(0); await R.run(2500);
  const m = R.join(0, { skill: 1 });
  await R.run(6000);
  assert.ok(m.stats.solo && m.stats.live && m.stats.stalls === 0, 'the refreshed phone is solo, live, never frozen');
  const keys = Object.keys(R.db.read('lo/testm/in/0')).map(Number).sort((a, b) => a - b);
  assert.ok(keys.every((k, i) => k === i * 2), 'no hole in the log');
  // the run to its end, then the replay
  const R2 = await createRoom({ rollback: RB, players: [{ skill: -1 }], seed: 7 }), s2 = R2.nets[0];
  assert.ok(await R2.runUntil(() => s2.stats.state === 'over', 200_000));
  let landed = false; s2.settled().then(() => { landed = true; });
  await R2.run(3000);
  assert.ok(landed && s2.stats.pending === 0, 'the end rode behind the last of the log: settled');
  const v = replayTree(R2.db.read('lo/testm'));
  assert.deepEqual([v.ok, v.over, v.same, v.tick, v.hash], [true, true, true, s2.L.S.tick, s2.L.hash()], 'a plain solo run: the replay = live');
  // a room of two keeps THE OWN-ACK GATE for its confirmed world
  const slow = t => (t > 6000 ? 300 : 30);
  const D = await createRoom({ rollback: RB, players: [{ up: slow, down: slow }, { up: slow, down: slow }] });
  await D.run(14_000);
  assert.ok(D.nets.every(x => !x.stats.solo && x.stats.pending === 0 && x.L.S.tick <= x.stats.wall && x.stats.waitOwn + x.stats.waitRemote > 20), 'two seats: not solo — the confirmed world waits for the database as before');
  const src = read('js/games/lightsout/net.js'), lab = read('js/games/lightsout/lab.js');
  assert.match(src, /solo = stats\.solo = roster\.length === 1 && me === 0/); assert.match(lab, /net\.settled\(\)/, 'the lab waits for the log before it asks for the replay');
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
