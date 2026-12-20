// GLOW WORDS DAILY A — THE RUN PATH on the emulators (/api, no browser; docs/glow.md "THE RUN PATH"): a full run (the grid + the fingerprints at
// START, the words on the proof node, FINISH → THE JUDGE, finishRun's numbers, DAILY BEST, the cards) · a 2nd run refused · a refresh RESUMES ·
// a forged word / an illegal path / a repeat / a late or early chunk / a blocklisted word never score · THE DROPPED SIGNAL · THE HOLD + RELEASE ·
// THE ROOM WINS · an abandoned run at `today` + at THE DAY'S CLOSE · THE PRUNE · THE PAIR SCHEDULE (DAILY B — the live truth: GLOW WORDS live by its
// own go-live in code, Thu Dec 10 → one of the pair a day; the 4 am edge; a deploy after 4 am on the day).
//   cd tests/integration && node --test daily-glow.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '20000';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_SECRET = 'glow-daily-test-grid-21';   // (the day's grid pinned: Dec 15's holds 123 words + four 8+ letter ones — THE LONG WORD, THE HOLD; DAILY B re-pinned it: the two-tier blocklist re-rolls less)
delete process.env.DAILY_TEST_OFF;                    // (DAILY B: GLOW WORDS is live by its own liveFrom — config.js — never an emulator opener)

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, settleRun } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies, openDailies, liveFor, pairLiveOn } from '../../api/_lib/dailies.js';
import { forgetGlowDays, glowDay, GLOW_DAILY } from '../../api/_lib/glow-daily.js';
import { sweepRuns, forgetSwept, forgetClosed } from '../../api/_lib/daily-close.js';
import { solve } from '../../api/_lib/glow.js';
import { HOLD, LEAD_MS, GRACE_MS, verdictsOf } from '../../api/_lib/glow-run.js';
import { packWord, fingerprint, glowParts, ptsFor, RUN_MS, capOf } from '../../js/games/glow/rules.js';
import { dailyPoints } from '../../js/core/daily-points.js';
import { streakDay, dayNum, dayOf } from '../../js/core/streak.js';
import { dailyRow } from '../../js/core/daily.js';

const NOW = Date.UTC(2026, 11, 15, 18, 0, 0);   // Tue Dec 15 2026, 1 pm Eastern — a fixed test clock
const DAY = 86_400_000, WEEK_AGO = NOW - 30 * DAY;
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'ffheld', 'week'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetGlowDays(); clearSwitchCache(); loadDailies(); forgetClosed(); forgetSwept(); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, at = WEEK_AGO) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', at);
const D = (uid, body, at) => dailyAction(uid, body, at);
const rejects = async (p, status, code) => {
  try { await p; } catch (e) { assert.equal(e.status, status, `${code}: status ${e.status} ${e.code} (${e.message})`); if (code) assert.equal(e.code, code); return e; }
  assert.fail(`expected ${status} ${code}`);
};
const pidOf = uid => val(`uids/${uid}`);
/** the phone's uploads: each word its own chunk (or `group` words a chunk), stamped as the database would — found + `lag` */
async function upload(run, words, { lag = 400, group = 1, at = null, from = 0 } = {}) {
  let k = from;
  for (let i = 0; i < words.length; i += group) {
    const part = words.slice(i, i + group), last = part[part.length - 1];
    await ref(`${run.path}/c/${k++}`).set({ s: part.map(x => packWord(x.w, x.path, x.t)).join(','), at: at != null ? at : run.go + last.t + lag });
  }
  return k;
}
const pick = (grid, n, { gap = 2500, t0 = 1500, minLen = 0 } = {}) => [...solve(grid).entries()].filter(([w]) => w.length >= minLen).slice(0, n).map(([w, path], i) => ({ w, path, t: t0 + i * gap }));

test('A FULL RUN: START = the grid + the fingerprints + the clock; the words up; FINISH = THE JUDGE → the score, the points, DAILY BEST; a 2nd run refused', async () => {
  await ensure('gl-ann', 'ANN'); const pid = await pidOf('gl-ann');
  const t0 = NOW;
  const s = await D('gl-ann', { action: 'start', game: 'glow' }, t0);
  const day = streakDay(t0), Dd = await glowDay(day);
  assert.equal(s.run.grid, Dd.g); assert.equal(s.run.go, t0 + LEAD_MS); assert.equal(s.run.z, s.run.go + RUN_MS + GRACE_MS); assert.equal(s.run.dur, RUN_MS);
  assert.equal(s.run.path, `dly/glow/${day}/w/gl-ann`); assert.deepEqual(s.run.words, []); assert.equal(s.run.k, 0);
  const words = solve(Dd.g);
  assert.equal(s.run.fp.length, words.size);
  for (const w of words.keys()) assert.ok(s.run.fp.includes(fingerprint(s.run.salt, w)), `${w}'s fingerprint`);
  assert.ok(!JSON.stringify(s.run.fp).includes([...words.keys()][0]), 'never a word');
  assert.deepEqual(await val(s.run.path), { go: s.run.go, z: s.run.z, p: pid }, 'the proof node opened by the SERVER');
  const run = pick(Dd.g, 15);
  await upload(s.run, run);
  const f = await D('gl-ann', { action: 'finish', game: 'glow' }, s.run.go + 81_000);
  const pts = run.reduce((a, x) => a + ptsFor(x.w.length), 0);
  assert.deepEqual(glowParts(f.score), { p: pts, n: 15, cap: capOf(Dd.pp) });
  assert.equal(f.counted, true); assert.ok(f.outcome && f.outcome.xp.total > 0); assert.equal(f.outcome.points, dailyPoints('glow', f.score, day));
  assert.equal(f.try.p, pts); assert.equal(verdictsOf(f.try).filter(x => x.why === 'ok').length, 15, 'the verdict per word, the run\'s own');
  assert.equal(f.best.s, f.score); assert.equal(f.first, true);
  assert.equal(await val(`dly/glow/${day}/r/${pid}`), f.score); assert.equal(await val(`dly/glow/${day}/n`), 1);
  assert.equal(typeof (await val(`${s.run.path}/e`)), 'number', 'the node closed: no chunk lands after FINISH');
  await rejects(D('gl-ann', { action: 'start', game: 'glow' }, s.run.go + 90_000), 409, 'no_tries');
  const again = await D('gl-ann', { action: 'finish', game: 'glow' }, s.run.go + 95_000);
  assert.equal(again.score, f.score, 'a finish sent again: the same answer');
  const td = await D('gl-ann', { action: 'today' }, s.run.go + 96_000);
  assert.equal(td.mine.glow, f.score); assert.ok(td.dailies.some(d => d.id === 'glow' && d.tries === 1)); assert.equal(td.pair, 1, 'THE PAIR live (GLOW WORDS live from Thu Dec 10 — its liveFrom)');
  const en = await D('gl-ann', { action: 'ended', game: 'glow' }, s.run.go + 97_000);
  assert.equal(en.run.best.p, pts); assert.equal(en.run.words.length, 15); assert.ok(!JSON.stringify(en.run.s).includes(run[0].w), 'the share inputs: no word');
});

test('A REFRESH RESUMES: START inside the window = the same run, its clock running, the words already up read back', async () => {
  await ensure('gl-bob', 'BOB');
  const t0 = NOW + 3600e3, s = await D('gl-bob', { action: 'start', game: 'glow' }, t0), Dd = await glowDay(s.day);
  const run = pick(Dd.g, 3);
  const k = await upload(s.run, run);
  const r = await D('gl-bob', { action: 'start', game: 'glow' }, s.run.go + 20_000);
  assert.equal(r.run.go, s.run.go); assert.equal(r.run.k, k); assert.deepEqual(r.run.words.map(x => x.w), run.map(x => x.w));
  await upload(s.run, pick(Dd.g, 5).slice(3), { from: k });
  const f = await D('gl-bob', { action: 'finish', game: 'glow' }, s.run.go + 82_000);
  assert.equal(glowParts(f.score).n, 5);
});

test('THE JUDGE on the server: a forged word, an illegal path, a repeat, a late word, an early chunk, a chunk past z, a blocklisted word — none scores', async () => {
  await ensure('gl-cat', 'CAT'); const pid = await pidOf('gl-cat');
  const s = await D('gl-cat', { action: 'start', game: 'glow' }, NOW + 2 * 3600e3), Dd = await glowDay(s.day), [[w1, p1], [w2, p2], [w3, p3]] = solve(Dd.g);
  const c = (k, sv, at) => ref(`${s.run.path}/c/${k}`).set({ s: sv, at });
  const go = s.run.go;
  await c(0, packWord(w1, p1, 2000), go + 2400);                                     // ok
  await c(1, packWord(w1, p1, 4000), go + 4400);                                     // again
  await c(2, packWord('ZZZZ', [0, 1, 2, 3], 5000), go + 5400);                       // spell / word
  const far = Array.from({ length: 16 }, (_, i) => i).find(t => !p2.includes(t) && Math.max(Math.abs((t >> 2) - (p2[0] >> 2)), Math.abs((t & 3) - (p2[0] & 3))) > 1);
  await c(3, packWord(w2, [p2[0], far, ...p2.slice(2)], 6000), go + 6400);                // an illegal path (tiles that don't touch)
  await c(4, packWord(w2, p2, RUN_MS + 900), go + RUN_MS + 1300);                    // late
  await c(5, packWord(w3, p3, 60_000), go + 10_000);                                 // early (up 50 s before it was found)
  await c(6, packWord(w3, p3, 7000), s.run.z + 5);                                   // past z (the rules refuse it; the server never reads it)
  const f = await D('gl-cat', { action: 'finish', game: 'glow' }, go + 100_000);
  const v = verdictsOf((await val(`dly/glow/${s.day}/p/${pid}`)).t[0]);
  assert.deepEqual(v.map(x => x.why).slice(0, 2), ['ok', 'again']);
  assert.ok(['spell', 'word'].includes(v[2].why)); assert.equal(v[3].why, 'path');
  assert.deepEqual(v.slice(4).map(x => x.why), ['late', 'early']);
  assert.equal(v.length, 6, 'the chunk past z is never read');
  assert.deepEqual(glowParts(f.score).n, 1);
  // a blocklisted word, traced on a grid that could hold it — never in the list, never scores (THE JUDGE reads the list, whatever the grid)
  const { judgeWords } = await import('../../api/_lib/glow-run.js');
  assert.equal(judgeWords({ grid: 'SEXXXXXXXXXXXXXX', go, node: { c: { 0: { s: packWord('SEX', [0, 1, 2], 1000), at: go + 1500 } } } }).verdicts[0].why, 'word');
});

test('THE DROPPED SIGNAL: the words found offline go up together, late — every one scores on its own time', async () => {
  await ensure('gl-dan', 'DAN');
  const s = await D('gl-dan', { action: 'start', game: 'glow' }, NOW + 3 * 3600e3), Dd = await glowDay(s.day);
  const run = pick(Dd.g, 12, { gap: 5000 });
  await upload(s.run, run.slice(0, 4));
  await upload(s.run, run.slice(4), { group: 8, at: s.run.go + RUN_MS + 20_000, from: 4 });   // (8 words in one chunk, 20 s after the end)
  const f = await D('gl-dan', { action: 'finish', game: 'glow' }, s.run.go + RUN_MS + 25_000);
  assert.equal(glowParts(f.score).n, 12);
});

test('THE HOLD: too many words too fast → HELD (the XP paid, out of the histogram + DAILY BEST, on /admin\'s HELD LIST) → RELEASE counts it', async () => {
  await ensure('gl-eve', 'EVE'); const pid = await pidOf('gl-eve');
  const s = await D('gl-eve', { action: 'start', game: 'glow' }, NOW + 4 * 3600e3), Dd = await glowDay(s.day);
  const all = [...solve(Dd.g).entries()];
  assert.ok(all.length > HOLD.TOTAL_N, `this grid holds ${all.length} words`);
  const run = all.slice(0, HOLD.TOTAL_N + 1).map(([w, path], i) => ({ w, path, t: 400 + i * 1000 }));
  await upload(s.run, run);
  const n0 = (await val(`dly/glow/${s.day}/n`)) || 0;
  const f = await D('gl-eve', { action: 'finish', game: 'glow' }, s.run.go + 85_000);
  assert.equal(f.counted, false); assert.equal(f.held, true); assert.ok(f.outcome.xp.total > 0, 'the XP paid');
  assert.equal(await val(`dly/glow/${s.day}/x/${pid}`), 2); assert.equal((await val(`dly/glow/${s.day}/n`)) || 0, n0, 'out of the histogram');
  assert.equal(f.try.hy, 'total');
  const id = `dly_glow_${s.day}_0_${pid}`, row = await val(`ffheld/${id}`);
  assert.ok(row && row.g === 'glow' && row.bd === 'glow-daily' && /WORDS IN 80 S/.test(row.why), `the HELD LIST row (${row && row.why})`);
  const td = await D('gl-eve', { action: 'today' }, s.run.go + 86_000);
  assert.equal(td.gated.glow, 'held');
  const { heldRelease } = await import('../../api/_lib/held.js');
  const r = await heldRelease(id, s.run.go + 90_000);
  assert.equal(r.day.first, true);
  assert.equal(await val(`dly/glow/${s.day}/x/${pid}`), null); assert.equal(await val(`dly/glow/${s.day}/n`), n0 + 1, 'counted now');
  const td2 = await D('gl-eve', { action: 'today' }, s.run.go + 91_000);
  assert.equal(td2.gated.glow, undefined); assert.equal(td2.best.glow.best.s, f.score);
});

test('THE CARDS: THE LONG WORD (an 8+ letter word) + FORTY (40 words) — flags from the judged run, the achievements paid', async () => {
  await ensure('gl-fay', 'FAY'); const pid = await pidOf('gl-fay');
  const s = await D('gl-fay', { action: 'start', game: 'glow' }, NOW + 5 * 3600e3), Dd = await glowDay(s.day);
  const all = [...solve(Dd.g).entries()], long = all.find(([w]) => w.length >= 8);
  assert.ok(long, 'the pinned grid holds an 8+ letter word');
  const run = [...(long ? [long] : []), ...all.filter(x => x !== long)].slice(0, 40).map(([w, path], i) => ({ w, path, t: 600 + i * 1900 }));
  await upload(s.run, run);
  const f = await D('gl-fay', { action: 'finish', game: 'glow' }, s.run.go + 85_000);
  assert.equal(f.counted, true); assert.ok(!f.held, 'forty at a human pace is never held');
  const gf = ((await val(`pstats/${pid}/pa/gf`)) || {});
  assert.equal(gf['glow-forty'], 1);
  if (long) assert.equal(gf['glow-long'], 1, `THE LONG WORD (${long[0]})`);
  const ach = Object.keys((await val(`pstats/${pid}/ac`)) || {}), it = (await val(`pstats/${pid}/it`)) || {};
  assert.ok(ach.includes('forty') && (!long || ach.includes('the-long-word')), `the achievements: ${ach.join(' ')}`); assert.ok(it['card-forty'] && (!long || it['card-longword']), 'the cards owned');
});

test('THE ROOM WINS: joining a room (2+ players) ends the run with what\'s up — scored as it stands', async () => {
  await ensure('gl-gus', 'GUS'); const pid = await pidOf('gl-gus');
  const s = await D('gl-gus', { action: 'start', game: 'glow' }, NOW + 6 * 3600e3), Dd = await glowDay(s.day);
  await upload(s.run, pick(Dd.g, 4));
  await ref('rooms/GLOW').set({ meta: { hostId: 'host', status: 'lobby' }, players: { 'gl-gus': { name: 'GUS', pid } } });
  await rejects(D('gl-gus', { action: 'roomWins', game: 'glow', room: 'GLOW' }, s.run.go + 20_000), 403, 'not_in_room');
  await ref('rooms/GLOW/players/host').set({ name: 'HOST' });
  const f = await D('gl-gus', { action: 'roomWins', game: 'glow', room: 'GLOW' }, s.run.go + 21_000);
  assert.equal(glowParts(f.score).n, 4); assert.equal(f.counted, true);
  assert.equal((await val(`dly/glow/${s.day}/p/${pid}`)).t[0].why, 'room');
});

test('AN ABANDONED RUN: `today` closes it once its window is over (never while it can be played) · THE DAY\'S CLOSE closes one left open', async () => {
  await ensure('gl-hal', 'HAL'); const pid = await pidOf('gl-hal');
  const s = await D('gl-hal', { action: 'start', game: 'glow' }, NOW + 7 * 3600e3), Dd = await glowDay(s.day);
  await upload(s.run, pick(Dd.g, 6));
  let td = await D('gl-hal', { action: 'today' }, s.run.go + 40_000);
  assert.equal(td.mine.glow, undefined, 'still in play: left alone'); assert.ok(td.started.glow);
  td = await D('gl-hal', { action: 'today' }, s.run.z + 1000);
  assert.equal(glowParts(td.mine.glow).n, 6, 'over: closed + scored at `today`');
  // THE DAY'S CLOSE: a run left open over 4 am (no `today` since) — scored by the sweep
  await ensure('gl-ivy', 'IVY'); const pid2 = await pidOf('gl-ivy');
  const s2 = await D('gl-ivy', { action: 'start', game: 'glow' }, NOW + 8 * 3600e3);
  await upload(s2.run, pick((await glowDay(s2.day)).g, 2));
  await sweepRuns({ games: ['glow'], now: s2.run.z + DAY, settle: settleRun });
  assert.equal(glowParts(await val(`dly/glow/${s2.day}/r/${pid2}`)).n, 2);
  void pid;
});

test('THE PRUNE: the proof nodes past 7 days go (the run + the day stay), once', async () => {
  const day = streakDay(NOW);
  assert.equal(await GLOW_DAILY.prune({ day, back: 3 }), 0);
  assert.ok(await val(`dly/glow/${day}/w`));
  assert.equal(await GLOW_DAILY.prune({ day, back: 8 }), 1);
  assert.equal(await val(`dly/glow/${day}/w`), null); assert.ok(await val(`dly/glow/${day}/b`)); assert.ok(await val(`dly/glow/${day}/p`));
  assert.equal(await GLOW_DAILY.prune({ day, back: 9 }), 0, 'once');
});

test('THE PAIR SCHEDULE (DAILY B — LIVE): GLOW WORDS from Thu Dec 10 by its own liveFrom → Tue · Thu · Sat GLOW WORDS, the others COAST CLEAR, the same count; the 4 am edge; a deploy after 4 am', async () => {
  const at = (d, hm) => Date.parse(`2026-12-${d}T${hm}:00-05:00`);   // (Eastern, December)
  const set = t => liveFor(streakDay(t));
  clearSwitchCache(); await openDailies(at('09', '12:00'));
  // BEFORE the go-live (Wed Dec 9): COAST CLEAR every day, GLOW WORDS not in the set, THE PAIR off
  assert.equal(pairLiveOn('d20261209'), false, 'Wed Dec 9: before the go-live');
  assert.ok(set(at('09', '12:00')).includes('coastclear') && !set(at('09', '12:00')).includes('glow'), `Dec 9: ${set(at('09', '12:00'))}`);
  // THE 4 AM EDGE on the go-live day: 3:59 am Thursday is still Wednesday's day (COAST CLEAR), 4:00 is Thursday's — GLOW WORDS
  clearSwitchCache(); await openDailies(at('10', '03:59'));
  assert.ok(set(at('10', '03:59')).includes('coastclear') && !set(at('10', '03:59')).includes('glow'), `3:59 am Thu: ${set(at('10', '03:59'))}`);
  clearSwitchCache(); await openDailies(at('10', '04:00'));
  assert.equal(pairLiveOn('d20261210'), true);
  assert.ok(set(at('10', '04:00')).includes('glow') && !set(at('10', '04:00')).includes('coastclear'), `4:00 am Thu: ${set(at('10', '04:00'))}`);
  // A DEPLOY AFTER 4 AM THURSDAY (the server first asked at noon): still a GLOW WORDS day — liveFrom is the day's line, never the next 4 am
  clearSwitchCache(); await openDailies(at('10', '12:00'));
  assert.ok(set(at('10', '12:00')).includes('glow') && !set(at('10', '12:00')).includes('coastclear'), `noon Thu: ${set(at('10', '12:00'))}`);
  // Friday = COAST CLEAR · the next 7 days: exactly one of the pair, the day's count never changes
  assert.ok(set(at('11', '12:00')).includes('coastclear') && !set(at('11', '12:00')).includes('glow'), 'Fri Dec 11 = COAST CLEAR');
  // THE SLOT ORDER (Dec 10 — tests/glow-slot-order.test.mjs): the slot's game ALWAYS 2nd, right under THE PASSWORD; the rest in their places
  const ORDER = { glow: ['password', 'glow', 'drop', 'sideways', 'jaywalk', 'highrise', 'freefall'], coastclear: ['password', 'coastclear', 'drop', 'sideways', 'jaywalk', 'highrise', 'freefall'] };   // (SIDEWAYS DAILY B: SIDEWAYS live from Dec 14 in THE DROP's slot — order 3, under THE DROP's row)
  const real = s => s.filter(id => dailyRow(id) && !dailyRow(id).test);
  const inOrder = (s, half) => { const r = real(s); return r[0] === 'password' && r[1] === half && r.join() === ORDER[half].filter(id => r.includes(id)).join(); };
  assert.ok(inOrder(set(at('10', '12:00')), 'glow'), `Thu Dec 10 (GLOW WORDS) in order: ${real(set(at('10', '12:00')))}`);
  assert.ok(inOrder(set(at('11', '12:00')), 'coastclear'), `Fri Dec 11 (COAST CLEAR) in order: ${real(set(at('11', '12:00')))}`);
  const n0 = set(at('10', '12:00')).length;
  for (let i = 0; i < 7; i++) { const s7 = set(at('10', '12:00') + i * DAY); assert.equal(s7.length, n0, 'the day\'s count never changes'); assert.equal(s7.includes('glow') + s7.includes('coastclear'), 1); }
  // the 4 am edge a week on: 3:59 am Wednesday Dec 16 is still Tuesday's (GLOW WORDS), 4:00 is Wednesday's (COAST CLEAR)
  const edge = Date.UTC(2026, 11, 16, 9, 0, 0), tue = NOW, wed = NOW + DAY;
  assert.ok(set(edge - 60e3).includes('glow') && set(edge).includes('coastclear'));
  clearSwitchCache(); await openDailies(tue);
  await ensure('gl-jo', 'JO');
  const td = await D('gl-jo', { action: 'today' }, wed);
  assert.deepEqual(td.dailies.map(d => d.id).filter(id => id === 'glow' || id === 'coastclear'), ['coastclear']); assert.equal(td.pair, 1);
  await rejects(D('gl-jo', { action: 'start', game: 'glow' }, wed), 404, 'no_daily');
  // (Thu Dec 17 — a GLOW WORDS weekday. It was "a week on", Tue Dec 22: since ONE RULE FOR EVERY PAIR (CITY PASS 2) the pairs take turns from Mon
  //  Dec 21, and Dec 22 is COAST CLEAR's day — the weekday schedule tested here ends on Sun Dec 20; tests/alt-pairs.test.mjs owns the days after)
  const tdT = await D('gl-jo', { action: 'today' }, tue + 2 * DAY);
  assert.deepEqual(tdT.dailies.map(d => d.id).filter(id => id === 'glow' || id === 'coastclear'), ['glow']);
  assert.ok(inOrder(td.dailies.map(d => d.id), 'coastclear') && inOrder(tdT.dailies.map(d => d.id), 'glow'), `the \`today\` answer in the slot order: ${real(td.dailies.map(d => d.id))} / ${real(tdT.dailies.map(d => d.id))}`);
  assert.equal(td.dailies.find(d => d.id === 'coastclear').order, tdT.dailies.find(d => d.id === 'glow').order, 'the pair: one order');
});
