// THE SMOKE GLOW (THE NO-RED PASS, Dec 10 2026 — docs/progression.md "THE SMOKE GLOW"; docs/vault.md): THE SMOKE TUBE's name twin, EARNED WITH
// THE TUBE — the same UNBROKEN (a TRUE 30-night streak) pays BOTH (the achievement row's `also`); everyone already holding the tube gets the glow
// at their next profile read (core/progress.js#carryOver → core/achievements.js#awardAll's TWIN ITEMS), ONCE. PURE — the /api half:
// tests/integration/server.test.mjs "THE SMOKE GLOW".
import '../api/_lib/catalog.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACH_ROWS, ITEM_ROWS } from '../api/_lib/catalog.js';
import { itemSource } from '../api/_lib/item-source.js';
import { LAB_TEXT } from '../api/_lib/lab-text.js';
import { LAB, verOf } from '../js/vault/catalog.js';
import { GLOW_ART } from '../js/vault/glows.js';
import { carryOver, seedStep } from '../js/core/progress.js';
import { awardAll } from '../js/core/achievements.js';
import { dayOf, dayNum, TRUE_PROOF } from '../js/core/streak.js';

const NOW = Date.UTC(2026, 11, 10, 18, 0);   // (a fixed test clock)
const row = id => ITEM_ROWS.find(x => x.id === id);

test('the item: an EPIC name glow — the tube\'s tier; in the lab (NEW by its number, v1), its text, its art (wisps + the haze + the still wisp)', () => {
  assert.equal(row('glow-smoke').kind, 'glow'); assert.equal(row('glow-smoke').tier, 'epic'); assert.equal(row('glow-smoke').tier, row('tube-smoke').tier);
  const L = LAB.find(x => x.id === 'glow-smoke');
  assert.ok(L && L.tier === 'epic' && L.kind === 'glow' && L.n > LAB.find(x => x.id === 'tube-smoke').n, 'the lab row, after the tube');
  assert.equal(L.n, 242, 'its lab number — NEW in /lab (THE TWO GIFTS PASS: later items take higher numbers; it was the newest when it shipped)');
  assert.equal(verOf('glow-smoke'), 2);   // (THE TWO GIFTS PASS: CENTRED + BILLOWY — CHANGED in /lab)
  assert.ok(LAB_TEXT['glow-smoke'] && /behind/i.test(LAB_TEXT['glow-smoke'].motion) && /still wisp/i.test(LAB_TEXT['glow-smoke'].motion));
  assert.deepEqual(GLOW_ART['glow-smoke'], { look: 'smoke', deco: 'puff', n: 4, extra: ['sbase', 'swisp'], measure: true });
});

test('UNBROKEN pays BOTH: the tube + the glow, in the same award', () => {
  const U = ACH_ROWS.find(a => a.id === 'unbroken');
  assert.equal(U.item, 'tube-smoke'); assert.deepEqual(U.also, ['glow-smoke']);
  const next = { st: { n: 30, tb: 30, t: 30 }, it: {}, ac: {} };
  const r = awardAll(next, NOW);
  assert.ok(r.ach.includes('unbroken'));
  assert.ok(r.items.includes('tube-smoke') && r.items.includes('glow-smoke'), r.items.join());
  assert.equal(next.it['glow-smoke'], NOW); assert.equal(next.it['tube-smoke'], NOW);
  // (29 true nights: neither)
  const short = { st: { n: 40, tb: 29, t: 29 }, it: {}, ac: {} };
  const s = awardAll(short, NOW);
  assert.ok(!s.items.includes('tube-smoke') && !s.items.includes('glow-smoke'));
});

test('a TUBE HOLDER from before gets the glow at the next profile read (carryOver), ONCE — never twice', () => {
  const held = { xp: 0, st: { n: 33, tb: 33, t: 33, tg: TRUE_PROOF, d: 'd20261210' }, ac: { unbroken: NOW - 86400000 }, it: { 'tube-smoke': NOW - 86400000 } };
  // (the read's other grants — the level-0 card, HODL at 21 — are carryOver's own; this test judges the twin)
  const r = carryOver(held, NOW);
  assert.ok(r, 'the read grants it');
  assert.deepEqual(r.items.filter(i => i === 'glow-smoke' || i === 'tube-smoke'), ['glow-smoke'], 'the glow, once; the tube not again'); assert.ok(!r.ach.includes('unbroken'));
  assert.equal(r.next.it['glow-smoke'], NOW); assert.equal(r.next.it['tube-smoke'], NOW - 86400000, 'the tube untouched');
  assert.equal(carryOver(r.next, NOW + 1000), null, 'the next read: nothing new');
  // (the tube held without the achievement row — a grant that came another way: the item alone is enough)
  const itemOnly = { xp: 0, it: { 'tube-smoke': 1 }, ac: {} };
  assert.ok(carryOver(itemOnly, NOW).items.includes('glow-smoke'));
  // (a glow already owned: nothing)
  const both = carryOver({ xp: 0, it: { 'tube-smoke': 1, 'glow-smoke': 2 }, ac: { unbroken: 1 } }, NOW);
  assert.ok(!both || !both.items.includes('glow-smoke'));
  // (no tube, no UNBROKEN: no glow)
  const none = carryOver({ xp: 0, it: {}, ac: {} }, NOW);
  assert.ok(!none || !none.items.includes('glow-smoke'));
});

test('the grandfathered seed (THE LEGENDS PASS / THE SMOKE FIX): a proven 30 at the first read pays the tube AND the glow', () => {
  const D = dayNum('d20261210');
  const h = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [dayOf(D - i), 1]));
  const st = { n: 30, b: 30, d: 'd20261210', h, tg: 0 };
  const proven = Array.from({ length: 30 }, (_, i) => dayOf(D - i));
  const r = seedStep({ st, it: {}, ac: {}, xp: 0 }, proven, NOW);
  assert.ok(r && r.next.st.tb >= 30, `the true run ${r && r.next.st.tb}`);
  assert.ok(r.items.includes('tube-smoke') && r.items.includes('glow-smoke'), r.items.join());
});

test('WHERE IT CAME FROM: the glow\'s tile reads STREAK 30 (AFTERGLOW\'s form); its panel names UNBROKEN + the tube it came with', () => {
  const s = itemSource('glow-smoke');
  assert.equal(s.kind, 'streak'); assert.equal(s.label, 'STREAK 30');
  assert.match(s.detail, /^UNBROKEN — Thirty nights in a row/); assert.match(s.detail, /came with THE SMOKE TUBE/);
  assert.equal(itemSource('glow-afterglow').label, 'STREAK 7');
  assert.equal(itemSource('tube-smoke').kind, 'achievement', 'the tube unchanged');
});

test('the look: behind the letters, on the compositor (transform + opacity), a still wisp wherever the glow holds still', () => {
  const css = readFileSync(new URL('../css/vault.css', import.meta.url), 'utf8');
  const block = css.slice(css.indexOf('/* THE SMOKE GLOW'), css.indexOf("/* the glows' moving copies hold still"));
  assert.match(block, /\.vg-smoke \{ isolation: isolate;/); assert.match(block, /\.vg-smoke > i \{ z-index: -1; \}/);
  for (const k of block.matchAll(/@keyframes [\w-]+ \{([\s\S]+?)\}\s*\}/g)) {
    const props = [...k[1].matchAll(/([a-z-]+):/g)].map(m => m[1]);
    assert.deepEqual([...new Set(props)].filter(p => p !== 'opacity' && p !== 'transform'), [], `only transform + opacity: ${k[0].slice(0, 40)}`);
  }
  // (THE TWO GIFTS PASS — CENTRED + BILLOWY: the puffs are STATIC gradient clusters (no rim — never a bubble) on HTML elements the compositor
  //  moves; four spread evenly over the MEASURED text box (--tx / --wr), drifting both ways — never a lean to one side)
  assert.doesNotMatch(block.replace(/\/\*[\s\S]*?\*\//g, ''), /filter:|will-change|svg|url\(/i);
  const fs = [...block.matchAll(/\.vg-puff(\d) \{ --f: ([\d.]+);/g)].map(m => +m[2]);
  assert.deepEqual(fs.map(f => Math.round(f * 8)), [1, 3, 5, 7], 'four puffs evenly across the name');
  assert.match(block, /\.vg-puff \{ left: calc\(\(var\(--tx, 0\) \+ var\(--wr, 2\.4\) \* var\(--f\)\) \* 1em\);/);
  const dx = k => +block.match(new RegExp(`@keyframes ${k} \\{[\\s\\S]*?100% \\{ opacity: 0; transform: translate\\((-?[\\d.]+)em`))[1];
  assert.equal(dx('vg-puffr'), -dx('vg-puffl'), 'the two drifts mirror each other');
  assert.match(block, /\.vg-swisp \{ left: calc\(\(var\(--tx, 0\) \+ var\(--wr, 2\.4\) \* 0\.5\) \* 1em\);/, 'the still puff over the middle');
  const glows = readFileSync(new URL('../js/vault/glows.js', import.meta.url), 'utf8');
  assert.match(glows, /r\.selectNodeContents\(t\)/, 'the text box measured (a Range)');
  assert.match(glows, /new ResizeObserver/, 'again only when its box changes');
  for (const sel of ['.vg-smoke.vg-still > .vg-swisp', '.vl-still .vg-smoke > .vg-swisp', '.vl-dr-still .vg-smoke > .vg-swisp', 'body.reduced-fx .vg-smoke > .vg-swisp']) assert.ok(block.includes(sel), sel);
  assert.match(block, /@media \(prefers-reduced-motion: reduce\) \{ \.vg-smoke > \.vg-swisp \{ opacity: 1 !important; \} \}/);
});
