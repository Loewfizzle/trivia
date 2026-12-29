// BOT BLITZ — THE ARMY's OWN MATHS (docs/botblitz.md "THE RULES"): its width + length by its count, how far it steers, its columns, what it shoots in one approach,
// what a gate makes of it. PURE + integers: the engine, the course (what a pair is worth at the expected army), the autopilot + the picture all read this one file.
import { MG, BAR, RANGE, ROCK_D, ROCK_LANES, WALL, LANE_HALF, COUNT_MAX, WIDE, BOT_HALF, WIDTH_K, LONG, REACH_MIN, SQUASH, ADD, SUB, MUL, DIV, COLS, COL_W, GUNS, LIT, SPEED, FAST } from './tuning.js';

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
/** the army's half width (FP) in the open — a pure function of its count; from WIDE bots on it never gets wider (P4B: THE COLUMN) */
export const halfWidth = n => (n < 1 ? 0 : BOT_HALF + isqrt((Math.min(n, WIDE) - 1) * WIDTH_K));
/** its half length: what can be hit. The tail behind it (swarm.js) is no part of the rules */
export const halfLength = n => (n < 1 ? 0 : div(halfWidth(n) * LONG, 100));
/** how far from the middle the centre may stand: a small army until its edge is squashed a little by the rail, any army REACH_MIN at least */
export const reachOf = n => Math.max(REACH_MIN, LANE_HALF - div(halfWidth(n) * (100 - SQUASH), 100));
/** THE SHAPE (the one that is drawn): how far it stands out left + right of its centre at `cx` — the rail squashes the side it touches */
export const leftOf = (n, cx, a = -LANE_HALF) => Math.max(0, Math.min(halfWidth(n), cx - a));
export const rightOf = (n, cx, b = LANE_HALF) => Math.max(0, Math.min(halfWidth(n), b - cx));
// ---- THE ARMY OF A RUN: the same shape, or — while the bots are one MEGA BOT (`run.mk` 0 … 1000 of the way to him) — his narrow one: every rule reads its width here
const toHim = (v, his, mk) => (mk ? v + div((his - v) * mk, 1000) : v);
export const halfOf = run => toHim(halfWidth(run.count), MG.half, run.mk);
export const longOf = run => toHim(halfLength(run.count), MG.long, run.mk);
/** THE ROAD HE HAS (P4J): from rail to rail; inside a barrier the concrete is one of its edges, it comes over in BAR.into ticks (`run.nb.q`); P4K: until he has passed the gates it is the edge of the big block before them */
const thick = B => (B.k ? BAR.half : BAR.block);
export const edgeL = run => (run.nb && run.nb.sd > 0 ? div((LANE_HALF + thick(run.nb)) * run.nb.q, BAR.into) - LANE_HALF : -LANE_HALF);
export const edgeR = run => (run.nb && run.nb.sd < 0 ? LANE_HALF - div((LANE_HALF + thick(run.nb)) * run.nb.q, BAR.into) : LANE_HALF);
export const leftAt = (run, cx) => Math.max(0, Math.min(halfOf(run), cx - edgeL(run)));
export const rightAt = (run, cx) => Math.max(0, Math.min(halfOf(run), edgeR(run) - cx));
/** (no rail squashes him: his own shoulder stops at it) */
export const reachAt = run => Math.max(REACH_MIN, LANE_HALF - div(halfOf(run) * (100 - SQUASH + div(SQUASH * run.mk, 1000)), 100));
/** HOW FAR HE CAN GO (P4J: the one place that says it): the lowest + the highest place of his centre. Without a barrier − and + reachAt */
export function roomAt(run) {
  const R = reachAt(run), B = run.nb; if (!B || !B.sd || !B.q) return [-R, R]; const h = div(halfOf(run) * (100 - SQUASH), 100);
  return B.sd > 0 ? [Math.min(R, Math.max(-R, edgeL(run) + h)), R] : [-R, Math.max(-R, Math.min(R, edgeR(run) - h))];
}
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
