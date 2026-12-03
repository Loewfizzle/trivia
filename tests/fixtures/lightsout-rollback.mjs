// LIGHTS OUT P2 — THE ROLLBACK SWEEP (tests/lightsout-rollback-*.test.mjs; docs/lightsout.md "ROLLBACK"): one seed = one WHOLE run, three ways.
//   1 · LIVE: the bots play one engine straight through; every byte is recorded (the same run THE SEED SWEEP plays).
//   2 · PLAIN LOCKSTEP: the recorded log handed over whole → runAll → its final tick + hash + its hash log.
//   3 · ROLLBACK: a lockstep with `rollback: W` hears the SAME log the way a phone on a bad line would — every chunk LATE by a seeded
//       amount (0 … 3 ticks; now and then a SPIKE of 4 … window + 12 ticks; a seat's chunks never overtake each other), seat 0 = "this phone"
//       (its own bytes known `delay` ticks ahead, acknowledged late like everyone's). Every clock tick: step() as far as the log reaches,
//       then predict(). Checked: the CONFIRMED world ends on plain lockstep's tick + hash and its hash log is the same at every entry;
//       the picture never runs more than W ticks past the confirmed world; once the whole log is in, the picture IS the confirmed world.
//   `brute` (1 seed in 10 in the tests): a second rollback lockstep that FORGETS every predicted tick before each predict() (drop() —
//       it re-runs everything from the confirmed world, no snapshot is ever reused): its picture must hash the same as the incremental
//       one's after EVERY predict — the snapshot ring + the wrong-guess search change nothing but the cost.
import { createState, resetState, stepInto, hashOf } from '../../js/games/lightsout/engine.js';
import { createLockstep, runAll, packChunk } from '../../js/games/lightsout/lockstep.js';
import { botInput, botMemory } from '../../js/games/lightsout/bot.js';
import { NET } from '../../js/games/lightsout/tuning.js';
import { mixOf } from './lightsout-seeds.mjs';

/** P4: a seed plays up to this many ticks (a minute and a half) — the later waves come in through the seed's own lab switch (mixOf) */
export const RB_TICKS = 1800;

const A = createState(), inp = new Uint8Array(4), log = new Uint8Array(4 * (RB_TICKS + 2)), own = new Uint8Array(RB_TICKS + 2);
const rnd = x => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; return x >>> 0; };

/** → { seed, n, tick, hash, ok, why, rollbacks, deepest, ahead (the furthest the picture ran past the confirmed world), froze (clock ticks the picture could not reach) } */
export function playRollback(seed, { window = NET.rollback, delay = 2, spike = 12, brute = false, maxTicks = RB_TICKS } = {}) {
  const { n, skill, lab } = mixOf(seed), mem = [0, 1, 2, 3].map(() => botMemory());
  if (maxTicks > RB_TICKS) maxTicks = RB_TICKS;
  // 1 — live
  resetState(A, seed, n, lab);
  while (!A.over && A.tick < maxTicks) {
    const t = A.tick;
    for (let i = 0; i < n; i++) { inp[i] = botInput(A, i, mem[i], skill); log[t * 4 + i] = inp[i]; }
    stepInto(A, inp);
  }
  const end = A.tick, slots = (end + 1) >> 1;
  for (let i = 0; i < n; i++) log[end * 4 + i] = 240;   // (a run that ends on an odd tick: its last slot's second byte)
  const chunk = (s, k) => packChunk(log[k * 4 + s], log[(k + 1) * 4 + s]);
  // 2 — plain lockstep
  const plain = createLockstep({ seats: n, seed, lab });
  for (let s = 0; s < n; s++) for (let k = 0; k < slots * 2; k += 2) plain.addChunk(s, k, chunk(s, k));
  runAll(plain);
  // 3 — rollback, on a bad line
  const L = createLockstep({ seats: n, seed, rollback: window, lab }), B = brute ? createLockstep({ seats: n, seed, rollback: window, lab }) : null;
  for (let t = 0; t <= end + 1; t++) own[t] = log[t * 4];
  L.own(0, own); if (B) B.own(0, own);
  // (when each chunk arrives, in clock ticks: sent when its second tick is sampled (k + 1 − delay), then late by the line — never before the one before it)
  const due = [];
  let x = (seed * 2654435761) >>> 0 || 1;
  for (let s = 0; s < n; s++) {
    const d = new Int32Array(slots);
    let prev = -1e9;
    for (let i = 0; i < slots; i++) {
      x = rnd(x);
      let late = x % 4;
      x = rnd(x);
      if (x % 1000 < spike) { x = rnd(x); late = 4 + x % (window + 9); }   // (a SPIKE: 4 … window + 12 ticks — some are past the window)
      const at = Math.max(prev, i * 2 + 1 - delay + late);
      d[i] = at; prev = at;
    }
    due.push(d);
  }
  const next = new Int32Array(n);
  const out = { seed, n, tick: plain.S.tick, hash: plain.hash(), ok: true, why: '', rollbacks: 0, deepest: 0, ahead: 0, froze: 0 };
  const fail = why => { if (out.ok) { out.ok = false; out.why = why; } };
  let wall = -delay, quiet = 0;
  for (; quiet < 4 && wall < end + 400; wall++) {
    let fed = false;
    for (let s = 0; s < n; s++) while (next[s] < slots && due[s][next[s]] <= wall) { const k = next[s]++ * 2, c = chunk(s, k); L.addChunk(s, k, c); if (B) B.addChunk(s, k, c); fed = true; }
    if (wall < 0) continue;
    while (L.S.tick <= wall && L.step());
    const ownTo = Math.min(end, wall + delay + 1);
    L.predict(wall, ownTo);
    if (L.P.tick - L.S.tick > window) fail(`the picture ran ${L.P.tick - L.S.tick} ticks past the confirmed world at clock ${wall}`);
    if (L.P.tick < L.S.tick) fail(`the picture is behind the confirmed world at clock ${wall}`);
    if (L.P.tick - L.S.tick > out.ahead) out.ahead = L.P.tick - L.S.tick;
    if (!L.S.over && L.P.tick <= wall) out.froze++;
    if (B) {
      while (B.S.tick <= wall && B.step());
      B.drop(); B.predict(wall, ownTo);
      if (B.P.tick !== L.P.tick || hashOf(B.P) !== hashOf(L.P)) fail(`the picture differs from a full re-run at clock ${wall} (tick ${L.P.tick} vs ${B.P.tick})`);
    }
    quiet = !fed && (L.S.over || L.S.tick >= end) ? quiet + 1 : 0;
  }
  if (L.S.tick !== plain.S.tick || L.hash() !== plain.hash() || L.S.over !== plain.S.over || L.S.wave !== plain.S.wave) fail(`the confirmed world ended on ${L.S.tick} / ${L.hash()}, plain lockstep on ${plain.S.tick} / ${plain.hash()}`);
  for (let i = 0; i < plain.hashes.length && out.ok; i++) if (L.hashes[i] !== plain.hashes[i]) fail(`the hash log differs at entry ${i}`);
  // (a run cut at RB_TICKS has not ended: its picture is still ahead on guesses — started again and asked for the confirmed tick itself, it must
  //  BE the confirmed world; that the guesses themselves were right is the full re-run's check above, 1 seed in 10)
  if (!L.S.over) { L.drop(); L.predict(L.S.tick - 1, 0); }
  if (hashOf(L.P) !== L.hash()) fail('the whole log is in, and the picture is not the confirmed world');
  out.rollbacks = L.rb.n; out.deepest = L.rb.deepest;
  return out;
}
/** seeds [from, to) → { runs, bad, rollbacks, deepest, ahead, froze, ticks } (every 10th seed against the full re-run) */
export function sweepRollback(from, to, opt = {}) {
  const out = { runs: 0, bad: [], rollbacks: 0, deepest: 0, ahead: 0, froze: 0, ticks: 0 };
  for (let s = from; s < to; s++) {
    const r = playRollback(s, { ...opt, delay: 1 + (s % 3), brute: s % 10 === 0 });
    out.runs++; out.ticks += r.tick; out.rollbacks += r.rollbacks; out.froze += r.froze;
    if (r.deepest > out.deepest) out.deepest = r.deepest; if (r.ahead > out.ahead) out.ahead = r.ahead;
    if (!r.ok) out.bad.push(`${s}: ${r.why}`);
  }
  return out;
}
