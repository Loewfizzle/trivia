// COAST CLEAR ANY TIME — THE LIGHTHOUSE + THE SWITCH-ON (Dec 26; docs/coastclear.md "ANY TIME", docs/progression.md "THE GAMES LIST ORDER"): one drawing for the ticket and the
// game, on for everyone, held under the NEW games for its first 7 days, on the roof board since THE ROOF SIGNS (Dec 27), on no sign, no leaderboard, never on a room's list. The clocks are fixed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES, DAILIES, FROZEN_IDS, isPlayable, isOwnerTest, setOwnerPhone } from '../js/config.js';
import { shelfOrder, isHeld, isNew } from '../js/core/game-order.js';
import { MARKS, GAME_ACC, absPath } from '../js/core/marks.js';
import { flattenPath } from '../js/core/tube-path.js';
import { TICKET_ART, TICKET_INK, TICKET_PATHS } from '../js/daily/ticket-art.js';
import { SIGN_HOLD, signRoster } from '../js/core/harbor-neon.js';
import * as TV from '../js/core/harbor-trivision.js';
import { BOARD_GAMES, GOAL_GAMES } from '../js/core/boards.js';
import { META } from '../js/games/metas.js';
import { markSvg } from '../js/ui/mark-svg.js';
import { LOGO_ACC, gameLogoSvg } from '../js/ui/tube-logo.js';
import { MARK_TILES } from '../js/ui/game-art.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const ROW = GAMES.find(g => g.id === 'ccsolo'), OPEN = GAMES.filter(g => g.playable), GREEN = '#9cff7a';
const DAY = 864e5, num = k => Date.parse(`${k}T00:00:00Z`) / DAY;
/** a moment on a New York streak day (4 am to 4 am, winter: UTC − 5): hour 4 … 27.99 */
const ny = (key, hour) => Date.parse(`${key}T00:00:00Z`) + (hour + 5) * 36e5;
const LAST = ROW.topUntil, FIRST = new Date((num(LAST) - 6) * DAY).toISOString().slice(0, 10), AFTER = new Date((num(LAST) + 1) * DAY).toISOString().slice(0, 10);
const SERVED = ['prism', 'overclock', 'holdem', 'jaywalk', 'highrise', 'freefall', 'sideways', 'ccsolo', 'borderline'];
const ids = (games, served, at) => shelfOrder(games, served, at).map(g => g.id);

/** Ben's pick "Big beam" (Dec 26: THE ROOF SIGNS), pinned to the letter — part, outline, see-through */
const BIG_BEAM = [
  ['M9.2 4.4L22.6 0V10.8L9.2 6.4Z', 0, 0.34], ['M3.7 3.1Q6.7 -1.3 9.7 3.1Z', 0.5], ['M4.9 4.3h3.6v2.2h-3.6z', 0.3], ['M3.1 7.6h7.2v1h-7.2z', 0.5],
  ['M4.60 10.00L8.80 10.00L8.97 11.08L4.14 12.97ZM3.86 14.72L9.24 12.83L9.55 14.78L3.56 16.68ZM3.28 18.43L9.82 16.53L10.30 19.60L3.10 19.60Z', 0.45], ['M1.2 22.4q2.7-2 5.4 0t5.4 0 5.4 0 5.4 0', 1.5]];
const pts = tubes => tubes.flatMap(t => flattenPath(t.d)).flatMap(p => p.pts);

test('ONE DRAWING: the ticket\'s lighthouse = Ben\'s, to the letter: solid parts in the ticket\'s ink, no white core, its day beam fainter; the game\'s mark = the same parts in the 100 box', () => {
  assert.deepEqual(MARKS.coastclear.art.map(p => [p.d, p.w ?? p.edge, ...(p.a ? [p.a] : [])]), BIG_BEAM);
  const T = TICKET_ART.coastclear, css = read('css/daily.css'); assert.deepEqual([...T.matchAll(/ d="([^"]+)"/g)].map(m => m[1]), BIG_BEAM.map(p => p[0])); assert.ok(T.includes(TICKET_PATHS.coastclear));
  assert.doesNotMatch(T, /class="c"/, 'no white line over the solid parts'); assert.equal((T.match(/fill:var\(--tk\)/g) || []).length, 5); assert.match(T, /stroke-width:0;opacity:var\(--lh-beam, 0\.34\)/); assert.match(T, /stroke-width:1\.5"/);
  assert.match(css, /body\[data-look="day"\] \.dy-art \.tk-lh, body\[data-look="day"\] \.dy-sec-art \.tk-lh \{ filter: none; --lh-beam: 0\.3; \}/); assert.deepEqual([TICKET_INK.coastclear.night, TICKET_INK.coastclear.day], [GREEN, '#2e9a2a']);
  const [x, y, w, h] = /viewBox="([^"]+)"/.exec(T)[1].split(' ').map(Number); assert.ok(Math.abs(x + w / 2 - 12) < 0.01 && Math.abs(y + h / 2 - 12.075) < 0.01 && w >= 24.1 && h >= 24.1, 'centred by its real size, a touch taller than the old box');
  for (const id of ['coastclear', 'ccsolo']) { const M = MARKS[id]; assert.equal(M.tubes.length, 6); assert.ok(M.solid && M.tubes.every(t => t.col === GREEN), id); assert.deepEqual(M.tubes.map(t => [t.fill || null, t.a || null]), [[GREEN, 0.34], [GREEN, null], [GREEN, null], [GREEN, null], [GREEN, null], [null, null]], id); }
  const P = pts(MARKS.ccsolo.tubes), xs = P.map(p => p[0]), ys = P.map(p => p[1]); assert.ok(Math.min(...xs) > 4 && Math.max(...xs) < 96 && Math.min(...ys) > 2 && Math.max(...ys) + 3 < 98, 'nothing cut off, its line widths counted');
  assert.equal(GAME_ACC.ccsolo, GREEN); assert.equal(LOGO_ACC.ccsolo, GREEN); assert.match(read('js/daily/ticket-art.js'), /MARKS\.coastclear\.art\.map/);
});

test('THE GAPS STAY OPEN: roof, lamp, balcony and the tower\'s three bands never touch, their outlines counted; the band edges are slanted', () => {
  const y = p => pts([{ d: absPath(p[0]) }]).map(q => q[1]), e = p => (p[1] || 0) / 2, below = (a, b) => (Math.min(...y(b)) - e(b)) - (Math.max(...y(a)) + e(a)), [, roof, lamp, balcony, tower] = BIG_BEAM;
  assert.ok(below(roof, lamp) > 0.5 && below(lamp, balcony) > 0.5 && below(balcony, tower) > 0.5);
  const bands = tower[0].split(/(?<=Z)/).map(d => flattenPath(d)[0].pts); assert.equal(bands.length, 3);
  for (const [a, b] of [[0, 1], [1, 2]]) { const gap = [0, 1].map(s => bands[b][s === 0 ? 0 : 1][1] - bands[a][s === 0 ? 3 : 2][1]); assert.ok(gap.every(g => g - 0.45 > 1.2), `${gap}`); assert.ok(bands[b][0][1] - bands[b][1][1] > 1.5, 'the left end lower'); }
});

test('absPath: relative, H V, a smooth S and a closed path, scaled; an absolute one stays what it is', () => {
  assert.equal(absPath('M1 2l3-1h.5v-.5z', 2), 'M2 4 L8 2 L9 2 L9 1 Z'); assert.equal(absPath('M0 0H4V3L1 1Z'), 'M0 0 L4 0 L4 3 L1 1 Z');
  assert.equal(absPath('M0 0c1 1 2 1 3 0s2-1 3 0'), 'M0 0 C1 1 2 1 3 0 C4 -1 5 -1 6 0'); assert.equal(absPath('M1 1s1 1 2 0'), 'M1 1 C1 1 2 2 3 1'); assert.equal(absPath('M1 1zm1 0l1 1'), 'M1 1 Z M2 1 L3 2');
  assert.equal(absPath('M0 0q1-2 2 0t2 0 2 0'), 'M0 0 Q1 -2 2 0 Q3 2 4 0 Q5 -2 6 0'); assert.equal(absPath('M0 0Q1 1 2 0L3 0T4 1'), 'M0 0 Q1 1 2 0 L3 0 Q3 0 4 1', 'a T after a line has no handle'); assert.equal(absPath('M1 1h2', 2, 10, 20), 'M12 22 L16 22', 'moved');
});

test('EVERYWHERE IT SHOWS A MARK: the list, the HOW TO PLAY tab, the tile, the ticket draw these six parts; the sign at the start its own clean lines', () => {
  const list = markSvg(ROW), sign = gameLogoSvg(ROW), art = read('js/ui/game-art.js');
  for (const t of MARKS.ccsolo.tubes) { assert.ok(list.includes(`d="${t.d}"`)); assert.ok(!sign.includes(`d="${t.d}"`), 'a tube cannot be a solid part'); }
  assert.match(list, /fill:#9cff7a;stroke-width:0;[^"]*;opacity:0\.34/); assert.match(list, /fill:none;stroke-width:5\.85/); assert.doesNotMatch(list, /#fff|#eaf8ff|stroke-width:7/, 'no core line, no thick house stroke');
  // (the start sign: roof, tower, stripe, the beam's two edges, wave; tubes 7 wide stay apart, only the stripe meets the tower)
  const S = MARKS.ccsolo.sign; assert.equal(S.length, 6); for (const t of S) assert.ok(sign.includes(`d="${t.d}"`)); const L = S.map(t => pts([t]));
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { if (i === 1 && j === 2) continue; const near = Math.min(...L[i].flatMap(p => L[j].map(q => Math.hypot(p[0] - q[0], p[1] - q[1])))); assert.ok(near > 9.9, `${i} + ${j}: ${near.toFixed(1)}`); }
  assert.match(read('js/ui/help.js'), /markSvg\(g, 'help-mark'\)/); assert.match(art, /CCSOLO = markTile\('ccsolo', MARK_TILES\.ccsolo\)/);
  // (the tile: the whole drawing inside its 120 box, the glow's room round it)
  const { c, k } = MARK_TILES.ccsolo, P = MARKS.ccsolo.tubes.flatMap(t => flattenPath(t.d)).flatMap(p => p.pts), at = i => P.map(p => 60 + (p[i] - c[i]) * k);
  for (const i of [0, 1]) { const lo = Math.min(...at(i)), hi = Math.max(...at(i)); assert.ok(lo > 12 && hi < 108 && Math.abs(lo + hi - 120) < 3, `${lo} … ${hi}`); }
});

test('ON FOR EVERYONE: playable, no TEST, never NEW; no gate for hidden games is left, on the phone or on the server; BOT BLITZ stays hidden', () => {
  assert.ok(ROW.playable && !('preview' in ROW) && !('live' in ROW) && !FROZEN_IDS.includes('ccsolo'));
  for (const own of [false, true]) { setOwnerPhone(own); try { assert.equal(isPlayable('ccsolo'), true); assert.equal(isOwnerTest('ccsolo'), false, 'no · TEST'); assert.equal(isPlayable('botblitz'), own); } finally { setOwnerPhone(false); } }
  // (the server's one gate, api/_lib/gtest.js, asks the same row; it runs for real in tests/integration/ccsolo-server.test.mjs)
  assert.match(read('api/_lib/gtest.js'), /export const isHidden = gid => GAMES\.some\(g => g\.id === gid && g\.preview && !g\.playable\);/); assert.ok(GAMES.find(g => g.id === 'botblitz').preview);
  assert.ok(DAILIES.some(d => d.id === 'coastclear' && d.on === true), 'its daily is a row of its own, untouched');
});

test('HELD RIGHT UNDER THE NEW GAMES for 7 streak days, the go-live day counted; from the day after, popularity alone', () => {
  assert.match(String(LAST), /^\d{4}-\d{2}-\d{2}$/); assert.ok(isHeld(LAST, FIRST) && isHeld(LAST, LAST) && !isHeld(LAST, AFTER)); assert.equal(isHeld(undefined, FIRST), false); assert.equal(isHeld('soon', FIRST), false); assert.equal(isHeld(LAST, null), false);
  const ALONE = OPEN.filter(g => g.id !== 'glowany');   // (GLOW WORDS ANY TIME, held a day longer: the next test)
  const news = ALONE.map(g => (g.id === 'borderline' ? { ...g, live: FIRST } : { ...g, live: g.live && '2026-01-01' })), old = news.map(g => ({ ...g, live: g.live && '2026-01-01' })), rest = SERVED.filter(x => x !== 'ccsolo' && x !== 'borderline');
  for (const at of [ny(FIRST, 4), ny(FIRST, 27.9), ny(LAST, 4), ny(LAST, 27.99)]) {
    assert.deepEqual(ids(news, SERVED, at), ['borderline', 'ccsolo', ...rest], 'under the NEW one'); assert.deepEqual(ids(old, SERVED, at), ['ccsolo', ...rest, 'borderline'], 'nothing NEW: on top');
    for (const none of [null, [], SERVED.filter(x => x !== 'ccsolo')]) { assert.equal(ids(news, none, at)[1], 'ccsolo', 'no served order, or one that does not know it yet'); assert.equal(ids(old, none, at)[0], 'ccsolo'); }
    const row = shelfOrder(news, SERVED, at).find(g => g.id === 'ccsolo'); assert.equal(row.isNew, false, 'never the NEW line');
  }
  const next = ny(AFTER, 4); assert.deepEqual(ids(old, SERVED, next), SERVED, 'the day after: the served order alone'); assert.deepEqual(ids(news, SERVED, next), ['borderline', ...SERVED.filter(x => x !== 'borderline')], 'a NEW game keeps its place');
  assert.deepEqual(ids(old, null, next), old.map(g => g.id), 'the config\'s order, as ever'); assert.deepEqual(ids(old.map(({ topUntil, ...g }) => g), SERVED, next), SERVED, 'the same as with no such field');
});

test('today\'s list: right under BORDERLINE; the 14 NEW days of other games did not change; two games held at once: the later last day first, the same day = the served order', () => {
  const at = ny('2026-12-26', 18); assert.deepEqual(ids(OPEN, SERVED, at).slice(0, 3), ['borderline', 'glowany', 'ccsolo']); assert.deepEqual(ids(OPEN, null, at).slice(0, 3), ['borderline', 'glowany', 'ccsolo']);
  assert.equal(isNew('2026-12-26', '2027-01-08'), true); assert.equal(isNew('2026-12-26', '2027-01-09'), false);
  const two = [{ id: 'a' }, { id: 'b', topUntil: LAST }, { id: 'c', topUntil: LAST, live: LAST }, { id: 'd', topUntil: LAST }]; assert.deepEqual(ids(two, ['a', 'd', 'c', 'b'], ny(LAST, 12)), ['c', 'd', 'b', 'a'], 'NEW and held: NEW wins');
  const later = [{ id: 'a' }, { id: 'b', topUntil: LAST }, { id: 'd', topUntil: AFTER }]; for (const served of [['a', 'b', 'd'], ['d', 'b', 'a'], null]) assert.deepEqual(ids(later, served, ny(LAST, 12)).slice(0, 2), ['d', 'b'], 'held longer stands first, whatever the served order'); assert.equal(ids(later, ['a', 'b', 'd'], ny(AFTER, 12))[0], 'd', 'the other one\'s hold is over');
});

test('THE CITY: no sign yet; on the roof board from its `board` day, never NEW for it — JAYWALK is still there', () => {
  assert.ok(SIGN_HOLD.includes('ccsolo') && !signRoster(GAMES).some(g => g.id === 'ccsolo')); assert.ok(!('live' in ROW)); assert.equal(TV.rowLive(ROW), ROW.board);
  const on = TV.boardGames(ROW.board); assert.deepEqual(on.slice(0, 2), ['glowany', 'ccsolo'], 'the same day: the newer row first'); assert.ok(on.includes('jaywalk')); assert.ok(!TV.boardGames(FIRST).includes('ccsolo'), 'the day before: as it was');
  // (the list does not know the field: with it or without it, the same order, never the NEW line)
  for (const at of [ny(ROW.board, 5), ny(LAST, 12), ny(AFTER, 12)]) { assert.deepEqual(shelfOrder(OPEN, SERVED, at).map(g => [g.id, g.isNew]), shelfOrder(OPEN.map(({ board, ...g }) => g), SERVED, at).map(g => [g.id, g.isNew])); assert.equal(shelfOrder(OPEN, SERVED, at).find(g => g.id === 'ccsolo').isNew, false); }
});

test('SOLO ONLY: the title counts the games friends can play together (9: GLOW WORDS with friends too, Dec 27); a room lists none of it, counts no vote for it, starts none; no board, no tab, no weekly goal', () => {
  const party = OPEN.filter(g => !(META[g.id] && META[g.id].SOLO_ONLY)); assert.equal(party.length, 9); assert.ok(party.some(g => g.id === 'glowany')); assert.equal(OPEN.length, 10);
  const title = read('js/screens/title.js'), rc = read('js/screens/room-city.js'); assert.match(title, /const party = GAMES\.filter\(g => g\.playable && !\(META\[g\.id\] && META\[g\.id\]\.SOLO_ONLY\)\)\.length;/); assert.match(title, /party >= 4 \? `\$\{party\} ` : ''\}PARTY GAMES · ONE PHONE EACH/);
  assert.match(rc, /const playableIds = \(\) => GAMES\.filter\(g => g\.playable && !\(META\[g\.id\] && META\[g\.id\]\.SOLO_ONLY\)\)/); assert.equal((rc.match(/playableIds\(\)\.includes\(/g) || []).length, 2, 'the preselected game + MOST WANTED'); assert.doesNotMatch(rc, /x\.id === (?:id|mw\.dataset\.g) && x\.playable/);
  assert.ok(!BOARD_GAMES.includes('ccsolo') && !GOAL_GAMES.includes('ccsolo')); assert.doesNotMatch(/export const TABS = [^\n]*/.exec(read('js/board/view.js'))[0], /ccsolo/);
});
