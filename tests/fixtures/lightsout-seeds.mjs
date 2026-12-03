// LIGHTS OUT — THE SEED SWEEP (tests/lightsout-seeds-*.test.mjs; docs/lightsout.md "THE PROOFS"): one seed = one run, played twice.
// Instance A is played LIVE by the bots (every byte recorded); instance B is a second engine that sees ONLY the recorded bytes. Their
// hashes must be the same every 10 ticks and at the end — 2,000 seeds across the four files (1 … 4 players, every bot skill).
// P4 (the real run lasts ~15 minutes): a seed plays up to RUN_TICKS (2.5 minutes) and, two seeds in three, STARTS AT A LATER WAVE through
// THE LAB's own switch (engine.js#labOf — wave 2 … 13; one seed in seven with GOD on, so a boss fight runs its whole length): THE WALKWAY,
// THE CRASH, THE BLACKOUT, THE OVERLORD and OVERTIME are all inside the sweep. The same lab number goes to both instances.
import { createState, resetState, stepInto, hashOf, labOf, MOVES, MAGS, MDIRS, STOP_BYTE, KEEP_BYTE } from '../../js/games/lightsout/engine.js';
import { botInput, botMemory } from '../../js/games/lightsout/bot.js';
import { HASH_EVERY } from '../../js/games/lightsout/tuning.js';

export const RUN_TICKS = 3000;
const A = createState(), B = createState(), inp = new Uint8Array(4), log = new Uint8Array(4 * (RUN_TICKS + 1)), hashes = new Uint32Array(RUN_TICKS / HASH_EVERY + 2);
/** the seat count + the bots' skill + THE LAB's switches a seed plays with (every mix comes up; the players that last are 1 seed in 5) */
export const mixOf = seed => ({ n: 1 + (seed % 4), skill: seed % 5 === 0 ? 2 : seed % 5 < 3 ? 1 : 0, lab: seed % 3 === 0 ? 0 : labOf(2 + (seed % 12), seed % 7 === 0) });

/**
 * P7 — AN ANALOG THUMB on one seed in four (the bots steer by the old 16 directions at full speed: left alone, the sweep would never
 * run a byte of the other 48, a slower speed or a KEEP): the bot's move, wandered ± 2 of the 64, one tick in four at a third / two thirds /
 * all of the speed, and now and then KEEP where it stood (= the move of the tick before goes on). Seeded by the tick + the seed: the
 * same bytes every time, in Node and in a browser.
 */
export const analog = (b, t, seed) => {
  if (b >= MOVES) return b === STOP_BYTE && (t + seed) % 23 === 0 ? KEEP_BYTE : b;
  const d = (((b / MAGS) | 0) + ((t * 7 + seed) % 5) - 2 + MDIRS) % MDIRS;
  return d * MAGS + ((t + seed) % 4 === 0 ? (t >> 2) % MAGS : MAGS - 1);
};
/** → { seed, n, skill, lab, tick, wave, cause, hash, ok, at } — ok = B's hash equals A's at every check; at = the first tick that differed */
export function playSeed(seed, maxTicks = RUN_TICKS) {
  const { n, skill, lab } = mixOf(seed), mem = [0, 1, 2, 3].map(() => botMemory()), an = seed % 4 === 1;
  resetState(A, seed, n, lab);
  while (!A.over && A.tick < maxTicks) {
    const t = A.tick;
    for (let i = 0; i < n; i++) { const b = botInput(A, i, mem[i], skill); inp[i] = an ? analog(b, t + i, seed) : b; log[t * 4 + i] = inp[i]; }
    stepInto(A, inp);
    if (A.tick % HASH_EVERY === 0) hashes[A.tick / HASH_EVERY] = hashOf(A);
  }
  const end = hashOf(A);
  resetState(B, seed, n, lab);
  let ok = true, at = -1;
  while (!B.over && B.tick < A.tick) {
    const t = B.tick;
    for (let i = 0; i < n; i++) inp[i] = log[t * 4 + i];
    stepInto(B, inp);
    if (B.tick % HASH_EVERY === 0 && hashOf(B) !== hashes[B.tick / HASH_EVERY]) { ok = false; at = B.tick; break; }
  }
  if (ok && (B.tick !== A.tick || B.over !== A.over || hashOf(B) !== end || B.wave !== A.wave)) { ok = false; at = B.tick; }
  return { seed, n, skill, lab, tick: A.tick, wave: A.wave, cause: A.cause, won: A.won, wreck: A.wreck, kills: A.kills, hash: end, ok, at };
}
/** seeds [from, to) → { runs, ticks, bad: [the seeds that differed], ended (runs that came to their own end), top (the best wave), won, crashed, kills } */
export function sweep(from, to) {
  const out = { runs: 0, ticks: 0, bad: [], ended: 0, top: 0, won: 0, crashed: 0, kills: 0 };
  for (let s = from; s < to; s++) {
    const r = playSeed(s);
    out.runs++; out.ticks += r.tick; out.kills += r.kills;
    if (!r.ok) out.bad.push(`${s}@${r.at}`);
    if (r.cause) out.ended++; if (r.wave > out.top) out.top = r.wave; if (r.won) out.won++; if (r.wreck) out.crashed++;
  }
  return out;
}
