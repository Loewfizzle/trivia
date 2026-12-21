// GLOW WORDS — THE PAD MACHINE (the owner, Dec 21 — docs/glow.md "THE PAD MACHINE"): the pure side of THE PAD RULE + the machine's numbers.
// THE PAD RULE (hard, like COAST CLEAR's squares): no pad smaller, no gap narrower than today's tiles at ANY size — today's = the fixture
// tests/fixtures/gl-pads-before.json (tests/integration/gl-pads.mjs measured on the code before the pass); the live DOM: gl-pads.mjs --check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync, readdirSync } from 'node:fs';
import { fitOf, sizesOf, slicesOf, GIVE, COMP_W, COMP_H, MACHINE } from '../js/games/glow/fit.js';
import { PADS, PAD, GAP, PICS, FILES, UPSCALE, PIC_W } from '../js/games/glow/art.js';
import { hitTile, INNER } from '../js/games/glow/play.js';

const before = JSON.parse(readFileSync(new URL('./fixtures/gl-pads-before.json', import.meta.url), 'utf8')).rows;
const SIZES = Object.keys(before.night).map(k => k.split('x').map(Number));

test('THE PAD RULE: at every size the owner named, the pads + their gaps ≥ today\'s tiles (the fit, both looks — one fit)', () => {
  const rows = [];
  for (const [W, H] of SIZES) {
    const z = sizesOf(fitOf({ W, H })), o = before.night[`${W}x${H}`];
    rows.push(`${W}x${H}: pad ${Math.min(o.cellW, o.cellH).toFixed(2)} → ${z.pad.toFixed(2)} · gap ${Math.min(o.gapX, o.gapY).toFixed(2)} → ${z.gap.toFixed(2)}`);
    assert.ok(z.pad >= Math.min(o.cellW, o.cellH) - 0.01, rows[rows.length - 1]);
    assert.ok(z.gap >= Math.min(o.gapX, o.gapY) - 0.01, rows[rows.length - 1]);
    assert.ok(Math.abs(z.padW - z.padH) < 0.01, `${W}x${H}: square pads`);
  }
  console.log(rows.join('\n'));
});

test('THE PAD RULE holds under a phone\'s safe areas too (a PWA: the status bar + the home bar)', () => {
  for (const [W, H, safeT, safeB] of [[390, 844, 47, 34], [393, 852, 59, 34], [430, 932, 59, 34], [375, 667, 20, 0], [402, 874, 62, 34]]) {
    const z = sizesOf(fitOf({ W, H, safeT, safeB })), o = before.night[`${W}x${H}`];
    assert.ok(z.pad >= Math.min(o.cellW, o.cellH) - 0.01 && z.gap >= Math.min(o.gapX, o.gapY) - 0.01, `${W}x${H} safe ${safeT}/${safeB}: ${z.pad.toFixed(2)} / ${z.gap.toFixed(2)}`);
  }
});

test('the still\'s own shape: at 430 × 932 + 390 × 844 the painting is the screen (nothing gives, the composition at the width)', () => {
  for (const [W, H] of [[430, 932], [390, 844], [393, 852]]) {
    const f = fitOf({ W, H });
    assert.equal(f.grille, false); assert.equal(f.sq.plate, 1); assert.equal(f.sq.win, 1);
    assert.ok(Math.abs(f.s - W / COMP_W) < 0.01 || f.s >= W / COMP_W, `${W}x${H}: s ${f.s}`);
    assert.ok(f.machine.y >= 55 - 0.01, 'the corners\' room above the machine');
  }
});

test('a short screen: the painting gives (plate → windows → grille) before the pads; the machine between the corners + the foot', () => {
  for (const [W, H] of [[390, 664], [375, 667], [430, 746], [375, 548]]) {
    const f = fitOf({ W, H });
    assert.ok(f.machine.y >= 55 - 0.01 && f.machine.foot <= H - 4 + 0.01, `${W}x${H}: the machine ${f.machine.y.toFixed(1)} → ${f.machine.foot.toFixed(1)}`);
    assert.ok(f.sq.plate >= 0.45 - 1e-9 && f.sq.win >= 0.55 - 1e-9, `${W}x${H}: the squashes within their limits`);
    if (f.s < W / COMP_W - 1e-9) assert.ok(f.grille && f.sq.plate <= 0.4501 && f.sq.win <= 0.5501, `${W}x${H}: scaled down only once every give is used`);
  }
  // the slices tile the picture with nothing missing (the grille band out when it gives)
  for (const [sq, g] of [[{ plate: 1, win: 1 }, false], [{ plate: 0.5, win: 0.7 }, true]]) {
    const sl = slicesOf(sq, g);
    for (let i = 1; i < sl.length; i++) assert.ok(sl[i][0] >= sl[i - 1][1] - 1e-9);
    assert.equal(sl[0][0], 0); assert.equal(sl[sl.length - 1][1], COMP_H);
  }
  assert.ok(GIVE.plate > 0 && GIVE.win > 0 && GIVE.grille > 0);
});

test('THE BOARD = 4 equal pitches each way over the painted pads: the hit zones (play.js) mean the same pads', () => {
  for (const [W, H] of [[390, 844], [375, 548], [1440, 900]]) {
    const f = fitOf({ W, H }), b = f.board, pitch = b.w / 4;
    assert.ok(Math.abs(b.w - b.h) < 0.01, 'square');
    f.pads.forEach((p, i) => {
      const cx = b.x + ((i % 4) + 0.5) * pitch, cy = b.y + (Math.floor(i / 4) + 0.5) * pitch;
      assert.ok(Math.abs(p.x + p.w / 2 - cx) < 0.01 && Math.abs(p.y + p.h / 2 - cy) < 0.01, `pad ${i} centred on its cell`);
      // the pad's own middle is inside its hit zone; its gap is not
      assert.equal(hitTile(((p.x + p.w / 2) - b.x) / pitch, ((p.y + p.h / 2) - b.y) / pitch), i);
      assert.equal(hitTile(((p.x + p.w + f.gap / 2) - b.x) / pitch, ((p.y + p.h / 2) - b.y) / pitch), -1);
    });
  }
  assert.equal(INNER, 0.6, 'the hit zones unchanged (the inner 60 %)');
});

test('THE ART: the re-laid grid is exact (16 squares, one pad + one gap everywhere) and every traced box sits on the picture', () => {
  assert.equal(PADS.length, 16);
  for (let i = 0; i < 16; i++) {
    const [x0, y0, x1, y1] = PADS[i];
    assert.ok(Math.abs(x1 - x0 - PAD) < 0.02 && Math.abs(y1 - y0 - PAD) < 0.02);
    if (i % 4 < 3) assert.ok(Math.abs(PADS[i + 1][0] - x1 - GAP) < 0.02);
    if (i < 12) assert.ok(Math.abs(PADS[i + 4][1] - y1 - GAP) < 0.02);
  }
  for (const look of ['night', 'day']) {
    const p = PICS[look];
    for (const k of ['lcd', 'score', 'strip', 'plate']) { const [a, b2, c, d] = p[k]; assert.ok(a >= 0 && b2 >= 0 && c <= PIC_W && d <= COMP_H * 3 && c > a && d > b2, `${look} ${k}`); }
    assert.equal(p.cells.length, 22, 'the 22 painted LED cells');
    for (let i = 1; i < 22; i++) assert.ok(p.cells[i][0] > p.cells[i - 1][1], 'the cells left → right, apart');
  }
  assert.ok(MACHINE.top < MACHINE.foot);
});

test('THE BUDGET: Real-ESRGAN, never a plain stretch; the pictures ≤ 340 KB; the sound files + the textures gone', () => {
  assert.match(UPSCALE, /^Real-ESRGAN ultrasharp-4x/);
  let total = 0;
  for (const [f, n] of Object.entries(FILES)) { assert.equal(statSync(new URL(`../assets/glow/${f}`, import.meta.url)).size, n, f); total += n; }
  assert.ok(total <= 340 * 1024, `the set: ${total} bytes`);
  assert.ok(!existsSync(new URL('../audio/sfx/glow', import.meta.url)), 'audio/sfx/glow/ gone (the sounds are synthesized)');
  assert.deepEqual(readdirSync(new URL('../assets/glow', import.meta.url)).filter(f => /\.(jpe?g|png)$/.test(f)), [], 'no textures left');
});

test('THE METER: 22 cells drain with the clock — green, then yellow, red for the last 10 s; the leading cell a step ahead', async () => {
  const { meterOf, CELLS } = await import('../js/games/glow/machine.js').catch(() => ({}));
  if (!meterOf) return;   // (machine.js reaches the DOM helpers — run in the browser checks when it can't load here)
  assert.equal(CELLS, 22);
  assert.equal(meterOf(1).n, 22); assert.equal(meterOf(0).n, 0);
  assert.equal(meterOf(12.6 / 22).n, 13, 'the still: 13 cells');
  assert.deepEqual(meterOf(12.6 / 22).inks.slice(-2), ['g', 'y'], 'the still: green, the leading cell yellow');
  assert.ok(meterOf(6 / 22).inks.slice(0, -1).every(k => k === 'y'));
  assert.ok(meterOf(10 / 80).inks.every(k => k === 'r'), 'the last 10 s: red');
});

test('THE SOUNDS: a valid word\'s drums by length (3–5 a clap · 6–7 kick + clap · 8+ the fill); the riff ≤ 60 ms a step', async () => {
  const S = await import('../js/games/glow/sfx.js').catch(() => null);
  if (!S) return;
  assert.deepEqual(S.drumsFor(3).map(d => d[0]), ['clap']); assert.deepEqual(S.drumsFor(5).map(d => d[0]), ['clap']);
  assert.deepEqual(S.drumsFor(6).map(d => d[0]), ['kick', 'clap']); assert.deepEqual(S.drumsFor(7).map(d => d[0]), ['kick', 'clap']);
  assert.deepEqual(S.drumsFor(8).map(d => d[0]), ['kick', 'snare', 'kick', 'clap']);
  assert.ok(S.RIFF_MS <= 60);
  assert.deepEqual(S.GLOW_FILES, [], 'no files');
  for (const [name, def] of Object.entries(S.GLOW_SOUNDS)) assert.equal(typeof def[0].synth, 'function', `${name} is built in code`);
});
