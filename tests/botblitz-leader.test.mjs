// BOT BLITZ — THE LEADER + HIS ARMOUR, MEGA BOT's LASER (P3C; docs/botblitz.md "THE LEADER"): who he is, what cracks him and what doesn't, when, the three safe seconds, the end, the repair, the gates, and the
// promise that he ALWAYS has a way through — measured over whole courses. The other rules: tests/botblitz-engine.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, replay, isOver, hashOf, resultOf, halfWidth, halfLength, reachOf, speedAt, scoreOf, ST_OUT } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { rowAt, STRESS_SEED } from '../js/games/botblitz/course.js';
import { createHuman, wants } from '../js/games/botblitz/bot.js';

const { ADD, SUB, MUL, DIV, GUN, RIFLE, BLOB, UFO, BRUTE, ROGUES, ROCK, POD, LASER, STEEL, SHIELD, MEGA, LEAD, BEAM, BY, UF, BR, LZ, ROCK_W, ROCK_LANES, ROCK_AT, ROCK_V, AHEAD } = K;
function scene({ count = 100, gun = 0, special = 0, cr = 0, things = [], rows = [] } = {}) {
  const run = createRun({ seed: STRESS_SEED, count, gun, special });
  run.next = 1e6; run.cr = cr; run.rows = rows.map((r, i) => ({ i, ...r })); run.fa = -1e9;
  run.things = things.map((T, i) => ({ id: i + 1, x: 0, w: 1000, d: 300, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 0, ...T, hp: T.n || 0, m: T.n || 0, n0: T.k === ROCK ? T.n : 0 }));
  return run;
}
const gate = (op, n) => ({ op, n, gun: null });
const go = (run, n, at = null) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; if (at) at(run); step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t }))); } return all; };
const of = (ev, k) => ev.filter(e => e.k === k);
const steel = (x, y = 5000, more = {}) => ({ k: STEEL, y, x, w: ROCK_W, d: 900, ...more }), rock = (n, x, y = 5000, more = {}) => ({ k: ROCK, n, y, x, w: ROCK_W, d: 900, ...more });
/** plays a scene to its end (or 150 ticks) with him at `x` → what became of him */
const play = (o, x = 0, n = 150) => { const run = scene(o); run.cx = x; steer(run, x); const ev = go(run, n); return { run, ev, cracks: of(ev, 'crack'), out: run.st === ST_OUT }; };

test('GRAY STEEL hits the leader only if it covers HIS OWN width as its middle passes his line — long after it took its drones at the army\'s front; an edge hit costs only drones', () => {
  assert.deepEqual([LEAD.half, LEAD.blast, LEAD.safe / K.TICK_HZ], [350, 1050, 3]);
  const edge = ROCK_W + LEAD.half;
  for (const [x, hit] of [[0, 1], [edge - 1, 1], [-edge + 1, 1], [edge, 0], [-edge, 0], [edge + 400, 0]]) for (const n of [30, 200, 500]) { const p = play({ count: n, things: [steel(x, 8000)] }); assert.equal(p.cracks.length, hit, `${n} at ${x}`); if (halfWidth(n) + ROCK_W - Math.abs(x) >= 300) { assert.equal(of(p.ev, 'crash').length, 1, 'the drones once'); assert.ok(p.run.count < n && p.run.count > 1); } }
  const p = play({ count: 300, things: [steel(0, 9000)] }), c = of(p.ev, 'crash')[0], k = p.cracks[0]; assert.ok(k.t - c.t > 15, `${k.t - c.t} ticks between the front and him`); assert.ok(c.f > 3000 && Math.abs(k.f) <= 200, `${c.f} · ${k.f}`); assert.deepEqual([k.kind, k.by, c.on], [STEEL, BY + STEEL, 1]);
  // steered out while it rolls through the army: he is missed, the drones were charged once
  const run = scene({ count: 300, things: [steel(1125, 9000)] }); run.cx = 600; steer(run, 600); const ev = go(run, 150, r => { if (r.count < 300) steer(r, -1200); }); assert.deepEqual([of(ev, 'crash').length, of(ev, 'crack').length], [1, 0]);
  assert.equal(play({ count: 1, things: [steel(0)] }).cracks.length, 1, 'alone too'); assert.equal(play({ count: 1, things: [steel(edge)] }).cracks.length, 0);
});

test('A NUMBERED ROCK is stopped by the drones when it has no more left on it than he has of them; any other rolls on to him; one that takes the last drone cracks him there', () => {
  const at = (count, n, x = 0, left = n) => { const run = scene({ count, things: [rock(n, x, 6000)] }); run.things[0].hp = left; const ev = go(run, 150); return { run, crack: of(ev, 'crack'), crash: of(ev, 'crash')[0] }; };
  let p = at(600, 300); assert.deepEqual([p.crack.length, p.crash.on, p.run.things.length], [0, 0, 0], 'no more left on it than he has drones: stopped'); p = at(300, 300, 1100); assert.equal(p.crash.on, 1, 'one more than that: it rolls on'); assert.ok(p.crack.length === 1 && Math.abs(p.crack[0].f) <= 200 || p.run.count === 1);
  p = at(40, 45, 1400); assert.deepEqual([p.crack.length, p.crash.on], [0, 1], 'past his own width: only drones'); assert.ok(p.run.count > 1);
  p = at(200, 900, 0, 100); assert.equal(p.crack.length, 0, 'what is LEFT counts, not what it began with');
  p = at(50, 400); assert.deepEqual([p.crack.length, p.run.count, p.run.cr, p.run.st], [1, 1, 1, 0], 'the last drone: alone + cracked'); assert.ok(p.crack[0].f > 300, 'as the drones fall');
  assert.equal(at(1, 5).crack.length, 1, 'alone: any number'); const sh = play({ count: 1, special: SHIELD, things: [rock(50, 0)] }); assert.equal(sh.cracks.length, 0);
});

test('A LASER GATE slices the drones once at the army\'s flanks and is judged against him when HE reaches it: his whole width in the gap, or a direct hit', () => {
  const at = (count, x, w, cx) => play({ count, things: [{ k: LASER, y: 7000, x, w }] }, cx), room = 1000 + LZ.edge - LEAD.half;
  for (const [cx, hit] of [[0, 0], [room, 0], [-room, 0], [room + 1, 1], [-room - 1, 1]]) for (const n of [1, 200]) assert.equal(at(n, 0, 1000, cx).cracks.length, hit, `${n} at ${cx}`);
  const p = at(300, 2000, 800, -400), s = of(p.ev, 'slice'); assert.equal(s.length, 1); assert.ok(p.cracks[0].t - s[0].t > 8 && p.cracks[0].kind === LASER); assert.ok(p.run.count > 1, 'the drones pay once');
  // slipped in after the slice: only drones
  const run = scene({ count: 300, things: [{ k: LASER, y: 7000, x: 1200, w: 900 }] }); steer(run, -800); const ev = go(run, 90, r => { if (r.count < 300) steer(r, 1100); }); assert.deepEqual([of(ev, 'slice').length, of(ev, 'crack').length], [1, 0]);
});

test('A MISSILE cracks him when its middle lands within 1.05 units of him; CROWDS take only drones while he has any — alone they are direct hits; THE BEAM of the UFO never touches him, not even alone (P3D)', () => {
  const blast = (count, d) => { const run = scene({ count, things: [{ k: UFO, n: 9000, y: UF.hi, w: UF.w, st: 1, turn: 1, tm: UF.fall - 3, ax: d }] }); return { ev: go(run, 6), run, get c() { return of(this.ev, 'crack'); } }; };
  for (const n of [1, 150]) { assert.equal(blast(n, 1050).c.length, 1); assert.equal(blast(n, -1050).c.length, 1); assert.equal(blast(n, 1051).c.length, 0); } assert.ok(blast(150, 1300).run.count < 150, 'the drones under it die'); assert.equal(blast(1, 1300).run.count, 1);
  const crowd = n => play({ count: n, things: [{ k: BLOB, n: 60, y: 3000, w: 4200, d: 750 }] }); assert.equal(crowd(300).cracks.length, 0); const a = crowd(1); assert.deepEqual([a.cracks.length, a.run.count, a.out], [1, 1, false]);
  assert.equal(play({ count: 1, things: [{ k: BLOB, n: 60, y: 3000, x: 1400 + LEAD.half, w: 1400, d: 750 }] }).cracks.length, 0, 'beside him');
  const beam = n => { const run = scene({ count: n, things: [{ k: UFO, n: 9000, y: UF.f, w: UF.w, st: 3 }] }); return { ev: go(run, 200), run }; }; for (const n of [200, 12, 1]) { const b = beam(n); assert.equal(of(b.ev, 'crack').length, 0, `${n}`); assert.ok(b.run.count >= 1 && (n === 1 || b.run.count < n)); }
  // exactly one left is no crack
  const one = play({ count: 21, rows: [{ y: 600, l: gate(SUB, 20), r: gate(SUB, 20) }] }); assert.deepEqual([one.run.count, one.cracks.length], [1, 0]);
});

test('AFTER A CRACK: 3 s nothing touches him or his drones — but gates still count, never under 1 and never a crack; then a second direct hit is the end', () => {
  const danger = y => [steel(0, y), rock(900, 0, y + 1500), { k: BLOB, n: 90, y: y + 2500, w: 4200, d: 750 }, { k: LASER, y: y + 6000, x: 3500, w: 700 }], run = scene({ count: 200, things: [steel(0, 5000), ...danger(9000)], rows: [{ y: 16000, l: gate(SUB, 50), r: gate(SUB, 50) }, { y: 18000, l: gate(SUB, 1999), r: gate(ADD, 1) }] });
  run.sp = 0; const ev = go(run, 200), c = of(ev, 'crack')[0]; assert.equal(of(ev, 'crack').length, 1); const after = of(ev, 'gate'), lost = ev.filter(e => e.t > c.t && ['crash', 'trade', 'slice', 'lift', 'blast', 'trample'].includes(e.k)); assert.equal(lost.length, 0, 'the drones are safe too');
  assert.equal(after[0].to, after[0].from - 50, 'a gate counts'); assert.deepEqual([after[1].to, run.count, run.st], [1, 1, 0], 'never under 1, no second hit');
  const at = t => { const r = scene({ count: 199, cr: 1, things: [steel(0, 5000)] }); r.sf = t; return go(r, 60), r; }; assert.equal(at(180).st, 0); const e = at(0); assert.deepEqual([e.st, e.by], [ST_OUT, BY + STEEL]);
  const s = scene({ count: 200, things: [steel(0, 3000)] }); go(s, 60, r => { if (r.cr) assert.ok(r.sf > 0 && r.sf <= LEAD.safe); }); const n = s.sf; go(s, n); assert.equal(s.sf, 0);
});

test('THE END: a direct hit, or the last drone, while cracked. The drones he still has stay counted; every end has its cause; the death on a gate stays', () => {
  const p = play({ count: 199, cr: 1, things: [steel(0)] }), o = of(p.ev, 'out')[0]; assert.ok(p.out); assert.ok(p.run.count > 100, 'the count never falls to 0 while drones stand there'); assert.deepEqual([o.by, o.kind, o.left], [BY + STEEL, STEEL, p.run.count - 1]);
  const last = play({ count: 20, cr: 1, things: [{ k: BLOB, n: 900, y: 3000, w: 4200, d: 750, got: 1 }] }); assert.deepEqual([last.out, last.run.by, last.run.count], [true, BY + BLOB, 1]);
  const g = play({ count: 20, cr: 1, rows: [{ y: 1200, l: gate(SUB, 40), r: gate(ADD, 5) }] }, -300); assert.deepEqual([g.out, g.run.by, of(g.ev, 'gate')[0].to], [true, SUB, 1]);
  assert.equal(play({ count: 20, cr: 1, things: [{ k: LASER, y: 5000, x: 3000, w: 700 }] }).run.by, BY + LASER); assert.equal(resultOf(p.run).cracks, 0);
});

test('THE GATES + THE LEADER: − below 1 is a direct hit; ÷ never is; where both would hit him the better one never does — there is always a right answer', () => {
  const at = (count, l, r, x, cr = 0) => { const p = play({ count, cr, rows: [{ y: 1200, l, r }] }, x, 12); return [p.run.count, p.cracks.length, p.out]; };
  assert.deepEqual(at(1, gate(SUB, 3), gate(ADD, 3), -300), [1, 1, false]); assert.deepEqual(at(1, gate(SUB, 3), gate(ADD, 3), -300, 1), [1, 0, true]); assert.deepEqual(at(1, gate(DIV, 9), gate(ADD, 3), -300, 1), [1, 0, false], 'a ÷ does nothing to him'); assert.deepEqual(at(5, gate(DIV, 9), gate(ADD, 3), -300, 1), [1, 0, false]);
  for (const n of [1, 30]) { assert.deepEqual(at(n, gate(SUB, 40), gate(SUB, 60), -300, 1), [1, 0, false], 'the better of two'); assert.deepEqual(at(n, gate(SUB, 40), gate(SUB, 60), 300, 1), [1, 0, true]); assert.deepEqual(at(n, gate(SUB, 40), gate(SUB, 40), 300, 1), [1, 0, false], 'both the same'); }
  assert.deepEqual(at(1, gate(SUB, 40), gate(DIV, 2), -300), [1, 1, false]); assert.deepEqual(at(1, gate(SUB, 40), gate(DIV, 2), 300), [1, 0, false]);
});

test('THE REPAIR: every stop of the mothership + a SHIELD; nothing cracks him under a SHIELD, at a stop or as MEGA BOT — a − that takes the last drone there leaves him alone, not cracked; he comes out of MEGA BOT as he went in', () => {
  const pod = scene({ count: 60, cr: 1, things: [{ k: POD, n: 0, st: 1, y: 300, d: 0, w: 800, v: SHIELD }] }), ev = go(pod, 3); assert.deepEqual([pod.cr, pod.mends, of(ev, 'repair').length, of(ev, 'repair')[0].how], [0, 1, 1, 1]);
  const whole = scene({ count: 60, things: [{ k: POD, n: 0, st: 1, y: 300, d: 0, w: 800, v: SHIELD }] }); assert.equal(of(go(whole, 3), 'repair').length, 0, 'nothing to repair, nothing said');
  for (const special of [SHIELD, MEGA]) { const p = play({ count: 40, special, things: [{ k: LASER, y: 9000, x: 3600, w: 700 }, { k: UFO, n: 9000, y: UF.hi, w: UF.w, st: 1, turn: 1, tm: 1 }, { k: BRUTE, n: 9000, y: 6000, w: BR.w, d: BR.d, st: 1, acc: 6000 }], rows: [{ y: 6000, l: gate(SUB, 90), r: gate(ADD, 1) }] }, -500, 200); assert.deepEqual([p.cracks.length, p.run.count, p.run.cr, p.out], [0, 1, 0, false], `${special}`); }
  for (const cr of [0, 1]) { const run = scene({ count: 80, cr, special: MEGA }); go(run, 600); assert.deepEqual([run.sp, run.cr, run.mk], [0, cr, 0]); }
  // a whole course: each stop mends him, on the tick the army is banked
  const run = createRun({ seed: 'mend' }); let n = 0; while (n < 3 && run.t < 9000) { run.count = Math.max(run.count, 80); run.cr = 1; run.sf = 9; const e = []; step(run, e); if (of(e, 'bank').length) { n++; assert.equal(of(e, 'repair')[0].how, 0); assert.deepEqual([run.cr, run.sf], [0, 0]); } } assert.equal(n, 3); assert.equal(run.mends >= 3, true);
});

test('MEGA BOT\'S LASER (P3C): one beam that stops at nothing within 20 units — a crowd, a rock and gray steel one behind the other all burn at once; gray breaks in a third of a second; beside it and past it nothing does; the lit gate he faces counts on', () => {
  const mk = (things, rows = []) => { const run = scene({ count: 100, special: MEGA, things, rows }); run.mk = 1000; run.fa = 0; return run; };
  const line = mk([steel(0, 9000, { w: 4200 }), { k: BLOB, n: 90, y: 13000, w: 2000, d: 750 }, rock(200, 600, 15000), { k: ROGUES, n: 60, y: 17000, w: 1500, d: 1500 }, rock(200, 3900, 15000), rock(200, 0, 26000)]), ev = go(line, 16); const hp = line.things.map(T => T.hp);
  assert.ok(hp[1] < 90 && hp[2] < 200 && hp[3] < 60, `${hp}: all behind the steel too`); assert.deepEqual([hp[4], hp[5]], [200, 200], 'beside it · too far'); assert.equal(of(ev, 'crush').length, 0);
  const cut = of(go(line, 8), 'crush')[0]; assert.deepEqual([cut.kind, cut.cut, cut.t], [STEEL, 1, BEAM.steel]); assert.ok(BEAM.steel / 60 > 0.25 && BEAM.steel / 60 < 0.4 && Math.abs(BEAM.half * 2 / 2250 - 1.5) < 0.05, 'about a third of a second, about a lane and a half');
  const g = mk([steel(0, 7000, { w: 4200 })], [{ y: 12000, l: gate(SUB, 9), r: gate(SUB, 9) }]); g.cx = 900; steer(g, 900); go(g, 60); assert.equal(g.rows[0].l.n, 9); assert.ok(g.rows[0].r.op === ADD && g.rows[0].r.n > 15, 'through the steel');
});

test('ALWAYS FAIR: over whole courses the leader of 1, 50, 200 and 500 has a way past every gray rock, every rock his drones can\'t stop and every laser gate, at a hand\'s speed; never gray in both middle lanes at once', () => {
  const STEP = 50, RATE = 90; let n = 0;
  for (const N of [1, 50, 200, 500]) for (let s = 0; s < 16; s++) {
    const M = Math.floor(reachOf(N) / STEP), J = 2 * M + 1, seed = `f${s}`; let y = 0, t = 0, next = 0, L = [], can = new Uint8Array(J).fill(1), last = 0;
    while (next < 125 || L.length) {
      for (; next < 125; next++) { const B = rowAt(seed, next); if (B.y - y > AHEAD) break; for (const T of [...B.things, ...(B.his ? B.his.not : [])]) { if (T.k === LASER) assert.ok(Math.abs(T.x) + LEAD.half <= 1200 + T.w && (!T.v || T.far + LEAD.half <= 1200 + T.w), `the gap of beat ${next}`); if ([ROCK, STEEL, LASER].includes(T.k)) L.push({ ...T, i: next, y: B.y - T.back, dir: T.x > 0 ? -1 : 1 }); } }
      y += speedAt(y); t++;
      for (const T of L) {
        if (T.k === LASER) { if (T.v && T.y - y < LZ.see) { T.x += T.dir * T.v; if (Math.abs(T.x) > T.far) { T.x = Math.sign(T.x) * T.far; T.dir = -T.dir; } } } else if (T.y - y <= (T.k === STEEL && T.v ? K.AV.at : ROCK_AT)) T.y -= T.k === STEEL && T.v ? T.v : ROCK_V;   // (THE AVALANCHE's barrels have a speed of their own: P4I)
        if (T.y > y) continue; T.gone = 1; if (T.k === ROCK && (T.n < N || T.r)) continue; n++;   // (THE WALL is no thing to dodge but to break: tests/botblitz-wall.test.mjs)
        const r = Math.floor((t - last) * RATE / STEP), pre = new Int32Array(J + 1); last = t; for (let j = 0; j < J; j++) pre[j + 1] = pre[j] + can[j];
        const nx = new Uint8Array(J); let any = 0; for (let j = 0; j < J; j++) { const x = (j - M) * STEP, d = Math.abs(x - T.x); if ((T.k === LASER ? d + LEAD.half <= T.w + LZ.edge : d >= T.w + LEAD.half) && pre[Math.min(J, j + r + 1)] - pre[Math.max(0, j - r)] > 0) { nx[j] = 1; any = 1; } }
        assert.ok(any, `${seed}, beat ${T.i}: no way for the leader of ${N}`); can = nx;
      }
      const gray = L.filter(T => T.k === STEEL && !T.v && !T.gone && Math.abs(T.x) < 2000 && Math.abs(T.y - y) < 14000); for (const a of gray) for (const b of gray) assert.ok(a.x === b.x || Math.abs(a.y - b.y) > 6000, 'gray in both middle lanes');
      L = L.filter(T => !T.gone);
    }
  }
  assert.ok(n > 3000, `${n}`);
});

test('THE BOTS KNOW HIM: the careful one keeps his own width clear of gray steel, and wider once he is cracked; a replay of a cracked + mended run is the same run', () => {
  const at = cr => { const run = scene({ count: 300, cr, things: [steel(1125, 8000)] }); run.cx = 400; return wants(run); }, edge = 1125 - ROCK_W - LEAD.half; assert.ok(at(0) <= edge && at(1) <= at(0), `${at(0)} ${at(1)}`);
  let seen = 0; for (let s = 0; s < 6; s++) { const run = createRun({ seed: `rp${s}` }), H = createHuman({}); while (!isOver(run) && run.t < 9000) { steer(run, H(run)); step(run); } if (run.cracks && run.mends) seen++; const again = replay({ seed: run.seed, log: run.log, until: run.t }); assert.deepEqual([hashOf(again), again.cracks, again.mends, scoreOf(again)], [hashOf(run), run.cracks, run.mends, scoreOf(run)]); }
  assert.ok(seen > 0); const a = createRun({ seed: 'h' }), h = hashOf(a); for (const k of ['cr', 'sf', 'cracks', 'mends']) { a[k]++; assert.notEqual(hashOf(a), h, k); a[k]--; }
});
