// SIDEWAYS — THE SEED SWEEP (tests/sideways-seeds-*.test.mjs · tests/integration/sideways-cross.mjs; docs/sideways.md "THE PROOFS"):
// one seed = one run by a ghost bot, then THE REPLAY of its log. PURE + INTEGERS ONLY (the bots are): the SAME file runs in Node and inside
// a browser page (Chromium's V8, WebKit's JavaScriptCore) — every engine must end on the same tick · corners · hash.
// A seed's mix: WHO drives (three seeds in five THE ACE — the never-impossible check — the rest the four ranks: great · decent · first ·
// novice) and WHICH STAGE it starts in (the lab's `from`: 0 … the last row, so the hardest road is driven as much as the opening).
// TWO THUMBS — the only steering since P3A (ONE THUMB is gone); a run's PERFECTS are part of what a replay must end on.
import { playBot } from '../../js/games/sideways/bot.js';
import { replay, tuneOf, createRun, ST_OUT } from '../../js/games/sideways/engine.js';
import { STAGES, TICK_HZ } from '../../js/games/sideways/tuning.js';

/** a run is driven this long at the most (the ace never ends by itself) — long enough to cross a stage's bridge: a GEAR UP is in the sweep */
export const RUN_TICKS = 40 * TICK_HZ;
const SKILL = ['ace', 'great', 'ace', 'decent', 'ace', 'first', 'ace', 'novice', 'ace', 'ace'];
const FROM = STAGES.map((r, i) => i);
const TUNES = FROM.map(from => tuneOf({ from }));
export const mixOf = seed => ({ skill: SKILL[seed % SKILL.length], from: FROM[seed % FROM.length], T: TUNES[seed % FROM.length] });

const A = createRun(), B = createRun();
/** → { seed, skill, from, tick, corners, perfects, stage, hash, st, ok } — ok = the log's replay ended on the live run's tick · corners ·
 *  perfects · hash (a run the cap stopped while still driving is replayed to that same tick) */
export function playSeed(seed, maxTicks = RUN_TICKS) {
  const { skill, from, T } = mixOf(seed);
  const r = playBot(skill, seed, T, maxTicks, A);
  const v = replay(seed, r.log, T, B, r.st === 0 ? r.ticks : 0);
  const ok = v.ok && v.st === r.st && v.outTick === r.outTick && v.corners === r.corners && v.perfects === r.perfects && v.stage === r.stage && v.hash === r.hash && v.streak === r.streak;   // (P4D: BEST STREAK too)
  return { seed, skill, from, tick: r.ticks, corners: r.corners, perfects: r.perfects, stage: r.stage, hash: r.hash, st: r.st, streak: r.streak, ok };
}

/** seeds a … b − 1 → { runs, bad (replays that left their run), aceOut (THE ACE off the road: an impossible corner), ticks, corners, out,
 *  gears (GEAR UPs crossed), perfects } */
export function sweep(a, b, maxTicks = RUN_TICKS) {
  const bad = [], aceOut = [];
  let ticks = 0, corners = 0, out = 0, gears = 0, perfects = 0;
  for (let s = a; s < b; s++) {
    const r = playSeed(s, maxTicks);
    if (!r.ok) bad.push(s);
    if (r.st === ST_OUT) { out++; if (r.skill === 'ace') aceOut.push(`${s}@${r.tick} (from stage ${r.from}, corner ${r.corners})`); }
    ticks += r.tick; corners += r.corners; gears += r.stage; perfects += r.perfects;
  }
  return { runs: b - a, bad, aceOut, ticks, corners, out, gears, perfects };
}
