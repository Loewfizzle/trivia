// BOT BLITZ — THE RULES (js/games/botblitz/engine.js · course.js · tuning.js · bot.js — docs/botblitz.md "THE RULES"): the gate maths, the pick by the centre, the
// width, the guns, a gate shot up, the vault, each enemy, the pods, the strays, the course as a pure function, the replay, and two GOLDEN RUNS (the state's
// hash every 600 ticks from ONE fixture). Every scene is stepped for real on a hand-built causeway (`scene`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, replay, applyGate, levelUp, canUp, halfWidth, reachOf, colsOf, isqrt, isOver, hashOf, resultOf, hpOf, ST_OUT, ST_CEILING } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { rowAt, TEST_SEED, TOUR_SEED, STRESS_SEED, COMBAT_SEED, ONLY, TEST_ROWS, TOUR_ROWS } from '../js/games/botblitz/course.js';
import { autopilot } from '../js/games/botblitz/bot.js';

const { TICK_HZ, FP, SPEED, START, COUNT_MAX, BODIES, LANE_HALF, BOT_HALF, GATE_FIRST, GATE_EVERY, ADD, SUB, MUL, DIV, GUN, HPU, GUNS, PISTOL, RIFLE, MINIGUN, BLOB, SNATCHER, TRIPOD, ROGUES, WALL, POD, STRAY, BY, SN, TR, ROCKETS, ARC, SHIELD, MAG, SPECIALS } = K;
const GOLD = JSON.parse(readFileSync(new URL('./fixtures/botblitz-golden.json', import.meta.url), 'utf8'));
const read = f => readFileSync(new URL(`../js/games/botblitz/${f}`, import.meta.url), 'utf8');

/** a run on an EMPTY causeway (the course is switched off): `things` + `rows` as the scene wants them */
function scene({ count = 100, gun = 0, special = 0, things = [], rows = [] } = {}) {
  const run = createRun({ seed: 'scene', count, gun, special });
  run.next = 1e6; run.rows = rows.map((r, i) => ({ i, shut: 0, ...r }));
  run.things = things.map((T, i) => ({ id: i + 1, x: 0, w: 1000, d: 300, n0: 0, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, ...T, hp: (T.n || 0) * HPU }));
  return run;
}
const gate = (op, n, need = 0) => ({ op, n, need: need * HPU, fill: 0, done: 0, shut: 0 });
/** steps it `n` ticks (or until it is over) → every event */
const go = (run, n, at = null) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; if (at) at(run); step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t }))); } return all; };
const of = (ev, k) => ev.filter(e => e.k === k);

test('THE GATE MATHS: + − × ÷ — ÷ floors, − under 1 is OUT, ÷ to nothing is OUT, never over 9,999; a gun gate leaves the count', () => {
  assert.equal(applyGate(10, ADD, 15), 25); assert.equal(applyGate(25, SUB, 5), 20);
  assert.equal(applyGate(7, MUL, 3), 21); assert.equal(applyGate(7, DIV, 2), 3, '÷ floors'); assert.equal(applyGate(99, DIV, 10), 9);
  assert.equal(applyGate(5, SUB, 5), 0, 'exactly nothing = OUT'); assert.equal(applyGate(5, SUB, 900), 0, 'never below 0'); assert.equal(applyGate(6, SUB, 5), 1, 'one bot is still an army');
  assert.equal(applyGate(3, DIV, 4), 0); assert.equal(applyGate(42, GUN, 1), 42);
  assert.equal(applyGate(5000, MUL, 3), COUNT_MAX); assert.equal(applyGate(9990, ADD, 500), COUNT_MAX); assert.equal(COUNT_MAX, 9999);
  assert.ok(K.isGood(ADD) && K.isGood(MUL) && K.isGood(GUN) && !K.isGood(SUB) && !K.isGood(DIV));
});

/** a run stood at `x` until its first pair is taken → that gate's event */
const firstGate = (seed, x, count = START) => { const run = createRun({ seed, count }); let e = null; steer(run, x); while (!e) { const ev = []; step(run, ev); e = ev.find(q => q.k === 'gate'); } return { e, run }; };
test('THE GATE IS TAKEN BY THE CENTRE at its line: left of the middle = left, right = right, a tie goes LEFT', () => {
  assert.equal(firstGate(TEST_SEED, -1).e.side, 0); assert.equal(firstGate(TEST_SEED, 0).e.side, 0, 'a tie goes left'); assert.equal(firstGate(TEST_SEED, 1).e.side, 1);
  const L = firstGate(TEST_SEED, 0), R = firstGate(TEST_SEED, 1), row = rowAt(TEST_SEED, 0);
  assert.equal(L.run.count, applyGate(START, ...row.l)); assert.equal(R.run.count, applyGate(START, ...row.r));
  assert.equal(L.run.t, Math.ceil(GATE_FIRST / SPEED), 'at the tick the centre reaches the line');
});

test('START AS ONE + THE SAFE OPENING: one bot; whatever you do, the first four pairs give, nothing takes; ten or more come out of a drawn one', () => {
  assert.equal(START, 1); assert.equal(createRun({ seed: 'x' }).count, 1);
  const end = GATE_FIRST + 3 * GATE_EVERY;
  for (const seed of [TOUR_SEED, ...Array.from({ length: 60 }, (_, i) => `s${i}`)]) {
    for (const x of [-900, 0, 900]) { const run = createRun({ seed }); steer(run, x); while (run.y < end) { step(run); assert.ok(run.st === 0 && run.count >= run.peak, `${seed} ${x}`); } assert.ok(run.count >= 10, `${seed}: ${run.count}`); }
    for (let i = 0; i < 4; i++) { const r = rowAt(seed, i); assert.ok([r.l, r.r].every(g => g[0] === ADD || g[0] === MUL)); assert.ok(r.things.every(T => T.k === STRAY)); }
  }
});

test('THE WIDTH: a whole number of the count alone, never narrower as it grows; past 300 it still grows, more slowly, up to 5,000 (nearly the whole lane); the edge never leaves the rails', () => {
  assert.equal(halfWidth(0), 0); assert.equal(halfWidth(1), BOT_HALF);
  let last = 0;
  for (let n = 1; n <= 6000; n += n < 400 ? 1 : 37) { const w = halfWidth(n); assert.ok(Number.isInteger(w) && w >= last, `${n}`); last = w; assert.equal(reachOf(n) + w, LANE_HALF); }
  assert.ok(halfWidth(300) < halfWidth(1000) && halfWidth(1000) < halfWidth(4812), 'a bigger army is a wider one');
  assert.ok(halfWidth(1000) - halfWidth(300) < halfWidth(300) - halfWidth(100), 'a slowing curve'); assert.equal(halfWidth(5000), halfWidth(COUNT_MAX));
  assert.ok(halfWidth(5000) > LANE_HALF * 0.9 && reachOf(COUNT_MAX) >= 400, 'it hardly dodges, but it still chooses its gate');
  assert.equal(BODIES, 300);
  for (const [n, r] of [[0, 0], [1, 1], [3, 1], [4, 2], [99, 9], [100, 10], [10465000, 3234]]) assert.equal(isqrt(n), r);
  const run = createRun({ seed: TEST_SEED, count: 100 });
  steer(run, 9e6); step(run); assert.equal(run.cx, reachOf(100)); steer(run, -9e6); step(run); assert.equal(run.cx, -reachOf(100));
});

test('THE GUNS + THE DAMAGE: the firing columns grow with the width (never over 12) × the gun; a wide army kills faster; nothing past the range', () => {
  assert.equal(colsOf(0), 0); assert.equal(colsOf(1), 1); let c = 0; for (const n of [1, 10, 50, 100, 300, 1000, 9999]) { assert.ok(colsOf(n) >= c); c = colsOf(n); } assert.equal(c, K.COLS);
  const secs = (count, gun) => { const run = scene({ count, gun, things: [{ k: BLOB, n: 400, y: 15000, w: 4200, d: 10 }] }), T = run.things[0], hp = T.hp; go(run, 30); return (hp - T.hp) / HPU / 0.5; };
  assert.equal(secs(1, PISTOL), GUNS[PISTOL].rate, 'one bot, one column: the gun\'s own rate a second');
  assert.equal(secs(300, RIFLE), colsOf(300) * GUNS[RIFLE].rate); assert.ok(secs(300, PISTOL) < secs(300, RIFLE) && secs(300, RIFLE) < secs(300, MINIGUN)); assert.ok(secs(50, RIFLE) < secs(300, RIFLE));
  const off = scene({ count: 1, things: [{ k: BLOB, n: 50, y: 12000, x: 3000, w: 500 }] }); go(off, 10); assert.equal(hpOf(off.things[0]), 50, 'beside its fire: not hit');
  const far = scene({ count: 300, things: [{ k: BLOB, n: 50, y: 40000 }] }); go(far, 10); assert.equal(hpOf(far.things[0]), 50, 'out of range');
});

test('A GUN GATE: the next level for good, the bots stay; the ones ahead move on; who has it finds its other gate there', () => {
  const at = scene({ count: 20, rows: [{ y: 600, l: { ...gate(GUN, RIFLE), gun: { max: RIFLE, alt: [ADD, 20] } }, r: gate(ADD, 1) }, { y: 1200, l: { ...gate(GUN, RIFLE), gun: { max: RIFLE, alt: [ADD, 20] } }, r: gate(ADD, 1) }] });
  steer(at, -100); const ev = of(go(at, 5), 'gate'); assert.deepEqual([ev[0].op, at.gun, at.count], [GUN, RIFLE, 20]); assert.deepEqual([at.rows[0].l.op, at.rows[0].l.n], [ADD, 20]);
  go(at, 6); assert.equal(at.count, 40); assert.equal(at.gun, RIFLE);
});

test('THE SHOOT-UP: fire on the side in front of you fills it; full = ONE level better, or less bad, and never again; a count that changed later never touches it', () => {
  assert.deepEqual([levelUp(ADD, 10), levelUp(MUL, 2), levelUp(SUB, 20), levelUp(DIV, 3)], [20, 3, 10, 2]);
  assert.ok(canUp(ADD, 5) && canUp(MUL, 2) && canUp(SUB, 2) && canUp(DIV, 3) && !canUp(DIV, 2) && !canUp(SUB, 1) && !canUp(GUN, 1));
  const run = scene({ count: 40, gun: RIFLE, rows: [{ y: 15000, l: gate(MUL, 2, 20), r: gate(ADD, 10, 20) }] });
  steer(run, 2500); const ev = go(run, 124), up = of(ev, 'up'); assert.equal(up.length, 1, 'one level only'); assert.deepEqual([up[0].side, up[0].op, up[0].was, up[0].n], [1, ADD, 10, 20]);
  assert.equal(run.rows[0].l.fill, 0, 'the other side was not in front of it'); assert.equal(run.rows[0].r.done, 1);
  const g = of(go(run, 3), 'gate')[0]; assert.deepEqual([g.n, g.to], [20, 60]); assert.equal(run.ups, 1);
  const deep = scene({ count: 300, gun: MINIGUN, rows: [{ y: 14000, l: gate(ADD, 1), r: gate(DIV, 3, 5) }] }); steer(deep, 900); go(deep, 60); assert.equal(deep.rows[0].r.n, 2, '÷3 → ÷2');
});

test('THE VAULT: shot down in time it opens the reward; shut, it takes a third (at least 3) + the reward stays shut', () => {
  const at = (n, count) => { const run = scene({ count, gun: RIFLE, things: [{ k: WALL, n, x: 2250, w: 2250, y: 12000, i: 0 }], rows: [{ y: 17200, l: gate(ADD, 5), r: { ...gate(MUL, 3), shut: 1 } }] }); steer(run, 900); return { run, ev: go(run, 150) }; };
  const open = at(40, 90); assert.equal(of(open.ev, 'down')[0].kind, WALL); assert.equal(open.run.count, 270, '× 3'); assert.equal(of(open.ev, 'smash').length, 0);
  const shut = at(9000, 90); assert.equal(of(shut.ev, 'smash')[0].n, 30); assert.equal(of(shut.ev, 'gate')[0].shut, 1); assert.equal(shut.run.count, 60);
  const few = at(9000, 3); assert.equal(few.run.st, ST_OUT); assert.equal(few.run.by, BY + WALL);
  const by = scene({ count: 90, things: [{ k: WALL, n: 9000, x: 2250, w: 2250, y: 3000, i: 0 }] }); steer(by, -900); go(by, 60); assert.equal(by.count, 90, 'on the other side: nothing');
});

test('THE BLOB + THE ROGUES trade 1 : 1 — only the part that meets the army; the rogues run at you and shrink as they are shot', () => {
  const wall = scene({ count: 100, things: [{ k: BLOB, n: 60, y: 900, w: 4200, d: 750 }] }); go(wall, 90); assert.ok(wall.count >= 40 && wall.count < 75, `the part in front of it: ${wall.count}`);
  const side = scene({ count: 40, things: [{ k: BLOB, n: 300, x: 3400, y: 900, w: 900, d: 750 }] }); steer(side, -2900); go(side, 90); assert.equal(side.count, 40, 'gone round');
  const all = scene({ count: 20, things: [{ k: BLOB, n: 900, y: 900, w: 4200, d: 750 }] }); go(all, 90); assert.deepEqual([all.st, all.by], [ST_OUT, BY + BLOB]);
  const ro = scene({ count: 60, gun: RIFLE, things: [{ k: ROGUES, n: 90, x: 1500, y: 20000, w: halfWidth(90), d: halfWidth(90) }] }), T = ro.things[0], w0 = T.w, x0 = T.x;
  go(ro, 40); assert.ok(20000 - T.y > 40 * 50, 'they run'); assert.ok(T.x < x0, 'towards you'); go(ro, 25); assert.ok(T.w < w0 && hpOf(T) < 90, 'fewer = narrower'); go(ro, 200); assert.equal(ro.things.length, 0); assert.ok(ro.count < 60);
});

test('THE SNATCHER: it locks its spot first (≥ 0.7 s to step out), lifts only what stands in the beam, and shot down it gives EVERY stolen bot back', () => {
  const mk = () => scene({ count: 200, gun: RIFLE, things: [{ k: SNATCHER, n: 5000, x: 0, y: 8000, w: SN.w }] });
  const a = mk(), ea = go(a, 175), warn = of(ea, 'warn')[0], first = of(ea, 'lift')[0];
  assert.ok(first.t - warn.t >= 0.7 * TICK_HZ, `${first.t - warn.t} ticks of warning`); const T = a.things[0]; assert.equal(T.got, 200 - a.count); assert.ok(T.got > 10);
  T.hp = 1; const d = of(go(a, 1), 'down')[0]; assert.equal(d.n, T.got); assert.equal(a.count, 200);
  const b = scene({ count: 30, gun: PISTOL, things: [{ k: SNATCHER, n: 5000, x: 0, y: 8000, w: SN.w }] });
  go(b, 175, r => { const t = r.things[0]; steer(r, t && t.st >= 2 ? (t.ax > 0 ? -3300 : 3300) : 0); }); assert.equal(b.count, 30, 'stepped out: nobody is taken');
  const gone = mk(); const eg = go(gone, 900); assert.equal(of(eg, 'gone').length, 1, 'it leaves in the end');
});

test('THE TRIPOD: the ring is locked first (≥ 0.7 s), the stomp takes its share of what stands in it, and it bursts into bots', () => {
  const run = scene({ count: 100, things: [{ k: TRIPOD, n: 9000, x: 0, y: 9000, w: TR.w, v: 25 }] }), ev = go(run, 125), w = of(ev, 'warn')[0], s = of(ev, 'stomp')[0];
  assert.ok(s.t - w.t >= 0.7 * TICK_HZ); assert.ok(s.n > 10 && s.n <= 40, `${s.n} of 100`); assert.equal(run.count, 100 - s.n);
  run.things[0].hp = 1; const d = of(go(run, 1), 'down'); if (d.length) assert.equal(d[0].n, 25); else { run.things[0].x = run.cx; const e = of(go(run, 3), 'down')[0]; assert.equal(e.n, 25); }
  const out = scene({ count: 20, things: [{ k: TRIPOD, n: 9000, x: 0, y: 9000, w: TR.w }] }); go(out, 125, r => steer(r, r.things[0] && r.things[0].st >= 2 ? (r.things[0].ax > 0 ? -3300 : 3300) : 0)); assert.equal(out.count, 20);
});

test('THE PODS: shot open, then touched = its special, one at a time, 8–10 s; THE STRAYS join by touch', () => {
  for (const s of SPECIALS.filter(Boolean)) { const t = s.ticks / TICK_HZ; assert.ok(t >= 8 && t <= 10, s.id); }
  const run = scene({ count: 60, gun: RIFLE, things: [{ k: POD, n: 10, y: 9000, w: 800, v: ROCKETS }] }), ev = go(run, 100), i = k => ev.findIndex(e => e.k === k);
  assert.ok(i('down') >= 0 && i('special') > i('down')); assert.equal(run.sp, ROCKETS);
  const swap = scene({ count: 60, special: ARC, things: [{ k: POD, n: 0, st: 1, y: 300, d: 0, w: 800, v: SHIELD }] }); go(swap, 3); assert.equal(swap.sp, SHIELD, 'the new one replaces it');
  const end = scene({ special: SHIELD }); const es = go(end, SPECIALS[SHIELD].ticks); assert.equal(es.at(-1).k, 'spent'); assert.equal(end.sp, 0);
  const st = scene({ count: 60, things: [{ k: STRAY, x: 3900, y: 3000, w: 480, v: 15 }] }); steer(st, 9000); go(st, 60); assert.equal(st.count, 75);
  const no = scene({ count: 60, things: [{ k: STRAY, x: 3900, y: 3000, w: 480, v: 15 }] }); steer(no, -9000); go(no, 60); assert.equal(no.count, 60);
});

test('EACH SPECIAL does its own thing: a volley of three with splash · the arc jumps to three · the shield loses nobody · the pull brings the far strays in', () => {
  const things = [{ k: BLOB, n: 900, y: 12000, x: -500, w: 600 }, { k: BLOB, n: 900, y: 13000, x: 900, w: 600 }, { k: BLOB, n: 900, y: 14500, x: 0, w: 600 }], left = (special, n = 64) => { const r = scene({ count: 60, special, things }); const ev = go(r, n); return { ev, r, lost: r.things.map(T => 900 - hpOf(T)) }; };
  const none = left(0).lost, rk = left(ROCKETS), ar = left(ARC);
  assert.equal(of(rk.ev, 'boom').length, 6, 'two volleys of three in a second'); assert.ok(rk.lost.every((v, i) => v > none[i])); assert.ok(ar.lost.every((v, i) => v > none[i]) && ar.lost[0] > ar.lost[2]);
  const wall = { k: BLOB, n: 80, y: 900, w: 4200, d: 750 }, sh = scene({ count: 100, special: SHIELD, things: [wall] }), es = go(sh, 90); assert.equal(sh.count, 100); assert.ok(of(es, 'burst').length > 0); assert.equal(sh.things.length, 0);
  const beam = scene({ count: 100, special: SHIELD, things: [{ k: SNATCHER, n: 9000, y: 8000, w: SN.w }, { k: TRIPOD, n: 9000, y: 9000, w: TR.w }] }); go(beam, 180); assert.equal(beam.count, 100, 'the beam + the stomp do nothing');
  const far = { k: STRAY, x: -3900, y: 14000, w: 480, v: 20 }, at = special => { const r = scene({ count: 40, special, things: [far] }); steer(r, 2000); go(r, 130); return r.count; }; assert.equal(at(MAG), 60); assert.equal(at(0), 40);
});

test('THE COURSE is a pure (seed, index) function: any order, the same beat; a pair a 2.5–3 s; frozen; every drawn beat well formed', () => {
  const a = [40, 3, 0, 17].map(i => JSON.stringify(rowAt('x', i))), b = [17, 0, 3, 40].map(i => JSON.stringify(rowAt('x', i))).reverse();
  assert.deepEqual(a, b); assert.notDeepEqual([4, 5, 6, 7].map(i => rowAt('x', i)), [4, 5, 6, 7].map(i => rowAt('y', i)));
  for (let i = 0; i < 300; i++) {
    const r = rowAt('z', i); assert.equal(r.y, GATE_FIRST + i * GATE_EVERY); assert.equal(!r.l, !r.r);
    for (const g of [r.l, r.r]) if (g) { assert.ok([ADD, SUB, MUL, DIV, GUN].includes(g[0]) && Number.isInteger(g[1]) && g[1] >= 1); if (g[0] === MUL || g[0] === DIV) assert.ok(g[1] >= 2); }
    for (const T of r.things) assert.ok(Object.values(T).every(Number.isInteger) && T.k >= BLOB && T.k <= STRAY && Math.abs(T.x) <= LANE_HALF, `${i}`);
    assert.ok(r.things.filter(T => T.k === SNATCHER || T.k === TRIPOD).length <= 1, 'one that stays at a time');
  }
  const s = GATE_EVERY / SPEED / TICK_HZ; assert.ok(s >= 2.5 && s <= 3, `${s}`);
  assert.deepEqual(rowAt(STRESS_SEED, 7).l.slice(0, 2), [MUL, 2]);
  for (const [k, e] of [[BLOB, 'blob'], [SNATCHER, 'snatcher'], [TRIPOD, 'tripod'], [ROGUES, 'rogues']]) { const seen = new Set(); for (let i = 0; i < 40; i++) for (const T of rowAt(ONLY + e, i).things) seen.add(T.k); assert.deepEqual([...seen], [k], e); }
  const all = new Set(); for (let i = 0; i < 6; i++) for (const T of rowAt(COMBAT_SEED, i).things) all.add(T.k); assert.deepEqual([...all].sort(), [BLOB, SNATCHER, TRIPOD, ROGUES, WALL, POD, STRAY], 'the combat proof holds everything');
});

const auto = (seed, opt) => { const run = createRun({ seed }); while (!isOver(run)) { if (opt !== null) steer(run, autopilot(run, opt)); step(run); } return run; };
test('THE TOUR (~2 min): each new thing alone first, then the mixes; the careful bot gets far, who does nothing dies early — but never in the opening', () => {
  const first = {}, solo = k => { for (let i = 0; i < TOUR_ROWS; i++) if (rowAt(TOUR_SEED, i).things.some(T => T.k === k)) return i; };
  for (const k of [BLOB, SNATCHER, TRIPOD, ROGUES]) { const i = first[k] = solo(k); assert.ok(rowAt(TOUR_SEED, i).things.every(T => T.k === k), 'alone the first time'); }
  assert.ok(first[BLOB] < first[SNATCHER] && first[SNATCHER] < first[TRIPOD] && first[TRIPOD] < first[ROGUES]);
  const guns = [], pods = new Set(); for (let i = 0; i < TOUR_ROWS; i++) { const r = rowAt(TOUR_SEED, i); for (const g of [r.l, r.r]) if (g && g[0] === GUN) guns.push(g[1]); for (const T of r.things) if (T.k === POD) pods.add(T.v); }
  assert.deepEqual(guns, [RIFLE, MINIGUN]); assert.deepEqual([...pods].sort(), [ROCKETS, ARC, SHIELD, MAG]);
  const len = (GATE_FIRST + (TOUR_ROWS - 1) * GATE_EVERY) / SPEED / TICK_HZ; assert.ok(len > 105 && len < 135, `${len} s`);
  const good = auto(TOUR_SEED).t / TICK_HZ, none = auto(TOUR_SEED, null).t / TICK_HZ;
  assert.ok(good > 100, `careful: ${good} s`); assert.ok(none > 11 && none < 60, `nothing: ${none} s`);
  const med = opt => { const L = Array.from({ length: 41 }, (_, i) => auto(`r${i}`, opt).t / TICK_HZ).sort((p, q) => p - q); return [L[0], L[20]]; }, [gm, g5] = med(), [nm, n5] = med(null);
  assert.ok(g5 > 1.8 * n5, `the middle run: ${g5} s against ${n5} s`); assert.ok(gm > 40 && nm > (GATE_FIRST + 3 * GATE_EVERY) / SPEED / TICK_HZ, 'nobody dies in the safe opening');
});

test('P1\'s COURSE, from one: + against × twice, the ÷ trap, past 300, nearly gone, the end', () => {
  const run = auto(TEST_SEED), kinds = i => [rowAt(TEST_SEED, i).l, rowAt(TEST_SEED, i).r].map(g => g[0]);
  assert.deepEqual([kinds(1), kinds(2)], [[MUL, ADD], [MUL, ADD]]); assert.deepEqual(rowAt(TEST_SEED, 1).l, rowAt(TEST_SEED, 2).l, 'the same pair twice'); assert.ok(kinds(3).includes(DIV) && kinds(3).includes(ADD));
  assert.ok(run.peak > 4000 && run.gate === TEST_ROWS && run.st === ST_OUT); assert.ok(auto(TEST_SEED, { worst: true }).t < run.t);
});

test('THE GOLDEN RUNS: two fixtures (a seed + its steering log) — the state hash every 600 ticks + the end, number for number', () => {
  assert.deepEqual(GOLD.runs.map(r => r.seed), [TEST_SEED, TOUR_SEED]);
  for (const G of GOLD.runs) { const seen = [], run = replay({ seed: G.seed, log: G.log, at: r => { if (r.t % 600 === 0) seen.push(hashOf(r)); } }); assert.deepEqual(seen, G.every600, G.seed); assert.deepEqual(resultOf(run), G.result); assert.ok(seen.length >= 5 && G.log.length > 40); }
});

test('A LIVE RUN = ITS REPLAY (its own log), whatever the thumb does — in every enemy\'s course, with a gun + a special; a log holds one change a tick, whole numbers only', () => {
  for (const [seed, count, gun, special] of [['p2-a', 1, 0, 0], ['p2-b', 60, 1, ROCKETS], [TEST_SEED, 1, 0, 0], [TOUR_SEED, 40, 1, ARC], [`${ONLY}snatcher`, 90, 1, 0], [`${ONLY}tripod`, 90, 1, MAG], [`${ONLY}rogues`, 90, 2, SHIELD], [`${ONLY}blob`, 90, 1, 0]]) {
    const live = createRun({ seed, count, gun, special });
    let k = 7;
    while (!isOver(live) && live.t < 5000) { k = (k * 1103515245 + 12345) & 0x7fffffff; if (k % 5 === 0) steer(live, (k % 9001) - 4500 + 0.4); if (k % 3 === 0) steer(live, autopilot(live)); step(live); }
    const back = replay({ seed, count, gun, special, log: live.log, until: live.t });
    assert.equal(hashOf(back), hashOf(live), seed);
    live.log.forEach(([t, x], i) => assert.ok(Number.isInteger(t) && Number.isInteger(x) && (!i || t > live.log[i - 1][0])));
  }
  const over = replay({ seed: STRESS_SEED, until: 400 }); assert.equal(over.t, 400);
});

test('the engine is PURE: integers, no clock, no Math.random, nothing of the screen; the ceiling is 30 minutes; the enemies wait for their names', () => {
  for (const f of ['engine.js', 'course.js', 'tuning.js', 'bot.js']) {
    const src = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    assert.doesNotMatch(src, /Math\.random|Date\b|performance|requestAnimationFrame|document|window|Math\.(sin|cos|tan|atan|pow|exp|log|hypot)/, f);
  }
  assert.doesNotMatch(read('engine.js').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/Math\.floor\(a \/ b\)/, ''), / \/ /, 'the only division floors');
  const run = createRun({ seed: TOUR_SEED }); while (!isOver(run)) { steer(run, autopilot(run)); step(run); if (run.t % 97 === 0) for (const T of run.things) assert.ok([T.x, T.y, T.hp, T.w, T.d, T.got, T.acc].every(Number.isInteger)); }
  assert.equal(K.CEILING, 108000); assert.equal(ST_CEILING, 2); assert.equal(FP, 1000);
  assert.deepEqual(K.ENEMIES.map(e => [e.id, e.name]), [['blob', ''], ['snatcher', ''], ['tripod', ''], ['rogues', '']]);
});
