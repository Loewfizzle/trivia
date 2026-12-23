// XP, LEVELS + ACCOUNTS — BUG HUNT (Dec 22 2026 — docs/games/passes/accounts-bug-hunt.md) on the emulators (/api, no browser): each case failed on the
// code before its fix. FIXED CLOCKS, never the real day.
//   cd tests/integration && node --test accounts.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
delete process.env.DAILY_TEST_OFF; delete process.env.DAILY_TEST_PAIR; delete process.env.MATCH_GAP_MS;

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK)
import test, { before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { processReport } from '../../api/report.js';
import { dailyAction, forgetBudgets } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies, openDailies } from '../../api/_lib/dailies.js';
import { wordsFor, forgetPwDays, pwLists } from '../../api/_lib/pw.js';
import { clearBoardCache } from '../../api/_lib/lb.js';
import { clearNoCount } from '../../api/_lib/nocount.js';
import { forgetCrowned, forgetWeek } from '../../api/_lib/week.js';
import { forgetClosed, forgetSwept } from '../../api/_lib/daily-close.js';
import { forgetSettled } from '../../api/_lib/daily-places.js';
import { dayNum, dayOf, dayStartAt } from '../../js/core/streak.js';
import { weekKey } from '../../js/core/week.js';
import { levelOf } from '../../js/core/levels.js';
import { finalGame, ocBoardsFor } from '../fixtures/finals.mjs';
import { onUpdate, dieOn, holdOn } from './kit/db-faults.mjs';

const MIN = 60e3, H = 3600e3, DAY = 24 * H, MON = dayStartAt('d20261221');
const dk = d => dayOf(dayNum('d20261221') + d);
const at = (d, h = 6, m = 0) => dayStartAt(dk(d)) + (h * 60 + m) * MIN;   // (day 0 = Monday Dec 21; h hours past 4 am)
const NODES = ['profiles', 'uids', 'uidout', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'nocount', 'week', 'ffheld'];
const instance = () => { forgetCrowned(); forgetWeek(); clearBoardCache(); clearNoCount(); forgetBudgets(); forgetSettled(); forgetClosed(); forgetSwept(); };
before(async () => { clearSwitchCache(); await loadDailies(); });
beforeEach(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetPwDays(); clearSwitchCache(); instance(); await openDailies(at(0)); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, t = MON - 9 * DAY) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', t);
const pidOf = uid => val(`uids/${uid}`);
const D = (uid, body, t) => dailyAction(uid, body, t);
const NIGHT = { 1: 3, 2: 2, 3: 1 };
/** a finished PRISM DROP match in room `code`: uids in their order of finish, over at `t` → report(uid, when) */
async function prism(code, matchId, uids, t, { gone = [] } = {}) {
  const game = { ...finalGame('prism', uids), matchId, phaseStartAt: t };
  const night = { g: 'prism', at: t, p: {}, n: {} };
  for (const [u, r] of Object.entries((await import('../../js/core/match-report.js')).extractMatch(game, {}).rows)) { night.p[u] = NIGHT[r.rank] || 0; night.n[u] = u.toUpperCase(); }
  await ref(`rooms/${code}`).set({
    meta: { hostId: uids[0], status: 'playing', createdAt: t - 20 * MIN, activeAt: t },
    players: Object.fromEntries(uids.filter(u => !gone.includes(u)).map((u, i) => [u, { name: u.toUpperCase(), color: 'cyan', avatar: 'bolt', joinedAt: i }])),
    game, night: { [matchId]: night },
    prism: { [matchId]: Object.fromEntries(uids.map(u => [u, { st: 'out', at: t, sc: (game.results[u] && game.results[u].sc) || 1, ln: (game.results[u] && game.results[u].ln) || 0 }])) },
    pst: { [matchId]: Object.fromEntries(uids.map(u => [u, t - 200_000])) },
  });
  return (uid, when = t + 1000) => processReport(uid, { code, matchId }, when);
}
/** THE PASSWORD at `t`, finished (or not) */
async function password(uid, t, { finish = true } = {}) {
  const r0 = await D(uid, { action: 'start', game: 'password' }, t), [W1, W2] = await wordsFor(r0.day), bad = new Set(W1 + W2);
  const miss = pwLists().answers.find(w => new Set(w).size === 5 && ![...w].some(c => bad.has(c))) || pwLists().answers.find(w => w !== W1 && w !== W2);
  let k = t;
  for (const w of [W1, miss, miss, W2]) await D(uid, { action: 'guess', game: 'password', word: w }, (k += 1500));
  return finish ? D(uid, { action: 'finish', game: 'password' }, (k += 500)) : k;
}
/** everything a player's card, THE BOARD and THE RACE say = what the stats say */
async function agree(pid, t, msg = '') {
  const [s, p, all, wk] = await Promise.all([val(`pstats/${pid}`), val(`profiles/${pid}`), val(`lb/xp/all/${pid}`), val(`lb/xp/${weekKey(t)}/${pid}`)]);
  assert.equal(p.x, s.xp, `${msg} the profile's XP = the stats'`);
  assert.equal(p.l, levelOf(s.xp), `${msg} the level = its XP's`);
  assert.equal(p.s, s.st.n, `${msg} the streak`); assert.equal(p.sd, s.st.d, `${msg} the streak's day`);
  assert.equal(all, s.xp, `${msg} THE BOARD, all time`); assert.equal(wk, s.xw.wk === weekKey(t) ? s.xw.x : null, `${msg} THE BOARD, this week`);
  const { overallValues } = await import('../../js/core/overall.js'), day = overallValues(s, t).daily;   // (the week's points, places included)
  if (day && day.week) assert.equal(await val(`week/${weekKey(t)}/r/${pid}/t`), day.week, `${msg} THE RACE`);
  return s;
}

test('LEAD 1a — the server dies between the pay and the profile: the retry puts the level + THE BOARD right, and the end screen gets its XP', async () => {
  for (const u of ['ax-ann', 'ax-bob']) await ensure(u, u);
  const ann = await pidOf('ax-ann'), t = at(1), rep = await prism('AXAA', 'match1', ['ax-ann', 'ax-bob'], t);
  const f = dieOn(`profiles/${ann}/x`);
  await assert.rejects(rep('ax-ann'), /died/); f.off();
  assert.ok((await val(`pstats/${ann}`)).xp > 0, 'she IS paid');
  const r = await rep('ax-ann', t + 35_000);
  const s = await agree(ann, t, 'after the retry:');
  assert.equal(r.status, 'counted');
  assert.equal(r.outcome.skip, undefined, 'her end screen gets the real answer, not "already counted"');
  assert.equal(r.outcome.xp.to, s.xp); assert.equal(r.outcome.xp.gain, s.xp - r.outcome.xp.from); assert.equal(r.outcome.win, true);
  assert.equal(s.g.prism.p, 1, 'counted once');
  await agree(await pidOf('ax-bob'), t, 'the other player:');
});

test('LEAD 1a — the same for a DAILY: a finish sent again after the server died puts the profile + THE BOARD right and answers with the XP', async () => {
  await ensure('ad-ann', 'ANN'); const ann = await pidOf('ad-ann'), t = at(1);
  const k = await password('ad-ann', t, { finish: false });
  const f = dieOn(`profiles/${ann}/x`);
  await assert.rejects(D('ad-ann', { action: 'finish', game: 'password' }, k + 500), /died/); f.off();
  const r = await D('ad-ann', { action: 'finish', game: 'password' }, k + 5000);
  const s = await agree(ann, t, 'after the second finish:');
  assert.equal(s.cp, 1);
  assert.ok(r.outcome && r.outcome.xp && r.outcome.xp.total > 0, 'the end screen gets its XP line');
});

test('LEAD 1b — a match and a daily paid at the same moment: the older numbers are never the last ones written', async () => {
  for (const u of ['bx-ann', 'bx-bob']) await ensure(u, u);
  const ann = await pidOf('bx-ann'), t = at(1);
  const k = await password('bx-ann', t, { finish: false });
  const rep = await prism('BXAA', 'match1', ['bx-ann', 'bx-bob'], k);
  const g = holdOn(`profiles/${ann}/x`), m = rep('bx-ann', k + 200);
  await g.reached;                                                   // (the match is paid; its profile write is on a slow line)
  await D('bx-ann', { action: 'finish', game: 'password' }, k + 500);
  g.open(); await m; g.off();
  await agree(ann, t);
});

test('LEAD 1b — … and the other way round: the daily\'s write is the slow one', async () => {
  for (const u of ['by-ann', 'by-bob']) await ensure(u, u);
  const ann = await pidOf('by-ann'), t = at(1);
  const k = await password('by-ann', t, { finish: false });
  const rep = await prism('BYAA', 'match1', ['by-ann', 'by-bob'], k);
  const g = holdOn(`profiles/${ann}/s`), d = D('by-ann', { action: 'finish', game: 'password' }, k + 200);
  await g.reached;
  await rep('by-ann', k + 500);
  g.open(); await d; g.off();
  await agree(ann, t);
});

test('LEAD 1b — hidden while a match is being paid: the rows never come back behind the switch', async () => {
  for (const u of ['bh-ann', 'bh-bob']) await ensure(u, u);
  const ann = await pidOf('bh-ann'), t = at(1);
  await (await prism('BHZZ', 'match0', ['bh-ann', 'bh-bob'], at(0)))('bh-ann');   // (listed already: the play that crosses the floor writes every row again anyway)
  const rep = await prism('BHAA', 'match1', ['bh-ann', 'bh-bob'], t);
  const g = holdOn(`profiles/${ann}/x`), m = rep('bh-ann');
  await g.reached;
  await profileAction('bh-ann', { action: 'show', on: false }, '', t + 300);
  g.open(); await m; g.off();
  assert.equal(await val(`lb/xp/all/${ann}`), null, 'off THE BOARD');
  assert.equal(await val(`lb/prism-wins/all/${ann}`), null, 'off the game\'s board');
});

test('LEAD 2 — 60 KEYS: a daily finished, then 70 quick solo runs, then its finish sent again → paid once', async () => {
  await ensure('kx-ann', 'ANN'); const ann = await pidOf('kx-ann'), t = at(1);
  await password('kx-ann', t);
  const { matchStep } = await import('../../js/core/progress.js');
  let s = await val(`pstats/${ann}`);
  for (let i = 0; i < 70; i++) s = matchStep(s, { key: `SOLO_m${i}`, gid: 'jaywalk', row: { rank: 1, win: false, solo: true, c: { p: 1 }, rec: {}, sv: 1 }, n: 1, now: t + 10 * MIN + i * 20_000, gap: 0 }).next;
  await ref(`pstats/${ann}`).set(s);
  await D('kx-ann', { action: 'finish', game: 'password' }, t + H);
  const s2 = await val(`pstats/${ann}`);
  assert.equal(s2.xp, s.xp, 'no XP twice'); assert.equal(s2.cp, s.cp, 'no counted play twice');
});

const key = async (uid, now) => (await profileAction(uid, { action: 'regen' }, '', now)).key;
test('LEAD 3 — signed out by MAKE A NEW KEY while a finished match waits on the phone: the match is still paid to the card it was played with', async () => {
  for (const u of ['so-ann', 'so-ann2', 'so-bob']) await ensure(u, u);
  const ann = await pidOf('so-ann'), t = at(1);
  const k1 = await key('so-ann', t - 2 * H); await profileAction('so-ann2', { action: 'restore', key: k1 }, '', t - H);   // (two devices, one card)
  assert.equal(await pidOf('so-ann2'), ann);
  const rep = await prism('SOAA', 'match1', ['so-ann2', 'so-bob'], t);
  await key('so-ann', t + 60e3);                                     // (the other device makes a new key: this one is signed out)
  assert.equal(await pidOf('so-ann2'), null);
  const r = await rep('so-ann2', t + 2 * MIN);
  assert.equal((await val(`pstats/${ann}`)).g.prism.w, 1, 'her win is on her card');
  assert.equal(r.outcome, null, 'the signed-out device itself is told nothing about it');
  await agree(ann, t);
});
test('LEAD 3 — … and when ANOTHER phone of the table reports it', async () => {
  for (const u of ['sp-ann', 'sp-ann2', 'sp-bob']) await ensure(u, u);
  const ann = await pidOf('sp-ann'), t = at(1);
  await profileAction('sp-ann2', { action: 'restore', key: await key('sp-ann', t - 2 * H) }, '', t - H);
  const rep = await prism('SPAA', 'match1', ['sp-ann2', 'sp-bob'], t);
  await key('sp-ann', t + 60e3);
  const r = await rep('sp-bob', t + 2 * MIN);
  assert.equal(r.outcome.rank, 2); assert.equal((await val(`pstats/${ann}`)).g.prism.w, 1);
});
test('LEAD 3 — a match played BEFORE a device signed out is hers; one played AFTER it is nobody\'s', async () => {
  for (const u of ['sq-ann', 'sq-ann2', 'sq-bob', 'sq-cat']) await ensure(u, u);
  const ann = await pidOf('sq-ann'), t = at(1);
  await profileAction('sq-ann2', { action: 'restore', key: await key('sq-ann', t - 2 * H) }, '', t - H);
  await key('sq-ann', t);
  const rep = await prism('SQAA', 'match1', ['sq-ann2', 'sq-bob', 'sq-cat'], t + 10 * MIN);
  await rep('sq-bob', t + 11 * MIN);
  assert.equal(((await val(`pstats/${ann}`)) || {}).xp || 0, 0);
});
test('LEAD 3 — another card restored on the phone while a finished match waits: it goes to the card that played it, never into the other one', async () => {
  for (const u of ['sw-ann', 'sw-zoe', 'sw-bob']) await ensure(u, u);
  const [ann, zoe] = [await pidOf('sw-ann'), await pidOf('sw-zoe')], t = at(1);
  await (await prism('SWZZ', 'match0', ['sw-ann', 'sw-bob'], at(0)))('sw-ann');   // (ANN's card owns something: never dropped)
  const xp0 = (await val(`pstats/${ann}`)).xp, zk = await key('sw-zoe', t - H);
  const rep = await prism('SWAA', 'match1', ['sw-ann', 'sw-bob'], t);
  await profileAction('sw-ann', { action: 'restore', key: zk }, '', t + MIN);
  const r = await rep('sw-ann', t + 2 * MIN);
  assert.ok((await val(`pstats/${ann}`)).xp > xp0, 'ANN\'s card has her match');
  assert.equal(((await val(`pstats/${zoe}`)) || {}).xp || 0, 0, 'ZOE\'s card has nothing of it');
  assert.equal(r.outcome, null, 'the phone (now on ZOE\'s card) never adds it to her numbers');
});
test('LEAD 3 — a blank card the phone made by itself, then the real card restored: the waiting match goes to the real one', async () => {
  for (const u of ['sb-ann', 'sb-bob']) await ensure(u, u);
  const ann = await pidOf('sb-ann'), k = await key('sb-ann', at(0)), t = at(1);
  await ensure('sb-new', 'Player', t - H);
  const blank = await pidOf('sb-new'), rep = await prism('SBAA', 'match1', ['sb-new', 'sb-bob'], t);
  await profileAction('sb-new', { action: 'restore', key: k }, '', t + MIN);
  await rep('sb-new', t + 2 * MIN);
  assert.equal((await val(`pstats/${ann}`)).g.prism.w, 1); assert.equal(await val(`pstats/${blank}`), null, 'nothing goes to the card nobody plays');
});
test('LEAD 3 — … also when the server was already holding that match for a resend', async () => {
  for (const u of ['sh-ann', 'sh-bob']) await ensure(u, u);
  const ann = await pidOf('sh-ann'), bob = await pidOf('sh-bob'), k = await key('sh-ann', at(0)), t = at(1);
  await ensure('sh-new', 'Player', t - H); const blank = await pidOf('sh-new');
  await ref(`pstats/${bob}`).set({ xp: 40, last: t - 20_000, m: { X_y: t - 20_000 }, g: { overclock: { p: 1 } }, st: { n: 1, d: dk(1), b: 1, f: 0, fn: 3, h: { [dk(1)]: 1 } } });   // (BOB was paid 20 s ago: held)
  await ref(`pstats/${blank}`).set({ last: t - 20_000 });            // (… and the phone's card is held too: nothing of this match is on it yet)
  const rep = await prism('SHAA', 'match1', ['sh-new', 'sh-bob'], t);
  await assert.rejects(rep('sh-new', t + 500), e => e.code === 'too_soon');
  await profileAction('sh-new', { action: 'restore', key: k }, '', t + 5000);
  await rep('sh-new', t + 60_000);
  assert.equal((await val(`pstats/${ann}`)).g.prism.w, 1); assert.equal(((await val(`pstats/${blank}`)) || {}).xp || 0, 0);
});

test('LEAD 4 — the winner leaves and starts solo runs at once: the table he left never waits 47 s for it, and he keeps his win', async () => {
  for (const u of ['lv-ann', 'lv-bob']) await ensure(u, u);
  const ann = await pidOf('lv-ann'), t = at(1), rep = await prism('LVAA', 'match1', ['lv-ann', 'lv-bob'], t, { gone: ['lv-ann'] });
  const { matchStep } = await import('../../js/core/progress.js');
  const solo = matchStep(await val(`pstats/${ann}`), { key: 'LVBB_s1', gid: 'jaywalk', row: { rank: 1, win: false, solo: true, c: { p: 1 }, rec: {}, sv: 1 }, n: 1, now: t + 9000, gap: 0, ctx: { win: { c: 'LVBB', s: t + 2000, e: t + 8000 } } });
  await ref(`pstats/${ann}`).set(solo.next);
  const r = await rep('lv-bob', t + 10_000);
  assert.equal(r.outcome.rank, 2); assert.equal((await val(`pstats/${ann}`)).g.prism.w, 1);
});
test('RECENTLY PLAYED WITH: a player the 45 s gap held back is still in the others\' list', async () => {
  for (const u of ['rp-ann', 'rp-bob']) await ensure(u, u);
  const [ann, bob] = [await pidOf('rp-ann'), await pidOf('rp-bob')], t = at(1);
  await ref(`pstats/${bob}`).set({ xp: 40, last: t - 20_000, m: { X_y: t - 20_000 }, g: { overclock: { p: 1 } }, st: { n: 1, d: dk(1), b: 1, f: 0, fn: 3, h: { [dk(1)]: 1 } } });
  const rep = await prism('RPAA', 'match1', ['rp-ann', 'rp-bob'], t);
  await assert.rejects(rep('rp-ann', t + 500), e => e.code === 'too_soon');
  await rep('rp-ann', t + 60_000);
  const seen = JSON.stringify(await val(`pfr/${ann}`)) || '';
  assert.ok(seen.includes(bob), `ANN's list has BOB (${seen})`);
});

test('LEAD 4 — `game/go` is the host\'s number: set to long ago it no longer takes a guest\'s pay (his earlier match elsewhere "overlapped")', async () => {
  for (const u of ['go-ann', 'go-bob', 'go-hal']) await ensure(u, u);
  const ann = await pidOf('go-ann'), t = at(1);
  await (await prism('GOAA', 'match1', ['go-ann', 'go-bob'], t))('go-ann');
  const rep = await prism('GOBB', 'match2', ['go-hal', 'go-ann'], t + 10 * MIN);
  await ref('rooms/GOBB/game/go').set(1);
  const r = await rep('go-hal', t + 11 * MIN);
  assert.equal(r.outcome.win, true);
  assert.equal((await val(`pstats/${ann}`)).g.prism.p, 2, 'ANN is paid for both');
});
test('LEAD 4 — … and set to the future it no longer lets one account be paid in two rooms at once', async () => {
  for (const u of ['gp-ann', 'gp-ann2', 'gp-bob', 'gp-cat']) await ensure(u, u);
  const ann = await pidOf('gp-ann'), t = at(1);
  await profileAction('gp-ann2', { action: 'restore', key: await key('gp-ann', t - 2 * H) }, '', t - H);
  const rep1 = await prism('GPAA', 'match1', ['gp-ann', 'gp-bob'], t); await ref('rooms/GPAA/game/go').set(t + 9e9);
  await rep1('gp-ann', t + 1000);
  const rep2 = await prism('GPBB', 'match2', ['gp-ann2', 'gp-cat'], t + 60_000); await ref('rooms/GPBB/game/go').set(t + 9e9);
  await rep2('gp-cat', t + 61_000);
  assert.equal((await val(`pstats/${ann}`)).g.prism.p, 1, 'both boards ran at the same time: one of them counts');
});

test('THE PLACE BONUS: once the day is settled, THE BOARD\'s daily row says what THE RACE + the stats say', async () => {
  for (const [u, n] of [['pl-bob', 'BOB'], ['pl-cat', 'CAT']]) await ensure(u, n);
  const bob = await pidOf('pl-bob'), wk = weekKey(at(1));
  await password('pl-bob', at(1)); await password('pl-cat', at(1, 7));
  instance(); await D('pl-cat', { action: 'today' }, at(2, 1));
  const { overallValues } = await import('../../js/core/overall.js');
  const s = await val(`pstats/${bob}`), race = await val(`week/${wk}/r/${bob}/t`);
  assert.equal(race, overallValues(s, at(2, 1)).daily.week); assert.ok(s.dp.d[dk(1)].pb, 'he has his place');
  assert.equal(await val(`lb/daily/${wk}/${bob}`), race, 'THE BOARD');
});
test('THE PLACE BONUS written while the same player finishes today\'s daily: THE RACE keeps the newest total', async () => {
  for (const [u, n] of [['pm-bob', 'BOB'], ['pm-cat', 'CAT']]) await ensure(u, n);
  const bob = await pidOf('pm-bob'), wk = weekKey(at(1));
  await password('pm-bob', at(1)); await password('pm-cat', at(1, 7));
  instance();
  const { settleDays } = await import('../../api/_lib/daily-places.js');
  const g = holdOn(`week/${wk}/r/${bob}`), p = settleDays({ games: ['password'], now: at(2, 1) });
  await g.reached;                                                   // (his place is in his stats; its copy is on a slow line)
  await ref(`dly/password/${dk(1)}/pl`).once('value');
  forgetSettled(); assert.equal((await password('pm-bob', at(2, 1))).counted, true);
  g.open(); await p; g.off();
  const { overallValues } = await import('../../js/core/overall.js');
  const want = overallValues(await val(`pstats/${bob}`), at(2, 1)).daily.week;
  assert.equal(await val(`week/${wk}/r/${bob}/t`), want, 'THE RACE'); assert.equal(await val(`lb/daily/${wk}/${bob}`), want, 'THE BOARD');
});

// ---------------------------------------------------------------- THE ACCOUNTS
const works = async (k, t) => { const u = `probe-${Math.round(Math.abs(Math.sin(t + k.length + k.charCodeAt(6) * 31 + k.charCodeAt(12))) * 1e9)}`; try { return (await profileAction(u, { action: 'restore', key: k }, '', t)).pid; } catch (e) { return e.code; } };
const tagsOf = async pid => Object.values((await val('tags')) || {}).flatMap(o => Object.values(o)).filter(p => p === pid).length;
test('A FIRST VISIT asked twice at once (the name typed while the first call is out): one card, one name tag, ONE key — and it works', async () => {
  const two = await Promise.all([ensure('fv-ann', 'ANN'), ensure('fv-ann', 'ANNA')]);
  const pid = await pidOf('fv-ann'), keys = two.map(r => r.key).filter(Boolean);
  assert.deepEqual(two.map(r => r.pid), [pid, pid]);
  assert.equal(keys.length, 1, 'one key handed out'); assert.equal(Object.keys(await val('pkeys')).length, 1);
  assert.equal(await tagsOf(pid), 1, 'one name tag held');
  assert.equal(await works(keys[0], MON), pid);
});
test('A FIRST VISIT whose answer never reached the phone: the next call brings the key — the player is never left without one', async () => {
  const lost = (await ensure('lk-ann', 'ANN')).key, t = MON - 9 * DAY;
  const r = await profileAction('lk-ann', { action: 'ensure', name: 'ANN', avatar: 'bolt', color: 'cyan', nokey: true }, '', t + 30_000);
  assert.ok(r.key, 'a key'); assert.equal(await works(r.key, MON), r.pid);
  assert.equal(await works(lost, MON + 1), 'no_key', 'the one nobody ever saw is dead');
  // never for a card that has had its key for a day, one held by two devices, or a phone that did not ask
  assert.equal((await profileAction('lk-ann', { action: 'ensure', name: 'ANN', avatar: 'bolt', color: 'cyan' }, '', t + 60_000)).key, undefined);
  assert.equal((await profileAction('lk-ann', { action: 'ensure', name: 'ANN', avatar: 'bolt', color: 'cyan', nokey: true }, '', t + 2 * DAY)).key, undefined);
});
test('MAKE A NEW KEY on two devices in the same moment: one key works, and only its device stays signed in', async () => {
  await ensure('nk-a', 'ANN'); await ensure('nk-b', 'BEE'); const pid = await pidOf('nk-a'), t = at(1);
  await profileAction('nk-b', { action: 'restore', key: await key('nk-a', t) }, '', t + 1000);
  const g = holdOn('pkeys/'), a = key('nk-a', t + 2000).then(k => ['nk-a', k], e => ['nk-a', null, e.code]);
  await g.reached;
  const b = await key('nk-b', t + 2100).then(k => ['nk-b', k], e => ['nk-b', null, e.code]);
  g.open(); const got = [await a, b].filter(x => x[1]); g.off();
  const linked = []; for (const u of ['nk-a', 'nk-b']) if (await pidOf(u) === pid) linked.push(u);
  const good = []; for (const [u, k] of got) if ((await works(k, t + 5000)) === pid) good.push(u);
  assert.equal(good.length, 1, `one key works (${JSON.stringify(got)})`);
  assert.deepEqual(linked, good, 'and its device is the one signed in');
});
test('A key being replaced at the very moment someone uses it: the old key never leaves a device signed in', async () => {
  await ensure('or-a', 'ANN'); const pid = await pidOf('or-a'), t = at(1), k0 = await key('or-a', t);
  const g = holdOn('uids/or-thief'), thief = profileAction('or-thief', { action: 'restore', key: k0 }, '', t + 1000).then(() => 'in', e => e.code);
  await g.reached;
  const k1 = await key('or-a', t + 1100);
  g.open(); await thief; g.off();
  assert.notEqual(await pidOf('or-thief'), pid, 'the thief is out'); assert.equal(await pidOf('or-a'), pid);
  assert.equal(await works(k1, t + 9000), pid);
});
test('RENAME twice at once: one name, one tag held, the other name free', async () => {
  await ensure('rn-a', 'ANN'); const pid = await pidOf('rn-a'), t = at(1);
  await Promise.allSettled([profileAction('rn-a', { action: 'rename', name: 'BELLA' }, '', t), profileAction('rn-a', { action: 'rename', name: 'CARLA' }, '', t)]);
  const p = await val(`profiles/${pid}`);
  assert.equal(await tagsOf(pid), 1, 'one tag'); assert.equal(await val(`tags/${p.nk}/${p.t}`), pid, 'the tag is the name\'s own');
});
test('A FIRST VISIT that died before its card was written: the next call makes it at once, with a key', async () => {
  dieOn('profiles/'); await assert.rejects(ensure('fd-ann', 'ANN')); onUpdate(null);
  assert.equal(await pidOf('fd-ann'), null, 'no link to a card that is not there'); assert.equal(await val('tags'), null, 'no name tag held');
  const r = await ensure('fd-ann', 'ANN'); assert.ok(r.key && r.profile.n === 'ANN');
});

/** one player's rows on every board that carries a running number = what his stats say (lb/daily: this week + all time, lb/points, lb/xp) */
async function boardsAgree(pid, t, msg) {
  const { overallValues } = await import('../../js/core/overall.js');
  const s = await agree(pid, t, msg), wk = weekKey(t), o = overallValues(s, t), shown = (s.cp || 0) >= 3;
  if (shown && o.daily && o.daily.week) assert.equal(await val(`lb/daily/${wk}/${pid}`), o.daily.week, `${msg} THE BOARD's DAILY POINTS`);
  return s;
}
test('THE STORM: fifteen nights over New Year, six players, every phone of a table reporting at once, one write in eight dying, everything sent again — and every screen says the same', async () => {
  let seed = 20261221; const R = () => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const P = ['st-ann', 'st-bob', 'st-cat', 'st-dan', 'st-eve', 'st-flo'], pid = {}, paid = {}, seen = new Map(), days = {};
  for (const u of P) { await ensure(u, u.slice(3).toUpperCase()); pid[u] = await pidOf(u); paid[u] = 0; days[u] = new Set(); }
  const said = (u, what, o) => { if (!o || o.skip || !o.xp) return; const k = `${what} ${u}`, v = o.xp.gain ?? o.xp.total; if (seen.has(k)) assert.equal(v, seen.get(k), `${k}: the same answer twice`); else { seen.set(k, v); paid[u] += v; } };
  const quiet = async (f, tries = 6) => { for (let i = 0; ; i++) { try { return await f(i); } catch (e) { if (i >= tries || !(e.status === 425 || /died here/.test(e.message))) throw e; } } };
  for (let d = 0; d < 15; d++) {
    instance(); await openDailies(at(d)); let t = at(d, 1);
    for (let k = 0; k < 4; k++) {
      t += 5 * MIN; const table = [...P].sort(() => R() - 0.5).slice(0, 2 + Math.floor(R() * 4)), id = `match${d}x${k}`, rep = await prism('STMA', id, table, t);
      const one = P[Math.floor(R() * 6)], day = `password ${dk(d)}`;
      const fin = days[one].has(day) ? null : await password(one, t - 4000, { finish: false });
      onUpdate(() => { if (R() < 0.125) throw new Error('the function died here'); if (R() < 0.3) return new Promise(r => setTimeout(r, R() * 25)); });
      const calls = table.map(u => rep(u, t + 1000).then(r => said(u, id, r.outcome), () => {}));
      if (fin) { days[one].add(day); calls.push(D(one, { action: 'finish', game: 'password' }, fin + 500).then(r => said(one, day, r.outcome), () => {})); }
      await Promise.all(calls); onUpdate(null);
      // (the phones send again, as they do: each until it is answered)
      for (const u of table) { const r = await quiet(i => rep(u, t + 40_000 + i * 31_000)); said(u, id, r.outcome); assert.ok(seen.has(`${id} ${u}`), `${id}: ${u} got his answer`); days[u].add(dk(d)); }
      if (fin) { const r = await D(one, { action: 'finish', game: 'password' }, fin + 60_000);
        // (its first answer lost and the card put right by a match of the same moment: a finish sent again announces nothing — what it paid stands in the stats' last payments)
        said(one, day, r.outcome || (seen.has(`${day} ${one}`) ? null : JSON.parse((await val(`pstats/${pid[one]}`)).lo[`daily_password_${dk(d)}`]))); assert.ok(seen.has(`${day} ${one}`), `${day}: ${one} was paid`); days[one].add(dk(d)); }
    }
    instance(); await D(P[0], { action: 'today' }, at(d, 23, 50));
    for (const u of P) if (await val(`pstats/${pid[u]}`)) { const s = await boardsAgree(pid[u], t, `${dk(d)} ${u}:`); assert.equal(s.xp, paid[u], `${dk(d)} ${u}: XP = the sum of the answers`); }
  }
  // the week that is over: its champion = the top of THE RACE as THE BOARD has it
  const wk = weekKey(at(1)), race = (await val(`week/${wk}/r`)) || {}, top = Object.entries(race).sort((a, b) => b[1].t - a[1].t)[0];
  for (const [p, r] of Object.entries(race)) if (((await val(`pstats/${p}`)) || {}).cp >= 3) assert.equal(await val(`lb/daily/${wk}/${p}`), r.t, 'the week\'s last board = THE RACE');
  const c = await val('progress/champion'), won = c.log && Object.keys(c.log).length, last = weekKey(at(8));
  assert.equal(c.pub.week, last, 'every week over is crowned (by the day\'s first call)'); assert.ok(won);
  const race2 = await val(`week/${last}/r`); assert.equal(race2[c.pid].t, Math.max(...Object.values(race2).map(x => x.t)), 'the champion = the top of THE RACE'); assert.ok(top);
});
