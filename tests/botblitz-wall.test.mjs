// BOT BLITZ — THE WALL (P3G; docs/botblitz.md "THE WALL"): four numbered rocks in one row that fill the road; the weakest can always be broken in time, by an army of any size, from any place; the hole lets the army
// through for its edges at most; waiting in the middle is worse; where it stands on a course; it is in the hash + the replay. Stepped for real, no clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, replay, isOver, hashOf, facing, wallAim, aimOf } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { reachOf, wallShots, wallRow, wallSpot, wallX } from '../js/games/botblitz/army.js';
import { planAt, rowAt, theWall, lineOf, speedOf, firstOf, lenOf, isRide, SHUFFLED, handOf, sectorOf, avalancheBeats, BOSS_K, STRESS_SEED, ONLY } from '../js/games/botblitz/course.js';
import { createHuman, wallPlace, BEN } from '../js/games/botblitz/bot.js';
import { rngFrom, hashString } from '../js/core/rng.js';

const { WALL, ROCK, STEEL, ROCK_LANES, ROCK_W, ROCK_D, LANE_HALF, LEAD, RANGE, RIFLE, MINIGUN, SHIELD, ROCKETS, ARC, GATE_EVERY, RG, BY, chipAt } = K;
const SEEDS = ['w-1', 'w-2', 'w-3'], isWall = b => b.plan === 'H';
/** every wall of the first 14 sectors of a course: its beats */
const walls = seed => Array.from({ length: firstOf(14) }, (_, i) => i).filter(i => isWall(planAt(seed, i)));
/** the real wall of beat `i`, alone on the road, its lanes turned so that the weakest stands in lane `weak`; the army has just passed the pair before it */
function scene({ n, seed = 'w-1', i = walls(seed)[0], x = 0, weak = null, gun = RIFLE, special = 0, crossed = 0 }) {
  const run = createRun({ seed: STRESS_SEED, count: n, gun, special }), T = planAt(seed, i).things.map(o => ({ ...o })), w = T.findIndex(o => o.r === 2);
  if (weak !== null) [T[w].x, T[weak].x] = [T[weak].x, T[w].x];
  run.next = 1e6; run.rows = []; run.y = run.y0 = lineOf(i - 1) + 1 - crossed; run.x = run.cx = x;
  run.things = T.map((o, j) => ({ id: i * 16 + j + 1, k: o.k, y: lineOf(i) - o.back, x: o.x, w: o.w, d: ROCK_D, hp: o.n, m: o.n, n0: o.n, st: 0, tm: 0, ax: o.x, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: o.r, g: 0, dr: 0, sw: 0 }));
  return run;
}
const spot = (n, lane) => wallSpot(lane, reachOf(n));
/** plays it to its end: at `late` ticks after it came into reach the leader stands at `to` (none: he never moves) */
function play(run, to = null, late = WALL.late) {
  const ev = [], from = run.count; let t0 = 0;
  for (let t = 0; t < 420 && !isOver(run); t++) {
    const T = run.things.find(o => o.r && o.k === ROCK); if (T && !t0 && T.y - run.y <= RANGE) t0 = run.t;
    // (nine ticks: the longest way across for a leader who is asked for the other side)
    if (to !== null && t0 && run.t - t0 >= late - 9) steer(run, to); if (t0 && run.t - t0 === late && to !== null) assert.equal(run.cx, to, 'he stands there in time');
    step(run, ev);
  }
  return { ev, lost: (from - run.count) / from, open: run.wo };
}

test('FOUR DIFFERENT NUMBERS in one row, one in each lane, all as fast: the weakest first in any lane, the others a little more each', () => {
  const at = [0, 0, 0, 0]; let seen = 0;
  for (let s = 0; s < 40; s++) for (const i of walls(`n-${s}`)) {
    const L = planAt(`n-${s}`, i).things, N = L.map(T => T.n), S = [...N].sort((a, b) => a - b); seen++;
    assert.equal(L.length, 4); assert.deepEqual(L.map(T => T.x), [...ROCK_LANES]); assert.equal(new Set(L.map(T => T.back)).size, 1); assert.ok(L.every(T => T.k === ROCK && T.w === ROCK_W && !T.v));
    assert.equal(new Set(N).size, 4, N.join(' ')); assert.ok(N.every(Number.isInteger)); assert.ok(S[0] >= 8 && S[3] <= 99, `two digits at most: ${N}`); assert.ok(S[3] <= S[0] * 2, `close together: ${N}`);
    assert.equal(L.filter(T => T.r === 2).length, 1); const w = L.findIndex(T => T.r === 2); assert.equal(N[w], S[0]); at[w]++;
  }
  assert.ok(seen > 100); assert.ok(at.every(n => n > seen / 8), `the weakest in any lane: ${at}`);
});

test('TOGETHER THEY FILL THE ROAD: the leader fits through no gap and past no edge', () => {
  const need = 2 * LEAD.half; for (let j = 1; j < 4; j++) assert.ok(ROCK_LANES[j] - ROCK_LANES[j - 1] - 2 * ROCK_W < need); assert.ok(LANE_HALF - (ROCK_LANES[3] + ROCK_W) < need);
  // … and for real: a lone leader who only stands there is hit wherever he stands, unless he broke every rock that would touch him
  for (let p = -20; p <= 20; p++) { const run = scene({ n: 1, x: Math.round(reachOf(1) * p / 20) }); const { open } = play(run), on = ROCK_LANES.map((x, j) => j).filter(j => Math.abs(ROCK_LANES[j] - run.x) < ROCK_W + LEAD.half); assert.ok(on.length); if (!on.every(j => open >> j & 1)) assert.ok(run.cracks > 0, `x ${run.x}`); }
});

test('ALWAYS A WAY THROUGH: 1, 50, 200, 500 bots (and every size between and above), from every place on the road, facing the weakest 0.7 s after it came into reach', () => {
  for (const n of [1, 2, 3, 7, 20, 50, 100, 156, 157, 200, 300, 500, 1200, 1999]) for (const seed of SEEDS) for (const i of walls(seed).filter((_, j) => n === 1 || n === 50 || n === 200 || n === 500 || !j)) for (let weak = 0; weak < 4; weak++) for (let p = -2; p <= 2; p++) {
    const run = scene({ n, seed, i, weak, x: Math.round(reachOf(n) * p / 2) }), { open, lost } = play(run, spot(n, weak)), name = `${n} bots, beat ${i}, lane ${weak}, from ${run.log[0]}`;
    assert.ok(open >> weak & 1, `${name}: it is open`); assert.equal(run.cracks, 0, `${name}: he is whole`); assert.equal(run.st, 0);
    // A RIGHT PICK COSTS NOTHING (P4A, the owner): at any size, and nothing red is ever said
    assert.equal(lost, 0, `${name}: loses ${(100 * lost).toFixed(1)} %`);
  }
});

test('CLOSE NUMBERS AT EVERY SIZE (P4A): the next rock is 18 to 25 % higher than the weakest, never closer, for 1 bot as for 9,999, all four different', () => {
  for (const n of [1, 7, 40, 100, 200, 400, 500, 1500, 1999]) for (const gun of [0, RIFLE]) for (const seed of SEEDS) for (const i of walls(seed)) {
    const run = scene({ n, seed, i, gun }); while (run.wi < 0) step(run); const N = run.things.map(T => T.n0).sort((a, b) => a - b), w = run.things.find(T => T.r === 2); assert.equal(w.n0, N[0], 'the weakest stays the weakest');
    assert.ok(N[1] >= N[0] * 1.18 && (N[0] < 8 || N[1] <= N[0] * 1.25), `${n} bots, gun ${gun}: ${N}`);   // (under 8, a lone PISTOL's, no whole number lies between them: the next one up) assert.equal(new Set(N).size, 4); assert.ok(N[3] <= N[0] * 1.9, `${n} bots: ${N}`);
  }
  for (let n = 8; n < 200; n++) for (let p = 118; p <= 125; p++) { const [a, b] = wallRow(n, [p, 140, 165]); assert.ok(b >= a * 1.18 && b <= a * 1.25, `${a} ${b}`); }
});

test('ANY OTHER ROCK COSTS WHAT IT COST: whose lane is not the weakest\'s, or who stands before a crack, still pays; the weakest shot down but another lane taken pays too', () => {
  for (const n of [100, 200, 500]) { const run = scene({ n, weak: 0 }), { ev, open } = play(run, spot(n, 2)); assert.ok(open >> 2 & 1 && !(open & 1)); assert.equal(run.wb, 0); assert.ok(!ev.some(e => e.k === 'aside')); if (n < 500) assert.ok(ev.some(e => e.k === 'crash' && e.n > 0) && run.count < n);   // (500 bots have the fire to shoot the two beside it down as well: nothing is left to pay for)
    assert.ok(n - run.count <= Math.ceil(n * WALL.most / 100) + 3); }
  const run = scene({ n: 200, weak: 1, x: spot(200, 1) }), ev = []; while (!run.wo) step(run, ev); assert.equal(run.wb, 2); run.wo |= 8; steer(run, spot(200, 3)); for (let t = 0; t < 200; t++) step(run, ev); assert.ok(run.count < 200, 'he left the hole');
  const good = scene({ n: 200, weak: 2 }), g = play(good, spot(200, 2)); assert.equal(good.count, 200); assert.ok(g.ev.filter(e => e.k === 'aside').length >= 1 && !g.ev.some(e => e.k === 'crash'));
});

test('60 % of the army the course expects breaks the weakest with its number as WRITTEN: nothing has to be taken off it', () => {
  for (const seed of SEEDS) for (const i of walls(seed)) { const P = planAt(seed, i), n = Math.max(1, Math.floor(P.e * WALL.army / 100)), w = P.things.findIndex(T => T.r === 2), run = scene({ n, seed, i }); play(run, spot(n, w)); assert.ok(run.wo >> w & 1); }
  // … and a smaller one has it taken down to what it can do: the leader alone too, and the other three with it (P4A)
  const run = scene({ n: 1 }), was = run.things.map(T => T.n0), now = []; for (let t = 0; t < 40; t++) { step(run); if (run.wi >= 0 && !now.length) now.push(...run.things.map(T => T.n0)); }
  const w = run.things.findIndex(T => T.r === 2); assert.ok(now[w] < was[w] && now[w] <= wallShots(1, RIFLE, speedOf(run.wi)) * chipAt(run.wi)); was.forEach((v, j) => assert.ok(now[j] < v && now[j] >= now[w]));
});

test('FIRE SPREAD OVER ALL FOUR IS NOT ENOUGH: standing in the middle and waiting costs more than going for the weakest, for every size', () => {
  for (const n of [1, 20, 50, 100, 200, 500, 1500]) {
    let mid = 0, go = 0; const pay = (run, lost) => lost + run.cracks;
    for (const seed of SEEDS) for (const i of walls(seed)) for (let weak = 0; weak < 4; weak++) { const a = scene({ n, seed, i, weak }), b = scene({ n, seed, i, weak }); assert.equal(facing(a), -1); mid += pay(a, play(a).lost); go += pay(b, play(b, spot(n, weak)).lost); }
    assert.ok(mid > go * 1.2, `${n} bots: the middle ${mid.toFixed(2)}, the weakest ${go.toFixed(2)}`);
  }
});

test('WHERE THE LEADER STANDS DECIDES: all the fire is on the rock he faces, before a crack it goes round all four; an army of any width can face every lane', () => {
  for (const n of [1, 60, 200, 500, 3000]) for (let q = 0; q < 4; q++) {
    const run = scene({ n, x: spot(n, q) }); assert.equal(facing(run), q); if (Math.abs(ROCK_LANES[q]) < 2000) assert.equal(run.cx, ROCK_LANES[q], 'whatever stands straight before him is what he faces'); const all = [...run.things]; while (run.wi < 0) step(run); while (!all.some(T => T.hp < T.n0)) step(run);
    for (let t = 0; t < 12 && !run.wo; t++) step(run); all.forEach((T, j) => (j === q ? assert.ok(T.hp < T.n0, `lane ${q}`) : assert.equal(T.hp, T.n0)));
  }
  const run = scene({ n: 100 }); while (!run.things.some(T => T.y - run.y <= RANGE - 5000)) step(run); assert.equal(wallAim(run, run.things), null); assert.ok(run.things.every(T => T.hp < T.n0));
});

test('RAMPAGE, the MINIGUN, ROCKETS + LIGHTNING work on it as on any numbered rock · a SHIELD holds against it', () => {
  const left = o => { const run = scene({ n: 60, x: spot(60, 1), ...o }); if (o.rage) { run.rt = RG.ticks; run.rg = 0; } if (o.mini) run.mini = 600; const all = [...run.things]; while (!all.some(T => T.y - run.y <= RANGE)) step(run); for (let t = 0; t < 62; t++) step(run); return all.reduce((s, T) => s + T.hp, 0); }, bare = left({});   // (what is left of all four, 62 ticks after it came into reach: a volley lands every 40)
  for (const o of [{ rage: 1 }, { mini: 1 }, { special: ROCKETS }, { special: ARC }]) assert.ok(left(o) < bare, JSON.stringify(o));
  const r = scene({ n: 60, x: spot(60, 2) }); r.rt = 300; while (!r.things.some(T => T.y - r.y <= RANGE)) step(r); assert.equal(aimOf(r).x, ROCK_LANES[2], 'a RAMPAGE shoots at the rock he faces, not at the first of the row');
  const s = scene({ n: 60, special: SHIELD }); play(s); assert.equal(s.count, 60); assert.equal(s.cracks, 0);
});

test('WHAT IS LEFT COSTS WHAT A NUMBERED ROCK COSTS: never more than today\'s rule says for the same rock without a wall', () => {
  for (const n of [40, 90, 200, 400]) {
    const a = scene({ n }), b = scene({ n }), ea = [], eb = []; for (const T of b.things) T.r = 0;   // (the very same four rocks, but no wall: they roll at a rock's own speed)
    for (const [run, ev] of [[a, ea], [b, eb]]) { run.gun = 0; run.fa = -1e9; for (let t = 0; t < 420 && !isOver(run); t++) step(run, ev); }
    const cost = ev => ev.filter(e => e.k === 'crash').reduce((s, e) => s + e.n, 0); assert.ok(cost(ea) <= cost(eb) + 4, `${n}: ${cost(ea)} against ${cost(eb)}`);
  }
});

test('WHERE IT STANDS: on a beat of its own, once in every hand of two sectors from about 1:04 on (P4B); right behind a pair + right before one, nothing else within a second of it; never near a hunt, an avalanche, MEGA BOT, a brute or THE BOSS', () => {
  for (let s = 0; s < 12; s++) {
    const seed = `p-${s}`, W = walls(seed); { const H = W.map(i => handOf(sectorOf(i)).h); assert.deepEqual(H.filter(h => h !== 1), [0, 2, 3, 4, 5].slice(0, H.filter(h => h !== 1).length)); assert.ok(H.filter(h => h === 1).length <= 1, 'P4L: THE GIANT may have taken its place in his hand'); } assert.ok(W.length >= 4 && sectorOf(W[0]) >= SHUFFLED);
    let t = 0; for (let y = 0; y < lineOf(W[0]); t++) y += speedOf(Math.max(0, Math.floor(y / GATE_EVERY))); assert.ok(t / 60 > 66 && t / 60 < 160, `the first at ${(t / 60).toFixed(0)} s`);
    for (const i of W) {
      const P = planAt(seed, i), k = sectorOf(i), v = speedOf(i), meets = lineOf(i) - WALL.back; assert.equal(P.l, null); assert.equal(P.r, null); assert.ok(planAt(seed, i - 1).l, 'a pair before it'); assert.ok('OPDBfmoHT'.includes(planAt(seed, i + 1).plan)); assert.notEqual(k, BOSS_K);
      // (everything written for the beats round it, by the place where it meets the army)
      //  (P4G: the magenta runs half as fast; it starts so much nearer that it meets the army where it always did)
      const was = Math.floor(K.RO.at * K.RO.was / (v + K.RO.was)) - Math.floor(K.RO.at * K.RO.v / (v + K.RO.v));
      for (let j = i - 5; j <= i + 2; j++) if (j !== i) for (const T of planAt(seed, j).things) { if (T.k !== STEEL && T.k !== ROCK && !K.isEnemy(T.k)) continue; const roll = T.k === STEEL || T.k === ROCK ? Math.floor(K.ROCK_AT * K.ROCK_V / (v + K.ROCK_V)) : T.k === K.ROGUES ? -was : 0, at = lineOf(j) - T.back - roll; assert.ok(Math.abs(at - meets) > v * 60 || T.k === K.UFO, `beat ${j} of ${i}: ${T.k} only ${Math.abs(at - meets)} away`); }
      // (it comes into reach only once the pair before it is passed: the count is final, no gate takes its fire)
      const run = scene({ n: 60, seed, i, crossed: 1 }); step(run); assert.ok(run.things[0].y - run.y > RANGE + 2000);
    }
  }
  assert.ok(isRide(3)); for (const i of [0, 12, 24]) assert.ok(!planAt('p-1', i).things.some(T => T.k === ROCK && T.r));
});

test('IT IS TOLD ONCE, in whole numbers, and it is in the hash + the replay', () => {
  const run = createRun({ seed: 'w-1', count: 0 }), h = createHuman({ ...BEN }), ev = []; let told = 0, i = -1;
  while (!isOver(run) && run.walls < 1 && run.t < 9000) { if (run.count < 60) run.st = run.st; steer(run, h(run)); step(run, ev); }
  told = ev.filter(e => e.k === 'wall').length; assert.equal(told, run.walls); assert.equal(told, 1); i = run.wi; assert.ok(isWall(planAt('w-1', i)));
  while (!isOver(run) && run.t < 9600) { steer(run, h(run)); step(run, ev); assert.ok([run.wi, run.walls, run.wo, run.wc, run.wd].every(Number.isInteger)); }
  const again = replay({ seed: 'w-1', log: run.log, until: run.t }); assert.equal(hashOf(again), hashOf(run)); assert.equal(again.walls, run.walls);
  for (const k of ['wi', 'walls', 'wo', 'wb', 'wc', 'wd']) { const was = hashOf(run); run[k]++; assert.notEqual(hashOf(run), was, k); run[k]--; }
  assert.equal(ev.filter(e => e.k === 'down' && e.through).length <= run.walls, true);
});

test('THE COURSE KNOWS ONLY THE SEED · the lab\'s own course of walls · the players find it', () => {
  const at = rand => theWall(rand, 80, 50).map(T => [T.x, T.n, T.r]); assert.deepEqual(at(rngFrom(hashString('q'))), at(rngFrom(hashString('q')))); assert.deepEqual(rowAt('w-2', walls('w-2')[0]).things, planAt('w-2', walls('w-2')[0]).things);
  let n = 0; for (let i = 3; i < 13; i++) { const R = rowAt(`${ONLY}wall`, i); if (R.things.length) { n++; assert.equal(R.things.length, 4); assert.equal(R.l, null); } else assert.ok(R.l); } assert.equal(n, 5);
  // (he sees nothing before he had the time to read four numbers; the careful bot goes for the weakest at once; once a lane is open he goes there)
  const run = scene({ n: 60, weak: 3 }), rule = { noise: 0, look: 40 }; while (run.wi < 0) step(run); assert.equal(wallPlace(run, rule), null); assert.equal(wallPlace(run), spot(60, 3)); for (let t = 0; t < 45; t++) step(run); assert.equal(wallPlace(run, rule), spot(60, 3));
  run.wo = 1; assert.equal(wallPlace(run, rule), spot(60, 0)); assert.ok(BY && MINIGUN);
});

test('THE WALL, the picture: no number before the rules set it, four numbers that would touch stand on two heights, SHOOT THROUGH! once a run; BOSS! + his claw on the one card (P3G)', () => {
  const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), foes = src('js/games/botblitz/foes.js'), stage = src('js/games/botblitz/stage.js'), view = src('js/games/botblitz/view.js'), lab = src('js/games/botblitz/lab.js'), css = src('css/botblitz.css'), boss = src('js/games/botblitz/bossview.js');
  assert.match(foes, /told = !wl \|\| run\.wi === Math\.floor\(T\.id \/ 16\)/); assert.match(foes, /if \(!told\) tag = false/); assert.match(foes, /T\.x === -1125 \|\| T\.x === 3375/, 'every second one a line higher');
  const r = Number(foes.match(/WALL_R = ([\d.]+)/)[1]); assert.ok(2 * r >= 2.25 && 3.375 + r >= LANE_HALF / 1000, 'they touch each other + both rails');
  assert.match(stage, /e\.k === 'wall'.*if \(e\.n === 1\) call\('SHOOT/); assert.match(view, /e\.through\) \{ hole\(/, 'a hole of its own'); assert.match(view, /if \(!fellN && !cardOn\)/, 'no foe\'s ring on the end card'); assert.match(foes, /T\.y > wallY \+ 500/, 'only the wall\'s own numbers while it stands before you');
  assert.match(css, /\.bb-shout\.is-boss, \.bb-shout\.is-thru, \.bb-shout\.is-saved, \.bb-shout\.is-chance, \.bb-shout\.is-flood \{ opacity: 0\.0019/, 'the big words are painted ahead of time'); assert.match(stage, /big\.boss, big\.thru, big\.flood, big\.giant, big\.freeze, big\.saved, big\.chance/); assert.ok(lab.includes("'both', 'wall']") && lab.includes("'ends', 'wall', 'saved', 'column', 'pods', 'danger', 'claw', 'megalaser', 'lastchance', 'strike', 'lost', 'loading', 'crowd', 'spikes', 'labels', 'target', 'horde', 'flood', 'first', 'gate', 'stream', 'ambush', 'missing', 'barrier', 'giant']"));
  const wide = Number(css.match(/\.is-boss \{[^}]*min\(\d+px, ([\d.]+)vw\)/)[1]) * 3.9; assert.ok(wide > 78, `BOSS! is about 300 px wide: ${wide} px high`);
  assert.match(stage, /card\(true, kept\.claw \|\| kept\.R\.boss === 2\)/, 'only a run that beat him'); assert.match(boss, /warm\(\) \{[^\n]*trophy\.visible = trophyG\.visible = true/, 'warmed up with the rest');
});
