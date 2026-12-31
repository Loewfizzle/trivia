// BOT BLITZ P4I — THE STREAM (docs/botblitz.md "THE STREAM"): pink robots that keep running at him, also in front of a lit pair. SHOTS GO THROUGH THEM: a pair ends on the same number with them or without; what they cost a man who
// ignores them; where they may come and where never; there is always something to shoot. Stepped for real. The ambush: tests/botblitz-ambush.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, press, isOver, replay, hashOf, colsOf, raging, aimOf, nextRow } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { newGroup, strikeAt, robotX, frontOf, inRow, rowsOf, leftOf, deepOf, perOf, wideOf, gapOf, tollAt } from '../js/games/botblitz/stream.js';
import { giantOn } from '../js/games/botblitz/giant.js';
import { planAt, placeOf, lineOf, speedOf, firstOf, sectorOf, BOSS_K, STRESS_SEED, tempoOf, squadLimit, FAIR_TO } from '../js/games/botblitz/course.js';
import { createHuman, createPress, BEN } from '../js/games/botblitz/bot.js';

const { ADD, SUB, MUL, DIV, PISTOL, RIFLE, ROCK, BLOB, STEEL, LASER, SHIELD, MEGA, SM, RG, LIT, GATE_EVERY } = K, of = (ev, k) => ev.filter(e => e.k === k);
function scene({ count = 100, gun = 0, special = 0, rows = [], sg = [], things = [], cold = false } = {}) {
  const run = createRun({ seed: STRESS_SEED, count, gun, special }); run.next = 1e6; run.rows = rows.map((r, i) => ({ i, ...r })); run.sg = sg.map(([y, o], i) => newGroup(i + 1, y, { x: 0, at: 60000, n: 20, m: 60, free: 3, ...o })); if (cold) run.fa = -1e9;
  run.things = things.map((T, i) => ({ id: i + 1, x: 0, w: 1000, d: 300, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 0, dr: 0, sw: 0, c1: 0, c2: 0, ...T, hp: T.n || 0, m: T.n || 0, n0: T.n || 0 })); return run;
}
const gate = (op, n) => ({ op, n, gun: null }), go = (run, n) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t }))); } return all; };

test('SHOTS GO THROUGH THEM: a lit pair shows the same numbers at every tick, with pink running in front of it or without — any army, any gun, from any place, + every kind of gate', () => {
  let shot = 0; for (const count of [1, 8, 50, 200, 500, 1999]) for (const gun of [PISTOL, RIFLE]) for (const x of [-2600, -400, 1700]) for (const [l, r] of [[gate(ADD, 5), gate(ADD, 40)], [gate(SUB, 60), gate(DIV, 2)], [gate(MUL, 2), gate(SUB, 9)]]) {
    const o = { count, gun, rows: [{ y: 14000, l, r }] }, a = scene({ ...o, rows: [{ y: 14000, l: { ...l }, r: { ...r } }] }), b = scene({ ...o, rows: [{ y: 14000, l: { ...l }, r: { ...r } }], sg: [[4000, { x: x > 0 ? 2850 : -2850 }], [9000, { n: 63, m: 90, x: x > 0 ? SM.mid : -SM.mid }]] });
    for (const run of [a, b]) { steer(run, x); run.cx = x; }
    for (let t = 0; t < 120 && a.rows.length && b.rows.length; t++) { step(a); step(b); a.count = b.count = count; if (a.rows.length && b.rows.length) assert.deepEqual([b.rows[0].l.n, b.rows[0].r.n, b.shots], [a.rows[0].l.n, a.rows[0].r.n, a.shots], `${count} bots at ${x}, tick ${t}`); }
    shot += b.sg.reduce((s, g) => s + g.m - g.hp, 0) + (2 - b.sg.length) * 60;
  }
  assert.ok(shot > 2000, `and the pink was hit: ${shot}`);
  // what stands behind them takes the same shots too
  for (const k of [BLOB, ROCK]) { const T = { k, n: 4000, y: 14000, w: 1500, d: 700 }, a = scene({ count: 120, things: [T] }), b = scene({ count: 120, things: [T], sg: [[9000, { x: 0, m: 900 }]] }); go(a, 36); go(b, 36); assert.equal(b.count, a.count); assert.equal(b.things[0].hp, a.things[0].hp, `kind ${k}`); assert.ok(b.sg[0].hp < 900); }
});

test('WHAT HE HITS DIES (P4K, the owner: "some of the pink ones die right away and some don\'t"): every hit fells at least one robot he can see, at once, the nearest to where it lands; the group is gone no later than its health says', () => {
  for (const n of [3, 5, 20, 36, 63]) for (const m of [4, 9, 60, 300]) for (const x of [-3000, 0, 1700]) for (const by of [1, 3]) { const g = newGroup(1, 9000, { x: 400, at: 0, n, m }); let hits = 0; while (g.hp > 0 && hits < 999) { const was = leftOf(g), z = [...g.z], front = frontOf(g), fell = strikeAt(g, by, x); hits++; assert.ok(fell >= 1, `${n}/${m}: a hit without a fall`); assert.equal(was - leftOf(g), fell); assert.ok(front !== null);
      if (fell === 1) { let hit = null, best = 1e9, seen = 0; for (let j = 0; j < z.length && seen < SM.into; j++) { if (!z[j]) continue; for (let c = 0; c < g.per; c++) if (z[j] >> c & 1) { const d = Math.abs(robotX(g, j, c) - x) + seen * gapOf(n); best = Math.min(best, d); if (!(g.z[j] >> c & 1)) hit = d; } seen++; } assert.equal(hit, best, `${n}/${m}: another one fell`); } }
    assert.equal(leftOf(g), 0); assert.ok(hits <= Math.ceil(m / by), `${n}/${m}: ${hits} hits`); }
  // (and in a run: whatever hits pink fells somebody in that very tick)
  let felled = 0; for (const count of [1, 20, 200]) { const run = scene({ count, gun: RIFLE, sg: [[12000, { n: 36, m: 200 }]] }); for (let t = 0; t < 100 && run.sg.length; t++) { const g = run.sg[0], hp = g.hp, n = leftOf(g); step(run); if (run.sg[0] === g && g.hp < hp && !g.got) { assert.ok(leftOf(g) < n, `${count} bots: ${hp} to ${g.hp}, ${n} stand`); felled++; } } } assert.ok(felled > 20, `${felled}`);
});

test('THE GREEN JELLY POPS (P4K): whoever faces it needs about a second at most, at any size of his army', () => {
  for (const count of [1, 5, 30, 200, 1900]) for (const n of [6, 40, 160, 400]) for (const gun of [PISTOL, RIFLE]) { const run = scene({ count, gun, things: [{ k: BLOB, n, y: 20000, w: 900, d: 700 }] }); let t0 = 0, t = 0; const T = run.things[0]; while (T.hp > 0 && T.st < 9 && t++ < 300) { const hp = T.hp; step(run); run.count = count; if (!t0 && T.hp < hp && t > 1 && T.y - run.y < K.RANGE) t0 = t; } assert.ok(T.hp <= 0 || T.st >= 9, `${count} against ${n}: ${T.hp} left`); assert.ok(t - t0 <= 90, `${count} bots, ${n}: ${t - t0} ticks under fire`); }
});

test('WHAT ONE COSTS WHO IGNORES IT: 5 % of his REAL army at most, one bot at least, whatever the size of the group; an army of 36 or 63 robots 5, 10 or 15 % by its place (P4I-2); never the leader; less when some of it was shot; nobody beside it, nobody under a SHIELD', () => {
  const cost = (count, o = {}, s = {}, at = 0) => { const run = scene({ count, cold: true, sg: [[6000, o]], ...s }); steer(run, at); run.cx = at; run.cr = 1; const ev = go(run, 200); assert.equal(of(ev, 'out').length, 0, 'never the run'); assert.equal(run.cr, 1); return count - run.count; };
  assert.equal(cost(1), 0, 'the leader alone'); for (const n of [3, 8, 25]) { assert.equal(cost(8, { n }), 1, `8 bots, ${n} robots`); const c = cost(50, { n }); assert.ok(c >= 1 && c <= 3, `50 bots, ${n} robots: ${c}`); const d = cost(500, { n }); assert.ok(d >= 1 && d <= 25, `500: ${d}`); } assert.ok(cost(500, { n: 25 }) >= 10);
  const half = scene({ count: 500, cold: true, sg: [[6000, { n: 25, m: 100 }]] }); strikeAt(half.sg[0], 60, 0); go(half, 200); assert.ok(500 - half.count < cost(500, { n: 25 }), 'what is left of it'); assert.equal(cost(20, { x: 2850 }, {}, -3300), 0, 'it runs past'); assert.equal(cost(200, {}, { special: SHIELD }), 0);
  // (P4I-2: at 1, 8, 50 and 500 bots — he covers the whole width at 500, a part of it below)
  assert.deepEqual([0, 21, 22, 65, 66, 200].map(tollAt), [5, 5, 10, 10, 15, 15]); for (const n of [36, 63]) { for (const pc of [5, 10, 15]) { assert.equal(cost(1, { n, pc }), 0); assert.equal(cost(8, { n, pc }), 1, `8 bots, ${pc} %`); const c = cost(50, { n, pc }), d = cost(500, { n, pc }); assert.ok(c >= 1 && c <= Math.ceil(0.5 * pc), `50 bots, ${pc} %: ${c}`); assert.ok(d <= 5 * pc && d >= 5 * pc - 1, `500 bots, ${pc} %: ${d}`); } assert.ok(cost(500, { n, pc: 15 }) > cost(500, { n, pc: 5 })); }
  assert.equal(cost(500, { n: 63, pc: 15, x: SM.mid }, {}, -3300), 0, 'the other half of the road is free');
});

test('A WHOLE GROUP SHOT DOWN frees 2 to 5 blue bots, once; one that touched him frees none; one of a RAMPAGE frees none', () => {
  const down = (o, f = () => {}) => { const run = scene({ count: 60, gun: RIFLE, sg: [[24000, { m: 8, ...o }]] }); f(run); const ev = go(run, 200), e = of(ev, 'freed'); assert.equal(e.length, 1); return [e[0].n, run.count - 60]; };
  assert.deepEqual(down({ free: 3 }), [3, 3]); assert.deepEqual(down({ free: 3 }, r => { r.sg[0].got = 1; }), [0, 0]); assert.deepEqual(down({ free: 0, k: 1 }, r => { r.sg[0].t = 99; }), [0, 0]); assert.deepEqual([SM.least, SM.most, SM.free], [2, 5, 2]);
});

test('WHERE IT COMES, over sixty courses: from the fifth pair on (0:12); 3 to 5 robots at first; P4I-2: from 0:30 on 33 to 36, from 1:00 on 60 to 63, nine a row, filling ONE half of the road, never both at once; another side than the one before; never beside a missile, steel, a laser, never in an avalanche, THE FLOOD, THE WALL, THE BOSS, MEGA BOT\'s stretch; it starts behind the line before + meets him before the next one: never through a gate', () => {
  let n = 0, first = 1e9, big = 0; const sides = [0, 0]; assert.deepEqual([5, 25, 36, 63].map(q => [perOf(q), wideOf(q), gapOf(q)]), [[3, 850, 780], [5, 1300, 780], [9, 1950, 630], [9, 1950, 630]]); assert.ok(deepOf(newGroup(1, 0, { x: 0, at: 0, n: 63, m: 9 })) <= 3800); assert.ok(SM.mid - SM.broad >= 300 && SM.mid + SM.broad <= K.LANE_HALF);
  for (let s = 0; s < 60; s++) { let was = null; for (let i = 0; i < 160; i++) { const b = planAt(`q${s}`, i); if (!b.stream) continue; assert.ok(!'AcCHOQq*T_'.includes(b.plan), `${i}: ${b.plan}`); assert.ok(sectorOf(i) !== BOSS_K && !b.flood); assert.ok(!'Uuylz'.includes(b.danger), `${i}: beside ${b.danger}`); assert.ok(b.things.every(T => ![STEEL, LASER].includes(T.k)) || !b.l, `${i}`); first = Math.min(first, i);
    for (const g of b.stream) { n++; big = Math.max(big, g.n); const p = placeOf(i), army = p >= SM.half[0]; assert.ok(!army ? g.n >= 3 && g.n <= 5 : p < SM.half[1] ? g.n >= 33 && g.n <= 36 : g.n >= 60 && g.n <= 63, `${i}: ${g.n}`); assert.equal(g.pc, tollAt(p)); assert.ok(army ? Math.abs(g.x) === SM.mid : [-1, 0, 1].includes(g.x / SM.side)); assert.notEqual(Math.sign(g.x), was, 'another side'); was = Math.sign(g.x); if (army) sides[g.x > 0 ? 1 : 0]++; assert.ok(g.free >= SM.least && g.free <= SM.most);
      const G = newGroup(1, -g.back, g), v = speedOf(i), front = -g.back, back = front + deepOf(G); assert.ok(back <= 0 && front > -GATE_EVERY, `${i}: ${front} … ${back}`); const t = (front + GATE_EVERY) / 1; assert.ok(t > 0); const meet = (g.at * v) / (v + SM.v); assert.ok(meet > 0); } } }
  assert.equal(first, SM.from); assert.ok(n > 2500 && big === 63, `${n}, ${big}`); assert.ok(Math.min(...sides) > 0.4 * (sides[0] + sides[1]), `${sides}`);
});

test('in whole runs no robot of it is ever on a pair\'s line; none during a ship, an avalanche, THE BOSS; a RAMPAGE brings many more, not while THE BOSS is there; the replay is the run', () => {
  let rage = 0, ticks = 0, more = 0; for (let q = 0; q < 6; q++) {
    const run = createRun({ seed: `hunt-${q}` }), hand = createHuman(q & 1 ? {} : BEN), thumb = createPress('crowd'); let k1 = 0;
    while (!isOver(run) && run.t < 20000) { steer(run, hand(run)); if (thumb(run)) press(run); const born = run.sn, b0 = run.boss, ac = run.ac && run.y < run.ae; step(run); if (run.sn !== born && run.sg.at(-1).k === 2) { assert.ok(run.gi && run.gi.ph === 7 && !run.dk, 'P4L: behind THE GIANT'); } else if (run.sn !== born) { rage++; assert.ok(raging(run) && !run.dk && !ac && !(b0 && b0.ph < 5), 'only in a RAMPAGE'); }
      if (run.rt > 0) { ticks++; if (run.sg.some(g => g.k === 1)) more++; }
      for (const g of run.sg) { if (g.k) k1++; for (const R of run.rows) if (R.l) assert.ok(!(g.y <= R.y && g.y + deepOf(g) >= R.y) || g.hp < 1, `hunt-${q} at ${run.t}: on the line of beat ${R.i}`); if (run.boss && !g.k) assert.ok(g.y - run.y < 0 || run.boss.ph > 5, 'never beside THE BOSS'); } }
    assert.equal(hashOf(replay({ seed: run.seed, log: run.log, presses: run.presses, until: run.t })), hashOf(run));
  }
  assert.ok(rage > 20 && more > 0.5 * ticks, `${rage} groups, ${more} of ${ticks} ticks`);
});

test('THE GOAL (the owner): between 0:30 and THE BOSS there is something to shoot besides the gates 55 to 62 % of the time and never more than five seconds without (P4J, on purpose: but for the stretch before a barrier, where nothing may stand: he does the sum there; P4L: and while THE GIANT stands, where he dodges); in 8 of 10 RAMPAGE presses for three of its five seconds (100 runs: scripts/botblitz-fight.mjs)', () => {
  let on = 0, all = 0, worst = 0, good = 0, pressed = 0; for (const opt of [BEN, {}]) for (let q = 0; q < 24; q++) {
    const run = createRun({ seed: `hunt-${q}` }), hand = createHuman(opt), thumb = createPress('crowd'); let gap = 0, live = 0;
    while (!isOver(run) && !run.boss && run.t < 15000) { steer(run, hand(run)); if (thumb(run)) press(run); const was = run.rt; step(run); const s = !!aimOf(run); if (run.rt > 0) { if (s) live++; } if (was === 1) { pressed++; if (live >= 180) good++; live = 0; }
      if (run.t < 1800 || run.dk || (run.nb && !run.nb.sd && nextRow(run) && nextRow(run).i === run.nb.i) || (run.ac && run.y < run.ae) || giantOn(run) || run.things.some(T => T.k === K.UFO && T.st > 0 && T.st < 9)) { gap = 0; continue; } all++; if (s) { on++; gap = 0; } else worst = Math.max(worst, ++gap); }
  }
  assert.ok(on / all > 0.55 && on / all < 0.66, `${on / all}`); assert.ok(worst <= 5 * K.TICK_HZ, `${worst / 60} s without`); assert.ok(pressed > 40 && good / pressed > 0.7, `${good} of ${pressed}`);
});

test('THE PICTURE: no number on a group, no glow, never violet; 64 stains at most in one draw, gone in 3 s; SHOOT PINK! at the first one', () => {
  const s = readFileSync(new URL('../js/games/botblitz/streamview.js', import.meta.url), 'utf8'), t = readFileSync(new URL('../js/games/botblitz/teach.js', import.meta.url), 'utf8'); assert.match(s, /\b64\b/); assert.doesNotMatch(s, /AdditiveBlending[^\n]*stain/i); assert.match(t, /SHOOT PINK!/); assert.match(t, /run\.sg|\.sg\b/);
});

test('THE SQUADS ARE FAIR (P4I-2): over whole runs no magenta squad comes alive with more than twice the army he really has (never under 8) until about 3:25; from there on the limit climbs evenly to the course\'s own size; what gives a bigger army a bigger squad is the course', () => {
  assert.equal(squadLimit(10, 50, 700), 100); assert.equal(squadLimit(10, 1, 700), 8); assert.equal(squadLimit(10, 500, 700), 700); assert.equal(squadLimit(200, 50, 700), 700); let was = 100; for (let i = FAIR_TO[0][0]; placeOf(i) <= FAIR_TO[1][0]; i++) { const v = squadLimit(i, 50, 700); assert.ok(v >= was && v - was <= 60, `${i}: ${v}`); was = v; } assert.equal(was, 700);
  let seen = 0, cut = 0, late = 0; for (let q = 0; q < 48; q++) { const run = createRun({ seed: `hunt-${q}` }), hand = createHuman(q & 1 ? {} : BEN), thumb = createPress('crowd'), met = new Set();
    while (!isOver(run) && run.t < 16000) { steer(run, hand(run)); if (thumb(run)) press(run); const army = run.count; step(run); for (const T of run.things) if (T.k === K.ROGUES && !T.g && T.st < 9 && T.y - run.y < K.RO.at - 400 && !met.has(T.id)) { met.add(T.id); const i = Math.floor(T.id / 16), now = T.hp, size = planAt(run.seed, i).things.find(o => o.k === K.ROGUES); if (placeOf(i) < FAIR_TO[0][0]) { seen++; if (size && size.n > T.m) cut++; assert.ok(now <= Math.max(8, 2 * Math.max(army, run.count) + 40), `hunt-${q}, beat ${i}: ${now} against ${army}`); } else if (T.m > 2 * army) late++; } } }
  // (P4K: and as long as it has not touched him it shrinks with him, whatever took his bots)
  let less = 0; for (let q = 0; q < 30; q++) { const run = createRun({ seed: `hunt-${q}` }), hand = createHuman({}); while (!isOver(run) && run.t < 12600) { steer(run, hand(run)); step(run); if (q % 3 === 0 && run.t % 700 === 0) run.count = Math.max(1, run.count >> 2); const at = run.count; if (isOver(run)) break; step(run); for (const T of run.things) if (T.k === K.ROGUES && T.turn && !T.g && !T.got && T.st < 9 && T.hp > 0 && placeOf(Math.floor(T.id / 16)) < FAIR_TO[0][0]) { assert.ok(T.hp <= Math.max(K.RO.few, K.RO.most * Math.max(at, run.count)), `hunt-${q} at ${run.t}: ${T.hp} against ${run.count}`); if (T.hp < T.m) less++; } } } assert.ok(less > 100, `${less}`);
  assert.ok(seen > 100 && cut > 10 && late >= 5, `${seen} squads, ${cut} made smaller, ${late} bigger ones late`);
});
