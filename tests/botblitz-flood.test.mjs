// BOT BLITZ P4K — THE FLOOD (docs/botblitz.md "THE FLOOD"): three times before THE BOSS the whole road is pink, rail to rail; it melts where he aims, costs who stands still, pays at its end. Rules only, stepped for real;
// + two small rules of the button and the first pink group (P4G). THE PICTURE: tests/botblitz-button.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, press, canPress, replay, isOver, hashOf, resultOf, reachAt, raging } from '../js/games/botblitz/engine.js';
import { newFlood, robotY, floodOn, floodAt, dry, ALL, ON, PAST } from '../js/games/botblitz/flood.js';
import { FL, RG, RIFLE, PISTOL, MINIGUN, SHIELD, FP, LANE_HALF, STRAY, POD, RULES } from '../js/games/botblitz/tuning.js';
import { planAt, rowAt, lineOf, firstOf, sectorOf, fenced, flooded, FIRST_FLOOD, MID_K, BOSS_K, ONLY } from '../js/games/botblitz/course.js';
import { fighting, GONE, CORE } from '../js/games/botblitz/fight.js';
import { autopilot, createHuman, createPress, BEN } from '../js/games/botblitz/bot.js';
import { packLog, sealOf } from '../js/games/botblitz/runlog.js';
import { judge, lengthMs } from '../api/_lib/botblitz.js';

const SIZES = [1, 10, 30, 200, 1000, 1900], HORIZON = 47000;
/** the flood alone on the road, coming, with `count` bots and the gun `gun` */
function scene(count, { gun = RIFLE, special = 0, i = 30 } = {}) {
  const run = createRun({ seed: `${ONLY}flood`, count, gun, special }); run.y = lineOf(i) - 1; run.rows = []; run.things = []; run.sg = []; run.next = 1e9; run.av = 0; run.count = run.peak = count; run.fl = newFlood(i, lineOf(i) - 200); return run;
}
/** across and back in `per` ticks (0: he stands in the middle) */
const swing = (run, t, per) => { if (!per) return 0; const u = (t % per) / per, R = reachAt(run); return Math.round(R * (u < 0.5 ? 4 * u - 1 : 3 - 4 * u)); };
/** through it → { lost, paid, ev, low: the fewest in sight until its end has come past the horizon } */
function through(run, per, each = null) {
  let t = 0, low = 1e9, high = 0; const all = []; while (!(run.fl && run.fl.ph === PAST) && t < 1200 && !isOver(run)) { steer(run, typeof per === 'function' ? per(run, t) : swing(run, t, per)); if (each) each(run, t); const ev = []; step(run, ev); t++; all.push(...ev.map(e => ({ ...e, t: run.t }))); const v = sight(run); if (v !== null) { low = Math.min(low, v); high = Math.max(high, v); } }
  const over = all.find(e => e.k === 'floodover'); return { all, low, high, lost: all.filter(e => e.k === 'swept').reduce((a, e) => a + e.n, 0), paid: over ? over.n : null, over };
}
/** how many robots stand between him and the horizon — null before it has run in, or once its end has come over the horizon */
function sight(run) {
  const F = run.fl; if (!floodOn(run) || F.t < FL.rush) return null; if (robotY(F, 0, FL.per - 1) - run.y <= HORIZON) return null; let n = 0; for (let l = 0; l < FL.lanes; l++) for (let j = F.a[l]; j < FL.per; j++) if (robotY(F, l, j) - run.y < HORIZON) n++; return n;
}

test('WHEN: three a run, the first in the sector before the 2nd ship (before 1:00), then barrier, flood, barrier, flood up to THE BOSS; none in overtime; no pair, no danger, nothing else on its beats', () => {
  assert.equal(FIRST_FLOOD, 1); assert.deepEqual([...Array(BOSS_K + 4).keys()].filter(flooded), [1, 4, 6]); assert.deepEqual([...Array(BOSS_K + 4).keys()].filter(fenced), [3, 5]); assert.equal(MID_K, 3);
  for (let s = 0; s < 300; s++) { const seed = `fl${s}`, F = [], B = []; for (let i = 0; i < firstOf(BOSS_K + 4); i++) { const R = rowAt(seed, i); if (R.flood) F.push(i); if (R.bar) B.push(i); }
    assert.deepEqual(F.map(sectorOf), [1, 4, 6], seed); assert.deepEqual(B.map(sectorOf), [3, 5], seed);
    for (const i of F) for (let j = i; j < i + FL.beats; j++) { const b = planAt(seed, j); assert.ok(!b.l && !b.r && !b.things.length && !b.av && !b.his && !b.stop && !b.stream && !b.bar, `${seed}, beat ${j}: ${b.plan}`); } }
});
test('OVER WHOLE RUNS of both players: the first one is there before 1:00, always rail to rail, no gate and no enemy inside, at least 3 s from every other big thing; it ends no run', () => {
  let met = 0; for (let q = 0; q < 30; q++) {
    const run = createRun({ seed: `whole-${q}` }), hand = createHuman(q & 1 ? {} : BEN), thumb = createPress('crowd'); let n = 0, over = -1e9, hurt = -1e9;
    while (!isOver(run) && !run.boss && run.t < 17000) { steer(run, hand(run)); if (thumb(run)) press(run); const on = floodOn(run), ev = []; step(run, ev); const at = `whole-${q} at ${run.t}`;
      for (const e of ev) { if (e.k === 'flood') { n++; met++; assert.equal(e.n, n, at); if (n === 1) assert.ok(run.t < 3600, at); assert.ok(run.t + FL.rush - hurt >= 170, `${at}: ${run.t - hurt} ticks behind the last blow`); } if (e.k === 'floodover') over = run.t;
        if (['trample', 'slam', 'blast', 'lift', 'clash', 'wall', 'broke', 'unmega'].includes(e.k)) { hurt = run.t; if (e.k !== 'wall') assert.ok(run.t - over >= 170, `${at}: ${e.k} ${run.t - over} ticks behind it`); } }
      if (!floodOn(run)) continue; const F = run.fl, tail = Math.max(...F.a.map((a, l) => robotY(F, l, FL.per - 1))); assert.ok(!run.boss && !run.nb && !(run.wl && run.wl.k < 2) && !(run.ac && run.y < run.ae) && !run.dk, at);
      if (on) { for (const R of run.rows) if (R.l) assert.ok(R.y > tail - 8000 || R.y <= run.y || F.t < 5, `${at}: a gate inside, ${R.y - run.y} ahead, its end ${tail - run.y}`); for (const T of run.things) if (T.st < 9 && T.y > run.y && T.y < run.y + 40000 && F.t < 300) assert.ok([STRAY, POD].includes(T.k) || T.y > tail - 6000, `${at}: ${T.k} inside, ${T.y - run.y} ahead`); }
      if (isOver(run)) assert.fail(`${at}: it ended the run`); }
  } assert.ok(met > 55, `${met} floods met`);
});
test('IT IS FULL: at six sizes, with every gun, sweeping, slow, standing still: never fewer than 780 robots in sight until its end has come past the horizon; it lasts 6 to 8 s', () => {
  assert.equal(ALL, 1200); for (const gun of [PISTOL, RIFLE, MINIGUN]) for (const n of SIZES) for (const per of [80, 200, 0]) { const run = scene(n, { gun }), r = through(run, per); assert.ok(r.low >= 780 && r.high <= 1000, `${n} bots, gun ${gun}, ${per}: ${r.low} to ${r.high}`); assert.ok(run.fl.t > 360 && run.fl.t < 500, `${run.fl.t} ticks`); assert.ok(dry(run.fl)); assert.equal(run.fl.p + run.fl.d, ALL, 'each of them fell or ran past him'); }
});
test('FAIR AND EASY: sweeping costs 0 to 3 %, a slow sweep 2 to 8, standing still 15 to 27; one bot loses nothing; it never cracks the leader, never takes the last bot, ends nothing; under a SHIELD nothing', () => {
  for (const gun of [PISTOL, RIFLE, MINIGUN]) for (const n of [100, 200, 500, 1000, 1900]) { const c = per => { const run = scene(n, { gun }), r = through(run, per); return 100 * r.lost / n; }, [fast, slow, still] = [80, 200, 0].map(c); assert.ok(fast <= 3, `${n}: sweeping ${fast} %`); assert.ok(slow >= 2 && slow <= 8, `${n}: slow ${slow} %`); assert.ok(still >= 15 && still <= 27, `${n}: standing still ${still} %`); }
  for (const n of [1, 2, 3, 6]) for (const per of [0, 80]) { const run = scene(n), cr = run.cr, r = through(run, per); assert.equal(run.cr, cr); assert.ok(!isOver(run) && run.count >= 1); if (n === 1) assert.equal(r.lost, 0); assert.ok(r.all.every(e => !['direct', 'crack', 'out'].includes(e.k))); }
  for (const n of [30, 500]) { const run = scene(n); run.sp = SHIELD; run.spT = 9999; assert.equal(through(run, 0).lost, 0); }
});
test('IT MELTS WHERE HE AIMS: every hit blows a hole of one robot at least, near where it lands; his side is pushed back, the other one creeps on', () => {
  for (const n of SIZES) { const run = scene(n), holes = []; let near = 0, far = 0, k = 0; const r = through(run, () => -2200, q => { if (!floodOn(q) || q.fl.t < 200 || q.fl.t > 300) return; const f = l => (q.fl.a[l] < FL.per ? robotY(q.fl, l, q.fl.a[l]) - q.y : 9e4); near += f(2); far += f(10); k++; }); for (const e of r.all) if (e.k === 'mow') { assert.ok(e.n >= 1); holes.push(e.n); } assert.ok(k > 50 && near / k > far / k + 1500, `${n}: ${near / k} against ${far / k}`); const big = holes.reduce((a, b) => a + b) / holes.length; assert.ok(big >= 4 && big <= 80, `${n}: ${big} a hit`); }
});
test('FROM THE ARMY HE HAS, EVERY TICK: 7 bots as it comes, 180 a second later (and the other way round): it stays full, sweeping stays cheap, nobody is counted twice', () => {
  for (const [a, b] of [[7, 180], [180, 7], [7, 1900], [1900, 7]]) { const run = scene(a), r = through(run, 80, (q, t) => { if (q.fl.t === 100) q.count = b; }); assert.ok(r.low >= 780, `${a} → ${b}: ${r.low}`); assert.ok(r.lost <= Math.max(1, Math.ceil(0.03 * Math.max(a, b))), `${a} → ${b}: ${r.lost} lost`); assert.equal(run.fl.p + run.fl.d, ALL); }
});
test('IT PAYS ONCE, AT ITS END: 5 % of the army he has then, 10 at least, one number', () => {
  for (const n of SIZES) { const run = scene(n), r = through(run, 80), O = r.over; assert.equal(r.all.filter(e => e.k === 'floodover').length, 1); assert.equal(O.n, Math.max(FL.least, Math.floor(O.from * FL.gain / 100))); assert.equal(O.to - O.from, O.n); assert.equal(run.count, O.to); assert.ok(run.nf >= 1); assert.equal(r.all.at(-1).k === 'floodover' || r.all.some(e => e.k === 'floodover' && e.t === run.t), true, 'as its last one falls'); }
});
test('RAMPAGE works in there and is never forced: it can be pressed while something is in reach, it costs him nothing then, the flood still pays', () => {
  const run = scene(200); run.rg = RG.need; run.am = 3; let hot = 0; const r = through(run, 80, q => { if (floodAt(q) !== null && !q.rams) { assert.equal(canPress(q), true); assert.equal(press(q), true); } if (raging(q)) hot++; }); assert.ok(hot > 200); assert.ok(r.lost <= 2, `${r.lost}`); assert.ok(r.paid >= FL.least); assert.ok(r.low >= 780, `${r.low}`);
  const calm = scene(200); calm.rg = RG.need; calm.am = 3; through(calm, 80); assert.equal(calm.rams, 0, 'nobody presses for him');
});
test('A REFRESH, A LOCKED PHONE, A RAMPAGE in the middle of each of the three: played again from the log he stands exactly there; the flood is in the hash; THE SERVER counts what the phone showed', () => {
  let mid = 0; for (const seed of ['again1', 'again2', 'again3']) {
    const run = createRun({ seed }), h = createHuman(BEN), thumb = createPress('flood'), cuts = []; while (!isOver(run) && run.t < 40000) { steer(run, h(run)); if (thumb(run)) press(run); step(run); if (floodOn(run) && (run.fl.t === 20 || run.fl.t === 170 || run.fl.t === 380)) cuts.push([run.t, hashOf(run)]); }
    const opt = { seed, log: run.log, presses: run.presses }; for (const [t, was] of cuts) { const half = replay({ ...opt, log: run.log.filter(e => e[0] <= t), presses: run.presses.filter(p => p < t), until: t }); assert.equal(hashOf(half), was, `${seed} at ${t}`); half.fl.a[3]++; assert.notEqual(hashOf(half), was); mid++; }
    assert.equal(hashOf(replay({ ...opt, until: run.t })), hashOf(run)); assert.ok(isOver(run)); const R = resultOf(run), l = packLog(run.log, run.presses), at = 1_800_000_000_000, v = judge({ go: at, sd: seed, rs: RULES, l, t: R.ticks, w: sealOf(l, R), at: at + lengthMs(R.ticks) + 900 }); assert.equal(v.ok, true, v.why); assert.equal(v.R.score, R.score);
  } assert.ok(mid >= 6, `${mid}`);
});
test('TWO SMALL RULES: while THE BOSS is there no pick counts for the next RAMPAGE, right or wrong; behind him it does; the button stops at the 60th press, as the judge does', () => {
  const run = createRun({ seed: 'b1', count: 60, gun: 1 }), A = firstOf(BOSS_K); run.y = run.y0 = lineOf(A - 1) + 4920; run.next = A; run.rows = []; run.things = []; run.gate = 40; run.stops = 8; run.zone = 6; let g = 0, in1 = 0, open = 0; while (!run.boss && g++ < 9000) { steer(run, autopilot(run)); step(run); } assert.ok(run.boss); run.rg = 3; run.rn = 0;
  while (run.boss.ph !== GONE && !isOver(run) && g++ < 20000) { run.count = Math.max(run.count, 60); run.cr = 0; const ev = []; steer(run, autopilot(run)); step(run, ev); if (run.boss.ph !== GONE) { assert.equal(run.rg, 3); in1 += ev.filter(e => e.k === 'gate').length; } if (run.boss.ph === CORE) open++; }
  assert.ok(in1 >= 3 && open > 0, `${in1} pairs in the fight`); let moved = 0; for (let i = 0; i < 6000 && !isOver(run) && !moved; i++) { run.count = Math.max(run.count, 200); run.cr = 0; steer(run, autopilot(run)); step(run); moved = run.rg !== 3; } assert.ok(moved, 'behind him it counts again');
  const r = createRun({ seed: 'sixty' }); for (let i = 0; i < RG.most; i++) { r.rg = RG.need; r.rt = 0; assert.equal(press(r), true, `${i}`); } r.rg = RG.need; r.rt = 0; assert.equal(canPress(r), false); assert.equal(press(r), false); assert.equal(r.presses.length, RG.most);
});
test('THE FIRST PINK GROUP of a run dies when he faces it (SHOOT PINK! is true), for a small army + a big one', () => {
  let met = 0; for (let s = 0; s < 40; s++) { const run = createRun({ seed: `pink${s}` }); let T = null; while (!isOver(run) && run.t < 9000) { steer(run, T && T.st < 9 && T.hp > 0 ? T.x : autopilot(run)); const ev = []; step(run, ev); if (!T && run.pk) T = run.things.find(q => q.id === run.pk); if (T && (T.st >= 9 || !run.things.includes(T))) break; if (T && T.y - run.y < 0) break; } if (!T) continue; met++; assert.ok(T.hp <= 0, `pink${s}: ${T.hp} of ${T.n0 || T.m} left`); } assert.ok(met > 25, `${met}`);
});
