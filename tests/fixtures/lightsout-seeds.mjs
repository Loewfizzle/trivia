// LIGHTS OUT — THE SEED SWEEP (P1 — tests/lightsout-seeds-*.test.mjs; docs/lightsout.md "THE PROOFS"): one seed = one WHOLE run, played
// twice. Instance A is played LIVE by the bots (every byte recorded); instance B is a second engine that sees ONLY the recorded bytes.
// Their hashes must be the same every 10 ticks and at the end — 2,000 seeds across the four files (1 … 4 players, every bot skill).
import { createState, resetState, stepInto, hashOf } from '../../js/games/lightsout/engine.js';
import { botInput, botMemory } from '../../js/games/lightsout/bot.js';
import { HASH_EVERY, CEILING_TICKS } from '../../js/games/lightsout/tuning.js';

const A = createState(), B = createState(), inp = new Uint8Array(4), log = new Uint8Array(4 * (CEILING_TICKS + 1)), hashes = new Uint32Array(CEILING_TICKS / HASH_EVERY + 2);
/** the seat count + the bots' skill a seed plays with (every mix comes up; the long-lived kiters are 1 seed in 5) */
export const mixOf = seed => ({ n: 1 + (seed % 4), skill: seed % 5 === 0 ? 2 : seed % 5 < 3 ? 1 : 0 });

/** → { seed, n, skill, tick, wave, cause, hash, ok, at } — ok = B's hash equals A's at every check; at = the first tick that differed */
export function playSeed(seed) {
  const { n, skill } = mixOf(seed), mem = [0, 1, 2, 3].map(botMemory);
  resetState(A, seed, n);
  while (!A.over) {
    const t = A.tick;
    for (let i = 0; i < n; i++) { inp[i] = botInput(A, i, mem[i], skill); log[t * 4 + i] = inp[i]; }
    stepInto(A, inp);
    if (A.tick % HASH_EVERY === 0) hashes[A.tick / HASH_EVERY] = hashOf(A);
  }
  const end = hashOf(A);
  resetState(B, seed, n);
  let ok = true, at = -1;
  while (!B.over && B.tick < A.tick) {
    const t = B.tick;
    for (let i = 0; i < n; i++) inp[i] = log[t * 4 + i];
    stepInto(B, inp);
    if (B.tick % HASH_EVERY === 0 && hashOf(B) !== hashes[B.tick / HASH_EVERY]) { ok = false; at = B.tick; break; }
  }
  if (ok && (B.tick !== A.tick || B.over !== A.over || hashOf(B) !== end || B.wave !== A.wave)) { ok = false; at = B.tick; }
  return { seed, n, skill, tick: A.tick, wave: A.wave, cause: A.cause, hash: end, ok, at };
}
/** seeds [from, to) → { runs, ticks, bad: [the seeds that differed], capped, waves } */
export function sweep(from, to) {
  const out = { runs: 0, ticks: 0, bad: [], capped: 0, top: 0 };
  for (let s = from; s < to; s++) { const r = playSeed(s); out.runs++; out.ticks += r.tick; if (!r.ok) out.bad.push(`${s}@${r.at}`); if (r.cause === 2) out.capped++; if (r.wave > out.top) out.top = r.wave; }
  return out;
}
