// THE PASSWORD — LOOK PASS 1: THE NEW LOOK, the parts a unit test can hold (docs/password.md "THE NEW LOOK"; the browser half:
// tests/integration/password-look.mjs — FIT · LOOK · PERF). The pictures' manifest + THE BUDGET, the CSS's nine-slice numbers against the
// rendered parts, THE BRASS KEYPAD's layout (and the kit keyboard left as it is for every other game), the inks' contrast on their glass
// (the colour-blind set too), no layout read in play, the motion on transform + opacity only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { FILES, PARTS, SCENE, WIDE, BACK_W, BACK_H, WIDE_W } from '../js/games/password/art.js';
import { INK } from '../js/games/password/letters.js';

const read = f => readFileSync(f, 'utf8');
const css = read('css/password.css');
// THE BUDGET (LOOK PASS 1 — named in the pass's summary): every picture on disk, + what ONE run fetches in ONE look (both stages' pictures +
// that look's brass; the other look + the wide pictures only when they are wanted)
const BUDGET = { totalKb: 1800, runKb: 600, sceneKb: 200, wideKb: 400, partKb: 80 };   // (LOOK PASS 1: ~1,590 KB in all · a night run ~413 · a day run ~508)

test('THE PICTURES: every file art.js names is on disk at its bytes, nothing else in assets/password; the sizes the CSS assumes', () => {
  const disk = readdirSync('assets/password').filter(f => f.endsWith('.webp')).sort();
  assert.deepEqual(disk, Object.keys(FILES).sort(), 'assets/password holds exactly the manifest\'s pictures');
  for (const [f, bytes] of Object.entries(FILES)) assert.equal(statSync(`assets/password/${f}`).size, bytes, f);
  assert.equal(BACK_W, 430); assert.equal(BACK_H, 960); assert.equal(WIDE_W, 1600);
  for (const st of ['front', 'back']) for (const lk of ['night', 'day']) {
    assert.match(SCENE[st][lk], new RegExp(`assets/password/scene-${st}-${lk}\\.webp$`)); assert.match(WIDE[st][lk], new RegExp(`assets/password/wide-${st}-${lk}\\.webp$`));
  }
});

test('THE BUDGET: the pictures in all, one run in one look, each picture', () => {
  const kb = f => FILES[f] / 1024, all = Object.keys(FILES);
  const total = all.reduce((s, f) => s + kb(f), 0);
  for (const lk of ['night', 'day']) {
    const run = [`scene-front-${lk}.webp`, `scene-back-${lk}.webp`, ...Object.keys(PARTS).map(n => `${n}-${lk}.webp`)].reduce((s, f) => s + kb(f), 0);
    assert.ok(run <= BUDGET.runKb, `one ${lk} run: ${run.toFixed(0)} KB > ${BUDGET.runKb}`);
  }
  assert.ok(total <= BUDGET.totalKb, `all: ${total.toFixed(0)} KB > ${BUDGET.totalKb}`);
  for (const f of all) {
    const cap = f.startsWith('scene-') ? BUDGET.sceneKb : f.startsWith('wide-') ? BUDGET.wideKb : BUDGET.partKb;
    assert.ok(kb(f) <= cap, `${f}: ${kb(f).toFixed(0)} KB > ${cap}`);
  }
});

test('THE NINE-SLICES: the CSS cuts each rendered part where pw_pack says (its corner + its shadow margin, 3 px a pt), in both looks', () => {
  const nine = { panel: '.pw-panel::before', keypad: '.pw-kp::before', bezel: '.pw-tile::before', keybezel: '.pw-kp .pw-key::before' };
  for (const [name, where] of Object.entries(nine)) {
    const p = PARTS[name], w = p.slice + p.margin, out = p.margin + (name === 'bezel' ? p.rim : 0);
    const re = new RegExp(`url\\('\\.\\./assets/password/${name}-night\\.webp'\\) ${w * 3}( fill)? / ${w}px / ${out}px stretch`);
    assert.match(css, re, `${name} (${where}): slice ${w * 3} px, width ${w} pt, outset ${out} pt`);
    assert.ok(css.includes(`url('../assets/password/${name}-day.webp')`), `${name}: the day's brass`);
  }
  for (const u of css.match(/url\('\.\.\/assets\/password\/[^']+'\)/g)) assert.ok(FILES[u.slice(24, -2)], `${u} is a packed picture`);
});

test('THE BRASS KEYPAD: QWERTY, ENTER + DEL the wide keys at the two ends of the bottom row; the kit keyboard stays as it is for every other game', () => {
  const kp = read('js/games/password/keypad.js'), kit = read('js/games/kit/keyboard.js');
  assert.match(kp, /i === 2 \? key\(KB_GO, go, '\.gk-go\.is-wide'\) : null,\s*\[\.\.\.r\]\.map\(ch => key\(ch\)\),\s*i === 2 \? key\(KB_BACK, 'DEL', '\.is-back\.is-wide'\) : null/);
  assert.doesNotMatch(kp, /⌫'|'⌫/, 'no ⌫ glyph as a label');
  assert.match(kit, /h\('div\.gk-kb-row\.gk-kb-r3', goKey\)/, 'the kit keeps its GO row');
  assert.match(read('js/games/password/view.js'), /kb = createKeypad\(\{ go: 'ENTER'/);
  assert.match(css, /\.pw-kp \.pw-key \{ flex: 0 0 10%; min-height: 54px; height: 54px;/, 'a key\'s tap area = its whole cell: 10 % of the row × 54 pt (today\'s height; wider than today\'s 35.8 pt at 390)');
  assert.match(css, /\.pw-screen > \.pw-play \{ width: min\(100%, 520px\); \}/, 'on a wide screen the keys\' column is the kit keyboard\'s 520 pt');
});

// WCAG contrast
const lum = hex => { const c = hex.match(/[0-9a-f]{2}/gi).map(x => parseInt(x, 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const mixHex = (a, b, k) => '#' + [0, 1, 2].map(i => Math.round(parseInt(a.slice(1 + 2 * i, 3 + 2 * i), 16) * k + parseInt(b.slice(1 + 2 * i, 3 + 2 * i), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
test('THE INKS: every letter ≥ 4.5 : 1 on its glass — dark glass, a typed (warm) glass, a ruled-out glass, a lit one (green / gold + the colour-blind blue / orange)', () => {
  assert.ok(css.includes(`--pw-glass-ink: ${INK['']};`) && css.includes(`--pw-dim-ink: ${INK.miss};`), 'the keys\' inks = the tiles\' (one table)');
  const glassDark = '#181a1f', glassTyped = '#241c15', glassMiss = '#08090a';
  const cases = [[INK[''], glassDark, 'a letter on dark glass'], [INK.typed, glassTyped, 'a typed letter'], [INK.miss, glassMiss, 'a ruled-out letter (dim, still readable)'], [INK.miss, '#15161a', 'a ruled-out KEY on its glass']];
  for (const [good, close, name] of [['#3dff8b', '#ffd23d', 'the colours'], ['#3ea6ff', '#ff8f2e', 'the colour-blind colours']]) {
    for (const [ink, base, mark] of [[INK.hit, good, 'RIGHT'], [INK.near, close, 'CLOSE']]) {
      // (the letter sits inside the lit middle: from its brightest point out to the pure colour's stop at 42 % — the dark rim is past the letter)
      cases.push([ink, mixHex(base, '#ffffff', 0.55), `${mark} (${name}) at the glass's bright middle`]);
      cases.push([ink, base, `${mark} (${name}) at the letter's outer reach (the pure colour)`]);
    }
  }
  for (const [ink, bg, name] of cases) assert.ok(ratio(ink, bg) >= 4.5, `${name}: ${ink} on ${bg} = ${ratio(ink, bg).toFixed(2)} : 1`);
});

test('NO LAYOUT IN PLAY: typing, a shake, a flip never read the layout (the letters painted on canvases; an animation restarted by its second name)', () => {
  const v = read('js/games/password/view.js');
  const body = (name, n = 1400) => v.slice(v.indexOf(name), v.indexOf(name) + n);
  for (const f of ['function paintTyped()', 'function shake(', 'function flip(', 'function render()']) assert.doesNotMatch(body(f, 900), /offsetWidth|offsetHeight|getBoundingClientRect|clientWidth|scrollWidth/, f);
  assert.match(read('js/games/password/letters.js'), /new ResizeObserver/, 'the canvas size from a ResizeObserver');
  assert.doesNotMatch(read('js/games/password/scene.js'), /getBoundingClientRect|offsetWidth|clientWidth/, 'the scene\'s fit from a ResizeObserver');
});

test('60 fps: every PASSWORD keyframe moves transform + opacity only (static glows; no box-shadow / filter animated)', () => {
  for (const kf of css.match(/@keyframes [\w-]+ \{[^@]*?\} \}/g) || []) {
    const props = [...kf.matchAll(/([a-z-]+):/g)].map(m => m[1]);
    assert.ok(props.every(p => p === 'transform' || p === 'opacity'), `${kf.slice(0, 60)} animates ${props.join(', ')}`);
  }
  assert.doesNotMatch(css, /transition:[^;]*(box-shadow|filter)/, 'no box-shadow / filter transition');
});
