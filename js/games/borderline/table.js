// BORDERLINE — THE TABLE (docs/borderline.md "THE AMERICA MAP"): PURE numbers. The flat map lies on a plane that touches the globe at 96° W, 38° N; a place on it = [east, north] in radii
// of the Earth. Four SHEETS lie on it: main (the lower 48, where they are), Alaska, Hawaii, and the Northeast again, blown up. Here: where each goes at this page's size, and which
// state a finger means.
import { dirOf, eyeOf, spot, clamp } from './camera.js';
import { STATES, stateOf } from './states.js';

const D = Math.PI / 180;
export const AT = Object.freeze({ lon: -96 * D, lat: 38 * D }), T = dirOf(AT.lon, AT.lat), E = [Math.cos(AT.lon), 0, -Math.sin(AT.lon)], N = [T[1] * E[2] - T[2] * E[1], T[2] * E[0] - T[0] * E[2], T[0] * E[1] - T[1] * E[0]];
/** how high a chosen state stands · how thick the glass is · the lean of the camera over the map · the Northeast is turned so that its north is up */
export const HIGH = 0.034, SLAB = 0.016, LEAN = 21 * D, TURN = -13.4 * D;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const world = (q, z = 0) => [0, 1, 2].map(i => T[i] * (1 + z) + E[i] * q[0] + N[i] * q[1]);
/** a place of the table → the page · the page → the table */
export const project = (L, q, z = 0) => spot(world(q, z), L.eye, L.pose, L.w, L.h);
export function unproject(L, x, y) {
  const { eye: e, pose: p, w, h } = L, f = h / 2 / Math.tan(p.fov / 2), a = (x - w / 2) / f, b = (p.sy * h - y) / f, d = [0, 1, 2].map(i => e.F[i] + e.R[i] * a + e.U[i] * b), t = (1 - dot(e.C, T)) / dot(d, T), X = [0, 1, 2].map(i => e.C[i] + d[i] * t);
  return [dot(X, E), dot(X, N)];
}
/** a sheet's own place → the table: put = [k cos, k sin, east, north] */
export const onTable = (put, p) => [put[0] * p[0] - put[1] * p[1] + put[2], put[1] * p[0] + put[0] * p[1] + put[3]];
export const offTable = (put, q) => { const k = put[0] ** 2 + put[1] ** 2, x = q[0] - put[2], y = q[1] - put[3]; return [(put[0] * x + put[1] * y) / k, (put[0] * y - put[1] * x) / k]; };
const box = pts => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } return [a, b, c, d]; };

/** THE HANDLES: blank plates in the sea for the four that are too small for a finger even blown up (from north to south) */
export const HANDLES = Object.freeze(['MA', 'RI', 'CT', 'DE']);
/**
 * THE LAYOUT: the lower 48 as wide as the page; under them a band — Alaska over Hawaii on the left, the Northeast blown up on the right with its handles. `usa` = usa.json,
 * `view` = { w, h, top, bottom } → { pose, eye, put: { sheet: put }, pt (points of the page a unit of the table), frame, spot (the Northeast on the big map), handles, … }
 */
export function layout(usa, view) {
  const { w, h, top, bottom } = view, room = bottom - top, W = Math.min(w, room * 1.05), side = (w - W) / 2, L = { w, h, view, put: { main: [1, 0, 0, 0] }, pose: { ...AT, tilt: LEAN, fov: 30 * D, sy: 0.3, dist: 3, px: 0, py: 0 } }, P = L.pose, S = usa.sheets;
  const see = () => { L.eye = eyeOf(P); return box(S.main.frame.map(q => project(L, q))); }, f = h / 2 / Math.tan(P.fov / 2); let B = null;
  for (let i = 0; i < 9; i++) { B = see(); P.dist *= (B[1] - B[0]) / (W - 14); B = see(); P.px += ((B[0] + B[1]) / 2 - w / 2) * P.dist / f; }
  const tall = B[3] - B[2], band = Math.min(room - tall - 30, W * 0.6), slack = Math.max(0, room - tall - band - 30), y0 = top + 12 + slack * 0.4; P.sy += (y0 - B[2]) / h; B = see(); L.pt = f / P.dist; L.main = B;
  const by = B[3] + 12 + slack * 0.2, bh = Math.min(band, bottom - 6 - by), nw = Math.min(W * 0.59, bh * 1.16), ne = { x: side + W - 8 - nw, y: by, w: nw, h: bh }; L.frame = ne;
  const put = (name, r, turn) => {
    let k = 1, o = unproject(L, r.x + r.w / 2, r.y + r.h / 2); const c = Math.cos(turn), s = Math.sin(turn), m = S[name].mid;
    for (let i = 0; i < 8; i++) {
      const set = L.put[name] = [k * c, k * s, o[0] - k * (c * m[0] - s * m[1]), o[1] - k * (s * m[0] + c * m[1])], b = box(S[name].frame.map(q => project(L, onTable(set, q)))), g = Math.min(r.w / (b[1] - b[0]), r.h / (b[3] - b[2]));
      const a = unproject(L, (b[0] + b[1]) / 2, (b[2] + b[3]) / 2), z = unproject(L, r.x + r.w / 2, r.y + r.h / 2); k *= g; o = [o[0] + z[0] - a[0], o[1] + z[1] - a[1]];
    }
  };
  const hs = Math.min(40, Math.max(36, (bh - 12) / HANDLES.length - 4)), hx = ne.x + ne.w - hs - 5;
  put('ne', { x: ne.x + 8, y: ne.y + 7, w: ne.w - hs - 12, h: ne.h - 14 }, TURN);
  const lw = ne.x - side - 22, ah = bh * 0.6; put('ak', { x: side + 10, y: by + 2, w: lw, h: ah - 4 }, 0); put('hi', { x: side + 10 + lw * 0.2, y: by + ah + 8, w: lw * 0.72, h: bh - ah - 14 }, 0);
  // (the handles: a column at the frame's right side, each level with its state as far as the others leave room)
  const list = HANDLES.map(k => ({ key: k, id: STATES.find(s => s.key === k).id, at: project(L, onTable(L.put.ne, usa.states[k].label)), x: hx, y: 0, s: hs })); const gap = (bh - 10 - hs * list.length) / (list.length - 1);
  list.forEach((q, i) => { q.y = ne.y + 5 + i * (hs + gap); }); L.handles = list;
  // (the Northeast's own place on the big map: the little frame)
  const n8 = box(STATES.filter(s => usa.states[s.key].ne).flatMap(s => { const b = usa.states[s.key].box; return [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(q => project(L, q)); })); L.spot = { x: n8[0] - 2, y: n8[2] - 2, w: Math.min(w - 3, n8[1] + 2) - n8[0] + 2, h: n8[3] - n8[2] + 4 };
  // (the same three on the table itself: a finger is read there, wherever the camera stands)
  const on = r => { const a = unproject(L, r.x, r.y + r.h), b = unproject(L, r.x + r.w, r.y); return [a[0], a[1], b[0], b[1]]; }; L.pane = on(ne); L.glass = on({ ...ne, w: hx - 3 - ne.x }); list.forEach(q => { q.on = on({ x: q.x, y: q.y, w: q.s, h: q.s }); }); L.band = unproject(L, 0, by)[1]; return L;
}
/** where a state is looked at: on the blown-up sheet for the eight small ones → { sheet, at: [east, north] } */
export const placeOf = (L, usa, key, p = usa.states[key].label) => { const s = usa.states[key], sheet = s.ne ? 'ne' : s.sheet; return { sheet, at: onTable(L.put[sheet], p) }; };
/** the camera leans in to one state (the capital question): nearer, lower, the state in the free part of the page */
export function leanPose(L, usa, key, view = L.view) {
  const { at, sheet } = placeOf(L, usa, key), s = usa.states[key], k = Math.hypot(L.put[sheet][0], L.put[sheet][1]), size = Math.max(s.box[2] - s.box[0], s.box[3] - s.box[1]) * k, f = L.pose.fov, want = clamp(size * L.pt * 2.1, 105, view.w * 0.5);      // (a small state grows most)
  const dist = clamp(want === 0 ? 1 : size * view.h / 2 / Math.tan(f / 2) / want, L.pose.dist * 0.34, L.pose.dist * 0.72);
  return { ...AT, tilt: 33 * D, fov: f, dist, sy: (view.top + (view.bottom - view.top) * 0.5) / view.h, px: at[0], py: at[1] };
}

// ---- THE FINGER
/** every state's outline on its sheet, for the finger: [{ id, key, rings: [Float32Array x y …], box }] a sheet */
export function outlines(usa, sheets) {
  const out = {};
  for (const [name, s] of Object.entries(usa.sheets)) { const P = sheets[name].v, m = new Map(); let at = 0; for (let i = 0; i < s.rings.length; i += 2) { const n = s.rings[i], id = s.rings[i + 1], r = new Float32Array(n * 2); for (let k = 0; k < n * 2; k++) r[k] = s.mid[k & 1] + P[at * 2 + k] / 32767 * s.half; at += n; if (!m.has(id)) m.set(id, { id, key: stateOf(id).key, rings: [], size: 0 }); m.get(id).rings.push(r); } out[name] = [...m.values()].map(q => ({ ...q, box: box(q.rings.flatMap(r => [...r].reduce((a, v, i) => { if (i & 1) a[a.length - 1].push(v); else a.push([v]); return a; }, []))) })); }
  return out;
}
/** how far a place is from an outline: < 0 inside */
export function away(o, x, y) {
  let d = 1e9, inside = false;
  for (const r of o.rings) for (let n = r.length, i = 0, j = n - 2; i < n; j = i, i += 2) {
    const ax = r[j], ay = r[j + 1], bx = r[i], by = r[i + 1]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
    const ux = bx - ax, uy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1))), q = (ax + ux * t - x) ** 2 + (ay + uy * t - y) ** 2; if (q < d) d = q;
  }
  return inside ? -Math.sqrt(d) : Math.sqrt(d);
}
/** THE LENS: the camera comes nearer, one place of the page staying where it is (finger.js says when, how near, round which) */
export function lens(L, x, y, k) {
  const P = { ...L.pose, dist: L.pose.dist / k }, q = unproject(L, x, y), o = { ...L, pose: P, eye: null, pt: L.pt * k };
  for (let i = 0; i < 3; i++) { o.eye = eyeOf(P); const a = unproject(o, x, y); P.px += q[0] - a[0]; P.py += q[1] - a[1]; } o.eye = eyeOf(P); return o;
}
/** who gives way: a small state's ground reaches a few points into its big neighbours' (pt, by its own size on the page) */
const bonus = (usa, key, pt) => clamp((38 - Math.sqrt(usa.states[key].area) * pt) * 0.55, 0, 9);
/** a finger at x, y of the page → the state it means (its key), or null (off the map). The nearest one, always: there is no dead spot between two states. `big`: only the big map is meant (the lens is open) */
export function pick(L, usa, lines, x, y, big = false) {
  const q = unproject(L, x, y), m = 1 / L.pt, F = L.pane, inNe = !big && q[0] >= F[0] - 4 * m && q[1] <= F[3] + 4 * m && q[0] <= F[2] + 14 * m;
  if (inNe && q[0] > L.handles[0].on[0] - 5 * m) { const mid = h => Math.abs((h.on[1] + h.on[3]) / 2 - q[1]), h = L.handles.reduce((a, b) => (mid(b) < mid(a) ? b : a)); if (q[1] > h.on[1] - 4 * m && q[1] < h.on[3] + 4 * m) return h.key; }
  const sheets = big ? ['main'] : inNe ? ['ne'] : q[1] < L.band + 2 * m && q[0] < F[0] - 4 * m ? ['ak', 'hi', 'main'] : ['main']; let best = null, far = 1e9;
  for (const s of sheets) {
    const put = L.put[s], k = Math.hypot(put[0], put[1]) * L.pt, p = offTable(put, q);
    for (const o of lines[s]) {
      const b = o.box, dx = Math.max(b[0] - p[0], p[0] - b[1], 0), dy = Math.max(b[2] - p[1], p[1] - b[3], 0); if (Math.hypot(dx, dy) * k - 14 > far) continue;
      const small = usa.states[o.key].ne, d = away(o, p[0], p[1]) * k - (s === 'ne' && !small ? -11 : s === 'main' && small ? 0 : bonus(usa, o.key, k)); if (d < far) { far = d; best = o.key; }
    }
  }
  return far < 46 ? best : null;
}
/** two pins nearer than this (pt) would be one blob: the picked city's steps aside, straight away from the capital's */
export const PINS = 20;
export function apart(a, w) { if (!a || !w) return w; const dx = w[0] - a[0], dy = w[1] - a[1], d = Math.hypot(dx, dy); return d >= PINS ? w : d < 0.5 ? [a[0], a[1] + PINS] : [a[0] + dx / d * PINS, a[1] + dy / d * PINS]; }
