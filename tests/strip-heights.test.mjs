// THE TWO GIFTS PASS (the inbox, Dec 10 7:56 pm — "A SLIM CARD SQUISHED, THEN SNAPS": DIMETIME's card on SIDEWAYS' end board): a slim card at ANY
// strip height. Every strip still was baked 64 pt tall and STRETCHED (100% 100%) to its strip — at the end board's 46 → 72 pt (HOLD'EM's 50,
// CUSTOMIZE's mini 60) squashed, then the live frame snapped it back. The system now:
//   1. the renderer draws EVERY slim strip as its 64-PT LAYOUT, SCALED UNIFORMLY (fx/renderer.js#slotScale — the logical box w × 64 / h) — an ART
//      card comes out the very same, a code-drawn one = the same card, smaller (never laid out again at another height);
//   2. every strip still is baked PER LOGICAL WIDTH (narrow ones too) and picked by the strip's ASPECT (a size container's aspect-ratio query) —
//      the bake of that logical width IS its first live frame; fitted to the box it is off by at most half a step across, never squashed.
// The live proof: tests/integration/card-swap.mjs --height 46 | 64 | 72 [--size 280 — the end board's strip] (numbers: docs/harbor/passes/two-gifts.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STILLS, stillWidths } from '../js/vault/stills.js';
import { stillRows, stillsBlock } from '../scripts/build-card-stills.mjs';

const css = readFileSync(new URL('../css/vault.css', import.meta.url), 'utf8');
const ren = readFileSync(new URL('../js/fx/renderer.js', import.meta.url), 'utf8');

test('the renderer: a strip at any height = its 64-pt layout, scaled uniformly (a full card never)', async () => {
  assert.match(ren, /export const slotScale = sl => \(sl\.strip && sl\.h > 0 && Math\.abs\(sl\.h - STRIP_H\) > 0\.5 \? sl\.h \/ STRIP_H : 1\);/);
  assert.match(ren, /strip: !opts\.full && !!\(el\.classList && el\.classList\.contains\('vl-strip'\)\)/);
  assert.match(ren, /c\.setTransform\(S\.dpr \* u \* sx, 0, 0, S\.dpr \* u, S\.dpr \* sl\.x, S\.dpr \* sl\.y\);/);
  // (THE STALL FIX PASS: the radius stays the BAKE's (12 in the 64-pt layout — the laser's head sits by it: W − r) — the strip's own corners clip
  //  the canvas in CSS, as they clip the still)
  assert.match(ren, /function toLogical\(sl, u, sx = 1\) \{ keep\.w = sl\.w; keep\.h = sl\.h; keep\.r = sl\.opts\.radius; sl\.w = sl\.w \/ u \/ sx; sl\.h = STRIP_H; sl\.opts\.radius = keep\.r \|\| 12; \}/, 'nothing allocated in the frame: the box swapped in place');
  assert.match(readFileSync(new URL('../css/vault.css', import.meta.url), 'utf8'), /\.vl-strip > \.fx-canvas \{ border-radius: inherit; \}/, 'a strip\'s canvas wears the strip\'s own corners, as its still does');
  const { slotScale } = await import('../js/fx/renderer.js').catch(() => ({}));
  if (slotScale) {
    assert.equal(slotScale({ strip: true, h: 64 }), 1);
    assert.equal(slotScale({ strip: true, h: 46 }), 46 / 64);
    assert.equal(slotScale({ strip: false, h: 233 }), 1, 'a full card is drawn as laid out');
  }
});

test('every strip still: baked per width (the narrow ones too), picked by the strip\'s ASPECT, never one bake stretched to every height', () => {
  const rows = stillRows();
  for (const r of rows) {
    assert.ok(!r.kinds.includes('l') && !r.kinds.includes('o'), `${r.card}: no single-bake strip still (kind ${r.kinds})`);
    if (!r.kinds.includes('w')) continue;
    const ws = r.widths;
    assert.ok(ws[0] <= 220, `${r.card}: the narrow logical widths (the end board's 72-pt strips) — from ${ws[0]}`);
    assert.ok(ws[ws.length - 1] >= 420, `${r.card}: the wide ones`);
    // the fit's worst error across = half the biggest step, against the width it serves
    let worst = 0; for (let i = 1; i < ws.length; i++) worst = Math.max(worst, (ws[i] - ws[i - 1]) / 2 / ws[i - 1]);
    assert.ok(worst <= 0.06, `${r.card}: a still off by at most ${(worst * 100).toFixed(1)} % across (≤ 6 %)`);
    const sel = `.vl-strip.vl-s-${r.mat}:not(.fx-on) > .vl-mat`;
    assert.ok(css.includes(`${sel} { container-type: size; }`), `${r.card}: a size container (its aspect)`);
    assert.ok(css.includes(`(min-aspect-ratio: ${((ws[0] + ws[1]) / 2) * 100} / 6400)`), `${r.card}: picked by aspect`);
  }
  assert.equal(stillsBlock(rows).includes('.vl-strip.vl-s-') && /\.vl-strip\.vl-s-[\w-]+:not\(\.fx-on\) > \.vl-mat::before \{[^}]*url\([^)]*-l\.webp/.test(stillsBlock(rows)), false, 'no strip rule wears a single 64-pt bake');
  for (const [card, k] of Object.entries(STILLS)) if (/w/.test(k)) assert.ok(stillWidths(card).length >= 10, card);
});

// THE STALL FIX PASS — THE SNAP: a strip is laid out at the width of the still its box SHOWS (the generated CSS's aspect pick), stretched as that
// still is — an effect whose pieces count by the width (FLAME 30's coals: 220.4 → 22, the bake's 220 → 21) never lays out between two bakes
test('THE SNAP: snapW picks the very bake the generated CSS picks — every card, every width, both sides of every midpoint', async () => {
  const { snapW } = await import('../js/fx/renderer.js');
  assert.equal(snapW(null, 220.4), 220.4, 'no widths: as laid out');
  for (const r of stillRows()) {
    if (!r.kinds.includes('w')) continue;
    const ws = r.widths;
    for (let i = 0; i < ws.length; i++) {
      assert.equal(snapW(ws, ws[i]), ws[i], `${r.card}: a baked width is its own`);
      if (i) { const mid = (ws[i - 1] + ws[i]) / 2; assert.equal(snapW(ws, mid - 0.05), ws[i - 1], `${r.card} below ${mid}`); assert.equal(snapW(ws, mid + 0.05), ws[i], `${r.card} above ${mid}`);
        assert.ok(css.includes(`(min-aspect-ratio: ${mid * 100} / 6400)`), `${r.card}: the CSS turns at the same midpoint ${mid}`); }
    }
    assert.equal(snapW(ws, ws[0] - 30), ws[0]); assert.equal(snapW(ws, ws[ws.length - 1] + 60), ws[ws.length - 1]);
  }
  assert.equal(snapW(stillWidths('card-flame30'), 220.4), 220, 'FLAME 30 at the end board\'s 72-pt strip: laid out as its 220 bake');
});

test('THE SNAP is wired: fxOpts carries a per-width card\'s widths (ws), the renderer lays a strip out by them; the finer narrow widths', () => {
  const strip = readFileSync(new URL('../js/vault/strip.js', import.meta.url), 'utf8');
  assert.match(strip, /const wsOf = card => \{ if \(!WS\.has\(card\)\) WS\.set\(card, \/w\/\.test\(STILLS\[card\] \|\| ''\) \? Object\.freeze\(stillWidths\(card\)\) : null\); return WS\.get\(card\); \};/);
  assert.match(ren, /function layOf\(sl\) \{ const u = slotScale\(sl\); lay\.u = u; lay\.sx = 1; if \(sl\.strip && sl\.opts\.ws && sl\.w > 0 && sl\.h > 0\) \{ const lw = sl\.w \/ u; lay\.sx = lw \/ snapW\(sl\.opts\.ws, lw\); \} return lay\.u !== 1 \|\| lay\.sx !== 1; \}/);
  // (the owner's YES to finer narrow stills: every 10 pt from 200 (the rich layers every 15 from 210) — the stretch a still is shown at stays small)
  assert.deepEqual(stillWidths('card-flame30').slice(0, 9), [200, 210, 220, 230, 240, 250, 260, 270, 280]);
  assert.deepEqual(stillWidths('card-noquarter').slice(0, 6), [210, 225, 240, 255, 270, 290]);
});

