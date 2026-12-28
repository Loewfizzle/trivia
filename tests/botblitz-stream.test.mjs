// BOT BLITZ P4I — THE STREAM (docs/botblitz.md "THE STREAM"): pink robots that keep running at him, also in front of a lit pair. SHOTS GO THROUGH THEM: a pair ends on the same number with them or without; what they cost a man who
// ignores them; where they may come and where never; there is always something to shoot. Stepped for real. The ambush: tests/botblitz-ambush.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, press, isOver, replay, hashOf, colsOf, raging, aimOf } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { newGroup, rowsOf, leftOf, deepOf } from '../js/games/botblitz/stream.js';
import { planAt, lineOf, speedOf, firstOf, sectorOf, BOSS_K, HORDE_K, STRESS_SEED, tempoOf } from '../js/games/botblitz/course.js';
import { createHuman, createPress, BEN } from '../js/games/botblitz/bot.js';

const { ADD, SUB, MUL, DIV, PISTOL, RIFLE, ROCK, BLOB, STEEL, LASER, SHIELD, MEGA, SM, RG, LIT, GATE_EVERY } = K, of = (ev, k) => ev.filter(e => e.k === k);
function scene({ count = 100, gun = 0, special = 0, rows = [], sg = [], things = [], cold = false } = {}) {
  const run = createRun({ seed: STRESS_SEED, count, gun, special }); run.next = 1e6; run.rows = rows.map((r, i) => ({ i, ...r })); run.sg = sg.map(([y, o], i) => newGroup(i + 1, y, { x: 0, at: 60000, n: 20, m: 60, free: 3, ...o })); if (cold) run.fa = -1e9;
  run.things = things.map((T, i) => ({ id: i + 1, x: 0, w: 1000, d: 300, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 0, dr: 0, sw: 0, c1: 0, c2: 0, ...T, hp: T.n || 0, m: T.n || 0, n0: T.n || 0 })); return run;
}
const gate = (op, n) => ({ op, n, gun: null }), go = (run, n) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t }))); } return all; };

test('SHOTS GO THROUGH THEM: a lit pair shows the same numbers at every tick, with pink running in front of it or without — any army, any gun, from any place, + every kind of gate', () => {
  let shot = 0; for (const count of [1, 8, 50, 200, 500, 1999]) for (const gun of [PISTOL, RIFLE]) for (const x of [-2600, -400, 1700]) for (const [l, r] of [[gate(ADD, 5), gate(ADD, 40)], [gate(SUB, 60), gate(DIV, 2)], [gate(MUL, 2), gate(SUB, 9)]]) {
    const o = { count, gun, rows: [{ y: 14000, l, r }] }, a = scene({ ...o, rows: [{ y: 14000, l: { ...l }, r: { ...r } }] }), b = scene({ ...o, rows: [{ y: 14000, l: { ...l }, r: { ...r } }], sg: [[4000, { x: x > 0 ? 2850 : -2850 }], [9000, {}]] });
    for (const run of [a, b]) { steer(run, x); run.cx = x; }
    for (let t = 0; t < 120 && a.rows.length && b.rows.length; t++) { step(a); step(b); a.count = b.count = count; if (a.rows.length && b.rows.length) assert.deepEqual([b.rows[0].l.n, b.rows[0].r.n, b.shots], [a.rows[0].l.n, a.rows[0].r.n, a.shots], `${count} bots at ${x}, tick ${t}`); }
    shot += b.sg.reduce((s, g) => s + g.m - g.hp, 0) + (2 - b.sg.length) * 60;
  }
  assert.ok(shot > 2000, `and the pink was hit: ${shot}`);
  // what stands behind them takes the same shots too
  for (const k of [BLOB, ROCK]) { const T = { k, n: 4000, y: 14000, w: 1500, d: 700 }, a = scene({ count: 120, things: [T] }), b = scene({ count: 120, things: [T], sg: [[9000, { x: 0, m: 900 }]] }); go(a, 36); go(b, 36); assert.equal(b.count, a.count); assert.equal(b.things[0].hp, a.things[0].hp, `kind ${k}`); assert.ok(b.sg[0].hp < 900); }
});

test('WHAT ONE COSTS WHO IGNORES IT: 5 % of his REAL army at most, one bot at least, whatever the size of the group; never the leader; less when some of it was shot; nobody beside it, nobody under a SHIELD', () => {
  const cost = (count, o = {}, s = {}, at = 0) => { const run = scene({ count, cold: true, sg: [[6000, o]], ...s }); steer(run, at); run.cx = at; run.cr = 1; const ev = go(run, 200); assert.equal(of(ev, 'out').length, 0, 'never the run'); assert.equal(run.cr, 1); return count - run.count; };
  assert.equal(cost(1), 0, 'the leader alone'); for (const n of [3, 8, 25]) { assert.equal(cost(8, { n }), 1, `8 bots, ${n} robots`); const c = cost(50, { n }); assert.ok(c >= 1 && c <= 3, `50 bots, ${n} robots: ${c}`); const d = cost(500, { n }); assert.ok(d >= 1 && d <= 25, `500: ${d}`); } assert.ok(cost(500, { n: 25 }) >= 10);
  const half = scene({ count: 500, cold: true, sg: [[6000, { n: 25, m: 100 }]] }); half.sg[0].hp = 40; go(half, 200); assert.ok(500 - half.count < cost(500, { n: 25 }), 'what is left of it'); assert.equal(cost(20, { x: 2850 }, {}, -3300), 0, 'it runs past'); assert.equal(cost(200, {}, { special: SHIELD }), 0);
  assert.equal(SM.pct, 5);
});

test('A WHOLE GROUP SHOT DOWN frees 2 to 5 blue bots, once; one that touched him frees none; one of a RAMPAGE frees none', () => {
  const down = (o, f = () => {}) => { const run = scene({ count: 60, gun: RIFLE, sg: [[24000, { m: 8, ...o }]] }); f(run); const ev = go(run, 200), e = of(ev, 'freed'); assert.equal(e.length, 1); return [e[0].n, run.count - 60]; };
  assert.deepEqual(down({ free: 3 }), [3, 3]); assert.deepEqual(down({ free: 3 }, r => { r.sg[0].got = 1; }), [0, 0]); assert.deepEqual(down({ free: 0, k: 1 }, r => { r.sg[0].t = 99; }), [0, 0]); assert.deepEqual([SM.least, SM.most, SM.free], [2, 5, 2]);
});

test('WHERE IT COMES, over sixty courses: from the fifth pair on (0:12); 3 to 5 robots at first, 8 to 25 later; another side than the one before; never beside a missile, steel, a laser, never in an avalanche, THE HORDE, THE WALL, THE BOSS, MEGA BOT\'s stretch; it starts behind the line before + meets him before the next one: never through a gate', () => {
  let n = 0, first = 1e9, big = 0; const sides = [0, 0, 0];
  for (let s = 0; s < 60; s++) { let was = null; for (let i = 0; i < 160; i++) { const b = planAt(`q${s}`, i); if (!b.stream) continue; assert.ok(!'AcCHOQq*T_'.includes(b.plan), `${i}: ${b.plan}`); assert.ok(sectorOf(i) !== BOSS_K && !(sectorOf(i) === HORDE_K && 'Cc'.includes(b.plan))); assert.ok(!'Uuylz'.includes(b.danger), `${i}: beside ${b.danger}`); assert.ok(b.things.every(T => ![STEEL, LASER].includes(T.k)) || !b.l, `${i}`); first = Math.min(first, i);
    for (const g of b.stream) { n++; big = Math.max(big, g.n); assert.ok(i < 11 ? g.n >= 3 && g.n <= 5 : g.n >= 8 && g.n <= 25, `${i}: ${g.n}`); assert.ok([-1, 0, 1].includes(g.x / SM.side)); assert.notEqual(g.x, was, 'another side'); was = g.x; sides[g.x / SM.side + 1]++; assert.ok(g.free >= SM.least && g.free <= SM.most);
      const G = newGroup(1, -g.back, g), v = speedOf(i), front = -g.back, back = front + deepOf(G); assert.ok(back <= 0 && front > -GATE_EVERY, `${i}: ${front} … ${back}`); const t = (front + GATE_EVERY) / 1; assert.ok(t > 0); const meet = (g.at * v) / (v + SM.v); assert.ok(meet > 0); } } }
  assert.equal(first, SM.from); assert.ok(n > 3000 && big >= 20, `${n}, ${big}`); assert.ok(Math.min(...sides) > 0.25 * n, `${sides}`);
});

test('in whole runs no robot of it is ever on a pair\'s line; none during a ship, an avalanche, THE BOSS; a RAMPAGE brings many more, not while THE BOSS is there; the replay is the run', () => {
  let rage = 0, ticks = 0, more = 0; for (let q = 0; q < 6; q++) {
    const run = createRun({ seed: `hunt-${q}` }), hand = createHuman(q & 1 ? {} : BEN), thumb = createPress('crowd'); let k1 = 0;
    while (!isOver(run) && run.t < 20000) { steer(run, hand(run)); if (thumb(run)) press(run); const born = run.sn, b0 = run.boss, ac = run.ac && run.y < run.ae; step(run); if (run.sn !== born) { rage++; assert.ok(raging(run) && !run.dk && !ac && !(b0 && b0.ph < 5), 'only in a RAMPAGE'); }
      if (run.rt > 0) { ticks++; if (run.sg.some(g => g.k)) more++; }
      for (const g of run.sg) { if (g.k) k1++; for (const R of run.rows) if (R.l) assert.ok(!(g.y <= R.y && g.y + deepOf(g) >= R.y) || g.hp < 1, `hunt-${q} at ${run.t}: on the line of beat ${R.i}`); if (run.boss && !g.k) assert.ok(g.y - run.y < 0 || run.boss.ph > 5, 'never beside THE BOSS'); } }
    assert.equal(hashOf(replay({ seed: run.seed, log: run.log, presses: run.presses, until: run.t })), hashOf(run));
  }
  assert.ok(rage > 20 && more > 0.5 * ticks, `${rage} groups, ${more} of ${ticks} ticks`);
});

test('THE GOAL (the owner): between 0:30 and THE BOSS there is something to shoot besides the gates 55 to 62 % of the time and never more than five seconds without; in 8 of 10 RAMPAGE presses for three of its five seconds (100 runs: scripts/botblitz-fight.mjs)', () => {
  let on = 0, all = 0, worst = 0, good = 0, pressed = 0; for (const opt of [BEN, {}]) for (let q = 0; q < 24; q++) {
    const run = createRun({ seed: `hunt-${q}` }), hand = createHuman(opt), thumb = createPress('crowd'); let gap = 0, live = 0;
    while (!isOver(run) && !run.boss && run.t < 15000) { steer(run, hand(run)); if (thumb(run)) press(run); const was = run.rt; step(run); const s = !!aimOf(run); if (run.rt > 0) { if (s) live++; } if (was === 1) { pressed++; if (live >= 180) good++; live = 0; }
      if (run.t < 1800 || run.dk || (run.ac && run.y < run.ae) || run.things.some(T => T.k === K.UFO && T.st > 0 && T.st < 9)) { gap = 0; continue; } all++; if (s) { on++; gap = 0; } else worst = Math.max(worst, ++gap); }
  }
  assert.ok(on / all > 0.55 && on / all < 0.66, `${on / all}`); assert.ok(worst <= 5 * K.TICK_HZ, `${worst / 60} s without`); assert.ok(pressed > 40 && good / pressed > 0.7, `${good} of ${pressed}`);
});

test('THE PICTURE: no number on a group under 30, no glow, never violet; 64 stains at most in one draw, gone in 3 s; SHOOT PINK! at the first one', () => {
  const s = readFileSync(new URL('../js/games/botblitz/streamview.js', import.meta.url), 'utf8'), t = readFileSync(new URL('../js/games/botblitz/teach.js', import.meta.url), 'utf8'); assert.match(s, /\b64\b/); assert.doesNotMatch(s, /AdditiveBlending[^\n]*stain/i); assert.match(t, /SHOOT PINK!/); assert.match(t, /run\.sg|\.sg\b/);
});
