// BOT BLITZ — P4H: THE FIRST RED GATES (docs/botblitz.md "THE FIRST RED GATES"): in the beats 8 to 14 a − takes at most three quarters of his real army, set as the pair is 19.7 units away; what stands on the gate is what it takes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, press, replay, hashOf, nextRow, isLit, isOver } from '../js/games/botblitz/engine.js';
import { createHuman, BEN } from '../js/games/botblitz/bot.js';
import { FIRST_RED, SUB, DIV, ADD } from '../js/games/botblitz/tuning.js';

/** a run that has just come within GATE_EVERY of beat `i`'s pair (P4J: there its numbers are set): the two gates of that one are `l`, `r`, he has `count` bots */
function met(count, l, r, i = 9) {
  const run = createRun({ seed: 'red', count, gun: 1 }), G = ([op, n]) => ({ op, n, gun: null }); run.next = i + 60; run.things = []; run.sf = 9999;
  run.rows = [{ i: i - 1, y: run.y + 300, l: G([ADD, 0]), r: G([ADD, 0]), stop: 0, zone: 0 }, { i, y: run.y + 30000, l: G(l), r: G(r), stop: 0, zone: 0 }]; let g = 0; while ((run.rows.length > 1 || !run.rows[0].set) && g++ < 400) { steer(run, 0); step(run); } assert.ok(run.rows[0].set && !isLit(run, run.rows[0]), 'set before it lights up'); return run;
}
test('A − OVER THREE QUARTERS OF HIS ARMY becomes three quarters of it, at least 1: at 1, 2, 10, 60 and 150 bots; a smaller one stays; a ÷ beside it stays', () => {
  for (const [count, most] of [[1, 1], [2, 1], [10, 7], [60, 45], [150, 112]]) {
    let run = met(count, [SUB, 900], [DIV, 2]), R = nextRow(run); assert.equal(R.l.n, most, `${count} bots`); assert.deepEqual([R.r.op, R.r.n], [DIV, 2]); if (count > 1) assert.ok(count - R.l.n >= count / 4, 'a quarter stays');
    run = met(count, [DIV, 2], [SUB, 900]); assert.equal(nextRow(run).r.n, most); run = met(count, [SUB, Math.max(1, most - 3)], [DIV, 2]); assert.equal(nextRow(run).l.n, Math.max(1, most - 3), 'already less: nothing changes');
  }
});
test('OF TWO − the smaller shrinks in proportion: which one is better never changes, the sum on the gates is true', () => {
  for (const count of [1, 2, 10, 60, 150]) for (const [p, q] of [[40, 100], [90, 100], [100, 300], [3, 900]]) { const run = met(count, [SUB, q], [SUB, p]), R = nextRow(run), most = Math.max(1, Math.floor(count * 0.75)); if (q <= most) { assert.deepEqual([R.l.n, R.r.n], [q, p]); continue; } assert.equal(R.l.n, most); assert.equal(R.r.n, Math.max(1, Math.floor(p * most / q))); assert.ok(R.r.n <= R.l.n); }
});
test('ONLY THERE: beats 8 to 14; it is what the gate takes; nothing is lost any more by one wrong guess', () => {
  for (const i of [5, 7, 15, 23]) assert.equal(nextRow(met(60, [SUB, 900], [DIV, 2], i)).l.n, 900, `beat ${i}`); for (const i of [8, 11, 14]) assert.equal(nextRow(met(60, [SUB, 900], [DIV, 2], i)).l.n, 45); assert.deepEqual({ ...FIRST_RED }, { from: 8, to: 14, most: 75 });
  // (he stands on the left one from the start, his guns shoot it up: it takes what is left of it)
  const run = met(60, [SUB, 900], [DIV, 2]), ev = []; let e = null; while (!e) { ev.length = 0; steer(run, -1500); step(run, ev); e = ev.find(q => q.k === 'gate' && q.i === 9); } assert.ok(e.op === SUB || e.op === ADD); assert.ok(e.to >= 15, `${e.from} → ${e.to}`);
});
test('A BEGINNER WHO GUESSES keeps an army: in under 2 % of 500 fixed courses one gate takes all of it before 0:45 (P4G: 50 %); a good player is hardly helped by it', () => {
  let all = 0; for (let s = 0; s < 500; s++) { const run = createRun({ seed: `red${s}` }), ev = []; let q = s * 7919 + 13, seen = -1, side = 1, w = 0; while (run.t < 2700 && !isOver(run)) { const R = nextRow(run); if (R && R.i !== seen && isLit(run, R)) { seen = R.i; q = q * 48271 % 2147483647; side = q % 2 ? 1 : -1; } steer(run, side * 1800); ev.length = 0; step(run, ev); if (ev.some(e => e.k === 'gate' && e.from > 4 && e.to <= 1)) w = 1; } all += w; } assert.ok(all < 10, `${all} of 500`);
});
test('THE SERVER walks the same gates: a run with them, played again from its steps', () => {
  for (const seed of ['red-a', 'red-b']) { const run = createRun({ seed }), h = createHuman(BEN); while (run.t < 3000 && !isOver(run)) { steer(run, h(run)); if (run.t % 50 === 0) press(run); step(run); } assert.equal(hashOf(replay({ seed, log: run.log, presses: run.presses, until: run.t })), hashOf(run)); }
});
