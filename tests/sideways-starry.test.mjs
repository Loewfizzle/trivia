// SIDEWAYS U2 — ONE STARRY NIGHT (docs/sideways.md): a test link's sky — nobody else compiles it or downloads it; still while you drive, alive for
// two seconds at NUCLEAR; never under reduced motion. Pure: the files' numbers + the promises as source.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const view = read('js/games/sideways/view.js'), stage = read('js/games/sideways/stage.js');

test('THE LINK ONLY: never in a run that counts; the pictures are asked for + the flow compiled behind the one switch', () => {
  assert.match(stage, /STARRY = !CLOCKED && q\.get\('sky'\) === 'starry';/); assert.match(stage, /starry: STARRY, starryHold: STARRY && PIN_SK === 3/);
  assert.match(view, /if \(starry\) SKY_DEF\.SW_STARRY = 1;/); assert.match(view, /if \(starry && l === 'night' && !STAR\.tex\) jobs\.push\(loadPicture\(`\$\{SKY_URL\}starry-1\.webp/);
  assert.equal(view.split('starry-1.webp').length, 2); assert.equal(view.split('starry-flow.webp').length, 2);
  assert.ok(statSync(new URL('../assets/sideways/sky/starry-1.webp', import.meta.url)).size < 115000); assert.ok(statSync(new URL('../assets/sideways/sky/starry-flow.webp', import.meta.url)).size < 12000);
});
test('STILL: no blend of shifted copies, no flow read; ALIVE: in over 0.25 s, back over 0.8 s, two seconds in all its strength; the hold comes round every 6 s; reduced motion: never', () => {
  assert.match(view, /if \(uStar\.x > 0\.0\) \{\n    vec3 f = texture2D\(tFlow/, 'the flow is read only while it moves');
  assert.match(view, /if \(starry && !REDUCED\) \{/);
  const src = view.match(/e = (u <= 0 \|\| u >= 2\.6 \? 0 : Math\.min\(1, u \/ 0\.25\) \* Math\.min\(1, \(2\.6 - u\) \/ 0\.8\));/)[1], e = new Function('u', `return ${src};`);
  assert.equal(e(0), 0); assert.equal(e(0.25), 1); assert.equal(e(1.8), 1); assert.ok(Math.abs(e(2.2) - 0.5) < 1e-9); assert.equal(e(2.6), 0); assert.equal(e(9), 0);
  assert.match(view, /starryHold \? dt0 % 6 - 1/); assert.match(view, /0\.2 \* uStar\.x \* f\.b/, 'the violet: 20 % at most, none where nothing may move (the sun)');
});
test('EVERY ZONE before the tunnel keeps it, in the first night sky\'s colours; the tunnel keeps its own', () => {
  assert.match(view, /STAR = \{ rec: SKY\.night\[0\], tex: null, haze: SKY\.night\[0\]\.hor \}/);
  assert.match(view, /const skyOf = \(look, stage\) => \(STAR\.tex && look === 'night' && stage < TUNNEL_FROM \? STAR : DV\.sky\(look, stage\)\);/);
});
