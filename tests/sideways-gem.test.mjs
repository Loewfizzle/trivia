// SIDEWAYS U2 — THE 3D GEM (js/games/sideways/gemview.js; docs/sideways.md "U2"): the cut's size, its flat tones at every angle of its turn, its shine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GEM_LOOK, GEM_LIGHT, gemGeometry, toneOf } from '../js/games/sideways/gemview.js';
import { GEM } from '../js/games/sideways/tuning.js';

// (three.js never loads in Node here: the geometry's own few calls)
class Geo { constructor() { this.attributes = {}; } setAttribute(n, a) { this.attributes[n] = a; } computeVertexNormals() {} }
const G = gemGeometry({ BufferGeometry: Geo, Float32BufferAttribute: class { constructor(a, n) { this.array = a; this.n = n; } } }).attributes;
const V = i => [0, 1, 2].map(k => G.position.array[i * 3 + k]), COUNT = G.aF.array.length;
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

test('THE CUT: its longest corner is the circle that counts, its point 1.75 m deep, 13 sides + the same again as the outline', () => {
  let r = 0, low = 0, thin = 1e9;
  for (let i = 0; i < COUNT; i++) { const p = V(i); r = Math.max(r, Math.hypot(p[0], p[2])); low = Math.min(low, p[1]); if (Math.abs(p[1]) < 1e-6) thin = Math.min(thin, Math.hypot(p[0], p[2])); }
  assert.ok(Math.abs(r * 100 - GEM.touchCm) < 0.01, `${(r * 100).toFixed(2)} cm`); assert.equal(low, -1.75);
  assert.ok(thin < r * 0.8, 'longer one way than the other: its outline widens and narrows');
  assert.equal(COUNT, 24 * 3 * 2); assert.equal(G.aF.array.filter(f => f === -1).length, COUNT / 2);
});

test('THE LIGHT: at every angle an amber side, gold, two pale sides at most, two neighbours never the same tone', () => {
  // the sides (their triangles joined by their plane), seen from the game's camera (58 degrees up)
  const S = [];
  for (let i = 0; i < COUNT / 2; i += 3) {
    const [a, b, c] = [V(i), V(i + 1), V(i + 2)], n = cross(b.map((v, k) => v - a[k]), c.map((v, k) => v - a[k])), l = Math.hypot(...n), N = n.map(v => v / l);
    assert.ok(dot(N, a) > 0, 'every side faces out');
    const old = S.find(s => dot(s.N, N) > 0.9999);
    if (old) { old.area += l / 2; old.pts.push(a, b, c); assert.equal(old.f, G.aF.array[i]); } else S.push({ N, f: G.aF.array[i], area: l / 2, pts: [a, b, c] });
  }
  assert.equal(S.length, 13);
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-6;
  const touch = (s, t) => { const e = []; for (const p of s.pts) if (t.pts.some(q => same(p, q)) && !e.some(q => same(p, q))) e.push(p); return e.length >= 2; };
  const eye = [0, Math.sin(58 * Math.PI / 180), Math.cos(58 * Math.PI / 180)], C = Math.cos(GEM_LOOK.tilt), Q = Math.sin(GEM_LOOK.tilt);
  for (let d = 0; d < 360; d += 3) {
    const y = d * Math.PI / 180, turn = v => { const x = Math.cos(y) * v[0] + Math.sin(y) * v[2], z = -Math.sin(y) * v[0] + Math.cos(y) * v[2]; return [x, C * v[1] - Q * z, Q * v[1] + C * z]; };
    const seen = S.map(s => { const n = turn(s.N); return { s, see: dot(n, eye) * s.area, tone: toneOf(s.f, dot(n, GEM_LIGHT.dir), s.N[1] < 0) }; }).filter(x => x.see > 0.03);
    const all = seen.reduce((a, x) => a + x.see, 0), part = t => seen.filter(x => t.includes(x.tone)).reduce((a, x) => a + x.see, 0) / all;
    assert.ok(part([0, 1]) > 0.12, `${d}: amber ${part([0, 1]).toFixed(2)}`); assert.ok(part([2, 3]) > 0.3, `${d}: gold ${part([2, 3]).toFixed(2)}`);
    assert.ok(seen.filter(x => x.tone === 3).length <= 2, `${d}: pale sides`);
    for (const a of seen) for (const b of seen) if (a !== b && touch(a.s, b.s) && a.see > 0.1 && b.see > 0.1) assert.notEqual(a.tone, b.tone, `${d}: two neighbours in one tone`);
  }
});

test('ONE TURN in 2.4 s; the shine every 2 s, across in under 0.4 s; the shader and the test read the same numbers', () => {
  assert.ok(Math.abs(Math.PI * 2 / GEM_LOOK.spin - 2.4) < 1e-9);
  const src = readFileSync(new URL('../js/games/sideways/gemview.js', import.meta.url), 'utf8'), m = /fract\(uT \* 0\.5\) \* (\d+)\.0 \+/.exec(src);
  assert.ok(m, 'the sweep'); assert.ok((GEM_LOOK.r * 2 + 1.2) / (Number(m[1]) / 2) < 0.4, 'crossed in time');
  assert.match(src, /step\(\$\{gl\(GEM_LIGHT\.lo2\)\}, k\)/); assert.match(src, /k < \$\{gl\(GEM_LIGHT\.lo\)\} \? 1\.0 : normal\.y < 0\.0 && k > \$\{gl\(GEM_LIGHT\.hi\)\} \? 3\.0 : 2\.0/);
});
