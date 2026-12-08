// SIDEWAYS — THE SEED SWEEP (tests/sideways-seeds-*.test.mjs · tests/integration/sideways-cross.mjs; docs/sideways.md "THE PROOFS"):
// one seed = one run by a ghost bot, then THE REPLAY of its log. PURE + INTEGERS ONLY (the bots are): the SAME file runs in Node and inside
// a browser page (Chromium's V8, WebKit's JavaScriptCore) — every engine must end on the same tick · corners · hash.
// A seed's mix: WHO drives (three seeds in five THE ACE — the never-impossible check — the rest the four ranks: great · decent · first ·
// novice) and WHICH STAGE it starts in (the lab's `from`: 0 … the last row, so the hardest road is driven as much as the opening).
// TWO THUMBS — the only steering since P3A (ONE THUMB is gone); a run's PERFECTS are part of what a replay must end on.
import { playBot } from '../../js/games/sideways/bot.js';
import { replay, tuneOf, createRun, ST_OUT, resetRun, tick, createCar, copyCar, step, ST_RUN } from '../../js/games/sideways/engine.js';
import { STAGES, TICK_HZ, DEG, IN_NONE, IN_LEFT, IN_RIGHT } from '../../js/games/sideways/tuning.js';
import { MASK } from '../../js/games/sideways/course.js';
import { seedRng, nextRng } from '../../js/games/lightsout/rng.js';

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
  return { seed, skill, from, tick: r.ticks, corners: r.corners, perfects: r.perfects, stage: r.stage, hash: r.hash, st: r.st, why: r.why, streak: r.streak, log: r.log, ok };
}

/** seeds a … b − 1 → { runs, bad (replays that left their run), aceOut (THE ACE off the road: an impossible corner), ticks, corners, out,
 *  gears (GEAR UPs crossed), perfects } */
export function sweep(a, b, maxTicks = RUN_TICKS) {
  const bad = [], aceOut = [], escaped = [];
  let ticks = 0, corners = 0, out = 0, gears = 0, perfects = 0;
  for (let s = a; s < b; s++) {
    const r = playSeed(s, maxTicks);
    if (!r.ok) bad.push(s);
    if (r.st === ST_OUT) { out++; if (r.skill === 'ace') { const e = escapeOf(s, r.log, r.tick); if (e) escaped.push(`${s}@${r.tick} (from stage ${r.from}${r.why ? ', on a car' : ''}): ${e}`); else aceOut.push(`${s}@${r.tick} (from stage ${r.from}, corner ${r.corners})`); } }
    ticks += r.tick; corners += r.corners; gears += r.stage; perfects += r.perfects;
  }
  return { runs: b - a, bad, aceOut, escaped, ticks, corners, out, gears, perfects };
}

/** P6 — THE NAMED ESCAPE (P4C's standard — docs/sideways.md "THE PROOFS"): an ACE out is no impossible road when a WAY THROUGH exists — the run
 *  replayed to ESC_BACK ticks before its out, then up to ESC_TRIES seeded chains of simple drivers held to a lane's line (the bots' own idea of a
 *  line, random segments) until one drives on ESC_PAST ticks past the out. The ace's planner draws its chains from its own dice: more chains can
 *  miss a way that fewer found (P6 — 32 → 64 chains: five sim outs gone, one sweep seed new). → the chain's number + where it started, or '' */
export const ESC_BACK = 5 * TICK_HZ, ESC_TRIES = 3000, ESC_PAST = 3 * TICK_HZ;
const ER = createRun(), EP = createCar(), LANES = [-2, -1, 0, 1, 2];
export function escapeOf(seed, log, outTick) {
  const { T } = mixOf(seed);
  resetRun(ER, seed, T);
  const t0 = Math.max(0, outTick - ESC_BACK);
  let ei = 0, inp = IN_NONE;
  while (ER.car.t < t0) { while (ei < log.length && (log[ei] >> 2) <= ER.car.t) inp = log[ei++] & 3; tick(ER, inp); }
  let rng = seedRng((seed ^ 0x1234) >>> 0);
  const C = ER.course;
  for (let k = 0; k < ESC_TRIES; k++) {
    copyCar(EP, ER.car);
    let line = 0, left = 0, look = 16;
    while (EP.st === ST_RUN && EP.t < outTick + ESC_PAST) {
      if (left <= 0) { rng = nextRng(rng); line = LANES[rng % 5]; rng = nextRng(rng); left = 10 + rng % 40; rng = nextRng(rng); look = 10 + rng % 24; }
      left--;
      const lk = Math.floor(look * EP.spd / 512), want = Math.floor(C.pw[EP.idx & MASK] * line / 3);
      const err = C.ph[(EP.idx + lk) & MASK] - EP.h - (((EP.lat - want) * 8) >> 4);
      step(EP, C, err > 4 * DEG ? IN_RIGHT : err < -4 * DEG ? IN_LEFT : IN_NONE);
    }
    if (EP.st === ST_RUN) return `chain ${k + 1} of ${ESC_TRIES}, from ${ESC_BACK / TICK_HZ} s before`;
  }
  return '';
}
