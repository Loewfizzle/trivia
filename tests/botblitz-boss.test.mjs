// BOT BLITZ — THE BOSS (P3F; docs/botblitz.md "THE BOSS" + "OVERTIME"): his sector, his clock, what is hit, what a laser costs, the way out of every one, a win, a flight, OVERTIME. The two players against him: scripts/botblitz-hunt.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recordLine, titleOf, causeOf } from '../js/games/botblitz/endscreen.js';
import { createSound } from '../js/games/botblitz/sound.js';
import { CUES } from '../js/games/botblitz/cues.js';
import { MIX } from '../js/games/botblitz/mix.js';
import { createRun, press, canPress, step, steer, isOver, replay, hashOf, scoreOf, resultOf, isLit, nextRow, halfWidth, reachAt, leftAt, rightAt, HIM } from '../js/games/botblitz/engine.js';
import { fighting, still, isOpen, cwarnOf, croundOf, targetOf, hitWorth, newBoss, ENTER, CLAWS, CORE, DYING, LEAVING, GONE, LEFT, RIGHT, HEART } from '../js/games/botblitz/fight.js';
import { rowAt, planAt, threat, gapAt, gapShare, lineOf, firstOf, lenOf, placeOf, rankOf, handOf, miniOf, drawAhead, drawnTo, BOSS_K, FIGHT, MORE } from '../js/games/botblitz/course.js';
import { createHuman, createPress, BEN } from '../js/games/botblitz/bot.js';
import { BS, BS_POD, BOSS, BY, POD, SHIELD, ROCKETS, ARC, MEGA, GUN, ADD, SUB, MUL, DIV, RIFLE, LANE_HALF, LEAD, LIT, RG, DOCK, FP, RULES, AR, RK } from '../js/games/botblitz/tuning.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const A = firstOf(BOSS_K), SHIP = firstOf(BOSS_K + 1) - 2, of = (ev, k) => ev.filter(e => e.k === k);
/** a run that has just left the 8th ship */
function near({ seed = 'b1', count = 40, special = 0, cr = 0 } = {}) { const run = createRun({ seed, count, gun: RIFLE, special }); run.y = run.y0 = lineOf(A - 1) + 4920; run.next = A; run.rows = []; run.things = []; run.gate = 40; run.stops = 8; run.zone = 6; run.cr = cr; return run; }
const go = (run, n, at = null) => { const all = []; for (let i = 0; i < n && !isOver(run); i++) { const ev = []; if (at) at(run); step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t, bt: run.boss ? run.boss.t : -1 }))); } return all; };
/** … and the boss has come: his clock at 0 */
function met(o) { const run = near(o); while (!run.boss) step(run); return run; }


test('HIS SECTOR (P3F): the sector behind the 7th ship, all of it in the Black Hole: a SHIELD pod (5, near the middle), then only road; the 8th ship is no ride any more, the one behind him is; his pairs: two of three blue, every third red, no gun', () => {
  assert.equal(RULES, 20); assert.equal(lenOf(BOSS_K), FIGHT + 3); assert.equal(FIGHT, 29);
  for (let s = 0; s < 60; s++) {
    const seed = `q${s}`, a = rowAt(seed, A), T = a.things; assert.equal(rowAt(seed, A - 1).stop, 1, 'the 8th ship banks, no ride'); assert.equal(rowAt(seed, A - 1).zone, 6);
    assert.ok(!a.l && T.length === 1 && T[0].k === POD && T[0].v === SHIELD && T[0].n === BS_POD.n && Math.abs(T[0].x) <= 1500, 'the SHIELD, nothing else'); assert.equal(planAt(seed, A).plan, 'Q');
    for (let i = A + 1; i < SHIP; i++) { const r = rowAt(seed, i); assert.ok(!r.l && !r.things.length && !r.stop && !r.his && !r.av && !r.boss); } const T9 = rowAt(seed, SHIP); assert.equal(T9.stop, 2); assert.equal(T9.zone, 7);
    a.boss.pairs.forEach((p, j) => { const ops = p.map(g => g[0]); assert.ok(ops.every(o => (j % 3 === 2 ? o === SUB || o === DIV : o === ADD || o === MUL)), `${seed} ${j}: ${ops}`); assert.ok(!ops.includes(GUN)); }); assert.equal(a.boss.pairs.length, 12);
  }
  assert.deepEqual(rowAt('x', A), rowAt('x', A), 'the seed + the beat alone');
});

test('HE MAKES THE COURSE NO HARDER: the first beat behind him is what the first one behind the 8th ship was (threat, gaps, the sector\'s kind, MEGA BOT\'s weapon), and it grows from there', () => {
  const B = firstOf(BOSS_K + 1); const N = MORE.reduce((a, b) => a + b); assert.equal(placeOf(A - 1), A - 1 - N); for (let i = A; i < B; i++) assert.equal(placeOf(i), A - N); assert.equal(placeOf(B), A + 1 - N); assert.equal(placeOf(B + 25), A + 26 - N);
  assert.ok(threat(B) - threat(A) < 60 && threat(B) >= threat(A), `${threat(A)} ${threat(B)}`); assert.equal(gapAt(B), gapAt(A)); assert.equal(gapShare(B), 70); assert.equal(rankOf(BOSS_K + 1), BOSS_K); assert.equal(rankOf(6), 6);
  assert.deepEqual([5, 6, 8, 9, 10, 11].map(k => [handOf(k).h, handOf(k).half]), [[1, 1], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0]], 'no hand loses a half to him (P4K: he stands in the middle of the third)'); assert.deepEqual([2, 4, 6, 9].map(miniOf), [true, false, true, false]);
});

test('SECTOR 9 IS READY while he fights: a phone never draws it in one frame', () => {
  const seed = 'ready'; planAt(seed, A - 10); for (let i = A - 10; i < A + 4; i++) for (let q = 0; q < 50; q++) drawAhead(seed, i); assert.ok(drawnTo(seed) >= firstOf(BOSS_K + 2) - 14 && drawnTo(seed) >= firstOf(BOSS_K + 1) + 3, String(drawnTo(seed)));
});

test('HIS CLOCK: 2.5 s in which nothing shoots and nothing is hit; claw rounds of 6.4 s, one pair then two lasers; the core after five rounds at the latest; core rounds of 8.5, 8.2, then 7.9 s, as the MEGA LASER\'s warning gets shorter (P4B); after 59 s he is off', () => {
  const run = met({ count: 1 }); assert.equal(run.boss.ph, ENTER); assert.equal(run.met, 1); const s0 = run.shots; let shots = 0; const ev = go(run, BS.enter - 1, r => { r.sf = 999; shots = r.shots; }); assert.equal(shots, s0); assert.equal(of(ev, 'bhit').length, 0);
  const all = [...ev, ...go(run, 3700, r => { r.sf = 999; r.count = 1; r.boss.L = Math.max(r.boss.L, 50); r.boss.R = Math.max(r.boss.R, 50); r.boss.C = 800; })], warns = of(all, 'warn'), beams = of(all, 'beam'), at = L => L.map(e => e.bt);
  assert.deepEqual(at(of(all, 'fight')), [BS.enter]); const claws = warns.filter(e => !e.mega), megas = warns.filter(e => e.mega); assert.equal(claws.length, 10); assert.deepEqual(claws.map(e => e.n), [90, 72, 54, 54, 54, 54, 54, 54, 54, 54]);
  assert.deepEqual(at(claws), Array.from({ length: 10 }, (_, j) => BS.enter + BS.round * (j >> 1) + (j & 1 ? BS.second : BS.first))); const core = of(all, 'core'); assert.deepEqual(at(core), [BS.enter + BS.rounds * BS.round]); assert.equal(core[0].forced, 1, 'the claws that are left hang dead');
  assert.deepEqual(at(megas), [0, 510, 1002].map(t => core[0].bt + 1 + t)); assert.deepEqual(megas.map(e => e.n), [120, 102, 84]); assert.deepEqual([0, 1, 2, 3, 9].map(croundOf), [510, 492, 474, 474, 474]); assert.deepEqual(at(of(all, 'away')), [BS.away]); assert.equal(beams.length, 13);
  const gates = of(all, 'gate').filter(e => e.bt < BS.away).map(e => e.bt); assert.deepEqual(gates.map(t => (t < core[0].bt ? (t - BS.enter) % BS.round : t - core[0].bt)), [96, 96, 96, 96, 96, 506, 998], String(gates));
});

test('NEVER A LASER WHILE A PAIR IS LIT, never two at once, never one without its warning; a beam burns 0.3 s, the MEGA LASER 1 s', () => {
  for (const n of [1, 60, 500]) {
    const run = met({ seed: `c${n}`, count: n }), on = [[], []]; let was = 0;
    go(run, 3560, r => { r.sf = 999; if (r.boss.L < 9) r.boss.L = 9; r.boss.C = 800; const B = r.boss, row = nextRow(r); if (B.lz) assert.ok(!(row && isLit(r, row)), `${n}: a pair is lit at ${B.t}`); if (B.lz === 2) { assert.notEqual(was, 0, 'warned'); if (was === 1) on[B.lk - 1].push(0); on[B.lk - 1][on[B.lk - 1].length - 1]++; } was = B.lz; });
    assert.ok(on[0].length >= 2 && on[0].every(v => v === BS.beam + 1), String(on[0])); assert.ok(on[1].length >= 3 && on[1].every(v => v === BS.cbeam + 1), String(on[1]));
  }
});

test('ONLY THE LEADER\'S PLACE decides what is hit: the claw on his side, the other one when it is gone, exactly on the middle the left one; a lit pair first; the core only while it is open', () => {
  const run = met({ count: 300 }); go(run, BS.enter + 1, r => { r.sf = 999; }); run.rows = []; run.boss.nx = 0;
  const hit = x => { run.cx = run.x = x; run.boss.L = run.boss.R = 300; run.boss.pt = 20; run.boss.lz = 0; const ev = go(run, 6, r => { r.sf = 999; }); return new Set(of(ev, 'bhit').map(e => e.q)); };
  assert.deepEqual([...hit(900)], [RIGHT]); assert.deepEqual([...hit(-900)], [LEFT]); assert.deepEqual([...hit(0)], [LEFT]); assert.deepEqual([...hit(1)], [RIGHT]);
  run.boss.R = 0; run.cx = 900; assert.equal(targetOf(run), LEFT); run.boss.R = 300; run.boss.L = 0; run.cx = -900; assert.equal(targetOf(run), RIGHT);
  // (a lit pair takes all of it)
  const two = met({ count: 200 }); let lit = 0; go(two, BS.enter + 90, r => { r.sf = 999; r.x = r.cx = 900; const row = nextRow(r); if (still(r) || !row || !isLit(r, row)) return; const b = r.boss.L + r.boss.R; if (!lit++) r.was = b; assert.equal(b, r.was, 'nothing on him while a pair is lit'); }); assert.ok(lit > 60);
  const B = newBoss(A); B.ph = CORE; const r = { boss: B, cx: 0 }; for (const [rd, w] of [[0, 120], [1, 102], [2, 84], [5, 84]]) { B.rd = rd; for (let t = 1; t <= croundOf(rd); t++) { B.pt = t; const on = t > w + 60 && t <= w + 60 + 234; assert.equal(targetOf(r), on ? HEART : 0); assert.equal(isOpen(B), on); } }
});

test('A HIT counts 1, one more for each full hundred bots, 4 at most — the minigun, RAMPAGE, ROCKETS + LIGHTNING follow the same aim', () => {
  assert.deepEqual([1, 99, 100, 199, 200, 299, 300, 1999].map(hitWorth), [1, 1, 2, 2, 3, 3, 4, 4]);
  const shot = (o, more = {}) => { const run = met(o); go(run, BS.enter + 1, r => { r.sf = 999; }); run.rows = []; run.boss.nx = 0; run.boss.pt = 1; run.boss.L = run.boss.R = 9000; Object.assign(run, more); run.cx = run.x = 1000; const s = run.shots, ev = go(run, 100, r => { r.sf = 999; r.boss.lz = 0; }); return { R: 9000 - run.boss.R, L: 9000 - run.boss.L, shots: run.shots - s, ev }; };
  const a = shot({ count: 60 }), b = shot({ count: 250 }), m = shot({ count: 60 }, { mini: 400 }), g = shot({ count: 60 }, { rt: 300 }), k = shot({ count: 60 }, { sp: ROCKETS, spT: 500 }), z = shot({ count: 60 }, { sp: ARC, spT: 500 });
  assert.ok(a.L === 0 && a.R === a.shots && a.R > 10); assert.equal(b.R, b.shots * 3); assert.ok(m.R > a.R * 1.8 && g.R > a.R * 1.8); for (const q of [m, g, k, z]) assert.equal(q.L, 0);
  assert.ok(k.R >= a.R + 2 * 3 * RK.hp, `rockets ${k.R} against ${a.R}`); assert.ok(z.R >= a.R + 4 * AR.hits.reduce((p, q) => p + q), `lightning ${z.R}`); assert.ok(of(k.ev, 'volley').some(e => e.ids[0] === HIM) && of(z.ev, 'zap').some(e => e.ids[0] === HIM));
});

/** a laser of his, called now, over an army of `n` whose leader stands at `x` */
function called(kind, n, x, o = {}) {
  const run = met({ count: n, seed: o.seed || 'w1', cr: 0, special: 0 }); run.cr = o.cr || 0; run.sp = o.sp || 0; run.spT = o.sp ? 400 : 0; run.rows = []; const B = run.boss; B.nx = 0; B.t = 1000; run.cx = run.x = x; run.sf = 0; B.ln = 9;
  if (kind === 1) { B.ph = CLAWS; B.pt = BS.first - 1; } else { B.ph = CORE; B.pt = 0; B.rd = o.rd || 0; } return run;
}

test('THE WAY OUT: from anywhere on the road the leader dodges every laser, with 1, 50, 200 and 500 bots, a thumb that starts 0.2 s late and goes no faster than BEN\'s', () => {
  let tried = 0; const gaps = new Set();
  for (const n of [1, 50, 200, 500]) for (const kind of [1, 2]) for (let j = 0; j <= 40; j++) for (const rd of kind === 1 ? [0] : [0, 1, 2, 3]) {
    const R = reachAt({ count: n, mk: 0 }), x0 = Math.round(-R + 2 * R * j / 40), run = called(kind, n, x0, { rd, seed: `w${j % 4}` }); let t = 0;
    const ev = go(run, (kind === 1 ? BS.warn[2] + BS.beam : cwarnOf(rd) + BS.cbeam) + 4, r => { t++; const B = r.boss; if (t < 13 || !B.lz) return; const to = kind === 1 ? (B.lx > 0 ? -1000 : 1000) : B.lx, d = to - r.x; steer(r, r.x + Math.max(-150, Math.min(150, d))); });
    assert.equal(of(ev, 'warn').length, 1); assert.equal(of(ev, 'crack').length, 0, `${n} bots, laser ${kind}, from ${x0}: ${JSON.stringify(of(ev, 'warn'))}`); if (kind === 2) { const g = of(ev, 'warn')[0].x; gaps.add(g); assert.ok(Math.abs(g - x0) > BS.off, 'never where he already stands'); assert.ok(BS.gaps.includes(g)); } else assert.equal(of(ev, 'warn')[0].x, x0 > 0 ? 2250 : -2250, 'the half he is on'); tried++;
  }
  assert.equal(tried, 4 * 41 * 5); assert.equal(gaps.size, 3);
});

test('WHAT IT COSTS: 40 % of the drones that stand IN the beam, once; in it himself = a direct hit; a second one while cracked ends the run; a SHIELD stops it all; alone he can still be hit', () => {
  for (const n of [50, 200, 500]) {
    const run = called(1, n, 1000), ev = go(run, 90), lost = of(ev, 'scorch').reduce((a, e) => a + e.from - e.to, 0), wide = leftAt(run, 1000) + rightAt({ ...run, count: n }, 1000), w0 = leftAt({ count: n, mk: 0 }, 1000) + rightAt({ count: n, mk: 0 }, 1000), o = Math.min(1000 + rightAt({ count: n, mk: 0 }, 1000), 3750) - Math.max(1000 - leftAt({ count: n, mk: 0 }, 1000), 750);
    assert.ok(Math.abs(lost - n * o / w0 * 0.4) <= 2 + n * 0.03, `${n}: ${lost} of ${n * o / w0 * 0.4} (${wide})`); assert.equal(of(ev, 'crack').length, 1); assert.equal(of(ev, 'crack')[0].by, BY + BOSS); assert.ok(lost < n * 0.41);
  }
  const dead = called(1, 80, 1000, { cr: 1 }), e2 = go(dead, 90); assert.ok(isOver(dead)); assert.equal(dead.by, BY + BOSS); assert.equal(resultOf(dead).boss, 1); assert.ok(of(e2, 'out')[0].left > 40, 'the drones still stand');
  for (const kind of [1, 2]) { const held = called(kind, 80, 1000, { sp: SHIELD, cr: 1 }), e3 = go(held, kind === 1 ? 90 : 190); assert.equal(held.count, 80); assert.equal(of(e3, 'crack').length + of(e3, 'out').length, 0); assert.equal(of(e3, 'ward').length, 1); }
  const one = called(1, 1, 1000), e4 = go(one, 90); assert.equal(of(e4, 'crack').length, 1); assert.equal(one.count, 1); const gap = called(2, 500, 0), e5 = go(gap, 190, r => { if (r.boss.lz) steer(r, r.boss.lx); }); assert.equal(of(e5, 'crack').length, 0); const l5 = 500 - gap.count; assert.ok(l5 > 60 && l5 < 200, `the gap is 3 wide, 500 bots are not: ${l5}`);
});

test('THE SHIELD before him: shot open + taken in time by one bot or fifty, it mends the leader; nothing of a special, the MINIGUN or RAMPAGE runs out while he arrives, and no RAMPAGE can be pressed (P4F); a MEGA BOT who comes too late is the army again', () => {
  for (const n of [1, 50]) { const run = near({ count: n, cr: 1, seed: 'q3' }), ev = go(run, 140, r => { const T = r.things.find(q => q.k === POD); if (T) steer(r, T.x); }); assert.equal(of(ev, 'repair').length, 1, `${n}`); assert.equal(run.cr, 0); assert.equal(run.sp, SHIELD); const t = run.spT; go(run, 20); assert.ok(run.boss && run.boss.ph === ENTER); assert.equal(run.spT, t); }
  const r1 = met(); r1.mini = 300; r1.rg = RG.need; while (r1.boss.ph === ENTER) { assert.equal(canPress(r1), false, 'he arrives'); assert.equal(r1.mini, 300); r1.sf = 999; step(r1); } assert.equal(r1.boss.ph, CLAWS); assert.ok(canPress(r1), 'from his first claw round on');
  const early = near(); early.rg = RG.need; let n0 = 0; while (!early.boss && n0++ < 999) { early.sf = 999; if (canPress(early) && early.y > lineOf(A) - 6000) press(early); step(early); } assert.equal(early.rams, 1); const rt = early.rt; assert.ok(rt > 0); while (early.boss.ph === ENTER) { assert.equal(early.rt, rt, 'its clock waits for him'); early.sf = 999; step(early); } go(early, 5, r => { r.sf = 999; }); assert.ok(early.rt < rt);
  const him = near({ special: MEGA }); him.mk = 1000; const e = go(him, 200); assert.equal(of(e, 'boss').length, 1); assert.equal(him.sp, 0); assert.equal(him.mk, 0);
});

/** he dies at tick `t` of his clock */
function won(t, o = {}) { const run = met({ count: 120, ...o }); go(run, t - 1, r => { r.sf = 999; r.count = 120; r.boss.C = 800; if (r.boss.L < 9) r.boss.L = 9; }); const B = run.boss; clear(run); B.ph = CORE; B.pt = 200; B.C = 1; B.lz = 0; run.fa = 3600; let n = 0; const ev = []; while (B.ph === CORE && n++ < 20) ev.push(...go(run, 1)); return { run, ev }; }
const clear = run => { run.rows = run.rows.filter(r => !r.bs); run.boss.nx = 0; };

test('A WIN, early, late and in the last second: 10,000 points, 2.7 s, then the ride at once; behind the warp the rest of his road is skipped, it pays nothing, and the next beat is the very first of sector 9, the same as for who let him go', () => {
  const S9 = firstOf(BOSS_K + 1), natural = (() => { const run = met({ count: 120 }); const ev = go(run, 4300, r => { r.sf = 999; if (r.boss.ph < DYING) { r.boss.C = 800; if (r.boss.L < 9) r.boss.L = 9; } if (r.dk && r.dl === DOCK.ride && r.dk === DOCK.ride) r.at9 = r.y; }); return { run, ev }; })();
  assert.equal(of(natural.ev, 'away').length, 1); assert.equal(natural.run.ot, 0); assert.equal(natural.run.met, 1); assert.equal(natural.run.prize, 0); assert.equal(natural.run.zone, 7); assert.equal(of(natural.ev, 'dock').length, 1); assert.equal(of(natural.ev, 'dock')[0].ride, 1); assert.equal(natural.run.boss.ph, GONE);
  for (const t of [700, 1800, 3000, 3300, BS.away - 1]) {
    const { run, ev } = won(t), end = of(ev, 'bossdown')[0]; assert.ok(end, `${t}`); assert.equal(end.to - end.from, 10000); assert.equal(run.met, 2); assert.equal(run.ot, 1); assert.equal(run.boss.ph, DYING); assert.equal(run.rows.filter(r => r.bs).length, 0);
    const t0 = run.t, y0 = run.y; let was = scoreOf(run), last = run.y, jump = 0; const all = go(run, BS.die + DOCK.ride + 4, r => { const s = scoreOf(r), d = r.y - last; if (!r.banked && d > 200) { jump = d; } assert.ok(s - was <= 4 || (r.dk === DOCK.bank), `${t}: the skipped road pays nothing (${s - was} at ${r.dk})`); was = s; last = r.y; if (r.dk === DOCK.ride) r.at9 = r.y; });
    assert.equal(of(all, 'dock')[0].t - t0, BS.die, 'the ride at once'); assert.equal(of(all, 'dock').length, 1); assert.equal(of(all, 'skip').length, 1); assert.ok(of(all, 'skip')[0].n >= 1, `${t}: ${of(all, 'skip')[0].n}`); assert.equal(of(all, 'crack').length + of(all, 'scorch').length, 0);
    assert.equal(run.zone, 7); assert.ok(Math.abs(run.at9 - natural.run.at9) < 200, `${t}: ${run.at9} against ${natural.run.at9}`); const row = run.rows.find(r => r.l); assert.equal(row.i, S9); assert.equal(row.y, lineOf(S9)); assert.equal(run.rows.filter(r => r.stop).length, 0); assert.ok(run.y > y0 && run.lost === 0);
  }
});

test('HE GETS AWAY: no points, no OVERTIME; his pairs are gone, the army shoots on, the ship comes, the course goes on with the first beat of sector 9', () => {
  const run = met({ count: 90 }), ev = go(run, 4400, r => { r.sf = 999; if (r.boss.ph < DYING) { r.boss.C = 800; r.boss.L = 200; } }); assert.equal(of(ev, 'bossdown').length, 0); assert.equal(of(ev, 'skip').length, 0); const off = of(ev, 'away')[0], dock = of(ev, 'dock')[0], bank = of(ev, 'bank')[0]; assert.ok(dock.t > off.t + 100, 'he is gone before she comes'); assert.equal(bank.x, 10); assert.equal(of(ev, 'gate').filter(e => e.t > off.t).map(e => e.i)[0], firstOf(BOSS_K + 1)); assert.equal(run.ot, 0);
});

test('OVERTIME: a unit pays 20, a ship 20 a bot — 20 with a RAMPAGE too, never 40; the result says 0 not met · 1 met · 2 beaten, and how long it lasted', () => {
  assert.equal(resultOf(near()).boss, 0); assert.equal(resultOf(met()).boss, 1);
  for (const x2 of [0, 1]) { const { run } = won(1500); run.x2 = x2; const ev = go(run, BS.die + DOCK.ride + 2), bank = of(ev, 'bank')[0]; assert.equal(bank.x, 20); assert.equal(bank.to - bank.from <= bank.n * 20 + 4 && bank.to - bank.from >= bank.n * 20, true); const s = scoreOf(run), y = run.y; run.sf = 999; go(run, 60, r => { r.sf = 999; }); assert.ok(Math.abs(scoreOf(run) - s - (run.y - y) * 20 / FP) <= 2); assert.equal(resultOf(run).boss, 2); assert.equal(resultOf(run).overtime, run.t - run.ott); }
});

test('THE REPLAY holds the fight: whole runs of BEN\'s, a win and a flight among them, played again from the seed + the log give the same hash; no thing is ever dropped', () => {
  let win = 0, off = 0; for (let r = 0; r < 80 && !(win && off); r++) { const run = createRun({ seed: `hunt-${r}` }), h = createHuman(BEN), thumb = createPress('boss'); while (!isOver(run) && !(run.boss && run.boss.ph === GONE && !run.dk)) { steer(run, h(run)); if (thumb(run)) press(run); step(run); } if (!run.met || !run.presses.length || isOver(run) || (run.met === 2 ? win : off)) continue; if (run.met === 2) win++; else off++; const again = replay({ seed: run.seed, log: run.log, presses: run.presses, until: run.t }); assert.notEqual(hashOf(replay({ seed: run.seed, log: run.log, until: run.t })), hashOf(run), 'without the presses it is another run'); assert.equal(hashOf(again), hashOf(run)); assert.equal(scoreOf(again), scoreOf(run)); assert.equal(run.lost, 0); const other = replay({ seed: run.seed, log: run.log, presses: run.presses, until: run.t }); other.boss.C++; assert.notEqual(hashOf(other), hashOf(run), 'he is in the hash'); }
  assert.deepEqual([win, off], [1, 1]);
});

test('THE END CARD (P3F): the record line is the first one that fits; his fight stands before how he died; every line of it exists in the lab', () => {
  const line = o => recordLine({ score: 9000, best: 40000, ...o });
  assert.equal(line({ isNew: true, was: 0 }), 'NEW RECORD'); assert.equal(line({ isNew: true, was: 8000, boss: 2, overtime: 60 }), 'NEW RECORD · WAS 8,000', 'a record comes first');
  assert.equal(line({ boss: 1, fight: { claws: 2, core: 100 } }), 'BOTH CLAWS LEFT'); assert.equal(line({ boss: 1, fight: { claws: 1, core: 100 } }), 'ONE CLAW LEFT'); assert.equal(line({ boss: 1, fight: { claws: 0, core: 38 } }), 'CORE 38% LEFT'); assert.equal(line({ boss: 1, fight: { away: true } }), 'HE GOT AWAY');
  assert.equal(line({ boss: 2, overtime: 2820 }), 'OVERTIME 0:47'); assert.equal(line({ best: 10240 }), '1,240 SHORT OF YOUR BEST'); assert.equal(line({ best: 12000 }), '3,000 SHORT OF YOUR BEST', 'a quarter is still near'); assert.equal(line({ best: 12001 }), 'YOUR BEST 12,001');
  assert.equal(line({ best: 0, counts: false }), 'A LAB RUN · NOT KEPT'); assert.equal(titleOf(1, 0), causeOf(1)); assert.equal(titleOf(1, 1), 'REACHED THE BOSS'); assert.equal(titleOf(1, 2), 'BOSS DESTROYED');
  const s = read('js/games/botblitz/stage.js'); assert.match(s, /B\.ph < LEAVING \? \{ away: false/); assert.equal((s.match(/endCard\(/g) || []).length, 1, 'built once, before the first run'); assert.match(s, /await card\.warm\(\)[\s\S]{0,1100}classList\.add\('is-ready'\)/, 'its glows are drawn once while the game loads (else 0.2 s as it appears)'); assert.doesNotMatch(read('js/games/botblitz/endscreen.js'), /YOUR TABLE|bb-tb/);
});

test('THE BOSS, the picture + the sounds (P3F): never purple or pink; the bolts bend to what the rules hit; a warning is called before every beam; a second of silence as he comes, half a one before he bursts; his hits at most 4 a second', () => {
  const v = read('js/games/botblitz/view.js'), b = read('js/games/botblitz/bossview.js'); assert.match(v, /targetOf\(run\) && !\(row && isLit\(run, row\)\)/, 'a lit pair takes all fire first, in the picture too'); assert.match(v, /doorAt\(x, far\)/); assert.match(v, /run\.boss\.ph < DYING \? \(run\.boss\.ph \? 23\.6/, 'the road stands empty while he arrives: no pair in sight'); assert.doesNotMatch(b.replace(/\/\/.*$/gm, ''), /purple|pink|magenta|[^\w]AWAY/i);
  for (const [, r, g, bl] of b.matchAll(/vec3\((\d\.\d+), (\d\.\d+), (\d\.\d+)\)/g)) assert.ok(!(Number(bl) > Number(g) + 0.12 && Number(r) > Number(g) + 0.12), `vec3(${r}, ${g}, ${bl}) is no purple`);
  const said = [], out = { play: (n, o = {}) => { said.push({ n, ...o }); return true; }, loop: () => false, hold() {}, quiet() { said.push({ n: 'quiet' }); }, live: () => true, now: () => 100 }, S = createSound(out, () => 0);
  S.cue(CUES.BOSS); assert.equal(said[0].n, 'quiet'); assert.ok(said.slice(1).every(c => c.at >= 1), 'one second of nothing'); assert.deepEqual(said.slice(1).map(c => c.n), ['boss-enter', 'say-boss']);
  for (const n of [90, 72, 54, 120]) { said.length = 0; S.cue(CUES.WARN, { n }); const c = said[0], end = c.at + 1.479 / c.rate; assert.equal(c.n, 'boss-charge'); assert.ok(end > n / 60 - 0.01 && end < n / 60 + 0.25, `${n}: its charge ends as it fires (${end.toFixed(2)} s)`); }
  said.length = 0; S.cue(CUES.FELL); const L = said.map(c => c.at || 0); assert.equal(said.at(-1).n, 'boss-boom'); assert.ok(L.at(-1) >= 1.5 && Math.max(...L.slice(0, -1)) <= 0.8); assert.equal(MIX['boss-hit'][2], 250);
});
