// BORDERLINE — THE ENDS (js/games/borderline/match/podium.js, end.js#COUNT, sound.js; docs/borderline.md "A MATCH", "THE END SCREEN"): when the scoreboard's rows light up, who has left, what sounds while the boxes fill. PURE; the page itself: tests/integration/borderline-end-checks.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rowsOf, litAt, LIT } from '../js/games/borderline/match/podium.js';
import { createSound } from '../js/games/borderline/sound.js';
import { COUNT } from '../js/games/borderline/end.js';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), rows = (...ranks) => ranks.map(rank => ({ rank }));

test('THE ROWS LIGHT UP from the last to the first: the winner at 2.4 s, the second 400 ms before him, with two players too', () => {
  assert.deepEqual(litAt(rows(1, 2)), [2400, 2000]); assert.deepEqual(litAt(rows(1, 2, 3)), [2400, 2000, 1600]);
  for (let n = 2; n <= 8; n++) { const l = litAt(rows(...Array.from({ length: n }, (_, i) => i + 1))); assert.equal(l[0], LIT.first); assert.equal(l[0] - l[1], LIT.gap); for (let i = 1; i < n; i++) assert.ok(l[i] < l[i - 1], `${n}: ${l}`); assert.ok(l[n - 1] >= LIT.from); }
  assert.deepEqual(litAt(rows(1, 1, 3)), [2400, 2400, 2000], 'a shared first place: together'); assert.deepEqual(litAt(rows(1, 1)), [2400, 2400], 'all level');
});
test('WHO HAS LEFT is said on his row; an older game without the word says nothing', () => {
  const g = { id: 'borderline', keys: { c: 'a b c d e', s: '' }, settings: {}, participants: { a: true, b: true }, names: { a: 'A', b: 'B' }, res: {}, gone: { b: true } }, by = Object.fromEntries(rowsOf(g).map(r => [r.uid, r.left])); assert.deepEqual(by, { a: false, b: true }); assert.ok(rowsOf({ ...g, gone: undefined }).every(r => r.left === false));
});
test('SOLO\'S END sounds: one rising note a row; `perfect` only when all were right', () => {
  const got = [], S = createSound({ load() {}, quiet() {}, play: (n, o = {}) => got.push([n, o.rate]) }); for (let i = 0; i < 4; i++) S.play('row', i); assert.ok(got.every(g => g[0] === 'reveal-note')); for (let i = 1; i < 4; i++) assert.ok(got[i][1] > got[i - 1][1], 'it rises'); assert.equal(COUNT.ms, 1200);
});
test('THE SWITCH is solo\'s alone: the daily, the match and the lab\'s own run do not count', () => {
  for (const f of ['daily-run.js', 'lab.js', 'match/screen.js']) assert.doesNotMatch(read(`js/games/borderline/${f}`), /\bcount:/, f); assert.match(read('js/games/borderline/solo.js'), /count: true/); assert.match(read('js/games/borderline/stage.js'), /counts = \(\) => !!o\.count/);
});
test('THE LAB\'S FRAME has the console\'s own pieces, by their names', () => { const f = read('js/ui/final.js'), l = read('js/games/borderline/lab-room.js'); for (const c of ['panel-full.final', 'winner-title', 'winner-name', 'final-body', 'final-actions', 'final-foot', 'final-bar.final-rematch', 'final-link.final-back', 'final-links', 'crowned']) { assert.ok(f.includes(c), `final.js: ${c}`); assert.ok(l.includes(c), `lab-room.js: ${c}`); } assert.match(f, /reducedMotion\(\) \? 0 : 2500/); });
