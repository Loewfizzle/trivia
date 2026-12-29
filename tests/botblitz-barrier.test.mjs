// BOT BLITZ — P4J: NO WAY BACK + THE HONEST NUMBERS (docs/botblitz.md "NO WAY BACK", "THE NUMBERS ARE HONEST"): concrete in the middle, the same squad in both halves, the gate he picks decides; a number is set once, 19.7 units away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, press, replay, hashOf, resultOf, nextRow, isLit, isOver, isFull, raging, packAt, untold, roomAt, reachAt, edgeL, edgeR, leftAt, rightAt, aimOf } from '../js/games/botblitz/engine.js';
import { createHuman, createPress, BEN } from '../js/games/botblitz/bot.js';
import { sumsOf, packLeft } from '../js/games/botblitz/barrier.js';
import { planAt, rowAt, lineOf, firstOf, fireAt, HORDE_K, BOSS_K, SHUFFLED } from '../js/games/botblitz/course.js';
import { veiled } from '../js/games/botblitz/horde.js';
import * as K from '../js/games/botblitz/tuning.js';
import { createSwarm, bodiesOf, IN, CAP } from '../js/games/botblitz/swarm.js';
import { judge, lengthMs } from '../api/_lib/botblitz.js';
import { packLog, sealOf } from '../js/games/botblitz/runlog.js';

const { BAR, LANE_HALF, ADD, SUB, MUL, DIV, TICK_HZ } = K, SIZES = [30, 100, 300, 500, 1000, 1900];
/** a run that comes to the barrier of sector `k` with `count` bots (`nth` 0 = the first one of the run) */
function near(count, { seed = 'k1', k = 4, nth = 1 } = {}) {
  let i = firstOf(k); while (!rowAt(seed, i).bar) i++; const run = createRun({ seed, count, gun: K.RIFLE }); run.y = run.y0 = lineOf(i - 1) - 300; run.next = i; run.rows = []; run.things = []; run.sg = []; run.hd = run.mp = run.bd = run.wl = run.nb = null; run.ms = run.av = 0; run.am = 3; run.nw = nth; run.beat = i; return run;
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
      const lo = B.y - K.GATE_EVERY + 3000, hi = B.e; if (run.y > lo && run.y < hi) { for (const T of run.things) if (T.st < 9 && T.y > run.y && T.y < hi && T.y > lo) assert.ok([K.STRAY].includes(T.k), `${at}: ${T.k} stands inside`); assert.ok(!(run.ac && run.y < run.ae) && !(run.hd && (run.hd.ph === 1 || run.hd.ph === 2)) && !(run.wl && run.wl.k < 2) && run.sp !== K.MEGA && !run.boss, at); for (const g of run.sg) assert.ok(!(g.y > run.y && g.y < hi), `${at}: THE STREAM inside`); }
      if (B.sd && B.t === 1) bars++;
    }
    if (ship === 2 || ship === 3) { full++; if (wall === ship) quick++; }
  }
  assert.ok(bars > 60 && sets > 5000, `${bars} barriers, ${sets} numbers`); assert.ok(full > 150 && quick >= 0.99 * full, `${quick} of ${full} walls on time`);
});

test('AT SIX SIZES: he stays in his half, whatever the thumb does; nobody is lost at the concrete, only to the rows; both gates behind it can be reached again; the last bot + the leader are never taken', () => {
  for (const n of SIZES) for (const right of [true, false]) {
    let g = 0; const run = near(n), r = pass(run, right, { inside: q => (Math.floor(q.nb.t / 20) & 1 ? 9e6 : -9e6), each: (q, ev) => { const B = q.nb; if (!B || !B.sd) return; const [lo, hi] = roomAt(q); if (B.q === BAR.into && q.y < B.e) { assert.ok(B.sd > 0 ? q.cx > 0 && lo > 0 : q.cx < 0 && hi < 0, `${n}: over it`); assert.ok((B.sd > 0 ? q.cx - leftAt(q, q.cx) : -q.cx - rightAt(q, q.cx)) >= BAR.half - 1, `${n}: in the concrete`); assert.ok(q.cx >= lo - 400 && q.cx <= hi + 400); } for (const e of ev) if (e.k === 'clash') g += e.n; } });
    assert.ok(r.into >= 1); if (r.into > 1) assert.equal(run.count, r.into - g, `${n}: only the rows take bots`); assert.ok(run.count >= 1 && !isOver(run));
    // (… behind its end: from his side to the other gate before the next pair)
    const R = nextRow(run); assert.ok(R && R.y - run.y > 9000, `${n}: ${R && R.y - run.y} left`); let k = 0; while (nextRow(run) === R && k++ < 400) { steer(run, -r.side * 2000); step(run); if (run.cx * r.side < -600) break; } assert.ok(run.cx * r.side < -600, `${n}: the other side is reached`);
  }
  const free = createRun({ seed: 'x', count: 60 }); assert.deepEqual(roomAt(free), [-reachAt(free), reachAt(free)]); assert.deepEqual([edgeL(free), edgeR(free)], [-LANE_HALF, LANE_HALF]);
});

test('THE PICK DECIDES: at 100 to 1,900 bots the right gate keeps at least 90 %, the wrong one 60 to 75 %; the wrong gate leaves 70 to 80 % of the right one, the squad stands between; the FIRST one of a run is an easy sum', () => {
  for (const n of [100, 300, 500, 1000, 1900]) { const k = [[], []], share = []; let bad = 0; for (let s = 0; s < 40; s++) { const at = { seed: `k${s}`, k: 3 + s % 5 }, [r, w] = [true, false].map(q => pass(near(n, at), q)); k[0].push(r.out / r.into); k[1].push(w.out / w.into); share.push(w.into / r.into); if (!(r.n < r.into && r.n > w.into)) bad++; }
    assert.ok(med(k[0]) >= 0.9, `${n}: right keeps ${med(k[0])}`); assert.ok(med(k[1]) >= 0.6 && med(k[1]) <= 0.75, `${n}: wrong keeps ${med(k[1])}`); assert.ok(med(share) >= 0.7 && med(share) <= 0.8, `${n}: ${med(share)}`); assert.ok(bad <= 2, `${n}: ${bad} of 40 not between`); }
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

test('WHERE: one in every sector from the 3rd ship to THE BOSS, none before, none in overtime; the first at about 1:45 to 2:10; never beside a hunt, THE HORDE, a brute, MEGA BOT; both gates blue or both red; the free road behind the 2nd + the 3rd ship', () => {
  for (let s = 0; s < 200; s++) { const L = []; for (let i = 0; i < firstOf(BOSS_K + 3); i++) if (rowAt(`w${s}`, i).bar) L.push(i); for (let k = HORDE_K; k < BOSS_K; k++) assert.equal(L.filter(i => i >= firstOf(k) && i < firstOf(k + 1)).length, 1, `w${s}, sector ${k}`); assert.equal(L.length, BOSS_K - HORDE_K);
    for (const i of L) { const b = planAt(`w${s}`, i), n = planAt(`w${s}`, i + 1), A = rowAt(`w${s}`, i); assert.equal(b.things.length + n.things.length, 0); assert.ok(!n.l && !n.av && !n.horde && !n.his); const blue = [A.l, A.r].map(g => g[0] === ADD || g[0] === MUL); assert.equal(blue[0], blue[1]); assert.ok(!'UuCcbvA*OH'.includes(planAt(`w${s}`, i - 1).plan) || b.y - lineOf(i - 1) > 0); }
    for (const k of [SHUFFLED, HORDE_K]) for (const j of [0, 1]) { const b = planAt(`w${s}`, firstOf(k) + j); assert.ok(!b.av && !b.horde && !b.his && !b.bar && !'UumHbA'.includes(b.plan), `w${s}, ship ${k}: ${b.plan}`); } }
});

test('THE PICTURE: the crowd stands in its half within half a second, nobody missing, nobody in the concrete; matt concrete, no glow of its own, no violet; the sign alone; the word once a run', () => {
  for (const n of [30, 200, 800]) for (const sd of [-1, 1]) { const S = createSwarm({ P: new Float32Array(CAP * 4), F: new Float32Array(CAP * 4), size: 1 }), a = LANE_HALF / K.FP, c = BAR.half / K.FP; S.stand(n); let lo = -a, hi = a; for (let t = 0; t < 90; t++) { const q = Math.min(1, t / BAR.into), e = -a + (a + c) * q; if (sd > 0) lo = e; else hi = -e; S.road(lo, hi, -t * 0.15, 30 - t * 0.15, sd); S.step(1 / 60, sd * 2.2, 0, 0.12, t / 60); }
    const P = S.places ? S.places() : null; assert.equal(S.states()[IN], bodiesOf(n), `${n}: nobody missing`); if (P) for (const [x, f] of P) if (f > -90 * 0.15 + 0.5) assert.ok(x * sd > c, `${n}: at ${x}`); }
  const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), b = src('js/games/botblitz/barrierview.js'), g = src('js/games/botblitz/gates.js'), st = src('js/games/botblitz/stage.js'), css = src('css/botblitz.css'); assert.match(b, /HIGH = 0\.45/); assert.match(b, /gl_FragColor = vec4\(0\.0, 0\.0, 0\.0, 1\.0\)/, 'black in the light'); assert.match(g, /if \(!mute\) do \{ chars/); assert.match(st, /'NO WAY BACK!'/); assert.match(st, /!run\.nw && run\.nb\.y - run\.y <= NOWAY_AT/); assert.match(css, /\.is-noway \{/);
});
