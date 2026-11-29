// HIGH RISE — THE TAP FRAME (Nov 28 — docs/highrise.md "THE TAP FRAME"). What a tap's frames may not do again, pinned in node (the browser's half:
// tests/integration/highrise-tapframe.mjs --check + highrise-tappix.mjs):
//   · the touch: a LIVE touch on the play area is taken whole (no click), the start / end screens' are the browser's own; the drop is still the pointerdown
//   · the bitmaps are PAINTED at their bake (a warm: at once; a style met in a run: one a quiet frame); the next number + call are drawn ahead on a
//     hidden canvas and flipped; nothing is drawn for a guess that needs a bake
//   · the sounds a drop asks are ARMED ahead: the touch makes no node; muted = nothing is made; a new context forgets them
//   · the proof's write never falls on a landing's frames — and always goes at the run's end
//   · the meter + the bot are the test page's alone
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const HI = 'js/games/highrise/';
const s = read(`${HI}stage.js`), b = read(`${HI}bakedtext.js`), x = read(`${HI}sfx.js`), css = read('css/highrise-play.css');

test('THE TOUCH: asked at the press before its drop, a live touch’s start + lift are taken (no click follows); never on the start / end screens, while watching, held, or with a field in focus; &touch=old = the test page’s alone', () => {
  assert.ok(s.includes('const liveNow = () => t0 != null && !shown && !watchW && !held && !isOver(run);'));
  assert.ok(s.includes("play.addEventListener('pointerdown', () => { own = liveNow() && !inField(); }, { capture: true, passive: true });"));
  assert.ok(s.includes("for (const k of ['touchstart', 'touchend']) play.addEventListener(k, e => { if (own && e.cancelable) e.preventDefault(); }, { passive: false });"));
  assert.ok(s.includes('if (!(PAGE && o.touchOld)) {'));
  assert.ok(s.indexOf('own = liveNow()') < s.indexOf("play.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse'"), 'registered before the drop’s own listener (the tap that ends a run is taken whole too)');
  assert.match(css, /\.hi-play \{[^}]*touch-action: none;[^}]*-webkit-tap-highlight-color: transparent;/); assert.match(css, /\.hi-canvas \{[^}]*touch-action: none;/);
  assert.match(css, /@media \(hover: none\) \{ \.hi-play \{ cursor: auto; \} \}/, 'a touch screen: not "clickable" to Safari');
  assert.match(css, /\.hi-stage \{[^}]*user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;/);
  assert.doesNotMatch(css, /\.hi-play:(active|hover)|\.hi-canvas:(active|hover)/, 'nothing restyles under the finger');
  assert.ok(s.includes("h('div.hi-play', { 'data-play': '',") && read('js/ui/tapwatch.js').includes("if (e.target.closest && e.target.closest('[data-play]')) return;"), 'THE TAP WATCH reads + watches nothing on a game’s play area');
});

test('THE BAKE IS PAINTED: every bitmap is drawn once (primeNow) — at once in a warm, else one a quiet frame; the next number + call wait on a hidden canvas', () => {
  assert.equal((b.match(/\bprime\(g\);/g) || []).length, 2, 'both bakers (a digit · a piece of the lane)');
  assert.ok(b.includes('const prime = g => { if (warming) primeNow(g); else primeQ.push(g); };') && b.includes('primer.drawImage(g, 0, 0, 1, 1);'));
  assert.ok(b.includes('warm() { warming = true; bake(); warming = false; },'));
  assert.ok(b.includes('if (n === ahead) P2.flip(); else draw(n, P2.a); ahead = -1;'), 'the number: shown, or drawn as before');
  assert.ok(b.includes("if (P2.b.key === k) P2.flip(); else compose(text, S, P2.a, false);"), 'the lane: the same');
  assert.ok(b.includes('if (!P) { if (known) return false;'), 'a guess bakes nothing');
  assert.ok(b.includes('key = k; shown = ahead = -1; P2.stale(); return true; }') && b.includes("stale() { P.a.w = P.b.w = 0; P.b.key = ''; },"), 'a new style = the guess is void');
  assert.ok(s.includes('if (quiet && armWant) armWant = quietJob();') && s.includes('const LATER_QUIET = 6;'), 'one thing a quiet frame');
});

test('THE PROOF’s WRITE is off the landing’s frames (a solo run’s once-a-second chunk fell exactly there) — and never waits at the run’s end', () => {
  assert.ok(s.includes('const quiet = frameN >= landF + LATER_QUIET;\n    if (t0 != null && o.onFrame && (quiet || over)) o.onFrame(now);'));
  assert.ok(s.indexOf('if (t0 != null && o.onFrame && (quiet || over))') < s.indexOf('if (over && !endedAt && o.onOver) o.onOver(resultOf(run));'), 'the chunk first, then the end');
});

test('LAB ONLY: the meter, the bot + the trace are the test page’s — never in the cartridge’s graph; nothing is written in play; every call site is one `if (TR)`', () => {
  const g = read('js/games/preload-graph.js');
  for (const f of ['taplab.js', 'trace.js', 'empty.js', 'bot.js']) assert.doesNotMatch(g, new RegExp(`highrise/${f.replace('.', '\\.')}`), `${f}: not in the cartridge`);
  assert.match(g, /highrise\/trace-ids\.js/);
  for (const f of ['view.js', 'daily-run.js', 'index.js']) assert.doesNotMatch(read(`${HI}${f}`), /taplab|touchOld|createTrace/, `${f}: never`);
  assert.ok(s.includes('const TR = PAGE && o.trace ? o.trace : null'), 'a stage that is not the test page’s takes none');
  for (const l of s.split('\n').filter(l => /(?<![\w.])TR\.(lap|add|tapAt|begin|reset)\b/.test(l))) assert.match(l, /if \(TR\)/);
  for (const l of read(`${HI}night.js`).split('\n').filter(l => /(?<![\w.])TRC\./.test(l))) assert.match(l, /if \(TRC\)/);
});

test('THE TAP METER (taplab.js): a tap’s pieces are gathered over its touch record + its four frames, averaged; a plain frame apart; the gaps told by how long after a tap', async () => {
  const { createTapMeter, PIECES } = await import(new URL(`../${HI}taplab.js`, import.meta.url));
  const { PH } = await import(new URL(`../${HI}trace-ids.js`, import.meta.url));
  const T = createTapMeter();
  T.reset();
  const frame = (gap, ph = [], touch = null) => { for (const [p, ms] of ph) T.add(p, ms); if (touch) { T.tapAt(touch[0]); T.add(PH.input, touch[1]); T.add(PH.engine, touch[2]); T.add(PH.audio, touch[3]); } T.begin(0, gap, 1, true); };
  T.begin(0, 16.7, 0, false);
  for (let k = 0; k < 10; k++) frame(16.7, [[PH.render, 1]]);
  for (let t = 0; t < 4; t++) {
    frame(40, [[PH.render, 1]], [8, 0.25, 0.5, 2]);          // the gap the touch fell in
    frame(16.7, [[PH.render, 3], [PH.fx, 0.5], [PH.cam, 0.1]]);   // the landing
    frame(16.7, [[PH.call, 4], [PH.fx, 0.5]]); frame(16.7, [[PH.num, 6]]); frame(16.7, [[PH.tags, 1]]);
    for (let k = 0; k < 8; k++) frame(16.7, [[PH.render, 1]]);
  }
  const w = T.worst();
  assert.equal(w.taps, 4); assert.deepEqual(w.gap.map(v => Math.round(v)), [40, 17, 17, 17, 17]); assert.deepEqual(w.over, [4, 0, 0, 0, 0]);
  const m = k => w.piece[k].mean;
  assert.deepEqual([m('wait'), m('touch'), m('engine'), m('sound'), m('render'), m('fx'), m('call'), m('num'), m('tags')], [8, 0.25, 0.5, 2, 3, 1, 4, 6, 1]);
  assert.ok(m('browser') > 15 && w.piece.render.plain === 1, 'what of the gap the page did not take = the browser’s; a plain frame’s render apart');
  const L = T.lines();
  assert.match(L[0], /^TAP · worst piece BROWSER [\d.]+ ms · avg tap frame 40 ms$/);
  assert.equal(L[2], '> 33: tap 4 · landing 0 · +1 0 · +2 0 · +3 0 · else 0');
  assert.equal(PIECES.length, 15); for (const k of PIECES) assert.ok(L.slice(3).join(' ').includes(`${k} `), k);
  T.reset(); assert.equal(T.worst().taps, 0);
});

test('THE NO-FINGER BOT (`&bot=1`): drops every slab on its own timers through the stage’s drop — no event is made; it stops for THE FUSE', async () => {
  const src = read(`${HI}taplab.js`);
  assert.doesNotMatch(src, /dispatchEvent|new (Pointer|Touch)Event/);
  assert.ok(s.includes('drop: () => touch(performance.now()), sliding: () => run,'), 'through the touch’s own path');
  const { startBot } = await import(new URL(`../${HI}taplab.js`, import.meta.url));
  let n = 0, s0 = 0;
  const B = startBot({ phase: () => 1, soon: () => 5, sliding: () => ({ s0, S: 120 }), drop: () => { n++; s0 += 300; } });
  await new Promise(r => setTimeout(r, 900));
  B.stop = true;
  assert.ok(n >= 3 && B.drops === n, `${n} drops, one a slab`);
});
