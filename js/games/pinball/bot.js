// PINBALL — THE BOTS + THE SHOT MAP (docs/pinball.md "THE PROOF"). PURE. They play through the same presses a finger makes; their dice are their own, never the game's.
import { createGame, step, press, plunge, READY, PULLING, PLAY, EV } from './engine.js';
import { FINE, rd, roll, seedOf } from './num.js';
import { HZ, PLUNGE } from './tuning.js';
import { X, Y, PIVOT, FLOOR } from './table.js';

export const copyOf = g => ({ ...g, flip: g.flip.map(f => ({ ...f })), balls: g.balls.map(b => ({ ...b })), ev: [], next: [], log: [], made: [...g.made], lost: [...g.lost], hits: { ...g.hits } });
const SIDE = ['l', 'r'];
/** a game with its ball held still on a raised flipper */
export function cradle(k, seed = 'cradle', bounce = 'calm') {
  const g = createGame(seed, { practice: true, bounce }), b = g.balls[0]; g.phase = PLAY; b.lane = 0; g.kickback = 0; g.skillOn = 0; b.x = X(k ? 93 - 20 : 20) * FINE; b.y = Y(83) * FINE; press(g, SIDE[k], 1); for (let i = 0; i < 6 * HZ; i++) step(g); return g;
}
/** a flip at `wait` steps after the cradle is let go → what it makes: { shot, v, turn (degrees right of straight up), x0 } */
export function flipAfter(base, k, wait) {
  const g = copyOf(base), b = g.balls[0], S = SIDE[k]; press(g, S, 0); for (let i = 0; i < wait; i++) { step(g); if (b.y / FINE > Y(96)) return null; } const at = Math.abs(b.x / FINE - PIVOT[k][0]) / 1000; press(g, S, 1);
  let v = 0, turn = 0, out = { shot: '', v: 0, turn: 0, at, x: null, touched: 0, path: [] }; for (let i = 0; i < 5 * HZ; i++) {
    step(g); if (i === 30) { v = Math.sqrt(b.vx * b.vx + b.vy * b.vy) / 1e6; turn = Math.atan2(b.vx, -b.vy) * 180 / Math.PI; out.v = v; out.turn = turn; }
    out.path.push([b.x / FINE / 1000, b.y / FINE / 1000]); if (i > 6 && b.y / FINE > Y(60) ) for (const e of g.ev) if (e[0] === EV.WALL || e[0] === EV.SLING) out.touched = 1;
    for (const e of g.ev) { if (e[0] === EV.SHOT) { out.shot = ['lr', 'rl', 'll', 'rr'][e[1]]; return out; } if (!out.shot && e[0] === EV.TARGET) { out.shot = `t${e[1]}`; return out; } if (e[0] === EV.BUMPER) { out.shot = 'bumpers'; return out; } }
    if (i > 60 && b.vy > 0 && b.y / FINE > Y(62)) break;
  } return out;
}
/** every step a ball rolling off a cradle can be hit → a list of windows [{ shot, from, to, ms }] + the raw list */
export function shotMap(k, bounce = 'calm') {
  const base = cradle(k, 'cradle', bounce), raw = []; for (let w = 1; w < 900; w++) { const r = flipAfter(base, k, w); if (!r) break; raw.push({ w, ...r }); }
  const runs = []; for (const r of raw) { const l = runs[runs.length - 1]; if (l && l.shot === r.shot) { l.to = r.w; l.n++; } else runs.push({ shot: r.shot, from: r.w, to: r.w, n: 1 }); }
  return { raw, runs: runs.map(r => ({ ...r, ms: r.n * 1000 / HZ })) };
}

// ---- THE PLAYERS: bot.act(g) before every step
/** the plunger, the same for both: a pull of a length of its own */
function pull(g, B) { if (g.phase === READY) { if (B.rest-- <= 0) { plunge(g, 1); B.hold = rd(HZ * PLUNGE.full * (0.18 + 0.82 * B.rnd())); } } else if (g.phase === PULLING) { if (B.hold-- <= 0) { plunge(g, 0); B.rest = HZ / 2; } } else return false; return true; }
const diceOf = seed => { let s = seedOf(`bot ${seed}`); return () => { s = roll(s); return s / 2147483647; }; };
/** THE MASHER: once the ball is in the lower half it hammers the two sides, without looking */
export function createMasher(seed) {
  const B = { rnd: diceOf(seed), rest: HZ / 2, hold: 0, off: [0, 0], next: 0 };
  B.act = g => { if (pull(g, B)) return; const b = g.balls[0]; for (const k of [0, 1]) if (B.off[k] && g.t >= B.off[k]) { B.off[k] = 0; press(g, SIDE[k], 0); }
    if (!b || b.lay !== FLOOR || b.y / FINE < Y(66) || b.lane || g.t < B.next) return; const d = B.rnd(), L = rd(HZ * (0.07 + 0.09 * B.rnd())); for (const k of [0, 1]) if (d < 0.4 ? k === 0 : d < 0.8 ? k === 1 : true) { press(g, SIDE[k], 1); B.off[k] = g.t + L; } B.next = g.t + L + rd(HZ * (0.04 + 0.16 * B.rnd())); };
  return B;
}
/** what comes of a press now → 0 lost … 10 the lit shot */
function trial(g, k) {
  const c = copyOf(g), b = c.balls[0], made = c.made.slice(), S = SIDE[k], n = c.lost.length + c.saves; press(c, S, 1); let up = 0;
  for (let i = 0; i < 520; i++) { if (i === 48) press(c, S, 0); step(c); if (c.lost.length + c.saves > n || c.phase !== PLAY) return up ? 2 : 0; for (let j = 0; j < 4; j++) if (c.made[j] > made[j]) return j === g.lit ? 10 : 6; if (!up && b.vy < 0 && b.y / FINE < Y(62)) up = 1; if (up && b.vy > 0 && b.y / FINE > Y(70)) break; } return up ? 3 : 1;
}
/** THE AIMER: looks where the ball will be, tries the presses in its head, takes the best place in the middle of a window, and is then off by up to `off` seconds either way */
export function createAimer(seed, { off = 0.03 } = {}) {
  const B = { rnd: diceOf(seed), rest: HZ / 2, hold: 0, plan: null, think: 0, off: [0, 0] };
  const best = (g, ks, from, lo, hi) => { let out = null; const A2 = ks.map(() => []), c = copyOf(g), n = c.lost.length + c.saves; if (from) press(c, SIDE[ks[0]], 0);
    for (let d = 0, dead = false; d <= hi; d++) { if (d >= lo && (d - lo) % 4 === 0) ks.forEach((k, i) => A2[i].push(dead ? 0 : trial(c, k))); if (!dead) { step(c); dead = c.lost.length + c.saves > n || c.phase !== PLAY; } }
    for (const k of ks) { const A = A2[ks.indexOf(k)]; for (let i = 0; i < A.length; i++) { const v = A[i] * 2 + (A[i - 1] ?? 0) + (A[i + 1] ?? 0) + ((A[i - 2] ?? 0) + (A[i + 2] ?? 0)) / 2; if (!out || v > out.v) out = { v, k, at: g.t + lo + i * 4 }; } } return out; };
  B.act = g => {
    if (pull(g, B)) { for (const k of [0, 1]) if (g.flip[k].on) press(g, SIDE[k], 0); B.plan = null; return; } const b = g.balls[0]; if (!b || g.phase !== PLAY) return;
    for (const k of [0, 1]) if (B.off[k] && g.t >= B.off[k]) { B.off[k] = 0; press(g, SIDE[k], 0); }
    const P = B.plan; if (P) { if (g.t >= P.at) { B.plan = null; press(g, SIDE[P.k], 1); B.off[P.k] = P.keep ? 0 : g.t + rd(HZ * 0.11); B.think = g.t + 40; } return; } if (b.lay !== FLOOR || b.lane || g.t < B.think) return;
    const held = g.flip[0].on && !B.off[0] ? 0 : g.flip[1].on && !B.off[1] ? 1 : -1, y = b.y / FINE, err = () => rd((B.rnd() * 2 - 1) * off * HZ);
    if (held >= 0) { const sp = Math.abs(b.vx) + Math.abs(b.vy); if (sp < 30000 && y > Y(80)) { const q = best(g, [held], true, 60, 300); press(g, SIDE[held], 0); B.plan = { k: held, at: Math.max(g.t + 30, q.at + err()) }; } else if (g.t > B.heldAt + 2.5 * HZ || y < Y(74)) press(g, SIDE[held], 0); return; }
    if (y < Y(72) || b.vy <= 0) return; B.think = g.t + 36;
    // (a slow one beside a flipper is caught: held up, it comes to rest)
    const k = b.x / FINE < X(46.5) ? 0 : 1, sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy); const side = k ? b.x / FINE > X(66) : b.x / FINE < X(27); if (side && y > Y(78) && sp < 900000) { press(g, SIDE[k], 1); B.heldAt = g.t; return; }
    const q = best(g, [0, 1], false, 4, 200); if (q && q.v > 2) B.plan = { k: q.k, at: Math.max(g.t + 1, q.at + err()) };
  };
  return B;
}
/** a whole game with a bot at the flippers (`most` steps at most); watch(g) after every step */
export function playOut(seed, bot, { most = 900 * HZ, watch = null, practice = false, bounce = 'calm' } = {}) { const g = createGame(seed, { practice, bounce }); while (!g.over && g.t < most) { bot.act(g); step(g); if (watch) watch(g); } return g; }
