// THE SIDEWAYS DAILY A — DAILY POINTS FROM BOTS (docs/sideways.md "THE DAILY" → THE POINTS CURVE). The SIDEWAYS bots (first-timer · decent ·
// great · shaker) on v12 (the CURRENT rule set) over N sealed test days (a seed shaped like the server's — `d` + base 36; never a real day's):
// each skill's corners → the capped curve's numbers (decent ≈ 50, great ≈ 95 – 100, floor 10). Writes nothing.
//   node scripts/sim-sideways-daily.mjs [days = 30] [tries = 3]
import { createHash } from 'node:crypto';
import { createRun, resetRun, tick, resultOf, tuneOf } from '../js/games/sideways/engine.js';
import { createBot } from '../js/games/sideways/bot.js';
import { TICK_HZ } from '../js/games/sideways/tuning.js';
import { dailyPoints } from '../js/core/daily-points.js';
import { swScore } from '../js/games/sideways/daily.js';

const DAYS = Number(process.argv[2]) || 30, TRIES = Number(process.argv[3]) || 3, T = tuneOf({});
const SKILLS = ['first', 'decent', 'great', 'shaker'];
const seedOfDay = k => `d${parseInt(createHash('sha256').update(`sim-sideways-daily:${k}`).digest('hex').slice(0, 8), 16).toString(36)}`;
const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
const out = {};
for (const skill of SKILLS) {
  const one = [], best = [];
  for (let d = 0; d < DAYS; d++) {
    const seed = seedOfDay(d);
    let b = 0;
    for (let t = 0; t < TRIES; t++) {
      const R = createRun(); resetRun(R, seed, T);
      const bot = createBot(skill, 1000 * d + t + 1);
      while (R.car.st === 0 && R.car.t < 30 * 60 * TICK_HZ) tick(R, bot.held(R));
      const r = resultOf(R);
      one.push(r.corners); b = Math.max(b, swScore(r.corners, r.perfects));
    }
    best.push(Math.floor(b / 1e4));
  }
  one.sort((a, b) => a - b); best.sort((a, b) => a - b);
  out[skill] = { try: { p10: pct(one, 0.1), med: pct(one, 0.5), p90: pct(one, 0.9) }, day: { p10: pct(best, 0.1), med: pct(best, 0.5), p90: pct(best, 0.9) },
    pts: { p10: dailyPoints('sideways', swScore(pct(best, 0.1), 0)), med: dailyPoints('sideways', swScore(pct(best, 0.5), 0)), p90: dailyPoints('sideways', swScore(pct(best, 0.9), 0)) } };
  console.log(`${skill.padEnd(7)} a try: p10 ${out[skill].try.p10} · median ${out[skill].try.med} · p90 ${out[skill].try.p90} corners | the day (best of ${TRIES}): p10 ${out[skill].day.p10} · median ${out[skill].day.med} · p90 ${out[skill].day.p90} → points ${out[skill].pts.p10} · ${out[skill].pts.med} · ${out[skill].pts.p90}`);
}
