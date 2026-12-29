// SIDEWAYS U2 — THE 3D GEM (js/games/sideways/gemview.js; docs/sideways.md "U2"): the cut's size, its flat tones at every angle of its turn, its shine; U6: the light, the inner facets, the shadow.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GEM_LOOK, GEM_LIGHT, TONES, INNER, gemGeometry, toneOf } from '../js/games/sideways/gemview.js';
import { shadowAt } from '../js/games/sideways/light.js';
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

test('THE LIGHT (U6): at EVERY angle one big side in dark amber and one bright, gold the most of it, never pale all over, two neighbours never the same tone', () => {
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
  const eye = [0, Math.sin(58 * Math.PI / 180), Math.cos(58 * Math.PI / 180)], C = Math.cos(GEM_LOOK.tilt), Q = Math.sin(GEM_LOOK.tilt); let glint = 0;
  for (let d = 0; d < 360; d += 3) {
    const y = d * Math.PI / 180, turn = v => { const x = Math.cos(y) * v[0] + Math.sin(y) * v[2], z = -Math.sin(y) * v[0] + Math.cos(y) * v[2]; return [x, C * v[1] - Q * z, Q * v[1] + C * z]; };
    const round = N => { const h = [N[0] + 1e-4, 0, N[2] * GEM_LOOK.z], l = Math.hypot(...h); return turn(h.map(v => v / l)); };   // (its way round the gem, the cut's squash taken out: GEM_V's `way`)
    const seen = S.map(s => { const w = round(s.N), lit = dot(w, GEM_LIGHT.lit); return { s, lit, see: dot(turn(s.N), eye) * s.area, tone: toneOf(s.f, lit, dot(w, GEM_LIGHT.off), s.N[1] < 0) }; }).filter(x => x.see > 0.03);
    const all = seen.reduce((a, x) => a + x.see, 0), part = t => seen.filter(x => t.includes(x.tone)).reduce((a, x) => a + x.see, 0) / all, most = t => Math.max(0, ...seen.filter(x => t.includes(x.tone)).map(x => x.see)) / all;
    assert.ok(most([0]) > 0.12, `${d}: one side in dark amber, ${most([0]).toFixed(2)}`); assert.ok(part([0]) < 0.46, `${d}: never dark all over, ${part([0]).toFixed(2)}`);
    assert.ok(most([3]) > 0.08, `${d}: one bright side, ${most([3]).toFixed(2)}`); assert.ok(part([3, 4]) < 0.36, `${d}: never pale all over, ${part([3, 4]).toFixed(2)}`);
    assert.ok(part([2, 3, 4]) > 0.4, `${d}: gold ${part([2, 3, 4]).toFixed(2)}`); assert.ok(seen.filter(x => x.tone === 3).length <= 2, `${d}: pale sides`);
    if (seen.some(x => x.tone === 3 && x.lit > GEM_LIGHT.glint[1])) glint++;
    for (const a of seen) for (const b of seen) if (a !== b && touch(a.s, b.s) && a.see > 0.03 && b.see > 0.03) assert.notEqual(a.tone, b.tone, `${d}: two neighbours in one tone`);
  }
  assert.ok(glint >= 3 && glint < 120 / 4, `the glint: now and then, ${glint} of 120 angles`);
});

test('THE INNER FACETS (U6): at most three, their edges straight (three planes, asked at a place that runs straight over a flat side), half a step each — a side keeps its own tone; the outline as it was; a shadow on the road in the pool\'s own draw', () => {
  const src = readFileSync(new URL('../js/games/sideways/gemview.js', import.meta.url), 'utf8'), F = src.slice(src.indexOf('const GEM_F'), src.indexOf('// a billboard round'));
  assert.equal(TONES.length, 5); assert.ok(INNER <= 0.5, 'never as far as the next side\'s tone'); const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; for (let i = 1; i < 5; i++) assert.ok(lum(TONES[i]) > lum(TONES[i - 1]) + 0.05, `tone ${i} is lighter`);
  for (const c of TONES) assert.ok(c[0] > c[1] && c[1] >= c[2], 'every tone a gold');
  assert.match(F, /float k = h\.x > max\(h\.y, h\.z\) \? vK\.x : h\.y > h\.z \? vK\.y : vK\.z;/, 'one of three'); assert.doesNotMatch(F, /fract\(sin|atan\(|noise/, 'no small ones, no curves');
  assert.match(src, /vH = position \* 0\.62 \+ refract\(-\(\$\{v3\(EYE\)\} \* r\), normal, 0\.46\) \* 1\.1;/); assert.match(F, /if \(vT < -0\.5\) \{ gl_FragColor = vec4\(uGlow > 0\.5 \? vec3\(0\.0\) : vec3\(0\.165, 0\.094, 0\.22\), 1\.0\); return; \}/);
  // never pale all over: a side is at most a light YELLOW, the flat top too; white = the glint alone, a sliver on the side that faces the sun
  for (const c of TONES) assert.ok(c[2] <= 0.5, `${c}: a yellow, never cream`); assert.match(F, /t = min\(t, 3\.0\); \}/); assert.ok(GEM_LIGHT.sliver > 0.03 && GEM_LIGHT.sliver <= 0.06);
  assert.match(F, /mix\(tone\(t\), vec3\(1\.0, 0\.99, 0\.92\), vG \* 0\.9 \* step\(abs\(dot\(vW, \$\{v3\(SLIVER\)\}\)\), \$\{gl\(GEM_LIGHT\.sliver\)\}\)\);/);
  // the shadow: away from the light, half under the gem (it belongs to it), whole inside the pool's quad; soft: a patch, never a hole
  const at = shadowAt(0).map(v => v * GEM_LIGHT.shade), far = Math.hypot(...at); assert.ok(at[0] > 0.6 && at[1] < -0.6 && far < 1.5 && far + 1.25 <= GEM_LOOK.pool / 2 + 1e-6, `at ${at}`);
  assert.ok(GEM_LIGHT.k.every(k => k >= 0.4 && k <= 0.55), 'seen, never black'); assert.match(src, /1\.0 - smoothstep\(0\.3, 1\.25, length\(/);
  assert.equal((src.match(/new THREE\.InstancedMesh\(/g) || []).length, 5, 'no draw more: the gem, its glow twin, the halo, the pool, the "+1"');
});

test('ONE TURN in 2.4 s; the shine every 2 s, across in under 0.4 s; the shader and the test read the same numbers', () => {
  assert.ok(Math.abs(Math.PI * 2 / GEM_LOOK.spin - 2.4) < 1e-9);
  const src = readFileSync(new URL('../js/games/sideways/gemview.js', import.meta.url), 'utf8'), m = /fract\(uT \* 0\.5\) \* (\d+)\.0 \+/.exec(src);
  assert.ok(m, 'the sweep'); assert.ok((GEM_LOOK.r * 2 + 1.2) / (Number(m[1]) / 2) < 0.4, 'crossed in time');
  assert.match(src, /aF > 0\.5 \? \(off > \(point \? \$\{gl\(GEM_LIGHT\.darkLow\)\} : \$\{gl\(GEM_LIGHT\.dark\)\}\) \? 0\.0 : 1\.0\) : !point && lit > \$\{gl\(GEM_LIGHT\.pale\)\} \? 3\.0 : 2\.0;/); assert.match(src, /off > \(point \? GEM_LIGHT\.darkLow : GEM_LIGHT\.dark\) \? 0 : 1\) : !point && lit > GEM_LIGHT\.pale \? 3 : 2\)/);
  assert.match(src, /vec3 way = r \* normalize\(vec3\(normal\.x \+ 0\.0001, 0\.0, normal\.z \* \$\{gl\(GEM_LOOK\.z\)\}\)\);/);
});
