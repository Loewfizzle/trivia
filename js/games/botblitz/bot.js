// BOT BLITZ — THE AUTOPILOT (docs/botblitz.md "THE AUTOPILOT"; the tests + the lab's ?auto=1 + the report): a CAREFUL bot — it does the sums (with the hits it can
// still land), faces the gate it means to take, shoots what is ahead, goes round what it can't shoot, steps out of a locked ring + a locked lane, shoots the UFO down while it can, picks up strays.
// PURE: a run → where the centre should be (FP).
import { hashString } from '../../core/rng.js';
import { applyGate, speedAt, reachAt, roomAt, untold, packAt, leftAt, rightAt, rateNow, isMega, isLit, nextRow, isLive, doorUp, aimOf, saveState, hitOn, canPress, isTarget, aimAt } from './engine.js';
import { frontOf } from './stream.js';
import { wallSpot } from './army.js';
import { floodOn, floodAt, robotY, laneAt } from './flood.js';
import { wallAt } from './ambush.js';
import { giantOn, warnOf, needOf, inLine } from './giant.js';
import { CLAWS, isOpen } from './fight.js';
import { ADD, GUN, LIT, ROCK_LANES, WALL, BLOB, ROGUES, ROCK, ROCK_V, ROCK_FREE, UFO, BRUTE, POD, STRAY, STEEL, STEEL_PCT, ROCK_PCT, RANGE, UF, BR, SHIELD, ROCKETS, ARC, MEGA, FL, BAR, SM, LEAD, LASER, LZ, BS, BOSS, COLOSSUS, GI, RIFLE, worthAt, chipAt } from './tuning.js';

/** the hits a second the army makes now, all columns */
export const firepower = run => rateNow(run) / 60 + (run.sp === ROCKETS ? 30 : 0) + (run.sp === ARC ? 60 : 0);
/** what a gate leaves when the army faces it from here on (`fire`: with the hits it can still land) — a gun counts as some bots more */
export function worth(run, row, g, fire = true) {
  if (g.op === GUN) return g.n === RIFLE ? run.count * 2 + 6 : run.count + Math.max(10, run.count * (run.mini > 200 ? 0.08 : run.things.some(T => T.k === BRUTE && T.y > row.y) ? 0.42 : 0.24));   // (P3D: with a brute in sight up the road the minigun is worth more)
  if (!fire || !isLive(g.op)) return applyGate(run.count, g.op, g.n);
  const v0 = speedAt(run.y), left = Math.max(0, Math.min(LIT, row.y - run.y) / v0 / 60 - 0.25), h = (run.rt > 60 && aimAt(run) ? 0 : rateNow(run)) / 60 * left * worthAt(row.i) * (run.count > 200 && !isMega(run) ? 0.72 : 1), v = run.count + (g.op === ADD ? g.n : -g.n) + h;
  return v < 1 ? 0 : v;
}
/** the better side of the pair ahead: −1 left · 1 right (a tie: the left). `rule` — 'live' the + / − side whatever it says · 'lock' the × ÷ (or gun) side · a number 0 – 1 =
 *  how often it is right (told by the seed + the beat + `who` plays: the same run each time) */
export function betterSide(run, rule = 1, who = '') {
  const R = nextRow(run); if (!R) return -1;
  const L = isLive(R.l.op), r = isLive(R.r.op), good = worth(run, R, R.r) > worth(run, R, R.l) ? 1 : -1;
  if (typeof rule === 'string') return L === r ? good : (rule === 'live') === r ? 1 : -1;
  // (THE HUMAN: he misjudges close pairs — the ratio of the two results is off by a bell of `noise` on its logarithm, the same for one pair all the way)
  if (typeof rule === 'object') return Math.max(0.5, worth(run, R, R.r)) * ex(rule.noise * bell(`${run.seed}|${who}${R.i}`)) > Math.max(0.5, worth(run, R, R.l)) ? 1 : -1;
  return rule < 1 && hashString(`${run.seed}|${who}${R.i}`) % 1000 >= rule * 1000 ? -good : good;
}
/** a bell curve (about −3 … 3, one wide) out of a word · e to the x (this file is as pure as the rules) */
const bell = w => { let v = 0; for (let j = 0; j < 12; j++) v += hashString(`${w}~${j}`) % 10007 / 10007; return v - 6; };
const ex = x => { let v = 1 + x / 1024; for (let j = 0; j < 10; j++) v *= v; return v; };
/** how much he minds a hit on himself while his army would save him (P4B: half of it is a high price, but never the end — whole: 4, cracked: 9) */
const HELD = 3;
const shared = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));

/** THE LEADER's own width (P3C): how much he minds standing at `x` when something `w` (half) wide passes his line at `o`: 1 = it hits him, less and less up to a margin beside it — a wider one once he is cracked */
const near = (x, o, w, margin) => { const d = Math.abs(x - o) - w - LEAD.half; return d < 0 ? 1 : d < margin ? 0.6 * (1 - d / margin) : 0; };
/** THE WALL (P3G) as he sees it: the lane to stand before → where the leader has to be for it (FP), or null: no wall is told, or he never saw it. The lane that is open; else the rock he takes for the weakest — `noise`: he misreads each number by a bell of a third of what he misjudges a pair by (they stand side by side) + `look`: the ticks he needs to read all four */
export function wallPlace(run, rule = 1, who = '', blind = null) {
  let to = null, low = 1e9, left = false;
  for (const T of run.things) if (T.k === ROCK && T.r && Math.floor(T.id / 16) === run.wi && T.y - run.y > -2500) {
    left = true; if (T.st >= 9) continue; const v = T.hp * (typeof rule === 'object' ? ex(rule.noise / 3 * bell(`${run.seed}|${who}w${T.id}`)) : 1); if (v < low) { low = v; to = T.x; }
  }
  if (!left || (typeof rule === 'object' && run.things.some(T => T.k === ROCK && T.r && T.st < 9 && Math.floor(T.id / 16) === run.wi && T.y - run.y > WALL.tell - rule.look * (speedAt(run.y) + WALL.v))) || (blind && blind({ k: ROCK, id: run.wi * 16 }))) return null;
  if (run.wo) to = ROCK_LANES.reduce((b, x, j) => (run.wo & 1 << j && (b === null || Math.abs(x - run.cx) < Math.abs(b - run.cx)) ? x : b), null);
  return wallSpot(ROCK_LANES.indexOf(to), reachAt(run));
}
/** THE FLOOD (P4K) as he sees it: how much it is worth to stand at `x`: the lanes his fire reaches from there, the nearer their front the more. So he sweeps by himself: what he does not shoot comes on */
export function floodWorth(run, x) { const F = run.fl, m = laneAt(x); let s = 0; for (let l = Math.max(0, m - FL.wide); l <= Math.min(FL.lanes - 1, m + FL.wide); l++) if (F.a[l] < FL.per) { const q = Math.max(0, 15000 - (robotY(F, l, F.a[l]) - run.y)) / 1000; s += q * q; } return s; }
/** THE GIANT (P4L) as he sees it: out of the red half first, then on to the plate, then before what glows; between them near the middle: it is half a step to either side */
export function giantWorth(run, x, blind) {
  const G = run.gi, sees = (k, n) => !(blind && blind({ k: COLOSSUS, id: `${k}${G.i}:${n}` })); let s = -Math.abs(x) / 3000;
  if (warnOf(G) && x * G.sd > -LEAD.half - 150 && sees('g', G.q)) s -= 6; if (G.pl && G.pl < 3 && sees('p', G.r)) s += (Math.abs(x - G.px) <= GI.pw ? 3 : 0) - Math.abs(x - G.px) / 2000;
  return needOf(G) ? s + (inLine(G, x) ? 2.5 : 0) : s;
}
/** where the careful bot wants to stand */
export function wants(run, rule = 1, who = '', blind = null) {
  const n = run.count, [LO, HI] = roomAt(run), next = nextRow(run), row = next && (untold(run, next, next.l) || untold(run, next, next.r)) ? null : next, fire = firepower(run), side = betterSide(run, rule, who), N = 21, mega = run.sp === MEGA, shield = run.sp === SHIELD || mega, wide = Math.max(1, leftAt(run, 0) + rightAt(run, 0)), SPEED = speedAt(run.y), him = shield || run.sf > 60 ? 0 : run.cr ? (saveState(run) > 1 ? HELD : 9) : 4, room = run.cr ? 700 : 350;
  const gi = giantOn(run), fl = floodOn(run) && !gi;
  const tGate = row ? (row.y - run.y - (run.nb && run.nb.i === row.i ? BAR.fix : 0)) / SPEED / 60 : 9, lit = row && isLit(run, row);
  let best = 0, top = -1e9; const hole = mega ? null : wallPlace(run, rule, who, blind);
  for (let j = 0; j < N; j++) {
    const x = Math.round(LO + (HI - LO) * j / (N - 1)), a = x - leftAt(run, x), b = x + rightAt(run, x);
    let s = -Math.abs(x - run.cx) / 5000;
    if (row && tGate < 3.2) {
      const sd = x > 0 ? 1 : -1, g = side > 0 ? row.r : row.l, o = side > 0 ? row.l : row.r, swing = Math.min(4, 1 + 2 * Math.abs(worth(run, row, g) - worth(run, row, o)) / Math.max(4, n));
      s += (sd === side ? swing : -swing) * (tGate < 0.7 ? 3 : tGate < 1.3 ? 1.2 : 0.5) + (Math.abs(x) < 260 && tGate < 0.8 ? -0.5 : 0);
      // (the fire lands on the side it stands on: right over, while it counts)
      if (lit) s += (sd === side ? shared(a, b, Math.min(0, side * 4500), Math.max(0, side * 4500)) / wide : 0) * 1.5;
    }
    if (fl) s += floodWorth(run, x) / 60; if (gi) s += giantWorth(run, x, blind);
    if (hole !== null) s -= Math.min(9, Math.abs(x - hole) / 300);
    // THE BOSS (P3F): out of a called lane, into the gap of the MEGA LASER; between two of them he stands under ONE claw, the weaker one, until it is off
    const Q = run.boss;
    if (Q && Q.lz && !shield && !(blind && blind({ k: BOSS, id: 90000 + Q.ln }))) {
      if (Q.lk === 1) s -= 5 * shared(a, b, Q.lx - BS.lane, Q.lx + BS.lane) / (b - a) + him * near(x, Q.lx, BS.lane, room);
      else { const out = Math.abs(x - Q.lx) + LEAD.half - BS.gap; s -= him * (out > 0 ? 1 : out > -room / 2 ? 0.3 : 0) + 5 * (1 - shared(a, b, Q.lx - BS.gap, Q.lx + BS.gap) / (b - a)) + Math.abs(x - Q.lx) / 4000; }
    } else if (Q && Q.ph === CLAWS && !lit && Q.L > 0 && Q.R > 0 && (x > 0 ? 1 : -1) === (Q.R < Q.L ? 1 : -1)) s += 0.5;
    for (const T of run.things) {
      if (T.r && T.k === ROCK && hole !== null) continue;
      const f = T.k === STEEL && T.v ? (T.turn ? -9999 : Math.round((T.y - run.y) * (SPEED + ROCK_V) / (SPEED + T.v))) : T.y - run.y; if (T.st >= 9 || f < -2500 || (blind && blind(T))) continue;
      const on = shared(a, b, T.x - T.w, T.x + T.w);
      if (T.k === STEEL) {
        // (it can only be dodged: a share of the army, by how much of it is covered)
        if (f > 20000 || f < -1500) continue; if (mega) { s += on > ROCK_FREE && !run.wp ? 1.2 : 0; continue; } if (shield) continue; if (f > -200) s -= him * near(x, T.x, T.w, room) * (T.v ? (f < 5200 ? 1 : f < 9500 ? 0.3 : 0.08) : f < 9000 ? 1 : f < 14000 ? 0.6 : 0.25); if (on < ROCK_FREE || T.st) continue; if (T.v) { s -= f < 5200 ? 0.8 * on / (2 * T.w) : 0; continue; }
        s -= 0.6 + 9 * STEEL_PCT / 100 * on / (2 * T.w) * (f < 12000 ? 1.8 : 0.8);
      } else if (T.k === BLOB || T.k === ROGUES || T.k === ROCK) {
        if (mega) { s += f > 0 && f < 16000 && on > 300 && !run.wp ? 0.8 : 0; continue; }   // (the slam + the storm reach the whole road)
        if (f > 22000 || shield || run.sf > 60) continue;
        const hit = hitOn(run, T), hits = fire * hit * Math.max(0, Math.min(f / (T.k === ROCK ? SPEED + ROCK_V : SPEED) / 60, 2)) * on / wide, part = Math.max(0, T.hp - hits), left = (part + (T.k === ROCK && T.n0 ? n * ROCK_PCT / 100 * part / T.n0 : 0)) * (T.k === ROCK && on < ROCK_FREE ? 0 : on / (2 * T.w));
        if (!T.st) s -= Math.min(4, left / Math.max(3, n) * 7) * (f < 12000 ? 1.5 : 0.7);
        // (a rock the drones can't stop rolls on to him; alone, a crowd is a direct hit)
        if (f > -200 && (T.k === ROCK ? T.st || part > n - 1 : n < 2 && part > 0)) s -= him * near(x, T.x, T.w, room) * (f < 9000 ? 1 : 0.4);
        if (T.hp < fire * 1.5 * hit) s += 0.25 * on / wide;
      } else if (T.k === LASER) {
        // (the gap: what stands outside it pays — where it will be when he gets there)
        if (T.st > 1 || f > 26000 || run.sp === SHIELD) continue; let gx = T.x + T.dir * T.v * Math.max(0, f) / SPEED; if (T.v) { if (gx > T.ax) gx = 2 * T.ax - gx; else if (gx < -T.ax) gx = -2 * T.ax - gx; }
        const out = Math.abs(x - gx) + LEAD.half - T.w - LZ.edge; if (f < 14000) s -= him * (out > 0 ? 1 : out > -room / 2 ? 0.3 : 0);
        s -= 9 * (1 - shared(a, b, gx - T.w - LZ.edge, gx + T.w + LZ.edge) / (b - a)) * (f < 12000 ? 1 : 0.3) + (f < 12000 ? Math.abs(x - gx) / 4000 : 0);
      } else if (T.k === UFO) {
        // (a locked ring: out of it, the nearer the blow the more it counts · the swoop: face him while he can still be brought down — every bot comes back — else out of his beam)
        if (T.st === 1 && T.tm && !shield) s -= (5 * shared(a, b, T.ax - UF.blast, T.ax + UF.blast) / (b - a) + him * near(x, T.ax, LEAD.blast - LEAD.half, room)) * (T.tm > 20 ? 1 : 0.8);
        else if (T.st === 2 || T.st === 3) { const left = (T.st === 2 ? UF.on : UF.on - T.tm) / 60, win = T.hp < fire * 0.6 * left; s += (win ? 3 : 0.4) * on / (2 * T.w) - (shield || win ? 0 : 5 * shared(a, b, T.x - UF.beam, T.x + UF.beam) / (b - a)); }
      } else if (T.k === BRUTE) {
        // (marching or stunned: every gun on him · the lane is locked: out of it, the leader first)
        // (HIS DOOR, P3E: only the open side counts — while he holds it over his head, the side it comes from is the next open one)
        if (T.dr && (T.st === 1 || (T.st === 0 && f < 18000))) { const open = doorUp(T) ? T.dr : -T.dr; s += (x > 0 ? 1 : -1) === open ? 2.4 * Math.min(1, Math.abs(x) / 500) * on / (2 * T.w) : 0; }
        else if (T.st === 1 || T.st === 4 || (T.st === 0 && f < 18000)) s += (T.st === 4 ? 3 : 2.4) * on / (2 * T.w) - (T.st === 1 && f < 9000 ? Math.abs(x) / 9000 : 0);
        else if ((T.st === 2 || T.st === 3) && !shield) s -= 4 * shared(a, b, T.ax - T.w, T.ax + T.w) / (2 * T.w) + him * near(x, T.ax, T.w, room);
      }
      else if (T.k === POD) { if (f > (mega ? 1e9 : 0) && f < 17000) s += on > 0 ? (T.v === MEGA ? 1.8 : T.v === SHIELD ? (run.bd ? (run.cr ? 6 : 2) * on / (2 * T.w) : 1.1) : 2) : 0; }   // (THE BOSS's SHIELD: he aims at it, most of all when his armour is cracked)
      else if (T.k === STRAY && f > -500 && f < 9000) s += on > 0 ? Math.min(1.2, 12 * T.v / Math.max(10, n)) : 0;
    }
    // THE STREAM (P4I): faced while it comes (the shots go on through it), out of its way as what is left arrives
    if (!mega) for (const g of run.sg) {
      const y = frontOf(g), f = y === null ? 1e9 : y - run.y; if (f > 19000 || f < -1500 || (blind && blind({ k: ROGUES, id: `s${g.id}` }))) continue; const on = shared(a, b, g.x - g.w, g.x + g.w), hits = fire * Math.max(0, Math.min(f / (SPEED + SM.v) / 60, 2)) * on / wide, part = Math.max(0, g.hp - hits) / g.m;
      if (f > 1500) s += (part > 0 ? 0.35 : 0.7) * on / (2 * g.w); if (!shield && on > SM.graze) s -= Math.max(g.pc / 100, 1 / Math.max(3, n)) * 9 * part * on / (2 * g.w) * (f < 7000 ? 1.5 : 0.8);
    }
    if (s > top) { top = s; best = x; }
  }
  return best;
}
/** the ask's next place: `rate` FP a tick from `from` · `worst` = it always takes the worse gate and looks at nothing else · `rule` = betterSide's */
export function autopilot(run, { rate = 90, away = 2100, worst = false, from = run.x, rule = 1, who = '' } = {}) {
  const to = worst ? -betterSide(run) * Math.min(away, reachAt(run)) : Math.round(wants(run, rule, who)), d = to - from;
  return Math.round(from + (d > rate ? rate : d < -rate ? -rate : d));
}
/** THE HUMAN-LIKE PLAYER (P3B; what the game is tuned with): he misjudges close pairs (`noise`), his hand is `late` ticks behind what he sees, and of every ten dangers he never reacts to `blind`
 *  (10 = he never dodges) → a function: the run → where he steers now */
export const isDanger = T => T.k !== POD && T.k !== STRAY;
/** THE OWNER as a player (P3E: the game is tuned with two: him and the human-like one above) — he lasted 5:17 on P3D, as he really did */
export const BEN = Object.freeze({ noise: 0.5, late: 5, blind: 0, rate: 150 });
export function createHuman({ who = '', noise = 0.7, late = 18, blind = 3, rate = 90 } = {}) {
  const Q = [], rule = { noise, look: 30 + 2 * late }; let seed = null; const miss = T => isDanger(T) && hashString(`${seed}|${who}:${T.id}`) % 10 < blind;
  return run => { seed = run.seed; Q.push(Math.round(wants(run, rule, who, blind ? miss : null))); const to = Q.length > late ? Q.shift() : run.cx, d = to - run.x; return Math.round(run.x + (d > rate ? rate : d < -rate ? -rate : d)); };
}
/** WHEN HE PRESSES RAMPAGE (P4F; the game is tuned with all three): 'once' = the moment it may be · 'crowd' = a green or pink group of 60 or more is in reach · 'boss' = like 'crowd' until 3:00, from then on saved for THE BOSS's open core (behind him 'crowd' again) · P4G: 'never' · 'flood' (P4K; 'horde' until then) = like 'crowd' until 1:15, then saved for THE FLOOD, pressed as it comes into reach (behind each of them 'crowd' again) · P4J: all but the first two press it too behind a wrong pick at NO WAY BACK. The last two `late` ticks behind
 *  what he sees → a function: the run → does he press now? */
export const WAYS = Object.freeze(['never', 'once', 'crowd', 'flood', 'boss']), PRESS_LATE = 30, PRESS_CROWD = 60, SAVE_FROM = 10800, FLOOD_FROM = 4500;
export function createPress(way = 'crowd', late = PRESS_LATE) {
  if (way === 'never') return () => false; let seen = 0;
  return run => {
    const B = run.boss, save = way === 'boss' && run.t >= SAVE_FROM && !(B && B.ph > 2), many = way === 'flood' && run.t >= FLOOD_FROM && !run.boss && run.nf < 3, sees = canPress(run) && (way === 'once' || (packAt(run) !== null && run.nb.n0 > run.count) || (many ? floodAt(run) !== null : (save ? !!B && isOpen(B) : wallAt(run) !== null || run.things.some(T => (T.k === BLOB || T.k === ROGUES) && T.hp >= PRESS_CROWD && isTarget(T) && T.y > run.y && T.y - run.y <= RANGE))));
    if (!sees) { seen = 0; return false; } return way === 'once' || ++seen > late;
  };
}
