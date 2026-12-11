// LOAD FIX 3 — NO BLACK TILES (js/vault/stills.js): every card DRAWN IN CODE has its baked still on disk + wired as its material (the GENERATED
// block in css/vault.css, shown only where the effect is NOT painting — `.fx-on`, fx/renderer.js). A card with neither a picture in its CSS
// material, a still, nor a place on CSS_ART fails here — a new code-drawn card can't ship a black tile.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { STILLS, CSS_ART } from '../js/vault/stills.js';
import { stillRows, stillsBlock, withBlock } from '../scripts/build-card-stills.mjs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const css = read('css/vault.css'), strip = read('js/vault/strip.js');
const looks = [...strip.matchAll(/'(card-[\w-]+)': \{ mat: '([\w-]+)'(?:, fx: '([\w:-]+)')?/g)].map(m => ({ id: m[1], mat: m[2], fx: m[3] || '' }));
const hasPicture = mat => new RegExp(`\\.vl-s-${mat.replace(/-/g, '\\-')}(?![\\w-])[^{]*\\.vl-mat[^{]*\\{[^}]*url\\(\\s*['"]?\\.\\./assets`).test(css);

test('every card is covered: a picture in its material, a baked still, or a CSS-designed material (CSS_ART)', () => {
  assert.ok(looks.length > 60, `the LOOKS were read (${looks.length})`);
  for (const L of looks) {
    const ok = hasPicture(L.mat) || STILLS[L.id] || CSS_ART.includes(L.id);
    assert.ok(ok, `${L.id} (material ${L.mat}, effect ${L.fx || 'none'}): no picture without its effect — add it to js/vault/stills.js#STILLS (+ node scripts/build-card-stills.mjs) or, if its CSS material IS its look, to CSS_ART`);
  }
  for (const id of [...Object.keys(STILLS), ...CSS_ART]) assert.ok(looks.some(L => L.id === id), `${id} is a card with a LOOKS row`);
});

test('every still is on disk + the GENERATED block in css/vault.css is current', () => {
  for (const r of stillRows()) for (const k of r.kinds) {
    // (THE GARDEN PARTY PASS — kind w: a transparent still per width step, over the material by ::before, picked by a container query)
    if (k === 'w') { for (const W of r.widths) assert.ok(existsSync(new URL(`../assets/vault/still/${r.card}-w${W}.webp`, import.meta.url)), `${r.card}-w${W}.webp`); assert.ok(css.includes(`.vl-strip.vl-s-${r.mat}:not(.fx-on) > .vl-mat { container-type: size; }`) && css.includes(`.vl-strip.vl-dt-mini.vl-s-${r.mat}:not(.fx-on) > .vl-mat::before`) && r.widths.every(W => css.includes(`${r.card}-w${W}.webp`)), `${r.card}: its width stills wired`); continue; }
    assert.ok(existsSync(new URL(`../assets/vault/still/${r.card}-${k}.webp`, import.meta.url)), `${r.card}-${k}.webp (node scripts/build-card-stills.mjs)`);
    // (CITY PART 2 — kind l = THE SLIM-CARD LAYER: the effect's layer baked transparent, the GENERATED ::before over the card's own CSS picture)
    if (k === 'l') { assert.ok(css.includes(`.vl-strip.vl-s-${r.mat}:not(.fx-on) > .vl-mat::before { content: ''; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: url('../assets/vault/still/${r.card}-l.webp')`), `${r.card}: its slim-card layer`); continue; }
    // (THE CARD + TAP FIX: the full card's layer — transparent over its own material; the picture as a background only on the after-match tile)
    if (k === 'f') {
      assert.ok(css.includes(`.vl-fc.vl-s-${r.mat}:not(.fx-on) > .vl-mat::before { content: ''; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: url('../assets/vault/still/${r.card}-f.webp')`), `${r.card}: its full card's layer`);
      assert.ok(css.includes(`.vl-fcm-${r.mat}:not(.vl-strip):not(.vl-fc):not(.fx-on) > .vl-mat { background: #05060a url('../assets/vault/still/${r.card}-f.webp')`), `${r.card}: its tile`);
      continue;
    }
    const sel = `.vl-s-${r.mat}${/[lw]/.test(r.kinds) ? ':not(.vl-strip)' : ''}:not(.vl-fc):not(.fx-on) > .vl-mat`;
    assert.ok(css.includes(`${sel} { background: #05060a url('../assets/vault/still/${r.card}-${k}.webp')`), `${r.card}: its strip still wired (${sel})`);
  }
  assert.equal(withBlock(css, stillsBlock(stillRows())), css, 'css/vault.css: THE CARD STILLS block is stale — node scripts/build-card-stills.mjs');
  assert.ok(/s/.test(STILLS['card-penthouse']) && /f/.test(STILLS['card-penthouse']), 'PENTHOUSE · THE DIAL (the known one) has both stills');
});

test('the renderer marks a painted slot (.fx-on) — the still never shows under a live effect', () => {
  const r = read('js/fx/renderer.js');
  assert.match(r, /let ok; try \{ ok = sl\.fx\.draw\(c, sl, tt, \{[^}]*\}\) !== false; \} finally \{ if \(u !== 1\) toReal\(sl\); \}\n\s+if \(ok\) painted\(sl\);/, 'a slot drawn → .fx-on');
  assert.match(r, /remove\(el\) \{[^}]*unpainted\(sl\)/, 'a slot removed → no longer .fx-on');
  assert.match(r, /function clearSurface\(S\) \{\n  for \(const sl of S\.slots\.values\(\)\) unpainted\(sl\);/, 'a surface cleared (no effects) → the stills show');
});

// THE CARD + TAP FIX (Dec 1) — the owner: "cards fade through layers as they open"
test('a FULL CARD never wears the slim strip\'s picture: no strip rule reaches .vl-fc (a class more and it had won over the full card\'s own)', () => {
  const gen = css.slice(css.indexOf('/* CARD STILLS (GENERATED'), css.indexOf('/* /CARD STILLS */')).split('\n').slice(1);
  for (const l of gen) if (/^\.vl-s-/.test(l)) assert.match(l, /^\.vl-s-[\w-]+(:not\(\.vl-strip\))?:not\(\.vl-fc\):not\(\.fx-on\)/, l.slice(0, 90));
});

test('a gift\'s full card shows its whole picture: the strip\'s zoom never leaks into it', () => {
  const rows = [...css.matchAll(/\.vl-fcm-g-[\w]+ \.vl-mat \{([^}]*)\}/g)].filter(m => /background-position/.test(m[1]));
  assert.ok(rows.length >= 18, String(rows.length));
  for (const m of rows) assert.match(m[1], /background-size: cover/, m[0]);
});
