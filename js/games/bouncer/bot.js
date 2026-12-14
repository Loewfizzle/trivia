// THE BOUNCER — THE BOTS (B1 — docs/bouncer.md "THE SIM"): players made of a human's limits, for THE SIM (scripts/bouncer-sim.mjs) and
// THE LAB's ?bot=. PURE + INTEGERS ONLY (ticks, percents, per-mille): a bot's own dice are seeded — the same bot on the same seed plays
// the same run. A bot reads only what a player sees: the party at the rope, the sign, the star, the traits.
//
//   a READING TIME (B2a-FIX 2 — ticks AT THE ROPE, the shift clock running: rookie ≈ 1.6 s a guest, casual ≈ 1.1 s, decent ≈ 0.8 s): its
//     base ± a jitter, + for a combined rule, a pair, a brand-new sign, a dark sign; shorter when the party could be read on its way up
//     (`pre` — never under a brand-new sign);
//   a READ ERROR (per mille a guest) that GROWS with the rule's complexity (a combined rule, a pair, a new sign, a dark sign, SAME AS LAST);
//   a MEMORY for BANNED TONIGHT (percent; it fades with every guest since the flash) + a chance to fall for a DECOY;
//   an eye for the VIP's star; a THUMB's tap-rate limit (`gap`); and THE SQUEEZE: with the shift clock nearly out they hurry (down to
//     `fast` percent of their read) and the hurry costs accuracy (up to `panic`).
import { seedRng, nextRng } from '../lightsout/rng.js';
import { IN_NONE, IN_AWAY, IN_LET } from './tuning.js';
import { passes, mainItem, ruleTerms, ruleSame, banMatch, LM, F_PAIR, F_VIP_A, F_VIP_B, F_BAN_M } from './night.js';
import { PH_WAIT, PH_RULE } from './engine.js';

/** every number a whole one: ticks (rt, jit, term, pair, sw, dark, gap) · percent (pre, fast, mem, vip, decoy, panic, the err… adds) · per mille (err) */
export const SKILLS = Object.freeze({
  ace: { rt: 30, jit: 4, term: 5, pair: 6, sw: 6, dark: 2, pre: 18, fast: 62, err: 1, errTerm: 50, errPair: 50, errFresh: 120, errDark: 80, errSame: 120, mem: 99, fade: 1, vip: 99, decoy: 1, panic: 30, gap: 8 },
  sharp: { rt: 39, jit: 6, term: 7, pair: 8, sw: 8, dark: 3, pre: 15, fast: 62, err: 4, errTerm: 60, errPair: 60, errFresh: 150, errDark: 100, errSame: 150, mem: 97, fade: 2, vip: 98, decoy: 3, panic: 38, gap: 9 },
  decent: { rt: 48, jit: 9, term: 9, pair: 10, sw: 10, dark: 4, pre: 12, fast: 64, err: 9, errTerm: 70, errPair: 70, errFresh: 180, errDark: 120, errSame: 180, mem: 92, fade: 5, vip: 95, decoy: 8, panic: 45, gap: 10 },
  casual: { rt: 66, jit: 13, term: 11, pair: 12, sw: 12, dark: 5, pre: 8, fast: 66, err: 10, errTerm: 80, errPair: 80, errFresh: 200, errDark: 140, errSame: 200, mem: 85, fade: 8, vip: 90, decoy: 14, panic: 50, gap: 11 },
  rookie: { rt: 96, jit: 18, term: 13, pair: 15, sw: 15, dark: 6, pre: 4, fast: 68, err: 15, errTerm: 90, errPair: 90, errFresh: 220, errDark: 160, errSame: 220, mem: 75, fade: 12, vip: 82, decoy: 22, panic: 50, gap: 13 },
});
export const SKILL_IDS = Object.freeze(['ace', 'sharp', 'decent', 'casual', 'rookie']);
/** THE MACHINE (never in a table of people): a perfect reader with a 0.3 s read — the proof that the run is endless (it meets the ceiling) */
export const MACHINE = Object.freeze({ rt: 18, jit: 0, term: 0, pair: 0, sw: 0, dark: 0, pre: 0, fast: 100, err: 0, errTerm: 0, errPair: 0, errFresh: 0, errDark: 0, errSame: 0, mem: 1000, fade: 0, vip: 100, decoy: 0, panic: 0, gap: 8 });

export function createBot(skill = 'decent', seed = 1) {
  const S = typeof skill === 'string' ? (skill === 'machine' ? MACHINE : SKILLS[skill] || SKILLS.decent) : skill;
  return { S, x: seedRng((seed ^ 0x626f74) >>> 0), g: -1, ci: -1, at: 0, side: IN_NONE, last: -1000, seen: 0 };
}
export function resetBot(B, seed) { B.x = seedRng((seed ^ 0x626f74) >>> 0); B.g = -1; B.ci = -1; B.at = 0; B.side = IN_NONE; B.last = -1000; B.seen = 0; return B; }

const roll = (B, n) => { B.x = nextRng(B.x); return B.x % n; };

/** the bot looks at the party AT THE ROPE and decides WHEN it will tap and WHAT (once a party: a rule never changes under a guest) */
function plan(B, R) {
  const S = B.S, N = R.N, i = R.i, m = i & LM, f = N.gF[m], rule = R.rule, pair = (f & F_PAIR) !== 0;
  const prev = i > 0 ? mainItem(N, N.gP0[(i - 1) & LM]) : -1;
  // ---- how hard is this read
  const terms = ruleTerms(rule);
  const hard = 100 + (terms - 1) * S.errTerm + (pair ? S.errPair : 0) + (R.fresh ? S.errFresh : 0) + (R.dark ? S.errDark : 0) + (ruleSame(rule) ? S.errSame : 0);
  // ---- when: the reading time (three dice = a bell), from the moment the party stands at the rope
  let rt = S.rt + roll(B, S.jit * 2 + 1) + roll(B, S.jit * 2 + 1) + roll(B, S.jit * 2 + 1) - S.jit * 3;
  rt += (terms - 1) * S.term + (pair ? S.pair : 0) + (R.fresh ? S.sw : 0) + (R.dark ? S.dark : 0) + (ruleSame(rule) ? S.term : 0);
  if (!R.fresh && B.seen) rt -= Math.floor(rt * S.pre / 100);   // read a little on their way up (never under a brand-new sign)
  if (rt < 9) rt = 9;
  // ---- THE SQUEEZE (a human's speed–accuracy trade): the shift clock nearly out — they hurry, down to their fastest read (`fast`
  // percent of it), and the hurry costs accuracy (the square of how hard they were squeezed, up to `panic`). Faster than even that
  // they can not read: the clock runs out first.
  const left = R.clk - 2, min = Math.floor(rt * S.fast / 100);
  let errPm = Math.floor(S.err * hard / 100);
  if (rt > left) {
    if (min <= left) {
      const sq = Math.floor((rt - left) * 100 / (rt - min + 1));
      if (S.panic * 10 > errPm) errPm += Math.floor((S.panic * 10 - errPm) * sq * sq / 10000);
      rt = left > 1 ? left : 1;
    } else rt = min;
  }
  // ---- what: each guest read by the rule (a read flips by the error), the star seen, the troublemaker remembered, a decoy feared
  let let1 = 1;
  for (let k = 0; k < (pair ? 2 : 1); k++) {
    const p = k ? N.gP1[m] : N.gP0[m], t = k ? N.gT1[m] : N.gT0[m], vip = (f & (k ? F_VIP_B : F_VIP_A)) !== 0;
    let ok = passes(N, rule, p, prev);
    if (roll(B, 1000) < errPm) ok ^= 1;
    if (vip && roll(B, 100) < S.vip) ok = 1;
    if (k === 0 && (f & F_BAN_M)) { const mem = S.mem - Math.floor(i * S.fade / 100); if (roll(B, 100) < mem) ok = 0; }
    else if (N.nban) {
      let decoy = false;
      for (let j = 0; j < N.nban; j++) if (banMatch(N, j, t) === 1) decoy = true;
      if (decoy && roll(B, 100) < S.decoy) ok = 0;
    }
    if (!ok) let1 = 0;
  }
  B.side = let1 ? IN_LET : IN_AWAY;
  B.at = R.t + rt;
  B.g = i; B.ci = R.ci; B.seen = 1;
}

/** the bot's input for the NEXT tick of a run (call it once a tick, before `tick(R, inp)`) */
export function botInput(B, R) {
  if (R.ph !== PH_WAIT) { if (R.ph === PH_RULE) B.ci = -2; return IN_NONE; }
  if (B.g !== R.i) plan(B, R);
  if (R.t + 1 < B.at || R.t + 1 - B.last < B.S.gap) return IN_NONE;
  B.last = R.t + 1;
  return B.side;
}
