// THE ALIEN RUNNER — the rules + the track (js/games/alienrun/ — docs/alienrun.md). The bots: tests/alienrun-bots.test.mjs. The full proof (200 seeds): node scripts/alienrun-proof.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, swipe, replay, stateHash, scoreOf, metersOf, tripsOf, EV, arcAt, RUN, JUMPING, DUCKING, BOUNCING, SLAMMING, CLIMB, DIVE } from '../js/games/alienrun/engine.js';
import { createBot } from '../js/games/alienrun/bot.js';
import { buildTrip, speedAt, SEG, TRIP_LEN, PIECES, OPENING, inSight, poseOf, laneX, bigCell } from '../js/games/alienrun/course.js';
import { droneAt, streetPlan as streetPlan9 } from '../js/games/alienrun/places.js';
import { ON_FULL, ON_FROM, M, HZ, STAGES, MOON, FLIGHT, FARM, NY, TS, KINDS, KIND, J, D, X, B, BOUNCE, BIG, LANE, SAFE_T, SHIP, JUMP, TRIP_PTS, SWOOP, LANDED, tripPct } from '../js/games/alienrun/tuning.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const N = 20;
const play = (opts, trips, seed) => { const run = createRun(seed), bot = createBot({ seed, ...opts }); while (!run.over && run.trip < trips) { bot.act(run); step(run); } return run; };
/** an empty road in a stage, with only the props given: [letter, meters ahead, lane] */
function road(stage, ...props) {
  const run = createRun('road', { stage }), o = run.course; o.rows.length = 0; o.cells.length = 0; o.obs.length = 0;
  for (const [c, m, lane] of props) { const k = KIND[c]; o.obs.push({ k, d: run.d + m * M, lane, n: 1, x: laneX(lane), hw: KINDS[k].hw, len: KINDS[k].len, v: speedAt(run.d), x0: laneX(lane), x1: laneX(lane) }); }
  run.taken = new Uint8Array(0); run.done = new Uint8Array(o.obs.length); return run;
}
const go = (run, ticks, at = {}) => { for (let i = 0; i < ticks && !run.over; i++) { for (const k of at[i] || '') swipe(run, k); step(run); } return run; };

test('PURE: no three.js, no DOM, no clock, no chance in the rules', () => {
  for (const f of ['engine.js', 'course.js', 'tuning.js', 'bot.js']) assert.doesNotMatch(read(`js/games/alienrun/${f}`).replace(/\/\/.*$/gm, ''), /from 'three'|document\.|window\.|Date\.|performance\.|Math\.random/, f);
});

test('THE FIRST TRIP takes the times Ben gave (3:16), the speeds climb, trip 2 is 1.25 ×, never above 2 ×', () => {
  const run = play({}, 1, 's1'), at = {}; assert.equal(run.over, false);
  const again = createRun('s1'), bot = createBot({ seed: 's1' }); while (again.trip < 1) { bot.act(again); at[again.stage] = (at[again.stage] || 0) + 1; step(again); }
  STAGES.forEach((s, i) => assert.ok(Math.abs(at[i] / 60 - s.s) < 0.5, `${s.id}: ${at[i] / 60} s`));
  assert.ok(Math.abs(run.t / 60 - 196) < 1.5);
  assert.deepEqual([0, 1, 2, 3, 6, 7, 20].map(tripPct), [100, 125, 150, 160, 190, 200, 200]);
  assert.equal(speedAt(0), 15000); assert.equal(speedAt(TRIP_LEN), 18750);
});

test('THE GOLDEN RUN: the same seed + the same swipes = the same run', () => {
  const g = JSON.parse(read('tests/fixtures/alienrun-golden.json')), run = createRun(g.seed), seen = []; let i = 0;
  while (run.t < g.ticks && !run.over) { while (i < g.log.length && g.log[i][0] === run.t) swipe(run, g.log[i++][1]); step(run); if (run.t % 1800 === 0) seen.push(stateHash(run)); }
  assert.deepEqual(seen, g.hashes); assert.equal(stateHash(run), g.end);
  assert.equal(stateHash(replay({ seed: g.seed, log: g.log, ticks: g.ticks })), g.end);
});

test('THE MOVES: a lane in 0.13 s, in the air too; both jumps; the duck; the slam then the duck; a jump out of a duck; the early swipe', () => {
  let r = go(road(FARM), 9, { 0: 'l' }); assert.equal(r.x, -LANE);
  r = go(road(FARM), 9, { 0: 'll' }); assert.equal(r.lane, 0);
  r = go(road(FARM), 19, { 0: 'u', 5: 'r' }); assert.equal(r.x, LANE); assert.equal(r.st, JUMPING); assert.ok(r.y > 1400);
  r = go(road(FARM), 37, { 0: 'u' }); assert.equal(r.st, RUN); assert.equal(Math.max(...Array.from({ length: 36 }, (_, a) => arcAt(JUMP.earth, a))), 1500);
  r = go(road(MOON), 59, { 0: 'u' }); assert.equal(r.st, JUMPING); go(r, 2); assert.equal(r.st, RUN);
  r = go(road(FARM), 20, { 0: 'd' }); assert.equal(r.st, DUCKING); go(r, 2, { 0: 'u' }); assert.equal(r.st, JUMPING, 'a jump at once');
  r = go(road(FARM), 18, { 0: 'u' }); go(r, 1, { 0: 'd' }); assert.equal(r.st, SLAMMING); go(r, 6); assert.equal(r.y, 0); assert.equal(r.st, DUCKING);
  r = go(road(FARM), 40, { 0: 'u', 30: 'u' }); assert.equal(r.st, JUMPING, 'six ticks too early: kept'); r = go(road(FARM), 40, { 0: 'u', 20: 'u' }); assert.equal(r.st, RUN, 'sixteen: forgotten');
  r = go(road(FLIGHT), 20, { 0: 'u' }); assert.equal(r.st, CLIMB); assert.equal(r.y, SHIP.y + SHIP.climb); go(r, 1, { 0: 'd' }); assert.equal(r.st, DIVE); go(r, 43); assert.equal(r.y, SHIP.y);
});

test('ONE PROP, ONE RULE: in his lane its own move clears it, no other move does', () => {
  for (const K of KINDS) {
    if (K.rule === B) continue;
    const stage = 'rLdAB'.includes(K.c) ? MOON : 'sSblhm'.includes(K.c) ? FLIGHT : 'fyCP'.includes(K.c) ? FARM : NY, m = 30;
    const hits = (k, lead) => { const r = road(stage, [K.c, m, 1]); let done = false; while (r.d < r.from + 60 * M) { if (!done && k && (r.course.obs[0].d - r.d) / speedAt(r.d) <= lead) { swipe(r, k); done = true; } step(r); } return r.hits.length; };
    const any = k => Array.from({ length: 60 }, (_, i) => i).some(l => hits(k, l) === 0);
    assert.equal(hits(''), 1, `${K.id} hits a runner who does nothing`); assert.equal(any('l'), true, `${K.id}: another lane is safe`);
    assert.equal(any('u'), K.rule === J, `${K.id} up`); assert.equal(any('d'), K.rule === D, `${K.id} down`);
  }
});

test('A HIT: one shield, slower for 0.4 s, safe for 1.4 s, never moved to another lane; the third ends the run', () => {
  const r = road(FARM, ['C', 4, 1], ['f', 14, 1], ['f', 60, 1], ['f', 100, 1]); while (!r.hits.length) step(r);
  assert.equal(r.shields, 2); assert.equal(r.x, 0); assert.equal(r.lane, 1); const t = r.t; step(r); assert.equal(r.v, Math.floor(speedAt(r.d - r.v) * 0.6)); go(r, SAFE_T - 2); assert.equal(r.shields, 2);
  while (!r.over) step(r); assert.equal(r.hits.length, 3); assert.ok(r.hits[1][1] - t > SAFE_T); assert.equal(KINDS[r.cause].id, 'fence');
});

test('SHIELDS: one back at the crash, one at Times Square, never more than three', () => {
  for (const [s, start] of [[FLIGHT, 1], [FLIGHT, 3], [NY, 1], [NY, 3]]) { const r = road(s); r.shields = start; while (r.stage === s) step(r); assert.equal(r.shields, Math.min(3, start + 1)); }
  // (the lab's switch, R6: the crash gives nothing, Times Square still does)
  for (const [s, more] of [[FLIGHT, 0], [NY, 1]]) { const r = road(s); r.crashShield = false; r.shields = 1; while (r.stage === s) step(r); assert.equal(r.shields, 1 + more); } assert.equal(createRun('x').crashShield, true);
});

test('THE COW: running in is a hit; the feet above half her height = always the same bounce; a slam does nothing in it', () => {
  let r = road(FARM, ['c', 20, 1]); while (r.d < r.from + 40 * M) step(r); assert.equal(r.hits.length, 1);
  let n = 0;
  for (let lead = 1; lead < 40; lead++) {
    r = road(FARM, ['c', 20, 1]); let done = false, from = 0;
    while (r.d < r.from + 60 * M) { if (!done && (r.course.obs[0].d - r.d) / speedAt(r.d) <= lead) { swipe(r, 'u'); done = true; } if (r.st === BOUNCING && !from) { from = r.t; swipe(r, 'd'); } step(r); if (from && r.st === RUN) { assert.equal(r.t - from, BOUNCE.t); from = -1; break; } }
    assert.equal(r.hits.length + r.bounces, 1, `lead ${lead}`); n += r.bounces;
  }
  assert.ok(n >= 24, `${n} of 39 starts bounce`);
});

test('THE TRACK: 90 pieces (moon 19, flight 22 with 9 in the station, farm 18, New York 18, Times Square 13), no lane left open twice in a row inside a piece, the opening; New York is nothing but its pieces', () => {
  for (const s of [MOON, FLIGHT, FARM, NY, TS]) {
    assert.equal(PIECES[s].length, { [MOON]: 19, [FLIGHT]: 22, [FARM]: 18, [NY]: 18, [TS]: 13 }[s]); for (const p of PIECES[s]) p.rows.forEach((r, i) => { assert.match(r.l, /^[a-zA-Z.]{3}$/); if (i) assert.ok(![0, 1, 2].every(l => p.rows[i - 1].l[l] === '.' && r.l[l] === '.')); if (r.l.includes('c')) { assert.match(p.rows[i + 1].l, /^f+$/, 'low under her arc'); assert.ok(p.rows[i + 2]); } });
  }
  for (let i = 0; i < N; i++) {
    const c = buildTrip(`s${i}`, 0, { first: 0, opening: true }); assert.deepEqual(c.rows.slice(0, 2).map(r => r.l), ['rrr', 'rrr']); assert.ok(c.rows[0].d / 15000 / HZ > 1.8 && c.rows[0].d / 15000 / HZ < 2.2); assert.ok(c.cells[0].d < 15100 * HZ * 2);
    for (let t = 0; t < 3; t++) for (const r of buildTrip(`s${i}`, t).rows) assert.match(r.piece, /^\d+$/);
  }
});

test('HARDER (R6): the rows stand closer from the moon to Times Square, every stage of trip 1 tighter than the one before; the pieces get harder inside a stage', () => {
  const T = {}, H = {}; for (let i = 0; i < N; i++) { const c = buildTrip(`s${i}`, 0, { first: 0, opening: true }); c.rows.forEach((r, j) => { const p = c.rows[j - 1]; if (p && p.s === r.s) (T[r.s] ||= []).push((r.d - p.d) / p.v / HZ); if (/^\d+$/.test(r.piece)) { const u = (r.d - SEG[r.s].from) / SEG[r.s].len; (H[r.s] ||= [[], []])[u < (r.s === TS ? 0.32 : 0.5) ? 0 : 1].push(PIECES[r.s][Number(r.piece.slice(2))].hard); } }); }
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length, t = [MOON, FLIGHT, FARM, NY, TS].map(s => avg(T[s])); t.forEach((x, i) => assert.ok(x < [1.5, 1.15, 1.07, 0.93, 0.9][i], `${i}: ${x.toFixed(2)} s`)); for (let i = 1; i < 5; i++) assert.ok(t[i] < t[i - 1], t.map(x => x.toFixed(2)).join(' ')); for (const s of [MOON, FLIGHT, FARM]) assert.ok(avg(H[s][1]) > avg(H[s][0]), `${s}: ${avg(H[s][0]).toFixed(2)} → ${avg(H[s][1]).toFixed(2)}`);
});

test('THE CURVE (R7): the farm + Times Square (R8: New York too) build from start to end on trip 1; no stage of a later trip is looser than one trip before', () => {
  const q = {}, T = {}; for (let i = 0; i < 40; i++) for (let t = 0; t < 4; t++) buildTrip(`s${i}`, t, { first: t ? -1 : 0, opening: !t }).rows.forEach((r, j, R) => { const p = R[j - 1]; if (!p || p.s !== r.s) return; const g = (r.d - p.d) / p.v / HZ; (T[`${r.s}/${t}`] ||= []).push(g); if (!t) (q[`${r.s}/${Math.min(1, Math.floor((r.d - SEG[r.s].from) / SEG[r.s].len / (r.s === TS ? 0.645 : 1) * 2))}`] ||= []).push(g); });
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length; for (const s of [FARM, NY, TS]) assert.ok(avg(q[`${s}/0`]) - avg(q[`${s}/1`]) > 0.05, `${s}: ${avg(q[`${s}/0`]).toFixed(3)} → ${avg(q[`${s}/1`]).toFixed(3)}`);
  for (const s of [MOON, FLIGHT, FARM, NY, TS]) for (let t = 1; t < 4; t++) assert.ok(avg(T[`${s}/${t}`]) < avg(T[`${s}/${t - 1}`]) + 0.02, `${s}, trip ${t + 1}: ${avg(T[`${s}/${t}`]).toFixed(3)} after ${avg(T[`${s}/${t - 1}`]).toFixed(3)}`);
});

test('A BIG CELL counts as five (50 points): only the prop\'s own move takes it, never a runner who stands, flies level or is in another lane', () => {
  for (const [c, stage] of [['r', MOON], ['d', MOON], ['l', FLIGHT], ['h', FLIGHT], ['f', FARM], ['y', FARM], ['c', FARM], ['q', NY], ['o', NY]]) {
    const own = KINDS[KIND[c]].rule === D ? 'd' : 'u';
    const get = (k, lead, prop = true) => { const r = road(stage, [c, 30, 1]), d = r.course.obs[0].d; r.course.cells.push(bigCell(c, 1, d, stage)); r.taken = new Uint8Array(1); if (!prop) r.done[0] = 1; let done = false; while (r.d < r.from + 70 * M) { if (!done && k && (d - r.d) / speedAt(r.d) <= lead) { swipe(r, k); done = true; } step(r); } return r; };
    let clean = 0; for (let lead = 0; lead < 60; lead++) { const r = get(own, lead); if (r.hits.length) continue; clean++; assert.equal(r.cells, BIG.worth, `${c}: a clean move ${lead} ticks before takes it`); assert.equal(r.big, 1); assert.equal(r.missed, 0); assert.equal(scoreOf(r), metersOf(r) + 50); }
    assert.ok(clean > 5, `${c}: ${clean}`);
    for (const r of [get('', 0, false), get('l', 30), get(own === 'u' ? 'd' : 'u', 20, false)]) { assert.equal(r.cells, 0, c); assert.equal(r.missed, 1); }
  }
});

test('A CHOICE: a big cell only over a jump, a duck or a cow, in a row with an open lane; never in the opening; always placed, always in sight; about 32 a trip (R8: four fewer in the first half of New York, so SAFE stays at most 25 % under BOLD; R6: 35)', () => {
  for (const p of OPENING) for (const r of p.rows) assert.equal(r.b, -1);
  let all = 0, asked = 0, left = 0;
  for (const s of [MOON, FLIGHT, FARM, NY, TS]) for (const p of PIECES[s]) for (const r of p.rows) if (r.b >= 0) { asked++; assert.ok(r.l.includes('.') && r.l[r.b] !== '.' && KINDS[KIND[r.l[r.b]]].rule !== X, r.l); }
  assert.ok(asked > 40);
  for (let i = 0; i < N; i++) for (const t of [0, 2]) {
    const c = buildTrip(`s${i}`, t, { first: t ? -1 : 0, opening: !t }), bigs = c.cells.filter(q => q.big); if (!t) assert.equal(c.blind, 0); left += c.blind; assert.equal(bigs.length, c.rows.filter(r => r.big >= 0).length); if (!t) all += bigs.length;
    for (const r of c.rows) { const P = /^\d+$/.test(r.piece) ? PIECES[r.s][Number(r.piece.slice(2))] : null; if (!P) { assert.equal(r.big, -1, r.piece); continue; } if (r.big < 0) continue; assert.ok(r.l.includes('.')); assert.ok(P.rows.some(q => q.b >= 0 && ((q.l === r.l && q.b === r.big) || ([...q.l].reverse().join('') === r.l && 2 - q.b === r.big)))); }
    for (const q of bigs) assert.ok(inSight(q, c.obs.filter(o => o.d <= q.d).slice(-14), SEG.findIndex(s => q.d % TRIP_LEN < s.to)));
  }
  assert.ok(all / N > 29 && all / N < 35, `${all / N} a trip`); assert.ok(left <= N / 2, `${left} left out over ${N} third trips: nobody could have seen them in time`);
});

test('FAIR: the gaps, the clear road after a bounce, a moving thing settled 0.8 s before, everything in sight 1.2 s before', () => {
  const out = { x: 0, y: 0, r: 0, side: 0 };
  for (let i = 0; i < N; i++) for (const t of [0, 1, 2, 4]) {
    const c = buildTrip(`s${i}`, t);
    c.rows.forEach((r, j) => {
      const p = c.rows[j - 1]; if (!p || p.s !== r.s) return; const g = (r.d - p.d) / p.v / HZ, least = t === 0 ? (r.s >= NY ? 0.66 : 0.75) : t === 1 ? 0.65 : 0.55;
      assert.ok(g > least - 0.02, `seed ${i} trip ${t + 1} ${p.l} ${r.l}: ${g.toFixed(2)} s`);
      const cow = c.rows[j - 2]; if (cow && cow.l.includes('c')) assert.ok((r.d - cow.d) / r.v / HZ > 1.2 + 1.0 - 0.02, 'a clear second after the landing');
    });
    c.obs.forEach((o, j) => { poseOf(o, Math.ceil(o.v * 0.8) * HZ, out); assert.equal(out.x, o.x, KINDS[o.k].id); assert.equal(out.y, 0); assert.ok(inSight(o, c.obs.slice(Math.max(0, j - 14), j), SEG.findIndex(s => o.d % TRIP_LEN < s.to))); });
  }
});

test('ONCOMING (R8): far away a car stands with the road, the last 1.2 s it comes 30 % faster, never a jump, never backwards; taxis + the bus, nothing else in the city', () => {
  assert.equal(ON_FULL, 1.2); assert.equal(ON_FROM, 2); const on = KINDS.filter(k => k.on); assert.deepEqual(on.map(k => k.c).sort(), ['T', 't', 'u']); for (const k of on) assert.equal(k.k, 30);
  const out = { x: 0, y: 0, r: 0, side: 0 };
  for (const c of ['t', 'T', 'u']) for (const v of [20000, 24000, 41000]) { const o = { k: KIND[c], v, x: 0, x0: 0, x1: 0 }, at = mm => { poseOf(o, mm * 60, out); return out.r; }; let last = at(0); assert.equal(last, 0);
    for (let mm = 50; mm < v * 3; mm += 50) { const r = at(mm), share = (r - last) / 50; assert.ok(share > 0.97 && share < 1.33, `${c} at ${mm}: ${share}`); if (mm < v * 1.2) assert.ok(share > 1.27, `${c}: full speed at ${mm}`); if (mm > v * 2 + 50) assert.ok(Math.abs(share - 1) < 0.001, `${c}: it stands with the road at ${mm}`); last = r; } }
});

test('NO CAR DRIVES THROUGH ANYTHING (R8): no other prop, no cell, as far as 118 m ahead; behind a bus no empty road longer than a second', () => {
  const p = { x: 0, y: 0, r: 0, side: 0 }, q = { ...p }, secs = (a, b) => { let k = 0; for (let x = a; x < b; x += speedAt(x)) k++; return k / HZ; }; let cars = 0, busses = 0;
  for (let i = 0; i < N; i++) for (const t of [0, 1, 2, 4]) {
    const c = buildTrip(`s${i}`, t);
    for (const o of c.obs) { const K = KINDS[o.k]; if (!K.on) continue; cars++; const near = c.obs.filter(x => x !== o && Math.abs(x.d - o.d) < 60 * M && Math.abs(x.x - o.x) < 9000), cells = c.cells.filter(x => Math.abs(x.d - o.d) < 60 * M && Math.abs(x.x - o.x) < o.hw + 200);
      for (let me = o.d - 118 * M; me < o.d + 12 * M; me += M) { poseOf(o, o.d - me, p); if (p.r > 118000) continue;
        for (const x of near) { poseOf(x, x.d - me, q); assert.ok(!(Math.abs(p.x - q.x) < o.hw + x.hw && p.r < q.r + x.len && q.r < p.r + o.len && q.y + KINDS[x.k].h0 < K.h1), `seed ${i} trip ${t + 1}: ${K.id} through ${KINDS[x.k].id}, ${p.r} mm ahead`); }
        for (const x of cells) { const r = (x.d - me) / 60 * (x.big ? x.far / 100 : 1); assert.ok(r < 0 || r <= p.r || r >= p.r + o.len || Math.abs(x.x - p.x) >= o.hw + 200, `seed ${i} trip ${t + 1}: ${K.id} through a cell, ${p.r} mm ahead`); } } }
    c.rows.forEach((r, j) => { const n = c.rows[j + 1]; if (!n || n.s !== r.s || !r.l.includes('u')) return; busses++; const s = secs(r.end, n.d); assert.ok(s <= 1, `seed ${i} trip ${t + 1}: ${s.toFixed(2)} s of empty road after a bus`); });
  }
  assert.ok(cars > 1000 && busses > 60, `${cars} cars, ${busses} buses`);
});

test('R8, THE STREET: the cross street is empty and ends 4 m before the second half; every wrecking ball has its empty lot on the side it comes from; nothing beside the road within 3.9 m of its middle', async () => {
  const { streetPlan, WALL, BARN_OUT } = await import('../js/games/alienrun/places.js'), { TS, BEAM } = await import('../js/games/alienrun/tuning.js'); let balls = 0, sides = new Set();
  const HALF = { lamp: 0.25, tree: 1.55, steam: 0.8, escape: 0.9, tank: 1.3 }, END = (SEG[BEAM].to - SEG[NY].from) / M;
  for (let i = 0; i < 60; i++) for (const trip of [0, 2]) {
    const c = buildTrip(`street${i}`, trip), p = streetPlan(c), at = d => (d % TRIP_LEN - SEG[NY].from) / M, two = c.rows.find(r => r.s === NY && String(r.piece)[1] === '1');
    assert.ok(Math.abs(p.c1 + 4 - at(two.d)) < 1e-6 && Math.abs(p.c1 - p.c0 - 24) < 1e-6, 'the cross street');
    for (const l of p.lots) { balls++; sides.add(l.side); assert.ok(l.to < p.c0 || l.from > p.c0 && l.m > p.c1, 'no ball swings into the cross street'); assert.ok(l.from < l.m - 2 && l.to > l.m + 2); }
    const lots = c.obs.filter(o => KINDS[o.k].id === 'ball' && at(o.d) > 0 && at(o.d) < END); assert.equal(p.lots.length, lots.length); for (const o of lots) { const l = p.lots.find(q => Math.abs(q.m - at(o.d)) < 1e-6 && (o.x0 === o.x || q.side === Math.sign(o.x0 - o.x))); assert.ok(l, 'its lot is where it comes from'); }
    for (const w of p.walls) { assert.ok(w.x >= WALL.street && w.m >= BARN_OUT); const b = w.m + w.len; assert.ok(b <= p.c0 + 1e-6 || w.m >= p.c1 - 1e-6 || w.x > 20, 'no house in the cross street'); if (w.x < 20) for (const l of p.lots) if (l.side === w.side && (w.x < WALL.ts || l.m < SEG[NY].len / M)) assert.ok(b <= l.from + 1e-6 || w.m >= l.to - 1e-6, 'no house in a lot'); }
    for (const t of p.things) { assert.ok(Math.abs(t.x) - HALF[t.k] >= 3.9, `${t.k} at ${t.x}`); if (t.k === 'tank') continue; const s = Math.sign(t.x); if (t.k !== 'tree') assert.ok(!p.lots.some(l => l.side === s && t.m > l.from && t.m < l.to), `a ${t.k} in a lot`); if (t.k === 'tree') assert.ok(t.m < p.c0); if (t.k === 'escape') assert.ok(t.m > p.c1); }
    for (const s of [-1, 1]) { const w = p.walls.filter(q => q.side === s && q.x < 20).sort((a, b) => a.m - b.m); for (let k = 1; k < w.length; k++) assert.ok(!(w[k].shape === w[k - 1].shape && w[k].id === w[k - 1].id)); }
  }
  assert.ok(balls > 60 && sides.size === 2, `${balls} balls`);
});

test('R9, THE 500: a finished trip gives exactly 500, once, in the tick the beam begins; the next trip\'s first meter changes nothing; a run that starts on a later trip counts only its own', () => {
  assert.equal(TRIP_PTS, 500);
  for (const [stage, trip] of [[TS, 0], [TS, 2], [NY, 1]]) {
    const run = road(stage), bare = r => metersOf(r) + 10 * r.cells; let told = 0; if (trip) { Object.assign(run, createRun('road', { stage, trip })); run.course.rows.length = run.course.cells.length = run.course.obs.length = 0; run.taken = run.done = new Uint8Array(0); }
    for (let n = 0; n < 2; n++) {
      while (run.stage !== 6) { assert.equal(scoreOf(run) - bare(run), 500 * n); step(run); told += run.ev.filter(e => e[0] === EV.TRIP).length; run.safe = 9; if (n) { run.course.obs.length = 0; } }
      assert.equal(told, n + 1, 'said once'); assert.equal(scoreOf(run) - bare(run), 500 * (n + 1)); assert.equal(tripsOf(run), n + 1);
      while (run.stage === 6) { assert.equal(scoreOf(run) - bare(run), 500 * (n + 1)); step(run); run.safe = 9; } assert.equal(scoreOf(run) - bare(run), 500 * (n + 1)); assert.equal(told, n + 1);
    }
  }
});

test('R9, HE LEARNS IT: the first drones of trip 1 are a full row, where only the duck works', () => {
  for (let i = 0; i < 60; i++) { const r = buildTrip(`s${i}`, 0, { first: 0, opening: true }).rows.find(q => q.l.includes('o')); assert.equal(r.l, 'ooo', `seed ${i}`); assert.equal(r.s, NY); }
});

test('R9, THE DRONES come down from the sky: still and at their height 1.25 s before, never up again, and no two of them ever touch on the way in, bob and roll included', () => {
  const p = { x: 0, y: 0, r: 0, side: 0 }, q = { ...p }, k = KIND.o; assert.equal(SWOOP.from, 2.3); assert.equal(SWOOP.h, 4500);
  for (const v of [20000, 26000, 41000]) { const o = { k, v, x: 0, x0: 0, x1: 0 }; let last = 0; for (let mm = 0; mm < v * 3; mm += 40) { poseOf(o, mm * 60, p); assert.equal(p.r, mm, 'its speed is the road\'s'); assert.ok(p.y >= last); last = p.y; if (mm <= v * LANDED - 1) assert.equal(p.y, 0); if (mm >= v * 2.3) assert.equal(p.y, 4500); } }
  // (drawn 1.82 m wide, 2.2 m deep with its nose down, 1.25 m high; 5 cm of bob and 3 degrees of roll on both)
  let pairs = 0; for (let i = 0; i < N; i++) for (const t of [0, 1, 2, 5]) { const c = buildTrip(`s${i}`, t), D1 = c.obs.filter(o => o.k === k);
    for (let a = 0; a < D1.length; a++) for (let b = a + 1; b < D1.length && D1[b].d - D1[a].d < 60 * M; b++) { pairs++; for (let me = D1[a].d - 118 * M; me < D1[a].d; me += M) { poseOf(D1[a], D1[a].d - me, p); poseOf(D1[b], D1[b].d - me, q); assert.ok(Math.abs(p.x - q.x) >= 1850 || Math.abs(p.r - q.r) > 2300 || Math.abs(p.y - q.y) > 1450, `seed ${i} trip ${t + 1}`); } } }
  assert.ok(pairs > 300, `${pairs}`);
});

test('R9, THE DRONES leave upward and outward: the middle one straight up, none ever crosses him or another one; 5 cm of bob, 3 degrees of roll', () => {
  const o = [{}, {}, {}], X = [-LANE / 1000, 0, LANE / 1000]; let low = 9, high = 0, roll = 0;
  for (let t = 0; t < 7; t += 0.05) { droneAt(-20, 0, t, 3, 1, o[0]); low = Math.min(low, o[0].y); high = Math.max(high, o[0].y); roll = Math.max(roll, Math.abs(o[0].roll)); } assert.ok(high - low <= 0.0501 && roll <= Math.PI / 60 + 1e-9, `${high - low}, ${roll}`);
  for (let t = 0; t < 4; t += 0.31) { const was = [0, 0, 0]; for (let z = -30; z <= 9.3; z += 0.1) { o.forEach((q, lane) => { droneAt(z, 0, t, lane, lane, q); assert.ok(q.y - 0.57 >= 1.1, 'never lower than 1.1 m'); assert.ok(q.z <= 0, 'never nearer the camera than he is'); if (z > 1) assert.ok(q.y > was[lane] - 0.001, 'up, never down'); was[lane] = q.y; }); assert.equal(o[1].x, 0); assert.ok(X[1] + o[1].x - X[0] - o[0].x >= 1.85 && X[2] + o[2].x - X[1] - o[1].x >= 1.85); } assert.ok(o[1].y > 10); }
});

test('R9, TIMES SQUARE: the road is clear from `calm` on; the crowd stands 5.5 m from the middle or farther, never where a ball rolls through or its crane stands; about 60 people + six screens in view; the giant screen 95 m ahead, then 82 m behind the steps\' foot', async () => {
  const { squarePlan, SQUARE: S, giantAt, WALL, beamTime, standsStill, LIFT } = await import('../js/games/alienrun/places.js'); let gaps = 0, him = 0, wave = 0;
  for (let i = 0; i < 40; i++) for (const trip of [0, 2]) {
    const c = buildTrip(`square${i}`, trip), p = squarePlan(c), at = d => (d % TRIP_LEN - SEG[NY].from) / M; for (const o of c.obs) if (o.d % TRIP_LEN >= SEG[TS].from) assert.ok(at(o.d) < S.calm + 1, 'no traffic in the last 10 s');
    for (const q of p.crowd) if (!q.back) { assert.ok(Math.abs(q.x) >= 5.5 && Math.abs(q.x) <= 8.5); for (const b of p.balls) if (b.side === q.side) assert.ok(q.m <= b.m - 3 || q.m >= b.m + 7.5, 'nobody in a ball\'s way'); } gaps += p.balls.length;
    for (let s = S.from + 30; s < S.calm - 80; s += 37) { const n = p.crowd.filter(q => q.m > s + 10 && q.m < s + 72).length, k = p.screens.filter(q => q.m > s + 12 && q.m < s + 74).length; assert.ok(n >= 45 && n <= 140, `${n} people`); assert.ok(k >= 3 && k <= 7, `${k} screens`); } for (const q of p.screens) if (q.kind < 4) him++; else wave++;
    for (const w of c && streetWalls(c)) if (w.m >= S.from) assert.ok(w.x === WALL.ts && w.h >= 20 && w.h <= 45);
  }
  function streetWalls(c) { return streetPlan9(c).walls; }
  assert.ok(gaps > 20); assert.ok(him / (him + wave) > 0.42 && him / (him + wave) < 0.58, `${him} + ${wave}`);
  assert.equal(giantAt(S.from + 80), 95); assert.ok(Math.abs(giantAt(S.foot) - 82) < 1e-9); let last = 1e9; for (let s = S.from; s < S.top + 4; s += 0.5) { assert.ok(giantAt(s) <= last); last = giantAt(s); }
  assert.equal(beamTime(0), 0); assert.ok(Math.abs(beamTime(1) - 1) < 1e-9); assert.ok(beamTime(0.9) > LIFT.in && beamTime(0.9) < LIFT.flash, 'the sound of the beam lands in its flash'); assert.ok(standsStill(0.5) > 0.45 && standsStill(60) <= 4 && standsStill(30) > 3.99);
});

test('R9, THE NEXT TRIP laid ahead, a piece a call (all of it, half of it, another one): the same track as in one go', async () => {
  const { layAhead } = await import('../js/games/alienrun/course.js');
  for (const trip of [1, 2, 3]) { const seed = `ahead${trip}`, one = JSON.stringify(buildTrip(seed, trip)); let n = 0; while (!layAhead(seed, trip)) n++; assert.ok(n > 20 && n < 200, `${n} calls`); assert.equal(JSON.stringify(buildTrip(seed, trip)), one, 'all of it'); for (let i = 0; i < 9; i++) layAhead(seed, trip); assert.equal(JSON.stringify(buildTrip(seed, trip)), one, 'a part of it'); layAhead('other', trip); assert.equal(JSON.stringify(buildTrip(seed, trip)), one, 'another one'); }
});
