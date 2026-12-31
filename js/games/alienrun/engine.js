// THE ALIEN RUNNER — THE RULES (docs/alienrun.md "THE RULES"): 60 ticks a second, whole numbers, the same seed + the same swipes = the same run.
// Pure: no three.js, no DOM, no clock. createRun → swipe(run, 'l' | 'r' | 'u' | 'd') whenever a thumb says so → step(run) once a tick.
import { M, HZ, STAGES, MOON, FLIGHT, CRASH, NY, TS, BEAM, SHIELDS, SLOW_T, SLOW_PCT, SAFE_T, LANE, LANE_V, TALL, LOW, WIDE, DEEP, JUMP, DUCK_T, SLAM_T, BOUNCE, EARLY, SHIP,
  CELL_PTS, CELL_Y, CELL_REACH, BIG, MUG, J, D, X, KINDS, COW, MUGGER } from './tuning.js';
import { buildTrip, speedAt, stageAt, tripOf, poseOf, laneX, SEG, TRIP_LEN, ahead } from './course.js';

// what he is doing
export const RUN = 0, JUMPING = 1, DUCKING = 2, BOUNCING = 3, SLAMMING = 4, CLIMB = 5, DIVE = 6;
// what a tick can tell the view (run.ev: [what, a, b] — wiped by the next step)
export const EV = Object.freeze({ LANE: 1, JUMP: 2, DUCK: 3, LAND: 4, SLAM: 5, BOUNCE: 6, CELL: 7, HIT: 8, NEAR: 9, MUGGED: 10, CAUGHT: 11, LOST: 12, STAGE: 13, SHIELD: 14, OVER: 15, CLIMB: 16, DIVE: 17, WARN: 18 });

const P = { x: 0, y: 0, r: 0, side: 0 };
/** opts: stage (0 moon · 1 flight · 3 farm · 4 New York · 5 Times Square), trip (0 = the first) */
export function createRun(seed, { stage = MOON, trip = 0 } = {}) {
  const from = trip * TRIP_LEN + SEG[stage].from;
  const run = { seed: String(seed), stage0: stage, trip0: trip, from, d: from, t: 0, x: 0, lane: 1, y: 0, st: RUN, at: 0, y0: 0, want: '', wantT: -99, shields: SHIELDS, slow: 0, safe: 0, cells: 0, got: 0, big: 0, missed: 0, over: false, cause: -1,
    stage, trip, hits: [], mugs: 0, caught: 0, bounces: 0, mug: null, ev: [], log: [], course: null, o0: 0, c0: 0, r0: 0, taken: null, warned: 0 };
  run.course = buildTrip(run.seed, trip, { first: stage, opening: stage === MOON && trip === 0 }); fresh(run); run.y = rest(run);
  return run;
}
function fresh(run) { run.o0 = run.c0 = run.r0 = 0; run.taken = new Uint8Array(run.course.cells.length); run.done = new Uint8Array(run.course.obs.length); run.warned = 0; }
/** is he in his ship? (the crash's first third is still the ship) */
export const flying = run => run.stage === FLIGHT || (run.stage === CRASH && (run.d % TRIP_LEN) - SEG[CRASH].from < SEG[CRASH].len * 0.4);
const rest = run => (run.stage === FLIGHT ? SHIP.y : 0);
export const airborne = run => run.st === JUMPING || run.st === BOUNCING || run.st === SLAMMING;
export const metersOf = run => Math.floor((run.d - run.from) / M);
export const scoreOf = run => metersOf(run) + CELL_PTS * run.cells;
const jumpOf = run => (run.stage === MOON ? JUMP.moon : JUMP.earth);

/** a thumb's swipe: written down, it counts from the next tick on */
export function swipe(run, dir) { if (run.over || !'lrud'.includes(dir) || run.log.length > 40000) return false; run.log.push([run.t, dir]); return true; }

function begin(run, st) { run.st = st; run.at = 0; run.want = ''; }
function act(run, k) {
  if (k === 'l' || k === 'r') { const n = run.lane + (k === 'l' ? -1 : 1); if (n < 0 || n > 2) return; run.lane = n; run.ev.push([EV.LANE, n, 0]); return; }
  if (run.stage === FLIGHT) {
    const st = k === 'u' ? CLIMB : DIVE;
    if (run.st === st) { run.want = k; run.wantT = run.t; return; }
    run.y0 = run.y - SHIP.y; begin(run, st); run.ev.push([k === 'u' ? EV.CLIMB : EV.DIVE, 0, 0]); return;
  }
  if (k === 'u') { if (airborne(run)) { run.want = 'u'; run.wantT = run.t; return; } begin(run, JUMPING); run.ev.push([EV.JUMP, 0, 0]); return; }
  // down: a duck; in a jump the slam first; after a bounce it waits for the ground
  if (run.st === JUMPING) { run.y0 = run.y; begin(run, SLAMMING); run.ev.push([EV.SLAM, 0, 0]); return; }
  if (run.st === BOUNCING || run.st === SLAMMING) { run.want = 'd'; run.wantT = run.t; return; }
  begin(run, DUCKING); run.ev.push([EV.DUCK, 0, 0]);
}
function land(run) {
  const w = run.want, ok = w && run.t - run.wantT <= EARLY; run.y = 0; run.st = RUN; run.at = 0; run.want = ''; run.ev.push([EV.LAND, 0, 0]);
  if (ok) act(run, w);
}
/** how high he is at tick `a` of a jump */
export const arcAt = (A, a) => (a <= 0 || a >= A.t ? 0 : Math.floor(4 * A.h * a * (A.t - a) / (A.t * A.t)));
export const bounceAt = a => (a < BOUNCE.up ? BOUNCE.h - Math.floor((BOUNCE.h - BOUNCE.from) * (BOUNCE.up - a) * (BOUNCE.up - a) / (BOUNCE.up * BOUNCE.up)) : Math.max(0, BOUNCE.h - Math.floor(BOUNCE.h * (a - BOUNCE.up) * (a - BOUNCE.up) / ((BOUNCE.t - BOUNCE.up) * (BOUNCE.t - BOUNCE.up)))));
/** the ship's way off its middle at tick `a` of a climb / a dive that began at `y0` */
export function shipAt(goal, y0, a) {
  const E = SHIP.ease, s = u => u * u * (3 * E - 2 * u) / (E * E * E);
  if (a >= SHIP.t) return 0;
  if (a < E) return Math.floor(y0 + (goal - y0) * s(a));
  return a > SHIP.t - E ? Math.floor(goal * s(SHIP.t - a)) : goal;
}

/** where the mugger is once he has the cells: his lane (the next row's; he switches when the row before is behind him) */
export function mugLane(run) { const R = run.course.rows; let i = run.r0; while (i < R.length && R[i].m < 0 && R[i].d < run.d + 4000 * M) i++; return i < R.length && R[i].m >= 0 ? R[i].m : run.mug.lane; }

/** one tick */
export function step(run) {
  if (run.over) return run;
  run.ev.length = 0;
  // ---- the swipes of this tick
  let i = run.log.length; while (i > 0 && run.log[i - 1][0] === run.t) i--;
  for (; i < run.log.length; i++) act(run, run.log[i][1]);
  run.t++;
  // ---- the way
  const full = speedAt(run.d); run.v = run.slow > 0 ? Math.floor(full * SLOW_PCT / 100) : full; run.d += run.v;
  if (run.slow > 0) run.slow--; if (run.safe > 0) run.safe--;
  const st = stageAt(run.d);
  if (st !== run.stage) {
    run.stage = st; run.st = RUN; run.at = 0; run.want = ''; run.y = rest(run); run.ev.push([EV.STAGE, st, 0]);
    if (st === CRASH || st === TS) { if (run.shields < SHIELDS) { run.shields++; run.ev.push([EV.SHIELD, run.shields, 0]); } }
    if (run.mug) { run.mug = null; run.ev.push([EV.LOST, 0, 0]); }
    if (tripOf(run.d) !== run.trip) { run.trip = tripOf(run.d); run.course = buildTrip(run.seed, run.trip); fresh(run); }
  }
  // ---- sideways + up
  const tx = laneX(run.lane); run.x = run.x < tx ? Math.min(tx, run.x + LANE_V) : Math.max(tx, run.x - LANE_V);
  if (run.st !== RUN) {
    run.at++;
    if (run.st === JUMPING) { const A = jumpOf(run); if (run.at >= A.t) land(run); else run.y = arcAt(A, run.at); }
    else if (run.st === BOUNCING) { if (run.at >= BOUNCE.t) land(run); else run.y = bounceAt(run.at); }
    else if (run.st === SLAMMING) { if (run.at >= SLAM_T) { run.y = 0; run.st = RUN; run.ev.push([EV.LAND, 1, 0]); const w = run.want; act(run, w === 'u' ? 'u' : 'd'); } else run.y = Math.floor(run.y0 * (SLAM_T - run.at) / SLAM_T); }
    else if (run.st === DUCKING) { if (run.at >= DUCK_T) { run.st = RUN; run.at = 0; } }
    else { run.y = SHIP.y + shipAt(run.st === CLIMB ? SHIP.climb : SHIP.dive, run.y0, run.at); if (run.at >= SHIP.t) { const w = run.want, ok = w && run.t - run.wantT <= EARLY; run.st = RUN; run.at = 0; run.want = ''; if (ok) act(run, w); } }
  }
  const ship = run.stage === FLIGHT, foot = ship ? run.y - SHIP.half : run.y, top = ship ? run.y + SHIP.half : run.y + (run.st === DUCKING ? LOW : TALL);
  // ---- the props
  const O = run.course.obs, R = run.course.rows;
  while (run.o0 < O.length && O[run.o0].d + (O[run.o0].len + 4000) * HZ * 2 < run.d) run.o0++;
  while (run.r0 < R.length && R[run.r0].end + Math.floor(R[run.r0].v * 0.12) * HZ < run.d) run.r0++;
  for (let k = run.o0; k < O.length; k++) {
    const o = O[k], dist = o.d - run.d; if (dist > 3 * full * HZ) break;
    if (run.done[k]) continue;
    const K = KINDS[o.k];
    if (K.id === 'duster' && dist < 2 * full * HZ && run.warned <= k) { run.warned = k + 1; run.ev.push([EV.WARN, o.k, k]); }
    if (K.mv === 'swing' && dist < 1.5 * full * HZ && run.warned <= k) { run.warned = k + 1; run.ev.push([EV.WARN, o.k, k]); }
    if (dist > 60 * M) continue;
    poseOf(o, dist, P);
    if (P.r >= DEEP) continue;
    if (P.r + o.len <= -DEEP) { run.done[k] = 1; if (o.near && !o.hit) run.ev.push([EV.NEAR, o.k, o.near]); continue; }   // (1 it passed on his left · 2 right · 3 under him · 4 over him)
    const away = Math.abs(run.x - P.x) - (o.hw + WIDE);
    if (away >= 0) { if (away < 420 && run.x !== tx) o.near = P.x < run.x ? 1 : 2; continue; }
    if (o.k === COW) {
      // coming down on her with the feet above half her height is ALWAYS a bounce (on the way up too: the doubt goes to him)
      if (foot * 2 >= K.h1) { if (run.st !== BOUNCING || run.at > 20) { begin(run, BOUNCING); run.y = Math.max(run.y, BOUNCE.from); run.bounces++; run.done[k] = 1; run.ev.push([EV.BOUNCE, 0, 0]); } continue; }
    } else if (foot >= K.h1 + P.y || top <= K.h0 + P.y) { if ((K.rule === J && foot - K.h1 < 220) || (K.rule === D && run.st === DUCKING && run.at < 6)) o.near = K.rule === J ? 3 : 4; continue; }
    if (run.safe > 0) continue;
    if (o.k === MUGGER) { run.done[k] = 1; mugged(run); continue; }
    // ---- A HIT
    o.hit = 1; run.done[k] = 1; run.shields--; run.slow = SLOW_T; run.safe = SAFE_T; run.hits.push([o.k, run.t, run.stage]); run.ev.push([EV.HIT, o.k, run.shields]);
    if (run.shields <= 0) { run.over = true; run.cause = o.k; run.ev.push([EV.OVER, o.k, 0]); return run; }
  }
  // ---- the cells
  const C = run.course.cells, mid = ship ? run.y : run.y + (run.st === DUCKING ? LOW / 2 : CELL_Y);
  while (run.c0 < C.length && C[run.c0].d < run.d - CELL_REACH.d * HZ) { if (C[run.c0].big && !run.taken[run.c0]) run.missed++; run.c0++; }
  for (let k = run.c0; k < C.length && C[k].d <= run.d + CELL_REACH.d * HZ; k++) {
    if (run.taken[k] || Math.abs(C[k].x - run.x) >= CELL_REACH.x) continue;
    const b = C[k].big || 0, n = b ? BIG.worth : 1; if (Math.abs(C[k].y - mid) >= (b === 2 ? BIG.low : b ? BIG.up : CELL_REACH.y)) continue;
    run.taken[k] = 1; run.cells += n; run.got += n; if (b) run.big++; run.ev.push([EV.CELL, k, b]);
  }
  // ---- the chase
  if (run.mug) {
    const m = run.mug; m.t++; m.lane = mugLane(run); const mx = laneX(m.lane); m.x = m.x < mx ? Math.min(mx, m.x + LANE_V) : Math.max(mx, m.x - LANE_V);
    if (Math.abs(run.x - m.x) < LANE / 2) m.in++;
    if (m.in >= MUG.in) { const back = m.n + Math.floor(m.n / MUG.bonus); run.cells += back; run.caught++; run.mug = null; run.ev.push([EV.CAUGHT, back, m.n]); }
    else if (m.t >= MUG.within) { run.mug = null; run.ev.push([EV.LOST, m.n, 0]); }
  }
  return run;
}
function mugged(run) {
  if (run.cells < MUG.min) return;
  const n = Math.min(MUG.take, run.cells); run.cells -= n; run.mugs++; run.mug = { n, t: 0, in: 0, lane: run.lane, x: run.x }; run.mug.lane = mugLane(run); run.ev.push([EV.MUGGED, n, 0]);
}

/** a run again from its seed + its swipes: up to `ticks` (or its end) */
export function replay({ seed, stage = MOON, trip = 0, log, ticks = Infinity }) {
  const run = createRun(seed, { stage, trip }); let i = 0;
  while (!run.over && run.t < ticks) { while (i < log.length && log[i][0] === run.t) swipe(run, log[i++][1]); step(run); if (i >= log.length && ticks === Infinity && run.t > (log.length ? log[log.length - 1][0] : 0) + 60 * HZ) break; }
  return run;
}
/** one number for the whole state (the golden run) */
export function stateHash(run) { let h = 2166136261; for (const n of [run.t, run.d % 1e9, Math.floor(run.d / 1e9), run.x, run.y, run.st, run.at, run.lane, run.shields, run.cells, run.got, run.big, run.bounces, run.mugs, run.caught, run.hits.length]) h = Math.imul(h ^ (n | 0), 16777619); return h >>> 0; }
export { ahead };
void X; void D; void NY; void BEAM; void STAGES;
