// NOTHING CUT OFF (the owner, Dec 24 — docs/coastclear.md "THE SHORT PAGE"; js/daily/foot.js): the rules + where they are switched on. A painted daily is laid
// out only in the height the phone really shows. The boxes, the taps, the shrinking window, the way back: tests/integration/daily-tall.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { seenHeight, footColour, veiled, shortBy, reportText, keepFoot, FOOT } from '../js/daily/foot.js';
import { FOOT_COLOURS } from '../js/daily/foot-colours.js';
import { cleanReport, reportRoute } from '../api/_lib/log-pure.js';
import { groupReports } from '../js/admin/groups.js';

const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), code = p => src(p).replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const ON = ['js/games/coastclear/view.js', 'js/games/glow/daily-run.js', 'js/games/password/view.js'];   // THE LIST: who keeps to the window

test('NOTHING CUT OFF: the smaller of the window + the visual viewport wins — never more than the layer, a rounding is nothing', () => {
  assert.equal(seenHeight({ layer: 812, inner: 812, visual: 812 }), 0, 'the layer is the window: its own height');
  assert.equal(seenHeight({ layer: 874, inner: 812, visual: 874 }), 812);
  assert.equal(seenHeight({ layer: 874, inner: 874, visual: 812 }), 812);
  assert.equal(seenHeight({ layer: 874, inner: 812, visual: 500 }), 500);
  assert.equal(seenHeight({ layer: 812, inner: 874, visual: 874 }), 0, 'never taller than the layer');
  assert.equal(seenHeight({ layer: 874, inner: 873.4, visual: 873.4 }), 0);
  assert.equal(seenHeight({ layer: 874, inner: NaN, visual: undefined }), 0);
  assert.equal(seenHeight(), 0);
});

test('NOTHING CUT OFF: no painted daily, no daily kit file, places anything by the SCREEN (screen.height · 100lvh); the old stretch is gone', () => {
  assert.ok(!existsSync(new URL('../js/daily/tall.js', import.meta.url)));
  const files = [];
  const walk = d => { for (const e of readdirSync(new URL(`../${d}`, import.meta.url), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (p.endsWith('.js')) files.push(p); } };
  for (const d of ['js/daily', 'js/games/coastclear', 'js/games/password', 'js/games/glow']) walk(d);
  for (const f of [...files, 'css/coastclear.css', 'css/password.css', 'css/glow.css', 'css/daily.css']) {
    const s = code(f);
    assert.ok(!/fillScreen/.test(s), f);
    if (f !== 'js/daily/foot.js') { assert.ok(!/\blvh\b|\d+lvh/.test(s), `${f}: lvh`); assert.ok(!/screen\.height/.test(s), `${f}: screen.height`); }
  }
  // (foot.js reads both for the REPORT only: neither ever reaches a style)
  const F = code('js/daily/foot.js'), styles = [...F.matchAll(/(?:stage|over|root)\.style[^;]*;/g)].map(m => m[0]);
  assert.ok(styles.length >= 3); for (const s of styles) assert.ok(!/screen|lvh/.test(s), s);
});

test('NOTHING CUT OFF: on in the three painted dailies — called once at the mount, undone at the unmount; no frame loop, no import but its colours', () => {
  for (const f of ON) { const s = src(f); assert.equal((s.match(/= keepFoot\(/g) || []).length, 1, f); assert.match(s, /if \(foot\) \{ foot\.off\(\); foot = null; \}/, f); assert.match(s, /foot\.paint\(/, f); assert.match(s, /footColour\('/, f); }
  const s = code('js/daily/foot.js');
  assert.deepEqual([...s.matchAll(/from '([^']+)'/g)].map(m => m[1]), ['./foot-colours.js']); assert.ok(!/requestAnimationFrame|setInterval/.test(s));
  for (const r of [null, undefined, {}, { closest: () => null }]) assert.doesNotThrow(() => { const k = keepFoot(r); k.paint('#fff'); k.off(); });
});

test('THE STRIP\'S COLOUR: every painted picture has its row of colours; the one where the screen cuts it', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(FOOT_COLOURS).map(([g, v]) => [g, Object.keys(v)])), { coastclear: ['night', 'day'], password: ['front-night', 'front-day', 'back-night', 'back-day'], glow: ['night', 'day'] });
  for (const [g, v] of Object.entries(FOOT_COLOURS)) for (const [k, row] of Object.entries(v)) {
    const c = row.split(' '); assert.equal(c.length, 33, `${g} ${k}`); for (const x of c) assert.match(x, /^#[0-9a-f]{6}$/);
    assert.equal(footColour(g, k), c[32]); assert.equal(footColour(g, k, 5000), c[32]); assert.equal(footColour(g, k, 0), c[0]); assert.equal(footColour(g, k, 752), c[2]);
  }
  assert.equal(veiled('#3c143c', [3, 4, 8, 0.58]), '#1b0b1e'); assert.equal(veiled('', [0, 0, 0, 1]), '');
  const css = src('css/glow.css'), veil = src('js/games/glow/daily-run.js');   // (the veil's numbers = the css's own)
  for (const v of ['3, 4, 8, 0.58', '40, 28, 16, 0.42']) { assert.ok(css.includes(`rgba(${v})`), v); assert.ok(veil.includes(`[${v}]`), v); }
  assert.equal(footColour('glow', 'dusk'), ''); assert.equal(footColour('nope', 'day'), '');
});

const app = { iphone: true, standalone: true, sw: 402, sh: 874, vw: 402, inner: 812 };
test('THE PHONE\'S OWN NUMBERS: only an upright iPhone\'s home-screen app, 8 pt or more short', () => {
  assert.equal(shortBy(app), 62); assert.equal(shortBy({ ...app, sw: 430, sh: 932, vw: 430, inner: 873 }), 59); assert.equal(shortBy({ ...app, inner: 874 - FOOT.short }), 8);
  for (const o of [{ inner: 874 }, { inner: 867 }, { standalone: false }, { iphone: false }, { vw: 874 }, { sw: 874, sh: 402, vw: 874 }, { inner: NaN }]) assert.equal(shortBy({ ...app, ...o }), 0, JSON.stringify(o));
  assert.equal(shortBy(), 0);
});

test('THE PHONE\'S OWN NUMBERS: one row in /admin\'s phone reports, readable, nothing about the player', () => {
  const read = { s: 3.1, inner: 812, visual: 812, top: 0, screen: '402 × 874', vh: 812, dvh: 812, svh: 812, lvh: 874, safe: '62 0 34 0', layer: '0 0 402 × 812', game: '0 0 402 × 812' };
  const text = reportText({ gap: 62, ios: '26.1', build: 'abc1234', reads: [read, { ...read, s: 3.9 }], life: { back: 2, backAgo: 40, keyboard: 1 } });
  for (const w of ['62 pt', 'iOS 26.1', 'abc1234', 'innerHeight 812', 'visual 812 + 0', 'screen 402 × 874', 'dvh 812', 'svh 812', 'lvh 874', 'vh 812', 'safe 62 0 34 0', 'at 3.1 s', 'at 3.9 s', 'background: 2 ×, last 40 s ago', 'keyboard shown: 1 ×']) assert.ok(text.includes(w), `${w}\n${text}`);
  assert.match(reportText({ gap: 62 }), /background: no · a keyboard shown: no/);
  assert.deepEqual(cleanReport({ kind: 'shortpage', text }), { kind: 'shortpage', text }); assert.equal(reportRoute({ kind: 'shortpage', text }), 'row');
  assert.equal(groupReports([{ id: 'a', kind: 'shortpage', at: 1, text }])[0].title, 'SHORT PAGE');
  assert.match(src('api/log.js'), /r\.kind === 'shortpage' \? 'short'/, 'its own buckets: it never eats the hang reports\'');
  assert.match(src('js/errlog.js'), /life: pageLife, report: phoneReport/);
});
