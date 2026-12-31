// THE CARD PASS (Nov 7 — docs/harbor/passes/card-pass.md): B1 (an empty solo run never counts), B3 (the solo boards' labels), THE GIFT
// QUEUE's client half, the seven gift cards' wiring + THE SLIM-CARD LONG-NAME STANDARD's table. Pure checks; the server half of the
// queue lives in tests/integration/server.test.mjs, the looks in the harbor suite (cardfit) + the shots.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

// ---- B1 — AN EMPTY SOLO RUN NEVER COUNTS (OVERCLOCK's FABLE REVIEW): nothing answered + nothing scored → no solo XP, no streak, no count
const ocSolo = (cell, n = 6) => ({
  id: 'overclock', phase: 'final', mode: 'quick', settings: { mode: 'quick' }, total: n, participants: { s1: true },
  order: Array.from({ length: n }, () => 'truefalse'),
  results: Object.fromEntries(Array.from({ length: n }, (_, ci) => [ci, { s1: cell(ci) }])),
});
test('B1: an empty solo run (0 points, nothing answered) is marked empty and never counts — no XP, no streak, no solo count', async () => {
  const { extractMatch, soloEmpty } = await import('../js/core/match-report.js');
  const { matchStep } = await import('../js/core/progress.js');
  const { T0 } = await import('./fixtures/finals.mjs');
  const empty = ocSolo(() => ({ pts: 0, ok: 0, parts: 3 }));
  const row = extractMatch(empty).rows.s1;
  assert.equal(row.empty, 1, 'the row says empty');
  assert.ok(soloEmpty(empty, 's1', { score: 0 }));
  const r = matchStep(null, { key: 'E_1', gid: 'overclock', row, n: 1, now: T0 });
  assert.equal(r.skip, 'empty', 'skipped: no XP, no streak day, no solo-lane count, nothing written');
  // a run that never even opened a challenge (no results at all) is empty too
  const none = { ...empty, results: {} };
  assert.equal(extractMatch(none).rows.s1.empty, 1);
});
test('B1: a solo run counts with ≥ 1 answered part or a total > 0 — and a multiplayer 0 is never "empty"', async () => {
  const { extractMatch } = await import('../js/core/match-report.js');
  const { matchStep } = await import('../js/core/progress.js');
  const { T0 } = await import('./fixtures/finals.mjs');
  const { SOLO_XP } = await import('../js/core/ranks.js');
  // one right part, 0 points (a part that scored nothing still was answered)
  const onePart = ocSolo(ci => ({ pts: 0, ok: ci === 2 ? 1 : 0, parts: 3 }));
  const a = extractMatch(onePart).rows.s1;
  assert.ok(!a.empty, '≥ 1 answered part counts');
  const ra = matchStep(null, { key: 'P_1', gid: 'overclock', row: a, n: 1, now: T0 });
  assert.ok(!ra.skip); assert.equal(ra.xp.total, SOLO_XP); assert.ok(ra.streak.n >= 1, 'the streak counts');
  assert.equal(ra.next.day.so, 1, 'the solo-lane count');
  // a total > 0
  const pts = ocSolo(ci => ({ pts: ci === 0 ? 40 : 0, ok: 0, parts: 3 }));
  assert.ok(!extractMatch(pts).rows.s1.empty, 'a total > 0 counts');
  // a 2-player match where one player scored 0 still counts for both (B1 is the solo lane only)
  const two = { ...ocSolo(() => ({ pts: 0, ok: 0, parts: 3 })), participants: { s1: true, s2: true } };
  for (const ci of Object.keys(two.results)) two.results[ci].s2 = { pts: 50, ok: 1, parts: 3 };
  const ex = extractMatch(two);
  assert.ok(!ex.rows.s1.empty && !ex.rows.s2.empty);
  assert.ok(!matchStep(null, { key: 'M_2', gid: 'overclock', row: ex.rows.s1, n: 2, now: T0 }).skip);
});

// ---- B3 — THE BOARD's two SOLO BEST labels → QUICK · SOLO and STANDARD · SOLO
test('B3 → CITY PART 1 — OVERCLOCK = ONE BOARD: BEST QUICK RUN (short BEST SCORE), solo or in a room; its tab = that one board (no picker); the old three retired', async () => {
  const { boardDef, tabBoards, RETIRED_BOARDS } = await import('../js/core/boards.js');
  const q = boardDef('overclock-quick');
  assert.ok(q && q.both, 'one board for a solo run AND a room match');
  assert.equal(q.label, 'BEST QUICK RUN'); assert.equal(q.short, 'BEST SCORE');
  assert.deepEqual(tabBoards('overclock').map(b => b.id), ['overclock-quick'], 'its tab: that one board — no picker (board/view.js hides it under 2)');
  assert.deepEqual([...RETIRED_BOARDS].sort(), ['botblitz-r11', 'botblitz-r12', 'botblitz-r13', 'botblitz-r14', 'botblitz-r15', 'botblitz-r16', 'botblitz-r17', 'botblitz-r18', 'botblitz-r19', 'botblitz-r20', 'overclock-quick-solo', 'overclock-std', 'overclock-std-solo', 'sideways-solo', 'sideways-v11', 'sideways-v12', 'sideways-v14', 'sideways-v7']);   // (BOT BLITZ P4B: + botblitz-r11, the fresh board is botblitz-r12 · THE OLD BOARD BACK: sideways-v13 ON again, sideways-v14 retired · v13: + sideways-v12 · THE LATE GAME: + sideways-v11 · 7B: + sideways-v7 · SIDEWAYS P6: + its v6 board — the fresh board is sideways-v7)
  for (const id of RETIRED_BOARDS) assert.equal(boardDef(id), null, `${id}: no definition — never written, never shown (its rows kept)`);
  assert.doesNotMatch(read('js/core/boards.js'), /'SOLO BEST'/);
});

// ---- THE GIFT QUEUE (the client half): one card at a time, "GIFT n OF m", seen as each closes, never over a match
test('THE GIFT QUEUE (the phone): the reveal plays the line one card at a time, numbered, each marked seen by its key', () => {
  const src = read('js/profile/gift-reveal.js');
  assert.match(src, /export function playLine/);
  assert.match(src, /GIFT \$\{o\.n\} OF \$\{o\.of\}/, 'GIFT n OF m');
  assert.match(src, /action: 'giftSeen', k: o\.k/, 'each one seen by its key');
  assert.match(src, /NEXT GIFT ›/, 'tap → the next');
  assert.match(src, /inMatch\(\)/, 'never over a match');
  const srv = read('api/_lib/gifts.js');
  assert.match(srv, /ppriv\/\$\{pid\}\/gq/, 'the line lives in ppriv (server-only — no rules change)');
  assert.doesNotMatch(read('database.rules.json'), /"gq"/);
});

// ---- THE SLIM-CARD LONG-NAME STANDARD (the pure half; the live half = harbor `stripfit`, every strip with W × NAME_MAX + MAXIMILIANOS at 390):
//      every GIFT strip's hero (its face / subject) centred 0.75–0.85 across, clear of the gem; every strip with a hero caps its plate there
test('THE SLIM-CARD LONG-NAME STANDARD: every gift strip keeps its hero far right (0.75–0.85), the plate capped at the hero on every strip', async () => {
  const { HERO, heroMisses } = await import('../js/vault/hero.js');
  const { GIFT_CARDS } = await import('../js/core/gift-cards.js');
  assert.deepEqual(heroMisses(), []);
  const off = GIFT_CARDS.map(id => [id, HERO[id] && HERO[id][0]]).filter(([, b]) => !b || b[0] + b[2] / 2 < 0.75 || b[0] + b[2] / 2 > 0.85).map(([id, b]) => `${id} ${b ? (b[0] + b[2] / 2).toFixed(3) : 'no hero'}`);
  assert.deepEqual(off, [], 'every gift strip centred 0.75–0.85');
  const strip = read('js/vault/strip.js');
  assert.match(strip, /function heroRoom\(plate\) \{\n  const strip = plate\.parentElement;\n  if \(!strip \|\| !strip\.classList\.contains\('vl-strip'\)\) return '';/, 'the cap on every strip with a hero (not only the gifts)');
  // (THE HARDENING PASS — ONE OWNER OF THE SLIM CARD: the strip's cap is set by layStrip only — layStep (the full card's too) never writes a max-width)
  assert.match(strip, /export function layStrip\(plate\) \{\n  if \(!plate \|\| !plate\.isConnected\) return;\n  const room = heroRoom\(plate\); if \(plate\.style\.maxWidth !== room\) plate\.style\.maxWidth = room;\n  refit\(plate\.querySelector\('\.vl-name'\)\);\n  layStep\(plate\);/, 'a strip: the cap → the name\'s fit → the step, in one pass');
  const lay = strip.slice(strip.indexOf('function layStep('), strip.indexOf('const STEP_MIN'));
  assert.doesNotMatch(lay, /maxWidth/, 'a full card plate keeps its own cap (layStep never writes one)');
  assert.match(read('tests/integration/harbor-e2e/lobbyfix.mjs'), /G\('stripfit'[\s\S]*?NAME_MAX/, 'the live check reads NAME_MAX');
});
