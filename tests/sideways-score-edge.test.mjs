// SIDEWAYS — THE SCORE'S DARK BLOB (Dec 18 — the owner's phone: "the black glow behind it is way too strong"; docs/sideways.md "THE CRISP EDGE";
// the pass log docs/games/passes/sideways-score-hotfix.md). The score block (the number, CORNERS, the PERFECT tally, STREAK) = a THIN CRISP DARK
// OUTLINE + one small tight shadow, day + night the same — no soft halo past a few px; the GL HUD bakes it all at the phone's 3× with the
// outline CUT out from under the letters (a faded ghost never darker than the road behind it); faded = 45 %; hidden on the end card.
// Read as source (hudgl.js imports three.js); the pixels: tests/integration/sideways-lab.mjs --only=glow (the edge, no blob, the ghost, the end).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseShadows, BIG_BLUR } from '../js/games/kit/hudpaint.js';

const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const css = src('css/sideways-lab.css'), hud = src('js/games/sideways/hudgl.js'), paint = src('js/games/kit/hudpaint.js'), stage = src('js/games/sideways/stage.js');
const shadowOf = sel => { const m = css.match(new RegExp(`(?:^|\\n)${sel.replace(/[.*]/g, '\\$&')} \\{[^}]*?text-shadow: ([^;]+);`)); assert.ok(m, `${sel} has its text-shadow`); return parseShadows(m[1]); };

test('THE CRISP EDGE: the block\'s text-shadows = 8 hard copies (the outline) + ONE small tight shadow — no blur near BIG_BLUR, nothing reaching past a few px', () => {
  for (const [sel, r] of [['.sw-corners', 1.25], ['.sw-corners .sw-num', 1.75]]) {
    const S = shadowOf(sel), hard = S.filter(s => !s.blur), soft = S.filter(s => s.blur);
    assert.equal(hard.length, 8, `${sel}: the outline's eight copies`);
    assert.ok(hard.every(s => Math.hypot(s.x, s.y) <= r + 0.1 && Math.hypot(s.x, s.y) >= r * 0.95), `${sel}: the outline ${r} px all round`);
    assert.equal(soft.length, 1, `${sel}: one small shadow`);
    assert.ok(soft[0].blur <= 3 && Math.abs(soft[0].y) <= 2 && soft[0].blur < BIG_BLUR, `${sel}: the shadow is tight (blur ${soft[0].blur} px) — the GL HUD's sharp layer, at 3×`);
  }
  assert.doesNotMatch(css, /sw-noscoreglow|data-look='day'\][^{]*\.sw-corners/, '7A\'s stacked day glow is gone (the lab\'s ?scoreglow=0 with it)');
  assert.doesNotMatch(stage, /scoreglow/);
});

test('THE CUT: the score\'s glyph sets lay their dark edge OUTSIDE the letters (one alpha fades it all); FREEFALL\'s sets as they were', () => {
  assert.match(paint, /export function glyphSet\(el, chars = CHARS, cut = false\) \{/);
  assert.match(paint, /layers\.push\(\{ sh: D\.slice\(K \+ 1\), s: S, cut \}\);/);
  assert.match(paint, /if \(q\.L\.cut\) \{ c\.globalCompositeOperation = 'destination-out'; c\.fillStyle = '#000'; put\(0, 0\); \}/);
  for (const k of ["codes(src.num, '0123456789', true, true)", "codes(src.tally, '0123456789 PERFECT', false, true)", "codes(src.streak, '0123456789 STREAK', false, true)"]) assert.ok(hud.includes(k), k);
  assert.doesNotMatch(src('js/games/freefall/hudgl.js'), /glyphSet\([^)]*, true\)/, 'FREEFALL never cuts');
});

test('THE END CARD: the corner score hides (the big number is the score) — the lab\'s OUT, a host\'s END — never while a match is watched; back at the next run', () => {
  assert.match(stage, /const scoreOff = \(\) => state === 'out' \|\| \(state === 'end' && watchI < 0 && !spectate\);/);
  assert.match(stage, /el\.classList\.toggle\('sw-noscore', scoreOff\(\)\);/);
  assert.match(stage, /HR\[HUD\.sa\] = scoreOff\(\) \? -1 : SA\[0\]; \}/);
  assert.match(css, /\n\.sw-noscore \.sw-corners \{ visibility: hidden; \}/, '?hud=dom: the page\'s own block');
  assert.match(hud, /blk = on && H\[HUD\.sa\] >= 0;/);
});
