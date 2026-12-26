// BORDERLINE MULTIPLAYER 2B — LIVE IN GAMES (docs/borderline.md "A MATCH"; the model: tests/sideways-golive.test.mjs). What a match pays: tests/borderline-pay.test.mjs + tests/integration/borderline-match.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES, DAILIES, FROZEN_IDS, isPlayable, isOwnerTest } from '../js/config.js';
import { BOARD_GAMES, GOAL_GAMES } from '../js/core/boards.js';
import { SIGN_HOLD, signRoster } from '../js/core/harbor-neon.js';
import { SOLO_OK } from '../js/core/match-report.js';
import { shelfOrder } from '../js/core/game-order.js';
import { GAME_ACC, MARKS } from '../js/core/marks.js';
import { shownFor } from '../js/ui/credits.js';
import { META } from '../js/games/metas.js';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('PLAYABLE for everybody, never a TEST, counted; its DAILY is a row of its own, untouched', () => {
  const g = GAMES.find(x => x.id === 'borderline'), d = DAILIES.find(x => x.id === 'borderline');
  assert.ok(g.playable && !g.preview && g.live === '2026-12-26' && isPlayable('borderline') && !isOwnerTest('borderline') && !FROZEN_IDS.includes('borderline'));
  assert.ok(!('UNCOUNTED' in META.borderline)); assert.equal(META.borderline.SOLO, true); assert.ok(!SOLO_OK.borderline, 'solo is practice');
  assert.ok(d.on === false && d.liveFrom === 'd20261228' && d.daily === true);
});
test('NEW on top of the list for its first days; its mark, its colour, its credits', () => {
  const at = Date.UTC(2026, 11, 26, 18), ids = shelfOrder(GAMES.filter(g => g.playable), ['prism', 'overclock', 'holdem', 'jaywalk', 'highrise', 'freefall', 'sideways'], at).map(g => g.id || g);
  assert.equal(ids[0], 'borderline', ids.join()); assert.ok(MARKS.borderline && GAME_ACC.borderline); assert.equal(shownFor('borderline', 'd20261226'), true, 'the credits stand from the first day, two days before the daily');
});
test('NO LEADERBOARD: no board, no tab, never the weekly goal', () => { assert.ok(!BOARD_GAMES.includes('borderline') && !GOAL_GAMES.includes('borderline')); assert.doesNotMatch(/export const TABS = [^\n]*/.exec(read('js/board/view.js'))[0], /borderline/); });
test('THE CITY: off every sign until the city chat has built its own', () => { assert.ok(SIGN_HOLD.includes('borderline')); assert.ok(!signRoster(GAMES).some(g => g.id === 'borderline')); });
test('HOW TO PLAY has its own tab: the friends\' picks, what earns and what does not; no words of a game that is not there yet', () => {
  const s = read('js/ui/help.js'), at = s.indexOf('RULES.borderline = {'), mine = s.slice(at, s.indexOf('\n};', at));
  for (const w of ['you see what your friends picked', 'Every match earns XP.', 'Open it with nobody else in the room.', 'STUDY a continent until you know every country', 'Practice only: no XP.', 'left out, like South Africa']) assert.ok(mine.includes(w), w);
  assert.match(s, /borderline: 'BL'/); assert.doesNotMatch(mine, /soon|test\b|daily|leaderboard/i);
  for (const f of ['index.js', 'solo.js', 'start.js', 'view.js', 'match/screen.js', 'credits.js']) assert.doesNotMatch(read(`js/games/borderline/${f}`), /COMING SOON|BEING BUILT/i, f);
});
