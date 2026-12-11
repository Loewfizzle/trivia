// THE TWO GIFTS PASS (the owner's iPhone, Dec 10 7:41 pm — ☰ STATS: "Couldn't read the numbers (undefined is not an object (evaluating
// 'L.rows.slice'))", the whole sheet dead): the Realtime Database drops an EMPTY array when it stores the snapshot, so a daily nobody played
// today (GLOW WORDS, live since Dec 10) came back { n: 0 } with no rows. Both ends fixed: js/core/stats-shape.js puts every list back (the server's
// stored copy + the phone), and each block of the sheet is its own boundary (one bad block → its own small line; the rest shows).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sheetShape, whoList, listOf } from '../js/core/stats-shape.js';

// ---- a small DOM: enough for the sheet's builders (h(), the neon tabs, text, classes, styles, listeners)
class Node0 {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.children = []; this.childNodes = this.children; this.attrs = {}; this.dataset = {}; this.className = ''; this.hidden = false; this._text = '';
    const self = this; this.style = { setProperty(k, v) { this[k] = v; }, removeProperty() {} };
    this.classList = { add: (...c) => { const s = new Set(self.className.split(' ').filter(Boolean)); c.forEach(x => s.add(x)); self.className = [...s].join(' '); }, remove: (...c) => { self.className = self.className.split(' ').filter(x => !c.includes(x)).join(' '); }, contains: c => self.className.split(' ').includes(c), toggle: (c, on) => { (on ?? !self.classList.contains(c)) ? self.classList.add(c) : self.classList.remove(c); } }; }
  append(...k) { for (const c of k) if (c != null) this.children.push(typeof c === 'object' ? c : new Text0(String(c))); }
  appendChild(c) { this.append(c); return c; }
  prepend(...k) { this.children.unshift(...k.filter(c => c != null)); }
  replaceChildren(...k) { this.children.length = 0; this.append(...k); }
  setAttribute(k, v) { this.attrs[k] = v; } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; }
  addEventListener() {} removeEventListener() {} querySelector() { return null; } querySelectorAll() { return []; } closest() { return null; }
  getBoundingClientRect() { return { x: 0, y: 0, width: 0, height: 0, left: 0, top: 0, right: 0, bottom: 0 }; }
  get isConnected() { return false; } get firstChild() { return this.children[0] || null; } get parentElement() { return null; }
  set textContent(v) { this.children.length = 0; this._text = String(v); } get textContent() { return this._text + this.children.map(c => c.textContent).join(' '); }
  set innerHTML(v) { this._text = String(v); }
}
class Text0 { constructor(t) { this.nodeType = 3; this.nodeValue = t; } get textContent() { return this.nodeValue; } }
globalThis.Node = Node0;
globalThis.document = globalThis.document || { createElement: t => new Node0(t), createElementNS: (_, t) => new Node0(t), createTextNode: t => new Text0(t), querySelector: () => null, querySelectorAll: () => [], head: new Node0('head'), body: new Node0('body'), addEventListener() {}, removeEventListener() {}, documentElement: new Node0('html') };
globalThis.window = globalThis.window || globalThis;
if (!globalThis.document.styleSheets) globalThis.document.styleSheets = [];
globalThis.location = globalThis.location || new URL('http://localhost:5173/');
try { globalThis.navigator = globalThis.navigator || {}; } catch { /* node's own */ }
globalThis.sessionStorage = globalThis.sessionStorage || { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (f => setTimeout(f, 0));
try { globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {} }; } catch { /* fine */ }

const day = 'd20261210';
// the owner's case: GLOW WORDS (live today) nobody played today or this week — stored, its empty lists dropped; the faces dropped too
const stored = () => ({
  // (S as stored on a quiet morning: today's games map + every empty list dropped; the heat map's rows of zeros survive)
  S: { games: { all: { sideways: 4 } }, players: { topAll: [{ pid: 'p1', n: 'BEN', x: 100 }], newByWeek: [{ wk: '2026-12-07', n: 3 }] }, totals: { players: 10, played: 8 }, times: { days: 30, max: 0, grid: Array.from({ length: 7 }, () => Array(24).fill(0)) }, today: {} },
  daily: { dailies: [{ id: 'glow', name: 'GLOW WORDS' }, { id: 'password', name: 'THE PASSWORD', days: [{ day: '2026-12-10', started: 2, finished: 1 }] }] },
  who: { day, days: 7, dailies: [{ id: 'glow', name: 'GLOW WORDS', today: { n: 0 }, week: { n: 0 } }, { id: 'password', name: 'THE PASSWORD', today: { n: 1, rows: { 0: { i: 0, at: 1, d: day, s: 3 } } }, week: { n: 1, rows: [{ i: 0, at: 1, d: day, s: 3 }] } }] },
  week: [{ d: '2026-12-10', visits: 3, games: 2 }],
});

test('THE STORED COPY: every list the sheet reads is put back — a daily nobody played ({ n: 0 }, no rows) → rows [], an array with holes (an object) → in order', () => {
  const X = sheetShape(stored());
  assert.deepEqual(X.who.dailies[0].today, { n: 0, rows: [] });
  assert.deepEqual(X.who.dailies[0].week, { n: 0, rows: [] });
  assert.equal(X.who.dailies[1].today.rows.length, 1, 'an array stored as an object comes back an array');
  assert.deepEqual(X.who.faces, [], 'the faces too');
  assert.deepEqual(X.daily.dailies[0].days, [], 'a daily with no days yet');
  assert.deepEqual(X.spotted, undefined, 'a field it never had stays absent');
  assert.deepEqual(X.S.games.today, {}, 'a dropped empty map comes back {}');
  assert.deepEqual(X.S.players.topWeek, [], 'a dropped player list comes back []');
  assert.deepEqual(whoList(undefined), { n: 0, rows: [] });
  assert.deepEqual(whoList({ n: 0, rows: [{ i: 1 }] }), { n: 1, rows: [{ i: 1 }] }, 'n never under the rows kept');
  assert.deepEqual(listOf({ 2: 'c', 0: 'a', 1: 'b' }), ['a', 'b', 'c']);
  assert.equal(sheetShape(null), null);
});

test('☰ STATS renders from that stored copy — TODAY + THIS WEEK of a daily nobody played; never "Couldn\'t read the numbers"', async () => {
  const V = await import('../js/admin/stats-view.js');
  let sheet = null;
  const openSheet = o => (sheet = o, { close() {} });
  const api = async () => ({ ...stored(), at: Date.now(), cached: true });
  V.openStatsSheet({ api, openSheet });
  await new Promise(r => setTimeout(r, 30));
  const body = sheet.body[1], text = body.textContent;
  assert.doesNotMatch(text, /Couldn.t read the numbers/, 'the sheet is alive');
  assert.match(text, /GLOW WORDS/);
  assert.match(text, /Nobody has played it today yet\./, 'TODAY: the empty daily says so');
  assert.doesNotMatch(text, /Couldn.t read this part/, 'no block broke');
});

test('ONE BAD BLOCK NEVER KILLS THE SHEET: a block that throws renders its own line, the rest still shows', async () => {
  const V = await import('../js/admin/stats-view.js');
  const bad = V.part('the dailies', () => { throw new TypeError("undefined is not an object (evaluating 'L.rows.slice')"); });
  assert.match(bad.textContent, /Couldn.t read this part \(the dailies\) — the rest is fine\./);
  const src = readFileSync(new URL('../js/admin/stats-view.js', import.meta.url), 'utf8');
  for (const b of ['tiles', 'matches per day', 'the dailies', 'games', 'times', 'players', 'the week']) assert.ok(src.includes(`part('${b}', () =>`), `the sheet's ${b} block has its boundary`);
  assert.match(src, /return \[part\('games', \(\) => gamesBlock\(S, O\)\), part\('players'/, '/admin\'s STATS blocks too');
  assert.match(readFileSync(new URL('../api/admin.js', import.meta.url), 'utf8'), /return \{ \.\.\.sheetShape\(cur\.data\), at: cur\.at, cached: true \};/, 'the server puts the lists back before its stored copy leaves');
});
