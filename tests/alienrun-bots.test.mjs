// THE ALIEN RUNNER — the bots on whole runs (docs/alienrun.md "THE PROOF"; the rules: tests/alienrun-engine.test.mjs). The full proof: node scripts/alienrun-proof.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, scoreOf, metersOf } from '../js/games/alienrun/engine.js';
import { createBot } from '../js/games/alienrun/bot.js';

const N = 20;
const play = (opts, trips, seed) => { const run = createRun(seed), bot = createBot({ seed, ...opts }); while (!run.over && run.trip < trips) { bot.act(run); step(run); } return run; };

test('BOLD BEATS SAFE: the open lane whenever there is one = 20 to 25 % fewer points than every big cell + cow, both without a hit', () => {
  let safe = 0, bold = 0;
  for (let i = 0; i < 40; i++) for (const k of ['safe', 'bold']) {
    const run = createRun(`s${i}`), bot = createBot({ seed: i, [k]: true }); let s = 0, g = null; while (run.trip < 1) { s = scoreOf(run); g = [run.big, run.missed]; bot.act(run); step(run); }
    assert.equal(run.hits.length, 0); assert.equal(run.mugs, 0); if (k === 'safe') safe += s; else { bold += s; assert.equal(g[1], 0, 'BOLD takes every one'); }
  }
  const less = 100 * (1 - safe / bold); assert.ok(less >= 20 && less <= 25, `${less.toFixed(1)} %`);
});

test(`THE BOTS (${N} seeds): the perfect one never hit in three trips; 0.3 s late still finishes trip 1; the mugger caught every time; every bounce lands on a clear road`, () => {
  let late = 0;
  for (let i = 0; i < N; i++) {
    const a = play({}, 3, `s${i}`); assert.equal(a.hits.length, 0, `seed ${i}`); if (!play({ late: 18 }, 1, `s${i}`).over) late++;
    const m = play({ mug: true }, 3, `s${i}`); assert.equal(m.mugs, 3); assert.equal(m.caught, 3); const c = play({ cow: true }, 2, `s${i}`); assert.equal(c.hits.length, 0); assert.ok(c.bounces > 0);
    assert.equal(scoreOf(a), metersOf(a) + 10 * a.cells);
  }
  assert.ok(late >= N * 0.95);
});
