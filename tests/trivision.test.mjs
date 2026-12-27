// THE TRI-VISION (Nov 12 night — core/harbor-trivision.js; CITY PASS 2 — THE ROOF BOARD REDONE, the owner Dec 19 9:30 am + Dec 20 11:47 am): the
// roof board turns between THE NEWEST 8 GAMES with a day on the roof (+ THE WEEKLY CHAMPION in his week), each face the game's NAME drawn in code
// (screens/harbor/board-faces.js). The clock (every gap 45–60 s, the same on every phone, &force=trivision's 8 s), the newest 8 + the 9th off, no
// COMING SOON / OPEN NOW anywhere, the champion's week + five styles, the billposter home while it turns, the slats' ripple, the scene's pieces.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { triFaces, triKeeps, triClock, turnsBetween, chapterTurns, chapterHash, triKnobs, triProgress, slatU, slatLook, boardGames, BOARD_N, faceKey, newestFace,
  faceDates, setBoardChamp, champOn, champStyle, lastWeekKey, isChampId, sameFace, CHAMP_STYLES, rowLive } from '../js/core/harbor-trivision.js';
import { GAMES, DAILIES, setOwnerPhone } from '../js/config.js';
import { SCHEDULE, knob } from '../js/core/harbor-schedule.js';
import { weekKey } from '../js/core/week.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const TODAY = '2026-12-20';
/** a fixed server moment inside a week (Wed Dec 23 2026, noon ET) — TESTS ARE NEVER DATE-BOUND */
const WED = Date.UTC(2026, 11, 23, 17, 0, 0);

test('the timetable: billboard.trivision (every 45–60 s, a 1.2 s turn, readable slats); the HOLD\'EM / JAYWALK / THE DROP switch rows are gone', () => {
  const T = knob('billboard.trivision');
  assert.deepEqual(T.every, [45, 60]); assert.equal(T.turn, 1.2); assert.ok(T.slats >= 10 && T.slats <= 14, `${T.slats} slats`); assert.equal(T.force, 8);
  for (const id of ['billboard.holdem', 'billboard.jaywalk', 'billboard.drop']) assert.ok(!SCHEDULE.some(r => r.id === id), `${id}: retired with its poster`);
});

/** the six of the push day (Ben, Dec 26: THE ROOF SIGNS) */
const SIX = ['ccsolo', 'borderline', 'sideways', 'freefall', 'highrise', 'jaywalk'];
/** the rows with BOT BLITZ on (its own row, made playable) and GLOW WORDS as a game (it has no row yet) */
const later = (...more) => [...GAMES.filter(g => !more.some(m => m.id === g.id)), ...more];
const BB = { ...GAMES.find(g => g.id === 'botblitz'), playable: true, live: '2027-01-08' }, GW = { id: 'glow', name: 'GLOW WORDS', playable: true, live: '2027-01-15' };

test('THE NEWEST 8 (Ben, Dec 26): the push day = COAST CLEAR, BORDERLINE, SIDEWAYS, FREEFALL, HIGH RISE, JAYWALK; the days before it show what they showed; OVERCLOCK + PRISM DROP never', () => {
  assert.equal(BOARD_N, 8);
  const FIVE = ['sideways', 'freefall', 'highrise', 'jaywalk', 'holdem'];
  assert.deepEqual(boardGames(TODAY), FIVE); assert.deepEqual(boardGames('2026-12-25'), FIVE, 'HOLD\'EM\'s last day, counted');
  assert.deepEqual(boardGames('2026-12-26'), ['borderline', 'sideways', 'freefall', 'highrise', 'jaywalk'], 'Dec 26, as it was');
  assert.equal(GAMES.find(g => g.id === 'ccsolo').board, '2026-12-27'); assert.deepEqual(boardGames('2026-12-27'), SIX); assert.deepEqual(boardGames('2027-12-27'), SIX, 'HOLD\'EM never comes back');
  for (const k of [TODAY, '2026-12-26', '2026-12-27', '2027-06-01']) for (const id of ['overclock', 'prism']) assert.ok(!boardGames(k).includes(id), `${id}: no day on the roof`);
  // the past stays true: a day before a game's go-live never shows it
  assert.deepEqual(boardGames('2026-11-19'), ['jaywalk', 'holdem']);
  assert.deepEqual(boardGames('2026-11-07'), []);
  assert.equal(triFaces('2026-11-07'), null, 'fewer than two: no turning');
  // THE ONE DAY LINE: a go-live at 4 am ET counts from then, though the board's work day is still yesterday until the evening
  assert.equal(faceKey('2026-12-05', Date.UTC(2026, 11, 6, 10, 0)), '2026-12-06', '5 am ET Dec 6: SIDEWAYS\' day');
  assert.equal(faceKey('2026-12-05', null), '2026-12-05');
  assert.equal(triFaces('2026-12-05', Date.UTC(2026, 11, 6, 10, 0))[0], 'sideways');
  // the push day's champion is the seventh face; the board opens on the newest game: COAST CLEAR
  const F = triFaces('2026-12-27', Date.UTC(2026, 11, 27, 17), 0, { n: 'NEON', week: lastWeekKey(Date.UTC(2026, 11, 27, 17)) }); assert.deepEqual(F.slice(0, 6), SIX); assert.equal(F.length, 7); assert.ok(isChampId(F[6])); assert.equal(newestFace(F, faceDates()), 0);
});

test('EIGHT PLACES: BOT BLITZ joining makes seven, GLOW WORDS eight, JAYWALK stays each time; a ninth pushes the oldest off', () => {
  assert.deepEqual(boardGames('2027-01-07', later(BB)), SIX, 'the day before: as it was'); assert.deepEqual(boardGames('2027-01-08', later(BB)), ['botblitz', ...SIX]);
  assert.deepEqual(boardGames('2027-01-15', later(BB, GW)), ['glow', 'botblitz', ...SIX]);
  const nine = later(BB, GW, { id: 'newgame', name: 'NEW GAME', playable: true, live: '2027-02-01' });
  assert.deepEqual(boardGames('2027-01-31', nine), ['glow', 'botblitz', ...SIX]); assert.deepEqual(boardGames('2027-02-01', nine), ['newgame', 'glow', 'botblitz', ...SIX.slice(0, 5)], 'the ninth: JAYWALK is off');
});

test('A ROOF DAY: `live`, or else `board`; `boardUntil` = the last day, counted; a hidden game has none, on no phone, whatever its row says; every game with a day has a face', () => {
  const d = { id: 'x', playable: true };
  assert.equal(rowLive({ ...d, live: '2026-11-08' }), '2026-11-08'); assert.equal(rowLive({ ...d, board: '2026-11-09' }), '2026-11-09'); assert.equal(rowLive({ ...d, live: '2026-11-08', board: '2026-11-09' }), '2026-11-08', '`live` first');
  for (const bad of [null, d, { ...d, live: 'soon' }, { ...d, playable: false, live: '2026-11-08', board: '2026-11-08' }]) assert.equal(rowLive(bad), null);
  const two = [{ ...d, id: 'a', live: '2026-11-01', boardUntil: '2026-11-10' }, { ...d, id: 'b', board: '2026-11-05' }];
  assert.deepEqual(['2026-11-04', '2026-11-10', '2026-11-11'].map(k => boardGames(k, two)), [['a'], ['b', 'a'], ['b']]);
  // BOT BLITZ is hidden: not even a `live` / `board` day on its row shows it, on Ben's phone either
  const hid = later({ ...GAMES.find(g => g.id === 'botblitz'), live: '2026-12-01', board: '2026-12-01' }), row = GAMES.find(g => g.id === 'botblitz');
  assert.ok(!row.playable && row.preview && !row.live && !row.board);
  for (const own of [true, false]) { setOwnerPhone(own); try { assert.deepEqual(boardGames('2026-12-27', hid), SIX); assert.ok(!('botblitz' in faceDates(hid))); } finally { setOwnerPhone(false); } }
  // GLOW WORDS is only a daily: no row, so no face shows; its face's key is the id its row must have (docs/glow.md)
  assert.ok(!GAMES.some(g => g.id === 'glow') && DAILIES.some(x => x.id === 'glow'));
  const faces = read('js/screens/harbor/board-faces.js'), has = id => new RegExp(`\\n  ${id}\\(x, w, h\\) \\{`).test(faces);
  for (const id of [...GAMES.filter(g => rowLive(g)).map(g => g.id), 'botblitz', 'glow']) assert.ok(has(id), `${id}: its own face (board-faces.js GAMES)`);
  // the roof reads its day in ONE place; the games list never reads `board`
  assert.match(read('js/screens/harbor/signs.js'), /BOARD_GAME_IDS = new Set\(GAMES\.filter\(g => rowLive\(g\)\)\.map\(g => g\.id\)\)/);
  assert.doesNotMatch(read('js/core/game-order.js').replace(/\/\/.*$/gm, '').replace(/\/\*\*[\s\S]*?\*\//g, ''), /\bboard(Until)?\b/);
});

test('NO COMING SOON / OPEN NOW / NOW OPEN: not on a face, not in the board\'s content, not in /admin or the radio feed — the switches are gone', () => {
  const faces = read('js/screens/harbor/board-faces.js').replace(/\/\/.*$/gm, '').replace(/\/\*\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(faces, /COMING SOON|OPEN NOW|NOW OPEN/i);
  const signs = read('js/screens/harbor/signs.js'), bc = signs.slice(signs.indexOf('export function billboardContent'), signs.indexOf('/** THE GOOSENECK LAMPS'));
  assert.doesNotMatch(bc, /COMING SOON|OPEN NOW|NOW OPEN/, 'billboardContent: no bar on any face');
  for (const f of ['js/screens/harbor/holdem-art.js', 'js/screens/harbor/jaywalk-art.js', 'js/screens/harbor/highrise-art.js', 'js/screens/harbor/freefall-art.js', 'js/screens/harbor/drop-art.js', 'js/core/harbor-holdem.js',
    'assets/city/jaywalk/billboard.webp', 'assets/city/jaywalk/open-now.webp', 'assets/city/highrise/billboard.webp', 'assets/city/freefall/billboard.webp']) assert.ok(!existsSync(new URL(`../${f}`, import.meta.url)), `${f}: retired`);
  assert.doesNotMatch(read('api/admin.js'), /billboardSet|billboardJaywalk|billboardDrop|billboardState/, '/admin: no billboard switch');
  assert.doesNotMatch(read('js/admin/admin.js'), /ad-billboard|billboardState/);
  assert.doesNotMatch(read('api/_lib/radio.js'), /cleanHoldem|cleanJaywalk|cleanDropMode/, 'the feed: no switch');
  assert.doesNotMatch(read('js/screens/harbor/remote.js'), /setHoldem|setJaywalk|setDrop/);
  // the faces' content: self-lit + LED (no sun wash, no lamp pools, the same by day + night)
  assert.match(signs, /if \(show && show\.game && isBoardFace\(show\.game\)\) return \{ title: show\.game, sub: FACE_PAINT \? '' : 'WAIT', poster: show\.game, selfLit: true, led: true,/);
  assert.match(signs, /if \(!content\.led\) \{   \/\/ \(CITY PASS 2 — THE LED BILLBOARD EXCEPTION/);
});

test('THE WEEKLY CHAMPION\'s face: only in the champion\'s week (the week after the one won); no champion = no face; the lowest place in the rotation; never the opening face', () => {
  const thisWk = weekKey(WED), won = lastWeekKey(WED);
  assert.equal(won, 'w20261214'); assert.equal(thisWk, 'w20261221');
  const rec = { n: 'BLACKBIRDKID', week: won };
  assert.equal(champOn(rec, WED), 'BLACKBIRDKID', 'the champion\'s week');
  assert.equal(champOn(rec, WED + 7 * 864e5), null, 'the week after: gone');
  assert.equal(champOn({ n: 'X', week: thisWk }, WED), null, 'this week\'s race is not over: no champion yet');
  assert.equal(champOn(null, WED), null, 'nobody qualified: nothing');
  const F = triFaces(TODAY, WED, 0, rec);
  assert.equal(F.length, 6); assert.deepEqual(F.slice(0, 5), ['sideways', 'freefall', 'highrise', 'jaywalk', 'holdem']); assert.ok(isChampId(F[5]), F[5]);
  assert.equal(triFaces(TODAY, WED, 0, null).length, 5, 'no champion = not shown');
  assert.deepEqual(triFaces(TODAY, WED + 7 * 864e5, 0, rec), SIX, 'the week after = not shown (the six games of Dec 30)');
  assert.equal(newestFace(F, faceDates()), 0, 'the board still opens on the newest game');
  // the module state: setBoardChamp(rec) → triFaces' default
  setBoardChamp(rec); assert.equal(triFaces(TODAY, WED).length, 6); setBoardChamp(null); assert.equal(triFaces(TODAY, WED).length, 5);
  setBoardChamp({ n: '', week: won }); assert.equal(triFaces(TODAY, WED).length, 5, 'an empty name: no face'); setBoardChamp(null);
  assert.ok(sameFace('champ-1', 'champ-3') && !sameFace('champ-1', 'holdem') && sameFace('holdem', 'holdem'));
});

test('THE CHAMPION\'s FIVE STYLES: one per appearance, in turn (1 → 5, round again), from the city clock — every phone the same style at the same moment', () => {
  const N = 6, c = 5;
  // the style of appearance a = a % 5, held from the turn TO it until the next one
  for (let n = 0; n < 200; n++) { const s = champStyle(n, c, N), last = n - (((n - c) % N + N) % N); assert.equal(s, ((Math.floor(last / N) % 5) + 5) % 5, `n ${n}`); }
  const seq = []; for (let n = c; n < c + N * 10; n += N) seq.push(champStyle(n, c, N));
  assert.deepEqual(seq, [0, 1, 2, 3, 4, 0, 1, 2, 3, 4], 'each appearance the next style');
  for (let n = c; n < c + N; n++) assert.equal(champStyle(n, c, N), champStyle(c, c, N), 'the style holds between appearances');
  assert.equal(CHAMP_STYLES, 5);
  // the face id on the real clock: the same moment = the same id; a turn TO the champion = its style
  const rec = { n: 'NEON', week: lastWeekKey(WED) }, K = triKnobs();
  const T = turnsBetween(WED / 1000, WED / 1000 + 3600, K), ids = new Set();
  for (const t of T) { const C = triClock(t + 0.1, K, 0, 6); if (C.face === 5) { const F = triFaces(TODAY, (t + 0.1) * 1000, 0, rec); ids.add(F[5]); assert.equal(F[5], `champ-${champStyle(C.n, 5, 6)}`); } }
  assert.ok(ids.size >= 3, `an hour shows several styles in turn (${[...ids]})`);
  assert.deepEqual(triFaces(TODAY, WED, 0, rec), triFaces(TODAY, WED, 0, rec));
});

test('THE CHAMPION\'s NAME on the board: folded to the fonts\' letters (accents dropped, upper case); 12 letters fit; nothing left = CHAMPION', async () => {
  const src = read('js/screens/harbor/board-faces.js'), m = /export function champName\(n\) \{\n([\s\S]*?)\n\}/.exec(src);
  const champName = new Function('n', m[1]);
  assert.equal(champName('Zoë'), 'ZOE'); assert.equal(champName('neon_kid99'), 'NEON_KID99'); assert.equal(champName('🔥'), 'CHAMPION'); assert.equal(champName('a  b'), 'A B');
  assert.equal(champName('ABCDEFGHIJKL'), 'ABCDEFGHIJKL');
  // every character it keeps is one the champion's subset fonts carry (scripts/build-board-fonts.py FULL)
  const py = read('scripts/build-board-fonts.py'), full = /FULL = '(.*)'\n/.exec(py)[1].replace(/\\'/g, '\'');
  for (const ch of champName('A1 !"#$%&\'()*+,-./:;=?@[]^_{|}~Z')) assert.ok(full.includes(ch), `${ch} in the fonts`);
});

test('THE FONTS: self-hosted, subset, small; every face draws only with them (never a fallback); preloaded before a face shows (a face waits — no canvas until they are in)', () => {
  const src = read('js/screens/harbor/board-faces.js');
  const fams = [...src.matchAll(/'(NSB [A-Za-z]+)': '([a-z]+)'/g)].map(m => [m[1], m[2]]);
  assert.equal(fams.length, 10);
  let total = 0;
  for (const [, f] of fams) { const u = new URL(`../assets/fonts/board/${f}.woff2`, import.meta.url); assert.ok(existsSync(u), `${f}.woff2`); total += statSync(u).size; assert.ok(existsSync(new URL(`../assets/fonts/board/LICENSE-${f}.txt`, import.meta.url)), `${f}: its licence beside it`); }
  assert.ok(total < 80_000, `the board's fonts ${total} B — small`);
  const used = new Set([...src.matchAll(/'(NSB [A-Za-z]+)'/g)].map(m => m[1]));
  for (const f of used) assert.ok(fams.some(([n]) => n === f), `${f}: a self-hosted family`);
  assert.doesNotMatch(src.replace(/\/\/.*$/gm, ''), /sans-serif|serif"|Orbitron|Chakra|fonts\.googleapis/, 'no fallback family in a face\'s font string');
  assert.match(src, /if \(champId \? !CHAMP_FAM\.every\(f => loaded\.has\(f\)\) : !facesReady\(\)\) return null;/, 'no canvas before the fonts');
  assert.match(src, /x\.save\(\); x\.beginPath\(\); x\.rect\(0, 0, W, H\); x\.clip\(\);   \/\/ \(every glyph \+ its glow INSIDE the face\)/);
  // baked once per size: the painter copies a cached canvas
  assert.match(src, /const FACE_CACHE = new Map\(\);/); assert.match(src, /x\.drawImage\(cv, R\.x, R\.y, R\.w, R\.h\);/);
});

test('THE CLOCK: every gap between turns 45–60 s, two a chapter — the same answer for the same moment (every phone)', () => {
  const K = triKnobs(), T = turnsBetween(1_763_000_000, 1_763_000_000 + 86400 * 2, K);
  assert.ok(T.length > 3000, `${T.length} turns in two days`);
  for (let i = 1; i < T.length; i++) { const g = T[i] - T[i - 1]; assert.ok(g >= 45 - 1e-9 && g <= 60 + 1e-9, `gap ${g}`); }
  for (const t of T.slice(0, 40)) {
    const before = triClock(t - 0.01, K, 0, 5), at = triClock(t + 0.01, K, 0, 5), later = triClock(t + K.turn + 0.5, K, 0, 5);
    assert.equal(at.n, before.n + 1, 'one more turn'); assert.notEqual(at.face, before.face, 'the face moves on'); assert.ok(at.u > 0 && at.u < 0.05, 'the turn starts');
    assert.equal(later.u, null, 'over after `turn` s'); assert.equal(later.face, at.face);
  }
  assert.deepEqual(triClock(1_763_123_456.7, K), triClock(1_763_123_456.7, K));
  assert.equal(chapterHash(12345, 1924), chapterHash(12345, 1924)); assert.notEqual(chapterHash(12345, 1924), chapterHash(12346, 1924));
  const [a, b] = chapterTurns(100, K); assert.equal(a, 100 * 105); assert.ok(b - a >= 45 && b - a <= 60);
  assert.doesNotMatch(read('js/core/harbor-trivision.js').replace(/\/\/.*$/gm, ''), /Math\.(sin|random)|Date\.now/, 'the clock never reads a clock or Math.sin / Math.random');
  assert.deepEqual(turnsBetween(80, 120, K, 8), [80, 88, 96, 104, 112], '&force=trivision: a turn every 8 s');
  for (const t of [1794364216, 1794364224.5, 1800000000]) { const a5 = triClock(t, K, 8, 5), b6 = triClock(t, K, 8, 6); assert.equal(a5.at, b6.at); assert.equal(a5.face, a5.n % 5); assert.equal(b6.face, b6.n % 6); }
});

test('THE BILLPOSTER stays home while the board turns; THE RIPPLE; the turn holds the new face until its bake has landed', () => {
  assert.equal(triKeeps(TODAY), true); assert.equal(triKeeps('2026-11-07'), false);
  const n = 12;
  assert.equal(slatU(0, n, 0), 0); assert.equal(slatU(n - 1, n, 1), 1); assert.ok(slatU(0, n, 0.3) > slatU(n - 1, n, 0.3), 'the left slats first');
  const sm = slatLook(0.5); assert.ok(Math.abs(sm.a - 0.5) < 1e-9 && sm.la < 1 && sm.lb < 1);
  assert.equal(triProgress(0.6, 1.2, true), 0.5); assert.equal(triProgress(1.3, 1.2, true), 1); assert.equal(triProgress(1.3, 1.2, false), null); assert.equal(triProgress(21.2, 1.2, true, 20), null);
});

test('the scene: ONE lazy faces module (warmed for the opening face, it holds the reveal), the champion from `today`, a retry quiet until its 4th try, the slats on the crisp z 4', () => {
  const sc = read('js/screens/harbor/scene.js');
  assert.match(sc, /artTurn\('faces', \(\) => lazyImport\(import\('\.\/board-faces\.js'\), '\.\/board-faces\.js', import\.meta\.url\)\)/);
  assert.doesNotMatch(sc, /^import [^\n]*board-faces\.js/m, 'never the boot graph');
  assert.doesNotMatch(read('js/screens/harbor/signs.js'), /^import [^\n]*board-faces\.js/m);
  assert.match(sc, /if \(tri\.lastN == null\) tri\.pick = pin \|\| \(F \? F\[newestFace\(F, faceDates\(\)\)\] : null\);/, 'THE BOARD OPENS ON THE NEWEST GAME');
  assert.match(sc, /const bp = tri\.pick, board = !bp \|\| !!tri\.fx \|\| tri\.fails > 0 \|\| on > REVEAL_MAX - 500;/, 'the reveal waits for the faces (≤ REVEAL_MAX − 0.5 s)');
  assert.match(sc, /if \(tri\.fails === 4\) reportError\([^\n]*\n    else countQuiet\('trivision-retry'\);/, 'try 1 quiet — only a 4th failure is a row (the Dec 17 5:55 pm entry)');
  assert.ok(read('js/core/quiet-kinds.js').includes("'trivision-retry'"));
  assert.match(read('js/screens/harbor/board-faces.js'), /\$\{tries \? `\?retry=\$\{tries\}` : ''\}/, 'a retry asks a NEW address (Safari keeps a failed fetch)');
  assert.match(sc, /T\.onToday\(f\)/, 'the champion follows the dock\'s own `today`');
  assert.match(sc, /if \(tri\.champOff\) \{ try \{ tri\.champOff\(\); \}/, 'the watch leaves with the scene');
  assert.match(sc, /id: 'roofboard-tri', z: 4/); assert.match(sc, /if \(!S\.motion \|\| document\.visibilityState !== 'visible'\) \{ tri\.turn = null; return; \}/, 'reduced motion: a cut');
  assert.match(sc, /triClock\(clock\.now\(\) \/ 1000, K, triForce\(\), F\.length\)/);
  assert.match(sc, /tri\.shown = Math\.max\(0, F\.findIndex\(f => sameFace\(f, was\)\)\);/, 'the champion\'s style moving on keeps the face on show');
});

test('the remote panel: &force=board-face (+ &face=), &force=board-champ (+ &champ=) + &force=trivision each have a row; the old switches\' rows are gone', () => {
  const r = read('js/core/harbor-remote.js');
  assert.match(r, /\{ id: 'board-face', [^\n]*inputs: \['face'\]/); assert.match(r, /\{ id: 'board-champ', [^\n]*inputs: \['champ'\]/); assert.match(r, /\{ id: 'trivision', /);
  assert.doesNotMatch(r, /id: 'billboard-(holdem|jaywalk|drop)'/);
});
