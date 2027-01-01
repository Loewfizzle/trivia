// SIDEWAYS U11 (docs/sideways.md "U11") — THE TWO BUGS + what their tests turned up, as source (the browser's own proof: tests/integration/sideways-u11.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL(`../js/games/sideways/${f}`, import.meta.url), 'utf8'), view = read('view.js'), dv = read('district-view.js'), stage = read('stage.js');

test('THE CITY IS NEVER LOST: its start is found back along the road before the first DV.enter() asks, once, with nothing allocated; a watched car\'s switch puts the city\'s clock back', () => {
  assert.match(view, /function stageBegin\(k0\) \{\n    ensure\(C, k0 \+ NS - 1 \+ REACH \+ 1\); mouthBehind\(k0\);/, 'every window asks (a rebuilt view, an adopted run, a jump)');
  const f = view.slice(view.indexOf('function mouthBehind('), view.indexOf('/** a window\'s build BEGINS'));
  assert.match(f, /if \(DV\.tunnelFrom\(\) >= 0 \|\| C\.T\.from >= TUNNEL_FROM \|\| k0 < 0 \|\| C\.pg\[k0 & MASK\] \+ C\.T\.from !== TUNNEL_FROM\) return;/, 'known, or not in the city\'s first stage: no walk');
  assert.match(f, /DV\.tunnelAt\(k > lo \? SC\[BR\.k0\] \+ SC\[BR\.len\] \+ TUN\.portal : lo\);/); assert.doesNotMatch(f, /new |=>|\[\]/);
  assert.match(dv, /anew\(\) \{ CT\[0\] = -1; CT\[1\] = 0; CT\[10\] = 0; \},/); assert.match(dv, /reset\(\) \{ D\.anew\(\);/);
  assert.match(view, /trafficFrom\(course\) \{[^}]*DV\.anew\(\);/); assert.match(stage, /view\.trafficFrom\(i >= 0 \? RIVALS\[i\]\.G\.C : null\);/);
});
test('THE STAGE\'S FACE has one `adopt`: a try with its events (the daily\'s, gone on elsewhere), else a match\'s start · a page YOUNGER than its match has tick 0 below zero: 0 alone is "no match"', () => {
  const api = stage.slice(stage.indexOf('  const api = {'), stage.indexOf('const hook = o.hook'));
  assert.equal((api.match(/^    adopt\b/gm) || []).length, 1); assert.match(api, /adopt\(A, t0\) \{ if \(!A\.ev\) adoptMatch\(A\); else if \(state !== 'load'\) adopt\(A, t0\); \}/);
  const keys = [...api.matchAll(/^    ([a-zA-Z]+)(?=\(|:)/gm)].map(m => m[1]), twice = keys.filter((k, i) => keys.indexOf(k) !== i && !['for', 'if', 'else'].includes(k));
  assert.deepEqual(twice, [], 'no name twice: the later one hides the first');
  assert.doesNotMatch(stage, /matchT0 > 0/); assert.match(stage, /N\[T0\] = t0 \? t0 : performance\.now\(\);/);
});
