// BOT BLITZ P4L — THE GIANT (docs/botblitz.md "THE GIANT"): once a run he rises out of the second flood. No sum in it: dodge his foot, run over the blue plate, shoot what glows. Rules only, stepped for real. + the four small fixes of the same pass.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, press, canPress, replay, isOver, hashOf, resultOf, scoreOf, reachAt, raging, giantNum, speedAt, rateNow, untold, nextRow, STOMPER, aimOf } from '../js/games/botblitz/engine.js';
import { giantOn, needOf, pieceOf, warnOf, landOf, inLine, toRound, GFIELDS, RISE, FIGHT, FROZEN, FALLEN, DEAD, LEAVE, OFF } from '../js/games/botblitz/giant.js';
import { robotY, floodOn, PAST } from '../js/games/botblitz/flood.js';
import { GI, FL, BAR, UF, UFO, RG, FP, LANE_HALF, LEAD, STRAY, ADD, MUL, GUN, SHIELD, RIFLE, RULES } from '../js/games/botblitz/tuning.js';
import { rowAt, planAt, lineOf, firstOf, sectorOf, tickOf, HOURS, BOSS_K, ONLY } from '../js/games/botblitz/course.js';
import { createHuman, createPress, autopilot, BEN } from '../js/games/botblitz/bot.js';
import { packLog, sealOf } from '../js/games/botblitz/runlog.js';
import { judge, lengthMs } from '../api/_lib/botblitz.js';

const SIZES = [1, 30, 200, 1000, 2000];
/** he stands there, `n` bots before him: the lab's own course, nothing else on it */
function meet(n, { side = 0, plates = 0, special = 0 } = {}) {
  const run = createRun({ seed: `${ONLY}giant` }); while (!(run.gi && run.gi.ph === RISE)) { steer(run, 0); step(run); assert.ok(run.t < 3000); }
  run.count = run.peak = n; if (side) run.gi.a = run.gi.o = side; run.gi.b = plates; if (special) { run.sp = special; run.spT = 99999; } return run;
}
/** what a player who sees everything does */
const good = run => { const G = run.gi, w = warnOf(G), p = pieceOf(G); if (w) return G.pl && G.px * G.sd < 0 ? G.px : -G.sd * 2000; return G.pl === 1 || G.pl === 2 ? G.px : p.sd * 2200; };
/** the whole fight → every event with its tick */
function fight(run, to, each = null) { const all = [], t0 = run.t; while (run.gi.ph !== OFF && !isOver(run)) { steer(run, to(run)); if (each) each(run); const ev = []; step(run, ev); for (const e of ev) all.push({ ...e, t: run.t - t0 }); assert.ok(run.t - t0 < 2400, 'it ends'); } return all; }
const of = (L, k) => L.filter(e => e.k === k);

test('THE WHOLE FIGHT at five sizes: seven stomps left and right in turn, three plates, three pieces, the eye: about 25 s, the same with 1 bot and with 2,000; the prize is a quarter, 50 at least, + a tenth of THE BOSS', () => {
  for (const n of SIZES) for (const side of [-1, 1]) for (const plates of [0, 1, 2, 3]) {
    const run = meet(n, { side, plates }), s0 = run.prize, n0 = run.count, L = fight(run, good), S = of(L, 'stomp'); assert.equal(S.length, 7); S.forEach((e, i) => assert.equal(e.sd, i % 2 ? -side : side)); assert.ok(S.every(e => !e.on && !e.n));
    assert.deepEqual([of(L, 'plate').length, of(L, 'freeze').length, of(L, 'piece').length, of(L, 'fallen').length, of(L, 'giantdown').length, of(L, 'stalk').length], [3, 3, 4, 1, 1, 0], `${n} bots`);
    const D = of(L, 'giantdown')[0]; assert.ok(D.t > 1080 && D.t < 1560, `${D.t} ticks`); assert.equal(D.to, Math.min(1999, n0 + Math.max(GI.least, Math.floor(n0 * GI.gain / 100)))); assert.equal(run.prize - s0, GI.prize); assert.equal(run.gi.z, 1); assert.ok(!isOver(run));
  }
});
test('HE KEEPS HIS DISTANCE and so does the pink: 4 units of bare road, also while they are ice; what was nearer than 12 units bursts as he rises, nothing bites; dead, all of it is gone', () => {
  for (const n of SIZES) { const run = meet(n); let low = 1e9, held = null; const L = fight(run, good, q => { if (!giantOn(q)) return; const F = q.fl; for (let l = 0; l < FL.lanes; l++) if (F.a[l] < FL.per) low = Math.min(low, robotY(F, l, F.a[l]) - q.y); const f = robotY(F, 5, FL.per - 1) - q.y; if (held !== null) assert.ok(Math.abs(f - held) <= 200, `${f} ${held}`); held = f; assert.equal(floodOn(q), true); });
    assert.ok(low >= GI.front - 200, `${low}`); assert.equal(of(L, 'swept').length, 0); assert.equal(of(L, 'mow').length, 0); assert.equal(run.fl === null || run.fl.ph === PAST, true); assert.equal(of(L, 'floodover').length, 0); }
});
test('EVERY PLATE MISSED, EVERY STOMP HIT: 12 % each, never the last bot, never his armour, the run goes on; no fourth round, no prize; he walks off', () => {
  for (const n of SIZES) { const run = meet(n), cr = run.cr, p0 = run.prize, L = fight(run, q => (q.gi.sd ? q.gi.sd * 1000 : 0)), S = of(L, 'stomp'); assert.equal(S.length, 7); assert.equal(of(L, 'freeze').length, 0); let c = Math.min(n, S[0].from);
    for (const e of S) { assert.equal(e.on, 1); assert.equal(e.from, c); assert.equal(e.n, Math.min(c - 1, Math.max(1, Math.floor(c * GI.hit / 100)))); c = e.to; } assert.ok(run.count >= 1 && !isOver(run)); assert.equal(run.cr, cr); assert.equal(run.prize, p0); assert.equal(run.gi.z, 0); assert.equal(of(L, 'stalk').length, 1); assert.equal(of(L, 'giantdown').length, 0); for (let i = 0; i < 300 && !isOver(run); i++) step(run); assert.ok(!isOver(run)); }
  const run = meet(200, { special: SHIELD }), L = fight(run, q => q.gi.sd * 1000); assert.ok(of(L, 'stomp').every(e => e.on && !e.n), 'under a SHIELD nothing');
});
test('A HIT COUNTS ONLY WHERE THE LEADER STANDS: his army may lie in the red half; the middle of the road is no hiding place; the warning lasts 1 s, 0.75, 0.55', () => {
  assert.deepEqual(GI.warn, [60, 45, 33]); assert.deepEqual(GI.stomps, [2, 2, 3]);
  for (const [x, hit] of [[0, 1], [-LEAD.half - 80, 0], [600, 1], [-1500, 0]]) { const run = meet(1000, { side: 1 }); while (!warnOf(run.gi)) { steer(run, x); step(run); } const G = run.gi; assert.equal(G.sd, 1); let n = 0; while (warnOf(G)) { steer(run, x); const ev = []; step(run, ev); n++; for (const e of ev) if (e.k === 'stomp') assert.equal(e.on, hit, `at ${x}`); } assert.equal(n, 60); }
  const seen = []; const run = meet(100); fight(run, () => 0, q => { const w = warnOf(q.gi); if (w && q.gi.t === landOf(q.gi) - 1) seen.push(w); }); assert.deepEqual(seen, [60, 60, 45, 45, 33, 33, 33]);
});
test('THE PLATE comes with the round\'s last warning, in round one on the safe side; it rides along for a second, then comes at road speed; running over it freezes him for 3 s at most, beside it he is not', () => {
  for (const side of [-1, 1]) for (const plates of [0, 1, 2, 3]) { const run = meet(200, { side, plates }), L = fight(run, good), P = of(L, 'plate'), W = of(L, 'warnfoot').filter(e => e.last); P.forEach((e, i) => assert.equal(e.t, W[i].t)); assert.equal(Math.sign(P[0].x), -W[0].sd); assert.deepEqual([P[1], P[2]].map(e => e.x > 0), [!!(plates & 1), !!(plates & 2)]); }
  const run = meet(200); let rode = 0; while (run.gi.pl !== 1) { steer(run, 0); step(run); } while (run.gi.pl === 1) { assert.equal(run.gi.py - run.y <= GI.pd + 200 && run.gi.py - run.y >= GI.pd - 200, true); steer(run, 0); step(run); rode++; } assert.ok(rode >= 58 && rode <= 61, `${rode}`); const y = run.gi.py; step(run); assert.equal(run.gi.py, y);
  while (run.gi.pl === 2) { steer(run, run.gi.px); step(run); } assert.equal(run.gi.ph, FROZEN); let ice = 0; while (run.gi.ph === FROZEN) { steer(run, -pieceOf(run.gi).sd * 2000); step(run); ice++; } assert.equal(ice, GI.freeze); assert.equal(run.gi.n, 0, 'nobody shot at it');
});
test('WHAT IS SHOT OFF: a foot, the other one, the knee: 2 s in line while he is ice, a third of that for a second after a stomp, what it took stays; the number falls to nothing, made of the army he has at that moment', () => {
  for (const n of SIZES) { const run = meet(n), G = run.gi; while (G.ph !== FROZEN) { steer(run, G.pl ? G.px : -(G.sd || 1) * 2000); if (needOf(G)) assert.ok(!inLine(G, run.cx) || G.h >= 0); step(run); } const p = pieceOf(G), h0 = G.h; assert.equal(p.k, 0); assert.equal(Math.sign(G.px), p.sd, 'the foot on the plate\'s side'); let t = 0, last = 1e9; while (G.n === 0) { const v = giantNum(run); assert.ok(v >= 1 && v <= last, `${n}: ${last} → ${v}`); last = v; steer(run, p.sd * 2200); step(run); t++; } assert.ok(Math.abs(t - (GI.hold * 3 - h0) / 3) <= 12, `${n}: ${t}`); assert.equal(G.ph, FIGHT); assert.equal(G.r, 2); assert.equal(pieceOf(G).sd, -p.sd); }
  const run = meet(50), G = run.gi; toRound(G, 2); G.h = 100; while (!needOf(G)) { steer(run, pieceOf(G).sd * 2000); step(run); } const a = G.h, c = giantNum(run); run.count = 1000; assert.ok(giantNum(run) > c); for (let i = 0; i < 9; i++) step(run); assert.equal(G.h, a + 9 + (run.arcT === 0 ? 0 : 0)); assert.equal(aimOf(run).id, STOMPER); assert.deepEqual([1, 2, 3, 4].map(r => { toRound(G, r); return [G.n, pieceOf(G).k, G.ph]; }), [[0, 0, FIGHT], [1, 1, FIGHT], [2, 2, FIGHT], [3, 3, FALLEN]]);
});
test('THE EYE: 5 s of time, 3 s of fire; not dead in time he gets up and leaves, and pays a tenth', () => {
  for (const n of [1, 30, 500]) { const run = meet(n), G = run.gi; toRound(G, 4); const L = fight(run, () => LANE_HALF - 400, null), U = of(L, 'stalk')[0]; if (reachAt(run) <= GI.wide) continue; assert.equal(U.t, GI.crash + GI.time); assert.equal(U.n, Math.max(1, Math.floor(n * GI.some / 100))); assert.equal(U.to - U.from, U.n); assert.equal(G.z, 0); }
  const run = meet(300), L = (toRound(run.gi, 4), fight(run, () => 0)); assert.ok(Math.abs(of(L, 'giantdown')[0].t - GI.crash - GI.eye) <= 3);
});
test('RAMPAGE takes one piece at once, one a press; it can be pressed in every phase, the run goes on the same', () => {
  for (const ph of [RISE, FIGHT, FROZEN, FALLEN, DEAD, LEAVE]) { const run = meet(120); let did = 0, n0 = -1; const L = fight(run, ph === LEAVE ? () => 0 : good, q => { if (did || q.gi.ph !== ph) return; q.rg = RG.need; q.am = 3; n0 = q.gi.n; assert.equal(canPress(q), true); assert.equal(press(q), true); did = 1; }); assert.equal(did, 1); assert.ok(!isOver(run)); if ([RISE, FIGHT, FROZEN].includes(ph)) assert.ok(of(L, 'piece').length === 4 && run.gi.u === run.rams, `${ph}: ${of(L, 'piece').length}`); }
  const run = meet(120); while (run.gi.ph !== FIGHT) step(run); run.rg = RG.need; run.am = 3; press(run); step(run); assert.equal(run.gi.n, 1); while (raging(run)) { steer(run, 0); step(run); } assert.equal(run.gi.n <= 2, true);
});
test('A REFRESH, A LOCKED PHONE, A RAMPAGE in every phase: played again from the log he stands exactly there; every number of his is in the hash; THE SERVER counts what the phone showed', () => {
  const met = new Set(); for (const seed of ['giant1', 'giant2', 'giant3', 'giant4']) {
    const run = createRun({ seed }), h = createHuman(seed === 'giant3' ? { who: 'x' } : BEN), thumb = createPress('crowd'), cuts = []; let was = -1; while (!isOver(run) && run.t < 40000) { steer(run, h(run)); if (thumb(run)) press(run); step(run); const G = run.gi; if (G && G.ph * 10 + G.r !== was) { was = G.ph * 10 + G.r; if (G.ph) cuts.push([run.t + 5, null, G.ph]); } for (const c of cuts) if (c[0] === run.t) c[1] = hashOf(run); }
    const opt = { seed, log: run.log, presses: run.presses }; for (const [t, hash, ph] of cuts) { if (!hash) continue; met.add(ph); const half = replay({ ...opt, log: run.log.filter(e => e[0] <= t), presses: run.presses.filter(p => p < t), until: t }); assert.equal(hashOf(half), hash, `${seed} at ${t}`); if (half.gi) for (const k of GFIELDS) { half.gi[k]++; assert.notEqual(hashOf(half), hash, k); half.gi[k]--; } }
    assert.ok(isOver(run)); const R = resultOf(run), l = packLog(run.log, run.presses), at = 1_800_000_000_000, v = judge({ go: at, sd: seed, rs: RULES, l, t: R.ticks, w: sealOf(l, R), at: at + lengthMs(R.ticks) + 900 }); assert.equal(v.ok, true, v.why); assert.equal(v.R.score, R.score);
  } for (const ph of [RISE, FIGHT, FROZEN, FALLEN, DEAD, OFF]) assert.ok(met.has(ph), `phase ${ph}`);
});
test('THE COURSE: once a run, out of the second flood at about 2:40; over 200 courses no pair, no danger, nothing on his beats; the third flood + both barriers stay; THE BOSS by 4:40', () => {
  const at = []; for (let s = 0; s < 200; s++) { const seed = `g${s}`, F = [], B = []; for (let i = 0; i < firstOf(BOSS_K); i++) { const R = rowAt(seed, i); if (R.flood) F.push([i, R.flood]); if (R.bar) B.push(i); } assert.deepEqual(F.map(f => [sectorOf(f[0]), f[1]]), [[1, 1], [GI.sector, 2], [6, 1]], seed); assert.deepEqual(B.map(sectorOf), [3, 5], seed); const i = F[1][0]; at.push(tickOf(i - 1));
    for (let j = i; j < i + FL.beats + GI.beats; j++) { const b = planAt(seed, j); assert.ok(!b.l && !b.r && !b.things.length && !b.av && !b.his && !b.stop && !b.stream && !b.bar, `${seed}, beat ${j}: ${b.plan}`); } }
  at.sort((a, b) => a - b); assert.ok(at[0] > 9000 && at[199] < 10300, `${at[0]} … ${at[199]}`); assert.ok(tickOf(firstOf(BOSS_K)) <= 16800, `${tickOf(firstOf(BOSS_K))}`);
});
test('NOTHING ELSE INSIDE over 200 runs from the ship before him on: no lit pair, no enemy, no ship while he stands; he is there once at most, ends no run, is gone before the next pair lights up', () => {
  let met = 0; for (let q = 0; q < 200; q++) { const run = createRun({ seed: `whole-${q}`, zone: GI.sector + 1, count: 60 + q * 3, gun: RIFLE }), hand = createHuman(q & 1 ? {} : BEN), thumb = createPress('crowd'); let n = 0;
    while (!isOver(run) && run.t < 3600) { steer(run, hand(run)); if (thumb(run)) press(run); const ev = []; step(run, ev); if (ev.some(e => e.k === 'giant')) { n++; met++; } const G = run.gi; if (!G || G.ph < RISE || G.ph === OFF) continue; const at = `whole-${q} at ${run.t}`; assert.ok(!isOver(run), at); assert.ok(!run.dk && !run.boss && !run.nb && !run.sg.some(g => g.y - run.y < 30000), at); const R = nextRow(run); assert.ok(!R || R.y - run.y > 48000 - 200 * 150 || G.ph > FALLEN, `${at}: a pair ${R && R.y - run.y} ahead`); if (R && giantOn(run)) assert.ok(R.y - run.y > 27000, `${at}: a lit pair ${R.y - run.y}`); if (giantOn(run)) for (const T of run.things) assert.ok(T.st >= 9 || T.k === STRAY || T.y < run.y || T.y - run.y > 20000, `${at}: ${T.k} ${T.y - run.y} ahead`); }
    assert.ok(n <= 1); } assert.ok(met >= 150, `${met}`);
});
test('THE TWO PLAYERS: the careful one takes every plate and is never hit; the human-like one is hit 1 to 3 times in seven and beats him about half the time', () => {
  const duel = (way, k) => { let w = 0, g = 0, z = 0; for (let r = 0; r < k; r++) { const run = meet(200, { side: r & 1 ? 1 : -1, plates: r >> 1 & 3 }), h = way ? createHuman({ who: `d${r}` }) : q => autopilot(q); fight(run, h); w += run.gi.w; g += run.gi.g; z += run.gi.z; } return [w / k, g / k, z / k]; };
  assert.deepEqual(duel(0, 16), [0, 3, 1]); const [w, g, z] = duel(1, 200); assert.ok(w >= 1 && w <= 3, `hit ${w}`); assert.ok(g >= 1.7 && g <= 2.6, `plates ${g}`); assert.ok(z >= 0.3 && z <= 0.65, `beaten ${z}`);
});
test('KILLS COUNT: one point for every pink robot shot, live in the score, in the hash', () => {
  const run = createRun({ seed: `${ONLY}flood`, count: 200 }); let mown = 0; while (run.t < 1500 && !isOver(run)) { steer(run, 0); const s = scoreOf(run), k = run.sk, ev = [], c = run.count, y = run.y; step(run, ev); const n = of(ev, 'mow').reduce((a, e) => a + e.n, 0); mown += n; assert.ok(run.sk - k >= n); } assert.ok(mown > 200 && run.sk >= mown); const s = scoreOf(run), h = hashOf(run); run.sk += 7; assert.equal(scoreOf(run), s + 7); assert.notEqual(hashOf(run), h);
});
test('THE BARRIER: at least 2.4 s with its numbers before his side is fixed, no pair on the beat before it, at both of them over 24 runs', () => {
  for (let s = 0; s < 100; s++) for (let i = 1; i < firstOf(BOSS_K); i++) if (rowAt(`b${s}`, i).bar) { const b = planAt(`b${s}`, i - 1); assert.ok(!b.l && !b.r && !b.things.length, `b${s} beat ${i - 1}: ${b.plan}`); }
  const read = []; for (let q = 0; q < 24; q++) { const run = createRun({ seed: `read-${q}` }), h = createHuman(BEN); let from = null, of1 = -1; while (!isOver(run) && run.t < 16000) { steer(run, h(run)); run.count = Math.max(run.count, 60); run.cr = 0; const ev = []; step(run, ev); const B = run.nb, R = nextRow(run); if (B && R && R.i === B.i && of1 !== B.i && !untold(run, R, R.l) && !untold(run, R, R.r)) { of1 = B.i; from = run.t; } if (ev.some(e => e.k === 'fixed')) { assert.ok(from !== null); read.push(run.t - from); from = null; } } }
  assert.ok(read.length > 36, `${read.length}`); assert.ok(Math.min(...read) >= 144, `${Math.min(...read)} ticks`);
});
test('HIS ARMY DOES NOT COLLAPSE: THE UFO\'s beam takes at most half of the army he had as it began; from 3:10 to 3:30 at most one pair is red on both sides; the first pair behind a flood is blue on one side at least', () => {
  let beams = 0; for (let q = 0; q < 30; q++) { const run = createRun({ seed: `beam-${q}` }); const at = new Map(); while (!isOver(run) && run.t < 15000) { steer(run, (run.things.find(T => T.k === UFO && (T.st === 2 || T.st === 3)) || { x: autopilot(run) }).x); run.cr = 0; const ev = [], n0 = run.count; step(run, ev); for (const e of ev) if (e.k === 'lift') { const M = at.get(e.id) || { from: n0, lost: 0 }; M.lost += e.from - e.to; at.set(e.id, M); assert.ok(M.lost <= Math.ceil(M.from * UF.most / 100) + 1, `beam-${q}: ${M.lost} of ${M.from}`); } } beams += at.size; } assert.ok(beams > 8, `${beams}`);
  const blue = g => g[0] === ADD || g[0] === MUL; let behind = 0; for (let s = 0; s < 120; s++) { const seed = `h${s}`; let reds = 0, flood = 0; for (let i = 4; i < firstOf(BOSS_K); i++) { const R = rowAt(seed, i); if (R.flood) { flood = 1; continue; } if (!R.l) continue; const two = [R.l, R.r], gun = two.some(g => g[0] === GUN); if (flood) { flood = 0; behind++; assert.ok(gun || two.some(blue), `${seed} beat ${i}`); } if (!gun && !two.some(blue) && tickOf(i) >= HOURS[0] && tickOf(i) <= HOURS[1]) reds++; } assert.ok(reds <= 1, `${seed}: ${reds}`); } assert.ok(behind >= 350, `${behind}`);
});
