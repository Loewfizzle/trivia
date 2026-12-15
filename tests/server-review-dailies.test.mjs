// THE SERVER-REVIEW PASS — the PURE half (docs/games/passes/server-review-dailies.md; the server half on the emulators:
// tests/integration/server-review-dailies.test.mjs). D3: THE HOLD's lines for THE PASSWORD + COAST CLEAR, THE ANSWER GATE's filters, the HELD
// LIST rows, the RELEASE's unhold on a one-try record.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as PW from '../js/games/password/logic.js';
import * as CC from '../js/games/coastclear/logic.js';
import { heldNode } from '../js/core/match-report.js';
import { unhold } from '../js/core/daily-release.js';

const ANS = ['CRANE', 'GUSTY'];
/** a run from a list of guesses (both doors in order — the server's own step) */
function play(guesses, now = 100_000) {
  let run = PW.createRun({ startedAt: 1 });
  let resp = null;
  for (const g of guesses) ({ run, resp } = PW.serverGuess(run, g, ANS, now));
  return { run, resp };
}

test('THE PASSWORD — THE HOLD\'s line: both doors in 3 or fewer IN ALL is held; 4 is not; one door is never held', () => {
  assert.equal(PW.PW_HOLD.guesses, 3);
  const held = gs => PW.pwTooPerfect(PW.scoreOf(play(gs).run));
  assert.equal(held(['CRANE', 'GUSTY']), true, '2 guesses — the review\'s e01');
  assert.equal(held(['SLATE', 'CRANE', 'GUSTY']), true, '3 guesses');
  assert.equal(held(['CRANE', 'SLATE', 'GUSTY']), true, '3 guesses, the other door slow');
  assert.equal(held(['SLATE', 'CRANE', 'PLANT', 'GUSTY']), false, '4 guesses — the best real run the Dec 15 backup kept');
  const median = ['SLATE', 'PLANT', 'TRACE', 'BRINE', 'CRANE', 'STORM', 'DUSTY', 'MUSTY', 'GUSTY'];
  assert.equal(held(median), false, 'the median (9) never');
  // door 1 only (locked out at THE BACK ROOM): never held, whatever the count
  const out = ['CRANE', 'SLATE', 'SLATE', 'SLATE', 'SLATE', 'SLATE', 'SLATE'];
  assert.equal(PW.scoreOf(play(out).run).doors, 1);
  assert.equal(held(out), false);
});

test('THE PASSWORD — THE ANSWER GATE: a shut door\'s word comes off an answer + a view; a solved door (the player\'s own guess) stays; nothing else moves', () => {
  const misses = Array(PW.GUESSES).fill('SLATE');
  const { run, resp } = play(misses);
  assert.equal(resp.failed, true); assert.equal(resp.word, 'CRANE');
  assert.equal(PW.showsWord(resp), true);
  const hid = PW.hideWords(resp);
  assert.equal(hid.word, undefined); assert.deepEqual(hid.marks, resp.marks); assert.equal(hid.done, true);
  assert.equal(resp.word, 'CRANE', 'a copy — the original untouched');
  assert.equal(PW.showsWord(run), true);
  const v = PW.hideWords(run);
  assert.equal(v.doors[0].word, null); assert.equal(v.doors[0].state, 'failed'); assert.equal(v.doors[0].guesses.length, PW.GUESSES);
  // a solved door: its word is the player's own last guess — not an answer to keep back
  const ok = play(['CRANE']);
  assert.equal(ok.resp.solved, true); assert.equal(PW.showsWord(ok.resp), false); assert.equal(PW.hideWords(ok.resp), ok.resp);
  assert.equal(PW.showsWord(ok.run), false);
  // the phone folds an answer without a word in: the door shut, no word, nothing thrown
  const phone = PW.applyGuess(PW.createRun({}), { door: 0, n: 1, marks: ['miss', 'miss', 'miss', 'miss', 'miss'], solved: false, failed: false, done: false }, 'SLATE');
  let r = phone;
  for (let i = 2; i <= PW.GUESSES; i++) r = PW.applyGuess(r, PW.hideWords({ door: 0, n: i, marks: ['miss', 'miss', 'miss', 'miss', 'miss'], solved: false, failed: i === PW.GUESSES, done: i === PW.GUESSES, word: 'CRANE' }), 'SLATE');
  assert.equal(r.done, true); assert.equal(r.doors[0].state, 'failed'); assert.equal(r.doors[0].word, null);
});

test('COAST CLEAR — THE HOLD\'s line: a clear\'s own clock (the pauses out) under 20 s is held; a caught run never; 58 s (the best real clear) never', () => {
  assert.equal(CC.CC_HOLD.clearMs, 20_000);
  const clear = (ms, p = null) => ({ st: 1000, e: 1000 + ms, o: 'clear', mv: ['d1'], ...(p ? { p } : {}) });
  assert.equal(CC.clearClockMs(clear(28)), 28);
  assert.equal(CC.ccTooFast(clear(28)), true, 'the review\'s e02 — 28 ms');
  assert.equal(CC.ccTooFast(clear(19_999)), true);
  assert.equal(CC.ccTooFast(clear(20_000)), false);
  assert.equal(CC.ccTooFast(clear(58_200)), false, 'the fastest clear the Dec 15 backup kept');
  assert.equal(CC.ccTooFast({ ...clear(5_000), o: 'caught' }), false, 'a caught run is never held');
  assert.equal(CC.ccTooFast({ st: 1000, mv: [] }), false, 'an unfinished run');
  // the pauses come OUT of the clock: 70 s on the wall, 60 s of it paused → a 10-s clear
  const paused = clear(70_000, { n: 1, ms: 60_000 });   // (the stored pause shape: logic.js#packP)
  assert.equal(CC.clearClockMs(paused), 10_000);
  assert.equal(CC.ccTooFast(paused), true);
  // no st on the record → the call's start
  assert.equal(CC.clearClockMs({ e: 5000, o: 'clear' }, 1000), 4000);
});

test('COAST CLEAR — THE ANSWER GATE: `reveal` comes off (a copy) and `hid` tells the end board a buoy stays the player\'s buoy', () => {
  const resp = { cells: [[3, 1]], lit: [7], spots: 3, done: true, out: 'caught', reveal: [7, 13, 21] };
  assert.equal(CC.showsBoard(resp), true);
  const hid = CC.hideBoard(resp);
  assert.equal(hid.reveal, undefined); assert.equal(hid.hid, 1); assert.deepEqual(hid.lit, [7]);
  assert.deepEqual(resp.reveal, [7, 13, 21], 'the original untouched');
  assert.equal(CC.hideBoard({ done: false }).hid, undefined, 'nothing to hide → as it was');
  // the end board without the board: a buoy is a buoy (never judged 'miss'), an unknown cell is shut; with it, a wrong buoy is a miss
  const view = { w: 3, h: 1, open: [[0, 1]], lit: [], done: true, out: 'caught' };
  assert.deepEqual(CC.endMap({ ...view, hid: 1 }, [2]).map(c => c.k), ['open', 'shut', 'buoy']);
  assert.deepEqual(CC.endMap({ ...view, reveal: [1] }, [2]).map(c => c.k), ['open', 'light', 'miss']);
  // the phone keeps `hid` as answers fold in
  assert.equal(CC.foldAnswer({ open: [], lit: [], spots: 0 }, { cells: [], lit: [], done: true, hid: 1 }).hid, 1);
});

test('THE HELD LIST rows: THE PASSWORD\'s + COAST CLEAR\'s held day — a daily (no board, dy), its own WHY; the RELEASE takes the record\'s hold off', () => {
  const pw = heldNode({ key: 'dly_password_d20261109_0', pid: 'P1', name: 'Cheat', r: { uid: 'P1', board: 'password-daily', v: 'held', g: 'password', f: 2, ff: '', so: 0, hm: 2, hl: 3 }, gid: 'password', at: 5, now: 10 });
  assert.equal(pw.g, 'password'); assert.equal(pw.f, 2); assert.equal(pw.dy, 1); assert.equal(pw.bd, 'password-daily');
  assert.equal(pw.why, 'BOTH DOORS IN 2 GUESSES (THE LINE: 3 OR FEWER)');
  const cc = heldNode({ key: 'dly_coastclear_d20261109_0', pid: 'P2', name: 'Fast', r: { uid: 'P2', board: 'coastclear-daily', v: 'held', g: 'coastclear', f: 0, ff: '', so: 0, hm: 28, hl: 20000 }, gid: 'coastclear', at: 5, now: 10 });
  assert.equal(cc.why, 'A CLEAR IN 0.0 S (THE LINE: UNDER 20 S)'); assert.equal(cc.dy, 1);
  // a one-try record: hh → rl (released); a second release finds nothing to take off
  const rec = { g: { 0: ['CRANE'], 1: ['GUSTY'] }, e: 99, hh: 1 };
  const u = unhold(rec, 0, 500);
  assert.equal(u.hh, undefined); assert.equal(u.rl, 500); assert.deepEqual(u.g, rec.g); assert.equal(u.e, 99);
  assert.equal(unhold(u, 0, 600), null);
});

// ---- D6 — GLOW WORDS' WRITE BOUND (the rules' half: tests/integration/rules.test.mjs "GLOW WORDS DAILY A — the proof node")
import { buildDay } from '../api/_lib/glow.js';
import { judgeWords, wordsOf, CHUNKS_MAX, WORDS_MAX } from '../api/_lib/glow-run.js';
import { packWord, unpackChunk, CHUNK_MAX, CHUNK_RE } from '../js/games/glow/rules.js';
import { readFileSync } from 'node:fs';

test('GLOW WORDS — THE WRITE BOUND: the record-size grid (254 words — the most in 20,000 built days) played whole, one word a chunk → every word judged OK; nothing past the bound is read', async () => {
  const { solve } = await import('../api/_lib/glow.js');
  const D = buildDay(14355);
  assert.equal(D.nw, 254, 'the biggest grid the measure found (docs/glow.md "THE WRITE BOUND")');
  assert.ok(CHUNKS_MAX >= 254 && WORDS_MAX >= 254 && CHUNKS_MAX === 400, 'the bound sits above it');
  const go = 1_000_000, words = [...solve(D.g).entries()], c = {};
  words.forEach(([w, path], i) => { const t = i * 300; c[i] = { s: packWord(w, path, t), at: go + t }; });
  const { ok, verdicts } = judgeWords({ grid: D.g, go, z: go + 110_000, node: { c } });
  assert.equal(ok.length, 254); assert.ok(verdicts.every(v => v.why === 'ok'));
  // keys past the bound (the rules refuse them — a node written before this pass could hold them) are never read
  const more = { ...c, 400: { s: 'GLOW.0154.c', at: go + 1000 }, 9999: { s: 'GLOW.0154.c', at: go + 1000 } };
  assert.equal(wordsOf({ c: more }).length, 254);
  // a chunk is ≤ 12 words — the phone's own pattern (unpackChunk) and the rules' (database.rules.json) say the same
  assert.equal(CHUNK_MAX, 12);
  assert.ok(unpackChunk(Array(12).fill('ABC.012.c').join(','))); assert.equal(unpackChunk(Array(13).fill('ABC.012.c').join(',')), null);
  const rules = readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8');
  const glow = rules.slice(rules.indexOf('"glow": {'), rules.indexOf('"jaywalk": {'));
  assert.ok(glow.includes('[0-9a-z]{1,3}){0,11}$/)'), 'the rules: ≤ 12 words a chunk');
  assert.ok(glow.includes('$i.matches(/^(0|[1-9][0-9]?|[1-3][0-9]{2})$/)'), 'the rules: keys 0…399');
  assert.equal(String(CHUNK_RE).includes('{0,11}'), true);
  // the bytes: 400 chunks of the longest chunk the rules take — the run's node can't pass ~200 KB (was ≈ 5.2 MB)
  assert.ok(CHUNKS_MAX * (480 + 40) <= 210_000);
});

test('THE PASSWORD + COAST CLEAR — their per-run records are BOUNDED by construction (server-written; the review\'s D6 asked): ≤ 12 words · ≤ the board\'s cells', () => {
  // THE PASSWORD: 2 doors × 6 guesses of 5 letters — a full record
  const full = PW.recordOf(play([...Array(6).fill('SLATE')]).run);
  assert.ok(JSON.stringify(full).length < 200);
  assert.equal(PW.canGuess(play([...Array(6).fill('SLATE')]).run), 'done', 'nothing more goes in');
  // COAST CLEAR: a move is stored only when it CHANGES the run (a repeat is free, nothing after the end) — ≤ one a cell
  const board = { w: 3, h: 1, lights: [2], open: [] };
  let rec = CC.newRecord(0);
  for (const cell of [0, 0, 0, 1, 1]) { const r = CC.serverAct(board, rec, 'dig', { cell }, 10); if (r.record) rec = r.record; }
  assert.ok(rec.mv.length <= 2, `repeats store nothing (${rec.mv.length})`);
});

// ---- A SEVENTH DAILY — the phone's counts follow the day's own list (any length)
import { dockState, sweepState, shareTodayLine, GAUNTLET_DONE } from '../js/daily/today-logic.js';
import { planToday, fiveLayout, FIVE } from '../js/daily/share-today.js';
import { sweptDay } from '../js/core/daily.js';

test('A SEVENTH DAILY: 5, 6, 7 and 8 dailies in a day — the dock count, THE GAUNTLET meter, SHARE TODAY (its line + its sections + their layout) and the server\'s GAUNTLET all follow the day\'s list', () => {
  const IDS = ['password', 'coastclear', 'glow', 'drop', 'jaywalk', 'highrise', 'freefall', 'sideways'];
  for (const n of [5, 6, 7, 8]) {
    const dailies = IDS.slice(0, n).map(id => ({ id, name: id.toUpperCase() }));
    const none = { day: 'd20261215', dailies, mine: {} };
    assert.deepEqual(dockState(none), { show: true, state: 'waiting', left: n }, `${n}: the dock counts every daily left`);
    const sw0 = sweepState(none);
    assert.equal(sw0.of, n, `${n}: one meter segment a daily`); assert.equal(sw0.segs.length, n);
    // all but the last done: one left, never swept
    const most = { ...none, mine: Object.fromEntries(IDS.slice(0, n - 1).map(id => [id, 9])) };
    assert.equal(dockState(most).left, 1, `${n}: the LAST one still counts`);
    assert.deepEqual([sweepState(most).done, sweepState(most).swept], [n - 1, false]);
    assert.match(shareTodayLine(most, (id, v) => String(v)), new RegExp(` · ${n - 1} of ${n} · `), `${n}: SHARE TODAY's line says ${n - 1} of ${n}`);
    assert.equal(sweptDay(Object.fromEntries(IDS.slice(0, n - 1).map(id => [id, 1])), IDS.slice(0, n)), false, `${n}: the server — not swept`);
    // all done: THE GAUNTLET cleared on the phone AND on the server
    const all = { ...none, mine: Object.fromEntries(IDS.slice(0, n).map(id => [id, 9])) };
    assert.deepEqual([dockState(all).state, sweepState(all).swept], ['done', true]);
    assert.ok(shareTodayLine(all, (id, v) => String(v)).includes(GAUNTLET_DONE));
    assert.equal(shareTodayLine(all, (id, v) => String(v)).split(' · ').filter(p => /^[A-Z]+ 9$/.test(p)).length, n, `${n}: every daily on the line`);
    assert.equal(sweptDay(Object.fromEntries(IDS.slice(0, n).map(id => [id, 1])), IDS.slice(0, n)), true);
    // SHARE TODAY's card: a section for every finished daily, laid out inside the card (never past its foot)
    const plan = planToday(all, {});
    assert.equal(plan.sections.length, n, `${n}: a section a daily`); assert.deepEqual(plan.notYet, []);
    const top = 222, bottom = 1200, L = fiveLayout(n, top, bottom);
    assert.ok(L.s <= 1 && L.ys[0] >= top && L.ys[n - 1] + FIVE.H * L.s <= bottom + 0.5, `${n}: inside the card (s ${L.s.toFixed(2)})`);
    assert.ok(L.s * FIVE.namePx >= 36, `${n}: a name still ≥ 36 px on the 1080 card (${(L.s * FIVE.namePx).toFixed(0)})`);
    const plan7 = planToday(most, {});
    assert.deepEqual([plan7.sections.length, plan7.notYet.length], [n - 1, 1], `${n}: NOT YET names the one left`);
  }
});
