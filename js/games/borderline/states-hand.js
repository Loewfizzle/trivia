// BORDERLINE — YOUR FINGERS MOVE THE FLAT MAP (docs/borderline.md "THE 50 STATES"): PURE, no page, no three.js. While a state's NAME is asked: one finger drags (the ground sticks to it), two pinch about their middle, a mouse has its wheel. It is hand.js for a table instead of
// a ball: the same feel, the same numbers, the same words for the stage (stage.js uses whichever of the two the run needs). How far it may go: states-view.js#limits
import { clamp, lerp, outCubic } from './camera.js';
import { SOFT, BACK, GLIDE, HOME } from './hand.js';
import { place, at } from './states-view.js';
import { unproject, project } from './table.js';

const { hypot, log, exp, min, max, abs } = Math;
export function createFlatHand(calm = false) {
  const down = new Map(); let L = null, T = null, pose = null, grip = null, move = null, fast = [], over = false, travel = 0, wheel = null, shown = false;
  const free = () => [...down.values()].filter(f => !f.spent), mid = l => [l.reduce((a, f) => a + f.x, 0) / l.length, l.reduce((a, f) => a + f.y, 0) / l.length], span = l => max(24, hypot(l[0].x - l[1].x, l[0].y - l[1].y));
  const ground = (x, y) => unproject(at(T, pose), x, y), far = (a, b) => abs(a.px - b.px) + abs(a.py - b.py) + abs(log(a.dist / b.dist));
  function grab() { const l = free(); grip = null; wheel = null; fast = []; if (!H.on || !l.length) return; const [x, y] = mid(l); grip = { g: ground(x, y), x, y, d: pose.dist, span: l.length > 1 ? span(l) : 0 }; }
  /** where the camera stands with the held place at x, y, this far away: inside the limits; beyond them a third of the way, the state never past the page's own edge */
  function stand(g, x, y, d) {
    const d1 = clamp(d, L.least, L.most), a = place(T, L.from(d1), g, x, y), A = L.hold(a), out = abs(log(d / d1)) > 1e-4 || far(a, A) > 1e-5; over = out && !calm; if (!over) return A;
    const d2 = max(L.tight, d1 * exp(clamp(log(d / d1), -1, 1) * SOFT)), b = place(T, L.from(d2), g, x, y), B = L.hold(b); return L.hold({ ...b, px: lerp(B.px, b.px, SOFT), py: lerp(B.py, b.py, SOFT) }, 3);
  }
  function go(b, ms, t, home = false) { move = { a: pose, b, at: t, ms, home }; over = false; grip = wheel = null; }
  /** a move of the map's own: the state goes straight over the page, the distance by ratio, slowing */
  function moved(t) {
    const m = move, e = outCubic(m.ms > 0 ? (t - m.at) / m.ms : 1); if (e >= 1) { move = null; pose = { ...m.b }; if (m.home) { shown = false; L = null; } else grab(); return pose; }
    m.g ||= [m.b.px, m.b.py]; m.p ||= project(at(T, m.a), m.g); m.q ||= project(at(T, m.b), m.g); return pose = place(T, { ...m.a, dist: m.a.dist * exp(log(m.b.dist / m.a.dist) * e), tilt: lerp(m.a.tilt, m.b.tilt, e), sy: lerp(m.a.sy, m.b.sy, e) }, m.g, lerp(m.p[0], m.q[0], e), lerp(m.p[1], m.q[1], e));
  }
  function change(t) { if (!H.on || (move && !move.flying && !move.home)) return; move = null; if (over) go(L.hold(L.from(clamp(pose.dist, L.least, L.most), pose)), BACK, t); else grab(); }
  const H = {
    /** the question is open: the fingers count · somebody has used them (the hint has been understood) */
    on: false, used: false,
    /** `lim` = { table (table.js#layout), …states-view.js#limits } */
    open(lim, now_) { if (H.on) return; L = lim; T = lim.table; pose = { ...now_ }; H.on = true; shown = true; move = null; over = false; grab(); },
    /** … and closes: every finger is spent until it is lifted, the map goes back to its start in `ms` */
    close(t, ms = HOME) { if (!H.on) return; H.on = false; for (const f of down.values()) f.spent = true; if (calm || far(pose, L.start) < 1e-7) { move = grip = wheel = null; over = false; pose = { ...L.start }; shown = true; H.cut = true; return; } go({ ...L.start }, ms, t, true); },
    /** it has to be there by then (the answer is told) */
    due(when, t) { const m = move; if (!m || !m.home || when == null || m.at + m.ms <= when + 1) return; go(m.b, max(0, when - t), t, true); },
    reset() { for (const f of down.values()) f.spent = true; H.on = H.cut = shown = over = false; L = move = grip = wheel = null; },
    forget() { down.clear(); if (H.on && (grip || over)) change(-1e9); },
    down(id, x, y, t) { down.set(id, { x, y, spent: false }); if (free().length > 2) { H.end(t); return; } travel = 0; change(t); },
    move(id, x, y, t) { const f = down.get(id); if (!f) return; f.x = x; f.y = y; if (!H.on || f.spent || !grip) return; const l = free(), [a, b] = mid(l); if (l.length === 1) { fast.push([t, a, b]); while (fast.length > 2 && t - fast[0][0] > 90) fast.shift(); } travel = max(travel, hypot(a - grip.x, b - grip.y)); if (travel > 10 || (grip.span && abs(log(span(l) / grip.span)) > 0.06)) H.used = true; },
    /** a finger is lifted (`ok`: not taken away by the phone): the last one leaves a short glide behind it */
    up(id, t, ok = true) {
      const f = down.get(id); if (!f) return; down.delete(id); if (f.spent || !H.on) return; if (free().length || over) { change(t); return; }
      const g = grip, l = fast, a = l[0], b = l.at(-1); grip = null; if (move || !ok || calm || !g || g.span || l.length < 2 || t - b[0] > 60 || b[0] - a[0] < 8) return;
      let vx = (b[1] - a[1]) / (b[0] - a[0]), vy = (b[2] - a[2]) / (b[0] - a[0]); const v = hypot(vx, vy); if (v < 0.06) return; const k = min(1, 2.4 / v); vx *= k; vy *= k; move = { flying: true, g: g.g, x: b[1], y: b[2], vx, vy, at: t };
    },
    end(t, all = false) { if (all) down.clear(); for (const f of down.values()) f.spent = true; if (H.on && !(move && !move.flying)) change(t); },
    /** a mouse's wheel at x, y: `by` = how much farther (a ratio) */
    wheel(x, y, by, t) { if (!H.on || free().length || (move && !move.flying)) return; move = null; const w = wheel && hypot(wheel.x - x, wheel.y - y) < 3 ? wheel : { g: ground(x, y), x, y, to: pose.dist }; w.to = clamp(w.to * by, L.least, L.most); wheel = w; grip = null; H.used = true; },
    /** ONE FRAME → the pose, or null: nothing of the hand's to show */
    frame(t) {
      if (!shown || !pose) return null; if (H.cut) { H.cut = shown = false; L = null; return pose; }
      if (move && move.flying) { const m = move, u = clamp((t - m.at) / GLIDE), k = GLIDE * (u - u * u / 2); pose = L.hold(place(T, pose, m.g, m.x + m.vx * k, m.y + m.vy * k)); if (u >= 1) move = null; return pose; }
      if (move) return moved(t);
      if (wheel) { const w = wheel, dt = max(0, t - (w.was ?? t - 16)); w.was = t; const left = log(w.to / pose.dist), d = calm || abs(left) < 0.002 ? w.to : pose.dist * exp(left * (1 - exp(-dt / 70))); pose = L.hold(place(T, L.from(d), w.g, w.x, w.y)); if (d === w.to) wheel = null; return pose; }
      if (grip) { const l = free(); if (l.length) { const [x, y] = mid(l), z = grip.span ? span(l) : 0; pose = stand(grip.g, x, y, z ? grip.d * grip.span / z : grip.d); } }
      return pose;
    },
    box: () => (shown && L && pose ? L.boxAt(pose) : null),
    get away() { return shown; }, busy: () => H.on && (!!grip || !!move || !!wheel), fingers: () => down.size, waits: () => free().length > 0,
  };
  return H;
}
