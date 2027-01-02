// PINBALL — THE ENGINE (docs/pinball.md "THE ENGINE"). PURE, whole numbers, 480 steps a second, no library: the same seed + the same presses = the same game, on every phone and on a server.
//   createGame(seed, { practice, bounce }) → press(g, 'l' | 'r', down) · plunge(g, down) → step(g) 480 times a second · replay({ seed, log, bounce }) · stateHash(g)
//   g.ev = what this step tells the view and the ears (emptied by the next step) · g.log = every press, by its step
// The ball is moved in small parts of a step, never more than about a millimetre against a flipper and two against a wall: with a radius of 13.5 it can't get through anything.
import { FINE, UNIT, TURN, rd, root, sin, cos, seedOf, roll } from './num.js';
import { HZ, TABLE, PULL, DRAG, CAP, FLIP, MAT, SOFT, STILL, STRAY, RAMP, RAIL, LOOP, PLUNGE, KICKBACK, STUCK, BALLS, SAVE, PTS, BOUNCES, TIRE, LANEGATE } from './tuning.js';
import { FLOOR, LEFT, RIGHT, RAILS, HELD, BOW, GRID, CELL, COLS, ROWS, PIVOT, MOUTH, SHOTS, CREST, FOOT, LANE, LOST, OUTLANE, TOPLANES, ARCH, RAIL_LINES, WALLS, X, Y, MM, onRail } from './table.js';

const V = v => rd(v * 1e6), T = s => rd(s * HZ);   // (m/s → µm a second · seconds → steps)
const BALL = MM(TABLE.ball), G = rd(V(PULL) / HZ), TOP = V(CAP), DRAG1 = rd(DRAG * 1e6), SOFT1 = V(SOFT), STILL1 = V(STILL);
const mat = m => ({ keep: rd(m.keep * 1000), less: rd(m.less * 1000), grip: rd(m.grip * 1000), kick: V(m.kick || 0), from: V(m.from || 0), turn: rd((m.turn || 0) * 1000) });
/** the bounces by name + their materials in whole numbers ('still' = a flipper that doesn't turn) */
export const BOUNCE = Object.freeze(Object.keys(BOUNCES));
const MATS = BOUNCE.map(n => ({ ...Object.fromEntries(Object.entries(MAT).map(([k, m]) => [k, mat({ ...m, ...BOUNCES[n].mat[k] })])), still: mat({ keep: BOUNCES[n].still, less: 0, grip: 0 }) }));
const TIRED = [1000]; while (TIRED[TIRED.length - 1] > TIRE.least * 1000) TIRED.push(Math.max(rd(TIRE.least * 1000), rd(TIRED[TIRED.length - 1] * rd(TIRE.by * 1000) / 1000)));
const HILL = rd(V(9.81 * 5 / 7) * (MM(RAMP.high) / root((FOOT - CREST) ** 2 + MM(RAMP.high) ** 2)) / HZ), HILL_G = rd(G * (FOOT - CREST) / root((FOOT - CREST) ** 2 + MM(RAMP.high) ** 2));
const FALL = rd(V(9.81 * 5 / 7) / HZ);
export const EV = Object.freeze({ FLIP: 1, DROP: 2, WALL: 3, SLING: 4, BUMPER: 5, TARGET: 6, LANE: 7, KICKBACK: 8, DRAIN: 9, RAIL: 10, OFF: 11, SHOT: 12, SKILL: 13, SAVED: 14, OVER: 15, PULL: 16, LAUNCH: 17, BALL: 18, MET: 19, NUDGE: 20, BACK: 21, REST: 22 });
export const READY = 0, PULLING = 1, PLAY = 2, WAIT = 3, OVER = 4;   // (the ball lies on the plunger · is being pulled · is in play · comes back by itself · the game is over)

// ---- THE FLIPPERS in whole numbers
const REST = rd(FLIP.rest * TURN), UP = rd(FLIP.up * TURN), UPA = rd(2 * (UP - REST) / (FLIP.tUp * HZ) ** 2), DOWNA = rd(2 * (UP - REST) / (FLIP.tDown * HZ) ** 2);
const FL = MM(FLIP.len), FB = MM(FLIP.base), FT = MM(FLIP.tip), SB = rd((FB - FT) * UNIT / FL), CB = root(UNIT * UNIT - SB * SB), NEAR = FL + FB + 2 * BALL;
const SPIN = 8181;   // (one TURN part a step at 1 µm from the pivot = 0.008181 µm a second … × 1e-6)
const FM = { keep: rd(FLIP.keep * 1000), less: 0, grip: rd(FLIP.grip * 1000), kick: 0, from: 0, turn: 0 };

const newBall = id => ({ id, x: LANE.x * FINE, y: LANE.y * FINE, vx: 0, vy: 0, lay: FLOOR, side: 0, s: 0, sv: 0, gate: 0, loop: 0, still: 0, nudged: 0, fx: 0, fy: 0, hit: 0, aim: 0, lane: 1, out: 0, lanes: 0, touch: 0, metT: -1, tired: 0 });
export const placeOf = b => [b.x / FINE, b.y / FINE];

export function createGame(seed, { practice = false, bounce = BOUNCE[0] } = {}) {
  const g = { seed: String(seed), practice: !!practice, bounce: Math.max(0, BOUNCE.indexOf(bounce)), t: 0, dice: seedOf(seed), flip: [{ a: REST, w: 0, d: 0, on: 0 }, { a: REST, w: 0, d: 0, on: 0 }], balls: [newBall(1)], phase: READY, pull: -1, wait: 0, ball: 1, score: 0, over: false,
    lit: 0, skill: 0, skillOn: 1, in: 0, next: [], saveTo: -1, saved: 0, kickback: 1, ev: [], log: [], made: [0, 0, 0, 0], tried: 0, litMade: 0, lost: [], untouched: 0, ballT: 0, hits: { bumper: 0, sling: 0, target: 0, lane: 0 }, shots: 0, skills: 0, saves: 0 };
  skillLane(g); return g;
}
const dice = g => { g.dice = roll(g.dice); return g.dice; };
const skillLane = g => { g.skill = dice(g) % 3; g.skillOn = 1; };
const say = (g, w, a = 0, b = 0, c = 0) => { (g.in ? g.ev : g.next).push([w, a, b, c]); };   // (what happens between two steps, the plunger, is told by the next one)

/** a side of the screen goes down (or its last finger lifts) → true when it changed something */
export function press(g, side, down = 1) { const k = side === 'r' || side === 1 ? 1 : 0, f = g.flip[k]; down = down ? 1 : 0; if (g.over || f.on === down) return false; f.on = down; g.log.push([g.t, k ? (down ? 'R' : 'r') : down ? 'L' : 'l']); return true; }
/** the plunger: pulled (1), let go (0), put back without a throw (null: the phone was locked, the system took the finger) */
export function plunge(g, down = 1) {
  if (down) { if (g.phase !== READY || g.over) return false; g.phase = PULLING; g.pull = g.t; g.log.push([g.t, 'P']); say(g, EV.PULL); return true; }
  if (g.phase !== PULLING) return false; if (down === null) { g.log.push([g.t, 'x']); g.phase = READY; g.pull = -1; say(g, EV.REST); return true; } g.log.push([g.t, 'p']); throwBall(g, g.balls[0], powerOf(g)); return true;
}
/** how far the plunger is pulled, 0 … 1000 */
export const powerOf = g => (g.phase === PULLING ? Math.min(1000, rd((g.t - g.pull) * 1000 / T(PLUNGE.full))) : 0);
const THROWS = PLUNGE.throws.map(([p, v]) => [rd(p * 1000), V(v)]);
/** the speed of a throw */
export function throwOf(power) { let i = 1; while (i < THROWS.length - 1 && power > THROWS[i][0]) i++; const [a, b] = [THROWS[i - 1], THROWS[i]]; return a[1] + rd((b[1] - a[1]) * (power - a[0]) / (b[0] - a[0])); }
function throwBall(g, b, power) { b.vy = -throwOf(power); b.vx = 0; b.still = 0; b.lane = 1; g.phase = PLAY; g.pull = -1; say(g, EV.LAUNCH, power); }
function toPlunger(g, b) { Object.assign(b, newBall(b.id)); g.phase = READY; g.pull = -1; }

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

/** the ball through one step, on the floor or on a ramp */
function roam(g, b) {
  const F = g.flip, M = MATS[g.bounce], x0 = b.x / FINE, y0 = b.y / FINE; if (b.lay === FLOOR) b.vy += G; else b.vy += HILL + HILL_G;
  b.vx -= rd(b.vx * DRAG1 / 1e6); b.vy -= rd(b.vy * DRAG1 / 1e6);
  let sp = Math.max(Math.abs(b.vx), Math.abs(b.vy)), parts = sp > 2880000 ? 8 : sp > 1440000 ? 4 : sp > 720000 ? 2 : 1, close = 0;
  if (b.lay === FLOOR && y0 > 820000) for (const k of [0, 1]) { const px = x0 - PIVOT[k][0], py = y0 - PIVOT[k][1]; if (px * px + py * py < (NEAR + 12000) * (NEAR + 12000)) { close |= 1 << k; parts = F[k].d ? 16 : Math.max(parts, 4); } }
  const part = 32 / parts; let two = 0, ox = 0, oy = 0, soft = 0, moved = 0;
  for (let i = 1; i <= parts; i++) {
    b.x += b.vx * part; b.y += b.vy * part;
    if (b.lay === FLOOR) { if (b.vy < 0) { const y = b.y / FINE; if (y <= FOOT && y > FOOT - 20000) { const x = b.x / FINE; if (x >= X(MOUTH.lr[0]) && x <= X(MOUTH.lr[1])) { b.lay = LEFT; } else if (x >= X(MOUTH.rr[0]) && x <= X(MOUTH.rr[1])) { b.lay = RIGHT; } } } }
    else if (b.y / FINE > FOOT) b.lay = FLOOR; else if (b.y / FINE <= CREST) { ontoRail(g, b); return; }
    for (let n = 0; n < 5; n++) {
      const x = rd(b.x / FINE), y = rd(b.y / FINE), c = Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL))), r = Math.max(0, Math.min(ROWS - 1, Math.floor(y / CELL))), list = GRID[b.lay][r * COLS + c];
      let best = 0, w = null, fk = -1, nx = 0, ny = 0, sx = 0, sy = 0;
      for (let j = 0; j < list.length; j++) { const e = wallAt(list[j], x, y, b); if (e > best) { best = e; w = list[j]; nx = N.x; ny = N.y; } }
      if (close) for (let k = 0; k < 2; k++) if (close & (1 << k)) {
        const f = F[k]; let a = f.a + rd(f.d * i / parts), v = f.d ? (f.on ? f.w - (UPA >> 1) : f.w + (DOWNA >> 1)) : 0; if (a >= UP) { a = UP; if (f.on) v = 0; } if (a <= REST) { a = REST; if (!f.on) v = 0; }
        const e = flipAt(k, a, v, x, y); if (e > best) { best = e; w = null; fk = k; nx = N.x; ny = N.y; sx = N.sx; sy = N.sy; }
      }
      if (!best) break;
      b.x += rd(nx * best * FINE / UNIT); b.y += rd(ny * best * FINE / UNIT); if (ox || oy) { if (rd((nx * ox + ny * oy) / UNIT) < 60000) two = 1; } else { ox = nx; oy = ny; }
      if (fk >= 0) { const v = bounce(g, b, nx, ny, sx || sy ? FM : M.still, sx, sy); if (sx || sy) moved = 1; b.touch = 1; b.metT = g.t; b.aim = 1; if (v > 120000) say(g, EV.MET, fk, v); else soft |= 1 << fk; continue; }
      if (w.gate === 2) { const v = -b.vy; if (v > 0) { const r = dice(g); b.vy = rd(v * (GATE0 + r % GATE1) / 1000); b.vx += rd(v * (rd(r / 101) % 2001 - 1000) / 1000 * LANEGATE.stray); if (v > 150000) say(g, EV.WALL, w.i, v, 0); } continue; }
      const v = bounce(g, b, nx, ny, M[w.mat], 0, 0, w.bumper >= 0 ? TIRED[b.tired] : 1000); if (!v) continue;
      if (w.bumper >= 0) { if (C.v < 0) { b.hit = 1; if (b.tired < TIRED.length - 1) b.tired++; score(g, PTS.bumper); g.hits.bumper++; say(g, EV.BUMPER, w.bumper, v); } } else if (w.sling >= 0) { if (C.v < 0) { b.hit = 2; score(g, PTS.sling); g.hits.sling++; say(g, EV.SLING, w.sling, v); } else if (v > 150000) say(g, EV.WALL, w.i, v, 1); }
      else if (w.target >= 0) { if (v > 250000) { b.hit = 3; score(g, PTS.target); g.hits.target++; say(g, EV.TARGET, w.target, v); } } else if (v > 150000) say(g, EV.WALL, w.i, v, w.mat === 'rubber' ? 1 : 0);
    }
  }
  sp = b.vx * b.vx + b.vy * b.vy; if (sp > TOP * TOP) { const s = root(sp); b.vx = rd(b.vx * TOP / s); b.vy = rd(b.vy * TOP / s); }
  if (two && !moved && sp < STILL1 * STILL1 * 4) { b.vx = 0; b.vy = 0; b.x = rd(x0 * FINE); b.y = rd(y0 * FINE); }   // (between two things and next to no speed: it lies still, in the very same place)
  b.soft = soft;
}

// ---- THE RAMPS + THE RAILS
const PT = [0, 0, 0, 0];
function ontoRail(g, b) { const side = b.lay === RIGHT ? 1 : 0; b.side = side; b.lay = RAILS; b.s = 0; b.sv = Math.min(TOP, root(b.vx * b.vx + b.vy * b.vy)); b.vx = b.vy = 0; say(g, EV.RAIL, side, b.sv); made(g, b, side ? 3 : 0); }
function ride(g, b) {
  const R = RAIL_LINES[b.side]; onRail(b.side, rd(b.s / 480), PT); const p = R[PT[3]], q = R[PT[3] + 1], n = q[3] - p[3]; b.sv += rd((G * (q[1] - p[1]) - FALL * (q[2] - p[2])) / n);
  const most = V(RAIL.most); if (b.sv > most) b.sv -= rd((b.sv - most) / RAIL.ease); if (b.sv < V(RAIL.least)) b.sv = V(RAIL.least); b.s += b.sv;   // (b.s in 1/480 µm)
  const end = R[R.length - 1]; if (b.s / 480 >= end[3]) { const o = R[R.length - 2], l = root((end[0] - o[0]) ** 2 + (end[1] - o[1]) ** 2), v = Math.min(b.sv, most); b.lay = FLOOR; b.x = end[0] * FINE; b.y = end[1] * FINE; b.vx = rd(v * (end[0] - o[0]) / l); b.vy = rd(v * (end[1] - o[1]) / l); b.s = 0; b.sv = 0; say(g, EV.OFF, b.side, v); return; }
  onRail(b.side, rd(b.s / 480), PT); b.x = PT[0] * FINE; b.y = PT[1] * FINE;
}

// ---- THE GAME
const score = (g, n) => { g.score += n; };
/** a made shot: k = its place in ALL (left ramp, right loop, left loop, right ramp) */
function made(g, b, k) { g.made[k]++; g.shots++; const lit = k === g.lit; if (lit) { g.litMade++; if (b.aim === 1) { g.tried++; } g.lit = (g.lit + 1) % 4; } score(g, lit ? PTS.lit : PTS.shot); say(g, EV.SHOT, k, lit ? 1 : 0); b.aim = 0; b.loop = 0; }
const CENTER = SHOTS.map(k => X((MOUTH[k][0] + MOUTH[k][1]) / 2)), LINE = Y(50), FRESH = Y(TIRE.fresh), UPLINE = Y(34), SIDE_L = X(12.2), SIDE_R = X(82.8), INLANE = ARCH.y;
/** what the ball has just passed: the lanes, the loops, the lost ball … */
function watch(g, b, y0) {
  const x = b.x / FINE, y = b.y / FINE;
  if (b.lay !== FLOOR) { b.still = 0; return; }
  if (b.lane) { // (still on its way from the plunger)
    if (x < X(90)) { b.lane = 0; if (g.saveTo < 0) g.saveTo = g.t + T(SAVE.time + SAVE.grace); }
    else if (b.vy > -STILL1 && y >= LANE.y && g.phase === PLAY) { toPlunger(g, b); say(g, EV.BACK, 0); return; }
  } else if (x > LANE.x0) b.lane = 1;
  // the loops: up its lane, over the top, down the other one. Falling into the top lanes ends it
  if (y < UPLINE && y0 >= UPLINE && b.vy < 0) { if (x < SIDE_L) b.loop = 1; else if (x > SIDE_R && x < LANE.x0) b.loop = 2; }
  if (b.loop) { if (b.loop === 1 && x > SIDE_R && y > INLANE) made(g, b, 2); else if (b.loop === 2 && x < SIDE_L && y > INLANE) made(g, b, 1); else if (y > UPLINE) b.loop = 0; }
  if ((x < SIDE_L || (x > SIDE_R && x < LANE.x0)) && y > INLANE && y < Y(46) && b.vy > V(LOOP.out)) b.vy -= rd((b.vy - V(LOOP.out)) / LOOP.ease);
  // the top lanes
  if (y >= TOPLANES.y && y0 < TOPLANES.y && x > TOPLANES.x[0] && x < TOPLANES.x[3]) {
    const k = x < TOPLANES.x[1] ? 0 : x < TOPLANES.x[2] ? 1 : 2; b.loop = 0;
    if (!(b.lanes & (1 << k))) { b.lanes |= 1 << k; g.hits.lane++; if (g.skillOn && k === g.skill) { score(g, PTS.skill); g.skills++; say(g, EV.SKILL, k); } else { score(g, PTS.lane); say(g, EV.LANE, k); } } g.skillOn = 0;
  }
  if (y > FRESH) { b.lanes = 0; b.tired = 0; }   // (each top lane counts once a visit: the bumpers throw the ball up there again and again)
  if (g.skillOn && !b.lane && y > Y(20)) g.skillOn = 0;
  // a flipper's shot at the lit one: it passes the line in front of the mouths within its reach
  if (b.aim === 1 && y < LINE && y0 >= LINE && b.vy < 0) { if (Math.abs(x - CENTER[g.lit]) < X(8.5)) { g.tried++; b.aim = 2; } else b.aim = 3; }
  if (y > Y(60) && b.aim > 1) b.aim = 0;
  // the kickback, once a game
  if (y > OUTLANE.y && y0 <= OUTLANE.y && x < OUTLANE.l && g.kickback && b.vy > 0) { if (!g.practice) g.kickback = 0; b.vy = -V(KICKBACK); b.vx = 0; say(g, EV.KICKBACK); }
  if (y > Y(83) && !b.out) b.out = x < OUTLANE.l ? 1 : x > OUTLANE.r && x < LANE.x0 ? 2 : 0; else if (y < Y(80)) b.out = 0;
  // a ball that lies still where nobody can hit it
  const dx = x - b.fx, dy = y - b.fy, room = MM(STUCK.room); if (dx * dx + dy * dy > room * room || b.soft || g.phase !== PLAY) { b.fx = rd(x); b.fy = rd(y); b.still = 0; if (b.soft || dx * dx + dy * dy > 25 * room * room) b.nudged = 0; }
  else if (++b.still >= T(STUCK.push)) { b.still = 0; if (b.nudged) { toPlunger(g, b); say(g, EV.BACK, 1); return; } b.nudged = 1; const s = dice(g) % 2 ? 1 : -1; b.vx += s * V(STUCK.speed); b.vy -= V(STUCK.speed) >> 1; say(g, EV.NUDGE); }
  if (y > LOST) drain(g, b);
}
function drain(g, b) {
  if (g.saveTo >= 0 && g.t <= g.saveTo && !g.saved) { g.saved = 1; g.saves++; g.phase = WAIT; g.wait = T(SAVE.wait); say(g, EV.SAVED); Object.assign(b, newBall(b.id)); return; }
  const how = b.out === 1 ? 'left' : b.out === 2 ? 'right' : 'middle'; g.lost.push([how, g.t - g.ballT, b.touch ? 1 : 0]); if (!b.touch) g.untouched++; say(g, EV.DRAIN, b.out); g.saveTo = -1; g.saved = 0;
  if (!g.practice && g.ball >= BALLS) { g.over = true; g.phase = OVER; g.balls.length = 0; g.flip[0].on = g.flip[1].on = 0; say(g, EV.OVER); return; }
  g.ball++; g.ballT = g.t; if (g.practice) g.lost.length = Math.min(g.lost.length, 200); toPlunger(g, b); skillLane(g); say(g, EV.BALL, g.ball);
}

/** ONE STEP */
export function step(g) {
  g.ev.length = 0; if (g.next.length) { for (const e of g.next) g.ev.push(e); g.next.length = 0; } if (g.over) return g; const F = g.flip; g.in = 1;
  for (let k = 0; k < 2; k++) { const f = F[k], was = f.up || 0; turnFlip(f); if (f.on !== was) { f.up = f.on; say(g, f.on ? EV.FLIP : EV.DROP, k); } }
  if (g.phase === WAIT && --g.wait <= 0) { const b = g.balls[0]; throwBall(g, b, rd(PLUNGE.again[0] * 1000) + dice(g) % rd((PLUNGE.again[1] - PLUNGE.again[0]) * 1000)); }
  for (let i = g.balls.length - 1; i >= 0; i--) {
    const b = g.balls[i], y0 = b.y / FINE; if (b.lay === HELD) continue; if (g.phase === READY || g.phase === PULLING || g.phase === WAIT) { b.vx = b.vy = 0; continue; }
    if (b.lay === RAILS) ride(g, b); else roam(g, b); watch(g, b, y0);
  }
  for (const f of F) { f.a += f.d; if (f.a >= UP) { f.a = UP; } if (f.a <= REST) f.a = REST; }
  g.t++; g.in = 0; return g;
}

/** a game again from its seed + its presses: up to `steps` (or its end) */
export function replay({ seed, log, practice = false, bounce = BOUNCE[0], steps = Infinity }) {
  const g = createGame(seed, { practice, bounce }); let i = 0; const last = log.length ? log[log.length - 1][0] : 0;
  while (!g.over && g.t < steps) { while (i < log.length && log[i][0] === g.t) { const c = log[i++][1]; if (c === 'P' || c === 'p' || c === 'x') plunge(g, c === 'P' ? 1 : c === 'p' ? 0 : null); else press(g, c.toLowerCase(), c < 'a'); } step(g); if (steps === Infinity && i >= log.length && g.t > last + 120 * HZ) break; }
  return g;
}
/** one number for the whole state */
export function stateHash(g) {
  let h = 2166136261; const add = n => { h = Math.imul(h ^ (n | 0), 16777619); h = Math.imul(h ^ (Math.floor(n / 4294967296) | 0), 16777619); };
  for (const n of [g.bounce, g.t, g.score, g.ball, g.phase, g.dice, g.lit, g.skill, g.saveTo, g.saved, g.kickback, g.made[0], g.made[1], g.made[2], g.made[3], g.flip[0].a, g.flip[0].w, g.flip[1].a, g.flip[1].w, g.balls.length]) add(n);
  for (const b of g.balls) for (const n of [b.x, b.y, b.vx, b.vy, b.lay, b.s, b.sv, b.gate, b.loop, b.still, b.tired]) add(n); return h >>> 0;
}
/** what the view asks: a flipper's angle in degrees, the size of things */
export const flipAngle = f => f.a / TURN;
export const LIMITS = Object.freeze({ REST, UP, UPA, BALL, NEAR, WALLS: WALLS.length });
