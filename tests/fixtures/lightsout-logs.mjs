// LIGHTS OUT — A RECORDED RUN AS THE DATABASE WOULD HOLD IT (P1 — docs/lightsout.md "THE REPLAY"). The tests' shortcut past the net: the
// bots play one engine instance straight through; every byte goes into the chunk log, every 10th tick's hash into `h`, the end into `e`
// — exactly the lo/{match} tree js/games/lightsout/net.js would have written (no idle marker: nobody vanished). → { tree, tick, wave, hash }
import { createState, resetState, stepInto, hashOf } from '../../js/games/lightsout/engine.js';
import { botInput, botMemory } from '../../js/games/lightsout/bot.js';
import { packChunk } from '../../js/games/lightsout/lockstep.js';
import { HASH_EVERY } from '../../js/games/lightsout/tuning.js';

// P4 (the real run lasts ~15 minutes): the bots GIVE UP at `giveUpAt` ticks (they walk into the aliens — bot.js skill −1), so a recorded run
// comes to its own end in about two minutes; `lab` = THE LAB's switches (engine.js#labOf), written into the tree's meta as the lab does.
export function recordRun({ seed = 1, seats = 2, skill = 2, uids = ['ann', 'bob', 'cat', 'dan'], hashes = true, maxTicks = Infinity, giveUpAt = 1400, lab = 0 } = {}) {
  const S = resetState(createState(), seed, seats, lab), inp = new Uint8Array(4), mem = [0, 1, 2, 3].map(() => botMemory()), prev = new Uint8Array(4);
  const skillOf = i => (S.tick >= giveUpAt ? -1 : Array.isArray(skill) ? skill[i] : skill);
  const log = {}, h = {}, seat = {};
  for (let i = 0; i < seats; i++) { log[i] = {}; h[i] = {}; seat[uids[i]] = String(i); }
  while (!S.over && S.tick < maxTicks) {
    const t = S.tick;
    for (let i = 0; i < seats; i++) inp[i] = botInput(S, i, mem[i], skillOf(i));
    if (t & 1) for (let i = 0; i < seats; i++) log[i][t - 1] = packChunk(prev[i], inp[i]); else prev.set(inp);
    stepInto(S, inp);
    if (hashes && S.tick % HASH_EVERY === 0) for (let i = 0; i < seats; i++) h[i][S.tick / HASH_EVERY] = hashOf(S);
  }
  // (a run that ended on an even tick: its last byte still needs its slot — the phones' chunk always carries both ticks)
  if (S.tick & 1) for (let i = 0; i < seats; i++) log[i][S.tick - 1] = packChunk(prev[i], 240);
  const hash = hashOf(S), e = {};
  if (S.over) for (let i = 0; i < seats; i++) e[i] = { t: S.tick, h: hash, w: S.wave };
  return { S, tree: { meta: { host: uids[0], seed, at: 1, d: 4, ...(lab ? { lab } : {}) }, n: seats, seat, t0: 1_700_000_000_000, in: log, ...(hashes ? { h } : {}), e }, tick: S.tick, wave: S.wave, hash, over: S.over === 1 };
}
