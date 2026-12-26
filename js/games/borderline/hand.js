// BORDERLINE — YOUR FINGERS MOVE THE GLOBE (docs/borderline.md "PINCH AND DRAG"): PURE, no page, no three.js. While a COUNTRY question is open: one finger drags (the ground sticks to it), two pinch about their middle, a mouse has its wheel.
// North stays up, the lean stays as it is. The country never leaves the free part of the page. When the question closes the globe goes back to its start, where every name of the reveal was planned (stage.js#poseFor).
// The stage says what the phone said (down, move, up, wheel) and asks once a frame where the camera stands; a pose is worked out there and nowhere else.
import { clamp, lerp, outCubic, eyeOf, spot, ground } from './camera.js';

const { sin, cos, tan, asin, atan2, hypot, log, exp, min, max, abs, PI } = Math;
/** THE LIMITS: in to so much of the start's distance · beyond one the globe follows so much of the way, and is back in so long (ms) · the glide after a finger · the way back */
export const NEAR = 0.6, SOFT = 1 / 3, BACK = 200, GLIDE = 250, HOME = 280;
/** a touch that begins so near the page's left or right edge is the phone's own (its way back) */
export const EDGE = 20;
/** how near the free page's rim the country may come (pt), how flat on the globe's edge it may lie (1 = it faces us) · `far`: the same while a finger pulls beyond the limit: never past it */
const RIM = 14, FACE = 0.34, RIM_FAR = 3, FACE_FAR = 0.2, LAT = 1.22, LAT_FAR = 1.3, ARCTIC = 1.25, LIMB = 0.95;
const wrap = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, focal = (p, v) => v.h / 2 / tan(p.fov / 2);

/** the middle of the ball on the page: it depends on the distance, the lean and the row alone, never on the place */
const middle = (p, v) => [v.w / 2, p.sy * v.h + focal(p, v) * sin(p.tilt) / (cos(p.tilt) + p.dist)];
/** the ray through a place of the page, in the ground point's own frame → [east, north, up] of what it meets, or null: the sky */
const under = (p, x, y, v) => ground({ ...p, lon: 0, lat: 0, px: 0, py: 0 }, x, y, v.w, v.h);
/** a place of the page, pulled in onto the ball if it lies beside it or on its very edge */
function pull(p, x, y, v) {
  const [mx, my] = middle(p, v), dx = x - mx, dy = y - my, on = k => under(p, mx + dx * k, my + dy * k, v); if (on(1 / LIMB)) return [x, y];
  let a = 0, b = 1 / LIMB; for (let i = 0; i < 16; i++) { const k = (a + b) / 2; if (on(k)) a = k; else b = k; } return [mx + dx * a * LIMB, my + dy * a * LIMB];
}
/** THE GROUND STICKS: the pose turned (north up) until the place `g` stands at x, y of the page. Exact, no search */
export function place(p, g, x, y, v) {
  const [e, n, t] = under(p, ...pull(p, x, y, v), v) || [0, 0, 1], lat = clamp(asin(clamp(g[1] / hypot(n, t), -1, 1)) - atan2(n, t), -LAT_FAR, LAT_FAR); return { ...p, lat, lon: wrap(atan2(g[0], g[2]) - atan2(e, t * cos(lat) - n * sin(lat))) };
}

/** WHAT IS ALLOWED for one country on one page. `head` = its map's header, `start` = the question's own view, `up` = how high it stands over the ground */
export function limitsOf(head, start, view, space, up = 0) {
  const v = view, f = focal(start, v), mid = (v.top + v.bottom) / 2, round = min(v.w / 2, (v.bottom - v.top) / 2) - 6, s = sin(start.tilt), c = cos(start.tilt), points = head.frame.map(q => (up ? [q, q.map(z => z * (1 + up))] : [q]));
  /** the whole globe: as big as it is in space, or as the free page allows */
  const most = max(space.dist, 1 / sin(Math.atan(round / f)) - 1, start.dist * 1.01), last = (mid - f * s / (c + most)) / v.h;
  /** the row the ground point stands on: the start's own; out toward the whole globe the ball goes to the middle of the free page */
  const row = d => lerp(start.sy, last, clamp(log(d / start.dist) / log(most / start.dist))), at = (d, p = start) => ({ ...p, tilt: start.tilt, fov: start.fov, dist: d, sy: row(d) });
  /** the country on the page, its ground and its top → [x0, x1, y0, y1, how flat its flattest place lies] */
  function box(p) {
    const e = eyeOf(p), C = e.C; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, face = 1; for (const both of points) {
      const q = both[0], d = [C[0] - q[0], C[1] - q[1], C[2] - q[2]]; face = min(face, (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / hypot(...d));
      for (const k of both) { const a = spot(k, e, p, v.w, v.h); if (!a) return null; x0 = min(x0, a[0]); x1 = max(x1, a[0]); y0 = min(y0, a[1]); y1 = max(y1, a[1]); }
    } return [x0, x1, y0, y1, face];
  }
  const B0 = box(start), rim = r => [min(r, B0[0], v.w - B0[1]), min(r, B0[2] - v.top), min(r, v.bottom - B0[3])], soft = { r: rim(RIM), face: min(FACE, B0[4]), lat: max(LAT, abs(start.lat)) }, hard = { r: rim(RIM_FAR), face: min(FACE_FAR, B0[4]), lat: LAT_FAR };
  /** how far the country must move on the page to stand in it */
  const off = (B, { r }) => { const over = (a, b, lo, hi) => (b - a > hi - lo ? (lo + hi - a - b) / 2 : a < lo ? lo - a : b > hi ? hi - b : 0); return [over(B[0], B[1], r[0], v.w - r[0]), over(B[2], B[3], v.top + r[1], v.bottom - r[2])]; };
  const fine = (p, L) => { const B = box(p); if (!B || B[4] < L.face - 1e-4 || B[1] - B[0] > v.w - 2 * L.r[0] + 0.3 || B[3] - B[2] > v.bottom - v.top - L.r[1] - L.r[2] + 0.3) return false; const [x, y] = off(B, L); return abs(x) < 0.3 && abs(y) < 0.3; };
  const where = p => spot(head.c, eyeOf(p), p, v.w, v.h);
  /** the country in the middle of the free page, from this far away */
  function centred(d) { let p = place(at(d), head.c, v.w / 2, mid, v); for (let i = 0; i < 4; i++) { const B = box(p), a = where(p); if (!B || !a) break; p = place(p, head.c, a[0] + v.w / 2 - (B[0] + B[1]) / 2, a[1] + mid - (B[2] + B[3]) / 2, v); } return p; }
  /** … moved over the page until it stands in it */
  function slide(q, w) { for (let i = 0; i < 14; i++) { const b = box(q), a = b && where(q); if (!a) break; const [x, y] = off(b, w); if (abs(x) + abs(y) < 0.05) break; q = place(q, head.c, a[0] + x, a[1] + y, v); } return q; }
  /** from this far away it fits, and there is room to move it: in the middle and at every side (it is a little bigger further down) */
  const roomy = (d, w) => { const p = centred(d), a = where(p); return fine(p, w) && [[0, -1], [0, 1], [-1, 0], [1, 0]].every(([x, y]) => { let q = p; for (let k = 1; k < 4; k++) q = slide(place(q, head.c, a[0] + x * v.w * k / 4, a[1] + y * v.h * k / 4, v), w); const B = box(q); return !B || B[4] < w.face || fine(q, w); }); };
  /** the nearest pose that is allowed, from the same distance: turned toward us, then moved onto the page */
  function hold(p, w = soft) {
    const u = w === soft && p.dist < least ? clamp(log(p.dist / least) / log(tight / least)) : 0, L = u ? { ...soft, r: soft.r.map((z, i) => lerp(z, hard.r[i], u)) } : w;      // (nearer than the limit it would not fit into the rim any more: the rim gives)
    let q = abs(p.lat) > L.lat ? { ...p, lat: clamp(p.lat, -L.lat, L.lat) } : p; const B = box(q); if (B && B[4] >= L.face && off(B, L).every(z => abs(z) < 0.05)) return q;
    const home = centred(p.dist), way = (a, u) => ({ ...a, lon: a.lon + wrap(home.lon - a.lon) * u, lat: lerp(a.lat, home.lat, u) }), first = (a, ok) => { let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const u = (lo + hi) / 2; if (ok(way(a, u))) hi = u; else lo = u; } return way(a, hi); };
    if (!B || B[4] < L.face) q = first(q, z => { const b = box(z); return !!b && b[4] >= L.face; });
    q = slide(q, L);
    return fine(q, L) ? q : first(q, z => fine(z, L));
  }
  /** the nearest it may be seen from, between two distances */
  const near = (a, b, w) => { if (roomy(a, w)) return a; for (let i = 0; i < 10; i++) { const d = (a + b) / 2; if (roomy(d, w)) b = d; else a = d; } return b; }, least = near(start.dist * NEAR, start.dist, soft), tight = near(least * 0.7, least, hard);
  return { start, view: v, least, tight, most, soft, hard, box, hold, at, where, fine, centred, c: head.c };
}
/** THE RING (camera.js#WIDE `ring`): how long and how short the country is on the page → is it on? In between it stays as it was */
export const ringed = (long, short, was, R) => (long < R.long || short < R.short ? true : long > R.off.long && short > R.off.short ? false : was);
/** … and how wide: the usual one (0), or round something longer (Gambia) */
/** how small it stands there, 0 … 1: its light outline takes the country's own colour, or it would cover it (the review: "a few pale pixels") */
export const smallness = (long, short, R) => clamp(max((R.long - long) / 20, (R.short - short) / 8), 0, 1);
export const ringWide = long => (long > 36 ? max(68, Math.round(long + 14)) : 0);

export function createHand(calm = false) {
  const down = new Map(); let L = null, pose = null, grip = null, move = null, off = null, fast = [], over = false, travel = 0, wheel = null, shown = false, late = false, seen = 0, stood = [0, 0, 1];
  const free = () => [...down.values()].filter(f => !f.spent), mid = l => [l.reduce((a, f) => a + f.x, 0) / l.length, l.reduce((a, f) => a + f.y, 0) / l.length], span = l => max(24, hypot(l[0].x - l[1].x, l[0].y - l[1].y));
  /** a pose from this far away, still leaning as it did when a finger ended the camera's own last move */
  const from = d => { const p = L.at(d, pose); if (off) { p.tilt += off.tilt; p.sy += off.sy; } return p; };
  /** the place under x, y is held from now on. One that cannot be (the sky, the globe's very edge, near or beyond the pole): the nearest to it on the way to the country, and the finger keeps its distance to that */
  function hang(x, y) {
    const V = L.view, c = L.where(pose); let hold = { g: L.c, ox: c[0] - x, oy: c[1] - y }; for (let k = 1; k > 0.05; k -= 0.1) {
      const a = lerp(c[0], x, k), b = lerp(c[1], y, k), [pa, pb] = pull(pose, a, b, V), g = abs(pa - a) + abs(pb - b) < 1e-6 && ground(pose, a, b, V.w, V.h); if (!g || abs(asin(g[1])) > ARCTIC) continue; const q = place(pose, g, a, b, V); if (abs(q.lat - pose.lat) + abs(wrap(q.lon - pose.lon)) < 1e-5) { hold = { g, ox: a - x, oy: b - y }; break; }
    } return { ...hold, x, y, d: pose.dist };
  }
  function grab() { const l = free(); grip = null; wheel = null; fast = []; if (!H.on || !l.length) return; const [x, y] = mid(l); grip = { ...hang(x, y), span: l.length > 1 ? span(l) : 0 }; stood = [x, y, grip.span]; late = false; }
  /** where the camera stands with the held place at x, y, this far away: inside the limits; beyond them a third of the way, never past the page's own edge */
  function stand(g, x, y, d) {
    const V = L.view, d1 = clamp(d, L.least, L.most), a = place(from(d1), g, x, y, V), A = L.hold(a), out = abs(log(d / d1)) > 1e-4 || abs(wrap(a.lon - A.lon)) + abs(a.lat - A.lat) > 1e-5; over = out && !calm; if (!over) return A;
    const d2 = max(L.tight, d1 * exp(clamp(log(d / d1), -1, 1) * SOFT)), b = place(from(d2), g, x, y, V), B = L.hold(b); return L.hold({ ...b, lon: B.lon + wrap(b.lon - B.lon) * SOFT, lat: lerp(B.lat, b.lat, SOFT) }, L.hard);
  }
  /**
   * NOTHING JUMPS: north stays up, so a place far out on the globe's side can swing the whole globe for a hair of the finger, and at a limit the country can have two ways to stand. Where the country would go much farther over the page than the finger did
   * (`step`, pt), it is there a moment later instead (`late`). It goes straight over the page: it stays on it
   */
  function calmly(q, step, t) {
    const a = L.where(pose), b = L.where(q), j = a && b ? hypot(a[0] - b[0], a[1] - b[1]) : 0, may = step * 4 + 6, dt = max(0, t - seen); seen = t; late = j > may; if (!late) return q;
    const k = max(may / j, 1 - exp(-dt / 60)), p = from(pose.dist * exp(log(q.dist / pose.dist) * k)); return place(p, L.c, lerp(a[0], b[0], k), lerp(a[1], b[1], k), L.view);
  }
  /** a move of the globe's own: the country goes straight over the page from where it is to where it shall be, the distance by ratio, slowing */
  function go(b, ms, t, home = false) { const k = L.where(pose), z = L.where(b); move = { a: pose, b, k, z, at: t, ms, home, off }; over = false; grip = null; wheel = null; if (home) off = null; }
  function moved(t) {
    const m = move, e = outCubic(m.ms > 0 ? (t - m.at) / m.ms : 1); if (e >= 1 || !m.k || !m.z) { move = null; pose = { ...m.b }; if (m.home) { shown = false; L = null; } else grab(); return pose; }
    const p = L.at(m.a.dist * exp(log(m.b.dist / m.a.dist) * e), m.a); if (m.off) { const k = m.home ? 1 - e : 1; p.tilt += m.off.tilt * k; p.sy += m.off.sy * k; } return pose = place(p, L.c, lerp(m.k[0], m.z[0], e), lerp(m.k[1], m.z[1], e), L.view);
  }
  /** the fingers on the globe are other ones now: from where it stands; what is beyond a limit goes back first */
  function change(t) { if (!H.on || (move && !move.flying && !move.home)) return; if (move) move = null; if (over) go(L.hold(from(clamp(pose.dist, L.least, L.most))), BACK, t); else grab(); }
  const H = {
    /** the question is open: the fingers count · somebody has used them (the hint has been understood) */
    on: false, used: false,
    /** a question opens: fingers that lie there already take over from here */
    open(lim, now_) { if (H.on) return; L = lim; pose = { ...now_ }; H.on = true; shown = true; move = null; over = false; const q = L.at(pose.dist); off = abs(pose.tilt - q.tilt) + abs(pose.sy - q.sy) > 1e-6 ? { tilt: pose.tilt - q.tilt, sy: pose.sy - q.sy } : null; grab(); },
    /** … and closes: every finger is spent until it is lifted, the globe goes back to its start in `ms` */
    close(t, ms = HOME) { if (!H.on) return; H.on = false; for (const f of down.values()) f.spent = true; const s = L.start; if (calm || (abs(pose.dist / s.dist - 1) < 1e-6 && abs(wrap(pose.lon - s.lon)) + abs(pose.lat - s.lat) < 1e-7 && !off)) { move = grip = wheel = null; over = false; pose = { ...s }; shown = true; H.cut = true; return; } go({ ...s }, ms, t, true); },
    /** it has to be there by then (the answer is told) */
    due(at, t) { const m = move; if (!m || !m.home || at == null || m.at + m.ms <= at + 1) return; const k = 1 - outCubic((t - m.at) / m.ms); off = m.off && { tilt: m.off.tilt * k, sy: m.off.sy * k }; go(m.b, max(0, at - t), t, true); },
    /** at once, whatever was on (another size, another step): nobody asks for a pose any more */
    reset() { for (const f of down.values()) f.spent = true; H.on = H.cut = shown = over = false; L = move = grip = wheel = off = null; },
    /** the phone's own first finger: whatever was left over from before is gone */
    forget() { down.clear(); if (H.on && (grip || over)) change(-1e9); },
    down(id, x, y, t) { down.set(id, { x, y, spent: false }); if (free().length > 2) { H.end(t); return; } travel = 0; change(t); },
    move(id, x, y, t) { const f = down.get(id); if (!f) return; f.x = x; f.y = y; if (!H.on || f.spent || !grip) return; const l = free(), [a, b] = mid(l); if (l.length === 1) { fast.push([t, a, b]); while (fast.length > 2 && t - fast[0][0] > 90) fast.shift(); } travel = max(travel, hypot(a - grip.x, b - grip.y)); if (travel > 10 || (grip.span && abs(log(span(l) / grip.span)) > 0.06)) H.used = true; },
    /** a finger is lifted (`ok`: not taken away by the phone): the last one leaves a short glide behind it */
    up(id, t, ok = true) {
      const f = down.get(id); if (!f) return; down.delete(id); if (f.spent || !H.on) return; if (free().length) { change(t); return; }
      if (over) { change(t); return; } const g = grip, l = fast, a = l[0], b = l.at(-1); grip = null; if (move || !ok || calm || !g || g.span || l.length < 2 || t - b[0] > 60 || b[0] - a[0] < 8) return;
      let vx = (b[1] - a[1]) / (b[0] - a[0]), vy = (b[2] - a[2]) / (b[0] - a[0]); const v = hypot(vx, vy); if (v < 0.06) return; const k = min(1, 2.4 / v); vx *= k; vy *= k; move = { flying: true, g: g.g, x: b[1] + g.ox, y: b[2] + g.oy, vx, vy, at: t };
    },
    /** the gesture is over, now (a third finger, a call, the page goes away); the globe stays */
    end(t, all = false) { if (all) down.clear(); for (const f of down.values()) f.spent = true; if (H.on && !(move && !move.flying)) change(t); },
    /** a mouse's wheel at x, y: `by` = how much farther (a ratio) */
    wheel(x, y, by, t) { if (!H.on || free().length || (move && !move.flying)) return; move = null; const w = wheel && hypot(wheel.x - x, wheel.y - y) < 3 ? wheel : { ...hang(x, y), to: pose.dist }; w.to = clamp(w.to * by, L.least, L.most); w.t = t; wheel = w; grip = null; H.used = true; },
    /** ONE FRAME → the pose, or null: nothing of the hand's to show */
    frame(t) {
      if (!shown || !pose) return null; if (H.cut) { H.cut = shown = false; L = null; return pose; }
      if (move && move.flying) { const m = move, u = clamp((t - m.at) / GLIDE), k = GLIDE * (u - u * u / 2); pose = calmly(L.hold(place(from(pose.dist), m.g, m.x + m.vx * k, m.y + m.vy * k, L.view)), hypot(m.vx, m.vy) * (t - seen), t); if (u >= 1 && !late) move = null; return pose; }
      if (move) return moved(t);
      if (wheel) { const w = wheel, dt = max(0, t - (w.was ?? t - 16)); w.was = t; const left = log(w.to / pose.dist), d = calm || abs(left) < 0.002 ? w.to : pose.dist * exp(left * (1 - exp(-dt / 70))); pose = calmly(L.hold(place(from(d), w.g, w.x + w.ox, w.y + w.oy, L.view)), 8, t); if (d === w.to && !late) wheel = null; return pose; }
      if (grip) { const l = free(); if (l.length) { const [x, y] = mid(l), z = grip.span ? span(l) : 0, step = hypot(x - stood[0], y - stood[1]) + abs(z - stood[2]); if (step || late) { stood = [x, y, z]; pose = calmly(stand(grip.g, x + grip.ox, y + grip.oy, z ? grip.d * grip.span / z : grip.d), step, t); } else seen = t; } }
      return pose;
    },
    /** the country on the page as it stands now → [x0, x1, y0, y1, face], or null */
    box: () => (shown && L && pose ? L.box(pose) : null),
    /** is a finger on it, or does it still move? */
    get away() { return shown; }, busy: () => H.on && (!!grip || !!move || !!wheel), fingers: () => down.size, waits: () => free().length > 0,
  };
  return H;
}
