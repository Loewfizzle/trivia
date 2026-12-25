// BOT BLITZ — P3E (docs/botblitz.md "THE AVALANCHE" + "RAMPAGE" + "THE DOOR BRUTE" + "HIS WEAPONS"): rows of gray steel that leave half the road free, every time, for an army of any size; seven right
// picks in a row; the brute with the door; the ground slam + the missile storm; two dangers one move dodges; nothing ever dropped from the list; nothing ever bigger than it was. Stepped for real.
// The other rules: tests/botblitz-engine.test.mjs + tests/botblitz-hunters.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, replay, isOver, hashOf, scoreOf, longOf, halfWidth, doorUp, shut, aimOf } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { planAt, rowAt, after, fireAt, lineOf, speedOf, lenOf, firstOf, sectorOf, avalancheBeats, tempoOf, SHUFFLED, BOSS_K, MOST, PACK_MOST, ROCK_MOST, STRESS_SEED, ONLY } from '../js/games/botblitz/course.js';
import { autopilot, createHuman, BEN } from '../js/games/botblitz/bot.js';

const { TICK_HZ, ADD, SUB, DIV, GUN, RIFLE, MINIGUN, BLOB, BRUTE, ROGUES, ROCK, STEEL, POD, MEGA, SHIELD, BR, BD, AV, RG, WAVES, SLAM, STORMS, LIT, GATE_EVERY, ROCK_D, ROCK_W, ROCK_LANES, THINGS, RAIN } = K;
const thing = (T, i) => ({ id: i + 1, x: 0, w: 1000, d: 300, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 0, dr: 0, sw: 0, ...T, hp: T.n || 0, m: T.n || 0, n0: T.k === ROCK ? T.n : 0 });
function scene({ count = 100, gun = 0, special = 0, weapon = 0, things = [], rows = [], cold = false } = {}) {
  const run = createRun({ seed: STRESS_SEED, count, gun, special, weapon });
  run.next = 1e6; run.rows = rows.map((r, i) => ({ i, ...r })); run.things = things.map(thing); if (cold) run.fa = -1e9; return run;
}
const gate = (op, n) => ({ op, n, gun: null });
const go = (run, n, at = null) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; if (at) at(run); step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t }))); } return all; };
const of = (ev, k) => ev.filter(e => e.k === k);
const door = (o = {}) => ({ k: BRUTE, n: 9000, x: 0, y: 6200, w: BR.w, d: BR.d, v: 10, st: 1, acc: 6200, dr: 1, ...o }), steel = (lane, y, o = {}) => ({ k: STEEL, x: ROCK_LANES[lane], y, w: ROCK_W, d: ROCK_D, ...o });

test('THE AVALANCHE: once in every hand of two sectors from the 3rd on (P4B); the shout, then more than a second and a half; rows that fill one half of the road — two lanes that touch —, five the first time, seven or more later, about 70 % on the other side than the one before; no pair until the last is home', () => {
  let turns = 0, n = 0;
  for (let s = 0; s < 40; s++) for (let k = 0, met = 0; k < 14; k++) {
    const L = Array.from({ length: lenOf(k) }, (_, j) => planAt(`q${s}`, firstOf(k) + j)), at = L.findIndex(b => b.av), i0 = firstOf(k) + at;
    if (at < 0) continue; assert.ok(k >= SHUFFLED && k !== BOSS_K); const nth = met++, T0 = nth ? tempoOf(i0, nth) : [AV.step1, AV.step1];
    const m = avalancheBeats(k), v = speedOf(i0), rows = []; assert.equal(L.filter(b => b.av).length, 1); assert.ok(L.slice(at, at + m).every(b => b.plan === 'A' && !b.l)); assert.ok(L[at + m].l || L[at + m].plan === 'T', 'then a pair or the ship');
    for (let j = 0; j < m; j++) { const T = L[at + j].things; assert.ok(T.every(q => q.k === STEEL) && T.length % 2 === 0); for (let q = 0; q < T.length; q += 2) { assert.equal(T[q].back, T[q + 1].back); assert.ok(Math.abs(T[q].x - T[q + 1].x) === 2250 && T[q].x * T[q + 1].x > 0 && T[q].r + T[q + 1].r === 3, 'one half'); rows.push([Math.sign(T[q].x), lineOf(i0 + j) - T[q].back - Math.floor(K.ROCK_AT * K.ROCK_V / (v + K.ROCK_V))]); } }
    assert.equal(rows.length, L[at].av.n); assert.ok(nth ? rows.length >= 6 : rows.length === AV.first, `sector ${k}: ${rows.length}`);
    assert.ok(rows[0][1] - L[at].av.call >= 1.5 * TICK_HZ * v, 'the warning'); assert.ok(rows.at(-1)[1] <= lineOf(i0 + m) - LIT, 'home before the next pair lights up');
    for (let q = 1; q < rows.length; q++) { n++; if (rows[q][0] !== rows[q - 1][0]) turns++; const d = rows[q][1] - rows[q - 1][1], gap = d / v; assert.ok(gap > T0[0] - 1 && gap < T0[1] + 1, `${gap} ticks, the ${nth + 1}. one`); assert.ok(Math.abs(d - rows[1][1] + rows[0][1]) < v, 'one steady pace'); }
  }
  assert.ok(turns / n > 0.65 && turns / n < 0.75, `${turns / n}`);
});

/** where a course's avalanches before THE BOSS begin (behind him, P4B: tests/botblitz-army.test.mjs) */
const AVALS = seed => { const L = []; for (let i = 24; i < 100; i++) if (planAt(seed, i).av) L.push(i); return L; };
test('HALF THE ROAD IS FREE, IN TIME, FOR ANY ARMY: 1, 50, 200, 500 bots — whoever goes to the free half of the nearest row is never hit himself, not even a fifth of a second late; a small army loses nobody', () => {
  for (const count of [1, 50, 200, 500]) for (const late of [0, 12]) {   // (a human's reaction, a slow thumb + every place on the road: tests/botblitz-army.test.mjs)
    let cracks = 0, rows = 0, lost = 0, runs = 0;
    for (let s = 0; s < 5; s++) for (const i0 of AVALS(`q${s}`)) {
      const k = sectorOf(i0), seed = `q${s}`, run = scene({ count, cold: true, things: Array.from({ length: avalancheBeats(k) }, (_, j) => planAt(seed, i0 + j).things.map(T => ({ ...T, d: ROCK_D, y: lineOf(i0 + j) - T.back }))).flat() });
      rows += run.things.length / 2; runs++; run.y = lineOf(i0 - 1); let cur = -1, wait = 0;
      for (let t = 0; t < 1400; t++) {
        const T = run.things.filter(q => q.st < 9 && q.y - run.y > -(longOf(run) + ROCK_D)).sort((a, b) => a.y - b.y)[0]; if (!T) break;
        const row = (T.id - 1) >> 1; if (row !== cur) { cur = row; wait = late; }
        if (wait > 0) wait--; else steer(run, T.x > 0 ? -9e6 : 9e6); run.cr = 0; run.sf = 0; const ev = []; step(run, ev); cracks += of(ev, 'crack').length;
      }
      lost += 1 - run.count / count;
    }
    assert.ok(late ? cracks <= rows * 0.02 : cracks === 0, `${count} bots, ${late} late: ${cracks} of ${rows}`); if (count <= 50 && !late) assert.equal(lost, 0, `${count}: nobody is lost`); assert.ok(lost / runs < 0.85, `${count}: ${lost / runs}`);
  }
});

test('ONE ROW IS ONE HIT: a whole row through the middle of a wide army costs no more than one gray rock always did', () => {
  const hit = things => { const run = scene({ count: 200, cold: true, things }); go(run, 200); return 200 - run.count; };
  const row = hit([steel(0, 6000, { r: 2 }), steel(1, 6000, { r: 1 })]), one = hit([steel(1, 6000)]); assert.ok(row > 0 && row <= 200 * K.STEEL_PCT / 100 + 1, `${row} of 200`); assert.ok(one > 0);
});

/** pairs one after the other, the leader takes `picks[j]` ('r' the right one, 'w' the wrong one, 'g' a weapon gate) */
function streak(picks, { from = RG.free, count = 60 } = {}) {
  const run = scene({ count, cold: true, rows: picks.map((p, j) => ({ i: from + j, y: 2000 + j * 3000, l: p === 'g' ? { op: GUN, n: MINIGUN, gun: { g: MINIGUN, alt: [ADD, 0] } } : gate(ADD, p === 'w' ? 1 : 9), r: gate(ADD, 5) })) }); run.rows.forEach((r, j) => { r.i = from + j; });
  steer(run, -9e6); const ev = go(run, Math.ceil((picks.length * 3000 + 500) / K.SPEED)); return { run, ev, rg: of(ev, 'gate').map(e => e.rg) };
}
test('RAMPAGE, THE COUNT: seven right picks in a row; a wrong one empties it; a weapon gate + the first four pairs count neither way; an equal gate is right; a direct hit on the leader is not', () => {
  assert.equal(RG.need, 7); assert.deepEqual(streak([...'rrrwrr']).rg, [1, 2, 3, 0, 1, 2]); assert.deepEqual(streak([...'rrgrr']).rg, [1, 2, 2, 3, 4]); assert.deepEqual(streak([...'rrrr'], { from: 0 }).rg, [0, 0, 0, 0]);
  const full = streak([...'rrrrrrr']); assert.deepEqual(full.rg, [1, 2, 3, 4, 5, 6, 7]); assert.equal(of(full.ev, 'rampage').length, 1); assert.deepEqual([full.run.rams, full.run.x2, full.run.rg], [1, 1, 0], 'and it starts from zero');
  const pair = (l, r, count) => { const run = scene({ count, cold: true, rows: [{ y: 600, l, r }] }); run.rows[0].i = 9; run.rg = 3; steer(run, -100); go(run, 8); return run.rg; };
  assert.equal(pair(gate(ADD, 5), gate(ADD, 5), 60), 4, 'both the same: right'); assert.equal(pair(gate(SUB, 90), gate(DIV, 2), 60), 0, 'a direct hit empties it');
});

test('RAMPAGE, THE FIRE: 5 s at the nearest enemy or numbered rock ANYWHERE across the road, else at the gate he faces; never at a pod, never at gray; it waits for a ship, an avalanche and MEGA BOT', () => {
  assert.equal(RG.ticks / TICK_HZ, 5); const start = (o, f = () => {}) => { const run = scene(o); run.rg = RG.need; f(run); return run; };
  const far = start({ count: 40, gun: RIFLE, things: [{ k: BLOB, n: 5000, x: 3300, y: 9000, w: 700, d: 700 }, steel(1, 3000), { k: POD, n: 50, x: -900, y: 4000, w: 800, v: SHIELD }] }); steer(far, -9e6); go(far, 40, r => { for (const T of r.things) if (T.k === STEEL) T.y = r.y + 3000; });
  assert.ok(far.things[0].hp < 5000 - 10, `${5000 - far.things[0].hp} hits across the road`); assert.equal(far.things.find(T => T.k === POD).hp, 50, 'never a pod'); assert.equal(aimOf(far).k, BLOB);
  const none = start({ count: 40, gun: RIFLE, rows: [{ y: 9000, l: gate(ADD, 5), r: gate(ADD, 5) }] }); steer(none, 1500); const ev = go(none, 60); assert.ok(none.rows[0].r.n > 5 + 20 && none.rows[0].l.n === 5, 'the gate he faces'); assert.equal(of(ev, 'rampage').length, 1);
  const long = start({ count: 40 }), E = go(long, 400); assert.equal(of(E, 'calm')[0].t - of(E, 'rampage')[0].t, RG.ticks);
  const waits = f => { const run = start({ count: 40 }, f); go(run, 5); return run.rt === 0 && run.rg === RG.need; };
  assert.ok(waits(r => { r.rows = [{ i: 9, y: r.y + 30000, l: null, r: null, stop: 1, zone: 1 }]; }), 'a ship'); assert.ok(waits(r => { r.av = r.y + 9000; r.ae = r.y + 60000; r.ac = 1; r.an = 5; }), 'an avalanche'); assert.ok(waits(r => { r.sp = MEGA; r.spT = 400; }), 'MEGA BOT'); assert.ok(!waits(() => {}));
});

test('RAMPAGE PAYS: the next ship banks every bot twice, once — in real runs of a good player it happens, and never beside a ship, an avalanche or MEGA BOT', () => {
  let rams = 0, minutes = 0;
  for (let s = 0; s < 14; s++) {
    const run = createRun({ seed: `hunt-${s}` }), H = createHuman(BEN); let owed = 0, bank = 0;
    while (!isOver(run) && run.t < 14400) {
      const ev = []; steer(run, H(run)); step(run, ev); if (run.rt > 0) { assert.ok(!run.dk && run.sp !== MEGA && !run.mk, 'alone'); assert.ok(!(run.ac && run.ae > run.y), 'never in an avalanche'); }
      for (const e of ev) { if (e.k === 'rampage') { owed = 1; rams++; } if (e.k === 'bank') { assert.equal(e.x, owed ? 20 : 10); bank += e.n * (owed ? 2 : 1); owed = 0; assert.equal(run.bank, bank); assert.equal(e.to, scoreOf(run)); } }
    }
    minutes += run.t / 3600;
  }
  assert.ok(rams / minutes > 0.3 && rams / minutes < 1.1, `${rams / minutes} a minute`);
});

test('THE DOOR BRUTE: he takes the plain one\'s place from the 2nd brute of a run on (P4B), 70 % of his health, down the middle, never after you; the door starts on YOUR side, he swaps it every 75 ticks and lifts it 18 before', () => {
  let doors = 0; for (let s = 0; s < 30; s++) for (let i = 0, met = 0; i < 161; i++) for (const T of planAt(`q${s}`, i).things) if (T.k === BRUTE) { assert.equal(T.dr !== 0, met++ > 0, `beat ${i}`); if (T.dr) { doors++; assert.equal(T.x, 0); } } assert.ok(doors > 60);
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
test('HIS WEAPONS (P3E): laser, slam, missiles, then again — by how often he has come', () => { for (let s = 0; s < 20; s++) { const W = Array.from({ length: 170 }, (_, i) => planAt(`q${s}`, i)).filter(b => b.his).map(b => b.his.wp); assert.ok(W.length >= 4); assert.deepEqual(W, W.map((_, j) => j % 3)); } assert.deepEqual([K.LASERS, SLAM, STORMS], [0, 1, 2]); assert.ok(WAVES[SLAM].far === 10500 && WAVES[STORMS].far > WAVES[SLAM].far && WAVES[SLAM].every === 48); });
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
  for (let s = 0; s < 6; s++) for (const [weap, k] of Array.from({ length: 80 }, (_, i) => [planAt(`r${s}`, i).his, i]).filter(q => q[0]).slice(0, 3).map(q => [q[0].wp, sectorOf(q[1])])) { const i0 = firstOf(k), run = createRun({ seed: `r${s}`, zone: 1, count: 80 }); run.y = i0 * GATE_EVERY; run.next = i0; run.gun = RIFLE; let e = 0, rain = 0; while (run.t < 2400 && !isOver(run) && !run.dk) { run.count = Math.max(run.count, 60); run.cr = 0; if (run.ms === 1 && run.mp && run.mp.y - run.y < 600) { const P = run.things.find(T => T.k === POD && T.v === MEGA); if (P) P.hp = 1; } steer(run, autopilot(run)); step(run); if (run.ms === 2) { e = run.mp.e; rain = Math.max(rain, run.rain); } } if (e) got[weap].push(rain / (e * RAIN / 100)); }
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
  for (let s = 0; s < 30; s++) for (let i = 22; i < 160; i++) { const b = planAt(`q${s}`, i); for (const T of b.things) { if (T.k === ROGUES) assert.ok(T.n <= MOST, `${i}: ${T.n} magenta`); if (T.k === BLOB) assert.ok(T.n <= PACK_MOST); if (T.k === ROCK) assert.ok(T.n <= ROCK_MOST * 1.2, `${i}: a rock of ${T.n}`); if (T.k === BRUTE) assert.ok(T.n <= 240); } }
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
