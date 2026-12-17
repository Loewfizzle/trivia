// FREEFALL — MAGMA A: THE GOLDEN RUNS. 'classic' + 'deep' runs played by every bot in every mode (some with holds), each reduced to a
// digest of its WHOLE event stream + its result + its packed log + the judge's answer. Written ONCE from the engine BEFORE 'magma' was
// added (`node tests/fixtures/freefall-golden.mjs --write` → freefall-golden.json); tests/freefall-magma.test.mjs proves the engine of
// today plays every one of them byte for byte the same — an old run, proof, ghost or board row never changes.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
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
export function goldenCases(sets = ['classic', 'deep']) {
  const out = [];
  for (const rules of sets)
    for (const mode of ['solo', 'match', 'daily'])
      for (const botId of BOT_IDS)
        for (let i = 0; i < 3; i++) {
          const seed = `gold-${rules}-${mode}-${botId}-${i}`, holds = mode !== 'match' && i === 1;
          const { id, floor, d } = digest(rules, mode, seed, botId, holds); out.push({ id, floor, d });
        }
  return out;
}
const digest = (rules, mode, seed, botId, holds) => {
  const { run, ev } = play(rules, mode, seed, botId, holds);
  const log = logOf(run), j = judgeRun({ seed, mode, log, rules });
  return { id: seed, floor: run.floor, ods: run.ods || 0, crumbles: run.crumbles || 0, d: sha({ ev, res: resultOf(run), pack: packRun(run), judge: j }) };
};
// MAGMA B: the 'magma' golden runs — written from the engine BEFORE the 3-bounce set ('magma2') existed: every bot in every mode + a bot
// that HUNTS overdrives (it dares far gaps, always looking ahead) — runs that crumbled past 250 and runs with overdrives among them.
export const HUNTER = Object.freeze({ react: 9, spin: 80, aim: 35, far: 0.03, care: 1, ahead: 1, dare: 1400, near: 500 });
/** a HUMAN-paced bot that chases overdrives (MAGMA A's what-if: the human's reaction + spin, it dares gaps 900 away, looks ahead 60 %) */
export const HUMAN_HUNTER = Object.freeze({ react: 12, spin: 68, aim: 55, far: 0.05, care: 0.98, ahead: 0.6, dare: 900, near: 600 });
export function magmaCases() {
  const out = goldenCases(['magma']).map(({ id, floor, d }) => ({ id, floor, d }));
  for (const mode of ['solo', 'match', 'daily'])
    for (let i = 0; i < 4; i++) {
      const seed = `gold-magma-${mode}-hunter-${i}`, c = digest('magma', mode, seed, HUNTER, mode !== 'match' && i === 1);
      out.push({ id: c.id, floor: c.floor, d: c.d });
    }
  return out;
}
/** the same runs' overdrives + crumbles (the fixture's proof it holds the cases MAGMA B needs) */
export const magmaStats = () => [...['solo', 'match', 'daily'].flatMap(mode => BOT_IDS.flatMap(botId => [0, 1, 2].map(i => digest('magma', mode, `gold-magma-${mode}-${botId}-${i}`, botId, mode !== 'match' && i === 1)))), ...['solo', 'match', 'daily'].flatMap(mode => [0, 1, 2, 3].map(i => digest('magma', mode, `gold-magma-${mode}-hunter-${i}`, HUNTER, mode !== 'match' && i === 1)))].map(({ id, ods, crumbles }) => ({ id, ods, crumbles }));
if (process.argv.includes('--write-magma')) {
  // (MAGMA B — ADDS the magma runs; the classic + deep cases already in the file are never rewritten)
  const file = new URL('./freefall-golden.json', import.meta.url), J = JSON.parse(readFileSync(file, 'utf8'));
  J.magma = magmaCases(); J._magma = 'MAGMA B — the magma golden runs, written before the 3-bounce set existed (tests/fixtures/freefall-golden.mjs --write-magma)';
  writeFileSync(file, JSON.stringify(J, null, 1) + '\n');
  console.log(J.magma.length, 'magma cases', J.magma.map(c => c.floor).join(' '));
  console.log(magmaStats().filter(c => c.ods || c.crumbles).map(c => `${c.id}: ${c.ods} od · ${c.crumbles} cr`).join('\n'));
} else if (process.argv.includes('--write')) {
  const cases = goldenCases();
  writeFileSync(new URL('./freefall-golden.json', import.meta.url), JSON.stringify({ _: 'MAGMA A — the classic + deep golden runs (tests/fixtures/freefall-golden.mjs)', cases }, null, 1) + '\n');
  console.log(cases.length, 'cases', cases.map(c => c.floor).join(' '));
}
