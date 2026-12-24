// BOT BLITZ — THE RULES (js/games/botblitz/engine.js · army.js · course.js · tuning.js · bot.js — docs/botblitz.md "THE RULES"): the gate maths, + and − that count as
// they are shot, the locked × ÷, the pick by the centre, the army's shape + its steering, the guns, the rolling rocks, each enemy, the pods, the strays, the course
// (its tricky pairs, measured), the replay, and two GOLDEN RUNS (the state's hash every 600 ticks from ONE fixture). Every scene is stepped for real on a hand-built
// causeway (`scene`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, replay, applyGate, approach, isLit, gunOf, halfWidth, halfLength, halfOf, longOf, reachAt, isMega, reachOf, leftOf, rightOf, colsOf, isqrt, isOver, hashOf, resultOf, ST_OUT, ST_CEILING } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { rowAt, planAt, after, fireAt, gapAt, liveWins, rockN, roleOf, gapShare, megaFire, SLIDES, GAP_MIN, TEST_SEED, TOUR_SEED, STRESS_SEED, COMBAT_SEED, ONLY, TEST_ROWS, TOUR_ROWS } from '../js/games/botblitz/course.js';
import { autopilot, betterSide } from '../js/games/botblitz/bot.js';

const { TICK_HZ, FP, SPEED, START, COUNT_MAX, LANE_HALF, BOT_HALF, GATE_FIRST, GATE_EVERY, ADD, SUB, MUL, DIV, GUN, PISTOL, RIFLE, MINIGUN, MINI_TICKS, LIT, BLOB, SNATCHER, TRIPOD, ROGUES, ROCK, POD, STRAY, BY, SN, TR, ROCK_W, ROCK_V, ROCK_AT, ROCK_FREE, ROCK_LANES, ROCKETS, ARC, SHIELD, SPECIALS, MEGA, MG, LASER, LZ, WAVE = MG.wave } = K;
const GOLD = JSON.parse(readFileSync(new URL('./fixtures/botblitz-golden.json', import.meta.url), 'utf8'));
const read = f => readFileSync(new URL(`../js/games/botblitz/${f}`, import.meta.url), 'utf8');

/** a run on an EMPTY causeway (the course is switched off): `things` + `rows` as the scene wants them */
function scene({ count = 100, gun = 0, special = 0, things = [], rows = [] } = {}) {
  const run = createRun({ seed: STRESS_SEED, count, gun, special });
  run.next = 1e6; run.rows = rows.map((r, i) => ({ i, ...r }));
  run.things = things.map((T, i) => ({ id: i + 1, x: 0, w: 1000, d: 300, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, ...T, hp: T.n || 0, n0: T.k === ROCK ? T.n : 0 }));
  return run;
}
const gate = (op, n) => ({ op, n, gun: null }), gunGate = (g, alt = [ADD, 20]) => ({ op: GUN, n: g, gun: { g, alt } });
/** steps it `n` ticks (or until it is over) → every event */
const go = (run, n, at = null) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; if (at) at(run); step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t }))); } return all; };
const of = (ev, k) => ev.filter(e => e.k === k);

test('THE GATE MATHS: + − × ÷ — ÷ floors, − under 1 is OUT, ÷ to nothing is OUT, never over 9,999; a gun gate leaves the count; ±0 does nothing', () => {
  assert.equal(applyGate(10, ADD, 15), 25); assert.equal(applyGate(25, SUB, 5), 20); assert.equal(applyGate(25, ADD, 0), 25);
  assert.equal(applyGate(7, MUL, 3), 21); assert.equal(applyGate(7, DIV, 2), 3, '÷ floors'); assert.equal(applyGate(99, DIV, 10), 9);
  assert.equal(applyGate(5, SUB, 5), 0, 'exactly nothing = OUT'); assert.equal(applyGate(5, SUB, 900), 0, 'never below 0'); assert.equal(applyGate(6, SUB, 5), 1, 'one bot is still an army');
  assert.equal(applyGate(3, DIV, 4), 0); assert.equal(applyGate(42, GUN, 1), 42);
  assert.equal(applyGate(5000, MUL, 3), COUNT_MAX); assert.equal(applyGate(9990, ADD, 500), COUNT_MAX); assert.equal(COUNT_MAX, 9999);
  assert.ok(K.isGood(ADD) && K.isGood(MUL) && K.isGood(GUN) && !K.isGood(SUB) && !K.isGood(DIV));
});

/** a run stood at `x` until its first pair is taken → that gate's event */
const firstGate = (seed, x, count = START) => { const run = createRun({ seed, count }); let e = null; steer(run, x); while (!e) { const ev = []; step(run, ev); e = ev.find(q => q.k === 'gate'); } return { e, run }; };
test('THE GATE IS TAKEN BY THE CENTRE at its line: left of the middle = left, right = right, a tie goes LEFT; what was shot into it counts', () => {
  assert.equal(firstGate(TEST_SEED, -1).e.side, 0); assert.equal(firstGate(TEST_SEED, 0).e.side, 0, 'a tie goes left'); assert.equal(firstGate(TEST_SEED, 1).e.side, 1);
  const L = firstGate(TEST_SEED, 0), row = rowAt(TEST_SEED, 0); assert.ok(L.e.n > row.l[1] && L.e.n <= row.l[1] + 7, `${L.e.n}`);
  assert.equal(L.run.count, START + L.e.n); assert.equal(L.run.t, Math.ceil(GATE_FIRST / SPEED), 'at the tick the centre reaches the line');
});

test('+ AND − COUNT AS YOU SHOOT (−1 → 0 → +1), × ÷ and the guns are LOCKED; only the nearest pair, only while it is lit (2 s); the course\'s own row is never written', () => {
  assert.equal(LIT / SPEED / TICK_HZ, 2); const rows = () => [{ y: 24000, l: gate(SUB, 3), r: gate(MUL, 2) }, { y: 30000, l: gate(ADD, 5), r: gate(ADD, 5) }];
  const run = scene({ count: 30, gun: RIFLE, rows: rows() }); steer(run, -2200); const seen = []; let lit = 0;
  const ev = go(run, 199, r => { const g = r.rows[0].l, v = g.op === SUB ? -g.n : g.n; if (v !== seen.at(-1)) seen.push(v); if (!isLit(r, r.rows[0])) { lit = r.t; assert.equal(v, -3, 'not lit: nothing counts'); } });
  assert.deepEqual(seen.slice(0, 6), [-3, -2, -1, 0, 1, 2], 'one hit = one, through 0'); assert.ok(Math.abs(24000 - lit * SPEED - LIT) <= SPEED * 2);
  assert.deepEqual([run.rows[0].l.op, run.rows[0].r.op, run.rows[0].r.n], [ADD, MUL, 2], 'the locked side never moves'); assert.equal(run.rows[1].l.n, 5, 'the pair behind it waits');
  const fl = of(ev, 'flip'); assert.deepEqual(fl.map(e => [e.side, e.n]), [[0, 0], [0, 1]], 'to white, then to blue'); assert.equal(run.hits, seen.at(-1) + 3);
  const lock = scene({ count: 30, gun: RIFLE, rows: [{ y: 12000, l: gate(DIV, 2), r: gunGate(MINIGUN) }] }); steer(lock, -2200); go(lock, 98); assert.deepEqual([lock.rows[0].l.op, lock.rows[0].l.n, lock.hits], [DIV, 2, 0]);
  const a = JSON.stringify(rowAt(TOUR_SEED, 0)), t = createRun({ seed: TOUR_SEED }); go(t, 190); assert.equal(JSON.stringify(rowAt(TOUR_SEED, 0)), a); assert.ok(t.rows[0].r.n + t.rows[0].l.n > 3);
  // a hit is worth more LATER — by the beat, never by the army's size
  assert.equal(K.worthAt(0), 1); assert.equal(K.worthAt(21), 1); for (let i = 1, w = 1; i < 200; i++) { assert.ok(K.worthAt(i) >= w && Number.isInteger(K.worthAt(i))); w = K.worthAt(i); }
  const far = scene({ count: 30, gun: RIFLE, rows: [{ y: 12000, l: gate(ADD, 10), r: gate(ADD, 10) }] }); far.rows[0].i = 50; steer(far, -2200); go(far, 90); assert.equal(far.rows[0].l.n, 10 + far.hits * K.worthAt(50));
});

test('THE HITS OF ONE APPROACH: 1 bot + PISTOL ≈ 5 · 30 + RIFLE ≈ 20 · 300 + MINIGUN ≈ 60, about 40 of them faced — a wide army splits its fire', () => {
  const shoot = (count, gun, x) => { const run = scene({ count, gun, rows: [{ y: LIT + 600, l: gate(ADD, 100), r: gate(ADD, 100) }] }); if (gun === MINIGUN) run.mini = 9999; run.cx = x; steer(run, x); go(run, (LIT + 600) / SPEED - 1); return [run.rows[0].r.n - 100, run.rows[0].l.n - 100]; };
  const one = shoot(1, PISTOL, 2250), some = shoot(30, RIFLE, 2250), many = shoot(300, MINIGUN, reachOf(300));
  assert.ok(Math.abs(one[0] - 5) <= 1 && one[1] === 0, `${one}`); assert.ok(Math.abs(some[0] - 20) <= 3 && some[1] === 0, `${some}`); assert.ok(Math.abs(many[0] + many[1] - 60) <= 4 && many[0] >= 38 && many[0] <= 48, `${many}`);
  for (const [n, g] of [[1, PISTOL], [30, RIFLE], [300, RIFLE], [300, MINIGUN], [5000, RIFLE]]) { const q = approach(n, g), s = shoot(n, g, Math.min(2250, reachOf(n))); assert.ok(Math.abs(q.face - s[0]) <= 2 + q.face * 0.1, `${n} ${g}: ${q.face} against ${s[0]}`); }
});

test('START AS ONE + THE SAFE OPENING: one bot; whatever you do, the first four pairs give, nothing takes; ten or more come out of them', () => {
  assert.equal(START, 1); assert.equal(createRun({ seed: 'x' }).count, 1);
  const end = GATE_FIRST + 3 * GATE_EVERY;
  for (const seed of [TOUR_SEED, ...Array.from({ length: 60 }, (_, i) => `s${i}`)]) {
    for (const x of [-900, 0, 900]) { const run = createRun({ seed }); steer(run, x); while (run.y < end) { step(run); assert.ok(run.st === 0 && run.count >= run.peak, `${seed} ${x}`); } assert.ok(run.count >= 10 && run.count < 90, `${seed}: ${run.count}`); }
    for (let i = 0; i < 4; i++) { const r = rowAt(seed, i); assert.ok([r.l, r.r].every(g => g[0] === ADD || g[0] === MUL)); assert.ok(r.things.every(T => T.k === STRAY)); }
  }
});

test('THE SHAPE: a whole number of the count alone, never narrower as it grows; past 300 up to 3.9 units, then only longer; the rail squashes the side it touches', () => {
  assert.equal(halfWidth(0), 0); assert.equal(halfWidth(1), BOT_HALF); let w0 = 0, l0 = 0;
  for (let n = 1; n <= COUNT_MAX; n += n < 400 ? 1 : 37) { const w = halfWidth(n), l = halfLength(n); assert.ok(Number.isInteger(w) && Number.isInteger(l) && w >= w0 && l >= l0, `${n}`); w0 = w; l0 = l; }
  assert.ok(halfWidth(1000) - halfWidth(300) < halfWidth(300) - halfWidth(100), 'a slowing curve'); assert.ok(halfWidth(COUNT_MAX) <= 3900 && halfWidth(COUNT_MAX) > 3850); assert.equal(halfWidth(5000), halfWidth(9000)); assert.ok(halfLength(9000) > halfLength(5000), 'then longer');
  for (const n of [1, 30, 300, 9999]) for (const x of [0, reachOf(n), -reachOf(n)]) { const l = leftOf(n, x), r = rightOf(n, x); assert.ok(x - l >= -LANE_HALF && x + r <= LANE_HALF && l > 0 && r > 0, `${n} at ${x}`); if (!x) assert.ok(l === r && l === halfWidth(n)); }
  for (const [n, r] of [[0, 0], [1, 1], [3, 1], [4, 2], [99, 9], [100, 10], [10465000, 3234]]) assert.equal(isqrt(n), r);
});

test('THE STEERING: the centre can ALWAYS go 1.2 units each way, whatever the army; no jump over its top speed, and no real swipe is ever held back by it', () => {
  for (let n = 1; n <= COUNT_MAX; n += 13) assert.ok(reachOf(n) >= 1200, `${n}`);
  const run = createRun({ seed: TEST_SEED, count: 100 }); steer(run, 9e6); let was = 0, most = 0; for (let i = 0; i < 20; i++) { step(run); most = Math.max(most, run.cx - was); was = run.cx; } assert.equal(run.cx, reachOf(100)); assert.equal(most, K.CX_MAX);
  steer(run, -9e6); for (let i = 0; i < 20; i++) step(run); assert.equal(run.cx, -reachOf(100));
});

test('THE GUNS: the firing columns grow with the width (never over 12); each hits the nearest target ahead of it; nothing past the range', () => {
  assert.equal(colsOf(0), 0); assert.equal(colsOf(1), 1); let c = 0; for (const n of [1, 10, 50, 100, 300, 1000, 9999]) { assert.ok(colsOf(n) >= c); c = colsOf(n); } assert.equal(c, K.COLS);
  const hits = (count, gun) => { const run = scene({ count, gun, things: [{ k: BLOB, n: 900, y: 14000, w: 4200, d: 10 }] }); go(run, 60); return 900 - run.things[0].hp; };
  assert.ok(hits(300, PISTOL) * 1.6 < hits(300, RIFLE) && hits(300, RIFLE) * 1.6 < hits(300, MINIGUN)); assert.ok(hits(10, RIFLE) < hits(300, RIFLE)); assert.ok(hits(1, PISTOL) >= 2);
  const off = scene({ count: 1, things: [{ k: BLOB, n: 50, y: 12000, x: 3000, w: 500 }] }); go(off, 40); assert.equal(off.things[0].hp, 50, 'beside its fire: not hit');
  const far = scene({ count: 300, things: [{ k: BLOB, n: 50, y: 40000 }] }); go(far, 10); assert.equal(far.things[0].hp, 50, 'out of range');
  const both = scene({ count: 300, gun: RIFLE, things: [{ k: BLOB, n: 500, y: 9000, x: -2000, w: 900 }, { k: BLOB, n: 500, y: 12000, x: 0, w: 4200 }] }); go(both, 30); assert.ok(both.things.every(T => T.hp < 500), 'the near one covers only the columns behind it');
});

test('PISTOL → RIFLE is for good; the MINIGUN is TIMED: 10 s, then the RIFLE again; another one starts it anew, never longer; its gates come back', () => {
  const at = scene({ count: 20, rows: [{ y: 600, l: gunGate(RIFLE), r: gate(ADD, 1) }, { y: 1200, l: gunGate(RIFLE), r: gate(ADD, 1) }, { y: 1800, l: gunGate(MINIGUN), r: gate(ADD, 1) }, { y: 60000, l: gunGate(MINIGUN), r: gate(ADD, 1) }] });
  steer(at, -100); const ev = of(go(at, 6), 'gate'); assert.deepEqual([ev[0].op, at.gun, at.count, ev[0].miss], [GUN, RIFLE, 20, 0]); assert.deepEqual([at.rows[0].l.op, at.rows[0].l.n], [ADD, 20], 'who has it finds the other card there');
  go(at, 5); assert.ok(at.count >= 40 && at.count <= 42); go(at, 4); assert.deepEqual([gunOf(at), at.gun], [MINIGUN, RIFLE]); assert.ok(Math.abs(at.mini - MINI_TICKS) <= 1); assert.equal(at.rows[0].l.op, GUN, 'the minigun is offered again');
  go(at, 478); assert.ok(at.mini > 0 && at.mini < 130); go(at, 8); assert.ok(at.mini > MINI_TICKS - 8 && at.mini <= MINI_TICKS, 'refreshed, never stacked');
  const sp = go(at, MINI_TICKS + 1); assert.deepEqual(of(sp, 'spent').map(e => e.s), [0]); assert.deepEqual([at.mini, gunOf(at)], [0, RIFLE]); assert.equal(MINI_TICKS / TICK_HZ, 10);
});

test('THE ROLLING ROCKS: they roll at you, every shot takes chipAt(beat) off, at 0 they break; a rock charges ONCE: what is left × the share of it you cover; a graze is free', () => {
  assert.ok(Math.abs(ROCK_W * 2 - 1900) < 1 && ROCK_V * TICK_HZ === 2400 && ROCK_LANES.length === 4);
  const roll = scene({ count: 1, things: [{ k: ROCK, n: 9, y: ROCK_AT + 1200, x: 3375, w: ROCK_W, d: 900 }] }), y0 = roll.things[0].y; go(roll, 9); assert.equal(roll.things[0].y, y0); go(roll, 11); assert.ok(roll.things[0].y < y0, 'near enough: it rolls');
  assert.ok(ROCK_AT / (SPEED + ROCK_V) / TICK_HZ > 2.6);
  const shot = scene({ count: 100, gun: RIFLE, things: [{ k: ROCK, n: 6, y: 13000, x: 0, w: ROCK_W, d: 900 }] }), ev = go(shot, 90); assert.equal(of(ev, 'down')[0].kind, ROCK); assert.equal(shot.count, 100); assert.equal(shot.kills, 1);
  const hit = (n, x, count = 100) => { const run = scene({ count, things: [{ k: ROCK, n, y: 3400, x, w: ROCK_W, d: 900 }] }); run.fa = -1e9; const e = go(run, 60); return { lost: count - run.count, n: of(e, 'crash').length, run }; };
  assert.deepEqual([hit(40, 0).lost, hit(40, 0).n], [40, 1], 'covered whole: all of it, once');
  const half = hit(40, halfWidth(100)); assert.ok(Math.abs(half.lost - 20) <= 1, `half of it: ${half.lost}`); assert.equal(hit(40, halfWidth(100) + ROCK_W - ROCK_FREE + 20).lost, 0, 'under 0.3 units: free'); assert.ok(hit(40, halfWidth(100) + ROCK_W - ROCK_FREE - 60).lost > 0);
  const two = scene({ count: 300, things: [{ k: ROCK, n: 20, y: 3400, x: -1125, w: ROCK_W, d: 900 }, { k: ROCK, n: 20, y: 3400, x: 1125, w: ROCK_W, d: 900 }] }); two.fa = -1e9; go(two, 60); assert.equal(two.count, 260, 'several add up');
  const end = hit(900, 0, 30); assert.deepEqual([end.run.st, end.run.by], [ST_OUT, BY + ROCK]);
  const sh = scene({ count: 100, special: SHIELD, things: [{ k: ROCK, n: 60, y: 3400, w: ROCK_W, d: 900 }] }); sh.fa = -1e9; assert.equal(of(go(sh, 60), 'burst').length, 1); assert.equal(sh.count, 100);
});

test('A ROCK CAN REALLY BE SHOT (P2B): a shot takes several off, by the BEAT alone; faced from the start of the range an early one breaks, later the RIFLE leaves about a third and the MINIGUN, ROCKETS + the ARC break it', () => {
  for (let i = 1, w = K.chipAt(0); i < 200; i++) { assert.ok(K.chipAt(i) >= w && Number.isInteger(K.chipAt(i)) && w >= 5); w = K.chipAt(i); }
  const one = (count, beat) => { const run = scene({ count, things: [{ k: ROCK, n: 1e5, y: 9000, w: ROCK_W, d: 900 }] }); run.things[0].id = beat * 16; go(run, 1, r => { r.fa = 3600 - 1; }); return 1e5 - run.things[0].hp; };
  assert.deepEqual([one(1, 0), one(300, 0), one(9999, 0)], [K.chipAt(0), K.chipAt(0), K.chipAt(0)], 'never by the army\'s size'); assert.equal(one(40, 50), K.chipAt(50));
  const left = (i, gun, special) => { const e = [...Array(30)].map((_, s) => planAt(`q${s}`, i).e).sort((a, b) => a - b)[15], run = scene({ count: e, gun, special, things: [{ k: ROCK, n: 1e6, x: ROCK_LANES[2], y: ROCK_AT, w: ROCK_W, d: 900 }] }), T = run.things[0], n = rockN(e); run.cx = ROCK_LANES[2]; steer(run, ROCK_LANES[2]); T.id = i * 16; let hp = 0; while (T.st === 0) { hp = T.hp; step(run); } return Math.max(0, 1 - (1e6 - hp) / n); };
  for (const i of [6, 8, 11, 14]) assert.equal(left(i, RIFLE, 0), 0, `beat ${i}: broken`);
  const late = [26, 28, 33, 38, 44, 50, 55, 60, 66, 73, 80, 88, 95].map(i => left(i, RIFLE, 0)); assert.ok(late.every(v => v < 0.5), `${late}`); const mid = [...late].sort((a, b) => a - b)[6]; assert.ok(mid > 0.22 && mid < 0.42, `about a third: ${late}`);
  for (const i of [28, 44, 66, 95]) for (const [g, s] of [[MINIGUN, 0], [RIFLE, ROCKETS], [RIFLE, ARC]]) assert.ok(left(i, g, s) < 0.02, `beat ${i}, gun ${g}, special ${s}: ${left(i, g, s)}`);
});

test('A GOLD ROCK drops what it held where it broke: stray bots or a pod\'s special, picked up by touch', () => {
  const at = v => { const run = scene({ count: 60, gun: RIFLE, things: [{ k: ROCK, n: 5, y: 12000, x: 0, w: ROCK_W, d: 900, v }] }), ev = go(run, 130); return { run, ev }; };
  const bots = at(15); assert.equal(of(bots.ev, 'down')[0].gold, 1); assert.equal(of(bots.ev, 'stray')[0].n, 15); assert.equal(bots.run.count, 75);
  const sp = at(-ROCKETS); assert.equal(of(sp.ev, 'special')[0].s, ROCKETS); assert.equal(sp.run.sp, ROCKETS); assert.equal(sp.run.count, 60);
});

test('THE BLOB + THE ROGUES trade 1 : 1 — only the part that meets the army; the rogues run at you and shrink as they are shot', () => {
  const wall = scene({ count: 100, things: [{ k: BLOB, n: 60, y: 900, w: 4200, d: 750 }] }); go(wall, 90); assert.ok(wall.count >= 40 && wall.count < 78, `the part in front of it: ${wall.count}`);
  const side = scene({ count: 40, things: [{ k: BLOB, n: 300, x: 3400, y: 6000, w: 900, d: 750 }] }); steer(side, -2900); go(side, 120); assert.equal(side.count, 40, 'gone round');
  const all = scene({ count: 20, things: [{ k: BLOB, n: 900, y: 900, w: 4200, d: 750 }] }); go(all, 90); assert.deepEqual([all.st, all.by], [ST_OUT, BY + BLOB]);
  const ro = scene({ count: 60, gun: RIFLE, things: [{ k: ROGUES, n: 60, x: 1500, y: 20000, w: halfWidth(60), d: halfWidth(60) }] }), T = ro.things[0], w0 = T.w, x0 = T.x;
  go(ro, 40); assert.ok(20000 - T.y > 40 * 50, 'they run'); assert.ok(T.x < x0, 'towards you'); go(ro, 30); assert.ok(T.w < w0 && T.hp < 60, 'fewer = narrower'); go(ro, 200); assert.equal(ro.things.length, 0); assert.ok(ro.count < 60);
});

test('THE SNATCHER: it locks its spot first (≥ 0.7 s to step out), lifts only what stands in the beam, and shot down it gives EVERY stolen bot back', () => {
  const mk = () => scene({ count: 200, gun: RIFLE, things: [{ k: SNATCHER, n: 5000, x: 0, y: 8000, w: SN.w }] });
  const a = mk(), ea = go(a, 175), warn = of(ea, 'warn')[0], first = of(ea, 'lift')[0];
  assert.ok(first.t - warn.t >= 0.7 * TICK_HZ, `${first.t - warn.t} ticks of warning`); const T = a.things[0]; assert.equal(T.got, 200 - a.count); assert.ok(T.got > 10);
  T.hp = 1; const d = of(go(a, 6), 'down')[0]; assert.ok(d.n > 10); assert.equal(a.count, 200, 'every one of them');
  const b = scene({ count: 30, gun: PISTOL, things: [{ k: SNATCHER, n: 5000, x: 0, y: 8000, w: SN.w }] });
  go(b, 175, r => { const t = r.things[0]; steer(r, t && t.st >= 2 ? (t.ax > 0 ? -3300 : 3300) : 0); }); assert.equal(b.count, 30, 'stepped out: nobody is taken');
  const gone = mk(); const eg = go(gone, 900); assert.equal(of(eg, 'gone').length, 1, 'it leaves in the end');
});

test('THE TRIPOD: the ring is locked first (≥ 0.7 s), the stomp takes its share of what stands in it, and it bursts into bots', () => {
  const run = scene({ count: 100, things: [{ k: TRIPOD, n: 9000, x: 0, y: 9000, w: TR.w, v: 25 }] }), ev = go(run, 125), w = of(ev, 'warn')[0], s = of(ev, 'stomp')[0];
  assert.ok(s.t - w.t >= 0.7 * TICK_HZ); assert.ok(s.n > 10 && s.n <= 40, `${s.n} of 100`); assert.equal(run.count, 100 - s.n);
  run.things[0].hp = 1; run.things[0].x = run.cx; assert.equal(of(go(run, 12), 'down')[0].n, 25);
  const out = scene({ count: 20, things: [{ k: TRIPOD, n: 9000, x: 0, y: 9000, w: TR.w }] }); go(out, 125, r => steer(r, r.things[0] && r.things[0].st >= 2 ? (r.things[0].ax > 0 ? -3300 : 3300) : 0)); assert.equal(out.count, 20);
});

test('THE PODS: shot open, then touched = its special, one at a time, 8–10 s; THE STRAYS join by touch; MEGA BOT is the fourth special', () => {
  assert.deepEqual(SPECIALS.filter(Boolean).map(s => s.id), ['rockets', 'shield', 'arc', 'mega']); for (const s of SPECIALS.filter(Boolean)) { const t = s.ticks / TICK_HZ; assert.ok(t >= 8 && t <= 10, s.id); }
  const run = scene({ count: 60, gun: RIFLE, things: [{ k: POD, n: 6, y: 13000, w: 820, v: ROCKETS }] }), ev = go(run, 130), i = k => ev.findIndex(e => e.k === k);
  assert.ok(i('down') >= 0 && i('special') > i('down')); assert.equal(run.sp, ROCKETS);
  const swap = scene({ count: 60, special: ARC, things: [{ k: POD, n: 0, st: 1, y: 300, d: 0, w: 800, v: SHIELD }] }); go(swap, 3); assert.equal(swap.sp, SHIELD, 'the new one replaces it');
  const end = scene({ special: SHIELD }); const es = go(end, SPECIALS[SHIELD].ticks); assert.equal(es.at(-1).k, 'spent'); assert.equal(end.sp, 0);
  const st = scene({ count: 60, things: [{ k: STRAY, x: 3900, y: 3000, w: 480, v: 15 }] }); steer(st, 9000); go(st, 60); assert.equal(st.count, 75);
  const no = scene({ count: 60, things: [{ k: STRAY, x: 3900, y: 3000, w: 480, v: 15 }] }); steer(no, -9000); go(no, 60); assert.equal(no.count, 60);
});

test('EACH SPECIAL does its own thing: a volley of three with splash · the arc strikes a chain of four, off to the side too, never over 3 a second · the shield loses nobody', () => {
  const things = [{ k: BLOB, n: 900, y: 9000, x: -500, w: 600 }, { k: BLOB, n: 900, y: 10000, x: 900, w: 600 }, { k: BLOB, n: 900, y: 11500, x: 0, w: 600 }, { k: ROCK, n: 900, y: 12500, x: 4300, w: 200, d: 900 }], left = special => { const r = scene({ count: 60, special, things }); const ev = go(r, 64); return { ev, r, lost: r.things.map(T => 900 - T.hp) }; };
  const none = left(0).lost, rk = left(ROCKETS), ar = left(ARC);
  assert.equal(of(rk.ev, 'boom').length, 6, 'two volleys of three in a second'); assert.ok(rk.lost.slice(0, 3).every((v, i) => v > none[i])); assert.ok(ar.lost.every((v, i) => v > none[i]), `${ar.lost} against ${none}`);
  const z = of(ar.ev, 'zap'); assert.ok(z.length >= 2 && z.length <= 3); assert.equal(z[0].ids.length, 4); assert.ok(z.slice(1).every((e, i) => e.t - z[i].t >= TICK_HZ / 3), 'separate strikes');
  const wall = { k: BLOB, n: 80, y: 900, w: 4200, d: 750 }, sh = scene({ count: 100, special: SHIELD, things: [wall] }), es = go(sh, 90); assert.equal(sh.count, 100); assert.ok(of(es, 'burst').length > 0); assert.equal(sh.things.length, 0);
  const beam = scene({ count: 100, special: SHIELD, things: [{ k: SNATCHER, n: 9000, y: 8000, w: SN.w }, { k: TRIPOD, n: 9000, y: 9000, w: TR.w }] }); go(beam, 180); assert.equal(beam.count, 100, 'the beam + the stomp do nothing');
});

test('MEGA BOT, 8 s: the join in under a second, NARROW (1.1 units each way: he steers nearly the whole lane), the last second told, the burst, the width back over half a second — never a jump', () => {
  assert.equal(SPECIALS[MEGA].ticks / TICK_HZ, 8); assert.ok(MG.join < TICK_HZ && MG.warn === TICK_HZ && MG.half === 1100);
  for (const n of [1, 30, 300, 9999]) {
    const run = scene({ count: n, special: MEGA }), w = halfWidth(n), W = [w]; const ev = go(run, 560, r => W.push(halfOf(r))), t = k => of(ev, k).map(e => e.t);
    assert.deepEqual([t('mega').length, t('fading').length, t('unmega').length], [1, 1, 1]); assert.ok(t('mega')[0] <= 50); assert.ok(Math.abs(t('unmega')[0] - 480) <= 2 && t('unmega')[0] - t('fading')[0] <= 61, `${t('fading')} ${t('unmega')}`);
    assert.equal(W[60], MG.half); assert.equal(W[430], MG.half); assert.equal(W[540], w, 'the army again'); for (let i = 1; i < W.length; i++) assert.ok(Math.abs(W[i] - W[i - 1]) <= Math.abs(w - MG.half) / 20 + 2, `${n}: no jump at ${i}`);
    const back = W.findIndex((v, i) => i > 470 && v === w) - t('unmega')[0]; assert.ok(n === 1 || Math.abs(back - 30) <= 3, `${back} ticks`); assert.equal(run.sp, 0); assert.equal(run.count, n, 'the count lives on');
  }
  const run = scene({ count: 9999, special: MEGA }); go(run, 60); assert.ok(isMega(run) && reachAt(run) === LANE_HALF - MG.half); steer(run, 9e6); go(run, 20); assert.equal(run.cx, LANE_HALF - MG.half, 'his shoulder stops at the rail'); assert.ok(longOf(run) === MG.long);
});

test('HIS CANNON: everything into ONE target straight ahead, about the MINIGUN\'s full output, never split; the gates still change the number, by his centre', () => {
  const run = scene({ count: 300, gun: RIFLE, special: MEGA, rows: [{ y: 60 * SPEED + LIT, l: gate(SUB, 40), r: gate(SUB, 40) }] }); steer(run, 2000); go(run, 60); const h0 = run.hits; go(run, LIT / SPEED - 1);
  assert.equal(run.rows[0].l.n, 40, 'the other side: not one'); assert.equal(run.rows[0].l.op, SUB); assert.ok(Math.abs(run.hits - h0 - 60) <= 2, `${run.hits - h0} hits in an approach`); assert.equal(megaFire(0), 60); assert.deepEqual([run.rows[0].r.op, run.m], [ADD, 1]);
  const n = run.count, g = of(go(run, 3), 'gate')[0]; assert.equal(g.side, 1); assert.equal(run.count, n + g.n);
  const two = scene({ count: 300, special: MEGA, things: [{ k: BLOB, n: 900, y: 15000, x: 0, w: 1300 }, { k: ROCK, n: 900, y: 12000, x: 3375, w: ROCK_W, d: 900 }] }); go(two, 50); const hp = two.things.map(T => T.hp); go(two, 30); assert.ok(hp[0] - two.things[0].hp >= 14, 'the one in front'); assert.equal(two.things[1].hp, hp[1], 'nothing beside it');
});

test('HE CRUSHES crowds, rogues + rocks he touches at no cost; the beam + the stomp do nothing; other pods wait for the army', () => {
  const wall = scene({ count: 100, special: MEGA, things: [{ k: BLOB, n: 90, y: 8000, w: 4200, d: 750 }, { k: ROCK, n: 900, x: 0, y: 12000, w: ROCK_W, d: 900 }, { k: ROGUES, n: 80, x: 0, y: 26000, w: halfWidth(80), d: halfWidth(80) }] }); const ev = go(wall, 200);
  assert.equal(wall.count, 100); assert.deepEqual([...new Set(of(ev, 'crush').map(e => e.kind))].sort(), [BLOB, ROGUES, ROCK].sort()); assert.equal(of(ev, 'trade').length + of(ev, 'crash').length, 0);
  const st = scene({ count: 100, special: MEGA, things: [{ k: SNATCHER, n: 9000, y: 8000, w: SN.w }, { k: TRIPOD, n: 9000, y: 9000, w: TR.w }] }); go(st, 400); assert.equal(st.count, 100);
  const pod = scene({ count: 100, special: MEGA, things: [{ k: POD, n: 0, st: 1, y: 7000, d: 0, w: 800, v: SHIELD }] }); go(pod, 90); assert.equal(pod.sp, MEGA);
});

test('THE BURST clears what is close ahead — and waits: never inside a laser gate, never on top of a rock', () => {
  const at = things => { const run = scene({ count: 200, special: MEGA, things }), ev = go(run, 700, r => { r.fa = -1e9; }), u = of(ev, 'unmega')[0]; return { run, ev, u }; }, y = 480 * SPEED, rolled = f => ROCK_AT + SPEED * 480 - Math.round(SPEED * (ROCK_AT - f) / (SPEED + ROCK_V));
  const free = at([{ k: BLOB, n: 60, y: y + 5000, w: 1300, d: 750 }, { k: ROCK, n: 60, x: 3375, y: rolled(6000), w: ROCK_W, d: 900 }, { k: BLOB, n: 60, y: y + WAVE + 4000, x: -3000, w: 900, d: 750 }]);
  assert.ok(Math.abs(free.u.t - 480) <= 2); assert.equal(free.u.n, 2); assert.equal(of(free.ev, 'down').length, 2, 'the far one is left'); assert.ok(free.run.count > 170, 'free of charge');
  for (const T of [{ k: LASER, y: y + 1500, x: 0, w: 1500 }, { k: LASER, y: y - 300, x: 0, w: 1500 }, { k: ROCK, n: 60, x: 3375, y: rolled(400), w: ROCK_W, d: 900 }, { k: ROCK, n: 60, x: 3375, y: rolled(-900), w: ROCK_W, d: 900 }]) {
    const w = at([T]); assert.ok(w.u.t > 483 && w.u.t < 600, `it waits: ${w.u.t}`); assert.equal(w.run.sp, 0); assert.ok(w.run.count === 200, 'and nothing is lost for it');
  }
});

test('THE LASER GATES: what stands outside the gap pays 40 % of its share, once; one bot is always left; the shield keeps everybody; a perfect line-up is free while the gap is as wide as the army', () => {
  const at = (count, x, w, cx, special = 0, more = {}) => { const run = scene({ count, special, things: [{ k: LASER, y: 6000, x, w, ...more }] }); steer(run, cx); return { ev: go(run, 70), run }; };
  const all = at(300, 3000, 700, -9e6); assert.equal(all.run.count, 180, 'missed whole: 40 %'); assert.equal(of(all.ev, 'slice').length, 1);
  const W = halfWidth(300), fit = at(300, 0, W, 0); assert.equal(fit.run.count, 300); assert.equal(of(fit.ev, 'clean').length, 1);
  const late = at(300, 0, Math.floor(W * 0.7), 0); assert.ok(300 - late.run.count >= 27 && 300 - late.run.count <= 36, `about 12 %: ${300 - late.run.count}`);
  assert.equal(at(1, 3000, 700, -9e6).run.count, 1); assert.equal(at(2, 3000, 700, -9e6).run.count, 2); for (const n of [3, 5, 40]) assert.ok(at(n, 4000, 300, -9e6).run.count >= 1);
  assert.equal(at(300, 3000, 700, -9e6, SHIELD).run.count, 300); const him = at(300, 0, 1500, 0, MEGA); assert.equal(him.run.count, 300, 'he slips through'); assert.equal(at(300, 3000, 700, -9e6, MEGA).run.count, 180, 'and pays when he misses');
  const sl = scene({ count: 9, things: [{ k: LASER, y: 40000, x: 0, w: 1000, v: LZ.v, ax: 900 }] }), X = []; go(sl, 330, r => { if (r.things[0]) X.push(r.things[0].x); }); assert.ok(Math.max(...X) <= 900 && Math.min(...X) >= -900 && Math.max(...X) > 850 && Math.min(...X) < -850); for (let i = 1; i < X.length; i++) assert.ok(Math.abs(X[i] - X[i - 1]) <= LZ.v, 'one steady speed');
});

test('THE LASER GATES IN THE COURSE: the first alone at about 0:50, then every 25 – 30 s; 3 units clear of every pair, 3 s in sight, never with rocks; the gap always where the expected army can stand', () => {
  const sec = i => (GATE_FIRST + i * GATE_EVERY - 9900) / SPEED / TICK_HZ;
  for (let s = 0; s < 40; s++) {
    const L = []; for (let i = 0; i < 120; i++) for (const T of planAt(`q${s}`, i).things) if (T.k === LASER) L.push([i, T, planAt(`q${s}`, i)]);
    assert.ok(sec(L[0][0]) > 45 && sec(L[0][0]) < 55, `${sec(L[0][0])}`); assert.equal(L[0][2].l, null); assert.equal(L[0][2].things.length, 1);
    L.forEach(([i, T, b], k) => {
      if (k) { const d = sec(i) - sec(L[k - 1][0]); assert.ok(d >= 25 && d <= 30, `${d}`); } assert.ok(b.things.length === 1 && T.back >= 3000 && GATE_EVERY - T.back >= 3000);
      assert.ok(planAt(`q${s}`, i - 1).things.every(q => q.k !== ROCK) && planAt(`q${s}`, i + 1).things.every(q => q.k !== ROCK), 'no rocks near it');
      assert.ok(Math.abs(T.x) <= reachOf(b.e) && Math.abs(T.x) + T.w <= LANE_HALF && T.far <= reachOf(b.e), 'in reach'); assert.ok(Math.abs(T.w - Math.max(700, Math.floor(halfWidth(b.e) * gapShare(i) / 100))) <= 1); if (i < SLIDES) assert.equal(T.v, 0, 'still at first');
    });
    assert.deepEqual([gapShare(17), gapShare(100)], [100, 70]);
  }
  const run = createRun({ seed: 'q1', count: 5000 }); let in1 = 0, out = 0; go(run, 9000, r => { r.count = 5000; for (const T of r.things) if (T.k === LASER && !T.st) { if (!in1) in1 = r.t; out = r.t; } else if (T.k === LASER && in1 && !run.told) { run.told = 1; } if (in1 && r.t - out > 5) in1 = in1 < 0 ? in1 : (assert.ok(out - in1 >= 3 * TICK_HZ, `${out - in1} ticks in sight`), 0); });
});

test('MEGA BOT\'S PODS: none before a minute, two never within 30 s; the pair after one holds a bigger red he can turn, against a ÷', () => {
  for (let s = 0; s < 40; s++) {
    const L = []; for (let i = 0; i < 120; i++) for (const T of planAt(`q${s}`, i).things) if (T.k === POD && T.v === MEGA) L.push(i); assert.ok(L.length >= 4); assert.ok((GATE_FIRST + L[0] * GATE_EVERY - 9900) / SPEED / TICK_HZ >= 58);
    for (let k = 1; k < L.length; k++) assert.ok((L[k] - L[k - 1]) * GATE_EVERY / SPEED / TICK_HZ >= 30);
    for (const i of L) { const b = planAt(`q${s}`, i + 1), g = [b.l, b.r], red = g.find(q => q[0] === SUB); assert.ok(red && g.some(q => q[0] === DIV)); assert.ok(red[1] < megaFire(i + 1) && red[1] > fireAt(b.e, i + 1) * 0.8, `${red[1]} against ${megaFire(i + 1)}`); assert.ok(b.things.length === 0); }
    for (let i = 0; i < 120; i++) for (const T of planAt(`q${s}`, i).things) if (T.k === ROCK && T.v < 0) assert.ok(-T.v !== MEGA, 'never out of a rock');
  }
});

test('THE COURSE is a pure (seed, index) function: any order, the same beat; a pair a 2.5–3 s; frozen; every drawn beat well formed', () => {
  const a = [40, 3, 0, 17].map(i => JSON.stringify(rowAt('x', i))), b = [17, 0, 3, 40].map(i => { rowAt('other', i); return JSON.stringify(rowAt('x', i)); }).reverse();
  assert.deepEqual(a, b); assert.notDeepEqual([4, 5, 6, 7].map(i => rowAt('x', i)), [4, 5, 6, 7].map(i => rowAt('y', i))); assert.ok(Object.isFrozen(rowAt('x', 6).things));
  for (let i = 0; i < 300; i++) {
    const r = rowAt('z', i); assert.equal(r.y, GATE_FIRST + i * GATE_EVERY); assert.equal(!r.l, !r.r);
    for (const g of [r.l, r.r]) if (g) { assert.ok([ADD, SUB, MUL, DIV, GUN].includes(g[0]) && Number.isInteger(g[1]) && g[1] >= 1); if (g[0] === MUL || g[0] === DIV) assert.ok(g[1] >= 2); }
    for (const T of r.things) assert.ok(Object.values(T).every(Number.isInteger) && T.k >= BLOB && T.k <= LASER && Math.abs(T.x) <= LANE_HALF, `${i}`);
    assert.ok(r.things.filter(T => T.k === SNATCHER || T.k === TRIPOD).length <= 1, 'one that stays at a time');
  }
  const s = GATE_EVERY / SPEED / TICK_HZ; assert.ok(s >= 2.5 && s <= 3, `${s}`);
  assert.deepEqual(rowAt(STRESS_SEED, 7).l.slice(0, 2), [MUL, 2]);
  for (const [k, e] of [[BLOB, 'blob'], [SNATCHER, 'snatcher'], [TRIPOD, 'tripod'], [ROGUES, 'rogues'], [ROCK, 'rock'], [LASER, 'laser']]) { const seen = new Set(); for (let i = 0; i < 40; i++) for (const T of rowAt(ONLY + e, i).things) seen.add(T.k); assert.deepEqual([...seen], [k], e); }
  const all = new Set(); for (let i = 0; i < 6; i++) for (const T of rowAt(COMBAT_SEED, i).things) all.add(T.k); assert.deepEqual([...all].sort(), [BLOB, SNATCHER, TRIPOD, ROGUES, ROCK, POD, STRAY, LASER], 'the combat proof holds everything');
});

/** every drawn pair of `n` courses with what it is worth at the army it was written for */
function pairs(n, to = 100) {
  const L = [];
  for (let s = 0; s < n; s++) for (let i = 4; i < to; i++) {
    const b = planAt(`q${s}`, i); if (!b.l || b.l[0] === GUN || b.r[0] === GUN) continue;
    const g = [b.l, b.r], hard = 'GP'.includes(b.role), a = hard ? Math.max(4, Math.floor(b.e * b.aim / 100)) : b.e, lock = g.find(q => q[0] >= MUL), live = g.find(q => q[0] < MUL), f = fireAt(a, i);
    L.push({ s, i, b, hard, a, lock, live, g, f, res: g.map(q => after(a, q, f)), L: hard && applyGate(a, ...lock), V: hard && after(a, live, f), printed: hard && after(a, live, 0) });
  }
  return L;
}
test('THE TRICKY PAIRS: × or ÷ against + or −, 25 % apart early, 15 in the middle, 12 later, NEVER under 10; the locked side is the wrong answer more + more often; one easy pair in about five', () => {
  const P = pairs(120), z = i => (i < 22 ? 0 : i < 44 ? 1 : 2), med = L => L.sort((p, q) => p - q)[L.length >> 1]; assert.deepEqual([10, 30, 60].map(gapAt), [25, 15, 12]); assert.deepEqual([5, 20, 60].map(liveWins), [55, 70, 80]);
  for (const k of [0, 1, 2]) {
    const Z = P.filter(p => z(p.i) === k), H = Z.filter(p => p.hard), gap = med(H.map(p => 100 * Math.abs(p.L - p.V) / Math.min(p.L, p.V))), flips = H.filter(p => p.printed < p.L && p.V > p.L).length / H.length, easy = Z.filter(p => 'EeK'.includes(p.b.role)).length / Z.length;
    // (a pair the live side wins is a little further apart than one it loses: × 1.4)
    assert.ok(gap > [25, 15, 12][k] - 4 && gap < [25, 15, 12][k] * 1.4 + 4, `${k}: ${gap} % apart`); assert.ok(Math.abs(flips * 100 - [54, 73, 79][k]) < 6, `${k}: ${flips} flip`); assert.ok(easy > 0.1 && easy < 0.27, `${k}: ${easy} easy`);
  }
  for (const p of P.filter(q => q.hard)) { assert.ok(p.lock && p.live && (p.lock[0] === MUL) === (p.live[0] === ADD)); assert.ok(Math.abs(p.L - p.V) * 100 >= GAP_MIN * Math.min(p.L, p.V), `${p.s} ${p.i}: ${p.L} | ${p.V}`); }
  const three = P.filter(p => p.hard && p.lock[1] === 3).length / P.filter(p => p.hard).length; assert.ok(three > 0.1 && three < 0.35, `${three}`); assert.ok(P.filter(p => p.hard && p.lock[0] === MUL && p.lock[1] === 3).length / P.filter(p => p.hard && p.lock[0] === MUL).length < 0.15); assert.ok(P.every(p => !p.hard || p.lock[1] === 2 || p.lock[1] === 3));
  for (const p of P) for (const [op, n] of p.g) if (op < MUL && n >= 10) assert.equal(n % 5, 0, 'round numbers');
});

test('A FLIPPABLE RED (P2B): about one pair in six holds a small − an army of the expected size turns blue with time to spare when it commits — and leaves red when it comes late or splits its fire; the big ones stay red', () => {
  const E = [], all = []; for (let s = 0; s < 40; s++) for (let i = 4; i < 100; i++) { const b = planAt(`q${s}`, i); if (!b.l) continue; all.push(b); if (b.role === 'f' || (b.role === 'm' && [b.l, b.r].some(g => g[0] === SUB))) E.push({ i, b, n: Math.min(...[b.l, b.r].filter(g => g[0] === SUB).map(g => g[1])) }); }
  assert.ok(E.length / all.length > 0.12 && E.length / all.length < 0.22, `${E.length / all.length}`);
  const shoot = (i, n, count, late, x = 9e6) => { const run = scene({ count, gun: i < 5 ? PISTOL : RIFLE, rows: [{ y: LIT + 1200, l: gate(ADD, 1), r: gate(SUB, n) }] }); run.rows[0].i = i; run.cx = late ? -reachOf(count) : Math.min(x, reachOf(count)); let t = 0, f = 0; go(run, (LIT + 1200) / SPEED - 1, r => { t++; steer(r, t < 10 + late ? r.cx : Math.min(x, 9e6)); if (!f && r.rows[0].r.op === ADD) f = t; }); return f ? 1 - f / 129 : -1; };
  let ok = 0, spare = [], slow = 0, split = 0; for (const q of E) { const v = shoot(q.i, q.n, q.b.e, 0); if (v >= 0) { ok++; spare.push(v); } if (shoot(q.i, q.n, q.b.e, 60) >= 0) slow++; if (shoot(q.i, q.n, q.b.e, 0, 0) >= 0) split++; }
  spare.sort((a, b) => a - b); assert.ok(ok / E.length > 0.93, `${ok} of ${E.length} turn`); assert.ok(spare[spare.length >> 1] > 0.08 && spare[spare.length >> 1] < 0.35, `to spare: ${spare[spare.length >> 1]}`);
  assert.ok(slow / E.length < 0.1, `a second late: ${slow}`); assert.ok(split / E.length < 0.2, `in the middle: ${split}`);
  // a bigger red shrinks, it does not turn
  const big = pairs(40).filter(p => p.b.role === 'P' && p.b.aim >= 100 && p.i > 9); assert.ok(big.filter(p => p.live[1] < p.f).length / big.length < 0.1);
  // … and it is not always the answer: against the MINIGUN it stands next to firepower
  assert.ok(E.filter(q => q.b.role === 'm').length > 40);
});

test('… and: no − or ÷ before 0:25; of every three pairs one is written for 0.7 ×, one for 1 ×, one for 1.4 × the expected army; × is paid back; a deadly pair is easy + late, never with rocks', () => {
  const P = pairs(120); assert.ok(P.filter(p => p.g.some(g => g[0] === SUB || g[0] === DIV)).every(p => (GATE_FIRST + p.i * GATE_EVERY) / SPEED / TICK_HZ >= 25));
  for (let s = 0; s < 20; s++) { const L = []; for (let i = 4; i < 100; i++) if ('GPBEKlM'.includes(roleOf(`q${s}`, i))) L.push(i); for (let j = 0; j + 2 < L.length; j += 3) { const A = [0, 1, 2].map(q => planAt(`q${s}`, L[j + q]).aim).sort((a, b) => a - b); assert.ok(A[1] === 100 && A[0] >= 70 && A[2] <= 140, `${A}`); } }
  const up = P.filter(p => p.g.some(g => g[0] === MUL)).length, down = P.filter(p => p.b.role === 'P').length; assert.ok(down / up > 0.75 && down / up < 1.3, `${up} × against ${down}`);
  const dead = P.filter(p => Math.min(...p.res) < 1); assert.ok(dead.length > 20); for (const p of dead) { assert.ok(p.b.role === 'K' && p.i > 24 && Math.max(...p.res) >= 1); assert.ok(p.b.things.every(T => T.k !== ROCK)); }
  const late = P.filter(p => p.i >= 44), share = late.filter(p => Math.min(...p.res) < 1).length / late.length; assert.ok(share > 0.015 && share < 0.14, `${share}`);
});

test('THE ROCKS IN THE COURSE: alone first, then over an EASY pair only; ≤ 6 alive, ≤ 2 while a pair is lit, ≤ 1 abreast at first + never all 4; clear of every gate\'s numbers; one in five gold', () => {
  let alone = 0, over = 0, all = 0, gold = 0;
  for (let s = 0; s < 60; s++) { let first = 1; for (let i = 4; i < 100; i++) { const b = planAt(`q${s}`, i), R = b.things.filter(T => T.k === ROCK); if (!R.length) continue; all += R.length; gold += R.filter(T => T.v).length; if (first) assert.equal(b.l, null, 'alone first'); first = 0;
    if (b.l) { over++; assert.ok('eE'.includes(b.role) && R.length <= 2, `${b.role}`); } else alone++; const at = {}; for (const T of R) { at[T.back] = (at[T.back] || 0) + 1; assert.ok(ROCK_LANES.includes(T.x) && T.n >= 4 && (!T.v || T.n <= 50)); } assert.ok(R.length <= 6 && Math.max(...Object.values(at)) <= (i < 12 ? 1 : i < 30 ? 2 : 3)); } }
  assert.ok(alone > 60 && over > 60); assert.ok(gold / all > 0.14 && gold / all < 0.27, `${gold / all}`);
  for (const seed of [TOUR_SEED, 'c1', 'c2', 'c3', 'c4', 'c5']) { const run = createRun({ seed }); while (!isOver(run) && run.t < 12000) { steer(run, autopilot(run)); step(run); const R = run.things.filter(T => T.k === ROCK && T.st < 9), q = run.rows.find(r => r.l); assert.ok(run.things.length <= K.THINGS && R.length <= K.ROCKS); if (q && isLit(run, q)) assert.ok(R.filter(T => T.y < q.y).length <= 2); for (const T of R) for (const r of run.rows) if (r.l) assert.ok(Math.abs(T.y - r.y) >= 3000 - ROCK_V, `${seed}: ${T.y - r.y}`); } }
});

test('A POD + A GOLD ROCK can really be shot open: the careful bot opens more than half of the pods it meets, at any size', () => {
  const Z = [[0, 0], [0, 0]]; for (let k = 0; k < 40; k++) { const run = createRun({ seed: `d${k}` }), met = new Map(); while (!isOver(run) && run.t < 12000) { const ev = []; steer(run, autopilot(run)); step(run, ev); for (const T of run.things) if (T.k === POD && T.y - run.y < 9000 && !met.has(T.id)) met.set(T.id, run.count < 300 ? 0 : 1); for (const e of ev) if (e.k === 'down' && e.kind === POD && !e.gold) Z[met.get(e.id) ?? 0][0]++; } for (const z of met.values()) Z[z][1]++; }
  for (const [open, n] of Z) assert.ok(n > 25 && open / n > 0.5, `${open} of ${n}`);
});

const auto = (seed, opt = {}) => { const run = createRun({ seed }); while (!isOver(run)) { if (opt !== null) steer(run, autopilot(run, opt)); step(run); } return run; };
test('THE TOUR (~2 min): each new thing alone first, then the mixes; the careful bot gets far, who does nothing dies early — but never in the opening', () => {
  const solo = k => { for (let i = 0; i < TOUR_ROWS; i++) if (rowAt(TOUR_SEED, i).things.some(T => T.k === k)) return i; }, first = [ROCK, BLOB, SNATCHER, TRIPOD, ROGUES].map(solo);
  [ROCK, BLOB, SNATCHER, TRIPOD, ROGUES].forEach((k, j) => { const r = rowAt(TOUR_SEED, first[j]); assert.ok(r.l === null && r.things.every(T => T.k === k), `${k}: alone the first time`); }); assert.equal(new Set(first).size, 5);
  const guns = [], pods = new Set(); for (let i = 0; i < TOUR_ROWS; i++) { const r = rowAt(TOUR_SEED, i); for (const g of [r.l, r.r]) if (g && g[0] === GUN) guns.push(g[1]); for (const T of r.things) if (T.k === POD) pods.add(T.v); }
  assert.ok(guns[0] === RIFLE && guns.length > 2 && guns.slice(1).every(g => g === MINIGUN), 'the minigun is offered again'); assert.deepEqual([...pods].sort(), [ROCKETS, SHIELD, ARC, MEGA]);
  const len = (GATE_FIRST + (TOUR_ROWS - 1) * GATE_EVERY) / SPEED / TICK_HZ; assert.ok(len > 100 && len < 135, `${len} s`);
  const good = auto(TOUR_SEED).t / TICK_HZ, none = auto(TOUR_SEED, null).t / TICK_HZ; assert.ok(good > 90, `careful: ${good} s`); assert.ok(none > 17 && none < good, `nothing: ${none} s`);
});

test('THE MATH IS THE GAME: 95 % right goes much further than 75 %, that further than 55 % and than always the + side; nobody dies in the safe opening', () => {
  const med = opt => { const L = Array.from({ length: 41 }, (_, i) => auto(`r${i}`, opt).t / TICK_HZ).sort((p, q) => p - q); assert.ok(L[0] > (GATE_FIRST + 3 * GATE_EVERY) / SPEED / TICK_HZ); return L[20]; };
  const [a, b, c, plus, lock] = [{ rule: 0.95 }, { rule: 0.75 }, { rule: 0.55 }, { rule: 'live' }, { rule: 'lock' }].map(med), all = `${[a, b, c, plus, lock].map(Math.round)}`;
  assert.ok(a > 1.6 * b && b > 1.2 * c && b > 1.2 * plus && a > 1.6 * lock, all);
});

test('P1\'s COURSE, from one: + against × twice, the ÷ trap, and an end for whoever steers badly', () => {
  const run = auto(TEST_SEED), kinds = i => [rowAt(TEST_SEED, i).l, rowAt(TEST_SEED, i).r].map(g => g[0]);
  assert.deepEqual([kinds(1), kinds(2)], [[MUL, ADD], [MUL, ADD]]); assert.deepEqual(rowAt(TEST_SEED, 1).l, rowAt(TEST_SEED, 2).l, 'the same pair twice'); assert.ok(kinds(3).includes(DIV) && kinds(3).includes(ADD));
  assert.ok(run.peak > 4000 && run.gate >= TEST_ROWS); assert.ok(auto(TEST_SEED, { worst: true }).t < run.t);
});

test('THE GOLDEN RUNS: two fixtures (a seed + its steering log) — the state hash every 600 ticks + the end, number for number', () => {
  assert.deepEqual(GOLD.runs.map(r => r.seed), [TEST_SEED, TOUR_SEED]);
  for (const G of GOLD.runs) { const seen = [], run = replay({ seed: G.seed, log: G.log, until: G.result.ticks, at: r => { if (r.t % 600 === 0) seen.push(hashOf(r)); } }); assert.deepEqual(seen, G.every600, G.seed); assert.deepEqual(resultOf(run), G.result); assert.equal(G.result.v, K.RULES); assert.ok(seen.length >= 5 && G.log.length > 40); }
});

test('A LIVE RUN = ITS REPLAY (its own log), whatever the thumb does — in every enemy\'s course, with a gun + a special; a log holds one change a tick, whole numbers only', () => {
  for (const [seed, count, gun, special] of [['p2-a', 1, 0, 0], ['p2-b', 60, 1, ROCKETS], [TEST_SEED, 1, 0, 0], [TOUR_SEED, 40, 1, ARC], [`${ONLY}snatcher`, 90, 1, 0], [`${ONLY}tripod`, 90, 1, ARC], [`${ONLY}rogues`, 90, 2, SHIELD], [`${ONLY}blob`, 90, 1, 0], [`${ONLY}rock`, 90, 2, ROCKETS], [`${ONLY}laser`, 90, 1, MEGA], [COMBAT_SEED, 300, 1, MEGA]]) {
    const live = createRun({ seed, count, gun, special });
    let k = 7;
    while (!isOver(live) && live.t < 5000) { k = (k * 1103515245 + 12345) & 0x7fffffff; if (k % 5 === 0) steer(live, (k % 9001) - 4500 + 0.4); if (k % 3 === 0) steer(live, autopilot(live)); step(live); }
    const back = replay({ seed, count, gun, special, log: live.log, until: live.t });
    assert.equal(hashOf(back), hashOf(live), seed);
    live.log.forEach(([t, x], i) => assert.ok(Number.isInteger(t) && Number.isInteger(x) && (!i || t > live.log[i - 1][0])));
  }
  const over = replay({ seed: STRESS_SEED, until: 400 }); assert.equal(over.t, 400);
});

test('THE HASH holds everything a rule reads: the rules\' version, the live gates, the minigun\'s clock, every number of every thing', () => {
  const run = scene({ count: 90, gun: RIFLE, special: ARC, things: [{ k: ROCK, n: 30, y: 9000, w: ROCK_W, d: 900, v: 5 }, { k: SNATCHER, n: 90, y: 12000, w: SN.w }], rows: [{ y: 12000, l: gate(SUB, 9), r: gate(MUL, 2) }] }); go(run, 20);
  const was = hashOf(run), same = (what, f) => { const q = structuredClone(run); f(q); assert.notEqual(hashOf(q), was, what); }; assert.equal(hashOf(structuredClone(run)), was);
  for (const k of ['v', 't', 'y', 'x', 'cx', 'count', 'peak', 'gate', 'st', 'by', 'gun', 'mini', 'sp', 'spT', 'mk', 'rkT', 'arcT', 'fa', 'shots', 'hits', 'kills']) same(k, q => q[k]++);
  for (const k of ['id', 'k', 'y', 'x', 'w', 'd', 'v', 'dir', 'hp', 'n0', 'st', 'tm', 'ax', 'got', 'acc', 'turn']) same(`thing ${k}`, q => q.things[0][k]++);
  same('a gate\'s number', q => q.rows[0].l.n++); same('its sign', q => { q.rows[0].l.op = ADD; }); assert.equal(resultOf(run).v, K.RULES);
});

test('the engine is PURE: integers, no clock, no Math.random, nothing of the screen; the ceiling is 30 minutes; the enemies wait for their names', () => {
  for (const f of ['engine.js', 'army.js', 'course.js', 'tuning.js', 'bot.js']) {
    const src = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    assert.doesNotMatch(src, /Math\.random|Date\b|performance|requestAnimationFrame|document|window|Math\.(sin|cos|tan|atan|pow|exp|log|hypot)/, f);
  }
  for (const f of ['engine.js', 'army.js']) assert.doesNotMatch(read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/Math\.floor\(a \/ b\)/, ''), / \/ /, 'the only division floors');
  const run = createRun({ seed: TOUR_SEED }); while (!isOver(run)) { steer(run, autopilot(run)); step(run); if (run.t % 97 === 0) for (const T of run.things) assert.ok([T.x, T.y, T.hp, T.w, T.d, T.got, T.acc].every(Number.isInteger)); }
  assert.equal(K.CEILING, 108000); assert.equal(ST_CEILING, 2); assert.equal(FP, 1000);
  assert.deepEqual(K.ENEMIES.map(e => [e.id, e.name]), [['blob', ''], ['snatcher', ''], ['tripod', ''], ['rogues', '']]);
});
