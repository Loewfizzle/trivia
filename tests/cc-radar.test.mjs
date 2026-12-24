// COAST CLEAR — THE RADAR (the owner, Dec 20 — docs/coastclear.md "THE RADAR"): THE SQUARE RULE (no square smaller, no gap narrower than the code
// before the pass, at every size the owner named — the BEFORE table measured on that code: tests/fixtures/cc-squares-before.json, made by
// tests/integration/cc-squares.mjs; the same script checks the live DOM), THE FIT's shape, THE ART (the upscale that ships + the budget), THE
// SOUND SET (held against its files), BUOY → BEACON on screen, the radar's motion = transform + opacity only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { fitOf, sizesOf, wellOf, topRect, PART, FACE, GAP, LOOKS, COMP_W } from '../js/games/coastclear/fit.js';
import { PICS, FILES, UPSCALE } from '../js/games/coastclear/art.js';
import { SET, SET_BYTES } from '../js/games/coastclear/sfx-set.js';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const BEFORE = JSON.parse(read('tests/fixtures/cc-squares-before.json')).rows;

test('THE SQUARE RULE: at every named size the square + its gap are at least the code before THE RADAR\'s (the BEFORE table)', () => {
  assert.equal(Object.keys(BEFORE).length, 9, 'the nine sizes the owner named');
  for (const [k, o] of Object.entries(BEFORE)) {
    const [W, H] = k.split('x').map(Number), z = sizesOf(fitOf({ W, H }));
    assert.ok(z.square >= Math.min(o.cellW, o.cellH) - 0.005, `${k}: the square ${z.square.toFixed(2)} ≥ today's ${o.cellW}`);
    assert.ok(z.gap >= Math.min(o.gapX, o.gapY) - 0.005, `${k}: the gap ${z.gap} ≥ today's ${o.gapX}`);
  }
  assert.equal(GAP, 2, 'the gap is today\'s 2 pt');
});

test('THE FIT: 430 × 932 IS the still (nothing gives); a Safari height gives the face\'s spare + the wells before a square; one fit for both looks', () => {
  const f = fitOf({ W: 430, H: 932 });
  assert.equal(f.s, 1); assert.equal(f.top, 0); assert.deepEqual(f.give, { face: 0, wells: 0, squares: 0 });
  // the board inside the screen face, centred
  const b = f.board, fc = f.face;
  assert.ok(b.x >= fc.x && b.x + b.w <= fc.x + fc.w + 0.01 && b.y >= fc.y && b.y + b.h <= fc.y + fc.h + 0.01);
  assert.ok(Math.abs((b.x - fc.x) - (fc.x + fc.w - b.x - b.w)) < 0.01, 'centred across');
  // a Safari height: the name plate's glass at the top, the wells gave, the squares kept
  for (const [W, H] of [[430, 746], [390, 664], [375, 667]]) {
    const g = fitOf({ W, H });
    assert.ok(g.give.wells > 0, `${W}x${H}: the wells give`);
    for (const k of LOOKS) {
      const name = topRect(g, PICS[k].name);
      assert.ok(name.y >= -0.01, `${W}x${H} ${k}: the name plate's glass whole on screen`);
      const L = wellOf(g, k, 'left'), R = wellOf(g, k, 'right');
      assert.ok(L.y + L.h <= H + 0.01 && R.y + R.h <= H + 0.01, `${W}x${H} ${k}: the wells' glass on screen`);
      assert.ok(L.y > g.face.y + g.face.h - 0.01, `${W}x${H} ${k}: the glass under the screen face`);
    }
  }
  // the windows + the lamps sit over the face, never on it
  for (const k of LOOKS) for (const box of [PICS[k].led, PICS[k].ctr, ...PICS[k].lamps.map(l => l.body)]) {
    const r = topRect(f, box); assert.ok(r.y + r.h <= f.face.y + 0.01, `${k}: a window / lamp above the face`);
  }
  // the board never moves at a look switch: the fit has no look in it (one fit), the board's rectangle is the same object for both
  assert.equal(PICS.night.face.join(), PICS.day.face.join(), 'the screen face: the same on both paintings');
});

test('THE FIT: the home-screen app\'s insets keep the name plate under the status bar + the glass over the home bar; a desktop at most S_CAP, centred', () => {
  for (const [W, H, t, bm] of [[430, 932, 59, 34], [390, 844, 47, 34], [402, 874, 62, 34], [375, 667, 20, 0]]) {
    const g = fitOf({ W, H, safeT: t, safeB: bm });
    for (const k of LOOKS) {
      assert.ok(topRect(g, PICS[k].name).y >= t - 0.01, `${W}x${H} ${k}: the name plate under the status bar`);
      const L = wellOf(g, k, 'left'); assert.ok(L.y + L.h <= H - bm + 0.01, `${W}x${H} ${k}: the glass over the home bar`);
    }
  }
  const d = fitOf({ W: 1440, H: 900 });
  assert.ok(d.s <= 1.1 + 1e-9 && d.s > 1, 'a desktop: larger than phone size, at most S_CAP');
  assert.ok(Math.abs(d.ox - (1440 - COMP_W * d.s) / 2) < 1e-9, 'centred');
});

test('THE WELLS: the traced outline (a path, not a rectangle — the night panel leans), its glass at least 37 pt tall where the wells gave', () => {
  for (const k of LOOKS) for (const side of ['left', 'right']) {
    const w = PICS[k].wells[side];
    assert.match(w.path, /^M[-\d. ]+ Q[-\d. ]+ [-\d. ]+ (L[-\d. ]+ Q[-\d. ]+ [-\d. ]+ ){3}Z$/, `${k} ${side}: four sides + four fillets`);
  }
  for (const [k, o] of Object.entries(BEFORE)) {
    const [W, H] = k.split('x').map(Number), z = sizesOf(fitOf({ W, H }));
    for (const lk of LOOKS) assert.ok(z.glass[lk] >= 37, `${k} ${lk}: the glass ${z.glass[lk].toFixed(1)} pt tall`);
  }
  assert.ok(PART.night.give > PART.day.give, 'the night wells (taller) give more');
});

test('THE ART: the upscale that ships is Real-ESRGAN (never a plain stretch) + THE BUDGET', () => {
  assert.match(UPSCALE, /^Real-ESRGAN /, 'the shipped paintings come from the Real-ESRGAN upscale (scripts/coastclear-pack/pack.py)');
  let total = 0;
  for (const [f, n] of Object.entries(FILES)) { const p = new URL(`assets/coastclear/${f}`, root); assert.ok(existsSync(p), f); assert.equal(statSync(p).size, n, f); total += n; }
  assert.ok(total <= 1100 * 1024, `the whole set ${Math.round(total / 1024)} KB ≤ 1,100 KB`);
  for (const k of LOOKS) {
    const run = FILES[`${k}.webp`] + FILES[`${k}-lamps.webp`] + FILES[`${k}-blur.webp`];
    assert.ok(run <= 520 * 1024, `a ${k} run (high tier) ${Math.round(run / 1024)} KB ≤ 520 KB`);
  }
});

test('THE SOUND SET: every take the game plays is in sfx-set.js and on disk at its bytes; the win by the look', async () => {
  const { CC_SOUNDS, CC_FILES } = await import('../js/games/coastclear/sfx.js');
  let total = 0;
  for (const f of CC_FILES) {
    assert.ok(SET[f], f);
    const p = new URL(`audio/sfx/coastclear/${f}.mp3`, root);
    assert.equal(statSync(p).size, SET[f].bytes, f); total += SET[f].bytes;
  }
  assert.equal(total, SET_BYTES);
  for (const v of Object.values(CC_SOUNDS)) assert.equal(v[1], 1, 'every runtime gain 1 (the mix is baked)');
  assert.ok(SET.caught.phone <= SET['win-night'].phone && SET.caught.phone <= SET['win-day'].phone, 'losing is never louder than winning');
  assert.ok(!existsSync(new URL('audio/sfx/coastclear/credits.txt', root)), 'the CC2 set gone');
});

test('BUOY → BEACON on screen (the ids + saved data stay `buoy`); the radar\'s motion = transform + opacity only', () => {
  const view = read('js/games/coastclear/view.js'), cfg = read('js/config.js');
  assert.ok(!/['"`]BUOY['"`]/.test(view) && /'BEACON'/.test(view), 'the switch says BEACON');
  assert.ok(!/'a buoy'/.test(view), 'a screen reader hears "a beacon"');
  assert.ok(!/Buoy the ones/.test(cfg) && /with a beacon/.test(cfg), 'the daily\'s blurb');
  assert.match(view, /cc:buoys:/, 'the saved beacons keep their key (a refresh mid-run keeps them)');
  const css = read('css/coastclear.css');
  for (const k of ['cc-static', 'cc-sweep', 'cc-wash', 'cc-wash-t', 'cc-beacon']) {
    const m = new RegExp(`@keyframes ${k} \\{([^@]*?)\\}\\s*\\}`).exec(css);
    assert.ok(m, k);
    const props = [...m[1].matchAll(/([a-z-]+)\s*:/g)].map(x => x[1]);
    assert.ok(props.length && props.every(p => p === 'transform' || p === 'opacity'), `${k}: ${props}`);
  }
});

test('RADAR POLISH — THE LED DIGITS: true 7-segment shapes (drawn, never a font), every position always there (the ghost), the row centred', async () => {
  const { SEGS, segPolys, segRow, ledTime, ledCount, SEG, SEG_SLANT, LED_INK, LED_GHOST } = await import('../js/games/coastclear/glyphs.js');
  // the classic segment map: 8 lights all seven, 1 only b + c, every digit 0–9 named
  assert.deepEqual(Object.keys(SEGS), ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
  assert.equal(SEGS[8], 'abcdefg'); assert.equal(SEGS[1], 'bc'); assert.ok(!SEGS[0].includes('g'), '0 has no middle bar');
  // bevelled segments: every one a hexagon inside the digit's box, the slant ~6°
  const P = segPolys(100);
  for (const [k, pts] of Object.entries(P)) {
    assert.equal(pts.length, 6, `${k}: a bevelled (pointed-end) segment`);
    for (const [x, y] of pts) assert.ok(x >= -0.01 && x <= SEG.w * 100 + 0.01 && y >= -0.01 && y <= 100.01, `${k} inside the box`);
  }
  assert.ok(Math.abs(Math.atan(SEG_SLANT) * 180 / Math.PI - 6) < 0.01, 'slanted 6°');
  // fixed positions: the time always four digits + the colon (the leading one a ghost under 10 min), the count always two
  assert.equal(ledTime('1:35'), ' 1:35'); assert.equal(ledTime('12:05'), '12:05'); assert.equal(ledTime('0:00'), ' 0:00'); assert.equal(ledTime('123:45'), '99:59');
  assert.equal(ledCount(13), '13'); assert.equal(ledCount(7), ' 7'); assert.equal(ledCount(0), ' 0');
  // the row: the colon narrower than a digit, the whole row's width the same for every time (the ghost keeps the frame — nothing shifts)
  const a = segRow(40, ' 1:35'), b = segRow(40, '12:05');
  assert.equal(a.total, b.total);
  assert.ok(a.x0s[3] - a.x0s[1] < 2 * (a.x0s[1] - a.x0s[0]), 'the colon narrower than a digit');
  // the view: the LED windows draw segments (no font), the time red + the count amber, the ghost 8–12 % by night, a touch lower by day
  const view = read('js/games/coastclear/view.js');
  assert.match(view, /segSheet\(/); assert.ok(!/SANS\s*=/.test(view), 'no LED font left');
  assert.ok(LED_GHOST.night >= 0.08 && LED_GHOST.night <= 0.12 && LED_GHOST.day <= LED_GHOST.night, 'the ghost');
  assert.equal(LED_INK.time, '#ff3b2f'); assert.equal(LED_INK.count, '#ffab2e');
  // each window's digits centred on its painted glass (inside the traced window's span, the night time's glass past the trace's right edge)
  const { LED_CX } = await import('../js/games/coastclear/glyphs.js');
  for (const k of ['night', 'day']) for (const w of ['led', 'ctr']) { const b = PICS[k][w]; assert.ok(LED_CX[k][w] > b[0] && LED_CX[k][w] < b[2] + 40, `${k} ${w}`); }
  assert.match(view, /LED_CX\[k\]\[w\]/);
});

test('RADAR POLISH — THE GLASS TICK: the dig is synthesized (Ben\'s recipe), four pitches in turn, a quick chain climbs 3 % a dig to +15 %, the cc-dig files gone', async () => {
  const { CC_SOUNDS, CC_FILES, TICK, tickStep } = await import('../js/games/coastclear/sfx.js');
  assert.equal(typeof CC_SOUNDS.dig[0].synth, 'function', 'the dig is built in code');
  assert.ok(!CC_FILES.some(f => /^dig/.test(f)), 'no dig file is fetched');
  for (const k of [1, 2, 3, 4]) assert.ok(!existsSync(new URL(`audio/sfx/coastclear/dig-${k}.mp3`, root)), `dig-${k}.mp3 gone`);
  assert.ok(!Object.keys(SET).some(k => /^dig/.test(k)), 'sfx-set.js has no dig take');
  // the recipe, exactly
  assert.deepEqual([...TICK.f], [2400, 2650, 2900, 3150]);
  assert.deepEqual([TICK.glide, TICK.glideS, TICK.attack, TICK.tone, TICK.toneDecay], [0.9, 0.02, 0.001, 0.32, 0.028]);
  assert.deepEqual([TICK.noise, TICK.noiseS, TICK.noiseDecay, TICK.bp, TICK.q], [0.22, 0.012, 0.012, 5200, 2.5]);
  // the mix: just under the other radar sounds (a tick, not a beep)
  for (const k of ['open', 'beacon-place', 'beacon-remove', 'toggle', 'spotted']) assert.ok(TICK.phone <= SET[k].phone, `under ${k}`);
  // the takes in turn + THE CHAIN: < 600 ms apart climbs 3 % a dig, capped at +15 %; a pause resets it
  let st = null, t = 1000; const fs = [];
  for (let i = 0; i < 9; i++) { const r = tickStep(st, t); st = r.st; fs.push(r.f); t += 150; }
  assert.equal(fs[0], 2400); assert.ok(Math.abs(fs[1] - 2650 * 1.03) < 1e-6); assert.ok(Math.abs(fs[4] - 2400 * 1.03 ** 4) < 1e-6);
  assert.ok(Math.abs(fs[8] - 2400 * 1.15) < 1e-6, 'capped at +15 %');
  const after = tickStep(st, t + 600);
  assert.equal(after.f, TICK.f[after.st.n], 'a pause (≥ 600 ms) resets the climb');
});

test('RADAR POLISH — THE END STACK: the harbor fills the whole face (Dec 24: SHARE + BACK sit in the wells) — never smaller than while the buttons rose over it, ≥ 1.5 × the old end board at 390 × 844, never past the in-game square, the stack inside its room at every size', async () => {
  const { endFitOf, END, ROWS, COLS } = await import('../js/games/coastclear/fit.js');
  // TODAY (the code before the pass): css/coastclear.css's clamp — clamp(10, min((face h − end pb − 232) / 12, (face w − 64) / 9), 26)
  const footTop = fit => { const f = fit.face; return Math.min(f.y + f.h + 8 * fit.s, Math.min(fit.H - fit.mB, Math.max(...LOOKS.flatMap(k => ['left', 'right'].map(sd => { const q = wellOf(fit, k, sd); return q.y + q.h; }))) + 4 * fit.s) - 122); };
  const todayOf = fit => { const f = fit.face; return Math.max(10, Math.min(26, (f.h - Math.max(0, f.y + f.h - footTop(fit) + 6) - 232) / 12, (f.w - 64) / 9)); };
  // … + RADAR POLISH's own (until Dec 24): the stack above the buttons' box (8 pt clear of it)
  const polishOf = (fit, e) => { const f = fit.face, bot = Math.min(f.y + f.h, footTop(fit) - 8 * fit.s) - 6 * fit.s; return Math.min(fit.board.c, Math.floor(((bot - (f.y + 6 * fit.s) - e.text - 11 * fit.board.g) / 12) * 100) / 100); };
  for (const [W, H] of [[375, 548], [375, 667], [390, 664], [390, 844], [393, 852], [402, 874], [430, 746], [430, 932], [1440, 900], [820, 1180]]) {
    const fit = fitOf({ W, H });
    for (const rec of [false, true]) {
      const e = endFitOf(fit, { rec });
      assert.ok(e.cell <= fit.board.c + 1e-9, `${W} × ${H}: never past the in-game square`);
      assert.equal(e.gap, fit.board.g, 'the in-game gap');
      assert.ok(e.h <= e.bot - e.top + 0.01, `${W} × ${H}${rec ? ' (not recorded)' : ''}: the stack ${e.h.toFixed(1)} fits its room ${(e.bot - e.top).toFixed(1)}`);
      assert.ok(e.bot <= Math.min(...LOOKS.flatMap(k => ['left', 'right'].map(sd => wellOf(fit, k, sd).y))), 'above the two glass buttons');
      assert.ok(e.cell >= polishOf(fit, e) - 1e-9, `${W} × ${H}: never smaller than before (${e.cell} vs ${polishOf(fit, e)})`);
      assert.ok(e.w <= fit.face.w, 'inside the face');
      if (!rec) assert.ok(e.cell >= todayOf(fit) * 1.3 - 0.01, `${W} × ${H}: bigger than today's (${e.cell} vs ${todayOf(fit).toFixed(2)})`);
    }
  }
  const f390 = fitOf({ W: 390, H: 844 });
  assert.ok(endFitOf(f390).cell >= todayOf(f390) * 1.5, `390 × 844: ≥ 1.5 × (${endFitOf(f390).cell} vs ${todayOf(f390).toFixed(2)})`);
  assert.equal(ROWS * COLS, 108);
  // the CSS reads the same numbers (× --u)
  const css = read('css/coastclear.css');
  assert.match(css, new RegExp(`\\.cc-screen \\.cc-end-t \\{ margin: 0; font: 900 calc\\(${END.title}px`));
  assert.match(css, new RegExp(`\\.cc-screen \\.cc-end-head \\{[^}]*height: calc\\(${END.title * END.lh + END.slack}px`));
  assert.match(css, new RegExp(`\\.cc-screen \\.cc-end-next \\{[^}]*margin: calc\\(${END.nextGap}px[^}]*height: calc\\(${END.next}px`));
  assert.match(css, /\.screen\.cc-screen > \.cc-end \{[^}]*--cc-mini: var\(--cc-end-cell/);
});

test('RADAR POLISH — THE LAMPS BREATHE: the lit lamps\' group breathes 100 % → 25 % (15 % by day) → 100 % (a sine, 2.5 s) on ONE clock, opacity only; reduced motion = steady', async () => {
  const scene = read('js/games/coastclear/scene.js');
  assert.match(scene, /export const BREATH = Object\.freeze\(\{ ms: 2500, low: Object\.freeze\(\{ night: 0\.25, day: 0\.15 \}\) \}\)/);
  assert.match(scene, /rec\.grp\.animate\(\[\{ opacity: 1, easing: SINE \}, \{ opacity: BREATH\.low\[rec\.name\] \?\? 0\.25, easing: SINE \}, \{ opacity: 1 \}\]/, 'opacity only, a sine each half');
  assert.match(scene, /rec\.breath\.startTime = breathT0/, 'ONE clock: every look\'s breath pinned to the same start');
  assert.match(scene, /prefers-reduced-motion: reduce/, 'reduced motion = steady lit');
  // the countdown under the breathing lamps is DRAWN (no text change on screen — Layout 0)
  const view = read('js/games/coastclear/view.js');
  assert.match(view, /tickClock\(\{ set textContent\(t\)/);
});
