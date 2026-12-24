// BOT BLITZ — THE COURSE (docs/botblitz.md "THE COURSE"): every beat (2.75 s of causeway: a gate pair, or none, + what stands before it) is a PURE function of
// (seed, index) — built alone, in any order, on the phone and on the server, so P3's endless sectors plug in here. All randomness: core/rng.js.
import { hashString, rngFrom } from '../../core/rng.js';
import { ADD, SUB, MUL, DIV, GUN, RIFLE, MINIGUN, GATE_FIRST, GATE_EVERY, WALL_BACK, BLOB, SNATCHER, TRIPOD, ROGUES, WALL, POD, STRAY, SN, TR, POD_W, STRAY_W, ROCKETS, ARC, SHIELD, MAG } from './tuning.js';

/** P1's course (gates only, nothing to shoot): fixed in the tests, now started from one */
export const TEST_SEED = 'bb-test-1';
/** the lab's course (~2 min): everything, in order */
export const TOUR_SEED = 'bb-test-2';
/** the speed proofs' courses: a × pair every time · the same with every enemy + pod on the screen */
export const STRESS_SEED = 'bb-stress', COMBAT_SEED = 'bb-stress-combat';
/** a course of ONE enemy: ONLY + its internal id (tuning.js#ENEMIES) */
export const ONLY = 'bb-only-';

// ---- what a table's line is made of. A thing: { k, x, back (FP before the pair's line), w, n (HP / count), v (what it gives) }
const MID = 9900, EDGE = 3900;
const blob = (x, n, w = 1300, back = MID) => ({ k: BLOB, x, back, w, n });
const blobWall = (n, back = MID) => blob(0, n, 4200, back);
const rogues = (x, n, back = 2000) => ({ k: ROGUES, x, back, w: 0, n });
const snatcher = (x, n, back = MID) => ({ k: SNATCHER, x, back, w: SN.w, n });
const tripod = (x, n, gift, back = MID) => ({ k: TRIPOD, x, back, w: TR.w, n, v: gift });
const pod = (x, n, special, back = MID) => ({ k: POD, x, back, w: POD_W, n, v: special });
const stray = (side, v, back = MID) => ({ k: STRAY, x: side * EDGE, back, w: STRAY_W, n: 0, v });
const wall = (side, n) => ({ k: WALL, x: side * 2250, back: WALL_BACK, w: 2250, n });
const pair = (l, r, up = 0, ...things) => ({ l, r, up, things });
const only = (...things) => ({ l: null, r: null, up: 0, things });
const freeze = o => { for (const k of Object.keys(o)) if (o[k] && typeof o[k] === 'object') freeze(o[k]); return Object.freeze(o); };

const T1 = freeze([
  [[ADD, 15], [ADD, 5]], [[MUL, 2], [ADD, 40]], [[MUL, 2], [ADD, 40]], [[ADD, 20], [DIV, 5]], [[SUB, 60], [SUB, 20]], [[MUL, 2], [ADD, 90]], [[DIV, 3], [ADD, 80]],
  [[MUL, 3], [ADD, 500]], [[ADD, 600], [MUL, 4]], [[ADD, 732], [DIV, 2]], [[DIV, 8], [DIV, 20]], [[SUB, 500], [DIV, 5]], [[DIV, 9], [SUB, 99]], [[SUB, 18], [DIV, 9]],
  [[ADD, 7], [MUL, 2]], [[ADD, 25], [MUL, 4]], [[MUL, 3], [ADD, 60]], [[SUB, 80], [DIV, 2]], [[DIV, 6], [SUB, 45]], [[SUB, 12], [DIV, 8]], [[SUB, 25], [DIV, 9]],
].map(([l, r]) => pair(l, r)));
export const TEST_ROWS = T1.length;

/** THE TOUR: what each beat is there to show */
const T2 = freeze([
  // the safe opening, from ONE bot
  pair([ADD, 2], [ADD, 3]),                                             //  1
  pair([ADD, 4], [MUL, 2]),                                             //  2
  pair([ADD, 6], [ADD, 5]),                                             //  3
  pair([ADD, 8], [ADD, 12], 0, stray(-1, 5)),                           //  4  strays by the rail
  // GUN vs BOTS, then the pairs
  pair([GUN, RIFLE, ADD, 20], [MUL, 2]),                                //  5
  pair([SUB, 10], [ADD, 20]),                                           //  6
  pair([SUB, 20], [DIV, 3], 22),                                        //  7  two bad ones: shoot the one you take down a level
  pair([ADD, 20], [MUL, 2], 40),                                        //  8  … and a good one up: ×2 → ×3
  pair([ADD, 25], [MUL, 3], 0, wall(1, 60)),                            //  9  THE VAULT: ×3 behind a wall
  // THE BLOB alone: a clump to go round, then a wall to shoot
  pair([DIV, 2], [ADD, 30], 0, blob(0, 80, 1500)),                      // 10
  only(blobWall(150, 4000)),                                            // 11
  pair([DIV, 2], [ADD, 40], 60),                                        // 12
  // ROCKETS + what they are for
  only(pod(0, 40, ROCKETS)),                                            // 13
  pair([DIV, 3], [ADD, 50], 0, blob(-1900, 160, 1700, 16000), blob(1900, 160, 1700, 8000)), // 14
  only(blobWall(320, 6000)),                                            // 15
  // THE SNATCHER alone
  pair([ADD, 60], [MUL, 2], 160, stray(1, 15)),                         // 16
  only(snatcher(-1500, 420, 14000)),                                    // 17
  pair([SUB, 60], [ADD, 50]),                                           // 18
  pair([SUB, 80], [ADD, 60]),                                           // 19
  only(),                                                               // 20
  // THE ARC + THE TRIPOD it is for
  pair([ADD, 60], [DIV, 2], 120, pod(1600, 70, ARC)),                   // 21
  only(tripod(-2900, 1500, 120, 12000)),                                // 22
  pair([DIV, 2], [ADD, 70]),                                            // 23
  pair([ADD, 80], [SUB, 90], 200),                                      // 24
  only(),                                                               // 25
  // MINIGUN vs BOTS
  pair([MUL, 2], [GUN, MINIGUN, ADD, 150]),                             // 26
  // THE ROGUES alone, then with a SHIELD
  only(rogues(-800, 260)),                                              // 27
  pair([MUL, 2], [ADD, 90], 420, pod(-1700, 160, SHIELD)),              // 28
  only(rogues(1200, 420), blobWall(420, 12000)),                        // 29
  // MAG-PULL: strays on both rails
  pair([ADD, 100], [DIV, 3], 300, pod(0, 160, MAG, 14000)),             // 30
  only(stray(-1, 20, 15000), stray(1, 20, 11000), stray(-1, 15, 6000), stray(1, 15, 2000)), // 31
  pair([ADD, 120], [MUL, 3], 0, wall(1, 420)),                          // 32
  // THE MIXES
  only(blob(-2300, 160, 1700, 15000), blob(2300, 160, 1700, 6000), stray(1, 20, 14000)),    // 33
  pair([SUB, 200], [DIV, 2], 420, pod(1900, 260, ROCKETS)),             // 34
  only(snatcher(1500, 1500, 14000), blobWall(300, 3000)),               // 35
  pair([ADD, 150], [DIV, 3], 420),                                      // 36
  only(rogues(-1500, 420)),                                             // 37
  pair([DIV, 2], [MUL, 2], 500, pod(-1800, 300, ARC)),                  // 38
  only(tripod(2900, 4200, 200, 14000)),                                 // 39
  pair([ADD, 150], [SUB, 300], 500),                                    // 40
  only(blobWall(420, 12000), rogues(0, 420)),                           // 41
  pair([DIV, 4], [DIV, 3], 700),                                        // 42
  pair([ADD, 200], [MUL, 2], 0, wall(1, 900)),                          // 43
  only(snatcher(-1500, 2600, 14000), rogues(1500, 700)),                // 44
]);
export const TOUR_ROWS = T2.length;

const at = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));
const bad = (rand, i) => (at(rand, 0, 99) < 45 ? [DIV, at(rand, 2, 3 + Math.floor(i / 12))] : [SUB, at(rand, 1, 5) * (2 + i)]);
const good = (rand, i) => (at(rand, 0, 99) < 34 ? [MUL, at(rand, 0, 99) < 80 ? 2 : 3] : [ADD, at(rand, 2, 6) * (3 + i)]);
/** what a beat's target can take: about what an army that kept up shoots in a second and a bit */
const might = i => 10 + 4 * i + Math.floor(i * i / 3);
/** the opening's four pairs: whatever you take, ten or more bots come out of them */
function opening(rand, i) {
  const two = i === 0 ? [[ADD, at(rand, 2, 3)], [ADD, at(rand, 2, 4)]] : i === 1 ? [[MUL, 2], [ADD, at(rand, 3, 5)]] : i === 2 ? [[ADD, at(rand, 6, 9)], [ADD, at(rand, 6, 8)]] : [[ADD, at(rand, 8, 14)], [MUL, 2]];
  return at(rand, 0, 1) ? pair(two[0], two[1]) : pair(two[1], two[0]);
}
/** one enemy for beat `i`; the two that stay with you come at beats of their own, so one at a time */
function foe(rand, i, kind) {
  const m = might(i), s = at(rand, 0, 1) ? 1 : -1;
  if (kind === SNATCHER) return [snatcher(s * 1500, m * 5, 14000)];
  if (kind === TRIPOD) return [tripod(s * TR.side, m * 9, 20 + 5 * i, 14000)];
  if (kind === ROGUES) return [rogues(s * at(rand, 0, 1800), m)];
  return at(rand, 0, 2) ? [blob(s * at(rand, 0, 2600), m, at(rand, 1300, 1900))] : [blobWall(m)];
}
/** a drawn beat (P2: a PLAIN ramp, not a fair one — P3's generator replaces it): later = more of everything that takes */
function drawn(seed, i) {
  const rand = rngFrom(hashString(`${seed}:${i}`));
  if (i < 4) return opening(rand, i);
  const hard = Math.min(100, (i - 4) * 3), up = at(rand, 0, 99) < 55 ? might(i) : 0, r = at(rand, 0, 99), s = at(rand, 0, 1) ? 1 : -1, things = [];
  // the guns: a RIFLE choice at beat 7, a MINIGUN one at 17, both again every eight beats for who took the bots
  if (i === 6 || i === 16 || (i > 16 && i % 8 === 0)) { const g = [GUN, i < 16 ? RIFLE : MINIGUN, ADD, 10 + 4 * i], b = [MUL, 2]; return s > 0 ? pair(g, b) : pair(b, g); }
  if (i > 9 && i % 9 === 2) return only(...foe(rand, i, SNATCHER));
  if (i > 12 && i % 9 === 6) return only(...foe(rand, i, TRIPOD));
  if (i > 6 && r < 12) { const big = [MUL, 3], small = [ADD, 5 + 2 * i]; return s > 0 ? pair(small, big, 0, wall(1, might(i))) : pair(big, small, 0, wall(-1, might(i))); }
  if (r < 34 + Math.floor(hard / 4)) things.push(...foe(rand, i, i > 8 && at(rand, 0, 1) ? ROGUES : BLOB));
  else if (r > 84) things.push(pod(s * at(rand, 0, 2000), Math.floor(might(i) / 2) + 6, at(rand, ROCKETS, MAG)));
  if (at(rand, 0, 99) < 26) things.push(stray(at(rand, 0, 1) ? 1 : -1, 5 * at(rand, 1, 4), at(rand, 5000, 15000)));
  const two = i > 6 && at(rand, 0, 99) < 8 + Math.floor(hard / 3), a = two ? bad(rand, i) : good(rand, i), b = two || at(rand, 0, 99) < 45 + Math.floor(hard / 3) ? bad(rand, i) : good(rand, i);
  return s > 0 ? pair(a, b, up, ...things) : pair(b, a, up, ...things);
}
/** a course of only one enemy: the safe opening, then it, every other beat, a little more each time */
function lone(seed, i) {
  const id = seed.slice(ONLY.length), rand = rngFrom(hashString(`${seed}:${i}`)), kind = { blob: BLOB, snatcher: SNATCHER, tripod: TRIPOD, rogues: ROGUES }[id] || BLOB, stays = kind === SNATCHER || kind === TRIPOD;
  if (i < 3) return opening(rand, i);
  if ((i - 3) % (stays ? 5 : 2)) return pair([ADD, 10 + 3 * i], [ADD, 14 + 2 * i]);
  return kind === BLOB && i % 4 === 1 ? only(blobWall(might(i))) : only(...foe(rand, i, kind));
}
const STAGE = freeze(pair([MUL, 3], [MUL, 3], 9000, blob(-2600, 2000, 1500, 15000), blob(2600, 2000, 1500, 5000), pod(0, 900, MAG, 9000), stray(1, 1, 12000), stray(-1, 1, 3000), rogues(0, 900, 8000)));
function combat(i) { return i % 5 === 1 ? { ...STAGE, things: [...STAGE.things, snatcher(-1500, 90000, 14000), tripod(2900, 90000, 1, 14000)] } : i % 3 === 2 ? { ...STAGE, l: [GUN, MINIGUN, MUL, 3], things: [...STAGE.things, wall(-1, 900)] } : STAGE; }

/** beat `i` (0 …) of a seed's course → { i, y (its line, FP), l: [op, n, …] | null, r, up (what a shoot-up takes, HP; 0 = none), things } */
export function rowAt(seed, i) {
  const g = seed === STRESS_SEED ? pair([MUL, 2], [MUL, 2]) : seed === COMBAT_SEED ? combat(i) : seed === TEST_SEED && i < T1.length ? T1[i] : seed === TOUR_SEED && i < T2.length ? T2[i] : seed.startsWith(ONLY) ? lone(seed, i) : drawn(seed, i);
  return { i, y: GATE_FIRST + i * GATE_EVERY, l: g.l, r: g.r, up: g.up, things: g.things };
}
