// PINBALL — THE ENGINE (docs/pinball.md "THE ENGINE"). PURE, whole numbers, 480 steps a second, no library: the same seed + the same presses = the same game, on every phone and on a server.
//   createGame(seed, { practice, bounce, show }) → press(g, 'l' | 'r', down) · plunge(g, down) → step(g) 480 times a second · replay({ seed, log, bounce }) · stateHash(g)
//   g.ev = what this step tells the view and the ears (emptied by the next step) · g.log = every press, by its step
// The ball is moved in small parts of a step, never more than about a millimetre against a flipper and two against a wall: with a radius of 13.5 it can't get through anything.
import { FINE, UNIT, TURN, rd, root, sin, cos, seedOf, roll } from './num.js';
import { HZ, TABLE, PULL, DRAG, CAP, FLIP, MAT, SOFT, STILL, STRAY, RAMP, RAIL, LOOP, PLUNGE, KICKBACK, STUCK, BALLS, SAVE, PTS, BOUNCES, TIRE, LANEGATE, SHIP, GIVE, TWO, FREED, BUNKER, TWIRL } from './tuning.js';
import { FLOOR, LEFT, RIGHT, RAILS, HELD, BOW, GRID, CELL, COLS, ROWS, PIVOT, MOUTH, SHOTS, CREST, FOOT, LANE, LOST, OUTLANE, TOPLANES, ARCH, RAIL_LINES, WALLS, POCKET, HOLE, SPINNER, BANK, X, Y, MM, onRail, rampHigh } from './table.js';

const V = v => rd(v * 1e6), T = s => rd(s * HZ);   // (m/s → µm a second · seconds → steps)
const BALL = MM(TABLE.ball), G = rd(V(PULL) / HZ), TOP = V(CAP), DRAG1 = rd(DRAG * 1e6), SOFT1 = V(SOFT), STILL1 = V(STILL);
const mat = m => ({ keep: rd(m.keep * 1000), less: rd(m.less * 1000), grip: rd(m.grip * 1000), kick: V(m.kick || 0), from: V(m.from || 0), turn: rd((m.turn || 0) * 1000) });
/** the bounces by name + their materials in whole numbers ('still' = a flipper that doesn't turn) */
export const BOUNCE = Object.freeze(Object.keys(BOUNCES));
const MATS = BOUNCE.map(n => ({ ...Object.fromEntries(Object.entries(MAT).map(([k, m]) => [k, mat({ ...m, ...BOUNCES[n].mat[k] })])), still: mat({ keep: BOUNCES[n].still, less: 0, grip: 0 }) }));
const TIRED = [1000]; while (TIRED[TIRED.length - 1] > TIRE.least * 1000) TIRED.push(Math.max(rd(TIRE.least * 1000), rd(TIRED[TIRED.length - 1] * rd(TIRE.by * 1000) / 1000)));
const HILL = rd(V(9.81 * 5 / 7) * (MM(RAMP.high) / root((FOOT - CREST) ** 2 + MM(RAMP.high) ** 2)) / HZ), HILL_G = rd(G * (FOOT - CREST) / root((FOOT - CREST) ** 2 + MM(RAMP.high) ** 2));
const FALL = rd(V(9.81 * 5 / 7) / HZ);
export const EV = Object.freeze({ FLIP: 1, DROP: 2, WALL: 3, SLING: 4, BUMPER: 5, TARGET: 6, LANE: 7, KICKBACK: 8, DRAIN: 9, RAIL: 10, OFF: 11, SHOT: 12, SKILL: 13, SAVED: 14, OVER: 15, PULL: 16, LAUNCH: 17, BALL: 18, MET: 19, NUDGE: 20, BACK: 21, REST: 22,
  // P2, FREE THE ALIEN:  UP the three targets come up again · CLAMP (which: 0 left, 1 right, 2 front · 1 = cut, 0 = cracked · how many still hold) · OPEN the beam opens (1 = for the super jackpot) · CAUGHT a ball is in the beam (1 = the super jackpot) ·
  // MULTI two balls begin · GIVE the ship lets a ball out · JACKPOT (1 to 3, its points, which shot) · SUPER · FREE he flies off · ARRIVE the next ship comes down · LAND it stands, its clamps close · LOCK the ship drops back, the front clamp closes ·
  // HOLE the bunker has a ball · KICK it throws it out · SPIN the spinner's turn (1 = it pays) · CLACK two balls meet (0, how hard)
  UP: 23, CLAMP: 24, OPEN: 25, CAUGHT: 26, MULTI: 27, GIVE: 28, JACKPOT: 29, SUPER: 30, FREE: 31, ARRIVE: 32, LAND: 33, LOCK: 34, HOLE: 35, KICK: 36, SPIN: 37, CLACK: 38 });
/** what the game wants now (g.mode): the clamps · the beam is open · the ship lifts the ball · three jackpots · the beam again for the super jackpot · he flies off, the next ship comes */
export const CLAMPS = 0, BEAM = 1, LIFT = 2, JACKS = 3, SUPER = 4, ESCAPE = 5;
export const READY = 0, PULLING = 1, PLAY = 2, WAIT = 3, OVER = 4;   // (a ball lies on the plunger · is being pulled · is in play · comes back by itself · the game is over). EACH ball has its own: b.ph; g.phase = what the page asks: the only ball's, PLAY with two
/** why a ball is held (b.hk; its layer is HELD): the beam lifts it · the bunker · he flies off · it is in the ship, about to come out · a shot of the lab's ?show= */
export const IN_BEAM = 1, IN_HOLE = 2, IN_SUPER = 3, IN_SHIP = 4, IN_SHOW = 5;

// ---- THE FLIPPERS in whole numbers
const REST = rd(FLIP.rest * TURN), UP = rd(FLIP.up * TURN), UPA = rd(2 * (UP - REST) / (FLIP.tUp * HZ) ** 2), DOWNA = rd(2 * (UP - REST) / (FLIP.tDown * HZ) ** 2);
const FL = MM(FLIP.len), FB = MM(FLIP.base), FT = MM(FLIP.tip), SB = rd((FB - FT) * UNIT / FL), CB = root(UNIT * UNIT - SB * SB), NEAR = FL + FB + 2 * BALL;
const MOST = V(FLIP.most);   // (no ball leaves a turning flipper faster)
const SPIN = 8181;   // (one TURN part a step at 1 µm from the pivot = 0.008181 µm a second … × 1e-6)
const FM = { keep: rd(FLIP.keep * 1000), less: 0, grip: rd(FLIP.grip * 1000), kick: 0, from: 0, turn: 0 };

const newBall = id => ({ id, x: LANE.x * FINE, y: LANE.y * FINE, vx: 0, vy: 0, lay: FLOOR, side: 0, s: 0, sv: 0, gate: 0, loop: 0, still: 0, nudged: 0, fx: 0, fy: 0, hit: 0, aim: 0, lane: 1, out: 0, lanes: 0, touch: 0, metT: -1, tired: 0, soft: 0, ph: READY, saveTo: -1, saved: 0, hk: 0, ht: 0, hx: 0 });
export const placeOf = b => [b.x / FINE, b.y / FINE];

export function createGame(seed, { practice = false, bounce = BOUNCE[0], show = '' } = {}) {
  const g = { seed: String(seed), practice: !!practice, bounce: Math.max(0, BOUNCE.indexOf(bounce)), t: 0, dice: seedOf(seed), flip: [{ a: REST, w: 0, d: 0, on: 0 }, { a: REST, w: 0, d: 0, on: 0 }], balls: [newBall(1)], phase: READY, pull: -1, ball: 1, score: 0, over: false,
    mode: CLAMPS, ship: 1, clamp: [SHIP.first, SHIP.first, SHIP.first], one: 0, down: 0, rise: 0, pocket: 0, jack: 0, et: 0, keepTo: -1, spinV: 0, spinA: 0, spinPay: 0, rekick: 3, freed: 0, cuts: 0, beams: 0, multis: 0, jackpots: 0, holes: 0, spins: 0, twoT: 0, gone: 0,
    skill: 0, skillOn: 1, in: 0, next: [], kickback: 3, ev: [], log: [], made: [0, 0, 0, 0], tried: 0, litMade: 0, lost: [], untouched: 0, ballT: 0, hits: { bumper: 0, sling: 0, target: 0, lane: 0 }, shots: 0, skills: 0, saves: 0 };
  skillLane(g); if (show) showAt(g, show); return g;
}
const dice = g => { g.dice = roll(g.dice); return g.dice; };
const skillLane = g => { g.skill = dice(g) % 3; g.skillOn = 1; };
const say = (g, w, a = 0, b = 0, c = 0) => { (g.in ? g.ev : g.next).push([w, a, b, c]); };   // (what happens between two steps, the plunger, is told by the next one)

/** a side of the screen goes down (or its last finger lifts) → true when it changed something */
export function press(g, side, down = 1) { const k = side === 'r' || side === 1 ? 1 : 0, f = g.flip[k]; down = down ? 1 : 0; if (g.over || f.on === down) return false; f.on = down; g.log.push([g.t, k ? (down ? 'R' : 'r') : down ? 'L' : 'l']); return true; }
/** the plunger: pulled (1), let go (0), put back without a throw (null: the phone was locked, the system took the finger) */
export function plunge(g, down = 1) {
  if (down) { if (g.phase !== READY || g.over) return false; g.phase = g.balls[0].ph = PULLING; g.pull = g.t; g.log.push([g.t, 'P']); say(g, EV.PULL); return true; }
  if (g.phase !== PULLING) return false; if (down === null) { g.log.push([g.t, 'x']); g.phase = g.balls[0].ph = READY; g.pull = -1; say(g, EV.REST); return true; } g.log.push([g.t, 'p']); throwBall(g, g.balls[0], powerOf(g)); return true;
}
/** how far the plunger is pulled, 0 … 1000 */
export const powerOf = g => (g.phase === PULLING ? Math.min(1000, rd((g.t - g.pull) * 1000 / T(PLUNGE.full))) : 0);
const THROWS = PLUNGE.throws.map(([p, v]) => [rd(p * 1000), V(v)]);
/** the speed of a throw */
export function throwOf(power) { let i = 1; while (i < THROWS.length - 1 && power > THROWS[i][0]) i++; const [a, b] = [THROWS[i - 1], THROWS[i]]; return a[1] + rd((b[1] - a[1]) * (power - a[0]) / (b[0] - a[0])); }
function throwBall(g, b, power) { b.vy = -throwOf(power); b.vx = 0; b.still = 0; b.lane = 1; b.ph = PLAY; g.pull = -1; sync(g); say(g, EV.LAUNCH, power); }
/** back onto the plunger: the only ball waits for a finger, one of two (or a saved one) comes back by itself */
function toPlunger(g, b, alone = g.balls.length < 2) { Object.assign(b, newBall(b.id), { saveTo: b.saveTo, saved: b.saved }); if (alone) b.ph = READY; else { b.ph = WAIT; b.ht = T(SAVE.wait); } g.pull = -1; sync(g); }
const sync = g => { g.phase = g.over ? OVER : g.balls.length === 1 ? g.balls[0].ph : PLAY; };

// ---- ONE FLIPPER: a turning body. `a` its angle, `w` its speed (TURN parts a step), `d` what it turns in this step
function turnFlip(f) {
  if (f.on) { if (f.w < 0) f.w = 0; if (f.a >= UP) { f.w = 0; f.d = 0; return; } f.d = f.w + (UPA >> 1); f.w += UPA; } else { if (f.w > 0) f.w = 0; if (f.a <= REST) { f.w = 0; f.d = 0; return; } f.d = f.w - (DOWNA >> 1); f.w -= DOWNA; }
}

// ---- A HIT: the ball against a thing with the normal (nx, ny) (away from the thing) whose own surface moves with (sx, sy) → how hard it was (µm a second)
const C = { v: 0 };
function bounce(g, b, nx, ny, m, sx, sy, power = 1000) {
  const rx = b.vx - sx, ry = b.vy - sy, vn = rd((rx * nx + ry * ny) / UNIT); C.v = 0; if (vn >= 0) return 0;
  const into = -vn; let out = 0; if (into > SOFT1) out = rd(into * Math.max(100, m.keep - rd(m.less * into / 1e6)) / 1000);
  let tx = -ny, ty = nx, vt = rd((rx * tx + ry * ty) / UNIT);
  if (m.kick && into > m.from) { const kick = rd(m.kick * power / 1000); if (out < kick) out = kick; const s = dice(g) % 2001 - 1000; vt += rd(kick * s / 1000 * STRAY); C.v = -1; }
  else if (m.turn && into > SOFT1) { const sp = root(rx * rx + ry * ry); if (Math.abs(vt) * 4 > sp) { vt = (vt < 0 ? -1 : 1) * rd(sp * m.turn / 1000); out = 0; } }   // (a smooth flared post: a ball that comes in beside its middle is led on, with most of its speed)
  else if (into > SOFT1 && m.grip) { const g1 = rd((into + out) * m.grip / 1000); vt = Math.abs(vt) <= g1 ? 0 : vt - (vt < 0 ? -g1 : g1); }
  b.vx = sx + rd((nx * out + tx * vt) / UNIT); b.vy = sy + rd((ny * out + ty * vt) / UNIT); return into;
}

const GATE0 = rd(LANEGATE.from * 1000), GATE1 = rd((LANEGATE.to - LANEGATE.from) * 1000) + 1;
// ---- the nearest place of a wall / a flipper to the ball: how deep it is in (µm, ≤ 0 = not), the normal
const N = { x: 0, y: 0, deep: 0, sx: 0, sy: 0 };
function wallAt(w, x, y, b) {
  let px, py, near;
  if (w.t === BOW) {
    px = x - w.cx; py = y - w.cy; if (w.d0[0] * py - w.d0[1] * px > 0 || px * w.d1[1] - py * w.d1[0] > 0) return -1;
    const d = root(px * px + py * py), deep = BALL - Math.abs(d - w.R);
    if (w.gate) { if (deep <= 0) { b.gate &= ~w.gate; return -1; } if (b.gate & w.gate) return -1; if (d >= w.R) { b.gate |= w.gate; return -1; } }   // (one way: from outside it lets the ball through, and until it is clear of it)
    if (deep <= 0 || !d) return -1; const s = d < w.R ? -1 : 1; N.x = s * rd(px * UNIT / d); N.y = s * rd(py * UNIT / d); N.deep = deep; return deep;
  }
  px = x - w.ax; py = y - w.ay; if (w.l2) { const k = px * w.dx + py * w.dy; if (k >= w.l2) { px = x - w.bx; py = y - w.by; } else if (k > 0) { px -= rd(w.dx * k / w.l2); py -= rd(w.dy * k / w.l2); } }
  near = BALL + w.r; const d2 = px * px + py * py;
  if (w.gate) { if (d2 >= near * near) { b.gate &= ~w.gate; return -1; } if (b.gate & w.gate) return -1; if (y <= w.ay) { b.gate |= w.gate; return -1; } }   // (the top lanes' gates: from above it lets the ball through, until it is clear of it)
  if (d2 >= near * near || d2 === 0) return -1; const d = root(d2); N.x = rd(px * UNIT / d); N.y = rd(py * UNIT / d); N.deep = near - d; return N.deep;
}
function flipAt(k, a, w, x, y) {
  const P = PIVOT[k], px = x - P[0], py = y - P[1]; if (px * px + py * py > NEAR * NEAR) return -1;
  const c = cos(a), s = sin(a), m = k ? -1 : 1, u = rd((m * px * c - py * s) / UNIT), v = rd((m * px * s + py * c) / UNIT), av = Math.abs(v);   // (u along it, v across it, + = below)
  const t = rd((u * CB - av * SB) / UNIT); let nu, nv, d;
  if (t <= 0) { d = root(u * u + v * v); if (!d) return -1; nu = rd(u * UNIT / d); nv = rd(v * UNIT / d); d -= FB; }
  else if (t >= rd(FL * CB / UNIT)) { const z = u - FL; d = root(z * z + v * v); if (!d) return -1; nu = rd(z * UNIT / d); nv = rd(v * UNIT / d); d -= FT; }
  else { nu = SB; nv = v < 0 ? -CB : CB; d = rd((u * SB + av * CB) / UNIT) - FB; }
  if (d >= BALL) return -1;
  N.x = m * rd((nu * c + nv * s) / UNIT); N.y = rd((nv * c - nu * s) / UNIT); N.deep = BALL - d;
  if (w) { const rx = px - rd(N.x * BALL / UNIT), ry = py - rd(N.y * BALL / UNIT), z = w * SPIN; N.sx = m * rd(ry * z / 1e6); N.sy = -m * rd(rx * z / 1e6); } else N.sx = N.sy = 0;
  return N.deep;
}

/** everything a ball touches now (part i of `parts`; `close` = the flippers in reach): pushed out of the nearest thing, five times at most → true when something pushed it */
const K = { two: 0, ox: 0, oy: 0, soft: 0, moved: 0 };
function contacts(g, b, close, i, parts) {
  const F = g.flip, M = MATS[g.bounce]; let hit = false;
  for (let n = 0; n < 5; n++) {
    const x = rd(b.x / FINE), y = rd(b.y / FINE), c = Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL))), r = Math.max(0, Math.min(ROWS - 1, Math.floor(y / CELL))), list = GRID[b.lay][r * COLS + c];
    let best = 0, w = null, fk = -1, nx = 0, ny = 0, sx = 0, sy = 0;
    for (let j = 0; j < list.length; j++) { const q = list[j]; if (q.target >= 0 ? (g.down >> q.target) & 1 : q.lid && g.pocket) continue; const e = wallAt(q, x, y, b); if (e > best) { best = e; w = q; nx = N.x; ny = N.y; } }
    if (close) for (let k = 0; k < 2; k++) if (close & (1 << k)) {
      const f = F[k]; let a = f.a + rd(f.d * i / parts), v = f.d ? (f.on ? f.w - (UPA >> 1) : f.w + (DOWNA >> 1)) : 0; if (a >= UP) { a = UP; if (f.on) v = 0; } if (a <= REST) { a = REST; if (!f.on) v = 0; }
      const e = flipAt(k, a, v, x, y); if (e > best) { best = e; w = null; fk = k; nx = N.x; ny = N.y; sx = N.sx; sy = N.sy; }
    }
    if (!best) return hit; hit = true;
    b.x += rd(nx * best * FINE / UNIT); b.y += rd(ny * best * FINE / UNIT); if (K.ox || K.oy) { if (nx * K.ox <= 0 && rd((nx * K.ox + ny * K.oy) / UNIT) < 60000) K.two = 1; } else { K.ox = nx; K.oy = ny; }
    if (fk >= 0) { const v = bounce(g, b, nx, ny, sx || sy ? FM : M.still, sx, sy); if (sx || sy) { K.moved = 1; const s2 = b.vx * b.vx + b.vy * b.vy; if (s2 > MOST * MOST) { const s = root(s2); b.vx = rd(b.vx * MOST / s); b.vy = rd(b.vy * MOST / s); } } b.touch = 1; b.metT = g.t; b.aim = 1; if (v > 120000) say(g, EV.MET, fk, v); else K.soft |= 1 << fk; continue; }
    if (w.gate === 2) { const v = -b.vy; if (v > 0) { const r = dice(g); b.vy = rd(v * (GATE0 + r % GATE1) / 1000); b.vx += rd(v * (rd(r / 101) % 2001 - 1000) / 1000 * LANEGATE.stray); if (v > 150000) say(g, EV.WALL, w.i, v, 0); } continue; }
    const v = bounce(g, b, nx, ny, M[w.mat], 0, 0, w.bumper >= 0 ? TIRED[b.tired] : 1000); if (!v) continue;
    if (w.bumper >= 0) { if (C.v < 0) { b.hit = 1; if (b.tired < TIRED.length - 1) b.tired++; score(g, PTS.bumper); g.hits.bumper++; say(g, EV.BUMPER, w.bumper, v); } } else if (w.sling >= 0) { if (C.v < 0) { b.hit = 2; score(g, PTS.sling); g.hits.sling++; say(g, EV.SLING, w.sling, v); } else if (v > 150000) say(g, EV.WALL, w.i, v, 1); }
    else if (w.target >= 0) { if (v > 250000) { b.hit = 3; target(g, b, w.target, v); } } else if (v > 150000) say(g, EV.WALL, w.i, v, w.mat === 'rubber' ? 1 : 0);
  }
  return hit;
}
const reachOf = (g, b) => { let close = 0; const x = b.x / FINE, y = b.y / FINE; if (b.lay === FLOOR && y > 820000) for (let k = 0; k < 2; k++) { const px = x - PIVOT[k][0], py = y - PIVOT[k][1]; if (px * px + py * py < (NEAR + 12000) * (NEAR + 12000)) close |= 1 << k; } return close; };
/** the ball through one step, on the floor or on a ramp */
function roam(g, b) {
  const F = g.flip, x0 = b.x / FINE, y0 = b.y / FINE; if (b.lay === FLOOR) b.vy += G; else b.vy += HILL + HILL_G;
  b.vx -= rd(b.vx * DRAG1 / 1e6); b.vy -= rd(b.vy * DRAG1 / 1e6);
  let sp = Math.max(Math.abs(b.vx), Math.abs(b.vy)), parts = sp > 2880000 ? 8 : sp > 1440000 ? 4 : sp > 720000 ? 2 : 1, close = 0;
  if (b.lay === FLOOR && y0 > 820000) for (const k of [0, 1]) { const px = x0 - PIVOT[k][0], py = y0 - PIVOT[k][1]; if (px * px + py * py < (NEAR + 12000) * (NEAR + 12000)) { close |= 1 << k; parts = F[k].d ? 16 : Math.max(parts, 4); } }
  const part = 32 / parts; K.two = K.ox = K.oy = K.soft = K.moved = 0;
  for (let i = 1; i <= parts; i++) {
    b.x += b.vx * part; b.y += b.vy * part;
    if (b.lay === FLOOR) { if (b.vy < 0) { const y = b.y / FINE; if (y <= FOOT && y > FOOT - 20000) { const x = b.x / FINE; if (x >= X(MOUTH.lr[0]) && x <= X(MOUTH.lr[1])) { b.lay = LEFT; } else if (x >= X(MOUTH.rr[0]) && x <= X(MOUTH.rr[1])) { b.lay = RIGHT; } } } }
    else if (b.y / FINE > FOOT) b.lay = FLOOR; else if (b.y / FINE <= CREST) { ontoRail(g, b); return; }
    contacts(g, b, close, i, parts);
  }
  sp = b.vx * b.vx + b.vy * b.vy; if (sp > TOP * TOP) { const s = root(sp); b.vx = rd(b.vx * TOP / s); b.vy = rd(b.vy * TOP / s); }
  if (K.two && !K.moved && sp < STILL1 * STILL1 * 4) { b.vx = 0; b.vy = 0; b.x = rd(x0 * FINE); b.y = rd(y0 * FINE); }   // (between two things, one holding it on the left, one on the right, and next to no speed: it lies still, in the very same place. Two that both push it the same way are only a corner it rolls out of)
  b.soft = K.soft;
}

// ---- THE RAMPS + THE RAILS
const PT = [0, 0, 0, 0], DIAM = 2 * BALL, BEHIND = (DIAM + 2000) * 480;   // (two on one rail: a ball + 2 mm of wire, for where it bends they are nearer than the wire is long)
/** how high a ball's bottom is (µm) */
export const highOf = b => (b.lay === RAILS ? (onRail(b.side, rd(b.s / 480), PT), PT[2]) : b.lay === LEFT || b.lay === RIGHT ? rampHigh(b.y / FINE) : 0);
function ontoRail(g, b) { const side = b.lay === RIGHT ? 1 : 0; b.side = side; b.lay = RAILS; b.s = 0; b.sv = Math.min(TOP, root(b.vx * b.vx + b.vy * b.vy)); b.vx = b.vy = 0; say(g, EV.RAIL, side, b.sv); made(g, b, side ? 3 : 0); }
/** a ball on a rail comes down on one that leans on it from above, between it and a slingshot: it squeezes that one up and out (or both would wait for the other for good) */
function lean(b, o) { if (o.y < b.y) o.vy -= 3 * G; return true; }
/** would a ball at (x, y), z high, touch the other one? */
function blocked(g, b, x, y, z, now = Infinity) { for (const o of g.balls) { if (o === b || o.ph !== PLAY || o.lay === HELD || (o.lay === RAILS && o.side === b.side)) continue; const dx = o.x / FINE - x, dy = o.y / FINE - y; if (dx * dx + dy * dy > DIAM * DIAM) continue; const dz = highOf(o) - z; const d = dx * dx + dy * dy + dz * dz; if (d < DIAM * DIAM && (now === Infinity || d < (o.x / FINE - b.x / FINE) ** 2 + (o.y / FINE - b.y / FINE) ** 2 + (highOf(o) - now) ** 2)) return o.lay === RAILS || lean(b, o); } return false; }
function ride(g, b) {
  const R = RAIL_LINES[b.side]; onRail(b.side, rd(b.s / 480), PT); const p = R[PT[3]], q = R[PT[3] + 1], n = q[3] - p[3]; b.sv += rd((G * (q[1] - p[1]) - FALL * (q[2] - p[2])) / n);
  const most = V(RAIL.most), least = V(RAIL.least); if (b.sv > most) b.sv -= rd((b.sv - most) / RAIL.ease); if (b.sv < least) b.sv = least; let s = b.s + b.sv;   // (b.s in 1/480 µm)
  for (const o of g.balls) if (o !== b && o.ph === PLAY && o.lay === RAILS && o.side === b.side && (o.s > b.s || (o.s === b.s && o.id < b.id)) && s > o.s - BEHIND) { s = Math.max(b.s, o.s - BEHIND); b.sv = Math.max(least, Math.min(b.sv, o.sv)); }   // (two on one rail stay a ball apart)
  const end = R[R.length - 1];
  if (s / 480 >= end[3]) {
    if (g.balls.length > 1 && blocked(g, b, end[0], end[1], 0)) { b.sv = least; return; }   // (somebody lies where it would come off: it waits on the rail)
    const o = R[R.length - 2], l = root((end[0] - o[0]) ** 2 + (end[1] - o[1]) ** 2), v = Math.min(b.sv, most); b.lay = FLOOR; b.x = end[0] * FINE; b.y = end[1] * FINE; b.vx = rd(v * (end[0] - o[0]) / l); b.vy = rd(v * (end[1] - o[1]) / l); b.s = 0; b.sv = 0; say(g, EV.OFF, b.side, v); return;
  }
  if (g.balls.length > 1) { const now = highOf(b); onRail(b.side, rd(s / 480), PT); if (blocked(g, b, PT[0], PT[1], PT[2], now)) { b.sv = least; return; } } onRail(b.side, rd(s / 480), PT); b.s = s; b.x = PT[0] * FINE; b.y = PT[1] * FINE;
}

// ---- TWO BALLS MEET: equal weight, looked at along the whole way both went in this step (A, B = where each started it). One on a rail only moves along it, so the free one gives way.
// Then both are pushed apart and out of the walls in turn, until neither is inside anything
const START = [[0, 0], [0, 0]];
function meet(g, a, b) {
  if (a.ph !== PLAY || b.ph !== PLAY || a.lay === HELD || b.lay === HELD || (a.lay === RAILS && b.lay === RAILS)) return;
  const qx = (a.x - b.x) / FINE, qy = (a.y - b.y) / FINE; if (qx * qx + qy * qy > 4e9) return;   // (more than 63 mm apart)
  const dz = Math.abs(highOf(a) - highOf(b)); if (dz >= DIAM) return; const far2 = DIAM * DIAM - dz * dz, far = root(far2), railA = a.lay === RAILS, railB = b.lay === RAILS;
  const ax = START[0][0] / FINE, ay = START[0][1] / FINE, bx = START[1][0] / FINE, by = START[1][1] / FINE, rx = ax - bx, ry = ay - by, mx = qx - rx, my = qy - ry, at = t => (rx + mx * t) ** 2 + (ry + my * t) ** 2;
  const m2 = mx * mx + my * my; let hi = m2 ? Math.max(0, Math.min(4096, rd(-4096 * (rx * mx + ry * my) / m2))) / 4096 : 0; if (at(1) < at(hi)) hi = 1; if (at(hi) >= far2) return;
  let lo = 0; if (at(0) < far2) hi = 0; else for (let i = 0; i < 12; i++) { const t = (lo + hi) / 2; if (at(t) < far2) hi = t; else lo = t; }
  const px = rx + mx * hi, py = ry + my * hi, d = root(rd(px * px + py * py)) || 1, nx = d > 1 ? rd(px * UNIT / d) : UNIT, ny = d > 1 ? rd(py * UNIT / d) : 0;
  // the hit: along the line between them
  const way = b => { const R = RAIL_LINES[b.side]; onRail(b.side, rd(b.s / 480), PT); const p = R[PT[3]], q = R[PT[3] + 1], l = q[3] - p[3]; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, wa = railA ? way(a) : null, wb = railB ? way(b) : null;
  const avx = wa ? a.sv * wa[0] : a.vx, avy = wa ? a.sv * wa[1] : a.vy, bvx = wb ? b.sv * wb[0] : b.vx, bvy = wb ? b.sv * wb[1] : b.vy, vn = rd(((avx - bvx) * nx + (avy - bvy) * ny) / UNIT);
  if (vn < 0) {
    const into = -vn, push = rd(into * (into > SOFT1 ? 1000 + rd(TWO.keep * 1000) : 1000) / 2000), ix = rd(push * nx / UNIT), iy = rd(push * ny / UNIT);
    if (wa) a.sv = Math.max(V(RAIL.least), rd(a.sv + ix * wa[0] + iy * wa[1])); else { a.vx += ix; a.vy += iy; } if (wb) b.sv = Math.max(V(RAIL.least), rd(b.sv - ix * wb[0] - iy * wb[1])); else { b.vx -= ix; b.vy -= iy; } if (into > 150000) say(g, EV.CLACK, 0, into);
  }
  // the rest of the step with the new speeds, from the place where they met
  const rest = 32 * (1 - hi); if (hi > 0) { if (!railA) { a.x = rd(START[0][0] + (a.x - START[0][0]) * hi + a.vx * rest); a.y = rd(START[0][1] + (a.y - START[0][1]) * hi + a.vy * rest); } if (!railB) { b.x = rd(START[1][0] + (b.x - START[1][0]) * hi + b.vx * rest); b.y = rd(START[1][1] + (b.y - START[1][1]) * hi + b.vy * rest); } }
  const soft = (a.soft || 0) | (b.soft || 0); a.soft = b.soft = soft;   // (a ball that lies on one that lies on a flipper lies there too)
  let ha = railA, hb = railB;
  for (let n = 0; n < 60; n++) {
    const x = (a.x - b.x) / FINE, y = (a.y - b.y) / FINE, e = root(rd(x * x + y * y)) || 1, in1 = far - e; if (in1 > 0) { const ux = e > 1 ? x / e : 1, uy = e > 1 ? y / e : 0, pa = ha === hb && !railA && !railB ? 0.5 : ha ? 0 : 1, k = (in1 + 2) * FINE; if (!railA) { a.x = rd(a.x + ux * k * pa); a.y = rd(a.y + uy * k * pa); } if (!railB) { b.x = rd(b.x - ux * k * (1 - pa)); b.y = rd(b.y - uy * k * (1 - pa)); } }
    K.two = K.ox = K.oy = K.soft = K.moved = 0; ha = railA || contacts(g, a, reachOf(g, a), 1, 1); hb = railB || contacts(g, b, reachOf(g, b), 1, 1); if (K.soft) a.soft = b.soft = soft | K.soft; if (!(ha && !railA) && !(hb && !railB)) break;
  }
  // (the free one is wedged between the one on the rail and a wall: then the one on the rail goes back up it, a little at a time, until they only touch)
  if (railA !== railB) { const r = railA ? a : b, f = railA ? b : a; for (let n = 0, was = -1; n < 20; n++) { const dz = highOf(r) - highOf(f), now = root(rd(((r.x - f.x) / FINE) ** 2 + ((r.y - f.y) / FINE) ** 2 + dz * dz)); if (now >= DIAM - 20 || now <= was || r.s < 100000) break; was = now; r.s -= 96000; r.sv = V(RAIL.least); onRail(r.side, rd(r.s / 480), PT); r.x = PT[0] * FINE; r.y = PT[1] * FINE; } }
}

// ---- THE GAME
const score = (g, n) => { g.score += n; };
/** PURE: what is needed now, a bit each: 1 left ramp, 2 right loop, 4 left loop, 8 right ramp, 16 the targets, 32 the beam: every one of them has a white arrow */
export const needs = g => (g.mode === CLAMPS ? (g.clamp[0] ? 1 : 0) | (g.clamp[1] ? 8 : 0) | (g.clamp[2] ? 16 : 0) : g.mode === BEAM || g.mode === SUPER ? 32 : g.mode === JACKS ? 15 : 0);
/** how many clamps still hold */
export const holding = g => (g.clamp[0] ? 1 : 0) + (g.clamp[1] ? 1 : 0) + (g.clamp[2] ? 1 : 0);
/** how long a lost ball still comes back (steps), 0 = it doesn't */
export const saveLeft = g => { let t = g.keepTo - g.t; for (const b of g.balls) if (!b.saved && b.saveTo >= 0) t = Math.max(t, b.saveTo - g.t); return Math.max(0, t); };
/** the laser: clamp k is hit (0 left, 1 right, 2 front). The last one cut opens the beam */
function cut(g, k) { g.clamp[k]--; g.cuts++; score(g, PTS.lit); const left = holding(g); say(g, EV.CLAMP, k, g.clamp[k] ? 0 : 1, left); if (k === 2) { g.rise = 1; g.one = 0; } if (!left) { g.mode = BEAM; g.beams++; say(g, EV.OPEN, 0); } }
/** a target is hit: one that is needed goes down and stays down until the front clamp is hit; after the ship dropped back any ONE of them cuts it */
function target(g, b, k, v) {
  score(g, PTS.target); g.hits.target++; const need = g.mode === CLAMPS && g.clamp[2] > 0 && !g.rise; say(g, EV.TARGET, k, v, need ? 1 : 0); if (!need) return; if (b.aim === 1) { g.tried++; b.aim = 2; } g.litMade++;
  g.down |= 1 << k; if (g.one || g.down === 7) cut(g, 2);
}
/** a made shot: k = left ramp, right loop, left loop, right ramp */
function made(g, b, k) {
  g.made[k]++; g.shots++; const lit = (needs(g) >> k) & 1; if (lit) { g.litMade++; if (b.aim === 1) g.tried++; } b.aim = 0; b.loop = 0; say(g, EV.SHOT, k, lit);
  if (!lit) { score(g, PTS.shot); return; } if (g.mode === CLAMPS) { cut(g, k ? 1 : 0); return; }
  const n = PTS.jackpot[g.jack++]; g.jackpots++; score(g, n); say(g, EV.JACKPOT, g.jack, n, k); if (g.jack === 3) { g.mode = SUPER; say(g, EV.OPEN, 1); }
}
const CENTER = [19, 86, 7, 74, 38, 61].map(X), LINE = Y(50), FRESH = Y(TIRE.fresh), UPLINE = Y(34), SIDE_L = X(12.2), SIDE_R = X(82.8), INLANE = ARCH.y;
const hold = (b, kind, s) => { b.lay = HELD; b.hk = kind; b.ht = T(s); b.vx = b.vy = 0; b.still = 0; b.aim = 0; b.loop = 0; b.soft = 0; };
/** what the ball has just passed: the lanes, the loops, the lost ball … */
function watch(g, b, y0) {
  const x = b.x / FINE, y = b.y / FINE;
  if (b.lay !== FLOOR) { b.still = 0; return; }
  if (b.lane) { // (still on its way from the plunger)
    if (x < X(90)) { b.lane = 0; if (b.saveTo < 0) b.saveTo = g.t + T(SAVE.time + SAVE.grace); }
    else if (b.vy > -STILL1 && y >= LANE.y) { toPlunger(g, b); say(g, EV.BACK, 0); return; }
  } else if (x > LANE.x0) b.lane = 1;
  // the beam's pocket + the bunker take a ball at any speed
  if (y < POCKET.y && x > POCKET.x0 && x < POCKET.x1 && y > CREST && (g.mode === BEAM || g.mode === SUPER) && g.pocket) { caught(g, b); return; }
  if (y < HOLE.y && x > HOLE.x0 && x < HOLE.x1 && y > CREST && !g.balls.some(o => o.hk === IN_HOLE)) { hold(b, IN_HOLE, BUNKER.hold); g.holes++; score(g, PTS.hole); for (const k of [1, 2]) if (g.rekick & k && !(g.kickback & k)) { g.kickback |= k; g.rekick &= ~k; break; } say(g, EV.HOLE); return; }
  // the loops: up its lane, over the top, down the other one. Falling into the top lanes ends it
  if (y < UPLINE && y0 >= UPLINE && b.vy < 0) { if (x < SIDE_L) b.loop = 1; else if (x > SIDE_R && x < LANE.x0) b.loop = 2; }
  if (b.loop) { if (b.loop === 1 && x > SIDE_R && y > INLANE) made(g, b, 2); else if (b.loop === 2 && x < SIDE_L && y > INLANE) made(g, b, 1); else if (y > UPLINE) b.loop = 0; }
  if ((x < SIDE_L || (x > SIDE_R && x < LANE.x0)) && y > INLANE && y < Y(46) && b.vy > V(LOOP.out)) b.vy -= rd((b.vy - V(LOOP.out)) / LOOP.ease);
  // the spinner across the right loop: it pays only on the way up
  if (x > SPINNER.x0 && x < SPINNER.x1 && (y < SPINNER.y) !== (y0 < SPINNER.y)) { g.spinPay = y < SPINNER.y ? 1 : 0; g.spinV = rd(Math.abs(b.vy) * TWIRL.turns / HZ); b.vy = rd(b.vy * rd(TWIRL.keep * 1000) / 1000); }
  // the top lanes
  if (y >= TOPLANES.y && y0 < TOPLANES.y && x > TOPLANES.x[0] && x < TOPLANES.x[3]) {
    const k = x < TOPLANES.x[1] ? 0 : x < TOPLANES.x[2] ? 1 : 2; b.loop = 0;
    if (!(b.lanes & (1 << k))) { b.lanes |= 1 << k; g.hits.lane++; if (g.skillOn && k === g.skill) { score(g, PTS.skill); g.skills++; say(g, EV.SKILL, k); } else { score(g, PTS.lane); say(g, EV.LANE, k); } } g.skillOn = 0;
  }
  if (y > FRESH) { b.lanes = 0; b.tired = 0; }   // (each top lane counts once a visit)
  if (g.skillOn && !b.lane && y > Y(20)) g.skillOn = 0;
  // a flipper's shot at a needed one: it passes the line in front of the mouths within its reach
  if (b.aim === 1 && y < LINE && y0 >= LINE && b.vy < 0) { const n = needs(g); b.aim = 3; for (let k = 0; k < 6; k++) if ((n >> k) & 1 && Math.abs(x - CENTER[k]) < X(8.5)) { g.tried++; b.aim = 2; break; } }
  if (y > Y(60) && b.aim > 1) b.aim = 0;
  // the kickbacks, one a side (a bit each: 1 left, 2 right), once a game; the bunker makes them ready again, the left one first, each once a ball
  if (y > OUTLANE.y && y0 <= OUTLANE.y && b.vy > 0 && (x < OUTLANE.l || (x > OUTLANE.r && x < LANE.x0))) { const k = x < OUTLANE.l ? 0 : 1; if (g.kickback & (1 << k)) { if (!g.practice) g.kickback &= ~(1 << k); b.vy = -V(KICKBACK); b.vx = 0; say(g, EV.KICKBACK, k); } }
  if (y > Y(83)) { if (y0 <= Y(83)) b.out = x < OUTLANE.l ? 1 : x > OUTLANE.r && x < LANE.x0 ? 2 : 0; } else if (y < Y(80)) b.out = 0;   // (which way it goes down is told where it passes y83: one lost in the middle may still roll under a flipper to the side)
  // a ball that lies still where nobody can hit it
  const dx = x - b.fx, dy = y - b.fy, room = MM(STUCK.room); if (dx * dx + dy * dy > room * room || b.soft) { b.fx = rd(x); b.fy = rd(y); b.still = 0; if (b.soft || dx * dx + dy * dy > 25 * room * room) b.nudged = 0; }
  else if (++b.still >= T(STUCK.push)) { b.still = 0; if (b.nudged) { toPlunger(g, b); say(g, EV.BACK, 1); return; } b.nudged = 1; const s = dice(g) % 2 ? 1 : -1; b.vx += s * V(STUCK.speed); b.vy -= V(STUCK.speed) >> 1; say(g, EV.NUDGE); }
  if (y > LOST) drain(g, b);
}
/** a ball is in the beam: two balls begin, or he is free */
function caught(g, b) {
  if (b.aim === 1) g.tried++; g.litMade++;
  if (g.mode === BEAM) { score(g, PTS.lit); hold(b, IN_BEAM, GIVE.lift); g.mode = LIFT; say(g, EV.CAUGHT, 0); return; }
  score(g, PTS.super); hold(b, IN_SUPER, FREED.fly + FREED.land); g.mode = ESCAPE; g.et = 0; g.freed++; g.jack = 0; say(g, EV.CAUGHT, 1); say(g, EV.SUPER);
}
/** nobody within the room a ball needs where it comes out? */
const clear = (g, b, at) => !g.balls.some(o => { if (o === b || o.ph !== PLAY || o.lay === HELD) return false; const dx = o.x / FINE - at[0], dy = o.y / FINE - at[1]; return dx * dx + dy * dy < MM(GIVE.room) ** 2; });
function letOut(b, at, vx, vy) { b.lay = FLOOR; b.hk = 0; b.ht = 0; b.hx = 0; b.x = at[0] * FINE; b.y = at[1] * FINE; b.vx = vx; b.vy = vy; b.fx = at[0]; b.fy = at[1]; b.still = b.nudged = b.lanes = b.tired = b.out = b.gate = 0; }
/** a ball that is held: its time runs, then it comes out as soon as there is room */
function held(g, b, i) {
  if (b.hk === IN_SHIP) for (let j = 0; j < i; j++) if (g.balls[j].hk === IN_SHIP) return;   // (one after the other)
  if (b.ht > 0) b.ht--; if (b.ht > 0) return;
  if (b.hk === IN_HOLE) { if (clear(g, b, HOLE.out)) { letOut(b, HOLE.out, V(BUNKER.right), V(BUNKER.down)); say(g, EV.KICK); } return; }
  if (b.hk === IN_SHOW) { b.lay = FLOOR; b.hk = 0; b.vy = b.hx; b.hx = 0; return; }
  if (b.hk === IN_BEAM) {   // (never more than two balls: with another one still in play the ship gives back only this one)
    g.mode = JACKS; g.jack = 0; g.multis++; g.keepTo = g.t + T(TWO.save + SAVE.grace); g.skillOn = 0; say(g, EV.MULTI); b.hk = IN_SHIP; b.hx = -V(GIVE.left);
    if (g.balls.length < 2) { const o = newBall(b.id === 1 ? 2 : 1); g.balls.push(Object.assign(o, { ph: PLAY, lane: 0, saveTo: 0, saved: 1, x: POCKET.out[0] * FINE, y: POCKET.out[1] * FINE })); hold(o, IN_SHIP, GIVE.gap); sync(g); }
  }
  if (b.hk === IN_SUPER) { b.hk = IN_SHIP; b.hx = 0; }
  if (b.hk === IN_SHIP && clear(g, b, POCKET.out)) { letOut(b, POCKET.out, b.hx, V(GIVE.down)); say(g, EV.GIVE); }
}
/** the ship, the lid, the targets, the spinner: once a step */
function world(g) {
  if (g.balls.length > 1) g.twoT++;
  if (g.mode === ESCAPE) { g.et++; if (g.et === T(FREED.door)) say(g, EV.FREE); else if (g.et === T(FREED.fly)) { g.ship++; say(g, EV.ARRIVE); } else if (g.et >= T(FREED.fly + FREED.land)) { g.mode = CLAMPS; g.clamp = [SHIP.later, SHIP.later, SHIP.later]; g.one = 0; if (g.down) g.rise = 1; say(g, EV.LAND); } }
  const near = MM(SHIP.near) + BALL, off = (x0, x1, y) => !g.balls.some(b => { if (b.ph !== PLAY || b.lay === HELD) return false; const x = b.x / FINE, dx = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, dy = b.y / FINE - y; return dx * dx + dy * dy < near * near; });
  if (g.rise && off(BANK.x0, BANK.x1, BANK.y)) { g.rise = 0; if (g.down) { g.down = 0; say(g, EV.UP); } }
  const open = g.mode === BEAM || g.mode === SUPER; if (open) g.pocket = 1; else if (g.pocket && off(POCKET.x0, POCKET.x1, POCKET.lid) && !g.balls.some(b => b.ph === PLAY && b.lay === FLOOR && b.y / FINE < POCKET.lid && b.y / FINE > CREST && b.x / FINE > POCKET.x0 && b.x / FINE < POCKET.x1)) g.pocket = 0;
  if (g.spinV) { g.spinA += g.spinV; if (g.spinA >= 1000000) { g.spinA -= 1000000; say(g, EV.SPIN, g.spinPay); if (g.spinPay) { g.spins++; score(g, PTS.spin); } } g.spinV -= rd(g.spinV / (TWIRL.down * HZ)); if (g.spinV < TWIRL.still * 1e6 / HZ) { g.spinV = 0; g.spinPay = 0; } }
}
function drain(g, b) {
  const two = g.balls.length > 1, keep = g.t <= g.keepTo;
  if (keep || (b.saveTo >= 0 && g.t <= b.saveTo && !b.saved)) { if (!keep) b.saved = 1; g.saves++; say(g, EV.SAVED); toPlunger(g, b, false); return; }
  if (two) { g.gone++; say(g, EV.DRAIN, b.out, 1); g.balls.splice(g.balls.indexOf(b), 1); if (g.mode === JACKS || g.mode === SUPER) { g.mode = CLAMPS; g.clamp = [0, 0, 1]; g.one = 1; g.jack = 0; if (g.down) g.rise = 1; say(g, EV.LOCK); } g.keepTo = -1; sync(g); return; }   // (the ship drops back: one target cuts it loose again)
  const how = b.out === 1 ? 'left' : b.out === 2 ? 'right' : 'middle'; g.lost.push([how, g.t - g.ballT, b.touch ? 1 : 0]); if (!b.touch) g.untouched++; say(g, EV.DRAIN, b.out); g.keepTo = -1; g.rekick = 3;
  if (!g.practice && g.ball >= BALLS) { g.over = true; g.balls.length = 0; g.flip[0].on = g.flip[1].on = 0; sync(g); say(g, EV.OVER); return; }
  g.ball++; g.ballT = g.t; if (g.practice) g.lost.length = Math.min(g.lost.length, 200); b.saveTo = -1; b.saved = 0; toPlunger(g, b); skillLane(g); say(g, EV.BALL, g.ball);
}
/** ?show= (the lab): a practice game that begins right at a moment of the story */
export const SHOWS = Object.freeze(['clamps', 'beam', 'two', 'jackpot', 'super', 'escape']);
function showAt(g, name) {
  const b = g.balls[0], shoot = (x, v) => { b.ph = PLAY; b.lane = 0; b.saveTo = 0; b.saved = 1; b.x = X(x) * FINE; b.y = Y(63) * FINE; hold(b, IN_SHOW, 1); b.hx = -V(v); }, second = s => { const o = newBall(2); g.balls.push(Object.assign(o, { ph: PLAY, lane: 0, saveTo: 0, saved: 1, x: POCKET.out[0] * FINE, y: POCKET.out[1] * FINE })); hold(o, IN_SHIP, s); g.keepTo = g.t + T(TWO.save + SAVE.grace); };
  if (!SHOWS.includes(name)) return; g.skillOn = 0;
  if (name === 'clamps') shoot(19, 2.7); else if (name === 'beam') { g.clamp = [0, 0, 1]; g.one = 1; shoot(37, 1.9); } else if (name === 'two') { g.clamp = [0, 0, 0]; g.mode = BEAM; shoot(61, 2.4); }
  else { g.clamp = [0, 0, 0]; if (name === 'jackpot') { g.mode = JACKS; shoot(19, 2.7); } else { g.mode = SUPER; g.jack = 3; shoot(name === 'super' ? 74 : 61, name === 'super' ? 2.7 : 2.4); } second(name === 'escape' ? 0.4 : 2); }
  g.pocket = g.mode === BEAM || g.mode === SUPER ? 1 : 0; sync(g);
}

/** ONE STEP. The order is fixed: flippers · each ball's way (held, waiting, on a rail, rolling) · the two meet · what each has passed · the ship and its things · the flippers' angle */
export function step(g) {
  g.ev.length = 0; if (g.next.length) { for (const e of g.next) g.ev.push(e); g.next.length = 0; } if (g.over) return g; const F = g.flip, L = g.balls, n = L.length; g.in = 1;
  for (let k = 0; k < 2; k++) { const f = F[k], was = f.up || 0; turnFlip(f); if (f.on !== was) { f.up = f.on; say(g, f.on ? EV.FLIP : EV.DROP, k); } }
  for (let i = 0; i < n; i++) {
    const b = L[i]; START[i][0] = b.x; START[i][1] = b.y;
    if (b.ph === WAIT && --b.ht <= 0 && !L.some(o => o !== b && o.ph === PLAY && o.lay !== HELD && o.x / FINE > X(90))) throwBall(g, b, rd(PLUNGE.again[0] * 1000) + dice(g) % rd((PLUNGE.again[1] - PLUNGE.again[0]) * 1000));
    if (b.ph !== PLAY) { b.vx = b.vy = 0; continue; } if (b.lay === HELD) held(g, b, i); else if (b.lay === RAILS) ride(g, b); else roam(g, b);
  }
  if (n > 1) meet(g, L[0], L[1]);
  for (let i = n - 1; i >= 0; i--) { const b = L[i]; if (b.ph === PLAY && b.lay !== HELD) watch(g, b, START[i][1] / FINE); }
  if (!g.over) world(g);
  for (const f of F) { f.a += f.d; if (f.a >= UP) { f.a = UP; } if (f.a <= REST) f.a = REST; }
  g.t++; g.in = 0; return g;
}

/** a game again from its seed + its presses: up to `steps` (or its end) */
export function replay({ seed, log, practice = false, bounce = BOUNCE[0], show = '', steps = Infinity }) {
  const g = createGame(seed, { practice, bounce, show }); let i = 0; const last = log.length ? log[log.length - 1][0] : 0;
  while (!g.over && g.t < steps) { while (i < log.length && log[i][0] === g.t) { const c = log[i++][1]; if (c === 'P' || c === 'p' || c === 'x') plunge(g, c === 'P' ? 1 : c === 'p' ? 0 : null); else press(g, c.toLowerCase(), c < 'a'); } step(g); if (steps === Infinity && i >= log.length && g.t > last + 120 * HZ) break; }
  return g;
}
/** one number for the whole state */
export function stateHash(g) {
  let h = 2166136261; const add = n => { h = Math.imul(h ^ (n | 0), 16777619); h = Math.imul(h ^ (Math.floor(n / 4294967296) | 0), 16777619); };
  for (const n of [g.bounce, g.t, g.score, g.ball, g.phase, g.dice, g.skill, g.kickback, g.rekick, g.mode, g.ship, g.clamp[0], g.clamp[1], g.clamp[2], g.one, g.down, g.rise, g.pocket, g.jack, g.et, g.keepTo, g.spinV, g.spinA, g.freed, g.spins, g.made[0], g.made[1], g.made[2], g.made[3], g.flip[0].a, g.flip[0].w, g.flip[1].a, g.flip[1].w, g.balls.length]) add(n);
  for (const b of g.balls) for (const n of [b.x, b.y, b.vx, b.vy, b.lay, b.s, b.sv, b.gate, b.loop, b.still, b.tired, b.ph, b.saveTo, b.saved, b.hk, b.ht, b.hx]) add(n); return h >>> 0;
}
/** what the view asks: a flipper's angle in degrees, the size of things */
export const flipAngle = f => f.a / TURN;
export const LIMITS = Object.freeze({ REST, UP, UPA, BALL, NEAR, WALLS: WALLS.length });
