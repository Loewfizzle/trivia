// THE ALIEN RUNNER — WHERE THINGS STAND THAT ARE NO PROPS (docs/alienrun.md "THE FLIGHT", "THE SOUNDS"): read by the picture (flight.js, view.js) and by the ears (ears.js), so both say the same. Pure.
import { M, FLIGHT, NY, TS, BEAM, KINDS, STAGES } from './tuning.js';
import { SEG, TRIP_LEN } from './course.js';

/** the station's place, in meters into the stage: its mouth just behind the last satellite, its exit just behind the last door (without rows, an empty road: where they would be) */
export function stationOf(course, out = {}) {
  const len = SEG[FLIGHT].len / M; let s = -1, d = -1;
  for (const r of course.rows || []) if (r.s === FLIGHT) { const m = ((r.d % TRIP_LEN) - SEG[FLIGHT].from) / M; if (/[sS]/.test(r.l)) s = m; else if (/[lhm]/.test(r.l)) d = m; }
  out.course = course; out.m0 = (s < 0 ? len * 0.285 : s) + 9; out.m1 = Math.max(out.m0 + 60, (d < 0 ? len * 0.53 : d) + 3); return out;
}
/** a station door is shut this long before he is there (s) */
export const SHUT = 1.65;
/** the crash: he touches the ground, he leaps out (shares of the stage; OUT = engine.js#flying) */
export const DOWN = 0.15, OUT = 0.4;
/** a rock this near to him sideways as it goes by makes the force field flare (m) */
export const CLOSE = 2.9;

// ---------------------------------------------------------------- NEW YORK (R8; drawn by city.js): meters from its start (below 0 = still in the barn)
const LEN = SEG[NY].len / M, END = (SEG[BEAM].to - SEG[NY].from) / M, clamp = x => Math.max(0, Math.min(1, x)), smooth = x => { const u = clamp(x); return u * u * (3 - 2 * u); };
/** the barn's back door; the walls: how far from the middle, in the avenue, the street, Times Square */
export const BARN_OUT = 20, WALL = Object.freeze({ avenue: 7.5, street: 5.2, ts: 11 });
const OUT_M = BARN_OUT, LOT = 5, CROSS = 24, BEFORE = 4;   // (an empty lot reaches this far to both sides of its ball; the cross street, its end before the second half's first row)
const hash = n => { let t = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); t ^= t >>> 15; t = Math.imul(t, 0x165667b1); return ((t ^ (t >>> 13)) >>> 0) / 4294967296; };   // (forge.js's, here without three.js)
/** THE STREET of a trip: lots (one a wrecking ball, on the side it comes from), the cross street (c0 … c1), walls, what stands beside the road. Read from the track's rows + things */
export function streetPlan(course) {
  const at = d => (d % TRIP_LEN - SEG[NY].from) / M, lots = [], walls = [], things = []; let first = -1;
  for (const r of course.rows || []) if (r.s === NY && String(r.piece)[1] === '1') { first = at(r.d); break; }
  const c1 = (first < 0 ? LEN * 0.478 : first) - BEFORE, c0 = c1 - CROSS;
  for (const o of course.obs || []) if (KINDS[o.k].id === 'ball') { const m = at(o.d); if (m > 0 && m < END) lots.push({ side: o.x0 === o.x ? 1 : Math.sign(o.x0 - o.x), from: m - LOT - 1, to: m + LOT + 0.4, m }); }
  const clear = (side, m, room = 0) => (m < c0 - room || m > c1 + room) && !lots.some(l => l.side === side && m > l.from - room && m < l.to + room);
  for (const side of [-1, 1]) {
    const no = [[c0, c1], ...lots.filter(l => l.side === side && l.m < LEN).map(l => [l.from, l.to])].sort((a, b) => a[0] - b[0]), h = (i, q) => hash(i * 61 + (side > 0 ? 7 : 0) + q * 17 + 9001); let m = OUT_M + 0.4, i = 0, corner = false, was = -1;
    while (m < END + 150 && i < 400) {
      const hole = no.find(n => m >= n[0] - 0.01 && m < n[1]); if (hole) { m = hole[1]; continue; } const ts = m >= LEN, street = m >= c1, lim = Math.min(...no.filter(n => n[0] > m).map(n => n[0]), ts ? 1e9 : LEN); let len = (street ? 8 : 9) + h(i, 1) * (street ? 6.5 : 7.5); if (lim - m - len < 5) len = Math.min(lim - m, 17); i++;
      if (len < 0.8) { m += len; continue; } let shape = Math.floor(h(i, 2) * 5); if (shape === was) shape = (shape + 1 + Math.floor(h(i, 3) * 3)) % 5; if (street && shape === 4) shape = 1; if (street && !corner) { shape = 3; corner = true; } was = shape;
      const near = ts ? WALL.ts : street ? WALL.street : WALL.avenue, tall = ts ? 20 + h(i, 4) * 25 : street ? 30 + h(i, 4) * 25 : shape === 4 ? 14 + h(i, 4) * 5 : 16 + h(i, 4) * 14, col = ts ? (h(i, 5) < 0.5 ? 3 : 4) : street ? (h(i, 5) < 0.42 ? 1 : h(i, 5) < 0.78 ? 2 : 0) : h(i, 5) < 0.12 ? 1 : 0;
      walls.push({ m, len, side, x: near + (ts ? 0 : h(i, 6) * 0.35), h: tall, deep: 9 + h(i, 7) * 7, shape, id: i * 2 + (side > 0 ? 1 : 0) + 3, col, lit: ts ? 0.46 : 0.95 * smooth((LEN - m) / 60) });
      if (!street && !ts && h(i, 8) < 0.7) walls.push({ m: m + 1, len: len * 0.8, side, x: 21 + h(i, 9) * 6, h: 24 + h(i, 10) * 20, deep: 12, shape: Math.floor(h(i, 11) * 3), id: i * 2 + 900, col: 0, lit: 0.8 });
      if (!street && !ts && (shape === 0 || shape === 4) && tall < 27 && h(i, 12) < 0.75) things.push({ k: 'tank', m: m + len * (0.35 + 0.3 * h(i, 13)), x: side * (near + 3.2), y: tall, r: h(i, 14) * 3 });
      if (street && !ts && len > 6.5 && h(i, 15) < 0.42) things.push({ k: 'escape', m: m + len * (0.4 + 0.2 * h(i, 16)), x: side * (near + 0.35), side, n: 2 + Math.floor(h(i, 17) * 2) });
      m += len;
    }
    for (let j = 0; j < 90; j++) { const a = OUT_M + 7 + j * 23 + (side > 0 ? 11.5 : 0) + h(j, 21) * 2; if (a > LEN + 20) break; const street = a > c0; if (clear(side, a, 2.2)) things.push({ k: 'lamp', m: a, x: side * (street ? 4.25 : 4.45) }); const b = a + 11 + h(j, 22) * 3; if (b < c0 - 3) { things.push({ k: 'tree', m: b, x: side * 5.75, r: h(j, 23) * 6.28, q: 0.92 + 0.2 * h(j, 24) }); } if (h(j, 25) < 0.5 && clear(side, b + 3, 3) && b + 3 < LEN) things.push({ k: 'steam', m: b + 3, x: side * 4.9, r: h(j, 26) * 9 }); }
  }
  walls.sort((a, b) => a.m - b.m); things.sort((a, b) => a.m - b.m);
  return { c0, c1, lots, walls, things };
}

// ---------------------------------------------------------------- TIMES SQUARE (R9; drawn by square.js): in meters of New York too, so nothing starts anew at its line
const LONG = SEG[TS].len / M, UP = 8.4, V = STAGES[TS].v1 / STAGES[TS].v0;
/** from · calm = from here on no traffic (the last third of its time: course.js) · foot = the foot of the steps · top = their top edge, where the beam begins · rise = how high they are, 12 of them · deep = the landing behind them
 *  · hold + behind = the giant screen is this far ahead of him, until it stands this far behind the foot · seen = nothing beside the road is drawn farther away */
export const SQUARE = Object.freeze({ from: LEN, calm: LEN + Math.round(LONG * (Math.pow(V, STAGES[TS].parts[0]) - 1) / (V - 1)), foot: LEN + LONG - UP, top: LEN + LONG, run: UP, rise: 2.88, n: 12, half: 6, deep: 16, hold: 95, behind: 82, seen: 84, every: 20, first: 20 });
/** the giant screen's distance, seen from the meter `s` */
export const giantAt = s => Math.min(SQUARE.hold, SQUARE.foot + SQUARE.behind - s);
/** the tower is gone, the giant screen is there (0 … 1) */
export const towerGone = s => smooth((s - LEN - 35) / 25), giantOn = s => smooth((s - LEN - 45) / 25);
/** THE SQUARE of a trip: its side screens (every 20 m a side, the sides in turn; half show him, half a slow wave), the crowd (two rows behind the curb, none where a ball rolls through or its crane stands) */
export function squarePlan(course) {
  const at = d => (d % TRIP_LEN - SEG[NY].from) / M, balls = (course.obs || []).filter(o => KINDS[o.k].id === 'ball' && at(o.d) > LEN).map(o => ({ m: at(o.d), side: o.x0 === o.x ? 1 : Math.sign(o.x0 - o.x) })), screens = [], crowd = [];
  for (let k = 0; ; k++) { const m = LEN + SQUARE.first + k * SQUARE.every / 2; if (m > SQUARE.foot + SQUARE.behind - 12) break; const side = k & 1 ? 1 : -1, pair = k >> 1; if (balls.some(b => b.side === side && Math.abs(b.m + 4.6 - m) < 5.5)) continue; screens.push({ m, side, kind: (pair + (k & 1)) % 2 ? 1 + (pair >> 1) % 3 : 4 + (pair >> 1) % 2 }); }
  for (const side of [-1, 1]) for (const row of [0, 1]) { let i = 0; const h = q => hash(i * 71 + row * 13 + (side > 0 ? 5 : 0) + q * 19 + 30011);
    for (let m = LEN + 7 + row * 0.9; m < SQUARE.foot + 68; m += (m > SQUARE.top ? 2.6 : 1.15) + h(1) * 1.25, i++) { if (h(2) < 0.12 || balls.some(b => b.side === side && m > b.m - 3 && m < b.m + 7.5)) continue; const steps = m > SQUARE.foot - 2; crowd.push({ m, side, x: side * ((steps ? 6.7 : 5.65) + row * 1.15 + h(3) * 0.55), body: Math.floor(h(4) * 3), tall: 0.94 + h(5) * 0.14, when: 26 - h(6) * 11, blue: h(7) < 0.5 ? 1 : 0, r: h(8) }); } }
  for (let i = 0; i < 65; i++) { const h = q => hash(i * 53 + q * 19 + 70001), row = Math.floor(i / 13); crowd.push({ m: SQUARE.top + 27 + row * 1.7 + h(1) * 0.9, side: i & 1 ? 1 : -1, x: -5.9 + (i % 13) * 0.95 + (row & 1) * 0.45 + h(2) * 0.4, body: Math.floor(h(4) * 3), tall: 0.9 + h(5) * 0.26, when: 26, blue: h(7) < 0.5 ? 1 : 0, r: h(8), back: 1 }); }   // (behind the steps, across the whole street)
  crowd.sort((a, b) => a.m - b.m); return { screens, crowd, balls };
}
/** THE BEAM's own clock: the share of its 3 seconds that is over at `p` of its way (he gets slower in it) */
const B0 = STAGES[BEAM].v0, B1 = STAGES[BEAM].v1;
export const beamTime = p => Math.max(0, Math.min(1, Math.log(B0 / (B0 + (B1 - B0) * p)) / Math.log(B0 / B1)));
/** when (shares of it): the light is there · he and the cow are up · in the ship · the flash is full; how far the world still comes (m), how high they rise, where they, the cow + the beam stand on the landing */
export const LIFT = Object.freeze({ light: 0.4 / 3, up: 1.8 / 3, in: 2.4 / 3, flash: 2.85 / 3, stop: 4, high: 2.9, ship: 5, cow: 2.5, at: 5.4, wide: 3 });
/** the world in the beam: it comes to a stand within a few meters (`m` = the meters he has gone in it) */
export const standsStill = m => LIFT.stop * (1 - Math.exp(-m / LIFT.stop));

// ---------------------------------------------------------------- THE DRONE (R9; drawn by drone.js + city.js)
/** its nose tipped down toward him, half its width, its middle over the road (its lowest point then hangs at 1.15 m), its middle behind its near face; gone this far behind him, how high + how far outward it is by then */
export const DRONE = Object.freeze({ tip: Math.PI / 6, half: 0.91, mid: 1.72, z: -0.72, gone: 9.3, up: 9, out: 5 });
/** z = how far its near face stands before him (less than 0) or behind · y = what is left of its way down · lane 0 … 2 → how far beside its lane, its middle's height, where it is drawn, its roll. It bobs 5 cm in all + rolls 3 degrees at most;
 *  once he is under it, it stays over him and shoots up: out of the left lane to the left, out of the middle one straight up. So none ever crosses him or another one */
export function droneAt(z, y, t, i, lane, out) {
  const a = Math.min(1, Math.max(0, z) / DRONE.gone), k = Math.pow(a, 1.5); out.x = (lane - 1) * DRONE.out * k; out.y = DRONE.mid + y + 0.025 * Math.sin(t * 4.1 + i * 1.7) + DRONE.up * k; out.z = Math.min(0, z) + DRONE.z; out.roll = 0.052 * Math.sin(t * 2.3 + i * 2.1); return out;
}
