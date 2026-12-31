// BOT BLITZ — P3E (docs/botblitz.md "THE AVALANCHE" + "RAMPAGE" + "THE DOOR BRUTE" + "HIS WEAPONS"): rows of gray steel that leave half the road free, every time, for an army of any size; seven right
// picks in a row; the brute with the door; the ground slam + the missile storm; two dangers one move dodges; nothing ever dropped from the list; nothing ever bigger than it was. Stepped for real.
// The other rules: tests/botblitz-engine.test.mjs + tests/botblitz-hunters.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, ST_OUT, hitOn, raging, isFull, canPress, press, step, steer, replay, isOver, hashOf, scoreOf, longOf, halfWidth, doorUp, shut, aimOf } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { planAt, rowAt, after, fireAt, lineOf, speedOf, lenOf, firstOf, sectorOf, avalancheBeats, tempoOf, SHUFFLED, BOSS_K, MOST, PACK_MOST, ROCK_MOST, STRESS_SEED, ONLY } from '../js/games/botblitz/course.js';
import { createPress, autopilot, createHuman, BEN } from '../js/games/botblitz/bot.js';

const { TICK_HZ, ADD, SUB, DIV, GUN, RIFLE, MINIGUN, BLOB, BRUTE, ROGUES, ROCK, STEEL, POD, MEGA, SHIELD, BR, BD, AV, RG, WAVES, SLAM, STORMS, LIT, GATE_EVERY, ROCK_D, ROCK_W, ROCK_LANES, THINGS, RAIN, AHEAD } = K;
const thing = (T, i) => ({ id: i + 1, x: 0, w: 1000, d: 300, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 0, dr: 0, sw: 0, ...T, hp: T.n || 0, m: T.n || 0, n0: T.k === ROCK ? T.n : 0 });
function scene({ count = 100, gun = 0, special = 0, weapon = 0, things = [], rows = [], cold = false } = {}) {
  const run = createRun({ seed: STRESS_SEED, count, gun, special, weapon });
  run.next = 1e6; run.rows = rows.map((r, i) => ({ i, ...r })); run.things = things.map(thing); if (cold) run.fa = -1e9; return run;
}
const gate = (op, n) => ({ op, n, gun: null });
const go = (run, n, at = null) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; if (at) at(run); step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t }))); } return all; };
const of = (ev, k) => ev.filter(e => e.k === k);
const door = (o = {}) => ({ k: BRUTE, n: 9000, x: 0, y: 6200, w: BR.w, d: BR.d, v: 10, st: 1, acc: 6200, dr: 1, ...o }), steel = (lane, y, o = {}) => ({ k: STEEL, x: ROCK_LANES[lane], y, w: ROCK_W, d: ROCK_D, ...o });

test('THE AVALANCHE: once in every hand of two sectors from the 3rd on (P4B); the shout, then more than a second and a half; rows that fill one half of the road, two lanes that touch; STRICTLY left, right, left, right (P4I); five the first time, six the second, six to eight later, each at its own steady pace; no pair until the last is home', () => {
  assert.deepEqual([AV.v * TICK_HZ, AV.rows.map(r => [...r]), [...AV.step], [...AV.last]], [7200, [[5, 5], [6, 6], [6, 8]], [45, 33, 28], [24, 20]], '7.2 units a second; 0.75, 0.55, 0.47 s apart, 0.40 down to 0.33 s from 4:00 on');
  const sizes = new Set(); let all = 0;
  for (let s = 0; s < 40; s++) for (let k = 0, met = 0; k < 14; k++) {
    const L = Array.from({ length: lenOf(k) }, (_, j) => planAt(`q${s}`, firstOf(k) + j)), at = L.findIndex(b => b.av), i0 = firstOf(k) + at;
    if (at < 0) continue; assert.ok(k >= SHUFFLED && k !== BOSS_K); const nth = met++, step = tempoOf(i0, nth), m = avalancheBeats(k), v = speedOf(i0), rows = []; all++;
    assert.equal(L.filter(b => b.av).length, 1); assert.ok(L.slice(at, at + m).every(b => b.plan === 'A' && !b.l && !b.stream)); assert.ok(L[at + m].l || 'T-'.includes(L[at + m].plan), 'then a pair, the ship or (P4L) the bare beat before a barrier');
    for (let j = 0; j < m; j++) { const T = L[at + j].things; assert.ok(T.every(q => q.k === STEEL && q.v === AV.v) && T.length % 2 === 0); for (let q = 0; q < T.length; q += 2) { assert.equal(T[q].back, T[q + 1].back); assert.ok(Math.abs(T[q].x - T[q + 1].x) === 2250 && T[q].x * T[q + 1].x > 0 && T[q].r + T[q + 1].r === 3, 'one half'); rows.push([Math.sign(T[q].x), lineOf(i0 + j) - T[q].back - Math.floor(AV.at * AV.v / (v + AV.v))]); } }
    const [lo, hi] = AV.rows[Math.min(2, nth)]; assert.equal(rows.length, L[at].av.n); assert.ok(rows.length >= lo && rows.length <= hi, `sector ${k}: ${rows.length}`); if (nth > 1) sizes.add(rows.length); assert.equal(nth < 2 ? step : AV.step[2] >= step && step >= AV.last[1], nth < 2 ? AV.step[nth] : true);
    assert.ok(rows[0][1] - L[at].av.call >= 1.5 * TICK_HZ * v, 'the warning'); assert.ok(rows.at(-1)[1] <= lineOf(i0 + m) - LIT, 'home before the next pair lights up');
    for (let q = 1; q < rows.length; q++) { assert.equal(rows[q][0], -rows[q - 1][0], 'never two on the same side'); const gap = (rows[q][1] - rows[q - 1][1]) / v; assert.ok(Math.abs(gap - step) < 1, `${gap} ticks, the ${nth + 1}. one`); }
  }
  assert.ok(all > 100 && sizes.size === 3, `${all}, ${[...sizes]}`);
});

/** one avalanche ridden: a hand of `hand` a tick starts for the free half of the next row `late` ticks after the one before went by → { left, cracks, hits, at: the ticks the rows passed him } */
function ride(seed, i0, { count, late = 0, hand = 150, from = 0 }) {
  const run = scene({ count, cold: true }), at = [], hits = []; run.y = lineOf(i0 - 4); run.gate = i0; run.cx = run.x = from; let cur = -1, wait = 0, cracks = 0;   // (they roll from 42 units away on)
  let j = 0; const m = avalancheBeats(sectorOf(i0));
  for (let t = 0; t < 1400; t++) {
    for (; j < m && lineOf(i0 + j) - run.y <= AHEAD; j++) for (const [z, T] of planAt(seed, i0 + j).things.entries()) run.things.push({ ...thing(T, 0), id: (i0 + j) * 16 + z, d: ROCK_D, y: lineOf(i0 + j) - T.back });   // (dealt as the game deals them)
    const T = run.things.filter(q => !q.turn && q.st < 9).sort((a, b) => a.y - b.y)[0]; if (!T) { if (j < m) { step(run); continue; } break; }
    if (T.id >> 1 !== cur) { cur = T.id >> 1; wait = late; } if (wait > 0) wait--; else steer(run, run.x + Math.max(-hand, Math.min(hand, (T.x > 0 ? -900 : 900) - run.x))); run.cr = 0; run.sf = 0; const ev = []; step(run, ev); cracks += of(ev, 'crack').length; hits.push(...of(ev, 'crash')); if (T.turn) at.push(run.t);
  }
  assert.equal(at.length, planAt(seed, i0).av.n, 'every row came'); return { left: run.count, cracks, hits, at };
}
/** where a course's avalanches before THE BOSS begin (behind him, P4B: tests/botblitz-army.test.mjs) */
const AVALS = seed => { const L = []; for (let i = 24; i < 100; i++) if (planAt(seed, i).av) L.push(i); return L; };
test('FAIR AT ANY SIZE (P4I): 1, 50, 200, 500 and 1,999 bots, every avalanche of fifteen courses — whoever is in the free half in time is never hit himself and keeps at least 80 % of his army through a whole one; a fifth of a second late with an ordinary thumb is still fine until 4:00; a row charges once, as it passes HIM, and only its own half', () => {
  const steps = new Map();
  for (const count of [1, 50, 200, 500, 1999]) for (const [late, hand] of [[0, 150], [12, 300]]) for (let s = 0; s < 15; s++) AVALS(`q${s}`).forEach((i0, nth) => {
    const step0 = tempoOf(i0, nth); if (late && step0 < AV.step[2]) return; const R = ride(`q${s}`, i0, { count, late, hand }), say = `${count} bots, ${late} late, q${s} ${i0}`;
    assert.equal(R.cracks, 0, say); assert.ok(R.left >= 0.8 * count, `${say}: ${R.left}`); assert.equal(R.hits.length, new Set(R.hits.map(e => e.id >> 1)).size, 'a row charges once'); assert.ok(R.hits.every(e => e.f <= 0 && e.f > -400), 'as it passes his line');
    for (let q = 1; q < R.at.length; q++) steps.set(R.at[q] - R.at[q - 1] - step0, 1);
  });
  assert.ok([...steps.keys()].every(d => Math.abs(d) <= 1), `${[...steps.keys()]}`);
  // who stands in its way is hit himself; the half beside it is worth nothing to it
  const hit = (x, count = 1) => { const run = scene({ count, cold: true, things: [1, 2].map(r => steel(r + 1, 6000, { v: AV.v, r })) }); steer(run, x); run.cx = x; const ev = go(run, 60); return [of(ev, 'crack').length, count - run.count]; };
  assert.deepEqual(hit(2000), [1, 0]); assert.deepEqual(hit(-2000), [0, 0]); assert.deepEqual(hit(-2000, 20), [0, 0], 'a small army beside it loses nobody'); assert.ok(hit(0, 1999)[1] > 0);
});

test('ONE ROW IS ONE HIT: a whole row through the middle of a wide army costs no more than one gray rock always did', () => {
  const hit = things => { const run = scene({ count: 200, cold: true, things }); go(run, 200); return 200 - run.count; };
  const row = hit([steel(0, 6000, { r: 2 }), steel(1, 6000, { r: 1 })]), one = hit([steel(1, 6000)]); assert.ok(row > 0 && row <= 200 * K.STEEL_PCT / 100 + 1, `${row} of 200`); assert.ok(one > 0);
});

/** pairs one after the other, the leader takes `picks[j]` ('r' the right one, 'w' the wrong one, 'g' a weapon gate) */
function streak(picks, { from = RG.free, count = 60, am = 3 } = {}) {   // (`am` 3: the first gun of the run + its ambush are over: tests/botblitz-ambush.test.mjs)
  const run = scene({ count, cold: true, rows: picks.map((p, j) => ({ i: from + j, y: 2000 + j * 3000, l: p === 'g' ? { op: GUN, n: MINIGUN, gun: { g: MINIGUN, alt: [ADD, 0] } } : gate(ADD, p === 'w' ? 1 : 9), r: gate(ADD, 5) })) }); run.rows.forEach((r, j) => { r.i = from + j; }); run.am = am; if (am) run.rg = 0;
  steer(run, -9e6); const ev = go(run, Math.ceil((picks.length * 3000 + 500) / K.SPEED)); return { run, ev, rg: of(ev, 'gate').map(e => e.rg) };
}
test('RAMPAGE, THE COUNT: seven right picks in a row; a wrong one empties it; a weapon gate + the first four pairs count neither way; an equal gate is right; a direct hit on the leader is not', () => {
  assert.equal(RG.need, 7); assert.deepEqual(streak([...'rrrwrr']).rg, [1, 2, 3, 0, 1, 2]); assert.deepEqual(streak([...'rrgrr']).rg, [1, 2, 2, 3, 4]); assert.deepEqual(streak([...'rrrr'], { from: 0 }).rg, [0, 0, 0, 0]);
  const full = streak([...'rrrrrrr']); assert.deepEqual(full.rg, [1, 2, 3, 4, 5, 6, 7]); assert.deepEqual(of(full.ev, 'gate').map(e => !!e.full), [0, 0, 0, 0, 0, 0, 1].map(Boolean), 'the seventh says it is full'); assert.ok(isFull(full.run) && canPress(full.run));
  const pair = (l, r, count) => { const run = scene({ count, cold: true, rows: [{ y: 600, l, r }] }); run.rows[0].i = 9; run.am = 3; run.rg = 3; steer(run, -100); go(run, 8); return run.rg; };
  assert.equal(pair(gate(ADD, 5), gate(ADD, 5), 60), 4, 'both the same: right'); assert.equal(pair(gate(SUB, 90), gate(DIV, 2), 60), 0, 'a direct hit empties it');
});

test('RAMPAGE WAITS FOR HIS THUMB (P4F): full, it never starts by itself; the double ship is owed from that moment, once; right picks go on counting for the next one, up to RG.on, a wrong one takes only those; while it runs nothing counts', () => {
  const full = streak([...'rrrrrrr']); go(full.run, 1200); assert.deepEqual([full.run.rams, full.run.rt, full.run.x2, full.run.rg, full.run.presses.length], [0, 0, 1, 7, 0], 'twenty seconds later it still waits');
  assert.ok(RG.on < RG.need, 'never two of them at once'); const on = streak([...'rrrrrrrrrrrrrr']); assert.equal(on.run.rn, RG.on, 'it stops there'); assert.ok(on.rg.slice(6).every(n => n === 7)); assert.equal(of(on.ev, 'gate').filter(e => e.full).length, 1, 'full once');
  assert.equal(streak([...'rrrrrrrrr']).run.rn, 2); const w = streak([...'rrrrrrrrrw']).run; assert.deepEqual([w.rn, w.rg, isFull(w)], [0, 7, true], 'a wrong one: the full one stays');
  const ev = []; assert.equal(press(on.run, ev), true); assert.deepEqual([on.run.rg, on.run.rn, on.run.rt, on.run.rams], [RG.on, 0, RG.ticks, 1], 'the next one starts with them'); assert.deepEqual(ev.map(e => e.k), ['rampage']); assert.deepEqual(on.run.presses, [on.run.t]); assert.equal(press(on.run), false, 'and not twice');
  const runs = scene({ count: 60, cold: true, rows: [1, 2, 3].map(j => ({ y: j * 3000, l: gate(ADD, 9), r: gate(ADD, 5) })) }); runs.rows.forEach((r, j) => { r.i = 9 + j; }); runs.rg = 7; assert.ok(press(runs)); steer(runs, -9e6); const E = go(runs, 9500 / K.SPEED | 0); assert.ok(of(E, 'gate').length >= 2 && runs.rt > 0); assert.equal(runs.rg, 0, 'while it runs');
});

test('RAMPAGE, THE FIRE: 5 s at the nearest enemy or numbered rock ANYWHERE across the road, else at the gate he faces; never at a pod, never at gray', () => {
  assert.equal(RG.ticks / TICK_HZ, 5); const start = (o, f = () => {}) => { const run = scene(o); run.rg = RG.need; f(run); assert.ok(press(run)); return run; };
  const far = start({ count: 40, gun: RIFLE, things: [{ k: BLOB, n: 5000, x: 3300, y: 9000, w: 700, d: 700, got: 1 }, steel(1, 3000), { k: POD, n: 50, x: -900, y: 4000, w: 800, v: SHIELD }] }); steer(far, -9e6); go(far, 40, r => { for (const T of r.things) if (T.k === STEEL) T.y = r.y + 3000; });
  assert.ok(far.things[0].hp < 5000 - 10, `${5000 - far.things[0].hp} hits across the road`); assert.equal(far.things.find(T => T.k === POD).hp, 50, 'never a pod'); assert.equal(aimOf(far).k, BLOB);
  const none = start({ count: 40, gun: RIFLE, rows: [{ y: 9000, l: gate(ADD, 5), r: gate(ADD, 5) }] }); steer(none, 1500); go(none, 60); assert.ok(none.rows[0].r.n > 5 + 20 && none.rows[0].l.n === 5, 'the gate he faces');
  const long = start({ count: 40 }), E = go(long, 400); assert.equal(of(E, 'calm')[0].t, RG.ticks, 'exactly five seconds from the press on');
});

test('WHEN IT CAN BE PRESSED (P4F): not while a ship docks, not from the call of an avalanche to its last row, not as MEGA BOT (nor while the machine is built round him), not after the end, not before it is full — one tick before + after each of them it can; a press that is not accepted changes nothing', () => {
  const ready = (f = () => {}) => { const run = scene({ count: 40 }); run.rg = RG.need; f(run); return run; }, no = (run, say) => { const h = hashOf(run); assert.equal(canPress(run), false, say); assert.equal(press(run, []), false, say); assert.equal(hashOf(run), h, `${say}: nothing changes`); assert.equal(run.presses.length, 0); };
  assert.ok(canPress(ready())); no(ready(r => { r.rg = RG.need - 1; }), 'six picks'); no(ready(r => { r.sp = MEGA; r.spT = 400; }), 'MEGA BOT'); no(ready(r => { r.mk = 1; }), 'the machine is being built'); no(ready(r => { r.dk = 1; }), 'a ship docks'); no(ready(r => { r.st = ST_OUT; }), 'it is over');
  // the mothership: the tick before she takes him, and the one she lets him go
  const ship = ready(r => { r.rows = [{ i: 9, y: r.y + 3000, l: null, r: null, stop: 1, zone: 1 }]; }); let n = 0; while (!ship.dk && n++ < 400) { assert.ok(canPress(ship), 'she is only on her way'); step(ship); } assert.ok(ship.dk); while (ship.dk) { no(ship, 'she has him'); step(ship); } assert.ok(canPress(ship), 'free again');
  // the avalanche: from its call to the moment its last row is behind him
  const av = ready(r => { r.av = r.y + 3000; r.ae = r.y + 9000; r.an = 5; }); assert.equal(canPress(av), 3000 >= RG.quiet * K.SPEED, 'nor in the seconds before its call (P4I): its five would be over before the first pink comes'); av.av = av.y + (RG.quiet + 1) * K.SPEED; assert.ok(canPress(av), 'not called yet'); av.ac = 1; no(av, 'called'); av.y = av.ae - 1; no(av, 'its last row'); av.y = av.ae; assert.ok(canPress(av), 'behind him');
  // a wrong moment is no lost one: it is still full afterwards
  assert.ok(isFull(ship) && isFull(av));
});

test('WHAT ARRIVES WHILE IT RUNS (P4F): its clock stands still while a ship has him and while he is MEGA BOT, and runs on where it was; an avalanche takes nothing from it', () => {
  const start = o => { const run = scene({ count: 40, ...o }); run.rg = RG.need; assert.ok(press(run)); return run; }, left = (run, n, at) => { const a = run.rt; go(run, n, at); return a - run.rt; };
  const free = start(); assert.equal(left(free, 50), 50);
  const ship = start({ rows: [{ y: 3000, l: null, r: null, stop: 1, zone: 1 }] }); while (!ship.dk) step(ship); const at = ship.rt; while (ship.dk) { step(ship); if (ship.dk) assert.equal(ship.rt, at, 'the ship has him'); } go(ship, 20); assert.ok(ship.rt < at && ship.rt >= at - 22, 'it runs on');
  const him = start(); go(him, 10); him.sp = MEGA; him.spT = 60; const was = him.rt; assert.equal(raging(him), false); go(him, 30); assert.equal(him.rt, was, 'MEGA BOT'); him.sp = him.spT = 0; assert.ok(raging(him)); assert.equal(left(him, 10), 10);
  const av = start(); av.av = av.y + 500; av.ae = av.y + 60000; av.an = 5; assert.equal(left(av, 60), 60); assert.ok(av.ac, 'it was called meanwhile'); assert.ok(raging(av), 'and he goes on firing');
});

test('A HIT ON GREEN OR PINK (P4F): 1 + a thirtieth of the army, 3 … 10, three times that in a RAMPAGE, 1 as MEGA BOT; pink a third more (P4G); gates, rocks, the UFO, THE BRUTE take what they always took', () => {
  const at = (count, k, f = () => {}) => { const run = scene({ count, things: [{ k, n: 500, y: 8000 }] }); f(run); return hitOn(run, run.things[0]); }, rage = r => { r.rg = RG.need; assert.ok(press(r)); };
  for (const [n, h] of [[1, 3], [59, 3], [60, 3], [89, 3], [90, 4], [269, 9], [270, 10], [5000, 10]]) for (const [k, m] of [[BLOB, 100], [K.ROGUES, K.RO.soft]]) { assert.equal(at(n, k, r => { r.pk = 1; }), Math.floor(h * m / 100), `${n} bots`); assert.equal(at(n, k, r => { r.pk = 1; rage(r); }), Math.floor(h * m / 100) * 3, `${n} bots, RAMPAGE`); assert.equal(at(n, k, r => { r.sp = MEGA; r.spT = 99; }), 1, 'MEGA BOT'); }
  for (const n of [1, 90, 5000]) for (const f of [undefined, rage]) { assert.deepEqual([K.UFO, BRUTE, POD].map(k => at(n, k, f)), [1, 1, 1]); assert.equal(at(n, K.ROCK, f), at(1, K.ROCK), 'a rock: by the course alone'); }
  // … for real: the same army, the same time, a gate and a green crowd (`got`: P4K's second of fire is not counted for one that has touched him)
  const fire = (count, o) => { const run = scene({ count, gun: RIFLE, ...o }); go(run, 40); assert.equal(run.count, count, 'nobody has touched him'); return run; };
  const up = n => { const r = fire(n, { rows: [{ y: 9000, l: gate(ADD, 5), r: gate(ADD, 5) }] }).rows[0]; return r.l.n + r.r.n - 10; }, off = n => 5000 - fire(n, { things: [{ k: BLOB, n: 5000, y: 9000, w: 1500, d: 700, got: 1 }] }).things[0].hp;
  assert.ok(up(200) > 0); assert.equal(up(200), up(1000), 'a gate: the fire of 150, one a hit'); assert.ok(off(200) > 0); assert.equal(off(200) / 7, off(1000) / 10, 'seven a hit, ten a hit');
});

test('RAMPAGE PAYS: the next ship banks every bot twice, once — from the moment it is FULL, pressed or not (P4F); in real runs of a good player it happens, however he presses, and it never begins beside a ship, an avalanche or MEGA BOT', () => {
  let fills = 0, rams = 0, never = 0, minutes = 0;
  for (let s = 0; s < 15; s++) {
    const run = createRun({ seed: `hunt-${s}` }), H = createHuman(BEN), thumb = s % 3 === 2 ? () => false : createPress(s % 3 ? 'crowd' : 'once'); let owed = 0, bank = 0;
    while (!isOver(run) && run.t < 14400) {
      const ev = []; steer(run, H(run)); if (thumb(run)) { const n = run.presses.length; if (press(run, ev)) { rams++; assert.equal(run.presses.length, n + 1); assert.ok(!run.dk && run.sp !== MEGA && !run.mk && !(run.ac && run.ae > run.y), 'alone'); } } step(run, ev);
      for (const e of ev) { if (e.k === 'gate' && e.full) { owed = 1; fills++; } if (e.k === 'bank') { assert.equal(e.x, owed ? 20 : 10); if (owed && s % 3 === 2) never++; bank += e.n * (owed ? 2 : 1); owed = 0; assert.equal(run.x2, 0, 'paid once'); assert.equal(run.bank, bank); assert.equal(e.to, scoreOf(run)); } }
    }
    if (s % 3 === 2) assert.ok(run.rams === 0 && run.presses.length === 0); minutes += run.t / 3600;
  }
  assert.ok(rams / (minutes * 2 / 3) > 0.3 && rams / (minutes * 2 / 3) < 1.1, `${rams / minutes} a minute`); assert.ok(never >= 4 && fills > rams, `${never} double ships of a RAMPAGE that was never pressed`);
});

test('THE DOOR BRUTE: he takes the plain one\'s place from the 2nd brute of a run on (P4B), 70 % of his health, down the middle, never after you; the door starts on YOUR side, he swaps it every 75 ticks and lifts it 18 before', () => {
  let doors = 0; for (let s = 0; s < 30; s++) for (let i = 0, met = 0; i < 180; i++) for (const T of planAt(`q${s}`, i).things) if (T.k === BRUTE) { assert.equal(T.dr !== 0, met++ > 0, `beat ${i}`); if (T.dr) { doors++; assert.equal(T.x, 0); } } assert.ok(doors > 60);
  assert.deepEqual([BD.hp, BD.swap, BD.lift], [70, 75, 18]);
  for (const side of [-1, 1]) {
    const run = scene({ count: 60, cold: true, things: [door({ st: 0, y: BR.at + 200, acc: 0, dr: 1 })] }); steer(run, side * 1500); run.cx = side * 1500; const T = run.things[0], seen = [], up = []; let was = 0, t0 = 0;
    go(run, 190, () => { if (T.st !== 1) return; if (!t0) t0 = run.t; if (T.dr !== was) { seen.push([run.t - t0, T.dr]); was = T.dr; } if (doorUp(T)) up.push(T.tm); assert.ok(Math.abs(T.x) <= BR.home, 'the middle'); });
    assert.equal(seen[0][1], side, 'it starts on his side'); assert.ok(seen.length >= 2 && seen[1][1] === -side && Math.abs(seen[1][0] - BD.swap) <= 2, JSON.stringify(seen)); assert.ok(up.length >= BD.lift && up.every(t => t % BD.swap >= BD.swap - BD.lift));
  }
});

test('… ONLY THE LEADER\'S PLACE DECIDES: on the open side every hit counts and pushes, on the door side every hit clangs; overhead nothing is covered; nothing hurts him while he charges but MEGA BOT; the crash knocks it out of his hand', () => {
  const shoot = (dr, tm = 1) => { const run = scene({ count: 200, gun: MINIGUN, things: [door({ dr, tm })] }); run.mini = 999; run.cx = 900; steer(run, 900); const ev = go(run, 16); return { lost: 9000 - run.things[0].hp, clang: of(ev, 'clang').length, acc: run.things[0].acc }; };
  const shutIt = shoot(1), open = shoot(-1), over = shoot(1, BD.swap - BD.lift + 1); assert.equal(shutIt.lost, 0); assert.ok(shutIt.clang > 3); assert.ok(open.lost > 3 && open.clang === 0); assert.ok(open.acc > shutIt.acc, 'and pushes'); assert.ok(over.lost > 3, 'lifted: both sides are open');
  for (const s of [K.ROCKETS, K.ARC]) { const run = scene({ count: 60, special: s, cold: true, things: [door({ dr: 1 })] }); run.cx = 900; steer(run, 900); go(run, 40, r => { r.things[0].tm = 1; r.things[0].dr = 1; }); assert.equal(run.things[0].hp, 9000, `special ${s} clangs too`); }
  const T = { dr: 1, st: 3, tm: 5 }; assert.ok(shut({ sp: 0, cx: -900 }, T) && shut({ sp: 0, cx: 900 }, T)); assert.ok(!shut({ sp: MEGA, cx: 900 }, T)); assert.ok(!shut({ sp: 0, cx: 900 }, { dr: 0, st: 3, tm: 5 }), 'the plain one can be shot as he charges, as before');
  const run = scene({ count: 60, cold: true, things: [door()] }); steer(run, 9e6); let side = 0; const ev = go(run, 500, r => { const B = r.things[0]; if (B && B.st >= 2 && B.st < 4) { side = side || (B.ax > 0 ? -1 : 1); steer(r, side * 9e6); } }), S = of(ev, 'slam')[0]; assert.ok(S && S.door === 1 && S.n === 0, 'he meets the rail'); const B = run.things[0]; if (B) assert.equal(B.dr, 0, 'without his door');
});

/** MEGA BOT stands, with weapon `w`, nothing in his way but `things` */
const giant = (w, things = [], rows = []) => { const run = scene({ count: 80, gun: RIFLE, special: MEGA, weapon: w, rows }); go(run, K.MG.join + 2); run.wt = 0; run.wn = 0; run.things = things.map((T, i) => thing({ ...T, y: run.y + T.y }, i)); return run; };
test('HIS WEAPONS (P3E): laser, slam, missiles, then again — by how often he has come', () => { for (let s = 0; s < 20; s++) { const W = Array.from({ length: 205 }, (_, i) => planAt(`q${s}`, i)).filter(b => b.his).map(b => b.his.wp); assert.ok(W.length >= 4); assert.deepEqual(W, W.map((_, j) => j % 3)); } assert.deepEqual([K.LASERS, SLAM, STORMS], [0, 1, 2]); assert.ok(WAVES[SLAM].far === 10500 && WAVES[STORMS].far > WAVES[SLAM].far && WAVES[SLAM].every === 48); });
test('THE GROUND SLAM + THE MISSILE STORM: a wave over the WHOLE road, up to its reach, each thing once a wave: rocks, jelly, magenta and gray steel go, a brute takes a heavy hit; never a pod, never past its reach; the gate he faces counts meanwhile', () => {
  for (const w of [SLAM, STORMS]) {
    const W = WAVES[w], all = [steel(0, 7000), steel(3, 7600), { k: ROCK, n: 900, x: 3375, y: 8000, w: ROCK_W, d: ROCK_D }, { k: BLOB, n: 400, x: -3000, y: 9000, w: 900, d: 700 }, { k: ROGUES, n: 80, x: 3000, y: 9000, w: 0, d: 700, v: 1 }];
    const run = giant(w, all), ev = go(run, W.land + W.roll + 1); assert.equal(of(ev, 'wave').length, 1); assert.equal(run.things.filter(T => T.st < 9 && T.hp > 0).length, 0, `weapon ${w}: ${run.things.map(T => T.k)}`); assert.ok(of(ev, 'crush').filter(e => e.kind === STEEL).every(e => e.cut === 1 + w));
    const beyond = giant(w, [steel(0, W.far + 9000)]); go(beyond, W.land + W.roll); assert.ok(beyond.things[0].st < 9, 'past its reach: not yet');
    const B = giant(w, [door({ y: 8000, acc: 8000, n: 5000, dr: 1, x: 0 })]), hp = B.things[0].hp; go(B, W.land + W.roll + 1); assert.ok(B.things.length === 0 || B.things[0].hp === hp - K.MG.hit || B.things[0].st >= 9, `once a wave, through the door: ${B.things[0] && B.things[0].hp}`);
    const G = giant(w, [], [{ y: 26000, l: gate(ADD, 1), r: gate(ADD, 1) }]); steer(G, 1500); const n = go(G, 150); assert.ok(G.rows.length === 0 || G.rows[0].r.n > 40, 'the gate counts'); assert.ok(of(n, 'wave').length >= 3);
  }
});

test('… and about the same comes back, whatever he holds: what he breaks in his stretch rains between a third and all of the cap, with each of the three', () => {
  const got = [[], [], []];
  for (let s = 0; s < 24; s++) for (const [weap, k] of Array.from({ length: 111 }, (_, i) => [planAt(`r${s}`, i).his, i]).filter(q => q[0]).slice(0, 3).map(q => [q[0].wp, sectorOf(q[1])])) { const i0 = firstOf(k), run = createRun({ seed: `r${s}`, zone: 1, count: 80 }); run.y = i0 * GATE_EVERY; run.next = i0; run.gun = RIFLE; let e = 0, rain = 0; while (run.t < 2400 && !isOver(run) && !run.dk) { run.count = Math.max(run.count, 60); run.cr = 0; if (run.ms === 1 && run.mp && run.mp.y - run.y < 600) { const P = run.things.find(T => T.k === POD && T.v === MEGA); if (P) P.hp = 1; } steer(run, autopilot(run)); step(run); if (run.ms === 2) { e = run.mp.e; rain = Math.max(rain, run.rain); } } if (e) got[weap].push(rain / (e * RAIN / 100)); }
  got.forEach((L, w) => { assert.ok(L.length >= 4, `weapon ${w}: ${L.length}`); const m = L.sort((a, b) => a - b)[L.length >> 1]; assert.ok(m > 0.33 && m <= 1.001, `weapon ${w}: ${m}`); });
});

test('NOTHING IS EVER DROPPED: the list of things on the road never overflows — whole runs of the good player, of a careful bot with a big army, and all of his stretch at once', () => {
  let top = 0; const watch = (run, hand, until) => { while (!isOver(run) && run.t < until) { steer(run, hand(run)); step(run); if (run.things.length > top) top = run.things.length; } assert.equal(run.lost, 0, `${run.seed}: ${run.lost} at ${run.t}`); };
  for (let s = 0; s < 8; s++) watch(createRun({ seed: `n${s}` }), createHuman(BEN), 24000);
  for (let s = 0; s < 6; s++) watch(createRun({ seed: `n${s}` }), r => { r.count = Math.max(r.count, 400); r.cr = 0; return autopilot(r); }, 15000);
  for (const z of [2, 4, 5, 6, 7]) watch(createRun({ seed: 'z', zone: z }), r => { r.count = Math.max(r.count, 150); r.cr = 0; return 0; }, 4000);
  assert.ok(top > 24 && top <= THINGS, `${top} at most, of ${THINGS}`);
});

test('NEVER ONE BIGGER HIT (the owner): the crowds, the magenta and the rocks of the later minutes stay under what P3D already had', () => {
  assert.deepEqual([MOST, PACK_MOST, ROCK_MOST], [340, 185, 160]);
  for (let s = 0; s < 30; s++) for (let i = 22; i < 160; i++) { const b = planAt(`q${s}`, i); for (const T of b.things) { if (T.k === ROGUES) assert.ok(T.n <= (i < 53 ? MOST : 5000), `${i}: ${T.n} magenta`);   // (P4I, on purpose: a fair avalanche ends nobody, so from about 2:50 on it is the pink squads that do; P4L, on purpose: up to 5,000 on paper, 3,100 before — the army he really has still sets each one: course.js#squadLimit)
    if (T.k === BLOB) assert.ok(T.n <= PACK_MOST); if (T.k === ROCK) assert.ok(T.n <= ROCK_MOST * 1.2, `${i}: a rock of ${T.n}`); if (T.k === BRUTE) assert.ok(T.n <= 240); } }
});

test('A TRICKY PAIR IS TRICKY FOR WHO COMES TO IT: none is more than twice as good, or deadly, for the typical army', () => {
  let all = 0, plain = 0; for (let s = 0; s < 40; s++) for (let i = 34; i < 120; i++) { const b = planAt(`q${s}`, i); if (!b.l || !'GPD'.includes(b.role) || b.aim >= 200) continue; all++; const a = Math.floor(b.e * 0.8), f = fireAt(a, i)   /* (what BEN has of the expected army there: P4B) */, v = [b.l, b.r].map(g => after(a, g, f)).sort((x, y) => x - y); if (v[0] < 1 || v[1] > 2 * v[0]) plain++; }
  assert.ok(all > 300 && plain / all < 0.3, `${plain} of ${all}`);
});

test('A LIVE RUN = ITS REPLAY with every new thing in it, from every zone and with each weapon; a course of one thing', () => {
  for (const [seed, zone, weapon] of [['a', 4, 0], ['b', 5, 1], ['c', 6, 2], ['d', 7, 0], [`${ONLY}avalanche`, 1, 0], [`${ONLY}both`, 1, 0], [`${ONLY}door`, 1, 0]]) {
    const live = createRun({ seed, zone, weapon, count: 90 }), H = createHuman(BEN); while (!isOver(live) && live.t < 4000) { steer(live, H(live)); step(live); }
    const back = replay({ seed, zone, weapon, count: 90, log: live.log, until: live.t }); assert.equal(hashOf(back), hashOf(live), seed);
  }
  const kinds = id => new Set(Array.from({ length: 40 }, (_, i) => rowAt(ONLY + id, i)).flatMap(r => r.things.map(T => T.k))); assert.deepEqual([...kinds('avalanche')], [STEEL]); assert.ok(kinds('door').has(BRUTE)); assert.deepEqual([...kinds('both')].sort(), [ROGUES, STEEL].sort());
});
