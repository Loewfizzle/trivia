// PINBALL — THE PLACES OF THE LOOK (docs/pinball.md "THE FLOOR"). PURE, data only: where the runways, the lamps and the arrows lie. The floor's painter (scripts/build-pinball-floor.mjs) draws the dark inserts, the view
// (lamps.js) lights them: both read THIS file, so a lamp always lies in its insert. Places in mm on the table, [x, y], top left = 0, 0. The walls: table.js.
const P = (x, y) => [x * 4.57, y * 11.2];

/** the six arrows (the bits of engine.js's needs()): left ramp, right loop, left loop, right ramp, the targets, the beam: x, y in percent */
export const ARROWS = [[19, 50.3], [86.6, 43], [7, 43], [74, 50.3], [37, 46], [61, 46]];
/** an arrow's outline in mm, its tip up, its middle 0, 0 */
export const ARROW = Object.freeze([[0, -28.5], [17, -4], [8, -4], [8, 28.5], [-8, 28.5], [-8, -4], [-17, -4]]);

/** THE SEVEN RUNWAYS, from the flippers' area to each shot's mouth: a line of places (percent), 30 mm wide. bit = its arrow (-1: the bunker has none) */
export const RUNWAY = 30;
export const RUNWAYS = Object.freeze([
  { id: 'left loop', bit: 2, line: [[25.5, 74], [9.6, 51.5], [7.2, 47], [7, 43], [7, 38]] },
  { id: 'left ramp', bit: 0, line: [[32.5, 74], [19, 50.3], [17.3, 47.2]] },
  { id: 'targets', bit: 4, line: [[39.5, 74], [37, 46], [36.7, 42.4]] },
  { id: 'bunker', bit: -1, line: [[46.5, 74], [48.9, 46], [49, 42]] },
  { id: 'beam', bit: 5, line: [[53.5, 74], [61, 46], [61.9, 42.4]] },
  { id: 'right ramp', bit: 3, line: [[60.5, 74], [74, 50.3], [75.7, 47.2]] },
  { id: 'right loop', bit: 1, line: [[67.5, 74], [83.4, 51.5], [86.2, 47], [86.6, 43], [86.8, 38]] },
].map(r => Object.freeze({ ...r, line: Object.freeze(r.line.map(p => P(...p))) })));

/** a place `d` mm along a line of places → [x, y, its direction (radians, 0 = straight up the table, + = to the right)] */
export function along(line, d) {
  for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === line.length - 1) { const k = d / l; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], a[1] - b[1])]; } d -= l; } return [...line[0], 0];
}
/** where (mm along it) a runway passes nearest to a place */
function nearest(line, p) { let best = 1e9, at = 0, s = 0; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l / l)), d = Math.hypot(a[0] + dx * k - p[0], a[1] + dy * k - p[1]); if (d < best) { best = d; at = s + l * k; } s += l; } return at; }

/** THE LAMPS in the floor: round inserts, every 45 mm down a runway from its arrow. run = which runway, n = how many before it (0 = the one nearest to the flippers), of = how many there are in it */
export const LAMP = Object.freeze({ r: 6.2, rim: 8, step: 45 });
export const LAMPS = Object.freeze(RUNWAYS.flatMap((r, run) => {
  const top = r.bit < 0 ? nearest(r.line, P(49, 45.5)) + 45 : nearest(r.line, P(...ARROWS[r.bit])), out = []; for (let d = top - 49; d > 18; d -= LAMP.step) { const [x, y, a] = along(r.line, d); out.unshift({ x, y, a, run, bit: r.bit }); } return out.map((l, n) => Object.freeze({ ...l, n, of: out.length }));
}));
/** each arrow as it lies: x, y in mm, turned along its runway (the two in the loops' lanes stand straight) */
export const ARROW_AT = Object.freeze(ARROWS.map((p, bit) => { const r = RUNWAYS.find(q => q.bit === bit), [x, y] = P(...p), a = bit === 1 || bit === 2 ? 0 : along(r.line, nearest(r.line, [x, y]))[2]; return Object.freeze({ x, y, a }); }));
/** the lights of the three top lanes: 16 × 30 mm */
export const LANE_LAMPS = Object.freeze([20.2, 28.5, 36.8].map(x => Object.freeze({ x: x * 4.57, y: 13 * 11.2, w: 16, h: 30 })));

/** THE RADAR in the middle, the two taxiways that cross there, THE LANDING PAD under the ship (its rings' middle), the small lamps round its edge (mm between two) */
export const RADAR = Object.freeze({ x: 46.5 * 4.57, y: 58 * 11.2, r: 75 });
export const PAD = Object.freeze({ x: 64.5 * 4.57, y: 22.5 * 11.2, r: 80, step: 25 });
