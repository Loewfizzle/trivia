// SIDEWAYS U7 — THE SUNSET (by day): the drawn sun that sinks with the ROAD's corners, the sea, what stands in it, what is not there by day — and the night left alone
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SUNSET } from '../js/games/sideways/light.js';
import { ZONE_CORNERS } from '../js/games/sideways/districts.js';
import { SKY } from '../js/games/sideways/sky-data.js';
import { bridgeTemplates, WATER_Y, FAN, DAY_ONLY } from '../js/games/sideways/world.js';
const read = f => readFileSync(new URL(`../js/games/sideways/${f}`, import.meta.url), 'utf8'), view = read('view.js'), world = read('world.js');

test('THE SUN: gone exactly where the fog begins · clear of the horizon at the start · it only sinks · gold → deep orange', () => {
  assert.equal(SUNSET.corners, ZONE_CORNERS[1], 'its corners = the first zone after the clear sky');
  assert.ok(SUNSET.up[0] > 1.2 && SUNSET.up[1] <= -1.03 && SUNSET.up[1] > -1.2, 'radii over the horizon: clear of it, then just under');
  const px = 2 * SUNSET.r * 390; assert.ok(px > 46 && px < 50, `about 48 pt across on a 390 pt phone (${px.toFixed(1)})`);
  assert.equal(SUNSET.from, 0xffb52e); assert.equal(SUNSET.to, 0xff5a3c);
  assert.match(view, /if \(!night\) sunFrame\(d\[DRAWN\.sun\]\);/, 'its place = the road corners\' own field, never K.corners (that adds the gems)');
  assert.match(view, /k = DV\.W\[0\]/, 'the clear zone\'s alone');
  const f = view.slice(view.indexOf('  function sunFrame(n) {'), view.indexOf('  function layoutSky() {')); assert.doesNotMatch(f, /new |=>|\[\s*\]|\{\s*r:/, 'no object a frame');
});

test('THE NIGHT keeps its own: every day line sits behind the look', () => {
  assert.match(view, /if \(night\) \{ backM\.uniforms\.uDisc\.value\.z = 0; backM\.uniforms\.uDisc\.value\.w = 0; \}/, 'no drawn sun by night'); assert.match(view, /footU\.value = night \? 0 : 1 - DV\.W\[1\];/);
  assert.match(view, /else c = mix\(refl, uSea, \(0\.22 \+ 0\.38 \* up\) \* \(1\.0 - 0\.6 \* al\)\) \* \(0\.95 - 0\.2 \* up\) \* \(1\.0 \+ n\.y \* 0\.1 \+ n1\.x \* 0\.05\);/, 'the night\'s water');
  assert.match(view, /if \(look === 'day'\) \{ RS\[7\] = 0; RS\[8\] = 0; return; \}/, 'OUT BY DAY: no tower is built'); assert.equal(SKY.night.length, 2); assert.equal(SKY.day.length, 2);
  assert.match(view, /uNight < 0\.5 \? vec3\(\$\{DAY_ROAD\.line\.join\(', '\)\}\) : diffuse, swPaint/);
});

test('NOTHING HANGS IN THE AIR: every leg + every end of a side deck has a foot of foam on the water; the fan is the night\'s, the pillars + the foam the day\'s', () => {
  for (const [row, t] of bridgeTemplates().entries()) {
    let foam = 0, fan = 0, pillar = 0;
    for (let i = 0; i < t.n; i++) {
      const kind = t.info[i * 4], flag = t.info[i * 4 + 3], y = t.m[i * 16 + 13];
      if (kind === 4) { foam++; assert.ok(Math.abs(y - WATER_Y) < 0.5, `row ${row}: the foam lies on the water (${y})`); }
      if (Math.abs(flag - FAN) < 0.05) fan++; if (Math.abs(flag - DAY_ONLY) < 0.05) pillar++;
    }
    assert.equal(foam, 8, `row ${row}: four legs + four ends`); assert.equal(pillar, 4); assert.ok(fan >= 18, `row ${row}: the fan's rays (${fan})`);
  }
  assert.match(world, /if \(uFoot > 0\.0 && w\.y < -40\.0\) w\.y = /, 'a foot runs down to the water by day');
});

test('FOG, SNOW + STORM by day: peach, lilac, violet with a red underside — no grey anywhere; clouds in the storm alone; HEADLIGHTS there and nowhere else', async () => {
  const { DAY_ZONES, SNOWFALL } = await import('../js/games/sideways/district-view.js'), { DISTRICT_SKY } = await import('../js/games/sideways/district-data.js'), dv = read('district-view.js'), fx = read('fx.js'), car = read('car.js');
  assert.ok(SNOWFALL.a[1] >= 0.7, 'the flakes stay bright');
  const sat = c => { const v = [c >> 16, (c >> 8) & 255, c & 255]; return (Math.max(...v) - Math.min(...v)) / Math.max(...v); };
  for (const [n, c] of Object.entries(DAY_ZONES)) if (typeof c === 'number') assert.ok(sat(c) > 0.15, `${n}: a colour, never a grey (${c.toString(16)})`);
  for (const z of ['fog', 'snow', 'storm']) for (const k of ['hor', 'sun', 'sea']) assert.ok(sat(DISTRICT_SKY[z].day[k]) > 0.15, `${z}.${k}`);
  assert.equal(DISTRICT_SKY.fog.day.sea, 0xf2b8a0); assert.equal(DISTRICT_SKY.snow.day.sea, 0xb9b0ea); assert.equal(DISTRICT_SKY.storm.day.sea, 0x26284a);
  assert.deepEqual([...DAY_ZONES.head], [0, 0.75, 0.75, 0.95, 1], 'U9: 75 % in fog + snow, 95 % in the storm, none under a clear sky; U10: whole in TUNNEL CITY (its night)');
  assert.match(dv, /\[\[0, 0, 0, 0, 0\], \[0, 0, 0, 1, 0\], \[0, 1, 0, 0, 1\], \[0\.6, 0, 1, 0, 0\], \[0, 0, 0, 0, 0\]\]/, 'the clouds\' share by day');
  // the lamps rise with the zone + go down after it; by day a cover, by night light added exactly as before
  assert.match(fx, /const w = N\[FXN\.headDay\], up = w > 0\.02 \? 1 : 0;/); assert.match(car, /gl_FragColor = vec4\(vec3\(1\.0, 0\.965, 0\.878\) \* b, b \* uBeam\.z\);/); assert.match(view, /car\.beam\.z = night \|\| inCity > 0\.5 \? 0 : 1;/);
  // the storm's gap: its edge has a pale lip, by day alone
  assert.match(view, /lipU\.value = night \? 0 : DV\.W\[3\];/); assert.match(view, /if \(aCol\.r < 0\.0\) \{ if \(uLip <= 0\.0\) p = vec3\(0\.0\);/);
});

test('U7, the fresh eyes: no bright pieces on the plum rail · feet sink into the snow without foam · U10: no rock and no wall at TUNNEL CITY any more', () => {
  const top = view.slice(view.indexOf('const topDayM'), view.indexOf('const TUBE_V'));
  assert.ok(top.length > 100 && !/CHASE_GLSL|uViv/.test(top), 'the chase lights are the night\'s tubes alone');
  assert.match(world, /vec4 swFoam\(vec2 p, vec2 h, float t, vec3 sea, vec4 dry\)/);
  assert.match(world, /vec4\(sea, 0\.0\), dry\.a\); \}`/, 'in the snowfield there is no ring');
  assert.match(view, /C\.pj\[\(k - 6\) & MASK\] === 2[^;]+\? 4 : 0;/, 'a pier at each end of a gap …');
  assert.match(view, /aKind > 3\.5 \? \(uNight > 0\.5 \? vec3\(0\.0\) : position\)/, '… by day alone');
  assert.ok(!/portalU|portalB|portalTemplate|\btunG\b|uVault/.test(view + world), 'the grey mouth, its walls and its vault are gone, not hidden');
});
