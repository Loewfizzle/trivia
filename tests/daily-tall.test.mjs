// THE SHORT PAGE (COAST CLEAR — THREE FIXES, Dec 23 — docs/coastclear.md "THE SHORT PAGE"; js/daily/tall.js): the rule + where it is switched on.
// The boxes, the pixels, the taps, the way back: tests/integration/daily-tall.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { shortPage, fillScreen, TALL } from '../js/daily/tall.js';

const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const app = { iphone: true, standalone: true, sw: 402, sh: 874, vw: 402, bottom: 812, st: 62 };

test('THE SHORT PAGE: Ben\'s phone — 62 pt short; the 59 pt phone; a full page = nothing', () => {
  assert.equal(shortPage(app), 62);
  assert.equal(shortPage({ ...app, sw: 430, sh: 932, vw: 430, bottom: 873, st: 59 }), 59);
  assert.equal(shortPage({ ...app, bottom: 874 }), 0);
  assert.equal(shortPage({ ...app, bottom: 874 - TALL.min + 1 }), 0, 'a rounding is not a strip');
});

test('THE SHORT PAGE: never a browser tab, another device, a turned phone, a page under no status bar, an odd number', () => {
  for (const o of [{ standalone: false }, { iphone: false }, { st: 0 }, { vw: 812 }, { sw: 874, sh: 402, vw: 874 }, { bottom: 400 }, { bottom: 900 }, { bottom: NaN }]) assert.equal(shortPage({ ...app, ...o }), 0, JSON.stringify(o));
  assert.equal(shortPage(), 0);
});

test('THE SHORT PAGE: outside a daily\'s run it is a no-op — nothing thrown, a way back all the same', () => {
  for (const r of [null, undefined, {}, { closest: () => null }]) assert.doesNotThrow(() => fillScreen(r)());
});

test('THE SHORT PAGE: a module of its own — no import at all (never JAYWALK\'s cartridge, never a boot module), no frame loop', () => {
  const s = src('js/daily/tall.js').replace(/^\s*\/\/.*$/gm, '');
  assert.ok(!/\bimport\b/.test(s)); assert.ok(!/requestAnimationFrame|setInterval/.test(s));
  assert.ok(!/['"/]tall\.js/.test(src('js/screens/daily.js')), 'the daily screen (every daily) does not switch it on');
});

const ON = ['js/games/coastclear/view.js', 'js/games/glow/daily-run.js', 'js/games/password/view.js'];   // THE LIST: who fills the screen
test('THE SHORT PAGE: on in these dailies only — called once at the mount, undone at the unmount', () => {
  for (const f of ON) { const s = src(f); assert.equal((s.match(/= fillScreen\(/g) || []).length, 1, f); assert.match(s, /if \(offTall\) \{ offTall\(\); offTall = null; \}/, f); assert.match(s, /from '\.\.\/\.\.\/daily\/tall\.js'/, f); }
  const all = []; const walk = d => { for (const e of readdirSync(new URL(`../${d}`, import.meta.url), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (p.endsWith('.js') && /daily\/tall\.js['"]/.test(src(p))) all.push(p); } };
  walk('js'); assert.deepEqual(all.sort(), [...ON].sort());
});
