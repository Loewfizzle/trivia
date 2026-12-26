// BOT BLITZ P4A — THE NEXT RIVAL (docs/botblitz.md): every line of the end card in the owner's order, the countdown during the run · THE BOARD's id holds to the RULES
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { peopleOf, rivalOf, endLine, createChase, NOT, NEAR_RUN, PASSED_TICKS, BOARD, BOARD_RULES } from '../js/games/botblitz/lines.js';
import { RULES } from '../js/games/botblitz/tuning.js';
import { GAME_BOARDS, RETIRED_BOARDS, boardDef, tabBoards } from '../js/core/boards.js';

const table = (...rows) => rows.map(([n, v, me]) => ({ id: n.toLowerCase(), n, v, ...(me ? { me: true } : {}) }));
const P = peopleOf({ table: table(['Bill', 24640], ['Me', 24100, 1], ['Kim', 60000], ['Al', 9000]), world: table(['Zed', 24300], ['Me', 24100], ['Bill', 24640], ['Top', 99000]) });
const say = o => endLine({ people: P, best: P.best, ...o }).text;

test('THE BOARD’s id carries the RULES: a new rule set = a new board, the old id in RETIRED_BOARDS', () => {
  assert.equal(BOARD_RULES, RULES, 'tuning.js RULES moved: a fresh board — lines.js#BOARD_RULES, boards.js, the old id into RETIRED_BOARDS');
  assert.equal(BOARD, `botblitz-r${RULES}`); assert.deepEqual(GAME_BOARDS.botblitz.records.map(r => r.id), [BOARD]); assert.deepEqual(tabBoards('botblitz').map(b => b.id), [BOARD]); assert.equal(boardDef(BOARD).label, 'BEST SCORE'); assert.ok(!RETIRED_BOARDS.includes(BOARD));
  // (the first board is r11's: from r12 on every older one is named)
  for (let r = 11; r < RULES; r++) assert.ok(RETIRED_BOARDS.includes(`botblitz-r${r}`), `botblitz-r${r} is retired`);
});
test('who is above: the friend first, without one the next name on the board of all players', () => {
  assert.equal(P.best, 24100); assert.equal(P.alone, false); assert.equal(rivalOf(P, 24100).n, 'BILL'); assert.equal(rivalOf(P, 24640).n, 'KIM'); assert.equal(rivalOf(P, 60000).n, 'TOP'); assert.equal(rivalOf(P, 99000), null);
  const none = peopleOf({ table: table(['Me', 100, 1]), world: table(['Zed', 300], ['Me', 100]) }); assert.equal(none.alone, true); assert.equal(rivalOf(none, 100).n, 'ZED');
  assert.equal(peopleOf({ table: table(['Maximiliannaxyz', 5]) }).friends[0].n.length, 12);
});
test('every line of the end card, in the owner’s order', () => {
  assert.equal(say({ state: 'net', score: 90000, record: true }), 'NOT COUNTED · NO SIGNAL'); assert.equal(say({ state: 'held', score: 90000, record: true }), 'YOUR SCORE IS BEING CHECKED');
  assert.equal(say({ score: 25000, record: true }), 'NEW RECORD · PASSED BILL'); assert.equal(say({ score: 70000, record: true }), 'NEW RECORD · PASSED KIM');
  assert.equal(endLine({ score: 5000, record: true, best: 0, people: peopleOf({ table: table(['Bill', 24640]) }) }).text, 'FIRST SCORE · NOW BEAT IT');
  assert.equal(say({ score: 24200, record: true }), 'NEW RECORD · WAS 24,100');
  assert.equal(say({ score: 20000, boss: 1, fight: { away: false, claws: 1 } }), 'ONE CLAW LEFT'); assert.equal(say({ score: 20000, boss: 2, overtime: 2820 }), 'OVERTIME 0:47');
  assert.equal(say({ score: 24000 }), 'BILL · 640 TO GO'); assert.equal(say({ score: 9000 }), 'YOUR BEST 24,100', 'too far: nobody is named');
  const top = peopleOf({ table: table(['Me', 90000, 1], ['Bill', 500]) }), alone = peopleOf({ table: table(['Me', 90000, 1]), world: table(['Me', 90000]) });
  assert.equal(endLine({ score: 100, best: 90000, people: top }).text, 'YOU LEAD YOUR FRIENDS'); assert.equal(endLine({ score: 100, best: 90000, people: alone }).text, 'TOP OF THE BOARD');
  const far = peopleOf({ table: table(['Me', 24100, 1], ['Bill', 500]), world: table(['Zed', 90000], ['Me', 24100]) }); assert.equal(endLine({ score: 100, best: 24100, people: far }).text, 'YOU LEAD YOUR FRIENDS', 'no friend above me: the top of MY table, whoever leads the board');
  assert.equal(endLine({ score: 100, best: 24100 }).text, 'YOUR BEST 24,100', 'the names never came');
});
test('nothing is claimed that the server could refuse: until its answer is there the line is plain', () => {
  for (const score of [25000, 70000, 24200]) { const L = endLine({ state: 'wait', score, best: 24100, people: P }); assert.equal(L.text, 'YOUR BEST 24,100'); assert.equal(L.isNew, false); }
  assert.equal(endLine({ state: 'wait', score: 5, best: 0 }).text, 'SENDING YOUR SCORE'); for (const k of Object.keys(NOT)) assert.equal(endLine({ state: k, score: 9e5, best: 1, record: true, people: P }).isNew, false);
});
test('every line stays on ONE line at 375 points with a 12-letter name (its letters are counted: css sizes them by --n)', () => {
  const Q = peopleOf({ table: table(['WWWWWWWWWWWW', 1204880], ['Me', 1190000, 1]) });
  for (const [o, n] of [[{ score: 1000000 }, 34], [{ score: 1300000, record: true }, 34]]) { const t = endLine({ people: Q, best: Q.best, ...o }).text; assert.ok(t.length <= n, `${t.length}: ${t}`); const px = 345 / (t.length * 0.8); assert.ok(px >= 11, `${px.toFixed(1)} pt`); }
});
test('THE COUNTDOWN: within 2,000 the name + the gap · past him PASSED BILL for 3 s · then the next one or SCORE · silent at the boss + in OVERTIME', () => {
  const c = createChase(() => P); assert.equal(c(22000, 0).text, ''); assert.equal(c(24640 - NEAR_RUN, 6).text, 'BILL · 2,000 TO GO'); assert.equal(c(24000, 12).text, 'BILL · 640 TO GO'); assert.equal(c(24640, 18).text, 'BILL · 0 TO GO');
  let r = c(24641, 24); assert.equal(r.text, 'PASSED BILL'); assert.equal(r.passed, true); assert.equal(c(24900, 24 + PASSED_TICKS - 1).text, 'PASSED BILL'); assert.equal(c(24900, 24 + PASSED_TICKS).text, '');
  assert.equal(c(58500, 600).text, 'KIM · 1,500 TO GO'); assert.equal(c(58600, 606, true).text, ''); r = c(60500, 612, true); assert.equal(r.text, ''); assert.equal(c(60600, 618).text, '', 'passed while it was quiet: not told later');
  assert.equal(c(200000, 900).text, 'PASSED TOP'); assert.equal(createChase(() => null)(5, 5).text, '');
});
test('the vote of the console’s lists: solo only, one look, no new music, hidden', async () => {
  const { META } = await import('../js/games/metas.js'), { GAMES } = await import('../js/config.js'), { cardActions } = await import('../js/core/room-logic.js'), M = META.botblitz, g = GAMES.find(x => x.id === 'botblitz');
  assert.ok(M.SOLO && M.SOLO_ONLY); assert.deepEqual(M.LOOKS, ['night']); assert.equal(g.playable, false); assert.equal(g.preview, true); assert.equal(g.isNew, undefined);
  const A = cardActions({ solo: true, only: true }); assert.equal(A.main.id, 'solo'); assert.equal(A.second, null); assert.equal(cardActions({ solo: true, only: true, inRoom: true, host: true }).main, null);
  const help = readFileSync(new URL('../js/ui/help.js', import.meta.url), 'utf8'), i = help.indexOf('RULES.botblitz = {'), block = help.slice(i, help.indexOf('RULES.botblitz.pics', i)); assert.ok((block.match(/^ {4}'/gm) || []).length <= 5, 'at most five short lines (P4F: 4 → 5 on purpose, the owner)');
});
test('the start is ASYNC (js/host.js awaits it with a .catch): a plain function there never starts', () => {
  assert.match(readFileSync(new URL('../js/games/botblitz/index.js', import.meta.url), 'utf8'), /^export (const start = async \(|async function start\()/m);
});
