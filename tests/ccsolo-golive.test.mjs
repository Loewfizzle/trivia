// COAST CLEAR ANY TIME — THE LIGHTHOUSE + THE SWITCH-ON (Dec 26; docs/coastclear.md "ANY TIME", docs/progression.md "THE GAMES LIST ORDER"): one drawing for the ticket and the
// game, on for everyone, held under the NEW games for its first 7 days, on no sign, no roof board, no leaderboard, never on a room's list. The clocks are fixed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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

test('ONE DRAWING: the ticket\'s lighthouse as it always was, to the letter; the game\'s mark = the same paths in the 100 box, the same green', () => {
  assert.equal(createHash('sha256').update(TICKET_ART.coastclear).digest('hex'), '897eadae4fea8a1c66ab5caab3dec52ba529501be648be29ce8cf0e99bb42529', 'the ticket does not change by one letter');
  assert.deepEqual([...TICKET_PATHS.coastclear.matchAll(/ d="([^"]+)"/g)].map(m => m[1]), MARKS.coastclear.art); assert.equal(TICKET_INK.coastclear.night, GREEN);
  for (const id of ['coastclear', 'ccsolo']) { assert.deepEqual(MARKS[id].tubes.map(t => t.d), MARKS.coastclear.art.map(d => absPath(d, 100 / 24)), id); assert.ok(MARKS[id].tubes.every(t => t.col === GREEN), id); }
  const P = MARKS.ccsolo.tubes.flatMap(t => flattenPath(t.d)).flatMap(p => p.pts), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  assert.deepEqual([Math.min(...xs), Math.max(...xs), Math.min(...ys)].map(Math.round), [15, 85, 16]); assert.ok(Math.max(...ys) < 90);
  assert.equal(GAME_ACC.ccsolo, GREEN); assert.equal(LOGO_ACC.ccsolo, GREEN); assert.match(read('js/daily/ticket-art.js'), /coastclear: tube\(\(MARKS\.coastclear\.art/);
  for (const f of ['js/core/marks.js', 'js/daily/ticket-art.js', 'js/ui/game-art.js']) assert.doesNotMatch(read(f), /M20 30 L84 12|M30 66 H72 L64 76/, `${f}: the searchlight over a boat is gone`);
});

test('absPath: relative, H V, a smooth S and a closed path, scaled; an absolute one stays what it is', () => {
  assert.equal(absPath('M1 2l3-1h.5v-.5z', 2), 'M2 4 L8 2 L9 2 L9 1 Z'); assert.equal(absPath('M0 0H4V3L1 1Z'), 'M0 0 L4 0 L4 3 L1 1 Z');
  assert.equal(absPath('M0 0c1 1 2 1 3 0s2-1 3 0'), 'M0 0 C1 1 2 1 3 0 C4 -1 5 -1 6 0'); assert.equal(absPath('M1 1s1 1 2 0'), 'M1 1 C1 1 2 2 3 1'); assert.equal(absPath('M1 1zm1 0l1 1'), 'M1 1 Z M2 1 L3 2');
});

test('EVERYWHERE IT SHOWS A MARK: the list, the HOW TO PLAY tab, the tile, the sign at the start all draw these four tubes', () => {
  const list = markSvg(ROW), sign = gameLogoSvg(ROW), art = read('js/ui/game-art.js');
  for (const t of MARKS.ccsolo.tubes) { assert.ok(list.includes(`d="${t.d}"`)); assert.ok(sign.includes(`d="${t.d}"`)); }
  assert.match(list, /stroke:#9cff7a;fill:none;stroke-width:5\.5/); assert.match(read('js/ui/help.js'), /markSvg\(g, 'help-mark'\)/); assert.match(art, /CCSOLO = markTile\('ccsolo', MARK_TILES\.ccsolo\)/);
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
  const news = OPEN.map(g => (g.id === 'borderline' ? { ...g, live: FIRST } : { ...g, live: g.live && '2026-01-01' })), old = news.map(g => ({ ...g, live: g.live && '2026-01-01' })), rest = SERVED.filter(x => x !== 'ccsolo' && x !== 'borderline');
  for (const at of [ny(FIRST, 4), ny(FIRST, 27.9), ny(LAST, 4), ny(LAST, 27.99)]) {
    assert.deepEqual(ids(news, SERVED, at), ['borderline', 'ccsolo', ...rest], 'under the NEW one'); assert.deepEqual(ids(old, SERVED, at), ['ccsolo', ...rest, 'borderline'], 'nothing NEW: on top');
    for (const none of [null, [], SERVED.filter(x => x !== 'ccsolo')]) { assert.equal(ids(news, none, at)[1], 'ccsolo', 'no served order, or one that does not know it yet'); assert.equal(ids(old, none, at)[0], 'ccsolo'); }
    const row = shelfOrder(news, SERVED, at).find(g => g.id === 'ccsolo'); assert.equal(row.isNew, false, 'never the NEW line');
  }
  const next = ny(AFTER, 4); assert.deepEqual(ids(old, SERVED, next), SERVED, 'the day after: the served order alone'); assert.deepEqual(ids(news, SERVED, next), ['borderline', ...SERVED.filter(x => x !== 'borderline')], 'a NEW game keeps its place');
  assert.deepEqual(ids(old, null, next), old.map(g => g.id), 'the config\'s order, as ever'); assert.deepEqual(ids(old.map(({ topUntil, ...g }) => g), SERVED, next), SERVED, 'the same as with no such field');
});

test('today\'s list: right under BORDERLINE; the 14 NEW days of other games did not change; two games held at once keep the served order', () => {
  const at = ny('2026-12-26', 18); assert.deepEqual(ids(OPEN, SERVED, at).slice(0, 2), ['borderline', 'ccsolo']); assert.deepEqual(ids(OPEN, null, at).slice(0, 2), ['borderline', 'ccsolo']);
  assert.equal(isNew('2026-12-26', '2027-01-08'), true); assert.equal(isNew('2026-12-26', '2027-01-09'), false);
  const two = [{ id: 'a' }, { id: 'b', topUntil: LAST }, { id: 'c', topUntil: LAST, live: LAST }, { id: 'd', topUntil: LAST }]; assert.deepEqual(ids(two, ['a', 'd', 'c', 'b'], ny(LAST, 12)), ['c', 'd', 'b', 'a'], 'NEW and held: NEW wins');
});

test('THE CITY: no sign yet, never on the roof board — JAYWALK is still there', () => {
  assert.ok(SIGN_HOLD.includes('ccsolo') && !signRoster(GAMES).some(g => g.id === 'ccsolo')); assert.equal(TV.rowLive(ROW), null);
  const faces = JSON.stringify([FIRST, LAST].map(k => TV.boardGames(k))); assert.match(faces, /jaywalk/); assert.doesNotMatch(faces, /ccsolo/);
});

test('SOLO ONLY: the title counts the games friends can play together (8); a room lists none of it, counts no vote for it, starts none; no board, no tab, no weekly goal', () => {
  const party = OPEN.filter(g => !(META[g.id] && META[g.id].SOLO_ONLY)); assert.equal(party.length, 8); assert.equal(OPEN.length, 9);
  const title = read('js/screens/title.js'), rc = read('js/screens/room-city.js'); assert.match(title, /const party = GAMES\.filter\(g => g\.playable && !\(META\[g\.id\] && META\[g\.id\]\.SOLO_ONLY\)\)\.length;/); assert.match(title, /party >= 4 \? `\$\{party\} ` : ''\}PARTY GAMES · ONE PHONE EACH/);
  assert.match(rc, /const playableIds = \(\) => GAMES\.filter\(g => g\.playable && !\(META\[g\.id\] && META\[g\.id\]\.SOLO_ONLY\)\)/); assert.equal((rc.match(/playableIds\(\)\.includes\(/g) || []).length, 2, 'the preselected game + MOST WANTED'); assert.doesNotMatch(rc, /x\.id === (?:id|mw\.dataset\.g) && x\.playable/);
  assert.ok(!BOARD_GAMES.includes('ccsolo') && !GOAL_GAMES.includes('ccsolo')); assert.doesNotMatch(/export const TABS = [^\n]*/.exec(read('js/board/view.js'))[0], /ccsolo/);
});
