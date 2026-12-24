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
export function stopPose(m, view) {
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
  return best.p;
}
/**
 * THE COUNTRY QUESTION's frame: WHERE IS IT. The country about a third of the page's width (its two sides together: a long thin one is longer), its neighbours whole as far as they can be —
 * the camera steps back for them, most of all for those named in the answers (`must`: their numbers) —, never under `TINY` pt, never farther than the globe itself. A slight lean only.
 * A SMALL country gets less than its share: the page shows at least `SPAN` degrees of the world, or a coast nobody knows would be all there is to see.
 */
export const TINY = 46, SPAN = 18;
export function askPose(m, view, { must = [], space, lean = 24 } = {}) {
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
  p.dist = best.dist; p.lon = lon - best.dx * p.dist / f / max(0.3, cos(lat)); p.lat = lat; p.sy = mid / h + best.dy / h; return p;
}
/** THE WHIRL's speed over its time: up fast, then slower and slower — a table of how far it has come (0 … 1) */
const WHIRL = (() => { const n = 256, a = new Float64Array(n + 1); for (let i = 1; i <= n; i++) { const u = (i - 0.5) / n; a[i] = a[i - 1] + smooth(u / 0.16) * (1 - u) ** 1.1 + 0.0006; } for (let i = 1; i <= n; i++) a[i] /= a[n]; return a; })();
export const whirl = t => { const x = clamp(t) * 256, i = min(255, Math.floor(x)); return lerp(WHIRL[i], WHIRL[i + 1], x - i); };
const wrap = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
/** the lens, the lean, the height: between two poses (the height as we feel it: by ratio) */
export const mix = (a, b, t, o = {}) => { o.dist = exp(lerp(log(a.dist), log(b.dist), t)); o.tilt = lerp(a.tilt, b.tilt, t); o.fov = lerp(a.fov, b.fov, t); o.sy = lerp(a.sy, b.sy, t); return o; };
/** from one place to another, straight over the ground (short ways: the push-in, the lean over the flat map) */
export const glide = (a, b, t, o = {}) => { mix(a, b, t, o); const d = wrap(b.lon - a.lon); o.lon = a.lon + d * t; o.lat = lerp(a.lat, b.lat, t); o.px = lerp(a.px || 0, b.px || 0, t); o.py = lerp(a.py || 0, b.py || 0, t); return o; };
/**
 * THE TRIP to a stop, from wherever the camera is: `spin(t)` → `drop(t)`, t = 0 … 1 each. first + last: out to space, one calm turn round the axis — slow enough to see the countries flash
 * (casino.js) —, never less than WHIRL_MIN (`way` = +1 / −1: a flick's own way; 0: the shorter one that is long enough), the target slides
 * under the middle at the end. hop: out to the whole globe, along the shortest line over the ground. Every spin ends in `space` over the stop: THE LOOK; the drop starts there.
 */
export function trip(from, to, { kind, space, way = 0 }) {
  const o = {}, A = dirOf(from.lon, from.lat), B = dirOf(to.lon, to.lat), ang = between(A, B);
  if (kind === 'hop') {
    const up = space, s = sin(ang) || 1;
    const axis = ang > 1e-4 ? cross(A, B).map(v => v / s) : [0, 1, 0];
    return { axis, up, spin(t) { mix(from, up, easy(t * 2.1), o); const e = easy(t * 1.3), p = ang > 1e-4 ? [0, 1, 2].map(i => (A[i] * sin((1 - e) * ang) + B[i] * sin(e * ang)) / s) : B, l = lonLat(p); o.lon = l[0]; o.lat = l[1]; return o; }, drop(t) { mix(up, to, easy(t), o); o.lon = to.lon; o.lat = to.lat; return o; } };
  }
  const turn = wrap(to.lon - from.lon), least = kind === 'first' ? 80 * PI / 180 : 60 * PI / 180, right = turn > 0 ? turn : turn + 2 * PI, one = right >= least ? right : right + 2 * PI, two = 2 * PI - right >= least ? right - 2 * PI : right - 4 * PI, all = way > 0 ? one : way < 0 ? two : one <= -two ? one : two;
  return { axis: [0, 1, 0], sign: all > 0 ? 1 : -1, up: space, spin(t) { mix(from, space, smooth(t * 3.2), o); const e = whirl(t); o.lon = to.lon - all * (1 - e); o.lat = lerp(from.lat, to.lat, smooth((e - 0.25) / 0.75)); return o; }, drop(t) { mix(space, to, easy(t), o); o.lon = to.lon; o.lat = to.lat; return o; } };
}
