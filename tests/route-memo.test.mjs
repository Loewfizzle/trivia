// THE SCHOOL-BOOK FIX — THE ROUTE MEMO (core/harbor-people.js#routeMemo): a map's way points + the clear checks between two of them are worked out
// once a map, so a resize's re-plan (the crew's day + the promenade) no longer rebuilds the visibility graph on every route() call. Every route
// must come out EXACTLY as the old per-call graph made it — the crew's plans are every phone's same plan.   node --test tests/route-memo.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { cameraFor, harborLayout } from '../js/core/harbor-layout.js';
import { FOLK, folkMap, route, clear, routeMemo } from '../js/core/harbor-people.js';
import { rngFrom } from '../js/core/rng.js';

// the route as it was before the memo (a fresh graph every call) — the reference
const inRect = (p, r) => p.x > r.x0 + 1e-6 && p.x < r.x1 - 1e-6 && p.z > r.z0 + 1e-6 && p.z < r.z1 - 1e-6;
function routeOld(map, a, b, depth = 0) {
  if (depth < 3) for (const c of map.circles) {
    const d = Math.hypot(a.x - c.x, a.z - c.z);
    if (d < c.r - 1e-6 && d > 1e-3 && Math.hypot(b.x - c.x, b.z - c.z) > c.r) {
      const e = { x: c.x + (a.x - c.x) / d * (c.r + 0.36), z: c.z + (a.z - c.z) / d * (c.r + 0.36) };
      if (!map.rects.some(o => inRect(e, o))) return [a, ...routeOld(map, e, b, depth + 1)];
    }
  }
  if (clear(map, a, b)) return [a, b];
  const pad = 0.35, way = [];
  for (const r of map.rects) for (const [x, z] of [[r.x0 - pad, r.z0 - pad], [r.x1 + pad, r.z0 - pad], [r.x0 - pad, r.z1 + pad], [r.x1 + pad, r.z1 + pad]])
    if ((z >= FOLK.zMin - 0.3 || r.front) && Math.abs(x) < 900 && !map.rects.some(o => inRect({ x, z }, o)) && !map.circles.some(c => Math.hypot(x - c.x, z - c.z) < c.r)) way.push({ x, z });
  for (const c of map.circles) for (let i = 0, nw = c.r > 3.5 ? 12 : 6; i < nw; i++) { const a2 = i * 2 * Math.PI / nw, p = { x: c.x + Math.cos(a2) * (c.r + pad), z: c.z + Math.sin(a2) * (c.r + pad) }; if (!map.rects.some(o => inRect(p, o)) && !map.circles.some(o => o !== c && Math.hypot(p.x - o.x, p.z - o.z) < o.r)) way.push(p); }
  const pts = [a, ...way, b], n = pts.length, dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false);
  dist[0] = 0;
  for (;;) {
    let u = -1; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || u === n - 1) break;
    done[u] = true;
    for (let v = 0; v < n; v++) if (!done[v] && v !== u) { const d = Math.hypot(pts[u].x - pts[v].x, pts[u].z - pts[v].z); if (dist[u] + d < dist[v] && clear(map, pts[u], pts[v])) { dist[v] = dist[u] + d; prev[v] = u; } }
  }
  if (dist[n - 1] === Infinity) return [a, b];
  const out = []; for (let v = n - 1; v >= 0; v = prev[v]) { out.unshift(pts[v]); if (v === 0) break; }
  return out;
}
const SIZES = [[390, 844, 47], [402, 874, 62], [430, 932, 59], [1366, 768, 0], [1517, 852, 0], [1440, 900, 0]];
const flat = r => r.map(p => [p.x, p.z]);

test('THE ROUTE MEMO: every route is exactly the old graph\'s — 6 sizes × 4 maps × 300 seeded walks (the phones + the school Chromebooks)', () => {
  let n = 0, round = 0;
  for (const [W, H, top] of SIZES) {
    const cam = cameraFor(W, H, { dock: { x: 14, y: H - 116, w: W - 28, h: 76 } }, { top, bottom: 34 }), L = harborLayout(cam);
    for (const o of [{}, { event: true }, { event: true, ring: true }, { line: { x0: -3, x1: 3, z0: 33.5, z1: 34.3 } }]) {
      const M = folkMap(L, o), r = rngFrom(W * 7 + H + n);
      const hw = z => cam.hw(z), pick = () => { const z = FOLK.zMin + r() * (FOLK.roadZ - FOLK.zMin); return { x: (r() * 2 - 1) * (hw(z) + 1.5), z }; };
      for (let i = 0; i < 300; i++) {
        const a = pick(), b = pick();
        const want = flat(routeOld(M, a, b)), got = flat(route(M, a, b));
        assert.deepEqual(got, want, `${W}×${H} ${JSON.stringify(o)} walk ${i}`);
        if (want.length > 2) round++;
        n++;
      }
    }
  }
  assert.ok(round > 200, `enough walks went ROUND something to count (${round} of ${n})`);
});

test('THE ROUTE MEMO: one memo a map, kept; a way point leaves as a copy (a caller changing its route never reaches the memo)', () => {
  const cam = cameraFor(402, 874, { dock: { x: 14, y: 758, w: 374, h: 76 } }, { top: 62, bottom: 34 }), L = harborLayout(cam), M = folkMap(L, {});
  const m1 = routeMemo(M), m2 = routeMemo(M);
  assert.equal(m1, m2, 'the same map → the same memo');
  assert.ok(m1.way.length > 4, `the map has way points (${m1.way.length})`);
  // a walk that must go round: find one, scribble on it, walk it again
  const r = rngFrom(9); let tried = 0;
  for (; tried < 2000; tried++) {
    const z = () => FOLK.zMin + r() * (FOLK.roadZ - FOLK.zMin), a = { x: (r() * 2 - 1) * 8, z: z() }, b = { x: (r() * 2 - 1) * 8, z: z() };
    const p1 = route(M, a, b); if (p1.length < 3) continue;
    const keep = flat(p1); for (const p of p1.slice(1, -1)) { p.x += 50; p.z -= 50; }
    assert.deepEqual(flat(route(M, a, b)), keep, 'the memo untouched by a caller');
    assert.ok(m1.way.every(w => Math.abs(w.x) < 900), 'no way point moved');
    break;
  }
  assert.ok(tried < 2000, 'found a walk that goes round');
  const M2 = { ...M, rects: [...M.rects] };
  assert.notEqual(routeMemo(M2), m1, 'another map object → its own memo');
});
