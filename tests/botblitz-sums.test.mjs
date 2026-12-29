// BOT BLITZ — P4H: THE SUMS PAY (docs/botblitz.md "THE SUMS PAY"): from beat 24 on the + beside a × (the − beside a ÷) is set for the army he really has. A file of its own: its whole runs take a while.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, isOver, nextRow, isLit, scoreOf } from '../js/games/botblitz/engine.js';
import { autopilot } from '../js/games/botblitz/bot.js';
import { realFor, fireAt, gapAt, REAL } from '../js/games/botblitz/course.js';
import { applyGate } from '../js/games/botblitz/army.js';
import { MUL, DIV, ADD, SUB, RIFLE, GATE_EVERY } from '../js/games/botblitz/tuning.js';

test('THE NUMBER: at 4 to 900 bots the × is the wrong side 65 % of the time, the ÷ 75 % (P4J; 55 + 65 before) — counted with what his guns shoot into the other one; the two results stay close; a round number, at least 1', () => {
  for (const [op, live, want] of [[MUL, ADD, 65], [DIV, SUB, 75]]) for (const a of [4, 12, 40, 100, 250, 600, 900]) { let wrong = 0, N = 0; for (let s = 0; s < 600; s++) { const i = REAL + s % 50, n = realFor(`x${s}`, i, op, 2, a, RIFLE); assert.ok(Number.isInteger(n) && n >= 1 && (a <= 100 || n < 20 || n % 5 === 0), `${n}`);
    const f = fireAt(a, i, RIFLE), L = applyGate(a, op, 2), v = live === ADD ? a + n + f : a - n + f; N++; if (v > L) wrong++; if (n > 1 && a >= 40) { const d = 100 * Math.abs(v - L) / Math.min(v, L); assert.ok(d >= 8 && d <= gapAt(i) + 30, `${a} bots, beat ${i}: ${v} against ${L}`); } }
    // (a small army's guns beat the × whatever stands beside it: there the + is always the answer)
    if (op === MUL ? fireAt(a, REAL, RIFLE) < a * 0.6 : a >= 40) assert.ok(Math.abs(100 * wrong / N - want) < 7, `${op} at ${a}: ${(100 * wrong / N).toFixed(1)} %`); }
});
test('SET ONCE, 19.7 UNITS BEFORE THE PAIR (P4J; as it lit up before): before beat 24 nothing changes; what he has at that moment decides, what he has later does not; the locked side never changes', () => {
  // (it is set in the tick in which he comes out of the pair before it: with what THAT pair has just made of his army)
  const run = createRun({ seed: 'sums', count: 200, gun: 1 }), key = R => [R.l.op, R.l.n, R.r.op, R.r.n].join(), was = new Map(), seen = new Set(); let early = 0, late = 0;
  while (run.t < 60 * 170 && !isOver(run)) { run.sf = 9; run.count = 200; for (const R of run.rows) if (R.l && !R.set) was.set(R.i, key(R)); steer(run, 0); step(run); const R = nextRow(run); if (!R || !R.set || seen.has(R.i)) continue; seen.add(R.i); assert.ok(run.wl || R.y - run.y <= GATE_EVERY, `beat ${R.i}: ${R.y - run.y}`); if (R.i >= REAL && !run.wl) assert.ok(!isLit(run, R), `beat ${R.i} is lit`);
    const L = [R.l, R.r].find(g => g.op === MUL || g.op === DIV), O = R.l === L ? R.r : R.l; if (!L || (L.op === MUL ? ADD : SUB) !== O.op || !was.has(R.i)) continue; if (R.i < REAL) { early++; assert.equal(key(R), was.get(R.i)); } else if (!run.boss && !(run.nb && run.nb.i === R.i)) { late++; const n = realFor(run.seed, R.i, L.op, L.n, run.count, run.gun); assert.ok(Math.abs(O.n - n) <= 6, `beat ${R.i}: ${was.get(R.i)} → ${O.n}, ${n}`); } }
  assert.ok(early >= 3 && late >= 4, `${early} ${late}`);
});
test('DOING THE SUMS PAYS IN POINTS (P4K, on purpose; by the time too before, 1.03 ×): 95 % right makes more than 1.3 × the points of always taking × and ÷ over 200 courses, and lives as long (the pink squads shrink with him, THE BOSS\'s gates fill every army: a small army lives on, it only scores little)', () => {
  const all = rule => { let t = 0, p = 0; for (let i = 0; i < 200; i++) { const run = createRun({ seed: `r${i}` }); while (!isOver(run)) { steer(run, autopilot(run, { rule })); step(run); } t += run.t / 60; p += scoreOf(run); } return [t / 200, p / 200]; }, a = all(0.95), lock = all('lock'), say = `${a.map(Math.round)} against ${lock.map(Math.round)}`; assert.ok(a[1] > 1.3 * lock[1], say); assert.ok(a[0] > 0.96 * lock[0], say);
});
