// FREEFALL DAILY B — THE TICKET + THE GAUNTLET + THE SHARE + GOES LIVE (docs/games/plan.md "FREEFALL — DAILY B"; the pass log:
// docs/games/passes/freefall-daily-b.md). PURE.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { TICKET_ART, TICKET_INK, TICKET_PATHS, scaleD } from '../js/daily/ticket-art.js';
import { ticketState, shareTodayLine, GAUNTLET, GAUNTLET_DONE } from '../js/daily/today-logic.js';
import { planToday, drawToday } from '../js/daily/share-today.js';
import * as FFS from '../js/games/freefall/daily-share.js';
import { shareOf } from '../api/_lib/freefall-tries.js';
import { MARKS } from '../js/core/marks.js';
import { DAILIES } from '../js/config.js';
import { META } from '../js/games/metas.js';
import { rowOpenOn, schedOf, goLiveDay, nextLiveDay } from '../js/core/daily.js';
import { displayOf, achDisplayOf } from '../api/_lib/catalog.js';
import { dayNum, dayOf } from '../js/core/streak.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const row = DAILIES.find(d => d.id === 'freefall');
const S = f => f * 1e5 + 90000;
const lineOf = (id, s) => META.freefall.scoreLine(s);

test('THE INKS — night #ffa53a · day AMBER #c46c00 (not yellow: its green well under its red; far from the gold foil at night)', () => {
  assert.deepEqual(TICKET_INK.freefall, { night: '#ffa53a', day: '#c46c00' });
});

test('THE MARK — FREEFALL\'s neon mark D as the ticket art: every tube in its own colour + width, the ball\'s day outline under it, ARCS scaled without their flags', () => {
  const art = TICKET_ART.freefall;
  assert.match(art, /class="mk-svg"/);
  for (const t of MARKS.freefall.tubes) { assert.ok(art.includes(`--mc:${t.col};--md:${t.col}`), `${t.col} keeps its colour by day`); if (t.w) assert.ok(art.includes(`--msw:${Math.round(t.w * 0.243 * 100) / 100}`)); }
  assert.ok(art.includes('class="mo"') && art.includes('--md:#f0453c'), 'the ball\'s day outline');
  assert.equal(scaleD('M4 62 A46 14 0 0 1 96 62', 0.24), 'M0.96 14.88 A11.04 3.36 0 0 1 23.04 14.88');
  assert.equal(scaleD('M10 20 L30 40 Z', 0.24), 'M2.4 4.8 L7.2 9.6 Z', 'a plain path as before');
  assert.equal((TICKET_PATHS.freefall.match(/<path /g) || []).length, MARKS.freefall.tubes.length + 1);
  assert.ok(!/NaN|undefined/.test(art));
  const css = read('css/daily.css');
  assert.match(css, /\.dy-art \.mk-svg \.mo, \.dy-sec-art \.mk-svg \.mo \{ display: none; \}/); assert.match(css, /body\[data-look="day"\] \.dy-art \.mk \.mo/);
});

test('THE TICKET — JAYWALK\'s 3-try words exactly: hook · DAILY BEST · LAST TRY · TRY AGAIN + n TRIES LEFT · ADMITTED only with no try left', () => {
  const d = { id: 'freefall', hook: row.hook, tries: row.tries, allDay: row.allDay, measure: row.measure, holds: row.holds };
  const T = (t, left) => ({ freefall: { used: t.length, left, tries: t } });
  const best = { freefall: { best: { s: S(156), day: 'd1' }, newBest: false } };
  assert.deepEqual(ticketState({ day: 'd2' }, d, { lineOf }), { st: 'waiting', line: { text: 'Three tries.' }, act: 'PLAY' });
  assert.deepEqual(ticketState({ day: 'd2', best }, d, { lineOf }).line, { text: 'DAILY BEST · 156 FLOORS', best: true });
  const one = ticketState({ day: 'd2', best, mine: { freefall: S(84) }, tries: T([{ i: 0, f: 84 }], 2) }, d, { lineOf });
  assert.deepEqual([one.st, one.result, one.line.text, one.act, one.under], ['between', 'LAST TRY · 84 FLOORS', 'DAILY BEST · 156 FLOORS', 'TRY AGAIN', '2 TRIES LEFT']);
  const two = ticketState({ day: 'd2', best, mine: { freefall: S(84) }, tries: T([{ i: 0, f: 84 }, { i: 1, f: 1 }], 1) }, d, { lineOf, done: true });
  assert.deepEqual([two.result, two.act, two.under], ['LAST TRY · 1 FLOOR', 'TRY AGAIN', '1 TRY LEFT'], 'allDay: a DONE tap is ignored');
  const held = ticketState({ day: 'd2', best, mine: { freefall: S(84) }, tries: T([{ i: 0, f: 84 }, { i: 1, open: 1, hl: 2 }], 1) }, d, { lineOf });
  assert.equal(held.act, 'RESUME', 'a paused try');
  const done = ticketState({ day: 'd2', best, mine: { freefall: S(84) }, tries: T([{ i: 0, f: 84 }, { i: 1, f: 40 }, { i: 2, f: 61 }], 0), place: { freefall: { p: 2, n: 5 } } }, d, { lineOf });
  assert.deepEqual([done.st, done.result, done.line.text, done.act], ['done', '84 FLOORS', '2ND OF 5 PLAYERS', null]);
  // the very same states JAYWALK's ticket gives
  const jw = ticketState({ day: 'd2', mine: { jaywalk: 1 }, tries: { jaywalk: { used: 1, left: 2, tries: [{ i: 0, l: 84 }] } } }, { id: 'jaywalk', tries: 3, allDay: true, measure: 'lanes' }, { lineOf: () => '84 LANES' });
  assert.deepEqual([jw.st, jw.act, jw.under, jw.result], [one.st, one.act, one.under, 'LAST TRY · 84 LANES']);
});

test('SIX TICKETS — the list says is-six from 6 rows (the compact step); the FIT checks run six at 375 / 390 / 430', () => {
  assert.equal(DAILIES.length, 10);   // (BORDERLINE DAILY A: ten, still OFF; it shares FREEFALL's slot · GLOW WORDS DAILY A: seven rows · THE SIDEWAYS DAILY A: eight · BREACH P4a: nine — but each PAIR shares ONE slot, so a day never lists more than six)
  assert.deepEqual(DAILIES.filter(d => Array.isArray(d.days)).map(d => [d.id, d.days.length]), [['coastclear', 4], ['glow', 3], ['drop', 4], ['sideways', 3]]);
  assert.match(read('js/screens/daily.js'), /rows\.length >= 6 \? '\.is-six' : ''/);
  assert.match(read('css/daily.css'), /\.dy-rows\.is-six \.dy-ticket \{ min-height: \d+px; \}/);
  assert.match(read('tests/integration/kit/daily-fit.mjs'), /querySelectorAll\('\.dy-ticket'\)\.length === 6/);
});

test('THE GAUNTLET — every player-visible word; the stored ids + code names stay; OVERCLOCK\'s MIND GAUNTLET untouched', () => {
  assert.equal(GAUNTLET, 'THE GAUNTLET'); assert.equal(GAUNTLET_DONE, 'GAUNTLET CLEARED');
  assert.equal(achDisplayOf(['the-triple'])['the-triple'].name, 'THE GAUNTLET');
  const t = { dailies: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], mine: { a: 1, b: 2 } };
  assert.match(shareTodayLine(t, (id, s) => String(s)), / · GAUNTLET CLEARED · /); assert.match(shareTodayLine({ ...t, mine: { a: 1 } }, (id, s) => String(s)), / · 1 of 2 · /);
  // no 'SWEEP' / 'SWEPT' inside a STRING of a file that writes the dailies' words (comments + code names are free)
  const strings = src => (src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1').match(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g) || []);
  const files = ['js/screens/daily.js', 'js/daily/today-logic.js', 'js/core/progress.js', 'js/daily/share-today.js', 'js/daily/end-sheet.js', 'js/admin/admin.js', 'api/_lib/catalog.js', ...readdirSync(new URL('../js/daily/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => `js/daily/${f}`)];
  for (const f of files) for (const s of strings(read(f))) assert.ok(!/\bTHE SWEEP\b|\bSWEPT\b|The sweep\b/.test(s), `${f}: ${s.slice(0, 80)}`);
  assert.match(read('api/_lib/lab-text.js'), /"emb-stars": \{ "name": "THE GAUNTLET"/);
  assert.match(read('js/games/metas.js') + read('js/config.js'), /MIND GAUNTLET/, 'OVERCLOCK\'s tag');
});

test('PERFECT WEEK — "5 Gauntlets in one week." on the card and the achievement; no "seven days" of dailies anywhere', () => {
  assert.match(JSON.stringify(displayOf(['card-perfect-week'])), /5 Gauntlets in one week\./);
  for (const f of ['api/_lib/catalog.js', 'api/_lib/lab-text.js', 'js/vault/catalog.js', 'js/fx/dm-cards.js', 'js/fx/dm-specs.js']) assert.ok(!/Seven days\. Every daily|SWEEP seven days|SWEEP 7 days|the seven days/i.test(read(f)), f);
  assert.match(read('api/_lib/catalog.js'), /A\('perfect-week', 'PERFECT WEEK', 'dailies', 'card-perfect-week', '5 Gauntlets in one week\.'/);
});

test('THE SHARE — the section\'s inputs cleaned (spoiler-free), the words, THREE DEPTH BARS: the best full width + lit, the others by their floors, an unplayed try empty', () => {
  const I = FFS.ffInputs({ t: [84, 137, null], m: [0, 0, 0], b: 1, nb: 1, day: 'd20261129', seed: 'x', log: 'y' });
  assert.deepEqual(I, { t: [84, 137, null], b: 1, nb: true, day: 'd20261129' });
  assert.equal(FFS.NAME, 'FREEFALL');
  assert.equal(FFS.floorsLine(FFS.bestFloors(I)), '137 FLOORS'); assert.equal(FFS.statOf(I), 'BEST OF 3 · NEW DAILY BEST'); assert.equal(FFS.statOf({ ...I, nb: false }), 'BEST OF 3');
  const B = FFS.barsOf(I, 640);
  assert.deepEqual(B.map(b => b.kind), ['try', 'best', 'empty']);
  assert.equal(B[1].len, 640); assert.ok(Math.abs(B[0].len - 640 * 84 / 137) < 1e-9); assert.equal(B[2].len, 640);
  assert.ok(FFS.barsOf({ t: [0, 50, null], b: 1 }, 640)[0].len >= 16, 'a 0-floor try = a sliver');
  assert.equal(FFS.ffInputs({ t: [12, 'x', -4] }).b, 0, 'no index → the deepest');
  assert.equal(FFS.ffInputs({ t: [900] }).t[0], 900, 'ENDLESS: the real floors, past THE BOTTOM'); assert.equal(FFS.ffInputs({ t: [1e9] }).t[0], 99999);
  assert.deepEqual(FFS.fiveLine({ inputs: { t: [84, null, null], b: 0, nb: 1 } }), { big: '84 FLOORS', stat: 'BEST OF 3' });
  assert.equal(FFS.shareLine({ t: [84, 20, null], b: 0 }), 'FREEFALL · BEST OF 3 · 84 FLOORS · neonspeakeasy.com');
  // SHARE TODAY's text names it the same way (its line lower-cases every result)
  assert.match(shareTodayLine({ dailies: [{ id: 'freefall', name: 'FREEFALL', tries: 3 }], mine: { freefall: S(84) } }, lineOf), /FREEFALL · BEST OF 3 · 84 FLOORS/);
  // the server's own inputs are exactly what it takes
  const rec = { t: { 0: { e: 5, f: 84, s: S(84) }, 1: { e: 9, f: 200, s: S(200), made: 1 }, 2: { i: 2 } } };
  assert.deepEqual(FFS.ffInputs(shareOf(rec, { day: 'd20261129' })), { t: [84, 200, null], b: 1, nb: false, day: 'd20261129' });
  // FREEFALL alone = its OWN card; the painter is registered; no mark / art in THE BIG FIVE (text only)
  const t = { day: 'd1', dailies: DAILIES.filter(d => d.id !== 'coastclear' && d.id !== 'sideways').map(d => ({ id: d.id, name: d.name })), mine: { freefall: S(84) } };   // (a real day's set: ONE half of THE PAIR — THE SLOT ORDER puts both side by side, ≤ MAX_ROWS a day)
  assert.equal(planToday(t, { freefall: { t: [84] } }).single, 'freefall');
  assert.equal(typeof drawToday, 'function');
  const src = read('js/games/freefall/daily-share.js');
  assert.ok(!/TICKET_ART|MARKS|poster/i.test(src.replace(/\/\/.*$/gm, '')), 'no mark, no tower, no poster');
});

test('GOES LIVE BY ITSELF — the row\'s own liveFrom: closed until that 4 am Eastern, open from it; the owner\'s schedule wins; THE GO-LIVE SWITCH gates everything', () => {
  assert.equal(row.on, false); assert.match(row.liveFrom, /^d\d{8}$/);
  const before = dayOf(dayNum(row.liveFrom) - 1);
  assert.equal(rowOpenOn(row, null, before), false); assert.equal(rowOpenOn(row, null, row.liveFrom), true); assert.equal(rowOpenOn(row, null, 'd20991231'), true);
  assert.deepEqual(schedOf(row, null), { from: row.liveFrom, code: true });
  assert.equal(goLiveDay({ row, switchOn: false, sched: null, today: row.liveFrom }), null); assert.equal(goLiveDay({ row, switchOn: true, sched: null, today: before }), row.liveFrom);
  // the day picked = the first 4 am AFTER this deploy (Nov 28 evening, or past midnight before 4 am)
  assert.equal(nextLiveDay(Date.parse('2026-11-28T21:00:00-05:00')), row.liveFrom); assert.equal(nextLiveDay(Date.parse('2026-11-29T02:30:00-05:00')), row.liveFrom);
  assert.match(read('js/admin/admin.js'), /opens by itself — set by the deploy/); assert.match(read('js/admin/admin.js'), /r\.state === 'scheduled' && !r\.code \? confirmBtn\('CANCEL'/);
});

test('THE SCREENS — the words go before the GO (nothing in HTML changes in a fall); the end card: the logo, TODAY\'S BEST, SHARE; the ticket tap = the day\'s card', () => {
  const R = read('js/games/freefall/daily-run.js');
  assert.match(R, /state === 'count' && left <= LINE_OFF_MS && lineEl && !lineEl\.hidden\) line\(''\)/);
  assert.match(R, /if \(state === 'count' && left <= 0\) state = 'live';/);
  assert.match(R, /endLogo\('daily'\)/); assert.match(R, /prepDaily\(\{ day, look \}\)/); assert.match(R, /'data-gesture': true/);
  assert.match(R, /TODAY'S BEST · /); assert.ok(!/style: \{ position/.test(R.slice(R.indexOf('function line('), R.indexOf('// ---- START'))), 'its look is the stylesheet\'s');
  assert.match(read('js/daily/end-sheet.js'), /if \(id === 'freefall'\)/);
});
