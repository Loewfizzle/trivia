// BOT BLITZ — THE COURSE (docs/botblitz.md "THE COURSE"): every beat (2.75 s of causeway: a gate pair, or none, + what stands before it) is a PURE function of
// (seed, index) — any order, the same beat, on the phone and on the server. All randomness: core/rng.js. A course is written for an EXPECTED army that it works out
// from its own pairs: it never sees the player's.
import { hashString, rngFrom } from '../../core/rng.js';
import { ADD, SUB, MUL, DIV, GUN, PISTOL, RIFLE, MINIGUN, GATE_FIRST, GATE_EVERY, BLOB, UFO, BRUTE, ROGUES, ROCK, STEEL, RO, FL, GI, POD, STRAY, SPECIALS, DOCK, RAIN, ROCK_LANES, ROCK_W, ROCK_AT, ROCK_V, WALL, UF, BR, BR_HP, BD, AV, POD_W, STRAY_W, SM, AIM_HELP, chipAt, ROCKETS, ARC, SHIELD, MEGA, LASER, LZ, LEAD, BS_POD, REACH_MIN, cutAt, ZONES_N, LANE_HALF, COLS, LIT, COUNT_MAX, AM, BAR, worthAt } from './tuning.js';
import { sumsOf } from './barrier.js';
import { wideOf, perOf, gapOf, tollAt } from './stream.js';
import { LONG } from './flood.js';
import { applyGate, approach, isLive, div, halfWidth, reachOf, rateOf, colsOf, speedAt, wallShots, wallRow } from './army.js';

/** P1's course (gates only, nothing to shoot): fixed in the tests, now started from one */
export const TEST_SEED = 'bb-test-1';
/** the lab's course (~2 min): everything, in order */
export const TOUR_SEED = 'bb-test-2';
/** the speed proofs' courses: a × pair every time · the same with every enemy + pod on the screen */
export const STRESS_SEED = 'bb-stress', COMBAT_SEED = 'bb-stress-combat';
/** a course of ONE enemy: ONLY + its internal id (tuning.js#ENEMIES), `rock`, `wall`, `steel`, `laser`, `door`, `avalanche`, `both` or `flood` */
export const ONLY = 'bb-only-';

// ---- what a beat is made of. A thing: { k, x, back (FP before the pair's line), w, n (its number), v (what it gives) }
const MID = 9900, EDGE = 3900;
/** (P4K: half the health it had: one clear burst) */
const blob = (x, n, w = 1300, back = MID) => ({ k: BLOB, x, back, w, n: Math.max(3, div(n + 1, 2)) });
const blobWall = (n, back = MID) => blob(0, n, 4200, back);
const rogues = (x, n, back = 2000, straight = 0) => ({ k: ROGUES, x, back, w: 0, n: Math.max(6, div(n * RO.pct, 100)), v: straight });   // (straight: they run down their own side and never follow you)
const ufo = (x, n, prize, back) => ({ k: UFO, x, back, w: UF.w, n, v: prize });
const brute = (x, n, gift, back, door = 0) => ({ k: BRUTE, x: door ? 0 : x, back, w: BR.w, n: door ? Math.max(6, div(n * BD.hp, 100)) : n, v: gift, dr: door });
const pod = (x, n, special, back = MID) => ({ k: POD, x, back, w: POD_W, n, v: special });
const stray = (side, v, back = MID) => ({ k: STRAY, x: side * EDGE, back, w: STRAY_W, n: 0, v });
/** beat `i`'s line · how fast the army rolls as it comes to it */
export const lineOf = i => GATE_FIRST + i * GATE_EVERY;
export const speedOf = i => speedAt(lineOf(i) - LIT);
/** (P4G: the magenta runs half as fast: it starts so much further out that it meets the army where it always did) */
const sooner = (back, i) => { const v = speedOf(i); return back + div(RO.at * RO.was, v + RO.was) - div(RO.at * RO.v, v + RO.v); };
/** a rock in lane 0 – 3 that meets the army `back` before the line of beat `i` (it starts further on + rolls at it); v: gold — stray bots, or −a special */
const rock = (lane, n, back, v = 0, i = 0) => ({ k: ROCK, x: ROCK_LANES[lane], back: back - div(ROCK_AT * ROCK_V, speedOf(i) + ROCK_V), w: ROCK_W, n, v });
/** … and one of GRAY STEEL: no number, nothing to shoot, only to dodge */
const steel = (lane, back, i = 0) => ({ ...rock(lane, 0, back, 0, i), k: STEEL });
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

// ---- THE PLAN: what each beat is. PAIRS: G = ×2 | +N · P = ÷2 | −N (what a × gave is paid back) · B = by the expected army, G or P · D = both red, an even one: ÷ | a − of about half the expected army · E = an easy pair ·
//      K = an easy one with a deadly side · f = a SMALL − that a committed army turns blue · g = RIFLE | ×2 · m = MINIGUN | +N · N = THE SAFE PAIR behind a ship (P4B: + | +, a close sum) · 0 – 3 = the safe opening
//      WITHOUT A PAIR: - = nothing at all (P4L: the beat before NO WAY BACK) · C + c = THE FLOOD (in sector GI.sector with THE GIANT in it) · R = numbered rocks · Y = gray steel · W + w = THE ROCK STORM · F = a crowd · L = a laser gate alone · d = a SHIELD's pod + strays · o + b = ROCKETS' or the ARC's pod, then THE BRUTE + his pack (m + b: the same behind the MINIGUN's pair) · v = THE UFO's swoop · A = THE AVALANCHE · H = THE WALL (P3G) · O + * = MEGA BOT's pod + HIS STRETCH · I + i = NO WAY BACK's pair + its barrier (P4J) · T = the
//      mothership's stop · _ = the empty beat after a ride
//      BESIDE A PAIR stands ONE DANGER at most (P3B): r = a numbered rock (later two) · y = gray steel · U + u = THE UFO hunts (three pairs in a row, nothing else beside them) · a = the magenta ambush · l = a laser gate · z = TWO dangers that one move dodges (P3E) · . = none
//      (THEN: the tour's own tail, after its last beat)
const THEN = ['GPmbbbDfHP', 'GPBvvPobbD'], THEN_D = ['.r....ry.a', 'Uuu..r...y'];
/** THE TOUR (~2 min): each new thing alone first, then beside a pair, then all of it */
const TOUR = '0123gGYEPRfWwGGPBvvDFPmbbEO**PLBobbGdPDfGAAAPO***P';
const BESIDE = { 7: 'y', 13: 'a', 14: 'U', 15: 'u', 16: 'u', 19: 'r', 21: 'y', 29: 'y', 31: 'r', 35: 'a', 37: 'l', 38: 'r', 39: 'y', 44: 'z', 49: 'r' }, TOUR_D = [...TOUR].map((r, i) => BESIDE[i] || '.').join('');
export const TOUR_ROWS = TOUR.length;
const inTour = (A, B, i) => (i < A.length ? A[i] : B[div(i - A.length, 10) % 2][(i - A.length) % 10]);
export const roleOf = (seed, i) => (seed !== TOUR_SEED ? planAt(seed, i).plan : inTour(TOUR, THEN, i));
/** THE BOSS'S SECTOR (P3F) is a place of its own: `BOSS_K` = the sector behind the 7th ship (P4K, the owner: he comes about 30 s earlier; the 8th until then), his beats: the SHIELD's pod, `FIGHT` empty ones (28 for the fight, one for a win in its last second), the ship. NONE OF IT MAKES THE COURSE HARDER: `placeOf` = the beat, `rankOf` = the sector, as if he had never been there —
 *  the first beat after him is as hard as the first one behind that ship would be without him */
export const BOSS_K = 7, FIGHT = 29;
/** the sector behind the 3rd ship: from here on NO WAY BACK + THE FLOOD take turns, one a sector */
export const MID_K = 3;
/** … and ROOM FOR THE BIG ONES (P4J, P4K): so many beats more, by the sector, for the barriers, the floods + the free road behind the 2nd and the 3rd ship: what stood there comes a little later, none of it is harder for it (placeOf) */
export const MORE = Object.freeze([0, 1, 2, 6, 3 + 7, 3, 3]);
const LAIR = firstOf(BOSS_K), LAIR_N = lenOf(BOSS_K), FIRST = Array.from({ length: BOSS_K + 1 }, (_, k) => firstOf(k)), OLD = k => lenOf(k) - MORE[k], WAS = FIRST.map((_, k) => { let i = 0; for (let j = 0; j < k; j++) i += OLD(j); return i; });
export const placeOf = i => { if (i >= LAIR) return i < LAIR + LAIR_N ? WAS[BOSS_K] : i - LAIR - LAIR_N + WAS[BOSS_K] + 1; let k = BOSS_K - 1; while (FIRST[k] > i) k--; return WAS[k] + div((i - FIRST[k]) * OLD(k), lenOf(k)); };
export const rankOf = k => (k > BOSS_K ? k - 1 : k);
/** the army the course would like to be written for at beat `i` (P4B, the owner: A BIGGER ARMY — 45 at 0:25 · 150 at 1:00 · 280 at 2:05 · 400 at 2:55 · 500 from THE BOSS on; it no longer melts after its first minute) */
const CURVE = [[8, 45], [11, 72], [23, 150], [34, 210], [46, 280], [66, 400], [98, 500]];
const curve = j => { const i = placeOf(j); let [a, v] = CURVE[0]; for (const [b, u] of CURVE) { if (i < b) return v + div((u - v) * Math.max(0, i - a), Math.max(1, b - a)); a = b; v = u; } return v; };
/** THE THREAT (P3B): how big the numbers of what HUNTS you are, against the expected army (%): this is what makes a run harder and harder, while the pairs stay close to it */
const THREAT = [[12, 150], [22, 170], [38, 700], [52, 2200], [98, 3500]];
export const threat = j => { const i = placeOf(j); let [a, v] = THREAT[0]; for (const [b, u] of THREAT) { if (i < b) return v + div((u - v) * Math.max(0, i - a), Math.max(1, b - a)); a = b; v = u; } return v; };
/** a number that climbs with the place on the course */
const ramp = (T, i) => { const j = placeOf(i); let [a, v] = T[0]; for (const [b, u] of T) { if (j < b) return v + div((u - v) * Math.max(0, j - a), Math.max(1, b - a)); a = b; v = u; } return v; };
/** how far apart the two results of a tricky pair are (%): a wrong pick COSTS MORE as the run goes on (P3A, the owner) — never under GAP_MIN */
export const gapAt = i => (i < 26 ? 25 : i < 60 ? 32 : 38);
export const GAP_MIN = 10;
/** of a hundred tricky pairs so many are won by the + / − side when it is shot well: half at first, more as the run goes on (P3A, the owner: the locked gate is the wrong one 55 % of the time early, never over ~62) */
export const liveWins = i => (i < 22 ? 57 : i < 44 ? 61 : 62);

const at = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));
/** a round number: ones under 10, fives under 100, tens under 500, fifties past it */
const round = n => { const s = n < 10 ? 1 : n < 100 ? 5 : n < 500 ? 10 : 50; return Math.max(1, div(n + div(s, 2), s) * s); };
/** what a gate leaves an army of `a` once `f` was shot into it */
export function after(a, [op, n], f) { if (!isLive(op)) return applyGate(a, op, n); const v = a + (op === ADD ? n : -n) + f; return v < 1 ? 0 : Math.min(COUNT_MAX, v); }
/** what an army of `a` with the RIFLE shoots into the gate it faces at beat `i` */
export const fireAt = (a, i, g = RIFLE) => approach(Math.max(1, a), g, speedOf(i)).face * worthAt(i);
/** is a pair OBVIOUS to an army of `a` that faces it from the moment it lights: one gate kills it, or is worth more than twice the other? */
export const plain = (a, i, two) => { const f = fireAt(a, i), v = two.map(g => after(a, g, f)), lo = Math.min(...v), hi = Math.max(...v); return lo < 1 || hi > 2 * lo; };
/** THE THREE ARMIES a tricky pair is checked for (P3E: real armies are far from the expected one), as a share (%) of the expected one: a small, a typical, a big one. Obvious to the typical one → never drawn; to one of the others → rather another number */
export const SIZES = Object.freeze([60, 125, 200]);
/** a tricky pair for an army of `a`: a locked side (× or ÷ `k`) against a + or − that `flip`s (it loses as printed + wins shot well) or not → [locked, live]. `e` = the expected army */
function tricky(a, i, op, k, flip, e = a, strict = true) {
  const f = fireAt(a, i), L = applyGate(a, op, k), g = flip ? div(gapAt(i) * 140, 100) : gapAt(i), S = SIZES.map(q => Math.max(4, div(e * q, 100))); let best = null, cost = 1e9;
  // (every round number there is: the one whose gap after full fire is nearest to what this part of the course asks for)
  for (let n = 1; n <= 2 * a + f + 60; n += n < 10 ? 1 : n < 100 ? 5 : n < 500 ? 10 : 50) {
    const live = [op === MUL ? ADD : SUB, n], printed = after(a, live, 0), shot = after(a, live, f), d = 100 * Math.abs(shot - L) / Math.max(1, Math.min(shot, L));
    if (Math.abs(shot - L) * 100 < GAP_MIN * Math.min(shot, L) || shot < 1 || (flip ? !(printed < L && shot > L) : !(shot < L))) continue;
    if (strict && i >= LEAN && plain(S[1], i, [[op, k], live])) continue;
    const c = Math.abs(d - g) + (i < LEAN ? 0 : (plain(S[0], i, [[op, k], live]) ? 22 : 0) + (plain(S[2], i, [[op, k], live]) ? 22 : 0)); if (c < cost) { cost = c; best = live; }
  }
  return best && cost < (i < LEAN || !strict ? 30 : 60) ? [[op, k], best] : null;
}
/** THE SUMS PAY (P4H, the owner: × was the right pick 88 % of the time): from beat REAL on, not at THE BOSS, the + or − beside a × or ÷ is set for his REAL army `a` as the pair lights up. By the seed the × is the wrong side REAL_MUL times in a hundred,
 *  the ÷ REAL_DIV times; the two results stay as close as everywhere (gapAt), counted with what his guns can shoot into it → the number, a round one */
export const REAL = 24, REAL_MUL = 65, REAL_DIV = 75;
export function realFor(seed, i, op, k, a, gun) {
  const f = fireAt(a, i, gun), L = applyGate(a, op, k), live = hashString(`${seed}:real ${i}`) % 100 < (op === MUL ? REAL_MUL : REAL_DIV), g = 100 + gapAt(i), want = live ? div(L * g, 100) : div(L * 100, g), n = Math.max(1, op === MUL ? want - a - f : a + f - want);
  // (a round number, as round as the gap allows — a small army gets a plain one —, rounded to the side that keeps the answer)
  const d = div(L * gapAt(i), 300), s = n < 20 || d < 5 ? 1 : n < 200 || d < 10 ? 5 : 10, low = Math.max(1, div(n, s) * s), up = low < n ? low + s : low; return (op === MUL) === live ? up : low;
}
/** A FLIPPABLE RED (P2B): a small − that an army of `a`, facing it from the moment it lights, turns blue with a little time to spare (FLIP_K % of what it can shoot) */
const FLIP_K = 84, small = (a, i, g) => { const f = fireAt(a, i, g), n = round(div(f * FLIP_K, 100)); return n * 100 <= f * 88 ? n : Math.max(1, n - (n <= 10 ? 1 : n <= 100 ? 5 : n <= 500 ? 10 : 50)); };
/** TWO BLUES (P4B): + against +, a close sum. The smaller is `lo` … `hi` % of `a`, the better one 25 to `up` % more (round numbers inside those bounds; where there is none, the nearest one) */
const rounds = (p, q) => { const L = []; for (let n = Math.ceil(p); n <= q; n++) if (n % (n < 10 ? 1 : n < 100 ? 5 : 10) === 0) L.push(n); if (!L.length) { const m = (p + q) / 2, s = m < 10 ? 1 : m < 100 ? 5 : 10; L.push(Math.max(1, Math.round(m / s) * s)); } return L; }, pick = (rand, L) => L[at(rand, 0, L.length - 1)];
function blues(rand, a, lo, hi, up) { const n = pick(rand, rounds(a * lo / 100, a * hi / 100)); return [[ADD, n], [ADD, Math.max(n + 1, pick(rand, rounds(n * 1.25, n * (100 + up) / 100)))]]; }
/** the opening's four pairs: whatever you take, ten or more bots come out of them */
function opening(rand, i) {
  return i === 0 ? [[ADD, 1], [ADD, 2]] : i === 1 ? [[MUL, 2], [ADD, at(rand, 2, 3)]] : i === 2 ? [[ADD, at(rand, 2, 3)], [ADD, at(rand, 4, 5)]] : [[ADD, 5], [ADD, 3]];
}
/** a rock's number grows with so much (%) of the threat */
const ROCK_T = 20;
/** a rock's number by the expected army: ~8 at 10 · ~38 at 100 · ~60 at 300, a fifth over P3A's; a tenth more from the 2nd minute on, and then with THE THREAT */
export const rockN = (a, i = 0) => Math.min(ROCK_MOST, div(div((i < 22 ? 115 : 132) * (100 + div((threat(i) - 100) * ROCK_T, 100)), 100) * (a < 100 ? 7 + div(25 * Math.max(0, a - 10), 90) : a < 300 ? 32 + div(18 * (a - 100), 200) : Math.min(80, 50 + div(a - 300, 40))), 100));
/** about one in five is GOLD: a small number (what an army that faces it can really shoot before it arrives) and something inside: strays or a SHIELD (P3D: never ROCKETS or the ARC — behind a rock nothing to hit could be promised) */
function gold(rand, a) { if (at(rand, 0, 4)) return 0; return at(rand, 0, 4) < 4 ? round(3 + div(a, 14)) : -SHIELD; }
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
const hard = i => div(threat(i) * (100 + 20 * Math.max(0, placeOf(i) - 92)), 100);
/** the crowd: a clump to go round, a wall to shoot down, or the ones that run at you */
function crowd(rand, a0, i, kind = i > 14 && at(rand, 0, 1) ? ROGUES : BLOB) {
  const a = div(a0 * 60, 100);   // (P3B: 60 % of what they were: fewer sudden wipe-outs, more fights)
  const s = at(rand, 0, 1) ? 1 : -1;
  if (kind === ROGUES) return [rogues(s * at(rand, 600, 1800), Math.max(6, Math.min(div(a0 * SQUAD_PCT, 100), div(a * at(rand, 30, 40) * hard(i), 10000))), sooner(2000, i))];
  if (at(rand, 0, 2) === 0) return [blobWall(12 + div(a * 20 * hard(i), 10000), 6000)];
  return i < 20 ? [blob(s * at(rand, 900, 2400), Math.max(8, div(a * at(rand, 45, 60), 100)), 1500)] : [blob(-s * 2300, div(a * 40 * hard(i), 10000), 1700, 15000), blob(s * 2300, div(a * 40 * hard(i), 10000), 1700, 4000)];
}
/** THE UFO's health (before UF.tough) */
const tough = a => Math.min(90, 14 + div(a, 9));
/** A HUNT: he is there LOOK before its first pair's line (just after the pair before), three missiles, then his swoop on two beats without a pair: he is gone before the next pair lights up */
const LOOK = 17500;
const hunt = (rand, a) => [ufo((at(rand, 0, 1) ? 1 : -1) * 1500, Math.max(3, div(tough(a) * UF.tough, 100)), round(3 + div(a * UF.prize, 100)), LOOK - UF.hi)];
export const ufoBeats = i => { const need = (UF.fall + UF.down + UF.on + 6) * speedOf(i + 2); let m = 2; while ((m + 1) * GATE_EVERY - LIT < need) m++; return m; };
/** THE BRUTE'S STRETCH: how many ticks he can last behind his gun · how many beats without a pair that takes behind a MINIGUN's pair (behind a pod always two: the pod stands where it fits, gunBack before its beat's line) */
export const BRUTE_T = BR.late + BR.roar + BR.run + BR.stun + 2;
export const bruteBeats = i => { let m = 2; while ((m + 1) * GATE_EVERY - LIT < BRUTE_T * speedOf(i + 2)) m++; return m; };
export const gunBack = i => Math.max(7000, BRUTE_T * speedOf(i + 2) - (3 * GATE_EVERY - LIT));
/** his health by the expected army (a small one shoots less) + what he comes with */
export const bruteHp = (a, kind) => Math.max(6, div(BR_HP[kind] * rateOf(kind === 'mini' ? MINIGUN : RIFLE, colsOf(a)), rateOf(kind === 'mini' ? MINIGUN : RIFLE, COLS)));
/** WHAT COMES WITH THE GUN of beat `g` (`kind`: mini · rockets · arc), on the `j`th empty beat behind it: the brute, who comes into reach as you reach the gun, and his pack — jelly at both sides of the road (its middle stays free: whoever dodges him has a place to stand), row
 *  after row to the end of the stretch, + every other time a squad of magenta at its end */
function comes(rand, a, g, kind, j, door = 0) {
  const v = speedOf(g + 1), m = kind === 'mini' ? bruteBeats(g) : 2, back = kind === 'mini' ? 0 : gunBack(g), y0 = lineOf(g) - back, room = (m + 1) * GATE_EVERY + back - LIT, s = at(rand, 0, 1) ? 1 : -1, late = at(rand, 0, 1), L = [], put = (T, d) => { const b = d < 40000 ? 1 : 2; if (b === j) L.push({ ...T, back: lineOf(g + b) - y0 - d }); };
  put(brute(-s * 1200, bruteHp(a, kind), round(2 + div(a * BR.prize, 100)), 0, door), BR.at + div((BR.see - BR.at) * BR.walk, v + BR.walk));
  const n = clump(a, Math.min(PACK_MOST, div(a * PACK[kind] * threat(g), 10000))), last = late ? room - 13000 : room - 1200; let q = s;
  for (let d = 16500, r = 0; d <= last; d += ROWS_D, r++, q = -q) { put(blob(q * 2700, n, 1100), d); if (!r || kind === 'mini') put(blob(-q * 2700, n, 1100), d + 1800); }
  if (late) { const t = div(room, v) - 22; put(rogues(s * 1200, squad(a, 16, g)), t * v + Math.min(t * RO.v, div(RO.at * RO.v, v + RO.v))); }
  return L;
}
/** a clump of his pack: % of the expected army × the threat · how far apart its rows are */
const PACK = Object.freeze({ mini: 9, rockets: 11, arc: 11 }), ROWS_D = 15600;   // (P4I: half of them, THE STREAM took their place)
/** THE CEILINGS (P3E): a crowd and a rock never grow past what P3D already had — harder is closer math, faster, more to dodge, never one bigger hit */
export const MOST = 340, PACK_MOST = 185, ROCK_MOST = 160;
/** … nor past a share (%) of the army the course expects: a magenta squad · a clump of jelly (P4B) */
export const SQUAD_PCT = 120, CLUMP_PCT = 75;
/** … and from about 2:50 on it is THE PINK SQUADS that end a run (P4I: a fair avalanche no longer does): their ceiling and their share of the expected army climb, by the beat (P4J: + fall again from about 6:40 on: who is that good can go on · P4K: seven places earlier, THE BOSS comes a sector sooner · P4L: bigger from 3:30 on, because nobody loses a run in THE GIANT's half minute) */
const LATE_MOST = [[53, 340], [64, 700], [71, 850], [85, 3200], [92, 5000], [119, 5000], [127, 1100]], LATE_PCT = [[53, 120], [64, 220], [71, 280], [85, 950], [92, 1450], [119, 1450], [127, 330]];
/** (P4I-2, THE SQUADS ARE FAIR) … but the course does not know his army: as squad `size` of beat `i` comes alive it is cut to twice the army `n` he really has. From FAIR_TO[0] (about 3:30) on that limit climbs evenly to the size above, which it has reached as THE BOSS comes (about 45 s): this is what ends the long runs */
export const FAIR_TO = [[71, 0], [87, 100]];
export function squadLimit(i, n, size) { const two = Math.max(RO.few, n * RO.most); return size <= two ? size : two + div((size - two) * ramp(FAIR_TO, i), 100); }
const squad = (a, pct, i, most = ramp(LATE_MOST, i)) => Math.max(6, Math.min(most, div(a * ramp(LATE_PCT, i), 100), div(a * pct * threat(i), 10000))), clump = (a, n) => Math.max(6, Math.min(n, div(a * CLUMP_PCT, 100)));
/** THE MAGENTA AMBUSH: a squad of about a fifth of the expected army, more later, that runs at the side you are on and meets you just before the pair lights up */
const ambush = (rand, a, i) => [rogues((at(rand, 0, 1) ? 1 : -1) * 1200, squad(a, i < FIRST[MID_K] ? 22 : 34, i), sooner(1500, i))];
/** ROCKS AT THE GATES: one, from ROCKS2 on now and then two (of four lanes), that reach you NEAR before the pair: time to swing back to the gate you want */
//  (mostly in the way of the better gate, `side`: who never dodges pays for it)
const NEAR = 9500, ROCKS2 = 26;
function gateRocks(rand, a, i, gray, side) {
  const n = i >= ROCKS2 && at(rand, 0, 99) < Math.min(70, 25 + i) ? 2 : 1, own = side && at(rand, 0, 9) < 8 ? side : at(rand, 0, 1) ? 1 : -1, first = own < 0 ? at(rand, 0, 1) : at(rand, 2, 3), L = [];
  for (let j = 0; j < n; j++) { const lane = j ? (first < 2 ? 1 - first : 5 - first) : first, v = gray ? 0 : gold(rand, a), m = Math.max(4, div(rockN(a, i) * at(rand, 85, 118), 100)); L.push(gray ? steel(lane, NEAR, i) : rock(lane, v ? Math.max(4, Math.min(50, div(m * at(rand, 40, 55), 100))) : m, NEAR, v, i)); }
  return L;
}
/** TWO DANGERS THAT ONE MOVE DODGES (P3E): a wall of gray steel over one half of the road and a squad of magenta that runs down the same half behind it. Both are gone before the pair's numbers are reached */
function both(rand, a, i, side) {
  const s = side && at(rand, 0, 9) < 6 ? side : at(rand, 0, 1) ? 1 : -1;
  return [...wall(s, NEAR + 1500, i), rogues(s * 2250, squad(a, 18, i, SQUAD), sooner(NEAR - 1500, i), 1)];
}
/** THE STREAM (P4I) in the gap in front of beat `i`'s line, for an expected army of `e`: one group, or two one after the other, each down another side than the one before (`S.sd`; P4I-2: from 0:30 on it fills that half of the road, there is no middle place any more). It starts in that gap and meets him before the pair: it never runs through a gate */
export function streamOf(rand, S, i, e, gun, late = false) {
  const L = [], v = speedOf(i), p = placeOf(i), big = p >= SM.half[0], two = at(rand, 0, 99) < ramp(SM.twice, i) && !late;
  for (const meet of two ? [SM.early, SM.meet] : [SM.meet]) {
    const n = big ? SM.army[p < SM.half[1] ? 0 : 1] - at(rand, 0, 3) : Math.min(5, 3 + div(e, 14)), w = wideOf(n), share = Math.min(1000, div((w + AIM_HELP) * 1000, halfWidth(e))), m = Math.max(2, div(div(rateOf(gun, colsOf(e)) * share, 1000) * ramp(SM.secs, i), 6000)), deep = (div(n + perOf(n) - 1, perOf(n)) - 1) * gapOf(n);
    S.sd = !big ? (S.sd + at(rand, 1, 2)) % 3 : S.sd === 1 ? 2 * at(rand, 0, 1) : 2 - S.sd; const back = Math.max(300, meet - 200 * SM.v) + deep; L.push({ x: (S.sd - 1) * (big ? SM.mid : SM.side), n, m, pc: tollAt(p), back, at: div((meet + deep - back) * (v + SM.v), SM.v), free: Math.max(SM.least, Math.min(SM.most, div(e * SM.free, 100))) });
  }
  return L;
}
/** beside what does it come? Never a ship, an avalanche, THE FLOOD, THE WALL, THE BOSS, MEGA BOT's stretch — nor another danger of the pair: a missile, steel, a laser */
export const streams = (role, d, was) => ('gGPBEKDfmN'.includes(role) ? '.ran'.includes(d) : 'boFRW'.includes(role)) && !'cC'.includes(was || '-');
/** … never more of them than fit in that half: a wider squad could not be dodged at all */
const SQUAD = 100;
/** gray steel over one half of the road: two lanes that touch (r: 1 the inner one, 2 the outer one — the picture closes the gap between them) */
const wall = (s, back, i) => (s < 0 ? [[1, 1], [0, 2]] : [[2, 1], [3, 2]]).map(([lane, r]) => ({ ...steel(lane, back, i), r }));
/** THE AVALANCHE that starts at beat `i0` and lasts `m` beats → { rows: [side, how far behind the pair in front of it it meets the army], call, end: the shout's + the last one's place (FP) }. All of it is over before the next pair lights up */
/** (`nth`: how many there were before it in this run: the first is gentle, the second a little faster, the later ones as fast as an ordinary thumb can follow — and from 4:00 on faster than that) */
export const tempoOf = (i0, nth) => { const j = placeOf(i0); return nth < 2 || j < AV.hard ? AV.step[Math.min(2, nth)] : AV.last[0] + div((AV.last[1] - AV.last[0]) * Math.min(AV.hardest - AV.hard, j - AV.hard), AV.hardest - AV.hard); };
export function avalanche(seed, i0, m, nth) {
  const rand = rngFrom(hashString(`${seed}:avalanche ${i0}`)), v = speedOf(i0), room = (m + 1) * GATE_EVERY - LIT, y = lineOf(i0 - 1), rows = [], n = at(rand, ...AV.rows[Math.min(2, nth)]), step = tempoOf(i0, nth) * v; let side = at(rand, 0, 1) ? 1 : -1;
  for (let d = AV.lead * v; d <= room && rows.length < n; d += step, side = -side) rows.push([side, d]);
  return { rows, call: y - AV.call * v, end: y + rows[rows.length - 1][1] + AV.end };
}
/** … and the rows of its `j`th beat: barrels with a speed of their own (`v`) */
const rowsIn = (V, i, j, m) => V.rows.filter(([, d]) => Math.min(m - 1, Math.max(0, Math.ceil(d / GATE_EVERY) - 1)) === j).flatMap(([s, d]) => wall(s, (j + 1) * GATE_EVERY - d, i).map(T => ({ ...T, back: T.back + div(ROCK_AT * ROCK_V, speedOf(i) + ROCK_V) - div(AV.at * AV.v, speedOf(i) + AV.v), v: AV.v })));
/** THE WALL (P3G): four numbered rocks side by side for an expected army of `a` (tuning.js#WALL): the weakest in any lane, the others a little more each, dealt anew; r: 2 = the weakest, 1 = one of the others (for the rules' own cap: nothing ever shows it) */
export function theWall(rand, a, i) {
  const v = speedOf(i), n = Math.max(4, div(Math.min(...[WALL.army, 100].map(q => wallShots(Math.max(1, div(a * q, 100)), RIFLE, v))) * chipAt(i) * at(rand, ...WALL.tight), 100)), N = wallRow(n, WALL.over.map(([p, q]) => at(rand, p, q)));
  const back = WALL.back - div(ROCK_AT * WALL.v, v + WALL.v), L = deal(rand, [0, 1, 2, 3]); return L.map((lane, j) => ({ k: ROCK, x: ROCK_LANES[lane], back, w: ROCK_W, n: N[j], v: 0, r: j ? 1 : 2 })).sort((p, q) => p.x - q.x);
}
/** THE ROCK STORM: two beats without a pair. Gray steel comes down the outer lanes, left, right, left, right, STORM.step ticks apart; numbered ones fill the middle between them. (`back` counts from its FIRST beat's line; all are home before
 *  the next pair lights up) */
export const STORM = Object.freeze({ from: 10300, step: 75, to: -25500 });
function storm(rand, a, i) {
  const v = speedOf(i), step = STORM.step * v, L = []; let side = at(rand, 0, 1) ? 3 : 0;
  const g = div(STORM.from - STORM.to, step) + 1; for (let j = 0; j < g && L.length < 9; j++) { const b = STORM.from - step * j - div(step, 2), two = i >= 44 && at(rand, 0, 2) === 0, lane = at(rand, 1, 2); if (b < STORM.to) break; for (const q of two ? [1, 2] : [lane]) if (L.length < 9) { const u = gold(rand, a), m = Math.max(4, div(rockN(a, i) * at(rand, 70, 100), 100)); L.push(rock(q, u ? Math.max(4, Math.min(50, div(m, 2))) : m, b, u, i)); } }
  return L;
}
/** GRAY STEEL ALONE (the tour's first look at it): three, one after the other */
const grays = (rand, i) => { const a = at(rand, 0, 3); return [15000, 6000, -3000].map((b, j) => steel((a + j * 2 + (j === 2 ? 1 : 0)) % 4, b, i)); };
/** HIS STRETCH: what comes at MEGA BOT in his 8 s — jelly that runs, magenta, two brutes (none the first time), walls of gray steel with jelly between them — something to smash from his first second to his last (the last wall is the burst's); `t` = the tick he meets it. And what comes
 *  instead at an army that missed his pod: a few numbered rocks. `pod` = how far before the beat's line the pod stands · e = the expected army */
const RUNS = 50;
function stretchOf(rand, e, i, pod, wp, calm) {
  const v = speedOf(i), him = [], put = (T, t, run, g) => him.push({ ...T, back: pod - t * v - Math.min(t * run, div(RO.at * run, v + run)), g });
  const jn = Math.max(18, Math.min(260, div(e * 22, 100))), mn = Math.max(14, Math.min(220, div(e * 18, 100))), s = at(rand, 0, 1) ? 1 : -1, unit = w => Math.max(1, div(e * 14 * w + 1800, 3600));
  const jelly = (x, w, t, n = jn) => put({ ...blob(x, n, w), v: RUNS }, t, RUNS, unit(1));
  jelly(-2300, 1700, 64); jelly(2300, 1700, 72); jelly(0, 4200, 112, div(jn * 3, 2)); jelly(s * 1500, 2200, 152);
  for (const [x, t] of [[-1800 * s, 196], [1800 * s, 222], [0, 250]]) put(rogues(x, mn), t, RO.v, unit(2));
  if (calm) { jelly(s * 1800, 2000, 132); jelly(-s * 1800, 2000, 178); } else for (const [x, t] of [[s * 1500, 132], [-s * 1500, 168]]) him.push({ ...brute(x, BR_HP.mega, 0), back: pod - (t * v + BR.at + div((BR.see - BR.at) * BR.walk, v + BR.walk)), g: unit(2) });
  for (const [t, L] of [[318, [0, 1, 2, 3]], [362, [1, 2]], [406, [0, 1, 2, 3]], [450, [1, 2]], [504, [0, 1, 2, 3]], [545, [0, 1, 2, 3]]]) for (const lane of L) him.push({ ...steel(lane, pod - t * v, i), g: unit(3) });
  // (his laser burns what stands in it from 20 units away: jelly all the way through the walls, and one wall more than he has time for)
  jelly(-1500 * s, 2400, 290); jelly(1500 * s, 2400, 345); jelly(0, 4200, 428, jn); jelly(0, 4200, 490, jn);
  const not = [150, 210, 265, 325, 385].map(t => rock(at(rand, 0, 3), Math.max(4, div(rockN(e, i) * at(rand, 60, 85), 100)), pod - t * v, 0, i));
  return { e, wp, him, not };
}
/** how many empty beats his 8 s take at beat `i`'s speed · how far before (or after) its beat's line his pod stands: as he bursts the mothership comes */
export const megaBeats = i => ((3 * GATE_EVERY - DOCK.lead) + 14000 >= SPECIALS[MEGA].ticks * speedOf(i + 1) ? 2 : 3);
const podBack = i => SPECIALS[MEGA].ticks * speedOf(i + 1) + 600 - ((megaBeats(i) + 1) * GATE_EVERY - DOCK.lead);
/** how wide a laser gate's gap is (% of the expected army's own width): all of it at first, 70 later · from when on every other one slides */
export const gapShare = i => (i < 30 ? 100 : i < 50 ? 90 : i < 70 ? 80 : 70);
export const SLIDES = 45;
/** A LASER GATE for the expected army: the gap is always where that army can stand — and never further out than the leader of ANY army can go: his whole width fits in it REACH_MIN from the middle; a sliding one meets it on its way across */
function gapFor(rand, a, i, slide = i >= SLIDES && at(rand, 0, 1)) {
  const w = Math.max(700, div(halfWidth(a) * gapShare(i), 100)), far = Math.max(0, Math.min(reachOf(a), LANE_HALF - w, REACH_MIN - LEAD.half + w)), s = at(rand, 0, 1) ? 1 : -1;
  return laser(s * at(rand, div(far, 3), far), w, slide && far > 500 ? LZ.v : 0, far);
}
/** THE GUNS' PODS in turn: rockets, the arc (the SHIELD has a beat of its own, MEGA BOT's is the plan's) */
const podOf = S => (S.pods++ % 2 ? ARC : ROCKETS);
/** what MEGA BOT shoots into the gate he faces at beat `i` */
export const megaFire = i => div(rateOf(MINIGUN, COLS) * div(LIT, speedOf(i)), 3600) * worthAt(i);
/** ONE BEAT of the plan with the danger `d` beside its pair. `S` = what the course knows of itself: the expected army, how many pairs there were, what is owed, what came last */
function beat(S, seed, i, role, d = '.', [ja, ma] = [0, 0], was = '') {
  const rand = rngFrom(hashString(`${seed}:${i}`)), e = S.e, swap = at(rand, 0, 1);
  let two = null, kind = role, aim = 100, T = [], next = e, his = null, av = null, flood = 0, bar = null, nth = 0;
  // THE AIM: of every three pairs one is written for a smaller army than the expected one, one for it, one for a bigger one
  if ('GPBEKDfXx'.includes(role)) { if (S.k % 3 === 0) { const o = at(rand, 0, 5); S.aims = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]][o].map(j => (i < LEAN ? AIMS : LATE)[j]); } aim = S.aims[S.k % 3]; S.k++; if (i < 22 && role === 'P' && seed !== TOUR_SEED) aim = S.f <= 0 ? AIMS[0] : 100; }
  let a = Math.max(4, div(e * aim, 100)); const f = fireAt(e, i, S.gun);
  // (THE BOSS's pairs, P3F: X blue, x red, whatever the army is)
  if (role === 'X') kind = 'G'; else if (role === 'x') kind = 'P';
  // (a × 2 is paid back: far over the curve a G is a P, far under it a P is a G — by the EXPECTED army, so the course is the same for everybody)
  if (i > 8 && 'GPB'.includes(role)) { const c = curve(i); kind = kind === 'B' ? (e * 5 > c * 6 ? 'P' : 'G') : role === 'G' && i > 21 && e * 2 > c * 3 ? 'P' : role === 'P' && e * 3 < c * 2 ? 'G' : role; }
  // (P4L: the first pair behind THE FLOOD is blue on one side at least · HIS ARMY COLLAPSED at 3:10 to 3:30: in there at most one pair is red on both)
  if ('GPBDf'.includes(role) && kind !== 'G' && (was === 'c' || (inHours(i) && S.reds > 0))) kind = 'G';
  // (P4B: no × 3 from the first shuffled sector on, and every second × 2 is two blues — so is each blue pair of THE BOSS, always for BOSS_ARMY bots)
  const late = i >= firstOf(SHUFFLED) && !S.tour;
  if (role === 'N') two = blues(rand, e, 35, 41, 40);
  else if (role === 'X') two = blues(rand, BOSS_ARMY, 30, 38, 40);
  else if (kind === 'G' && late && S.twos++ % 2) two = blues(rand, a, 38, 42, 45);
  else if (role >= '0' && role <= '3') { two = opening(rand, i); if (i === 3) T = [stray(-1, 5)]; }
  else if (kind === 'G' || kind === 'P' || kind === 'D') {
    // liveWins(i) % of them flip (S.f keeps the shares level); a × 3 now and then, a ÷ 3 more often (against a − that is shot well)
    // (P3C: BOTH RED — ÷ against − — is written for an army BOTH_RED % of the aim: so that the ÷ is the wrong one about every second time. P3D: 100, was 125, and the − is the right one 58 times in a hundred on paper — the hunters keep a real army under the expected one now)
    if (i >= LEAN && kind !== 'G') { aim = div(aim * BOTH_RED, 100); a = Math.max(4, div(e * aim, 100)); }
    const op = kind === 'G' ? MUL : DIV, p = kind === 'D' ? (i < 34 ? 45 : 15) : op === DIV ? (i < 34 ? 58 : 25) : liveWins(i), key = kind === 'D' ? 'd' : 'f', want = S[key] <= 0, k = i > 9 && kind !== 'D' && !(late && op === MUL) && (at(rand, 0, 7) === 0 || (op === DIV && want && at(rand, 0, 99) < 40)) ? 3 : 2;
    two = tricky(a, i, op, k, want, e) || tricky(a, i, op, 2, want, e);
    // (P4F: an army too big for its own fire can't make the + beat the × any more: such a pair is written for a smaller one of the three, so that the × stays the wrong one about every second time)
    for (const s of late && want && op === MUL && !two ? [LATE[1], LATE[0]] : []) if (!two && s < aim) { const q = Math.max(4, div(e * s, 100)); two = tricky(q, i, op, 2, want, e); if (two) { aim = s; a = q; } }
    two ||= tricky(a, i, op, 2, !want, e);
    if (!two) { aim = 100; two = tricky(e, i, op, 2, want) || tricky(e, i, op, 2, !want) || tricky(e, i, op, 2, want, e, false) || tricky(e, i, op, 2, !want, e, false) || (op === MUL ? [[MUL, 2], [ADD, round(div(a, 3))]] : [[DIV, 2], [SUB, Math.max(1, Math.min(round(div(a, 2)), a - 1))]]); }
    S[key] += after(a, two[1], fireAt(a, i)) > applyGate(a, ...two[0]) ? 100 - p : -p;
  } else if (role === 'f') {
    // (against a bigger red: two close results, the small one is the answer — for who commits to it)
    const n = Math.min(small(a, i, S.gun), Math.max(1, round(div(a * 45, 100)))); two = [[SUB, n], [SUB, Math.max(n + 1, round(n + div(a * gapAt(i), 100)))]];
  } else if (role === 'K') two = i < 22 && seed !== TOUR_SEED && at(rand, 0, 1) ? [[MUL, 2], [SUB, round(e * 2)]] : i < 22 || at(rand, 0, 1) ? [[DIV, 5], [ADD, round(div(e, 3))]] : [[SUB, round(div(e * 13 + f * 12, 10) + 10)], [DIV, 2]];
  else if (kind === 'E') two = i > 21 && at(rand, 0, 1) ? [[DIV, 2], [ADD, round(5 + div(e, 5))]] : [[ADD, round(5 + div(e, 10))], [ADD, round(10 + div(e * 4, 10))]];
  else if (role === 'g') { two = [[GUN, RIFLE, ADD, 10], [MUL, 2]]; S.gun = RIFLE; }
  else if (role === 'm') {
    // (… and against the MINIGUN, every other time after its first: firepower or a few bots more — there the flip is often the wrong answer)
    S.bt = { g: i, kind: 'mini', e, door: S.brutes++ > 0 }; two = [[GUN, MINIGUN, ADD, 0], S.minis++ % 2 ? [SUB, small(e, i, S.gun)] : [ADD, round(5 + div(e * 18, 100))]];
  }
  // (NO WAY BACK, P4J: blue or red as the curve asks, × or ÷ beside a live gate or two live ones; its numbers are the engine's, made for the army that really comes — here for the expected one)
  else if (role === 'I') { const red = e * 5 > curve(i) * 6 && !(inHours(i) && S.reds > 0), ops = at(rand, 0, 2) ? [red ? DIV : MUL, red ? SUB : ADD] : red ? [SUB, SUB] : [ADD, ADD], q = sumsOf(seed, i, ops, e, div(f * BAR.thumb, 100), !S.bars++); two = [q.l, q.r]; bar = { n: q.n }; }
  if (role === 'R') T = rocks(rand, e, i);
  else if (role === 'Y') T = grays(rand, i);
  else if (role === 'H') { T = theWall(rand, e, i); nth = S.walls++; next = div(e * 97, 100); }
  else if (role === 'W') { T = storm(rand, e, i); next = div(e * 94, 100); }
  else if (role === 'F') { const first = !S.crowds++; T = crowd(rand, e, i, first ? BLOB : S.crowds === 2 ? ROGUES : undefined); next = div(e * 95, 100); }
  else if (role === 'o') { const s = at(rand, 0, 1) ? 1 : -1; const sp = podOf(S); S.bt = { g: i, kind: sp === ARC ? 'arc' : 'rockets', e, door: S.brutes++ > 0 }; T = [pod(s * at(rand, 0, 1900), at(rand, 4, 6), sp, gunBack(i))]; }
  else if (role === 'b') { T = comes(rngFrom(hashString(`${seed}:pack ${S.bt.g}`)), S.bt.e, S.bt.g, S.bt.kind, i - S.bt.g, S.tour ? (S.bt.kind === 'mini' ? 0 : 1) : S.bt.door ? 1 : 0); if (i - S.bt.g === 1) next = div(e * 90, 100); }
  else if (role === 'v') { if (d === 'v') next = div(e * 86, 100); }
  else if (role === 'd') { const s = at(rand, 0, 1) ? 1 : -1; T = [pod(s * at(rand, 0, 1900), at(rand, 4, 6), SHIELD), stray(-s, round(3 + div(e, 20)), 3000)]; next = e + round(3 + div(e, 20)); }
  // (what stands beside HIS POD: gray in an outer lane, never in front of it)
  else if (role === 'O') { const back = podBack(i); T = [{ ...pod(0, 3, MEGA, back), w: 1500 }]; const wp = S.megas % 3; his = stretchOf(rand, e, i, back, wp, !S.megas++); if (back < 4000) T.push(...(q => [steel(q, 10500, i), rock(q ? 1 : 2, Math.max(4, div(rockN(e, i) * 7, 10)), 10500, 0, i)])(at(rand, 0, 1) * 3)); next = div(e * (100 + RAIN / 2), 100); }
  else if (role === 'L') T = [gapFor(rand, e, i)];
  // THE FLOOD (P4K): the road is full from rail to rail; it is no sum, so the course has nothing to say but where
  // (P4L: in sector GI.sector THE GIANT rises out of it)
  else if (role === 'C') { flood = sectorOf(i) === GI.sector ? 2 : 1; next = div(e * (100 + (flood > 1 ? GI.paper : FL_GAIN)), 100); }
  // THE AVALANCHE: told once, in its first beat; what it costs the expected army is small — it can be dodged whole
  else if (role === 'A') { const i0 = i - ja, V = avalanche(seed, i0, ma, S.tour ? 0 : S.avs); T = rowsIn(V, i, ja, ma); if (!ja) av = { call: V.call, end: V.end, n: V.rows.length, nth: S.tour ? 0 : S.avs }; if (ja === ma - 1) S.avs++; next = div(e * 97, 100); }
  // (which side is the better one for the expected army: −1 left, 1 right)
  const best = two && two[0][0] !== GUN ? ((after(e, two[0], f) > after(e, two[1], f)) !== !!swap ? -1 : 1) : 0;
  // THE DANGER beside the pair: one, never two — and what it costs the expected army
  if (d === 'r' || d === 'y') { T = gateRocks(rand, e, i, d === 'y', best); next = -4; }
  else if (d === 'U' || d === 'u') { if (d === 'U') T = hunt(rand, e); next = -9; }
  else if (d === 'a') { T = ambush(rand, e, i); next = -7; }
  else if (d === 'l') { T = [gapFor(rand, e, i)]; next = -3; }
  else if (d === 'z') { T = both(rand, e, i, best); next = -8; }
  // the expected army takes the better side five times in six (from about 1:10 on two times in three: P3D, what a real player keeps beside the hunters), with five sixths of the fire it could bring
  if (two) { const w = next < 0 ? 100 + next : 100, v = two.map(g => (g[0] === GUN ? e : after(e, g, div(f * 5, 6)))), hi = Math.max(...v), lo = Math.min(...v); next = role === 'g' ? div(e * 3, 2) : div((i < 26 ? (lo < 1 ? hi : div(hi * 5 + lo, 6)) : lo < 1 ? div(hi * 94, 100) : div(hi * 5 + lo, 6)) * (late ? div(w * KEEP, 100) : w), 100); }
  const stream = i >= SM.from && !S.quiet && streams(role, d, was) ? streamOf(rngFrom(hashString(`${seed}:stream ${i}`)), S, i, e, S.gun, was === 'A' || was === 'i') : null;
  S.e = Math.max(4, Math.min(COUNT_MAX, next));
  if (two && two[0][0] !== GUN && ![two[0], two[1]].some(g => g[0] === ADD || g[0] === MUL) && inHours(i)) S.reds++;
  return freeze({ ...(two ? (swap ? pair(two[1], two[0], ...T) : pair(two[0], two[1], ...T)) : only(...T)), his, av, flood, bar, stream, e, aim, role: kind, plan: role, danger: d, nth });
}
/** (P4L) is beat `i` passed between HOURS[0] and HOURS[1] (ticks: 3:10 + 3:30)? */
export const HOURS = Object.freeze([11400, 12600]);
let clock = null;
export function tickOf(i) { if (!clock) { clock = []; let y = 0, t = 0; for (let j = 0; j < 150; j++) { while (y < lineOf(j)) { y += speedAt(y); t++; } clock.push(t); } } return i < clock.length ? clock[i] : 1e9; }
const inHours = i => tickOf(i) >= HOURS[0] && tickOf(i) <= HOURS[1];
/** what THE FLOOD leaves an ordinary army more than it had (%): what it pays less what ran past him */
const FL_GAIN = 3;
/** what the expected army keeps of a pair from the first shuffled sector on (%): what a real one loses between two pairs, now that it is a big one (P4B) · the army THE BOSS's blue pairs are written for */
export const KEEP = 100, BOSS_ARMY = 300;
/** the armies the tricky pairs are written for, as a share (%) of the expected one */
export const AIMS = Object.freeze([65, 100, 145]), LATE = Object.freeze([45, 70, 110]), LEAN = 18, BOTH_RED = 100;
// ---- THE SECTORS (P3A): ~30 s each, every one drawn, CHECKED and drawn again until it is about as hard as any other sector of its place in the run. A stop of the mothership ends each one; after RIDES it takes
//      the army to the next zone (+ an empty beat), so that nearly every ship brings a new one (P3E)
export const RIDES = Object.freeze([0, 1, 2, 3, 5, BOSS_K]);
/** how many beats the sector `k` (0 …) is long, its stop (and a ride's empty beat) in it: ~30 s at the speed there, THE BOSS's ~65 · its first beat · the sector of a beat · is its stop a ride · its zone + the first sector of a zone */
//  (P4C: the 4th has 13 beats and the 8th 12: with 12 in the 4th neither THE UFO nor a gun with its brute could ever open the hands; THE BOSS's sector begins at the same beat as before)
export function lenOf(k) { return k === BOSS_K ? FIGHT + 3 : k > BOSS_K ? 14 : (k === MID_K || k === 5 || k === 6 ? 13 : 12) + MORE[k]; }
export const isRide = k => RIDES.includes(k);
export const zoneOf = k => { let z = 1; for (const r of RIDES) if (r < k) z++; return z; };
export const sectorAt = z => (z < 2 ? 0 : RIDES[Math.min(z, ZONES_N) - 2] + 1);
export function firstOf(k) { let i = 0; for (let j = 0; j < k; j++) i += lenOf(j); return i; }
export function sectorOf(i) { let k = 0, j = 0; while (j + lenOf(k) <= i) j += lenOf(k++); return k; }
const PAIRS = 'GPBDKfmENI';
const deal = (rand, L) => { const U = [...L]; for (let j = U.length - 1; j > 0; j--) { const p = at(rand, 0, j); [U[j], U[p]] = [U[p], U[j]]; } return U; };
/** what the pairs of a sector are, dealt anew each time: beside THE UFO's missiles · the others */
const HUNT = ['B', 'B', 'f'], REST = ['B', 'B', 'D'];
/** SHUFFLED RUNS (P4B, the owner). The first two sectors are written out: that is how the game teaches itself. From SHUFFLED (~1:04) on every two sectors are A HAND: THE UFO, a gun with its brute, THE AVALANCHE, THE WALL and MEGA BOT, each once, in a drawn order, split between the two.
 *  MEGA BOT always ends his sector (his stretch runs into the ship); never the same one twice in a row, across two hands neither; a real pair of gates between any two of them (THE UFO's hunt + the MINIGUN begin with one of their own). HOW OFTEN a thing has come decides how gentle it is, never where it stands */
export const SHUFFLED = 2, UFOS = 'U', GUNS_ = 'g', SLIDE = 'A', ROW4 = 'H', GIANT = 'O', MANY = 'C', FENCE = 'I';
const ALL = [UFOS, GUNS_, SLIDE, ROW4, GIANT];
/** an avalanche is 3 beats long */
export const avalancheBeats = () => 3;
/** the beats between the ships a sector has for its own */
const roomOf = k => lenOf(k) - (isRide(k) ? 2 : 1);
/** which hand a sector belongs to, and is it its first half? */
export const handOf = k => ({ h: (rankOf(k) - SHUFFLED) >> 1, half: rankOf(k) % 2 });
/** WHEN A BIG THING THAT BEGINS AT BEAT `i` IS THERE (FP): from its first word or its first sight on · from what it first does to him on · until its last blow (P4J: BAR.calm ticks lie between it and a barrier; `mini`: its gun is the MINIGUN's pair) */
const LONGEST = Math.max(AV.lead + 4 * AV.step[0], AV.lead + 5 * AV.step[1], AV.lead + 7 * AV.step[2]);
export function spanOfThing(T, i, mini) {
  const v = speedOf(i), y = lineOf(i), y0 = y - GATE_EVERY, g = mini ? 0 : gunBack(i);
  return T === UFOS ? [y - LOOK, y, y + 2 * GATE_EVERY + (UF.fall + UF.down + UF.on) * v] : T === GUNS_ ? [y - g, y - g, y - g + BRUTE_T * v] : T === SLIDE ? [y0 - AV.call * v, y0 + AV.lead * v, y0 + LONGEST * v] : T === ROW4 ? [y - WALL.back - div(WALL.tell * v, v + WALL.v), y - WALL.back, y]
    : T === MANY ? [y0, y0 + div(FL.from * v, v + FL.v), y0 + (sectorOf(i) === GI.sector ? (FL.beats + GI.beats) * GATE_EVERY - LIT : div((FL.from + LONG) * v, v + FL.v))] : T === GIANT ? [y - podBack(i), y - podBack(i), 1e12] : [y, y, y + 2 * GATE_EVERY - LIT];
}
/** THE FREE ROAD (P4J, the owner: the first ambush is on time): behind the 2nd + the 3rd ship nothing big stands before the ambush's two blue gates, the 2nd beat of the sector → the place its wall is down at most (else 0) */
const freeTo = k => (k === SHUFFLED || k === MID_K ? lineOf(firstOf(k) - 2) - DOCK.lead + (DOCK.ride + AM.land + AM.come) * speedOf(firstOf(k)) : 0);
/** the beats of one sector with the things `L` in their order, `fill[j]` more pairs before the `j`th (the last: behind them all): the letters, + where THE UFO's danger marks stand. `mini` = its gun is the MINIGUN's pair (else a pod) */
function lay(k, L, mini, fill = null) {
  const i0 = firstOf(k), R = ['N'], D = ['']; const put = (s, d = []) => { for (let j = 0; j < s.length; j++) { D[R.length] = d[j] || ''; R.push(s[j]); } };
  const free = freeTo(k); let end = -1e12, last = '';
  L.forEach((T, j) => {
    const own = (T === UFOS || T === FENCE || (T === GUNS_ && mini)) && !'ci'.includes(R[R.length - 1]); for (let q = fill ? fill[j] : 0; q > 0; q--) put('?'); if (!own && !PAIRS.includes(R[R.length - 1]) && R[R.length - 1] !== '?') put('?');
    if (T === MANY && R.length === 1) put('?');   // (P4I: never the first thing behind a ship: THE AMBUSH needs the road there, and that ship is where most first guns come)
    // (P4J: the free road · AVALANCHE! + a barrier BAR.calm ticks behind the wall · the calm before a barrier, from the last blow to his pick, and behind it, from his pick to the first blow: nothing is told while he is in there)
    for (;; put('?')) {
      const i = i0 + R.length + (T === FENCE ? 1 : 0), [seen, does] = spanOfThing(T, i, mini), calm = BAR.calm * speedOf(i);
      if (free && (R.length < 2 || (T === SLIDE && seen < free + calm) || (T === FENCE && does < free + calm))) continue; if (T === FENCE && does < end + calm) continue;
      if ((T === MANY || last === MANY) && seen < end + FL.calm * speedOf(i)) continue;   // (P4K: three seconds between THE FLOOD and any other big thing)
      if (last === FENCE && (seen < end || does < end + LIT - 2 * GATE_EVERY + calm)) continue; break;
    }
    const i = i0 + R.length + (T === FENCE ? 1 : 0); end = spanOfThing(T, i, mini)[2]; last = T;
    if (T === UFOS) put(`hhh${'v'.repeat(ufoBeats(i))}`, ['U', 'u', 'u', 'v']); else if (T === GUNS_) put(mini ? `m${'b'.repeat(bruteBeats(i))}` : 'obb'); else if (T === SLIDE) put('A'.repeat(avalancheBeats(k))); else if (T === ROW4) put('H'); else if (T === MANY) put(`C${'c'.repeat(FL.beats - 1 + (k === GI.sector ? GI.beats : 0))}`); else if (T === FENCE) put('-Ii');   // (P4L: no pair on the beat before it: its numbers stand there longer)
    else put(`O${'*'.repeat(megaBeats(i))}`);
  });
  for (let q = fill ? fill[L.length] : 0; q > 0; q--) put('?'); if ('ci'.includes(R[R.length - 1])) put('?'); return { R, D };
}
/** does it fit in the sector? */
const fits = (k, L, mini) => lay(k, L, mini).R.length <= roomOf(k);
/** THE BIG ONE of a sector (P4K): from the 3rd ship to THE BOSS NO WAY BACK and THE FLOOD take turns, a barrier first; it stands in any place among the hand's things that has the calm it needs (never behind MEGA BOT, who ends his sector) */
const among = (L, X) => L.map((_, j) => j).concat(L[L.length - 1] === GIANT ? [] : [L.length]).map(j => [...L.slice(0, j), X, ...L.slice(j)]);
/** (P4L) THE GIANT needs his sector nearly for himself: ONE of the hand's things stays there: the avalanche if it is in it, else a hunt or the brute, MEGA BOT only if there is nothing else (nobody can lose while THE GIANT stands: what is left of the sector has to be a danger) */
const cut = (k, L) => (k !== GI.sector ? [L] : L.includes(SLIDE) ? [[SLIDE]] : L.some(T => T !== GIANT) ? L.filter(T => T !== GIANT).map(T => [T]) : [[GIANT]]);
export const fenced = k => k >= MID_K && k < BOSS_K && (k - MID_K) % 2 === 0, flooded = k => k === FIRST_FLOOD || (k > MID_K && k < BOSS_K && !fenced(k)), FIRST_FLOOD = 1;
const bigOf = k => (fenced(k) ? FENCE : k >= SHUFFLED && flooded(k) ? MANY : ''), withBig = (k, L, mini) => (bigOf(k) ? cut(k, L).flatMap(Q => among(Q, bigOf(k))).filter(M => fits(k, M, mini)) : [L]), roomy = (k, L, mini) => withBig(k, L, mini).length > 0;
function placed(k, L, mini) { const Q = withBig(k, L, mini), one = k === MID_K ? Q.filter(q => q[0] === FENCE) : []; return one.length ? one : Q.length ? Q : [L]; }   // (the first barrier of a run as early as it can be, about 1:45)
const orders = L => (L.length < 2 ? [L] : L.flatMap((T, j) => orders([...L.slice(0, j), ...L.slice(j + 1)]).map(P => [T, ...P])));
/** every hand there is for the two sectors `k`, `k2` with that gun: [the first one's things, the second one's] */
const DECK = new Map();
function deck(k, k2, mini) {
  const key = `${k} ${mini}`; if (DECK.has(key)) return DECK.get(key); const H = [], ok = L => !L.includes(GIANT) || L[L.length - 1] === GIANT;
  for (const P of orders(ALL)) for (let c = 1; c < P.length; c++) { const a = P.slice(0, c), b = P.slice(c); if (ok(a) && ok(b) && fits(k, a, mini) && fits(k2, b, mini)) H.push([a, b]); }
  // (P4J: the hands that leave room for a barrier or a flood in every sector that has one)
  const F = H.filter(([a, b]) => roomy(k, a, mini) && roomy(k2, b, mini)), N = F.length ? F : H; DECK.set(key, N); return N;
}
/** THE HAND of the two sectors from `k` on: `last` = the big thing before it. First WHAT COMES FIRST, evenly among all that can (P4C, the owner: every run may open with any of them), then one of the hands that begin with it */
export const miniOf = k => handOf(k).h % 2 === 0;
const deckOf = k => deck(k, k + 1 === BOSS_K ? k + 2 : k + 1, miniOf(k));
/** a phone works them out while it loads, one a call (P4J: the first one cost a frame in the middle of the first run): the `n`th hand's */
export const DECKS = 6;
export function deckAhead(n) { let k = SHUFFLED; for (;; k++) if (k !== BOSS_K && !handOf(k).half && n-- === 0) return deckOf(k).length; }
export function handAt(seed, k, last) {
  const rand = rngFrom(hashString(`${seed}:hand ${handOf(k).h}`)), H = deckOf(k).filter(([a]) => a[0] !== last && !(k === GI.sector && cut(k, a).some(q => q[0] === last))), first = pick(rand, [...new Set(H.map(([a]) => a[0]))].sort());
  return pick(rand, H.filter(([a]) => a[0] === first));
}
function compose(rand, k, S) {
  if (k < SHUFFLED) return { R: [...(k ? 'GCccPWwKO**' : '0123gGREPF')], D: [] };
  const n = roomOf(k), mini = miniOf(k), L = bigOf(k) ? pick(rand, placed(k, S.hand[handOf(k).half], mini)) : S.hand[handOf(k).half], him = L[L.length - 1] === GIANT, fill = new Array(L.length + 1).fill(0); let W = lay(k, L, mini, fill);
  // (the pairs that are left over stand anywhere between them; one more can make a stretch behind it a beat longer: then it stands at the end, or right before HIS POD)
  for (let g = 0; W.R.length < n && g < 60; g++) { const j = g < 40 ? at(rand, 0, L.length - (him ? 1 : 0)) : L.length - (him ? 1 : 0); fill[j]++; const V = lay(k, L, mini, fill); if (V.R.length > n) fill[j]--; else W = V; }
  const H = deal(rand, HUNT), P = deal(rand, REST); let h = 0, p = 0; return { R: W.R.map(r => (r === 'h' ? H[h++] : r === '?' ? P[p++ % P.length] : r)), D: W.D };
}
/** THE DANGERS BESIDE THE PAIRS: one each, dealt so that their shares hold over a run (DEAL, of a hundred pairs — the first pair of a sector stays clean), never one that would meet what stands before it */
/** a place where a laser gate may stand is rare since THE STREAM (nothing pink beside it): it goes before gray steel there */
const LASER_FIRST = 100;
export const DEAL = Object.freeze({ r: 36, y: 14, a: 28, l: 8, n: 14 });   // (P4I: half the gray, and `n`: nothing but THE STREAM)
/** … from the 3rd ship on (P4J: more pink; the first minute and a half stays as it was) */
export const DEAL_MID = Object.freeze({ r: 26, y: 14, a: 52, l: 8, n: 0 });
/** … and from place LATE_AT of the course on (behind THE GIANT; P4L: more to dodge, a little less pink: 20 / 12 / 60 before, and one human-like run in five ended at a squad it could not beat, now one in eight) */
export const DEAL_LATE = Object.freeze({ r: 28, y: 20, a: 44, l: 8, n: 0 }), LATE_AT = 60;
/** … and behind THE BOSS (P4J: the runs had grown half a minute longer: more pink there, nothing else) */
export const DEAL_LAST = Object.freeze({ r: 5, y: 5, a: 86, l: 4, n: 0 });
/** (… for so many beats behind his place: from about 6:45 on they stand as before him, a very good run can go on) */
const FADE = 54;
/** … and once a sector, from the 5th on, the two that one move dodges (z) */
export const TWICE = 4;
function dangers(rand, S, k, { R, D }) {
  const free = R.map((r, j) => j).filter(j => j && PAIRS.includes(R[j]) && !'mNI'.includes(R[j]) && !D[j] && !'Avic'.includes(R[j - 1])), z = k >= TWICE && free.length ? free[at(rand, 0, free.length - 1)] : -1;
  const out = []; return R.map((role, j) => (out[j] = one(role, j)));
  function one(role, j) {
    // (THE UFO hunts beside the three pairs before his swoop: nothing else stands there — nor beside the MINIGUN's pair)
    if (D[j]) return D[j]; if (role === 'm' || role === 'I') return '.'; if (j === z) return 'z';
    // (THE WALL is the numbered rocks of the pair it took the place of: it counts as them)
    if (role === 'H') { if (k < BOSS_K) { S.dc = { ...S.dc, r: (S.dc.r || 0) + 1 }; S.dn++; } return '.'; }
    const i = firstOf(k) + j, was = R[j - 1]; if (!PAIRS.includes(role) || j === 0 || i < 8 || was === 'c' || was === 'i') return '.';   // (behind THE FLOOD + a barrier a pair is alone: nothing shows through it)
    let best = '.', top = -1e9;
    for (const d of Object.keys(DEAL)) {
      if (i < 12 && d !== 'r' && d !== 'y' && d !== 'n') continue; if (d === 'l' && (i < 18 || was === 'L' || R.includes('L'))) continue;
      if ((d === 'r' || d === 'y') && was === 'w') continue; if ((d === 'y' || d === 'l') && ('Av'.includes(was || '-') || 'OACHWI'.includes(R[j + 1] || '-') || D[j + 1] || R[j - 2] === 'c' || 'ylz'.includes(out[j - 1] || '-') || j + 1 === z)) continue;   // (never one more row of it)
      const owed = (i < FIRST[MID_K] ? DEAL : placeOf(i) < LATE_AT ? DEAL_MID : i < LAIR || i >= LAIR + FADE ? DEAL_LATE : DEAL_LAST)[d] * (S.dn + 1) - 100 * (S.dc[d] || 0) + at(rand, 0, 60) + (d === 'l' ? LASER_FIRST : 0); if (owed > top) { top = owed; best = d; }
    }
    if (best !== '.') S.dc = { ...S.dc, [best]: (S.dc[best] || 0) + 1 }; S.dn++; return best;
  }
}
/** A PAPER ARMY of `a` walks the beats `L` (from beat `i`): it takes the better side `p` times in `q` with five sixths of the fire it could bring, + pays what a careful thumb pays for the rest */
export function paper(L, i, a, p, q) {
  let mini = 0;
  for (const b of L) {
    if (b.bar) { i++; mini--; continue; }   // (NO WAY BACK is no part of it: the budget is what everything else costs)
    const w = halfWidth(a), f = fireAt(a, i, mini-- > 0 ? MINIGUN : RIFLE);
    for (const T of b.things) {
      if (T.k === LASER) a -= div(a * Math.max(0, w - T.w) * cutAt(placeOf(i)), w * 100);
      else if (T.k === STEEL) a -= div(a * (b.plan === 'A' ? 1 : 5), 100);   // (an avalanche leaves half the road free, every time)
      else if (T.k === BLOB || T.k === ROGUES) a -= div(Math.max(0, T.n - f) * Math.min(T.k === ROGUES ? w : T.w, w), 2 * w);
      else if (T.k === UFO) a -= div(a * 12, 100);
      else if (T.k === BRUTE) a -= div(a * 6, 100);
      else if (T.k === ROCK && T.r) a -= T.r > 1 ? div(a * WALL.paper[b.nth ? 1 : 0], 100) : 0;   // (what the wall costs on the average: a right pick nothing, a wrong one its edges)
      else if (T.k === ROCK) a -= div(T.n + div(a * 30, 100), 6);
      else if (T.k === STRAY) a += div(T.v * 2, 3);
    }
    if (b.his) a += div(b.his.e * RAIN, 200); if (b.flood) a += div(a * FL_GAIN, 100);
    if (b.l) { const gun = [b.l, b.r].find(g => g[0] === GUN); if (gun && gun[1] === MINIGUN) mini = 3; const v = [b.l, b.r].map(g => (g[0] === GUN ? a : gun && gun[1] === MINIGUN ? 1 : after(a, g, div(f * 5, 6)))), hi = Math.max(...v), lo = Math.min(...v); a = mini === 3 ? a : div(hi * p + lo * (q - p), q); }
    a = Math.max(1, a); i++;
  }
  return a;
}
/** the two that check a sector: a good player's army (right three times in four) of the size the course is written for, a great one's (nineteen in twenty) three times that → what is left of them (%) */
export const checkOf = (L, k) => { const i = firstOf(k), a = k ? curve(i) : 1; return [div(paper(L, i, a, 3, 4) * 100, a), div(paper(L, i, a * 3, 19, 20) * 100, a * 3)]; };
/** THE BUDGET: what both should be left with, by the sector (from the last on: the same): this is the run's difficulty — a good player's army shrinks against the course from the 2nd minute on, a great one's from
 *  the 4th (P4K: the row of the sector that went is gone, the first one behind THE BOSS is harder with the bigger squads; P4L: bigger squads again) · how far off is fair (%) · how often one is drawn at most (then the nearest of them) */
export const BUDGET = Object.freeze([[12400, 6030], [135, 165], [172, 160], [140, 190], [105, 115], [42, 80], [41, 60], [14, 14], [52, 21]].map(Object.freeze)), FAIR = 7, TRIES = 40;
export const offOf = (L, k) => { const T = BUDGET[Math.min(rankOf(k), BUDGET.length - 1)]; return Math.max(...checkOf(L, k).map((v, j) => div(Math.abs(v - T[j]) * 100, T[j]))); };
// (ONE try at a time — `J`: the sector being drawn: a phone draws the next one over many frames)
const draw = (S, seed, k) => ({ S0: k >= SHUFFLED && k !== BOSS_K && !handOf(k).half ? (H => ({ ...S, hand: H, last: H[1][H[1].length - 1] }))(handAt(seed, k, S.last)) : S, seed, k, i0: firstOf(k), q: 0, off: 1e9, best: null });
/** THE BOSS's SECTOR: a SHIELD near the middle, then only road. His pairs are written here (`boss.pairs`: two of three blue, every third red) and put on it by his own clock (fight.js) */
function lair(S, seed, i0) {
  const rand = rngFrom(hashString(`${seed}:boss`)), P = { ...S, aims: [...S.aims] }, pairs = [], L = [];
  for (let j = 0; j < 12; j++) { const b = beat(P, `${seed}:boss`, i0 + 1 + j, j % 3 === 2 ? 'x' : 'X'); pairs.push([b.l, b.r]); P.e = Math.min(LAIR_E, P.e); }
  const none = plan => ({ e: S.e, aim: 100, role: plan, plan });
  L.push(freeze({ ...only(pod(at(rand, -BS_POD.x, BS_POD.x), BS_POD.n, SHIELD, BS_POD.back)), ...none('Q'), boss: { pairs } }));
  for (let j = 0; j < FIGHT; j++) L.push(freeze({ ...only(), ...none('q') }));
  return L;
}
/** … the army they are written for grows from pair to pair, as the real one does: at most to this */
const LAIR_E = 600;
function once(J) {
  if (J.k === BOSS_K) { const S = { ...J.S0, e: curve(J.i0), quiet: true }; J.best = { S, L: lair(S, J.seed, J.i0) }; return true; }
  const { S0, seed, k, i0 } = J, q = J.q++, rand = rngFrom(hashString(`${seed}:sector ${k}:${q}`)), S = { ...S0, e: k ? curve(i0) : 1 };
  const C = compose(rand, k, S), D = dangers(rand, S, k, C), L = C.R.map((role, j) => beat(S, `${seed}:${q}`, i0 + j, role, D[j], spanOf(C.R, j), j ? C.R[j - 1] : '')), off = offOf(L, k);
  if (off < J.off) { J.off = off; J.best = { S, L }; }
  return J.off <= FAIR || J.q >= TRIES;
}
function done({ best, k }) {
  const none = plan => freeze({ ...only(), e: best.S.e, aim: 100, role: plan, plan });
  return { S: best.S, L: [...best.L, none('T'), ...(isRide(k) ? [none('_')] : [])] };
}
/** beat `j` of an avalanche: which of its beats it is, how many it has */
const spanOf = (R, j) => { if (R[j] !== 'A') return [0, 0]; let a = j, b = j; while (R[a - 1] === 'A') a--; while (R[b + 1] === 'A') b++; return [j - a, b - a + 1]; };
const fresh = () => ({ e: 1, gun: PISTOL, k: 0, aims: [100, 100, 100], f: 0, d: 0, crowds: 0, bt: null, pods: 0, minis: 0, megas: 0, brutes: 0, avs: 0, walls: 0, bars: 0, twos: 0, reds: 0, sd: 1, hand: null, last: GIANT, dc: {}, dn: 0 });
// (a beat needs the ones before it: the last seed's are kept — a memory, never a state: any index of any seed gives what it always gave)
let memo = { seed: null, S: null, L: [], k: 0, J: null };
const open = seed => { if (memo.seed !== seed) memo = { seed, S: fresh(), L: [], k: 0, J: null }; };
function keep(J) { const N = done(J); memo.S = N.S; memo.L.push(...N.L); memo.k++; memo.J = null; }
/** a phone asks this every frame: ONE more try at the sector after the one beat `i` is in, so that none is ever drawn whole in one frame (the course is the same with it or without) */
export function drawAhead(seed, i) {
  if (seed === TOUR_SEED || seed.startsWith('bb-')) return; open(seed);
  // (THE BOSS: a win skips the rest of his sector, so the one behind it has to be there while he still fights)
  if (memo.L.length > (i + 16 > LAIR && i < LAIR + LAIR_N ? Math.max(i + 16, LAIR + LAIR_N) : i + 16)) return; const J = memo.J || (memo.J = draw(memo.S, seed, memo.k)); if (once(J)) keep(J);
}
/** how many beats of this course are drawn (the tests: nothing may be drawn whole in one frame) */
export const drawnTo = seed => (memo.seed === seed ? memo.L.length : 0);
/** beat `i` of a drawn course with what it was written for: { l, r, things, e (the expected army), aim (%), role, plan } */
export function planAt(seed, i) {
  open(seed);
  while (memo.L.length <= i) {
    if (seed === TOUR_SEED) { const i = memo.L.length; memo.S.tour = 1; memo.L.push(beat(memo.S, seed, i, inTour(TOUR, THEN, i), inTour(TOUR_D, THEN_D, i), i < TOUR.length ? spanOf(TOUR, i) : undefined)); continue; }
    const J = memo.J || (memo.J = draw(memo.S, seed, memo.k)); while (!once(J));
    keep(J);
  }
  return memo.L[i];
}
/** where a run that starts at zone `z` begins: its first beat, the distance there, an army that fits */
export function startOf(seed, z) { const i = firstOf(sectorAt(z)); return { i, y: i * GATE_EVERY, count: i ? curve(i) : 1 }; }
/** a course of only one thing: the safe opening, then it, every other beat, a little more each time */
function lone(seed, i) {
  const id = seed.slice(ONLY.length), rand = rngFrom(hashString(`${seed}:${i}`)), a = 30 + 4 * i;
  if (i < 3) return pair(...opening(rand, i));
  if (id === 'laser') return i % 2 ? pair([ADD, round(10 + 3 * i)], [ADD, round(14 + 2 * i)]) : only(gapFor(rand, a, i * 3, i > 8 && i % 4 === 0));
  const more = () => pair([ADD, round(10 + 3 * i)], [ADD, round(14 + 2 * i)]), c = i - 3;
  // (HIS HUNT: three pairs, the swoop, a breath · THE BRUTE: behind the MINIGUN, behind ROCKETS, behind the ARC)
  if (id === 'ufo') { const u = c % 7; return u === 0 ? { ...more(), things: hunt(rand, a) } : u === 3 || u === 4 ? only() : more(); }
  // (THE AVALANCHE: a pair, its beats, two pairs)
  if (id === 'avalanche') { const m = c < 7 ? 3 : 4, u = c < 7 ? c % 7 : (c - 7) % 7, i0 = i - u; return u < m ? { ...only(...rowsIn(avalanche(seed, i0, m, c < 7 ? 0 : 1 + (c > 13)), i, u, m)), av: u ? null : (V => ({ call: V.call, end: V.end, n: V.rows.length }))(avalanche(seed, i0, m, c < 7 ? 0 : 1 + (c > 13))), plan: 'A' } : more(); }
  if (id === 'wall') return c % 2 ? only(...theWall(rand, 60 + 6 * i, i + 40)) : more();
  if (id === 'giant') { const u = c % 16, m = FL.beats + GI.beats; return u === 1 ? { ...only(), flood: 2 } : u > 1 && u <= m ? only() : more(); }
  if (id === 'flood') { const u = c % 5; return u === 1 ? { ...only(), flood: 1 } : u === 2 || u === 3 ? only() : more(); }
  if (id === 'both') return u2(c) ? { ...more(), things: both(rand, a, i, 0) } : more();
  if (id === 'brute' || id === 'door') {
    const u = c % 14, g = u < 4 ? i - u : u >= 6 && u < 9 ? i - u + 6 : u >= 10 && u < 13 ? i - u + 10 : -1, kind = u < 4 ? 'mini' : u < 9 ? 'rockets' : 'arc', b = a - 4 * (i - g);
    if (g < 0) return more(); if (g === i) return kind === 'mini' ? pair([GUN, MINIGUN, ADD, 0], [ADD, round(10 + 3 * i)]) : only(pod(0, 5, kind === 'arc' ? ARC : ROCKETS, gunBack(i)));
    return only(...comes(rngFrom(hashString(`${seed}:pack ${g}`)), b, g, kind, i - g, id === 'door' ? 1 : 0));
  }
  if (c % 2) return pair([ADD, round(10 + 3 * i)], [ADD, round(14 + 2 * i)]);
  if (id === 'steel') return only(...grays(rand, i));
  return only(...(id === 'rock' ? rocks(rand, a, i + 6) : crowd(rand, a, i, id === 'rogues' ? ROGUES : BLOB)));
}
const u2 = c => c % 2 === 0;
/** THE COMBAT PROOF: everything at once, for ever */
const STAGE = [blob(-2600, 900, 1500, 15000), blob(2600, 900, 1500, 5000), stray(1, 1, 12000), rogues(0, 300, 8000), rock(0, 60, 3000, 5), rock(2, 60, 7000), steel(1, 5000), steel(3, 9000)];
const COMBAT = freeze([pair([MUL, 3], [SUB, 80], ...STAGE), pair([ADD, 5], [MUL, 3], ...STAGE.slice(1), ufo(-1500, 9000, 1, LOOK - UF.hi), brute(1500, 9000, 1, -20000)), pair([GUN, MINIGUN, ADD, 0], [SUB, 60], ...STAGE, pod(0, 9, MEGA)), pair([SUB, 40], [ADD, 30], ...STAGE, laser(1200, 2600, LZ.v, 1900)), pair([MUL, 2], [ADD, 90], ...STAGE)]);

/** beat `i` (0 …) of a seed's course → { i, y (its line, FP), l: [op, n, …] | null, r, things } */
export function rowAt(seed, i) {
  const g = seed === STRESS_SEED ? { l: [MUL, 2], r: [MUL, 2], things: [] } : seed === COMBAT_SEED ? COMBAT[i % 5] : seed === TEST_SEED && i < T1.length ? T1[i] : seed.startsWith(ONLY) ? lone(seed, i) : planAt(seed, i);
  // (stop: 0 · 1 the mothership · 2 a ride too — `zone`: where the army is after it)
  const k = g.plan === 'T' ? sectorOf(i) : -1;
  return { i, y: lineOf(i), l: g.l, r: g.r, things: g.things, his: g.his || null, boss: g.boss || null, flood: g.flood || 0, bar: g.bar || null, stream: g.stream || null, av: g.av || null, plan: g.plan || '', danger: g.danger || '', stop: k < 0 ? 0 : isRide(k) ? 2 : 1, zone: k < 0 ? 0 : zoneOf(k + 1) };
}
