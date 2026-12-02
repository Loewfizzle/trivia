// LIGHTS OUT — THE SEEDED DICE (P1 — docs/lightsout.md "THE ENGINE"). PURE + CROSS-ENGINE SAFE: 32-bit integer steps only (xorshift32 —
// shifts + xors are exact in every JavaScript engine). The state IS the last number: the engine keeps it in its own state (S.rng), so a
// replay throws the same dice. Never Math.random.

/** a match's seed → the dice's first state (never 0: xorshift stays at 0 forever) */
export const seedRng = seed => { let x = (seed >>> 0) ^ 0x9e3779b9; x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0; return x || 0x1234abcd; };
/** the next state (a uint32) — the caller keeps it and reads `x % n` off it */
export function nextRng(x) {
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  return x >>> 0;
}
