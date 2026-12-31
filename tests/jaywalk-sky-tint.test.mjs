// JAYWALK DAY SMOOTH — the sky's moving things (js/games/jaywalk/sky-tint.js + night.js#skyTopGet), the lighter day ground + fog, the look's small hitch
// (docs/jaywalk.md "DAY SMOOTH"): the numbers a burst is tinted with ARE the css's, so the band and what flies over it stay one sky.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TINTS, ROWS, tintOf, tintTable, rgbOf } from '../js/games/jaywalk/sky-tint.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const css = read('css/jaywalk.css').replace(/\/\*[\s\S]*?\*\//g, '');

test('THE TINTS = the css: every time of day\'s filter, opacity + gradient stops, one by one', () => {
  for (const [k, T] of Object.entries(TINTS)) {
    const at = k === 'overcast' ? "\\[data-wx='overcast'\\]" : `\\[data-tod='${k}'\\]`;
    const f = new RegExp(`\\.jw-skyline${at} \\.jw-skyline-img \\{ filter: ([^;]+); \\}`).exec(css)[1];
    assert.equal(T.filter.map(([n, v]) => `${n}(${v})`).join(' '), f, k);
    const [, op, grad] = new RegExp(`\\.jw-skyline${at}::after \\{ opacity: ([\\d.]+); background: linear-gradient\\(([^)]+)\\); \\}`).exec(css);
    assert.equal(Number(op), T.opacity, k);
    const stops = grad.split(',').map(s => s.trim().split(' ')), n = stops.length;
    assert.deepEqual(stops.map(([c, p], i) => [c, p ? parseFloat(p) : i / (n - 1) * 100]), T.stops.map(s => [...s]), k);
  }
  const looks = new Set([...css.matchAll(/\.jw-skyline\[data-(?:tod|wx)='(\w+)'\] \.jw-skyline-img/g)].map(m => m[1]));
  assert.deepEqual([...looks].sort(), Object.keys(TINTS).sort(), 'a new tinted look needs its row here');
});

test('white stays white where the band only blends (the snow needs no tint) · noon + night = the true colours · a table row for each eighth', () => {
  assert.equal(tintTable('noon', ['#ff3fb4']), null); assert.equal(tintTable('night', ['#ff3fb4']), null); assert.equal(tintTable('', ['#ff3fb4']), null);
  assert.equal(tintOf('noon', '#ff3fb4', 0.4), '#ff3fb4');
  for (const v of rgbOf(tintOf('sunrise', '#ffffff', 0.3))) assert.ok(v > 0.97);
  const t = tintTable('sunset', ['#29d8ff', '#ffffff']);
  assert.equal(t.length, ROWS); for (const r of t) for (const c of r) assert.match(c, /^#[0-9a-f]{6}$/);
  // a cyan burst in the sunset is pulled to the sky's warm hue — as the blend did
  const [r, , b] = rgbOf(tintOf('sunset', '#29d8ff', 0.5)); assert.ok(r > b);
});

test('THE BAND STANDS STILL by day: the fireworks + the snow go to .jw-skytop (no filter, no blend), by night and with &sky=old to where they were', () => {
  const n = read('js/games/jaywalk/night.js'), s = read('js/games/jaywalk/seasonal.js'), fw = read('js/games/jaywalk/fireworks.js'), sn = read('js/games/jaywalk/sky-snow.js');
  assert.match(n, /function skyTopGet\(\) \{\n\s*if \(o\.sky === 'old'\) return null;/);
  assert.match(n, /sky\.after\(skyTop\);/);
  assert.match(n, /if \(skyTopPic\) skyTopPic\.style\.transform = skyImg\.style\.transform;/, 'it slides with the picture');
  assert.match(n, /if \(skyTop\) skyTop\.remove\(\);/);
  assert.match(s, /const fwPlace = day => \{ const t = day && A\.skyTop \? A\.skyTop\(\) : null; FW\.place\(t \|\| A\.sky\(\), t \? A\.skyKey\(\) : ''\); \};/);
  assert.match(fw, /if \(to && cv\.parentNode !== to\) to\.append\(cv\);/);
  assert.match(sn, /const t = day \? top\(\) : null, wall = sky\.querySelector\('\.jw-seawall'\);\n\s*if \(t\) t\.append\(el\); else if \(wall\) sky\.insertBefore\(el, wall\);/);
  // the same box, its foot on the sea wall's cap (never over a lane), nothing that blends
  const wall = /\.jw-seawall \{[^}]*height: (clamp\([^)]+\))/.exec(css)[1], top = /\.jw-skytop \{([^}]+)\}/.exec(css)[1], pic = /\.jw-skytop-pic \{([^}]+)\}/.exec(css)[1];
  assert.ok(top.includes(`height: calc(24% - ${wall})`) && top.includes('overflow: hidden') && top.includes('pointer-events: none'));
  assert.ok(pic.includes(`bottom: calc(-1 * ${wall})`) && pic.includes('aspect-ratio: 1280 / 432'), 'the picture\'s own size');
  assert.ok(!/filter|blend/.test(top + pic));
});

test('THE DAY GROUND: only the asphalt\'s grit + the grass\'s grain fade, each to its OWN average, by day only; the rest of the ground is untouched', () => {
  const f = read('js/games/jaywalk/night-fx.js');
  assert.match(f, /float grain\(vec2 q, float n\) \{ float k = 1\.0 - smoothstep\(0\.74, 1\.0, px \* n\); return k > 0\.0 \? mix\(0\.5, hash\(floor\(q \* n\)\), k\) : 0\.5; \}/);
  assert.ok(f.includes('px = mv.z * mv.z * uLod / (projectionMatrix[1][1] * cameraPosition.y);') && !/px = max\(fwidth/.test(f), 'worked out a corner, never a pixel');
  assert.ok(read('js/games/jaywalk/night.js').includes('ground.uniforms.uLod.value = day && !FOG_OLD ? 2 / renderer.domElement.height : 0;'), 'by night px = 0: the full grain, as before');
  assert.equal((f.match(/\bgrain\(vec2\(/g) || []).length, 3);
  assert.ok(f.includes('0.975 + 0.05 * grain(vec2(x, lw), 19.0)') && f.includes('* grain(vec2(x, z), ag)') && f.includes('0.9 + 0.13 * grain(vec2(x, rl), 70.0)'));
  // a phone at 3x: the kid's lane and the two after it keep every grain (the finest = 70 cells a lane, ≥ 101 px a lane two lanes up)
  assert.ok(70 / 101 < 0.74);
});

test('THE TRIM: a fog puff leaves out only what nobody sees — its rim is under 0.3 %, and nothing of it stands under the ground', () => {
  const f = read('js/games/jaywalk/night-fx.js'), n = read('js/games/jaywalk/night.js'), t = 1 - 0.86, rim = (t * t * (3 - 2 * t)) ** 2;
  assert.ok(rim < 0.003, `the strength where the quad ends: ${rim}`);
  assert.ok(f.includes('mv.xy -= position.xy * sz * 0.14; vUv = 0.5 + position.xy * 0.86;') && f.includes('mv.y += up; vUv.y += up / sz.y;'));
  assert.match(f, /else if \(s > 9\.5\) \{ a = smoothstep\(1\.0, 0\.0, d\); a \*= a \* smoothstep\(0\.03, 1\.15, vY\);/, 'the shape it trims: nothing at 0.03 and below');
  assert.equal(n.split('FOG_OLD ? 10 : 10.2').length - 1, 2, 'both tones; &daygpu=old draws the whole quad');
});

test('THE FOG BANK: 80 puff quads for 126, never thinner on the lanes it takes (worked out over the drift)', async () => {
  const n = read('js/games/jaywalk/night.js'), { hsh } = await import('../js/games/jaywalk/causes.js');
  const NEW = /const FOG_LAYERS = Object\.freeze\(\[([\s\S]*?)\]\);/.exec(n)[1].split('\n').filter(l => l.trim().startsWith('[')).map(l => JSON.parse(l.trim().replace(/,$/, '').replace(/0x[0-9a-f]+/g, '0')));
  const WAS = JSON.parse(/const FOG_WAS = (\[\[.*\]\]);/.exec(n)[1].replace(/(\d)\.0\b/g, '$1')), OLD = NEW.map((l, i) => { const q = l.slice(); [q[2], q[4], q[8]] = WAS[i]; return q; });
  const count = L => L.reduce((s, l) => { let k = 0; for (let c = -9.5; c < 9.5; c += l[8]) k++; return s + 2 * k; }, 0);
  assert.equal(count(OLD), 126); assert.equal(count(NEW), 80);
  const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, wrap = v => ((v % 19) + 19) % 19 - 9.5;
  const mean = (L, v) => {   // (v = lanes up the screen from the wall's edge)
    let sum = 0, m = 0;
    for (let T = 0; T < 400; T += 37) {
      const Q = [];
      L.forEach(([dz, y0, sw, sh, al, sp, , , stp], li) => { for (let c = -9.5, id = 0; c < 9.5; c += stp, id++) { const r1 = hsh(977 + li * 31, id), r2 = hsh(1543 + li * 17, id), sz = 0.74 + 0.52 * r1, x = wrap(c + T * sp), y = y0 * (0.78 + 0.5 * r2), z = dz + (r1 - 0.5) * 0.7; Q.push([x, y - sh * sz * 0.2, sw * sz * 1.08, sh * sz, al, z], [x, y, sw * sz, sh * sz * 0.86, al * 0.92, z]); } });
      for (let x = -4; x <= 4; x++, m++) { let k = 1; for (const [qx, qy, w, h, al, z] of Q) { const dv = v - (qy * 0.6 + z * 0.8), d = Math.hypot((x - qx) / (w / 2), dv / (h / 2)); if (d < 1) { const a = ss(1, 0, d); k *= 1 - Math.min(1, a * a * ss(0.03, 1.15, qy + dv * 0.6) * al); } } sum += 1 - k; }
    }
    return sum / m;
  };
  for (const v of [-1, -0.5, 0, 0.5]) assert.ok(mean(NEW, v) >= mean(OLD, v) - 0.01, `${v}: ${mean(NEW, v).toFixed(3)} vs ${mean(OLD, v).toFixed(3)}`);
});

test('THE LOOK\'S SMALL HITCH: a look change mid-run asks for no new program and writes a style / a data-attribute only when it changed', () => {
  const n = read('js/games/jaywalk/night.js'), g = n.slice(n.indexOf('  function lookGL() {'), n.indexOf('  function shadowLook('));
  assert.ok(g.length > 500 && !/needsUpdate/.test(g));
  assert.match(g, /if \(fogHex !== coverHex\) \{ coverHex = fogHex; coverEl\.style\.backgroundColor/);
  assert.match(g, /if \(sky\.dataset\.tod !== td\) sky\.dataset\.tod = farHaze\.dataset\.tod = td; if \(sky\.dataset\.wx !== wx\)/);
});

test('THE SWITCHES: the old side is reachable from the page\'s address, lab + game', () => {
  const v = read('js/games/jaywalk/view.js'), l = read('js/games/jaywalk/lab.js');
  assert.ok(v.includes("OLD = { daygpu: isOld('daygpu') ? 'old' : '', sky: isOld('sky') ? 'old' : '' }"));
  assert.equal(v.split('...OLD, look: lookNow() }').length - 1, 2, 'the first scene + the one rebuilt after a lost context');
  assert.match(read('js/identity.js'), /'jwday', 'jwclock', 'daygpu', 'sky'\]\) if \(params\.has\(k\)\) p\.set/, 'a room rewrites the address: the three stay in it');
  assert.ok(l.includes("daygpu: Q.get('daygpu'), sky: Q.get('sky')"));
});
