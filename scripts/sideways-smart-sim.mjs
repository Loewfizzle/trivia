// SIDEWAYS — v14's SMART TRAFFIC SIM (THE CARDS PASS — the owner's add-on, Dec 18: "make smart traffic clearly noticeable"): how often a
// player MEETS a smart move — a lane change or a braking semi STARTED by the run's own car (traffic.js: the car signals once yours is close,
// `tbt` stamped) — per minute of driving, a bot starting at stage 4 and at stage 15 (the lab's `from`), rule set v13 against v14 (or any).
//   node scripts/sideways-smart-sim.mjs [runs] [skill] [rule sets, e.g. v13,v14]
import { createRun, resetRun, tick } from '../js/games/sideways/engine.js';
import { createBot } from '../js/games/sideways/bot.js';
import { RULE_SETS, TICK_HZ } from '../js/games/sideways/tuning.js';

const RUNS = Number(process.argv[2]) || 24, SKILL = process.argv[3] || 'great', SETS = (process.argv[4] || 'v13,v14').split(',');
const MAX = 90 * TICK_HZ;   // (90 s of driving at the most a run)
for (const rs of SETS) for (const from of [3, 14]) {
  let ticks = 0, lane = 0, brake = 0, stages = 0;
  for (let i = 0; i < RUNS; i++) {
    const T = { ...RULE_SETS[rs], from }, R = createRun(); resetRun(R, 7000 + i * 13, T);
    const bot = createBot(SKILL, 1 + i), C = R.course, seen = new Int32Array(C.tbt.length).fill(-1), was = new Int32Array(C.tbt.length).fill(-1);
    while (R.car.st === 0 && R.car.t < MAX) {
      tick(R, bot.held(R));
      for (let k = 0; k < C.tbt.length; k++) {
        const t = C.tbt[k];
        if (t >= 0 && was[k] < 0) { if (C.tbh[k] === 2) brake++; else if (C.tbh[k] === 1) lane++; }
        was[k] = t;
      }
    }
    ticks += R.car.t; stages += R.car.stage; void seen;
  }
  const min = ticks / TICK_HZ / 60;
  console.log(`${rs} from stage ${from + 1}: ${min.toFixed(1)} min driven (${(stages / RUNS).toFixed(1)} stages a run) · ${lane} lane changes + ${brake} brakes met = one move every ${(min * 60 / Math.max(1, lane + brake)).toFixed(1)} s (lane ${(lane / min).toFixed(2)}/min · brake ${(brake / min).toFixed(2)}/min)`);
}
