// BOT BLITZ — THE HUNTERS (P3D; docs/botblitz.md "THE UFO" + "THE BRUTE"): the three missiles + the swoop, the march + the charge, what each one costs, when it is told, when it is gone — and the promise that
// THE LEADER can dodge every missile and every charge, from any place on the road, with any army. Stepped for real on an empty causeway or on the course itself. The other rules: tests/botblitz-engine.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, replay, isOver, isLit, hashOf, halfWidth, reachOf, isTarget, speedAt } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { rowAt, planAt, lineOf, speedOf, sectorOf, SHUFFLED, STRESS_SEED, ONLY } from '../js/games/botblitz/course.js';
import { autopilot } from '../js/games/botblitz/bot.js';

const { TICK_HZ, ADD, SUB, GUN, PISTOL, RIFLE, MINIGUN, BLOB, UFO, BRUTE, ROGUES, ROCK, STEEL, POD, SHIELD, ROCKETS, ARC, MEGA, UF, BR, LEAD, LIT, GATE_EVERY, LANE_HALF } = K;
function scene({ count = 100, gun = 0, special = 0, things = [], rows = [], cold = false } = {}) {
  const run = createRun({ seed: STRESS_SEED, count, gun, special });
  run.next = 1e6; run.rows = rows.map((r, i) => ({ i, ...r })); if (cold) run.fa = -1e9;
  run.things = things.map((T, i) => ({ id: i + 1, x: 0, w: 1000, d: 300, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 0, ...T, hp: T.n || 0, m: T.n || 0, n0: 0 }));
  return run;
}
const gate = (op, n) => ({ op, n, gun: null });
const go = (run, n, at = null) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; if (at) at(run); step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t }))); } return all; };
const of = (ev, k) => ev.filter(e => e.k === k);
const ufo = (o = {}) => ({ k: UFO, n: 9000, x: 0, y: 22000, w: UF.w, v: 12, ...o }), low = (o = {}) => ufo({ y: UF.f, st: 3, ...o }), brute = (o = {}) => ({ k: BRUTE, n: 9000, x: 0, y: 16000, w: BR.w, d: BR.d, v: 10, ...o }), near = (o = {}) => brute({ y: 6200, st: 1, acc: 6200, ...o });
/** three pairs a beat apart, the first one `y` ahead */
const three = (y = 6000) => [0, 1, 2].map(i => ({ i, y: y + i * GATE_EVERY, l: gate(ADD, 1), r: gate(ADD, 1) }));

test('THE HUNT: three pairs, three missiles — the ring follows until a line is passed, LOCKS there and stays; the missile lands 1.0 s later (P4G), about 11 units before the next pair; nothing can hit him up there', () => {
  const run = scene({ count: 60, gun: RIFLE, things: [ufo()], rows: three() }); const at = []; let hung = true;
  const ev = go(run, 700, r => { const T = r.things[0]; steer(r, r.t % 90 < 45 ? 1500 : -1500); if (T && T.st === 1) { hung = hung && !isTarget(T) && T.y - r.y >= UF.hi - 200 && T.hp === 9000; if (T.tm) at.push([T.turn, T.ax]); } });
  const L = of(ev, 'lock'), B = of(ev, 'blast'), G = of(ev, 'gate'); assert.equal(L.length, 3); assert.equal(B.length, 3); assert.ok(hung, 'out of reach, unhurt');
  L.forEach((l, j) => { assert.equal(l.n, j + 1); assert.equal(l.t, G[j].t, 'as you pass the pair'); assert.equal(B[j].t - l.t, UF.fall); assert.equal(B[j].ax, l.x); assert.deepEqual([...new Set(at.filter(a => a[0] === j + 1).map(a => a[1]))], [l.x], 'it stays where it locked'); });
  assert.ok(Math.abs(UF.fall / TICK_HZ - 1) < 0.01); for (const i of [30, 60, 100]) { const left = GATE_EVERY - UF.fall * speedOf(i); assert.ok(left > 10000 && left < 14000, `beat ${i}: ${left} before the next line`); }
  const S = of(ev, 'swoop'); assert.equal(S.length, 1); assert.equal(S[0].t, B[2].t, 'the last one lands, he comes down');
});

test('ONE SECOND TO GET OUT (P4G): 60 ticks from the lock to the landing — a leader who leaves in time is never touched, one who stays is hit', () => {
  const run1 = late => { const run = scene({ count: 40, gun: RIFLE, things: [ufo()], rows: three() }); let t0 = 0; const ev = go(run, 500, r => { const T = r.things[0]; if (T && T.tm && T.turn === 1 && !t0) t0 = r.t; steer(r, t0 ? Math.min(3000, Math.max(0, r.t - t0 - late) * 100) : 0); }); return { hit: of(ev, 'blast')[0], lock: of(ev, 'lock')[0] }; };
  assert.equal(UF.fall, 60); const stay = run1(999), out = run1(20), slow = run1(52); assert.equal(stay.hit.him, 1); assert.equal(stay.hit.t - stay.lock.t, 60); assert.equal(out.hit.him, 0, 'a third of a second to see it is enough'); assert.equal(slow.hit.him, 1);
});

test('THE BLAST: 1.4 units round its middle, 45 % of the drones that stand in it, never the last one; the leader only within 1.05; a SHIELD and MEGA BOT stop it', () => {
  const hit = (count, ax, special = 0) => { const run = scene({ count, special, cold: true, things: [ufo({ y: UF.hi, st: 1, turn: 1, tm: UF.fall - 30, ax })] }); const ev = go(run, 40); return { run, b: of(ev, 'blast')[0], cracks: of(ev, 'crack').length }; };
  assert.deepEqual([UF.blast, UF.kill, LEAD.blast], [1400, 45, 1050]);
  const small = hit(12, 0); assert.ok(small.b.n >= 4 && small.b.n <= 5, `a small army stands in it whole: ${small.b.n} of 12`); assert.equal(small.cracks, 1);
  const wide = hit(400, 0); assert.ok(wide.b.n > 60 && wide.b.n < 180, `a wide one only in part: ${wide.b.n} of 400`); assert.equal(wide.run.count, 400 - wide.b.n);
  assert.equal(hit(1, 0).run.count, 1); const far = hit(100, halfWidth(100) + UF.blast + 60); assert.deepEqual([far.b.n, far.cracks], [0, 0], 'beside the army: nothing');
  for (const s of [SHIELD, MEGA]) { const p = hit(100, 0, s); assert.deepEqual([p.run.count, p.cracks], [100, 0], `${s}`); }
});

test('THE SWOOP: he comes down into range, follows you, his beam lifts drones for three seconds — never the leader, not even alone; stepping aside costs him bots; then he is gone FOR GOOD with them', () => {
  const run = scene({ count: 200, cold: true, things: [ufo({ y: UF.hi, st: 2 })] }); steer(run, 0); const ev = go(run, 420), g = of(ev, 'gone')[0]; assert.equal(of(ev, 'lift').reduce((n, e) => n + e.n, 0), g.n); assert.equal(run.count, 200 - g.n); assert.ok(g.n > 60 && g.n <= 200 * UF.most / 100, `${g.n}`);   // (P4L: never more than half)
 
  assert.equal(UF.on / TICK_HZ, 3); assert.equal(of(ev, 'crack').length, 0); assert.equal(of(ev, 'down').length, 0); const was = run.count; go(run, 300); assert.equal(run.count, was, 'nobody comes back'); assert.ok(run.things.every(T => T.k !== UFO));
  for (const count of [1, 2]) { const a = scene({ count, cold: true, things: [low()] }), e = go(a, 200); assert.equal(a.count, 1); assert.equal(of(e, 'crack').length, 0, 'never him'); assert.equal(a.st, 0); }
  const away = scene({ count: 40, cold: true, things: [low()] }); go(away, 100, r => steer(r, r.t % 100 < 50 ? 9e6 : -9e6)); assert.ok(away.count > 15 && away.count > 200 - 200, `${away.count} of 40`); const still = scene({ count: 40, cold: true, things: [low()] }); go(still, 100, r => steer(r, 0)); assert.ok(still.count < away.count, 'he follows, but slower than you');
  for (const special of [SHIELD, MEGA]) { const s = scene({ count: 100, special, cold: true, things: [low({ n: 9e6 })] }); const e = go(s, 180); assert.equal(of(e, 'lift').length, 0, 'a SHIELD, MEGA BOT: nobody'); assert.ok(special === MEGA ? of(e, 'down').length === 1 : s.count === 100, 'MEGA BOT cuts him down'); }
});

test('SHOT DOWN before he leaves: every stolen bot rains back + his prize; his number is ALWAYS his health — what he stole is somewhere else', () => {
  const run = scene({ count: 150, cold: true, things: [low({ n: 400, v: 14 })] }), T = run.things[0]; go(run, 90); const got = T.got; assert.ok(got > 20); assert.equal(T.hp, 400, 'stealing never changes his number'); run.fa = 0; T.hp = 1; const d = of(go(run, 30), 'down')[0]; assert.ok(d.n >= got + 14); assert.equal(run.count, 150 + 14);
});

test('HE MARCHES: he keeps pace with you, every hit shoves him back a little — never past you, never behind you; the RIFLE only slows him, all fire of a special stops him or drives him off', () => {
  const push = (gun, special) => { const run = scene({ count: 100, gun, special, things: [near({ acc: 11000, y: 11000 })] }), T = run.things[0]; if (gun === MINIGUN) run.mini = 600; let f = 0; for (let i = 0; i < 100 && T.st === 1; i++) { steer(run, T.x); step(run); f = T.acc; } return 11000 - f; };
  const none = (() => { const run = scene({ count: 100, cold: true, things: [near({ acc: 11000, y: 11000 })] }); go(run, 60); return 11000 - run.things[0].acc; })(); assert.equal(none, 60 * BR.march);
  const rifle = push(RIFLE, 0); assert.ok(rifle > 0 && rifle < 100 * BR.march, `the RIFLE slows him: ${rifle}`); for (const [g, s] of [[MINIGUN, 0], [RIFLE, ROCKETS], [RIFLE, ARC]]) assert.ok(push(g, s) < rifle * 0.55, `gun ${g}, special ${s}: ${push(g, s)} against ${rifle}`);
  const run = scene({ count: 100, gun: RIFLE, things: [brute({ y: 20000 })] }); let least = 1e9; go(run, 520, r => { const T = r.things[0]; if (T && T.st < 9) least = Math.min(least, T.y - r.y); }); assert.ok(least >= BR.end, `always ahead of the leader: ${least}`);
});

test('THE CHARGE: at six units, or three seconds after he is in reach, he roars and locks YOUR side; 0.7 s later he runs, down one lane as wide as he is, and crashes into the rail: stunned 1.5 s, double damage, then off the road', () => {
  assert.deepEqual([BR.near, BR.late / TICK_HZ, BR.roar / TICK_HZ, BR.lane, BR.w, BR.stun], [6000, 3, 0.7, 2250, 1500, 88]);   // (P4L: two ticks shorter: he was still getting up as the next pair lit)
  for (const side of [-1, 1]) {
    const run = scene({ count: 30, cold: true, things: [near()] }); run.cx = side * 1200; steer(run, side * 1200); const ev = go(run, 260, r => { if (r.things[0] && r.things[0].st >= 2) steer(r, -side * 9e6); });
    const [ro, ch, sl, go1] = ['roar', 'charge', 'slam', 'gone'].map(k => of(ev, k)[0]); assert.equal(ro.x, side * BR.lane); assert.equal(ch.t - ro.t, BR.roar); assert.equal(sl.t - ch.t, BR.run); assert.equal(sl.n, 0); assert.equal(go1.t - sl.t, BR.stun); assert.deepEqual([of(ev, 'trample').length, of(ev, 'crack').length, run.count], [0, 0, 30]);
  }
  // however far he is pushed back: three seconds after he came into reach he roars
  const far = scene({ count: 60, cold: true, things: [near({ acc: 13000, y: 13000 })] }), f = go(far, 240, r => { const T = r.things[0]; if (T && T.st === 1) T.acc = 13000; }); assert.ok(of(f, 'roar')[0].t <= BR.late + 1);
  const T = scene({ count: 60, gun: RIFLE, things: [near({ st: 4, x: 2250, acc: 2700, y: 2700, n: 5000 })] }), q = T.things[0]; T.cx = 2250; steer(T, 2250); go(T, 80, () => { q.x = 2250; }); const dbl = 5000 - q.hp; const P = scene({ count: 60, gun: RIFLE, things: [near({ st: 2, x: 2250, ax: 2250, acc: 2700, y: 2700, tm: -100, n: 5000 })] }), z = P.things[0]; P.cx = 2250; steer(P, 2250); go(P, 80); assert.ok(dbl > 1.6 * (5000 - z.hp), `stunned: ${dbl} against ${5000 - z.hp}`);
});

test('IF HE HITS: 40 % of the drones by the share of him the army covers, ONCE; the leader only if he covers his own width; a SHIELD holds', () => {
  const charge = (count, x, special = 0) => { const run = scene({ count, special, cold: true, things: [near({ x: 2250, st: 2, tm: BR.roar - 2, ax: 2250 })] }); run.cx = x; steer(run, x); const ev = go(run, 60); return { run, ev, c: of(ev, 'crack').length, t: of(ev, 'trample') }; };
  const full = charge(300, 1500); assert.equal(full.t.length, 1); assert.ok(full.t[0].n > 100 && full.t[0].n <= 120, `${full.t[0].n} of 300`); assert.equal(full.c, 1);
  const edge = charge(200, 2250 - BR.w - LEAD.half - 20); assert.equal(edge.c, 0, 'past his own width: only drones'); assert.ok(edge.t[0].n > 0 && edge.t[0].n < 80); assert.equal(charge(30, -1500).run.count, 30); const s = charge(100, 2250, SHIELD); assert.deepEqual([s.run.count, s.c], [100, 0]);
});

test('HIS DAMAGE is told at two thirds + at one third; shot down he bursts into his bots; MEGA BOT runs him over for the rampage\'s own rain', () => {
  const run = scene({ count: 100, gun: RIFLE, things: [near({ n: 30, v: 12, acc: 9000, y: 9000 })] }); const ev = go(run, 170, r => { const T = r.things[0]; if (T) { steer(r, T.x); T.tm = 0; T.acc = 9000; } }), p = of(ev, 'part'); assert.deepEqual(p.map(e => e.n), [1, 2]); assert.equal(of(ev, 'down')[0].n, 12); assert.equal(run.count, 112);
  const him = scene({ count: 100, special: MEGA, cold: true, things: [near({ n: 90, g: 7, v: 0, acc: 5000, y: 5000 })] }); him.mk = 1000; him.mp = { i: 0, y: 0, e: 100, him: [], not: [] }; him.ms = 2; const e = go(him, 90, r => { r.fa = -1e9; }); assert.deepEqual([of(e, 'crush').length + of(e, 'down').length, of(e, 'crack').length, him.count], [1, 0, 107], 'cut down or run over');
});

test('A WAY THROUGH: THE LEADER dodges every missile + every charge from ANY place on the road, with an army of 1, 50, 200 + 500; a big army may lose drones at its edges, never more than a third', () => {
  for (const count of [1, 50, 200, 500]) {
    const reach = reachOf(count); let worst = 0;
    for (let s = 0; s <= 8; s++) {
      const x = Math.round(-reach + 2 * reach * s / 8);
      // a missile: he goes to the side with more room as it locks (a thumb needs a moment: 12 ticks)
      for (const late of [0, 12]) { const run = scene({ count, cold: true, things: [ufo({ y: UF.hi, st: 1 })], rows: [{ y: 400, l: gate(ADD, 0), r: gate(ADD, 0) }] }); run.cx = x; steer(run, x); let lock = 0; const ev = go(run, 90, r => { const T = r.things[0]; if (T.tm && !lock) lock = r.t; if (lock && r.t >= lock + late) steer(r, x > 0 ? -9e6 : 9e6); }); assert.equal(of(ev, 'blast').length, 1); assert.equal(of(ev, 'crack').length, 0, `a missile: ${count} at ${x}, ${late} late`); worst = Math.max(worst, 1 - run.count / count); }
      // a charge: he locks the side you are on, you go to the other one
      for (const late of [0, 12]) { const run = scene({ count, cold: true, things: [near({ acc: 6050, y: 6050, x: Math.max(-2250, Math.min(2250, x)) })] }); run.cx = x; steer(run, x); let lock = 0; const ev = go(run, 200, r => { const T = r.things[0]; if (T && T.st === 2 && !lock) lock = r.t; if (lock && r.t >= lock + late) steer(r, T && T.ax > 0 ? -9e6 : T ? 9e6 : r.cx); }); assert.equal(of(ev, 'slam').length, 1, 'he meets the rail'); assert.equal(of(ev, 'crack').length, 0, `a charge: ${count} at ${x}, ${late} late`); worst = Math.max(worst, 1 - run.count / count); }
    }
    assert.ok(worst <= (count > 50 ? 0.34 : 0), `${count}: ${Math.round(worst * 100)} % at most`);
  }
});

test('IN THE COURSE: the hunt = three pairs with nothing beside them, then the swoop, two beats or more without a pair; the brute comes after EVERY minigun gate, ROCKETS + LIGHTNING pod with a pack, one gun a sector; no gold rock holds a gun', () => {
  let hunts = 0, brutes = 0; const kinds = {};
  for (let s = 0; s < 40; s++) for (let i = 0; i < 210; i++) {
    const b = planAt(`q${s}`, i); for (const T of b.things) if (T.k === ROCK) assert.ok(T.v >= 0 || -T.v === SHIELD, 'strays or a SHIELD only');
    if (b.danger === 'U') { hunts++; for (const j of [0, 1, 2]) { const c = planAt(`q${s}`, i + j); assert.ok(c.l, 'a pair'); assert.equal(c.things.filter(T => T.k !== UFO).length, 0, 'alone'); } for (const j of [3, 4]) { const c = planAt(`q${s}`, i + j); assert.ok(!c.l && !c.things.length && c.plan === 'v', 'the swoop'); } assert.ok(sectorOf(i) >= SHUFFLED); assert.equal(planAt(`q${s}`, i + 3).plan, 'v'); }
    const gun = [b.l, b.r].some(g => g && g[0] === GUN && g[1] === MINIGUN) ? 'mini' : (b.things.find(T => T.k === POD && (T.v === ROCKETS || T.v === ARC)) || {}).v; if (!gun) continue; kinds[gun] = (kinds[gun] || 0) + 1; brutes++;
    const [c, d] = [1, 2].map(j => planAt(`q${s}`, i + j)); assert.ok(!c.l && !d.l, 'two beats without a pair'); assert.equal([...c.things, ...d.things].filter(T => T.k === BRUTE).length, 1, 'ONE brute'); assert.ok([...c.things, ...d.things].some(T => T.k === BLOB || T.k === ROGUES), 'and his pack'); assert.ok([...b.things, ...c.things, ...d.things].every(T => T.k !== STEEL && T.k !== ROCK));
  }
  assert.ok(hunts >= 40 * 2 && brutes >= 40 * 2, `${hunts} · ${brutes}`); assert.ok(kinds.mini && kinds[ROCKETS] && kinds[ARC], JSON.stringify(kinds));
});

test('HE IS IN SIGHT when you reach the gun, and gone before the next pair lights up — taken or not, shot or not, dodged or not; the UFO too', () => {
  let guns = 0, seen = 0, hunts = 0;
  for (let s = 0; s < 14; s++) for (const take of [0, 1]) {
    const run = createRun({ seed: `h${s}`, count: 60, gun: RIFLE }); let last = -1;
    while (!isOver(run) && run.t < 11000) {
      run.count = Math.max(run.count, 90); run.cr = 0; if (!take) for (const T of run.things) if (T.k === POD && T.v !== MEGA) T.st = 10; steer(run, take ? autopilot(run) : ((run.t >> 6) & 1 ? 2000 : -2000)); const ev = []; step(run, ev);
      for (const e of ev) if (e.k === 'gate') { const r = planAt(run.seed, e.i); if (r.plan === 'm') { guns++; if (run.things.some(T => T.k === BRUTE && T.y - run.y < 34000)) seen++; } }
      const q = run.rows.find(r => r.l); if (q && isLit(run, q) && q.i !== last) { last = q.i; const plan = planAt(run.seed, q.i), T = run.things.find(t => (t.k === BRUTE && t.st > 0 && t.st < 9) || (t.k === UFO && t.st > 1 && t.st < 9)); assert.ok(!T, `h${s}, beat ${q.i} (${plan.plan}): ${T && [T.k, T.st, T.y - run.y]}`); if (plan.danger === 'U') hunts++; }
    }
  }
  assert.ok(guns >= 6 && seen === guns, `${seen} of ${guns}`); assert.ok(hunts >= 3, `${hunts}`);
});

test('A HUNT + A BRUTE replay to the same hash; every number of theirs is in it', () => {
  for (const [id, sp] of [['ufo', 0], ['ufo', SHIELD], ['brute', 0], ['brute', ROCKETS]]) {
    const run = createRun({ seed: `${ONLY}${id}`, count: 90, gun: RIFLE, special: sp }); let met = 0; while (!isOver(run) && run.t < 4200) { steer(run, run.t % 700 < 350 ? autopilot(run) : (run.t * 37) % 7000 - 3500); step(run); if (run.things.some(T => T.k === (id === 'ufo' ? UFO : BRUTE) && T.st > 0)) met++; }
    assert.ok(met > 60, `${id}: ${met}`); assert.equal(hashOf(replay({ seed: `${ONLY}${id}`, count: 90, gun: RIFLE, special: sp, log: run.log, until: run.t })), hashOf(run), id);
  }
  const run = scene({ things: [ufo({ st: 1, turn: 2, tm: 9, ax: 500 }), near({ r: 1 })] }), was = hashOf(run); for (const j of [0, 1]) for (const k of ['st', 'tm', 'ax', 'turn', 'acc', 'got', 'hp', 'm', 'r', 'dir', 'x', 'y']) { const q = structuredClone(run); q.things[j][k]++; assert.notEqual(hashOf(q), was, `${j} ${k}`); }
});
