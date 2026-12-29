// BOT BLITZ P4I — THE AMBUSH (docs/botblitz.md "THE AMBUSH"): the mothership brings the first RAMPAGE of a run, and seconds later a wall from rail to rail makes him need it. Pressed at once, in time, too late, never; with a refresh
// in between; with an avalanche behind the ship; a first fill after the 7th ship; never a second one; a RAMPAGE kept until THE BOSS. Whole runs of the real rules, stepped for real.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, press, isOver, isFull, canPress, replay, hashOf, resultOf, raging, longOf } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { ambushOf, wallAt, veiled, burning } from '../js/games/botblitz/ambush.js';
import { planAt, firstOf, sectorOf, STRESS_SEED } from '../js/games/botblitz/course.js';
import { autopilot, createHuman, BEN } from '../js/games/botblitz/bot.js';
import { packLog, sealOf } from '../js/games/botblitz/runlog.js';
import { judge, lengthMs } from '../api/_lib/botblitz.js';

const { AM, RG, DOCK, TICK_HZ, FP } = K;
/** a run of the careful bot up to where `stop` says; `when(run)` = his thumb on the button. The army can be set as the ship hovers (`count`): then it is a scene, no replay of a log */
function ride(seed, { when = () => false, stop = () => false, count = 0, max = 20000, each = () => {}, hand = autopilot } = {}) {
  const run = createRun({ seed }), ev = []; while (!isOver(run) && run.t < max && !stop(run)) { steer(run, hand(run)); if (count && run.am === 1 && run.dk === 1) run.count = count; const L = []; if (when(run)) press(run, L); step(run, L); for (const e of L) ev.push({ ...e, t: run.t }); each(run, L); } return { run, ev };
}
const of = (ev, k) => ev.filter(e => e.k === k), done = run => run.am === 3, SEEDS = Array.from({ length: 14 }, (_, i) => `am-${i}`);
/** the first seeds whose ambush comes with the ship right after the fill */
const GOOD = SEEDS.filter(s => { const { run } = ride(s, { stop: r => r.am > 1 || r.t > 9000 }); return run.am === 2; });

test('THE SHIP BRINGS THE FIRST GUN: full, nothing can be pressed; as she lets him go it can; the gun lands, the wall stands on the horizon, rail to rail, + meets him 3 to 4 s later; nothing else is on the road until then', () => {
  assert.ok(GOOD.length >= 8, `${GOOD.length}`);
  for (const s of GOOD) {
    let held = 0, t0 = 0, others = 0; const { run, ev } = ride(s, { stop: r => done(r), each: (r, L) => { if (r.am === 1) { held++; assert.equal(isFull(r), true); assert.equal(canPress(r), false, 'the ship brings it'); } if (r.am === 2 && !r.dk) { if (!t0) { t0 = r.t; assert.ok(canPress(r), 'from now on'); } const W = r.wl; if (W.k === 1) for (const T of [...r.things, ...r.rows.filter(q => q.l)]) if (T.y > r.y && T.y < W.y) others++; } } });
    const [a] = of(ev, 'ambush'), [z] = of(ev, 'smite'), dock = of(ev, 'undock').filter(e => e.t <= a.t).at(-1); assert.ok(held > 0); assert.equal(others, 0, `${s}: nothing else in front of it`); assert.ok(Math.abs(a.t - dock.t - AM.land) <= 1, 'as the gun lands'); const secs = (z.t - a.t) / TICK_HZ; assert.ok(secs >= 3 && secs <= 4, `${secs} s`); assert.equal(a.n, ambushOf(z.from)); assert.equal(run.rams, 0);
  }
});

test('NOTHING STANDS IN FRONT OF IT, whichever ship brings it (P4J: the 2nd or the 3rd, hardly ever a later one): forty runs of the two test players — no pink, no pod, no rock, no pair, no avalanche between him and the wall, from the horizon on', () => {
  let n = 0; const ships = new Set(); for (let q = 0; q < 40; q++) { const { run } = ride(`hunt-${q}`, { hand: createHuman(q & 1 ? BEN : {}), stop: done, each: r => { const W = r.wl; if (!W || W.k !== 1) return; const at = `hunt-${q} at ${r.t}`; ships.add(r.sh);
    assert.ok(r.things.every(T => T.y <= r.y || T.st >= 9 || T.y - T.d >= W.y), at); assert.ok(r.sg.every(g => g.y <= r.y || g.y >= W.y), `${at}: pink`); assert.ok(r.rows.every(R => !R.l || R.y <= r.y || R.y >= W.y), `${at}: a pair`); assert.ok(!(r.ac && r.y < r.ae), `${at}: an avalanche`); assert.ok(!(r.hd && (r.hd.ph === 1 || r.hd.ph === 2)), `${at}: THE HORDE`); } }); if (run.wl) n++; }
  assert.ok(n >= 24 && ships.size >= 2, `${n} ambushes, ships ${[...ships]}`);
});

test('ITS NUMBER comes from the army he really has: 150 at 50 bots, 420 at 200, 1,055 at 800, never under 150', () => { assert.deepEqual([1, 50, 200, 800].map(ambushOf), [150, 150, 420, 1055]); for (let n = 1; n < 2000; n += 7) assert.ok(ambushOf(n + 7) >= ambushOf(n)); });

test('PRESSED at once or in time he melts it + it frees a few bots; the five seconds start when it is in reach, until then his guns fire as they do; PRESSED LATE it still falls before it touches him (P4I-2), he loses nobody; its last row bursts 1 to 2 units in front of his army; NEVER: he keeps 40 to 50 % at any size, his armour, the run — and the RAMPAGE', () => {
  const s = GOOD[0]; for (const count of [2, 50, 200, 800, 1999]) {
    let ran = 0; const now = ride(s, { count, when: r => r.am === 2, stop: done, each: r => { if (r.rams && r.wl && r.wl.k < 2 && wallAt(r) === null) { ran++; assert.equal(r.rt, RG.ticks, 'its time waits'); assert.equal(raging(r), false); } } }), [m] = of(now.ev, 'melted'); assert.ok(m, `${count}: melted`); assert.ok(ran > 30); { const gap = m.f - longOf({ ...now.run, count: m.from }); assert.ok(gap >= 1000 && gap <= 2000, `${count}: the last row ${gap} in front of his army`); } assert.ok(m.n >= 2 && m.n <= Math.max(2, 0.06 * m.to), `${count}: ${m.n} freed`); assert.equal(of(now.ev, 'smite').length, 0);
    const time = ride(s, { count, when: r => r.wl && r.wl.k === 1 && r.wl.y - r.y < 16000, stop: done }); assert.equal(of(time.ev, 'melted').length, 1, `${count}: in time`);
    const late = ride(s, { count, when: r => r.wl && r.wl.k === 1 && r.wl.y - r.y < 1800, stop: done }), [l] = of(late.ev, 'melted'), never = ride(s, { count, stop: done }), [n] = of(never.ev, 'smite');
    if (count > 2) { const kept = n.to / n.from; assert.ok(kept >= 0.4 && kept <= 0.51, `${count}: keeps ${kept}`); } assert.ok(l && l.to >= l.from, `${count}: pressed late it falls`); assert.equal(of(late.ev, 'smite').length, 0); assert.ok(never.run.count >= 1); assert.equal(never.run.cracks, 0); assert.equal(never.run.st, K.ST_RUN ?? never.run.st); assert.ok(isFull(never.run), 'he keeps it'); assert.equal(isFull(late.run), false);
  }
});

test('IT NEVER COMES TWICE, whatever he does; every later RAMPAGE is there the moment it is full, and nothing ever forces one', () => {
  for (const when of [() => false, r => r.am === 2, r => canPress(r)]) for (const s of GOOD.slice(0, 5)) { let full = 0; const { ev, run } = ride(s, { when, max: 13000, each: (r, L) => { if (r.am === 3 && L.some(e => e.k === 'gate' && e.full)) { full++; assert.equal(isFull(r), true); assert.notEqual(r.am, 1); } } }); assert.equal(of(ev, 'ambush').length, 1, s); assert.ok(of(ev, 'smite').length + of(ev, 'melted').length <= 1); assert.equal(run.am, 3); }
});

test('AN AVALANCHE (or a hunt, a gun, THE FLOOD) right behind that ship: the next one does it; the pairs that give way count as no pick', () => {
  // (the careful bot is full at 0:50 every time: here the gun is kept from him until the ship before that sector)
  // (P4J: behind the 2nd + the 3rd ship the course keeps the road free, so the later ones are looked at)
  let blocked = 0, free = 0; for (let q = 0; q < 120; q++) for (const k of [4, 5, 6]) {
    const s = `am-${q}`, at = [0, 1, 2, 3, 4].find(j => planAt(s, firstOf(k) + j).av); if (at === undefined || blocked > 9) continue; const run = createRun({ seed: s }); let mine = 0, went = 0;
    while (!isOver(run) && run.t < 16000 && run.am < 3) { steer(run, autopilot(run)); if (run.am < 2) { run.rg = run.sh >= k - 1 && !run.dk ? RG.need : Math.min(run.rg, 5); run.am = run.rg === RG.need ? 1 : 0; if (run.dk) { run.am = 1; run.rg = RG.need; if (run.sh < k) run.am = run.rg = 0; } } step(run); if (run.wl && !mine) mine = run.sh; if (run.wl && run.wl.k === 1) { assert.ok(!(run.ac && run.y < run.ae), `${s}: never while an avalanche is on the road`); assert.equal(canPress(run), true, `${s}: he can press until it is gone`); } if (run.sh > k) went = 1; if (went && !run.wl && run.sh > k + 2) break; }
    if (at < 2) assert.notEqual(mine, k, `${s}, sector ${k}: the avalanche is too near`); if (mine === k) free++; else if (mine) blocked++;
  } assert.ok(blocked >= 6, `${blocked} went on to a later ship, ${free} had room before the call`);
  for (const s of GOOD.slice(0, 4)) { let g = null; const { run } = ride(s, { stop: r => { if (r.am === 2 && !r.dk && g === null) g = [r.rg, r.gate]; return done(r); } }); assert.deepEqual([run.rg, run.gate], g, 'no pair on the way'); }
});

test('A FIRST FILL AFTER THE 7TH SHIP: the gun is there at once, without an ambush', () => {
  const run = createRun({ seed: STRESS_SEED, count: 60 }); run.next = 1e6; run.sh = AM.ships; run.rg = RG.need - 1; run.rows = [{ i: 60, y: 900, l: { op: K.ADD, n: 9, gun: null }, r: { op: K.ADD, n: 5, gun: null } }]; steer(run, -900); run.cx = -900; for (let t = 0; t < 12; t++) step(run); assert.deepEqual([run.am, isFull(run), canPress(run)], [3, true, true]);
  const early = createRun({ seed: STRESS_SEED, count: 60 }); early.next = 1e6; early.sh = AM.ships - 1; early.rg = RG.need - 1; early.rows = [{ i: 60, y: 900, l: { op: K.ADD, n: 9, gun: null }, r: { op: K.ADD, n: 5, gun: null } }]; steer(early, -900); early.cx = -900; for (let t = 0; t < 12; t++) step(early); assert.deepEqual([early.am, canPress(early)], [1, false]);
});

test('A REFRESH, A LOCKED PHONE at any moment of it (held, the ship, the gun landing, the wall far + near, melting, after it): played again from the log he stands exactly there, and the run ends the same; THE SERVER counts what the phone showed', () => {
  for (const [i, s] of GOOD.slice(0, 3).entries()) {
    const when = [r => r.am === 2 && r.wl.t === 20, () => false, r => r.wl && r.wl.k === 1 && r.wl.y - r.y < 12000][i], cuts = new Map(), full = ride(s, { when, max: 60000, each: r => { const W = r.wl, k = r.am === 1 ? 'held' : r.am === 2 && r.dk ? 'ship' : W && !W.k ? 'lands' : W && W.k === 1 ? (W.y - r.y > 20000 ? 'far' : 'near') : r.am === 3 ? 'after' : ''; if (k && !cuts.has(k)) cuts.set(k, [r.t, hashOf(r)]); } }).run;
    assert.ok(cuts.size >= 5, [...cuts.keys()].join()); const opt = { seed: s, log: full.log, presses: full.presses };
    for (const [k, [t, h]] of cuts) { const back = replay({ ...opt, log: full.log.filter(e => e[0] <= t), presses: full.presses.filter(p => p < t), until: t }); assert.equal(hashOf(back), h, `${s}: ${k}`); if (k !== 'near') continue; let a = full.log.findIndex(e => e[0] >= back.t); while (back.t < full.t) { while (full.log[a] && full.log[a][0] < back.t) a++; if (full.log[a] && full.log[a][0] === back.t) steer(back, full.log[a][1]); if (full.presses.includes(back.t)) press(back); step(back); } assert.equal(hashOf(back), hashOf(full), 'and ends the same'); }
    if (!isOver(full)) continue; const R = resultOf(full), l = packLog(full.log, full.presses), at = 1_800_000_000_000, v = judge({ go: at, sd: s, rs: K.RULES, l, t: R.ticks, w: sealOf(l, R), at: at + lengthMs(R.ticks) + 900 }); assert.equal(v.ok, true, v.why); assert.equal(v.R.score, R.score);
  }
});

test('A RAMPAGE KEPT from the ambush on is still there as THE BOSS comes: nothing takes it, nothing forces it', () => {
  let kept = 0; for (const s of GOOD) { const { run } = ride(s, { stop: r => !!r.boss, max: 30000, each: r => { if (r.am > 1) assert.ok(isFull(r), `${s} at ${r.t}`); } }); if (run.boss) { kept++; assert.equal(run.rams, 0); assert.ok(isFull(run)); } } assert.ok(kept >= 2, `${kept} came to THE BOSS`);
});

test('THE FINISH (P4I-2): pressed at once it burns row by row, the front first, all the way to him, never faster than it comes; each tick some fall; the slow motion knows how long it still has', () => {
  for (const count of [20, 200, 800]) { const L = []; ride(GOOD[0], { count, when: r => r.am === 2, stop: done, each: r => { const W = r.wl; if (W && W.k === 1 && W.hot) L.push([W.n, W.y - r.y, burning(r, 120)]); } });
    assert.ok(L.length > 60, `${count}: ${L.length} ticks`); for (let i = 1; i < L.length; i++) { assert.ok(L[i][0] <= L[i - 1][0]); assert.ok(L[i][2] < L[i - 1][2]); } const half = L[L.length >> 1]; assert.ok(Math.abs(half[0] / L[0][0] - 0.5) < 0.06, `${count}: half of it at half the way`); assert.ok(L.at(-1)[0] <= 0.05 * L[0][0] + 1 && L.at(-1)[2] < 3); }
});

test('THE PAIR BEHIND IT (P4I-2), over 100 runs: two blue gates, each worth 40 to 60 % of the army he has as the wall is gone; unseen until then; it counts as no pick + nothing dangerous stands before it', () => {
  let n = 0, walked = 0; for (let q = 0; q < 100; q++) { let P = -1, rg = -1, saw = 0; const { run, ev } = ride(`btw-${q}`, { hand: createHuman(BEN), when: q & 1 ? r => r.am === 2 : () => false, max: 14000, stop: r => r.am === 3 && P >= 0 && !r.rows.some(R => R.i === P && R.l), each: (r, L) => {
      const W = r.wl; if (W && W.k < 2 && W.p >= 0) assert.equal(veiled(r), W.p); if (saw || !W || W.k < 2 || !W.g) return; saw = 1; assert.notEqual(veiled(r), W.p); const R = r.rows.find(o => o.i === W.p); assert.ok(R, `btw-${q}: a pair`); P = R.i;   // (99 of 100: at the moment the wall is gone; else as it comes over the horizon)
      rg = r.rg; n++;
      for (const g of [R.l, R.r]) { assert.equal(g.op, K.ADD); if (r.count > 12) assert.ok(g.n >= 0.4 * r.count && g.n <= 0.6 * r.count, `btw-${q}: +${g.n} for ${r.count}`); } assert.notEqual(R.l.n, R.r.n, 'never the same'); for (const T of r.things) if (T.st < 9 && T.y > r.y && T.y <= R.y) assert.ok([K.POD, K.STRAY].includes(T.k), `btw-${q}: ${T.k} before it`); } });
    if (P >= 0 && !isOver(run)) { const g = of(ev, 'gate').at(-1); if (g && run.rt === 0 && !(q & 1)) { walked++; assert.equal(run.rg, rg, 'no pick'); assert.ok(!g.miss); assert.ok(g.to > g.from); } } }
  assert.ok(n >= 85 && walked > 30, `${n} walls, ${walked} pairs walked through`);
});

test('THE FIRST FILL (P4I-2): two of its seven pieces are there from the start, five right picks fill it, a wrong one in between takes nothing; later ones take seven in a row, a wrong one starts them anew; a refresh knows it', () => {
  const pair = (run, ok) => { run.rows = [{ i: 60 + run.gate, y: run.y + 900, set: 1, l: { op: K.ADD, n: 9, gun: null }, r: { op: K.ADD, n: 5, gun: null } }]; const x = ok ? -900 : 900; steer(run, x); run.cx = run.x = x; for (let t = 0; t < 12; t++) step(run); }, fresh = () => { const run = createRun({ seed: STRESS_SEED, count: 60 }); run.next = 1e6; return run; };
  assert.equal(createRun({ seed: 'a' }).rg, 2); assert.deepEqual([RG.need, RG.lit], [7, 2]); const run = fresh(), seen = []; for (const ok of [1, 0, 1, 1, 0, 0, 1, 1]) { pair(run, ok); seen.push(run.rg); } assert.deepEqual(seen, [3, 3, 4, 5, 5, 5, 6, 7]); assert.equal(run.am, 1, 'full: the next ship brings the gun');
  const late = fresh(); late.am = 3; late.rg = 0; const L = []; for (const ok of [1, 1, 0, 1, 1, 1, 1, 1, 1, 1]) { pair(late, ok); L.push(late.rg); } assert.deepEqual(L, [1, 2, 0, 1, 2, 3, 4, 5, 6, 7]);
  let met = 0, late2 = 0; const at = []; for (let q = 0; q < 100; q++) { const { run, ev } = ride(`btw-${q}`, { hand: createHuman(BEN), max: 7200, stop: done }), a = of(ev, 'ambush')[0]; if (isOver(run)) continue; late2++; if (a) { met++; at.push(a.t / 60); } } at.sort((a, b) => a - b); const mid = at[at.length >> 1]; assert.ok(met >= 0.9 * late2, `${met} of ${late2} have met it by 2:00`); assert.ok(mid >= 60 && mid <= 72, `the middle run at ${mid} s`);
});

test('THE WORDS + THE NUMBERS (P4I-2): AMBUSH! hits like BOSS!, stands a second at least, then RAMPAGE!; no SHOOT PINK! while the wall comes; no slow motion for who wants less motion; nothing stands on the count', () => {
  const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), st = read('js/games/botblitz/stage.js'), css = read('css/botblitz.css'), v = read('js/games/botblitz/view.js'), g = read('js/games/botblitz/gates.js');
  assert.match(css, /\.bb-shout\.is-ambush \{[^}]*min\(55px, 14vw\)[^}]*#c4107e/); assert.match(css, /\.is-ambush\.is-on \{ animation: bb-hit/); assert.match(css, /\.bb-shout\.is-ambush\.is-on \{ animation: none; \}/); assert.match(st, /AMBUSH_T = 96, AMBUSH_LEAST = 60/); assert.match(st, /function label\(\) \{ if \(wallComes\(run\) \|\| floodOn\(run\)\) return;/); assert.match(st, /!skip && !calm\) \{ const n = burning/);
  assert.match(g, /r\.i === veil \? 0/); assert.match(v, /if \(labels\.near\(E2\[1\]\)\) netAt\(n\); else labels\.gain/); for (const w of ['f * 0.7, 5); netAt(n); }', 'f * 0.6, 5); netAt(e.n); }']) assert.ok(v.includes(w), w); assert.doesNotMatch(v, /labels\.moment\(e\.n\)/);
});
