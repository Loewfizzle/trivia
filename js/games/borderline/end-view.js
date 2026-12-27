// BORDERLINE — THE END, IN NUMBERS AND WORDS (docs/borderline.md "THE END SCREEN"): PURE. One shape for every end there is, the server's own `ended` (api/_lib/borderline-daily.js#endOf):
//   E = { right, of, ms, rows: [countries, capitals, states, state capitals] (five true / false each), list: [{ key, name, capital, said: [picked country | null, picked city | null] }], states: [{ key, name, capital, put: key | null, said }] }
// The lab, the end of a live run and a run that is taken up again make it from the run itself (`endOfRun`); a finished ticket has the server's. The page (end.js) and the globe (stage.js) read nothing else.
import { scoreOf } from './stop.js';
import { stateBy } from './states.js';
import { eyeOf, spot, dirOf, lonLat, clamp } from './camera.js';

const said = (ask, pick) => (ask && pick >= 0 ? ask.choices[pick] ?? null : null), up = s => String(s).toLocaleUpperCase('en');
export function endOfRun(r) {
  const s = scoreOf(r); return { right: s.right, of: s.of, ms: s.ms, rows: s.rows, list: r.stops.map((q, i) => ({ key: q.key, name: q.name, capital: q.capital, said: [0, 1].map(k => said(q.asks[k], r.picks[i][k])) })), states: r.states.map((q, i) => ({ key: q.key, name: q.name, capital: q.capital, put: r.find.put[i] || null, said: said(q.ask, r.spicks[i]) })) };
}
/** THE 50 STATES: the same run, its five are states: rows 2 + 3, and the ones on the map (`named`: they were picked from four, never tapped on a map) */
export const asStates = E => ({ ...E, named: true, rows: [[], [], E.rows[0], E.rows[1]], list: [], states: E.list.map(q => ({ key: q.key, name: q.name, capital: q.capital, put: q.said[0], said: q.said[1] })) });
/** which country (or none) a box is about: rows 0 + 1 = a country, its capital · 2 + 3 = a state, its capital */
export const countryOfBox = (E, row, i) => (row < 2 && E.list[i] ? E.list[i].name : null);
/** THE TWO LINES of a box: what it was · what the player did */
export function linesOf(E, row, i) {
  const q = row < 2 ? E.list[i] : E.states[i], one = `${up(q.name)}. Capital: ${up(q.capital)}.`; if (E.rows[row][i]) return [one, 'You got it.'];
  if (row === 2 && !E.named) { const s = q.put && stateBy(q.put); return [one, s ? `You tapped ${up(s.name)}.` : 'You left it empty.']; }
  const w = row < 2 ? q.said[row] : row === 2 ? q.put : q.said; return [one, w ? `You picked ${up(w)}.` : 'You ran out of time.'];
}
/** a finger at x, y → the box it means: the nearest one, no dead ground between them; more than `air` pt outside all of them: none (−1). `rects` = [{ x, y, w, h }] */
export function boxAt(rects, x, y, air = 10) {
  if (!rects.length) return -1; const x0 = Math.min(...rects.map(r => r.x)), x1 = Math.max(...rects.map(r => r.x + r.w)), y0 = Math.min(...rects.map(r => r.y)), y1 = Math.max(...rects.map(r => r.y + r.h));
  if (Math.hypot(Math.max(x0 - x, x - x1, 0), Math.max(y0 - y, y - y1, 0)) > air) return -1; let best = 0, least = 1e9;
  rects.forEach((r, i) => { const d = Math.hypot(Math.max(r.x - x, x - r.x - r.w, 0), Math.max(r.y - y, y - r.y - r.h, 0)); if (d < least) { least = d; best = i; } }); return best;
}

// ---- THE GLOBE BEHIND THE SCORE
/** its radius on the page: 0.655 of the width; on a page wider than it is tall the height decides */
export const WIDE = 0.655, radiusOf = (w, edge) => Math.min(w * WIDE, edge * 0.74);
/** the whole globe with its lower edge at `edge` (pt), looking at lon, lat */
export function globePose(view, edge, lon, lat) { const R = radiusOf(view.w, edge), fov = 30 * Math.PI / 180, f = view.h / 2 / Math.tan(fov / 2); return { lon, lat, tilt: 0, fov, dist: 1 / Math.sin(Math.atan(R / f)) - 1, sy: (edge - R) / view.h, px: 0, py: 0 }; }
const seen = (v, eye) => v[0] * eye.C[0] + v[1] * eye.C[1] + v[2] * eye.C[2] > 1.02;
/** where the globe begins: the side of it where most of the right countries stand well on the page (between the header and the score); none right: the first country. `dirs` = where they are (directions), `first` = the first country's */
export function faceOf(dirs, first, view, edge, top) {
  const list = dirs.length ? dirs : first ? [first] : []; if (!list.length) return [0.35, 0.5]; const mid = [view.w / 2, top / 2]; let best = null;
  for (let a = -20; a <= 60; a += 5) for (let o = -180; o < 180; o += 5) {
    const p = globePose(view, edge, o * Math.PI / 180, a * Math.PI / 180), eye = eyeOf(p); let n = 0, far = 0;
    for (const v of list) { const q = seen(v, eye) ? spot(v, eye, p, view.w, view.h) : null; if (q && q[0] > 48 && q[0] < view.w - 48 && q[1] > 46 && q[1] < top - 46) { n++; far += Math.hypot(q[0] - mid[0], q[1] - mid[1]) / view.w; } }
    const good = n - far / list.length * 0.5 - Math.abs(a - 30) * 0.002; if (!best || good > best.good) best = { good, n, at: [p.lon, p.lat] };
  }
  return best.at;
}
/** the globe turned so that the place `v` stands at the page's middle, at the row `y` (pt) */
export function turnTo(view, edge, v, y) {
  const [lon, lat] = lonLat(v); let a = -1.5, b = 1.5; const at = la => { const p = globePose(view, edge, lon, la), e = eyeOf(p); return [p, e]; };
  // (the farther north the eye, the lower the place: a plain halving; it stays on the near side)
  a = Math.max(a, lat - 1.2); b = Math.min(b, lat + 1.2); for (let i = 0; i < 26; i++) { const m = (a + b) / 2, [p, e] = at(m), q = spot(v, e, p, view.w, view.h); if (q && q[1] < y) a = m; else b = m; } return globePose(view, edge, lon, (a + b) / 2);
}
/** a country on the page as that pose shows it: { x, y, w, h } of its outline */
export function sizeOn(points, pose, view) { const e = eyeOf(pose); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const v of points) { if (!seen(v, e)) continue; const q = spot(v, e, pose, view.w, view.h); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return x1 < x0 ? null : { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; }
/** narrower than this (pt) a country gets a ring */
export const TINY = 24;
/** the outline of a missed country (pt): one that has room · one narrower than NARROW, or it would look filled · the tapped one, narrow or not */
export const EDGE = Object.freeze({ wide: 3, thin: 2, told: 5, toldThin: 3 }), NARROW = 14;
/** how narrow a country is (radians): the least width of its outline from any side, seen from straight above its middle */
export function breadthOf(points, at) {
  const [o, a] = lonLat(at), E = [Math.cos(o), 0, -Math.sin(o)], N = [-Math.sin(a) * Math.sin(o), Math.cos(a), -Math.sin(a) * Math.cos(o)]; let least = 9;
  const flat = points.map(v => [v[0] * E[0] + v[2] * E[2], v[0] * N[0] + v[1] * N[1] + v[2] * N[2]]); for (let k = 0; k < 24; k++) { const c = Math.cos(k * Math.PI / 24), s = Math.sin(k * Math.PI / 24); let lo = 9, hi = -9; for (const [x, y] of flat) { const q = x * c + y * s; if (q < lo) lo = q; if (q > hi) hi = q; } least = Math.min(least, hi - lo); } return least;
}
/**
 * WHICH SIDE IS OUTSIDE: every line of country `id` gets a mark in its own sides' spare byte (`I`, the third): 1 = its side a lies to the LEFT of the way it runs, 2 = to the right. A place just left of the line's
 * longest piece is asked whether it is in the country: how many of its borders stand due north of it (along a meridian: the map's own cut at 180° is one, so it is never missed there).
 */
export function sideOf(P, I, id) {
  const n = I.length / 4, at = i => lonLat([P[i * 4] / 32767, P[i * 4 + 1] / 32767, P[i * 4 + 2] / 32767]), segs = [], runs = [], wrap = x => (x > Math.PI ? x - 2 * Math.PI : x < -Math.PI ? x + 2 * Math.PI : x);
  for (let i = 0, from = -1; i < n; i++) { if (I[i * 4] !== id && I[i * 4 + 1] !== id) { from = -1; continue; } if (from < 0) from = i; if (P[i * 4 + 3] > 0) segs.push([at(i), at(i + 1)]); else { if (i > from) runs.push([from, i]); from = -1; } }
  const inside = (lon, lat) => { let odd = false; for (const [a, b] of segs) { const x0 = wrap(a[0] - lon), x1 = x0 + wrap(b[0] - a[0]); if ((x0 > 0) !== (x1 > 0) && a[1] + (b[1] - a[1]) * (-x0 / (x1 - x0)) > lat) odd = !odd; } return odd; };
  for (const [p, q] of runs) {
    const list = []; for (let i = p; i < q; i++) { const a = at(i), b = at(i + 1), k = Math.cos((a[1] + b[1]) / 2), dx = wrap(b[0] - a[0]) * k, dy = b[1] - a[1]; list.push([Math.hypot(dx, dy), a, dx, dy, k]); } list.sort((a, b) => b[0] - a[0]);
    let left = 0; for (const [l, a, dx, dy, k] of list.slice(0, 5)) { const e = Math.min(0.0006, l * 0.2) / l; left += inside(a[0] + (dx / 2 - dy * e) / k, a[1] + dy / 2 + dx * e) ? 1 : -1; }
    for (let i = p; i <= q; i++) I[i * 4 + 2] = (I[i * 4] === id) === left > 0 ? 1 : 2;
  }
}
/** WHERE ITS NAME STANDS: beside it, right, then left; else over or under it; a country with no room round it carries it. `B` = its box, w × h = the name's → [x, y, on it?] */
export function nameBeside(B, w, h, view, top, ring = 0) {
  const hw = Math.max(B.w / 2, ring), hh = Math.max(B.h / 2, ring), g = 9, x1 = B.x + hw + g + w / 2, x2 = B.x - hw - g - w / 2; if (x1 + w / 2 < view.w - 10) return [x1, B.y, false]; if (x2 - w / 2 > 10) return [x2, B.y, false];
  const x = clamp(B.x, w / 2 + 10, view.w - w / 2 - 10), y1 = B.y + hh + g + h / 2, y2 = B.y - hh - g - h / 2; if (y1 + h / 2 < top - 6) return [x, y1, false]; if (y2 - h / 2 > 62) return [x, y2, false]; return [x, B.y, true];
}

/**
 * A COUNTRY'S HOME on the globe: the points of its outline that belong to its main land (what lies within two degrees of one another: Alaska, French Guiana, Svalbard are left out) → { at: the middle (a direction), points }.
 * `grid` = who is where, a degree each (360 × 180) · `P`, `I` = the world's border points and their two sides (maps.js#segments)
 */
export function homeOf(grid, P, I, id, lon, lat) {
  const cell = (x, y) => (y < 0 || y > 179 ? -1 : y * 360 + ((x % 360) + 360) % 360), cx = Math.floor(lon + 180), cy = Math.floor(90 - lat), mine = new Set(), todo = [];
  for (let r = 0; r <= 4 && !todo.length; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const c = cell(cx + x, cy + y); if (c >= 0 && grid[c] === id && !mine.has(c)) { mine.add(c); todo.push(c); } }
  while (todo.length) { const c = todo.pop(), x0 = c % 360, y0 = Math.floor(c / 360); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const n = cell(x0 + x, y0 + y); if (n >= 0 && grid[n] === id && !mine.has(n)) { mine.add(n); todo.push(n); } } }
  const near = c => { const x0 = c % 360, y0 = Math.floor(c / 360); for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (mine.has(cell(x0 + x, y0 + y))) return true; return false; }, label = dirOf(lon * Math.PI / 180, lat * Math.PI / 180), points = [];
  for (let i = 0; i < P.length / 4; i++) { if (I[i * 4] !== id && I[i * 4 + 1] !== id) continue; const v = [P[i * 4] / 32767, P[i * 4 + 1] / 32767, P[i * 4 + 2] / 32767], [o, a] = lonLat(v); if (mine.size ? near(cell(Math.floor(o * 180 / Math.PI + 180), Math.floor(90 - a * 180 / Math.PI))) : v[0] * label[0] + v[1] * label[1] + v[2] * label[2] > 0.9976) points.push(v); }      // (too small for the grid: what lies within four degrees of its name's place)
  if (!points.length) return { at: label, points: [label] };
  // (its middle: of the box round it, seen from straight above; twice, so it does not matter where one began)
  let at = label; for (let k = 0; k < 3; k++) { const [o, a] = lonLat(at), E = [Math.cos(o), 0, -Math.sin(o)], N = [-Math.sin(a) * Math.sin(o), Math.cos(a), -Math.sin(a) * Math.cos(o)]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const v of points) { const x = v[0] * E[0] + v[2] * E[2], y = v[0] * N[0] + v[1] * N[1] + v[2] * N[2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, z = Math.sqrt(Math.max(0, 1 - mx * mx - my * my)); at = [0, 1, 2].map(i => at[i] * z + E[i] * mx + N[i] * my); }
  return { at, points };
}
