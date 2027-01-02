// PINBALL — THE BOTS + THE SHOT MAP (docs/pinball.md "THE PROOF"). PURE. They play through the same presses a finger makes; their dice are their own, never the game's.
import { createGame, step, press, plunge, READY, PULLING, PLAY, BEAM, EV } from './engine.js';
import { FINE, rd, roll, seedOf } from './num.js';
import { HZ, PLUNGE } from './tuning.js';
import { X, Y, PIVOT, FLOOR } from './table.js';

export const copyOf = g => ({ ...g, flip: g.flip.map(f => ({ ...f })), balls: g.balls.map(b => ({ ...b })), ev: [], next: [], log: [], clamp: [...g.clamp], made: [...g.made], lost: [...g.lost], hits: { ...g.hits } });
const SIDE = ['l', 'r'];
/** the game's ball laid down at (x %, y %), rolling (m/s) */
export function lay(g, x, y, vx = 0, vy = 0, b = g.balls[0]) { g.phase = b.ph = PLAY; b.lane = 0; b.lay = FLOOR; b.hk = 0; b.x = X(x) * FINE; b.y = Y(y) * FINE; b.vx = rd(vx * 1e6); b.vy = rd(vy * 1e6); return b; }
/** a game with its ball held still on a raised flipper (beam = every clamp is cut, the beam is open) */
export function cradle(k, seed = 'cradle', bounce = 'calm', beam = false) {
  const g = createGame(seed, { practice: true, bounce }), b = lay(g, k ? 93 - 20 : 20, 83); void b; g.kickback = 0; g.skillOn = 0; if (beam) { g.clamp = [0, 0, 0]; g.mode = BEAM; g.pocket = 1; } press(g, SIDE[k], 1); for (let i = 0; i < 6 * HZ; i++) step(g); return g;
}
/** a flip at `wait` steps after the cradle is let go → what it makes: { shot, v, turn (degrees right of straight up), x0 } */
export function flipAfter(base, k, wait) {
  const g = copyOf(base), b = g.balls[0], S = SIDE[k]; press(g, S, 0); for (let i = 0; i < wait; i++) { step(g); if (b.y / FINE > Y(96)) return null; } const at = Math.abs(b.x / FINE - PIVOT[k][0]) / 1000; press(g, S, 1);
  let v = 0, turn = 0, out = { shot: '', v: 0, turn: 0, at, x: null, touched: 0, path: [] }; for (let i = 0; i < 5 * HZ; i++) {
    step(g); if (i === 30) { v = Math.sqrt(b.vx * b.vx + b.vy * b.vy) / 1e6; turn = Math.atan2(b.vx, -b.vy) * 180 / Math.PI; out.v = v; out.turn = turn; }
    out.path.push([b.x / FINE / 1000, b.y / FINE / 1000]); if (i > 6 && b.y / FINE > Y(60) ) for (const e of g.ev) if (e[0] === EV.WALL || e[0] === EV.SLING) out.touched = 1;
    for (const e of g.ev) { if (e[0] === EV.SHOT) { out.shot = ['lr', 'rl', 'll', 'rr'][e[1]]; return out; } if (!out.shot && e[0] === EV.TARGET) { out.shot = `t${e[1]}`; return out; } if (e[0] === EV.CAUGHT || e[0] === EV.HOLE || e[0] === EV.BUMPER) { out.shot = e[0] === EV.CAUGHT ? 'beam' : e[0] === EV.HOLE ? 'hole' : 'bumpers'; return out; } }
    if (i > 60 && b.vy > 0 && b.y / FINE > Y(62)) break;
  } return out;
}
/** every step a ball rolling off a cradle can be hit → a list of windows [{ shot, from, to, ms }] + the raw list */
export function shotMap(k, bounce = 'calm', beam = false) {
  const base = cradle(k, 'cradle', bounce, beam), raw = []; for (let w = 1; w < 900; w++) { const r = flipAfter(base, k, w); if (!r) break; raw.push({ w, ...r }); }
  const runs = []; for (const r of raw) { const l = runs[runs.length - 1]; if (l && l.shot === r.shot) { l.to = r.w; l.n++; } else runs.push({ shot: r.shot, from: r.w, to: r.w, n: 1 }); }
  return { raw, runs: runs.map(r => ({ ...r, ms: r.n * 1000 / HZ })) };
}

// ---- THE PLAYERS: bot.act(g) before every step
/** the plunger, the same for both: a pull of a length of its own */
function pull(g, B) { if (g.phase === READY) { if (B.rest-- <= 0) { plunge(g, 1); B.hold = rd(HZ * PLUNGE.full * (0.18 + 0.82 * B.rnd())); } } else if (g.phase === PULLING) { if (B.hold-- <= 0) { plunge(g, 0); B.rest = HZ / 2; } } else return false; return true; }
const diceOf = seed => { let s = seedOf(`bot ${seed}`); return () => { s = roll(s); return s / 2147483647; }; };
/** the balls a flipper may soon meet: on the floor, not on their way from the plunger; the lowest first */
const near = g => g.balls.filter(b => b.ph === PLAY && b.lay === FLOOR && !b.lane).sort((a, b) => b.y - a.y);
/** THE MASHER: once a ball is in the lower half it hammers the two sides, without looking */
export function createMasher(seed) {
  const B = { rnd: diceOf(seed), rest: HZ / 2, hold: 0, off: [0, 0], next: 0 };
  B.act = g => { if (pull(g, B)) return; for (const k of [0, 1]) if (B.off[k] && g.t >= B.off[k]) { B.off[k] = 0; press(g, SIDE[k], 0); }
    if (g.t < B.next) return; const b = near(g)[0]; if (!b || b.y / FINE < Y(66)) return; const d = B.rnd(), L = rd(HZ * (0.07 + 0.09 * B.rnd())); for (const k of [0, 1]) if (d < 0.4 ? k === 0 : d < 0.8 ? k === 1 : true) { press(g, SIDE[k], 1); B.off[k] = g.t + L; } B.next = g.t + L + rd(HZ * (0.04 + 0.16 * B.rnd())); };
  return B;
}
const gone = g => g.lost.length + g.saves + g.gone;
/** what comes of a press now for the ball `id` → 0 lost … 10 a shot that is needed (a white arrow) */
function trial(g, k, id) {
  const c = copyOf(g), S = SIDE[k], n = gone(c); press(c, S, 1); let up = 0;
  for (let i = 0; i < 520; i++) {
    if (i === 48) press(c, S, 0); step(c); if (gone(c) > n) return up ? 2 : 0;
    for (const e of c.ev) { if (e[0] === EV.CAUGHT) return 10; if (e[0] === EV.SHOT) return e[2] ? 10 : 6; if (e[0] === EV.TARGET) return e[3] ? 9 : 4; if (e[0] === EV.HOLE) return 6; }
    const b = c.balls.find(o => o.id === id); if (!b) return 2; if (!up && b.vy < 0 && b.y / FINE < Y(62)) up = 1; if (up && b.vy > 0 && b.y / FINE > Y(70)) break;
  } return up ? 3 : 1;
}
/** THE AIMER: looks where the ball will be, tries the presses in its head, takes the best place in the middle of a window, and is then off by up to `off` seconds either way. With two balls it looks after the lowest one */
export function createAimer(seed, { off = 0.03 } = {}) {
  const B = { rnd: diceOf(seed), rest: HZ / 2, hold: 0, plan: null, think: 0, off: [0, 0], heldAt: 0 };
  const best = (g, ks, id, from, lo, hi) => { let out = null; const A2 = ks.map(() => []), c = copyOf(g), n = gone(c); if (from) press(c, SIDE[ks[0]], 0);
    for (let d = 0, dead = false; d <= hi; d++) { if (d >= lo && (d - lo) % 4 === 0) ks.forEach((k, i) => A2[i].push(dead ? 0 : trial(c, k, id))); if (!dead) { step(c); dead = gone(c) > n || c.phase !== PLAY; } }
    ks.forEach((k, j) => { const A = A2[j]; for (let i = 0; i < A.length; i++) { const v = A[i] * 2 + (A[i - 1] ?? 0) + (A[i + 1] ?? 0) + ((A[i - 2] ?? 0) + (A[i + 2] ?? 0)) / 2; if (!out || v > out.v) out = { v, k, at: g.t + lo + i * 4 }; } }); return out; };
  B.act = g => {
    if (pull(g, B)) { for (const k of [0, 1]) if (g.flip[k].on) press(g, SIDE[k], 0); B.plan = null; return; } if (g.phase !== PLAY) return;
    for (const k of [0, 1]) if (B.off[k] && g.t >= B.off[k]) { B.off[k] = 0; press(g, SIDE[k], 0); }
    const P = B.plan; if (P) { if (g.t >= P.at) { B.plan = null; press(g, SIDE[P.k], 1); B.off[P.k] = g.t + rd(HZ * 0.11); B.think = g.t + 40; } return; } if (g.t < B.think) return; const L = near(g); if (!L.length) return;
    const held = g.flip[0].on && !B.off[0] ? 0 : g.flip[1].on && !B.off[1] ? 1 : -1, err = () => rd((B.rnd() * 2 - 1) * off * HZ), sideOf = b => (b.x / FINE < X(46.5) ? 0 : 1), low = b => b.y / FINE > Y(72) && b.vy > 0;
    if (held >= 0) {
      const b = L.find(o => sideOf(o) === held && o.y / FINE > Y(74)), o = L.find(q => q !== b && low(q));
      if (o) { const q = best(g, [1 - held], o.id, false, 4, 120); B.think = g.t + 24; if (q && q.v > 2) B.plan = { k: q.k, at: Math.max(g.t + 1, q.at + err()) }; if (g.t > B.heldAt + 4 * HZ) press(g, SIDE[held], 0); return; }
      if (!b) { press(g, SIDE[held], 0); return; } const sp = Math.abs(b.vx) + Math.abs(b.vy);
      if (sp < 30000 && b.y / FINE > Y(80)) { const q = best(g, [held], b.id, true, 60, 300); press(g, SIDE[held], 0); B.plan = { k: held, at: Math.max(g.t + 30, q.at + err()) }; } else if (g.t > B.heldAt + 2.5 * HZ) press(g, SIDE[held], 0); return;
    }
    const b = L.find(low); if (!b) return; B.think = g.t + 36;
    // (a slow one beside a flipper is caught: held up, it comes to rest)
    const k = sideOf(b), sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy), side = k ? b.x / FINE > X(66) : b.x / FINE < X(27); if (side && b.y / FINE > Y(78) && sp < 900000) { press(g, SIDE[k], 1); B.heldAt = g.t; return; }
    const q = best(g, [0, 1], b.id, false, 4, 200); if (q && q.v > 2) B.plan = { k: q.k, at: Math.max(g.t + 1, q.at + err()) };
  };
  return B;
}
/** a whole game with a bot at the flippers (`most` steps at most); watch(g) after every step */
export function playOut(seed, bot, { most = 900 * HZ, watch = null, practice = false, bounce = 'calm' } = {}) { const g = createGame(seed, { practice, bounce }); while (!g.over && g.t < most) { bot.act(g); step(g); if (watch) watch(g); } return g; }
