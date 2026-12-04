// SIDEWAYS — THE SEED SWEEP (tests/sideways-seeds-*.test.mjs · tests/integration/sideways-cross.mjs; docs/sideways.md "THE PROOFS"):
// one seed = one run by a ghost bot, then THE REPLAY of its log. PURE + INTEGERS ONLY (the bots are): the SAME file runs in Node and inside
// a browser page (Chromium's V8, WebKit's JavaScriptCore) — every engine must end on the same tick · corners · hash.
// A seed's mix: WHO drives (three seeds in five THE ACE — the never-impossible check — the rest the four ranks: great · decent · first ·
// novice), WHICH STAGE it starts in (the lab's `from`: 0 … the last row, so the hardest road is driven as much as the opening) and THE
// STEERING (P2B: ONE THUMB · TWO THUMBS — every mode × every stage × every driver comes round within 180 seeds).
import { playBot } from '../../js/games/sideways/bot.js';
import { replay, tuneOf, createRun, ST_OUT } from '../../js/games/sideways/engine.js';
import { STAGES, STEERS, TICK_HZ } from '../../js/games/sideways/tuning.js';

/** a run is driven this long at the most (the ace never ends by itself) — long enough to cross a stage's bridge: a GEAR UP is in the sweep */
export const RUN_TICKS = 40 * TICK_HZ;
const SKILL = ['ace', 'great', 'ace', 'decent', 'ace', 'first', 'ace', 'novice', 'ace', 'ace'];
const FROM = STAGES.map((r, i) => i);
const TUNES = STEERS.map((m, steer) => FROM.map(from => tuneOf({ from, steer })));
export const steerOf = seed => Math.floor(seed / FROM.length) % STEERS.length;
export const mixOf = seed => ({ skill: SKILL[seed % SKILL.length], from: FROM[seed % FROM.length], steer: steerOf(seed), T: TUNES[steerOf(seed)][seed % FROM.length] });

const A = createRun(), B = createRun();
/** → { seed, skill, from, steer, tick, corners, stage, hash, st, ok } — ok = the log's replay ended on the live run's tick · corners · hash (a run the
 *  cap stopped while still driving is replayed to that same tick) */
export function playSeed(seed, maxTicks = RUN_TICKS) {
  const { skill, from, steer, T } = mixOf(seed);
  const r = playBot(skill, seed, T, maxTicks, A);
  const v = replay(seed, r.log, T, B, r.st === 0 ? r.ticks : 0);
  const ok = v.ok && v.st === r.st && v.outTick === r.outTick && v.corners === r.corners && v.stage === r.stage && v.hash === r.hash;
  return { seed, skill, from, steer, tick: r.ticks, corners: r.corners, stage: r.stage, hash: r.hash, st: r.st, ok };
}

/** seeds a … b − 1 → { runs, bad (replays that left their run), aceOut (THE ACE off the road: an impossible corner), ticks, corners, out,
 *  gears (GEAR UPs crossed), modes (runs a steering mode) } */
export function sweep(a, b, maxTicks = RUN_TICKS) {
  const bad = [], aceOut = [], modes = STEERS.map(() => 0);
  let ticks = 0, corners = 0, out = 0, gears = 0;
  for (let s = a; s < b; s++) {
    const r = playSeed(s, maxTicks);
    if (!r.ok) bad.push(s);
    if (r.st === ST_OUT) { out++; if (r.skill === 'ace') aceOut.push(`${s}@${r.tick} (${STEERS[r.steer]}, from stage ${r.from}, corner ${r.corners})`); }
    ticks += r.tick; corners += r.corners; gears += r.stage; modes[r.steer]++;
  }
  return { runs: b - a, bad, aceOut, ticks, corners, out, gears, modes };
}
