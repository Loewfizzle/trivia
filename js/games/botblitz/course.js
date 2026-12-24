// BOT BLITZ — THE COURSE (docs/botblitz.md "THE COURSE"): every beat (2.75 s of causeway: a gate pair, or none, + what stands before it) is a PURE function of
// (seed, index) — any order, the same beat, on the phone and on the server. All randomness: core/rng.js. A course is written for an EXPECTED army that it works out
// from its own pairs: it never sees the player's.
import { hashString, rngFrom } from '../../core/rng.js';
import { ADD, SUB, MUL, DIV, GUN, PISTOL, RIFLE, MINIGUN, GATE_FIRST, GATE_EVERY, BLOB, SNATCHER, TRIPOD, ROGUES, ROCK, POD, STRAY, ROCK_LANES, ROCK_W, ROCK_AT, ROCK_V, SN, TR, POD_W, STRAY_W, ROCKETS, ARC, SHIELD, MEGA, LASER, LZ, cutAt, ZONES_N, LANE_HALF, COLS, LIT, COUNT_MAX, worthAt } from './tuning.js';
import { applyGate, approach, isLive, div, halfWidth, reachOf, rateOf, speedAt } from './army.js';

/** P1's course (gates only, nothing to shoot): fixed in the tests, now started from one */
export const TEST_SEED = 'bb-test-1';
/** the lab's course (~2 min): everything, in order */
export const TOUR_SEED = 'bb-test-2';
/** the speed proofs' courses: a × pair every time · the same with every enemy + pod on the screen */
export const STRESS_SEED = 'bb-stress', COMBAT_SEED = 'bb-stress-combat';
/** a course of ONE enemy: ONLY + its internal id (tuning.js#ENEMIES), `rock` or `laser` */
export const ONLY = 'bb-only-';

// ---- what a beat is made of. A thing: { k, x, back (FP before the pair's line), w, n (its number), v (what it gives) }
const MID = 9900, EDGE = 3900;
const blob = (x, n, w = 1300, back = MID) => ({ k: BLOB, x, back, w, n });
const blobWall = (n, back = MID) => blob(0, n, 4200, back);
const rogues = (x, n, back = 2000) => ({ k: ROGUES, x, back, w: 0, n });
const snatcher = (x, n, back = 14000) => ({ k: SNATCHER, x, back, w: SN.w, n });
const tripod = (x, n, gift, back = 14000) => ({ k: TRIPOD, x, back, w: TR.w, n, v: gift });
const pod = (x, n, special, back = MID) => ({ k: POD, x, back, w: POD_W, n, v: special });
const stray = (side, v, back = MID) => ({ k: STRAY, x: side * EDGE, back, w: STRAY_W, n: 0, v });
/** beat `i`'s line · how fast the army rolls as it comes to it */
export const lineOf = i => GATE_FIRST + i * GATE_EVERY;
export const speedOf = i => speedAt(lineOf(i) - LIT);
/** a rock in lane 0 – 3 that meets the army `back` before the line of beat `i` (it starts further on + rolls at it); v: gold — stray bots, or −a special */
const rock = (lane, n, back, v = 0, i = 0) => ({ k: ROCK, x: ROCK_LANES[lane], back: back - div(ROCK_AT * ROCK_V, speedOf(i) + ROCK_V), w: ROCK_W, n, v });
/** a laser gate: its gap's middle, half its width, how fast it slides (0 = still) + how far to each side it may (n: nothing to shoot) */
const laser = (x, w, v = 0, far = 0, back = MID) => ({ k: LASER, x, back, w, n: 0, v, far });
const pair = (l, r, ...things) => ({ l, r, things });
const only = (...things) => ({ l: null, r: null, things });
const freeze = o => { for (const k of Object.keys(o)) if (o[k] && typeof o[k] === 'object') freeze(o[k]); return Object.freeze(o); };

const T1 = freeze([
  [[ADD, 15], [ADD, 5]], [[MUL, 2], [ADD, 40]], [[MUL, 2], [ADD, 40]], [[ADD, 20], [DIV, 5]], [[SUB, 60], [SUB, 20]], [[MUL, 2], [ADD, 90]], [[DIV, 3], [ADD, 80]],
  [[MUL, 3], [ADD, 500]], [[ADD, 600], [MUL, 4]], [[ADD, 732], [DIV, 2]], [[DIV, 8], [DIV, 20]], [[SUB, 500], [DIV, 5]], [[DIV, 9], [SUB, 99]], [[SUB, 18], [DIV, 9]],
  [[ADD, 7], [MUL, 2]], [[ADD, 25], [MUL, 4]], [[MUL, 3], [ADD, 60]], [[SUB, 80], [DIV, 2]], [[DIV, 6], [SUB, 45]], [[SUB, 12], [DIV, 8]], [[SUB, 25], [DIV, 9]],
].map(([l, r]) => pair(l, r)));
export const TEST_ROWS = T1.length;

// ---- THE PLAN: what each beat is (the owner's add-on, P2). G = ×2 | +N · P = ÷2 | −N (what a × gave is paid back) · E = an easy pair · K = an easy one with
//      a deadly side · f = a SMALL − that a committed army turns blue · B = by the expected army, G or P · R = rocks alone · e = rocks over an easy pair · F = a crowd · S = a saucer or a walker · o = a pod + strays
//      · L = a laser gate alone · l = one before a tricky pair · M = the pair after a MEGA BOT pod: a BIGGER − he can turn, against a ÷ (without him: B)
//      · g = RIFLE | ×2 · m = MINIGUN | +N · 0 – 3 = the safe opening · D = both sides cost: ÷ k | a − as big as a GREAT army can carry (P3A, the late ramp) · T = the mothership's stop · _ = the empty beat after a ride
//      (THEN: the tour's own tail, after its last beat)
const THEN = ['GPRfmFPloM', 'GPSKeFfloB'];
/** THE TOUR (~2 min): each new thing alone first, then the mixes */
const TOUR = '0123gGREPFGfoSoLmFGoSoMKGfRFleGmPSoKRFl';
export const TOUR_ROWS = TOUR.length;
export const roleOf = (seed, i) => (seed !== TOUR_SEED ? planAt(seed, i).plan : i < TOUR.length ? TOUR[i] : THEN[div(i - TOUR.length, 10) % 2][(i - TOUR.length) % 10]);
/** the army the course would like to be written for at beat `i`: 75 at 0:25 · 175 at 1:00 · 390 at 2:00 · 1,000 at 4:00 */
const curve = i => 30 + 5 * i + div(i * i, 14);
/** how far apart the two results of a tricky pair are (%): a wrong pick COSTS MORE as the run goes on (P3A, the owner) — never under GAP_MIN */
export const gapAt = i => (i < 26 ? 25 : i < 60 ? 32 : 38);
export const GAP_MIN = 10;
/** of a hundred tricky pairs so many are won by the + / − side when it is shot well: half at first, more as the run goes on (P3A, the owner: the locked gate is the wrong one 55 % of the time early, never over ~62) */
export const liveWins = i => (i < 22 ? 55 : i < 44 ? 58 : 61);

const at = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));
/** a round number: ones under 10, fives under 100, tens under 500, fifties past it */
const round = n => { const s = n < 10 ? 1 : n < 100 ? 5 : n < 500 ? 10 : 50; return Math.max(1, div(n + div(s, 2), s) * s); };
/** what a gate leaves an army of `a` once `f` was shot into it */
export function after(a, [op, n], f) { if (!isLive(op)) return applyGate(a, op, n); const v = a + (op === ADD ? n : -n) + f; return v < 1 ? 0 : Math.min(COUNT_MAX, v); }
/** what an army of `a` with the RIFLE shoots into the gate it faces at beat `i` */
export const fireAt = (a, i, g = RIFLE) => approach(Math.max(1, a), g, speedOf(i)).face * worthAt(i);
/** a tricky pair for an army of `a`: a locked side (× or ÷ `k`) against a + or − that `flip`s (it loses as printed + wins shot well) or not → [locked, live] */
function tricky(a, i, op, k, flip) {
  const f = fireAt(a, i), L = applyGate(a, op, k), g = flip ? div(gapAt(i) * 140, 100) : gapAt(i); let best = null, cost = 1e9;
  // (every round number there is: the one whose gap after full fire is nearest to what this part of the course asks for)
  for (let n = 1; n <= 2 * a + f + 60; n += n < 10 ? 1 : n < 100 ? 5 : n < 500 ? 10 : 50) {
    const live = [op === MUL ? ADD : SUB, n], printed = after(a, live, 0), shot = after(a, live, f), d = 100 * Math.abs(shot - L) / Math.max(1, Math.min(shot, L));
    if (Math.abs(shot - L) * 100 < GAP_MIN * Math.min(shot, L) || shot < 1 || (flip ? !(printed < L && shot > L) : !(shot < L))) continue;
    const c = Math.abs(d - g); if (c < cost) { cost = c; best = live; }
  }
  return best && cost < 30 ? [[op, k], best] : null;
}
/** A FLIPPABLE RED (P2B): a small − that an army of `a`, facing it from the moment it lights, turns blue with a little time to spare (FLIP_K % of what it can shoot) */
const FLIP_K = 84, small = (a, i, g) => { const f = fireAt(a, i, g), n = round(div(f * FLIP_K, 100)); return n * 100 <= f * 88 ? n : Math.max(1, n - (n <= 10 ? 1 : n <= 100 ? 5 : n <= 500 ? 10 : 50)); };
/** the opening's four pairs: whatever you take, ten or more bots come out of them */
function opening(rand, i) {
  return i === 0 ? [[ADD, 1], [ADD, 2]] : i === 1 ? [[MUL, 2], [ADD, at(rand, 2, 3)]] : i === 2 ? [[ADD, at(rand, 2, 3)], [ADD, at(rand, 4, 5)]] : [[ADD, 5], [ADD, 3]];
}
/** a rock's number by the expected army: ~7 at 10 · ~32 at 100 · ~50 at 300, never over 80 — and a tenth more from the 2nd minute on */
export const rockN = (a, i = 0) => div((i < 22 ? 100 : 110) * (a < 100 ? 7 + div(25 * Math.max(0, a - 10), 90) : a < 300 ? 32 + div(18 * (a - 100), 200) : Math.min(80, 50 + div(a - 300, 40))), 100);
/** about one in five is GOLD: a small number (what an army that faces it can really shoot before it arrives) and something inside */
function gold(rand, a) { if (at(rand, 0, 4)) return 0; const s = at(rand, 0, 4); return s < 3 ? round(3 + div(a, 14)) : s === 3 ? -ROCKETS : at(rand, 0, 1) ? -SHIELD : -ARC; }
/** `most` abreast at one place, in lanes of their own */
function abreast(rand, a, most, back, i) {
  const n = at(rand, 1, most), first = at(rand, 0, 3), L = [];
  for (let j = 0; j < n; j++) { const v = gold(rand, a), lane = (first + j * (n === 2 && at(rand, 0, 1) ? 2 : 1)) % 4, m = Math.max(4, div(rockN(a, i) * at(rand, 85, 118), 100)); L.push(rock(lane, v ? Math.max(4, Math.min(50, div(m * at(rand, 40, 55), 100))) : m, back, v, i)); }
  return L.filter((T, j) => L.findIndex(q => q.x === T.x) === j);
}
/** ROCKS ALONE: three waves between two pairs, all of them home before the next pair lights up (≤ 6 in all) */
function rocks(rand, a, i) {
  const most = i < 12 ? 1 : i < 30 ? 2 : 3, W = [], room = [15000, 6000, -3000];
  for (let j = 0; j < 3; j++) W.push(...abreast(rand, a, Math.min(most, 6 - W.length - (2 - j)), room[j], i));
  return W;
}
/** how much more a crowd holds later (%) — from about 4:20 on faster and faster: nobody runs for ever */
const hard = i => div(Math.min(200, 100 + 2 * Math.max(0, i - 12)) * (100 + 8 * Math.max(0, i - 95)), 100);
/** the crowd: a clump to go round, a wall to shoot down, or the ones that run at you */
function crowd(rand, a, i, kind = i > 14 && at(rand, 0, 1) ? ROGUES : BLOB) {
  const s = at(rand, 0, 1) ? 1 : -1;
  if (kind === ROGUES) return [rogues(s * at(rand, 600, 1800), Math.max(6, div(a * at(rand, 30, 40) * hard(i), 10000)))];
  if (at(rand, 0, 2) === 0) return [blobWall(12 + div(a * 20 * hard(i), 10000), 6000)];
  return i < 20 ? [blob(s * at(rand, 900, 2400), Math.max(8, div(a * at(rand, 45, 60), 100)), 1500)] : [blob(-s * 2300, div(a * 40 * hard(i), 10000), 1700, 15000), blob(s * 2300, div(a * 40 * hard(i), 10000), 1700, 4000)];
}
function stayer(rand, a, i, kind) { const s = at(rand, 0, 1) ? 1 : -1; return kind === SNATCHER ? [snatcher(s * 1500, Math.min(120, 22 + div(a, 8)))] : [tripod(s * TR.side, Math.min(160, 26 + div(a, 6)), round(5 + div(a * 15, 100)))]; }
/** how wide a laser gate's gap is (% of the expected army's own width): all of it at first, 70 later · from when on every other one slides */
export const gapShare = i => (i < 30 ? 100 : i < 50 ? 90 : i < 70 ? 80 : 70);
export const SLIDES = 45;
const FEWER = 56;
/** A LASER GATE for the expected army: the gap is always where that army can stand; a sliding one meets it on its way across */
function gapFor(rand, a, i, slide = i >= SLIDES && at(rand, 0, 1)) {
  const w = Math.max(700, div(halfWidth(a) * gapShare(i), 100)), far = Math.max(0, Math.min(reachOf(a), LANE_HALF - w)), s = at(rand, 0, 1) ? 1 : -1;
  return laser(s * at(rand, div(far, 3), far), w, slide && far > 500 ? LZ.v : 0, far);
}
/** THE PODS in turn: rockets, the shield, the arc — and from a minute on MEGA BOT every other time (two of them 55 s apart; never two within 30) */
const MEGA_FROM = 21, podOf = (S, i) => { if (i >= MEGA_FROM && S.mega++ % 2 === 0) return MEGA; return 1 + S.pods++ % 3; };
/** what MEGA BOT shoots into the gate he faces at beat `i` */
export const megaFire = i => div(rateOf(MINIGUN, COLS) * div(LIT, speedOf(i)), 3600) * worthAt(i);
/** ONE BEAT of the plan. `S` = what the course knows of itself: the expected army, how many pairs there were, what is owed, what came last */
function beat(S, seed, i, role) {
  const rand = rngFrom(hashString(`${seed}:${i}`)), e = S.e, swap = at(rand, 0, 1);
  let two = null, kind = role === 'l' || (role === 'M' && S.last !== MEGA) ? 'B' : role, aim = 100, T = [], next = e;
  // THE AIM: of every three pairs one is written for 0.7 × the expected army, one for 1 ×, one for 1.4 ×
  if ('GPBEKlM'.includes(role)) { if (S.k % 3 === 0) { const o = at(rand, 0, 5); S.aims = [[70, 100, 140], [70, 140, 100], [100, 70, 140], [100, 140, 70], [140, 70, 100], [140, 100, 70]][o]; } aim = S.aims[S.k % 3]; S.k++; if (i < 22 && role === 'P' && seed !== TOUR_SEED) aim = S.f <= 0 ? 70 : 100; }
  const a = Math.max(4, div(e * aim, 100)), f = fireAt(e, i, S.gun);
  // (a × 2 is paid back: far over the curve a G is a P, far under it a P is a G — by the EXPECTED army, so the course is the same for everybody)
  if (i > 8 && 'GPB'.includes(kind)) { const c = curve(i); kind = kind === 'B' ? (e * 5 > c * 7 ? 'P' : 'G') : role === 'G' && i > 21 && e * 2 > c * 3 ? 'P' : role === 'P' && e * 3 < c * 2 ? 'G' : role;
    // (THE LATE RAMP: from FEWER on a × only when a D came before it — an army that is behind is paid back in bots, not in doubles)
    if (i >= FEWER && kind === 'G' && S.g-- <= 0) { S.g = 0; kind = 'E'; } }
  if (role >= '0' && role <= '3') { two = opening(rand, i); if (i === 3) T = [stray(-1, 5)]; }
  else if (kind === 'G' || kind === 'P') {
    // liveWins(i) % of them flip (S.f keeps the shares level); a × 3 now and then, a ÷ 3 more often (against a − that is shot well)
    const op = kind === 'G' ? MUL : DIV, p = liveWins(i), want = S.f <= 0, k = i > 9 && (at(rand, 0, 7) === 0 || (op === DIV && want && at(rand, 0, 99) < 60)) ? 3 : 2;
    two = tricky(a, i, op, k, want) || tricky(a, i, op, 2, want) || tricky(a, i, op, 2, !want);
    if (!two) { aim = 100; two = tricky(e, i, op, 2, want) || tricky(e, i, op, 2, !want) || (op === MUL ? [[MUL, 2], [ADD, round(div(a, 3))]] : [[DIV, 2], [SUB, round(div(a * 3, 4) + f)]]); }
    S.f += after(a, two[1], fireAt(a, i)) > applyGate(a, ...two[0]) ? 100 - p : -p;
  } else if (role === 'f') {
    // (against a bigger red: two close results, the small one is the answer — for who commits to it)
    const n = small(e, i, S.gun); two = [[SUB, n], [SUB, Math.max(n + 1, round(n + div(e * gapAt(i), 100)))]];
  } else if (kind === 'M') {
    // (without him: as red as the ÷ is bad; with him it turns)
    two = [[DIV, 2], [SUB, round(Math.min(div(megaFire(i) * 85, 100), Math.max(div(e, 2) + div(f, 2), seed === TOUR_SEED ? 0 : div(f * 11, 10))))]];
  } else if (role === 'K') two = i < 22 && seed !== TOUR_SEED && at(rand, 0, 1) ? [[MUL, 2], [SUB, round(e * 2)]] : at(rand, 0, 99) < (seed === TOUR_SEED ? 70 : 20) || i < 22 ? [[DIV, 5], [ADD, round(div(e, 3))]] : [[SUB, round(div(e * 17, 10) + 2 * f)], [DIV, 2]];
  else if (role === 'D') {
    // (THE LATE RAMP: both sides cost, and what they cost grows with the army: ÷ k, or a − that only a GREAT army — two to four times the expected one — can choose; for everybody else it is the easy, deadly one)
    S.g++; const k = i >= 95 && at(rand, 0, 2) === 0 ? 3 : 2, A = e * (at(rand, 2, 4) + (i >= 80 ? 2 : 0) + (i >= 109 ? 4 : 0)), keep = div(A, k), n = A - keep + fireAt(A, i) + (at(rand, 0, 1) ? 1 : -1) * div(keep * gapAt(i), 200); two = [[DIV, k], [SUB, Math.min(COUNT_MAX - 49, round(Math.max(e * 2, n)))]];   // (four digits at most: no gate asks for more than an army can be)
  } else if (kind === 'E' || role === 'e') two = role !== 'E' && role !== 'e' ? [[ADD, round(5 + div(e, 4))], [ADD, round(10 + div(e * 6, 10))]] : i > 21 && at(rand, 0, 1) ? [[DIV, 2], [ADD, round(5 + div(e, 5))]] : [[ADD, round(5 + div(e, 10))], [ADD, round(10 + div(e * 4, 10))]];
  else if (role === 'g') { two = [[GUN, RIFLE, ADD, 10], [MUL, 2]]; S.gun = RIFLE; }
  else if (role === 'm') {
    // (… and against the MINIGUN, every other time after its first: firepower or a few bots more — there the flip is often the wrong answer)
    two = [[GUN, MINIGUN, ADD, 0], S.minis++ % 2 ? [SUB, small(e, i, S.gun)] : [ADD, round(5 + div(e * 3, 10))]];
  }
  if (role === 'e') T = abreast(rand, e, 2, 9500, i);
  else if (role === 'R') T = rocks(rand, e, i);
  else if (role === 'F') { const first = !S.crowds++; T = crowd(rand, e, i, first ? BLOB : S.crowds === 2 ? ROGUES : undefined); next = div(e * 92, 100); }
  else if (role === 'S') { T = stayer(rand, e, i, S.stay++ % 2 ? TRIPOD : SNATCHER); next = div(e * 93, 100); }
  else if (role === 'o') { const s = at(rand, 0, 1) ? 1 : -1; S.last = podOf(S, i); T = [pod(s * at(rand, 0, 1900), at(rand, 5, 7), S.last), stray(-s, round(3 + div(e, 20)), 3000)]; next = e + round(3 + div(e, 20)); }
  else if (role === 'L' || role === 'l') { T = [gapFor(rand, e, i)]; next = e; }
  // the expected army takes the better side five times in six, with five sixths of the fire it could bring (P2B: nearer to a good player's, so the pairs stay tricky for them)
  if (two) { const v = two.map(g => (g[0] === GUN ? e : after(e, g, div(f * 5, 6)))), hi = Math.max(...v), lo = Math.min(...v); next = role === 'g' ? div(e * 3, 2) : lo < 1 ? hi : div(hi * 5 + lo, 6); }
  S.e = Math.max(4, Math.min(COUNT_MAX, next));
  return freeze({ ...(two ? (swap ? pair(two[1], two[0], ...T) : pair(two[0], two[1], ...T)) : only(...T)), e, aim, role: kind, plan: role, mix: S.mix });
}
// ---- THE SECTORS (P3A): ~30 s each, every one drawn, CHECKED and drawn again until it is about as hard as any other sector of its place in the run. A stop of the mothership ends each one, every second stop
//      is a ride to the next zone (the empty beat after it)
/** how many beats the sector `k` (0 …) is long, its stop in it: ~30 s at the speed there · its first beat · the sector of a beat · is its stop a ride · its zone */
export const lenOf = k => (k < 4 ? 11 : k < 6 ? 12 : k < 7 ? 13 : 14);
export const isRide = k => k % 2 === 1 && k < 2 * (ZONES_N - 1);
export const zoneOf = k => Math.min(ZONES_N, 1 + div(k, 2));
export function firstOf(k) { let i = 0; for (let j = 0; j < k; j++) i += lenOf(j); return i; }
export function sectorOf(i) { let k = 0, j = 0; while (j + lenOf(k) <= i) j += lenOf(k++); return k; }
/** THE MIXES: what a sector has besides its base — never the same one twice in a row */
export const MIXES = Object.freeze({ math: ['B', 'K', 'B'], rocks: ['R', 'e', 'K'], crowds: ['F', 'F', 'K'], stays: ['SE', 'B'], lasers: ['L', 'E', 'B'] });
const NAMES = Object.keys(MIXES), base = k => ['oM', 'L', 'm', ...(k === 3 ? [] : ['f']), ...(k < 6 ? ['G', 'P'] : ['B', 'P'])], more = ['D', 'F', 'D', 'e'];
const EMPTY = 'oFRSLT', HARD = 'GPBDMfK', ROCKY = 'Re';
/** may the beats stand in this order? hard math OR hard dodging at one moment, never both; no two beats without a choice in a row; nothing stands in the first beat (the army may just have landed) */
function fits(R, k) {
  if (!HARD.includes(R[0]) && !'mE'.includes(R[0])) return false;
  for (let j = 0; j < R.length; j++) {
    const a = R[j], b = R[j + 1] || 'T', c = R[j + 2] || 'T'; if (b !== 'T' && EMPTY.includes(a) && EMPTY.includes(b)) return false;
    if ((a === 'L' && ROCKY.includes(b)) || (b === 'L' && ROCKY.includes(a)) || (a === 'L' && (b === 'L' || c === 'L'))) return false;
    if (ROCKY.includes(a) && R.slice(j + 1, j + 4).some(r => ROCKY.includes(r))) return false;   // (never more than six rocks on the way at once)
    if (a === 'S' && (b === 'T' || (k > 3 && HARD.includes(c)))) return false;   // (the saucer + the walker stay two beats: an easy pair, then nothing to work out)
  }
  return true;
}
/** the sector's beats in their order */
function compose(rand, k, mix) {
  if (k === 0) return [...'0123gGREPF'];
  if (k === 1) return [...'GfomPSELK'];
  const n = lenOf(k) - (isRide(k) ? 2 : 1), U = [...base(k), ...MIXES[mix]]; let len = U.join('').length; for (let j = 0; len < n; j++, len++) U.push(more[j % more.length]); while (len > n) { U.splice(U.lastIndexOf('B'), 1); len--; }
  for (let q = 0; q < 400; q++) { for (let j = U.length - 1; j > 0; j--) { const p = at(rand, 0, j); [U[j], U[p]] = [U[p], U[j]]; } const R = [...U.join('')]; if (fits(R, k)) return R; }
  return [...'GPLBfomKBEDPDBP'].slice(0, n);
}
/** A PAPER ARMY of `a` walks the beats `L` (from beat `i`): it takes the better side `p` times in `q` with five sixths of the fire it could bring, + pays what a careful thumb pays for the rest */
export function paper(L, i, a, p, q) {
  for (const b of L) {
    const w = halfWidth(a), f = fireAt(a, i);
    for (const T of b.things) {
      if (T.k === LASER) a -= div(a * Math.max(0, w - T.w) * cutAt(i), w * 100);
      else if (T.k === BLOB || T.k === ROGUES) a -= div(Math.max(0, T.n - f) * Math.min(T.k === ROGUES ? w : T.w, w), 2 * w);
      else if (T.k === SNATCHER || T.k === TRIPOD) a -= div(a, 20);
      else if (T.k === ROCK) a -= div(T.n, 5);
      else if (T.k === STRAY) a += div(T.v * 2, 3);
    }
    if (b.l) { const v = [b.l, b.r].map(g => (g[0] === GUN ? a : after(a, g, div(f * 5, 6)))), hi = Math.max(...v), lo = Math.min(...v); a = div(hi * p + lo * (q - p), q); }
    a = Math.max(1, a); i++;
  }
  return a;
}
/** the two that check a sector: a good player's army (right three times in four) of the size the course is written for, a great one's (nineteen in twenty) three times that → what is left of them (%) */
export const checkOf = (L, k) => { const i = firstOf(k), a = k ? curve(i) : 1; return [div(paper(L, i, a, 3, 4) * 100, a), div(paper(L, i, a * 3, 19, 20) * 100, a * 3)]; };
/** THE BUDGET: what both should be left with, by the sector (from the last on: the same): this is the run's difficulty — a good player's army shrinks against the course from the 2nd minute on, a great one's from
 *  the 4th · how far off is fair (%) · how often one is drawn at most (then the nearest of them) */
export const BUDGET = Object.freeze([[12400, 6030], [149, 136], [70, 125], [62, 120], [60, 110], [55, 95], [45, 70], [38, 48], [30, 36], [22, 25], [16, 17], [12, 13]].map(Object.freeze)), FAIR = 7, TRIES = 40;
export const offOf = (L, k) => { const T = BUDGET[Math.min(k, BUDGET.length - 1)]; return Math.max(...checkOf(L, k).map((v, j) => div(Math.abs(v - T[j]) * 100, T[j]))); };
// (ONE try at a time — `J`: the sector being drawn: a phone draws the next one over many frames)
const draw = (S, seed, k) => ({ S0: S, seed, k, i0: firstOf(k), q: 0, off: 1e9, best: null });
function once(J) {
  const { S0, seed, k, i0 } = J, q = J.q++, rand = rngFrom(hashString(`${seed}:sector ${k}:${q}`)), left = NAMES.filter(m => m !== S0.mix), mix = k < 2 ? '' : left[at(rand, 0, left.length - 1)], S = { ...S0, mix, e: k ? curve(i0) : 1 };
  const L = compose(rand, k, mix).map((role, j) => beat(S, `${seed}:${q}`, i0 + j, role)), off = offOf(L, k);
  if (off < J.off) { J.off = off; J.best = { S, L, mix }; }
  return J.off <= FAIR || J.q >= TRIES;
}
function done({ best, k }) {
  const none = plan => freeze({ ...only(), e: best.S.e, aim: 100, role: plan, plan, mix: best.mix });
  return { S: best.S, L: [...best.L, none('T'), ...(isRide(k) ? [none('_')] : [])] };
}
const fresh = () => ({ e: 1, gun: PISTOL, k: 0, aims: [100, 100, 100], f: 0, crowds: 0, stay: 0, pods: 0, minis: 0, mega: 0, last: 0, g: 0, mix: '' });
// (a beat needs the ones before it: the last seed's are kept — a memory, never a state: any index of any seed gives what it always gave)
let memo = { seed: null, S: null, L: [], k: 0, J: null };
const open = seed => { if (memo.seed !== seed) memo = { seed, S: fresh(), L: [], k: 0, J: null }; };
function keep(J) { const N = done(J); memo.S = N.S; memo.L.push(...N.L); memo.k++; memo.J = null; }
/** a phone asks this every frame: ONE more try at the sector after the one beat `i` is in, so that none is ever drawn whole in one frame (the course is the same with it or without) */
export function drawAhead(seed, i) {
  if (seed === TOUR_SEED || seed.startsWith('bb-')) return; open(seed);
  if (memo.L.length > i + 16) return; const J = memo.J || (memo.J = draw(memo.S, seed, memo.k)); if (once(J)) keep(J);
}
/** beat `i` of a drawn course with what it was written for: { l, r, things, e (the expected army), aim (%), role, plan } */
export function planAt(seed, i) {
  open(seed);
  while (memo.L.length <= i) {
    if (seed === TOUR_SEED) { memo.L.push(beat(memo.S, seed, memo.L.length, roleOf(seed, memo.L.length))); continue; }
    const J = memo.J || (memo.J = draw(memo.S, seed, memo.k)); while (!once(J));
    keep(J);
  }
  return memo.L[i];
}
/** where a run that starts at zone `z` begins: its first beat, the distance there, an army that fits */
export function startOf(seed, z) { const i = firstOf(2 * (Math.max(1, Math.min(ZONES_N, z)) - 1)); return { i, y: i * GATE_EVERY, count: i ? curve(i) : 1 }; }
/** a course of only one thing: the safe opening, then it, every other beat, a little more each time */
function lone(seed, i) {
  const id = seed.slice(ONLY.length), rand = rngFrom(hashString(`${seed}:${i}`)), a = 30 + 4 * i, stays = id === 'snatcher' || id === 'tripod';
  if (i < 3) return pair(...opening(rand, i));
  if (id === 'laser') return i % 2 ? pair([ADD, round(10 + 3 * i)], [ADD, round(14 + 2 * i)]) : only(gapFor(rand, a, i * 3, i > 8 && i % 4 === 0));
  if ((i - 3) % (stays ? 5 : 2)) return pair([ADD, round(10 + 3 * i)], [ADD, round(14 + 2 * i)]);
  return only(...(id === 'rock' ? rocks(rand, a, i + 6) : stays ? stayer(rand, a, i, id === 'tripod' ? TRIPOD : SNATCHER) : crowd(rand, a, i, id === 'rogues' ? ROGUES : BLOB)));
}
/** THE COMBAT PROOF: everything at once, for ever (the list holds sixteen) */
const STAGE = [blob(-2600, 900, 1500, 15000), blob(2600, 900, 1500, 5000), stray(1, 1, 12000), rogues(0, 300, 8000), rock(0, 60, 3000, 5), rock(2, 60, 7000)];
const COMBAT = freeze([pair([MUL, 3], [SUB, 80], ...STAGE), pair([ADD, 5], [MUL, 3], ...STAGE.slice(1), snatcher(-1500, 9000), tripod(2900, 9000, 1)), pair([GUN, MINIGUN, ADD, 0], [SUB, 60], ...STAGE, pod(0, 9, MEGA)), pair([SUB, 40], [ADD, 30], ...STAGE, laser(1200, 2600, LZ.v, 1900)), pair([MUL, 2], [ADD, 90], ...STAGE)]);

/** beat `i` (0 …) of a seed's course → { i, y (its line, FP), l: [op, n, …] | null, r, things } */
export function rowAt(seed, i) {
  const g = seed === STRESS_SEED ? { l: [MUL, 2], r: [MUL, 2], things: [] } : seed === COMBAT_SEED ? COMBAT[i % 5] : seed === TEST_SEED && i < T1.length ? T1[i] : seed.startsWith(ONLY) ? lone(seed, i) : planAt(seed, i);
  // (stop: 0 · 1 the mothership · 2 a ride too — `zone`: where the army is after it)
  const k = g.plan === 'T' ? sectorOf(i) : -1;
  return { i, y: lineOf(i), l: g.l, r: g.r, things: g.things, stop: k < 0 ? 0 : isRide(k) ? 2 : 1, zone: k < 0 ? 0 : zoneOf(k + 1) };
}
