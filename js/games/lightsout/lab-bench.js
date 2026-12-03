// LIGHTS OUT — THE RE-SIMULATION COST (P2, THE LAB only — docs/lightsout.md "ROLLBACK"). What THE DEEPEST ROLLBACK costs on THIS device:
// one snapshot restored, then `window` ticks run again — each with its snapshot kept — in a world AT THE ALIEN CAP (the pool full, four
// troopers walking + firing). PURE (the caller hands the stopwatch): the lab's NET panel shows it (the owner's iPhone), the E2E reads it
// under a 4× CPU throttle, a unit test runs it in Node. It builds its own crowded world by writing a fresh state directly — a BENCH's
// licence only: nothing here is a rule, and no match ever sees this state.
import { createState, resetState, stepInto, packInput, gunHalf, labOf, giveCard, PH_OPEN, K_WALKER, K_SWARMER, A_MOVE } from './engine.js';
import { copyState } from './lockstep.js';
import { FP, ALIEN, WALKER, SWARMER, NET, MAX_TROOPERS, CARDS } from './tuning.js';

/** P5 — THE HEAVIEST BUILD: every gadget at level 3 + every effect that adds work a hit (bounces, arcs, blasts, the burn, the split beam) */
export const HEAVY_BUILD = Object.freeze(['grenades', 'grenades', 'grenades', 'drones', 'drones', 'drones', 'turret', 'turret', 'turret', 'shock', 'shock', 'shock', 'hole', 'hole', 'hole',
  'ricochet', 'ricochet', 'chain', 'chain', 'boom', 'split', 'plasma', 'plasma', 'vampire', 'barrier', 'formation', 'rapid', 'rapid', 'rapid']);

/** a world at the cap: every alien slot alive (tough, spread over the central roof, walking), four standing troopers that nothing can down (the lab's GOD) */
export function crowdedState(seed = 7, { gadgets = false } = {}) {
  const S = resetState(createState(), seed, MAX_TROOPERS, labOf(9, true)), inp = new Uint8Array(MAX_TROOPERS);
  for (let i = 0; i < MAX_TROOPERS; i++) inp[i] = packInput(16, gunHalf(i & 1));
  while (S.ph === PH_OPEN) stepInto(S, inp);   // (the opening: two railguns, two lasers)
  for (let a = 0; a < ALIEN.max; a++) {
    S.aon[a] = 1; S.akd[a] = a % 3 === 0 ? K_SWARMER : K_WALKER; S.ast[a] = A_MOVE; S.atm[a] = 0; S.ax[a] = (24 + (a % 8) * 44) * FP; S.ay[a] = (20 + Math.floor(a / 8) * 46) * FP;
    S.ahp[a] = 1e6; S.amx[a] = 1e6; S.asr[a] = a + 1; S.acd[a] = 0; S.asp[a] = Math.floor((S.akd[a] === K_SWARMER ? SWARMER.speed : WALKER.speed) * FP / 20); S.atg[a] = -1;
  }
  S.alive = ALIEN.max; S.serial = ALIEN.max; S.lw = 0; S.ls = 0; S.lb = 0; S.lo = 0; S.cast = 0;
  if (gadgets) for (let i = 0; i < MAX_TROOPERS; i++) for (const id of HEAVY_BUILD) giveCard(S, i, CARDS.findIndex(c => c.id === id));
  return S;
}
/** keep the pool FULL (a bench's licence): every slot that died comes back a tough alien where it fell — so every gadget always has a crowd */
export function refill(S) {
  for (let a = 0; a < ALIEN.max; a++) {
    if (S.aon[a]) continue;
    S.aon[a] = 1; S.akd[a] = a % 3 === 0 ? K_SWARMER : K_WALKER; S.ast[a] = A_MOVE; S.atm[a] = 0; S.ahp[a] = 1e6; S.amx[a] = 1e6; S.asr[a] = ++S.serial; S.atg[a] = -1;
    S.asp[a] = Math.floor((S.akd[a] === K_SWARMER ? SWARMER.speed : WALKER.speed) * FP / 20); S.alive++;
  }
}

/**
 * benchResim({ window, reps, now }) → { ms (one deepest rollback, averaged over `reps`), worst (the slowest of 10 batches, a rollback),
 *   ticks, aliens, reps }. `now` = a stopwatch in ms (performance.now — a coarse one is fine: the whole batch is timed, not one rollback).
 */
export function benchResim({ window = NET.rollback, reps = 300, now = () => performance.now(), gadgets = false } = {}) {
  const base = crowdedState(7, { gadgets }), P = createState(), snaps = [], inp = new Uint8Array(MAX_TROOPERS);
  for (let i = 0; i <= window; i++) snaps.push(createState());
  for (let i = 0; i < 40; i++) { for (let s = 0; s < MAX_TROOPERS; s++) inp[s] = packInput((i + s * 4) % 16); stepInto(base, inp); }   // (shots in the air, everything moving)
  const batch = Math.max(1, Math.floor(reps / 10));
  let total = 0, worst = 0, done = 0;
  for (let b = 0; b < 10; b++) {
    const t0 = now();
    for (let r = 0; r < batch; r++) {
      copyState(P, base);                                                   // the snapshot restored
      for (let k = 0; k < window; k++) {
        copyState(snaps[k], P);                                             // … every tick's own snapshot kept again
        for (let s = 0; s < MAX_TROOPERS; s++) inp[s] = packInput((k + r + s * 4) % 16);
        stepInto(P, inp);
      }
    }
    const ms = now() - t0;
    total += ms; done += batch;
    if (ms / batch > worst) worst = ms / batch;
  }
  return { ms: total / done, worst, ticks: window, aliens: P.alive, reps: done };
}
