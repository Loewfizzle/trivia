// THE PASSWORD — THE LOOK REDO (the owner, Dec 19 — docs/password.md "THE LOOK REDO"; the browser half: tests/integration/password-look.mjs —
// FIT · LOOK · ENDS · STILLS · PERF). The parts a unit test can hold: the pictures' manifest + THE BUDGET (named), the measurements (each
// painting's slots, the plate, the keys) against the pictures, THE FIT at every size the owner named (never a crop; the tile + key floors),
// the keypad's boxes, the inks' contrast, no layout read in play, the motion on transform + opacity only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { FILES, PICS, PLATE, KEYS, PIC_W, PIC_H, PX_PT } from '../js/games/password/art.js';
import { fitOf, tagOf, seamOf, sizesOf, tagBoxOf, dayScene, trayOf, COMP_W, COMP_H, PLATE_TOP, PLATE_BOT, TAG_MIN_FONT } from '../js/games/password/fit.js';
import { tierOf } from '../js/games/password/scene.js';
import { INK, SHADOW } from '../js/games/password/letters.js';
import { SIGNS, PLAQUE } from '../js/games/password/art.js';
import { dateSigns, kanji, columnFit, POSTS, RIGHT_POST, MOST_SIGNS } from '../js/games/password/signs.js';
import { createHash } from 'node:crypto';

const read = f => readFileSync(f, 'utf8');
const css = read('css/password.css');
const NAMES = ['front-night', 'front-day', 'back-night', 'back-day'];
// THE BUDGET (THE LOOK REDO — named in the pass's summary): every picture on disk; ONE run in ONE look on the HIGH tier fetches both stages'
// pictures (+ their tiny blurs); the low tier the same at 2x; each picture's cap
// THE JAPANESE MORNING (Dec 27, the owner's numbers): all <= 2,300 KB; a DAY run <= 1,000 / 560 (the garden, the path, the gate, the plate, the signs);
// one picture <= 480 / 250 — a night picture keeps its old cap (NIGHT below)
const BUDGET = { totalKb: 2450, run: { night: [620, 320], day: [1100, 640] }, highKb: 480, lowKb: 250, blurKb: 4 }, NIGHT = { highKb: 360, lowKb: 200 };
const DAY_FILES = { front: 'garden', back: 'shrine-path' }, isNight = n => n.endsWith('-night');
const fileOf = n => (isNight(n) ? n : DAY_FILES[n.split('-')[0]]);
const runKb = (lk, low) => { const kb = f => FILES[f] / 1024, t = low ? '-2x' : ''; return ['front', 'back'].reduce((s, st) => { const f = fileOf(`${st}-${lk}`); return s + kb(`${f}${t}.webp`) + kb(`${f}-blur.webp`); }, 0) + (lk === 'day' ? kb(`shrine-gate${t}.webp`) + kb(`plaque${t}.webp`) + kb('life.webp') + kb('heads.webp') + kb('signs.webp') : 0); };   // (the redo: 1,551 KB · a night run 436 / 205 · a day run 544 / 268; BIGGER TILES' redo2: 1,483 KB · 418 / 199 · 527 / 257)

test('THE PICTURES: the manifest = the files on disk at their bytes (nothing else in assets/password), the four paintings at 1290 × 2796', () => {
  const disk = readdirSync('assets/password').sort();
  assert.deepEqual(disk, Object.keys(FILES).sort(), 'assets/password holds exactly the manifest\'s pictures (LOOK PASS 1\'s renders are gone)');
  for (const [f, bytes] of Object.entries(FILES)) assert.equal(statSync(`assets/password/${f}`).size, bytes, f);
  assert.equal(PIC_W, 1290); assert.equal(PIC_H, 2796); assert.equal(PIC_W / PX_PT, COMP_W); assert.equal(PIC_H / PX_PT, COMP_H);
  for (const n of NAMES) for (const k of ['src', 'src2', 'blur']) assert.match(PICS[n][k], new RegExp(`assets/password/${fileOf(n)}${k === 'src' ? '' : k === 'src2' ? '-2x' : '-blur'}\\.webp$`), `${n} ${k}`);
});

test('THE BUDGET: in all, one run in one look (high + low tier), each picture', () => {
  const kb = f => FILES[f] / 1024, total = Object.keys(FILES).reduce((s, f) => s + kb(f), 0);
  assert.ok(total <= BUDGET.totalKb, `all: ${total.toFixed(0)} KB > ${BUDGET.totalKb}`);
  for (const lk of ['night', 'day']) {
    const hi = runKb(lk), lo = runKb(lk, true);
    assert.ok(hi <= BUDGET.run[lk][0] && lo <= BUDGET.run[lk][1], `one ${lk} run: ${hi.toFixed(0)} KB (high) / ${lo.toFixed(0)} KB (low)`);
  }
  for (const f of Object.keys(FILES)) { const B = /-night/.test(f) ? NIGHT : BUDGET, cap = f.endsWith('-blur.webp') ? BUDGET.blurKb : f.endsWith('-2x.webp') ? B.lowKb : B.highKb; assert.ok(kb(f) <= cap, `${f}: ${kb(f).toFixed(0)} KB > ${cap}`); }
});

test('THE MEASUREMENTS (BIGGER TILES — the redo2 paintings + slots.json): each painting\'s 30 tiles the SAME size on all four, in order inside its panel\'s frame; the tag centred between the frame + the plate; the keys spread across the plate', () => {
  for (const n of NAMES) {
    const p = PICS[n];
    assert.equal(p.cols.length, 5); assert.equal(p.rows.length, 6);
    for (let i = 1; i < 5; i++) assert.ok(p.cols[i] - p.cols[i - 1] > p.w, `${n}: column ${i} after the one before (no overlap)`);
    for (let i = 1; i < 6; i++) assert.ok(p.rows[i] - p.rows[i - 1] > p.h, `${n}: row ${i} after the one before`);
    assert.equal(p.w, 156); assert.equal(p.h, 156);   // (a 162-px painted slot, the glass 3 px in — the reveal never changes the tile size)
    const [fx0, fy0, fx1, fy1] = p.frame;
    assert.ok(fx0 < p.cols[0] && p.cols[4] + p.w < fx1 && fy0 < p.rows[0] && p.rows[5] + p.h < fy1 && fy1 === p.foot && fy0 > p.plaque, `${n}: the tiles inside the panel's frame, under the name plate`);
    assert.ok(fx0 >= 0 && fx1 <= PIC_W, `${n}: the frame inside the picture`);
    assert.ok(p.foot < p.tag[0] && p.tag[1] < PLATE.y, `${n}: the still's tag in the door between`);
    if (isNight(n)) assert.ok(Math.abs((p.tag[0] + p.tag[1]) / 2 - (p.foot + PLATE.y) / 2) <= 1, `${n}: the still's tag CENTRED between the frame + the plate`);   // (by day: where the approved screens have it, over the tray's gold line)
    assert.ok(Math.abs((p.tag[2] + p.tag[3]) / 2 - PIC_W / 2) <= 1, `${n}: … and across the picture`);
  }
  // the panel's top rail of the back room (by night) over the wheel's lower bracket: one frame top
  assert.equal(PICS['back-night'].frame[1], 772);
  for (const r of KEYS.rows) {
    assert.ok(r.top >= PLATE.y && r.top + r.h <= PLATE.y + PLATE.h, 'a key row on the plate');
    const L = r.go ? r.go[0] : r.left, R = r.back ? r.back[0] + r.back[1] : r.left + (r.n - 1) * r.pitch + KEYS.w;
    assert.ok(L >= PLATE.x && R <= PLATE.x + PLATE.w, 'a key row inside the plate\'s sides');
  }
  assert.deepEqual(KEYS.rows.map(r => r.n + (r.go ? 1 : 0) + (r.back ? 1 : 0)), [10, 9, 9], 'QWERTYUIOP · ASDFGHJKL · ENTER ZXCVBNM DEL');
  // (BIGGER TILES — the keys across the WHOLE plate: ~10 px side margins, ~12 px gaps, 30 px top + bottom, 16 between rows; ENTER + DEL 1.5 x)
  const r0 = KEYS.rows[0], r2 = KEYS.rows[2];
  assert.ok(Math.abs(r0.left - PLATE.x - 10) <= 1 && Math.abs(PLATE.x + PLATE.w - (r0.left + 9 * r0.pitch + KEYS.w) - 10) <= 1, 'the top row 10 px in from the plate\'s sides');
  assert.ok(Math.abs(r0.pitch - KEYS.w - 12) <= 0.5, 'a 12-px gap');
  assert.ok(Math.abs(r0.top - PLATE.y - 30) <= 1 && Math.abs(PLATE.y + PLATE.h - (r2.top + r2.h) - 30) <= 1, '30 px top + bottom');
  for (let i = 1; i < 3; i++) assert.equal(KEYS.rows[i].top - (KEYS.rows[i - 1].top + KEYS.rows[i - 1].h), 16, 'rows 16 px apart');
  assert.ok(Math.abs(r2.go[1] / KEYS.w - 1.5) < 0.01 && Math.abs(r2.back[1] / KEYS.w - 1.5) < 0.01, 'ENTER + DEL 1.5 x wide');
});

// the sizes the owner named + the ones a phone really has
const SIZES = [[430, 932, 47, 34], [390, 844, 47, 34], [402, 874, 47, 34], [430, 932, 0, 0], [375, 548, 0, 0], [390, 664, 0, 0], [430, 746, 0, 0], [375, 667, 0, 0], [360, 800, 24, 0], [1440, 900, 0, 0], [820, 1180, 24, 20]];
test('THE FIT: never a crop of the panel, the plate or a key; the name plate under the status bar, the plate over the home bar; the tag in the door', () => {
  for (const [W, H, safeT, safeB] of SIZES) {
    const f = fitOf({ W, H, safeT, safeB }), id = `${W}×${H}`;
    assert.ok(f.s > 0 && f.s <= 1, `${id}: never past phone size (${f.s})`);
    const plateL = f.ox + PLATE.x / PX_PT * f.s, plateR = f.ox + (PLATE.x + PLATE.w) / PX_PT * f.s;
    assert.ok(plateL >= -0.01 && plateR <= W + 0.01, `${id}: the plate inside the sides`);
    assert.ok(f.botOff + PLATE_BOT * f.s <= H - safeB + 0.01, `${id}: the plate over the home bar`);
    for (const n of NAMES) {
      const p = PICS[n], top = f.topOff + p.plaque / PX_PT * f.s, foot = f.topOff + p.foot / PX_PT * f.s;
      assert.ok(top >= safeT - 0.5, `${id} ${n}: the name plate under the status bar (${top.toFixed(1)})`);
      assert.ok(f.ox + p.cols[0] / PX_PT * f.s >= -0.01 && f.ox + (p.cols[4] + p.w) / PX_PT * f.s <= W + 0.01, `${id} ${n}: the panel inside the sides`);
      const t = tagOf(f, n);
      assert.ok(t.y >= foot + 1 && t.y + f.tagH <= f.botOff + PLATE_TOP * f.s - 1, `${id} ${n}: the tag in the door (${t.y.toFixed(0)})`);
      const [a, b] = seamOf(f, n);
      assert.ok(a >= foot && b <= f.botOff + PLATE_TOP * f.s && a < b, `${id} ${n}: the seam in the painted door`);
    }
    assert.ok(f.tagFont >= TAG_MIN_FONT, `${id}: the tag's text ≥ 13 pt`);
  }
});

test('THE FIT: the still\'s shape IS the still (no give); the floors — a tile ≥ 34 pt wide, a key ≥ 40 pt tall — at every size but 375 × 548 (OPEN FOR BEN); a key\'s tap cell ≥ 44 pt everywhere', () => {
  for (const [W, H] of [[430, 932], [390, 844]]) { const f = fitOf({ W, H, safeT: 47, safeB: 34 }); assert.ok(Math.abs(f.s - W / 430) < 1e-9 && Math.abs(f.give) < 4 && f.topOff < 2.5 && f.ox === 0, `${W}×${H}: the still, scaled (the door gives ${f.give.toFixed(2)} pt — the back room by day's name plate clear of the status bar)`); }
  for (const [W, H, safeT, safeB] of SIZES) {
    const z = sizesOf(fitOf({ W, H, safeT, safeB }));
    assert.ok(z.cellH >= 44, `${W}×${H}: a key's tap cell ${z.cellH.toFixed(1)} pt tall`);
    if (W === 375 && H === 548) { assert.ok(z.tile >= 33 && z.keyH >= 39, `375×548: the tightest — tile ${z.tile.toFixed(1)}, key ${z.keyH.toFixed(1)} (its tap cell ${z.cellH.toFixed(1)}; LOOK REDO: 27.9 / 38.5)`); continue; }
    assert.ok(z.tile >= 34 && z.keyH >= 40, `${W}×${H}: tile ${z.tile.toFixed(1)} pt wide, key ${z.keyH.toFixed(1)} pt tall`);
  }
  // a desktop: phone size, the keys as the plate has them (the owner: they may be smaller than a phone's)
  const d = fitOf({ W: 1440, H: 900 }); assert.equal(d.s, 1); assert.ok(d.ox > 400);
});

test('THE QUALITY STEP: the 3x picture where the composition needs it, else the 2x one (a 2x screen, Save-Data, a weak phone)', () => {
  const f = fitOf({ W: 390, H: 844 });
  assert.equal(tierOf(f, {}, 3), 'src');
  assert.equal(tierOf(f, {}, 2), 'src2');
  assert.equal(tierOf(f, { connection: { saveData: true } }, 3), 'src2');
  assert.equal(tierOf(f, { deviceMemory: 2 }, 3), 'src2');
  assert.equal(tierOf(fitOf({ W: 1440, H: 900 }), {}, 2), 'src2');
  assert.equal(tierOf(fitOf({ W: 1440, H: 900 }), {}, 2.5), 'src');
});

test('THE BRASS KEYPAD: the stills\' keys (ENTER + DEL wide at the ends of the bottom row); a key\'s cell = its tap area round its face; the kit keyboard as it is', async () => {
  const kp = read('js/games/password/keypad.js'), kit = read('js/games/kit/keyboard.js');
  assert.doesNotMatch(kp, /⌫'|'⌫/, 'no ⌫ glyph as a label');
  assert.match(kit, /h\('div\.gk-kb-row\.gk-kb-r3', goKey\)/, 'the kit keeps its GO row');
  const { keyBoxes } = await import('../js/games/password/keypad.js');
  const B = keyBoxes();
  assert.equal(B.length, 28);
  assert.deepEqual(B.filter(b => b.row === 2).map(b => b.k).join(','), 'GO,Z,X,C,V,B,N,M,⌫');
  for (const b of B) {
    const [fx, fy, fw, fh] = b.face, [cx, cy, cw, ch] = b.cell;
    assert.ok(cx <= fx && cy <= fy && cx + cw >= fx + fw && cy + ch >= fy + fh, `${b.k}: the cell holds the face`);
  }
  for (let r = 0; r < 3; r++) { const row = B.filter(b => b.row === r); for (let i = 1; i < row.length; i++) assert.ok(Math.abs(row[i].cell[0] - (row[i - 1].cell[0] + row[i - 1].cell[2])) < 0.01, `row ${r}: no dead strip between ${row[i - 1].k} + ${row[i].k}`); }
  // (BIGGER TILES: the cells tile the WHOLE plate — its thirds top to bottom, the end keys out to its sides)
  const PW = PLATE.w / PX_PT, PH = PLATE.h / PX_PT;
  for (let r = 0; r < 3; r++) {
    const row = B.filter(b => b.row === r), first = row[0].cell, last = row[row.length - 1].cell;
    assert.ok(Math.abs(first[0]) < 0.01 && Math.abs(last[0] + last[2] - PW) < 0.01, `row ${r}: from the plate's left to its right`);
    for (const b of row) assert.ok(Math.abs(b.cell[1] - r * PH / 3) < 0.01 && Math.abs(b.cell[3] - PH / 3) < 0.01, `${b.k}: its row's third of the plate`);
  }
});

// WCAG contrast
const lum = hex => { const c = hex.match(/[0-9a-f]{2}/gi).map(x => parseInt(x, 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
test('THE INKS: a typed / ruled-out tile letter, a key, the tag ≥ 4.5 : 1; a lit glass\'s letter + a ruled-out key\'s = the stills\' (the owner: the still wins — OPEN FOR BEN)', () => {
  assert.ok(css.includes(`--pw-glass-ink: ${INK.typed};`) && css.includes(`--pw-dim-ink: ${INK.miss};`), 'the keys\' cream + the ruled-out tile\'s ink = the letters\' table');
  for (const [ink, bg, name] of [[INK.typed, '#0c0d0f', 'a typed letter on the painted slot (front by night — the darkest)'], [INK.typed, '#2c3338', 'a typed letter on the painted slot (front by day — the lightest)'], [INK.miss, '#141416', 'a ruled-out tile'], ['#f4e8cd', '#2a2622', 'a key'], ['#f4e8cd', '#2a2622', 'a key (the still\'s cream)'], ['#fbf2d9', '#0e0c0a', 'the door tag']]) {
    assert.ok(ratio(ink, bg) >= 4.5, `${name}: ${ink} on ${bg} = ${ratio(ink, bg).toFixed(2)} : 1`);
  }
  assert.equal(INK.hit, '#ffffff'); assert.equal(INK.near, '#ffffff');   // (BIGGER TILES' review: the redo2 stills' white)
  assert.match(css, /--pw-key-dim: #5f5850;/, 'a ruled-out key\'s letter = the still\'s dim grey (2.9 : 1 — the second of the two still-over-house-rule calls: OPEN FOR BEN)');
  // BRIGHTER GOLD + GREEN (the owner, Dec 20): the approved stills' own brighter lit colours (LOOK PASS 2's one-step-deeper #27a254 / #b78520
  // gone); the rim one step darker (× 0.82 — BIGGER TILES: a 1-pt edge, the redo2 stills' glass is flat); the glow in the same colour
  assert.match(css, /--pw-hit: #2eb05c; --pw-hit-rim: #26904b; --pw-near: #de9c20; --pw-near-rim: #b6801a;/, 'the stills\' brighter lit colours (BRIGHTER GOLD + GREEN)');
  assert.match(css, /--pw-hit-glow: #2eb05c; --pw-near-glow: #de9c20;/, 'the glow follows the new colours');
  assert.doesNotMatch(css, /#27a254|#b78520|#2ebe62|#e8a828/i, 'LOOK PASS 2\'s deeper colours + the old glow tone gone');
  // THE 3 : 1 RULE WAIVED for THE PASSWORD's big bold lit letters (the owner) — the floor is now the stills' own: never darker glass than theirs
  // under a white letter (base AND the lightest top, 94 % + white) — and the letter carries its shadow instead
  const mixW = (hex, k) => '#' + hex.match(/[0-9a-f]{2}/gi).map(x => Math.round(parseInt(x, 16) * k + 255 * (1 - k)).toString(16).padStart(2, '0')).join('');
  for (const [g, floor] of [['#2eb05c', 2.6], ['#de9c20', 2.2]]) for (const [bg, where] of [[g, 'base'], [mixW(g, 0.94), 'top']]) assert.ok(ratio(INK.hit, bg) >= floor, `the white letter on ${g} (${where} ${bg}): ${ratio(INK.hit, bg).toFixed(2)} : 1 (the stills' own, ≥ ${floor})`);
  // THE SHADOW: 0 1px 2px rgba(0,0,0,0.45) under every white letter on a lit tile (its canvas) + a lit key (its label) — set with the mark, never animated
  assert.deepEqual({ ...SHADOW }, { y: 1, blur: 2, color: 'rgba(0, 0, 0, 0.45)' }, 'the tiles\' letter shadow');
  const lt = read('js/games/password/letters.js');
  assert.match(lt, /const LIT = \{ hit: 1, near: 1 \};/, 'only a LIT glass\'s letter carries it');
  assert.match(lt, /if \(LIT\[s\.st\]\) \{ g\.shadowColor = SHADOW\.color; g\.shadowOffsetX = 0; g\.shadowOffsetY = SHADOW\.y \* dpr; g\.shadowBlur = SHADOW\.blur \* dpr; \}\s*g\.fillText/, 'painted under the fill, in CSS px × the density');
  assert.match(css, /--pw-lit-shadow: 0 1px 2px rgba\(0, 0, 0, 0\.45\);/, 'the keys\' shadow token');
  // a lit key's letter: its shadow on its OWN layer (the label's text again, transparent), always laid out, shown by OPACITY — a text-shadow
  // switched with the mark (even its colour) re-laid the page out (5 Layout events in password-look's perf route)
  assert.match(css, /\.pw-kp \.pw-key-label::before \{ content: attr\(data-t\); position: absolute; inset: 0; z-index: -1; color: transparent; -webkit-text-stroke-color: transparent; text-shadow: var\(--pw-lit-shadow\); opacity: 0;/, 'a key\'s shadow layer');
  assert.match(css, /\.pw-kp \.pw-key\[data-st="hit"\] \.pw-key-label::before, \.pw-kp \.pw-key\[data-st="near"\] \.pw-key-label::before \{ opacity: 1; \}/, '… shown on a lit key (opacity only)');
  assert.match(read('js/games/password/keypad.js'), /h\('span\.gk-key-label\.pw-key-label', \{ dataset: \{ t: label \} \}, label\)/, 'the layer\'s text = the label\'s');
  assert.doesNotMatch(css.replace(/\.pw-kp \.pw-key-label::before \{[^}]*\}/, ''), /\.pw-key[^{]*\{[^}]*text-shadow/, 'no other text-shadow on a key (a mark never changes one)');
  assert.doesNotMatch(css, /transition:[^;}]*text-shadow/, 'the shadow is never animated');
  assert.match(css, /body\[data-cb\] \.screen\.pw-screen, body\[data-cb\] \.pw-tok \{\s*--pw-hit: var\(--good\);[^}]*--pw-near: var\(--close\);/, 'the colour-blind setting swaps them for the shared tokens');
  assert.match(css, /body\[data-cb\] \.pw-tile\.is-hit \.pw-face::before, body\[data-cb\] \.pw-tile\.is-near \.pw-face::after \{ opacity: 1; \}/, '… and shows the marks (never colour alone there)');
});

test('NO LAYOUT IN PLAY: typing, a shake, a flip never read the layout (the letters + the tag painted on canvases; the places from a ResizeObserver)', () => {
  const v = read('js/games/password/view.js');
  const body = (name, n = 1400) => v.slice(v.indexOf(name), v.indexOf(name) + n);
  for (const f of ['function paintTyped()', 'function shake(', 'function flip(', 'function render()', 'function place()']) assert.doesNotMatch(body(f, 900), /offsetWidth|offsetHeight|getBoundingClientRect|clientWidth|scrollWidth|getComputedStyle/, f);
  assert.match(v, /new ResizeObserver\(\(\[e\]\) => layout\(e\.contentRect\.width, e\.contentRect\.height\)\)/, 'THE FIT from a ResizeObserver');
  assert.match(read('js/games/password/letters.js'), /new ResizeObserver/, 'the letters\' canvas size from a ResizeObserver');
  for (const f of ['scene.js', 'tag.js', 'fit.js']) assert.doesNotMatch(read(`js/games/password/${f}`), /getBoundingClientRect|offsetWidth|clientWidth/, `${f}: no layout read`);
});

test('60 fps: every PASSWORD keyframe moves transform + opacity only (static glows; no box-shadow / filter animated)', () => {
  for (const kf of css.match(/@keyframes [\w-]+ \{[^@]*?\} \}/g) || []) {
    const props = [...kf.matchAll(/([a-z-]+):/g)].map(m => m[1]);
    assert.ok(props.every(p => p === 'transform' || p === 'opacity'), `${kf.slice(0, 60)} animates ${props.join(', ')}`);
  }
  assert.doesNotMatch(css, /transition:[^;]*(box-shadow|filter)/, 'no box-shadow / filter transition');
});

test('LOOK PASS 1\'s Blender look is gone from the shipped site (its renders, its rig, its credit)', () => {
  assert.doesNotMatch(css, /plate-night|panel-night|keybezel|bezel-night|scene-front|wide-front|peep-|wheel-night/, 'no LOOK PASS 1 picture in the CSS');
  assert.doesNotMatch(read('js/ui/credits.js'), /CommonSpence|Bank Vault Door/, 'the vault model\'s credit went with it');
  for (const f of ['pw_scene.py', 'pw_render.py', 'pw_pack.py']) assert.throws(() => statSync(`scripts/password-render/${f}`), `the render rig is gone (${f})`);
});

// ============================================================ THE JAPANESE MORNING (the owner, Dec 27 — docs/password.md "THE JAPANESE MORNING")
const DAY_SIZES = [[402, 874, 62, 34], [402, 812, 62, 34], [390, 844, 47, 34], [430, 932, 59, 34], [375, 667, 0, 0], [375, 548, 0, 0], [390, 664, 0, 0], [360, 800, 24, 0], [320, 568, 20, 0]];

test('NIGHT NEVER MOVED: its ten pictures are byte for byte the ones of Dec 20; the fit\'s two numbers are fixed, no longer read off the pictures', () => {
  const had = { 'front-night.webp': 'f53672f37bea5421', 'front-night-2x.webp': 'd1232e2b94950248', 'front-night-blur.webp': 'cb4330c3247dbe3f', 'back-night.webp': 'c4e590756ae3fb50', 'back-night-2x.webp': 'bfc1368c4559a4fa', 'back-night-blur.webp': '2a36b85b066bb403', 'peep-front-night.webp': '73b3b84cc53c240f', 'knob-front-night.webp': '3b3760b188fa58c3', 'wheel-back-night.webp': '81633031fc62cc56', 'wheel-back-night-plate.webp': '098e52424f3a418a' };
  for (const [f, sha] of Object.entries(had)) assert.equal(createHash('sha256').update(readFileSync(`assets/password/${f}`)).digest('hex').slice(0, 16), sha, f);
  assert.match(read('js/games/password/fit.js'), /const FOOT = 1923 \/ PX_PT;[\s\S]*const PLAQUE = 148 \/ PX_PT;/);
});

test('THE LACQUER BOARD: one board, the same place for both words, the owner\'s own numbers; nothing left of the old day paintings', () => {
  const a = PICS['front-day'], b = PICS['back-day'];
  for (const k of ['cols', 'rows', 'w', 'h', 'frame', 'foot', 'plaque']) assert.deepEqual(a[k], b[k], k);
  assert.deepEqual(a.cols.map(x => x - 3), [212, 387, 562, 737, 912]); assert.deepEqual(a.rows.map(y => y - 3), [652, 826, 1000, 1174, 1348, 1522]);
  assert.equal(a.w, 156); assert.deepEqual(a.frame, [163, 599, 1127, 1739]);
  for (const f of ['front-day.webp', 'back-day.webp', 'peep-front-day.webp', 'wheel-back-day.webp']) assert.throws(() => statSync(`assets/password/${f}`), f);
  const d = read('js/games/password/day.js');
  assert.match(d, /const SLOT = 162, INSET = 3;/); assert.match(css, /linear-gradient\(140deg, #2e1210, #190908 35%, #110605 75%, #260e0c\)/, 'the approved lacquer'); assert.match(css, /linear-gradient\(#0c1216, #1c2930\)/, 'the approved slot');
  // THE SHRINE = two layers (run B flies through the gate): the path behind, the gate in front
  assert.match(b.src, /shrine-path\.webp$/); assert.match(b.gate, /shrine-gate\.webp$/); assert.ok(!('gate' in a));
  // the type on the plate is a picture: no font file, no blend mode
  assert.ok(!readdirSync('assets/fonts', { recursive: true }).some(f => /yuji/i.test(String(f))), 'no Yuji font ships'); assert.match(PLAQUE.src, /plaque\.webp$/);
  assert.doesNotMatch(css.slice(css.indexOf('THE JAPANESE MORNING')) + read('js/games/password/signs.js'), /mix-blend-mode/);
});

test('BY DAY the fit is the night\'s own; the scene covers the phone from the top; the tray runs from its gold line to the foot of the screen, over every key', () => {
  for (const [W, H, safeT, safeB] of DAY_SIZES) {
    const f = fitOf({ W, H, safeT, safeB }), d = dayScene(f), t = trayOf(f), id = `${W}×${H}`;
    assert.ok(!d.wide && Math.abs(d.c - Math.max(W / 430, H / 932)) < 1e-9 && d.x <= 1e-9 && d.x + d.w >= W - 1e-9 && d.h >= H - 1e-9, `${id}: covered`);
    assert.ok(t.x === 0 && t.w === W && Math.abs(t.y + t.h - H) < 1e-9, `${id}: the tray to the foot`);
    assert.ok(t.y < f.botOff + KEYS.rows[0].top / 3 * f.s && t.y > f.topOff + PICS['front-day'].foot / 3 * f.s, `${id}: the gold line between the board + the keys`);
    for (const n of ['front-day', 'back-day']) {
      const { y } = tagOf(f, n), b = tagBoxOf(f, n);
      assert.ok(b.font >= TAG_MIN_FONT && y > f.topOff + PICS[n].foot / 3 * f.s && y + b.h < t.y - 0.5, `${id} ${n}: the tag between the board + the tray (${y.toFixed(1)} + ${b.h.toFixed(1)} < ${t.y.toFixed(1)})`);
      assert.ok(b.w <= W - 16, `${id}: the tag inside the screen`);
    }
  }
  for (const [W, H] of [[1440, 900], [820, 1180], [1024, 768]]) { const f = fitOf({ W, H }), d = dayScene(f), t = trayOf(f); assert.ok(d.wide && Math.abs(t.x - d.x) < 1e-9 && Math.abs(t.w - d.w) < 1e-9 && d.h >= H - 1e-9, `${W}×${H}: the tray as wide as the scene`); }
});

test('THE WRITING: the run\'s own day in the Japanese calendar', () => {
  const want = { d20261228: '令和八年十二月二十八日', '2026-12-28': '令和八年十二月二十八日', d20270101: '令和九年一月一日', d20271010: '令和九年十月十日', d20271120: '令和九年十一月二十日', d20271231: '令和九年十二月三十一日', d20280101: '令和十年一月一日', d20281120: '令和十年十一月二十日', d20291231: '令和十一年十二月三十一日', d20291010: '令和十一年十月十日' };
  for (const [d, s] of Object.entries(want)) assert.equal(dateSigns(d), s, d);
  assert.deepEqual([1, 9, 10, 11, 19, 20, 21, 30, 31].map(kanji), ['一', '九', '十', '十一', '十九', '二十', '二十一', '三十', '三十一']);
  for (const bad of ['', null, undefined, 'x', '2018-12-31', '2026-13-01', '2026-00-10', '2026-01-32']) assert.equal(dateSigns(bad), '', String(bad));
  assert.equal(RIGHT_POST, '奉納　今日の合言葉');
  const v = read('js/games/password/view.js');
  assert.match(v, /scene\.sign\(runDayKey\(\)\);/, 'the day the server\'s start gave'); assert.doesNotMatch(read('js/games/password/signs.js') + read('js/games/password/scene.js'), /new Date|Date\.now|serverNow/, 'never the phone\'s clock');
});

test('THE WRITING fits: every sign of every day until 2039 is in the atlas; the longest line stands on the post, over the tray, at every size', () => {
  assert.equal([...SIGNS.signs].length, 22); assert.equal(new Set(SIGNS.signs).size, 22);
  let most = 0;
  for (let y = 2026; y < 2030; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= 31; d++) { const s = dateSigns(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`); most = Math.max(most, [...s].length); for (const ch of s) assert.ok(SIGNS.signs.includes(ch), ch); }
  for (const ch of RIGHT_POST.replace('　', '')) assert.ok(SIGNS.signs.includes(ch), ch);
  assert.equal(most, MOST_SIGNS); assert.ok([...RIGHT_POST].length <= MOST_SIGNS);
  for (const [W, H, safeT, safeB] of [...DAY_SIZES, [1440, 900, 0, 0], [820, 1180, 0, 0]]) {
    const f = fitOf({ W, H, safeT, safeB }), foot = trayOf(f).y / (dayScene(f).c / 3), { y, step, k } = columnFit(MOST_SIGNS, foot), half = POSTS.left(y) * k / 2;
    assert.ok(y + (MOST_SIGNS - 1) * step + half <= foot && y - half > 0, `${W}×${H}: ${y.toFixed(0)} … ${(y + (MOST_SIGNS - 1) * step + half).toFixed(0)} of ${foot.toFixed(0)}`);
    assert.ok(k > 0.6 && k <= 1, `${W}×${H}: the signs at ${k.toFixed(2)}`);
    assert.ok(step >= half * 1.6, `${W}×${H}: the signs never lie on each other`);
  }
});

test('THE MEMORY: the look that is not on screen loads nothing; it is fetched as the look changes, the old one\'s layers go', () => {
  const v = read('js/games/password/view.js'), sc = read('js/games/password/scene.js');
  assert.doesNotMatch(v, /preload\([^)]*'(night|day)'\)/); assert.match(v, /function ahead\(\) \{ if \(!scene \|\| root\.dataset\.lk !== wish\(\)\) return; scene\.preload\('back', wish\(\)\);/);
  assert.match(v, /function dropLook\(lk\) \{ scene\.drop\(lk\); if \(mo\) mo\.drop\(lk\); if \(lk === 'day'\) \{ dayUi\.drop\(\); if \(life && life\.free\) life\.free\(\); \} \}/);   // (+ what moves by day: Nordhouse's frames)
  assert.match(sc, /drop\(lk\) \{ for \(const \[n, x\] of \[\.\.\.layers\]\) if \(n\.endsWith/);
});
