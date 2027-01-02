// PINBALL — THE TABLE THAT STANDS STILL (docs/pinball.md "WHAT STANDS WHERE"): walls, blocks, guides, ramps, rails, the cabinet round it, the apron, everything that only decorates. Made from table.js's own shapes, so no
// wall of the picture can stand beside the wall the ball hits. LAW: decoration stands only inside table.js's solid shapes or outside the walls (tests/integration/pinball-look.mjs --seen).
import { SHAPES, BULGE, RAIL_LINES, LANE, FLOOR, FOOT, CREST, PIVOT, TOPLANES } from './table.js';
import { RAMP } from './tuning.js';
import { builder, lights, lineOf, round, hull, fat, band, beside, X, Z, PX, PZ } from './shapes.js';
import { W, H } from './kit.js';

/** the groups of the lines of light (kit.js#lineMat): the view sets how bright each one is */
export const G = Object.freeze({ wall: 0, rampL: 1, rampR: 2, railL: 3, railR: 4, bump: 5, sling: 8, pocket: 10, hole: 11, deck: 12, lane: 13, apron: 14, ship: 15 });
const CYAN = 0x2fd0e6, PALE = 0xbfeaf2, WHITE = 0xe8f6fa, RED = 0xff3b34;
const shape = id => SHAPES.find(s => s.id === id), P2 = (x, y) => [PX(x), PZ(y)];

/** → { solid, paint, lines, glass, rails } (builders): solid = all metal + paint in one draw · paint = the floor + the tops of the blocks, painted by the floor's picture · lines = light · glass = see-through · rails = the wires */
export function buildTable() {
  const S = builder(), T = builder(), L = lights(), C = builder(), R = builder();
  floorAndBlocks(S, T, L); cabinet(S, L); rampsAndRails(S, L, C, R); lanesAndPosts(S, L, C); apron(S, L); extras(S, L, C); return { solid: S, paint: T, lines: L, glass: C, rails: R };
}

function floorAndBlocks(S, T, L) {
  const out = lineOf(shape('outside'));
  T.lid([...out, [PX(99.5), 0]], 0, 'concrete');
  // the outside wall: brushed steel, rounded on top, a line of cyan light along its inner edge
  S.block(band(out, 9.5), -12, 20, 'dark', 'plate', 1.7, { edge: 'rim' });
  L.line(beside(out, 2).map(p => [p[0], 20.7, p[1]]), 5, CYAN, G.wall);
  // the three blocks: steel sides, a bright rounded edge, their tops painted
  for (const id of ['left block', 'right block', 'divider']) { const I = S.block(lineOf(shape(id)), 0, 20, 'dark', null, 1.8, { edge: 'satin' }); T.lid(I, 20, 'concrete'); }
  const dent = S.block([P2(1.2, BULGE[0][1] + 0.4), ...BULGE.map(p => P2(...p)), P2(1.2, BULGE[4][1] - 0.4)], 0, 20.1, 'dark', null, 1.8, { edge: 'satin' }); T.lid(dent, 20.1, 'concrete');
  // the divider's long thin top is a steel rail, bolted down
  S.block([P2(91.35, 64), P2(92.65, 64), P2(92.65, 99.4), P2(91.35, 99.4)], 20, 22.5, 'dark', 'plate', 1.2, { edge: 'rim' }); S.block([P2(91.35, 20), P2(92.65, 20), P2(92.65, 49.4), P2(91.35, 49.4)], 20, 22.5, 'dark', 'plate', 1.2, { edge: 'rim' });
  for (const y of [22, 30, 38, 46, 66, 74, 82, 90]) S.bolt(PX(92), 22.5, PZ(y), 2.4, 'chrome', 1.4);
}

/** outside the walls: the cabinet's deck, its two side beams, the front bar */
function cabinet(S, L) {
  const wall = beside(lineOf(shape('outside')), 8.5), top = -H - 46, x1 = W / 2 + 74;
  // the deck = two halves that meet over the arch, each from the wall to the beam
  const mid = wall.reduce((b, p, i) => (Math.abs(p[0] + 4) < Math.abs(wall[b][0] + 4) ? i : b), 0), flat = y => (ring, m) => S.block(ring, y - 8, y, 'deck', m, 1.2);
  flat(14)([[-x1, 24], [-x1, top], [wall[mid][0], top], ...wall.slice(0, mid + 1).reverse()], 'paint'); flat(14)([[x1, 24], ...wall.slice(mid).reverse().map(p => p), [wall[mid][0], top], [x1, top]], 'paint');
  // a second, higher plate in both far corners: bolts, a slot of light, vents
  for (const s of [-1, 1]) { const arc = wall.filter(p => (s < 0 ? p[0] < -60 : p[0] > 60) && p[1] < PZ(23)), away = beside(arc, s < 0 ? 9 : 9), a = away[0], b = away[away.length - 1], ring = s < 0 ? [...away, [b[0], top + 7], [a[0] - 34, top + 7], [a[0] - 34, a[1]]] : [[a[0], top + 7], ...away, [b[0] + 34, b[1]], [b[0] + 34, top + 7]]; S.block(ring, 14, 21, 'deck', 'plate', 1.6, { edge: 'rim' });
    const q = s < 0 ? a : b; for (const [dx, dz] of [[-8, -6], [-26, -6]]) S.bolt(q[0] + (s < 0 ? dx : -dx), 21, q[1] + dz, 2.8, 'chrome', 1.8);
    const cx = s * (W / 2 - 14), cz = -H + 6; L.line([[cx + s * 27, 22.4, cz + 52], [cx + s * 27, 22.4, cz + 96]], 5.5, CYAN, G.deck); }
  // the side beams: they close the picture on both sides (seen only toward the far end: near, the table is as wide as the screen)
  for (const s of [-1, 1]) { const x = s * (W / 2 + 41); S.block([[x - 7, 30], [x - 7, top - 20], [x + 7, top - 20], [x + 7, 30]], 0, 52, 'deck', 'plate', 2.4, { edge: 'satin' }); L.line([[x - s * 7.6, 30, -40], [x - s * 7.6, 30, top]], 4, CYAN, G.deck); for (let z = -1120; z < -300; z += 92) S.bolt(x, 52, z, 3, 'chrome', 1.8); }
  // the decks beside the walls: bolted plates, a slot of light in every second one
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = s * (W / 2 + 21.5), z = PZ(25) + i * 128 + 60; S.box([x, 14, z], [15, 3, 116], 'plate', { e: 1.2, edge: 'rim' }); for (const q of [-50, 50]) S.bolt(x, 17, z + q, 2.3, 'chrome', 1.4); if (i % 2) L.line([[x, 18, z - 26], [x, 18, z + 26]], 5, CYAN, G.deck); else for (const q of [-18, -6, 6, 18]) S.box([x, 17, z + q], [9, 1.2, 4], 'black', { e: 0.4 }); }
  // the front bar
  S.block([[-W / 2 - 20, 3], [W / 2 + 20, 3], [W / 2 + 20, 34], [-W / 2 - 20, 34]], -10, 30, 'deck', 'plate', 3, { edge: 'satin' }); for (const x of [-196, -98, 0, 98, 196]) S.bolt(x, 30, 18, 3.4, 'chrome', 1.8);
}

/** both ramps (clear), their posts, the chrome wires behind them */
function rampsAndRails(S, L, C, R) {
  const clear = [0x2fa9c8, 0.05, 0.4, 0, 0], edge = [0x6fc6da, 0.24, 0.3, 0, 0], h = RAMP.high, up = 15;
  for (const side of [0, 1]) {
    const f = side ? v => 93 - v : v => v, x0 = PX(side ? f(23.9) : 14.1), x1 = PX(side ? f(14.1) : 23.9), z0 = Z(FOOT), z1 = Z(CREST), z2 = PZ(31.6), g = side ? G.rampR : G.rampL, hi = z => (z > z1 ? (z0 - z) / (z0 - z1) * h : h);
    // (one slope of light: dark at its foot, bright at its crest, so it reads as a way up)
    const bed = k => [0x8fdcec, 0.02 + 0.17 * k ** 1.5, 0.4, 0, 0]; for (let q = 0; q < 16; q++) { const a = q / 16, b = (q + 1) / 16, za = z0 + (z1 - z0) * a, zb = z0 + (z1 - z0) * b; C.flat([x0, 1 + (h - 1) * a, za], [x1, 1 + (h - 1) * a, za], [x1, 1 + (h - 1) * b, zb], [x0, 1 + (h - 1) * b, zb], bed((a + b) / 2)); } C.flat([x0, h, z1], [x1, h, z1], [x1, h, z2], [x0, h, z2], bed(1));
    for (const x of [x0, x1]) { C.flat([x, 1, z0], [x, h, z1], [x, h + up, z1], [x, up, z0], clear); C.flat([x, h, z1], [x, h, z2], [x, h + up, z2], [x, h + up, z1], clear); }
    C.flat([x0, h, z2], [x1, h, z2], [x1, h + up, z2], [x0, h + up, z2], clear);
    // (one soft gleam across the bed: five thin sheets, each a little narrower; the plastic's own thickness shows at its foot)
    { const at = (x, k) => [x, hi(z0 + (z1 - z0) * k) + 0.8, z0 + (z1 - z0) * k], gleam = [0xbfeaf5, 0.032, 0, 0, 0]; for (let q = 0; q < 5; q++) { const a = 0.05 + q * 0.035, b = 0.45 - q * 0.035; C.flat(at(x0 + 3, a), at(x0 + 3, b), at(x1 - 3, b + 0.34), at(x1 - 3, a + 0.34), gleam); } }
    for (const [x, d] of [[x0, 2.6], [x1, -2.6]]) C.flat([Math.min(x, x + d), 1.4, z0], [Math.max(x, x + d), 1.4, z0], [Math.max(x, x + d), h + 0.4, z1], [Math.min(x, x + d), h + 0.4, z1], [0x4fb7cc, 0.3, 0.3, 0, 0]);
    for (const x of [x0, x1]) { const w = 2; C.flat([x - w, up, z0], [x + w, up, z0], [x + w, h + up, z1], [x - w, h + up, z1], edge); C.flat([x - w, h + up, z1], [x + w, h + up, z1], [x + w, h + up, z2], [x - w, h + up, z2], edge); }
    // its edges carry light: both upper ones in one line from the left mouth over the crest to the right mouth
    L.line([[x0, up + 0.6, z0], [x0, h + up + 0.6, z1], [x0, h + up + 0.6, z2], [x1, h + up + 0.6, z2], [x1, h + up + 0.6, z1], [x1, up + 0.6, z0]], 4.6, CYAN, g);
    // the lip where the ball goes up: polished steel, screwed to the floor
    S.quad([x0 - 2, 0.6, z0 + 9], [x1 + 2, 0.6, z0 + 9], [x1 + 2, 3.2, z0 - 5], [x0 - 2, 3.2, z0 - 5], [0, 0.99, 0.15], [0, 0.99, 0.15], [0, 0.9, -0.4], [0, 0.9, -0.4], 'chrome', [0, 0], [50, 0], [50, 14], [0, 14]); for (const x of [x0 + 5, x1 - 5]) S.bolt(x, 1.8, z0 + 2, 2.4, 'dark', 1);
    // steel posts under the bed (they stand on the block), a hoop at the crest: the laser's gun sits on it
    for (const [x, z] of [[x0 + 4, PZ(36.4)], [x1 - 4, PZ(36.4)], [x0 + 4, PZ(32.6)], [x1 - 4, PZ(32.6)]]) S.lathe([[3.4, 20], [3.4, 23], [2.2, 24], [2.2, h - 1]], [x, 0, z], 'chrome', 10);
    const zc = PZ(33.6); S.tube([[x0 - 1.5, 21, zc], [x0 - 1.5, h + 32, zc], [x0 + 5, h + 40, zc], [x1 - 5, h + 40, zc], [x1 + 1.5, h + 32, zc], [x1 + 1.5, 21, zc]], 2, 'satin', 8);
    const P = RAIL_LINES[side], ways = [[], []]; for (let i = 4; i < P.length; i += 2) { const p = P[i], q = P[Math.min(P.length - 1, i + 1)], o = P[i - 1], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; for (const [j, s] of [[0, 1], [1, -1]]) ways[j].push([X(p[0]) + s * dy / l * 10.5, p[2] / 1000 + 3.5, Z(p[1]) - s * dx / l * 10.5]); }
    for (const w of ways) R.tube(w, 3.1, 'wire', 10);
    L.line(P.filter((_, i) => i % 3 === 0 || i === P.length - 1).map(p => [X(p[0]), p[2] / 1000 + 1, Z(p[1])]), 9, 0x49e2ff, side ? G.railR : G.railL);   // (dark: only the light that runs with a ball is ever seen)
    // brackets: a small hoop under both wires, every one on a post where there is a wall to stand on
    for (let i = 3, n = 0; i < ways[0].length - 1; i += 5, n++) { const a = ways[0][i], b = ways[1][i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], L2 = []; for (let k = 0; k <= 6; k++) { const t = k / 6, s = Math.sin(t * Math.PI); L2.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 11 * s, a[2] + (b[2] - a[2]) * t]); } R.tube(L2, 1.3, 'satin', 6);
      const foot = Math.abs(m[0]) > W / 2 - 17 && m[2] < PZ(55); if (foot) S.lathe([[4, 20], [4, 22.5], [1.8, 23.5], [1.8, m[1] - 10]], [Math.sign(m[0]) * Math.max(Math.abs(m[0]), W / 2 - 11), 0, m[2]], 'satin', 8); }
  }
}

function lanesAndPosts(S, L, C) {
  // the guides beside the slingshots: polished steel strips with a bolt at each bend
  for (const n of ['left', 'right']) { const g = lineOf(shape(`${n} guide`)); for (let i = 1; i < g.length; i++) S.block(hull([...round(g[i - 1][0], g[i - 1][1], 2, 12), ...round(g[i][0], g[i][1], 2, 12)]), 0, 20, 'steel', 'satin', 1.1, { edge: 'chrome' }); L.line(beside(g, 0).map(p => [p[0], 20.6, p[1]]), 3, CYAN, G.wall); }
  // the soft posts at their upper ends, the side lanes' mouths: a dark rubber sleeve between two chrome caps
  for (const n of ['left', 'right']) { const [p] = shape(`${n} guide post`).line, x = X(p[0]), z = Z(p[1]); S.lathe([[2.5, 0], [2.5, 2]], [x, 0, z], 'chrome', 16); S.lathe([[2.5, 2], [2.5, 19]], [x, 0, z], 'rubber', 16); S.lathe([[2.6, 19], [3.9, 20.5], [3.9, 22], [2.6, 23.6], [0, 24.4]], [x, 0, z], 'chrome', 16); }
  // the two round posts at the loops' mouths: steel, a dark rubber ring, a clear cap with a light in it
  for (const n of ['left', 'right']) { const [p] = shape(`${n} post`).line, x = X(p[0]), z = Z(p[1]); S.lathe([[4, 0], [4, 5], [5, 6.5], [5, 10.5], [4, 12], [4, 21], [2.6, 23.5], [0, 24.5]], [x, 0, z], [['rubber'], 0].length ? 'satin' : 'satin', 14); L.ring(x, 24, z, 2.4, 4.4, PALE, G.lane, 14); }
  // the top lanes' two posts: clear bars with a light inside, chrome ends
  for (const n of [0, 1]) { const g = lineOf(shape(`lane post ${n}`)), a = g[0], b = g[g.length - 1]; S.block(hull([...round(a[0], a[1], 2.4, 12), ...round(b[0], b[1], 2.4, 12)]), 0, 15, 'satin', 'white', 1, { edge: 'chrome' }); for (const p of [a, b]) S.lathe([[3.2, 0], [3.2, 18], [2.2, 21], [0, 22]], [p[0], 0, p[1]], 'chrome', 14); L.line([[a[0], 16.2, a[1] + 3], [b[0], 16.2, b[1] - 3]], 4.4, WHITE, G.lane); }
  // the gates: chrome wires; three light flaps hang on the top lanes' one
  const arc = lineOf(shape('gate')).map(p => [p[0], 17, p[1]]); S.tube(arc, 1.3, 'chrome', 6); const g = lineOf(shape('lane gate')); S.tube(g.map(p => [p[0], 18.5, p[1]]), 1.3, 'chrome', 6);
  for (let k = 0; k < 3; k++) { const x = X((TOPLANES.x[k] + TOPLANES.x[k + 1]) / 2), z = g[0][1]; C.flat([x - 9, 7, z + 2.5], [x + 9, 7, z + 2.5], [x + 9, 18, z], [x - 9, 18, z], [0xd6e4ea, 0.34, 0.4, 0, 0]); }
}

/** the apron a lost ball rolls under: dark painted steel, its edge polished; the three windows for the kickbacks' + the ball saver's lamp are drawn by lamps.js */
export const APRON = Object.freeze({ y: 32, ring: [[2, 94.5], [30, 93.2], [40, 96], [53, 96], [63, 93.2], [91, 94.5], [91, 100], [2, 100]] });
function apron(S, L) {
  const r = APRON.ring.map(p => P2(...p)); S.block(r, 0, APRON.y, 'gun', 'paint', 2, { edge: 'satin' }); L.line(r.slice(0, 6).map(p => [p[0], APRON.y + 0.8, p[1] + 5]), 4, CYAN, G.apron);
  for (const [x, y] of [[4, 96], [28.5, 94.9], [64.5, 94.9], [89, 96]]) S.bolt(PX(x), APRON.y, PZ(y), 3, 'chrome', 1.6);
  // two thin steel frames on it: a lamp + its word in each; a strip of hazard paint along the front
  for (const [x, y, w] of [[11.5, 97.6, 62], [46.5, 97.6, 62], [81.5, 97.6, 62]]) S.box([PX(x), APRON.y, PZ(y)], [w, 1.2, 25], 'dark', { e: 0.8, edge: 'chrome', top: 'black' });
  for (let x = PX(20.5); x < PX(37) ; x += 9) S.flat([x, APRON.y + 0.3, PZ(99.1) + 4], [x + 4.5, APRON.y + 0.3, PZ(99.1) + 4], [x + 8, APRON.y + 0.3, PZ(99.1) - 4], [x + 3.5, APRON.y + 0.3, PZ(99.1) - 4], [0x57460e, 0, 0.5, 0, 0]); for (let x = PX(56); x < PX(72.5); x += 9) S.flat([x, APRON.y + 0.3, PZ(99.1) + 4], [x + 4.5, APRON.y + 0.3, PZ(99.1) + 4], [x + 8, APRON.y + 0.3, PZ(99.1) - 4], [x + 3.5, APRON.y + 0.3, PZ(99.1) - 4], [0x57460e, 0, 0.5, 0, 0]);
  // the plunger's housing at the end of its lane
  S.block([P2(93.3, 97.2), P2(99.3, 97.2), P2(99.3, 100), P2(93.3, 100)], 0, 26, 'gun', 'dark', 1.6, { edge: 'satin' });
}

/** what only decorates: on the blocks, on the bulges */
function extras(S, L, C) {
  // the left bulge: two floodlights on a steel foot, looking at the floor
  for (const [x, y] of [[4.6, 51.7], [4.6, 54.4]]) { const cx = PX(x), cz = PZ(y); S.box([cx, 20, cz], [13, 3, 20], 'dark', { e: 1, edge: 'satin' }); S.box([cx - 1, 23, cz], [9, 9, 17], 'gun', { e: 2.2, edge: 'satin', a: 0.12 }); S.flat([cx + 3.6, 24, cz + 8.5], [cx + 4.6, 24, cz - 8], [cx + 3.4, 32, cz - 7.6], [cx + 2.4, 32, cz + 8], 'white'); L.line([[cx + 1.6, 32.6, cz + 8], [cx + 2.2, 32.6, cz - 8]], 7, WHITE, G.deck); }
  // the right bulge: the generator: ribs, two pipes, a slot of light (40 mm high with its foot)
  { const cx = PX(88.3), cz = PZ(56.5); S.box([cx, 20, cz], [22, 2.5, 56], 'dark', { e: 1, edge: 'satin' }); S.box([cx + 1, 22.5, cz + 2], [16, 14, 40], 'gun', { e: 2.5, edge: 'satin' }); for (let i = 0; i < 6; i++) S.box([cx + 1, 36, cz - 14 + i * 6.4], [13, 2.2, 3], 'dark', { e: 0.8, edge: 'satin' }); S.tube([[cx - 7, 22, cz - 24], [cx - 7, 34, cz - 24], [cx - 2, 38, cz - 22], [cx + 6, 38, cz - 20]], 2.6, 'chrome', 8); L.line([[cx - 8.6, 33, cz - 14], [cx - 8.6, 33, cz + 18]], 5, CYAN, G.deck); }
  // the landing pad: a small radar dish, a mast, two crates of steel, behind the ship
  { const x = PX(46.4), z = PZ(12.6); S.lathe([[7, 20], [7, 22], [3, 24], [2.4, 31], [0, 32]], [x, 0, z], 'dark', 12); S.lathe([[1, 0], [9, 2.4], [14.5, 7], [15.4, 8], [14.3, 8], [8.6, 3.8], [0, 1.6]], [x, 30, z], 'satin', 22); S.tube([[x, 32, z], [x, 43, z]], 1, 'chrome', 6); }
  for (const [x, y, w, d, a] of [[79.5, 12.4, 15, 20, 0.5], [44.6, 29.8, 11, 15, 0.02], [70.6, 34.6, 15, 12, 0], [47.8, 34.6, 14, 14, 0]]) { const cx = PX(x), cz = PZ(y); S.box([cx, 20, cz], [w, 8, d], 'gun', { a, e: 1.6, edge: 'satin' }); S.box([cx, 28, cz], [w * 0.6, 1.6, d * 0.6], 'dark', { a, e: 0.6 }); }
  // the bunker: a polished ring round a deep dark hole, a light far down in it
  { const x = PX(49), z = PZ(40.1); S.lathe([[17.6, 0], [17.4, 2.2], [16, 3.4], [14.6, 2.6], [13.8, 0.4]], [x, 0, z], 'chrome', 36); S.lathe([[13.9, 0.45], [0, 0.5]], [x, 0, z], [0x020406, 0, 1, 0, 0], 28); L.ring(x, 0.9, z + 1.6, 6.5, 6, CYAN, G.hole, 24); }
}
