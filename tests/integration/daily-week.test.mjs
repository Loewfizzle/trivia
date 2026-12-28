// THIS WEEK + THE CHAMPION RECORD on the emulators (/api, no browser — docs/progression.md "THIS WEEK + THE CHAMPION"): a week of finishes across two dailies
// → THE RACE + the weekly bests (the truth on the stats, the copy on week/) · the `week` answer (public faces, YOUR TABLE, your own row) · Monday 4 am → THE
// CHAMPION RECORD (one, public part a BOARD id; two phones at once; DON'T COUNT + UNDO; the no-winner week) · the BACKFILL (preview writes nothing; twice =
// once; a half week never crowned) · the prune · the player page from a row.   FIXED CLOCKS: the weeks of Dec 7 + Dec 14 2026 (never the real day).
//   cd tests/integration && node --test daily-week.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, forgetBudgets } from '../../api/daily.js';
import { adminAction } from '../../api/admin.js';
import { clearSwitchCache, forgetPicks, loadDailies } from '../../api/_lib/dailies.js';
import { wordsFor, forgetPwDays, pwLists } from '../../api/_lib/pw.js';
import { ccBoard } from '../../api/_lib/cc.js';
import { forgetBoards } from '../../api/_lib/cc-board.js';
import { boardId, clearBoardCache } from '../../api/_lib/lb.js';
import { clearNoCount } from '../../api/_lib/nocount.js';
import { crownWeek, forgetCrowned, forgetWeek, championPub, forgetChampion, markChampion } from '../../api/_lib/week.js';
import { weekBackfill } from '../../api/_lib/week-fill.js';
import { playerAnswer } from '../../api/_lib/player.js';
import { dailyPoints } from '../../js/core/daily-points.js';
import { dayNum, dayOf, dayStartAt } from '../../js/core/streak.js';
import { DAILIES } from '../../js/config.js';
for (const r of DAILIES) if (r.liveFrom) delete r.liveFrom;   // (this file's dailies are its own)

const DAY = 86_400_000, H = 3600e3;
const MON = dayStartAt('d20261207'), WK = 'w20261207', NEXT = dayStartAt('d20261214');
const at = (d, h = 6, m = 0) => dayStartAt(dayOf(dayNum('d20261207') + d)) + (h * 60 + m) * 60e3;   // (day 0 = Monday Dec 7; h hours past 4 am)
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'nocount', 'week', 'ffheld'];
const fresh = () => { forgetCrowned(); forgetWeek(); clearBoardCache(); clearNoCount(); forgetBudgets(); };
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetPwDays(); forgetBoards(); clearSwitchCache(); await loadDailies(); fresh(); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, t = MON - 9 * DAY) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', t);
const D = (uid, body, t) => dailyAction(uid, body, t);
const pidOf = uid => val(`uids/${uid}`);
/** THE PASSWORD on a day in `extra` + 4 guesses (extra 0 … 5 misses at door one, then 2 at THE BACK ROOM — THE SERVER-REVIEW PASS: both doors in 3
 *  or fewer is THE HOLD's line, docs/password.md) → the finish */
async function password(uid, t, extra = 0) {
  const r0 = await D(uid, { action: 'start', game: 'password' }, t), [W1, W2] = await wordsFor(r0.day), bad = new Set(W1 + W2);
  const miss = pwLists().answers.find(w => new Set(w).size === 5 && ![...w].some(c => bad.has(c))) || pwLists().answers.find(w => w !== W1 && w !== W2);   // (any wrong word: a day may have no letter-free one)
  let k = t;
  for (let i = 0; i < extra; i++) await D(uid, { action: 'guess', game: 'password', word: miss }, (k += 1500));
  await D(uid, { action: 'guess', game: 'password', word: W1 }, (k += 1500));
  for (let i = 0; i < 2; i++) await D(uid, { action: 'guess', game: 'password', word: miss }, (k += 1500));
  await D(uid, { action: 'guess', game: 'password', word: W2 }, (k += 1500));
  return D(uid, { action: 'finish', game: 'password' }, (k += 500));
}
/** COAST CLEAR: caught after `n` safe digs → the finish */
async function caught(uid, t, n = 2) {
  const r0 = await D(uid, { action: 'start', game: 'coastclear' }, t), b = await ccBoard(r0.day);
  let k = t;
  for (const c of b.open.slice(0, n)) await D(uid, { action: 'dig', game: 'coastclear', cell: c }, (k += 900));
  for (const c of b.lights.slice(0, 3)) await D(uid, { action: 'dig', game: 'coastclear', cell: c }, (k += 900));
  return D(uid, { action: 'finish', game: 'coastclear' }, (k += 900));
}
const W = (uid, t) => { forgetWeek(); return D(uid, { action: 'week' }, t); };

test('A WEEK OF FINISHES: the RACE total + its time on the stats in the finish’s own transaction, the server-only copy beside it; the weekly best; a repeat = the same numbers', async () => {
  for (const [u, n] of [['w-ann', 'ANN'], ['w-bob', 'BOB'], ['w-cat', 'CAT'], ['w-new', 'NEWB']]) await ensure(u, n, u === 'w-new' ? at(0, 2) : undefined);
  const [ann, bob, cat, nw] = await Promise.all(['w-ann', 'w-bob', 'w-cat', 'w-new'].map(pidOf));
  // Monday: ANN 4 guesses · BOB 6 · NEWB (made today): not counted
  const f1 = await password('w-ann', at(0, 6), 0); assert.equal(f1.counted, true);
  await password('w-bob', at(0, 7), 2);
  const fn = await password('w-new', at(0, 8), 0); assert.equal(fn.counted, false);
  // Tuesday: ANN 7 guesses (worse) · BOB caught at COAST CLEAR · CAT 4
  await password('w-ann', at(1, 6), 3);
  const cc = await caught('w-bob', at(1, 7), 4);
  await password('w-cat', at(1, 9), 0);
  const P = s => dailyPoints('password', s, WK.replace('w', 'd')), dp = await val(`pstats/${ann}/dp`);
  assert.deepEqual([dp.w[WK].t, dp.w[WK].b.password.s], [P(4) + P(7), 4], 'the points add up; the best stays Monday’s');
  assert.ok(dp.w[WK].at > at(1, 6) && dp.w[WK].at < at(1, 6) + 60e3, 'the time THIS total was reached');
  const copy = await val(`week/${WK}/r/${ann}`);
  assert.deepEqual([copy.t, copy.at, Object.keys(copy.d).length], [dp.w[WK].t, dp.w[WK].at, 2], 'the copy (+ its days — BEST 5 OF 7)');
  assert.equal((await val(`week/${WK}/r/${bob}`)).t, P(6) + dailyPoints('coastclear', cc.score, WK.replace('w', 'd')));
  const bb = await val(`week/${WK}/b`);
  assert.deepEqual([bb.password[ann].s, bb.password[bob].s, bb.password[cat].s, bb.coastclear[bob].s], [4, 6, 4, cc.score]);
  assert.ok(bb.coastclear[bob].e && bb.coastclear[bob].e.sp === 3, 'COAST CLEAR’s spots ride with its best');
  assert.equal(await val(`week/${WK}/r/${nw}`), null, 'a not-counting result never enters the week');
  assert.equal(await val(`pstats/${nw}/dp`), null);
  const again = await D('w-ann', { action: 'finish', game: 'password' }, at(1, 8)); assert.equal(again.again, true);
  assert.deepEqual((await val(`pstats/${ann}/dp`)), dp, 'a finish again changes nothing');
});

test('THE `week` ANSWER: ONE call — the race (public faces by board id, never a pid), each daily’s week, YOU, YOUR TABLE; ties by the earlier time; DON’T COUNT at read', async () => {
  await ensure('w-dee', 'DEE');
  const [ann, bob, cat, dee] = await Promise.all(['w-ann', 'w-bob', 'w-cat', 'w-dee'].map(pidOf));
  await ref('pfr').update({ [`${ann}/f/${bob}`]: 1, [`${bob}/f/${ann}`]: 1 });
  const w = await W('w-ann', at(1, 12));
  assert.deepEqual([w.week, w.ends, w.champ], [WK, NEXT, null]);
  assert.ok(!JSON.stringify({ ...w, friends: null }).includes(ann) && !JSON.stringify({ ...w, friends: null }).includes(bob), 'no pid outside YOUR TABLE');
  const name = r => (w.faces[r.id] || {}).n;
  assert.deepEqual(w.race.rows.map(r => [name(r), r.rank, !!r.me, !!r.f]), [['ANN', 1, true, false], ['BOB', 2, false, true], ['CAT', 3, false, false]]);
  assert.equal(w.race.rows[1].id, boardId(bob));
  assert.deepEqual(w.games.password.rows.map(name), ['ANN', 'CAT', 'BOB'], '4 + 4 + 6: the tie to Monday’s');
  assert.deepEqual([w.games.password.mine.rank, w.games.password.mine.dn, w.games.coastclear.mine, w.games.coastclear.rows.length], [undefined, 2, undefined, 1], '2 OF 3 DAYS: listed, not ranked · NOT PLAYED: no place of yours');
  assert.deepEqual(w.friends.race.map(r => [r.k, r.rank]), [[ann, 1], [bob, 2]], 'YOUR TABLE: you + your friends, ranked among yourselves');
  assert.deepEqual(w.friends.games.password.map(r => r.k), [ann, bob]);
  const d = await W('w-dee', at(1, 12));
  assert.deepEqual([d.race.n, d.race.mine, d.friends.race.length], [3, undefined, 0], 'someone who has not played: no row');
  // the player page from a row's card — its board id in this week's race
  const pg = await playerAnswer('w-dee', { id: boardId(cat), dg: 'week' }, at(1, 12)); assert.equal(pg.card.n, 'CAT');
  await assert.rejects(playerAnswer('w-dee', { id: boardId(dee), dg: 'week' }, at(1, 12)), e => e.status === 404, 'not in a race: not found');
  // a hidden profile (the boards' opt-out) takes no place; a flagged one neither — its own view still shows itself
  await ref(`profiles/${ann}/h`).set(true); fresh();
  assert.deepEqual((await W('w-dee', at(1, 12))).race.rows.map(r => r.rank), [1, 2]);
  assert.deepEqual((await W('w-ann', at(1, 12))).race.rows[0].me, 1, 'your own row stays');
  await ref(`profiles/${ann}/h`).remove();
  await ref(`nocount/${ann}`).set({ at: 1, by: 'x' }); fresh();
  assert.equal((await W('w-dee', at(1, 12))).race.n, 2); assert.equal((await W('w-ann', at(1, 12))).race.n, 3);
  await ref(`nocount/${ann}`).remove(); fresh();
});

test('MONDAY 4 AM: last week’s winner — ONE record, the first call after the line; two phones at once = one; `week` shows the banner; the record’s public part is a board id', async () => {
  const [ann, bob, cat] = await Promise.all(['w-ann', 'w-bob', 'w-cat'].map(pidOf));
  await ref(`week/${'w20261130'}/r/${cat}`).set({ t: 77, at: 5 });   // (a week before: prunes later)
  fresh();
  await D('w-dee', { action: 'today' }, NEXT - 60e3);
  assert.equal((await val('progress/champion/pub/week')) === WK, false, '3:59 am: not yet');
  fresh();
  await Promise.all([D('w-dee', { action: 'today' }, NEXT + 1e3), D('w-cat', { action: 'today' }, NEXT + 1e3), crownWeek({ now: NEXT + 1e3 })]);
  const t = (await val(`week/${WK}/r/${ann}`)).t, rec = await val('progress/champion');
  assert.deepEqual([rec.pid, rec.pub.id, rec.pub.week, rec.pub.pts], [ann, boardId(ann), WK, t]);
  const at0 = rec.pub.at;
  // THE CROWN COUNT: the ledger + the public number — ANN's one; CAT's the week before (crowned before the ledger existed, its race still kept)
  assert.deepEqual(rec.log || (await val('progress/champion/log')), { w20261130: cat, [WK]: ann }); assert.deepEqual([await val(`profiles/${ann}/cw`), await val(`profiles/${cat}/cw`), await val(`profiles/${bob}/cw`)], [1, 1, null]);
  fresh(); await D('w-bob', { action: 'today' }, NEXT + 9e3); await crownWeek({ now: NEXT + 10e3 });
  assert.equal((await val('progress/champion/pub/at')), at0, 'safe to run again');
  const w = await W('w-bob', NEXT + 20e3);
  assert.deepEqual([w.champ.n, w.champ.week, w.champ.pts, w.champ.f, w.champ.pid], ['ANN', WK, t, 1, undefined]);
  assert.deepEqual([w.week, w.race.n], ['w20261214', 0], 'a new race');
  assert.equal((await W('w-ann', NEXT + 21e3)).champ.me, 1);
  assert.equal(w.champ.cw, 1, 'on the public face'); assert.equal(await val('progress/champion/log/' + WK), ann, 'two phones, two runs: one crown');
  // a run that crossed 4 am (Sunday's) lands on ITS week, after the crowning: the race grows, the champion stays
  await ref(`week/${WK}/r/${bob}`).update({ t: 9999 }); fresh(); await crownWeek({ now: NEXT + H });
  assert.equal(await val('progress/champion/pid'), ann);
  await ref(`week/${WK}/r/${bob}`).update({ t: (await val(`pstats/${bob}/dp`)).w[WK].t });
});

// THE XP SCREEN + THE RACE (Dec 1) — THE RACE on /board (no sign-in): GET /api/board?race=1 = the reigning champion + this week's top 10, every key a
// public row's (api/board.js#ROW_KEYS + the week's points `t`), never a pid; the champion only for the week just crowned
test('THE RACE on /board: the reigning champion + the top 10, public faces only (ROW_KEYS + t), never a pid', async () => {
  const { raceQuery, ROW_KEYS } = await import('../../api/board.js');
  const [ann, bob, cat] = await Promise.all(['w-ann', 'w-bob', 'w-cat'].map(pidOf));
  fresh();
  const q = await raceQuery(NEXT + 30e3);
  assert.deepEqual([q.champ.n, q.champ.id, q.champ.week, q.champ.pts, q.week, q.race.n], ['ANN', boardId(ann), WK, (await val(`week/${WK}/r/${ann}`)).t, 'w20261214', 0], 'Monday: the reigning champion, a new race');
  fresh();
  const mid = await raceQuery(at(5, 6));
  assert.ok(mid.race.n >= 2 && mid.race.rows[0].rank === 1 && mid.race.rows.every((r, i) => !i || r.t <= mid.race.rows[i - 1].t), `the week's race, best first (${mid.race.rows.map(r => `${r.n} ${r.t}`).join(' · ')})`);
  assert.equal(mid.champ, null, 'no champion of the week before this one → none (never an empty box: the race alone)');
  for (const x of [q, mid]) {
    for (const r of [...x.race.rows, ...(x.champ ? [x.champ] : [])]) for (const k of Object.keys(r)) assert.ok([...ROW_KEYS, 't', 'week', 'pts'].includes(k), `a public key: ${k}`);
    const dump = JSON.stringify(x);
    for (const p of [ann, bob, cat]) assert.ok(!dump.includes(p), 'never a pid');
  }
});

test('DON’T COUNT: the owner flags the champion → decided afresh (second place); UNDO → back; a flag on anyone else moves nothing', async () => {
  const [ann, bob, cat] = await Promise.all(['w-ann', 'w-bob', 'w-cat'].map(pidOf));
  await ensure('w-own', 'OWNER'); process.env.ADMIN_PIDS = await pidOf('w-own');
  const flag = (p, on, t) => { fresh(); return adminAction('w-own', { action: 'noCount', pid: p, on }, t); };
  try {
    await flag(cat, true, NEXT + 2 * H); assert.equal(await val('progress/champion/pid'), ann);
    await flag(cat, false, NEXT + 2 * H);
    await flag(ann, true, NEXT + 3 * H); assert.deepEqual([await val('progress/champion/pid'), await val('progress/champion/pub/id')], [bob, boardId(bob)]);
    assert.deepEqual([await val(`profiles/${ann}/cw`), await val(`profiles/${bob}/cw`)], [null, 1], 'the crown moved');
    fresh(); assert.equal((await W('w-cat', NEXT + 3 * H)).champ.n, 'BOB');
    await flag(ann, false, NEXT + 4 * H); assert.equal(await val('progress/champion/pid'), ann);
    assert.deepEqual([await val(`profiles/${ann}/cw`), await val(`profiles/${bob}/cw`)], [1, null], 'UNDO: back, never twice');
  } finally { process.env.ADMIN_PIDS = ''; await ref('nocount').remove(); fresh(); }
});

test('A WEEK NOBODY PLAYED: no record (the old champion’s week is over); the prune takes the weeks past three, the record stays', async () => {
  const later = NEXT + 7 * DAY + H;   // (Mon Dec 21: the week of Dec 14 had no finish)
  fresh(); await D('w-dee', { action: 'today' }, later);
  assert.deepEqual([await val('progress/champion/pid'), await val('progress/champion/pub')], [null, null]); assert.equal(await val(`progress/champion/log/${WK}`), await pidOf('w-ann'), 'the crowns stay for good'); assert.equal(await val(`profiles/${await pidOf('w-ann')}/cw`), 1);
  assert.equal((await W('w-dee', later)).champ, null);
  // put ANN's week back on the record's place, then a much later Monday: the old weeks are gone
  await ref(`week/w20261228/r/${await pidOf('w-cat')}`).set({ t: 50, at: 9 });
  fresh(); await D('w-dee', { action: 'today' }, dayStartAt('d20270104') + H);
  assert.equal(await val('progress/champion/pid'), await pidOf('w-cat'));
  assert.equal(await val('week/w20261130'), null, 'five weeks back: pruned'); assert.equal(await val(`week/${WK}`), null, 'four back: pruned');
  assert.ok(await val('week/w20261228'), 'last week stays');
  await ref('progress/champion').remove();
});

test('THE BACKFILL: the weeks BEFORE this was built — a half week is never crowned; PREVIEW writes nothing; the run builds last week + this week and crowns; twice = once; audited', async () => {
  // Thu Nov 19 + Mon Nov 23 2026 (before WEEK_FROM): finishes exist, their week's marks + copies wiped as if this pass had not been there
  const M1 = dayStartAt('d20261119') + 6 * H, M2 = dayStartAt('d20261124') + 6 * H, now = dayStartAt('d20261126') + 6 * H;
  for (const [u, n] of [['b-ada', 'ADA'], ['b-ben', 'BEN'], ['b-cyd', 'CYD']]) await ensure(u, n, M1 - 9 * DAY);
  const [ada, ben, cyd] = await Promise.all(['b-ada', 'b-ben', 'b-cyd'].map(pidOf));
  await password('b-ben', M1, 0); await password('b-ada', M1 + H, 0);     // (a tie on 92 — 4 guesses: BEN first)
  await password('b-cyd', M1 + 2 * H, 3);
  await password('b-ada', M2, 2); await caught('b-cyd', M2 + H, 3);
  await ref('week').remove(); await ref('progress/champion').remove();
  for (const p of [ada, ben, cyd]) { const w = (await val(`pstats/${p}/dp/w`)) || {}; for (const k of Object.keys(w)) await ref(`pstats/${p}/dp/w/${k}`).update({ at: null, b: null }); }
  fresh();
  await D('b-ada', { action: 'today' }, now);
  assert.equal(await val('progress/champion'), null, 'half a week (nothing recorded): never crowned by itself');
  const p1 = await weekBackfill({ confirm: false, now });
  assert.ok(p1.dryRun && p1.preview.weeks.length === 2 && p1.preview.champion.n === 'BEN' && p1.preview.champion.t === dailyPoints('password', 4, 'd20261116'), JSON.stringify(p1.preview));
  assert.deepEqual(p1.preview.weeks.map(w => [w.week, w.players]), [['w20261116', 3], ['w20261123', 2]]);
  assert.equal(await val('week'), null, 'PREVIEW writes nothing');
  await ensure('b-own', 'OWNER2'); process.env.ADMIN_PIDS = await pidOf('b-own');
  try {
    await assert.rejects(adminAction('b-ada', { action: 'weekBackfill', confirm: true }, now), e => e.status === 403);
    const r = await adminAction('b-own', { action: 'weekBackfill', confirm: true }, now);
    assert.ok(r.done && r.written >= 4, JSON.stringify(r)); assert.deepEqual(r.crowned, { week: 'w20261116', pts: dailyPoints('password', 4, 'd20261116') });
    const snap = JSON.stringify([await val('week'), await val('progress/champion'), await val(`pstats/${ada}/dp`), await val(`pstats/${cyd}/dp`)]);
    assert.equal(await val('progress/champion/pid'), ben, 'the tie: whoever finished first');
    assert.deepEqual([(await val(`week/w20261123/r/${ada}`)).t, (await val(`week/w20261123/b/password/${ada}`)).s, (await val(`week/w20261123/b/coastclear/${cyd}`)).e.sp], [dailyPoints('password', 6, 'd20261123'), 6, 3]);
    assert.ok((await val(`week/w20261116/r/${ben}`)).at > M1);
    fresh(); const r2 = await adminAction('b-own', { action: 'weekBackfill', confirm: true }, now + 60e3);
    assert.deepEqual([r2.written, r2.crowned], [0, null]);
    assert.equal(JSON.stringify([await val('week'), await val('progress/champion'), await val(`pstats/${ada}/dp`), await val(`pstats/${cyd}/dp`)]), snap, 'twice = once');
    assert.ok(Object.values((await val('audit')) || {}).some(a => a.act === 'weekBackfill'), 'audited');
    // this week, now whole, is crowned by Monday's own call
    fresh(); await D('b-ada', { action: 'today' }, dayStartAt('d20261130') + 1e3);
    assert.deepEqual([await val('progress/champion/pub/week'), await val('progress/champion/pid')], ['w20261123', ada]);
  } finally { process.env.ADMIN_PIDS = ''; }
});

test('THE CHAMPION LOOK: the record a phone may know (a BOARD id + the week, LAST week only, never a DON’T COUNT account) rides on `today` + THE BOARD; the mark on the champion’s profile — once, moved with the crown, healed', async () => {
  fresh(); forgetChampion();
  const ann = await pidOf('w-ann'), bob = await pidOf('w-bob'), T = NEXT + 2 * H, LAST = 'w20261207';
  await ref('progress/champion').set({ pid: ann, pub: { id: boardId(ann), week: LAST, pts: 300, at: T } });
  await ref(`profiles/${ann}/ch`).remove(); await ref(`profiles/${bob}/ch`).remove();
  await crownWeek({ now: T });   // (already crowned: the mark healed)
  assert.equal(await val(`profiles/${ann}/ch`), LAST);
  const NAME = await val(`profiles/${ann}/n`); assert.deepEqual(await championPub(T), { id: boardId(ann), week: LAST, n: NAME }, '+ the public USERNAME (THE ANNOUNCEMENT)');
  const t = await D('w-cat', { action: 'today' }, T); assert.deepEqual(t.champ, { id: boardId(ann), week: LAST, n: NAME }); assert.ok(!JSON.stringify(t.champ).includes(ann));
  const { boardQuery } = await import('../../api/board.js'); assert.deepEqual((await boardQuery({ b: 'daily', p: 'all' }, T)).champ, { id: boardId(ann), week: LAST, n: NAME });
  const pg = await playerAnswer('w-cat', { pid: ann }, T); assert.equal(pg.card.ch, LAST); assert.ok(!JSON.stringify(pg).includes(ann), 'never a pid');
  // DON'T COUNT at read; the crown moved → the mark moves
  await ref(`nocount/${ann}`).set({ at: T }); clearNoCount(); forgetChampion(); assert.equal(await championPub(T), null);
  await ref(`nocount/${ann}`).remove(); clearNoCount();
  await markChampion({ pid: ann }, { pid: bob, pub: { week: LAST } }); assert.equal(await val(`profiles/${ann}/ch`), null); assert.equal(await val(`profiles/${bob}/ch`), LAST);
  await markChampion({ pid: bob }, null); assert.equal(await val(`profiles/${bob}/ch`), null);
  await markChampion(null, { pid: 'pgone2222222', pub: { week: LAST } }); assert.equal(await val('profiles/pgone2222222'), null, 'never a half profile');
  // the next week: nothing
  forgetChampion(); assert.equal(await championPub(T + 7 * DAY), null); assert.equal((await D('w-cat', { action: 'today' }, T + 7 * DAY)).champ, undefined);
});

test('THE POINTS BREAKDOWN (THE PLAYERS’ PASS): every RACE row’s sheet — the rows − the drop = the TOTAL = the row; a stranger only by the board id; YOU by nothing; a friend by the pid; never a pid in the answer; DON’T COUNT + a stranger’s pid refused; the copy healed only when behind', async () => {
  const W3 = 'w20261221', w3 = (d, h = 6) => dayStartAt(dayOf(dayNum('d20261221') + d)) + h * H;
  for (const [u, n] of [['x-amy', 'AMY'], ['x-bo', 'BO'], ['x-cy', 'CY']]) await ensure(u, n, w3(0) - 9 * DAY);
  const [amy, bo, cy] = await Promise.all(['x-amy', 'x-bo', 'x-cy'].map(pidOf));
  // AMY: all seven days (two of them her lowest) · BO: two days · CY: one
  for (const [d, extra] of [[0, 0], [1, 4], [2, 1], [3, 5], [4, 0], [5, 2], [6, 3]]) await password('x-amy', w3(d), extra);
  await password('x-bo', w3(1, 8), 1); await password('x-bo', w3(3, 8), 0);
  await password('x-cy', w3(2, 9), 2);
  await ref(`pfr/${amy}/f/${cy}`).set({ at: w3(0) });   // (CY is AMY's friend; BO is not)
  const SUN = w3(6, 12);
  const wk = await W('x-amy', SUN);
  assert.equal(wk.week, W3);
  const rows = [...wk.race.rows, ...(wk.race.me ? [wk.race.me] : [])];
  assert.ok(rows.length >= 3);
  const P = (uid, body) => { forgetWeek(); return D(uid, { action: 'weekPoints', ...body }, SUN); };
  for (const r of rows) {
    const a = await P('x-amy', r.id ? { id: r.id } : {});
    const sum = a.games.reduce((s, g) => s + (g.p || 0), 0), days = a.days.reduce((s, x) => s + x.t, 0), kept = a.days.filter(x => x.c).reduce((s, x) => s + x.t, 0);
    assert.deepEqual([a.total, sum - a.drop.t, kept, sum], [r.t, r.t, r.t, days], `the rule check on ${r.id}`);
    for (const p of [amy, bo, cy]) assert.ok(!JSON.stringify(a).includes(p), 'never a pid in the answer');
    assert.ok(a.games.every(g => g.name && g.ticket), 'each daily: its name + ticket');
    assert.equal(a.days.length, 7);
  }
  const me = await P('x-amy', {});
  assert.equal(me.me, 1); assert.equal(me.drop.n, 2, 'seven days: the two lowest dropped');
  assert.equal(me.total, rows.find(r => r.me).t);
  assert.equal(me.games.find(g => g.id === 'password').p, me.days.reduce((s, x) => s + x.t, 0), 'THE PASSWORD over the WHOLE week (dropped days in)');
  // a friend by the pid; a stranger's pid refused; an unknown id refused
  const fr = await P('x-amy', { pid: cy }); assert.equal(fr.total, (await val(`week/${W3}/r/${cy}/t`)));
  await assert.rejects(P('x-amy', { pid: bo }), e => e.status === 404, 'a stranger never by the pid');
  await assert.rejects(P('x-amy', { id: '0123456789abcdef' }), e => e.status === 404);
  await assert.rejects(P('x-amy', { id: 'not-a-board-id' }), e => e.status === 404);
  // DON'T COUNT: off THE RACE for everyone else — and off this answer
  await ref(`nocount/${bo}`).set({ at: SUN }); clearNoCount();
  await assert.rejects(P('x-amy', { id: boardId(bo) }), e => e.status === 404);
  assert.equal((await P('x-bo', {})).me, 1, 'the flagged player still sees their own');
  await ref(`nocount/${bo}`).remove(); clearNoCount();
  // THE COPY HEALS: a copy BEHIND the stats is written again; a copy AHEAD (a finish mid-way) is never written back over
  const T0 = me.total;
  await ref(`week/${W3}/r/${amy}/t`).set(T0 - 25);
  assert.equal((await P('x-amy', {})).total, T0); assert.equal(await val(`week/${W3}/r/${amy}/t`), T0, 'healed');
  await ref(`week/${W3}/r/${amy}/t`).set(T0 + 40);
  await P('x-amy', {}); assert.equal(await val(`week/${W3}/r/${amy}/t`), T0 + 40, 'a copy ahead stays');
  await ref(`week/${W3}/r/${amy}/t`).set(T0);
  // ONLY A ROW A PHONE CAN BE SHOWN (THE FRESH-EYES REVIEW #3): 25 players ahead of BO push him past THE RACE's top 10 + its margin → his board id
  // is refused (his days are nobody's to read); YOU + your friends keep their own routes; the fakes gone → he is back
  const fakes = Object.fromEntries(Array.from({ length: 25 }, (_, i) => [`pfake${String(i).padStart(7, '0')}`, { t: 2000 + i, at: SUN }]));
  await ref(`week/${W3}/r`).update(fakes);
  await assert.rejects(P('x-amy', { id: boardId(bo) }), e => e.status === 404, 'past the shown rows: refused');
  assert.equal((await P('x-amy', {})).me, 1); assert.equal((await P('x-amy', { pid: cy })).total, fr.total);
  await ref(`week/${W3}/r`).update(Object.fromEntries(Object.keys(fakes).map(k => [k, null])));
  assert.ok((await P('x-amy', { id: boardId(bo) })).total > 0, 'back in the shown rows: answered');
});

// ---------------------------------------------------------------- THE FINAL RACE (Dec 28 — docs/progression.md "THE FINAL RACE"): week/{wk}/fin
// Its own clock (the weeks of Feb 1 + Feb 8 2027) and its own players; every case sets the week's list itself.
const FW = 'w20270201', FMON = dayStartAt('d20270208'), FT = FMON + 5 * H;   // (FW = the week that ends; FMON = its Monday 4 am turn; FT = past the settle wait)
const F = {};   // name → pid
const fuid = n => `f-${n}`;
/** the week FW made afresh: { name: [points, at] }, no champion, no frozen list, no flags, nobody hidden */
async function race(rows) {
  for (const n of ['ada', 'bix', 'cal', 'dot', 'eve']) if (!F[n]) { await ensure(fuid(n), n.toUpperCase(), FMON - 30 * DAY); F[n] = await pidOf(fuid(n)); }
  const r = Object.fromEntries(Object.entries(rows).map(([n, [t, a]]) => [F[n] || n, { t, at: a, d: { d20270201: { t, at: a } } }]));
  await ref('week').remove();
  await ref('/').update({ nocount: null, 'progress/champion': null, [`week/${FW}/r`]: Object.keys(r).length ? r : null, ...Object.fromEntries(Object.values(F).map(p => [`profiles/${p}/h`, null])) });
  fresh();
}
const box = async (n, t = FT) => { fresh(); return (await D(fuid(n), { action: 'week' }, t)).champ; };
const sheet = (n, t = FT, week = FW) => { fresh(); return D(fuid(n), { action: 'weekFinal', week }, t); };
const lines = a => a.rows.map(r => [r.n, r.rank, r.t]);
const gone = p => assert.rejects(p, e => e.status === 404 && e.code === 'not_found');
const noPid = a => { for (const p of Object.values(F)) assert.ok(!JSON.stringify(a).includes(p), 'never a pid'); };
const flagF = async (n, on, t = FT) => { if (!process.env.F_OWN) { await ensure('f-own', 'FOWNER', FMON - 30 * DAY); process.env.F_OWN = await pidOf('f-own'); } process.env.ADMIN_PIDS = process.env.F_OWN; fresh(); try { await adminAction('f-own', { action: 'noCount', pid: F[n], on }, t); } finally { process.env.ADMIN_PIDS = ''; } fresh(); };

test('THE FINAL RACE: two calls at the turn = ONE frozen list, one champion; points that land after the crown move neither the list, nor WON BY, nor the crown', async () => {
  await race({ ada: [900, 10], bix: [893, 20], cal: [700, 30] });
  await Promise.all([D(fuid('dot'), { action: 'week' }, FT), D(fuid('eve'), { action: 'today' }, FT), crownWeek({ now: FT })]);
  const fin = await val(`week/${FW}/fin`);
  assert.deepEqual(fin.r, { [F.ada]: { t: 900, at: 10 }, [F.bix]: { t: 893, at: 20 }, [F.cal]: { t: 700, at: 30 } }, 't + at only, no days');
  assert.deepEqual([await val('progress/champion/pid'), await val('progress/champion/pub/pts')], [F.ada, 900]);
  await ref(`week/${FW}/r/${F.bix}`).update({ t: 1500, at: 99 }); await ref(`week/${FW}/r/${F.eve}`).set({ t: 1400, at: 98 }); await ref(`week/${FW}/r/${F.ada}/t`).set(950);
  fresh(); await crownWeek({ now: FT + H });
  assert.deepEqual(await val(`week/${FW}/fin`), fin, 'frozen once');
  const c = await box('dot'), a = await sheet('dot'); noPid({ ...a }); noPid(c);
  assert.deepEqual([c.n, c.pts, c.by, c.fin], ['ADA', 900, 7, 1]);
  assert.deepEqual(lines(a), [['ADA', 1, 900], ['BIX', 2, 893], ['CAL', 3, 700]], 'his late points: the sheet still says the crown’s number');
  assert.deepEqual([a.week, a.n, a.out, a.me], [FW, 3, 1, undefined], 'DOT was not in it');
  assert.deepEqual(a.rows.map(r => r.id), [F.ada, F.bix, F.cal].map(boardId));
  const b = await sheet('bix'); assert.deepEqual([b.rows[1].me, b.rows[0].me, b.out], [1, undefined, undefined], 'your own row marked');
  for (const w of ['w20270125', 'w20270208', '', 'x']) await gone(sheet('dot', FT, w));
  await gone(sheet('dot', FT + 7 * DAY));   // (the week turned while the screen was open)
  const { raceQuery } = await import('../../api/board.js'); fresh();
  const q = await raceQuery(FT); assert.deepEqual([q.champ.n, 'by' in q.champ, 'fin' in q.champ], ['ADA', false, false], '/board without sign-in: as it was');
});

test('THE FINAL RACE, a week crowned WITHOUT a frozen list: the first ask freezes it, the champion with his crown’s own number, always first; somebody ahead of him = no WON BY; he has no row = no box line, 404', async () => {
  const crown = (n, pts) => ref('progress/champion').set({ pid: F[n], pub: { id: boardId(F[n]), week: FW, pts, at: FMON }, log: { [FW]: F[n] } });
  await race({ ada: [905, 10], bix: [890, 20] }); await crown('ada', 900);
  let c = await box('cal'); assert.deepEqual([c.by, c.fin, c.pts], [10, 1, 900]);
  assert.deepEqual((await val(`week/${FW}/fin/r`)), { [F.ada]: { t: 900, at: 10 }, [F.bix]: { t: 890, at: 20 } });
  assert.deepEqual(lines(await sheet('cal')), [['ADA', 1, 900], ['BIX', 2, 890]]);
  // the sheet asked first freezes it too; somebody passed him after the crown
  await race({ ada: [900, 10], bix: [960, 20], cal: [500, 5] }); await crown('ada', 900);
  assert.deepEqual(lines(await sheet('dot')), [['ADA', 1, 900], ['BIX', 2, 960], ['CAL', 3, 500]]);
  c = await box('dot'); assert.deepEqual([c.n, 'by' in c, c.fin], ['ADA', false, 1]);
  assert.equal(await val('progress/champion/pid'), F.ada, 'the crown never moves');
  await race({ bix: [890, 20], cal: [500, 5] }); await crown('ada', 900);
  c = await box('dot'); assert.deepEqual([c.n, 'by' in c, 'fin' in c], ['ADA', false, false]); await gone(sheet('dot'));
  assert.equal(await val(`week/${FW}/fin`), null, 'no row of his: no freeze');
});

test('THE FINAL RACE: a tie = 0; one player alone = no WON BY, no sheet button; a week nobody played freezes nothing; a hidden champion = no box, 404', async () => {
  await race({ ada: [900, 10], bix: [900, 20] });
  let c = await box('cal'); assert.deepEqual([c.n, c.by, c.fin], ['ADA', 0, 1], 'level: whoever got there first');
  await ref(`profiles/${F.ada}/h`).set(true); assert.equal(await box('cal'), null); await gone(sheet('cal'));
  await race({ ada: [900, 10] });
  c = await box('cal'); assert.deepEqual([c.n, 'by' in c, 'fin' in c], ['ADA', false, false]);
  await race({}); assert.equal(await box('cal'), null); assert.equal(await val(`week/${FW}/fin`), null); await gone(sheet('cal'));
});

test('THE FINAL RACE: a DON’T COUNT or a hidden runner-up is out and the margin follows; the champion flagged = the next one FROM THE SAME LIST, UNDO = back; a flagged / hidden viewer never sees himself in it and is never told he wasn’t', async () => {
  await race({ ada: [900, 10], bix: [893, 20], cal: [850, 30], dot: [700, 40] });
  assert.equal((await box('eve')).by, 7);
  await flagF('bix', true); assert.equal((await box('eve')).by, 50); assert.deepEqual(lines(await sheet('eve')).map(x => x[0]), ['ADA', 'CAL', 'DOT']);
  const v = await sheet('bix'); assert.ok(!v.out && !v.me && v.rows.every(r => !r.me) && v.n === 3, 'the flagged viewer');
  await flagF('bix', false); assert.equal((await box('eve')).by, 7);
  await ref(`profiles/${F.bix}/h`).set(true);
  assert.equal((await box('eve')).by, 50); const hv = await sheet('bix'); assert.ok(!hv.out && !hv.me && hv.rows.every(r => !r.me), 'the hidden viewer');
  await ref(`profiles/${F.eve}/h`).set(true); assert.equal((await sheet('eve')).out, undefined, 'hidden + not in it: not told'); await ref('/').update({ [`profiles/${F.bix}/h`]: null, [`profiles/${F.eve}/h`]: null });
  // late points on the live list, then the owner's flag: decided from the frozen one
  await ref(`week/${FW}/r/${F.dot}/t`).set(5000);
  await flagF('ada', true); let c = await box('eve'); assert.deepEqual([c.n, c.pts, c.by], ['BIX', 893, 43]);
  assert.deepEqual(lines(await sheet('eve')), [['BIX', 1, 893], ['CAL', 2, 850], ['DOT', 3, 700]]);
  await flagF('ada', false); c = await box('eve'); assert.deepEqual([c.n, c.pts, c.by], ['ADA', 900, 7]);
});

test('THE FINAL RACE, Monday’s first hour: a flag set before the crown freezes nothing; the answer while Sunday’s places settle has no champion yet, then the crown comes with those places in the list', async () => {
  await race({ ada: [900, 10], bix: [893, 20], cal: [850, 30] });
  const T = FMON + 60e3, busy = `dly/password/d20270207/pl`;
  await ref(busy).set({ at: T, st: 'busy', tok: 'other' });
  assert.equal(await box('eve', T), null); assert.equal(await val(`week/${FW}/fin`), null, 'waiting: nothing frozen'); await gone(sheet('eve', T));
  await flagF('ada', true, T + 1e3); assert.equal(await val(`week/${FW}/fin`), null, 'the flag does not freeze it early'); assert.equal(await val('progress/champion'), null);
  await ref(`week/${FW}/r/${F.cal}`).update({ t: 865 });   // (Sunday's place lands)
  await ref(busy).set({ at: T, st: 'done', tok: 'other', n: 0 });
  const c = await box('eve', T + 5e3); assert.deepEqual([c.n, c.by, c.fin], ['BIX', 28, 1]);
  assert.equal((await val(`week/${FW}/fin/r/${F.cal}/t`)), 865);
  await flagF('ada', false, T + 9e3); assert.equal((await box('eve', T + 10e3)).n, 'ADA', 'UNDO: he is in the frozen list');
  await ref(busy).remove();
});

test('THE FINAL RACE: the top 10 + YOU with your real place below it (a hidden player above you takes none); the prune takes the frozen list with its week', async () => {
  const many = Object.fromEntries(Array.from({ length: 24 }, (_, i) => [`pfin${String(i).padStart(8, '0')}`, [900 - i * 10, i + 1]]));
  await ref('/').update(Object.fromEntries(Object.keys(many).map((p, i) => [`profiles/${p}`, { n: `P${i}`, a: 'bolt', c: 'cyan', m: 5, x: 10, ...(i === 22 || i === 4 ? { h: true } : {}) }])));
  await race({ ...many, ada: [100, 50] });
  await box('eve');   // (the first `week` after the turn crowns + freezes)
  const a = await sheet('ada');
  assert.equal(a.rows.length, 10); assert.deepEqual([a.me.n, a.me.rank, a.me.t, a.me.me, a.n], ['ADA', 23, 100, 1, 23]); assert.ok(a.rows.every((r, i) => r.rank === i + 1)); noPid(a); assert.ok(!JSON.stringify(a).includes('pfin'));
  assert.ok(await val(`week/${FW}/fin`));
  fresh(); await D(fuid('eve'), { action: 'today' }, FMON + 28 * DAY + 5 * H); assert.equal(await val(`week/${FW}`), null);
  await ref('/').update({ week: null, 'progress/champion': null, ...Object.fromEntries(Object.keys(many).map(p => [`profiles/${p}`, null])) });
});
