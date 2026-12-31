// BOT BLITZ P4B — YOUR ARMY (docs/botblitz.md "THE ARMY SAVES YOU" · "THE COLUMN" · "SHUFFLED RUNS"): the save (199 · 200 · 201 bots as the hit first touches, by every danger; what the screen promised is always kept), the column's shape +
// its fire, the tail that nothing hits, the safe pair behind a ship, no more 9,999, the hands over 2,000 seeds — and ALWAYS A WAY THROUGH, with a human's reaction. The other rules: tests/botblitz-engine.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, replay, isOver, hashOf, resultOf, saveState, halfWidth, halfLength, reachOf, reachAt, longOf, ST_OUT } from '../js/games/botblitz/engine.js';
import { approach, colsOf } from '../js/games/botblitz/army.js';
import * as K from '../js/games/botblitz/tuning.js';
const { FP } = K;
import { planAt, rowAt, firstOf, lenOf, sectorOf, isRide, handOf, handAt, miniOf, lineOf, speedOf, avalancheBeats, megaBeats, ufoBeats, bruteBeats, gunBack, tempoOf, SHUFFLED, BOSS_K, BOSS_ARMY, STRESS_SEED, ONLY } from '../js/games/botblitz/course.js';
import { cwarnOf, croundOf, CLAWS, CORE } from '../js/games/botblitz/fight.js';
import { createHuman, BEN } from '../js/games/botblitz/bot.js';
import { createSwarm, packSlots, tailSlots, bodiesOf, PACK, MOST, CAP } from '../js/games/botblitz/swarm.js';

const { ADD, SUB, MUL, DIV, BLOB, UFO, BRUTE, ROGUES, ROCK, STEEL, LASER, POD, SHIELD, MEGA, LEAD, SAVE, COUNT_MAX, WIDE, BY, BOSS, UF, BR, AV, BS, ROCK_W, ROCK_D, RIFLE, MINIGUN, LANE_HALF, LIT, SPEED, GATE_EVERY, AHEAD } = K;
const FRESH = { x: 0, w: 1000, d: 300, st: 0, tm: 0, ax: 0, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 0, dr: 0, sw: 0, c1: 0, c2: 0 };
function scene({ count = 100, gun = 0, special = 0, cr = 0, things = [], rows = [] } = {}) {
  const run = createRun({ seed: STRESS_SEED, count, gun, special }); run.next = 1e6; run.cr = cr; run.rows = rows.map((r, i) => ({ i, ...r })); run.fa = -1e9;
  run.things = things.map((T, i) => ({ id: i + 1, ...FRESH, ...T, hp: T.n || 0, m: T.n || 0, n0: T.n || 0 })); return run;
}
const gate = (op, n) => ({ op, n, gun: null }), of = (ev, k) => ev.filter(e => e.k === k), steel = (x, y = 5000, more = {}) => ({ k: STEEL, y, x, w: ROCK_W, d: ROCK_D, ...more });
const go = (run, n, at = null) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; if (at) at(run); step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t, left: run.count }))); } return all; };
/** THE BOSS's laser (kind 1) or MEGA LASER (2) over an army of `n` whose leader stands at `x` */
function called(kind, n, x, { cr = 0, rd = 0, seed = 'w1' } = {}) {
  const run = createRun({ seed, count: n, gun: RIFLE }), A = firstOf(BOSS_K); run.y = run.y0 = lineOf(A - 1) + 4920; run.next = A; run.rows = []; run.things = []; run.gate = 40; run.stops = 8; run.zone = 6; while (!run.boss) step(run);
  run.cr = cr; run.sp = run.spT = run.sp2 = 0; run.count = n; run.rows = []; const B = run.boss; B.nx = 0; B.t = 1000; run.cx = run.x = x; run.sf = 0; B.ln = 9;
  if (kind === 1) { B.ph = CLAWS; B.pt = BS.first - 1; } else { B.ph = CORE; B.pt = 0; B.rd = rd; } return run;
}
/** every danger there is, each on its way to him, whatever he has */
const HITS = {
  'gray steel': n => scene({ count: n, cr: 1, things: [steel(0, 8000)] }),
  'an avalanche\'s row': n => scene({ count: n, cr: 1, things: [steel(-1125, 8000, { r: 1 }), steel(-3375, 8000, { r: 2 })] }),
  'a numbered rock': n => scene({ count: n, cr: 1, things: [{ k: ROCK, n: 900, y: 8000, w: ROCK_W, d: ROCK_D }] }),
  'the wall': n => Object.assign(scene({ count: n, cr: 1, things: K.ROCK_LANES.map((x, j) => ({ k: ROCK, n: 900, y: 8000, x, w: ROCK_W, d: ROCK_D, r: j === 1 ? 2 : 1 })) }), { wi: 0 }),   // (its numbers stay as written here: more than he has)
  'a missile': n => scene({ count: n, cr: 1, things: [{ k: UFO, n: 9000, y: UF.hi, w: UF.w, st: 1, turn: 1, tm: UF.fall - 30, ax: 0 }] }),
  'jelly that takes everybody': n => scene({ count: n, cr: 1, things: [{ k: BLOB, n: 3000, y: 6000, w: 4200, d: 750, got: 1 }] }),
  'magenta that takes everybody': n => scene({ count: n, cr: 1, things: [{ k: ROGUES, n: 3000, y: 9000, w: 2500, d: 2500 }] }),
  'the brute': n => scene({ count: n, cr: 1, things: [{ k: BRUTE, n: 9000, w: BR.w, d: BR.d, y: 6200, st: 1, acc: 6200 }] }),
  'a laser gate': n => scene({ count: n, cr: 1, things: [{ k: LASER, x: 3000, y: 5000, w: 700 }] }),
  'the boss\'s laser': n => called(1, n, 1000, { cr: 1 }), 'the MEGA LASER': n => called(2, n, 0, { cr: 1 }),
};

test('THE ARMY SAVES YOU: cracked, hit, and 200 bots or more as the hit first touched the army = he lives; 199 = the end — by every danger there is', () => {
  assert.deepEqual([SAVE.need, SAVE.cost, SAVE.most], [200, 50, 1]);
  for (const [name, make] of Object.entries(HITS)) for (const n of [199, 200, 201, 500]) {
    const run = make(n); if (name === 'the MEGA LASER') { step(run); run.cx = run.x = run.boss.lx > 0 ? -1200 : 1200; } if (name === 'the brute') run.cx = run.x = 1500; const x = run.x, ev = go(run, 260, r => { r.x = x; if (r.saves) r.sf = 999; }), s = of(ev, 'save')[0], say = `${name}, ${n}`;
    if (n < 200) { assert.ok(run.st === ST_OUT && !s && run.saves === 0, `${say}: the end`); continue; }
    assert.ok(s && !isOver(run), `${say}: he lives`); assert.equal(run.saves, 1); assert.equal(of(ev, 'save').length, 1); assert.equal(run.cr, 1, 'he stays cracked');
    // half of what he had as it touched him, IN ALL: the hit's own losses are part of it
    assert.equal(s.n1, n, say); assert.equal(s.n, n >> 1, say); assert.equal(s.to, n - (n >> 1), `${say}: ${JSON.stringify(s)}`);
  }
});

test('… then the usual 3 s of safety, the row is thrown aside; ONCE a run (P4F): the second time is the end, however many he has; a SHIELD goes first and costs nothing', () => {
  const run = scene({ count: 900, cr: 1, things: [steel(0, 5000), steel(200, 13000), steel(0, 45000)] }), ev = go(run, 1500), S = of(ev, 'save'); assert.equal(S.length, SAVE.most); assert.equal(S.length, 1); assert.equal(S[0].to, 450);
  const end = of(ev, 'out')[0]; assert.ok(end.t - S[0].t > LEAD.safe + 60, 'what came within the three seconds did nothing'); assert.ok(run.st === ST_OUT && run.count > SAVE.need && run.saves === 1, `the second time: ${run.st} ${run.count}`); assert.equal(resultOf(run).saves, 1);
  const one = scene({ count: 400, cr: 1, things: [steel(0, 5000)] }); const e1 = go(one, 60, r => { if (r.saves) assert.ok(r.sf > 0 && r.sf <= LEAD.safe); }); assert.equal(of(e1, 'save').length, 1); go(one, one.sf); assert.equal(one.sf, 0);
  const sh = scene({ count: 400, cr: 1, special: SHIELD, things: [steel(0, 5000)] }); go(sh, 80); assert.deepEqual([sh.saves, sh.count, isOver(sh)], [0, 400, false], 'the SHIELD held');
  const whole = scene({ count: 400, things: [steel(0, 5000)] }); go(whole, 80); assert.deepEqual([whole.saves, whole.cr, whole.cracks], [0, 1, 1], 'whole: his armour first, as always');
});

test('TWO SIDE BY SIDE ARE ONE HIT: whatever stands next to the one that would end him, in whatever order they roll — half of what he had as the row touched the army, never more', () => {
  for (const xs of [[-1125, 1125], [1125, -1125], [...K.ROCK_LANES], [...K.ROCK_LANES].reverse()]) for (const x of [-900, 0, 700]) for (const count of [200, 320, 500]) for (const r of [0, 1]) {   // (r = 1: an avalanche's row)
    const run = scene({ count, cr: 1, things: xs.map(q => steel(q, 9000, { r })) }); run.cx = x; steer(run, x); const ev = go(run, 200), s = of(ev, 'save');
    assert.equal(s.length, 1, `${xs} ${x} ${count}`); assert.equal(s[0].n1, count); assert.equal(s[0].to, count - Math.floor(count / 2), `${xs} ${x} ${count}`); assert.equal(run.count, s[0].to, 'and nothing after it');
  }
});

test('A GATE THAT TAKES EVERYBODY is his own choice: nobody saves him from it, whatever he has', () => {
  for (const n of [200, 500, 1500]) { const run = scene({ count: n, cr: 1, rows: [{ y: 600, l: gate(SUB, 1999), r: gate(ADD, 5) }] }); steer(run, -900); run.cx = -900; go(run, 20); assert.deepEqual([run.st, run.saves, run.by], [ST_OUT, 0, SUB], `${n}`); }
});

test('WHAT THE SCREEN PROMISED IS ALWAYS KEPT: whole runs of both players — whenever a hit comes while he is cracked, BLUE as the tick began = saved, RED = the end; never below one bot; never more than half', () => {
  let saved = 0, ended = 0, blue = 0, red = 0; const by = {};
  for (const [opt, n] of [[BEN, 66], [{}, 70]]) for (let i = 0; i < n; i++) {
    const run = createRun({ seed: `army-${i}` }), H = createHuman({ who: `a${i}`, ...opt });
    while (!isOver(run)) {
      steer(run, H(run)); const was = saveState(run), had = run.count, ev = []; step(run, ev); if (was === 2) blue++; else if (was === 1) red++;
      const s = ev.find(e => e.k === 'save'), o = ev.find(e => e.k === 'out');
      if (s) { saved++; by[s.by] = (by[s.by] || 0) + 1; assert.equal(was, 2, `army-${i} at ${run.t}: saved on red (${had}, ${JSON.stringify(s)})`); assert.ok(run.count >= 1 && s.to === Math.max(1, s.from + s.had - s.n) && s.n === Math.floor(s.n1 / 2) && s.n1 >= 200, JSON.stringify(s)); }
      if (o && o.by >= BY) { ended++; assert.notEqual(was, 2, `army-${i} at ${run.t}: ended on blue by ${o.by} with ${had}`); }
      assert.ok(run.saves <= SAVE.most && run.count >= 1);
    }
  }
  assert.ok(saved > 30 && ended > 40 && blue > 5000 && red > 5000 && Object.keys(by).length >= 2, JSON.stringify({ saved, ended, blue, red, by }));
});

test('THE SAVE IS IN THE HASH, THE RESULT + THE REPLAY', () => {
  const run = scene({ count: 300, things: [steel(0)] }), h = hashOf(run); run.saves++; assert.notEqual(hashOf(run), h); run.saves--; run.things[0].c1++; assert.notEqual(hashOf(run), h); run.things[0].c1--; run.things[0].c2++; assert.notEqual(hashOf(run), h);
  let n = 0; for (let i = 0; n < 4 && i < 60; i++) { const r = createRun({ seed: `army-${i}` }), H = createHuman(BEN); while (!isOver(r)) { steer(r, H(r)); step(r); } if (!r.saves) continue; n++; const b = replay({ seed: r.seed, log: r.log, until: r.t }); assert.equal(hashOf(b), hashOf(r)); assert.deepEqual(resultOf(b), resultOf(r)); assert.equal(resultOf(b).saves, r.saves); } assert.equal(n, 4);
});

test('THE COLUMN: from 150 bots on the shape that can be hit never changes; the fire is that of the same twelve guns; what goes past HIS shape touches nobody, however long the tail', () => {
  assert.equal(WIDE, 150); const H = [halfWidth(150), halfLength(150), reachOf(150)];
  for (const n of [150, 151, 300, 500, 1000, COUNT_MAX]) { assert.deepEqual([halfWidth(n), halfLength(n), reachOf(n)], H); assert.equal(colsOf(n), K.COLS); for (const g of [RIFLE, MINIGUN]) assert.deepEqual(approach(n, g), approach(150, g), 'the fire of 150'); } assert.ok(halfWidth(100) < H[0]);
  const fired = n => { const run = scene({ count: n, gun: RIFLE, rows: [{ y: LIT + 600, l: gate(ADD, 100), r: gate(ADD, 100) }] }); run.fa = 0; run.cx = 2000; steer(run, 2000); go(run, (LIT + 600) / SPEED - 1); return run.rows[0].l.n + run.rows[0].r.n - 200; };
  const F = [100, 150, 300, 500].map(fired); assert.ok(F.every(f => Math.abs(f - F[1]) <= 3) && F[2] === F[1] && F[3] === F[1], `${F}`);
  // THE TAIL IS NEVER HIT: steel rolls by beside him; once its back edge is behind his shape he swings across, right over where the tail is drawn
  for (const n of [300, 500, 1500]) { const run = scene({ count: n, things: [steel(2900, 6000)] }); run.cx = -1200; steer(run, -1200); const ev = go(run, 260, r => { const T = r.things[0]; if (!T || T.y - r.y < -(longOf(r) + ROCK_D)) steer(r, 1200); }); assert.equal(run.count, n, `${n}: ${JSON.stringify(ev.slice(0, 2))}`); }
  // … and in front the whole army pays: a share of ALL of them
  const pay = n => { const run = scene({ count: n, things: [steel(0, 6000)] }); go(run, 200); return (n - run.count) / n; }; assert.ok(Math.abs(pay(150) - pay(600)) < 0.02, `${pay(150)} ${pay(600)}`);
});

const plan = (s, k) => Array.from({ length: lenOf(k) }, (_, j) => planAt(s, firstOf(k) + j));
test('THE SAFE PAIR: behind every ship from about 1:04 on (THE BOSS\'s own sector but for that): + against +, the smaller 35 – 41 % of the expected army, the better one 25 – 40 % more, nothing beside it, no extra beat', () => {
  let n = 0; for (let s = 0; s < 80; s++) for (let k = SHUFFLED; k < 13; k++) {
    if (k === BOSS_K) continue; const b = planAt(`q${s}`, firstOf(k)); n++; assert.equal(b.plan, 'N'); assert.deepEqual([b.l[0], b.r[0]], [ADD, ADD]); assert.deepEqual([b.things.length, b.danger], [0, '.']);
    const lo = Math.min(b.l[1], b.r[1]), hi = Math.max(b.l[1], b.r[1]); assert.ok(lo >= b.e * 0.33 && lo <= b.e * 0.43, `${lo} of ${b.e}`); assert.ok(hi >= lo * 1.22 && hi <= lo * 1.44 && hi > lo, `${lo} ${hi}`); assert.equal(lo % 5 + hi % 5, 0, 'round numbers'); assert.equal(lenOf(k), [12, 13, 14, 19, 22, 16, 16][k] || 14);
    // (nothing that was sent before it, or is written for the beat behind it, meets the army at its gates)
    const next = planAt(`q${s}`, firstOf(k) + 1); for (const T of next.things) if (K.isEnemy(T.k) && T.k !== UFO && T.k !== BRUTE) assert.ok(GATE_EVERY - T.back > 0, `${k}: ${T.k}`);
  } assert.equal(n, 80 * 10);
  const at = firstOf(SHUFFLED); let t = 0; for (let y = 0; y < lineOf(at); t++) y += speedOf(Math.max(0, Math.floor(y / GATE_EVERY))); assert.ok(t / 60 > 62 && t / 60 < 76, `the first at ${(t / 60).toFixed(0)} s`);
});

test('NO MORE 9,999: 1,999 at most; THE BOSS\'s blue pairs are + against + for 300 bots; after 1:04 no × 3 and only every second G is a × 2, the others two blues', () => {
  assert.equal(COUNT_MAX, 1999); assert.equal(BOSS_ARMY, 300); let two = 0, x2 = 0;
  for (let s = 0; s < 60; s++) {
    planAt(`q${s}`, firstOf(BOSS_K)).boss.pairs.forEach((p, j) => { if (j % 3 === 2) return; assert.deepEqual(p.map(g => g[0]), [ADD, ADD]); const [lo, hi] = p.map(g => g[1]).sort((a, b) => a - b); assert.ok(lo >= 90 && lo <= 114 && hi >= lo * 1.22 && hi <= lo * 1.44, `${lo} ${hi}`); });
    for (let i = firstOf(SHUFFLED); i < 160; i++) { const b = planAt(`q${s}`, i), G = [b.l, b.r].filter(Boolean); assert.ok(!G.some(g => g[0] === MUL && g[1] !== 2), 'never × 3'); if (b.role !== 'G' || !b.l) continue; if (G.every(g => g[0] === ADD)) { two++; const [lo, hi] = G.map(g => g[1]).sort((a, c) => a - c); assert.ok(hi > lo && hi <= lo * 1.6, `${lo} ${hi}`); } else x2++; }
  }
  assert.ok(two > 100 && Math.abs(two - x2) <= 60, `${two} two blues, ${x2} × 2`);
});

const BIG = { U: 'UFO', g: 'gun', A: 'avalanche', H: 'wall', O: 'MEGA BOT' };
/** the big things of a sector, in order, read from its beats */
const things = P => { const L = []; for (const b of P) { const c = b.danger === 'U' ? 'U' : 'mo'.includes(b.plan) ? 'g' : b.plan === 'A' && b.av ? 'A' : 'HO'.includes(b.plan) ? b.plan : ''; if (c) L.push(c); } return L; };
test('SHUFFLED RUNS: until 1:04 every run is the same lesson; then every two sectors hold THE UFO, a gun with its brute, THE AVALANCHE, THE WALL + MEGA BOT, each once, MEGA BOT at the end of his; never the same one twice in a row; a real pair between any two', () => {
  const first = new Set();
  for (let s = 0; s < 120; s++) {
    const seed = `h${s}`; assert.equal(plan(seed, 1).map(b => b.plan).join(''), 'GCccPWwKO**T_'); let last = 'O', hand = [];
    for (let k = SHUFFLED; k < 13; k++) {
      if (k === BOSS_K) continue; const P = plan(seed, k), L = things(P); if (!handOf(k).half) hand = []; hand.push(...L); if (k === 2) first.add(L.join(''));
      for (const T of L) { assert.notEqual(T, last, `${seed} ${k}: ${BIG[T]} twice`); last = T; } if (L.includes('O')) assert.equal(L[L.length - 1], 'O');
      // (P4L, on purpose: THE GIANT has his sector nearly for himself: of the things dealt there ONE stays)
      if (k === K.GI.sector) assert.equal(L.length, 1, `${seed}: ${L}`); else if (handOf(k).half && k - 1 !== K.GI.sector) assert.deepEqual([...hand].sort(), ['A', 'H', 'O', 'U', 'g'], `${seed}, the hand that ends in ${k}`); else if (handOf(k).half) assert.equal(new Set(hand).size, hand.length, `${seed}: ${hand}`);
      // (between two dangers: a pair that is a choice — THE UFO's hunt and the MINIGUN bring their own)
      let since = 1; for (const b of P) { if (b.danger === 'U' || b.plan === 'm') { since = 1; } else if ('oAHO'.includes(b.plan) && !(b.plan === 'A' && !b.av)) { assert.ok(since > 0, `${seed} ${k}: no pair before ${BIG[b.plan] || b.plan}`); since = 0; } else if (b.l && b.plan !== 'm') since++; if (b.plan === 'v' || b.plan === 'b') since = 0; }
      // MEGA BOT's stretch runs into the ship
      const o = P.findIndex(b => b.plan === 'O'); if (o >= 0) assert.equal(P[o + megaBeats(firstOf(k) + o) + 1].plan, 'T');
    }
  }
  assert.ok(first.size >= 6, `the first shuffled sector has ${first.size} faces: ${[...first]}`);
});

test('EVERY HAND FITS, FOR 2,000 SEEDS; the runs differ from each other; the same seed = the same hand', () => {
  const hands = new Set(), at = {}; let same = 0, n = 0, was = '';
  for (let s = 0; s < 2000; s++) {
    let last = 'O', all = '';
    for (const k of [2, 4, 6, 9, 11]) {
      const H = handAt(`t${s}`, k, last), k2 = k + 1; assert.deepEqual([...H[0], ...H[1]].sort(), ['A', 'H', 'O', 'U', 'g']); assert.notEqual(H[0][0], last); assert.notEqual(H[1][0], H[0][H[0].length - 1]); last = H[1][H[1].length - 1]; all += `${H[0].join('')}|${H[1].join('')} `;
      for (const [q, L] of [[k, H[0]], [k2, H[1]]]) {
        // (the fewest beats it needs: a pair where nothing brings its own, each thing's own beats)
        let i = firstOf(q) + 1, pair = true; const end = firstOf(q) + lenOf(q) - (isRide(q) ? 2 : 1);
        for (const T of L) { const own = T === 'U' || (T === 'g' && miniOf(k)); if (!own && !pair) i++; i += T === 'U' ? 3 + ufoBeats(i) : T === 'g' ? (miniOf(k) ? 1 + bruteBeats(i) : 3) : T === 'A' ? avalancheBeats(q) : T === 'H' ? 1 : 1 + megaBeats(i); pair = false; if (T === 'O') assert.equal(L[L.length - 1], 'O'); }
        assert.ok(i <= end, `t${s}, sector ${q}: ${L.join('')} needs ${i - end} beats more`);
      }
    }
    assert.deepEqual(handAt(`t${s}`, 2, 'O'), handAt(`t${s}`, 2, 'O')); hands.add(all); if (all.split(' ')[0] === was) same++; was = all.split(' ')[0]; n++; for (const c of all.split('|')[0]) at[c] = (at[c] || 0) + 1;
  }
  assert.ok(hands.size > 1990, `${hands.size} different runs of 2,000`); assert.ok(same / n < 0.2, `${same} begin like the one before`);
});

test('THE EVEN SHUFFLE (P4C): over 2,000 seeds each of the four opens 20 – 30 % of the runs, no order of the first three things comes in more than 15 %; THE BOSS stands at the same beat in every run (P4G: four further on, THE HORDE\'s; P4J: sixteen more, for the barriers + the free road; P4K: a sector less; P4L: eight more, one for the bare beat before the first barrier, seven THE GIANT\'s)', () => {
  const one = {}, three = {}, N = 2000; for (let s = 0; s < N; s++) { const L = handAt(`even${s}`, 2, 'O').flat(); one[L[0]] = (one[L[0]] || 0) + 1; const t = L.slice(0, 3).join(''); three[t] = (three[t] || 0) + 1; }
  assert.deepEqual(Object.keys(one).sort(), ['A', 'H', 'U', 'g']); for (const [i, v] of Object.entries(one)) assert.ok(v >= 0.2 * N && v <= 0.3 * N, `${i} opens ${(100 * v / N).toFixed(1)} %`);
  // (P4J: 19 of them, 20 before: an order that leaves no room for a barrier in every sector is not dealt)
  assert.ok(Object.keys(three).length >= 19, `${Object.keys(three).length} orders`); for (const [i, v] of Object.entries(three)) assert.ok(v <= 0.15 * N, `${i}: ${(100 * v / N).toFixed(1)} %`);
  assert.equal(firstOf(BOSS_K), 112); assert.deepEqual([lenOf(3), lenOf(4), lenOf(6)], [19, 22, 16]);
});

test('EVERY FIRST MEETING IS GENTLE, wherever it stands: the first avalanche has five slow rows, the second a slower pace than the later ones; the first MEGA BOT meets no brute; a brute has a door from the second one on', () => {
  for (let s = 0; s < 60; s++) {
    let av = 0, br = 0, mg = 0; for (let i = 0; i < 225; i++) { const b = planAt(`g${s}`, i); if (b.av) { assert.ok(b.av.n >= AV.rows[Math.min(2, av)][0]); assert.equal(b.av.nth, av); const T = tempoOf(i, av); if (av < 2) assert.equal(T, AV.step[av]); else assert.ok(T <= AV.step[2] && T >= AV.last[1]); if (i > firstOf(BOSS_K) + 30) assert.ok(T <= AV.last[0]); av++; }
      for (const T of b.things) if (T.k === BRUTE) assert.equal(T.dr !== 0, br++ > 0, `the ${br}. brute`); if (b.his) assert.equal(b.his.him.some(T => T.k === BRUTE), mg++ > 0); }
    assert.ok(av >= 4 && br >= 4 && mg >= 4);
  }
});

// ---- ALWAYS A WAY THROUGH. The thumb of a person: it starts to move 0.2 s (12 ticks) after it could, + never faster than BEN's (150 a tick)
const LATE = 12, HAND = 150, toward = (run, x) => steer(run, run.x + Math.max(-HAND, Math.min(HAND, x - run.x)));
test('THE FIRST TWO AVALANCHES, from every place on the road: with 1, 50, 200 and 500 bots the leader gets through every row of the first with a slow thumb 0.2 s late at each of them, through the second with an ordinary one (P4I; the later ones are hard on purpose, but never closed: tests/botblitz-avalanche.test.mjs)', () => {
  let rows = 0; for (const count of [1, 50, 200, 500]) for (let s = 0; s < 14; s++) { const seed = `q${s}`; for (let i0 = 24, nth = 0; i0 < 110 && nth < 2; i0++) { const P = planAt(seed, i0); if (!P.av) continue; const R = reachAt({ count, mk: 0 }), from = Math.round(-R + 2 * R * ((s * 7 + count) % 11) / 10), hand = nth ? 2 * HAND : HAND, run = scene({ count });
    run.y = lineOf(i0 - 4); run.gate = i0; run.cx = run.x = from; let cur = -1, wait = 0, j = 0; const m = avalancheBeats(sectorOf(i0));
    for (let t = 0; t < 1400; t++) { for (; j < m && lineOf(i0 + j) - run.y <= AHEAD; j++) planAt(seed, i0 + j).things.forEach((T, z) => run.things.push({ ...FRESH, id: (i0 + j) * 16 + z, hp: 0, m: 0, n0: 0, ...T, ax: T.x, d: ROCK_D, y: lineOf(i0 + j) - T.back })); const T = run.things.filter(q => !q.turn && q.st < 9).sort((a, b) => a.y - b.y)[0]; if (!T) { if (j < m) { step(run); continue; } break; } if (T.id >> 1 !== cur) { cur = T.id >> 1; wait = LATE; rows++; } if (wait > 0) wait--; else steer(run, run.x + Math.max(-hand, Math.min(hand, (T.x > 0 ? -900 : 900) - run.x))); run.cr = 0; run.sf = 0; const ev = []; step(run, ev); assert.equal(of(ev, 'crack').length, 0, `${count} bots from ${from}, avalanche ${nth + 1} at beat ${i0}`); }
    nth++; } }
  assert.ok(rows > 500, `${rows} rows`);
});

test('THE SHORTEST MEGA LASER (84 ticks): with 1, 50, 200 and 500 bots, from every place on the road, whichever gap it leaves — 0.25 s late, with a slow thumb', () => {
  assert.deepEqual([0, 1, 2, 3, 6].map(cwarnOf), [120, 102, 84, 84, 84]); assert.deepEqual([0, 1, 2].map(croundOf), [510, 492, 474]); const gaps = new Set(); let least = 999;
  for (const seed of ['w1', 'w2', 'w3']) for (const n of [1, 50, 200, 500]) for (const rd of [0, 1, 2, 5]) for (let j = 0; j <= 30; j++) {
    const R = reachAt({ count: n, mk: 0 }), run = called(2, n, Math.round(-R + 2 * R * j / 30), { rd, seed }); let t = 0, there = 0;
    const ev = go(run, cwarnOf(rd) + BS.cbeam + 4, r => { const B = r.boss; if (!B.lz || ++t <= LATE) return; toward(r, B.lx); if (!there && Math.abs(r.cx - B.lx) + LEAD.half <= BS.gap) there = t; });
    assert.equal(of(ev, 'crack').length, 0, `${n} bots, round ${rd}, from ${run.x}`); const w = of(ev, 'warn')[0]; assert.equal(w.n, cwarnOf(rd)); gaps.add(w.x); if (rd === 5) least = Math.min(least, cwarnOf(rd) - there);
  }
  assert.ok(gaps.size === 3 && least > 20, `${least} ticks to spare`);
});

test('NO HOLE BEHIND THE CROWD (P4C): the tail stands on the crowd\'s own grid — at 200, 300, 500 bots no gap inside the army is wider than a bot more than the crowd\'s own; its shoulders are full; in a hard swing no row tears away from the one before it', () => {
  const W = halfWidth(WIDE) / FP; assert.equal(tailSlots().length, (MOST - PACK) * 2);
  /** the widest empty circle (its radius) round a point between his own row and the army's last full row */
  const gap = (L, x0, x1, f0, f1) => { let worst = 0; for (let f = f0; f <= f1; f += 0.1) for (let x = x0; x <= x1; x += 0.1) { let d = 9; for (const [a, b] of L) d = Math.min(d, Math.hypot(a - x, (b - f) * 0.76)); worst = Math.max(worst, d); } return worst; };
  const A = packSlots(PACK), T = tailSlots(), pack = [], tail = []; for (let i = 0; i < PACK; i++) pack.push([A[i * 2], A[i * 2 + 1]]); for (let i = 0; i < MOST - PACK; i++) tail.push([T[i * 2] * W, T[i * 2 + 1]]);
  const own = gap(pack, -1.4, 1.4, -1.6, 1.6);
  for (const n of [200, 300, 500]) { const L = pack.concat(tail.slice(0, bodiesOf(n) - PACK)), back = Math.min(...L.map(p => p[1])) + 1.6, g = gap(L, -W + 0.55, W - 0.55, Math.max(back, -11), -0.6); assert.ok(g < own + 0.14, `${n}: ${g} (the crowd's own ${own})`); }
  for (const p of tail) assert.ok(Math.abs(p[0]) < W + 0.05 && p[1] < 0.2);
  // (the way it follows him: rail to rail in a third of a second)
  const P = new Float32Array(CAP * 4), F = new Float32Array(CAP * 4), S = createSwarm({ P, F, size: 1 }); S.stand(500, -3); let x = -3; for (let i = 0; i < 60; i++) S.step(1 / 60, x, 0, 0.15, i / 60);
  let hole = 0; for (let i = 0; i < 40; i++) { x = Math.min(2, x + 0.25); S.step(1 / 60, x, 0, 0.15, 1 + i / 60); const k = S.write(0), rows = new Map(); for (let q = 0; q < k; q++) { const r = Math.round(P[q * 4 + 2] / 0.74); if (r < 0 && r > -13) { const o = rows.get(r) || [9, -9]; o[0] = Math.min(o[0], P[q * 4]); o[1] = Math.max(o[1], P[q * 4]); rows.set(r, o); } } for (const [r, o] of rows) { const b = rows.get(r + 1); if (b) assert.ok(Math.min(o[1], b[1]) - Math.max(o[0], b[0]) > 1.6, `frame ${i}, row ${r}: ${o} beside ${b}`); }
    // (no hole where he WAS: between the crowd's far side + the ring round him a bot stands within a step of every place)
    let far = 9; for (let q = 0; q < k; q++) if (Math.abs(P[q * 4 + 2]) < 0.6) far = Math.min(far, P[q * 4]); for (let gx = far + 0.4; gx < x - 1.35; gx += 0.1) { let d = 9; for (let q = 0; q < k; q++) d = Math.min(d, Math.hypot(P[q * 4] - gx, P[q * 4 + 2])); hole = Math.max(hole, d); } }
  assert.ok(hole < 0.75, `the hole he left behind: ${hole}`);
});
