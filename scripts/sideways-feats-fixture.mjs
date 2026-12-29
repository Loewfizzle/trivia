// SIDEWAYS — THE CARDS' FIXTURE (THE CARDS PASS, Dec 18 — docs/sideways.md "THE CARDS"): real bot runs on real SOLO seeds
// (logic.js#seedOf(code, matchId, go) — the seed the server judges a solo run on), cut at the exact ticks where each reaches a card's line and
// where it JUST MISSES it. TWO runs: the ACE (it drives the safe line — far, but few gems) for 1 / 2 cops WRECKED + road stage 11 / 12 (shown
// 12 / 13 — THE TUNNEL CITY, U10); the SHAKER (a great run's hands that thread cars — it takes the risky gems) for 7 / 8 GOLD GEMS. Each cut is a
// PREFIX of its run's log; tests/sideways-cards.test.mjs turns it into a proof node and puts it through the SERVER's own path
// (api/_lib/sideways.js#sidewaysSolo → the row's `ft` → core/match-report.js → the flags → the cards). The bots' planners are slow (the ace
// ~1.7 ms a tick): they drive once here, the test only replays.
//   node scripts/sideways-feats-fixture.mjs      → tests/fixtures/sideways-feats.json
import { writeFileSync } from 'node:fs';
import { createRun, resetRun, tick, logOf, replay } from '../js/games/sideways/engine.js';
import { createBot } from '../js/games/sideways/bot.js';
import { RULE_SETS, TICK_HZ } from '../js/games/sideways/tuning.js';
import { FEATS } from '../js/games/sideways/feats.js';
import { seedOf } from '../js/games/sideways/logic.js';

const GO = 1_800_000_000_000, CAP = 15 * 60 * TICK_HZ, T = RULE_SETS.v15;
const countOf = (k, x) => (k === 'gems' ? x.gems : k === 'wrecks' ? x.wrecks : x.stage);
const liveOf = (k, K) => (k === 'gems' ? K.gm : k === 'wrecks' ? K.cwn : K.stage);
/** a bot on solo seeds until one run reaches every line of `want` → { matchId, log, cuts } */
function find(skill, want, tries) {
  for (let i = 0; i < tries; i++) {
    const code = 'CARD', matchId = `${skill}${i}`, seed = seedOf(code, matchId, GO);
    const R = createRun(); resetRun(R, seed, T);
    const bot = createBot(skill, 1 + i), at = {}, top = Object.entries(want).map(([k, l]) => `${k}-${l[1]}`);
    const t0 = Date.now();
    while (R.car.st === 0 && R.car.t < CAP && !top.every(x => at[x])) {
      tick(R, bot.held(R));
      for (const [k, lines] of Object.entries(want)) for (const n of lines) if (liveOf(k, R.car) >= n && !at[`${k}-${n}`]) at[`${k}-${n}`] = R.n;
    }
    console.log(`${skill} ${matchId}: ${Math.round((Date.now() - t0) / 1000)} s, tick ${R.car.t}, stage ${R.car.stage}, gems ${R.car.gm}, wrecks ${R.car.cwn}`);
    if (!top.every(x => at[x])) continue;
    const log = logOf(R), cuts = {};
    // a cut = the events up to the line's tick; the judge plays on with the last input held (the car soon OUT) — each cut is CHECKED to land
    // EXACTLY on a just-miss's count (a just-miss that drove on to the line would be no just-miss: the cut moves back an event until it holds)
    for (const [k, [lo, hi]] of Object.entries(want)) {
      const v = replay(seed, log.slice(0, at[`${k}-${hi}`]), T);
      if (!(v.ok && countOf(k, v) >= hi)) throw new Error(`${k}-${hi}: the cut does not hold`);
      cuts[`${k}-${hi}`] = at[`${k}-${hi}`];
      for (let m = at[`${k}-${lo}`]; m > 0; m--) { const w = replay(seed, log.slice(0, m), T); if (w.ok && countOf(k, w) === lo) { cuts[`${k}-${lo}`] = m; break; } }
      if (!cuts[`${k}-${lo}`]) throw new Error(`${k}-${lo}: no cut holds`);
    }
    return { matchId, log, cuts };
  }
  throw new Error(`${skill}: no run reached every line`);
}
const gems = find('shaker', { gems: [7, 8] }, 40);
const ace = find('ace', { wrecks: [1, 2], stage: [FEATS.endofline - 1, FEATS.endofline] }, 8);
writeFileSync(new URL('../tests/fixtures/sideways-feats.json', import.meta.url), JSON.stringify({ _: 'scripts/sideways-feats-fixture.mjs — real bot runs on real solo seeds, cut at the card lines (THE CARDS PASS)', code: 'CARD', go: GO, rules: 'v15', runs: { gems, ace } }) + '\n');
console.log('gems cuts', gems.cuts, 'ace cuts', ace.cuts);
