// JAYWALK — THE TALL SCREEN (Dec 15 — docs/games/passes/jaywalk-tall.md): the stage runs to the screen's foot in a home-screen app laid out short
// (tall.js#stageShort, PURE + the CSS) and the night blackout is a soft veil, never a flat-black slab under a hard line (night.js#VEIL + the ground).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stageShort, TALL } from '../js/games/jaywalk/tall.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const P = { iphone: true, standalone: true, sw: 402, sh: 874, vw: 402, bottom: 812, st: 62 };

test('THE TALL SCREEN — stageShort (PURE): an upright iPhone home-screen app whose stage stops short of the screen → the gap', () => {
  assert.equal(stageShort(P), 62, 'a status bar short');
  assert.equal(stageShort({ ...P, bottom: 699 }), 175, 'the owner\'s ~20 % (175 pt) — still this fault');
  assert.equal(stageShort({ ...P, bottom: 874 }), 0, 'as tall as the screen: nothing');
  assert.equal(stageShort({ ...P, bottom: 868 }), 0, 'a rounding: nothing');
  assert.equal(stageShort({ ...P, bottom: 874 - Math.ceil(874 * TALL.part) - 2 }), 0, 'more than the fault can be: left alone');
  for (const o of [{ iphone: false }, { standalone: false }, { st: 0 }, { vw: 380 }, { sw: 874, sh: 402, vw: 874 }]) assert.equal(stageShort({ ...P, ...o }), 0, JSON.stringify(o));
  assert.equal(stageShort(), 0);
  for (const [sw, sh] of [[393, 852], [402, 874], [430, 932], [440, 956], [375, 667]]) assert.equal(stageShort({ ...P, sw, sh, vw: sw, bottom: sh - 59 }), 59, `${sw}×${sh}`);
});

test('THE TALL SCREEN — the stage: the large viewport in a home-screen app, the screen\'s height as the fallback; the view wires it', () => {
  const css = read('css/jaywalk.css');
  assert.match(css, /@media \(display-mode: standalone\) \{ \.jw-stage \{ bottom: auto; height: 100vh; height: 100lvh; \} \}/);
  assert.match(css, /\.jw-stage\.jw-full \{ bottom: auto; height: var\(--jw-vh, 100lvh\); \}/);
  assert.doesNotMatch(css, /\.jw-blackout \{[^}]*rgba\(0, 0, 0, 0\.62\)/, 'the edge gradient: the veil\'s purple, never pure black');
  const view = read('js/games/jaywalk/view.js');
  assert.match(view, /import \{ fillStage \} from '\.\/tall\.js'/);
  assert.match(view, /offTall = fillStage\(root\)/);
  assert.match(view, /if \(offTall\) \{ offTall\(\); offTall = null; \}/, 'undone at the destroy');
});

test('THE TALL SCREEN — the night blackout: a soft veil (one flat sheet, its front faded in), the ground keeps a trace of itself', async () => {
  const night = read('js/games/jaywalk/night.js'), fx = read('js/games/jaywalk/night-fx.js');
  const m = night.match(/export const VEIL = Object\.freeze\(\{ front: ([\d.]+), ramp: ([\d.]+), depth: (\d+), night: 0x([0-9a-f]{6}), nightA: ([\d.]+) \}\);/);
  assert.ok(m, 'VEIL');
  const [front, ramp, depth, hex, a] = [Number(m[1]), Number(m[2]), Number(m[3]), m[4], Number(m[5])];
  assert.ok(ramp >= 2, 'the front fades in over 2+ lanes — never a hard line');
  assert.ok(depth >= 20, 'deep enough to run past the camera');
  assert.ok(a >= 0.7 && a < 0.9, 'dark enough to warn, light enough for the ground to read');
  assert.ok(parseInt(hex.slice(4, 6), 16) > 16, 'a deep colour, not black');
  assert.ok(front >= 0 && front < 2.5, 'the veil starts at the blackout\'s own edge band');
  assert.doesNotMatch(night, /new THREE\.Mesh\(unit, new THREE\.MeshBasicMaterial\(\{ color: 0x000000, transparent: true, opacity: 0\.93/, 'the old black box is gone');
  assert.match(night, /curtain\.material\.map = day \? veilSolid : veilTex/, 'a map swapped, never added: no new program at a look change');
  assert.doesNotMatch(fx, /c = vec3\(0\.012, 0\.016, 0\.03\) \+ c \* 0\.05;/, 'the ground under the blackout is no longer 5 % of itself');
  assert.match(fx, /vec3 bk = vec3\(0\.028, 0\.022, 0\.068\) \+ c \* mix\(0\.3, 0\.16, smoothstep\(1\.5, 6\.0, d\)\);/);
});
