// BOT BLITZ — DOING THE SUMS GOES FURTHER (docs/botblitz.md "THE AUTOPILOT"): whole runs of the careful bot, 95, 75 and 55 % of its sums right.
// Out of tests/botblitz-hunt.test.mjs, word for word (P4L): one file held half of a cloud job's fifteen minutes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import { SPEED, TICK_HZ, GATE_FIRST, GATE_EVERY } from '../js/games/botblitz/tuning.js';

/** `n` whole runs of the careful bot (`human`: of the human-like player), shared by four threads → [seconds, score] each, in the order of the courses */
const HERE = new URL('../js/games/botblitz/', import.meta.url).href, CODE = `const { parentPort, workerData: W } = require('node:worker_threads'); (async () => { const E = await import(W.at + 'engine.js'), B = await import(W.at + 'bot.js'), out = []; for (const [w, i] of W.jobs) { const o = W.ways[w][0], H = o.human && B.createHuman(o.human), run = E.createRun({ seed: (H ? 'hunt-' : 'r') + i }); while (!E.isOver(run)) { E.steer(run, H ? H(run) : B.autopilot(run, o)); E.step(run); } out.push([w, i, run.t / 60, E.scoreOf(run)]); } parentPort.postMessage(out); })();`;
const autos = async ways => { const jobs = ways.flatMap(([, n], w) => Array.from({ length: n }, (_, i) => [w, i])), R = ways.map(() => []); await Promise.all([0, 1, 2, 3].map(k => new Promise((ok, no) => { const T = new Worker(CODE, { eval: true, workerData: { at: HERE, ways, jobs: jobs.filter((_, j) => j % 4 === k) } }); T.on('error', no); T.on('message', L => { for (const [w, i, t, s] of L) R[w][i] = [t, s]; ok(); }); }))); return R; };

test('THE MATH IS THE GAME: 95 % right goes further than 75 %, that further than 55 % (P3E: by the score too); always the + side or always the locked side is worse than doing the sums (the locked side by the time too: tests/botblitz-sums.test.mjs, 200 courses); nobody dies in the safe opening', async () => {
  // (P4I: 400 courses where the lines are close, 61 before: by which 61 were asked the same rules gave 1.09 or 1.14 for the first line, and P4H's 1.16 or 1.09 — the lines themselves are the old ones)
  const N = 400, FEW = 61, R = await autos([[{ rule: 0.95 }, N], [{ rule: 0.75 }, N], [{ rule: 'live' }, N], [{ rule: 0.55 }, N], [{ rule: 'lock' }, FEW]]);   // (P4I-2: the 55 % too: 61 courses gave 1.04 or 1.12, 800 give 1.11 under both sets of rules)
  const life = (w, n = N) => R[w].slice(0, n).reduce((p, q) => p + q[0], 0) / n, score = (w, n = N) => R[w].slice(0, n).map(q => q[1]).sort((p, q) => p - q)[n >> 1];
  assert.ok(R.every(L => L.every(q => q[0] > (GATE_FIRST + 3 * GATE_EVERY) / SPEED / TICK_HZ)));
  const [a, b, plus] = [0, 1, 2].map(w => life(w)), [A, B, Plus] = [0, 1, 2].map(w => score(w)), c = life(3), [a1, b1, , c1, lock1] = [0, 1, 2, 3, 4].map(w => life(w, FEW)), [A1, B1, , C1, Lock1] = [0, 1, 2, 3, 4].map(w => score(w, FEW)), all = JSON.stringify([[a, b, c, plus, A, B, Plus], [a1, b1, c1, lock1, A1, B1, C1, Lock1]].map(L => L.map(Math.round)));
  // (P4H: from beat 24 on the + and the − are set for his real army, so the sums pay by the time as well: tests/botblitz-sums.test.mjs tells by how much)
  assert.ok(a > 1.03 * b &&   /* (P4K, on purpose; 1.1 before: a pink squad shrinks with him, so a wrong pick no longer ends a run by itself; the points tell the sums, 1.25 × and more) */ b > 1.05 * c && a > 1.15 * plus && a1 > 0.96 * lock1 && c1 > 55, all); assert.ok(A > 1.25 * B && B1 > C1 && A > 1.25 * Plus && A1 > 1.25 * Lock1, all);
});
