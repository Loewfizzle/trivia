// BORDERLINE — THE CAMERA (docs/borderline.md "THE CAMERA"): PURE numbers, no three.js. The globe has radius 1. A POSE = where the camera looks (lon, lat in radians, a point of the
// ground), how far it is from that point, how far it leans south of straight down (tilt), its lens (fov, upright) and the row of the screen (sy, 0 … 1) that point stands on.
export const SPACE = Object.freeze({ tilt: 0, fov: 30 * Math.PI / 180, sy: 0.448 });
const { sin, cos, tan, atan2, asin, acos, sqrt, max, min, abs, log, exp, PI } = Math;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, outCubic = t => 1 - (1 - clamp(t)) ** 3, inOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
/** the long moves: starts + ends at rest, no jerk anywhere */
export const easy = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const dirOf = (lon, lat, o = [0, 0, 0]) => { o[0] = cos(lat) * sin(lon); o[1] = sin(lat); o[2] = cos(lat) * cos(lon); return o; };
export const lonLat = p => [atan2(p[0], p[2]), asin(clamp(p[1], -1, 1))];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const between = (a, b) => acos(clamp(dot(a, b), -1, 1));
/** a pose → its eye + its three axes (right, up, and the way it looks) */
export function eyeOf(p) {
  const T = dirOf(p.lon, p.lat), E = [cos(p.lon), 0, -sin(p.lon)], N = cross(T, E), c = cos(p.tilt), s = sin(p.tilt);
  const back = [0, 1, 2].map(i => T[i] * c - N[i] * s);   // (from the ground to the eye: up, leaning south)
  const px = p.px || 0, py = p.py || 0;                     // (over the flat map: the place on its table, east + north of the ground point)
  return { C: [0, 1, 2].map(i => T[i] + E[i] * px + N[i] * py + back[i] * p.dist), R: E, U: [0, 1, 2].map(i => N[i] * c + T[i] * s), F: back.map(v => -v) };
}
/** a point of the world → [x, y] on a w × h page (null: behind the eye); `eye` = eyeOf(pose) */
export function spot(p, eye, pose, w, h) {
  const d = [p[0] - eye.C[0], p[1] - eye.C[1], p[2] - eye.C[2]], z = dot(d, eye.F); if (z <= 1e-6) return null;
  const f = h / 2 / tan(pose.fov / 2); return [w / 2 + dot(d, eye.R) / z * f, pose.sy * h - dot(d, eye.U) / z * f];
}
/** the page → the ground it shows (null: the sky) */
export function ground(pose, x, y, w, h) {
  const e = eyeOf(pose), f = h / 2 / tan(pose.fov / 2), a = (x - w / 2) / f, b = (pose.sy * h - y) / f, d = [0, 1, 2].map(i => e.F[i] + e.R[i] * a + e.U[i] * b), l = sqrt(dot(d, d)), D = d.map(v => v / l), k = dot(e.C, D), m = k * k - dot(e.C, e.C) + 1;
  if (m < 0 || k > 0) return null; const t = -k - sqrt(m); return [0, 1, 2].map(i => e.C[i] + D[i] * t);
}
/** the globe's far edge seen over the ground point: its row on the page (0 … 1 of the height) */
export function horizonOf(pose) {
  const e = eyeOf(pose), r = sqrt(dot(e.C, e.C)), down = e.C.map(v => -v / r), a = asin(min(1, 1 / r)) - acos(clamp(dot(down, e.F), -1, 1));
  return pose.sy - tan(a) / 2 / tan(pose.fov / 2);
}
/** the whole globe as the opener shows it, on a w × h page */
export function spacePose(w, h, lon, lat) {
  const px = min(w * 0.44, h * 0.245), a = Math.atan(px / (h / 2 / tan(SPACE.fov / 2)));
  return { lon, lat, dist: 1 / sin(a) - 1, ...SPACE };
}
/** THE OPENER's globe: about 30 pt lower than the spin's, between the title's foot and START (`top`, `bottom`: their edges, page points) — it never touches either; where the page is too short for that it is a little smaller */
export function openPose(w, h, lon, lat, { top, bottom }) {
  const s = spacePose(w, h, lon, lat), gap = 12, R = min(w * 0.44, h * 0.245, (bottom - top) / 2 - gap), mid = clamp(s.sy * h + 30, top + gap + R, bottom - gap - R); return { ...s, dist: 1 / sin(Math.atan(R / (h / 2 / tan(s.fov / 2)))) - 1, sy: mid / h };
}
/**
 * THE FRAME OF A STOP: `m` = the map file's header (c, r, frame), `view` = { w, h, top, bottom } (the free part of the page: under the header, over the question). The country's own
 * outline fills the box there; a small one stays smaller, so that who lives next door can be read. The tilt = the one that puts the far edge of the Earth just under the header.
 */
export function stopPose(m, view, { out = false } = {}) {
  const { w, h, top, bottom } = view, room = bottom - top, [lon, lat] = lonLat(m.c), small = 1 - smooth((m.r * 180 / PI - 1) / 5);
  const wide = min(w, h * 0.62) * lerp(0.66, 0.5, small), box = { x: wide, y: room * lerp(0.68, 0.45, small), mid: top + room * 0.575 };
  const want = (top + room * 0.13) / h; let best = null;
  const trial = deg => {
    const tilt = deg * PI / 180, fov = lerp(30, 46, small) * PI / 180, p = { lon, lat, tilt, fov, sy: box.mid / h, dist: 1 }; let B = null;
    const span = () => { const e = eyeOf(p); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of m.frame) { const s = spot(q, e, p, w, h); if (!s) return null; x0 = min(x0, s[0]); x1 = max(x1, s[0]); y0 = min(y0, s[1]); y1 = max(y1, s[1]); } return [x0, x1, y0, y1]; };
    for (let turn = 0; turn < 3; turn++) {
      let a = log(0.02), b = log(12);
      for (let i = 0; i < 20; i++) { p.dist = exp((a + b) / 2); B = span(); if (B && B[1] - B[0] <= box.x && B[3] - B[2] <= box.y) b = (a + b) / 2; else a = (a + b) / 2; }
      p.dist = exp(b); B = span(); if (!B) break;
      // (the outline's own middle goes to the box's: sideways the eye walks over the ground, up and down the picture slides)
      p.lon += ((B[0] + B[1]) / 2 - w / 2) * p.dist / (h / 2 / tan(fov / 2)) / max(0.3, cos(p.lat)); p.sy += (box.mid - (B[2] + B[3]) / 2) / h;
    }
    if (!B) return;
    const off = abs(horizonOf(p) - want) + (deg - 48) ** 2 * 0.00002;
    if (!best || off < best.off) best = { off, p, deg };
  };
  for (let deg = 32; deg <= 64; deg += 4) trial(deg);
  const near = best.deg; for (let d = -3; d <= 3; d++) if (d && near + d >= 30 && near + d <= 64) trial(near + d);      // (every fourth lean, then the ones beside the best)
  if (out) { const k = lerp(OUT.by, 1, clamp((kmAcross(best.p, view) - OUT.full) / (OUT.none - OUT.full))); if (k > 1) stepBack(best.p, m, view)(best.p.dist * k); } return best.p;
}
/** HOW MUCH OF THE GROUND THE PAGE SHOWS from side to side, in the row the country stands on (km; a page wider than the globe: Infinity) */
export const KM = 6371, kmAcross = (p, { w, h }) => { const a = ground(p, 0, p.sy * h, w, h), b = ground(p, w, p.sy * h, w, h); return a && b ? between(a, b) * KM : Infinity; };
/** a country's outline on the page, flat on the ground → [x0, x1, y0, y1] */
export function outlineOn(m, p, { w, h }) { const e = eyeOf(p); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of m.frame) { const s = spot(q, e, p, w, h); if (!s) return null; x0 = min(x0, s[0]); x1 = max(x1, s[0]); y0 = min(y0, s[1]); y1 = max(y1, s[1]); } return [x0, x1, y0, y1]; }
/** THE CAMERA STEPS BACK from a pose: `(dist)` puts it so far away, and the country's middle stays where it stands on the page → its outline there */
function stepBack(p, m, view) {
  const B = outlineOn(m, p, view), x = (B[0] + B[1]) / 2, y = (B[2] + B[3]) / 2, f = view.h / 2 / tan(p.fov / 2);
  return dist => { p.dist = dist; let b; for (let i = 0; i < 4; i++) { b = outlineOn(m, p, view); p.lon += ((b[0] + b[1]) / 2 - x) * dist / f / max(0.3, cos(p.lat)); p.sy += (y - (b[2] + b[3]) / 2) / view.h; } return outlineOn(m, p, view); };
}
/** THE CAPITAL QUESTION a little farther out: `by` times the distance where the page would show `full` km or less, evenly less up to `none` km, from there on nothing changes */
export const OUT = Object.freeze({ by: 1.5, full: 600, none: 1200 });
/**
 * THE START VIEW of the country question (the owner, Dec 26, twice: "too much zoomed in", then "small countries are specks"): THE MIDDLE. The page shows `europe` / `far` km from side to side, but the size wins over every number of km: no country gets
 * smaller for it than `long` pt on its longer side or `short` on its shorter one. One that shows more already keeps its view, to the number. `ring`: under these it gets the ring (stage.js), `off` = above these the ring goes again.
 * WIDE_WAS = the same morning's (30 / 12, and `least` km always, whatever the size): the daily with its fingers off (daily-run.js#DAILY_FINGERS)
 */
export const WIDE = Object.freeze({ europe: 3300, far: 4000, long: 40, short: 16, ring: Object.freeze({ long: 34, short: 13, off: Object.freeze({ long: 37, short: 14.5 }) }) });
export const WIDE_WAS = Object.freeze({ europe: 3300, far: 4000, least: 2600, long: 30, short: 12, ring: Object.freeze({ long: 40, short: 16 }) });
function widen(p, m, view, km, W) {
  if (kmAcross(p, view) >= km) return p; const to = stepBack(p, m, view), d0 = p.dist, reach = ok => { let a = d0, b = d0 * 8; for (let i = 0; i < 22; i++) { const d = (a + b) / 2; if (ok(to(d))) a = d; else b = d; } return a; };      // (the farthest at which it still holds)
  const fits = B => max(B[1] - B[0], B[3] - B[2]) >= W.long && min(B[1] - B[0], B[3] - B[2]) >= W.short, under = n => () => kmAcross(p, view) < n, goal = reach(under(km)), least = W.least ? reach(under(W.least)) : d0, big = fits(to(d0)) ? reach(fits) : d0; to(max(d0, least, min(goal, big)) * 1.0001); return p;
}
/**
 * THE COUNTRY QUESTION's frame: WHERE IS IT. The country about a third of the page's width (its two sides together: a long thin one is longer), its neighbours whole as far as they can be —
 * the camera steps back for them, most of all for those named in the answers (`must`: their numbers) —, never under `TINY` pt, never farther than the globe itself. A slight lean only.
 * A SMALL country gets less than its share: the page shows at least `SPAN` degrees of the world, or a coast nobody knows would be all there is to see.
 */
export const TINY = 46, SPAN = 18;
/** `km`: THE START VIEW, so much of the world from side to side (0: as it was before Dec 26) · `wide`: whose sizes hold (WIDE, WIDE_WAS) */
export function askPose(m, view, { must = [], space, lean = 24, km = 0, wide: by = WIDE } = {}) {
  const share = 1 / 3;
  const { w, h, top, bottom } = view, room = bottom - top, W = min(w, h * 0.62), [lon, lat] = lonLat(m.c), fov = 30 * PI / 180, f = h / 2 / tan(fov / 2), mid = top + room * 0.52, most = space ? max(space.dist * 0.62, stopPose(m, view).dist * 1.02) : 5;      // (the greatest one, Russia, stands as far away as in its close-up)
  const p = { lon, lat, tilt: lean * PI / 180, fov, sy: mid / h, dist: 1 };
  const boxOf = (pts, e) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of pts) { const s = dot(q, e.C) > 1.0 ? spot(q, e, p, w, h) : null; if (!s) return null; x0 = min(x0, s[0]); x1 = max(x1, s[0]); y0 = min(y0, s[1]); y1 = max(y1, s[1]); } return [x0, x1, y0, y1]; };
  /** the distance at which the country is `size` pt big */
  const back = size => { let a = log(0.03), b = log(most); for (let i = 0; i < 18; i++) { p.dist = exp((a + b) / 2); const B = boxOf(m.frame, eyeOf(p)), bw = B ? B[1] - B[0] : 1e9, bh = B ? B[3] - B[2] : 1e9; if (B && sqrt(bw * bh) <= size && bw <= W * 0.62 && bh <= room * 0.6) b = (a + b) / 2; else a = (a + b) / 2; } p.dist = exp(b); return boxOf(m.frame, eyeOf(p)); };
  const wideDeg = 2 * m.r * 180 / PI * 0.8, full = clamp(W * wideDeg / SPAN, TINY * 1.02, share * W), hood = (m.hood || []).filter(n => n[1].length), wide = m.frame.length ? full : 0; let best = null;
  for (let i = 0; i <= 12; i++) {
    const size = max(TINY * 0.86, wide * 0.93 ** i); p.lon = lon; p.lat = lat; p.sy = mid / h; let B = back(size); if (!B) continue;
    if (max(B[1] - B[0], B[3] - B[2]) < TINY && best) break;
    // (the country + the neighbours that fit = what the page is centred on; the country itself never leaves its middle part)
    const e = eyeOf(p), boxes = hood.map(([id, pts]) => ({ id, b: boxOf(pts, e) })), U = [...B]; for (const { b } of boxes) if (b && b[1] - b[0] < w * 0.8 && b[3] - b[2] < room * 0.8) { U[0] = min(U[0], b[0]); U[1] = max(U[1], b[1]); U[2] = min(U[2], b[2]); U[3] = max(U[3], b[3]); }
    const cx = (B[0] + B[1]) / 2, cy = (B[2] + B[3]) / 2, dx = clamp(w / 2 - (U[0] + U[1]) / 2, w / 2 - cx - w * 0.14, w / 2 - cx + w * 0.14), dy = clamp(mid - (U[2] + U[3]) / 2, mid - cy - room * 0.12, mid - cy + room * 0.12);
    let whole = 0, all = 0; for (const { id, b } of boxes) { const k = must.includes(id) ? 4 : 1; all += k; if (b && b[0] + dx > 2 && b[1] + dx < w - 2 && b[2] + dy > top - 6 && b[3] + dy < bottom + 4) whole += k; }
    const good = (all ? whole / all : 1) - (1 - size / full) * (must.length ? 0.55 : 0.7);
    if (!best || good > best.good + 1e-6) best = { good, dist: p.dist, dx, dy };
  }
  p.dist = best.dist; p.lon = lon - best.dx * p.dist / f / max(0.3, cos(lat)); p.lat = lat; p.sy = mid / h + best.dy / h; return km ? widen(p, m, view, km, by) : p;
}
const wrap = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
/** the lens, the lean, the height: between two poses (the height as we feel it: by ratio) */
export const mix = (a, b, t, o = {}) => { o.dist = exp(lerp(log(a.dist), log(b.dist), t)); o.tilt = lerp(a.tilt, b.tilt, t); o.fov = lerp(a.fov, b.fov, t); o.sy = lerp(a.sy, b.sy, t); return o; };
/** from one place to another, straight over the ground (short ways: the push-in, the lean over the flat map) */
export const glide = (a, b, t, o = {}) => { mix(a, b, t, o); const d = wrap(b.lon - a.lon); o.lon = a.lon + d * t; o.lat = lerp(a.lat, b.lat, t); o.px = lerp(a.px || 0, b.px || 0, t); o.py = lerp(a.py || 0, b.py || 0, t); return o; };
/** a stretch of a path from a (at speed va) to b (at speed vb) in T, no jerk at its ends → the place at x = 0 … T */
const reach = (a, va, b, vb, T, x) => { const u = clamp(x / T), d = b - a, p = va * T, q = vb * T, u3 = u * u * u; return a + p * u + u3 * ((10 * d - 6 * p - 4 * q) + u * ((-15 * d + 8 * p + 7 * q) + u * (6 * d - 3 * p - 3 * q))); };
/** how long each kind takes (stop.js#LONG.spin) · when the globe has arrived · when it is out in space (ms) · the least it turns · the open sea: a view with fewer countries than this · how long it may be on the page (ms) · the fastest it turns (radians a frame) */
const WAY = { first: { ms: 3500, there: 2950, out: 800, least: 98 }, hop: { ms: 1900, there: 1560, out: 520, least: 50 }, last: { ms: 2800, there: 2380, out: 560, least: 90 } };
export const OPEN_SEA = 14, RUSH = 330, FASTEST = 0.078;
/**
 * THE TRIP to a stop, from wherever the camera is: `spin(t)` → `drop(t)`, t = 0 … 1 each. Out to space, then over the globe BY WAY OF ONE PLACE, chosen here among many: the one that keeps the
 * most countries on the page while they flash (casino.js; `rich(lon, lat)` = how many a view shows), and crosses the open sea in no more than RUSH ms. first + last turn at least WAY.least degrees; `way` = +1 / −1: a flick's own way
 * comes first; 0: any. Every spin ends in `space` over the stop: THE LOOK; the drop starts there.
 */
export function trip(from, to, { kind, space, way = 0, rich = null }) {
  const o = {}, W = WAY[kind], R = PI / 180, lonB = from.lon + wrap(to.lon - from.lon), F = 1000 / 60, storm = W.ms * (kind === 'first' ? 0.4 : 0.38), ways = []; let best = null;
  const lat0 = clamp(from.lat, -1.1, 1.1), home = rich && rich(to.lon, to.lat) < OPEN_SEA, plan = (mid, midLat, tm, end) => {
    const s1 = (mid - from.lon) / tm, s2 = (end - mid) / (W.there - tm), v = s1 * s2 > 0 ? 2 * s1 * s2 / (s1 + s2) : 0, l1 = (midLat - lat0) / tm, l2 = (to.lat - midLat) / (W.there - tm), vl = l1 * l2 > 0 ? 2 * l1 * l2 / (l1 + l2) : 0;
    return { lon: t => (t < tm ? reach(from.lon, 0, mid, v, tm, t) : reach(mid, v, end, 0, W.there - tm, t - tm)), lat: t => (t < tm ? reach(lat0, 0, midLat, vl, tm, t) : reach(midLat, vl, to.lat, 0, W.there - tm, t - tm)) };
  };
  const mark = (p, by) => {      // (how good a way is: land on the page while the storm is on, the sea crossed in a rush, never too fast, no farther than it must)
    let good = 0, n = 0, sea = 0, over = 0, all = 0, a = p.lon(0), b = p.lat(0);
    for (let t = by; t <= W.there; t += by) { const lon = p.lon(t), lat = p.lat(t), d = Math.hypot((lon - a) * cos(lat), lat - b); all += d; over = max(over, d / by * F); a = lon; b = lat; const r = rich ? rich(lon, lat) : 60; if (t > 100 && t <= storm + 300) { good += (min(r, 90) / 90) ** 2; n++; } if (r < OPEN_SEA && !(home && t > W.there * 0.62)) sea += by; }
    return good / n - max(0, sea - RUSH + 130) / 100 - max(0, over - FASTEST) * 60 - max(0, W.least * R - all) * 1.5 - all * 0.035;
  };
  for (let k = -20; k <= 20; k++) {
    if (way && k * way < 5) continue; const mid = from.lon + k * 15 * R;
    for (const turn of [-1, 0, 1]) { const end = lonB + turn * 2 * PI; if (abs(end - mid) > 1.25 * PI || (way && abs(end - from.lon) > 2.4 * PI)) continue; for (const midLat of [0.12, 0.42, 0.6]) for (const tm of [0.36, 0.5]) { const p = plan(mid, midLat, tm * W.there, end), less = way && (end - mid) * way < 0 ? 0.12 : 0; ways.push({ g: mark(p, 125) - less, p, mid, end, less }); } }
  }
  // (a rough look at all of them, a close one at the best: this is worked out in the spin's first frame)
  for (const c of ways.sort((a, b) => b.g - a.g).slice(0, 14)) { c.g = mark(c.p, 50) - c.less; if (!best || c.g > best.g) best = c; }
  const p = best.p, sign = way || (best.mid - from.lon || best.end - from.lon) >= 0 ? way || 1 : -1;
  return { axis: [0, 1, 0], sign, up: space, spin(t) { const x = clamp(t) * W.ms, u = clamp(x / W.out); mix(from, space, kind === 'first' ? smooth(u) : 1 - (1 - smooth(min(1, u * 1.25))) ** 2, o); o.lon = p.lon(min(x, W.there)); o.lat = p.lat(min(x, W.there)); o.px = o.py = 0; return o; }, drop(t) { mix(space, to, easy(t), o); o.lon = to.lon; o.lat = to.lat; return o; } };
}
