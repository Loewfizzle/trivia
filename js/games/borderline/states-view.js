// BORDERLINE — THE 50 STATES, WHERE THE CAMERA STANDS (docs/borderline.md "THE 50 STATES"): PURE numbers, no page, no three.js. For every state and every size of page: the view its name is asked in, how far the fingers may
// go from there, the light's jumps, the end's America. All of them are cameras over ONE table (table.js#layout): nothing is ever laid out again.
import { over, project, unproject, onTable, lens, HIGH, LOWER, LEAN, ROOM } from './table.js';
import { clamp, lerp, eyeOf } from './camera.js';
import { gaps } from './casino.js';
import { rng } from './questions.js';

const { log, exp, min, max, abs, hypot, tan } = Math;
/** HOW FAR IN: this much nearer than the whole map, Texas and Alaska too · a state is never smaller than this on its longer side (pt): Rhode Island in its box · the air at the page's sides */
export const IN = 1.5, LEAST = 44, AIR = 14;
const boxOf = pts => { const B = [1e9, -1e9, 1e9, -1e9]; for (const p of pts) { B[0] = min(B[0], p[0]); B[1] = max(B[1], p[0]); B[2] = min(B[2], p[1]); B[3] = max(B[3], p[1]); } return B; };
const long = B => max(B[1] - B[0], B[3] - B[2]);
/** the sheet a state is looked at on: its own; the eight small ones on the Northeast's */
export const sheetOf = (usa, key) => (usa.states[key].ne ? 'ne' : usa.states[key].sheet);
/** a state's outline on the page, flat on the ground and as high as it stands (`lines`: table.js#outlines) → [x0, x1, y0, y1] */
export function stateBox(Q, usa, lines, key, up = 1) {
  const s = sheetOf(usa, key), o = lines[s].find(l => l.key === key), put = Q.put[s], z = HIGH * (s === 'ne' ? 1 - LOWER : 1), out = []; for (const r of o.rings) for (let i = 0; i < r.length; i += 2) { const p = onTable(put, [r[i], r[i + 1]]); out.push(project(Q, p)); if (up) out.push(project(Q, p, z)); } return boxOf(out);
}
const moved = (Q, dx, dy) => { const { pose: P } = Q, a = unproject(Q, Q.w / 2, Q.view.top), b = unproject(Q, Q.w / 2 + dx, Q.view.top + dy); return at(Q, { ...P, px: P.px + a[0] - b[0], py: P.py + a[1] - b[1] }); };
/** the same table under another camera → a layout */
export const at = (Q, pose) => ({ ...Q, pose, eye: eyeOf(pose), pt: Q.h / 2 / tan(pose.fov / 2) / pose.dist });

/**
 * THE VIEW A STATE IS ASKED IN → { key, sheet, box: is it the Northeast's, Q: the layout with its camera }. The lower 48: 1.5 times nearer; the state in the middle of the page as far as the map goes (its edge never leaves the page's), the map in the middle of the free
 * page up and down. Alaska, Hawaii: their own piece in the middle. The eight small ones: the box open; one that would be smaller than LEAST there (Rhode Island): the camera a little nearer in it
 */
export function askView(L, usa, lines, key) {
  const sheet = sheetOf(usa, key), { w, view } = L, mid = (view.top + view.bottom) / 2;
  if (sheet === 'ne') {
    let Q = L.open; const size = long(stateBox(Q, usa, lines, key, 0)); if (size < LEAST) { const B = stateBox(Q, usa, lines, key, 0), F = L.open.frame; Q = lens(Q, clamp((B[0] + B[1]) / 2, F.x, F.x + F.w), clamp((B[2] + B[3]) / 2, F.y, F.y + F.h), LEAST / size); } return { key, sheet, box: true, Q };
  }
  const page = o => boxOf(usa.sheets[sheet].frame.map(p => project(o, onTable(L.put[sheet], p)))), q = onTable(L.put[sheet], usa.sheets[sheet].mid); let Q = over(L, q, { pt: L.pt * IN, tilt: LEAN, at: [w / 2, mid] });
  for (let i = 0; i < 3; i++) {
    const M = page(Q), S = stateBox(Q, usa, lines, key), fit = (a, b, lo, hi, want) => (b - a <= hi - lo ? (lo + hi - a - b) / 2 : clamp(want, hi - b, lo - a));
    Q = moved(Q, fit(M[0], M[1], AIR, w - AIR, w / 2 - (S[0] + S[1]) / 2), fit(M[2], M[3], view.top + 8, view.bottom - 8, mid - (S[2] + S[3]) / 2));
  } return { key, sheet, box: false, Q };
}

/**
 * HOW FAR THE FINGERS MAY GO (states-hand.js): in to 0.6 of the question's distance, or as near as the state fits; out to the whole map as it lies on the page at rest — in the box to the whole Northeast. The state never leaves the free page; what the page shows never
 * leaves what the whole map shows, so all the way out there is one place alone: its own
 */
export const NEAR = 0.6, RIM = 14, RIM_FAR = 3;
export function limits(L, usa, lines, V) {
  const { Q, key, box } = V, start = Q.pose, rest = box ? L.open : L, whole = rest.pose, F = box ? L.open.frame : { x: 0, y: L.view.top, w: L.w, h: L.view.bottom - L.view.top }, s = sheetOf(usa, key), put = L.put[s], z = HIGH * (s === 'ne' ? 1 - LOWER : 1), pts = [];
  { const o = lines[s].find(l => l.key === key), all = o.rings.flatMap(r => { const l = []; for (let i = 0; i < r.length; i += 2) l.push(onTable(put, [r[i], r[i + 1]])); return l; }); for (let k = 0; k < 16; k++) { const c = Math.cos(k * Math.PI / 8), n = Math.sin(k * Math.PI / 8); pts.push(all.reduce((a, b) => (b[0] * c + b[1] * n > a[0] * c + a[1] * n ? b : a))); } }      // (its outermost places in sixteen directions)
  const boxAt = p => { const o = at(L, p); return boxOf(pts.flatMap(q => [project(o, q), project(o, q, z)])); }, most = max(whole.dist, start.dist), deep = most / start.dist > 1.0001;
  /** how far from the start toward the whole map (0 … 1): there the lean and the row are the whole map's own */
  const out = d => (deep ? clamp(log(d / start.dist) / log(most / start.dist)) : d >= start.dist ? 1 : 0);
  const from = (d, p = start) => { const u = deep ? out(d) : 0; return { ...p, dist: d, tilt: lerp(start.tilt, whole.tilt, u), sy: lerp(start.sy, whole.sy, u) }; };
  const size = d => { const B = boxAt(from(d)); return [B[1] - B[0], B[3] - B[2]]; }, fits = (d, r) => { const [a, b] = size(d); return a <= F.w - 2 * r && b <= F.h - 2 * r; };
  const near = (a, b, r) => { if (fits(a, r)) return a; for (let i = 0; i < 14; i++) { const d = (a + b) / 2; if (fits(d, r)) b = d; else a = d; } return b; }, least = near(start.dist * NEAR, start.dist, RIM), tight = near(least * 0.7, least, RIM_FAR);
  const seen = p => { const o = at(L, p), a = unproject(o, F.x, F.y), b = unproject(o, F.x + F.w, F.y), c = unproject(o, F.x, F.y + F.h), d = unproject(o, F.x + F.w, F.y + F.h); return [min(a[0], c[0]), max(b[0], d[0]), min(c[1], d[1]), max(a[1], b[1])]; }, W = seen(whole);
  /** the nearest allowed pose from the same distance: first what the page shows, then the state on it (`rim`: how near the edge it may come; at the very end of the way out as near as the whole map has it) */
  function hold(p, rim = RIM) {
    let q = p; const home = seen(start), u = 1 - out(p.dist), r = deep ? lerp(0, rim, min(1, u * 4)) : rim, S = seen(q), R = [min(W[0], lerp(W[0], home[0], u)), max(W[1], lerp(W[1], home[1], u)), min(W[2], lerp(W[2], home[2], u)), max(W[3], lerp(W[3], home[3], u))];
    const put_ = (a, b, lo, hi) => (b - a >= hi - lo ? (lo + hi - a - b) / 2 : a < lo ? lo - a : b > hi ? hi - b : 0), dx = put_(S[0], S[1], R[0], R[1]), dy = put_(S[2], S[3], R[2], R[3]); if (dx || dy) q = { ...q, px: q.px + dx, py: q.py + dy };
    for (let i = 0; i < 4; i++) { const B = boxAt(q), x = put_(-B[1], -B[0], -(F.x + F.w - r), -(F.x + r)), y = put_(-B[3], -B[2], -(F.y + F.h - r), -(F.y + r)); if (abs(x) + abs(y) < 0.05) break; q = moved(at(L, q), -x, -y).pose; } return q;
  }
  return { start, whole, least, tight, most, deep, out, from, hold, boxAt, frame: F, key };
}
/** the pose moved until the place `g` of the table stands at x, y of the page: exact, in one step */
export function place(L, p, g, x, y) { const a = unproject(at(L, p), x, y); return { ...p, px: p.px + g[0] - a[0], py: p.py + g[1] - a[1] }; }

/** THE LIGHT: it jumps over any of the fifty (never the one it lands on, at most one of the eight small ones, far enough to be a jump) and slows down; `ms` = from its first moment to its landing → [{ key, at }]. The same on every phone of a match */
export const JUMPS = 7;
export function jumps(usa, goal, seed, ms) {
  const r = rng(`light ${seed} ${goal}`), keys = Object.keys(usa.states), out = [], when = gaps(JUMPS, ms, 1.2, 1.35); let small = 0;
  while (out.length < JUMPS) { const k = keys[Math.floor(r() * keys.length)], was = out.at(-1), near = q => usa.states[q].sheet === usa.states[k].sheet && hypot(usa.states[k].label[0] - usa.states[q].label[0], usa.states[k].label[1] - usa.states[q].label[1]) < 0.12; if (k === goal || out.some(o => o.key === k) || (usa.states[k].ne && small) || (was && near(was.key)) || (out.length === JUMPS - 1 && near(goal))) continue; if (usa.states[k].ne) small++; out.push({ key: k, at: when[out.length] }); }
  return out;
}

/** THE BOX's FRAME on the page wherever the camera stands: the place of its foot on the left and of its head on the right (all four leaning corners would be wider than the page: 404 on 402); at rest it is `L.frame`, to the point */
export function frameIn(Q, [x0, y0, x1, y1] = Q.pane) { const a = project(Q, [x0, y0]), b = project(Q, [x1, y1]); return { x: a[0], y: b[1], w: b[0] - a[0], h: a[1] - b[1] }; }

/** THE END: all of America where the globe stands, between the header (`top`) and the air over the number (`bottom`): the whole table with the Northeast's frame, smaller → a layout, with `F` = where the Northeast's frame stands in it */
export function endView(L, usa, top, bottom) {
  bottom = Math.max(bottom, top + ROOM);
  const all = ['main', 'ak', 'hi', 'ne'].flatMap(s => usa.sheets[s].frame.map(p => onTable(L.put[s], p))), page = o => { const F = frameIn(o); return boxOf([...all.map(q => project(o, q)), [F.x, F.y], [F.x + F.w, F.y + F.h]]); }, mid = [L.pose.px, L.pose.py], c = [L.w / 2, (top + bottom) / 2]; let k = 1, o = over(L, mid, { pt: L.pt, tilt: LEAN, at: c });
  for (let i = 0; i < 6; i++) { const B = page(o); k *= min((L.w - 16) / (B[1] - B[0]), (bottom - top) / (B[3] - B[2])); o = over(L, mid, { pt: L.pt * k, tilt: LEAN, at: c }); for (let j = 0; j < 4; j++) { const C = page(o); o = moved(o, L.w / 2 - (C[0] + C[1]) / 2, (top + bottom) / 2 - (C[2] + C[3]) / 2); } }
  return Object.assign(o, { F: frameIn(o) });
}
/**
 * WHERE THE STATE'S OWN NAME STANDS at its reveal: on it as long as more than half of it can still be seen, else right beside it (12 pt), over the sea rather than over a neighbour, and never over one of the `wrongs` that stood among the answers with it while there is
 * any other place so near; whole on the free page (in the box: whole in its frame). `g` = pick-spot.js#createGround · `sizes` = [{ px, w, h }], the biggest first: the first that finds a good place → { x, y, px, w, h, on: does it stand on its state }
 */
export function nameSpot({ g, key, label, sizes, bounds, shut = [], wrongs = [] }) {
  const mine = g.sums([g.cells(key, true)]), land = g.land(), bad = g.sums(wrongs.filter(k => k !== key && g.has(k)).map(k => g.cells(k, false))), all = [...g.cells(key, true)].map(g.middle), B = boxOf(all.length ? all : [label]); let last = null;
  for (const s of sizes) {
    const { w, h } = s, area = w * h / 4, reach = 34; let best = null; for (let y = max(bounds[1] + h / 2, B[2] - h / 2 - reach); y <= min(bounds[3] - h / 2, B[3] + h / 2 + reach); y += 2) for (let x = max(bounds[0] + w / 2, B[0] - w / 2 - reach); x <= min(bounds[2] - w / 2, B[1] + w / 2 + reach); x += 3) {
      const a = x - w / 2, b = y - h / 2, c = x + w / 2, d = y + h / 2; if (shut.some(q => a < q[2] && c > q[0] && b < q[3] && d > q[1])) continue; const own = g.count(mine, a, b, c, d), hid = own / max(1, mine.all), on = own / area, others = max(0, g.count(land, a, b, c, d) - own) / area;
      const off = own || g.count(mine, a - 7, b - 7, c + 7, d + 7) ? 0 : g.count(mine, a - 12, b - 12, c + 12, d + 12) ? 0.2 : 4, theirs = bad.all && on < 0.45 ? g.count(bad, a, b, c, d) / area : 0, cost = on >= 0.45 ? (hid > 0.62 ? 1.5 : 0) + hid * 0.35 + hypot(x - label[0], y - label[1]) * 0.012 : (hid > 0.5 ? 1.5 + hid : hid * 0.7) + 0.22 + others * 0.6 + (theirs > 0.04 ? 2 + theirs : 0) + (own ? hid + 0.15 : 0) + off + hypot(x - label[0], y - label[1]) * 0.003; if (!best || cost < best.cost) best = { x, y, px: s.px, w, h, on: on >= 0.45, cost };
    } if (best && best.cost < 0.75) return best; if (best && (!last || best.cost < last.cost - 0.1)) last = best;
  } return last;
}
