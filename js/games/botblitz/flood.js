// BOT BLITZ — THE FLOOD (P4K, the owner: "a whole entire road is full of them, the pink ones"; docs/botblitz.md "THE FLOOD"): three times before THE BOSS the road is pink from rail to rail, some 1,200 robots, and he mows them down. PURE + integers, part of the rules: engine.js runs it once a tick + brings
// the hits; bot.js + the picture only read it. NO NUMBER, no gap, no gate in it: it is no sum.
// It is FL.lanes lanes side by side, each with its own front: they all run at him, `v` a tick. ONE HIT BLOWS A HOLE where it lands: the robots nearest to it fall, so many that all his hits together could fell FL.over % of the flood — whatever army he has, worked out anew every tick. Where he does not shoot they come on + run past him.
// `run.fl` = null until it is on the course ahead, then { i: its first beat · y: the line of the pair in front of it · ph: WAIT, ON, PAST · t: ticks since it came · y1: where its front stood then · a: by lane, how many are gone (fell or ran past him), the front ones first · e: what is owed of the next hole (thousandths) · p: how many ran past him · d: how many fell · c: what is owed of the next bot he loses · n: his army as it came · f: the bots he lost }
import { FL, LANE_HALF, RANGE } from './tuning.js';
import { div } from './army.js';
import { giantOn } from './giant.js';

export const WAIT = 0, ON = 1, PAST = 2, ALL = FL.lanes * FL.per;
/** its numbers, for the hash (+ its lanes) */
export const LFIELDS = Object.freeze(['i', 'y', 'ph', 't', 'y1', 'e', 'p', 'd', 'c', 'n', 'f']);
export const newFlood = (i, y) => ({ i, y, ph: WAIT, t: 0, y1: 0, a: new Array(FL.lanes).fill(0), e: 0, p: 0, d: 0, c: 0, n: 0, f: 0 });
/** a lane stands a little further back than the next one: no two fronts in one line */
export const backOf = l => div((l * 5 % FL.lanes) * FL.gap, FL.lanes);
/** where robot `j` of lane `l` is now (FP, on the road) · which lane a place across is in · a lane's middle */
export const robotY = (F, l, j) => F.y1 + j * FL.gap + backOf(l) - FL.v * F.t;
export const laneAt = x => Math.max(0, Math.min(FL.lanes - 1, div((x + LANE_HALF) * FL.lanes, 2 * LANE_HALF)));
export const laneX = l => div((2 * l + 1) * LANE_HALF, FL.lanes) - LANE_HALF;
/** how long it is, from its first robot to its last */
export const LONG = FL.per * FL.gap;
/** is it on the road · may it be hit yet (it runs in from the horizon first) */
export const floodOn = run => !!run.fl && run.fl.ph === ON;
/** the nearest robot in reach of the lanes `lo` … `hi` → how far ahead it is, or null (THE GIANT stands before it: nothing reaches it, P4L) */
export function floodAt(run, lo = 0, hi = FL.lanes - 1) {
  if (!floodOn(run) || run.fl.t < FL.rush || giantOn(run)) return null; const F = run.fl; let f = RANGE + 1; for (let l = lo; l <= hi; l++) if (F.a[l] < FL.per) f = Math.min(f, robotY(F, l, F.a[l]) - run.y); return f <= RANGE ? f : null;
}
/** ONE HIT = so many robots (thousandths), for guns that land `rate` hits a minute (army.js#rateOf) at the speed `v`: FL.over % of them all, spread over the hits he has from its first robot in reach to its last one's end */
export const holeOf = (rate, v) => div(ALL * FL.over * 36000, Math.max(1, rate) * Math.max(1, div(FL.from + LONG, v + FL.v) - FL.rush));
/** … it lands in lane `c`: the robots nearest to it fall, one after the other, a lane further off counts as `side` more of the way; none is pushed back further than `deep`, but one always falls → how many */
export function mow(F, y, c, thousandths, lo, hi) {
  F.e += thousandths; const q = Math.max(1, div(F.e, 1000)); F.e = Math.max(0, F.e - q * 1000); let n = 0;
  for (; n < q; n++) {
    let b = -1, best = 1e9; for (let l = lo; l <= hi; l++) { if (F.a[l] >= FL.per) continue; const f = robotY(F, l, F.a[l]) - y; if (f > (n ? FL.deep : RANGE)) continue; const s = f + (l > c ? l - c : c - l) * FL.side; if (s < best) { best = s; b = l; } }
    if (b < 0) break; F.a[b]++;
  }
  F.d += n; return n;
}
/** what has come past his line since the last tick → how many robots */
export function flow(F, y) { let n = 0; for (let l = 0; l < FL.lanes; l++) while (F.a[l] < FL.per && robotY(F, l, F.a[l]) <= y) { F.a[l]++; n++; } F.p += n; return n; }
/** (THE GIANT rises) everything nearer than `to` bursts · (he is dead) all of it */
export function burst(F, y, to = 1e9) { let n = 0; for (let l = 0; l < FL.lanes; l++) while (F.a[l] < FL.per && robotY(F, l, F.a[l]) - y < to) { F.a[l]++; n++; } F.d += n; return n; }
/** nobody is left of it */
export const dry = F => F.p + F.d >= ALL;
