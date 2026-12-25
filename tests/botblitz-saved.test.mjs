// BOT BLITZ — THE ARMY SAVES YOU, THE COLUMN + THE PODS, the picture (P4B; docs/botblitz.md "YOUR ARMY"): the slow half second, the wall of bots, the one small line under the count, where the count stops, the canisters.
// The rules themselves: tests/botblitz-army.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSwarm, bodiesOf, CAP, PILE, WALLED, MOST } from '../js/games/botblitz/swarm.js';
import { slowAt, SLOW_S, BLOW_S, LEAP_S } from '../js/games/botblitz/pose.js';
import { SAVE_C, RED } from '../js/games/botblitz/look.js';
import { saveState } from '../js/games/botblitz/engine.js';
import { SAVE, COUNT_MAX, WIDE } from '../js/games/botblitz/tuning.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), BB = 'js/games/botblitz/', code = f => read(BB + f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const swarm = n => { const S = createSwarm({ P: new Float32Array(CAP * 4), F: new Float32Array(CAP * 4), size: 0.54, onShot() {} }), run = s => { let t = 0; for (let i = 0; i < s * 60; i++) S.step(1 / 60, 0, 0, 0.12, t += 1 / 60); }; S.stand(n); run(1.5); return { S, run }; };

test('THE SLOW HALF SECOND: nearly still until the blow lands, then back up to full speed, never faster than the clock (nothing catches up); the rules + the picture are slowed by the SAME number', () => {
  assert.ok(LEAP_S < BLOW_S && BLOW_S < SLOW_S && SLOW_S <= 0.6); let last = 0;
  for (let t = 0; t < 1.5; t += 0.01) { const k = slowAt(t); assert.ok(k > 0 && k <= 1, `${t}: ${k}`); if (t < BLOW_S) assert.ok(k <= 0.1); assert.ok(k >= last - 1e-9, 'it only ever gets faster again'); last = k; } assert.equal(slowAt(SLOW_S), 1);
  let ran = 0; for (let t = 0; t < BLOW_S; t += 1 / 60) ran += slowAt(t) / 60; assert.ok(ran * 60 < 2.5, `the rules go ${(ran * 60).toFixed(1)} ticks while the wall is built`);
  const s = code('stage.js'), a = s.slice(s.indexOf('const k = slowAt(saveT)') - 400, s.indexOf('const k = slowAt(saveT)') + 1500);
  assert.match(a, /dt \*= k/); assert.ok(a.indexOf('dt *= k') < a.indexOf('acc += dt'), 'the slowed time is what the rules + the picture get'); assert.doesNotMatch(s, /acc \+= (?!dt)/, 'time has one door');
});

test('THE WALL: they leap up before him in rows, higher than wide apart, the lowest first; the blow throws them out to both sides; those who are left are exactly the bodies of what the rules left', () => {
  for (const n of [200, 320, 500, 1000]) {
    const { S, run } = swarm(n), to = Math.ceil(n / 2); S.wall(); assert.equal(S.walled(), PILE.m * PILE.rows); S.pile(1, 0); const at = Array.from({ length: S.count() }, (_, i) => S.at(i)).filter(q => q[3] === WALLED); assert.equal(at.length, PILE.m * PILE.rows);
    assert.ok(at.every(q => q[1] > 0.8), 'all of them before him'); assert.ok(Math.max(...at.map(q => q[0])) > 1.5 && Math.min(...at.map(q => q[0])) < -1.5, 'wider than he is');
    S.smash(to); assert.equal(S.pack(), bodiesOf(to)); const fly = Array.from({ length: S.count() }, (_, i) => S.at(i)).filter(q => q[3] === 2); assert.ok(fly.length >= PILE.m * PILE.rows * 0.9, `${fly.length} fly off`);
    run(1); const out = Array.from({ length: S.count() }, (_, i) => S.at(i)).filter(q => q[3] === 2); assert.ok(out.some(q => q[0] > 2) && out.some(q => q[0] < -2), 'to both sides'); run(3); assert.equal(S.count(), bodiesOf(to)); assert.ok(S.count() <= MOST);
  }
  { const { S, run } = swarm(4); S.wall(); assert.equal(S.walled(), PILE.m * PILE.rows, 'fewer bodies than the wall needs: copies leap with them'); S.pile(1); S.smash(2); run(3); assert.equal(S.count(), 2); }
});

test('SEE IT COMING: BLUE = the rules\' own answer (saveState), read before the hit; the words\' order: a loss or a gain first; LAST SAVE only for the last one; nothing on the end card', () => {
  const v = code('view.js'), l = code('labels.js'); assert.match(v, /safeNow = !!run\.cr && over === 0 && \(saveState\(run\) === 2/); assert.match(v, /saveState\(run\) : 0; saidT \+= dt; labels\.line\(st === 1 \? 0 : st === 2 && run\.saves === SAVE\.most - 1 && saidT > 2\.2 \? 1 : -1\)/);
  assert.ok(code('atlas.js').includes(`'${SAVE.need} BOTS SAVE YOU', 'LAST SAVE'`)); assert.ok(SAVE_C[2] > 0.9 && SAVE_C[0] < 0.25 && RED[0] > 0.8, 'the two colours are as far apart as can be');
  const st = (cr, saves, count) => saveState({ cr, saves, count, n0: count, things: [], sp: 0, sp2: 0 }); assert.equal(st(0, 0, 500), 0, 'healthy: nothing to say'); assert.equal(st(1, 0, SAVE.need - 1), 1); assert.equal(st(1, 0, SAVE.need), 2); assert.equal(st(1, SAVE.most - 1, 900), 2); assert.equal(st(1, SAVE.most, 900), 0, 'none left: plain red, no promise');
  assert.match(l, /line\.want/); assert.match(v, /saidT > 2\.2 \? 1 : -1/, 'LAST SAVE never under BOTS SAVED YOU!: it would read as the one that just happened');
});

test('THE WORD: white with a blue edge, about 30 px, just under the score; with THE BOSS there at 43 %; it replaces any other; SHOOT THROUGH! is ONE line at the same place, off the road', () => {
  const css = read('css/botblitz.css'), s = code('stage.js'); assert.match(css, /\.is-thru, \.bb-shout\.is-saved \{[^}]*\+ 62px\); font-size: min\(34px, 7\.6vw\)/); assert.match(css, /\.is-saved\.is-under \{ top: 43%/);
  assert.match(s, /call\('BOTS SAVED YOU!', 'saved', 62\)/); assert.match(s, /call\('SHOOT THROUGH!', 'thru'/); assert.match(s, /for \(const n of \[place, mendW, lastW\]\) hush\(n\)/);
});

test('THE COUNT STOPS at a fixed place, however long the tail (about y 730 of 844, 615 of 676), on a dark plate; at the cap it says MAX', () => {
  const v = code('view.js'), m = v.match(/countY = Math\.min\(vh - Math\.max\(safeB, 6\) - hud\.tagH \/ 2 - 33, (\d+) \+ ([\d.]+) \* vh/); const y = (vh, b = 0) => Math.min(vh - Math.max(b, 6) - 28 - 33, Number(m[1]) + Number(m[2]) * vh);
  assert.ok(Math.abs(y(844, 34) - 730) < 12, `${y(844, 34)}`); assert.ok(Math.abs(y(676) - 612) < 8, `${y(676)}`); assert.match(code('hudgl.js'), /COUNT_MAX/); assert.match(code('hudgl.js'), /'0123456789,MAX'/); assert.equal(COUNT_MAX, 1999); assert.ok(WIDE === 150);
});

test('THE PODS: an upright six-sided glass canister built in code, never the old barrel; MEGA BOT\'s 1.4 times bigger; the icon on the glass above, the number below', () => {
  const f = code('foes.js'), p = code('pods.js'); assert.doesNotMatch(f, /supply-pod/); assert.match(f, /createPods\(S\)/); assert.match(p, /60|Math\.PI \/ 3|\b6\b/); assert.match(p, /sizeOf = v => POD_K \* \(v === MEGA \? 1\.4 : 1\)/); const g = p.match(/GLASS = Object\.freeze\(\[([\d.]+), ([\d.]+)\]\)/); assert.ok(g[2] - g[1] > 1.8, 'more glass than cap');
});

test('HIS LIGHT ENDS AT THE WALL: THE BOSS\'s beam stops before the bots that stand in it for him, only while he is being saved', () => {
  assert.match(code('bossview.js'), /shield\(x\) \{ rU\.uStop\.value = x == null \? 0 : 1/); assert.match(code('view.js'), /boss\.shield\(sv\.e && over === 0 && run\.boss && \(sv\.on \|\| \(run\.sf > 0 && run\.boss\.lz === 2\)\) \? lastX : null\)/);
});

test('HOW TO PLAY: four lines, the third one names the gray steel + the army; a friend\'s table: YOU LEAD YOUR FRIENDS', () => {
  const h = read('js/ui/help.js'), L = h.slice(h.indexOf('RULES.botblitz = {'), h.indexOf('RULES.botblitz.pics')); assert.ok(L.includes('DODGE the gray steel. With 200 bots, your army saves you.')); assert.match(read(`${BB}lines.js`), /YOU LEAD YOUR FRIENDS/); assert.ok(!/TOP OF YOUR TABLE/.test(read(`${BB}lines.js`)));
});
