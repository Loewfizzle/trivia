// THE CHRISTMAS SIGN (the owner, Nov 29 2026): the fir bank + the C9 bulbs behind the whole sign, the Santa hat on the first N, THE CHRISTMAS ARC.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { firLayout, bulbLayout, litCount, extents, shapeE, tubeClear, XBOX, SHAPE, WORD, PIECES, BULB_H, BULB_R, BULB_CLEAR, BULB_COLS } from '../js/screens/harbor/xmas-sign.js';
import { xmasSign } from '../js/core/harbor-holiday.js';
import { EVENTS } from '../js/core/harbor-remote.js';

const F = firLayout(), B = bulbLayout();
const at = (y, m, d, h = 21) => xmasSign({ y, m, d, h, mi: 0, s: 0 });

test('the bank: seeded, the same every run; a SOLID bank — every point well inside the shape under a piece', () => {
  assert.deepEqual(firLayout(), F); assert.deepEqual(bulbLayout(), B);
  assert.ok(F.length >= 120, `${F.length} pieces`);
  let n = 0, bare = 0;
  for (let x = XBOX.x0; x <= XBOX.x1; x += 6) for (let y = XBOX.y0; y <= XBOX.y1; y += 6) {
    if (shapeE(x, y) > 0.6) continue; n++;
    const hit = F.some(o => { const e = extents(o), c = Math.cos(-o.rot), s = Math.sin(-o.rot), dx = x - o.x, dy = y - o.y, u = dx * c - dy * s, v = dx * s + dy * c; return Math.abs(u) < e.w * 0.46 && Math.abs(v) < e.h * 0.4; });
    if (!hit) bare++;
  }
  assert.ok(n > 1000 && bare / n < 0.02, `${bare} of ${n} points bare`);
});

test('never a clean outline: the edge is tips + sprigs pointing OUT, some past the shape, at many depths', () => {
  const edge = F.filter(o => o.band === 0 || o.band === 3), past = edge.filter(o => { const e = extents(o); return shapeE(o.x + Math.sign(o.x - SHAPE.cx) * e.hx * 0.7, o.y + Math.sign(o.y - SHAPE.cy) * e.hy * 0.7) > 1; });
  assert.ok(edge.length >= 70 && past.length >= 40, `${past.length} of ${edge.length} reach past the shape`);
  assert.ok(new Set(edge.map(o => Math.round(o.rot * 8))).size > 30, 'all turned their own way');
});

test('inside its box: under the corner row, above the dock of the tagline — every turned piece', () => {
  for (const o of F) { const e = extents(o); assert.ok(o.y - e.hy >= XBOX.y0 - 1e-6 && o.y + e.hy <= XBOX.y1 + 1e-6, `${o.k} y ${o.y.toFixed(0)} ± ${e.hy.toFixed(0)}`); assert.ok(o.x - e.hx >= XBOX.x0 - 1e-6 && o.x + e.hx <= XBOX.x1 + 1e-6, `${o.k} x`); }
  assert.ok(XBOX.y0 >= -62, 'CEIL_Y: the corner buttons');
});

test('the bulbs: ~20, in the open greenery — clear of every tube, SPEAKEASY, the hat + each other; no two neighbours one colour', () => {
  assert.ok(B.length >= 18 && B.length <= 22, `${B.length} bulbs`);
  assert.ok(BULB_H / PIECES.run[0] >= 0.15 && BULB_H / PIECES.run[0] <= 0.22, 'the bulb is 15–22 % of a run');
  for (const b of B) {
    assert.ok(tubeClear(b) >= BULB_CLEAR, `clear of the tubes ${tubeClear(b).toFixed(1)}`);
    assert.ok(shapeE(b.x, b.y) <= 0.9, 'in the greenery');
    assert.ok(!(b.y > WORD.y0 - BULB_R && b.y < WORD.y1 + BULB_R && b.x > WORD.x0 && b.x < WORD.x1), 'off SPEAKEASY');
    assert.ok(!(b.x > -22 && b.x < 40 && b.y < 12), 'off the hat');
    const near = B.filter(q => q !== b).map(q => [Math.hypot(q.x - b.x, q.y - b.y), q.c]).sort((a, z) => a[0] - z[0]);
    assert.ok(near[0][0] > 30, `apart ${near[0][0].toFixed(0)}`);
    assert.notEqual(near[0][1], b.c, 'its nearest neighbour another colour');
  }
  assert.equal(new Set(B.map(b => b.c)).size, Object.keys(BULB_COLS).length, 'all five colours');
  assert.deepEqual(B.map(b => b.order).sort((a, z) => a - z), B.map((_, i) => i), 'one place each in the order');
});

test('THE CHRISTMAS ARC: Dec 1 → Jan 1, the lights up to Dec 15, the peak + the hat Dec 16–26, down to Jan 1, gone Jan 2', () => {
  assert.equal(at(2026, 11, 30), null); assert.equal(at(2027, 1, 2), null); assert.equal(at(2026, 7, 4), null);
  const N = B.length, lit = (m, d, y = 2026) => litCount(N, at(y, m, d).share);
  assert.equal(lit(12, 1), Math.round(N / 15)); assert.ok(lit(12, 1) >= 1);
  for (let d = 1; d < 15; d++) assert.ok(lit(12, d + 1) >= lit(12, d) && lit(12, d + 1) - lit(12, d) <= 2, 'a few more each night');
  for (let d = 15; d <= 26; d++) assert.equal(lit(12, d), N);
  for (let d = 1; d <= 31; d++) assert.equal(at(2026, 12, d).hat, d >= 16 && d <= 26, `the hat Dec ${d}`);
  assert.equal(at(2026, 12, 20).phase, 'peak');
  let p = N; for (const [y, m, d] of [[2026, 12, 27], [2026, 12, 28], [2026, 12, 29], [2026, 12, 30], [2026, 12, 31], [2027, 1, 1]]) { const n = litCount(N, at(y, m, d).share); assert.ok(n < p, `fewer on ${m}/${d}`); p = n; }
  assert.ok(p >= 1 && p <= 4, `Jan 1: ${p} still lit`);
  // the days turn at 4 am: the peak's last night runs into the small hours; Jan 1's too
  assert.equal(at(2026, 12, 27, 2).hat, true); assert.equal(at(2026, 12, 27, 5).hat, false); assert.ok(at(2027, 1, 2, 2)); assert.equal(at(2027, 1, 2, 5), null);
  // the same every year
  assert.deepEqual(at(2027, 12, 8), at(2031, 12, 8));
});

test('the force has its panel row; the art ships small (≤ 1.5 MB), off the boot', () => {
  assert.ok(EVENTS.some(f => f.id === 'sign-xmas' && f.cat === 'holidays'));
  const size = ['sign.webp', 'sign.json', 'hat.webp'].reduce((a, f) => a + statSync(new URL(`../assets/city/christmas/${f}`, import.meta.url)).size, 0);
  assert.ok(size < 1.5e6, `${size} bytes`);
  const j = JSON.parse(readFileSync(new URL('../assets/city/christmas/sign.json', import.meta.url)));
  for (const k of Object.keys(PIECES)) assert.ok(j.rects[k], k);
  for (const c of Object.keys(BULB_COLS)) for (const s of ['on', 'off']) assert.deepEqual(j.rects[`${c}-${s}`].slice(2), j.rects['red-off'].slice(2), 'ON swaps for OFF with no offset');
  for (const p of ['front', 'back']) for (const l of ['day', 'night']) assert.ok(j.hat.rects[`${p}-${l}`]);
  assert.deepEqual(j.hat.rects['front-day'].slice(2), j.hat.rects['front-night'].slice(2));
});
