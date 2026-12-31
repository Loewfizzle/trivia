// BOT BLITZ — WHO GOES HOW FAR (docs/botblitz.md "THE AUTOPILOT" + "THE HUNT"): whole runs of the careful bot and of the human-like player (js/games/botblitz/bot.js).
// A file of its own: these are the long ones. The rules, one by one: tests/botblitz-engine.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import { createRun, step, steer, isOver, hashOf } from '../js/games/botblitz/engine.js';
import { SPEED, TICK_HZ, GATE_FIRST, GATE_EVERY, BY, ROGUES, STREAM, STEEL } from '../js/games/botblitz/tuning.js';
import { createHuman, BEN } from '../js/games/botblitz/bot.js';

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

const lives = (opt, n) => Array.from({ length: n }, (_, i) => { const run = createRun({ seed: `hunt-${i}` }), H = createHuman(opt); while (!isOver(run)) { steer(run, H(run)); step(run); } return { t: run.t / TICK_HZ, by: run.by }; }).sort((p, q) => p.t - q.t), m = L => L[L.length >> 1].t, most = L => { const n = {}; for (const { by } of L) n[by] = (n[by] || 0) + 1; return Math.max(...Object.values(n)) / L.length; };
test('BEN (P3E, one of the two the game is tuned with): half to nineteen in twenty of his runs go past 4:30, where THE BOSS stands (P4L, on purpose: seven in eight before, the half minute of THE GIANT ends nobody; P4J: 4:49; the owner: 4:20 to 5:50 on the average), none ends before a minute; THE ENEMY ends them (P4I, the owner), hardly ever gray steel', () => {
  const N = 300, L = lives(BEN, N), over = L.filter(q => q.t > 270).length / N, mean = L.reduce((p, q) => p + Math.min(q.t, 270), 0) / N, say = `${m(L)} s, ${mean} on average · ${over} past 4:30 · ${most(L)}`;
  // (his runs end in clumps, at the avalanches: the middle one of only 121 jumps between 2:48 and 3:27, the average does not. A run counts up to 4:00, where THE BOSS stands: with his two minutes in it the same code gave 218 or 244 s, by which 121 seeds were asked; so it gives 212 – 214 on any of them: P4B, 191 – 202 before. 500 runs: scripts/botblitz-hunt.mjs. P4H: 300 runs, 121 before — the shares below move by 4 in a hundred with 121, more than what they watch over; the lines are P4G's)
  assert.ok(mean > 235, say); assert.ok(over > 0.5 && over < 0.98, say);   // (P4J, on purpose: THE BOSS stands at 4:49, 4:15 before, so a run counts up to 4:30)
    // (P4I-2, on purpose, the owner: no pink squad he can't beat before 3:30, so more runs meet THE BOSS: 50 to 80 % of them, 42 to 65 before)
  assert.ok(L[1].t >= 60, `${L[1].t}`); assert.ok(L.filter(q => q.by === BY + ROGUES || q.by === BY + STREAM).length / N > 0.8, say); assert.ok(L.filter(q => q.by === BY + STEEL).length / N < 0.05, say);   // (P4I, on purpose: a fair avalanche ends nobody any more.)
     // (P4G, on purpose: pink dies when you face it, so it ends 13 of 100 runs + no longer 19 — what is left is gray steel, though there is LESS of it beside the pairs: course.js#DEAL. P4C, on purpose: THE EVEN SHUFFLE puts more avalanches early — steel ends 67 % of his 500 runs, 59 % before; the same line as the human's)
});
test('THE HUMAN (P3B; the other one): his typical run is 2:30 to 4:10 (P4L, on purpose: 3:35 before, THE GIANT; P4K: 2:20 to 3:10 before that — a pink squad shrinks with him), hardly any is dead before a minute; dodging everything goes further (by less than before P4I: what ends him now has to be shot), never dodging clearly less far', async () => {
  // (P4I: a fair avalanche ends nobody any more, so perfect dodging is worth less: his middle run was 1.44 × as long, now 1.08 ×; on the average 1.67 ×, now 1.22 ×. The middle one jumps from clump to clump, the average does not: the old line, 1.15, on the average of 300)
  const h = lives({}, 81), none = lives({ blind: 10 }, 41), [mean, best] = (await autos([[{ human: {} }, 300], [{ human: { blind: 0 } }, 300]])).map(L => L.reduce((p, q) => p + q[0], 0) / 300), say = `${[m(h), mean, best, m(none)].map(Math.round)}`;
  assert.ok(m(h) > 150 && m(h) < 250, say); assert.ok(h[6].t >= 60, `a twelfth is gone by ${h[6].t}`); assert.ok(most(h) < 0.7, `${most(h)}`); assert.ok(best > 1.15 * mean && m(none) < 0.85 * m(h), say);
  const a = createRun({ seed: 'same' }), b = createRun({ seed: 'same' }), A = createHuman({ who: 'x' }), B = createHuman({ who: 'x' }); for (let i = 0; i < 3000; i++) { steer(a, A(a)); step(a); steer(b, B(b)); step(b); } assert.equal(hashOf(a), hashOf(b), 'the same hand, the same run');
});
