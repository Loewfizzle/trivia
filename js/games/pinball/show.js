// PINBALL — THE SHOW (docs/pinball.md "THE SHOW"): what every event of the game sets off, and how every lamp stands at every moment. It reads the game, it never changes it. Everything here is set off by what the player did;
// only a jackpot or more may light the whole table; in normal play nothing on the floor blinks but the arrow he has to hit (twice a second; the beam's four times).
import { EV, IN_HOLE, BEAM, LIFT, JACKS, SUPER, ESCAPE, PLAY, needs } from './engine.js';
import { RAILS } from './table.js';
import { RAIL_LINES } from './table.js';
import { U } from './kit.js';
import { G } from './build.js';
import { LAMPS, LANE_LAMPS, RUNWAYS } from './places.js';
import { PAD_LAMPS } from './pad-lamps.js';
import { PX, PZ } from './shapes.js';
import { SHIP_AT } from './saucer.js';

const GUNS = [[PX(19), 104, PZ(33.6)], [PX(74), 104, PZ(33.6)], [PX(38.5), 26, PZ(41.4)]];   // (where each laser comes from: the hoop over a ramp's crest, beside the targets)
const RUN_OF = [1, 6, 0, 5];   // (the four shots → their runways: left ramp, right loop, left loop, right ramp)
export const LONG = Object.freeze({ run: 0.3, jackpot: 1.2, super: 2.5, lost: 0.5, side: 0.6, multi: 0.9, saved: 0.45 });

export function createShow({ lamps, fx, moving, clamps, saucer, lines, calm }) {
  const T = { run: new Float32Array(7).fill(9), jackpot: 9, super: 9, lost: 9, multi: 9, saved: 9, side: 9, free: 9, land: 9, hole: 9, skill: 9, kick: 9, lane: new Float32Array(3).fill(9), clamp: 9 }, E = { room: 1, cyan: 0, lit: new Float32Array(6) }, grp = lines.uniforms.uG.value, run = lines.uniforms.uRun.value, side = [0, 0, 0]; let lostNow = false, clock = 0;
  const tick = dt => { for (const k in T) { if (typeof T[k] === 'number') T[k] += dt; else for (let i = 0; i < T[k].length; i++) T[k][i] += dt; } };
  /** what a step of the game says */
  function hear(ev) {
    for (const [w, a, b] of ev) {
      if (w === EV.BUMPER) { moving.hit('bumper', a); const p = moving.bumpers[a], q = moving.bumpers[(a + 1 + (Math.floor(clock * 60) & 1)) % 3]; fx.arc([p.x, 18, p.z], [q.x, 18, q.z], 0.13); fx.glow(p.x, 30, p.z + 8, 70, [1.3, 0.5, 0.45], 0.1); }
      else if (w === EV.SLING) { moving.hit('sling', a); const s = moving.slings[a]; fx.glow(s.x, 24, s.z, 55, [0.3, 0.75, 0.85], 0.12); }
      else if (w === EV.TARGET) { moving.hit('target', a); const t = moving.targets[a]; fx.glow(t.o.position.x, 18, t.z + 14, 48, [1.1, 0.5, 0.45], 0.16); fx.burst(t.o.position.x, 14, t.z + 6, { n: 9, v: 260, up: 0.5, life: 0.22, dir: [0, 0.5] }); }
      else if (w === EV.SHOT) { T.run[RUN_OF[a]] = 0; }
      else if (w === EV.CLAMP) laserAt(a, b);
      else if (w === EV.MULTI) T.multi = 0; else if (w === EV.JACKPOT) { T.jackpot = 0; cheerLight([0.15, 1.2, 1.5]); } else if (w === EV.SUPER) { T.super = 0; cheerLight([0.4, 1.6, 1.6]); fx.burst(SHIP_AT.x, 110, SHIP_AT.z + 20, { n: 190, v: 900, up: 0.9, hot: 0, life: 0.5 }); fx.burst(SHIP_AT.x, 100, SHIP_AT.z + 30, { n: 150, v: 760, up: 0.7, hot: 2, life: 0.5 }); }
      else if (w === EV.FREE) { T.free = 0; fx.burst(SHIP_AT.x, 50, SHIP_AT.z + 40, { n: 120, v: 620, up: 0.3, hot: 0, life: 0.45 }); fx.glow(SHIP_AT.x, 40, SHIP_AT.z + 60, 150, [0.2, 1.2, 1.4], 0.5); }
      else if (w === EV.LAND || w === EV.LOCK) { T.land = 0; for (let k = 0; k < 3; k++) { if (w === EV.LOCK && k !== 2) continue; const c = clamps.list[k]; clamps.shut(k); fx.burst(c.x, c.rim + 6, c.z + 10, { n: 26, v: 380, up: 0.6, life: 0.3 }); fx.flash(c.x, c.rim + 8, c.z + 12, 34, [1, 0.95, 0.7], 0.12); } fx.glow(SHIP_AT.x, 90, SHIP_AT.z + 70, 90, [1, 0.95, 0.75], 0.18); }
      else if (w === EV.SAVED) { T.saved = 0; fx.glow(PX(96.2), 40, PZ(90), 60, [0.15, 1, 1.25], 0.4); } else if (w === EV.DRAIN) { if (!b) lostNow = true; } else if (w === EV.HOLE || w === EV.KICK) { T.hole = 0; fx.glow(PX(49), 14, PZ(41), 42, [0.2, 0.95, 1.15], 0.3); } else if (w === EV.SKILL) T.skill = 0; else if (w === EV.LANE) T.lane[a] = 0;
      else if (w === EV.KICKBACK) { T.kick = 0; fx.glow(PX(a ? 87.5 : 5.5), 20, PZ(89), 50, [0.3, 1.1, 0.5], 0.25); }
    }
  }
  const cheerLight = c => fx.glow(PX(46.5), 260, PZ(45), 330, c, 0.6);
  /** A CLAMP HIT: the laser, then hot streaks, falling bolts, smoke for a moment, the ship's side lit for 0.6 s, the ship thrown toward its free side */
  function laserAt(k, cut) {
    const c = clamps.list[k], n = cut ? 1 : 0.55, to = [c.x + (k === 0 ? 8 : k === 1 ? -8 : 0), c.rim + 10, c.z + (k === 2 ? 14 : 10)]; fx.laser(GUNS[k], to, 0.36); clamps.hit(k, cut); fx.burst(to[0], to[1], to[2], { n: Math.round(230 * n), v: 1050, up: 0.7, life: 0.5, wide: 1.1 }); fx.burst(to[0], to[1], to[2], { n: Math.round(130 * n), v: 520, up: 0.9, life: 0.48 }); fx.burst(GUNS[k][0], GUNS[k][1], GUNS[k][2], { n: 30, v: 420, up: 0.5, hot: 2, life: 0.25 });
    fx.flash(to[0], to[1], to[2], 46, [0.95, 0.9, 0.6], 0.16); fx.flash(GUNS[k][0], GUNS[k][1], GUNS[k][2], 26, [0.2, 1, 0.35], 0.34); fx.smoke(to[0], to[1], to[2] + 4, cut ? 9 : 5, 30); if (cut) fx.debris(to[0], to[1], to[2], 6); fx.glow(to[0], to[1] + 14, to[2] + 22, 105, [1.15, 1.1, 0.6], LONG.side); fx.glow((GUNS[k][0] + to[0]) / 2, to[1], (GUNS[k][2] + to[2]) / 2, 120, [0.05, 0.75, 0.15], 0.34); T.side = 0; T.clamp = 0; side[0] = k === 0 ? 1 : k === 1 ? -1 : 0; side[1] = k === 2 ? -1 : 0; side[2] = cut ? 1 : 0.4;
  }
  const ease = (v, to, k) => v + (to - v) * Math.min(1, k), bell = (x, w) => { const q = x / w; return q > -1 && q < 1 ? (1 - q * q) * (1 - q * q) : 0; };
  /** every lamp, every line of light: read from the game, so a game laid down anywhere shows right */
  function update(g, dt, attract, words = false) {
    clock += dt; tick(dt); const t = clock; if (lostNow) { lostNow = false; if (!g.balls.some(b => b.ph === PLAY)) T.lost = 0; }
    const lift = g.mode === LIFT && !attract, esc = g.mode === ESCAPE, jack = T.jackpot < LONG.jackpot, sup = T.super < LONG.super, big = jack || sup, et = g.et / 480;
    // the table's own light: half in the lift, a little less at the start card's show, dark for a moment when the ball is lost
    const room = lift ? 0.5 : T.lost < 1.1 ? 0.62 : 1; E.room = ease(E.room, room, dt / (room < E.room ? 0.09 : 0.16)); U.uRoom.value = E.room; const wash = sup ? Math.min(1, (LONG.super - T.super) / 0.5) * (calm ? 0.7 : 0.62 + 0.38 * Math.sin(t * 17)) : jack ? Math.min(1, (LONG.jackpot - T.jackpot) / 0.4) * (calm ? 0.7 : 0.86 + 0.14 * Math.sin(t * 15)) : 0; { const k = sup ? 1.6 : 1.45; U.uWash.value.set((sup ? 0.16 : 0.03) * wash, 0.42 * wash * k, 0.52 * wash * k); };
    const N = g.over || attract ? 0 : needs(g), slow = calm ? 1 : Math.cos(t * Math.PI * 4) > -0.1 ? 1 : 0.46, fast = calm ? 1 : Math.cos(t * Math.PI * 8) > 0 ? 1 : 0.42, jacks = g.mode === JACKS, WHITE = lamps.WHITE, CYAN = lamps.CYAN; U.uSweep.value = (t * 0.55) % (Math.PI * 2);
    // (the rows of a show: how bright a lamp is by its place down the table, 0 = far, 1 = near)
    const show = (y, x, i) => { if (attract) { const c = t % 4; return Math.max(bell(y - (1.25 - c * 1.1), 0.16), c > 1.3 ? bell(y - ((c - 1.3) * 1.1 - 0.1), 0.16) : 0, 0.12); } if (sup) return ((i * 7 + Math.floor(t * 14)) % 3 === 0 ? 1 : 0.25); if (jack) return 0.35 + 0.65 * (Math.sin(y * 16 - t * 22) > 0 ? 1 : 0); if (T.multi < LONG.multi) return bell(y - 0.2 - T.multi * 1.1, 0.16); if (esc) return ((Math.floor(y * 14 - t * 16) % 4 + 4) % 4 === 0 ? 1 : 0.06); return -1; };
    const out = y => (T.lost < LONG.lost ? (y * LONG.lost < T.lost ? 0 : 1) : T.lost < 1.1 ? 0 : 1);
    for (let i = 0; i < LAMPS.length; i++) { const l = LAMPS[i], y = l.y / 1120, need = l.bit >= 0 && (N >> l.bit) & 1, beam = l.bit === 5, r = T.run[l.run], at = r / LONG.run * (l.of + 1.5) - 1; let k = show(y, l.x, i), c = big || esc || beam || lift || T.multi < LONG.multi ? CYAN : WHITE; if (k < 0) { k = need ? 0.62 : 0.03; if (jacks) c = CYAN; if (l.bit < 0 && !need) k = 0.06; } if (r < LONG.run + 0.25) k = Math.max(k, bell(at - l.n, 1.8) * 1.2); if (words && y > 0.525 && y < 0.67) k *= 0.1; lamps.set(lamps.run[i], k * out(y), c); }
    for (let k = 0; k < 6; k++) { const need = (N >> k) & 1, y = k === 1 || k === 2 ? 0.43 : 0.48, s = show(y, 0, k * 5); lamps.set(lamps.arrow[k], (need ? (k === 5 ? fast : slow) * 1.12 : s > 0 ? s * 0.55 : 0) * out(y), k === 5 || jacks || big ? CYAN : WHITE); }
    for (let k = 0; k < 3; k++) { const s = show(0.13, 0, k * 4), on = g.skillOn && g.skill === k && !g.over && !attract; lamps.set(lamps.lane[k], out(0.15) * (on ? 1 : T.lane[k] < 0.3 || (T.skill < 0.8 && Math.floor(t * 12) % 2) ? 1.1 : s > 0 ? s * 0.5 : 0), WHITE); }
    for (let i = 0; i < PAD_LAMPS.length; i++) { const s = show(PAD_LAMPS[i][1] / 1120, 0, i); lamps.set(lamps.pad[i], s >= 0 ? 0.2 + s * 0.8 : 0.32 + (lift ? 0.5 * bell(((t * 1.6 + i / PAD_LAMPS.length) % 1) - 0.5, 0.2) : 0), big || esc || lift ? CYAN : lamps.PALE); }
    // the lines of light
    const base = (attract ? 0.5 : T.lost < LONG.lost + 0.4 ? 0.12 : lift ? 0.2 : 0.32) + (big ? 0.3 + 0.15 * Math.sin(t * 20) : 0); grp[G.wall] = ease(grp[G.wall], base, dt / 0.06); grp[G.deck] = grp[G.wall] * 0.9; grp[G.apron] = grp[G.wall] * 0.6; grp[G.lane] = 0.55 + (big ? 0.5 : 0); grp[G.pocket] = ease(grp[G.pocket], g.pocket ? 1.25 : 0.1, dt / 0.06); grp[G.hole] = g.balls.some(b => b.hk === IN_HOLE) ? 0.04 : 0.5 + 0.9 * Math.max(0, 1 - T.hole / 0.6);
    for (const [q, b, r] of [[G.rampL, 1, 1], [G.rampR, 8, 5]]) { const need = N & b; grp[q] = ease(grp[q], (need ? 1.1 : 0.42) * (lift ? 0.5 : 1) + (big ? 0.5 : 0), dt / 0.05); run[q] = T.run[r] < 0.4 ? T.run[r] / 0.3 : 9; } grp[G.railL] = grp[G.railR] = 0; run[G.railL] = run[G.railR] = 9; for (const b of g.balls) if (b.ph === PLAY && b.lay === RAILS) { const P = RAIL_LINES[b.side]; run[b.side ? G.railR : G.railL] = b.s / 480 / P[P.length - 1][3]; }
    return { lift, big, esc, et, sup, jack };
  }
  return { hear, update, T, side, get room() { return E.room; } };
}
export { RUNWAYS, LANE_LAMPS };
