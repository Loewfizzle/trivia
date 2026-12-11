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
  assert.match(ren, /c\.setTransform\(S\.dpr \* u, 0, 0, S\.dpr \* u, S\.dpr \* sl\.x, S\.dpr \* sl\.y\);/);
  assert.match(ren, /function toLogical\(sl, u\) \{ keep\.w = sl\.w; keep\.h = sl\.h; keep\.r = sl\.opts\.radius; sl\.w \/= u; sl\.h = STRIP_H; sl\.opts\.radius = \(keep\.r \|\| 12\) \/ u; \}/, 'nothing allocated in the frame: the box swapped in place');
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
