// THE LOCKDOWN PASS (Dec 12 — THE SERVER REVIEW's FIX NOW list: Downloads\NEON\reviews\review-dec12.md) — the pure halves.
//   A1 THE /admin HIJACK: a room's game id / phase leave the server only as short plain strings (insights · radio · whos-on); the page
//      writes them as TEXT; h() takes markup ONLY through the code-only [HTML] key and an on… key only as a FUNCTION; /admin + /lab carry a
//      Content-Security-Policy; THE RESET runs only ARMED (RESET_ARMED). The browser proof: tests/integration/e2e-lockdown.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { shortId } from '../js/core/room-logic.js';
import { liveRooms } from '../js/core/insights.js';
import { whosOn } from '../js/core/whos-on.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const PAY = { html: '<img src=x onerror="window.__pwned=1">' };
const live = { online: true, lastSeen: 1, v: 2, c: { c1: true } };

test('A1 — shortId: a short plain string or null (an object, a long / odd string never passes)', () => {
  for (const ok of ['prism', 'overclock', 'holdem', 'r1-reveal', 'play', 'x']) assert.equal(shortId(ok), ok);
  for (const bad of [PAY, ['prism'], 5, true, null, undefined, '', 'Prism', 'a b', '<img>', 'x'.repeat(17), '__proto__']) assert.equal(shortId(bad), null, JSON.stringify(bad));
});

test('A1 — liveRooms (/admin LIVE NOW + STATS): an object game id / phase never leaves the server', () => {
  const rooms = {
    MXSS: { meta: { status: 'playing', createdAt: 1 }, players: { v: { name: 'X' } }, presence: { v: live }, game: { id: PAY, phase: PAY } },
    GOOD: { meta: { status: 'playing', createdAt: 1 }, players: { a: { name: 'A' } }, presence: { a: live }, game: { id: 'prism', phase: { html: 'x' } } },
  };
  const L = liveRooms(rooms, 10);
  for (const r of L.list) {
    assert.ok(r.game === null || typeof r.game === 'string', `game is text or nothing (${JSON.stringify(r.game)})`);
    assert.ok(r.phase === null || typeof r.phase === 'string', `phase is text or nothing (${JSON.stringify(r.phase)})`);
  }
  assert.deepEqual(L.list.map(r => [r.game, r.phase]).sort(), [[null, null], ['prism', null]]);
  assert.deepEqual(L.playing, { prism: 1 });
});

test('A1 — WHO\'S ON: an object game id (or a solo room\'s g) is never handed to the owner\'s list', () => {
  const rooms = {
    MXSS: { meta: { status: 'playing', activeAt: 9 }, players: { v: { pid: 'pV' } }, presence: { v: live }, game: { id: PAY } },
    SOLO: { meta: { status: 'playing', activeAt: 9, settings: { solo: { on: true, g: PAY } } }, players: { s: { pid: 'pS' } }, presence: { s: live } },
  };
  const { rows } = whosOn({ here: {}, rooms, now: 10 });
  for (const r of rows) assert.ok(r.where.g == null || typeof r.where.g === 'string', JSON.stringify(r.where));
});

test('A1 — the radio\'s ROOMS list + the page side: only short strings out, String() in', () => {
  assert.match(read('api/_lib/radio.js'), /game: r\.game \? shortId\(r\.game\.id\) : null/);
  assert.match(read('js/admin/admin.js'), /const gameName = id => String\(/);
  assert.match(read('js/admin/admin.js'), /String\(PHASE\[r\.phase\] \|\| r\.phase \|\| ''\)/);
  assert.match(read('js/admin/stats-view.js'), /const gameName = id => String\(/);
  assert.match(read('js/screens/harbor/radio.js'), /String\(r\.game \|\| 'a game'\)\.toUpperCase\(\)/);
});

// ---- h() (js/ui/dom.js) on a tiny DOM
class El {
  constructor(tag) { this.tagName = tag; this.attrs = {}; this.kids = []; this.dataset = {}; this.className = ''; this.listeners = {}; this.style = { setProperty() {} }; this._html = null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  addEventListener(k, f) { this.listeners[k] = f; }
  append(...c) { this.kids.push(...c); }
  set innerHTML(v) { this._html = String(v); } get innerHTML() { return this._html; }
}
globalThis.Node = globalThis.Node || El;
globalThis.document = globalThis.document || { createElement: t => new El(t), createTextNode: t => ({ text: t }) };
globalThis.window = globalThis.window || globalThis;
try { globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {} }; } catch { /* node's own */ }

test('A1 / B17 — h(): a DATABASE object in second place is never markup or script', async () => {
  const { h, HTML } = await import('../js/ui/dom.js');
  assert.equal(HTML, Symbol.for('ns.html'), 'the key is the shared Symbol (lazy chunks use Symbol.for themselves)');
  const a = h('b', PAY);
  assert.equal(a.innerHTML, null, 'a plain html key is ignored');
  const b = h('b', { onclick: 'window.__pwned=1', onerror: 'x', ONMOUSEOVER: 'y', innerHTML: '<i>', outerHTML: '<i>', srcdoc: '<i>' });
  assert.deepEqual(b.attrs, {}, `no inline handler, no markup attribute (${JSON.stringify(b.attrs)})`);
  assert.deepEqual(b.listeners, {});
  const c = h('i', { [HTML]: '<svg></svg>', 'aria-hidden': 'true' });
  assert.equal(c.innerHTML, '<svg></svg>', 'the code-only key still draws');
  assert.equal(c.attrs['aria-hidden'], 'true');
  const f = () => {}; const d = h('button', { onclick: f });
  assert.equal(d.listeners.click, f, 'a function handler still works');
  const parsed = JSON.parse(JSON.stringify({ [HTML]: '<img>', html: '<img>' }));
  assert.equal(h('b', parsed).innerHTML, null, 'nothing JSON can carry reaches the markup key');
});

test('A1 / B17 — THE SINK GUARD: no h() call in the shipped code passes a plain `html:` key (only [HTML])', () => {
  const bad = [];
  const walk = dir => { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) {
    read(p.replace(/\\/g, '/')).split('\n').forEach((l, i) => { if (!/^\s*\/\//.test(l) && /[{,]\s*html\s*:/.test(l)) bad.push(`${p}:${i + 1}`); });
  } } };
  walk('js');
  assert.deepEqual(bad, [], `plain html keys:\n  ${bad.join('\n  ')}`);
});

test('A1 / B17 — /admin + /lab carry a Content-Security-Policy before any script, no inline script, no inline handler', () => {
  for (const f of ['admin.html', 'lab.html']) {
    const s = read(f);
    const m = s.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    assert.ok(m, `${f}: the CSP meta`);
    assert.ok(s.indexOf(m[0]) < s.indexOf('<script'), `${f}: the CSP comes before the first script`);
    const csp = m[1];
    assert.match(csp, /script-src 'self' [^;]*;/);
    assert.ok(!/script-src[^;]*'unsafe-inline'/.test(csp) && !/'unsafe-eval'/.test(csp), `${f}: no unsafe-inline / unsafe-eval for scripts`);
    assert.match(csp, /object-src 'none'/); assert.match(csp, /base-uri 'none'/);
    assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(s), `${f}: no inline <script>`);
    assert.ok(!/\son[a-z]+="/.test(s), `${f}: no inline handler attribute`);
  }
});

test('A1 fix 4 — THE RESET runs only ARMED (RESET_ARMED=1 on the deployment)', async () => {
  const src = read('api/_lib/reset.js');
  assert.match(src, /export const resetArmed = \(\) => process\.env\.RESET_ARMED === '1';/);
  assert.match(src, /if \(!resetArmed\(\)\) throw new ApiError\(403, 'reset_disarmed'/);
  assert.ok(src.indexOf("if (!resetArmed())") < src.indexOf('// 1. THE BACKUP'), 'refused before the backup is written');
});

test('A1 — rules: game/id + game/phase take a short string only', () => {
  const R = JSON.parse(read('database.rules.json')).rules.rooms.$code.game;
  for (const k of ['id', 'phase']) assert.equal(R[k]['.validate'], "newData.isString() && newData.val().matches(/^[a-z0-9-]{1,16}$/)");
});

test('A3 GHOST SEATS — the paid count = the DISTINCT PROFILES among the real names (a seat with no profile never counts; one profile once)', async () => {
  const { countReal, realPlayers } = await import('../api/report.js');
  const names = ['me', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7'];
  const seated = Object.fromEntries(names.map(u => [u, { name: u }]));
  assert.equal(realPlayers(names, seated, {}).length, 8, 'seated: 8 (the old count)');
  assert.equal(countReal(names, seated, {}, { me: 'pME' }), 1, 'one profile + 7 ghost seats = ONE real player (a solo run, never an 8-player win)');
  assert.equal(countReal(names, seated, {}, { me: 'pME', g1: 'pME', g2: 'pME' }), 1, 'one profile on three devices counts once');
  assert.equal(countReal(['me', 'you', 'left'], { me: 1, you: 1 }, { left: true }, { me: 'pA', you: 'pB', left: 'pC' }), 3, 'a leaver the server knows still counts');
  assert.equal(countReal(['me', 'you'], { me: 1 }, {}, { me: 'pA', you: 'pB' }), 1, 'a profile with no seat and no proof does not');
  const rep = read('api/report.js');
  assert.match(rep, /const real = countReal\(named\.filter\(playedIt\), players, known, namedPids\);/);
  const st = read('api/_lib/holdem-store.js');
  assert.match(st, /const realN = new Set\(Object\.keys\(ex\.rows\)\.map\(u => pids\[u\]\)\.filter\(Boolean\)\)\.size;\n  if \(realN < 2\) return 'skipped';/, "the dealer's count: profiles dealt in");
});
