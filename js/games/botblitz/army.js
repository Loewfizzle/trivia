// BOT BLITZ — THE ARMY's OWN MATHS (docs/botblitz.md "THE RULES"): its width + length by its count, how far it steers, its columns, what it shoots in one approach,
// what a gate makes of it. PURE + integers: the engine, the course (what a pair is worth at the expected army), the autopilot + the picture all read this one file.
import { MG, RANGE, ROCK_D, ROCK_LANES, WALL, LANE_HALF, COUNT_MAX, BODIES, BOT_HALF, WIDTH_K, WIDE_K, WIDE_AT, LONG, LONG_K, REACH_MIN, SQUASH, ADD, SUB, MUL, DIV, COLS, COL_W, GUNS, LIT, SPEED, FAST } from './tuning.js';

/** whole division, down */
export const div = (a, b) => Math.floor(a / b);
/** the whole square root of a whole number (integer checks round Math.sqrt's own answer) */
export function isqrt(n) {
  let r = Math.floor(Math.sqrt(n));
  while (r * r > n) r--;
  while ((r + 1) * (r + 1) <= n) r++;
  return r;
}
export const clamp = (v, r) => (v < -r ? -r : v > r ? r : v);
/** how far the army rolls a tick at the distance `y` */
export const speedAt = y => SPEED + (y <= FAST.from ? 0 : Math.min(FAST.more, div((y - FAST.from) * FAST.more, FAST.over)));
/** the army's half width (FP) in the open — a pure function of its count; past BODIES on a slowing curve up to WIDE_AT */
export const halfWidth = n => (n < 1 ? 0 : BOT_HALF + isqrt((Math.min(n, BODIES) - 1) * WIDTH_K) + (n > BODIES ? isqrt((Math.min(n, WIDE_AT) - BODIES) * WIDE_K) : 0));
/** its half length: past WIDE_AT only this grows */
export const halfLength = n => (n < 1 ? 0 : div(halfWidth(n) * LONG, 100) + (n > WIDE_AT ? isqrt((n - WIDE_AT) * LONG_K) : 0));
/** how far from the middle the centre may stand: a small army until its edge is squashed a little by the rail, any army REACH_MIN at least */
export const reachOf = n => Math.max(REACH_MIN, LANE_HALF - div(halfWidth(n) * (100 - SQUASH), 100));
/** THE SHAPE (the one that is drawn): how far it stands out left + right of its centre at `cx` — the rail squashes the side it touches */
export const leftOf = (n, cx) => Math.min(halfWidth(n), LANE_HALF + cx);
export const rightOf = (n, cx) => Math.min(halfWidth(n), LANE_HALF - cx);
// ---- THE ARMY OF A RUN: the same shape, or — while the bots are one MEGA BOT (`run.mk` 0 … 1000 of the way to him) — his narrow one: every rule reads its width here
const toHim = (v, his, mk) => (mk ? v + div((his - v) * mk, 1000) : v);
export const halfOf = run => toHim(halfWidth(run.count), MG.half, run.mk);
export const longOf = run => toHim(halfLength(run.count), MG.long, run.mk);
export const leftAt = (run, cx) => Math.min(halfOf(run), LANE_HALF + cx);
export const rightAt = (run, cx) => Math.min(halfOf(run), LANE_HALF - cx);
/** (no rail squashes him: his own shoulder stops at it) */
export const reachAt = run => Math.max(REACH_MIN, LANE_HALF - div(halfOf(run) * (100 - SQUASH + div(SQUASH * run.mk, 1000)), 100));
/** how many columns fire */
export const colsOf = n => (n < 1 ? 0 : Math.min(COLS, 1 + div((halfWidth(n) - BOT_HALF) * 2, COL_W)));
/** a column's place across: `c` of `m`, for an army at `cx` that stands out `l` left + `r` right */
export const colAt = (cx, l, r, c, m) => (m < 2 ? cx : cx - l + div((2 * c + 1) * (l + r), 2 * m));
/** the hits a second (× 60) of `m` columns with the gun `g` */
export const rateOf = (g, m) => (m < 1 ? 0 : GUNS[g].base + GUNS[g].per * m);
/** the hits an army of `n` lands on the gate it faces in ONE whole approach at the speed `v`, standing as far on that side as it can (and `all` = on both) */
export function approach(n, g, v = SPEED) {
  const m = colsOf(n), all = div(rateOf(g, m) * div(LIT, v), 3600), cx = Math.min(reachOf(n), 2250), l = leftOf(n, cx), r = rightOf(n, cx); let on = 0;
  for (let c = 0; c < m; c++) if (colAt(cx, l, r, c, m) > 0) on++;
  return { all, face: m ? div(all * on, m) : 0 };
}
/** THE WALL (P3G): what the leader at `x` stands before when his army lets him out to `reach`: the two rocks in the middle straight ahead; past them the way out to his rail counts as the whole way out to the
 *  outer rock (a wide army never brings him in front of that one) · and back: where he stands for lane `j` */
export function wallX(x, reach) { const a = x < 0 ? -x : x, i = ROCK_LANES[2], o = ROCK_LANES[3]; if (a <= i || reach >= o) return x; const v = i + div((a - i) * (o - i), Math.max(1, reach - i)); return x < 0 ? -v : v; }
export const wallSpot = (j, reach) => (j === 0 ? -Math.min(ROCK_LANES[3], reach) : j === 3 ? Math.min(ROCK_LANES[3], reach) : ROCK_LANES[j]);
/** THE WALL (P3G): the shots an army of `n` with the gun `g` still lands on the ONE rock it faces, from `late` ticks after the wall came into reach until its front touches it (one shot less than there may be, never under one) */
export const wallShots = (n, g, v, late = WALL.late) => Math.max(1, div(rateOf(g, colsOf(n)) * Math.max(0, div(RANGE - halfLength(n) - ROCK_D, v + WALL.v) - late), 3600) - 1);
/** … and its four numbers from the weakest (`n`) + how many % of it the other three are (WALL.over): the next one is 18 to 25 % higher whatever `n` is (P4A: a big army met 19 beside 45), no two alike */
export function wallRow(n, over) { const N = [n]; over.forEach((p, j) => N.push(Math.max(N[j] + 1, j ? div(n * p + 99, 100) : Math.max(div(n * 118 + 99, 100), Math.min(div(n * p + 99, 100), div(n * 125, 100)))))); return N; }
/** a gate on a count: ÷ floors, but never takes the leader (P3C: 1 stays 1) · a − that leaves nobody = 0 (a DIRECT HIT on him: the engine's own word for it) · never over COUNT_MAX · a gun gate leaves the count */
export function applyGate(count, op, n) {
  const v = op === ADD ? count + n : op === SUB ? count - n : op === MUL ? count * n : op === DIV ? Math.max(count < 1 ? 0 : 1, div(count, n)) : count;
  return v < 1 ? 0 : v > COUNT_MAX ? COUNT_MAX : v;
}
/** + and − count as they are shot; × ÷ and the gun gates are locked */
export const isLive = op => op === ADD || op === SUB;
