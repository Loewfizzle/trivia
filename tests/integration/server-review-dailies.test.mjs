// THE SERVER-REVIEW PASS on the emulators (/api, no browser — docs/games/passes/server-review-dailies.md; the pure half:
// tests/server-review-dailies.test.mjs): the review's D3 probes as cases (Downloads\NEON\reviews\dec12-probes\dailies2\e01 / e02).
//   D3 (a) THE HOLD — a 2-guess PASSWORD and a 0-second COAST CLEAR are HELD (not counted, on /admin's HELD LIST, XP + the streak day paid);
//          RELEASE puts the day back in full; an honest median run is never held.
//   D3 (b) THE ANSWER GATE — a same-day (non-counting) profile gets its marks, never the shut door's word / the board, while the day is open;
//          a counting profile keeps it; a day that is over shows it.
//   cd tests/integration && node --test server-review-dailies.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_SECRET = 'emulator-pepper';   // (password.test.mjs's key: `blank()` needs a word sharing no letter with the answers)

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, forgetBudgets, forgetPids, forgetMade } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies } from '../../api/_lib/dailies.js';
import { heldList, heldRelease } from '../../api/_lib/held.js';
import { wordsFor, pwLists } from '../../api/_lib/pw.js';
import { ccBoard } from '../../api/_lib/cc.js';
import { forgetBoards } from '../../api/_lib/cc-board.js';
import { forgetClosed, forgetSwept } from '../../api/_lib/daily-close.js';
import { clearBoardCache } from '../../api/_lib/lb.js';
import { clearNoCount } from '../../api/_lib/nocount.js';
import { forgetWeek, forgetCrowned } from '../../api/_lib/week.js';
import { streakDay } from '../../js/core/streak.js';
import { GUESSES, PW_HOLD } from '../../js/games/password/logic.js';
import { CC_HOLD } from '../../js/games/coastclear/logic.js';

const NOW = Date.UTC(2026, 10, 10, 1, 0, 0);   // Mon Nov 9 2026, 8 pm Eastern (a FIXED test clock)
const DAY = 86_400_000;
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'pcount', 'streak', 'progress', 'dsched', 'dsecret', 'ffheld', 'week', 'nocount', 'shr', 'shrx', 'shrp'];
before(async () => { forgetPicks(); clearSwitchCache(); await loadDailies(); });
beforeEach(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetBoards(); forgetMade(); forgetBudgets(); forgetPids(); forgetClosed(); forgetSwept(); clearBoardCache(); clearNoCount(); forgetWeek(); forgetCrowned(); });
after(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); await deleteApp(fb().app); });   // (the next suite on these emulators starts clean — share-card.test.mjs reads `shr` whole)

/** a COUNTING profile (made a week ago) · a THROWAWAY (made an hour ago — the same streak day) */
const counting = (uid, name) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', NOW - 7 * DAY);
const throwaway = (uid, name) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', NOW - 3600e3);
const pidOf = uid => val(`uids/${uid}`);
const D = (uid, body, t) => dailyAction(uid, body, t);
const has = (o, w) => JSON.stringify(o).includes(`"${w}"`);

// ---- THE PASSWORD
const PW = { S: (u, t, day) => D(u, { action: 'start', game: 'password', ...(day ? { day } : {}) }, t), G: (u, w, t) => D(u, { action: 'guess', game: 'password', word: w }, t),
  F: (u, t) => D(u, { action: 'finish', game: 'password' }, t), E: (u, t) => D(u, { action: 'ended', game: 'password' }, t) };
function blank(answers) {
  const bad = new Set(answers.join(''));
  const w = pwLists().answers.find(x => ![...x].some(c => bad.has(c)) && new Set(x).size === 5) || [...pwLists().valid].find(x => ![...x].some(c => bad.has(c)));
  assert.ok(w, 'a word with none of the answers\' letters');
  return w;
}

test('D3 (b) THE ANSWER GATE — THE PASSWORD: a THROWAWAY\'s six misses close door 1 with NO word (the answer, a resume, `ended`); a counting profile gets it; the day over → shown', async () => {
  await throwaway('sr-throw', 'Throw'); await counting('sr-real', 'Real');
  const day = streakDay(NOW), [W1, W2] = await wordsFor(day), miss = blank([W1, W2]);
  // the review's e01: THROWAWAY 1 — "door 0 closed at its guess 6 → THE SERVER HANDS THE WORD" — now: no word
  await PW.S('sr-throw', NOW);
  const all = [];
  for (let i = 0; i < GUESSES; i++) all.push(await PW.G('sr-throw', miss, NOW + (i + 1) * 1e3));
  const last = all[GUESSES - 1];
  assert.equal(last.failed, true); assert.equal(last.done, true);
  assert.equal(last.word, undefined, 'the shut door\'s word is NOT handed to a same-day profile');
  assert.ok(!all.some(r => has(r, W1) || has(r, W2)), 'no answer names either word');
  const s = await PW.S('sr-throw', NOW + 10e3);
  assert.equal(s.run.doors[0].state, 'failed'); assert.equal(s.run.doors[0].word, null, 'a resume keeps it back too');
  assert.ok(!has(s, W1));
  // a REPEAT of the closing guess (its answer lost — FR7 FIXES A's k): answered from the record — still no word
  const again = await D('sr-throw', { action: 'guess', game: 'password', word: miss, k: GUESSES - 1 }, NOW + 11e3);
  assert.equal(again.again, true); assert.equal(again.word, undefined);
  const f = await PW.F('sr-throw', NOW + 12e3);
  assert.equal(f.counted, false, 'a same-day profile never counts');
  const e = await PW.E('sr-throw', NOW + 13e3);
  assert.equal(e.run.doors[0].word, null, '`ended` keeps it back'); assert.ok(!has(e, W1));
  // the control: a COUNTING profile's same run hands the word (the payoff of a played run — today's behaviour)
  await PW.S('sr-real', NOW);
  let r = null;
  for (let i = 0; i < GUESSES; i++) r = await PW.G('sr-real', miss, NOW + (i + 1) * 1e3);
  assert.equal(r.word, W1, 'a counting profile sees the word of its own shut door');
  // a run of YESTERDAY resumed today (a run across 4 am — never finished): that day can still be finished + counted by others (THE FRESH-EYES
  // REVIEW #1) — still no word; a DON'T COUNT profile (the owner's flag, counting by age) is gated too (#2)
  await throwaway('sr-late', 'Late');
  await PW.S('sr-late', NOW);
  for (let i = 0; i < GUESSES; i++) await PW.G('sr-late', miss, NOW + (i + 1) * 1e3);
  const next = await PW.S('sr-late', NOW + 9 * 3600e3, day);   // (the next streak day, 5 am Eastern — its start resumes yesterday's unfinished run)
  assert.equal(next.day, day, 'yesterday\'s run resumed on its own day');
  assert.equal(next.run.doors[0].word, null, 'yesterday can still be finished: the word stays back');
  await counting('sr-flag', 'Flagged'); await ref(`nocount/${await pidOf('sr-flag')}`).set({ at: NOW, by: 'x' }); clearNoCount();
  await PW.S('sr-flag', NOW);
  let fl = null;
  for (let i = 0; i < GUESSES; i++) fl = await PW.G('sr-flag', miss, NOW + (i + 1) * 1e3);
  assert.equal(fl.word, undefined, 'a DON\'T COUNT profile gets no word');
});

test('D3 (a) THE HOLD — THE PASSWORD: both doors in 2 guesses (the throwaway\'s words typed in) → HELD, not counted, on the HELD LIST (XP + streak paid); RELEASE → the day counts in full; a median 9-guess run never held', async () => {
  await counting('sr-cheat', 'Cheat'); await counting('sr-honest', 'Honest');
  const day = streakDay(NOW), base = `dly/password/${day}`, [W1, W2] = await wordsFor(day), miss = blank([W1, W2]);
  const cheat = await pidOf('sr-cheat'), honest = await pidOf('sr-honest');
  // the review's e01: "the paying finish {score: 2, counted: true, items: [card-safecracker …], points: 100}" — now HELD
  await PW.S('sr-cheat', NOW);
  await PW.G('sr-cheat', W1, NOW + 5e3);
  const g2 = await PW.G('sr-cheat', W2, NOW + 9e3);
  assert.equal(g2.done, true);
  assert.equal((await val(`${base}/p/${cheat}`)).hh, 1, 'the finishing guess marks the record HELD');
  const f = await PW.F('sr-cheat', NOW + 10e3);
  assert.equal(f.score, 2); assert.equal(f.counted, false); assert.equal(f.held, true);
  assert.ok(f.outcome && f.outcome.xp.total > 0, 'a held day still pays its XP'); assert.ok(f.outcome.streak, '… and its streak day');
  assert.ok(!(f.outcome.items || []).includes('card-safecracker'), 'no card while held');
  assert.equal(await val(`${base}/n`), null, 'out of the day\'s histogram');
  assert.equal(await val(`${base}/x/${cheat}`), 2, 'x = 2: YOUR SCORE IS BEING CHECKED');
  const t = await D('sr-cheat', { action: 'today' }, NOW + 11e3);
  assert.equal(t.gated.password, 'held');
  const rows = (await heldList()).filter(x => x.pid === cheat);
  assert.equal(rows.length, 1, 'ONE row on /admin\'s HELD LIST');
  assert.equal(rows[0].g, 'password'); assert.equal(rows[0].f, 2); assert.equal(rows[0].dy, 1); assert.equal(rows[0].key, `dly_password_${day}_0`);
  assert.match(rows[0].why, new RegExp(`BOTH DOORS IN 2 GUESSES \\(THE LINE: ${PW_HOLD.guesses} OR FEWER\\)`));
  // a finish sent again: the same answer, still one row
  await PW.F('sr-cheat', NOW + 12e3);
  assert.equal((await heldList()).filter(x => x.pid === cheat).length, 1);
  // an honest median run: 7 misses then the cracks (9 guesses in all) → counted, never held
  await PW.S('sr-honest', NOW);
  let k = 1;
  for (let i = 0; i < 4; i++) await PW.G('sr-honest', miss, NOW + (k++) * 20e3);
  await PW.G('sr-honest', W1, NOW + (k++) * 20e3);
  for (let i = 0; i < 3; i++) await PW.G('sr-honest', miss, NOW + (k++) * 20e3);
  await PW.G('sr-honest', W2, NOW + (k++) * 20e3);
  const h = await PW.F('sr-honest', NOW + k * 20e3);
  assert.equal(h.score, 9); assert.equal(h.counted, true); assert.equal(h.held, undefined);
  assert.equal((await val(`${base}/p/${honest}`)).hh, undefined);
  // RELEASE → the day counts in full: the histogram + N, EVERYONE's top, the points, the cards
  const rel = await heldRelease(rows[0].id, NOW + 3600e3);
  assert.equal(rel.day.score, 2); assert.equal(rel.day.first, true, 'the day counts only now');
  assert.equal(await val(`${base}/n`), 2, 'both runs in the day\'s N');
  assert.equal(await val(`${base}/x/${cheat}`), null, 'the gate taken off');
  const rec = await val(`${base}/p/${cheat}`);
  assert.equal(rec.hh, undefined); assert.ok(rec.rl > 0, 'released');
  const st = await val(`pstats/${cheat}`);
  assert.ok(st.dp && JSON.stringify(st.dp).includes('password'), 'DAILY POINTS paid on the release');
  assert.equal((await heldList()).filter(x => x.pid === cheat).length, 0, 'off the list');
  const t2 = await D('sr-cheat', { action: 'today' }, NOW + 3601e3);
  assert.equal((t2.gated || {}).password, undefined, 'the ticket counts now');
});

// ---- COAST CLEAR
const CC = (u, action, t, extra = {}) => D(u, { action, game: 'coastclear', ...extra }, t);
/** dig every safe cell (in order) from t, `gap` ms apart → the last answer */
async function clearRun(uid, t, gap, board) {
  const lights = new Set(board.lights);
  let r = null, at = t;
  for (let c = 0; c < board.w * board.h; c++) {
    if (lights.has(c)) continue;
    at += gap;
    r = await CC(uid, 'dig', at, { cell: c });
    if (r.done) break;
  }
  return { r, at };
}

test('D3 (b) THE ANSWER GATE — COAST CLEAR: a THROWAWAY caught gets NO board (the answer, a resume, `ended`); a counting profile gets it', async () => {
  await throwaway('sr-cthrow', 'Throw'); await counting('sr-creal', 'Real');
  const day = streakDay(NOW), board = await ccBoard(day);
  const dig3 = async (uid, t) => { let r = null; for (let i = 0; i < 3; i++) r = await CC(uid, 'dig', t + (i + 1) * 1e3, { cell: board.lights[i] }); return r; };
  // the review's e02: "throwaway run over after 12 digs: out=caught → the answer carries reveal: [7,13,21,…]" — now: no reveal
  await CC('sr-cthrow', 'start', NOW);
  const r = await dig3('sr-cthrow', NOW);
  assert.equal(r.done, true); assert.equal(r.out, 'caught');
  assert.equal(r.reveal, undefined, 'the board is NOT handed to a same-day profile'); assert.equal(r.hid, 1);
  const s = await CC('sr-cthrow', 'start', NOW + 10e3);
  assert.equal(s.run.done, true); assert.equal(s.run.reveal, undefined, 'a resume keeps it back');
  await CC('sr-cthrow', 'finish', NOW + 11e3);
  const e = await CC('sr-cthrow', 'ended', NOW + 12e3);
  assert.equal(e.run.reveal, undefined, '`ended` keeps it back');
  // the batch path (`moves`) too: a fresh throwaway caught inside one call
  await throwaway('sr-cthrow2', 'Throw2');
  await CC('sr-cthrow2', 'start', NOW);
  const b = await CC('sr-cthrow2', 'moves', NOW + 2e3, { list: board.lights.slice(0, 3).map(cell => ({ a: 'dig', cell })) });
  assert.ok(b.answers.every(a => !a.reveal), 'no answer of a batch carries the board');
  // the control: a counting profile caught → the board
  await CC('sr-creal', 'start', NOW);
  const c = await dig3('sr-creal', NOW);
  assert.deepEqual(c.reveal, board.lights, 'a counting profile sees the board after its own run');
});

test('D3 (a) THE HOLD — COAST CLEAR: a clear in ~0 s (the board typed in) → HELD, on the HELD LIST; RELEASE → counted; an honest 60-s clear never held', async () => {
  await counting('sr-ccheat', 'Cheat'); await counting('sr-chonest', 'Honest');
  const day = streakDay(NOW), base = `dly/coastclear/${day}`, board = await ccBoard(day);
  const cheat = await pidOf('sr-ccheat');
  await CC('sr-ccheat', 'start', NOW);
  const { r, at } = await clearRun('sr-ccheat', NOW, 1, board);   // (a dig a millisecond — the review's "28 ms on my clock")
  assert.equal(r.out, 'clear');
  assert.ok(at - NOW < CC_HOLD.clearMs);
  assert.equal((await val(`${base}/p/${cheat}`)).hh, 1, 'the finishing dig marks the record HELD');
  const f = await CC('sr-ccheat', 'finish', at + 1e3);
  assert.equal(f.counted, false); assert.equal(f.held, true);
  assert.ok(f.outcome && f.outcome.xp.total > 0, 'XP paid'); assert.ok(!(f.outcome.items || []).includes('card-ghost-run'), 'no GHOST RUN while held');
  const row = (await heldList()).find(x => x.pid === cheat);
  assert.ok(row, 'on the HELD LIST'); assert.equal(row.g, 'coastclear'); assert.match(row.why, /^A CLEAR IN \d+\.\d S \(THE LINE: UNDER 20 S\)$/);
  // the honest clear: a dig every ~2 s from its start → a clear well past the line → counted
  await CC('sr-chonest', 'start', NOW);
  const gap = Math.ceil(60e3 / (board.w * board.h - board.lights.length));
  const h = await clearRun('sr-chonest', NOW, gap, board);
  assert.equal(h.r.out, 'clear'); assert.ok(h.at - NOW >= CC_HOLD.clearMs);
  const hf = await CC('sr-chonest', 'finish', h.at + 1e3);
  assert.equal(hf.counted, true); assert.equal(hf.held, undefined);
  // RELEASE
  const rel = await heldRelease(row.id, NOW + 3600e3);
  assert.equal(rel.day.first, true);
  assert.equal(await val(`${base}/n`), 2);
  assert.equal(await val(`${base}/x/${cheat}`), null);
  const top = await val(`${base}/t`);
  assert.ok(JSON.stringify(top || {}).includes(cheat), 'on EVERYONE\'s top after the release');
});

// ---- D5 — THE SHARE CARD
import { deflateSync, crc32 } from 'node:zlib';
import { saveShareCard, CARD_W, CARD_H } from '../../api/_lib/share-card.js';
import { adminAction } from '../../api/admin.js';
import { dayOf, dayNum } from '../../js/core/streak.js';
/** a REAL PNG of the card's size — `seed` makes each one different bytes (share-card.test.mjs's maker) */
function png(seed = 0) {
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'latin1'), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td) >>> 0); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(CARD_W, 0); ihdr.writeUInt32BE(CARD_H, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc((CARD_W * 3 + 1) * CARD_H, 40 + (seed % 200));
  for (let y = 0; y < CARD_H; y++) raw[y * (CARD_W * 3 + 1)] = 0;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]).toString('base64');
}
const liveCodes = async pid => Object.entries((await val('shrx')) || {}).flatMap(([, cs]) => Object.entries(cs || {}).filter(([, o]) => o === pid || String(o).startsWith(`${pid}:`)).map(([c]) => c));
const storedCards = async pid => Object.entries((await val('shr')) || {}).filter(([, c]) => c && c.p === pid).map(([c]) => c);
const take = async () => true;   // (the 6-a-day cap is share-card.test.mjs's: here every upload reaches the slot)

test('D5 (a) ONE CODE: 10 different pictures uploaded AT ONCE — onto a slot that has its code (the review\'s e57–e59) and onto an empty one → every answer the SAME code, ONE live card', async () => {
  await counting('sr-shr', 'Sharer'); await counting('sr-shr2', 'Sharer2');
  const day = streakDay(NOW), G = 'password';
  for (const u of ['sr-shr', 'sr-shr2']) await ref(`dly/${G}/${day}/r/${await pidOf(u)}`).set(9);
  const pid = await pidOf('sr-shr'), pid2 = await pidOf('sr-shr2');
  // a slot that HAS its code (an earlier upload today), then a burst — the review's case: one extra live card per burst
  const first = await saveShareCard({ pid, day, games: [G], png: png(1), now: NOW, takeFn: take });
  for (let round = 0; round < 3; round++) {
    const rs = await Promise.all(Array.from({ length: 10 }, (_, i) => saveShareCard({ pid, day, games: [G], png: png(10 + round * 10 + i), now: NOW + 1e3, takeFn: take })));
    assert.deepEqual([...new Set(rs.map(r => r.code))], [first.code], `round ${round}: every answer is the slot's code`);
  }
  assert.equal(await val(`shrp/${pid}/${day}`), first.code);
  assert.deepEqual(await liveCodes(pid), [first.code], 'ONE live code in the index');
  assert.deepEqual(await storedCards(pid), [first.code], 'ONE card stored');
  // an EMPTY slot: the burst mints ONE code between them
  const rs2 = await Promise.all(Array.from({ length: 10 }, (_, i) => saveShareCard({ pid: pid2, day, games: [G], png: png(100 + i), now: NOW + 2e3, takeFn: take })));
  const codes2 = [...new Set(rs2.map(r => r.code))];
  assert.equal(codes2.length, 1, `one code: ${codes2}`);
  assert.equal(await val(`shrp/${pid2}/${day}`), codes2[0]);
  assert.deepEqual(await storedCards(pid2), codes2);
});

test('D5 (a)\'s twin — 10 STARTs at once on a day already started (the review\'s E6): every answer is the stored stamp', async () => {
  await counting('sr-st', 'Starter');
  const day = streakDay(NOW), pid = await pidOf('sr-st');
  await ref(`dly/password/${day}/s/${pid}`).set(NOW - 60e3);
  const rs = await Promise.all(Array.from({ length: 10 }, (_, i) => PW.S('sr-st', NOW + i)));
  assert.deepEqual([...new Set(rs.map(r => r.startedAt))], [NOW - 60e3]);
  assert.equal(await val(`dly/password/${day}/s/${pid}`), NOW - 60e3);
  // a fresh day: ONE stamp between ten
  await counting('sr-st2', 'Starter2');
  const rs2 = await Promise.all(Array.from({ length: 10 }, (_, i) => PW.S('sr-st2', NOW + 100 + i)));
  const at = await val(`dly/password/${day}/s/${await pidOf('sr-st2')}`);
  assert.deepEqual([...new Set(rs2.map(r => r.startedAt))], [at]);
});

test('D5 (b) /admin: REMOVE ALL CARDS + BLOCK UPLOADS — every live card of theirs (two days) gone at once, an upload refused (their phone shares the picture itself), audited; the second tap unblocks', async () => {
  const boss = await counting('sr-boss', 'Boss'); await counting('sr-bad', 'Bad'); await counting('sr-ok', 'Okay');
  process.env.ADMIN_PIDS = boss.pid;
  try {
    const today = streakDay(NOW), yday = dayOf(dayNum(today) - 1), bad = await pidOf('sr-bad'), ok = await pidOf('sr-ok');
    for (const [p, d] of [[bad, yday], [bad, today], [ok, today]]) await ref(`dly/password/${d}/r/${p}`).set(9);
    const y = await saveShareCard({ pid: bad, day: yday, games: ['password'], png: png(1), now: NOW, takeFn: take });
    const t = await saveShareCard({ pid: bad, day: today, games: ['password'], png: png(2), now: NOW, takeFn: take });
    const other = await saveShareCard({ pid: ok, day: today, games: ['password'], png: png(3), now: NOW, takeFn: take });
    assert.notEqual(y.code, t.code);
    const v0 = await adminAction('sr-boss', { action: 'player', pid: bad }, NOW + 1e3);
    assert.equal(v0.priv.shareBlocked, false);
    const v = await adminAction('sr-boss', { action: 'shareBlock', pid: bad, on: true }, NOW + 2e3);
    assert.deepEqual(v.share, { blocked: true, removed: 2 });
    assert.equal(v.priv.shareBlocked, true);
    assert.deepEqual([await val(`shr/${y.code}`), await val(`shr/${t.code}`), await val(`shrp/${bad}`), await liveCodes(bad)], [null, null, null, []], 'every card + slot + index row gone');
    assert.ok(await val(`shr/${other.code}`), 'another player\'s card untouched');
    assert.ok((await val(`ppriv/${bad}/shb`)).at > 0, 'the block: server-only (ppriv)');
    const log = Object.values((await val('audit')) || {}).find(a => a.act === 'shareBlock' && a.pid === bad);
    assert.ok(log && log.by === boss.pid && /2 cards removed/.test(log.b), 'audited');
    await assert.rejects(dailyAction('sr-bad', { action: 'shareCard', day: today, games: ['password'], png: png(4) }, NOW + 3e3), e => e.status === 403 && e.code === 'share_blocked', 'an upload refused — no link');
    assert.deepEqual(await liveCodes(bad), [], 'nothing stored');
    // the second tap: uploads again (a NEW code — the deleted links stay dead)
    const u = await adminAction('sr-boss', { action: 'shareBlock', pid: bad, on: false }, NOW + 4e3);
    assert.equal(u.priv.shareBlocked, false);
    const again = await saveShareCard({ pid: bad, day: today, games: ['password'], png: png(5), now: NOW + 5e3, takeFn: take });
    assert.ok(![y.code, t.code].includes(again.code));
    // not an admin: refused
    await assert.rejects(adminAction('sr-ok', { action: 'shareBlock', pid: bad, on: true }, NOW + 6e3), e => e.status === 403);
  } finally { process.env.ADMIN_PIDS = ''; }
});
