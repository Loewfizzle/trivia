// THE PASSWORD on the emulators (PW1 — /api, no browser; docs/password.md "The server flow"): the server judges every guess — the answer never
// in any response before its door closes, an unplayed door's word never, a non-word costs nothing, the 6 cap, a second start = the same try with
// the same progress (a resume), one finish only (from the server's record), and production (no DAILY_TEST) refuses 'password'.
//   cd tests/integration && node --test password.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '20000';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
// (DM1 ADD-ON: the days come from THE DAILY SECRET, random per emulator run unless set — pinned here to the key these tests' days were picked
//  against: `blank()` needs a word sharing no letter with four answers, which some random days don't have)
process.env.DAILY_SECRET = 'emulator-pepper';

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction } from '../../api/daily.js';
import { loadDailies } from '../../api/_lib/dailies.js';
import { wordsFor, pwLists, PW_DAILY } from '../../api/_lib/pw.js';
import { unregisterDaily, dailyOf } from '../../js/core/daily.js';
import { streakDay } from '../../js/core/streak.js';
import { GUESSES, HIT } from '../../js/games/password/logic.js';

const NOW = Date.UTC(2026, 10, 10, 1, 0, 0);   // Mon Nov 9 2026, 8 pm Eastern
const DAY = 86_400_000;
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'pcount', 'streak', 'progress', 'dsched', 'dsecret'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, at = NOW - 7 * 86_400_000) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', at);
const rejects = async (p, status, code) => {
  try { await p; } catch (e) { assert.equal(e.status, status, `${code}: status ${e.status} (${e.message})`); if (code) assert.equal(e.code, code); return e; }
  assert.fail(`expected ${status} ${code}`);
};
const G = (uid, word, at) => dailyAction(uid, { action: 'guess', game: 'password', word }, at);
const S = (uid, at) => dailyAction(uid, { action: 'start', game: 'password' }, at);
const F = (uid, at, result = null) => dailyAction(uid, { action: 'finish', game: 'password', result }, at);
/** a valid word that misses every letter of both answers (so a door never closes early) */
function blank(answers) {
  const bad = new Set(answers.join(''));
  const list = pwLists().answers.filter(w => ![...w].some(c => bad.has(c)));
  const miss = list.find(w => new Set(w).size === 5) || [...pwLists().valid].find(w => ![...w].some(c => bad.has(c)));
  assert.ok(miss, 'a word with none of the answers\' letters');
  return miss;
}
const noLeak = (o, words) => { const s = JSON.stringify(o); for (const w of words) assert.doesNotMatch(s, new RegExp(`"${w}"`), `${w} leaked: ${s.slice(0, 200)}`); };

test('a clean crack: start → guesses judged by the server → THE BACK ROOM → finish from the record; the answers never early; a non-word costs nothing', async () => {
  await ensure('pw-ann', 'Ann');
  const day = streakDay(NOW);
  const [W1, W2] = await wordsFor(day);
  assert.notEqual(W1, W2); assert.match(W1, /^[A-Z]{5}$/);
  await rejects(G('pw-ann', 'ABOUT', NOW), 409, 'not_started');
  const s = await S('pw-ann', NOW);
  assert.equal(s.seed, undefined, 'a judged daily hands out NO seed');
  assert.equal(s.run.door, 0); assert.equal(s.run.doors[0].guesses.length, 0); assert.equal(s.done, null);
  noLeak(s, [W1, W2]);
  // a non-word: refused with NO cost (nothing stored)
  const e = await rejects(G('pw-ann', 'QZXWV', NOW + 1e3), 422, 'not_a_word');
  assert.equal(await val(`dly/password/${day}/p/${(await val('uids/pw-ann'))}`), null, 'nothing written');
  await rejects(G('pw-ann', 'ABOU', NOW + 1e3), 422, 'not_a_word');
  await rejects(G('pw-ann', '', NOW + 1e3), 422, 'not_a_word');
  // a miss, then the crack
  const miss = blank([W1, W2]);
  const g1 = await G('pw-ann', miss.toLowerCase(), NOW + 2e3);
  assert.equal(g1.door, 0); assert.equal(g1.n, 1); assert.deepEqual(g1.marks, ['miss', 'miss', 'miss', 'miss', 'miss']); assert.equal(g1.solved, false); assert.equal(g1.word, undefined); assert.equal(g1.done, false);
  noLeak(g1, [W1, W2]);
  const g2 = await G('pw-ann', W1, NOW + 3e3);
  assert.equal(g2.solved, true); assert.equal(g2.word, W1); assert.equal(g2.next, 1); assert.equal(g2.done, false); assert.ok(g2.marks.every(m => m === HIT));
  noLeak(g2, [W2]);
  // a second start = the same try with the same progress (a refresh / a resume): the marks + THE DOOR's word, THE BACK ROOM's hidden
  const s2 = await S('pw-ann', NOW + 4e3);
  assert.equal(s2.startedAt, s.startedAt);
  assert.equal(s2.run.door, 1); assert.deepEqual(s2.run.doors[0].guesses, [miss.toUpperCase(), W1]); assert.equal(s2.run.doors[0].word, W1); assert.equal(s2.run.doors[0].state, 'solved');
  assert.equal(s2.run.doors[1].word, null); assert.deepEqual(s2.run.doors[1].guesses, []);
  noLeak(s2, [W2]);
  // a finish before the run is done: refused
  await rejects(F('pw-ann', NOW + 5e3), 409, 'not_done');
  // (THE SERVER-REVIEW PASS: a miss on THE BACK ROOM too — both doors in 3 or fewer is THE HOLD's line: docs/password.md "THE HOLD")
  await G('pw-ann', miss, NOW + 30e3);
  const g3 = await G('pw-ann', W2, NOW + 60e3);
  assert.equal(g3.solved, true); assert.equal(g3.word, W2); assert.equal(g3.done, true); assert.equal(g3.finishedAt, NOW + 60e3);
  await rejects(G('pw-ann', miss, NOW + 61e3), 409, 'finished');
  // finish: the SERVER's record scores it — the phone's claim is ignored
  const f = await F('pw-ann', NOW + 62e3, { score: 2, lies: true });
  assert.equal(f.score, 4, '(2 − 2) × 100 + 4 guesses');
  assert.equal(f.stand.n, 1); assert.equal(f.outcome.streak.n, 1);
  // PW2 — THE REWARDS from the SERVER's record: a crack in 4 → KEYHOLE (the emblem) + SAFECRACKER (the card, ≤ 6); once
  assert.deepEqual(f.outcome.ach.map(a => a.id || a).sort(), ['keyhole', 'safecracker']);
  assert.ok(f.outcome.items.map(i => i.id || i).includes('emb-keyhole') && f.outcome.items.map(i => i.id || i).includes('card-safecracker'), JSON.stringify(f.outcome.items));
  const ps = await val(`pstats/${await val('uids/pw-ann')}`);
  assert.ok(ps.it['emb-keyhole'] && ps.it['card-safecracker'] && ps.ac.keyhole && ps.ac.safecracker && ps.pa.gf['password-crack'] === 1 && ps.pa.gf['password-safe'] === 1);
  const again = await F('pw-ann', NOW + 63e3, { score: 1 });
  assert.equal(again.score, 4); assert.equal(again.again, true); assert.equal(again.outcome, null);
  assert.equal(await val(`dly/password/${day}/n`), 1);
  assert.equal((await S('pw-ann', NOW + 64e3)).done, 4, 'a later start says: done, this score');
  await rejects(G('pw-ann', miss, NOW + 65e3), 409, 'finished');
  // the record on the server: words only — no marks, no answers beyond what was guessed
  const pid = await val('uids/pw-ann');
  const rec = await val(`dly/password/${day}/p/${pid}`);
  // (firebase hands dense keys back as arrays)
  assert.deepEqual([rec.g[0], rec.g[1], rec.e, Object.keys(rec).sort()], [[miss.toUpperCase(), W1], [miss.toUpperCase(), W2], NOW + 60e3, ['e', 'g']]);
});

test('THE DOOR held: six misses close door 1, its word shown, the run over — THE BACK ROOM never opened, its word in NO response; the cap', async () => {
  await ensure('pw-bob', 'Bob');
  const day = streakDay(NOW);
  const [W1, W2] = await wordsFor(day);
  const miss = blank([W1, W2]);
  await S('pw-bob', NOW);
  const all = [];
  for (let i = 0; i < GUESSES; i++) all.push(await G('pw-bob', miss, NOW + (i + 1) * 1e3));
  assert.equal(all[GUESSES - 1].failed, true); assert.equal(all[GUESSES - 1].word, W1); assert.equal(all[GUESSES - 1].done, true); assert.equal(all[GUESSES - 1].next, undefined);
  for (const r of all.slice(0, -1)) { assert.equal(r.word, undefined); noLeak(r, [W1, W2]); }
  noLeak(all, [W2]);
  await rejects(G('pw-bob', miss, NOW + 9e3), 409, 'finished', 'a 7th guess');
  const s = await S('pw-bob', NOW + 10e3);
  assert.equal(s.run.done, true); assert.equal(s.run.doors[0].state, 'failed'); assert.equal(s.run.doors[0].word, W1);
  assert.equal(s.run.doors[1].word, null); assert.equal(s.run.doors[1].state, 'open'); assert.deepEqual(s.run.doors[1].guesses, []);
  noLeak(s, [W2]);
  const f = await F('pw-bob', NOW + 11e3);
  assert.equal(f.score, 206, '(2 − 0) × 100 + 6');
});

test('THE BACK ROOM held: door 1 in two, six misses on door 2 → 100 + 8; the standing is LOW = better', async () => {
  await ensure('pw-cat', 'Cat');
  const day = streakDay(NOW);
  const [W1, W2] = await wordsFor(day);
  const miss = blank([W1, W2]);
  await S('pw-cat', NOW);
  await G('pw-cat', miss, NOW + 1e3);
  const open = await G('pw-cat', W1, NOW + 2e3);
  assert.equal(open.next, 1);
  let last = null;
  for (let i = 0; i < GUESSES; i++) last = await G('pw-cat', miss, NOW + (3 + i) * 1e3);
  assert.equal(last.failed, true); assert.equal(last.word, W2); assert.equal(last.done, true);
  const f = await F('pw-cat', NOW + 20e3);
  assert.equal(f.score, 108);
  assert.deepEqual((f.outcome.ach || []).map(a => a.id || a).filter(a => a === 'keyhole' || a === 'safecracker'), [], 'a held door: no KEYHOLE, no SAFECRACKER');
  // three finishers: Ann 4 · Cat 108 · Bob 206 → Cat beat Bob, not Ann
  assert.equal(f.stand.n, 3); assert.equal(f.stand.pct, 50);
});

test('PW2 — a crack in SEVEN: KEYHOLE but not SAFECRACKER (the threshold is six, from the record — never a phone\'s claim)', async () => {
  await ensure('pw-dan', 'Dan');
  const day = streakDay(NOW);
  const [W1, W2] = await wordsFor(day);
  const miss = blank([W1, W2]);
  await S('pw-dan', NOW);
  for (let i = 0; i < 5; i++) await G('pw-dan', miss, NOW + (i + 1) * 1e3);
  assert.equal((await G('pw-dan', W1, NOW + 7e3)).next, 1);
  assert.equal((await G('pw-dan', W2, NOW + 8e3)).done, true);
  const f = await F('pw-dan', NOW + 9e3, { flags: { safe: 1 }, guesses: 2 });
  assert.equal(f.score, 7);
  assert.deepEqual(f.outcome.ach.map(a => a.id || a).filter(a => a === 'keyhole' || a === 'safecracker'), ['keyhole']);
  const ps = await val(`pstats/${await val('uids/pw-dan')}`);
  assert.ok(ps.it['emb-keyhole'] && !ps.it['card-safecracker'] && ps.pa.gf['password-crack'] === 1 && !ps.pa.gf['password-safe']);
});

test('the day turns at 4 am Eastern: tomorrow is a new try with new words; the streak follows', async () => {
  const day0 = streakDay(NOW), day1 = streakDay(NOW + DAY);
  assert.notEqual(day0, day1);
  assert.notDeepEqual(await wordsFor(day0), await wordsFor(day1));
  const s = await S('pw-ann', NOW + DAY);
  assert.equal(s.done, null); assert.equal(s.run.door, 0); assert.equal(s.run.doors[0].guesses.length, 0);
  const [W1, W2] = await wordsFor(day1);
  await G('pw-ann', W1, NOW + DAY + 1e3); await G('pw-ann', W2, NOW + DAY + 2e3);
  const f = await F('pw-ann', NOW + DAY + 3e3);
  assert.equal(f.score, 2); assert.equal(f.outcome.streak.n, 2);
});

test('the cartridge: LOW is better, one bucket per score 2…206; the list is in; PRODUCTION (no DAILY_TEST) refuses the game', async () => {
  assert.equal(PW_DAILY.better, 'low'); assert.equal(PW_DAILY.buckets, 205); assert.equal(PW_DAILY.bucket(2), 0); assert.equal(PW_DAILY.bucket(206), 204);
  assert.ok(pwLists().n >= 1300, `${pwLists().n} answers`);
  assert.equal(PW_DAILY.verify(0, { score: 2 }, { startedAt: 1, record: null, day: 'd20261107' }), null, 'no record → no score, whatever the phone claims');
  // production: the env flag off → loadDailies registers nothing → 404 no_daily (the fake daily too)
  const saved = process.env.DAILY_TEST;
  process.env.DAILY_TEST = '';
  unregisterDaily('password'); unregisterDaily('test');
  try {
    loadDailies();
    assert.equal(dailyOf('password'), null);
    await rejects(S('pw-ann', NOW), 404, 'no_daily');
    await rejects(G('pw-ann', 'ABOUT', NOW), 404, 'no_daily');
    await rejects(dailyAction('pw-ann', { action: 'start', game: 'test' }, NOW), 404, 'no_daily');
  } finally { process.env.DAILY_TEST = saved; loadDailies(); }
  assert.ok(dailyOf('password'), 'back under the flag');
  // the guess action is for judged dailies only
  await dailyAction('pw-bob', { action: 'start', game: 'test' }, NOW);
  await rejects(dailyAction('pw-bob', { action: 'guess', game: 'test', word: 'ABOUT' }, NOW), 400, 'bad_action');
});

// ---- DFIX1 — A RUN KEEPS ITS OWN DAY: the 4 am Eastern turn never loses a run in flight (FABLE REVIEW #1 finding 1 — its probe is this test)
const TURN = Date.UTC(2026, 11, 2, 9, 0, 0);   // Wed Dec 2 2026, 4:00 am Eastern (EST)
const GD = (uid, word, at, day) => dailyAction(uid, { action: 'guess', game: 'password', word, day }, at);
const FD = (uid, at, day) => dailyAction(uid, { action: 'finish', game: 'password', result: null, day }, at);
const SD = (uid, at, day) => dailyAction(uid, { action: 'start', game: 'password', day }, at);

test('DFIX1 — the 4 am turn: start 3:58 → guesses across 4:00 → finish 4:00:30 records on the START\'s day, its streak day + its rewards', async () => {
  await ensure('pw-tom', 'Tom', TURN - 3 * DAY);
  const d0 = streakDay(TURN - 120e3), d1 = streakDay(TURN + 30e3);
  assert.equal(d0, 'd20261201'); assert.equal(d1, 'd20261202');
  const [W1, W2] = await wordsFor(d0);
  const s = await S('pw-tom', TURN - 120e3);
  assert.equal(s.day, d0);
  const miss = blank([W1, W2, ...await wordsFor(d1)]);
  await GD('pw-tom', miss, TURN - 100e3, d0);
  // past the turn: the run's own day goes on — the old words, the same record
  const g2 = await GD('pw-tom', W1, TURN + 10e3, d0);
  assert.equal(g2.day, d0); assert.equal(g2.solved, true); assert.equal(g2.word, W1);
  // an OLD phone (no day) is out of step after the turn — today has no start for it
  await rejects(G('pw-tom', W2, TURN + 15e3), 409, 'not_started');
  // a refresh across the turn (the phone asks for its run's day) resumes the old run: door 2, the same start
  const back = await SD('pw-tom', TURN + 18e3, d0);
  assert.equal(back.day, d0); assert.equal(back.startedAt, s.startedAt); assert.equal(back.run.door, 1); assert.deepEqual(back.run.doors[0].guesses, [miss, W1]);
  assert.equal(await val(`dly/password/${d1}/s/${await val('uids/pw-tom')}`), null, 'the resume opened nothing on the new day');
  await GD('pw-tom', miss, TURN + 19e3, d0);   // (THE SERVER-REVIEW PASS: 4 in all — 3 or fewer is THE HOLD's line)
  assert.equal((await GD('pw-tom', W2, TURN + 20e3, d0)).done, true);
  const f = await FD('pw-tom', TURN + 30e3, d0);
  assert.equal(f.day, d0); assert.equal(f.score, 4);
  assert.deepEqual(f.outcome.ach.map(a => a.id || a).sort(), ['keyhole', 'safecracker']);
  const pid = await val('uids/pw-tom');
  assert.equal(await val(`dly/password/${d0}/r/${pid}`), 4, 'recorded on the start\'s day');
  assert.equal(await val(`dly/password/${d1}/r/${pid}`), null);
  const ps = await val(`pstats/${pid}`);
  assert.equal(ps.st.d, d0, 'the streak day is the run\'s'); assert.equal(ps.st.n, 1);
  assert.ok(ps.m[`daily_password_${d0}`]);
  // ONE TRY still holds: the finished run is never reopened — a start asking for it gets TODAY's fresh run, a guess on it is refused
  const s1 = await SD('pw-tom', TURN + 40e3, d0);
  assert.equal(s1.day, d1); assert.equal(s1.done, null); assert.equal(s1.run.door, 0); assert.equal(s1.run.doors[0].guesses.length, 0);
  await rejects(GD('pw-tom', miss, TURN + 41e3, d0), 409, 'finished');
  // and today's run counts as today (the streak goes on to 2)
  const [V1, V2] = await wordsFor(d1);
  await GD('pw-tom', V1, TURN + 50e3, d1); await GD('pw-tom', V2, TURN + 60e3, d1);
  const f1 = await FD('pw-tom', TURN + 70e3, d1);
  assert.equal(f1.day, d1); assert.equal(f1.outcome.streak.n, 2);
});

test('DFIX1 — the review\'s case: both doors cracked at 3:58:40, the finish lands at 4:00:30 → recorded (never 409 not_started)', async () => {
  await ensure('pw-uma', 'Uma', TURN - 3 * DAY);
  const d0 = streakDay(TURN - 120e3);
  const [W1, W2] = await wordsFor(d0);
  await S('pw-uma', TURN - 120e3);
  await GD('pw-uma', W1, TURN - 90e3, d0);
  assert.equal((await GD('pw-uma', W2, TURN - 80e3, d0)).done, true);
  const f = await FD('pw-uma', TURN + 30e3, d0);
  assert.equal(f.score, 2); assert.equal(f.day, d0); assert.ok(f.outcome && f.outcome.streak.n === 1);
});

test('DFIX1 — the abuse checks: a made-up day, two days back, tomorrow, a day with no start → refused; a start never opens yesterday afresh', async () => {
  await ensure('pw-wes', 'Wes', TURN - 3 * DAY);
  const d1 = streakDay(TURN + 60e3), d0 = 'd20261201';
  const s = await SD('pw-wes', TURN + 60e3, d0);   // no start on d0: the start is today's, nothing written on d0
  assert.equal(s.day, d1);
  const pid = await val('uids/pw-wes');
  assert.equal(await val(`dly/password/${d0}/s/${pid}`), null, 'never a start on yesterday\'s day');
  const [W1] = await wordsFor(d1);
  await rejects(GD('pw-wes', W1, TURN + 61e3, d0), 409, 'not_started');            // yesterday, but no start there
  await rejects(GD('pw-wes', W1, TURN + 61e3, 'd20261130'), 400, 'bad_day');        // two back
  await rejects(GD('pw-wes', W1, TURN + 61e3, 'd20261203'), 400, 'bad_day');        // tomorrow
  await rejects(GD('pw-wes', W1, TURN + 61e3, 'd99999999'), 400, 'bad_day');        // made up
  await rejects(GD('pw-wes', W1, TURN + 61e3, 'yesterday'), 400, 'bad_day');
  await rejects(GD('pw-wes', W1, TURN + 61e3, { k: d0 }), 400, 'bad_day');
  await rejects(FD('pw-wes', TURN + 61e3, 'd20261130'), 400, 'bad_day');
  assert.equal((await SD('pw-wes', TURN + 62e3, 'd20261130')).day, d1, 'a start asking two days back: today\'s (the same try)');
  // a day of a run that was never on this profile's books → the guess goes nowhere; today's run is untouched
  assert.equal(await val(`dly/password/${d1}/p/${pid}`), null);
  // the clean errors (DFIX1 Group 3): a move THE PASSWORD doesn't own, a null body, a non-object
  await rejects(dailyAction('pw-wes', { action: 'dig', game: 'password', cell: 3 }, TURN + 63e3), 400, 'bad_action');
  await rejects(dailyAction('pw-wes', { action: 'pause', game: 'password' }, TURN + 63e3), 400, 'bad_action');
  await rejects(dailyAction('pw-wes', null, TURN + 63e3), 400, 'bad_action');
  await rejects(dailyAction('pw-wes', 'guess', TURN + 63e3), 400, 'bad_action');
  await rejects(dailyAction('pw-wes', { action: 'guess', game: 'password', word: { w: 'ABOUT' } }, TURN + 63e3), 422, 'not_a_word');
  await rejects(dailyAction('pw-wes', { action: 'guess', game: { id: 'password' } }, TURN + 63e3), 404, 'no_daily');
});

// FR7 FIXES A — DY2 (FR7-B's MUST-FIX): a guess whose answer is LOST is never counted twice — the guess carries its place `k`; a repeat is
// answered from the record (nothing written); a different word on a filled row → out_of_step; an old phone (no k) keeps the old path
const GK = (uid, word, k, at) => dailyAction(uid, { action: 'guess', game: 'password', word, k }, at);
test('FR7 FIXES A — DY2: THE GUESS IS IDEMPOTENT — a retry after a lost answer is the same answer, never guess n + 1', async () => {
  await ensure('pw-dy2', 'Dee');
  const day = streakDay(NOW), [W1, W2] = await wordsFor(day), miss = blank([W1, W2]);
  await S('pw-dy2', NOW);
  const pid = await val('uids/pw-dy2'), recOf = () => val(`dly/password/${day}/p/${pid}`);
  const a = await GK('pw-dy2', miss, 0, NOW + 1e3);
  assert.equal(a.n, 1);
  // the answer was lost on the way back; ENTER again → the SAME answer, the record unchanged
  const before = JSON.stringify(await recOf());
  const b = await GK('pw-dy2', miss, 0, NOW + 2e3);
  assert.equal(b.again, true); assert.equal(b.n, 1); assert.deepEqual(b.marks, a.marks);
  assert.equal(JSON.stringify(await recOf()), before, 'nothing written');
  // a different word on that row = out of step (the phone resyncs); a k past the end too
  await rejects(GK('pw-dy2', W1, 0, NOW + 3e3), 409, 'out_of_step');
  await rejects(GK('pw-dy2', W1, 5, NOW + 3e3), 409, 'out_of_step');
  // the lost answer that OPENED THE FRONT DOOR: the retry is that answer, never guess 1 of THE BACK ROOM
  const open = await GK('pw-dy2', W1, 1, NOW + 4e3);
  assert.equal(open.next, 1);
  const again = await GK('pw-dy2', W1, 1, NOW + 5e3);
  assert.equal(again.again, true); assert.equal(again.next, 1); assert.equal(again.word, W1);
  const s = await S('pw-dy2', NOW + 6e3);
  assert.deepEqual(s.run.doors[1].guesses, [], 'THE BACK ROOM untouched');
  // the finishing guess, lost and retried: the same done + finish time; then finish scores 3 (never 4)
  const fin = await GK('pw-dy2', W2, 2, NOW + 7e3);
  const fin2 = await GK('pw-dy2', W2, 2, NOW + 8e3);
  assert.equal(fin2.again, true); assert.equal(fin2.done, true); assert.equal(fin2.finishedAt, fin.finishedAt);
  assert.equal((await F('pw-dy2', NOW + 9e3)).score, 3);
  // an old phone (no k): the old path — a second SLATE is a second guess (accepted as before)
  await ensure('pw-old', 'Old'); await S('pw-old', NOW);
  await G('pw-old', miss, NOW + 1e3); const o2 = await G('pw-old', miss, NOW + 2e3);
  assert.equal(o2.n, 2, 'no k = the old path (kept for a phone on the old script)');
});

test('FIXES R2 — TAP A TICKET: `ended` = YOUR OWN finished run of today (the end screen, read-only); unfinished → refused, never a start; another\'s → never', async () => {
  const E = (uid, at) => dailyAction(uid, { action: 'ended', game: 'password' }, at);
  await ensure('pw-tk1', 'Tik'); await ensure('pw-tk2', 'Tok'); await ensure('pw-tk3', 'Tak');
  const day = streakDay(NOW), base = `dly/password/${day}`;
  const [W1, W2] = await wordsFor(day);
  const miss = blank([W1, W2]);
  // never started: refused — and NOTHING written (no start, no clock)
  await rejects(E('pw-tk3', NOW), 409, 'not_finished');
  const tk3 = await val(`uids/pw-tk3`);
  assert.equal(await val(`${base}/s/${tk3}`), null, 'an `ended` never starts a run');
  // unfinished: refused — the answers + board stay on the server
  await S('pw-tk1', NOW);
  await G('pw-tk1', miss, NOW + 1e3);
  const e1 = await rejects(E('pw-tk1', NOW + 2e3), 409, 'not_finished');
  noLeak(e1.message, [W1, W2]);
  // finished: the run view — its marks + the closed door's word; the unplayed door's word never
  for (let i = 1; i < GUESSES; i++) await G('pw-tk1', miss, NOW + (i + 2) * 1e3);
  await F('pw-tk1', NOW + 20e3);
  const r = await E('pw-tk1', NOW + 21e3);
  assert.equal(r.day, day); assert.equal(r.done, 206);
  assert.equal(r.run.done, true); assert.equal(r.run.doors[0].state, 'failed'); assert.equal(r.run.doors[0].word, W1); assert.equal(r.run.doors[0].guesses.length, GUESSES);
  assert.equal(r.run.doors[0].marks.length, GUESSES); noLeak(r, [W2]);
  // someone else: only ever THEIR OWN run (the caller's pid — never a pid in the call): tk2 never played → refused, tk1's run never handed over
  const e2 = await rejects(dailyAction('pw-tk2', { action: 'ended', game: 'password', pid: await val('uids/pw-tk1') }, NOW + 22e3), 409, 'not_finished');
  noLeak(e2.message, [W1, W2]);
  // a read-only call: the record untouched, no second start
  const tk1 = await val('uids/pw-tk1');
  assert.equal(await val(`${base}/r/${tk1}`), 206, 'the score as it was');
});

// ---------------------------------------------------------------- THE PASSWORD TIE-BREAK (the owner, Dec 15 — docs/password.md "THE TIE-BREAK")
import { tableFor } from '../../js/daily/today-logic.js';
import { TIE_V } from '../../js/core/every.js';

test('THE PASSWORD TIE-BREAK — the reported case on the server: 9 guesses @ 4:14 finished first vs 9 @ 3:09 finished later → the 3:09 run is 1ST on EVERYONE, the ticket\'s place and YOUR TABLE (the SERVER\'s stamps, never the finish call\'s clock); a time tie → the earlier run end; THE REBUILD from the stored records, twice = the same', async () => {
  const T0 = NOW + 63 * DAY, day = streakDay(T0), base = `dly/password/${day}`;   // (a day no other test plays)
  const users = ['tb-slow', 'tb-fast', 'tb-tia', 'tb-tib'];
  for (const u of users) await ensure(u, u.slice(3).toUpperCase() + 'ONE', T0 - 7 * DAY);
  const pid = {}; for (const u of users) pid[u] = await val(`uids/${u}`);
  const [W1, W2] = await wordsFor(day);
  const miss = blank([W1, W2]);
  const D = (u, body, at) => dailyAction(u, { game: 'password', day, ...body }, at);
  // a clean crack in `n` guesses (misses, then the word, on each door) whose LAST guess lands `ms` after its start; the finish call at `finAt`
  const run = async (u, at, ms, finAt, n = 9) => {
    await D(u, { action: 'start' }, at);
    const words = [...Array(n - 5).fill(miss), W1, miss, miss, miss, W2];
    for (let i = 0; i < words.length; i++) await D(u, { action: 'guess', word: words[i] }, i === words.length - 1 ? at + ms : at + (i + 1) * 1000);
    return D(u, { action: 'finish' }, finAt);
  };
  // SLOW plays first: 9 guesses in 4:14. FAST plays later: 9 guesses in 3:09 — and its finish call lands two hours after its last guess (a dropped line)
  const fs = await run('tb-slow', T0, 254_000, T0 + 255_000);
  assert.equal(fs.score, 9); assert.equal(fs.counted, true);
  const ff = await run('tb-fast', T0 + 600_000, 189_000, T0 + 600_000 + 2 * 3600_000);
  assert.equal(ff.score, 9);
  let t = await val(`${base}/t`);
  assert.equal(t.tk, TIE_V, 'the node says its rows carry their times');
  assert.deepEqual(t.rows.map(r => [r.k, r.s, r.t, r.at]), [[pid['tb-fast'], 9, 189_000, T0 + 600_000 + 189_000], [pid['tb-slow'], 9, 254_000, T0 + 254_000]],
    'the faster run 1ST; t = the server\'s start stamp → its finish stamp; at = the run\'s own end, never the finish call\'s clock');
  // the ticket's place
  const LATE = T0 + 3 * 3600_000;
  const ts = await dailyAction('tb-slow', { action: 'today' }, LATE), tf = await dailyAction('tb-fast', { action: 'today' }, LATE);
  assert.deepEqual(ts.place.password, { p: 2, n: 2 }, 'SLOW: 2ND OF 2 TODAY'); assert.deepEqual(tf.place.password, { p: 1, n: 2 }, 'FAST: 1ST OF 2 TODAY');
  assert.equal(ts.dailies.find(d => d.id === 'password').tie, 1, 'the row says: a tie daily (its places are never shared)');
  assert.deepEqual(ts.tie.password, { t: 254_000, at: T0 + 254_000 }, 'your own verified time rides with `today`');
  // EVERYONE (+ SHOW ALL: the same kept rows)
  for (const body of [{ action: 'every' }, { action: 'every', all: ['password'] }]) {
    const ev = (await dailyAction('tb-slow', body, LATE)).every.password;
    assert.deepEqual(ev.rows.map(r => [r.n, r.rank, r.v]), [['FASTONE', 1, 9], ['SLOWONE', 2, 9]], 'EVERYONE · TODAY: the 3:09 run above the 4:14 run');
    // (THE PLAYERS' PASS — the owner, Dec 15: EVERY row carries its RUN TIME — "9 GUESSES · 3:09" — once you have played; never a stamp, never a pid)
    assert.deepEqual(ev.rows.map(r => r.t), [189_000, 254_000], 'each row\'s run time (the server\'s)');
    assert.ok(ev.rows.every(r => !('at' in r) && !('k' in r)), 'a public row carries no finish stamp, no pid');
  }
  // YOUR TABLE: friends both ways → the friend's score comes with ITS verified time; the phone's table = the list's order
  await ref(`pfr/${pid['tb-slow']}/f/${pid['tb-fast']}`).set(T0); await ref(`pfr/${pid['tb-fast']}/f/${pid['tb-slow']}`).set(T0);
  const t2 = await dailyAction('tb-slow', { action: 'today' }, LATE + 1e3);
  assert.deepEqual(t2.friends[pid['tb-fast']].password, { score: 9, t: 189_000, at: T0 + 600_000 + 189_000 });
  const tb = tableFor(t2, 'password', { me: { pid: pid['tb-slow'], name: 'SLOW' }, names: { [pid['tb-fast']]: 'FAST' }, better: 'low' });
  assert.deepEqual(tb.rows.map(r => [r.name, r.place]), [['FAST', 1], ['SLOW', 2]], 'YOUR TABLE: FAST 1ST, SLOW 2ND (was: both 1ST)');
  assert.equal(tb.line, '2ND OF 2 AT YOUR TABLE');
  const t3 = await dailyAction('tb-fast', { action: 'today' }, LATE + 1e3);
  assert.equal(tableFor(t3, 'password', { me: { pid: pid['tb-fast'] }, better: 'low' }).line, '1ST OF 2 AT YOUR TABLE');
  // a friend's time only with their score — before YOU have played: { done } alone (the score's own rule)
  await ref(`pfr/${pid['tb-tia']}/f/${pid['tb-fast']}`).set(T0);
  const t4 = await dailyAction('tb-tia', { action: 'today' }, LATE + 2e3);
  assert.deepEqual(t4.friends[pid['tb-fast']].password, { done: true }); assert.ok(!t4.tie);

  // A TIE ON THE TIME TOO → the earlier finish of the day = the run's own end: TIA's run ended first, her finish call landed AFTER TIB's
  await run('tb-tia', LATE + 10_000, 300_000, LATE + 10_000 + 900_000);          // ends at LATE + 310 s; the call at LATE + 910 s
  await run('tb-tib', LATE + 20_000, 300_000, LATE + 20_000 + 301_000);          // ends at LATE + 320 s; the call at LATE + 321 s
  t = await val(`${base}/t`);
  assert.deepEqual(t.rows.map(r => r.k), [pid['tb-fast'], pid['tb-slow'], pid['tb-tia'], pid['tb-tib']], '3:09 · 4:14 · then the two 5:00 runs — the one that ENDED first ahead');
  assert.deepEqual(t.rows.slice(2).map(r => r.t), [300_000, 300_000]);

  // THE REBUILD: the node as the code BEFORE this pass left it (no times, no mark, the earlier finish CALL first) → the first read puts it right
  const END = LATE + 3600_000;
  const before0 = { v: 1, rows: [{ k: pid['tb-slow'], s: 9, at: T0 + 255_000 }, { k: pid['tb-tib'], s: 9, at: LATE + 321_000 }, { k: pid['tb-tia'], s: 9, at: LATE + 910_000 }, { k: pid['tb-fast'], s: 9, at: T0 + 600_000 + 2 * 3600_000 }] };
  await ref(`${base}/t`).set(before0);
  const ev1 = (await dailyAction('tb-tib', { action: 'every' }, END)).every.password;
  assert.deepEqual(ev1.rows.map(r => r.n), ['FASTONE', 'SLOWONE', 'TIAONE', 'TIBONE'], 'the first read after the deploy: the order is right at once');
  const rebuilt = await val(`${base}/t`);
  assert.deepEqual(rebuilt, t, 'the rebuilt node = the node the new code writes at each finish (from the stored records alone)');
  await dailyAction('tb-tib', { action: 'every' }, END + 1e3); await dailyAction('tb-slow', { action: 'today' }, END + 1e3);
  assert.deepEqual(await val(`${base}/t`), rebuilt, 'run twice = the same node');
  assert.deepEqual((await dailyAction('tb-slow', { action: 'today' }, END + 2e3)).place.password, { p: 2, n: 4 });
  // an older deploy's write (it drops the mark + the times) → rebuilt again on the next read; a retried finish changes nothing
  await ref(`${base}/t`).set({ v: 1, rows: rebuilt.rows.map(({ t: _t, ...r }) => r).reverse() });
  assert.deepEqual((await dailyAction('tb-fast', { action: 'today' }, END + 3e3)).place.password, { p: 1, n: 4 });
  assert.deepEqual(await val(`${base}/t`), rebuilt);
  const again = await D('tb-fast', { action: 'finish' }, END + 4e3);
  assert.equal(again.again, true); assert.deepEqual(await val(`${base}/t`), rebuilt, 'a retried finish: the same node');
  // the cartridge's hook itself: the two server stamps, nothing else; no start / no finish stamp → no time (the row sorts after the timed ones)
  assert.deepEqual(PW_DAILY.tie({ record: { g: {}, e: 5000 }, startedAt: 2000 }), { t: 3000, at: 5000 });
  assert.equal(PW_DAILY.tie({ record: { g: {} }, startedAt: 2000 }), null); assert.equal(PW_DAILY.tie({ record: { e: 5000 }, startedAt: 0 }), null); assert.equal(PW_DAILY.tie({}), null);
});
