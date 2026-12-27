// SIDEWAYS DAILY B — the ticket, the end card's words, the share, the how-to's words, the go-live's text (PURE — docs/sideways.md "THE DAILY";
// the owner's decisions: docs/games/plan.md "THE SIDEWAYS DAILY — DAILY B"). The browser half: tests/integration/e2e-sideways-daily.mjs;
// the looks: tests/integration/daily-preview.html (&sw= · ?view=end&game=sideways · ?view=how).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DAILIES } from '../js/config.js';
import { META } from '../js/games/metas.js';
import { statOf, bestLine, HOWTO, swScore } from '../js/games/sideways/daily.js';
import * as SWS from '../js/games/sideways/daily-share.js';
import { ticketState, NEW_BEST, BEING_CHECKED, NOT_COUNTED } from '../js/daily/today-logic.js';
import { avgValue, pairRules, PAIR_RULE, PAIR_RULE_SW, PAIR_RULE_BR } from '../js/daily/week-text.js';
import { shareOf, closeTry } from '../api/_lib/sideways-tries.js';

const row = DAILIES.find(d => d.id === 'sideways');
const lineOf = (id, s) => META.sideways.scoreLine(s);
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('THE ROW: live from Mon Dec 14 (THE ONE DAY LINE) · THE HOW-TO\'s profile mark (`lesson`) · the score line reads the DAILY score (corners × 1e4 + PERFECT)', () => {
  assert.equal(row.liveFrom, 'd20261214');
  assert.equal(row.lesson, true, 'the profile\'s mark: the how-to seen (every device) — api/daily.js `lesson`');
  assert.equal(META.sideways.scoreLine(swScore(63, 14)), '63 CORNERS', 'DAILY A read the packed score as plain corners ("630014 CORNERS")');
  assert.equal(META.sideways.scoreLine(swScore(1, 0)), '1 CORNER');
  assert.equal(avgValue('sideways', 62.5), '62.5 CORNERS', 'THIS WEEK\'s average in its own measure (was FLOORS)');
});

test('THE TICKET (the shared kit): play · between (LAST TRY · n CORNERS, n TRIES LEFT) · held (RESUME) · done (the place) · gold · BEING CHECKED · NOT COUNTED TODAY', () => {
  const d = { ...row }, ss = swScore;
  const T = (tries, extra = {}) => ({ day: 'd20261214', tries: { sideways: { used: tries.length, left: 3 - tries.length, tries } }, mine: {}, ...extra });
  assert.equal(ticketState(T([]), d, { lineOf }).act, 'PLAY');
  const b = ticketState(T([{ i: 0, c: 63, p: 14 }], { mine: { sideways: ss(63, 14) } }), d, { lineOf });
  assert.equal(b.st, 'between'); assert.equal(b.result, 'LAST TRY · 63 CORNERS'); assert.equal(b.act, 'TRY AGAIN'); assert.equal(b.under, '2 TRIES LEFT');
  const h = ticketState(T([{ i: 0, c: 63, p: 14 }, { i: 1, open: 1, hl: 2, legs: 2 }], { mine: { sideways: ss(63, 14) } }), d, { lineOf });
  assert.equal(h.act, 'RESUME', 'a held try: RESUME');
  const three = [{ i: 0, c: 63 }, { i: 1, c: 88 }, { i: 2, c: 41 }];
  const done = ticketState(T(three, { mine: { sideways: ss(88, 21) }, place: { sideways: { p: 2, n: 7 } } }), d, { lineOf });
  assert.equal(done.st, 'done'); assert.equal(done.result, '88 CORNERS'); assert.equal(done.line.text, '2ND OF 7 PLAYERS');
  const gold = ticketState(T(three, { mine: { sideways: ss(88, 21) }, best: { sideways: { best: { s: ss(88, 21), day: 'd20261214' }, newBest: true } } }), d, { lineOf });
  assert.equal(gold.line.text, NEW_BEST); assert.ok(gold.line.gold);
  assert.equal(ticketState(T(three, { mine: { sideways: ss(88, 21) }, gated: { sideways: 'held' } }), d, { lineOf }).line.text, BEING_CHECKED);
  assert.equal(ticketState(T(three, { mine: { sideways: ss(88, 21) }, gated: { sideways: 'rejected' } }), d, { lineOf }).line.text, NOT_COUNTED);
});

test('THE END CARD\'s words: ONE stat line (PERFECT · cops escaped) · YOUR BEST TODAY · the gold NEW BEST TODAY (beat an earlier try) · NEW DAILY BEST (the ticket\'s gold)', () => {
  assert.equal(statOf({ p: 14, ce: 2 }), '14 PERFECT · 2 COPS ESCAPED');
  assert.equal(statOf({ p: 1, ce: 1 }), '1 PERFECT · 1 COP ESCAPED');
  assert.equal(statOf({ p: 9, ce: 0 }), '9 PERFECT', 'no chase escaped: the PERFECT alone');
  // try 1: nothing to beat today — the day's best is this try
  assert.deepEqual(bestLine({ c: 63, i: 0, tries: [], dayC: 63 }), { text: 'YOUR BEST TODAY · 63 CORNERS', gold: false });
  // try 2 worse than try 1: the day's best
  assert.deepEqual(bestLine({ c: 40, i: 1, tries: [{ i: 0, c: 63 }], dayC: 63 }), { text: 'YOUR BEST TODAY · 63 CORNERS', gold: false });
  // try 2 beats try 1: the gold line
  assert.deepEqual(bestLine({ c: 91, i: 1, tries: [{ i: 0, c: 63 }], dayC: 91 }), { text: 'NEW BEST TODAY · 91 CORNERS', gold: true });
  // an equal try never claims it
  assert.equal(bestLine({ c: 63, i: 1, tries: [{ i: 0, c: 63 }], dayC: 63 }).gold, false);
  // a NEW DAILY BEST (an all-time daily best set by THIS try) — the ticket's own gold words; a worse later try never says it
  assert.deepEqual(bestLine({ c: 104, i: 0, tries: [], dayC: 104, newDaily: true }), { text: `${NEW_BEST} · 104 CORNERS`, gold: true });
  assert.equal(bestLine({ c: 50, i: 2, tries: [{ i: 0, c: 104 }, { i: 1, c: 60 }], dayC: 104, newDaily: true }).text, 'YOUR BEST TODAY · 104 CORNERS');
  // later tries never count against an earlier one (the card of try 1 re-drawn)
  assert.equal(bestLine({ c: 63, i: 0, tries: [{ i: 0, c: 63 }, { i: 1, c: 91 }], dayC: 91 }).text, 'YOUR BEST TODAY · 91 CORNERS');
});

test('THE SHARE: the corners big + ONE stat line from the server\'s kept try — "14 PERFECT · 2 COPS ESCAPED" · BUSTED in the cops\' place; never the course, never the seed', () => {
  const I = SWS.swInputs({ c: [63, 88, 41], p: [14, 21, 9], e: [2, 1, 0], w: ['cop', 'car', 'out'], b: 1, nb: 0, day: 'd20261214', seed: 'dSECRET', ev: [1, 2, 3] });
  assert.deepEqual(Object.keys(I).sort(), ['b', 'c', 'day', 'e', 'g', 'nb', 'p', 'w'], 'v13: + g (each try’s stage — its zone) · the only keys — a seed / a log dropped');
  // (THE WEATHER ZONES: the zone the kept try reached rides in the one line — by its STAGE, never its corners: they hold its gems)
  I.g = [null, 3, null];
  assert.deepEqual(SWS.fiveLine({ inputs: I }), { big: '88 CORNERS', stat: '21 PERFECT · THE NEON FOG · 1 COP ESCAPED' });
  assert.equal(SWS.shareLine(I), 'SIDEWAYS · 88 CORNERS · 21 PERFECT · THE NEON FOG · 1 COP ESCAPED · neonspeakeasy.com');
  assert.deepEqual(SWS.fiveLine({ inputs: SWS.swInputs({ c: [30], p: [4], e: [0], w: ['out'], b: 0 }) }), { big: '30 CORNERS', stat: '4 PERFECT' }, 'nothing in CLEAR: the line as it always was');
  assert.equal(SWS.statLine({ p: 14, e: 2, w: 'cop' }), '14 PERFECT · BUSTED', 'the cop caught the kept try: BUSTED takes the cops\' place');
  assert.equal(SWS.statLine({ p: 14, e: 2, w: 'car' }), statOf({ p: 14, ce: 2 }), 'the share\'s stat = the end card\'s (a caught try aside)');
  // b missing / bad → the most corners (then PERFECT); nothing played → zeros
  assert.equal(SWS.swInputs({ c: [10, 30, 30], p: [0, 2, 5] }).b, 2);
  assert.deepEqual(SWS.fiveLine({ inputs: {} }), { big: '0 CORNERS', stat: '0 PERFECT' });
  assert.equal(SWS.dateOf('d20261214'), 'MON DEC 14');
  // the server's own inputs (api/_lib/sideways-tries.js#shareOf) carry nothing of the course
  let rec = { st: 1, n: 2, t: { 0: { u: 'u1', go: 5, z: 9, rs: 'v12', h: { 0: 7 } }, 1: { u: 'u1', go: 6, z: 9, rs: 'v12' } } };
  rec = closeTry(rec, 0, { c: 63, p: 14, ce: 2, w: 'cop', s: swScore(63, 14) }, { now: 10 });
  rec = closeTry(rec, 1, { c: 88, p: 21, ce: 1, w: 'car', s: swScore(88, 21) }, { now: 11 });
  const S = shareOf(rec, { day: 'd20261214', nb: true });
  assert.deepEqual(S, { c: [63, 88, null], p: [14, 21, null], e: [2, 1, null], w: ['cop', 'car', ''], g: [null, null, null], b: 1, nb: 1, day: 'd20261214' });
  assert.ok(!/seed|go|"z"|rs|"h"/.test(JSON.stringify(S)));
  assert.equal(SWS.fiveLine({ inputs: S }).big, '88 CORNERS');
});

test('THE WIRING: SHARE TODAY\'s section · TAP A FINISHED TICKET · the end card\'s SHARE · the week help names the second pair · the how-to\'s words + its OK starts the try', () => {
  assert.match(read('js/daily/share-today.js'), /sideways: \{ load: \(\) => lazyImport\(import\('\.\.\/games\/sideways\/daily-share\.js'\)/);
  assert.match(read('js/daily/end-sheet.js'), /if \(id === 'sideways'\)[\s\S]{0,400}games\/sideways\/daily-share\.js/);
  const run = read('js/games/sideways/daily-run.js');
  assert.match(run, /import\('\.\/daily-share\.js'\)/, 'SHARE — lazy, the server\'s inputs');
  assert.match(run, /S\.block\(' '\); howTo\(\(\) => \{ if \(gone \|\| !S\) return; S\.block\(''\); S\.tapGo\(\); \}\)/, 'the try starts ONLY at OK');
  assert.match(read('js/games/sideways/stage.js'), /tapGo\(\) \{ if \(state === 'ready' && !MATCH\) start\(\); \}/);
  assert.equal(HOWTO.head, 'HOLD THE SIDE YOU TURN TO');
  // the week help: each live pair's own line (`today`'s `pairs`; an older server's `pair` = the GLOW WORDS pair)
  assert.deepEqual(pairRules({ pairs: [['coastclear', 'glow'], ['drop', 'sideways']] }), [PAIR_RULE, PAIR_RULE_SW]);
  assert.deepEqual(pairRules({ pair: 1 }), [PAIR_RULE]);
  assert.deepEqual(pairRules({}), []);
  assert.deepEqual(pairRules({ pairs: [['drop', 'sideways'], ['breach', 'highrise']] }), [PAIR_RULE_SW, PAIR_RULE_BR], 'BREACH P4b: the alternating pair\'s line');
  assert.equal(avgValue('breach', 64), '64 POINTS');
  // ONE RULE FOR EVERY PAIR (the owner, Dec 20 5:33 pm): every pair's line = TAKE TURNS, every other day — never a weekday list; the pair's 3 / 2
  for (const L of [PAIR_RULE, PAIR_RULE_SW, PAIR_RULE_BR]) {
    assert.match(L, /take turns — one of them each day, every other day/, L);
    assert.doesNotMatch(L, /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/i, `no weekday: ${L}`);
    assert.match(L, /best 3 days\* \(2 days to be ranked\)/);
  }
  assert.match(PAIR_RULE_SW, /^\*SIDEWAYS\* and \*PRISM DROP\* take turns/);
  // DAILY B POLISH: the run's own HUD off under the end card (the console end screen's way — screen.js#showFinal) · the stage's title words
  // hidden under the how-to (they showed faintly through)
  assert.match(run, /function cardShell[\s\S]{0,1400}if \(S\) \{ S\.hudOff\(true\); S\.runLine\(''\); \}/, 'the HUD off when the end card goes up');
  assert.match(read('js/games/sideways/screen.js'), /S\.hudOff\(true\)/, 'the console end screen\'s own way');
  assert.match(read('css/daily.css'), /\.dy-sw:has\(\.dy-sw-how\) \.sw-hint \{ visibility: hidden; \}/, 'the title words hidden under the how-to');
  // SIDEWAYS' code budget: the daily's files never in the cartridge's preload graph
  const graph = read('js/games/preload-graph.js');
  for (const f of ['daily-run.js', 'daily-share.js', 'daily.js']) assert.ok(!graph.includes(`sideways/${f}`), `${f} out of the cartridge's graph`);
});
