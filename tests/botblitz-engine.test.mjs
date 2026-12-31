// BOT BLITZ — THE RULES (js/games/botblitz/engine.js · army.js · course.js · tuning.js · bot.js — docs/botblitz.md "THE RULES"): the gate maths, + and − that count as
// they are shot, the locked × ÷, the pick by the centre, the army's shape + its steering, the guns, the rolling rocks, each enemy, the pods, the strays, the course
// (its tricky pairs, measured), the replay, and two GOLDEN RUNS (the state's hash every 600 ticks from ONE fixture). Every scene is stepped for real on a hand-built
// causeway (`scene`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, replay, applyGate, approach, isLit, gunOf, halfWidth, halfLength, halfOf, longOf, reachAt, isMega, reachOf, leftOf, rightOf, colsOf, isqrt, isOver, hashOf, resultOf, scoreOf, speedAt, ST_OUT, ST_CEILING } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { REAL, realFor, rowAt, planAt, after, fireAt, gapAt, liveWins, rockN, threat, gapShare, megaFire, megaBeats, lineOf, speedOf, lenOf, firstOf, BOSS_K, MID_K, flooded, rankOf, sectorOf, isRide, zoneOf, checkOf, drawAhead, startOf, BUDGET, DEAL, DEAL_MID, DEAL_LATE, DEAL_LAST, STORM, SLIDES, GAP_MIN, TEST_SEED, TOUR_SEED, STRESS_SEED, COMBAT_SEED, ONLY, TEST_ROWS, TOUR_ROWS } from '../js/games/botblitz/course.js';
import { autopilot, betterSide, isDanger } from '../js/games/botblitz/bot.js';

const { TICK_HZ, FP, SPEED, START, COUNT_MAX, LANE_HALF, BOT_HALF, GATE_FIRST, GATE_EVERY, ADD, SUB, MUL, DIV, GUN, PISTOL, RIFLE, MINIGUN, MINI_TICKS, LIT, BLOB, UFO, BRUTE, ROGUES, ROCK, POD, STRAY, BY, UF, BR, ROCK_W, ROCK_V, ROCK_AT, ROCK_FREE, ROCK_LANES, ROCKETS, ARC, SHIELD, SPECIALS, MEGA, MG, LASER, LZ, STEEL, STEEL_PCT, ROCK_PCT, RAIN, WAVE = MG.wave } = K;
const GOLD = JSON.parse(readFileSync(new URL('./fixtures/botblitz-golden.json', import.meta.url), 'utf8'));
const read = f => readFileSync(new URL(`../js/games/botblitz/${f}`, import.meta.url), 'utf8');

/** a run on an EMPTY causeway (the course is switched off): `things` + `rows` as the scene wants them */
function scene({ count = 100, gun = 0, special = 0, things = [], rows = [] } = {}) {
  const run = createRun({ seed: STRESS_SEED, count, gun, special });
  run.next = 1e6; run.rows = rows.map((r, i) => ({ i, ...r }));
  run.things = things.map((T, i) => ({ id: i + 1, x: 0, w: 1000, d: 300, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 0, dr: 0, sw: 0, ...T, hp: T.n || 0, m: T.n || 0, n0: T.k === ROCK ? T.n : 0 }));
  return run;
}
const gate = (op, n) => ({ op, n, gun: null }), gunGate = (g, alt = [ADD, 20]) => ({ op: GUN, n: g, gun: { g, alt } });
/** steps it `n` ticks (or until it is over) → every event */
const go = (run, n, at = null) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; if (at) at(run); step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t }))); } return all; };
const of = (ev, k) => ev.filter(e => e.k === k);

test('THE GATE MATHS: + − × ÷ — ÷ floors but always leaves the leader (P3C), − under 1 = 0 (a direct hit on him), never over 1,999 (P4B); a gun gate leaves the count; ±0 does nothing', () => {
  assert.equal(applyGate(10, ADD, 15), 25); assert.equal(applyGate(25, SUB, 5), 20); assert.equal(applyGate(25, ADD, 0), 25);
  assert.equal(applyGate(7, MUL, 3), 21); assert.equal(applyGate(7, DIV, 2), 3, '÷ floors'); assert.equal(applyGate(99, DIV, 10), 9);
  assert.equal(applyGate(5, SUB, 5), 0, 'nobody left: the engine makes a direct hit of it'); assert.equal(applyGate(5, SUB, 900), 0, 'never below 0'); assert.equal(applyGate(6, SUB, 5), 1, 'one bot is still an army');
  assert.equal(applyGate(3, DIV, 4), 1, 'a ÷ never takes the leader'); assert.equal(applyGate(1, DIV, 9), 1); assert.equal(applyGate(0, DIV, 2), 0); assert.equal(applyGate(42, GUN, 1), 42);
  assert.equal(applyGate(1000, MUL, 3), COUNT_MAX); assert.equal(applyGate(1990, ADD, 500), COUNT_MAX); assert.equal(COUNT_MAX, 1999);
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

test('THE HITS OF ONE APPROACH: 1 bot + PISTOL ≈ 5 · 30 + RIFLE ≈ 20 · 300 + MINIGUN ≈ 60, all of them faced (P4B: no army is so wide any more that it has to split its fire)', () => {
  const shoot = (count, gun, x) => { const run = scene({ count, gun, rows: [{ y: LIT + 600, l: gate(ADD, 100), r: gate(ADD, 100) }] }); if (gun === MINIGUN) run.mini = 9999; run.cx = x; steer(run, x); go(run, (LIT + 600) / SPEED - 1); return [run.rows[0].r.n - 100, run.rows[0].l.n - 100]; };
  const one = shoot(1, PISTOL, 2250), some = shoot(30, RIFLE, 2250), many = shoot(300, MINIGUN, reachOf(300));
  assert.ok(Math.abs(one[0] - 5) <= 1 && one[1] === 0, `${one}`); assert.ok(Math.abs(some[0] - 20) <= 3 && some[1] === 0, `${some}`); assert.ok(Math.abs(many[0] + many[1] - 60) <= 4 && many[0] >= 38, `${many}`);
  for (const [n, g] of [[1, PISTOL], [30, RIFLE], [300, RIFLE], [300, MINIGUN], [1999, RIFLE]]) { const q = approach(n, g), s = shoot(n, g, Math.min(2250, reachOf(n))); assert.ok(Math.abs(q.face - s[0]) <= 2 + q.face * 0.1, `${n} ${g}: ${q.face} against ${s[0]}`); }
});

test('START AS ONE + THE SAFE OPENING: one bot; whatever you do, the first four pairs give, nothing takes; ten or more come out of them', () => {
  assert.equal(START, 1); assert.equal(createRun({ seed: 'x' }).count, 1);
  const end = GATE_FIRST + 3 * GATE_EVERY;
  for (const seed of [TOUR_SEED, ...Array.from({ length: 60 }, (_, i) => `s${i}`)]) {
    for (const x of [-900, 0, 900]) { const run = createRun({ seed }); steer(run, x); while (run.y < end) { step(run); assert.ok(run.st === 0 && run.count >= run.peak, `${seed} ${x}`); } assert.ok(run.count >= 10 && run.count < 90, `${seed}: ${run.count}`); }
    for (let i = 0; i < 4; i++) { const r = rowAt(seed, i); assert.ok([r.l, r.r].every(g => g[0] === ADD || g[0] === MUL)); assert.ok(r.things.every(T => T.k === STRAY)); }
  }
});

test('THE SHAPE: a whole number of the count alone, never narrower as it grows; from 150 on always the same (P4B: THE COLUMN — the rest stands behind it, never hit); the rail squashes the side it touches', () => {
  assert.equal(halfWidth(0), 0); assert.equal(halfWidth(1), BOT_HALF); let w0 = 0, l0 = 0;
  for (let n = 1; n <= COUNT_MAX; n += n < 400 ? 1 : 37) { const w = halfWidth(n), l = halfLength(n); assert.ok(Number.isInteger(w) && Number.isInteger(l) && w >= w0 && l >= l0, `${n}`); w0 = w; l0 = l; }
  assert.ok(halfWidth(100) - halfWidth(60) < halfWidth(60) - halfWidth(20), 'a slowing curve'); assert.ok(halfWidth(149) < halfWidth(150)); for (const n of [151, 300, 500, COUNT_MAX]) assert.deepEqual([halfWidth(n), halfLength(n), reachOf(n)], [halfWidth(150), halfLength(150), reachOf(150)], `${n}`); assert.deepEqual([halfWidth(150), halfLength(150)], [2548, 3439]);
  for (const n of [1, 30, 300, COUNT_MAX]) for (const x of [0, reachOf(n), -reachOf(n)]) { const l = leftOf(n, x), r = rightOf(n, x); assert.ok(x - l >= -LANE_HALF && x + r <= LANE_HALF && l > 0 && r > 0, `${n} at ${x}`); if (!x) assert.ok(l === r && l === halfWidth(n)); }
  for (const [n, r] of [[0, 0], [1, 1], [3, 1], [4, 2], [99, 9], [100, 10], [10465000, 3234]]) assert.equal(isqrt(n), r);
});

test('THE STEERING: the centre can ALWAYS go 1.2 units each way, whatever the army; no jump over its top speed, and no real swipe is ever held back by it', () => {
  for (let n = 1; n <= COUNT_MAX; n += 13) assert.ok(reachOf(n) >= 1200, `${n}`);
  const run = createRun({ seed: TEST_SEED, count: 100 }); steer(run, 9e6); let was = 0, most = 0; for (let i = 0; i < 20; i++) { step(run); most = Math.max(most, run.cx - was); was = run.cx; } assert.equal(run.cx, reachOf(100)); assert.equal(most, K.CX_MAX);
  steer(run, -9e6); for (let i = 0; i < 20; i++) step(run); assert.equal(run.cx, -reachOf(100));
});

test('THE GUNS: the firing columns grow with the width (never over 12); each hits the nearest target ahead of it; nothing past the range', () => {
  assert.equal(colsOf(0), 0); assert.equal(colsOf(1), 1); let c = 0; for (const n of [1, 10, 50, 100, 300, 1000, 1999]) { assert.ok(colsOf(n) >= c); c = colsOf(n); } assert.equal(c, K.COLS);
  const hits = (count, gun) => { const run = scene({ count, gun, things: [{ k: BLOB, n: 900, y: 14000, w: 4200, d: 10, got: 1 }] }); go(run, 60); return 900 - run.things[0].hp; };
  assert.ok(hits(300, PISTOL) * 1.6 < hits(300, RIFLE) && hits(300, RIFLE) * 1.6 < hits(300, MINIGUN)); assert.ok(hits(10, RIFLE) < hits(300, RIFLE)); assert.ok(hits(1, PISTOL) >= 2);
  const off = scene({ count: 1, things: [{ k: BLOB, n: 50, y: 12000, x: 3000, w: 500, got: 1 }] }); go(off, 40); assert.equal(off.things[0].hp, 50, 'beside its fire: not hit');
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

test('THE NUMBERED ROCKS: they roll at you, every shot takes chipAt(beat) off, at 0 they break; a rock charges ONCE: (what is left + up to 30 % of the army, by the part of its number that is left) × the share of it you cover; a graze is free', () => {
  assert.ok(Math.abs(ROCK_W * 2 - 1900) < 1 && ROCK_V * TICK_HZ === 2400 && ROCK_LANES.length === 4 && ROCK_PCT === 30);
  const roll = scene({ count: 1, things: [{ k: ROCK, n: 9, y: ROCK_AT + 1200, x: 3375, w: ROCK_W, d: 900 }] }), y0 = roll.things[0].y; go(roll, 9); assert.equal(roll.things[0].y, y0); go(roll, 11); assert.ok(roll.things[0].y < y0, 'near enough: it rolls');
  assert.ok(ROCK_AT / (SPEED + ROCK_V) / TICK_HZ > 2.6);
  const shot = scene({ count: 100, gun: RIFLE, things: [{ k: ROCK, n: 6, y: 13000, x: 0, w: ROCK_W, d: 900 }] }), ev = go(shot, 90); assert.equal(of(ev, 'down')[0].kind, ROCK); assert.equal(shot.count, 100); assert.equal(shot.kills, 1);
  const hit = (n, x, count = 100, left = n) => { const run = scene({ count, things: [{ k: ROCK, n, y: 3400, x, w: ROCK_W, d: 900 }] }); run.fa = -1e9; run.things[0].hp = left; const e = go(run, 60); return { lost: count - run.count, n: of(e, 'crash').length, run }; };
  assert.deepEqual([hit(40, 0).lost, hit(40, 0).n], [70, 1], 'covered whole: 40 + 30 % of 100, once'); assert.equal(hit(40, 0, 1000).lost, 340, 'it hurts a big army too'); assert.equal(hit(40, 0, 1000, 10).lost, 85, 'three quarters shot away: 10 + a quarter of the 30 %');
  const half = hit(40, halfWidth(100)); assert.ok(Math.abs(half.lost - 35) <= 1, `half of it: ${half.lost}`); assert.equal(hit(40, halfWidth(100) + ROCK_W - ROCK_FREE + 20).lost, 0, 'under 0.3 units: free'); assert.ok(hit(40, halfWidth(100) + ROCK_W - ROCK_FREE - 60).lost > 0);
  const two = scene({ count: 300, things: [{ k: ROCK, n: 20, y: 3400, x: -1125, w: ROCK_W, d: 900 }, { k: ROCK, n: 20, y: 3400, x: 1125, w: ROCK_W, d: 900 }] }); two.fa = -1e9; go(two, 60); assert.equal(two.count, 113, 'several add up: 300 − 110 − 77');
  const end = hit(900, 0, 30); assert.deepEqual([end.run.st, end.run.count, end.run.cr], [0, 1, 1], 'the last drone gone: the leader alone, cracked');
  const sh = scene({ count: 100, special: SHIELD, things: [{ k: ROCK, n: 60, y: 3400, w: ROCK_W, d: 900 }] }); sh.fa = -1e9; assert.equal(of(go(sh, 60), 'burst').length, 1); assert.equal(sh.count, 100);
});

test('GRAY STEEL (P3B): nothing can shoot it — no gun, no rockets, no arc (only MEGA BOT\'s laser, P3C) — and it stops every shot; a square hit costs a fifth of the army by the share covered, never the last bot; the shield keeps everybody', () => {
  for (const [gun, special] of [[RIFLE, 0], [MINIGUN, 0], [RIFLE, ROCKETS], [RIFLE, ARC]]) {
    const run = scene({ count: 300, gun, special, things: [{ k: STEEL, y: 13000, x: 0, w: 4200, d: 900 }, { k: BLOB, n: 900, y: 13900, x: 0, w: 3800, d: 10, got: 1 }] }); const ev = go(run, 40), T = run.things[0];
    assert.ok(T.k === STEEL && T.st === 0, 'it still stands'); assert.equal(of(ev, 'down').length, 0); assert.ok(run.shots > 0); if (gun === RIFLE && !special) assert.equal(run.things[1].hp, 900, 'what stands behind it is not hit');
    assert.ok(of(ev, 'zap').every(e => !e.ids.includes(1)) && of(ev, 'volley').every(e => !e.ids.includes(1)), 'nothing aims at it');
  }
  const hit = (count, x = 0, special = 0) => { const run = scene({ count, special, things: [{ k: STEEL, y: 3400, x, w: ROCK_W, d: 900 }] }), ev = go(run, 60); return { run, ev, lost: count - run.count }; };
  assert.equal(STEEL_PCT, 20); assert.deepEqual([hit(100).lost, hit(1000).lost, hit(9000).lost], [20, 200, 1800]); assert.ok(Math.abs(hit(1000, halfWidth(1000)).lost - 100) <= 12, 'half covered: half of it'); assert.equal(hit(100, halfWidth(100) + ROCK_W - ROCK_FREE + 20).lost, 0, 'a graze is free');
  for (const n of [1, 2, 3, 4]) { const q = hit(n); assert.ok(q.run.count >= 1 && q.run.st === 0, 'it never ends a run'); }
  assert.equal(hit(200, 0, SHIELD).lost, 0); const e = of(hit(100).ev, 'crash')[0]; assert.deepEqual([e.kind, e.n, e.share], [STEEL, 20, 100]);
});

test('MEGA BOT SMASHES WHAT HE TOUCHES (P3B): gray steel breaks on his body and rains its bots; a whole crowd goes at once; the rain stops at 30 % of the expected army', () => {
  const at = (things, e = 100) => { const run = scene({ count: 100, special: MEGA, things }); run.mk = 1000; run.mp = { i: 0, y: 0, e, him: [], not: [] }; run.ms = 2; return { run, ev: go(run, 90) }; };
  const one = at([{ k: STEEL, y: 5000, x: 0, w: ROCK_W, d: 900, g: 7 }]), c = of(one.ev, 'crush'); assert.equal(c.length, 1); assert.deepEqual([c[0].kind, c[0].whole, c[0].rain, c[0].from, c[0].to], [STEEL, 1, 7, 100, 107]); assert.equal(one.run.count, 107); assert.equal(of(one.ev, 'crash').length, 0);
  const many = at(Array.from({ length: 12 }, (_, i) => ({ k: STEEL, y: 3000 + i * 600, x: 0, w: ROCK_W, d: 900, g: 7 }))); assert.equal(many.run.count, 100 + RAIN, 'capped'); assert.equal(many.run.rain, RAIN);
  const shot = at([{ k: BLOB, n: 3, y: 12000, x: 0, w: 1300, d: 750, g: 4 }]); assert.equal(of(shot.ev, 'down')[0].rain, 4, 'what his cannon brings down rains too'); assert.equal(shot.run.count, 104);
  const no = scene({ count: 100, things: [{ k: BLOB, n: 2, y: 12000, x: 0, w: 1300, d: 750, g: 4 }] }); go(no, 60); assert.equal(no.count, 100, 'only for him');
});

test('A ROCK CAN REALLY BE SHOT (P2B): a shot takes several off, by the BEAT alone; faced from the start of the range one of the first minute breaks; from 2:00 on the RIFLE leaves about half, and the MINIGUN, ROCKETS + the ARC always leave clearly less', () => {
  for (let i = 1, w = K.chipAt(0); i < 200; i++) { assert.ok(K.chipAt(i) >= w && Number.isInteger(K.chipAt(i)) && w >= 5); w = K.chipAt(i); }
  const one = (count, beat) => { const run = scene({ count, things: [{ k: ROCK, n: 1e5, y: 9000, w: ROCK_W, d: 900 }] }); run.things[0].id = beat * 16; go(run, 1, r => { r.fa = 3600 - 1; }); return 1e5 - run.things[0].hp; };
  assert.deepEqual([one(1, 0), one(300, 0), one(1999, 0)], [K.chipAt(0), K.chipAt(0), K.chipAt(0)], 'never by the army\'s size'); assert.equal(one(40, 50), K.chipAt(50));
  const E = [...Array(30)].map((_, s) => Array.from({ length: 96 }, (_, i) => planAt(`q${s}`, i).e));
  const left = (i, gun, special) => { const e = E.map(L => L[i]).sort((a, b) => a - b)[15], run = scene({ count: e, gun, special, things: [{ k: ROCK, n: 1e6, x: ROCK_LANES[2], y: ROCK_AT, w: ROCK_W, d: 900 }] }), T = run.things[0], n = rockN(e, i); run.cx = ROCK_LANES[2]; steer(run, ROCK_LANES[2]); T.id = i * 16; let hp = 0; while (T.st === 0) { hp = T.hp; step(run); } return Math.max(0, 1 - (1e6 - hp) / n); };
  for (const i of [6, 10, 11]) assert.equal(left(i, RIFLE, 0), 0, `beat ${i}: broken`);
  for (const i of [44, 55, 66, 80, 95]) { const r = left(i, RIFLE, 0); assert.ok(r > 0.3 && r < 0.75, `beat ${i}: about half (${r})`); for (const [g, s] of [[MINIGUN, 0], [RIFLE, ROCKETS], [RIFLE, ARC]]) assert.ok(left(i, g, s) < r - 0.1, `beat ${i}, gun ${g}, special ${s}: ${left(i, g, s)} against ${r}`); }
});

test('A GOLD ROCK drops what it held where it broke: stray bots or a pod\'s special, picked up by touch', () => {
  const at = v => { const run = scene({ count: 60, gun: RIFLE, things: [{ k: ROCK, n: 5, y: 12000, x: 0, w: ROCK_W, d: 900, v }] }), ev = go(run, 130); return { run, ev }; };
  const bots = at(15); assert.equal(of(bots.ev, 'down')[0].gold, 1); assert.equal(of(bots.ev, 'stray')[0].n, 15); assert.equal(bots.run.count, 75);
  const sp = at(-ROCKETS); assert.equal(of(sp.ev, 'special')[0].s, ROCKETS); assert.equal(sp.run.sp, ROCKETS); assert.equal(sp.run.count, 60);
});

test('THE BLOB + THE ROGUES trade 1 : 1 — only the part that meets the army; the rogues run at you and shrink as they are shot', () => {
  const wall = scene({ count: 100, things: [{ k: BLOB, n: 60, y: 900, w: 4200, d: 750, got: 1 }] }); go(wall, 90); assert.ok(wall.count >= 40 && wall.count < 78, `the part in front of it: ${wall.count}`);
  const side = scene({ count: 40, things: [{ k: BLOB, n: 300, x: 3400, y: 6000, w: 900, d: 750 }] }); steer(side, -2900); go(side, 120); assert.equal(side.count, 40, 'gone round');
  const all = scene({ count: 20, things: [{ k: BLOB, n: 900, y: 900, w: 4200, d: 750, got: 1 }] }); go(all, 90); assert.deepEqual([all.st, all.count, all.cr], [0, 1, 1], 'the drones first, then his armour');
  const ro = scene({ count: 60, gun: RIFLE, things: [{ k: ROGUES, n: 60, x: 1500, y: 20000, w: halfWidth(60), d: halfWidth(60) }] }); ro.pk = 99; const T = ro.things[0], w0 = T.w, x0 = T.x;
  go(ro, 40); assert.equal(20000 - T.y, 40 * K.RO.v, 'they run'); assert.equal(K.RO.v * 2, K.RO.was, 'half as fast as they were (P4G)'); assert.ok(T.x < x0, 'towards you'); go(ro, 30); assert.ok(T.w < w0 && T.hp < 60, 'fewer = narrower'); go(ro, 200); assert.equal(ro.things.length, 0); assert.ok(ro.count < 60);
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

test('EACH SPECIAL does its own thing: a volley of three with splash · the arc strikes a chain of four, off to the side too, never over 3 a second · the shield loses nobody', () => {   // (+ the missiles, his beam and the brute: tests/botblitz-hunters.test.mjs)
  const things = [{ k: BLOB, n: 900, y: 9000, x: -500, w: 600, got: 1 }, { k: BLOB, n: 900, y: 10000, x: 900, w: 600, got: 1 }, { k: BLOB, n: 900, y: 11500, x: 0, w: 600, got: 1 }, { k: ROCK, n: 900, y: 12500, x: 4300, w: 200, d: 900 }], left = special => { const r = scene({ count: 60, special, things }); const ev = go(r, 64); return { ev, r, lost: r.things.map(T => 900 - T.hp) }; };
  const none = left(0).lost, rk = left(ROCKETS), ar = left(ARC);
  assert.equal(of(rk.ev, 'boom').length, 6, 'two volleys of three in a second'); assert.ok(rk.lost.slice(0, 3).every((v, i) => v > none[i])); assert.ok(ar.lost.every((v, i) => v > none[i]), `${ar.lost} against ${none}`);
  const z = of(ar.ev, 'zap'); assert.ok(z.length >= 2 && z.length <= 3); assert.equal(z[0].ids.length, 4); assert.ok(z.slice(1).every((e, i) => e.t - z[i].t >= TICK_HZ / 3), 'separate strikes');
  const wall = { k: BLOB, n: 80, y: 900, w: 4200, d: 750, got: 1 }, sh = scene({ count: 100, special: SHIELD, things: [wall] }), es = go(sh, 90); assert.equal(sh.count, 100); assert.ok(of(es, 'burst').length > 0); assert.equal(sh.things.length, 0);
});

test('MEGA BOT, 8 s: the join in under a second, NARROW (1.4 units each way: he steers nearly the whole lane), the last second told, the burst, the width back over half a second — never a jump', () => {
  assert.equal(SPECIALS[MEGA].ticks / TICK_HZ, 8); assert.ok(MG.join < TICK_HZ && MG.warn === TICK_HZ && MG.half === 1375);
  for (const n of [1, 30, 300, 1999]) {
    const run = scene({ count: n, special: MEGA }), w = halfWidth(n), W = [w]; const ev = go(run, 560, r => W.push(halfOf(r))), t = k => of(ev, k).map(e => e.t);
    assert.deepEqual([t('mega').length, t('fading').length, t('unmega').length], [1, 1, 1]); assert.ok(t('mega')[0] <= 50); assert.ok(Math.abs(t('unmega')[0] - 480) <= 2 && t('unmega')[0] - t('fading')[0] <= 61, `${t('fading')} ${t('unmega')}`);
    assert.equal(W[60], MG.half); assert.equal(W[430], MG.half); assert.equal(W[540], w, 'the army again'); for (let i = 1; i < W.length; i++) assert.ok(Math.abs(W[i] - W[i - 1]) <= Math.abs(w - MG.half) / 20 + 2, `${n}: no jump at ${i}`);
    const back = W.findIndex((v, i) => i > 470 && v === w) - t('unmega')[0]; assert.ok(n === 1 || Math.abs(back - 30) <= 3, `${back} ticks`); assert.equal(run.sp, 0); assert.equal(run.count, n, 'the count lives on');
  }
  const run = scene({ count: 1999, special: MEGA }); go(run, 60); assert.ok(isMega(run) && reachAt(run) === LANE_HALF - MG.half); steer(run, 9e6); go(run, 20); assert.equal(run.cx, LANE_HALF - MG.half, 'his shoulder stops at the rail'); assert.ok(longOf(run) === MG.long);
});

test('HIS CANNON: everything into ONE target straight ahead, about the MINIGUN\'s full output, never split; the gates still change the number, by his centre', () => {
  const run = scene({ count: 300, gun: RIFLE, special: MEGA, rows: [{ y: 60 * SPEED + LIT, l: gate(SUB, 40), r: gate(SUB, 40) }] }); steer(run, 2000); go(run, 60); const h0 = run.hits; go(run, LIT / SPEED - 1);
  assert.equal(run.rows[0].l.n, 40, 'the other side: not one'); assert.equal(run.rows[0].l.op, SUB); assert.ok(Math.abs(run.hits - h0 - 60) <= 2, `${run.hits - h0} hits in an approach`); assert.equal(megaFire(0), 60); assert.deepEqual([run.rows[0].r.op, run.m], [ADD, 1]);
  const n = run.count, g = of(go(run, 3), 'gate')[0]; assert.equal(g.side, 1); assert.equal(run.count, n + g.n);
  const two = scene({ count: 300, special: MEGA, things: [{ k: BLOB, n: 900, y: 15000, x: 0, w: 1300 }, { k: ROCK, n: 900, y: 12000, x: 3375, w: ROCK_W, d: 900 }] }); go(two, 50); const hp = two.things.map(T => T.hp); go(two, 30); assert.ok(hp[0] - two.things[0].hp >= 14, 'the one in front'); assert.equal(two.things[1].hp, hp[1], 'nothing beside it');
});

test('HE CRUSHES crowds, rogues + rocks he touches at no cost; other pods wait for the army', () => {
  const wall = scene({ count: 100, special: MEGA, things: [{ k: BLOB, n: 90, y: 8000, w: 4200, d: 750 }, { k: ROCK, n: 900, x: 0, y: 6000, w: ROCK_W, d: 900 }, { k: ROGUES, n: 80, x: 0, y: 15000, w: halfWidth(80), d: halfWidth(80) }] }); const ev = go(wall, 200);
  assert.equal(wall.count, 100); assert.deepEqual([...new Set(of(ev, 'crush').map(e => e.kind))].sort(), [BLOB, ROGUES, ROCK].sort()); assert.equal(of(ev, 'trade').length + of(ev, 'crash').length, 0);
  const pod = scene({ count: 100, special: MEGA, things: [{ k: POD, n: 0, st: 1, y: 7000, d: 0, w: 800, v: SHIELD }] }); go(pod, 90); assert.equal(pod.sp, MEGA);
});

test('THE BURST clears what is close ahead — and waits: never inside a laser gate, never on top of a rock', () => {
  const at = things => { const run = scene({ count: 200, special: MEGA, things }), ev = go(run, 700, r => { r.fa = -1e9; }), u = of(ev, 'unmega')[0]; return { run, ev, u }; }, y = 480 * SPEED, rolled = f => ROCK_AT + SPEED * 480 - Math.round(SPEED * (ROCK_AT - f) / (SPEED + ROCK_V));
  const free = at([{ k: BLOB, n: 60, x: -3300, y: y + 5000, w: 900, d: 750 }, { k: ROCK, n: 60, x: 3375, y: rolled(6000), w: ROCK_W, d: 900 }, { k: BLOB, n: 60, y: y + WAVE + 4000, x: -3000, w: 900, d: 750 }]);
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

test('THE LASER GATES IN THE COURSE: none in the first 50 seconds, then beside a pair or alone, never two in a row, never with a rock; 3 units clear of every pair, 3 s in sight; the gap always where the expected army can stand', () => {
  let all = 0;
  for (let s = 0; s < 40; s++) {
    const L = []; for (let i = 0; i < 120; i++) for (const T of planAt(`q${s}`, i).things) if (T.k === LASER) L.push([i, T, planAt(`q${s}`, i)]);
    all += L.length; assert.ok(!L.length || L[0][0] >= 18, 'not in the first 50 seconds');
    L.forEach(([i, T, b], k) => {
      if (k) assert.ok(i - L[k - 1][0] >= 2, 'never two in a row'); assert.ok(b.things.length === 1 && T.back >= 3000 && GATE_EVERY - T.back >= 3000);
      assert.ok(Math.abs(T.x) <= reachOf(b.e) && Math.abs(T.x) + T.w <= LANE_HALF && T.far <= reachOf(b.e), 'in reach'); assert.ok(Math.abs(T.w - Math.max(700, Math.floor(halfWidth(b.e) * gapShare(i) / 100))) <= 1); if (i < SLIDES) assert.equal(T.v, 0, 'still at first');
    });
    assert.deepEqual([gapShare(17), gapShare(100)], [100, 70]);
  }
  assert.ok(all / 40 > 0.5 && all / 40 < 4, `${all / 40} a course: rare since P3E, the sectors belong to the hunt + the avalanche`);
  const at = new Map(); for (const seed of ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12']) go(createRun({ seed, count: 5000 }), 9000, r => { r.count = 5000; r.cr = 0; if (r.am < 2) r.am = 3; for (const T of r.things) if (T.k === LASER && !T.st) { const key = seed + T.id, v = at.get(key) || [r.t, 0]; v[1] = r.t; at.set(key, v); } });
  assert.ok(at.size > 3); for (const [a, b] of [...at.values()].filter(v => v[1] < 8990)) assert.ok(b - a >= 3 * TICK_HZ, `${b - a} ticks in sight`);
  // what it costs: 40 % of what stands outside at first, more by the distance alone (THE LATE RAMP), never over 70
  assert.deepEqual([10, 50, 70, 100, 140].map(K.cutAt), [40, 45, 52, 60, 70]);
});

test('MEGA BOT\'S PODS + HIS STRETCH (P3B): the first at about 0:55, then one in every hand of two sectors (P4B; P4L: but where THE GIANT took his place), easy to open; no pair until the mothership comes; for him waves from his first second to his last (P3E: no brute the first time), for who missed it a few numbered rocks; the laser, the slam, the missiles, in turn', () => {
  const sec = []; { let y = 0, t = 0; for (let i = 0; i < 180; i++) { while (y < lineOf(i)) { y += speedAt(y); t++; } sec.push(t / TICK_HZ); } }
  for (let s = 0; s < 40; s++) {
    const L = []; for (let i = 0; i < 180; i++) { const b = planAt(`q${s}`, i); if (b.his) L.push(i); for (const T of b.things) if (T.k === POD && T.v === MEGA) assert.ok(b.his, 'his pod = his stretch'); for (const T of b.things) if (T.k === ROCK && T.v < 0) assert.ok(-T.v !== MEGA, 'never out of a rock'); }
    assert.ok(L.length >= 3 && L.every(i => planAt(`q${s}`, i + megaBeats(i) + 1).plan === 'T'), 'he ends his sector'); assert.ok(sec[L[0]] >= 45 && sec[L[0]] <= 62, `${sec[L[0]]}`); for (let k = 1; k < L.length; k++) { const d = sec[L[k]] - sec[L[k - 1]]; assert.ok(d >= 25 && d <= (sectorOf(L[k - 1]) < K.GI.sector + 2 && sectorOf(L[k]) > K.GI.sector ? 270 : 160), `${d} s`); }
    for (const i of L) {
      const b = planAt(`q${s}`, i), p = b.things[0], v = speedOf(i), m = megaBeats(i); assert.ok(p.k === POD && p.v === MEGA && p.n <= 3 && p.w >= 1500, 'easy to open'); for (let j = 1; j <= m; j++) { const c = planAt(`q${s}`, i + j); assert.ok(!c.l && !c.things.length, 'no pair'); } assert.equal(planAt(`q${s}`, i + m + 1).plan, 'T');
      const him = b.his.him, k = new Set(him.map(T => T.k)); const first = i === L[0]; assert.deepEqual([...k].sort((x, y) => x - y), first ? [BLOB, ROGUES, STEEL] : [BLOB, BRUTE, ROGUES, STEEL]); assert.equal(him.filter(T => T.k === BRUTE).length, first ? 0 : 2, 'two brutes, none the first time'); assert.equal(b.his.wp, L.indexOf(i) % 3, 'laser, slam, missiles, then again'); assert.ok(b.his.not.length >= 3 && b.his.not.every(T => T.k === ROCK), 'the light stretch');
      const all = him.reduce((n, T) => n + (T.g || 0), 0) / b.e; assert.ok(all > 0.2 && (all < 0.8 || b.e < 60), `in all ${all} of the expected army before the cap`); assert.ok(him.length + 2 <= K.THINGS && v > 0);
    }
  }
  // stepped for real: something is in his way in every second of his eight, the bots rain in, and an army that missed him gets the other stretch
  let near = 0, of8 = 0, got = 0, plain = 0;
  for (let s = 0; s < 12; s++) {
    const run = createRun({ seed: `r${s}` }); let e = 0; while (!isOver(run) && run.t < 4200) { run.count = Math.max(run.count, 60); run.cr = 0; steer(run, autopilot(run)); const ev = []; step(run, ev); if (run.mp && run.sp === MEGA && run.mk >= 1000 && !run.dk) { e = run.mp.e; of8++; if (run.things.some(T => T.st < 9 && T.y - run.y < K.BEAM.far && T.y > run.y - 1200)) near++; } }
    if (run.ms === 2) { got++; assert.ok(run.rain > e * 0.12 && run.rain <= Math.floor(e * RAIN / 100), `${run.rain} of ${e}`); }
    const no = createRun({ seed: `r${s}` }); while (!isOver(no) && no.t < 4200) { no.count = Math.max(no.count, 200); no.cr = 0; for (const T of no.things) if (T.k === POD && T.v === MEGA) T.st = 10; steer(no, 0); step(no); } if (no.ms === 3) { plain++; assert.equal(no.rain, 0); }
  }
  assert.ok(got >= 10 && plain >= 10, `${got} · ${plain}`); assert.ok(near / of8 > 0.85, `something ahead for ${near / of8} of his time`);
});

test('THE COURSE is a pure (seed, index) function: any order, the same beat; a pair a 2.5–3 s; frozen; every drawn beat well formed', () => {
  const a = [40, 3, 0, 17].map(i => JSON.stringify(rowAt('x', i))), b = [17, 0, 3, 40].map(i => { rowAt('other', i); return JSON.stringify(rowAt('x', i)); }).reverse();
  assert.deepEqual(a, b); assert.notDeepEqual([4, 5, 6, 7].map(i => rowAt('x', i)), [4, 5, 6, 7].map(i => rowAt('y', i))); assert.ok(Object.isFrozen(rowAt('x', 6).things));
  for (let i = 0; i < 300; i++) {
    const r = rowAt('z', i); assert.equal(r.y, GATE_FIRST + i * GATE_EVERY); assert.equal(!r.l, !r.r);
    for (const g of [r.l, r.r]) if (g) { assert.ok([ADD, SUB, MUL, DIV, GUN].includes(g[0]) && Number.isInteger(g[1]) && g[1] >= 1); if (g[0] === MUL || g[0] === DIV) assert.ok(g[1] >= 2); }
    for (const T of [...r.things, ...(r.his ? [...r.his.him, ...r.his.not] : [])]) assert.ok(Object.values(T).every(Number.isInteger) && T.k >= BLOB && T.k <= STEEL && Math.abs(T.x) <= LANE_HALF, `${i}`);
    assert.ok(r.things.filter(T => T.k === UFO || T.k === BRUTE).length <= 1, 'one that stays at a time');
  }
  const s = GATE_EVERY / SPEED / TICK_HZ; assert.ok(s >= 2.5 && s <= 3, `${s}`);
  assert.deepEqual(rowAt(STRESS_SEED, 7).l.slice(0, 2), [MUL, 2]);
  for (const [k, e] of [[BLOB, 'blob'], [UFO, 'ufo'], [ROGUES, 'rogues'], [ROCK, 'rock'], [LASER, 'laser'], [STEEL, 'steel']]) { const seen = new Set(); for (let i = 0; i < 40; i++) for (const T of rowAt(ONLY + e, i).things) seen.add(T.k); assert.deepEqual([...seen], [k], e); }   // (the brute never comes alone: tests/botblitz-hunters.test.mjs)
  const all = new Set(); for (let i = 0; i < 6; i++) for (const T of rowAt(COMBAT_SEED, i).things) all.add(T.k); assert.deepEqual([...all].sort(), [BLOB, UFO, BRUTE, ROGUES, ROCK, POD, STRAY, LASER, STEEL], 'the combat proof holds everything');
});

/** every drawn pair of `n` courses with what it is worth at the army it was written for */
function pairs(n, to = 100) {
  const L = [];
  for (let s = 0; s < n; s++) for (let i = 4; i < to; i++) {
    const b = planAt(`q${s}`, i); if (!b.l || b.bar || b.l[0] === GUN || b.r[0] === GUN) continue;
    const g = [b.l, b.r], hard = 'GPD'.includes(b.role) && !(b.l[0] === ADD && b.r[0] === ADD), a = hard ? Math.max(4, Math.floor(b.e * b.aim / 100)) : b.e, lock = g.find(q => q[0] >= MUL), live = g.find(q => q[0] < MUL), f = fireAt(a, i);
    L.push({ s, i, b, hard, a, lock, live, g, f, res: g.map(q => after(a, q, f)), L: hard && applyGate(a, ...lock), V: hard && after(a, live, f), printed: hard && after(a, live, 0) });
  }
  return L;
}
test('THE TRICKY PAIRS: × or ÷ against + or −, a wrong pick costs 25 % early, more later, NEVER under 10; the locked side is wrong more often than not, never over 65 % (P4J: 70 from 1:00 on)', () => {
  const P = pairs(60, 122), z = i => (i < 22 ? 0 : i < 60 ? 1 : 2), med = L => L.sort((p, q) => p - q)[L.length >> 1]; assert.deepEqual([10, 30, 70].map(gapAt), [25, 32, 38]); assert.deepEqual([5, 30, 60].map(liveWins), [57, 61, 62]);
  const wide = pairs(200, 122).filter(p => p.hard && p.lock[0] === MUL);   // (P4F: 60 courses hold ~75 × pairs a zone, six per cent of luck either way: the share is taken of 200)
  for (const k of [0, 1, 2]) {
    const H = P.filter(p => z(p.i) === k && p.hard), gap = med(H.map(p => 100 * Math.abs(p.L - p.V) / Math.min(p.L, p.V))); assert.ok(gap > [25, 32, 38][k] - 5 && gap < [25, 32, 38][k] * 1.4 + 5, `${k}: ${gap} % apart`);
    const M = k ? wide.filter(p => z(p.i) === k) : H, flips = 100 * M.filter(p => (p.i < REAL ? p.V : p.a + realFor(`q${p.s}`, p.i, MUL, p.lock[1], p.a, RIFLE) + p.f) > p.L).length / M.length;   // (from 1:00 on the × pairs alone: a ÷ is wrong by another share — CLOSER MATH below — and P4B made half of the × pairs two blues. P4J: from beat REAL on he never sees the course's own +, only the one made for his real army: that one is counted)
    assert.ok(flips > 45 && flips <= (k ? 70 : 65), `${k}: the locked side is wrong ${flips} %`);
  }
  for (const p of P.filter(q => q.hard)) { assert.ok(p.lock && p.live && (p.lock[0] === MUL) === (p.live[0] === ADD)); assert.ok(Math.abs(p.L - p.V) * 100 >= GAP_MIN * Math.min(p.L, p.V), `${p.s} ${p.i}: ${p.L} | ${p.V}`); }
  const three = P.filter(p => p.hard && p.lock[1] === 3).length / P.filter(p => p.hard).length; assert.ok(three > 0.03 && three < 0.35, `${three}`); assert.ok(P.every(p => !p.hard || p.lock[1] === 2 || p.lock[1] === 3));
  for (const p of P) for (const [op, n] of p.g) if (op < MUL && n >= 10) assert.equal(n % 5, 0, 'round numbers');
});

test('CLOSER MATH (P3B): after 1:30 under 35 % of the pairs are obvious to an army of the expected size (one side kills, or is worth twice the other); "both red, take the ÷" is wrong at least 40 % of the time; the − beside a ÷ is about its size (P3C: written for a quarter more), never thousands', () => {
  const P = pairs(60, 122).filter(p => p.i >= 34), easy = P.filter(p => { const [a, b] = p.res; return Math.min(a, b) < 1 || Math.max(a, b) > 2 * Math.min(a, b); }).length / P.length; assert.ok(easy < 0.35, `${easy} obvious`);
  const red = pairs(60, 122).filter(p => p.i >= 22 && p.lock && p.lock[0] === DIV && p.live && p.live[0] === SUB), wrong = red.filter(p => after(p.b.e, p.live, p.f) > applyGate(p.b.e, ...p.lock)).length / red.length; assert.ok(red.length > 200 && wrong >= 0.4 && wrong < 0.85, `the ÷ is wrong ${wrong}`);
  const part = red.map(p => p.live[1] / p.b.e).sort((a, b) => a - b); assert.ok(part[part.length >> 1] > 0.35 && part[part.length >> 1] < 1.4, `the − : ${part[part.length >> 1]} of the army`); assert.ok(Math.max(...red.map(p => p.live[1])) <= 1200);   // (600 before P4B, 1000 before P4L: the armies are bigger, now by THE GIANT's prize)
});

test('A FLIPPABLE RED (P2B): about one pair in twenty-seven (P4L, on purpose: THE GIANT\'s sector keeps one of its things, so fewer hunts with their pairs, and the one behind a flood or a second double red before 3:30 is blue; one in seventeen before; P4K, on purpose: THE FLOOD stands where the first of every run was, + the barriers + floods before THE BOSS take two pairs each; one in twelve before) holds a small − an army of the expected size turns blue when it commits, or has nearly gone; late fire leaves it red, so does split fire once there are bots enough to split (from 60 on); the big ones stay red', () => {
  const E = [], all = []; for (let s = 0; s < 80; s++) for (let i = 4; i < 104; i++) { const b = planAt(`q${s}`, i); if (!b.l) continue; all.push(b); if (b.role === 'f') E.push({ i, b, n: Math.min(...[b.l, b.r].filter(g => g[0] === SUB).map(g => g[1])) }); }
  assert.ok(E.length / all.length > 0.03 && E.length / all.length < 0.22, `${E.length / all.length}`);
  const shoot = (i, n, count, late, x = 9e6) => { const run = scene({ count, gun: i < 5 ? PISTOL : RIFLE, rows: [{ y: LIT + 1200, l: gate(ADD, 1), r: gate(SUB, n) }] }); run.y = lineOf(i) - LIT - 1200; run.rows[0].y = lineOf(i); run.rows[0].i = i; run.cx = late ? -reachOf(count) : Math.min(x, reachOf(count)); let t = 0, f = 0; go(run, Math.floor((LIT + 1200) / speedAt(lineOf(i))) - 1, r => { t++; steer(r, t < 10 + late ? r.cx : Math.min(x, 9e6)); if (!f && r.rows[0].r.op === ADD) f = t; }); return f ? 1 - f / 129 : -1; };
  let ok = 0, slow = 0, split = 0, many = 0; for (const q of E) { if (shoot(q.i, q.n, q.b.e, 0) >= 0) ok++; if (shoot(q.i, q.n, q.b.e, 60) >= 0) slow++; if (q.b.e >= 60) { many++; if (shoot(q.i, q.n, q.b.e, 0, 0) >= 0) split++; } }
  assert.ok(ok / E.length > 0.9, `${ok} of ${E.length} turn`); assert.ok(slow < ok * 0.55, `a second late: ${slow} of ${ok}`); assert.ok(many > 100 && split < many * 0.45, `in the middle: ${split} of ${many}`);
  const big = pairs(40).filter(p => p.b.role === 'P' && p.b.aim >= 100 && p.i > 9); assert.ok(big.filter(p => p.live[1] < p.f).length / big.length < 0.2);
});

test('… and: no − or ÷ before 0:25; the pairs are written for a smaller, the expected and a bigger army in turn — from 0:55 on for 45, 70 + 110 % of it, what a real player has (both-red pairs too, P3D: the ÷ is wrong about every second time); what can end the expected army is rare, and its other side never does', () => {
  const P = pairs(60, 122); assert.ok(P.filter(p => p.g.some(g => g[0] === SUB || g[0] === DIV)).every(p => lineOf(p.i) / SPEED / TICK_HZ >= 25));
  for (const red of [0, 1]) { const aim = {}, H = P.filter(q => q.hard && q.i >= 22 && q.b.e >= 40 && (q.b.role !== 'G') === !!red); for (const p of H) aim[p.b.aim] = (aim[p.b.aim] || 0) + 1; for (const k of [45, 70, 110]) assert.ok(aim[k] / H.length > 0.2, JSON.stringify(aim)); }   // (P3E: a pair that is obvious to the typical army is drawn again, now and then for the expected one)
  const dead = P.filter(p => Math.min(...p.res) < 1); for (const p of dead) assert.ok(Math.max(...p.res) >= 1, 'one side always lets it live'); assert.ok(dead.length / P.length < 0.08, `${dead.length} of ${P.length}`);
});

const SEEDS = Array.from({ length: 60 }, (_, i) => `s${i}`);
// (P4C: the 4th sector has a beat more, the one before THE BOSS a beat less: every thing can open the shuffle, he comes at the same beat)
test('THE SECTORS (P3A): ~30 s each (P4J: two to nine more for the barriers; P4L: seventeen more in THE GIANT\'s), one stop at every end; SEVEN ZONES (P3E), nearly every ship brings a new one; all of it by the index alone', () => {
  const T = [0]; let t = 0, y = 0; while (y < lineOf(195)) { y += speedAt(y); t++; for (let k = T.length; y >= lineOf(firstOf(k) - 1); k++) T[k] = t / TICK_HZ; }
  for (let k = 1; k < 12; k++) { const d = T[k] - T[k - 1]; if (k === BOSS_K + 1) assert.ok(d > 65 && d < 70, `THE BOSS's: ${d} s`); else assert.ok(k === MID_K + 1 ? d > 36 && d < 50 : k === K.GI.sector + 1 ? d > 47 && d < 54 : d > 26 && d < 38, `sector ${k}: ${d} s`); assert.equal(sectorOf(firstOf(k)), k); assert.equal(sectorOf(firstOf(k) - 1), k - 1); }
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 20].map(zoneOf), [1, 2, 3, 4, 5, 5, 6, 6, 7, 7, 7]); assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(isRide), [1, 1, 1, 1, 0, 1, 0, 1, 0, 0].map(Boolean));
  for (const s of SEEDS.slice(0, 20)) for (let k = 0; k < 11; k++) for (let j = 0; j < lenOf(k); j++) {
    const r = rowAt(s, firstOf(k) + j), last = j === lenOf(k) - (isRide(k) ? 2 : 1); assert.equal(r.stop, last ? (isRide(k) ? 2 : 1) : 0, `${s} ${k} ${j}`); if (last) assert.equal(r.zone, zoneOf(k + 1)); if (last || (isRide(k) && j === lenOf(k) - 1)) assert.ok(!r.l && !r.things.length, 'nothing stands at a stop'); if (j === 0) assert.equal(r.things.length, k === BOSS_K ? 1 : 0, 'nothing stands in the first beat of a sector (but THE BOSS\'s SHIELD)');
  }
  for (const [z, at] of [[2, 33], [3, 69], [4, 106], [5, 153], [6, 238], [7, 339]]) { const s = startOf('x', z); assert.equal(zoneOf(sectorOf(s.i)), z); assert.equal(sectorOf(s.i - 1), sectorOf(s.i) - 1); assert.ok(Math.abs(T[sectorOf(s.i)] - at) < 3, `${z}: ${T[sectorOf(s.i)]}`); assert.ok(s.count >= 70); }
});

test('THE SECTOR CHECK (P3A): every sector is drawn again until it is about as hard as its place asks for; ONE new thing a ship (P3E); the same seed = the same course, whoever draws it ahead', () => {
  const med = L => L.sort((a, b) => a - b)[L.length >> 1], beats = (s, k) => Array.from({ length: lenOf(k) }, (_, j) => planAt(s, firstOf(k) + j)).filter(b => !'T_-'.includes(b.plan) && !b.bar), S = SEEDS;   // (P4A: all sixty: over thirty the middle one of a late sector swung by two points on the same rules)
  const all = S.map(s => Array.from({ length: 11 }, (_, k) => checkOf(beats(s, k), k)));
  for (let k = 2; k < 10; k++) { if (k === BOSS_K) continue; const got = all.map(q => q[k]), B = BUDGET[Math.min(rankOf(k), BUDGET.length - 1)], off = got.map(g => Math.max(...g.map((v, j) => 100 * Math.abs(v - B[j]) / B[j]))); assert.ok(med(off) <= 35, `sector ${k}: ${med(off)} % off`); for (const j of [0, 1]) { const m = med(got.map(g => g[j])); assert.ok(m > B[j] * 0.7 && m < B[j] * 1.35, `sector ${k}: ${m} against ${B[j]}`); } }
  const plan = (s, k) => Array.from({ length: lenOf(k) }, (_, j) => planAt(s, firstOf(k) + j).plan).join('');
  for (const s of S) { assert.equal(plan(s, 0), '0123gGREPFT_'); assert.equal(plan(s, 1), 'GCccPWwKO**T_'); assert.equal(plan(s, BOSS_K), `Q${'q'.repeat(29)}T_`); for (let k = 2; k < 13; k++) if (k !== BOSS_K) assert.match(plan(s, k), /^N([PDBf]+(vv+)?|mb{2,3}|obb|A{3,4}|H|Cc+|-Ii)*(O[*]{2,3})?T_?$/, `${s} ${k}`); }   // (THE HANDS: tests/botblitz-army.test.mjs)
  const one = Array.from({ length: 160 }, (_, i) => JSON.stringify(rowAt('ahead', i))); rowAt('another', 5); for (let i = 0; i < 160; i++) { for (let q = 0; q < 50; q++) drawAhead('ahead', i); assert.equal(JSON.stringify(rowAt('ahead', i)), one[i]); }
});

test('ONE DANGER AT A TIME (P3B): a pair has one danger beside it at most, two in five have none (P4J: a fifth before; the pair of a barrier, the one before + the one behind it are clean); the hunt of the UFO and the ambush hold their shares; none before 0:25; TWO that one move dodges once a sector from the 5th on (P3E); never two beats in a row without a pair but for the storm, the swoop, the avalanche, the beats of the brute, his stretch + a ride', () => {
  const n = {}, two = new Map(); let all = 0;
  for (const s of SEEDS) for (let i = 4; i < 161; i++) {
    const a = planAt(s, i), b = planAt(s, i + 1), kinds = new Set(a.things.filter(isDanger).map(T => T.k)); if (!a.l && !b.l) assert.ok('T_*OQq'.includes(a.plan) || 'T_*O'.includes(b.plan) || (a.plan === 'W' && b.plan === 'w') || (a.plan === 'o' && b.plan === 'b') || (a.plan === b.plan && 'bvA'.includes(a.plan)) || (flooded(sectorOf(i)) && 'Cc'.includes(a.plan) && b.plan === 'c') || b.plan === 'i' || a.plan === '-' || b.plan === '-', `${s} ${i}: ${a.plan}${b.plan}`);   // (P4L: '-', the bare beat before a barrier)
   
    if (!a.l || a.plan === 'm') { assert.ok(a.l === null || kinds.size === 0, 'nothing beside the MINIGUN'); continue; }
    if (a.danger === 'z') { const k = sectorOf(i); assert.ok(k >= 4); two.set(`${s} ${k}`, (two.get(`${s} ${k}`) || 0) + 1); all++; n.z = (n.z || 0) + 1; const G = a.things.filter(T => T.k === STEEL), Q = a.things.filter(T => T.k === ROGUES); assert.ok(G.length === 2 && Q.length === 1 && a.things.length === 3 && Math.abs(G[0].x - G[1].x) === 2250 && G[0].x * G[1].x > 0 && G[0].x * Q[0].x > 0 && Q[0].v === 1, 'one half of the road, the same half'); assert.ok(Math.abs(Q[0].x) - halfWidth(Q[0].n) >= -200, 'the squad stays in its half'); continue; }
    assert.ok(kinds.size <= 1, `${s} ${i}: ${[...kinds]}`); if ('Uu'.includes(a.danger)) assert.equal(kinds.size, a.danger === 'U' ? 1 : 0, 'nothing stands beside a hunt'); assert.ok(a.things.filter(T => T.k !== ROCK && T.k !== STEEL).length <= 1 && a.things.length <= 2);
    if (i < 8) { assert.equal(kinds.size, 0, 'the first 25 seconds are friendly'); continue; } all++; const k = 'Uu'.includes(a.danger) ? UFO : [...kinds][0] || 0; n[k] = (n[k] || 0) + 1;
  }
  const p = k => 100 * (n[k] || 0) / all, hunt = p(UFO); assert.ok([...two.values()].every(v => v === 1) && p('z') > 5 && p('z') < 18, `two at once: ${p('z')}`); assert.ok(p(0) > 14 && p(0) < 46, `clean: ${p(0)}`); assert.ok(hunt > 15 && hunt < 35, `the three pairs of a hunt: ${hunt}`); assert.ok(p(ROGUES) > 20 && p(ROGUES) < 32, `pink squads: ${p(ROGUES)}, twice as many since P4I: from about 2:50 on they end the runs`); assert.ok(p(ROCK) + p(STEEL) > 4 && p(ROCK) + p(STEEL) < 20, `rocks at the gates: ${p(ROCK) + p(STEEL)}, half of the gray went for THE STREAM (P4I)`); for (const D of [DEAL, DEAL_MID, DEAL_LATE, DEAL_LAST]) { assert.equal(Object.values(D).reduce((a, b) => a + b), 100); assert.ok(D.y <= (D === DEAL_LATE ? 20 : 14), 'half the gray (28 before; P4L: 20 behind THE GIANT, more to dodge)'); }
});

test('THE SPEED (P3A): 7.2 units a second up to 1:00, then faster, + 30 % by about 4:00 (P4G; by 3:00 before) and never more — by the distance alone; the pairs + the rocks are written for it', () => {
  let y = 0, t = 0, last = SPEED; const at = {}; while (t < 60 * 400) { const v = speedAt(y); assert.ok(Number.isInteger(v) && v >= last && v - last <= 1); last = v; y += v; t++; if (t % 600 === 0) at[t / 60] = v; }
  assert.equal(at[60], SPEED); assert.ok(at[80] > SPEED && at[130] > SPEED * 1.08 && at[130] < SPEED * 1.14); assert.ok(at[210] < SPEED * 1.29 && at[240] >= SPEED * 1.29); assert.equal(at[390], Math.round(SPEED * 1.3));
  assert.ok(fireAt(300, 70) / K.worthAt(70) < fireAt(300, 10) / K.worthAt(10), 'less time, fewer hits');
});

test('A STOP (P3A): the mothership takes ~2 s (a ride ~3), nothing is on the causeway, nothing fires, no special\'s time runs; the army is banked ONCE and stays; SCORE = 10 a unit rolled + 10 a bot banked (P3C), 20 once a RAMPAGE is full (P3E, P4F)', () => {
  let stops = 0, rides = 0, paid = 0;
  for (const s of SEEDS.slice(0, 12)) {
    const run = createRun({ seed: s }); let bank = 0, from = 0, n = 0, owed = 0;
    while (!isOver(run) && run.t < 15000) {
      const ev = [], was = { c: run.count, k: run.cracks, spT: run.spT, mini: run.mini, shots: run.shots, dk: run.dk }; steer(run, autopilot(run)); step(run, ev);
      if (run.dk > 1) { assert.equal(run.count, was.c, 'nobody is lost'); assert.equal(run.cracks, was.k, 'nothing cracks him'); assert.equal(run.shots, was.shots); assert.equal(run.mini, was.mini); if (run.sp === MEGA) assert.equal(run.spT, was.spT); }
      for (const e of ev) {
        if (e.k === 'gate' && e.full) owed = 1;
        if (e.k === 'dock') { from = run.t; n++; if (e.ride) rides++; }
        if (e.k === 'bank') { stops++; assert.equal(e.n, run.count); const x = owed ? 2 : 1; if (owed) paid++; owed = 0; assert.equal(e.x, 10 * x); assert.equal(e.to - e.from, 10 * x * e.n); bank += e.n * x; assert.equal(run.x2, 0, 'paid once'); assert.equal(run.t - from, K.DOCK.bank - 1); }
        if (e.k === 'undock') { const d = (run.t - from) / TICK_HZ; assert.ok(e.ride ? d > 2.7 && d < 3.3 : d > 1.7 && d < 2.3, `${d} s`); assert.ok(run.things.every(T => T.st >= 9 || T.y > run.y + 9000), 'the way is free'); }
      }
      assert.equal(run.bank, bank); assert.equal(scoreOf(run), Math.floor(run.y * 10 / FP) + 10 * bank + run.sk + run.prize, 'P4L: + 1 a pink robot, + what THE GIANT pays');
    }
    assert.ok(Math.abs(run.stops - n) <= 1); assert.equal(resultOf(run).score, scoreOf(run));
  }
  assert.ok(paid >= 8, `${paid} paid double`); assert.ok(stops > 40 && rides > 15, `${stops} stops, ${rides} rides`);
});

test('A RUN FROM A ZONE (?zone=2 … 5): it starts at that zone\'s minute with the RIFLE and an army that fits; its score counts from there; it replays', () => {
  for (const z of [2, 3, 4, 5]) { const run = createRun({ seed: 'zz', zone: z }), S = startOf('zz', z); assert.deepEqual([run.y, run.count, run.gun, run.zone, scoreOf(run)], [S.y, S.count, RIFLE, z, 0]); assert.equal(run.rows[0].i, S.i); const x = createRun({ seed: 'zz', zone: z }); while (!isOver(x) && x.t < 3000) { steer(x, autopilot(x)); step(x); } assert.ok(x.gate > 1); assert.equal(hashOf(replay({ seed: 'zz', zone: z, log: x.log, until: x.t })), hashOf(x)); }
});

test('THE ROCKS IN THE COURSE: beside about one of five pairs (two before P4I), one, later up to two of the four lanes, home with time to swing back to either gate; gold ones small; ≤ 10 alive, never more things than the list holds, none through a lit pair\'s numbers', () => {
  let near = 0, all = 0, gold = 0, num = 0, two = 0, walls = 0;
  for (let s = 0; s < 60; s++) for (let i = 4; i < 100; i++) { const b = planAt(`q${s}`, i); if (b.plan === 'H') { walls++; continue; } const R = b.things.filter(T => T.k === ROCK || T.k === STEEL); if (b.l && i >= 8) all++; for (const T of R) { assert.ok(ROCK_LANES.includes(T.x)); if (T.k === STEEL) assert.ok(T.n === 0 && T.v === (b.plan === 'A' ? K.AV.v : 0), 'gray: no number, nothing in it; only an avalanche has a speed of its own (P4I)'); else { num++; if (T.v) gold++; assert.ok(T.n >= 4 && (!T.v || T.n <= 60)); } }
    if (b.l && R.length) { near++; if (R.length > 1) two++; assert.ok(R.length <= 2 && (R.length < 2 || i >= 26)); assert.equal(new Set(R.map(T => T.x)).size, R.length); } }
  // (THE WALL, P3G, stands in the place of a pair with its rocks: it counts as one)
  assert.ok((near + walls) / (all + walls) > 0.18 && (near + walls) / (all + walls) < 0.3, `${near / all}`); assert.ok(two > 5, `${two}`); assert.ok(gold / num > 0.14 && gold / num < 0.32, `${gold / num}`);
  for (const seed of [TOUR_SEED, 'c1', 'c2', 'c3', 'c4', 'c5']) { const run = createRun({ seed }); let past = 0; while (!isOver(run) && run.t < 12000) { run.count = Math.max(run.count, 80); steer(run, autopilot(run)); step(run); const R = run.things.filter(T => (T.k === ROCK || T.k === STEEL) && T.st < 9 && T.y > run.y); assert.ok(run.things.length <= K.THINGS && R.length <= K.ROCKS + (run.sp === MEGA || run.ms === 2 ? 14 : 6), `${seed} ${run.t}: ${R.length}`); const q = run.rows.find(r => r.l); if (q && isLit(run, q)) { for (const T of R) if (T.y > run.y + 4000 && T.y < q.y && q.y - run.y < 3500) past++; } } assert.equal(past, 0); }
  // the swing: from any rail to any gate after the rock went by
  const rocky = i => { const b = planAt('w1', i); return b.l && b.things.some(q => q.k === ROCK || q.k === STEEL); };
  for (let i of [10, 40, 80]) { while (!rocky(i)) i++; const T = planAt('w1', i).things[0]; const run = scene({ count: 200 }); run.y = lineOf(i - 1); run.rows = [{ i, y: lineOf(i), l: gate(ADD, 1), r: gate(ADD, 1) }]; run.things = [{ id: 1, k: STEEL, x: T.x, y: lineOf(i) - T.back, w: ROCK_W, d: 900, hp: 0, n0: 0, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 0 }]; let t = 0; while (run.things.length && run.things[0].y > run.y - 2000 && run.rows.length) { step(run); t++; } assert.ok(run.rows.length === 1 && (lineOf(i) - run.y) / speedOf(i) > 24, `beat ${i}: ${(lineOf(i) - run.y) / speedOf(i)} ticks left`); }
});

test('THE ROCK STORM (P3B): six seconds without a pair, in the 2nd sector only (P3E: after it THE AVALANCHE takes its place); numbered rocks down the middle lanes, no gray any more (P4I: THE STREAM took its place)', () => {
  let n = 0; for (let s = 0; s < 40; s++) for (let i = 0; i < 120; i++) { const b = planAt(`q${s}`, i); if (b.plan !== 'W') continue; n++; assert.equal(sectorOf(i), 1); assert.equal(planAt(`q${s}`, i + 1).plan, 'w'); assert.ok(!b.l && !planAt(`q${s}`, i + 1).l);
    assert.ok(b.things.length >= 2 && b.things.every(T => T.k === ROCK && Math.abs(T.x) === 1125), 'numbered ones, in the middle'); assert.ok(b.stream.length > 0, 'pink comes down beside them'); }
  assert.equal(n, 40, 'once a run');
});

test('A POD + A GOLD ROCK can really be shot open: the careful bot opens more than half of the pods it meets, at any size', () => {
  const Z = [[0, 0], [0, 0]]; for (let k = 0; k < 60; k++) { const run = createRun({ seed: `d${k}` }), met = new Map(); while (!isOver(run) && run.t < 17000) { const ev = []; steer(run, autopilot(run)); step(run, ev); for (const T of run.things) if (T.k === POD && !T.st && T.y - run.y < 9000 && !met.has(T.id)) met.set(T.id, run.count < 150 ? 0 : 1); for (const e of ev) if (e.k === 'down' && e.kind === POD && !e.gold) Z[met.get(e.id) ?? 0][0]++; } for (const z of met.values()) Z[z][1]++; }
  for (const [open, n] of Z) assert.ok(n > 8 && open / n > 0.5, `${open} of ${n}`);
});

const auto = (seed, opt = {}) => { const run = createRun({ seed }); while (!isOver(run)) { if (opt !== null) steer(run, autopilot(run, opt)); step(run); } return run; };
test('THE TOUR (~2 min): each new thing alone first, then the mixes; the careful bot gets far, who does nothing dies early — but never in the opening', () => {
  const solo = k => { for (let i = 0; i < TOUR_ROWS; i++) if (rowAt(TOUR_SEED, i).things.some(T => T.k === k)) return i; }, KIND = [ROCK, STEEL, BLOB], first = KIND.map(solo);
  KIND.forEach((k, j) => { const r = rowAt(TOUR_SEED, first[j]); assert.ok(r.l === null && r.things.every(T => T.k === k), `${k}: alone the first time`); }); assert.equal(new Set(first).size, 3); assert.ok(solo(UFO) > 12 && solo(BRUTE) > solo(UFO), 'the UFO, then the brute'); assert.ok(TOUR_ROWS > 0 && [...Array(TOUR_ROWS).keys()].some(i => rowAt(TOUR_SEED, i).plan === 'W') && [...Array(TOUR_ROWS).keys()].filter(i => rowAt(TOUR_SEED, i).his).length === 2, 'the storm + MEGA BOT twice are in it'); const TOUR_AV = [...Array(TOUR_ROWS).keys()].filter(i => rowAt(TOUR_SEED, i).av);
  const guns = [], pods = new Set(); for (let i = 0; i < TOUR_ROWS + 20; i++) { const r = rowAt(TOUR_SEED, i); for (const g of [r.l, r.r]) if (g && g[0] === GUN) guns.push(g[1]); for (const T of r.things) if (T.k === POD) pods.add(T.v); }
  assert.ok(guns[0] === RIFLE && guns.length > 1 && guns.slice(1).every(g => g === MINIGUN), 'the rifle, then the minigun'); assert.deepEqual([...pods].sort(), [ROCKETS, SHIELD, ARC, MEGA]);
  const len = (GATE_FIRST + (TOUR_ROWS - 1) * GATE_EVERY) / SPEED / TICK_HZ; assert.ok(len > 100 && len < 145, `${len} s`); assert.ok(TOUR_AV.length >= 1, 'the avalanche too');
  const good = auto(TOUR_SEED).t / TICK_HZ, none = auto(TOUR_SEED, null).t / TICK_HZ; assert.ok(good > 90, `careful: ${good} s`); assert.ok(none > 17 && none < good, `nothing: ${none} s`);
});

test('THE PAIR\'S OWN STORY: `best` = both were red and this one left more; `miss` = what the other gate would have left, never made up', () => {
  const at = (l, r, x, count = 100) => { const run = scene({ count, rows: [{ y: 600, l, r }] }); steer(run, x); return of(go(run, 6), 'gate')[0]; };
  let e = at(gate(SUB, 10), gate(DIV, 5), -100); assert.deepEqual([e.best, e.miss], [1, 0]); e = at(gate(SUB, 10), gate(DIV, 5), 100); assert.deepEqual([e.best, e.miss, e.to], [0, 70, 20]);
  e = at(gate(ADD, 10), gate(DIV, 5), -100); assert.equal(e.best, 0, 'a blue one is simply good'); e = at(gate(SUB, 750), gate(DIV, 2), -100, 301); assert.deepEqual([e.from, e.n, e.to, e.miss, e.best], [301, 750, 1, 149, 0]); e = at(gate(SUB, 750), gate(SUB, 900), -100, 301); assert.deepEqual([e.to, e.miss, e.best], [1, 0, 1], 'both would hit him: the better one was right');
});

test('P1\'s COURSE, from one: + against × twice, the ÷ trap, and an end for whoever steers badly', () => {
  const run = auto(TEST_SEED), kinds = i => [rowAt(TEST_SEED, i).l, rowAt(TEST_SEED, i).r].map(g => g[0]);
  assert.deepEqual([kinds(1), kinds(2)], [[MUL, ADD], [MUL, ADD]]); assert.deepEqual(rowAt(TEST_SEED, 1).l, rowAt(TEST_SEED, 2).l, 'the same pair twice'); assert.ok(kinds(3).includes(DIV) && kinds(3).includes(ADD));
  assert.ok(run.peak === COUNT_MAX && run.gate >= 10, `${run.peak} ${run.gate}`); assert.ok(auto(TEST_SEED, { worst: true }).t < run.t);
});

test('THE GOLDEN RUNS: two fixtures (a seed + its steering log + its presses) — the state hash every 600 ticks + the end, number for number', () => {
  assert.deepEqual(GOLD.runs.map(r => r.seed), [TEST_SEED, TOUR_SEED]);
  for (const G of GOLD.runs) { const seen = [], run = replay({ seed: G.seed, log: G.log, presses: G.presses, until: G.result.ticks, at: r => { if (r.t % 600 === 0) seen.push(hashOf(r)); } }); assert.deepEqual(seen, G.every600, G.seed); assert.deepEqual(resultOf(run), G.result); assert.equal(G.result.v, K.RULES); assert.ok(seen.length >= 5 && G.log.length > 40); }
});

test('A LIVE RUN = ITS REPLAY (its own log), whatever the thumb does — in every enemy\'s course, with a gun + a special; a log holds one change a tick, whole numbers only', () => {
  for (const [seed, count, gun, special] of [['p2-a', 1, 0, 0], ['p2-b', 60, 1, ROCKETS], [TEST_SEED, 1, 0, 0], [TOUR_SEED, 40, 1, ARC], [`${ONLY}ufo`, 90, 1, 0], [`${ONLY}brute`, 90, 1, ARC], [`${ONLY}rogues`, 90, 2, SHIELD], [`${ONLY}blob`, 90, 1, 0], [`${ONLY}rock`, 90, 2, ROCKETS], [`${ONLY}laser`, 90, 1, MEGA], [`${ONLY}steel`, 90, 1, 0], [`${ONLY}avalanche`, 90, 1, 0], [`${ONLY}both`, 90, 1, 0], [`${ONLY}door`, 90, 1, 0], ['p3b-ramp', 60, 1, MEGA], [COMBAT_SEED, 300, 1, MEGA]]) {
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
  const run = scene({ count: 90, gun: RIFLE, special: ARC, things: [{ k: ROCK, n: 30, y: 9000, w: ROCK_W, d: 900, v: 5 }, { k: UFO, n: 90, y: 12000, w: UF.w }], rows: [{ y: 12000, l: gate(SUB, 9), r: gate(MUL, 2) }] }); go(run, 20);
  const was = hashOf(run), same = (what, f) => { const q = structuredClone(run); f(q); assert.notEqual(hashOf(q), was, what); }; assert.equal(hashOf(structuredClone(run)), was);
  for (const k of ['v', 't', 'y', 'y0', 'bank', 'stops', 'dk', 'dl', 'x', 'cx', 'count', 'peak', 'gate', 'st', 'by', 'gun', 'mini', 'sp', 'spT', 'mk', 'rkT', 'arcT', 'fa', 'shots', 'hits', 'kills', 'ms', 'rain', 'wp', 'wt', 'wn', 'av', 'ae', 'an', 'ac', 'rg', 'rt', 'x2', 'rams', 'lost']) same(k, q => q[k]++);
  for (const k of ['id', 'k', 'y', 'x', 'w', 'd', 'v', 'dir', 'hp', 'n0', 'st', 'tm', 'ax', 'got', 'acc', 'turn', 'r', 'g', 'dr', 'sw']) same(`thing ${k}`, q => q.things[0][k]++);
  same('a gate\'s number', q => q.rows[0].l.n++); same('its sign', q => { q.rows[0].l.op = ADD; }); assert.equal(resultOf(run).v, K.RULES);
});

test('the engine is PURE: integers, no clock, no Math.random, nothing of the screen; the ceiling is 30 minutes; the enemies wait for their names', () => {
  for (const f of ['engine.js', 'fight.js', 'army.js', 'course.js', 'tuning.js', 'bot.js']) {
    const src = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    assert.doesNotMatch(src, /Math\.random|Date\b|performance|requestAnimationFrame|document|window|Math\.(sin|cos|tan|atan|pow|exp|log|hypot)/, f);
  }
  for (const f of ['engine.js', 'army.js']) assert.doesNotMatch(read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/Math\.floor\(a \/ b\)/, ''), / \/ /, 'the only division floors');
  const run = createRun({ seed: TOUR_SEED }); while (!isOver(run)) { steer(run, autopilot(run)); step(run); if (run.t % 97 === 0) for (const T of run.things) assert.ok([T.x, T.y, T.hp, T.w, T.d, T.got, T.acc].every(Number.isInteger)); }
  assert.equal(K.CEILING, 108000); assert.equal(ST_CEILING, 2); assert.equal(FP, 1000);
  assert.deepEqual(K.ENEMIES.map(e => [e.id, e.name]), [['blob', ''], ['ufo', ''], ['brute', ''], ['rogues', '']]);
});

test('EVERY PRINTED NUMBER has four digits at most: no gate asks for more than an army can ever be', () => {
  for (let s = 0; s < 40; s++) for (let i = 0; i < 150; i++) { const r = rowAt(`four-${s}`, i); if (r.l) for (const [op, n] of [r.l, r.r]) assert.ok(n <= COUNT_MAX, `${s} · ${i}: ${op} ${n}`); }
});
