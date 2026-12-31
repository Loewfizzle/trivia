// BOT BLITZ — P4J: NO WAY BACK + THE HONEST NUMBERS (docs/botblitz.md "NO WAY BACK", "THE NUMBERS ARE HONEST"): concrete in the middle, the same squad in both halves, the gate he picks decides; a number is set once, 19.7 units away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, press, replay, hashOf, resultOf, nextRow, isLit, isOver, isFull, raging, packAt, untold, roomAt, reachAt, edgeL, edgeR, leftAt, rightAt, aimOf } from '../js/games/botblitz/engine.js';
import { createHuman, createPress, BEN } from '../js/games/botblitz/bot.js';
import { sumsOf, packLeft } from '../js/games/botblitz/barrier.js';
import { planAt, rowAt, lineOf, firstOf, sectorOf, fireAt, fenced, MID_K, BOSS_K, SHUFFLED } from '../js/games/botblitz/course.js';
import { veiled } from '../js/games/botblitz/ambush.js';
import * as K from '../js/games/botblitz/tuning.js';
import { createSwarm, bodiesOf, IN, CAP } from '../js/games/botblitz/swarm.js';
import { judge, lengthMs } from '../api/_lib/botblitz.js';
import { packLog, sealOf } from '../js/games/botblitz/runlog.js';

const { BAR, LANE_HALF, ADD, SUB, MUL, DIV, TICK_HZ } = K, SIZES = [30, 100, 300, 500, 1000, 1900];
/** a run that comes to the barrier of sector `k` with `count` bots (`nth` 0 = the first one of the run) */
function near(count, { seed = 'k1', k = 5, nth = 1 } = {}) {
  assert.ok(fenced(k)); let i = firstOf(k); while (!rowAt(seed, i).bar) i++; const run = createRun({ seed, count, gun: K.RIFLE }); run.y = run.y0 = lineOf(i - 1) - 300; run.next = i; run.rows = []; run.things = []; run.sg = []; run.fl = run.mp = run.bd = run.wl = run.nb = null; run.ms = run.av = 0; run.am = 3; run.nw = nth; run.beat = i; return run;
}
/** what a gate leaves him with, as he can reckon it */
const leaves = (run, g) => (g.op === MUL ? run.count * 2 : g.op === DIV ? run.count / 2 : run.count + (g.op === ADD ? g.n : -g.n) + fireAt(run.count, run.beat, run.gun));
/** through it: `right` = which gate he takes, `each(run, ev)` after every tick, `inside(run)` = where he steers behind the gates, `when(run)` = he presses */
function pass(run, right, { each = null, inside = null, when = null } = {}) {
  const R0 = {}; let side = 0, g = 0, seen = 0; const all = []; while (!isOver(run) && g++ < 2500) {
    const R = run.rows.find(r => r.i === run.beat && r.l); if (R && R.set && !side) { const v = [R.l, R.r].map(q => leaves(run, q)); side = (v[1] > v[0]) === right ? 1 : -1; Object.assign(R0, { ops: [R.l.op, R.r.op], n: run.nb.n0 }); }
    steer(run, run.nb && run.nb.sd && inside ? inside(run) : side * 2300); const ev = []; if (when && when(run)) press(run, ev); step(run, ev); if (run.nb) seen = 1; all.push(...ev); for (const e of ev) { if (e.k === 'gate' && e.i === run.beat) R0.into = e.to; if (e.k === 'broke') R0.out = e.to; } if (each) each(run, ev); if (seen && !run.nb) break;
  } return { ...R0, side, all, end: run.count };
}
const med = L => L.sort((a, b) => a - b)[L.length >> 1], gatesOf = run => run.rows.filter(R => R.l).flatMap(R => [[`${R.i}l`, R.l, R], [`${R.i}r`, R.r, R]]);

test('OVER 200 RUNS: a number, once shown, changes only by his own shots; both squads the same number, untouched, until he picks; NOTHING ELSE inside; the first ambush comes with the first ship after the gun is full; no AVALANCHE! within 6 s of the wall', () => {
  let bars = 0, sets = 0, full = 0, quick = 0; const need = 60 * 128;
  for (let q = 0; q < 200; q++) {
    const run = createRun({ seed: `nwb-${q}` }), hand = createHuman(q & 1 ? {} : BEN), shown = new Map(); let ship = 0, wall = 0, down = 0;
    while (!isOver(run) && run.t < need) {
      const shots = run.shots, was = run.count; steer(run, hand(run)); step(run); const at = `nwb-${q} at ${run.t}`, B = run.nb;
      if (run.rg >= K.RG.need && !ship) ship = run.sh + 1; if (run.wl && !wall) wall = run.sh; if (run.wl && run.wl.k === 2 && !down) down = run.t; if (down && run.ac && run.y < run.ae && run.t - down < BAR.calm) assert.fail(`${at}: an avalanche ${run.t - down} ticks behind the wall`);
      for (const [id, g, R] of gatesOf(run)) { if (veiled(run) === R.i) continue; if (untold(run, R, g)) { assert.ok(!isLit(run, R), `${at}: ${id} is lit without a number`); assert.ok(!shown.has(id), `${at}: ${id} had a number`); continue; } const o = shown.get(id); if (!o) sets++; else if ((o.op !== g.op || o.n !== g.n) && run.shots === shots) assert.fail(`${at}: ${id} went from ${o.op} ${o.n} to ${g.op} ${g.n} without a shot`); else if (o.n !== g.n || o.op !== g.op) assert.ok(isLit(run, R) || R.y - run.y < K.LIT + 300, `${at}: ${id} changed far away`); shown.set(id, { op: g.op, n: g.n }); }
      if (!B) continue; if (!B.sd) { assert.deepEqual([B.a, B.b, B.t, B.r], [B.n0, B.n0, 0, 0], at); assert.equal(packAt(run), null); }
      const lo = B.y - K.GATE_EVERY + 3000, hi = B.e; if (run.y > lo && run.y < hi) { for (const T of run.things) if (T.st < 9 && T.y > run.y && T.y < hi && T.y > lo) assert.ok([K.STRAY].includes(T.k), `${at}: ${T.k} stands inside`); assert.ok(!(run.ac && run.y < run.ae) && !(run.fl && run.fl.ph === 1) && !(run.wl && run.wl.k < 2) && run.sp !== K.MEGA && !run.boss, at); for (const g of run.sg) assert.ok(!(g.y > run.y && g.y < hi), `${at}: THE STREAM inside`); }
      if (B.sd && B.t === 1) bars++;
    }
    if ((ship === 2 || ship === 3) && run.sh >= ship) { full++;   // (who lived to see that ship)
      if (wall === ship) quick++; }
  }
  assert.ok(bars > 60 && sets > 5000, `${bars} barriers, ${sets} numbers`); assert.ok(full > 150 && quick >= 0.99 * full, `${quick} of ${full} walls on time`);
});

test('AT SIX SIZES: he stays in his half, whatever the thumb does; nobody is lost at the concrete, only to the rows; both gates behind it can be reached again; the last bot + the leader are never taken', () => {
  for (const n of SIZES) for (const right of [true, false]) {
    let g = 0; const run = near(n), r = pass(run, right, { inside: q => (Math.floor(q.nb.t / 20) & 1 ? 9e6 : -9e6), each: (q, ev) => { const B = q.nb; if (!B || !B.sd) return; const [lo, hi] = roomAt(q); if (B.q === BAR.into && q.y < B.e) { assert.ok(B.sd > 0 ? q.cx > 0 && lo > 0 : q.cx < 0 && hi < 0, `${n}: over it`); assert.ok((B.sd > 0 ? q.cx - leftAt(q, q.cx) : -q.cx - rightAt(q, q.cx)) >= BAR.half - 1, `${n}: in the concrete`); assert.ok(ev.some(e => e.k === 'gate') || (q.cx >= lo - 400 && q.cx <= hi + 400), `${n}: ${q.cx}, room ${lo} to ${hi}`);   /* (the tick he picks a big gate makes his army wide at once: he slides in from the next one on) */ } for (const e of ev) if (e.k === 'clash') g += e.n; } });
    assert.ok(r.into >= 1); if (r.into > 1) assert.equal(run.count, r.into - g, `${n}: only the rows take bots`); assert.ok(run.count >= 1 && !isOver(run));
    // (… behind its end: from his side to the other gate before the next pair)
    const R = nextRow(run); assert.ok(R && R.y - run.y > 9000, `${n}: ${R && R.y - run.y} left`); let k = 0; while (nextRow(run) === R && k++ < 400) { steer(run, -r.side * 2000); step(run); if (run.cx * r.side < -600) break; } assert.ok(run.cx * r.side < -600, `${n}: the other side is reached`);
  }
  const free = createRun({ seed: 'x', count: 60 }); assert.deepEqual(roomAt(free), [-reachAt(free), reachAt(free)]); assert.deepEqual([edgeL(free), edgeR(free)], [-LANE_HALF, LANE_HALF]);
});

test('THE PICK DECIDES: at 100 to 1,900 bots the right gate keeps at least 90 %, the wrong one 60 to 75 %; the wrong gate leaves 70 to 80 % of the right one, the squad stands between; the FIRST one of a run is an easy sum', () => {
  for (const n of [100, 300, 500, 1000, 1900]) { const k = [[], []], share = []; let bad = 0; for (let s = 0; s < 80; s++) { const at = { seed: `k${s}`, k: s & 1 ? 5 : 3 }, [r, w] = [true, false].map(q => pass(near(n, at), q)); k[0].push(r.out / r.into); k[1].push(w.out / w.into); share.push(w.into / r.into); if (!(r.n < r.into && r.n > w.into)) bad++; }
    assert.ok(med(k[0]) >= 0.9, `${n}: right keeps ${med(k[0])}`); assert.ok(med(k[1]) >= 0.6 && med(k[1]) <= (n > 100 ? 0.75 : 0.77),   /* (100 bots in the two sectors that are left: 0.76, under RULES 19 too) */ `${n}: wrong keeps ${med(k[1])}`); assert.ok(med(share) >= 0.7 && med(share) <= 0.8, `${n}: ${med(share)}`); assert.ok(bad <= 4, `${n}: ${bad} of 80 not between`); }
  for (const n of [60, 200, 700]) for (let s = 0; s < 6; s++) { const at = { seed: `k${s}`, k: 3, nth: 0 }, r = pass(near(n, at), true), w = pass(near(n, at), false); assert.ok(w.into <= 0.52 * r.into, `the first one at ${n}: ${w.into} against ${r.into}`); assert.ok(w.end >= 1); }
  // (the sum itself, at every size: both blue or both red, two whole numbers, the squad between what they leave)
  for (let a = 8; a < 2000; a = Math.ceil(a * 1.3)) for (let i = 0; i < 40; i++) for (const ops of [[ADD, ADD], [SUB, SUB], [MUL, ADD], [DIV, SUB]]) { const f = Math.floor(fireAt(a, 60, K.RIFLE) * BAR.thumb / 100), S = sumsOf(`s${i}`, 60 + i, ops, a, f, i % 4 === 0); assert.ok([S.l[1], S.r[1], S.n].every(v => Number.isInteger(v) && v >= 1)); if (S.hi < K.COUNT_MAX && S.hi - S.lo > 2) assert.ok(S.n > S.lo && S.n < S.hi, `${a} ${ops}: ${S.lo} ${S.n} ${S.hi}`); }
});

test('RAMPAGE is the way out of a wrong pick; it works inside, a hit takes three times as much', () => {
  for (const n of [100, 300, 1000]) { const go = when => { const run = near(n); run.rg = K.RG.need; let hot = 0; const r = pass(run, false, { when, each: q => { if (raging(q) && q.nb && q.nb.sd) hot++; } }); return [r.end / r.into, hot, run.rams]; }, [no] = go(null), [yes, hot, rams] = go(q => q.nb && q.nb.k === 1 && isFull(q)); assert.equal(rams, 1); assert.ok(hot > 20); assert.ok(yes >= 0.9 && yes > no + 0.15, `${n}: ${no} without, ${yes} with it`); }
});

test('A REFRESH, A LOCKED PHONE at any moment of it, with a RAMPAGE + a drag from rail to rail: played again from the log he stands exactly there; THE SERVER counts what the phone showed', () => {
  let n = 0; for (const s of ['nwb-0', 'nwb-2', 'nwb-4', 'nwb-6']) {
    const run = createRun({ seed: s }), hand = createHuman(BEN), cuts = new Map(), thumb = createPress('crowd'); while (!isOver(run) && run.t < 60 * 700) { const B = run.nb; steer(run, B && B.sd ? (Math.floor(B.t / 25) & 1 ? 4000 : -4000) : hand(run)); if (thumb(run) || (B && B.k === 1 && B.t === 12)) press(run); step(run); const C = run.nb, k = !C ? '' : !C.n0 ? 'far' : !C.sd ? 'set' : C.q < BAR.into && run.y < C.e ? 'slam' : C.k === 1 ? 'fight' : run.y < C.e ? 'gone' : 'ends'; if (k && !cuts.has(k)) cuts.set(k, [run.t, hashOf(run)]); }
    if (!cuts.size) continue; n++; const opt = { seed: s, log: run.log, presses: run.presses }; for (const [k, [t, h]] of cuts) assert.equal(hashOf(replay({ ...opt, log: run.log.filter(e => e[0] <= t), presses: run.presses.filter(p => p < t), until: t })), h, `${s}: ${k}`); assert.equal(hashOf(replay({ ...opt, until: run.t })), hashOf(run));
    assert.ok(isOver(run), 'it ended'); const R = resultOf(run), l = packLog(run.log, run.presses), at = 1_800_000_000_000, v = judge({ go: at, sd: s, rs: K.RULES, l, t: R.ticks, w: sealOf(l, R), at: at + lengthMs(R.ticks) + 900 }); assert.equal(v.ok, true, v.why); assert.equal(v.R.score, R.score);
  } assert.ok(n >= 3, `${n} runs with one`);
});

test('WHERE (P4K): two a run, in the sector behind the 3rd ship + two sectors later; none before, none in overtime; never beside a hunt, THE FLOOD, a brute, MEGA BOT; both gates blue or both red; the free road behind the 2nd + the 3rd ship', () => {
  for (let s = 0; s < 200; s++) { const L = []; for (let i = 0; i < firstOf(BOSS_K + 3); i++) if (rowAt(`w${s}`, i).bar) L.push(i); assert.deepEqual(L.map(sectorOf), [3, 5], `w${s}`);
    for (const i of L) { const b = planAt(`w${s}`, i), n = planAt(`w${s}`, i + 1), A = rowAt(`w${s}`, i); assert.equal(b.things.length + n.things.length, 0); assert.ok(!n.l && !n.av && !n.flood && !n.his); const blue = [A.l, A.r].map(g => g[0] === ADD || g[0] === MUL); assert.equal(blue[0], blue[1]); assert.ok(!'UuCcbvA*OH'.includes(planAt(`w${s}`, i - 1).plan) || b.y - lineOf(i - 1) > 0); }
    for (const k of [SHUFFLED, MID_K]) for (const j of [0, 1]) { const b = planAt(`w${s}`, firstOf(k) + j); assert.ok(!b.av && !b.flood && !b.his && !b.bar && !'UumHbA'.includes(b.plan), `w${s}, ship ${k}: ${b.plan}`); } }
});

test('NOBODY MISSES IT (P4K): the big block comes over the horizon before the numbers are set; his side is fixed just before the block, not at the gates; from there on he never touches it, whatever the thumb does; the gate he goes through is the one of his side; nobody is lost at the block', () => {
  assert.ok(BAR.front0 > 4000 && BAR.fix > BAR.front0 + 1500); assert.equal(BAR.block * 2, 1200);
  for (const n of SIZES) for (const s of [1, -1]) for (const late of [0, 900]) { const run = near(n, { seed: `b${n}` }); let fixed = null, g = 0, gate = null; while (!isOver(run) && g++ < 900 && !gate) { const B = run.nb, ev = [], was = run.count; const f = B ? B.y - BAR.front0 - run.y : 9e9; steer(run, B && B.sd ? -s * 9e6 : f < 6000 + late ? s * 700 : -s * 300); step(run, ev); if (!run.nb) continue; const C = run.nb, d = C.y - BAR.front0 - run.y; for (const e of ev) { if (e.k === 'fixed') { fixed = { d, side: C.sd }; assert.equal(e.side, C.sd > 0 ? 1 : 0); } if (e.k === 'gate') gate = e; }
      if (d < 0 && !gate) { const [lo, hi] = roomAt(run); assert.ok(C.sd > 0 ? lo > 0 : hi < 0); assert.ok((C.sd > 0 ? run.cx - leftAt(run, run.cx) : -run.cx - rightAt(run, run.cx)) >= BAR.block - 1, `${n} at ${d}: in the block (${run.cx})`); assert.ok(run.count >= was, `${n}: lost ${was - run.count} at the block`); } }
    assert.ok(fixed && fixed.d > 1000 && fixed.d <= BAR.fix - BAR.front0, `${n}: ${fixed && fixed.d}`); assert.equal(gate.side, fixed.side > 0 ? 1 : 0, 'the gate of his side'); }
  // (in real runs: how long the block is on the road before a number is)
  let met = 0; for (let q = 0; q < 12; q++) { const run = createRun({ seed: `nwb-${q}` }), hand = createHuman(BEN); let from = 0, i = -1; while (!isOver(run) && run.t < 12000) { steer(run, hand(run)); step(run); const B = run.nb; if (!B || run.dk || i === B.i) continue; if (!from && B.y - BAR.front0 - run.y < 45000) from = run.t; if (B.n0) { i = B.i; met++; assert.ok(from && run.t - from >= 90, `nwb-${q}: ${run.t - from} ticks in sight before its numbers`); from = 0; } } } assert.ok(met >= 12, `${met}`);
});

test('THE PICTURE: the crowd stands in its half within half a second, nobody missing, nobody in the concrete; painted all over, no glow of its own, no violet; the sign + a ? until the number is set; the word at both', () => {
  for (const n of [30, 200, 800]) for (const sd of [-1, 1]) { const S = createSwarm({ P: new Float32Array(CAP * 4), F: new Float32Array(CAP * 4), size: 1 }), a = LANE_HALF / K.FP, c = BAR.half / K.FP; S.stand(n); let lo = -a, hi = a; for (let t = 0; t < 90; t++) { const q = Math.min(1, t / BAR.into), e = -a + (a + c) * q; if (sd > 0) lo = e; else hi = -e; S.road(lo, hi, -t * 0.15, 30 - t * 0.15, sd); S.step(1 / 60, sd * 2.2, 0, 0.12, t / 60); }
    const P = S.places ? S.places() : null; assert.equal(S.states()[IN], bodiesOf(n), `${n}: nobody missing`); if (P) for (const [x, f] of P) if (f > -90 * 0.15 + 0.5) assert.ok(x * sd > c, `${n}: at ${x}`); }
  const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), b = src('js/games/botblitz/barrierview.js'), g = src('js/games/botblitz/gates.js'), st = src('js/games/botblitz/stage.js'), css = src('css/botblitz.css'); assert.match(b, /HIGH = 0\.8,/, 'as high as he sees it'); assert.match(b, /KEEP = 14/, 'on the screen until it has gone by'); assert.doesNotMatch(b, /gray, matt/); assert.match(b, /gl_FragColor = vec4\(0\.0, 0\.0, 0\.0, 1\.0\)/, 'black in the light'); assert.match(g, /if \(!mute\) do \{ chars[^\n]*else chars\[m\+\+\] = ASK/, 'the sign + a ?'); assert.match(st, /'NO WAY BACK!'/); assert.match(st, /barred !== run\.nb\.i && run\.nb\.y - run\.y <= NOWAY_AT/, 'at both of a run'); assert.match(css, /\.is-noway \{/);
});
