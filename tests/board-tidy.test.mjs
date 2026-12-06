// THE BOARD TIDY (Dec 2 2026 — the owner, the inbox Dec 2 3:41 pm; docs/title.md "THE NEON TABS"): THE BOARD is for XP + the games — NO DAILIES TAB (the city's
// sheet AND /board: ONE list, js/board/view.js#TABS); every old link to it (/board?g=dailies, a daily's board, SCORES' SEE THE FULL BOARD) lands on THE DAILIES →
// SCORES, never a dead tab; no data removed (the daily boards stay — SCORES reads them).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boardDef } from '../js/core/boards.js';
import { POINT_DAILIES } from '../js/core/daily-points.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('THE BOARD TIDY: eight tabs in the owner\'s order, no DAILIES; an old daily link → THE DAILIES → SCORES; the daily boards kept', () => {
  const V = read('js/board/view.js');
  assert.match(V, /export const TABS = Object\.freeze\(\['race', 'xp', 'freefall', 'jaywalk', 'highrise', 'overclock', 'prism', 'holdem', 'sideways'\]\);/);
  assert.doesNotMatch(V, /S\.tab === 'dailies'|'dailies'\]/, 'no DAILIES tab code left');
  // (the link test: the tab's own id + any daily board, never a game's)
  const isDailyLink = new Function(`return ${V.match(/export const isDailyLink = (g => [^;]+);/)[1]}`)();
  for (const g of ['dailies', 'daily', 'daily-password', 'daily-coastclear']) assert.equal(isDailyLink(g), true, g);
  for (const g of ['xp', 'race', 'freefall', 'prism', '', null, undefined, 'dailyish']) assert.equal(isDailyLink(g), false, String(g));
  assert.match(V, /export const tabOf = g => \(tabsNow\(\)\.includes\(g\) \? g : isDailyLink\(g\) \? 'race' : 'xp'\);/, 'never a dead tab: a stray daily id opens THE RACE');
  // (/board → the app's SCORES; the app's own route → SCORES; the app reads /?daily=scores)
  assert.match(read('js/board/public.js'), /if \(isDailyLink\(q\.get\('g'\)\) \|\| isDailyLink\(q\.get\('b'\)\)\) \{ const to = new URLSearchParams\(q\); for \(const k of \['g', 'b', 'c', 'p'\]\) to\.delete\(k\); to\.set\('daily', 'scores'\); location\.replace\(`\/\?\$\{to\}`\); \}/, 'the page\'s other parameters (slot, emu) kept');
  assert.match(read('js/board/screen.js'), /isDailyLink\(st\.boardGame\) \|\| isDailyLink\(st\.boardBoard\)\) queueMicrotask\(\(\) => setState\(\{ view: 'title', boardGame: null, boardBoard: null, boardPeriod: null, daily: \{ v: 'screen', tab: 'scores' \} \}\)\)/);
  const A = read('js/app.js'); assert.match(A, /daily=\(1\|scores\)/); assert.match(A, /setState\(\{ daily: \{ v: 'screen', tab: dTab \} \}\)/);
  // (SCORES' own SEE THE FULL BOARD › opened the tab: gone; nothing in the app routes to it)
  const D = read('js/screens/daily.js'); assert.doesNotMatch(D, /dy-seeboard|boardGame: 'dailies'/);
  for (const f of ['js/screens/title-dock.js', 'js/screens/room-city.js', 'js/screens/title-taps.js']) assert.doesNotMatch(read(f), /boardGame: 'dail/, f);
  // (no data removed: the dailies' boards are still defined — SCORES + the server read them)
  assert.ok(boardDef('daily') && POINT_DAILIES.length && POINT_DAILIES.every(g => boardDef(`daily-${g}`)), 'the daily boards kept');
});
