// GLOW WORDS DAILY B — the play screen's pure half (js/games/glow/play.js), the share card's layout (js/games/glow/daily-share.js — pure parts),
// the mark + the ticket, the ticket's RESUME, the credits filter, the rules card's words (docs/glow.md "THE PLAY SCREEN").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INNER, hitTile, tilesAlong, stepPath, verdictOf, momentOf, pointsOf, SCALE, noteRate, clockOf, clockText, CARD_VISITS, cardFirst, lenBars, BAR_LABELS } from '../js/games/glow/play.js';
import { fingerprint, RUN_MS, touches } from '../js/games/glow/rules.js';
import { MARKS } from '../js/core/marks.js';
import { TICKET_ART, TICKET_INK } from '../js/daily/ticket-art.js';
import { ticketState } from '../js/daily/today-logic.js';

test('THE HIT ZONES: a tile counts only inside its inner 60 %; a diagonal never grabs a side neighbour', () => {
  assert.equal(INNER, 0.6);
  assert.equal(hitTile(0.5, 0.5), 0); assert.equal(hitTile(3.5, 3.5), 15); assert.equal(hitTile(1.5, 2.5), 9);
  assert.equal(hitTile(0.21, 0.5), 0); assert.equal(hitTile(0.19, 0.5), -1, 'the outer 20 % of a side: no tile');
  assert.equal(hitTile(0.95, 0.95), -1, 'the corner where four tiles meet: none');
  assert.equal(hitTile(-0.1, 1), -1); assert.equal(hitTile(4, 1), -1); assert.equal(hitTile(NaN, 1), -1);
  // every diagonal, centre to centre through the meeting point: only the two diagonal tiles (the start one first) — never the side neighbours
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const a = r * 4 + c, b = (r + 1) * 4 + c + 1;
    assert.deepEqual(tilesAlong(c + 0.5, r + 0.5, c + 1.5, r + 1.5), [a, b], `${a} → ${b} (↘)`);
    assert.deepEqual(tilesAlong(c + 1.5, r + 0.5, c + 0.5, r + 1.5), [r * 4 + c + 1, (r + 1) * 4 + c], `↙ from ${r * 4 + c + 1}`);
  }
  // a wobbly diagonal (a finger 0.15 of a tile off the line) still never touches the side neighbours
  assert.deepEqual(tilesAlong(0.5, 0.5, 1.65, 1.35), [0, 5]);
  // a fast flick across a whole row between two pointer events takes every tile on it, in order
  assert.deepEqual(tilesAlong(0.5, 0.5, 3.5, 0.5), [0, 1, 2, 3]);
});

test('THE PATH: a touching tile adds, backing onto the tile before un-selects, a used / far tile changes nothing', () => {
  let p = stepPath([], 5);
  assert.deepEqual(p, [5]);
  p = stepPath(p, 6); assert.deepEqual(p, [5, 6]);
  p = stepPath(p, 10); assert.deepEqual(p, [5, 6, 10]);
  assert.equal(stepPath(p, 10), p, 'the same tile: no change');
  assert.equal(stepPath(p, 5), p, 'a used tile (not the one before): no change');
  assert.equal(stepPath(p, 0), p, 'a tile that does not touch the last: no change');
  assert.deepEqual(stepPath(p, 6), [5, 6], 'back onto the tile before: the last un-selected');
  assert.deepEqual(stepPath(stepPath(p, 6), 5), [5], 'and again');
  assert.ok(p.every((t, i) => !i || touches(p[i - 1], t)));
});

test('INSTANT FEEDBACK on the phone: short · again (FOUND) · bad · good (+ its points); the moments by length', () => {
  const grid = 'GLOWNEONTUBESIGN', salt = 's1', fps = new Set(['GLOW', 'NEON'].map(w => fingerprint(salt, w)));
  assert.equal(verdictOf({ grid, path: [0, 1], salt, fps, found: new Map() }).v, 'short');
  assert.deepEqual(verdictOf({ grid, path: [0, 1, 2, 3], salt, fps, found: new Map() }), { v: 'good', w: 'GLOW', p: 1 });
  assert.equal(verdictOf({ grid, path: [0, 1, 2, 3], salt, fps, found: new Map([['GLOW', [0, 1, 2, 3]]]) }).v, 'again');
  assert.equal(verdictOf({ grid, path: [4, 5, 6], salt, fps, found: new Map() }).v, 'bad');
  assert.deepEqual([3, 5, 6, 7, 8, 12].map(momentOf), ['plain', 'plain', 'green', 'green', 'grid', 'grid'], '6+ letters = the ticket green · 8+ = the grid surges');
  assert.equal(pointsOf(['GLOW', 'NEONS', 'NEONSIGN']), 1 + 2 + 11);
});

test('THE TILE NOTES climb a rising scale per letter (a long word climbs), never past the table\'s top', () => {
  for (let k = 1; k < SCALE.length; k++) assert.ok(noteRate(k) > noteRate(k - 1), `tile ${k} is higher`);
  assert.equal(noteRate(15), noteRate(SCALE.length - 1), 'a 16-tile word holds the top note');
  assert.ok(noteRate(0) < 1 && noteRate(2) === 1, 'it starts a little under the file\'s own note');
  assert.ok(noteRate(SCALE.length - 1) <= 4.01, 'at most two octaves up');
});

test('THE CLOCK: the 3 · 2 · 1, the 80 s, the last 10 s, time\'s up', () => {
  assert.deepEqual([clockOf(-2500, RUN_MS).phase, clockOf(-2500, RUN_MS).n], ['count', 3]);
  assert.equal(clockOf(-400, RUN_MS).n, 1);
  const a = clockOf(0, RUN_MS); assert.equal(a.phase, 'live'); assert.equal(a.s, 80); assert.equal(a.frac, 1); assert.equal(clockText(a.s), '1:20');
  const b = clockOf(70_500, RUN_MS); assert.ok(b.last10); assert.equal(b.s, 10); assert.equal(clockText(b.s), '0:10');
  assert.equal(clockOf(69_000, RUN_MS).last10, false);
  const c = clockOf(80_000, RUN_MS); assert.equal(c.phase, 'over'); assert.equal(c.left, 0); assert.equal(c.last10, false);
});

test('THE RULES CARD: the first 3 visits; then PLAY + "?" — and its words are the owner\'s, word for word', () => {
  assert.equal(CARD_VISITS, 3);
  assert.deepEqual([0, 1, 2, 3, 9].map(cardFirst), [true, true, true, false, false]);
  const src = readFileSync('js/games/glow/daily-run.js', 'utf8');
  for (const s of ['HOW TO PLAY', 'through letters that touch — sideways, up, down or diagonal.', 'a word; you can’t use a tile twice in one word.', '— long words score big.', '3–4 LETTERS = 1 POINT · 8+ LETTERS = 11', 'OK · LET’S GO', 'THE CLOCK STARTS WHEN YOU TAP OK']) assert.ok(src.includes(s), s);
  assert.doesNotMatch(src, /WORD HUNT/i, 'never the other app\'s name');
  // START is called only from the card's OK / PLAY / RESUME (go) — never on the mount of a fresh visit
  assert.match(src, /onClick: play/); assert.doesNotMatch(src.replace(/function go\(\)[\s\S]*?\n {2}\}\n/, ''), /judge\.start\(\)/);
});

test('THE SHARE\'s ART: the word lengths as five bars (3 · 4 · 5 · 6 · 7+) from the server\'s per-length digits — never a word', async () => {
  assert.deepEqual(BAR_LABELS, ['3', '4', '5', '6', '7+']);
  assert.deepEqual(lenBars('a52110'), [10, 5, 2, 1, 1]);
  assert.deepEqual(lenBars('000012'), [0, 0, 0, 0, 3], '7 + 8+ = one bar');
  assert.deepEqual(lenBars(''), [0, 0, 0, 0, 0]); assert.deepEqual(lenBars('zz'), [35, 35, 0, 0, 0]);
  const S = await import('../js/games/glow/daily-share.js');
  const I = S.gwInputs({ p: 41, n: 23, lc: 'a75100', nb: 1, day: 'd20261210', words: ['GLOW'], grid: 'X'.repeat(16) });
  assert.deepEqual(Object.keys(I).sort(), ['day', 'lc', 'n', 'nb', 'p'], 'only the spoiler-free keys');
  assert.deepEqual(S.fiveLine({ inputs: I }), { big: '41 POINTS', stat: '23 WORDS' });
  assert.equal(S.shareLine(I), 'GLOW WORDS · 41 POINTS · 23 WORDS · neonspeakeasy.com');
  assert.equal(S.statOf(I), '23 WORDS · NEW DAILY BEST');
  const bars = S.barsOf(I);
  assert.deepEqual(bars.map(b => b.n), [10, 7, 5, 1, 0]); assert.equal(bars[0].h, 1); assert.equal(bars[4].h, 0); assert.ok(bars[3].h >= 0.2);
  assert.equal(S.fiveLine({ inputs: { p: 1, n: 1 } }).big, '1 POINT');
});

test('THE MARK + THE TICKET: GLOW WORDS\' 2 × 2 tiles + the swipe in the pair\'s green; its ticket wears it (night + day inks)', () => {
  const M = MARKS.glow;
  assert.equal(M.tubes.length, 3); assert.equal(M.tubes[1].col, '#9cff7a'); assert.equal(M.tubes[1].day, '#2e9a2a');
  assert.equal((M.tubes[0].d.match(/Z/g) || []).length, 4, 'four rounded tiles');
  assert.deepEqual(TICKET_INK.glow, TICKET_INK.coastclear, 'the pair shares COAST CLEAR\'s green');
  assert.match(TICKET_ART.glow, /--md:#2e9a2a/); assert.match(TICKET_ART.glow, /--mc:#9cff7a/);
  assert.doesNotMatch(TICKET_ART.glow, /A1\.2 1\.2 0 0\.24/, 'an arc\'s flags never scaled');
});

test('THE TICKET: a ONE-run daily — PLAY · IN PROGRESS → RESUME (its clock still running) · ADMITTED with its points', () => {
  const d = { id: 'glow', name: 'GLOW WORDS', tries: 1, hook: '80 seconds. One run.', measure: 'points' };
  const lineOf = (id, v) => `${Math.floor(v / 1e7)} POINTS`;
  assert.equal(ticketState({ day: 'd20261210' }, d, { lineOf }).act, 'PLAY');
  const prog = ticketState({ day: 'd20261210', tries: { glow: { left: 0, tries: [{ i: 0, open: 1, go: 1, z: 2 }] } } }, d, { lineOf });
  assert.equal(prog.st, 'progress'); assert.equal(prog.act, 'RESUME');
  const done = ticketState({ day: 'd20261210', mine: { glow: 41e7 + 23e4 + 53 }, tries: { glow: { left: 0, tries: [{ i: 0, p: 41, n: 23 }] } }, place: { glow: { p: 2, n: 9 } } }, d, { lineOf });
  assert.equal(done.st, 'done'); assert.equal(done.result, '41 POINTS'); assert.equal(done.act, null);
  // (a THREE-try daily with a try open is unchanged: not RESUME — FREEFALL's holds aside)
  assert.notEqual(ticketState({ day: 'd20261210', tries: { jaywalk: { left: 2, tries: [{ i: 0, open: 1 }] } } }, { id: 'jaywalk', tries: 3, measure: 'lanes' }).st, 'progress');
});

test('THE CREDITS: a DAILY-ONLY game\'s rows show once its daily is LIVE (GLOW WORDS from Thu Dec 10); every shipped kit file credited (THE PAD MACHINE: the textures + the sounds gone — their lines too)', async () => {
  const C = await import('../js/ui/credits.js');
  assert.equal(C.shownFor('glow', 'd20261209'), false); assert.equal(C.shownFor('glow', 'd20261210'), true);
  assert.equal(C.shownFor('lightsout', 'd20261210'), false, 'a game not playable stays hidden');
  const src = readFileSync('js/ui/credits.js', 'utf8');
  for (const s of ['Tilt Neon', 'Rubik', 'SCOWL']) assert.ok(src.includes(s), s);
  for (const s of ['Wood 021', 'Marble 015', 'Concrete 043 A', 'Kalimba C3', 'Pluck 1-C', 'TLbuzz2.wav', 'Mug_Tap.wav', 'TV Shutdown']) assert.ok(!src.includes(s), `${s} — its file left the repo with THE PAD MACHINE`);
});

test('THE CARDS (the owner): THE LONG WORD + FORTY earned + remembered on the server, SHOWN to a phone only once their art lands', async () => {
  const C = await import('../api/_lib/catalog.js');
  assert.deepEqual([...C.ART_PENDING].sort(), ['card-forty', 'card-longword']);
  const d = C.displayOf(['card-longword', 'card-forty', 'card-gilded']);
  assert.ok(!d['card-longword'] && !d['card-forty'] && d['card-gilded'], 'never named to a phone while the art is pending');
  const a = C.achDisplayOf(['the-long-word', 'forty']);
  assert.deepEqual(a, {}, 'their achievements stay quiet too');
  const r = C.withShow({ stats: { it: { 'card-longword': 1 }, ac: { 'the-long-word': 1 } } });
  assert.ok(!r.show.items['card-longword'] && !r.show.ach['the-long-word']);
});
