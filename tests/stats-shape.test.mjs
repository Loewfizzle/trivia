// THE TWO GIFTS PASS (the owner's iPhone, Dec 10 7:41 pm — ☰ STATS: "Couldn't read the numbers (undefined is not an object (evaluating
// 'L.rows.slice'))", the whole sheet dead): the Realtime Database drops an EMPTY array when it stores the snapshot, so a daily nobody played
// today (GLOW WORDS, live since Dec 10) came back { n: 0 } with no rows. Both ends fixed: js/core/stats-shape.js puts every list back (the server's
// stored copy + the phone), and each block of the sheet is its own boundary (one bad block → its own small line; the rest shows).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sheetShape, listOf } from '../js/core/stats-shape.js';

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
// the owner's case: a quiet morning — stored, its empty lists dropped (CITY PASS 3: THE DAILIES OUT — an OLDER copy's daily + who are ignored)
const stored = () => ({
  // (S as stored on a quiet morning: today's games map + every empty list dropped; the heat map's rows of zeros survive)
  S: { games: { all: { sideways: 4 } }, players: { topAll: [{ pid: 'p1', n: 'BEN', x: 100 }], newByWeek: [{ wk: '2026-12-07', n: 3 }] }, totals: { players: 10, played: 8 }, times: { days: 30, max: 0, grid: Array.from({ length: 7 }, () => Array(24).fill(0)) }, today: {} },
  daily: { dailies: [{ id: 'glow', name: 'GLOW WORDS' }, { id: 'password', name: 'THE PASSWORD', days: [{ day: '2026-12-10', started: 2, finished: 1 }] }] },
  who: { day, days: 7, dailies: [{ id: 'glow', name: 'GLOW WORDS', today: { n: 0 }, week: { n: 0 } }, { id: 'password', name: 'THE PASSWORD', today: { n: 1, rows: { 0: { i: 0, at: 1, d: day, s: 3 } } }, week: { n: 1, rows: [{ i: 0, at: 1, d: day, s: 3 }] } }] },
  week: [{ d: '2026-12-10', visits: 3, games: 2 }],
});

test('THE STORED COPY: every list the sheet reads is put back — a dropped empty list → [], an array with holes (an object) → in order', () => {
  const X = sheetShape(stored());
  assert.deepEqual(X.spotted, undefined, 'a field it never had stays absent');
  assert.deepEqual(X.S.games.today, {}, 'a dropped empty map comes back {}');
  assert.deepEqual(X.S.players.topWeek, [], 'a dropped player list comes back []');
  assert.deepEqual(listOf({ 2: 'c', 0: 'a', 1: 'b' }), ['a', 'b', 'c']);
  assert.equal(sheetShape(null), null);
});

test('☰ STATS renders from that stored copy — never "Couldn\'t read the numbers"; THE DAILIES OUT (CITY PASS 3): an older copy\'s dailies never show', async () => {
  const V = await import('../js/admin/stats-view.js');
  let sheet = null;
  const openSheet = o => (sheet = o, { close() {} });
  const api = async () => ({ ...stored(), at: Date.now(), cached: true });
  V.openStatsSheet({ api, openSheet });
  await new Promise(r => setTimeout(r, 30));
  const body = sheet.body[1], text = body.textContent;
  assert.doesNotMatch(text, /Couldn.t read the numbers/, 'the sheet is alive');
  assert.equal((text.match(/GLOW WORDS/g) || []).length, 1, 'GLOW WORDS once: the any-time game\'s row in Games played, never its daily'); assert.doesNotMatch(text, /THE PASSWORD|The dailies|finish rate|Nobody has played it/, 'no dailies block, no empty heading');
  assert.match(text, /Matches per day/); assert.match(text, /Most active players/); assert.match(text, /Games played/);
  assert.doesNotMatch(text, /Couldn.t read this part/, 'no block broke');
});

test('ONE BAD BLOCK NEVER KILLS THE SHEET: a block that throws renders its own line, the rest still shows', async () => {
  const V = await import('../js/admin/stats-view.js');
  const bad = V.part('the dailies', () => { throw new TypeError("undefined is not an object (evaluating 'L.rows.slice')"); });
  assert.match(bad.textContent, /Couldn.t read this part \(the dailies\) — the rest is fine\./);
  const src = readFileSync(new URL('../js/admin/stats-view.js', import.meta.url), 'utf8');
  for (const b of ['tiles', 'matches per day', 'games', 'times', 'players', 'the week']) assert.ok(src.includes(`part('${b}', () =>`), `the sheet's ${b} block has its boundary`);
  assert.ok(!src.includes("part('the dailies'") && !/function (whoBlock|dailiesBlock)\b/.test(src), 'THE DAILIES OUT (CITY PASS 3): no block, no builder');
  assert.match(src, /export function dailyChart\(/, '/admin\'s own THE DAILIES chart stays');
  assert.match(src, /return \[part\('games', \(\) => gamesBlock\(S, O\)\), part\('players'/, '/admin\'s STATS blocks too');
  assert.match(readFileSync(new URL('../api/admin.js', import.meta.url), 'utf8'), /return \{ \.\.\.sheetShape\(cur\.data\), at: cur\.at, cached: true \};/, 'the server puts the lists back before its stored copy leaves');
});

// ---- CITY PASS 3 (the owner, Dec 20 — the inbox's 11:12 + 11:15 am): THE DAILIES OUT · PLAYERS AS PLAIN ROWS · TAP A PLAYER · THREE RANGES
test('CITY PASS 3 — the server\'s ranges: a week bar = its seven day bars (calendar Mondays), a month bar, the FIRST counted day; each listed player\'s games for its OWN tab', async () => {
  const { summarize, mondayOf, RANGE_WEEKS, RANGE_MONTHS } = await import('../js/core/insights.js');
  const NOW = Date.UTC(2026, 11, 20, 18);   // (Sun Dec 20, 1 pm NY)
  const m = (at, g, pids) => ({ st: 'done', at, g, o: Object.fromEntries(pids.map(p => [p, {}])) });
  const results = { a: m(Date.UTC(2026, 9, 18, 18), 'prism', ['p1']), b: m(Date.UTC(2026, 11, 14, 18), 'holdem', ['p1', 'p2']), c: m(Date.UTC(2026, 11, 20, 15), 'holdem', ['p1']), d: m(Date.UTC(2026, 11, 20, 16), 'sideways', ['p1']), e: m(Date.UTC(2026, 11, 20, 17), 'holdem', ['p2']) };
  const S = summarize({ results, profiles: { p1: { n: 'ALICE', t: 12, x: 50 }, p2: { n: 'BO', t: 7, x: 90 } }, now: NOW });
  const G = S.games;
  assert.equal(G.first, 'd20261018', 'the first counted match\'s day');
  assert.equal(G.weekly.length, RANGE_WEEKS); assert.equal(G.monthly.length, RANGE_MONTHS);
  assert.equal(G.weekly.at(-1).k, 'd20261214', 'this week = its Monday (Dec 14)');
  assert.equal(G.weekly.at(-1).n, G.daily.filter(d => mondayOf(d.k) === 'd20261214').reduce((a, d) => a + d.n, 0), 'a week bar = the sum of its day bars');
  assert.equal(G.weekly.at(-1).n, 4);
  assert.deepEqual(G.monthly.slice(-3).map(x => [x.k, x.n]), [['m202610', 1], ['m202611', 0], ['m202612', 4]]);
  const P = S.players;
  assert.deepEqual(P.topToday.map(p => [p.n, p.n_matches, p.pg]), [['ALICE', 2, { holdem: 1, sideways: 1 }], ['BO', 1, { holdem: 1 }]], 'today\'s games');
  assert.deepEqual(P.topAll.find(p => p.n === 'ALICE').pg, { prism: 1, holdem: 2, sideways: 1 }, 'all time');
  assert.deepEqual(P.topXp.map(p => [p.n, p.pg]), [['BO', { holdem: 2 }], ['ALICE', { prism: 1, holdem: 2, sideways: 1 }]], 'XP: all-time games');
  for (const L of [P.topToday, P.topWeek, P.topAll, P.topXp]) for (const p of L) assert.equal(Object.values(p.pg).reduce((a, n) => a + n, 0), p.n_matches, 'the games add up to the count');
});

test('CITY PASS 3 — the phone\'s range bars: nothing before the first counted match (never a fake zero); the tap box words; a player\'s games biggest first', async () => {
  const V = await import('../js/admin/stats-view.js');
  const G = { first: 'd20261018', daily: [{ k: 'd20261121', n: 3 }, { k: 'd20261122', n: 0 }], weekly: [{ k: 'd20261005', n: 0 }, { k: 'd20261012', n: 1 }, { k: 'd20261019', n: 40 }], monthly: [{ k: 'm202609', n: 0 }, { k: 'm202610', n: 13 }, { k: 'm202611', n: 1730 }] };
  assert.deepEqual(V.rangeBars(G, '30').map(d => d.k), ['d20261121', 'd20261122'], 'inside the history: every day, zeros too');
  assert.deepEqual(V.rangeBars(G, '6m').map(d => d.k), ['d20261012', 'd20261019'], 'the week before the first match\'s week is not drawn');
  assert.deepEqual(V.rangeBars(G, '1y').map(d => d.k), ['m202610', 'm202611']);
  assert.deepEqual(V.rangeBars({ ...G, first: null }, '1y'), [], 'no counted match at all = no bars');
  assert.equal(V.rangeBars({ daily: G.daily }, '30').length, 2, 'an older copy without `first`: the bars as they are');
  assert.equal(V.barWords('30', { k: 'd20261117', n: 84 }).tip, 'NOV 17 · 84 MATCHES');
  assert.equal(V.barWords('30', { k: 'd20261117', n: 1, p: 1 }).tip, 'NOV 17 · 1 MATCH · 1 PLAYER');
  assert.equal(V.barWords('6m', { k: 'd20261116', n: 412 }).tip, 'WEEK OF NOV 16 · 412 MATCHES');
  assert.deepEqual(V.barWords('1y', { k: 'm202611', n: 1730 }), { label: 'NOV', tip: 'NOV · 1,730 MATCHES' });
  assert.deepEqual(V.RANGES.map(r => r.l), ['30 days', '6 months', '1 year'], 'the default first');
  assert.deepEqual(V.gamesOf({ pg: { holdem: 2, sideways: 5, prism: 2, jaywalk: 0 } }).map(g => [g.name, g.n]), [['SIDEWAYS', 5], ['HOLD\'EM', 2], ['PRISM DROP', 2]], 'biggest first, ties by name, none at 0');
  assert.deepEqual(V.gamesOf({}), []);
});

test('CITY PASS 3 — the sheet\'s player lists are PLAIN ROWS (name#tag · the count — no slim card / still); a row opens IN PLACE; the dailies out', async () => {
  const V = await import('../js/admin/stats-view.js');
  let sheet = null;
  const X = stored();
  X.S.players.topToday = [{ pid: 'p1', n: 'MAXIMILIANOS-THE-GREAT', t: 4821, n_matches: 7, pg: { sideways: 5, holdem: 2 } }];
  V.openStatsSheet({ api: async () => ({ ...X, at: Date.now(), cached: true }), openSheet: o => (sheet = o, { close() {} }) });
  await new Promise(r => setTimeout(r, 30));
  const text = sheet.body[1].textContent;
  assert.match(text, /MAXIMILIANOS-THE-GREAT #4821 7 matches/, 'the name + the player number, the count');
  assert.match(text, /MATCHES BY GAME · TODAY SIDEWAYS 5 HOLD'EM 2/, 'its games (hidden until tapped), the tab in view, biggest first');
  const src = readFileSync(new URL('../js/admin/stats-view.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /strip-board|stripFor|wo-card|fillWhenSized|SHOW ALL/, 'no slim cards, no stills, no fold on the sheet');
  assert.match(src, /'data-press': true, 'aria-expanded': 'false'/, 'THE TAP WATCH: a data-press row');
  const toggle = /row\.addEventListener\('click', \(\) => \{([\s\S]*?)\n {6}\}\);/.exec(src)[1];
  assert.doesNotMatch(toggle, /replaceChildren|draw\(|paint\(/, 'the open / close flips in place — nothing re-rendered under a finger');
  assert.match(src, /onPick: v => \{ view\.range = v; T\.set\(v\); draw\(\); \}/, 'a range pick redraws only its chart, the tabs set in place');
});

test('CITY PASS 3 — /admin\'s STATS blocks (the same builder): MATCHES PER DAY carries the three ranges, 30 DAYS first; /admin\'s own player list untouched', async () => {
  const V = await import('../js/admin/stats-view.js');
  const X = sheetShape(stored());
  X.S.games.first = 'd20261018';
  const blocks = V.statsBlocks(X.S, { view: { games: '30', players: 'all' } });
  const text = blocks.map(b => b.textContent).join(' ');
  assert.match(text, /Matches per day 30 days 6 months 1 year/);
  // (/admin's player rows draw avatars — not in this small DOM; its builder is pinned by source below)
  const src = readFileSync(new URL('../js/admin/stats-view.js', import.meta.url), 'utf8');
  assert.match(src, /part\('players', \(\) => playersBlock\(S, O\)\)/, '/admin keeps its own rows (avatar · emblem · the player\'s page)');
});
