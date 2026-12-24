// BOT BLITZ — THE PURE ENGINE (docs/botblitz.md "THE RULES"; JAYWALK's contract): 60 ticks a second, INTEGERS ONLY, no Math.random, no Date, no frame clock.
// A run = (seed, the steering log): the same two give the same run on every phone and in a replay. The bodies, bolts + models on screen are decoration.
import { SPEED, LANE_HALF, START, COUNT_MAX, BODIES, BOT_HALF, WIDTH_K, WIDE_K, WIDE_AT, ADD, SUB, MUL, DIV, GUN, CEILING, AHEAD, HPU, GUNS, MINIGUN, COLS, COL_W, RANGE, AIM_HELP,
  WALL_MIN, BLOB, SNATCHER, TRIPOD, ROGUES, WALL, POD, STRAY, BY, SN, TR, RO, BLOB_D, TRADE, ROCKETS, ARC, SHIELD, MAG, SPECIALS, RK, AR, MG, POD_D, TOUCH } from './tuning.js';
import { rowAt } from './course.js';

/** whole division, down */
export const div = (a, b) => Math.floor(a / b);
/** the whole square root of a whole number (integer checks round Math.sqrt's own answer) */
export function isqrt(n) {
  let r = Math.floor(Math.sqrt(n));
  while (r * r > n) r--;
  while ((r + 1) * (r + 1) <= n) r++;
  return r;
}
/** the army's half width (FP) — a pure function of its count; past BODIES it still grows, on a slowing curve, up to WIDE_AT */
export const halfWidth = n => (n < 1 ? 0 : BOT_HALF + isqrt((Math.min(n, BODIES) - 1) * WIDTH_K) + (n > BODIES ? isqrt((Math.min(n, WIDE_AT) - BODIES) * WIDE_K) : 0));
/** how far from the middle the centre may stand: the army's edge stays inside the rails */
export const reachOf = n => Math.max(0, LANE_HALF - halfWidth(n));
/** how many columns fire */
export const colsOf = n => (n < 1 ? 0 : Math.min(COLS, 1 + div((halfWidth(n) - BOT_HALF) * 2, COL_W)));
/** a column's place across (FP from the middle of the lane): `c` of `m`, for an army at `cx` as wide as `half` */
export const colAt = (cx, half, c, m) => (m < 2 ? cx : cx + div((2 * c + 1 - m) * (half - 120), m));
/** a gate on a count: ÷ floors · − under 1 = 0 (OUT) · never over COUNT_MAX · a gun gate leaves the count */
export function applyGate(count, op, n) {
  const v = op === ADD ? count + n : op === SUB ? count - n : op === MUL ? count * n : op === DIV ? div(count, n) : count;
  return v < 1 ? 0 : v > COUNT_MAX ? COUNT_MAX : v;
}
/** THE SHOOT-UP: one level better (good) or less bad (bad): +10 → +20 · ×2 → ×3 · −20 → −10 · ÷3 → ÷2 */
export const levelUp = (op, n) => (op === ADD ? n * 2 : op === MUL ? n + 1 : op === SUB ? div(n + 1, 2) : op === DIV ? Math.max(2, n - 1) : n);
/** can this gate be shot up at all? (a gun gate, a ÷2 + a −1 have no level left) */
export const canUp = (op, n) => op === ADD || op === MUL || (op === SUB && n > 1) || (op === DIV && n > 2);
const clampX = (x, n) => { const r = reachOf(n); return x < -r ? -r : x > r ? r : x; };
const clamp = (v, r) => (v < -r ? -r : v > r ? r : v);
/** a thing's count as it is shown (HP is kept in 60ths) */
export const hpOf = T => (T.hp > 0 ? div(T.hp + HPU - 1, HPU) : 0);
/** which things a shot can hit */
export const isTarget = T => T.hp > 0 && T.st < 9 && T.k !== STRAY && !(T.k === POD && T.st);

export const ST_RUN = 0, ST_OUT = 1, ST_CEILING = 2;
/** a new run: `x` = where the thumb asks the centre to be · `cx` = where it stands (the ask, inside the rails) · `gun` its level · `sp` the special + `spT` its
 *  ticks left · `rows` the pairs ahead (each gate { op, n, need, fill, done, shut }) · `things` what stands on the causeway. `also` = the speed proof's 2nd special */
export function createRun({ seed, count = START, gun = 0, special = 0, also = 0 } = {}) {
  const run = { seed: String(seed), t: 0, y: 0, x: 0, cx: 0, count, peak: count, gate: 0, st: ST_RUN, by: 0, gun, sp: special, spT: special ? SPECIALS[special].ticks : 0, sp2: also, rkT: 0, rk: [], arc: [], kills: 0, ups: 0,
    next: 0, rows: [], things: [], log: [], hit: new Int32Array(COLS), m: 0 };
  bring(run);
  return run;
}
export const isOver = run => run.st !== ST_RUN;
/** the next pair ahead (the first row with gates) */
export const nextRow = run => { for (const r of run.rows) if (r.l) return r; return null; };

/** A GUN GATE as this run sees it: always the next level; at that level already, its other gate stands there instead */
function gateFor(run, g) {
  if (!g) return null;
  if (g.op === GUN || g.gun) { const G = g.gun || g; g.gun = G; if (run.gun < G.max && run.gun < MINIGUN) { g.op = GUN; g.n = run.gun + 1; } else { g.op = G.alt[0]; g.n = G.alt[1]; } }
  return g;
}
const gate = ([op, n, a, b], need) => (op === GUN ? { op, n: 0, need: 0, fill: 0, done: 0, shut: 0, gun: { max: n, alt: [a, b] } } : { op, n, need: need && canUp(op, n) ? need * HPU : 0, fill: 0, done: 0, shut: 0 });
/** the course ahead comes to life (course.js: pure in the seed + the beat) */
function bring(run) {
  for (;;) {
    const B = rowAt(run.seed, run.next);
    if (B.y - run.y > AHEAD) return;
    const row = { i: B.i, y: B.y, l: B.l ? gateFor(run, gate(B.l, B.up)) : null, r: B.r ? gateFor(run, gate(B.r, B.up)) : null };
    let j = 0;
    for (const s of B.things) {
      const T = { id: B.i * 16 + j++, k: s.k, y: B.y - s.back, x: s.x, w: s.w, d: s.k === ROGUES ? s.w : s.k === BLOB ? BLOB_D : s.k === POD ? POD_D : 300, hp: (s.n || 0) * HPU, n0: 0, st: 0, tm: 0, ax: s.x, got: 0, acc: 0, turn: 0, v: s.v || 0, dir: s.x > 0 ? -1 : 1 };
      if (s.k === WALL) { const g = s.x < 0 ? row.l : row.r; g.shut = 1; g.wall = T.id; g.need = 0; T.i = B.i; }
      if (s.k === ROGUES) T.w = T.d = halfWidth(s.n);
      run.things.push(T);
    }
    run.rows.push(row); run.next++;
  }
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
function out(run, by, ev) { run.count = 0; run.st = ST_OUT; run.by = by; say(ev, { k: 'out', by }); }
/** bots join: what counts at a time, never over the top */
function join(run, n) { const from = run.count; run.count = Math.min(COUNT_MAX, from + n); if (run.count > run.peak) run.peak = run.count; return from; }
const shielded = run => run.sp === SHIELD;
/** how much of the lane (FP) a thing `w` wide at `x` shares with the army when it is `dy` ahead: the army is a disc */
function overlap(run, x, w, dy, d) {
  const h = halfWidth(run.count), far = Math.max(0, (dy < 0 ? -dy : dy) - d);
  if (far >= h) return 0;
  const c = isqrt(h * h - far * far), a = Math.max(run.cx - c, x - w), b = Math.min(run.cx + c, x + w);
  return b > a ? b - a : 0;
}

/** a target takes `dmg` (60ths of HP); at nothing left it goes: what it held comes out */
function hurt(run, T, dmg, ev) {
  if (!isTarget(T)) return;
  T.hp -= dmg;
  if (T.hp > 0) return;
  T.hp = 0;
  const e = { k: 'down', id: T.id, kind: T.k, x: T.x, f: T.y - run.y, n: 0, from: run.count, to: run.count };
  if (T.k === POD) { T.st = 1; T.d = 0; say(ev, e); return; }
  T.st = 10;
  if (T.k === WALL) for (const r of run.rows) { if (r.i === T.i) (T.x < 0 ? r.l : r.r).shut = 0; }
  else run.kills++;
  // THE SNATCHER's stolen bots rain back, every one · THE TRIPOD bursts into bots
  const back = T.k === SNATCHER ? T.got : T.k === TRIPOD ? T.v : 0;
  if (back) { join(run, back); e.n = back; e.to = run.count; }
  say(ev, e);
}
/** THE FIRE: straight ahead from the army's width — every column's shot lands on the nearest thing in its way (a gate that can still be shot up is one) */
function fire(run, ev) {
  const h = halfWidth(run.count), m = colsOf(run.count), rate = GUNS[run.gun].rate;
  run.m = m;
  for (let c = 0; c < m; c++) {
    const x = colAt(run.cx, h, c, m);
    let far = RANGE, T = null, g = null, row = null, side = 0;
    for (const o of run.things) { const f = o.y - run.y; if (f > -300 && f < far && isTarget(o) && (x > o.x ? x - o.x : o.x - x) <= o.w + AIM_HELP) { far = f; T = o; } }
    for (const r of run.rows) {
      const f = r.y - run.y;
      if (f <= 0) continue;
      if (f >= far) break;
      const s = x > 0 ? 1 : 0, G = s ? r.r : r.l;
      if (G && G.need && !G.done && !G.shut) { far = f; T = null; g = G; row = r; side = s; }
    }
    run.hit[c] = far;
    if (T) hurt(run, T, rate, ev);
    else if (g) {
      g.fill += rate;
      if (g.fill >= g.need) { g.fill = g.need; g.done = 1; const was = g.n; g.n = levelUp(g.op, g.n); run.ups++; say(ev, { k: 'up', i: row.i, side, op: g.op, was, n: g.n }); }
    }
  }
}
/** the things in front of the army by distance (insertion: a handful), at most `reach` ahead, `wide` past its edges (none = the whole lane) */
function nearest(run, reach, most, wide = LANE_HALF * 2) {
  const L = [], h = halfWidth(run.count) + wide;
  for (const T of run.things) {
    const f = T.y - run.y;
    if (f < -300 || f > reach || !isTarget(T) || (T.x > run.cx ? T.x - run.cx : run.cx - T.x) > h + T.w) continue;
    let i = L.length; while (i > 0 && L[i - 1].y > T.y) i--;
    L.splice(i, 0, T); if (L.length > most) L.pop();
  }
  return L;
}
const byId = (run, id) => { for (const T of run.things) if (T.id === id) return T; return null; };
function specials(run, ev) {
  const cols = colsOf(run.count), has = k => run.sp === k || run.sp2 === k;
  if (has(ROCKETS)) {
    if (run.rkT === 0) { const L = nearest(run, RANGE, 3, RK.wide); run.rk = L.length ? [0, 1, 2].map(i => L[i % L.length].id) : []; say(ev, { k: 'volley', ids: run.rk }); }
    if (run.rkT === RK.fly) for (const id of run.rk) {
      const T = byId(run, id); if (!T || !isTarget(T)) continue;
      const dmg = (RK.hp + RK.col * cols) * HPU, y = T.y, x = T.x;
      say(ev, { k: 'boom', x, f: y - run.y });
      for (const o of run.things) if (o !== T && isTarget(o)) { const dx = Math.max(0, (o.x > x ? o.x - x : x - o.x) - o.w), dy = o.y > y ? o.y - y : y - o.y; if (dx + dy < RK.splash) hurt(run, o, div(dmg, 2), ev); }
      hurt(run, T, dmg, ev);
    }
    run.rkT = (run.rkT + 1) % RK.every;
  }
  if (has(ARC)) { const L = nearest(run, AR.reach, 3); run.arc = L.map(T => T.id); let d = AR.hp + AR.col * cols; for (const T of L) { hurt(run, T, d, ev); d = div(d, 2); } } else if (run.arc.length) run.arc = [];
  if (run.sp && run.spT > 0 && !run.sp2 && --run.spT === 0) { say(ev, { k: 'spent', s: run.sp }); run.sp = 0; run.rkT = 0; run.rk = []; run.arc = []; }
}

/** bots lost to a thing: true when nobody is left */
function lose(run, n, T, ev, k, more) {
  const from = run.count; run.count = Math.max(0, from - n);
  say(ev, { k, id: T.id, kind: T.k, x: T.x, f: T.y - run.y, n, from, to: run.count, ...more });
  if (run.count < 1) { out(run, BY + T.k, ev); return true; }
  return false;
}
/** 1 : 1 — only the part of the crowd that meets the army trades, within ~TRADE ticks. The shield: they burst on it, nobody is lost */
function trade(run, T, ev) {
  const o = overlap(run, T.x, T.w, T.y - run.y, T.d);
  if (!o) return false;
  if (!T.n0) T.n0 = hpOf(T);
  const n = Math.min(hpOf(T), Math.max(0, Math.min(T.n0, div(T.n0 * o, 2 * T.w) + 1) - T.got), 1 + div(T.n0, TRADE), run.count);
  if (n < 1) return false;
  T.got += n; T.hp -= n * HPU;
  if (T.hp <= 0) { T.hp = 0; T.st = 10; run.kills++; }
  if (shielded(run)) { say(ev, { k: 'burst', id: T.id, kind: T.k, x: T.x, f: T.y - run.y, n }); return false; }
  return lose(run, n, T, ev, 'trade');
}
function snatcher(run, T, ev) {
  if (T.st === 0) { if (T.y - run.y > SN.f) return false; T.st = 1; T.tm = 0; }
  if (T.st === 9) { T.y += SPEED * 3; return false; }
  T.y = run.y + SN.f; T.tm++;
  if (T.st === 1) {
    T.x += clamp(clamp(run.cx, SN.side) - T.x, SN.v);
    if (T.tm >= SN.track) { T.st = 2; T.tm = 0; T.ax = T.x; say(ev, { k: 'warn', id: T.id, kind: T.k, x: T.ax }); }
  } else if (T.st === 2) { if (T.tm >= SN.warn) { T.st = 3; T.tm = 0; T.acc = 0; } }
  else {
    const h = halfWidth(run.count), a = Math.max(run.cx - h, T.ax - SN.beam), b = Math.min(run.cx + h, T.ax + SN.beam);
    if (b > a && !shielded(run)) {
      T.acc += div(run.count * (b - a) * 8, h);   // (16ths of a body a tick: the share of the army that stands in the beam)
      const n = Math.min(run.count, div(T.acc, 16 * SN.lift));
      if (n > 0) { T.acc -= n * 16 * SN.lift; T.got += n; if (lose(run, n, T, ev, 'lift')) return true; }
    }
    if (T.tm >= SN.on) { T.tm = 0; T.turn++; if (T.turn >= SN.turns) { T.st = 9; say(ev, { k: 'gone', id: T.id, kind: T.k, n: T.got }); } else T.st = 1; }
  }
  return false;
}
function tripod(run, T, ev) {
  if (T.st === 0) { if (T.y - run.y > TR.f) return false; T.st = 1; T.tm = 0; }
  if (T.st === 9) { T.y += SPEED * 2; return false; }
  T.y = run.y + TR.f; T.tm++;
  if (T.st === 1) {
    T.x += T.dir * TR.v; if (T.x > TR.side || T.x < -TR.side) { T.x = clamp(T.x, TR.side); T.dir = -T.dir; }
    if (T.tm >= TR.walk) { T.st = 2; T.tm = 0; T.ax = clamp(run.cx, LANE_HALF - 700); say(ev, { k: 'warn', id: T.id, kind: T.k, x: T.ax }); }
  } else if (T.st === 2) {
    if (T.tm >= TR.warn) {
      T.st = 3; T.tm = 0;
      const h = halfWidth(run.count), a = Math.max(run.cx - h, T.ax - TR.ring), b = Math.min(run.cx + h, T.ax + TR.ring), o = b > a ? b - a : 0;
      const n = o && !shielded(run) ? Math.max(1, div(run.count * o * TR.kill, 2 * h * 5)) : 0;
      if (n) { if (lose(run, n, T, ev, 'stomp', { ax: T.ax })) return true; } else say(ev, { k: 'stomp', id: T.id, kind: T.k, ax: T.ax, x: T.x, n: 0, from: run.count, to: run.count });
    }
  } else if (T.tm >= TR.land) { T.tm = 0; T.turn++; if (T.turn >= TR.beats) { T.st = 9; say(ev, { k: 'gone', id: T.id, kind: T.k, n: 0 }); } else T.st = 1; }
  return false;
}
/** everything on the causeway: moves, meets the army, goes by → true when the run is over */
function things(run, ev) {
  const mag = run.sp === MAG;
  for (const T of run.things) {
    const f = T.y - run.y;
    if (T.st >= 10) continue;
    if (T.k === BLOB) { if (trade(run, T, ev)) return true; }
    else if (T.k === ROGUES) {
      if (f < RO.at && f > -2000) { T.y -= RO.v; T.x += clamp(clamp(run.cx, reachOf(hpOf(T))) - T.x, RO.home); }
      T.w = T.d = halfWidth(hpOf(T));
      if (trade(run, T, ev)) return true;
    } else if (T.k === SNATCHER) { if (snatcher(run, T, ev)) return true; }
    else if (T.k === TRIPOD) { if (tripod(run, T, ev)) return true; }
    else if (T.k === STRAY || (T.k === POD && T.st)) {
      if (mag && f < MG.reach && f > -1000) { T.x += clamp(run.cx - T.x, MG.x); if (f > 0) T.y -= Math.min(f, MG.y); }
      if (overlap(run, T.x, T.w + TOUCH, f, TOUCH)) {
        T.st = 10;
        if (T.k === STRAY) { const from = join(run, T.v); say(ev, { k: 'stray', id: T.id, x: T.x, f, n: T.v, from, to: run.count }); }
        else { run.sp = T.v; run.spT = SPECIALS[T.v].ticks; run.rkT = 0; run.rk = []; run.arc = []; say(ev, { k: 'special', s: T.v, x: T.x, f }); }
      }
    } else if (T.k === WALL && f <= 0) {
      // A SHUT VAULT: the centre ran into it — a third of the army, and it stays shut
      T.st = 10;
      if (T.x < 0 ? run.cx <= 0 : run.cx > 0) { if (lose(run, Math.min(run.count, Math.max(WALL_MIN, div(run.count, 3))), T, ev, 'smash')) return true; }
    }
  }
  let k = 0;
  for (const T of run.things) if (T.st < 10 && T.y - run.y > -9000 && T.y - run.y < AHEAD + 1000) run.things[k++] = T;
  run.things.length = k;
  return false;
}
/** ONE tick. `ev` (a list, or none) takes what happened (docs/botblitz.md "THE EVENTS"): gate · up · down · trade · burst · lift · stomp · smash · warn ·
 *  gone · stray · special · spent · volley · boom · out */
export function step(run, ev = null) {
  if (run.st !== ST_RUN) return;
  run.t++;
  run.cx = clampX(run.x, run.count);
  run.y += SPEED;
  bring(run);
  fire(run, ev); specials(run, ev);
  if (things(run, ev)) return;
  run.cx = clampX(run.x, run.count);
  while (run.rows.length && run.y >= run.rows[0].y) {
    // THE GATE IS TAKEN BY THE CENTRE: left of the middle — or exactly on it — is the left gate
    const R = run.rows.shift();
    if (!R.l) continue;
    const side = run.cx > 0 ? 1 : 0, g = side ? R.r : R.l, from = run.count;
    run.gate++;
    if (g.shut) { say(ev, { k: 'gate', i: R.i, side, op: g.op, n: g.n, from, to: from, shut: 1 }); continue; }
    if (g.op === GUN) { run.gun = g.n; for (const r of run.rows) { gateFor(run, r.l); gateFor(run, r.r); } }
    const to = applyGate(from, g.op, g.n);
    run.count = to;
    if (to > run.peak) run.peak = to;
    say(ev, { k: 'gate', i: R.i, side, op: g.op, n: g.n, from, to });
    if (to < 1) { out(run, g.op, ev); return; }
    run.cx = clampX(run.x, to);
  }
  if (run.t >= CEILING) run.st = ST_CEILING;
}
/** the state as one uint32 (FNV-1a over its numbers): the golden runs + the replay's proof */
export function hashOf(run) {
  let h = 0x811c9dc5;
  const eat = v => { for (let s = 0; s < 32; s += 8) { h ^= (v >>> s) & 255; h = Math.imul(h, 0x01000193); } };
  for (const v of [run.t, run.y, run.x, run.cx, run.count, run.peak, run.gate, run.st, run.by, run.gun, run.sp, run.spT, run.rkT, run.kills, run.ups]) eat(v);
  for (const v of run.rk) eat(v);
  for (const r of run.rows) for (const g of [r.l, r.r]) if (g) { eat(g.op); eat(g.n); eat(g.fill); eat(g.done); eat(g.shut); }
  for (const T of run.things) for (const v of [T.id, T.k, T.y, T.x, T.hp, T.st, T.tm, T.ax, T.got, T.acc, T.turn]) eat(v);
  return h >>> 0;
}
/** what a finished (or stopped) run was */
export const resultOf = run => ({ seed: run.seed, ticks: run.t, gates: run.gate, count: run.count, peak: run.peak, gun: run.gun, kills: run.kills, ups: run.ups, by: run.by, st: run.st, hash: hashOf(run) });
/** THE REPLAY: the seed + the log ([tick, x] change events) → the same run. `at(run)` is told every tick; `until` stops it there */
export function replay({ seed, log = [], count = START, gun = 0, special = 0, until = CEILING, at = null }) {
  const run = createRun({ seed, count, gun, special });
  let k = 0;
  while (run.st === ST_RUN && run.t < until) {
    while (k < log.length && log[k][0] <= run.t) steer(run, log[k++][1]);
    step(run);
    if (at) at(run);
  }
  return run;
}
