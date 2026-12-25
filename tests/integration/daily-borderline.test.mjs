// BORDERLINE DAILY A — THE DAILY on the emulators (/api, no browser; docs/borderline.md "THE DAILY"): a whole run, judged step by step · the same day for everyone, nothing of it in a reply too early
// or where a phone can read it · one try · the clock's edges · a double send · two devices at once · THE TIE · THE HOLD + its RELEASE · THE ROOM WINS · past 4 am · a run left alone · a finish that never came
//   cd tests/integration && node --test daily-borderline.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';
process.env.BOARD_MIN_MATCHES = '1';
process.env.DAILY_TEST = '1';
process.env.DAILY_TEST_OFF = 'borderline';             // (BORDERLINE ships OFF with no go-live: the emulators' own opener)
process.env.DAILY_TEST_PAIR = 'off';
process.env.DAILY_SECRET = 'borderline-daily-test';
import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { dailyAction, settleRun, releaseDay } from '../../api/daily.js';
import { clearSwitchCache, forgetPicks, loadDailies, openDailies } from '../../api/_lib/dailies.js';
import { BORDERLINE_DAILY, DECK_PATH, forgetBlDays } from '../../api/_lib/borderline-daily.js';
import { capitalOrder } from '../../api/_lib/borderline-deck.js';
import { showOf, FIND_AT, STEPS } from '../../api/_lib/borderline-run.js';
import { dailyPoints } from '../../js/core/daily-points.js';
import { streakDay, dayNum, dayOf, dayStartAt } from '../../js/core/streak.js';

const NOW = Date.UTC(2026, 11, 30, 18, 0, 0), DAY = 86_400_000, G = 'borderline', AGO = NOW - 30 * DAY;      // a fixed test clock
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'dly', 'dsched', 'pcount', 'streak', 'progress', 'pfr', 'seats', 'dsecret', 'week', 'ffheld'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); forgetPicks(); forgetBlDays(); clearSwitchCache(); loadDailies(); });
after(async () => { await deleteApp(fb().app); });

const D = (uid, body, at) => dailyAction(uid, { game: G, ...body }, at), make = async (uid, name) => { await profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', AGO); return val(`uids/${uid}`); };
const rejects = async (p, status, code) => { try { await p; } catch (e) { assert.equal(e.status, status, `${e.status} ${e.code} (${e.message})`); if (code) assert.equal(e.code, code); return e; } assert.fail(`expected ${status} ${code}`); };
const setOf = at => val(`dly/${G}/${streakDay(at)}/b`), rightOf = (set, k) => (k < FIND_AT ? set.w[k >> 1].asks[k & 1].right : set.s[capitalOrder(set.s)[k - FIND_AT - 1]].ask.right);
const body = (set, k, good) => (k === FIND_AT ? { put: set.s.map((s, i) => (good || i > 1 ? s.key : null)) } : { i: (rightOf(set, k) + (good ? 0 : 1)) % 4 });
/** a phone that plays: from step `from` to `to`, `ms` an answer → { now, last, replies } */
async function play(uid, { at = NOW, from = 0, to = STEPS, ms = 2000, wrong = () => false, day = null, extra = {}, replies = [] } = {}) {
  let now = at; const more = day ? { day } : {}; const s = await D(uid, { action: 'start', ...more }, now); replies.push([-1, s]); const set = await setOf(at), pid = await val(`uids/${uid}`), base = `dly/${G}/${streakDay(at)}/p/${pid}`; let last = s;
  for (let k = from; k < to; k++) { const rec = { a: [], ...((await val(base)) || {}) }; now += showOf(rec, set, k); replies.push([k, await D(uid, { action: 'open', k, ...more }, now)]); now += typeof ms === 'function' ? ms(k) : ms; last = await D(uid, { action: 'answer', k, ...body(set, k, !wrong(k)), ...extra, ...more }, now); replies.push([k + 1, last]); }
  return { now, last, set, pid, base, replies, start: s };
}

test('A WHOLE RUN: START hands out one country, every answer is told, FINISH = the server\'s own count, its points, one try', async () => {
  await make('bl-ann', 'ANN'); assert.ok((await openDailies(NOW)).some(d => (d.id || d) === G), 'open on the emulators the usual test way');
  const p = await play('bl-ann', { wrong: k => k === 1 || k === FIND_AT }); assert.equal(p.last.done, true); assert.equal(p.last.right, 17); assert.equal(p.last.next, null);
  const f = await D('bl-ann', { action: 'finish', result: { score: 20, right: 20 } }, p.now + 3000); assert.equal(f.score, 17, 'a score the phone sends is not read'); assert.equal(await val(`dly/${G}/${streakDay(NOW)}/r/${p.pid}`), 17); assert.equal(dailyPoints(G, 17, streakDay(NOW)), 88);
  const e = await D('bl-ann', { action: 'ended' }, p.now + 4000); assert.equal(e.run.right, 17); assert.equal(e.run.list.length, 5); assert.equal(e.run.states.length, 5); assert.equal(e.run.ms, p.last.ms);
  const s = await D('bl-ann', { action: 'start' }, p.now + 5000); assert.equal(s.done, 17); assert.equal(s.run.next, null, 'a second START hands nothing out'); const a = await D('bl-ann', { action: 'answer', k: 1, i: rightOf(p.set, 1) }, p.now + 6000).catch(x => x); assert.ok(a instanceof Error || a.right === 17, 'nothing changes after the end'); assert.equal((await val(p.base)).a.length, STEPS);
});

test('THE SAME DAY FOR EVERYONE; no reply holds a country, a capital or a state before its turn; nothing of it is where a phone may read', async () => {
  await make('bl-bob', 'BOB'); const p = await play('bl-bob', { at: NOW + 60_000 }), q = await setOf(NOW); assert.deepEqual(p.set, q);
  for (const [k, r] of p.replies) { const raw = JSON.stringify(r); p.set.w.forEach((s, i) => { if (i * 2 > Math.max(0, k)) assert.ok(!raw.includes(`"${s.key}"`), `${s.key} in a reply at step ${k}`); }); p.set.s.forEach(s => { if (k < FIND_AT) assert.ok(!raw.includes(`"${s.key}"`), `${s.key} in a reply at step ${k}`); }); if (r.next) assert.ok(!JSON.stringify(r.next).includes('"right"')); }
  const deck = await val(DECK_PATH); assert.equal(deck.day, streakDay(NOW)); const rules = JSON.parse(readFileSync(new URL('../../database.rules.json', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '')).rules; for (const n of ['dly', 'dsched']) assert.ok(!rules[n] || (rules[n]['.read'] !== true && !JSON.stringify(rules[n]).includes('"b"')), `${n} has no reader`); assert.notEqual(rules['.read'], true);
  const t = await dailyAction('bl-bob', { action: 'today' }, NOW + 200_000); assert.ok(!JSON.stringify(t).includes(p.set.w[4].name) && !JSON.stringify(t).includes(p.set.w[4].key), 'the ticket names no country');
  const tomorrow = dayOf(dayNum(streakDay(NOW)) + 1), f = await D('bl-bob', { action: 'start', day: tomorrow }, NOW + 200_000).catch(() => null); assert.ok(!f || f.day === streakDay(NOW), 'tomorrow cannot be started'); assert.equal(await val(`dly/${G}/${tomorrow}`), null);
});

test('THE CLOCK: a country at 9.9 s, a capital at 8.1 s and a country 9 s late count, a capital 11 s late is a miss; ten seconds for a country, eight for a capital; a double send counts once; a later step is refused; another profile is nobody', async () => {
  await make('bl-cat', 'CAT'); const at = NOW + 2 * DAY, s = await D('bl-cat', { action: 'start' }, at), set = await setOf(at); let now = at; void s;
  for (const [k, ms, good] of [[0, 9900, true], [1, 8100, true], [2, 19000, true], [3, 19000, false]]) { now += 7000; await D('bl-cat', { action: 'open', k }, now); now += ms; const r = await D('bl-cat', { action: 'answer', k, i: rightOf(set, k) }, now); assert.equal(r.told.ok, good, `${ms} ms`); assert.equal(r.told.ms, k ? (k & 1 ? 8000 : 10000) : 9900, `step ${k}`); }
  const a = await Promise.all([0, 1, 2].map(() => D('bl-cat', { action: 'answer', k: 4, i: rightOf(set, 4) }, now + 9000))); assert.equal(a.filter(r => !r.again).length, 1, 'three at once: one counts'); assert.ok(a.every(r => r.right === 4)); await rejects(D('bl-cat', { action: 'answer', k: 9, i: 0 }, now + 9100), 409, 'out_of_step'); await rejects(D('bl-cat', { action: 'answer', k: 5, i: 7 }, now + 9200), 400, 'bad_answer');
  await rejects(D('bl-nobody', { action: 'answer', k: 0, i: 0 }, now), 404); });

test('THE TIE: equal scores, the shorter answering time first; a phone that says 0 gains nothing, a late "it is on the screen" gains nothing', async () => {
  const at = NOW + 4 * DAY; for (const [u, n] of [['bl-dan', 'DAN'], ['bl-eve', 'EVE'], ['bl-fay', 'FAY']]) await make(u, n);
  const a = await play('bl-dan', { at, ms: k => (k === FIND_AT ? 4000 : 2500) }), b = await play('bl-eve', { at: at + 1000, ms: 3500, extra: { ms: 0, t: 0, used: 0, time: 0 } }); assert.ok(a.last.ms < b.last.ms); assert.equal(b.last.ms, 3500 * 16, 'the server\'s own measure');
  let now = at + 2000; await D('bl-fay', { action: 'start' }, now); const base = `dly/${G}/${streakDay(at)}/p/${await val('uids/bl-fay')}`; let last; for (let k = 0; k < STEPS; k++) { now += showOf({ a: [], ...((await val(base)) || {}) }, a.set, k) + 9000; await D('bl-fay', { action: 'open', k }, now); now += 300; last = await D('bl-fay', { action: 'answer', k, ...body(a.set, k, true) }, now); } assert.ok(last.ms > 16 * 6500, `nine secret seconds a question are on the clock (${last.ms})`);
  for (const [u, p] of [['bl-dan', a.now], ['bl-eve', b.now], ['bl-fay', now]]) await D(u, { action: 'finish' }, p + 500); const top = await dailyAction('bl-dan', { action: 'every', game: G }, now + 5000), rows = top.every[G].rows.map(r => r.n || 'DAN'); assert.deepEqual(rows, ['DAN', 'EVE', 'FAY'], JSON.stringify(top).slice(0, 3000));
});

test('THE HOLD: a machine\'s pace is scored but waits; the RELEASE puts the day back', async () => {
  const at = NOW + 6 * DAY; await make('bl-bot', 'BOT'); const p = await play('bl-bot', { at, ms: k => (k === FIND_AT ? 2000 : 150) }), f = await D('bl-bot', { action: 'finish' }, p.now + 400); assert.equal(f.score, 20); assert.equal(f.held, true); const day = streakDay(at); assert.ok(await val(`dly/${G}/${day}/x/${p.pid}`)); const held = Object.values((await val('ffheld')) || {}).find(h => h.pid === p.pid); assert.ok(held && held.g === G, 'on the owner\'s list');
  await releaseDay({ pid: p.pid, game: G, day, now: p.now + 60_000 }); assert.equal(await val(`dly/${G}/${day}/x/${p.pid}`), null); assert.equal(await val(`dly/${G}/${day}/r/${p.pid}`), 20);
});

test('PAST 4 AM: a run begun before the day turned goes on and counts for its own day; the next day has its own', async () => {
  const d = streakDay(NOW + 8 * DAY), turn = dayStartAt(dayOf(dayNum(d) + 1)); await make('bl-gil', 'GIL'); const p = await play('bl-gil', { at: turn - 60_000, day: null, to: 3 }); assert.equal(p.start.day, d); const q = await play('bl-gil', { at: p.now + 0, from: 3, to: 3, day: d }).catch(e => e); void q;
  let now = Math.max(p.now, turn + 5000), last; for (let k = 3; k < STEPS; k++) { const set = await val(`dly/${G}/${d}/b`), rec = await val(p.base); now += showOf(rec, set, k); await D('bl-gil', { action: 'open', k, day: d }, now); now += 2000; last = await D('bl-gil', { action: 'answer', k, ...body(set, k, true), day: d }, now); }
  assert.equal(last.done, true); const f = await D('bl-gil', { action: 'finish', day: d }, now + 500); assert.ok(f.score >= 19, `${f.score}`); assert.equal(await val(`dly/${G}/${d}/r/${p.pid}`), f.score);
});

test('A RUN LEFT ALONE has no score, as in THE PASSWORD; one that ended without its FINISH is scored by the server', async () => {
  const at = NOW + 10 * DAY, day = streakDay(at), next = dayStartAt(dayOf(dayNum(day) + 2)) + 60_000; await make('bl-hal', 'HAL'); await make('bl-ida', 'IDA'); const a = await play('bl-hal', { at, to: 6 }), b = await play('bl-ida', { at: at + 500 });
  assert.equal(await settleRun({ pid: a.pid, cart: BORDERLINE_DAILY, day, now: next, force: true }), null); assert.equal(await val(`dly/${G}/${day}/r/${a.pid}`), null); const f = await settleRun({ pid: b.pid, cart: BORDERLINE_DAILY, day, now: b.now + 60_000 }); assert.equal(f.score, 20); assert.equal(await val(`dly/${G}/${day}/r/${b.pid}`), 20);
});

test('THE DAY STANDS: a server that forgot everything reads the same day again; the pause needs a room that plays', async () => {
  const set = await setOf(NOW); forgetBlDays(); const again = await BORDERLINE_DAILY.load(streakDay(NOW), NOW + 5 * DAY); assert.deepEqual(again, set); await assert.rejects(BORDERLINE_DAILY.load(streakDay(NOW + 90 * DAY), NOW), /has not come/);
  const at = NOW + 12 * DAY; await make('bl-jon', 'JON'); await D('bl-jon', { action: 'start' }, at); await rejects(D('bl-jon', { action: 'open', k: 99 }, at + 500), 400); assert.equal((await D('bl-jon', { action: 'start' }, at + 900)).run.next.k, 0, 'a broken first call spoils nothing'); await rejects(D('bl-jon', { action: 'pause', room: 'WAVE' }, at + 3000), 409);
});
