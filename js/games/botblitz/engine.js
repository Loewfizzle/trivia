// BOT BLITZ — THE PURE ENGINE (docs/botblitz.md "THE RULES"; JAYWALK's contract): 60 ticks a second, INTEGERS ONLY, no Math.random, no Date, no frame clock.
// A run = (the rules' version, the seed, the log: the steering + the presses): the same three give the same run on every phone and in a replay. What is drawn is decoration.
import { RULES, FIRST_RED, SPEED, LANE_HALF, START, COUNT_MAX, ADD, SUB, MUL, DIV, GUN, CEILING, AHEAD, RIFLE, MINIGUN, MINI_TICKS, worthAt, chipAt, COLS, RANGE, LIT, AIM_HELP, CX_MAX, THINGS,
  GI, COLOSSUS, BLOB, UFO, BRUTE, ROGUES, ROCK, POD, STRAY, BY, UF, BR, BD, RG, foeHit, FOE, WAVES, RO, BLOB_D, BLOB_T, BLOB_LEAST, TRADE, ROCK_D, ROCK_V, ROCK_AT, ROCK_FREE, ROCK_W, ROCK_LANES, WALL, ROCKETS, ARC, SHIELD, SPECIALS, RK, AR, POD_D, STRAY_W, TOUCH, LASER, STEEL, STEEL_PCT, ROCK_PCT, RAIN, MEGA, MG, BEAM, LEAD, SAVE, LZ, BS, BOSS, FLOOD, FL, GATE_EVERY, STREAM, SM, AMBUSH, AM, PACK, BAR, AV, cutAt, DOCK, FP, isGood, isEnemy } from './tuning.js';
import { div, isqrt, clamp, halfWidth, halfOf, longOf, leftAt, rightAt, reachAt, roomAt, colsOf, colAt, rateOf, applyGate, isLive, speedAt, wallShots, wallRow, wallX } from './army.js';
import { fireAt, REAL, realFor, squadLimit, rowAt, startOf, placeOf, lineOf, speedOf, firstOf, zoneOf, sectorOf, sectorAt, BOSS_K } from './course.js';
import { CORE, newBoss, fightTick, still, isOpen, fighting, targetOf, hitWorth, clearPairs, toCore, HEART, DYING, GONE, LEFT, RIGHT, FIELDS } from './fight.js';
import { newFlood, floodOn, floodAt, laneAt, laneX, holeOf, mow, flow, dry, burst, LFIELDS, WAIT, ON, PAST } from './flood.js';
import { newGiant, giantTick, giantOn, needOf, aimed, pieceOf, holds, lost, GFIELDS, WAIT as BELOW, RISE, FIGHT, FALLEN, DEAD, OFF } from './giant.js';
import { AFIELDS, newAmbush, ambushOf, wallAt, melt, burn } from './ambush.js';
import { newGroup, streamAim, rowsOf, inRow, behind, leftOf, deepOf, gapOf, tollAt, strikeAt, settle, SFIELDS } from './stream.js';
import { newBar, sumsOf, packAt, packHit, packRow, packY, strike, meetAt, packLeft, BFIELDS } from './barrier.js';
export { floodOn, floodAt } from './flood.js';
export { wallAt } from './ambush.js';
export { packAt } from './barrier.js';
export { streamAim } from './stream.js';
export { div, isqrt, halfWidth, halfLength, reachOf, leftOf, rightOf, halfOf, longOf, leftAt, rightAt, reachAt, roomAt, edgeL, edgeR, colsOf, colAt, rateOf, approach, applyGate, isLive, speedAt } from './army.js';

/** which things a shot can hit (THE UFO: only in his swoop) */
export const isTarget = T => T.hp > 0 && T.st < 9 && T.k !== STRAY && !(T.k === POD && T.st) && !(T.k === UFO && T.st < 3);
/** what STOPS a shot: a target — or gray steel, that nothing can shoot */
export const stops = T => isTarget(T) || (T.k === STEEL && T.st < 9);
/** the gun it fires now: the timed MINIGUN over the permanent level */
export const gunOf = run => (run.mini > 0 ? MINIGUN : run.gun);
/** is he whole (the join done): ONE cannon, everything it has into one target · the hits a second (× 60) the run makes now */
export const isMega = run => run.sp === MEGA && run.mk >= 1000;
export const rateNow = run => (isMega(run) ? rateOf(MINIGUN, COLS) : rateOf(gunOf(run), colsOf(run.count)));

export const ST_RUN = 0, ST_OUT = 1, ST_CEILING = 2;
/** a new run: `x` = where the thumb asks the centre to be · `cx` = where it stands · `gun` the permanent level + `mini` the MINIGUN's ticks left · `sp` the special +
 *  `spT` its ticks left · `mk` how far (0 … 1000) the army is ONE MEGA BOT: its width is his by as much · `rows` the pairs ahead (each gate its own live { op, n }: rowAt's row is never written) · `things` THE ONE LIST of what stands on the
 *  causeway · `mp` HIS STRETCH ahead (his waves, or the light one of who missed his pod: { i, y, e, wp, him, not }), `ms` where it is (0 none · 1 waiting · 2 his · 3 the other), `rain` the bots it rained · `wp` his weapon (tuning.js#WAVES), `wt` the ticks it has run, `wn` how many waves ·
 *  THE AVALANCHE: `av` + `ae` where its shout + its end stand (0 = none ahead), `an` its rows, `ac` = it was called · RAMPAGE: `rg` the right picks in a row (RG.lit of them are there from the start, P4I-2; RG.need = it is full + waits for the button), `rn` the ones for the next while it waits, `rt` its ticks left, `x2` = the next ship pays double, `rams` how many were pressed, `presses` their ticks (the log's second half) · THE BOSS (P3F): `bd` his sector ahead ({ i, y, pairs }), `boss` himself (fight.js), `met` = 0 never seen · 1 met · 2 beaten, `prize` the points for that, `ot` = OVERTIME (from `oy`, tick `ott`, on: everything pays double), `skip` = the road a win jumped over (it pays nothing) · THE WALL (P3G): `wi` the beat of the one that is told (−1: none yet), `walls` how many there were, `wo` its open lanes (a bit each), `wb` = the weakest's lane + 1 once that one is down (0: it stands), `wc` the count as it touched, `wd` what it took so far · `lost` = things that did not fit on the list (never) · `fa` what is owed of the next hit, `shots` how many there were. `also` = the speed proof's 2nd special · THE FLOOD (P4K): `fl` = its own state (flood.js), null until it is on the course ahead, `nf` = how many there were · THE GIANT (P4L): `gi` = his own state (giant.js), null until his flood is on the course ahead · `sk` = the pink robots he SHOT, a point each (P4L) · NO WAY BACK (P4J): `nb` = the barrier ahead or round him (barrier.js), null without one, `nw` = how many there were · `pk` = the first magenta group of the run that came into reach (0: none yet), `pw` = what a hit takes off it: he faces it, it dies ·
 *  THE LEADER: `cr` = his armour is cracked · `sf` the ticks he + his drones are still safe after a crack · `cracks` + `mends` how often he was cracked + repaired · THE ARMY SAVES YOU (P4B): `saves` how often it did, `n0` = the count as this tick began (what the screen shows) ·
 *  `zone` = it starts at that zone's own minute (course.js#startOf: `y0` there; never a best) · `bank` = what the mothership took, `stops` = how often, `dk` = the ticks of the stop it is in (0 = none), `dl` its length */
export function createRun({ seed, count = 0, gun = 0, special = 0, also = 0, zone = 1, weapon = 0 } = {}) {
  const at = zone > 1 ? startOf(String(seed), zone) : null; if (at) gun = Math.max(gun, RIFLE); count = count || (at ? at.count : START);
  const run = { v: RULES, seed: String(seed), t: 0, y: at ? at.y : 0, y0: at ? at.y : 0, bank: 0, stops: 0, zone, dk: 0, dl: 0, x: 0, cx: 0, count, peak: count, gate: 0, st: ST_RUN, by: 0, gun: Math.min(gun, RIFLE), mini: gun === MINIGUN ? MINI_TICKS : 0, sp: special, spT: special ? SPECIALS[special].ticks : 0, sp2: also, mk: 0,
    rkT: 0, rk: [], arcT: 0, arc: [], fa: 0, shots: 0, hits: 0, kills: 0, next: at ? at.i : 0, rows: [], things: [], mp: null, ms: 0, rain: 0, wp: weapon, wt: 0, wn: 0, av: 0, ae: 0, an: 0, ac: 0, rg: RG.lit, rn: 0, rt: 0, x2: 0, rams: 0, bd: null, boss: null, fl: null, nf: 0, gi: null, sk: 0, nb: null, nw: 0, sv: 0, sg: [], sn: 0, st0: 0, am: 0, wl: null, rw: 0, kp: 0, sh: sectorAt(zone), pk: 0, pw: 0, met: 0, prize: 0, ot: 0, oy: 0, ott: 0, skip: 0, wi: -1, walls: 0, wo: 0, wb: 0, wc: 0, wd: 0, lost: 0, cr: 0, sf: 0, cracks: 0, mends: 0, saves: 0, n0: count, log: [], presses: [], hit: new Int32Array(COLS), m: 0 };
  bring(run);
  return run;
}
export const isOver = run => run.st !== ST_RUN;
/** THE SCORE: 10 a unit rolled + 10 a bot the mothership banked + THE BOSS's prize + THE GIANT's + 1 a pink robot he shot (P4L) · in OVERTIME a unit pays 10 more (the road a win skips pays nothing) */
export const scoreOf = run => div((run.y - run.y0 - run.skip) * 10, FP) + run.bank * 10 + run.prize + run.sk + (run.ot ? div((run.y - run.oy - run.skip) * 10, FP) : 0);
/** the next pair ahead (the first row with gates) */
export const nextRow = run => { for (const r of run.rows) if (r.l) return r; return null; };
/** is this pair lit (does it count hits)? only the nearest, from LIT ahead */
export const isLit = (run, r) => r === nextRow(run) && r.y - run.y <= LIT;

/** A GUN GATE as this run sees it: the RIFLE is for good — who has it finds the gate's other card there; the MINIGUN is always offered again */
function gateFor(run, g) {
  if (g && g.gun) { const G = g.gun; if (G.g === RIFLE && run.gun >= RIFLE) { g.op = G.alt[0]; g.n = G.alt[1]; } else { g.op = GUN; g.n = G.g; } }
  return g;
}
const gate = ([op, n, a, b]) => (op === GUN ? { op, n, gun: { g: n, alt: [a, b] } } : { op, n, gun: null });
/** one thing of the course on the causeway, at the distance `y` (c1: the count as it first touched the army · c2: what it took since — P4B) */
function stand(run, id, y, s) {
  if (run.things.length >= THINGS) { run.lost++; return; }
  run.things.push({ id, k: s.k, y, x: s.x, w: s.k === ROGUES ? halfWidth(s.n) : s.w, d: s.k === ROGUES ? halfWidth(s.n) : s.k === BLOB ? BLOB_D : s.k === ROCK || s.k === STEEL ? ROCK_D : s.k === POD ? POD_D : s.k === BRUTE ? BR.d : 300,
    hp: s.n || 0, m: s.n || 0, n0: s.k === ROCK ? s.n : 0, st: 0, tm: 0, ax: s.k === LASER ? s.far : s.x, got: 0, acc: 0, turn: 0, v: s.v || 0, dir: s.x > 0 ? -1 : 1, r: s.r || 0, g: s.g || 0, dr: s.dr || 0, sw: 0, c1: 0, c2: 0 });
}
/** HIS STRETCH: he stands → his three waves come to life · the army rolled past his pod → the light stretch does. The course is the same for everybody: both are written in it */
function stretch(run) {
  const R = run.mp; if (run.ms !== 1) return;
  const him = run.sp === MEGA; if (!him && run.y < R.y + 3000) return;
  run.ms = him ? 2 : 3; run.rain = 0; let j = him ? 1 : 25; for (const s of him ? R.him : R.not) stand(run, R.i * 16 + j++, R.y - s.back, s);
}
/** what he smashed rains its bots into the army */
function rain(run, T) { const n = run.sp === MEGA && T.g ? Math.min(T.g, div(run.mp ? run.mp.e * RAIN : 0, 100) - run.rain) : 0; if (n < 1) return 0; run.rain += n; join(run, n); return n; }
/** the course ahead comes to life (course.js: pure in the seed + the beat) */
function bring(run) {
  for (;;) {
    let B = rowAt(run.seed, run.next);
    if (B.y - run.y > AHEAD) return;
    let j = 0; for (const s of B.things) stand(run, B.i * 16 + j++, B.y - s.back, s);
    if (B.his) { run.mp = { i: B.i, y: B.y - B.things[0].back, e: B.his.e, wp: B.his.wp, him: B.his.him, not: B.his.not }; run.ms = 1; }
    if (B.stream) { let q = 0; for (const s of B.stream) run.sg.push(newGroup(B.i * 4 + q++, B.y - s.back, s)); }
    if (B.flood) { run.fl = newFlood(B.i, lineOf(B.i - 1)); if (B.flood > 1) run.gi = newGiant(B.i, run.seed); }
    if (B.boss) run.bd = { i: B.i, y: B.y, pairs: B.boss.pairs };
    // (P4J: two blue gates would both be MAX for a very big army: it gets two red ones, before anybody sees the pair)
    if (B.bar && !yields(run, B.y)) { run.nb = newBar(B.i, B.y, lineOf(B.i + 2) - LIT, speedOf(B.i)); if (run.count > BAR.red[run.nw ? 1 : 0] && isGood(B.l[0])) B = { ...B, l: [SUB, B.l[1]], r: [SUB, B.r[1]] }; }
    if (B.av) { run.av = B.av.call; run.ae = B.av.end; run.an = B.av.n; run.ac = 0; }
    run.rows.push({ i: B.i, y: B.y, l: B.l ? gateFor(run, gate(B.l)) : null, r: B.r ? gateFor(run, gate(B.r)) : null, stop: B.stop, zone: B.zone, plan: B.plan, danger: B.danger, set: 0 }); run.next++;
  }
}
/** THE FIRST RED GATES (P4H): a − over three quarters of his real army becomes three quarters of it (at least 1); of two − the smaller shrinks in proportion. What stands on the gate is what it takes */
function spare(run, R) {
  if (R.i < FIRST_RED.from || R.i > FIRST_RED.to) return;
  const L = [R.l, R.r].filter(g => g.op === SUB), big = Math.max(0, ...L.map(g => g.n)), most = Math.max(1, div(run.count * FIRST_RED.most, 100)); if (big <= most) return;
  for (const g of L) g.n = g.n === big ? most : Math.max(1, div(g.n * most, big));
}
/** THE NUMBERS ARE HONEST (P4J, the owner: they changed threefold before his eyes): what is made for the army he really has is set ONCE, as the pair is GATE_EVERY away (no nearer pair stands before it: as he comes out of that one), and from then on only his own shots change it. Until then that gate shows its sign alone (untold): here is everything that is set —
 *  a − of the first red gates · THE SUMS PAY (P4H): the + beside a ×, the − beside a ÷ (course.js#realFor) · both gates + the squads of NO WAY BACK */
/** (P4L) … of NO WAY BACK so early that BAR.read ticks are left before his side is fixed */
const readAt = run => BAR.fix + Math.max(GATE_EVERY, BAR.read * speedAt(run.y));
function real(run) {
  const R = nextRow(run), B = run.nb; if (!R || R.set || R.y - run.y > (B && B.i === R.i ? readAt(run) : GATE_EVERY)) return; R.set = 1; spare(run, R);
  if (B && B.i === R.i) { const S = sumsOf(run.seed, R.i, [R.l.op, R.r.op], run.count, div(fireAt(run.count, R.i, run.gun) * BAR.thumb, 100), !run.nw); R.l.n = S.l[1]; R.r.n = S.r[1]; B.n0 = B.a = B.b = S.n; return; }
  if (R.i < REAL || (run.boss && run.boss.ph !== GONE) || run.sp === MEGA) return;
  const [g, o] = R.l.op === MUL || R.l.op === DIV ? [R.l, R.r] : [R.r, R.l]; if ((g.op === MUL && o.op === ADD) || (g.op === DIV && o.op === SUB)) o.n = realFor(run.seed, R.i, g.op, g.n, run.count, run.gun);
}
/** is this gate's number not set yet (the picture: its sign alone · the bot: he can't count with it)? */
export function untold(run, R, g) {
  if (R.set || !g || !isLive(g.op)) return false; if (run.nb && run.nb.i === R.i) return true; const o = g === R.l ? R.r : R.l;
  return (R.i >= REAL && (g.op === ADD ? o.op === MUL : o.op === DIV)) || (g.op === SUB && R.i >= FIRST_RED.from && R.i <= FIRST_RED.to);
}
/** the thumb moved: the centre is asked for at `x` (FP) from the NEXT tick on. One change event a tick at most → true when it was logged */
export function steer(run, x) {
  const v = Math.round(x) || 0;
  if (run.st !== ST_RUN || v === run.x) return false;
  const L = run.log, last = L.length ? L[L.length - 1] : null;
  if (last && last[0] === run.t) last[1] = v; else L.push([run.t, v]);
  run.x = v;
  return true;
}

const say = (ev, e) => { if (ev) ev.push(e); };
/** THE END: he breaks apart. The drones he still had stay counted (they power down: nobody was taken from him) */
function out(run, by, ev, at) { run.st = ST_OUT; run.by = by; say(ev, { k: 'out', by, left: run.count - 1, ...at }); }
/** nothing can crack him: the SHIELD, MEGA BOT, a stop of the mothership */
const covered = run => run.sp === SHIELD || run.sp2 === SHIELD || run.sp === MEGA || run.dk > 0;
/** does a thing `w` (half) wide at `x` cover his own width? */
const onHim = (run, x, w) => (x > run.cx ? x - run.cx : run.cx - x) < w + LEAD.half;
/** the things that came to the army in one row with `T`: they are ONE hit (an avalanche's row, a wall over half the road, THE WALL). They roll one after another within a tick: one that has not moved yet stands a step further out, one that has a step nearer */
const rowOf = (run, T) => { const v = T.k === ROCK && T.r ? WALL.v : T.k === STEEL && T.v ? T.v : ROCK_V; return T.k === STEEL || T.k === ROCK ? run.things.filter(o => o.k === T.k && o.y - T.y <= v && T.y - o.y <= v) : [T]; };
/** as a hit first touches the army: how many he had — what the screen showed as this tick began, or as the first of its row did */
function touched(run, T) { if (!T.c1) T.c1 = Math.max(run.n0, run.count, ...rowOf(run, T).map(o => o.c1 || 0)); }
/** a crowd: how many bots it still takes from where they stand now */
const toll = (run, T, o) => Math.min(T.hp, Math.max(0, Math.min(T.n0, div(T.n0 * o, 2 * T.w) + 1) - T.got));
/** has it touched the army, and does it end him as things stand? */
function dooms(run, T) {
  if (!T.c1 || T.st >= 9) return false;
  if (T.k === STEEL || T.k === ROCK) return T.st === 1 && !T.turn && onHim(run, T.x, T.w);
  if (T.k === LASER) return T.st === 1 && !inGap(run, T);
  return (T.k === BLOB || T.k === ROGUES) && T.got > 0 && toll(run, T, overlap(run, T.x, T.w, T.y - run.y, T.d)) >= run.count - div(T.n0, TRADE) - 1;
}
/** THE ARMY SAVES YOU (P4B): how many bots a save would go by now, 0 = none: enough of them now, or enough as what is about to end him touched them — THE SCREEN'S BLUE IS THIS AND NOTHING ELSE, so blue is always kept */
export function savers(run, c1 = 0) { return enough(run, Math.max(c1, run.n0, run.count)); }
function enough(run, n) {
  if (run.saves >= SAVE.most) return 0; if (n < SAVE.need && run.boss && run.boss.lz === 2) n = Math.max(n, run.boss.c1);
  if (n < SAVE.need) for (const T of run.things) if (T.c1 > n && dooms(run, T)) n = T.c1;
  return n >= SAVE.need ? n : 0;
}
/** (the picture) 0 he is whole, or nothing is left that could save him · 1 cracked, a save left, too few bots · 2 cracked, and they would save him */
export const saveState = run => (!run.cr || run.saves >= SAVE.most ? 0 : savers(run) ? 2 : 1);
/** THE WARNING (P4C, the picture + the heart; danger.js): 0 nothing can crack him (whole, a SHIELD, MEGA BOT, a stop) · 1 a hit on him ends the run: too few bots, or no save left · 2 his army would save him. Asked AFTER a tick, for
 *  what comes in the next one: it goes by the bots he has now, not by those he had as this tick began */
export const warnOf = run => (!run.cr || covered(run) ? 0 : enough(run, run.count) ? 2 : 1);
/** THE SHUT CORE (P4C, picture + sound only: nothing is hit): his core is all that is left, its shutters are closed and no lit pair takes your bolts — they fly at it + bounce off */
export const atShutters = run => fighting(run) && run.boss.ph === CORE && !targetOf(run) && !run.rows.some(r => r.l && isLit(run, r));
/** … half of them are gone IN ALL: what this hit already took is part of it (a crowd that ate more gives it back). He stays cracked; what came at him is thrown aside */
function rescue(run, by, ev, at, T, n1) {
  const row = T && T.y != null ? rowOf(run, T) : [], had = row.length > 1 ? row.reduce((a, o) => a + (o.c2 || 0), 0) : (T && T.c2) || 0, cost = div(n1 * SAVE.cost, 100), from = run.count;
  run.count = Math.max(1, Math.min(COUNT_MAX, from + had - cost)); run.sf = LEAD.safe; run.saves++; const gone = []; for (const o of row) if ((o.k === STEEL || o.k === ROCK) && o.st < 9 && (o === T || o.r || o.st === 1)) { o.st = 10; gone.push(o.x); }
  say(ev, { k: 'save', by, ...at, n: cost, had, from, to: run.count, n1, left: SAVE.most - run.saves, gone });
}
/** A DIRECT HIT ON THE LEADER: whole → his armour cracks + LEAD.safe ticks of peace; cracked → his army takes it for him, or true: the run is over. `T` = what hit him (none: a gate — nobody saves him from his own choice) */
function direct(run, by, ev, at, T = null) {
  if (covered(run) || run.sf > 0) return false;
  // (P4I: what the screen showed as this tick began is what counts, blue or red: run.sv. The big crowds of the late minutes could cross the line within one tick)
  if (run.cr) { const n1 = T ? Math.max(run.sv, run.sv && T.c1 || 0) : 0; if (n1) { rescue(run, by, ev, at, T, T.c1 >= SAVE.need ? T.c1 : n1); return false; } out(run, by, ev, at); return true; }
  run.cr = 1; run.sf = LEAD.safe; run.cracks++; say(ev, { k: 'crack', by, ...at }); return false;
}
const spot = (run, T) => ({ id: T.id, kind: T.k, x: T.x, f: T.y - run.y });
/** his plates snap back on: the mothership's stop (0) or a SHIELD (1) */
function mend(run, how, ev) { if (!run.cr) return; run.cr = 0; run.sf = 0; run.mends++; say(ev, { k: 'repair', how }); }
/** bots join: what counts at a time, never over the top */
function join(run, n) { const from = run.count; run.count = Math.min(COUNT_MAX, from + n); if (run.count > run.peak) run.peak = run.count; return from; }
const shielded = run => run.sf > 0 || run.dk > 0 || run.sp === SHIELD || run.sp2 === SHIELD || run.sp === MEGA;
/** how much of the lane (FP) a thing `w` (half) wide at `x` shares with the army when it is `dy` ahead: the army is the shape that is drawn — an egg, flat at a rail */
function overlap(run, x, w, dy, d) {
  const L = longOf(run), far = Math.max(0, (dy < 0 ? -dy : dy) - d);
  if (far >= L) return 0;
  const c = isqrt(L * L - far * far), a = Math.max(run.cx - div(leftAt(run, run.cx) * c, L), x - w), b = Math.min(run.cx + div(rightAt(run, run.cx) * c, L), x + w);
  return b > a ? b - a : 0;
}
/** … and at its widest, whatever the distance */
const beside = (run, x, w) => Math.max(0, Math.min(run.cx + rightAt(run, run.cx), x + w) - Math.max(run.cx - leftAt(run, run.cx), x - w));

/** which side of the road the leader is on: right of the middle, or left of it — or exactly on it (a gate's own rule) */
const sideOf = run => (run.cx > 0 ? 1 : -1);
/** THE DOOR BRUTE holds his door over his head: nothing of him is covered */
export const doorUp = T => T.st === 1 && T.tm % BD.swap >= BD.swap - BD.lift;
/** THE ONE CHECK: is what the leader's army shoots stopped by the door? (nothing but MEGA BOT hurts him while he charges) */
export const shut = (run, T) => T.dr !== 0 && run.sp !== MEGA && (T.st === 3 || (!doorUp(T) && sideOf(run) === T.dr));
/** RAMPAGE runs + fires now (as MEGA BOT he has his own weapon: its clock waits for him) */
export const raging = run => run.rt > 0 && !run.rw && run.sp !== MEGA;
/** what ONE HIT takes off this thing (P4F): green + pink more, the bigger the army; a rock by the course; all else 1 */
export const hitOn = (run, T) => (T.k === ROCK ? chipAt(div(T.id, 16)) : (T.k === BLOB || T.k === ROGUES) && run.sp !== MEGA ? Math.max(div(foeHit(run.count) * (T.k === ROGUES ? RO.soft : 100), 100) * (raging(run) ? FOE.rage : 1), T.id === run.pk ? run.pw : 0) : 1);
/** a target takes `n` hits; at nothing left it goes: what it held comes out */
function hurt(run, T, n, ev) {
  if (!isTarget(T)) return;
  if (T.k === BRUTE && shut(run, T)) { say(ev, { k: 'clang', id: T.id, x: T.x, f: T.y - run.y, n }); return; }
  // THE BRUTE: a hit shoves him back while he marches, + counts double while he lies stunned; at 2/3 his plates go, at 1/3 an arm
  if (T.k === BRUTE) { if (T.st === 1) T.acc = Math.min(Math.max(T.acc, BR.back), T.acc + n * BR.push); else if (T.st === 4) n *= 2; }
  if (T.k === ROGUES) run.sk += Math.min(n, T.hp); T.hp -= n;
  if (T.k === BRUTE) while (T.hp > 0 && T.r < 2 && T.hp * 3 <= T.m * (2 - T.r)) { T.r++; say(ev, { k: 'part', id: T.id, n: T.r, x: T.x, f: T.y - run.y }); }
  if (T.hp > 0) return;
  T.hp = 0;
  const e = { k: 'down', id: T.id, kind: T.k, x: T.x, f: T.y - run.y, n: 0, from: run.count, to: run.count, rain: 0, wave: run.sp === MEGA && run.mk >= 1000 ? run.wp : 0 };
  if (T.k === POD) { T.st = 1; T.d = 0; say(ev, e); return; }
  run.kills++; if (T.k === ROCK && T.r) { if (!run.wo) e.through = T.r; run.wo |= 1 << laneOf(T); if (T.r > 1) run.wb = 1 + laneOf(T); }
  if (T.k === ROCK && T.v) {
    // A GOLD ROCK drops what it held where it broke: stray bots (v over 0) or a pod's special (under 0)
    say(ev, { ...e, gold: 1 }); T.acc = 0; T.got = 0;
    if (T.v > 0) { T.k = STRAY; T.w = STRAY_W; T.d = 300; T.st = 0; } else { T.k = POD; T.v = -T.v; T.st = 1; T.d = 0; }
    return;
  }
  T.st = 10;
  // THE UFO's stolen bots rain back, every one, + his prize · THE BRUTE bursts into bots
  const back = T.k === UFO ? T.got + T.v : T.k === BRUTE && run.sp !== MEGA ? T.v : 0;
  if (back) { join(run, back); e.n = back; e.to = run.count; }
  const more = rain(run, T); if (more) { e.n += more; e.rain = more; e.to = run.count; }
  say(ev, e);
}
/** one hit on a gate of the lit pair: + and − count up (−1 → 0 → +1); × ÷ and a gun's are solid */
function count1(run, row, side, ev) {
  const g = side ? row.r : row.l;
  if (!isLive(g.op)) return;
  const was = g.op === SUB ? -g.n : g.n, v = Math.min(COUNT_MAX, was + worthAt(row.i));
  g.op = v < 0 ? SUB : ADD; g.n = v < 0 ? -v : v; run.hits++;
  if ((was < 0 && v >= 0) || (was === 0 && v > 0)) say(ev, { k: 'flip', i: row.i, side, n: v });
}
// ---- THE WALL (P3G)
const laneOf = T => ROCK_LANES.indexOf(T.x);
/** the lane the leader stands before (0 – 3), −1 before a crack between two. An army too wide to bring him in front of the outer rocks faces them from as far out as he can go (army.js#wallX) */
export function facing(run) { const x = wallX(run.cx, reachAt(run)); for (let j = 0; j < 4; j++) if ((x > ROCK_LANES[j] ? x - ROCK_LANES[j] : ROCK_LANES[j] - x) <= ROCK_W) return j; return -1; }
/** the wall's rocks in reach, left to right (none: no wall there) */
function wallNow(run) { let L = null; for (const T of run.things) if (T.k === ROCK && T.r && isTarget(T) && T.y > run.y && T.y - run.y <= RANGE) (L || (L = [])).push(T); return L; }
/** which of them the army shoots at now: the one he faces · before a crack in a whole wall: `null`, all of them in turn · he faces an open lane: `undefined`, straight ahead like any other fire */
export function wallAim(run, L) { const q = facing(run); if (q < 0) return run.wo ? undefined : null; return L.find(T => laneOf(T) === q); }
/** (the picture) the rock every gun is on now · `null` = all four in turn · `undefined` = no wall in reach, or an open lane faced */
export function wallShot(run) { const W = wallNow(run), row = nextRow(run); return W && !(row && row.y > run.y && row.y - run.y <= LIT && row.y < W[0].y) ? wallAim(run, W) : undefined; }
/** ITS NUMBERS ARE SET, once, just after the pair before it: the weakest is never more than THIS army can still break WALL.late ticks after the wall came into reach — and the other three come down with it, as far above it as they were written */
function tell(run, T, ev) {
  const i = div(T.id, 16); run.wi = i; run.walls++; run.wo = run.wb = run.wc = run.wd = 0; const most = Math.max(1, div(wallShots(run.count, run.gun, speedAt(run.y)) * chipAt(i) * WALL.tight[1], 100));
  const L = run.things.filter(o => o.k === ROCK && o.r && div(o.id, 16) === i).sort((a, b) => a.hp - b.hp), low = L[0].hp;
  if (low > most) wallRow(most, L.slice(1).map(o => div(o.hp * 100, low))).forEach((n, j) => { L[j].hp = L[j].m = L[j].n0 = n; });
  say(ev, { k: 'wall', n: run.walls });
}
const aimT = new Array(COLS).fill(null), aimS = new Int8Array(COLS), aimF = new Int32Array(COLS);
/** THE FIRE: straight ahead from the army's width. Every column looks at the nearest thing in its way (THE one list, then the lit pair); the hits of a tick
 *  go round the columns in a stride, one each. MEGA BOT is one column: HIS LASER stops at nothing, + it counts the lit gate he faces */
function fire(run, ev) {
  const one = isMega(run), l = leftAt(run, run.cx), r = rightAt(run, run.cx), m = one ? 1 : colsOf(run.count), row = nextRow(run), lit = row && row.y - run.y <= LIT && row.y > run.y ? row : null;
  // (THE BOSS: with no pair lit every gun of the army is on the one part of him the leader faces — a RAMPAGE too, at its own pace)
  if (!lit && !one && targetOf(run)) { run.m = m; run.fa += raging(run) ? rateOf(MINIGUN, m) : rateNow(run); for (let c = 0; c < m; c++) run.hit[c] = RANGE; while (run.fa >= 3600) { run.fa -= 3600; run.shots++; batter(run, 1, ev); } return; }
  // (THE GIANT, P4L: before the glowing piece every shot is in it; else they fly past his legs)
  if (giantOn(run)) { const hot = raging(run), on = aimed(run); run.m = m; for (let c = 0; c < m; c++) run.hit[c] = on ? GI.f : GI.front; run.fa += hot ? rateOf(MINIGUN, m) : rateNow(run); while (run.fa >= 3600) { run.fa -= 3600; run.shots++; if (on) run.hits++; } if (on) chop(run, run.gi.ph === FIGHT ? 1 : 3, ev); return; }
  // (THE AMBUSH's wall stands from rail to rail: every shot is in it)
  { const f = wallAt(run); if (f !== null) { const hot = raging(run); run.m = m; for (let c = 0; c < m; c++) run.hit[c] = Math.max(0, f); run.fa += hot ? rateOf(MINIGUN, m) : rateNow(run); while (run.fa >= 3600) { run.fa -= 3600; run.shots++; if (!hot) melt(run.wl, 1); } return; } }
  // (NO WAY BACK: the squad fills his half: every shot is in it)
  { const f = packAt(run); if (f !== null) { const hot = raging(run); run.m = m; for (let c = 0; c < m; c++) run.hit[c] = f; run.fa += hot ? rateOf(MINIGUN, m) : rateNow(run); while (run.fa >= 3600) { run.fa -= 3600; run.shots++; run.hits++; shotPack(run, packHit(run.count, hot)); } return; } }
  // (THE FLOOD is all the road: every shot is in it)
  if (floodAt(run) !== null) { atFlood(run, m, ev); return; }
  run.m = m; if (one) { if (run.wp) waveOf(run, lit, ev); else laserOf(run, lit, ev); return; }
  if (raging(run)) { allOnOne(run, lit, m, ev); return; }
  const W = wallNow(run), at = W && !(lit && lit.y < W[0].y) ? wallAim(run, W) : undefined;
  if (at !== undefined) {
    run.fa += rateNow(run); for (let c = 0; c < m; c++) run.hit[c] = W[0].y - run.y; const was = run.wo;
    while (run.fa >= 3600 && run.wo === was) { run.fa -= 3600; run.shots++; hurt(run, at || W[run.shots % W.length], chipAt(div(W[0].id, 16)), ev); } return;
  }
  for (let c = 0; c < m; c++) {
    const x = colAt(run.cx, l, r, c, m); let far = RANGE; aimT[c] = null; aimS[c] = -1;
    for (const o of run.things) { const f = o.y - run.y; if (f > -300 && f < far && stops(o) && (x > o.x ? x - o.x : o.x - x) <= o.w + AIM_HELP) { far = f; aimT[c] = o; } }
    if (lit && lit.y - run.y < far) { far = lit.y - run.y; aimT[c] = null; aimS[c] = x > 0 ? 1 : 0; }
    run.hit[c] = far; aimF[c] = far;
  }
  run.fa += rateNow(run);
  while (run.fa >= 3600) {
    run.fa -= 3600; run.shots++;
    const c = div(run.shots * 618034 % 1000000 * m, 1000000);
    if (run.sg.length) { const x = colAt(run.cx, l, r, c, m), q = streamAim(run, x, aimF[c]); if (q) thin(run, q.g, 1, ev, x); }   // (THE STREAM: the shot goes on through it)
    if (aimT[c]) hurt(run, aimT[c], hitOn(run, aimT[c]), ev); else if (aimS[c] >= 0) count1(run, lit, aimS[c], ev);
  }
}
/** THE STREAM (P4I): `n` hits on a group, at `x` (none = anywhere on it); the last of a whole one frees its bots */
function thin(run, g, n, ev, x = null) {
  if (g.hp < 1) return; const were = leftOf(g); strikeAt(g, n, x === null ? g.x - g.w + div((run.shots + run.t) * 618034 % 1000000 * 2 * g.w, 1000000) : x); run.sk += Math.max(0, were - (g.hp ? leftOf(g) : 0)); if (g.hp) return; run.kills++; const free = g.got || run.sp === MEGA ? 0 : g.free, from = free ? join(run, free) : run.count;
  say(ev, { k: 'freed', id: g.id, x: g.x, f: g.y + deepOf(g) - run.y, n: free, from, to: run.count, rage: g.k });
}
/** (P4I-2) how much of a group's width his whole army stands in front of. Until rules 17 only what the tip of his army touched in the first row was counted: a group that should cost 5 % cost 2 */
const covers = (run, g) => Math.max(0, Math.min(run.cx + rightAt(run, run.cx), g.x + g.w) - Math.max(run.cx - leftAt(run, run.cx), g.x - g.w));
/** … its clock: it runs at him from `at` on. A row that touches the army is gone + takes its part of what the group costs: its own share (`pc` %) of his real army, by how much of it is left and how much of its width he covers; at least one bot, never the leader */
function pink(run, ev) {
  if (raging(run)) thick(run); else if (behindHim(run)) thick(run, 1); if (!run.sg.length) return; let k = 0;
  for (const g of run.sg) {
    g.t++; if (g.y - run.y <= g.at) g.y -= SM.v; const rows = rowsOf(g);
    while (g.hp > 0 && g.r < rows) {
      const j = g.r, met = inRow(g, j), f = g.y + j * gapOf(g.n) - run.y; if (!met) { g.r++; continue; }
      const o = f < 6000 ? overlap(run, g.x, g.w, f, SM.d) : 0; if (o < SM.graze && f > -3200) break;
      const on = o >= SM.graze; if (on && !g.c) { g.c = run.count; g.due = Math.max(1, div(div(run.count * g.pc * leftOf(g), g.n) * covers(run, g), 200 * g.w)); g.paid = 0; g.row = j; }
      const from = run.count, now = g.due - div(g.due * behind(g, j), behind(g, j) + met), n = !on || shielded(run) ? 0 : Math.max(0, Math.min(from - 1, g.paid ? now : Math.max(1, now)));
      g.r++; g.got = 1; settle(g); if (!on) continue; g.due -= Math.min(g.due, Math.max(n, now)); g.paid += n; run.count = from - n;
      say(ev, { k: 'bump', id: g.id, j, x: g.x, f, met, n, from, to: run.count, ward: shielded(run) ? 1 : 0 });
    }
    if (g.hp > 0 && g.r < rows && g.y + deepOf(g) - run.y > -4000) run.sg[k++] = g;
  }
  run.sg.length = k;
}
/** (P4L) THE GIANT is gone early, the ship or the next pair still far: up to seven seconds of bare road until then → what is left of the flood comes in small groups */
const behindHim = run => !!run.gi && run.gi.ph === OFF && run.y < lineOf(run.gi.i + FL.beats + GI.beats - 1);
/** WHILE A RAMPAGE RUNS (not while THE BOSS is there): one more group every SM.every ticks, where nothing else is on the road and no pair's line lies on its way (`late` = the ones behind THE GIANT: every GI.every ticks, GI.last ticks of his own fire each) */
function thick(run, late = 0) {
  if (run.t - run.st0 < (late ? GI.every : SM.every) || (!late && run.rt < 40) || run.dk || run.mk || run.sg.length > 9 || run.nb || (run.wl && run.wl.k < 2) || (run.boss && run.boss.ph !== GONE) || floodOn(run) || (run.ac && run.y < run.ae) || run.things.some(T => T.k === ROCK && T.r && T.st < 9 && T.y > run.y && T.y - run.y < ROCK_AT)) return;
  const v = speedAt(run.y), m = colsOf(run.count), n = SM.army[0], hp = Math.max(6, late ? div(rateNow(run) * GI.last, 3600) : div(rateOf(MINIGUN, m) * SM.rage * SM.last, 3600)), side = run.sn & 1 ? 1 : -1, next = nextRow(run), g = newGroup(-1 - run.sn, 0, { x: side * SM.mid, at: AHEAD, n, m: hp, k: late ? 2 : 1, pc: late ? SM.toll[0][1] : tollAt(placeOf(next ? next.i : run.next)) }), deep = deepOf(g);
  for (let f = SM.near; f < SM.near + 9000; f += 1000) {
    const y0 = run.y + f, y1 = run.y + div(f * v, v + SM.v); if (run.rows.some(R => (R.l ? R.y > y1 - 700 && R.y < y0 + deep + 700 : R.stop && !R.done && R.y - DOCK.lead < y1 + 1500))) continue; if ((run.av && !run.ac && run.av < y1 + 1500) || (run.fl && run.fl.ph === WAIT && run.fl.y < y1)) return;
    g.y = y0; run.sg.push(g); run.sn++; run.st0 = run.t; return;
  }
}
/** … at THE FLOOD (P4K): every column straight ahead, never further from the leader's own lane than FL.wide (under RAMPAGE the fire sweeps the whole road, twice as fast as a minigun's): each hit blows a hole */
function atFlood(run, m, ev) {
  const hot = raging(run), l = leftAt(run, run.cx), r = rightAt(run, run.cx), mid = laneAt(run.cx), lo = hot ? 0 : Math.max(0, mid - FL.wide), hi = hot ? FL.lanes - 1 : Math.min(FL.lanes - 1, mid + FL.wide), lane = c => Math.max(lo, Math.min(hi, laneAt(colAt(run.cx, l, r, c, m))));
  run.m = m; for (let c = 0; c < m; c++) { const q = lane(c), f = floodAt(run, q, q); run.hit[c] = f === null ? FL.deep : f; }
  run.fa += hot ? rateOf(MINIGUN, m) * FL.rage : rateNow(run); while (run.fa >= 3600) { run.fa -= 3600; run.shots++; const u = run.shots * 618034 % 1000000; blow(run, hot ? div(u * FL.lanes, 1000000) : lane(div(u * m, 1000000)), 1, lo, hi, ev); }
}
/** `k` hits land at once in lane `c` of it */
function blow(run, c, k, lo, hi, ev) {
  const f = floodAt(run, c, c); let n = mow(run.fl, run.y, c, k * holeOf(rateNow(run), speedAt(run.y)), lo, hi); if (!n && floodAt(run) !== null) n = mow(run.fl, run.y, c, 1000, 0, FL.lanes - 1);
  if (n) { run.hits++; run.sk += n; say(ev, { k: 'mow', x: laneX(c), f: f === null ? FL.deep : f, n }); }
}
/** `n` hits on what THE LEADER faces of him: each counts more, the more bots stand behind him (P3F) */
function batter(run, n, ev) {
  const q = targetOf(run); if (!q) return; const B = run.boss, k = q === LEFT ? 'L' : q === RIGHT ? 'R' : 'C';
  B[k] = Math.max(0, B[k] - n * hitWorth(run.count)); say(ev, { k: 'bhit', q, n, hp: B[k] }); if (B[k]) return;
  if (q !== HEART) { const last = B.L + B.R < 1; say(ev, { k: 'claw', q, last: last ? 1 : 0 }); if (last) toCore(run, ev); return; }
  // HE IS BEATEN: the prize at once, and from here on everything pays double
  const from = scoreOf(run); B.ph = DYING; B.pt = 0; B.lz = 0; clearPairs(run); run.met = 2; run.kills++; run.prize += BS.prize; run.ot = 1; run.oy = run.y; run.ott = run.t; say(ev, { k: 'bossdown', from, to: scoreOf(run) });
}
/** HE ARRIVES: the road is his. Whatever still stands on it goes, a MEGA BOT who waited too long is the army again */
function arrive(run, ev) {
  if (run.am === 1) run.am = 3; run.boss = newBoss(run.bd.i); run.met = 1; run.sg = []; for (const T of run.things) if (T.st < 9) T.st = 10;
  if (run.sp === MEGA) { run.sp = 0; run.spT = 0; say(ev, { k: 'unmega', x: run.cx, n: 0 }); } say(ev, { k: 'boss' });
}
/** HIS LASERS (fight.js says when + where): the drones that stand in one pay BS.cost % of themselves, each only once a beam; THE LEADER, if any of his own width is in it, takes a direct hit → true when the run is over */
function scorch(run, ev) {
  const B = run.boss; if (!B || B.lz !== 2) return false; const wide = leftAt(run, run.cx) + rightAt(run, run.cx), off = run.cx > B.lx ? run.cx - B.lx : B.lx - run.cx, at = { id: -1, k: BOSS, x: B.lx, y: run.y, c1: B.c1, c2: B.c2 };
  const o = B.lk === 1 ? beside(run, B.lx, BS.lane) : wide - Math.min(wide, beside(run, B.lx, BS.gap)), share = div(o * 1000, Math.max(1, wide)), him = B.lk === 1 ? off < BS.lane + LEAD.half : off + LEAD.half > BS.gap;
  if ((him || share > 0) && (run.sp === SHIELD || run.sp2 === SHIELD) && B.pd < 1000) { B.pd = 1000; say(ev, { k: 'ward', x: B.lx }); }
  if ((him || share > 0) && !B.c1) { touched(run, at); B.c1 = at.c1; }
  if (share > B.pd && !shielded(run)) { const n = Math.min(run.count - 1, div(run.count * (share - B.pd) * BS.cost, 100000)); B.pd = share; if (n > 0) lose(run, n, at, ev, 'scorch', { mega: B.lk - 1, w: B.lk === 1 ? BS.lane : BS.gap }); B.c2 = at.c2; }
  return him && direct(run, BY + BOSS, ev, { ...spot(run, at) }, at);
}
/** RAMPAGE's aim: the nearest enemy or numbered rock anywhere across the road — never a pod, never gray — or null */
export function aimOf(run) { if (giantOn(run)) { if (!aimed(run)) return null; const { sd } = pieceOf(run.gi); return { id: STOMPER, k: COLOSSUS, x: sd * GI.foot, y: run.y + GI.f, w: 1200, d: 0, hp: 1, st: 0 }; } const u = packAt(run), a = wallAt(run); if (u !== null) return { id: THRONG, k: PACK, x: run.nb.sd * div(LANE_HALF + BAR.half, 2), y: run.y + u, w: div(LANE_HALF - BAR.half, 2), d: 0, hp: packLeft(run.nb), st: 0 }; if (a !== null) return { id: SOLID, k: AMBUSH, x: 0, y: run.y + a, w: LANE_HALF, d: 0, hp: run.wl.n, st: 0 }; const T = aimAt(run), q = streamAim(run); return q && !(T && T.y - run.y <= q.f) ? { id: PINK, k: STREAM, x: q.g.x, y: run.y + q.f, w: q.g.w, d: 0, hp: q.g.hp, st: 0 } : T; }
/** … without THE STREAM (what is hit goes on through it: what else a shot hits) */
export function aimAt(run) { let best = null; for (const T of run.things) if ((T.k === ROCK || isEnemy(T.k)) && isTarget(T)) { const f = T.y - run.y; if (f > -300 && f <= RANGE && (!best || T.y < best.y || (T.r && T.y === best.y && T.k === ROCK && laneOf(T) === facing(run)))) best = T; } if (!best) { const f = floodAt(run); if (f !== null) return { id: MANY, k: FLOOD, x: 0, y: run.y + f, w: LANE_HALF, d: 0, hp: 1, st: 0 }; } return best; }
/** RAMPAGE: every gun of the army on ONE target, as fast as the MINIGUN; nothing to shoot → the gate it faces */
function allOnOne(run, lit, m, ev) {
  run.fa += rateOf(MINIGUN, m); let T = aimAt(run); const s = aimOf(run), f = s ? s.y - run.y : lit ? lit.y - run.y : RANGE; for (let c = 0; c < m; c++) run.hit[c] = f;
  while (run.fa >= 3600) { run.fa -= 3600; run.shots++; { const q = streamAim(run); if (q) thin(run, q.g, SM.rage, ev); } if (T && !isTarget(T)) T = aimAt(run); if (T) hurt(run, T, hitOn(run, T), ev); else if (lit) count1(run, lit, run.cx > 0 ? 1 : 0, ev); }
}
/** MAY THE BUTTON BE PRESSED NOW (P4F)? (P4G: never more often than the judge takes, RG.most) It is full + waits, and: no ship over the road, no avalanche on it (from its shout until its last row is behind you), no MEGA BOT, THE BOSS neither arrives nor dies, and in his core's rounds only while the core is open */
export const isFull = run => run.rg >= RG.need && run.rt <= 0;
export const canPress = run => run.st === ST_RUN && isFull(run) && run.am !== 1 && run.rams < RG.most && !run.dk && run.sp !== MEGA && !run.mk && !still(run) && !(run.ac && run.y < run.ae) && !(run.av && !run.ac && !(run.wl && run.wl.k < 2) && run.av - run.y < RG.quiet * speedAt(run.y)) && !(run.boss && run.boss.ph === CORE && !isOpen(run.boss));
/** THE PRESS: between the steering + the step of a tick (steer, press, step). Accepted → RAMPAGE runs from this very tick, the log has it, true. What the rules don't accept changes nothing + is never written */
export function press(run, ev = null) {
  if (!canPress(run)) return false;
  run.presses.push(run.t); run.rg = run.rn; run.rn = 0; run.rt = RG.ticks; run.rams++; run.kp = 0; run.rw = run.wl && run.wl.k < 2 && wallAt(run) === null ? 1 : 0; say(ev, { k: 'rampage', n: run.rams });
  return true;
}
/** a right pick (or a wrong one, `ok` false) of a pair that counts: the seventh in a row makes it full + doubles the next ship, once a fill. While it waits they count for the next one; a wrong one empties that, never the full one. While it runs none do */
function pick(run, ok) {
  if (run.boss && run.boss.ph !== GONE) return;   // (P4G: while THE BOSS is there no pick counts, right or wrong: a second RAMPAGE in the same fight won nine times in ten)
  if (!run.am && !ok) return;   // (P4I-2, THE FIRST FILL: a wrong pick takes nothing from it)
  if (run.rt > 0) return; if (run.rg >= RG.need) { run.rn = ok ? Math.min(RG.on, run.rn + 1) : 0; return; }
  run.rg = ok ? run.rg + 1 : 0; if (run.rg >= RG.need) { run.x2 = 1; if (!run.am) run.am = run.sh >= AM.ships ? 3 : 1; }
}
/** its clock, after the tick's fire: it stands still while a ship docks, while he is MEGA BOT, while THE BOSS arrives or dies */
function rampage(run, ev) { if (run.rw && (wallAt(run) !== null || !run.wl || run.wl.k > 1)) run.rw = 0; if (run.rt > 0 && !run.rw && !run.dk && run.sp !== MEGA && !still(run) && --run.rt === 0) say(ev, { k: 'calm' }); }
/** HIS LASER (P3C): everything it touches within BEAM.far takes damage all the time, the near and the far together; gray steel stands BEAM.steel ticks of it */
function laserOf(run, lit, ev) {
  run.hit[0] = BEAM.far; if (run.t % BEAM.beat === 0) for (const g of run.sg) if (g.y - run.y < BEAM.far && (g.x > run.cx ? g.x - run.cx : run.cx - g.x) <= g.w + BEAM.half) thin(run, g, Math.max(1, div(g.m, 4)), ev);
  for (const T of [...run.things]) {
    const f = T.y - run.y; if (f < -300 || f > BEAM.far || !stops(T) || (T.x > run.cx ? T.x - run.cx : run.cx - T.x) > T.w + BEAM.half) continue;
    if (T.k === STEEL) { if (++T.acc >= BEAM.steel) smash(run, T, ev, 0, 1); continue; }
    if (run.t % BEAM.beat === 0) { const n = T.k === BLOB || T.k === ROGUES ? BEAM.crowd : T.k === ROCK ? BEAM.rock : BEAM.foe; hurt(run, T, div(T.m + n - 1, n) || 1, ev); }
  }
  run.fa += rateNow(run);
  while (run.fa >= 3600) { run.fa -= 3600; run.shots++; if (lit) count1(run, lit, run.cx > 0 ? 1 : 0, ev); }
}
/** THE GROUND SLAM + THE MISSILE STORM (P3E): a wave over the whole road (tuning.js#WAVES) that breaks whatever it reaches, each thing once a wave; the lit gate he faces counts all the while, as it does under the laser */
function waveOf(run, lit, ev) {
  const W = WAVES[run.wp], c = run.wt % W.every - W.land; run.hit[0] = 0; run.wt++;
  if (c === 0) { run.wn++; say(ev, { k: 'wave', wp: run.wp, n: run.wn, x: run.cx }); }
  if (c >= 0 && c < W.roll) {
    const to = div(W.far * (c + 1), W.roll); for (const g of run.sg) if (g.y - run.y < to) thin(run, g, g.hp, ev);
    for (const T of [...run.things]) {
      const f = T.y - run.y; if (f < -300 || f > to || T.sw === run.wn || !stops(T)) continue; T.sw = run.wn;
      if (T.k === STEEL) smash(run, T, ev, 0, 1 + run.wp); else hurt(run, T, T.k === BLOB || T.k === ROGUES || T.k === ROCK ? T.hp : MG.hit, ev);
    }
  }
  run.fa += rateNow(run);
  while (run.fa >= 3600) { run.fa -= 3600; run.shots++; if (lit) count1(run, lit, run.cx > 0 ? 1 : 0, ev); }
}
/** the things in front of the army by distance (insertion: a handful), at most `reach` ahead, `wide` past its edges (none = the whole lane) */
function nearest(run, reach, most, wide = LANE_HALF * 2) {
  const L = [], h = halfOf(run) + wide;
  for (const T of run.things) {
    const f = T.y - run.y;
    if (f < -300 || f > reach || !isTarget(T) || (T.x > run.cx ? T.x - run.cx : run.cx - T.x) > h + T.w) continue;
    let i = L.length; while (i > 0 && L[i - 1].y > T.y) i--;
    L.splice(i, 0, T); if (L.length > most) L.pop();
  }
  return L;
}
/** … with THE BRUTE at their head when he is in reach */
function bossFirst(run, L, wide = LANE_HALF * 2) {
  for (const T of run.things) if (T.k === BRUTE && isTarget(T) && T.y - run.y > -300 && T.y - run.y <= RANGE && (T.x > run.cx ? T.x - run.cx : run.cx - T.x) <= halfOf(run) + wide + T.w) { const i = L.indexOf(T); if (i >= 0) L.splice(i, 1); else if (L.length) L.pop(); L.unshift(T); return L; }
  return L;
}
const byId = (run, id) => { for (const T of run.things) if (T.id === id) return T; return null; };
/** the boss as a target of ROCKETS + the ARC (P3F: they follow the leader's place like every gun; a lit pair takes all the fire, so they wait for it) */
export const HIM = -7;
/** … and THE FLOOD (P4K) */
export const MANY = -8;
/** … and THE STREAM (P4I): the nearest group in reach as the shot lands */
export const PINK = -9;
/** … and THE AMBUSH's wall */
export const SOLID = -10;
/** … and the squad of NO WAY BACK */
export const THRONG = -11;
/** … and THE GIANT's glowing piece (P4L) */
export const STOMPER = -12;
const onHimNow = run => { const r = nextRow(run); return targetOf(run) > 0 && !(r && r.y - run.y <= LIT); };
/** ROCKETS + the ARC count in the gun's own hits: on green + pink each is worth what a shot is; a rock keeps their own number */
const foeX = (run, T) => (T.k === ROCK ? 1 : hitOn(run, T));
function specials(run, ev) {
  const has = k => run.sp === k || run.sp2 === k;
  if (has(ROCKETS)) {
    // (THE BRUTE first, P3D: what the gun came for — two of a volley's three on him, the third on the nearest other thing; the arc's first, strongest strike)
    if (run.rkT === 0 && giantOn(run)) { run.rk = aimed(run) ? [STOMPER, STOMPER, STOMPER] : []; if (run.rk.length) say(ev, { k: 'volley', ids: run.rk }); }
    else if (run.rkT === 0 && packAt(run) !== null) { run.rk = [THRONG, THRONG, THRONG]; say(ev, { k: 'volley', ids: run.rk }); }
    else if (run.rkT === 0 && wallAt(run) !== null) { run.rk = [SOLID, SOLID, SOLID]; say(ev, { k: 'volley', ids: run.rk }); }
    else if (run.rkT === 0 && onHimNow(run)) { run.rk = [HIM, HIM, HIM]; say(ev, { k: 'volley', ids: run.rk }); }
    else if (run.rkT === 0 && floodAt(run) !== null) { run.rk = [MANY, MANY, MANY]; say(ev, { k: 'volley', ids: run.rk }); }
    else if (run.rkT === 0) { const L = bossFirst(run, nearest(run, RANGE, 3, RK.wide), RK.wide), p = streamAim(run) ? PINK : 0; run.rk = !L.length ? (p ? [p, p, p] : []) : L[0].k === BRUTE ? [L[0].id, L[1] ? L[1].id : p || L[0].id, L[0].id] : [0, 1, 2].map(i => (i < L.length ? L[i].id : p || L[i % L.length].id)); say(ev, { k: 'volley', ids: run.rk }); }
    if (run.rkT === RK.fly) for (const [i, id] of run.rk.entries()) {
      if (id === HIM) { if (fighting(run)) { say(ev, { k: 'boom', x: 0, f: 0, him: targetOf(run) }); batter(run, RK.hp, ev); } continue; }
      if (id === STOMPER) { if (aimed(run)) { say(ev, { k: 'boom', x: pieceOf(run.gi).sd * GI.foot, f: GI.f, big: 1 }); chop(run, 9, ev); } continue; }
      if (id === MANY) { const f = floodAt(run); if (f !== null) { const c = Math.max(0, Math.min(FL.lanes - 1, laneAt(run.cx) + (i - 1) * 2)); say(ev, { k: 'boom', x: laneX(c), f }); blow(run, c, 2, Math.max(0, c - 1), Math.min(FL.lanes - 1, c + 1), ev); } continue; }
      if (id === THRONG) { const f = packAt(run); if (f !== null) { say(ev, { k: 'boom', x: run.cx, f }); shotPack(run, packHit(run.count, raging(run))); } continue; }
      if (id === SOLID) { const f = wallAt(run); if (f !== null) { say(ev, { k: 'boom', x: 0, f }); melt(run.wl, 1); } continue; }
      if (id === PINK) { const q = streamAim(run); if (q) { say(ev, { k: 'boom', x: q.g.x, f: q.f }); thin(run, q.g, RK.near, ev); } continue; }
      const T = byId(run, id); if (!T || !isTarget(T)) continue;
      const y = T.y, x = T.x;
      say(ev, { k: 'boom', x, f: y - run.y });
      for (const o of run.things) if (o !== T && isTarget(o)) { const dx = Math.max(0, (o.x > x ? o.x - x : x - o.x) - o.w), dy = o.y > y ? o.y - y : y - o.y; if (dx + dy < RK.splash) hurt(run, o, RK.near * foeX(run, o), ev); }
      hurt(run, T, RK.hp * foeX(run, T), ev);
    }
    run.rkT = (run.rkT + 1) % RK.every;
  }
  if (has(ARC)) {
    // (a strike: the chain runs from the front to the nearest ahead, from that one to the next; between two strikes there is nothing)
    if (run.arcT === 0 && giantOn(run)) { run.arc = aimed(run) ? [STOMPER] : []; if (run.arc.length) { say(ev, { k: 'zap', ids: run.arc }); chop(run, 9, ev); } }
    else if (run.arcT === 0 && packAt(run) !== null) { run.arc = [THRONG]; say(ev, { k: 'zap', ids: run.arc }); shotPack(run, packHit(run.count, raging(run))); }
    else if (run.arcT === 0 && wallAt(run) !== null) { run.arc = [SOLID]; say(ev, { k: 'zap', ids: run.arc }); melt(run.wl, 1); }
    else if (run.arcT === 0 && onHimNow(run)) { run.arc = [HIM]; say(ev, { k: 'zap', ids: run.arc }); for (const n of AR.hits) batter(run, n, ev); }
    else if (run.arcT === 0 && floodAt(run) !== null) { run.arc = [MANY]; say(ev, { k: 'zap', ids: run.arc }); const c = laneAt(run.cx); for (let i = 0; i < AR.hits.length; i++) blow(run, c, 1, Math.max(0, c - FL.wide), Math.min(FL.lanes - 1, c + FL.wide), ev); }
    else if (run.arcT === 0) { const L = bossFirst(run, nearest(run, RANGE, AR.hits.length)); run.arc = L.map(T => T.id); const q = L.length < AR.hits.length && streamAim(run); if (q) run.arc.push(PINK); if (run.arc.length) say(ev, { k: 'zap', ids: run.arc }); L.forEach((T, i) => hurt(run, T, AR.hits[i] * foeX(run, T), ev)); if (q) thin(run, q.g, AR.hits[L.length], ev); }
    run.arcT = (run.arcT + 1) % AR.every;
  }
  if (run.mini > 0 && !run.sp2 && --run.mini === 0) say(ev, { k: 'spent', s: 0 });
  if (run.sp === MEGA) mega(run, ev);
  else if (run.mk > 0) run.mk = Math.max(0, run.mk - div(1000 + MG.back - 1, MG.back));
  else if (run.sp && run.spT > 0 && !run.sp2 && --run.spT === 0) { say(ev, { k: 'spent', s: run.sp }); run.sp = 0; run.rkT = 0; run.rk = []; run.arcT = 0; run.arc = []; }
}

/** MEGA BOT's 8 s: the join (the width narrows with it) · the fight · the last second's warning · THE BURST — never inside a laser gate or on top of a rock: he waits until it is clear */
function mega(run, ev) {
  if (run.mk < 1000) { run.mk = Math.min(1000, run.mk + div(1000 + MG.join - 1, MG.join)); if (run.mk === 1000) { run.wt = 0; say(ev, { k: 'mega', x: run.cx, n: run.count, wp: run.wp }); } }
  if (run.spT > 1) { run.spT--; if (run.spT === MG.warn) say(ev, { k: 'fading', s: MEGA }); return; }
  const near = longOf(run) + MG.clear;
  for (const T of run.things) { const f = T.y - run.y; if (T.k === LASER ? T.st < 10 && f > -MG.long - 400 && f < near + speedAt(run.y) * MG.back : (T.k === ROCK || T.k === STEEL) && T.st < 10 && f > -near && f < MG.long + 400) return; }
  // (the wave: the crowds + the rocks close ahead are gone, all else there is hit; a gold rock drops what it held)
  let n = 0;
  for (const T of [...run.things]) { const f = T.y - run.y; if (f < -MG.long || f > MG.wave || !stops(T)) continue; n++; if (T.k === STEEL) { smash(run, T, ev); continue; } hurt(run, T, T.k === BLOB || T.k === ROGUES || T.k === ROCK ? T.hp : MG.hit, ev); }
  run.sp = run.sp2 ? ROCKETS : 0; run.spT = 0; run.rkT = 0; run.rk = []; run.arcT = 0; run.arc = [];
  say(ev, { k: 'unmega', x: run.cx, n });
}

/** bots lost to a thing. The last drone goes = a direct hit on the leader, who stands there alone (a count of 1) → true when the run is over */
function lose(run, n, T, ev, k, more) {
  touched(run, T); const from = run.count; run.count = Math.max(1, from - n); T.c2 = (T.c2 || 0) + from - run.count;
  if (from > 1) say(ev, { k, ...spot(run, T), n: from - run.count, from, to: run.count, ...more });
  return n >= from && direct(run, BY + T.k, ev, spot(run, T), T);
}
/** he breaks a thing whole, with his body (or `cut`: 1 his laser, 2 the slam, 3 a missile): it is gone, it rains its bots */
function smash(run, T, ev, n = 0, cut = 0) { T.st = 10; T.hp = 0; run.kills++; const from = run.count, r = rain(run, T); say(ev, { k: 'crush', id: T.id, kind: T.k, x: T.x, f: T.y - run.y, n, rain: r, from, to: run.count, whole: 1, cut }); }
/** THE JELLY POPS (P4K, the owner: "why the little green ones are so hard to kill"): as he sees it first it is never more than BLOB_T ticks of the fire he has; if he loses bots before it touched him it shrinks with him */
function pop(run, T) { const n = Math.max(BLOB_LEAST, div(rateNow(run) * BLOB_T * foeHit(run.count), 3600)); if (n < T.hp) { T.hp = n; if (!T.turn) T.m = n; } T.turn = 1; }
/** 1 : 1 — only the part of the crowd that meets the army trades, within ~TRADE ticks. The shield: they burst on it, nobody is lost */
function trade(run, T, ev) {
  const o = overlap(run, T.x, T.w, T.y - run.y, T.d);
  if (!o || (run.count < 2 && !onHim(run, T.x, T.w))) return false;
  if (!T.n0) T.n0 = T.hp;
  // (under his feet it goes three times as fast, and never by how many he is)
  // (what he touches goes whole)
  const big = run.sp === MEGA, all = big ? Math.max(0, T.n0 - T.got) : toll(run, T, o), n = Math.min(T.hp, all, (1 + div(T.n0, TRADE)) * (big ? 3 : 1), big ? T.hp : run.count);
  if (n < 1) return false;
  T.got += n; T.hp -= n;
  if (big && T.hp <= 0) { smash(run, T, ev, n); return false; }
  if (T.hp <= 0) { T.hp = 0; T.st = 10; run.kills++; }
  if (run.sp === MEGA) { say(ev, { k: 'crush', id: T.id, kind: T.k, x: T.x, f: T.y - run.y, n }); return false; }
  if (shielded(run)) { say(ev, { k: 'burst', id: T.id, kind: T.k, x: T.x, f: T.y - run.y, n }); return false; }
  // (THE ARMY SAVES YOU: a crowd that would take everybody is stopped as half of them are gone — never first down to the last)
  touched(run, T); if (run.cr && T.c1 >= SAVE.need && all >= run.count && (T.c2 || 0) + n >= div(T.c1 * SAVE.cost, 100) && run.sv) return direct(run, BY + T.k, ev, spot(run, T), T);
  return lose(run, n, T, ev, 'trade');
}
/** A ROCK rolls at the army once it is near enough to be seen. It charges the DRONES once, at first touch (a graze is free): the number left × the share of it the army covers. A numbered one with no more left on it than he has drones is stopped by
 *  them; any other rolls on through the army — and hits THE LEADER if it still covers his own width as its middle passes his line */
function rock(run, T, ev) {
  if (T.k === STEEL && T.v) return barrel(run, T, ev); const w = T.k === ROCK && T.r > 0;
  if (T.y - run.y <= ROCK_AT) { T.y -= w ? WALL.v : ROCK_V; T.tm++; } if (w && T.y - run.y <= WALL.tell && run.wi !== div(T.id, 16)) tell(run, T, ev);
  const f = T.y - run.y, o = overlap(run, T.x, T.w, f, T.d) ? beside(run, T.x, T.w) : 0, touch = o >= ROCK_FREE;
  if (touch && run.sp === MEGA) { smash(run, T, ev, T.hp); return false; }
  if (touch && !T.st && !run.sf && !run.dk && charge(run, T, o, ev)) return true;
  if (T.st < 10 && !T.turn && f <= 0) { T.turn = 1; if (onHim(run, T.x, T.w) && (T.k === STEEL || T.st || T.hp > run.count - 1)) return direct(run, BY + T.k, ev, spot(run, T), T); }
  return false;
}
/** THE AVALANCHE's barrels (P4I): they roll at a speed of their own + touch nothing before their middle passes his line. There, once: the row (its inner barrel says it for both) takes AV.pct % of what stands in ITS half; each of the two that covers HIM is a direct hit. His tail pays nothing */
function barrel(run, T, ev) {
  if (T.y - run.y <= AV.at) { T.y -= T.v; T.tm++; } const f = T.y - run.y; if (T.turn || f > 0 || T.st) return false; T.turn = 1;
  if (run.sp === MEGA) { if (beside(run, T.x, T.w) >= ROCK_FREE) smash(run, T, ev, 0); return false; } if (run.sf || run.dk) return false; const him = onHim(run, T.x, T.w);
  if (T.r === 1) { const o = beside(run, T.x * 2, ROCK_W * 2 + 200), n = shielded(run) ? 0 : Math.min(run.count - 1, part(run, o, AV.pct)); if (shielded(run) && o >= ROCK_FREE) say(ev, { k: 'burst', id: T.id, kind: T.k, x: T.x, f, n: 0 }); if (n > 0) lose(run, n, T, ev, 'crash', { share: 100, on: 1, av: 1 }); }
  return him && direct(run, BY + T.k, ev, spot(run, T), T);
}
/** … what the drones pay */
function charge(run, T, o, ev) {
  // (GRAY: a share of the army, never the last bot · a numbered one: the number left + a share of the army, less the more of it was shot away)
  let n = T.k === STEEL ? Math.min(run.count - 1, div(run.count * div(STEEL_PCT, T.r ? 2 : 1) * o + 100 * T.w, 200 * T.w))
    : Math.min(run.count, Math.max(1, div((T.hp + div(run.count * ROCK_PCT * T.hp, 100 * T.n0)) * o + T.w, 2 * T.w)));
  // (THE WALL: through the weakest's lane the whole army pours, what is left of the others breaks up beside it (P4A) · through any other it opened, its edges meet what is left)
  if (T.k === ROCK && T.r) { if (!run.wc) run.wc = run.count; const q = facing(run); if (run.wb && q === run.wb - 1) { T.st = 10; T.hp = 0; say(ev, { k: 'aside', id: T.id, kind: ROCK, x: T.x, f: T.y - run.y, n: 0 }); return false; } if (q >= 0 && run.wo & 1 << q) n = Math.max(1, Math.min(n, div(run.wc * WALL.most, 100) - run.wd)); if (!shielded(run)) run.wd += n; }
  if (shielded(run) || (T.k === ROCK && T.hp < run.count)) { T.st = 10; T.hp = 0; } else T.st = 1;
  if (shielded(run)) { say(ev, { k: 'burst', id: T.id, kind: T.k, x: T.x, f: T.y - run.y, n }); return false; }
  return run.count > 1 && lose(run, n, T, ev, 'crash', { share: div(o * 100, 2 * T.w), on: T.st < 10 ? 1 : 0 });
}
/** the count's share of what stands in `o` of the army's whole width */
const part = (run, o, pct) => div(run.count * o * pct, (leftAt(run, run.cx) + rightAt(run, run.cx)) * 100);
/** THE UFO: 0 on his way · 1 THE HUNT (T.turn = the missiles he fired, T.tm = the ticks since the last lock, 0 = the ring follows; T.ax = where it is locked) · 2 he comes down · 3 in range, his beam on · 9 away */
function ufo(run, T, ev) {
  if (T.st === 0) { if (T.y - run.y > UF.hi) return false; T.st = 1; T.tm = 0; say(ev, { k: 'hunt', id: T.id, x: T.x }); }
  if (T.st === 9) { T.y += SPEED * 3; return false; }
  const to = clamp(run.cx, UF.side);
  if (T.st === 1) {
    T.y = run.y + UF.hi; T.x += clamp(div2(to) - T.x, UF.v);
    if (!T.tm) T.ax = run.cx; else if (++T.tm > UF.fall) { T.tm = 0; if (T.turn >= UF.shots) { T.st = 2; say(ev, { k: 'swoop', id: T.id, x: T.x, n: T.hp }); } return blast(run, T, ev); }
  } else if (T.st === 2) {
    T.tm++; T.y = run.y + UF.hi - div((UF.hi - UF.f) * T.tm, UF.down); T.x += clamp(to - T.x, UF.v * 2);
    if (T.tm >= UF.down) { T.st = 3; T.tm = 0; T.acc = 0; T.u0 = run.count; }
  } else {
    T.y = run.y + UF.f; T.tm++; T.x += clamp(to - T.x, UF.v); T.ax = T.x;
    const o = beside(run, T.x, UF.beam);
    if (o && run.count > 1 && !shielded(run)) {
      T.acc += part(run, o, 1600);   // (16ths of a body a tick: the share of the army that stands in the beam)
      const n = Math.min(run.count - 1, div(T.acc, 16 * UF.lift), Math.max(0, div((T.u0 || run.count) * UF.most, 100) - T.got));   // (P4L: never more than UF.most % of the army he had as the beam began)
      if (n > 0) { T.acc -= n * 16 * UF.lift; T.got += n; lose(run, n, T, ev, 'lift'); }
    }
    if (T.tm >= UF.on) { T.st = 9; say(ev, { k: 'gone', id: T.id, kind: T.k, n: T.got }); }
  }
  return false;
}
const div2 = v => (v < 0 ? -div(-v, 2) : div(v, 2));
/** a pair's line is passed: his ring locks on the leader */
function lock(run, ev) { for (const T of run.things) if (T.k === UFO && T.st === 1 && !T.tm && T.turn < UF.shots) { T.turn++; T.tm = 1; T.ax = run.cx; say(ev, { k: 'lock', id: T.id, x: T.ax, n: T.turn }); } }
/** … and the missile lands in it */
function blast(run, T, ev) {
  const o = (T.c1 = T.c2 = 0, beside(run, T.ax, UF.blast)), n = o && !shielded(run) ? Math.min(run.count - 1, part(run, o, UF.kill)) : 0, him = (T.ax > run.cx ? T.ax - run.cx : run.cx - T.ax) <= LEAD.blast, at = { ax: T.ax, him: him && !covered(run) && !run.sf ? 1 : 0 };
  if (n) lose(run, n, T, ev, 'blast', at); else say(ev, { k: 'blast', id: T.id, kind: T.k, x: T.x, f: T.y - run.y, n: 0, from: run.count, to: run.count, ...at });
  return him && direct(run, BY + T.k, ev, { ...spot(run, T), x: T.ax, f: 0 }, T);
}
/** THE BRUTE: 0 he walks towards you · 1 he keeps pace + marches (T.acc = how far ahead of the leader he is, T.tm = since he came into reach) · 2 he roars, the lane is locked (T.ax its middle) · 3 he charges · 4 he lies stunned in the rail · 9 off the road */
function brute(run, T, ev) {
  if (T.dr && T.st < 2 && (T.st === 0 || T.tm === 0)) T.dr = sideOf(run);   // (the door starts on your side)
  if (T.st === 0) { const f = T.y - run.y; if (f <= BR.see) T.y -= BR.walk; if (f <= BR.at) { T.st = 1; T.tm = 0; T.acc = f; } return false; }
  if (T.st === 9) { T.tm++; return false; }
  T.tm++;
  if (T.st === 1) {
    if (T.dr) { T.x += clamp(-T.x, BR.home); if (T.tm % BD.swap === 0) T.dr = -T.dr; } else T.x += clamp(clamp(run.cx, BR.lane) - T.x, BR.home);
    T.acc -= BR.march;
    if (run.sp === MEGA) { if (T.acc < longOf(run) + T.d && beside(run, T.x, T.w)) { T.y = run.y + T.acc; smash(run, T, ev); return false; } T.acc = Math.max(T.acc, 0); }
    else if (T.acc <= BR.near || T.tm >= BR.late) { T.st = 2; T.tm = 0; T.ax = run.cx > 0 ? BR.lane : -BR.lane; T.dir = T.ax > 0 ? 1 : -1; say(ev, { k: 'roar', id: T.id, x: T.ax, f: T.acc }); }
  } else if (T.st === 2) { T.x += clamp(T.ax - T.x, 130); if (T.tm >= BR.roar) { T.st = 3; T.tm = 0; T.x = T.ax; say(ev, { k: 'charge', id: T.id, x: T.ax, f: T.acc }); } }
  else if (T.st === 3) { T.acc = BR.end + div((T.acc - BR.end) * (BR.run - T.tm), BR.run - T.tm + 1); if (T.tm >= BR.run) { T.y = run.y + T.acc; return trample(run, T, ev); } }
  else { T.acc += clamp(BR.lie - T.acc, 90); T.x += clamp(T.dir * (LANE_HALF - 1000) - T.x, 110); if (T.tm >= BR.stun) { T.st = 9; T.tm = 0; say(ev, { k: 'gone', id: T.id, kind: T.k, n: 0 }); } }
  T.y = run.y + T.acc;
  return false;
}
/** THE CHARGE arrives: what it costs, once — over the leader he runs on and is gone; past him he crashes into the rail */
function trample(run, T, ev) {
  if (run.sp === MEGA) { smash(run, T, ev); return false; }
  const o = beside(run, T.x, T.w), him = onHim(run, T.x, T.w) && !covered(run) && !run.sf, n = o && !shielded(run) ? Math.min(run.count - 1, div(run.count * o * BR.kill + 100 * T.w, 200 * T.w)) : 0;
  T.tm = 0; T.st = him ? 9 : 4;
  if (n) lose(run, n, T, ev, 'trample', { him: him ? 1 : 0 });
  if (!him) { say(ev, { k: 'slam', id: T.id, x: T.x, f: T.acc, n, door: T.dr ? 1 : 0 }); T.dr = 0; return false; }
  if (!n) say(ev, { k: 'trample', ...spot(run, T), n: 0, from: run.count, to: run.count, him: 1 });
  return direct(run, BY + T.k, ev, spot(run, T), T);
}
/** is all of his own width in its gap? */
const inGap = (run, T) => (T.x > run.cx ? T.x - run.cx : run.cx - T.x) + LEAD.half <= T.w + LZ.edge;
/** A LASER GATE: as its line reaches the army's flanks the part of the army outside the gap pays LZ.cost % of its share — the outer ones, sliced off; one bot is always left. The shield keeps everybody; MEGA BOT pays if he
 *  misses the gap (what he is stands outside it). THE LEADER is judged when he reaches the line himself: any of his own width outside the gap is a direct hit */
function laser(run, T, ev) {
  const f = T.y - run.y;
  if (T.v && f < LZ.see) { T.x += T.dir * T.v; if (T.x > T.ax || T.x < -T.ax) { T.x = clamp(T.x, T.ax); T.dir = -T.dir; } }
  if (T.st === 1 && f <= 0) { T.st = 2; return !inGap(run, T) && direct(run, BY + T.k, ev, spot(run, T), T); }
  if (T.st || f > div(longOf(run) * 2, 5)) return false;   // (as the beams reach its flanks: what is cut is what they touch; they go out behind the leader)
  T.st = 1; touched(run, T);
  const wide = leftAt(run, run.cx) + rightAt(run, run.cx), off = wide - Math.min(wide, beside(run, T.x, T.w + LZ.edge)), from = run.count;
  const n = run.sp === SHIELD || run.sp2 === SHIELD || run.sf > 0 ? 0 : Math.min(from - 1, div(from * off * cutAt(placeOf(div(T.id, 16))), wide * 100));
  run.count = from - n; T.c2 = n;
  if (n || !run.sf) say(ev, { k: n ? 'slice' : 'clean', id: T.id, kind: LASER, x: T.x, w: T.w, f, n, from, to: run.count });
  return false;
}
/** A STOP: the mothership over the causeway. What still stood here is gone, the UFO + the brute leave; DOCK.bank ticks in the army is banked — every bot stays */
function stop(run, ev) {
  if (!run.dk) {
    if (run.boss && run.boss.ph === DYING) return;   // (P4G: a win in the last tenth of a second — the ship of his own end comes, never both)
    const R = run.rows.find(r => r.stop && r.y - DOCK.lead <= run.y); if (!R || R.done) return;
    R.done = true; run.dk = 1; run.dl = R.stop > 1 ? DOCK.ride : DOCK.ticks; run.zone = R.zone; run.sh = sectorOf(R.i) + 1;
    for (const T of run.things) if (T.y < R.y || ((T.k === UFO || T.k === BRUTE) && T.st)) { if ((T.k === UFO || T.k === BRUTE) && T.st < 9) { T.st = 9; T.tm = 0; say(ev, { k: 'gone', id: T.id, kind: T.k, n: T.got }); } else if (T.y > run.y) T.st = 10; }
    run.sg = run.sg.filter(g => g.y > R.y); say(ev, { k: 'dock', ride: R.stop > 1 ? 1 : 0, zone: R.zone }); return;
  }
  run.dk++; if (run.dk === DOCK.bank) prepare(run);
  // (A WIN OVER THE BOSS: while the warp hides the road the rest of his sector is skipped — from here on the very same road as if he had been given all his time)
  if (run.dk === DOCK.hid && run.boss && run.boss.jump > 0) { const n = run.boss.jump; run.boss.jump = 0; run.boss.ph = GONE; run.y += n; run.skip += n; run.rows = []; run.things = []; run.sg = []; run.next = firstOf(BOSS_K + 1); bring(run); say(ev, { k: 'skip', n }); }
  if (run.dk === DOCK.bank) { const from = scoreOf(run); const x2 = run.x2 || run.ot ? 2 : 1; run.x2 = 0; run.bank += run.count * x2; run.stops++; say(ev, { k: 'bank', n: run.count, x: 10 * x2, from, to: scoreOf(run), zone: run.zone, last: run.stops === LEAD.mends ? 1 : run.stops > LEAD.mends && run.cr ? 2 : 0 }); if (run.stops <= LEAD.mends) mend(run, 0, ev); }
  if (run.dk > run.dl) { run.dk = 0; if (run.wl && run.wl.t < 0) { run.am = 2; run.wl.t = 0; } else if (run.am === 1 && run.sh >= AM.ships) run.am = 3; say(ev, { k: 'undock', ride: run.dl === DOCK.ride ? 1 : 0, zone: run.zone }); }
}
/** THE AMBUSH (P4I). The ship that brings the first gun, as it hovers: is the road behind it free (an avalanche, THE UFO's hunt, a gun or THE FLOOD right behind it: the next ship does it)? Then the pairs before the wall's place give way, with all that stands beside them — they are no picks */
function prepare(run) {
  if (run.am !== 1 || run.wl || run.sh > AM.ships || run.sp === MEGA || run.mk) return; const v = speedAt(run.y), to = run.y + (run.dl - run.dk + AM.land + AM.come) * v, past = to + AM.come * AM.v + 1000;
  // (P4J: AVALANCHE! is never called less than BAR.calm ticks after the wall is down)
  const calm = to + BAR.calm * v, busy = R => R.stop || (R.l ? 'mg'.includes(R.plan) || 'Uu'.includes(R.danger || '-') : 'cC'.includes(R.plan)), near = R => (R.stop ? R.y - DOCK.lead : R.l ? R.y - 9000 : R.y - GATE_EVERY + past - to) < past, stay = k => k === BRUTE || k === UFO || k === POD;
  if (run.rows.some(R => R.y > run.y && !R.done && busy(R) && near(R)) || run.things.some(T => T.y > run.y && T.y < past && (stay(T.k) || (T.k === ROCK && T.r))) || (run.av && !run.ac && run.av < calm)) return;
  // (… nor in the beats the course has not brought yet: an avalanche called before the wall is here would lock the gun)
  for (let i = run.next; i < run.next + 4; i++) { const B = rowAt(run.seed, i); if ((B.av && B.av.call < calm) || (busy(B) && near(B)) || B.things.some(T => (stay(T.k) || (T.k === ROCK && T.r)) && B.y - T.back < past)) return; }
  // (P4I-2: … and the pair behind it is his two blue gates: never where a weapon waits, never with THE BRUTE between the wall and them)
  let p = run.rows.length ? run.rows[0].i : run.next; for (; ; p++) { const B = rowAt(run.seed, p); if ((B.stop && B.y > run.y + DOCK.lead) || B.things.some(T => T.k === BRUTE)) return; if (!B.l || B.y - 9000 < to) continue; if (B.l[0] === GUN || B.r[0] === GUN) return; break; }
  run.wl = newAmbush(); run.wl.y = to; run.wl.p = p; if (run.nb && !run.nb.sd && yields(run, run.nb.y)) run.nb = null; sweep(run);
}
/** … and a barrier gives way too (P4J): behind the 4th ship and later it always stands right there, so his first ambush would never come. Its pair stays, a plain one */
function yields(run, y) { return !!run.wl && run.wl.k < 2 && y < run.wl.y + BAR.calm * speedAt(run.y); }
/** until the wall stands on the horizon everything that would be in front of it gives way, also what the course brings meanwhile (`W.y` = the place where it will meet him, so long) */
function sweep(run) {
  const W = run.wl, to = W.y, v = speedAt(run.y), past = to + AM.come * AM.v + 1000; for (const R of run.rows) if (R.l && R.y > run.y && R.y - 9000 < to) R.l = R.r = null;
  run.things = run.things.filter(T => T.y < run.y || (T.y - T.d > past && (!(T.k === ROGUES || (T.k === BLOB && T.v)) || meets(T.y - T.d, RO.at, T.k === ROGUES ? RO.v : T.v, v) > to + 1000))); run.sg = run.sg.filter(g => g.y > past && meets(g.y, g.at, SM.v, v) > to + 1000);
}
/** THE PAIR BEHIND IT (P4I-2): two blue gates, each worth about half of the army he has as the wall is gone; it is no pick, and the danger that stood beside that pair or on the road before it is not there (THE STREAM is) */
function gift(run) {
  const W = run.wl; if (W.g) return; run.things = run.things.filter(T => T.y < run.y || div(T.id, 16) > W.p || T.k === UFO || T.k === BRUTE || T.k === POD || T.k === STRAY);
  const R = run.rows.find(q => q.i === W.p); if (!R) return; W.g = 1; R.set = 1; worthHalf(run);
}
function worthHalf(run) {
  const R = run.rows.find(q => q.i === run.wl.p); if (!R || !R.l) return; const n = run.count, s = n < 40 ? 1 : n < 200 ? 5 : 10, a = Math.max(1, div(div(n * AM.gift[0], 100) + div(s, 2), s) * s), b = Math.max(a + 1, div(div(n * AM.gift[1], 100) + div(s, 2), s) * s);
  [R.l, R.r].forEach((g, j) => { g.op = ADD; g.gun = null; g.n = (j === 1) === (R.i % 2 === 1) ? a : b; });
}
/** where he meets what runs at him with `u` a tick from `at` on, himself at `v`: pink from behind the wall's place would be there before it */
const meets = (y, at, u, v) => y - at + div(at * v, v + u);
/** the wall is down: a RAMPAGE did it. A few bots come out of it */
function fallen(run, ev) { const W = run.wl, n = Math.max(2, div(run.count * AM.free, 100)); W.k = 2; run.am = 3; run.kills++; const from = join(run, n); worthHalf(run); say(ev, { k: 'melted', n, from, to: run.count, f: W.e + AM.deep }); }
/** its clock: the gun lands · it stands on the horizon, its number made for the army he has now · it comes, + what is left of it goes through his army: never the leader, never his armour, never the run. He keeps the RAMPAGE he has not pressed */
function ambush(run, ev) {
  const W = run.wl; if (!W || W.t < 0) return; gift(run); if (W.k > 1) return; W.t++;
  if (!W.k) { if (W.t < AM.land) return; W.k = 1; W.c = run.count; W.n0 = W.n = ambushOf(run.count); W.y = run.y + AM.come * (speedAt(run.y) + AM.v); say(ev, { k: 'ambush', n: W.n }); return; }
  W.y -= AM.v; if (W.hot || (raging(run) && W.y - run.y <= RANGE)) { burn(W, run.y, longOf(run)); if (!W.n) fallen(run, ev); return; } if (W.y - run.y > 500) return;
  const from = run.count, n = shielded(run) ? 0 : Math.min(from - 1, div(div(from * AM.pct * div(W.n * 1000, W.n0), 1000), 100)); run.count = from - n; W.k = 2; run.am = 3; run.kp = isFull(run) ? 1 : 0; worthHalf(run); say(ev, { k: 'smite', n, left: W.n, of: W.n0, from, to: run.count });
}
// ---- NO WAY BACK (P4J; barrier.js says what it is)
/** he has picked: the concrete is beside him, the squad of his half runs at him */
function picked(run, side, ev) { const B = run.nb; B.k = 1; B.t = 0; B.c = run.count; say(ev, { k: 'inside', side, n: B.n0, from: run.count, nth: run.nw + 1 }); }
/** its clock, after the tick's fire: a row that meets his army costs as many bots as robots are left in it — never the last one, never the leader. Behind its end he has the whole road again */
function barrier(run, ev) {
  const B = run.nb; if (!B) return;
  // (P4K: HIS SIDE IS FIXED just before the big block in the middle of the road, not at the gates behind it: he would walk through it)
  if (!B.sd) { if (run.y < B.y - BAR.fix) return; B.sd = run.cx > 0 ? 1 : -1; say(ev, { k: 'fixed', side: B.sd > 0 ? 1 : 0, nth: run.nw + 1 }); } B.t++;
  if (run.y < B.e) B.q = Math.min(BAR.into, B.q + 1); else { B.q = Math.max(0, B.q - 3); if (!B.q) { run.nb = null; run.nw++; } return; }
  if (B.k !== 1) return; const at = run.y + meetAt(run);
  while (B.r < BAR.rows && packLeft(B) > 0 && packY(B, B.r) <= at) {
    const j = B.r, met = packRow(B, j), from = run.count, n = shielded(run) ? 0 : Math.min(met, from - 1); B.r++; strike(B, met); run.count = from - n; B.p += n; if (met) say(ev, { k: 'clash', j, met, n, from, to: run.count, left: packLeft(B), of: B.n0, x: run.cx });
  }
  if (!packLeft(B)) { B.k = 2; run.kills++; say(ev, { k: 'broke', n: B.p, of: B.n0, c: B.c, to: run.count }); }
}
/** THE RIDE AFTER HIS END: at once, wherever on his road the army is; `jump` = how far that is from where his ship would have come */
function rideOn(run, ev) {
  const T = firstOf(BOSS_K + 1) - 2; run.boss.jump = Math.max(1, lineOf(T) - DOCK.lead - run.y); run.dk = 1; run.dl = DOCK.ride; run.zone = zoneOf(BOSS_K + 1); run.rows = run.rows.filter(r => !r.stop); say(ev, { k: 'dock', ride: 1, zone: run.zone });
}
/** everything on the causeway: moves, meets the army, goes by → true when the run is over */
function things(run, ev) {
  for (const T of run.things) {
    const f = T.y - run.y;
    if (T.st >= 10) continue;
    if (T.k === BLOB) { if (!T.got && f < RO.see) pop(run, T); if (T.v && f < RO.at && f > -2000) T.y -= T.v; if (trade(run, T, ev)) return true; }
    else if (T.k === ROCK || T.k === STEEL) { if (rock(run, T, ev)) return true; }
    else if (T.k === LASER) { if (laser(run, T, ev)) return true; }
    else if (T.k === ROGUES) {
// (P4I-2, FAIR: as he sees it first it fits the army he has · P4K: and as long as it has not touched him it shrinks with him, whatever took his bots: its number falls in sight, as from shots)
      if (!T.turn && !T.g && f < RO.see) { T.turn = 1; const n = squadLimit(div(T.id, 16), run.count, T.m); if (n < T.hp) T.hp = T.m = n; }
      else if (T.turn && !T.got) { const n = squadLimit(div(T.id, 16), run.count, T.m); if (n < T.hp) T.hp = n; }
      if (f < RO.at && f > -2000) { T.y -= RO.v; if (!T.v) T.x += clamp(clamp(run.cx, Math.max(0, LANE_HALF - T.w)) - T.x, RO.home); }
      T.w = T.d = halfWidth(T.hp); if (!run.pk && f <= RANGE && f > 0 && T.hp > 0 && run.sp !== MEGA) { run.pk = T.id; const n = Math.max(1, div(rateNow(run) * div(f, speedAt(run.y) + RO.v) * RO.first, 360000)); run.pw = div(T.hp + n - 1, n); }
      if (trade(run, T, ev)) return true;
    } else if (T.k === UFO) { if (ufo(run, T, ev)) return true; }
    else if (T.k === BRUTE) { if (brute(run, T, ev)) return true; }
    else if ((T.k === STRAY || (T.st && run.sp !== MEGA)) && overlap(run, T.x, T.w + TOUCH, f, TOUCH)) {
      T.st = 10;
      if (T.k === STRAY) { const from = join(run, T.v); say(ev, { k: 'stray', id: T.id, x: T.x, f, n: T.v, from, to: run.count }); }
      else { run.sp = T.v; run.spT = SPECIALS[T.v].ticks; run.rkT = 0; run.rk = []; run.arcT = 0; run.arc = []; if (T.v === MEGA && run.mp) run.wp = run.mp.wp; say(ev, { k: 'special', s: T.v, x: T.x, f }); if (T.v === SHIELD) mend(run, 1, ev); }
    }
  }
  let k = 0;
  for (const T of run.things) if (T.st < 10 && T.y - run.y > -9000 && T.y - run.y < AHEAD + 24000) run.things[k++] = T;
  run.things.length = k;
  return false;
}
// ---- THE FLOOD (P4K; flood.js says what it is)
/** its clock: he has passed the pair in front of it → it comes over the horizon. (A ship over the road: it is gone) */
function rise(run, roll, ev) {
  const F = run.fl; if (!F || F.ph === PAST) return; if (run.dk) { if (F.ph === ON) { F.ph = PAST; run.nf++; } return; }
  if (F.ph === ON) { if (giantOn(run)) F.y1 += roll; else F.t++; return; } if (run.y < F.y) return;   // (P4L: behind THE GIANT it keeps its distance)
  F.ph = ON; F.n = run.count; F.y1 = run.y + FL.from; say(ev, { k: 'flood', n: run.nf + 1 });
}
/** … after the tick's fire: who has run past him counts, wherever on the road: he loses FL.pct % of that share of the army he has RIGHT NOW (it may be 7 or 2,000 a second later), never the last bot, never the leader. As nobody is left the captured ones run over to him */
function wash(run, ev) {
  if (!floodOn(run) || giantOn(run)) return; const F = run.fl, k = flow(F, run.y), from = run.count;
  if (k && !shielded(run)) { F.c += k * from * FL.pct; const all = FL.lanes * FL.per * 100, n = div(F.c, all); F.c -= n * all; const m = Math.min(n, from - 1); if (m > 0) { run.count = from - m; F.f += m; say(ev, { k: 'swept', n: m, by: k, from, to: run.count, x: run.cx }); } }
  if (!dry(F)) return; F.ph = PAST; run.nf++; run.kills++; const n = Math.max(FL.least, div(run.count * FL.gain, 100)), was = join(run, n); say(ev, { k: 'floodover', n, from: was, to: run.count, by: F.p, lost: F.f, x: run.cx });
}
// ---- THE GIANT (P4L; giant.js says what he is)
/** THE SQUAD behind the concrete takes a shot: who falls is a point (P4L) */
function shotPack(run, n) { const was = packLeft(run.nb); strike(run.nb, n); run.sk += Math.max(0, was - packLeft(run.nb)); }
/** his clock, before the tick's fire: he rises · a foot lands · he gets up + leaves. A press of RAMPAGE takes one piece at once */
function giant(run, ev) {
  const G = run.gi; if (!G || G.ph === OFF) return; if (run.dk || (run.boss && run.boss.ph !== GONE)) { G.ph = OFF; return; }
  if (G.ph === BELOW) { if (!floodOn(run) || run.fl.i !== G.i || run.fl.t < GI.wait) return; G.ph = RISE; G.t = 0; burst(run.fl, run.y, GI.front); say(ev, { k: 'giant' }); return; }
  const what = giantTick(run, ev); if (what === 'slam') slam(run, ev); else if (what === 'up') { const n = Math.max(1, div(run.count * GI.some, 100)), from = join(run, n); say(ev, { k: 'stalk', n, from, to: run.count }); }
  if (raging(run) && G.u !== run.rams && (G.ph === FIGHT || needOf(G))) { G.u = run.rams; chop(run, holds(G), ev); }
}
/** THE FOOT LANDS: only where THE LEADER stands counts (any of his own width in it). Never the last bot, never his armour */
function slam(run, ev) {
  const G = run.gi, on = run.cx * G.sd > -LEAD.half, from = run.count, n = on && !shielded(run) ? Math.min(from - 1, Math.max(1, div(from * GI.hit, 100))) : 0; if (on) G.w++; run.count = from - n; say(ev, { k: 'stomp', sd: G.sd, on: on ? 1 : 0, n, from, to: run.count, x: run.cx, q: G.q });
}
/** what glows takes `k` thirds of a tick of his fire; at nothing left it is gone — the eye: he is beaten, the rest of the flood bursts with him */
function chop(run, k, ev) {
  const G = run.gi; G.h += k; if (G.h < holds(G)) return; lost(G, ev); if (G.n < 4) return;
  const F = run.fl; if (F && F.ph === ON) { burst(F, run.y); F.ph = PAST; run.nf++; } G.ph = DEAD; G.t = 0; G.z = 1; run.kills++; run.prize += GI.prize; const n = Math.max(GI.least, div(run.count * GI.gain, 100)), from = join(run, n); say(ev, { k: 'giantdown', n, from, to: run.count, x: run.cx });
}
/** the number on it: the hits he still has to land, at what one is worth on pink */
export function giantNum(run) { const G = run.gi, q = needOf(G); return q ? Math.max(1, div(div(q + 2, 3) * rateNow(run) * foeHit(run.count) + 3599, 3600)) : 0; }
/** ONE tick. `ev` (a list, or none) takes what happened (docs/botblitz.md "THE EVENTS"): gate · flip · down · trade · crash · burst · hunt · lock · blast ·
 *  swoop · lift · part · roar · charge · trample · slam · clang · avalanche · rampage · calm · wave · gone · stray · special · spent · volley · boom · zap · mega · fading · crush · unmega · slice · clean · crack · repair · dock · bank · undock · out · save · wall · aside · THE BOSS (P3F): boss · fight · warn · beam · scorch · ward · bhit · claw · core · open · shut · bossdown · away · skip · THE FLOOD (P4K): flood · mow (a hit blew a hole) · swept (who ran past him took some) · floodover · THE GIANT (P4L): giant (he rises) · warnfoot · plate · stomp · freeze · missed · thaw · piece · fallen · giantdown · stalk (he leaves) · THE STREAM (P4I): bump (a row of it touched the army) · freed (a group is shot down) · THE AMBUSH (P4I): ambush (the wall stands on the horizon) · melted · smite · NO WAY BACK (P4J): inside (he has picked) · clash (a row met his army) · broke (the squad is gone: what it took) */
export function step(run, ev = null) {
  if (run.st !== ST_RUN) return;
  run.t++; run.sv = run.cr ? savers(run) : 0; run.n0 = run.count; if (run.sf > 0) run.sf--;
  { const [lo, hi] = roomAt(run); run.cx += clamp(Math.max(lo, Math.min(hi, run.x)) - run.cx, CX_MAX); }
  const roll = speedAt(run.y); run.y += roll;
  bring(run); if (run.wl && !run.wl.k) sweep(run); if (run.ms === 1) stretch(run); stop(run, ev);
  if (run.av && !run.ac && run.y >= run.av) { run.ac = 1; say(ev, { k: 'avalanche', n: run.an }); }
  rise(run, roll, ev); giant(run, ev); ambush(run, ev);
  if (run.bd && !run.boss && !run.dk && run.y >= run.bd.y) arrive(run, ev); else if (run.boss && !run.dk && fightTick(run, ev) === 'ride') rideOn(run, ev);
  if (!run.dk && !still(run)) { fire(run, ev); specials(run, ev); } else { run.m = 0; if (run.sp !== MEGA && run.mk > 0) specials(run, ev); }
  rampage(run, ev);
  if (scorch(run, ev) || things(run, ev)) return; pink(run, ev); wash(run, ev); barrier(run, ev);
  while (run.rows.length && run.y >= run.rows[0].y) {
    // THE GATE IS TAKEN BY THE CENTRE: left of the middle — or exactly on it — is the left gate
    const R = run.rows.shift();
    if (!R.l) continue;
    const side = run.nb && run.nb.i === R.i && run.nb.sd ? (run.nb.sd > 0 ? 1 : 0) : run.cx > 0 ? 1 : 0, g = side ? R.r : R.l, o = side ? R.l : R.r, from = run.count, gun = g.op === GUN || o.op === GUN, half = !!run.wl && run.wl.p === R.i;
    run.gate++;
    if (g.op === GUN) { if (run.gun < RIFLE) { run.gun = RIFLE; for (const r of run.rows) { gateFor(run, r.l); gateFor(run, r.r); } } if (g.n === MINIGUN) run.mini = MINI_TICKS; }
    // THE LEADER stays (a count of 1): a − that takes the last drone, or him alone, is a direct hit — but where both gates would be one, the better of them never is: there is always a right answer
    const raw = applyGate(from, g.op, g.n), else1 = applyGate(from, o.op, o.n), last = raw < 1, spared = last && else1 < 1 && g.n <= o.n, to = last ? 1 : raw, miss = gun || spared || half ? 0 : Math.max(last && else1 > 0 ? 1 : 0, else1 - to);
    run.count = to;
    if (to > run.peak) run.peak = to;
    // (RAMPAGE: seven right picks in a row. A weapon gate + the opening count neither way; while it is full or runs nothing does)
    const was = run.rg; if (!gun && !half && R.i >= RG.free) pick(run, !(miss || (last && !spared)));
    say(ev, { k: 'gate', rg: run.rg, was, full: was < RG.need && run.rg >= RG.need ? 1 : 0, i: R.i, side, op: g.op, n: g.n, from, to, miss, best: !gun && (!last || spared) && !miss && !isGood(g.op) && !isGood(o.op) ? 1 : 0 });   // (best: both were red, this one was the better)
    if (last && !spared && direct(run, g.op, ev, { id: -1, kind: 0, x: run.cx, f: 0 })) return;
    lock(run, ev); if (run.nb && run.nb.i === R.i) picked(run, side, ev);
  }
  real(run);
  if (run.t >= CEILING) run.st = ST_CEILING;
}
/** the state as one uint32 (FNV-1a over its numbers): the golden runs + the replay's proof */
export function hashOf(run) {
  let h = 0x811c9dc5;
  const eat = v => { for (let s = 0; s < 32; s += 8) { h ^= (v >>> s) & 255; h = Math.imul(h, 0x01000193); } };
  for (const v of [run.v, run.t, run.y, run.y0, run.bank, run.stops, run.dk, run.dl, run.x, run.cx, run.count, run.peak, run.gate, run.st, run.by, run.gun, run.mini, run.sp, run.spT, run.mk, run.rkT, run.arcT, run.fa, run.shots, run.hits, run.kills, run.ms, run.rain, run.wp, run.wt, run.wn, run.av, run.ae, run.an, run.ac, run.rg, run.rn, run.rt, run.x2, run.rams, run.lost, run.cr, run.sf, run.cracks, run.mends, run.saves, run.mp ? run.mp.i : -1, run.bd ? run.bd.i : -1, run.met, run.prize, run.ot, run.oy, run.ott, run.skip, run.wi, run.walls, run.wo, run.wb, run.wc, run.wd, run.pk, run.pw, run.sn, run.st0, run.am, run.rw, run.kp, run.sh, run.sk]) eat(v);
  if (run.gi) for (const k of GFIELDS) eat(run.gi[k]);
  if (run.wl) for (const k of AFIELDS) eat(run.wl[k]);
  eat(run.nw); if (run.nb) for (const k of BFIELDS) eat(run.nb[k]);
  for (const g of run.sg) { for (const k of SFIELDS) eat(g[k]); for (const v of g.z) eat(v); }
  eat(run.nf); if (run.fl) { for (const k of LFIELDS) eat(run.fl[k]); for (const v of run.fl.a) eat(v); }
  if (run.boss) for (const k of FIELDS) eat(run.boss[k]);
  for (const v of run.rk) eat(v);
  for (const v of run.arc) eat(v);
  for (const r of run.rows) for (const g of [r.l, r.r]) if (g) { eat(g.op); eat(g.n); eat(r.set); }
  for (const T of run.things) for (const v of [T.id, T.k, T.y, T.x, T.w, T.d, T.v, T.dir, T.hp, T.m, T.n0, T.st, T.tm, T.ax, T.got, T.acc, T.turn, T.r, T.g, T.dr, T.sw, T.c1, T.c2, T.u0 || 0]) eat(v);
  return h >>> 0;
}
/** what a finished (or stopped) run was */
export const resultOf = run => ({ v: run.v, seed: run.seed, ticks: run.t, score: scoreOf(run), bank: run.bank, stops: run.stops, zone: run.zone, gates: run.gate, count: run.count, peak: run.peak, gun: run.gun, kills: run.kills, hits: run.hits, cracks: run.cracks, mends: run.mends, saves: run.saves, rams: run.rams, boss: run.met, overtime: run.ot ? run.t - run.ott : 0, by: run.by, st: run.st, hash: hashOf(run) });
/** THE REPLAY: the seed + the log ([tick, x] change events) + the ticks of the presses → the same run. `at(run)` is told every tick; `until` stops it there */
export function replay({ seed, log = [], presses = [], count = 0, gun = 0, special = 0, zone = 1, weapon = 0, until = CEILING, at = null }) {
  const run = createRun({ seed, count, gun, special, zone, weapon });
  let k = 0, p = 0;
  while (run.st === ST_RUN && run.t < until) {
    while (k < log.length && log[k][0] <= run.t) steer(run, log[k++][1]);
    while (p < presses.length && presses[p] <= run.t) { if (presses[p] === run.t) press(run); p++; }
    step(run);
    if (at) at(run);
  }
  return run;
}
