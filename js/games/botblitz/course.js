// BOT BLITZ — THE COURSE (P1 — docs/botblitz.md "THE COURSE"): every gate pair is a PURE function of (seed, index) — built alone, in any order, on the phone
// and on the server, so P3's endless sectors plug in here. All randomness: core/rng.js, hashString(seed + ':' + index).
import { hashString, rngFrom } from '../../core/rng.js';
import { ADD, SUB, MUL, DIV, GATE_FIRST, GATE_EVERY } from './tuning.js';

/** the lab's fixed course (about a minute): what each pair is there to show */
export const TEST_SEED = 'bb-test-1';
/** the speed proof's course: 300 bots and a × pair every time, for ever */
export const STRESS_SEED = 'bb-stress';
const T = Object.freeze([
  [[ADD, 15], [ADD, 5]],      //  1  10 → 25
  [[MUL, 2], [ADD, 40]],      //  2  + beats × while the army is small: 65 (× = 50)
  [[MUL, 2], [ADD, 40]],      //  3  the SAME pair again, now × wins: 130 (+ = 105) — the order is the choice
  [[ADD, 20], [DIV, 5]],      //  4  THE ÷ TRAP
  [[SUB, 60], [SUB, 20]],     //  5  two bad ones: take the smaller
  [[MUL, 2], [ADD, 90]],      //  6  130 → 260
  [[DIV, 3], [ADD, 80]],      //  7  → 340: past the 300 bodies
  [[MUL, 3], [ADD, 500]],     //  8  → 1,020
  [[ADD, 600], [MUL, 4]],     //  9  → 4,080: the number keeps counting
  [[ADD, 732], [DIV, 2]],     // 10  → 4,812
  [[DIV, 8], [DIV, 20]],      // 11  → 601: the bill
  [[SUB, 500], [DIV, 5]],     // 12  ÷ is the kinder one now: 120 (− = 101)
  [[DIV, 9], [SUB, 99]],      // 13  → 21
  [[SUB, 18], [DIV, 9]],      // 14  → 3: nearly gone
  [[ADD, 7], [MUL, 2]],       // 15  → 10
  [[ADD, 25], [MUL, 4]],      // 16  → 40
  [[MUL, 3], [ADD, 60]],      // 17  → 120
  [[SUB, 80], [DIV, 2]],      // 18  → 60
  [[DIV, 6], [SUB, 45]],      // 19  → 15
  [[SUB, 12], [DIV, 8]],      // 20  → 3
  [[SUB, 25], [DIV, 9]],      // 21  nobody comes through this one
].map(r => Object.freeze(r.map(g => Object.freeze(g)))));
export const TEST_ROWS = T.length;

const at = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));
/** a drawn pair (P1: a plain ramp — P2 + P3 tune it with the enemies and the sectors): later = a bad pair more often + bigger losses */
function drawn(seed, i) {
  const rand = rngFrom(hashString(`${seed}:${i}`)), hard = Math.min(100, i * 3);
  const good = () => (at(rand, 0, 99) < 40 ? [MUL, at(rand, 2, 3)] : [ADD, at(rand, 1, 6) * (5 + i)]);
  const bad = () => (at(rand, 0, 99) < 45 ? [DIV, at(rand, 2, 3 + Math.floor(hard / 25))] : [SUB, at(rand, 1, 6) * (5 + 2 * i)]);
  const two = i > 3 && at(rand, 0, 99) < 10 + Math.floor(hard / 2), a = two ? bad() : good(), b = two || at(rand, 0, 99) < 35 + Math.floor(hard / 3) ? bad() : good();
  return at(rand, 0, 1) ? [a, b] : [b, a];
}
/** pair `i` (0 …) of a seed's course → { i, y (its line, FP), l: [op, n], r: [op, n] } */
export function rowAt(seed, i) {
  const g = seed === STRESS_SEED ? [[MUL, 2], [MUL, 2]] : seed === TEST_SEED && i < T.length ? T[i] : drawn(seed, i);
  return { i, y: GATE_FIRST + i * GATE_EVERY, l: g[0], r: g[1] };
}
