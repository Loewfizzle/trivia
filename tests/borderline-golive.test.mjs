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
import { markSvg } from '../js/ui/mark-svg.js';
import { CHANCE } from '../js/games/borderline/match/logic.js';
import { WORDS } from '../js/games/borderline/match/signal.js';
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
test('A GAME WITHOUT A LEADERBOARD SHOWS NONE on its page in PLAY: no box, no fetch; every other playable game has one', () => {
  const s = read('js/screens/title-taps.js'); assert.equal((s.match(/topThree\(g/g) || []).length, 2, 'one maker, one place that asks for it'); assert.match(s, /board: BOARD_GAMES\.includes\(g\.id\) && /); assert.match(s, /m\.board \? topThree\(g, /); assert.match(read('css/title.css'), /\.nd-card \.nd-pv-actions:last-child \{ margin-bottom: -5px; \}/);      // (= 16 pt under HOW TO PLAY, measured by play-card.mjs)
  assert.deepEqual(GAMES.filter(g => g.playable && !BOARD_GAMES.includes(g.id)).map(g => g.id), ['ccsolo', 'glowany', 'borderline']);
});
test('EARTH: solid green land wherever the mark is a picture; its line on a tube sign and every other mark as they were', () => {
  const land = MARKS.borderline.tubes[1]; assert.equal(land.fill, land.col); assert.equal(land.w, 5); const svg = markSvg({ id: 'borderline' }); assert.match(svg, /fill:#46f08a;stroke-width:3\.75/); assert.match(svg, /stroke:#2f8dff;fill:none;stroke-width:7/);
  assert.deepEqual(Object.keys(MARKS).filter(k => MARKS[k].tubes.some(t => t.fill || t.edge)), ['borderline', 'coastclear', 'ccsolo'], 'solid parts: EARTH + THE LIGHTHOUSE alone'); assert.match(read('js/ui/game-art.js'), /fill="\$\{t\.fill\}"/);
});
test('THE LAST CHANCE: the page knows its whole length; after a dead line nothing reads as being about the question that stands there now', () => {
  assert.match(read('js/games/borderline/hud.js'), new RegExp(`const CHANCE = ${CHANCE};`)); assert.deepEqual(WORDS.answer, ['Your last answer didn’t arrive']); assert.deepEqual(WORDS.change, ['Your last change didn’t arrive. Your earlier pick counts.', 'Your last change didn’t arrive']); assert.deepEqual(WORDS.back, ['You’re back']);
  assert.match(read('js/games/borderline/match/picks.js'), /ran = \[\.\.\.run\]/);      // (a change's own 120 ms are not pushed along with the frame's clock)
});
test('THE CITY: off every sign until the city chat has built its own', () => { assert.ok(SIGN_HOLD.includes('borderline')); assert.ok(!signRoster(GAMES).some(g => g.id === 'borderline')); });
test('HOW TO PLAY has its own tab: the friends\' picks, what earns and what does not; no words of a game that is not there yet', () => {
  const s = read('js/ui/help.js'), at = s.indexOf('RULES.borderline = {'), mine = s.slice(at, s.indexOf('\n};', at));
  for (const w of ['you see what your friends picked', 'Matches earn XP if you answer at least a third of the questions.', 'Tap the Northeast box to open it.', 'Tap another answer to change yours until everyone is in.', 'Open it with nobody else in the room.', 'STUDY a continent or the 50 states until you know them all', 'Practice only: no XP.', 'left out, like South Africa']) assert.ok(mine.includes(w), w);
  assert.match(s, /borderline: 'BL'/); assert.doesNotMatch(mine, /soon|test\b|daily|leaderboard/i);
  for (const f of ['index.js', 'solo.js', 'start.js', 'view.js', 'match/screen.js', 'credits.js']) assert.doesNotMatch(read(`js/games/borderline/${f}`), /COMING SOON|BEING BUILT/i, f);
});
test('THE WIPE BETWEEN TWO GAMES never asks for `bl`: the rules would refuse the whole update, and OVERCLOCK\'s `ocnext` would stay (seen by BOT BLITZ P4E before `bl` was a proof tree)', async () => {
  const { NEW_PLAYER_NODES, PROOF_NODE_LIST } = await import('../js/games/registry.js'); assert.ok(NEW_PLAYER_NODES.includes('bl') && NEW_PLAYER_NODES.includes('ocnext') && PROOF_NODE_LIST.includes('bl') && !PROOF_NODE_LIST.includes('ocnext'));
  const host = readFileSync(new URL('../js/host.js', import.meta.url), 'utf8'), calls = [...host.matchAll(/clearNewNodes\(([^)]*)\)/g)].map(m => m[1]).filter(a => !a.includes('=')); assert.ok(calls.length >= 2 && calls.every(a => /, true$/.test(a)), `every wipe keeps the proof trees: ${calls.join(' | ')}`);
});
