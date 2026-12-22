// THE DAILIES — BUG HUNT (Dec 21 2026 — docs/games/passes/dailies-bug-hunt.md) on the emulators (/api, no browser): THE 4 AM LINE's bugs, each one a
// test that failed before its fix. FIXED CLOCKS (the week of Mon Dec 21 2026), never the real day.
//   · THE CROWN waits for a settle still running on another function instance (two phones opening at once on Monday): Sunday's places are in it
//   · THIS WEEK asked first on Monday scores the runs that can't come back BEFORE the crown (as `today` always did)
//   · YESTERDAY's run of the pair's OTHER game (COAST CLEAR's never ends by itself) is still named by `today` — the phone offers it back
//   cd tests/integration && node --test daily-turn.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
delete process.env.DAILY_TEST_OFF; delete process.env.DAILY_TEST_PAIR;

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK)
import test, { before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, forgetBudgets } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies, openDailies, liveFor } from '../../api/_lib/dailies.js';
import { wordsFor, forgetPwDays, pwLists } from '../../api/_lib/pw.js';
import { ccBoard } from '../../api/_lib/cc.js';
import { forgetBoards } from '../../api/_lib/cc-board.js';
import { forgetGlowDays, glowDay } from '../../api/_lib/glow-daily.js';
import { solve } from '../../api/_lib/glow.js';
import { packWord } from '../../js/games/glow/rules.js';
import { clearBoardCache } from '../../api/_lib/lb.js';
import { clearNoCount } from '../../api/_lib/nocount.js';
import { forgetCrowned, forgetWeek } from '../../api/_lib/week.js';
import { forgetClosed, forgetSwept } from '../../api/_lib/daily-close.js';
import { settleDays, forgetSettled, STALE_MS } from '../../api/_lib/daily-places.js';
import { dayNum, dayOf, dayStartAt, streakDay } from '../../js/core/streak.js';
import { weekKey } from '../../js/core/week.js';
import { todaysDailies, dailyOf } from '../../js/core/daily.js';
import { chipState } from '../../js/daily/today-logic.js';

const DAY = 86_400_000, MIN = 60e3, WK = 'w20261221', MON = dayStartAt('d20261221');
const dk = d => dayOf(dayNum('d20261221') + d);
const at = (d, h = 6, m = 0) => dayStartAt(dk(d)) + (h * 60 + m) * MIN;   // (day 0 = Monday Dec 21; h hours past 4 am)
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'nocount', 'week', 'ffheld'];
/** a fresh warm function (every per-instance memo forgotten) */
const instance = () => { forgetCrowned(); forgetWeek(); clearBoardCache(); clearNoCount(); forgetBudgets(); forgetSettled(); forgetClosed(); forgetSwept(); };
before(async () => { clearSwitchCache(); await loadDailies(); });
beforeEach(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetPwDays(); forgetBoards(); forgetGlowDays(); clearSwitchCache(); instance(); await openDailies(at(0)); });
after(async () => { await deleteApp(fb().app); });
const ensure = (uid, name, t = MON - 9 * DAY) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', t);
const D = (uid, body, t) => dailyAction(uid, body, t);
const pidOf = uid => val(`uids/${uid}`);
/** THE PASSWORD at `t`: `extra` misses at door one, then 2 at THE BACK ROOM (4 + extra guesses) */
async function password(uid, t, { extra = 0, finish = true } = {}) {
  const r0 = await D(uid, { action: 'start', game: 'password' }, t), [W1, W2] = await wordsFor(r0.day), bad = new Set(W1 + W2);
  const miss = pwLists().answers.find(w => new Set(w).size === 5 && ![...w].some(c => bad.has(c))) || pwLists().answers.find(w => w !== W1 && w !== W2);
  let k = t;
  for (const w of [...Array(extra).fill(miss), W1, miss, miss, W2]) await D(uid, { action: 'guess', game: 'password', word: w }, (k += 1500));
  return finish ? D(uid, { action: 'finish', game: 'password' }, (k += 500)) : null;
}
const race = async pid => (await val(`week/${WK}/r/${pid}`)) || { t: 0 };

test('THE CROWN WAITS for a settle still running on another instance: Sunday\'s places are in the week it crowns', async () => {
  // ANN 92 on Saturday; BOB 92 on Sunday, beating CAT → Sunday's 1st place (+15) decides the week for BOB; without it the tie goes to ANN (earlier)
  for (const [u, n] of [['tn-ann', 'ANN'], ['tn-bob', 'BOB'], ['tn-cat', 'CAT']]) await ensure(u, n);
  const [ann, bob] = [await pidOf('tn-ann'), await pidOf('tn-bob')];
  await password('tn-ann', at(5, 6), { extra: 2 });
  await password('tn-bob', at(6, 6), { extra: 2 }); await password('tn-cat', at(6, 7), { extra: 4 });
  // Monday 4:00:05 am — instance A has just claimed Sunday's settle (its places not written yet); instance B's phone opens THE DAILIES
  const t = at(7, 0) + 5000, tok = `${t}-instance-a`;
  instance();
  await ref(`dly/password/${dk(6)}/pl`).set({ at: t, st: 'busy', tok });
  await D('tn-cat', { action: 'today' }, t + 200);
  assert.equal(await val('progress/champion'), null, 'nobody is crowned while Sunday\'s places are still being written');
  // A finishes its settle; the next call (B again) crowns the right player
  await ref(`dly/password/${dk(6)}/pl`).remove();
  await settleDays({ games: ['password'], now: t + 400 });
  await D('tn-cat', { action: 'today' }, t + 60_000);
  const champ = await val('progress/champion');
  assert.equal(champ && champ.pid, bob, 'BOB: 92 + Sunday\'s 1st place');
  assert.equal(champ.pub.pts, (await race(bob)).t); assert.ok((await race(bob)).t > (await race(ann)).t);
});

test('… a settle that DIED never holds the crown: once stale it is taken over, the week crowned with its places', async () => {
  for (const [u, n] of [['td-bob', 'BOB'], ['td-cat', 'CAT']]) await ensure(u, n);
  const bob = await pidOf('td-bob');
  await password('td-bob', at(6, 6)); await password('td-cat', at(6, 7), { extra: 1 });
  const t = at(7, 0) + 5000;
  instance();
  await ref(`dly/password/${dk(6)}/pl`).set({ at: t, st: 'busy', tok: 'dead' });
  await D('td-cat', { action: 'today' }, t + 1000);
  await D('td-cat', { action: 'today' }, t + STALE_MS + 1000);
  const champ = await val('progress/champion');
  assert.equal(champ && champ.pid, bob); assert.equal(champ.pub.pts, 115, '100 + 15');
});

test('THIS WEEK asked FIRST on Monday: a Sunday run that can\'t come back is scored BEFORE the week is crowned', async () => {
  assert.ok(liveFor(dk(6)).includes('glow'), 'Sunday Dec 27 = GLOW WORDS');
  await ensure('tw-ann', 'ANN'); await ensure('tw-bob', 'BOB');
  const [ann, bob] = [await pidOf('tw-ann'), await pidOf('tw-bob')];
  await password('tw-ann', at(6, 6), { extra: 3 }); await password('tw-bob', at(6, 7), { extra: 4 });   // ANN a step ahead on THE PASSWORD alone
  // BOB's GLOW WORDS run late on Sunday: his words are up, his phone dies before FINISH
  const s = await D('tw-bob', { action: 'start', game: 'glow' }, at(6, 23)), grid = (await glowDay(s.day)).g;
  let k = 0;
  for (const [w, path] of [...solve(grid).entries()].slice(0, 20)) { const f = 1500 + k * 2500; await ref(`${s.run.path}/c/${k++}`).set({ s: packWord(w, path, f), at: s.run.go + f + 400 }); }
  instance();
  await D('tw-ann', { action: 'week' }, at(7, 0, 5));
  assert.notEqual(await val(`dly/glow/${dk(6)}/r/${bob}`), null, 'the run is scored by the first call of the day');
  const champ = await val('progress/champion');
  assert.equal(champ && champ.pid, bob, 'BOB\'s GLOW WORDS points are in the week');
  assert.equal(champ.pub.pts, (await race(bob)).t); assert.ok((await race(ann)).t < champ.pub.pts);
});

test('TWO PHONES AT ONCE on one warm function: the second never crowns past a sweep the first is still running', async () => {
  await ensure('t2-ann', 'ANN'); await ensure('t2-bob', 'BOB');
  const bob = await pidOf('t2-bob');
  await password('t2-ann', at(6, 6), { extra: 3 }); await password('t2-bob', at(6, 7), { extra: 4 });
  const s = await D('t2-bob', { action: 'start', game: 'glow' }, at(6, 23)), grid = (await glowDay(s.day)).g;
  let k = 0;
  for (const [w, path] of [...solve(grid).entries()].slice(0, 20)) { const f = 1500 + k * 2500; await ref(`${s.run.path}/c/${k++}`).set({ s: packWord(w, path, f), at: s.run.go + f + 400 }); }
  instance();
  const slow = dailyOf('glow').settle;
  dailyOf('glow').settle = async a => { await new Promise(r => setTimeout(r, 600)); return slow(a); };   // (the first phone's sweep takes its time)
  try { await Promise.all([D('t2-ann', { action: 'today' }, at(7, 0, 5)), new Promise(r => setTimeout(r, 150)).then(() => D('t2-bob', { action: 'week' }, at(7, 0, 5) + 150))]); } finally { dailyOf('glow').settle = slow; }
  const champ = await val('progress/champion');
  assert.equal(champ && champ.pid, bob); assert.equal(champ.pub.pts, (await race(bob)).t, 'the crown = the week with every swept run in it');
});

// (the red above, 1 run in ~10 — found Dec 21, BEN'S ANSWERS: the settle's DONE write aborted on the OTHER call's unconfirmed claim it saw in the
//  function's own cache — the day stayed 'busy' for 10 minutes: its crown waited for a later call)
test('A SETTLE always lets go: a second call\'s claim landing at any moment of the first never leaves the day busy', async () => {
  await ensure('lg-ann', 'ANN'); await ensure('lg-bob', 'BOB'); await password('lg-ann', at(1)); await password('lg-bob', at(1, 7), { extra: 1 });
  const P = await import('../../api/_lib/daily-places.js'), stuck = [];
  for (let i = 0; i < 60; i++) {
    await ref(`dly/password/${dk(1)}/pl`).remove();
    const go = () => P.settleDay({ game: 'password', day: dk(1), now: at(2) });
    const a = go(); await new Promise(r => setTimeout(r, i / 4)); await Promise.all([a, go(), go()]);
    const m = await val(`dly/password/${dk(1)}/pl`);
    if (m.st !== 'done') stuck.push(i);
  }
  assert.deepEqual(stuck, []);
});

test('YESTERDAY\'s COAST CLEAR on a GLOW WORDS day: `today` still names the run in flight, the chip offers it, it finishes on ITS day', async () => {
  await ensure('ty-ann', 'ANN'); const pid = await pidOf('ty-ann');
  assert.ok(liveFor(dk(1)).includes('coastclear') && !liveFor(dk(2)).includes('coastclear'), 'Tue COAST CLEAR, Wed GLOW WORDS');
  const t = at(1, 23, 58), held = { id: 'coastclear', day: dk(1) };
  const s = await D('ty-ann', { action: 'start', game: 'coastclear' }, t);
  assert.equal(s.day, dk(1));
  // 4 am passes (a match took the phone out of the run / the page was closed)
  const td = await D('ty-ann', { action: 'today' }, at(2, 0, 10));
  assert.ok(!td.dailies.some(d => d.id === 'coastclear'), 'never on today\'s list (its count + THE GAUNTLET stay the day\'s)');
  assert.equal((td.startedDay || {}).coastclear, dk(1), 'the run in flight is named, on its day');
  assert.equal(chipState(td, held), 'show', 'RESUME YOUR DAILY');
  // back in: the same run, played to its end, scored on ITS day
  const r = await D('ty-ann', { action: 'start', game: 'coastclear', day: dk(1) }, at(2, 0, 11));
  assert.equal(r.day, dk(1)); assert.equal(r.startedAt, s.startedAt);
  const board = await ccBoard(dk(1)), lights = new Set(board.lights);
  let done = false, k = at(2, 0, 11);
  for (let c = 0; c < board.w * board.h && !done; c++) if (!lights.has(c)) done = (await D('ty-ann', { action: 'dig', game: 'coastclear', cell: c, day: dk(1) }, (k += 900))).done;
  assert.ok(done, 'the run ends');
  const f = await D('ty-ann', { action: 'finish', game: 'coastclear', day: dk(1) }, k + 500);
  assert.equal(await val(`dly/coastclear/${dk(1)}/r/${pid}`), f.score);
  const td2 = await D('ty-ann', { action: 'today' }, k + 1000);
  assert.equal((td2.startedDay || {}).coastclear, undefined, 'scored: no longer in flight'); assert.equal(chipState(td2, held), 'drop');
});

test('TWO CLOSES AT THE SAME MOMENT: two instances settle the same days at once — one set of places, the same numbers', async () => {
  for (const [u, n] of [['tc-ann', 'ANN'], ['tc-bob', 'BOB'], ['tc-cat', 'CAT'], ['tc-dan', 'DAN']]) await ensure(u, n);
  const P = await Promise.all(['tc-ann', 'tc-bob', 'tc-cat', 'tc-dan'].map(pidOf));
  for (let i = 0; i < 4; i++) await password(['tc-ann', 'tc-bob', 'tc-cat', 'tc-dan'][i], at(0, 6 + i), { extra: i });
  const B = await import('../../api/_lib/daily-places.js?instance=b');
  instance();
  await Promise.all([settleDays({ games: todaysDailies(), now: at(1, 0, 1) }), B.settleDays({ games: todaysDailies(), now: at(1, 0, 1) }), settleDays({ games: todaysDailies(), now: at(1, 0, 1) })]);
  assert.deepEqual((await val(`dly/password/${dk(0)}/pl`)).w, { [P[0]]: 1, [P[1]]: 2, [P[2]]: 3 }, 'four players: 1st · 2nd · 3rd, the 4th none');
  const pb = await Promise.all(P.map(p => val(`pstats/${p}/dp/d/${dk(0)}/pb/password`)));
  assert.deepEqual(pb, [{ n: 1, p: 15 }, { n: 2, p: 10 }, { n: 3, p: 5 }, null]);
  const t0 = await Promise.all(P.map(async p => (await race(p)).t));
  B.forgetSettled(); instance();
  await Promise.all([settleDays({ games: ['password'], now: at(1, 1) }), B.settleDays({ games: ['password'], now: at(1, 1) })]);
  assert.deepEqual(await Promise.all(P.map(async p => (await race(p)).t)), t0, 'closed again: the same numbers');
});

test('THE PAIRS, 400 DAYS on the SERVER\'s own set: exactly one game of each pair a day, never the same one two days running — over the year ends, February + both clock changes', async () => {
  await ref('progress/dlive').set({ drop: { from: 'd20261101' }, jaywalk: { from: 'd20261101' } }); clearSwitchCache(); await openDailies(at(0));   // (the owner's /admin go-lives, as the live site has them)
  const PAIRS = [['breach', 'highrise'], ['glow', 'coastclear'], ['sideways', 'drop']], perWeek = {};
  let prev = null;
  for (let i = 0; i < 400; i++) {
    const d = dk(i), S = liveFor(d), t = dayStartAt(d);
    // (the day's own instants name it: its first + its last millisecond — 23, 24 or 25 h long)
    assert.equal(streakDay(t), d); assert.equal(streakDay(dayStartAt(dk(i + 1)) - 1), d); assert.equal(streakDay(t - 1), dk(i - 1));
    const got = PAIRS.map(P => { const on = P.filter(id => S.includes(id)); assert.equal(on.length, 1, `${d}: one of ${P} — ${on}`); return on[0]; });
    assert.deepEqual(got, PAIRS.map(P => P[i % 2]), d);
    if (prev) got.forEach((g, k) => assert.notEqual(g, prev[k], d));
    prev = got;
    for (const g of got) { const w = perWeek[weekKey(t)] ||= {}; w[g] = (w[g] || 0) + 1; }
  }
  for (const [w, n] of Object.entries(perWeek).slice(0, -1)) for (const P of PAIRS) assert.deepEqual(P.map(g => n[g]).sort(), [3, 4], `${w}: 3 + 4 days a pair`);
});

test('A SLOW FIRST START (the day\'s close runs in front of it): GO is 3 s after the ANSWER is made — the run\'s clock never starts before the phone has its grid', async () => {
  await ensure('sl-ann', 'ANN');
  const slow = () => { let n = 0; return { mark() {}, header: () => '', ms: () => (n++ ? 4000 : 0) }; };   // (a call that took 4 s)
  const g = await dailyAction('sl-ann', { action: 'start', game: 'glow' }, at(0), slow());
  assert.equal(g.run.go, at(0) + 4000 + 3000);
  const h = await dailyAction('sl-ann', { action: 'start', game: 'highrise' }, at(1), slow());
  assert.equal(h.run.go, at(1) + 4000 + 3000);
});

// GROUP 2: a run ENDED on the server (its last guess / dig) whose FINISH never came — the player left on the door's animation, or the signal went
const solve2 = (uid, t) => password(uid, t, { extra: 1, finish: false });   // (solved in 5 guesses, FINISH never sent)
test('THE PASSWORD ended, FINISH never sent: the next `today` scores it (its points, the streak) — once', async () => {
  await ensure('nf-ann', 'ANN'); const ann = await pidOf('nf-ann');
  await solve2('nf-ann', at(1));
  const t = await D('nf-ann', { action: 'today' }, at(1) + 5 * MIN);
  assert.equal(t.mine.password, 5); assert.ok(!t.started.password, 'never RESUME');
  const pts = (await race(ann)).t; assert.ok(pts > 0);
  await D('nf-ann', { action: 'today' }, at(1) + 6 * MIN); await D('nf-ann', { action: 'finish', game: 'password' }, at(1) + 7 * MIN);
  assert.equal((await race(ann)).t, pts); assert.equal(await val(`dly/password/${dk(1)}/n`), 1);
});
test('… never opened again that day: THE DAY\'S CLOSE scores it, before the places + the crown; a run NOT ended is never ended for the player', async () => {
  await ensure('nf-bob', 'BOB'); await ensure('nf-cat', 'CAT'); const bob = await pidOf('nf-bob'), cat = await pidOf('nf-cat');
  await solve2('nf-bob', at(6));
  await D('nf-cat', { action: 'start', game: 'password' }, at(6, 1));
  instance();
  await D('nf-cat', { action: 'week' }, at(7, 0, 5));
  assert.equal(await val(`dly/password/${dk(6)}/r/${bob}`), 5);
  const champ = await val('progress/champion'); assert.equal(champ && champ.pid, bob);
  assert.equal(await val(`dly/password/${dk(6)}/r/${cat}`), null); assert.equal((await D('nf-cat', { action: 'today' }, at(7, 0, 6))).startedDay.password, dk(6), 'still theirs to resume');
});
test('… a day BEFORE Dec 21 is left as it is (days already played are never re-opened by a fix)', async () => {
  await ensure('nf-dan', 'DAN', MON - 30 * DAY); const dan = await pidOf('nf-dan');
  await solve2('nf-dan', at(-1)); instance();
  await D('nf-dan', { action: 'week' }, at(0, 0, 5));
  assert.equal(await val(`dly/password/${dk(-1)}/r/${dan}`), null);
});
test('YESTERDAY\'s COAST CLEAR ended with no FINISH, on a GLOW WORDS day: `today` scores it on ITS day', async () => {
  await ensure('nf-eve', 'EVE'); const eve = await pidOf('nf-eve'), t0 = at(1, 23, 30);
  const s = await D('nf-eve', { action: 'start', game: 'coastclear' }, t0), B = await ccBoard(s.day);
  let t = t0 + 60_000; for (const c of B.lights.slice(0, 3)) await D('nf-eve', { action: 'dig', game: 'coastclear', cell: c }, (t += 20_000));
  const td = await D('nf-eve', { action: 'today' }, at(2, 0, 10));
  assert.ok(await val(`dly/coastclear/${dk(1)}/r/${eve}`)); assert.ok(!td.started.coastclear);
});

// ---------------------------------------------------------------- THE COLD REVIEW's finds (Dec 21)
/** GLOW WORDS at `t`: n real words on the run's own node, as the phone writes them */
async function glowRun(uid, t, n = 12) {
  const s = await D(uid, { action: 'start', game: 'glow' }, t), grid = (await glowDay(s.day)).g; let k = 0;
  for (const [w, path] of [...solve(grid).entries()].slice(0, n)) { const f = 1500 + k * 2500; await ref(`${s.run.path}/c/${k++}`).set({ s: packWord(w, path, f), at: s.run.go + f + 400 }); }
}
test('GLOW WORDS closed by a call that died before the score: the next `today` scores it — and on a Monday, before the crown', async () => {
  const G = dailyOf('glow'), load = G.load, warn = console.warn; console.warn = () => {};
  try {
    await ensure('tz-ann', 'ANN'); await ensure('tz-bob', 'BOB'); const [ann, bob] = [await pidOf('tz-ann'), await pidOf('tz-bob')];
    for (const [d, next] of [[0, at(0, 7)], [6, at(7, 1)]]) {   // (Monday · Sunday → the week's end; `d` 6 is GLOW WORDS' own day)
      assert.ok(liveFor(dk(d)).includes('glow'), dk(d));
      if (d === 6) await password('tz-bob', at(6, 5), { extra: 4 });
      await glowRun('tz-ann', at(d, 6)); let n = 0;
      G.load = async (...x) => { if (n++ < 1) throw new Error('a database hiccup'); return load(...x); };
      await D('tz-ann', { action: 'finish', game: 'glow', day: dk(d) }, at(d, 6) + 84e3).catch(() => {}); G.load = load;
      assert.ok(await val(`dly/glow/${dk(d)}/p/${ann}/e`), 'closed'); assert.equal(await val(`dly/glow/${dk(d)}/r/${ann}`), null, 'not scored');
      instance(); await D(d ? 'tz-bob' : 'tz-ann', { action: 'today' }, next);
      const r = await val(`dly/glow/${dk(d)}/r/${ann}`); assert.ok(r > 0, `day ${d}: scored`);
      assert.ok((await val(`pstats/${ann}/dp/d/${dk(d)}/g/glow`)) > 0); assert.equal(await val(`dly/glow/${dk(d)}/n`), 1);
      instance(); await D('tz-ann', { action: 'today' }, next + MIN); assert.equal(await val(`dly/glow/${dk(d)}/n`), 1, 'once');
    }
    assert.ok((await race(ann)).t > (await race(bob)).t); assert.equal((await val('progress/champion')).pid, ann);
  } finally { G.load = load; console.warn = warn; }
});
test('BRING YOUR CARD, then a daily at once: START + FINISH go to the card just brought, never the old one', async () => {
  await ensure('tm-home', 'ANN'); const ann = await pidOf('tm-home'), { key } = await profileAction('tm-home', { action: 'regen' }, '', at(0, 5));
  await ensure('tm-phone', 'STRANGER', at(0, 5)); const blank = await pidOf('tm-phone'), t = at(0, 6);
  await D('tm-phone', { action: 'every', game: 'password' }, t);   // (SCORES painted once: this instance now remembers who the phone was)
  await profileAction('tm-phone', { action: 'restore', key }, '', t + 10e3); assert.equal(await pidOf('tm-phone'), ann);
  const f = await password('tm-phone', t + 20e3); assert.equal(f.counted, true);
  assert.equal(await val(`dly/password/${dk(0)}/r/${ann}`), 4); assert.equal(await val(`dly/password/${dk(0)}/r/${blank}`), null);
});
test('A FINISH in at 3:59:59.999 whose day another call settles meanwhile: its place is decided again', async () => {
  for (const [u, n] of [['tl-ann', 'ANN'], ['tl-bob', 'BOB'], ['tl-cat', 'CAT']]) await ensure(u, n);
  const [ann, bob] = [await pidOf('tl-ann'), await pidOf('tl-bob')];
  await password('tl-ann', at(0, 6), { extra: 2 }); await password('tl-cat', at(0, 6), { extra: 4 }); await password('tl-bob', at(0, 23, 50), { finish: false });
  const line = dayStartAt(dk(1)); await settleDays({ games: ['password'], now: line + 5 });   // (the other call: 4 am has come there)
  assert.equal(await val(`pstats/${ann}/dp/d/${dk(0)}/pb/password/n`), 1);
  await D('tl-bob', { action: 'finish', game: 'password' }, line - 1);
  assert.equal(await val(`pstats/${bob}/dp/d/${dk(0)}/pb/password/n`), 1); assert.equal(await val(`pstats/${ann}/dp/d/${dk(0)}/pb/password/n`), 2);
});
test('A run that does not count never takes a place, even when the day\'s top holds it', async () => {
  for (const [u, n] of [['tx-ann', 'ANN'], ['tx-bob', 'BOB']]) await ensure(u, n);
  await ensure('tx-new', 'NEW', at(0, 5)); const [ann, neu] = [await pidOf('tx-ann'), await pidOf('tx-new')];
  await password('tx-new', at(0, 6)); await password('tx-ann', at(0, 7), { extra: 2 }); await password('tx-bob', at(0, 8), { extra: 4 });
  const T = `dly/password/${dk(0)}/t`, top = await val(T); await ref(T).set({ ...top, rows: [{ k: neu, s: 4, t: 1000, at: at(0, 6) }, ...Object.values(top.rows)] });
  await settleDays({ games: ['password'], now: at(1, 1) });
  assert.equal(await val(`pstats/${ann}/dp/d/${dk(0)}/pb/password/n`), 1); assert.equal(await val(`pstats/${neu}/dp/d/${dk(0)}/pb`), null);
});

// BEN'S ANSWERS (Dec 21): ALL TIME counts the days a daily was ON — a stored row from before the fix is corrected at the board's next read
test('ALL TIME: a stored row from before the fix (off days counted 0) is corrected by the first READER — no run needed, no points moved; safe twice; a player who isn\'t listed stays off', async () => {
  const { boardQuery } = await import('../../api/board.js'), { forgetAllTime, MARK } = await import('../../api/_lib/alltime-fix.js');
  const { pointsStep } = await import('../../js/core/daily-points.js');
  const uids = ['al-ann', 'al-bob', 'al-cat'], pids = {};
  for (const [i, u] of uids.entries()) { await ensure(u, ['ANN', 'BOB', 'CAT'][i]); pids[u] = await pidOf(u); }
  // GLOW WORDS (Dec 21, 23 … — on every other day): ANN never missed one (80 each), BOB skipped one it was on (90 each), CAT plays but is off the boards
  const play = (pts, skip) => { let dp = null; for (let d = 0; d <= 20; d += 2) if (d !== skip) dp = pointsStep(dp, { game: 'glow', day: dk(d), pts }); return pointsStep(dp, { game: 'password', day: dk(3), pts: 50 }); };
  const dps = { 'al-ann': play(80), 'al-bob': play(90, 6), 'al-cat': play(100) };
  const old = { 'al-ann': Math.round(80 * 11 * 100 / 21), 'al-bob': Math.round(90 * 10 * 100 / 21) };   // (what the old rule stored)
  const patch = {};
  for (const u of uids) { patch[`pstats/${pids[u]}/dp`] = dps[u]; patch[`pstats/${pids[u]}/cp`] = 12; patch[`profiles/${pids[u]}/m`] = 12; if (old[u]) { patch[`lb/daily-glow/all/${pids[u]}`] = old[u]; patch[`lb/daily/all/${pids[u]}`] = 4321; } }
  await ref('/').update(patch);
  forgetAllTime(); instance();
  const b = await boardQuery({ b: 'daily-glow', p: 'all' }, at(21));
  assert.deepEqual(b.rows.map(r => [r.n, r.v, r.rank]), [['BOB', Math.round(90 * 10 * 100 / 11), 1], ['ANN', 8000, 2]], 'the day BOB skipped counts 0; the other game\'s days don\'t');
  assert.equal(await val(`lb/daily-glow/all/${pids['al-cat']}`), null, 'a row that wasn\'t there stays away');
  assert.equal(await val(`lb/daily/all/${pids['al-ann']}`), 4321, 'DAILIES: untouched');
  for (const u of uids) assert.deepEqual((await val(`pstats/${pids[u]}/dp`)).a, dps[u].a, 'the points + the days: untouched');
  assert.equal((await val(MARK)).moved, 2);
  // a second reader (another function) changes nothing; the rank counts the corrected rows
  forgetAllTime(); instance();
  const me = await profileAction('al-ann', { action: 'ranks', boards: ['daily-glow'] }, '', at(21));
  assert.deepEqual([me.ranks['daily-glow'].all.v, me.ranks['daily-glow'].all.rank], [8000, 2]);
  assert.equal(await val(`lb/daily-glow/all/${pids['al-bob']}`), Math.round(90 * 10 * 100 / 11));
});

// BEN'S ANSWERS (Dec 21): a slow server START never costs clock time in COAST CLEAR + THE PASSWORD — the start is stamped by the SERVER when it is
// ANSWERED (the day's close, the picker, a cold board all run before it), never by the phone
const slow4 = () => { let n = 0; return { mark() {}, header: () => '', ms: () => (n++ ? 4000 : 0) }; };   // (a call that took 4 s)
test('A SLOW START: THE PASSWORD — the clock starts at the ANSWER; asked again it never moves; the run\'s time is the player\'s own', async () => {
  await ensure('st-ann', 'ANN'); const ann = await pidOf('st-ann');
  const t = at(0), r = await dailyAction('st-ann', { action: 'start', game: 'password' }, t, slow4());
  assert.equal(r.startedAt, t + 4000); assert.equal(r.now, t + 4000, 'the phone\'s clock is set by the same instant'); assert.equal(r.took, 4000, '… less the server\'s own work');
  assert.equal(await val(`dly/password/${dk(0)}/s/${ann}`), t + 4000);
  // the answer lost → asked again 20 s later (slow again): the SAME start — never a restart
  const r2 = await dailyAction('st-ann', { action: 'start', game: 'password' }, t + 20_000, slow4());
  assert.equal(r2.startedAt, t + 4000);
  const [W1, W2] = await wordsFor(r.day);
  await D('st-ann', { action: 'guess', game: 'password', word: W1 }, t + 34_000);
  const g = await D('st-ann', { action: 'guess', game: 'password', word: W2 }, t + 64_000);
  assert.equal(g.finishedAt - r2.startedAt, 60_000, 'one minute played = one minute on the clock');
});
test('A SLOW START: COAST CLEAR (Tuesday) — the clock starts at the ANSWER; asked again it never moves', async () => {
  await ensure('st-bob', 'BOB'); const bob = await pidOf('st-bob');
  const t = at(1), r = await dailyAction('st-bob', { action: 'start', game: 'coastclear' }, t, slow4());
  assert.equal(r.startedAt, t + 4000); assert.equal(r.run.startedAt, t + 4000); assert.equal(r.now, t + 4000);
  const r2 = await dailyAction('st-bob', { action: 'start', game: 'coastclear' }, t + 20_000, slow4());
  assert.equal(r2.startedAt, t + 4000); assert.equal(r2.run.startedAt, t + 4000);
  const board = await ccBoard(dk(1)), open = new Set(r.run.open.map(c => c[0]));
  await D('st-bob', { action: 'dig', game: 'coastclear', cell: [...Array(108).keys()].find(i => !open.has(i) && ![...board.lights || []].includes(i)) }, t + 25_000);
  assert.equal((await val(`dly/coastclear/${dk(1)}/p/${bob}`)).st, t + 4000, 'the record keeps the same start');
});
test('TWO STARTS AT ONCE (a slow one + its retry): ONE start, both answers name it', async () => {
  await ensure('st-cat', 'CAT'); const cat = await pidOf('st-cat');
  const [a, b] = await Promise.all([dailyAction('st-cat', { action: 'start', game: 'password' }, at(0), slow4()), dailyAction('st-cat', { action: 'start', game: 'password' }, at(0) + 1500, slow4())]);
  const s = await val(`dly/password/${dk(0)}/s/${cat}`);
  assert.equal(a.startedAt, s); assert.equal(b.startedAt, s);
});
