// SIDEWAYS — THE SCORE OUT OF THE WAY (Dec 18 — the owner, from the players: "it sits over the road ahead in the top right"; docs/sideways.md
// "THE SCORE UP TOP"; the pass log docs/games/passes/sideways-board-hud.md). The block UP into the strip under the status bar, beside the music
// button, ~80 % of its size; THE COVER (the view: the deck behind the box this frame) → the GL HUD's block eases to 65 % and back; the JUMP
// marker drops under the block where they would meet; the cars no longer thin under it. Read as source (hudgl.js + view.js import three.js);
// the page itself: tests/integration/sideways-lab.mjs --only=corner,cover.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const css = src('css/sideways-lab.css'), hud = src('js/games/sideways/hudgl.js'), view = src('js/games/sideways/view.js'), stage = src('js/games/sideways/stage.js');

test('THE PLACE: the strip under the status bar, beside the music button (var(--cb-room)), ~80 % of P6\'s size', () => {
  assert.match(css, /\.sw-corners \{ position: absolute; top: calc\(env\(safe-area-inset-top, 0px\) \+ 8px\); right: calc\(env\(safe-area-inset-right, 0px\) \+ var\(--cb-room, 56px\)\);/);
  assert.match(css, /\.sw-num \{[^}]*font-size: 37px;[^}]*height: 37px;/, 'the number 46 → 37 px');
  assert.match(css, /\.sw-cap \{[^}]*font-size: 9px;/);
  assert.match(css, /\.sw-tally \{[^}]*font-size: 10px; line-height: 12px;/);
  assert.match(css, /\.sw-streak \{[^}]*font-size: 10px; line-height: 12px;/);
  assert.match(src('css/components.css'), /:root \{ --cb-room: calc\(var\(--cb\) \+ 20px\); \}/, 'the console\'s room for the corner button');
});

test('THE FADE: 65 % (U3 — was 45 %, 65 % only by day in fog + snow), down in 0.15 s, up in 0.3 s after a 0.25 s hold — the score block only (the flashes never fade)', () => {
  assert.match(hud, /export const FADE = Object\.freeze\(\{ lo: 0\.65, down: 0\.15, up: 0\.3, hold: 0\.25 \}\);/);
  assert.match(hud, /sa: 17, low: 18, lowL: 19, lowR: 20, lowS: 21, n: 22 \}\);/, 'the HUD record\'s slot');
  assert.match(hud, /const sa = H\[HUD\.sa\] > 0 \? H\[HUD\.sa\] : 1, blk = on && H\[HUD\.sa\] >= 0;[^\n]*\n    P\.numQ\.show\(blk, sa\);\n    showS\(P\.cap, blk, sa\);/);
  assert.match(hud, /P\.tallyQ\.show\(blk && pf > 0, sa\);/);
  assert.match(hud, /P\.skQ\.show\(blk && sk > 0, Math\.min\(1, sa \+ 0\.2\)\);/, 'U3: STREAK\'s orange never reads weaker than the number');
  for (const k of ['showS(S, true, f.o', 'showS(P.gear, true, f.o']) assert.ok(hud.includes(k), `${k}: a flash keeps its own alpha`);
  assert.match(stage, /if \(view\.scoreCover > 0\.5 && st === 'run'\) SA\[2\] = ck;/, 'covered only in a run');
  assert.match(stage, /SA\[0\] = lo \? Math\.max\(FADE\.lo, SA\[0\] - dt \* k \/ FADE\.down\) : Math\.min\(1, SA\[0\] \+ dt \* k \/ FADE\.up\);/);
  assert.match(stage, /const SA = new Float64Array\(\[1, 0, -1\]\);/, 'made once — nothing allocated a frame');
});

test('U2 — A JUMP AHEAD: PERFECT + the callouts + ESCAPED! under the car, until that flash is over; GEAR UP + the districts stay up', () => {
  // (hudgl.js imports three.js: its own lines, run here)
  const own = n => { const a = hud.search(new RegExp('^export (const|function) ' + n + '\\b', 'm')), fn = hud.startsWith('export function', a); return hud.slice(a + 7, fn ? hud.indexOf('\n}', a) + 2 : hud.indexOf(';', a) + 1); };
  const { HUD, LOW, lowNow, PF_S } = new Function([...['HUD', 'PF_S', 'CALL_S', 'ESC_S', 'LOW', 'lowNow'].map(own), 'return { HUD, LOW, lowNow, PF_S };'].join('\n'))();
  const D = new Float64Array([-1, -1]), H = new Float64Array(HUD.n), at = o => { H.fill(0); H[HUD.pfT] = H[HUD.skT] = H[HUD.escT] = -1; D[0] = D[1] = -1; for (const k in o) H[HUD[k]] = o[k]; return lowNow(H, D, 0, 1); };
  assert.equal(at({ pfT: 0.2 }), false, 'no jump: its usual place'); assert.equal(at({ jA: 1 }), false, 'no flash: nothing to place');
  for (const k of ['pfT', 'skT', 'escT']) assert.equal(at({ [k]: 0.2, jA: 0.5 }), true, k);
  assert.equal(at({ pfT: PF_S, jA: 1 }), false, 'the flash is over');
  assert.equal(at({ pfT: 0.5, low: 640 }), true, 'low stays low for its flash: never a hop back up');
  for (const i of [0, 1]) { at({ pfT: 0.2 }); D[i] = 0; assert.equal(lowNow(H, D, 0, 1), true, i ? 'in the air' : 'on the ramp'); }
  assert.deepEqual({ ...LOW }, { car: 0.64, under: 100, tail: 14, half: 26, gap: 12, edge: 8, fit: 150 });
  assert.match(stage, /if \(lowNow\(HR, D, DRAWN\.jr, DRAWN\.ju\)\) lowPlace\(\); else HR\[HUD\.low\] = 0;/); assert.match(stage, /HR\[HUD\.low\] = stageH \* LOW\.car \+ LOW\.under;/);
  for (const k of ['P.pf', 'P.esc', 'calls[i]']) assert.ok(hud.includes(`flash(${k}, keyframe(PF_FRAMES,`), k);
  // U3 — beside the car's flames, never on them, whole on the screen, over LEFT + RIGHT: the hud's own flash(), run on every phone, word and place of the flames
  const a = hud.indexOf('  function flash('), S = { w: 0, cx: 0, cy: 200 }; let got = null;
  const flash = new Function('HUD', 'LOW', 'reduced', 'showS', hud.slice(a, hud.indexOf('\n  }', a) + 4) + '\nreturn flash;')(HUD, LOW, false, (s, on, o, k, dx = 0, dy = 0) => { got = [s.cx + dx, s.cy + dy, s.w * k / 2, k]; });
  for (const w of [390, 402, 430]) for (const word of [90, 150, 186]) for (let c = 20; c <= w - 20; c += 5) for (const s of [0.6, 1, 1.7]) {
    S.w = word; S.cx = w / 2; H[HUD.low] = 640; H[HUD.lowL] = c - 38; H[HUD.lowR] = c + 38; H[HUD.lowS] = c < w / 2 ? 1 : -1; flash(S, { o: 1, s }, H, w);
    const [x, y, hw, k] = got; assert.ok(x - hw >= LOW.edge - 0.01 && x + hw <= w - LOW.edge + 0.01, `${w}: whole on the screen`); assert.ok(Math.abs(x - c) - hw >= 26 + LOW.gap - 0.01, `${w}: ${word} px beside flames at ${c}`); assert.equal(y, 640); assert.ok(k <= 1);
  }
  H[HUD.low] = 0; flash(S, { o: 1, s: 1.7 }, H, 390); assert.deepEqual(got.slice(0, 2), [S.cx, S.cy], 'no jump ahead: its usual place');
  assert.ok(hud.includes('showS(P.gear, true, f.o, reduced ? 1 : f.s)'));
  assert.doesNotMatch(stage.slice(stage.indexOf('  function lowPlace()'), stage.indexOf('/** 7B — THE COP CHASE\'s HUD')), /new |=>|\[\]|\{ \w+:/, 'nothing allocated');
  const w = hud.slice(hud.indexOf('function lowNow'), hud.indexOf('\n}', hud.indexOf('function lowNow'))); assert.doesNotMatch(w, /new |=>|\[\]/, 'nothing allocated');
});
test('U2 — THE JUMP ARROWS BY DAY: #FFF8EC with a #2A1838 edge, on the lane + the ramp (linear in the shader)', () => {
  const lin = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const got = n => view.match(new RegExp(n + ' = vec3\\(([^)]+)\\)'))[1].split(',').map(Number);
  for (const [n, h] of [['DAY_CREAM', '#FFF8EC'], ['DAY_EDGE', '#2A1838']]) got(n).forEach((v, i) => assert.ok(Math.abs(v - lin(h)[i]) < 0.002, `${n} ${i}: ${v} · ${lin(h)[i]}`));
  for (const s of ['RAMP_F', 'ARROW_F']) { const at = view.indexOf('const ' + s + ' = '), b = view.slice(at, view.indexOf('}`;', at)); assert.ok(b.includes('${DAY_INK}') && /DAY_CREAM/.test(b.slice(b.indexOf('} else {'))) && /DAY_EDGE/.test(b.slice(b.indexOf('} else {'))), s); }
});
test('THE COVER: the deck (lanes + shoulder) ahead, a slice at a time as a quad against the box, a car\'s height on it — after the picture\'s render, nothing allocated', () => {
  assert.match(view, /const LASTD = new Float64Array\(1\), COV = new Float64Array\(1\), COV_AHEAD = 230, COV_STEP = 4, COV_PAD = 4, COV_CAR_H = 3\.4;/);
  assert.match(view, /e = SM\[3\] \+ SHOULDER;   \/\/ \(the deck a car can be on/);
  assert.match(view, /renderer\.render\(scene, cam\);\n      LASTD\[0\] = didx; if \(SHOT\[0\]\) COV\[0\] = 0; else coverFrame\(didx\);/);
  const body = view.slice(view.indexOf('function coverOf(didx'), view.indexOf('    return 0;\n  }', view.indexOf('function coverOf(didx')));
  assert.ok(body.length > 200 && !/new |\[\]|\{ \}|=> /.test(body), 'coverOf allocates nothing (no new, no literal, no closure)');
  assert.match(view, /get scoreCover\(\) \{ return COV\[0\]; \}/);
  assert.match(view, /const HUD_EDGE = 28, HUD_PAD = 6, HUD_FLOOR = 1;/, 'the cars no longer thin under the score (P5\'s 0.2) — the score gives way instead');
});

test('THE JUMP marker shares the strip: where it would meet the block it drops just under the block\'s foot (still over its lane)', () => {
  assert.match(hud, /P\.blk = \[1e9, 1e9, -1e9, -1e9\];/);
  assert.match(hud, /showS\(P\.jump, true, a, 1, x - P\.jump\.cx, meet \? B\[3\] \+ 6 - P\.jump\.t : 0\)/);
});

// THE REDS FOUND ON THE WAY (both there before this pass — the lab's `p5` + `alloc`; docs/sideways.md "THE SCORE UP TOP")
test('THE BRIDGE AHEAD: the tunnel walls are drawn by their MATERIALS — the meshes stay in the render walk (a hidden mesh piled its uploads into one frame)', () => {
  assert.doesNotMatch(view, /\btun\.visible = |\btunGlow\.visible = /, 'never hidden by the mesh');
  assert.match(view, /DV\.wallM\.visible = C\.pg\[kf & MASK\] \+ C\.T\.from >= TUNNEL_FROM; DV\.wallGlowM\.visible = DV\.wallM\.visible && look === 'night';/);
});
test('ZERO GARBAGE: the chaser bar\'s flash curve is made ONCE (a closure in the frame was 28 bytes a frame)', () => {
  const cars = src('js/games/sideways/cars.js');
  assert.match(cars, /\nconst hard = w => \(w < 0\.08/);
  assert.doesNotMatch(cars, /% 2, hard = w =>/);
});
