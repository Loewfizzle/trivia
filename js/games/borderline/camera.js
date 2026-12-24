// BORDERLINE — THE CAMERA (docs/borderline.md "THE CAMERA"): PURE numbers, no three.js. The globe has radius 1. A POSE = where the camera looks (lon, lat in radians, a point of the
// ground), how far it is from that point, how far it leans south of straight down (tilt), its lens (fov, upright) and the row of the screen (sy, 0 … 1) that point stands on.
export const SPACE = Object.freeze({ tilt: 0, fov: 30 * Math.PI / 180, sy: 0.448 });
const { sin, cos, tan, atan2, asin, acos, sqrt, max, min, abs, log, exp, PI } = Math;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, outCubic = t => 1 - (1 - clamp(t)) ** 3, inOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
export const dirOf = (lon, lat, o = [0, 0, 0]) => { o[0] = cos(lat) * sin(lon); o[1] = sin(lat); o[2] = cos(lat) * cos(lon); return o; };
export const lonLat = p => [atan2(p[0], p[2]), asin(clamp(p[1], -1, 1))];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const between = (a, b) => acos(clamp(dot(a, b), -1, 1));
/** a pose → its eye + its three axes (right, up, and the way it looks) */
export function eyeOf(p) {
  const T = dirOf(p.lon, p.lat), E = [cos(p.lon), 0, -sin(p.lon)], N = cross(T, E), c = cos(p.tilt), s = sin(p.tilt);
  const back = [0, 1, 2].map(i => T[i] * c - N[i] * s);   // (from the ground to the eye: up, leaning south)
  return { C: [0, 1, 2].map(i => T[i] + back[i] * p.dist), R: E, U: [0, 1, 2].map(i => N[i] * c + T[i] * s), F: back.map(v => -v) };
}
/** a point of the world → [x, y] on a w × h page (null: behind the eye); `eye` = eyeOf(pose) */
export function spot(p, eye, pose, w, h) {
  const d = [p[0] - eye.C[0], p[1] - eye.C[1], p[2] - eye.C[2]], z = dot(d, eye.F); if (z <= 1e-6) return null;
  const f = h / 2 / tan(pose.fov / 2); return [w / 2 + dot(d, eye.R) / z * f, pose.sy * h - dot(d, eye.U) / z * f];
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
/** THE WHIRL's speed over its time: up fast, then slower and slower — a table of how far it has come (0 … 1) */
const WHIRL = (() => { const n = 256, a = new Float64Array(n + 1); for (let i = 1; i <= n; i++) { const u = (i - 0.5) / n; a[i] = a[i - 1] + smooth(u / 0.16) * (1 - u) ** 2.35 + 0.0006; } for (let i = 1; i <= n; i++) a[i] /= a[n]; return a; })();
export const whirl = t => { const x = clamp(t) * 256, i = min(255, Math.floor(x)); return lerp(WHIRL[i], WHIRL[i + 1], x - i); };
const wrap = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
/** the lens, the lean, the height: between two poses (the height as we feel it: by ratio) */
export const mix = (a, b, t, o = {}) => { o.dist = exp(lerp(log(a.dist), log(b.dist), t)); o.tilt = lerp(a.tilt, b.tilt, t); o.fov = lerp(a.fov, b.fov, t); o.sy = lerp(a.sy, b.sy, t); return o; };
/**
 * THE TRIP to a stop, from wherever the camera is: `spin(t)` → `drop(t)`, t = 0 … 1 each. first + last: out to space, whole turns round the axis (`way` = +1 / −1), the target slides
 * under the middle at the end. hop: up, along the shortest line over the ground, never higher than it has to be.
 */
export function trip(from, to, { kind, space, way = 1, high = 0 }) {
  const o = {}, A = dirOf(from.lon, from.lat), B = dirOf(to.lon, to.lat), ang = between(A, B);
  if (kind === 'hop') {
    const up = { ...space, dist: clamp(max(high, ang * 1.9, 0.5), 0.3, space.dist) }, s = sin(ang) || 1;
    const axis = ang > 1e-4 ? cross(A, B).map(v => v / s) : [0, 1, 0];
    return { axis, up, spin(t) { mix(from, up, smooth(t * 1.7), o); const e = smooth(t), p = ang > 1e-4 ? [0, 1, 2].map(i => (A[i] * sin((1 - e) * ang) + B[i] * sin(e * ang)) / s) : B, l = lonLat(p); o.lon = l[0]; o.lat = l[1]; return o; }, drop(t) { mix(up, to, inOut(t), o); o.lon = to.lon; o.lat = to.lat; return o; } };
  }
  const turn = wrap(to.lon - from.lon), more = (kind === 'first' ? 2 : 1) * 2 * PI, all = way > 0 ? (turn > 0 ? turn : turn + 2 * PI) + more : (turn < 0 ? turn : turn - 2 * PI) - more;
  return { axis: [0, 1, 0], up: space, spin(t) { mix(from, space, smooth(t * 3.2), o); const e = whirl(t); o.lon = to.lon - all * (1 - e); o.lat = lerp(from.lat, to.lat, smooth((e - 0.25) / 0.75)); return o; }, drop(t) { mix(space, to, inOut(t), o); o.lon = to.lon; o.lat = to.lat; return o; } };
}
