// BOT BLITZ — RE-RECORDS THE GOLDEN RUNS (tests/fixtures/botblitz-golden.json; tests/botblitz-engine.test.mjs): only after the rules were changed ON PURPOSE.
//   node scripts/botblitz-golden.mjs
import { writeFileSync } from 'node:fs';
import { createRun, step, steer, isOver, hashOf, resultOf } from '../js/games/botblitz/engine.js';
import { TEST_SEED, TOUR_SEED } from '../js/games/botblitz/course.js';
import { autopilot } from '../js/games/botblitz/bot.js';

const about = 'BOT BLITZ — THE GOLDEN RUNS (tests/botblitz-engine.test.mjs): the two fixed courses from ONE bot, steered by the careful autopilot for five minutes at most; the state hash every 600 ticks. A change of the rules on purpose = re-record them (node scripts/botblitz-golden.mjs), and say so.';
const runs = [TEST_SEED, TOUR_SEED].map(seed => {
  const run = createRun({ seed }), every600 = [];
  while (!isOver(run) && run.t < 18000) { steer(run, autopilot(run)); step(run); if (run.t % 600 === 0) every600.push(hashOf(run)); }
  return { seed, log: run.log, every600, result: resultOf(run) };
});
writeFileSync(new URL('../tests/fixtures/botblitz-golden.json', import.meta.url), `{"about":${JSON.stringify(about)},"runs":[\n${runs.map(r => JSON.stringify(r)).join(',\n')}\n]}\n`);
for (const r of runs) console.log(r.seed, r.result, `${r.log.length} changes`);
