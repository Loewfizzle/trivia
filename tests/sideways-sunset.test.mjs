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
  assert.match(view, /else c = mix\(refl, uSea, 0\.22 \+ 0\.38 \* up\) \* \(0\.95 - 0\.2 \* up\) \* \(1\.0 \+ n\.y \* 0\.1 \+ n1\.x \* 0\.05\);/, 'the night\'s water');
  assert.match(view, /if \(look === 'day'\) \{ RS\[7\] = 0; RS\[8\] = 0; return; \}/, 'OUT BY DAY: no tower is built'); assert.equal(SKY.night.length, 4); assert.equal(SKY.day.length, 2);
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
