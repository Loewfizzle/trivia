// FREEFALL — MAGMA A: THE GOLDEN RUNS. 'classic' + 'deep' runs played by every bot in every mode (some with holds), each reduced to a
// digest of its WHOLE event stream + its result + its packed log + the judge's answer. Written ONCE from the engine BEFORE 'magma' was
// added (`node tests/fixtures/freefall-golden.mjs --write` → freefall-golden.json); tests/freefall-magma.test.mjs proves the engine of
// today plays every one of them byte for byte the same — an old run, proof, ghost or board row never changes.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { createRun, stepTo, hold, logOf, resultOf, isOver } from '../../js/games/freefall/engine.js';
import { makeBot, planFlight, BOT_IDS } from '../../js/games/freefall/bot.js';
import { turn } from '../../js/games/freefall/engine.js';
import { judgeRun, packRun } from '../../js/games/freefall/replay.js';

const sha = x => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 24);
/** a bot's run with its events (the bot's own loop — bot.js#playBot — with a HOLD now and then for the modes that allow them) */
function play(rules, mode, seed, botId, holds) {
  const run = createRun({ seed, mode, rules }), bot = makeBot(botId, seed), ev = [];
  let k = 0;
  while (!isOver(run) && run.floor < 900) {
    const N = run.nl, pl = planFlight(run, bot), spin = bot.P.spin;
    let rest = pl.d;
    for (let t = run.t + 1 + pl.wait; t <= N && rest !== 0 && !isOver(run); t++) {
      const step = rest > spin ? spin : rest < -spin ? -spin : rest;
      turn(run, t, -step, ev);
      rest -= step;
    }
    if (holds && ++k % 37 === 0 && run.holds < 3) hold(run, run.t + 1, ev);
    stepTo(run, N, ev);
  }
  return { run, ev };
}
export function goldenCases() {
  const out = [];
  for (const rules of ['classic', 'deep'])
    for (const mode of ['solo', 'match', 'daily'])
      for (const botId of BOT_IDS)
        for (let i = 0; i < 3; i++) {
          const seed = `gold-${rules}-${mode}-${botId}-${i}`, holds = mode !== 'match' && i === 1;
          const { run, ev } = play(rules, mode, seed, botId, holds);
          const log = logOf(run), j = judgeRun({ seed, mode, log, rules });
          out.push({ id: seed, floor: run.floor, d: sha({ ev, res: resultOf(run), pack: packRun(run), judge: j }) });
        }
  return out;
}
if (process.argv.includes('--write')) {
  const cases = goldenCases();
  writeFileSync(new URL('./freefall-golden.json', import.meta.url), JSON.stringify({ _: 'MAGMA A — the classic + deep golden runs (tests/fixtures/freefall-golden.mjs)', cases }, null, 1) + '\n');
  console.log(cases.length, 'cases', cases.map(c => c.floor).join(' '));
}
