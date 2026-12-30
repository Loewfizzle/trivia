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

/** THE OPEN BOX: the camera's lean over it (flatter: each state is as tall as it can be) · the air between it and the header, the panel, the page's sides · how much lower a chosen state stands there */
const FLAT = 13 * D, AIR = 8;
export const LOWER = 0.55;
/** the least room between the header and the panel the map is laid out in: with none at all the camera would stand inside it */
export const ROOM = 150;
/** the mark in the small box's corner · the open box's X (pt): both in the one corner that is only sea */
export const MARK = 28, CLOSE = 44;
/**
 * THE LAYOUT: the lower 48 as wide as the page; under them a band — Alaska over Hawaii on the left, the Northeast's box on the right. `usa` = usa.json, `view` = { w, h, top, bottom } →
 * { pose, eye, put: { sheet: put }, pt (points of the page a unit of the table), frame (the box), spot (the Northeast on the big map), open (THE BOX OPEN: a layout of its own, the camera on that sheet), … }
 */
export function layout(usa, view) {
  if (view.bottom - view.top < ROOM) view = { ...view, bottom: view.top + ROOM };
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
  put('ne', { x: ne.x + 5, y: ne.y + 5, w: ne.w - 10, h: ne.h - 10 }, TURN);
  const lw = ne.x - side - 22, ah = bh * 0.6; put('ak', { x: side + 10, y: by + 2, w: lw, h: ah - 4 }, 0); put('hi', { x: side + 10 + lw * 0.2, y: by + ah + 8, w: lw * 0.72, h: bh - ah - 14 }, 0);
  // (the Northeast's own place on the big map: the little frame)
  const n8 = box(STATES.filter(s => usa.states[s.key].ne).flatMap(s => { const b = usa.states[s.key].box; return [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(q => project(L, q)); })); L.spot = { x: n8[0] - 2, y: n8[2] - 2, w: Math.min(w - 3, n8[1] + 2) - n8[0] + 2, h: n8[3] - n8[2] + 4 };
  // (the same three on the table itself: a finger is read there, wherever the camera stands)
  const on = r => { const a = unproject(L, r.x, r.y + r.h), b = unproject(L, r.x + r.w, r.y); return [a[0], a[1], b[0], b[1]]; }; L.pane = on(ne); L.glass = on(ne); L.band = unproject(L, 0, by)[1]; L.open = opened(L, usa); return L;
}
/** the camera over the table at another height + lean, the place `q` of the table on the page at `at`: `s` = { pt, tilt, at } → a layout with that camera */
export function over(L, q, s) { const P = { ...L.pose, tilt: s.tilt, dist: L.h / 2 / Math.tan(L.pose.fov / 2) / s.pt }, o = { ...L, pose: P, eye: eyeOf(P), pt: s.pt }, a = unproject(o, s.at[0], s.at[1]); P.px += q[0] - a[0]; P.py += q[1] - a[1]; o.eye = eyeOf(P); return o; }
/** the middle of the Northeast's sheet, on the table: the box grows + shrinks round it */
export const heartOf = (L, usa) => onTable(L.put.ne, usa.sheets.ne.mid);
/** THE BOX OPEN: from the header to the panel, as wide as the page; the camera goes to the sheet, nothing is laid out again */
function opened(L, usa) {
  const { w, top, bottom } = L.view, h = bottom - top - AIR - 2, W = Math.min(w - AIR * 2, h * 1.05), frame = { x: (w - W) / 2, y: top + 4, w: W, h }, q = heartOf(L, usa), mid = [w / 2, frame.y + h / 2], s = { pt: L.pt * 2, tilt: FLAT, at: [...mid] }; let o = over(L, q, s);
  for (let i = 0; i < 8; i++) { const b = box(usa.sheets.ne.frame.map(p => project(o, onTable(L.put.ne, p)))); s.pt *= Math.min((W - 12) / (b[1] - b[0]), (h - 12) / (b[3] - b[2])); s.at[0] += mid[0] - (b[0] + b[1]) / 2; s.at[1] += mid[1] - (b[2] + b[3]) / 2; o = over(L, q, s); }
  return Object.assign(o, { frame, stand: { ...s } });
}
/** is that place of the page in a frame (`air`: this much round it too) */
export const within = (F, x, y, air = 0) => x >= F.x - air && x <= F.x + F.w + air && y >= F.y - air && y <= F.y + F.h + air;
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
/** is a place inside an outline? (only that: a fraction of the work of `away`) */
export function inside(o, x, y) {
  if (x < o.box[0] || x > o.box[1] || y < o.box[2] || y > o.box[3]) return false; let is = false;
  for (const r of o.rings) for (let n = r.length, i = 0, j = n - 2; i < n; j = i, i += 2) { const ay = r[j + 1], by = r[i + 1]; if ((ay > y) !== (by > y) && x < (r[i] - r[j]) * (y - ay) / (by - ay) + r[j]) is = !is; }
  return is;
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
/** IN THE OPEN BOX (pt): how far the two smallest reach into the sea and over their neighbours' borders · OWN: a tap more than this deep inside one of their four neighbours always means that neighbour, whoever
 *  reaches · how far the big ones round the eight step back · farther than SEA from everybody is open sea */
export const REACH = Object.freeze({ RI: 17, DE: 18 }), SEA = 34;
export const OWN = Object.freeze({ MA: 4, CT: 4, NJ: 4, MD: 4 });
const BACK = 11;
/** a finger at x, y of the page → the state it means (its key), or null (off the map). The nearest one, always: there is no dead spot between two states. `on`: 'map' = the lower 48, Alaska, Hawaii (never
 *  the box) · 'main' = the lower 48 alone (the lens is open) · 'ne' = the open box (`L` = its own layout: L.open) */
export function pick(L, usa, lines, x, y, on = 'map') {
  const q = unproject(L, x, y), m = 1 / L.pt, ne = on === 'ne', sheets = ne ? ['ne'] : on === 'map' && q[1] < L.band + 2 * m && q[0] < L.pane[0] - 4 * m ? ['ak', 'hi', 'main'] : ['main']; let best = null, far = 1e9;
  for (const s of sheets) {
    const put = L.put[s], k = Math.hypot(put[0], put[1]) * L.pt, p = offTable(put, q);
    for (const o of lines[s]) {
      const b = o.box, dx = Math.max(b[0] - p[0], p[0] - b[1], 0), dy = Math.max(b[2] - p[1], p[1] - b[3], 0); if (Math.hypot(dx, dy) * k - 16 > far) continue;
      const small = usa.states[o.key].ne, off = away(o, p[0], p[1]) * k; if (ne && off < -OWN[o.key]) return o.key; const d = off - (ne ? REACH[o.key] || (small ? 0 : -BACK) : s === 'main' && small ? 0 : bonus(usa, o.key, k)); if (d < far) { far = d; best = o.key; }
    }
  }
  return far < (ne ? SEA : 46) ? best : null;
}
/** two pins nearer than this (pt) would be one blob: the picked city's steps aside, straight away from the capital's */
export const PINS = 20;
export function apart(a, w) { if (!a || !w) return w; const dx = w[0] - a[0], dy = w[1] - a[1], d = Math.hypot(dx, dy); return d >= PINS ? w : d < 0.5 ? [a[0], a[1] + PINS] : [a[0] + dx / d * PINS, a[1] + dy / d * PINS]; }
/**
 * THE LOWER ONE OF A CAPITAL'S TWO NAMES stands under its dot, and ends LOW pt over the panel at least: where it would not, the name moves and its dot stays: a hair up, else beside the dot (right, then left), else over it.
 * `t`, `up` = { at: the dot, w, h: the name's size, off: from the dot to the name } — it, and the other one, which stands over its own dot (null: none) → null: it stands well · [the name's middle, its top's way from the dot]
 */
export const LOW = 8;
export function clearOf(t, up, floor, wide) {
  const lim = floor - LOW, [x, y] = t.at, mid = v => Math.max(t.w / 2 + 8, Math.min(wide - t.w / 2 - 8, v)), over = y + t.off + t.h - lim; if (over <= 0) return null; if (over <= 3) return [mid(x), t.off - over];
  const u = up && mid(up.at[0]), other = up && [u - up.w / 2, up.at[1] - up.off - up.h, u + up.w / 2, up.at[1] - up.off], pin = q => [q.at[0] - q.off + 2, q.at[1] - q.off + 2, q.at[0] + q.off - 2, q.at[1] + q.off - 2];
  const meet = (a, b, air) => Math.max(0, Math.min(a[2], b[2]) + air - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) + air - Math.max(a[1], b[1]));
  const side = t.w / 2 + t.off + 2, foot = lim - t.h - y, top = Math.min(-t.h / 2, foot), under = up ? Math.min(foot, Math.max(top, other[3] + 4 - y)) : top, spots = [...[top, under, foot].flatMap(d => [[x + side, d], [x - side, d]]), [x, -t.off - t.h]];
  const cost = ([cx, dy]) => { const m = mid(cx), b = [m - t.w / 2, y + dy, m + t.w / 2, y + dy + t.h]; return 6 * meet(b, pin(t), 0) + (up ? meet(b, other, 4) + meet(b, pin(up), 0) : 0) + Math.max(0, b[3] - lim) * t.w; };
  let best = null, least = 1e9; for (const s of spots) { const c = cost(s); if (c < least - 0.5) { least = c; best = s; } } return [mid(best[0]), best[1]];
}
/** both names of a told capital: the right one and, picked wrong, the other (`w`: its dot, stepped aside already) → each one's own place, or null (js/games/borderline/hud.js#place) */
export function toldNames(a, w, ta, tw, here, floor, wide) {
  const A = a && { at: a, w: ta.w, h: ta.hh, off: here ? 15 : 11 }, W = w && { at: w, w: tw.w, h: tw.hh, off: 11 }, up = !W || !A || a[1] <= w[1]; return { up, city: up || !A ? null : clearOf(A, W, floor, wide), wrong: up && W ? clearOf(W, A, floor, wide) : null };
}
