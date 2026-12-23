// XP, LEVELS + ACCOUNTS — BUG HUNT (Dec 22 2026 — docs/games/passes/accounts-bug-hunt.md): YEARS OF RANDOM PLAY through the PURE steps the server runs
// (core/progress.js), checked against a second, much simpler book-keeping: XP = the sum of what was paid · the level = its XP · the items = what the level,
// the streak and the achievements say, each once · the streak = the nights played · the week's XP = that week's payments · nothing paid twice, whatever is sent
// again, late, or out of order. FIXED start days + seeds. (tests/streak-late.test.mjs, one-day-line.test.mjs = the single cases.)
import test from 'node:test';
import assert from 'node:assert/strict';
import '../api/_lib/catalog.js';
import { matchStep, dailyStep, penthouseStep, pruneKeys, KEEP_KEYS, DAY_KEYS_KEEP, MATCH_KEYS_MAX, DAILY_CEILING, lastOf, LAST_KEEP } from '../js/core/progress.js';
import { levelOf, rewardsUpTo } from '../js/core/levels.js';
import { ACH } from '../js/core/achievements.js';
import { dayStartAt, dayOf, dayNum, streakDay, matchDays, MILESTONES } from '../js/core/streak.js';
import { weekKey } from '../js/core/week.js';
import { SOLO_DAY_XP } from '../js/core/ranks.js';

const H = 3600e3, MIN = 60e3;
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** the database keeps no `undefined` and no empty object */
const stored = o => (o == null ? null : JSON.parse(JSON.stringify(o)));

/** the streak, said the plain way: the nights in order, freezes (3, 10, 17 … — hold 2) over the gaps; a break starts at 1 → { n, broke } */
function plainStreak(days) {
  let n = 0, f = 0, next = 3, last = null, best = 0, broke = false;
  for (const d of [...days].sort((a, b) => a - b)) {
    if (last != null && d - last - 1 > f) { n = 0; f = 0; next = 3; broke = true; } else if (last != null) f -= d - last - 1;
    n++; last = d; best = Math.max(best, n);
    while (n >= next) { f = Math.min(2, f + 1); next += 7; }
  }
  return { n, f, best, broke };
}

const GAMES = ['prism', 'overclock', 'holdem', 'jaywalk', 'highrise', 'freefall', 'sideways'], QUICK = new Set(['jaywalk', 'highrise', 'freefall', 'sideways']);
function years(seed, startDay, nights) {
  const R = rng(seed), pick = a => a[Math.floor(R() * a.length)], D0 = dayNum(startDay);
  let s = null, paid = 0, id = 0;
  const played = new Set(), weekly = {}, sent = [], granted = new Map(), again = [];
  const take = (r, at, what) => {
    assert.ok(!r.skip, `${what}: ${r.skip}`);
    const gain = r.xp.total;
    assert.equal(gain, r.xp.parts.reduce((a, p) => a + p.v, 0), `${what}: the parts add up`);
    paid += gain; const wk = weekKey(at); weekly[wk] = (weekly[wk] || 0) + gain;
    for (const it of r.items) { assert.ok(!granted.has(it), `${what}: ${it} given twice`); granted.set(it, what); }
    s = stored(r.next);
    assert.equal(s.xp, paid, `${what}: XP = the sum of what was paid`);
    return r;
  };
  for (let i = 0; i < nights; i++) {
    const day = dayOf(D0 + i), t0 = dayStartAt(day), next = dayStartAt(dayOf(D0 + i + 1));
    if (R() < 0.12) continue;                                        // (a night off)
    let t = t0 + Math.floor(R() * 6 * H);
    const n = R() < 0.05 ? 26 : Math.floor(R() * 7);
    let rooms = 0, solos = 0;
    for (let k = 0; k < n; k++) {
      t += 4 * MIN + Math.floor(R() * 40 * MIN); if (t >= next - 1000) break;
      const gid = pick(GAMES), solo = QUICK.has(gid) && R() < 0.4, N = solo ? 1 : 2 + Math.floor(R() * 7), rank = solo ? 1 : 1 + Math.floor(R() * N), win = !solo && rank === 1;
      const o = { key: `ROOM_m${++id}`, gid, row: { rank, win, solo, c: { p: 1, ...(win ? { w: 1 } : {}) }, rec: {}, ...(solo ? { sv: 1 } : {}) }, n: N, at: t, now: t + (R() < 0.15 ? Math.floor(R() * 5.5 * H) : 2000), gap: 0, ctx: { win: { c: 'ROOM', s: t - 3 * MIN, e: t } } };
      const r = take(matchStep(s, o), t, `${day} match ${id}`);
      played.add(D0 + i);
      if (solo) { solos++; assert.equal(r.xp.total > 0, solos <= SOLO_DAY_XP, `${day}: solo run ${solos}`); }
      else { rooms++; if (rooms > DAILY_CEILING) assert.equal(r.xp.total, 0, `${day}: past the ceiling`); else assert.ok(r.xp.total >= 30); }
      sent.push(o); if (sent.length > 40) sent.shift();
      if (R() < 0.3) again.push(pick(sent));
    }
    for (const game of ['password', 'glow', 'drop']) if (R() < 0.5) {
      const at = t0 + Math.floor(R() * 20 * H), late = R() < 0.1 ? next + Math.floor(R() * 3 * H) : at;
      const o = { game, day, now: late, today: ['password', 'glow', 'drop'], counts: true, points: Math.floor(R() * 100) };
      take(dailyStep(s, o), Math.min(late, t0), `${day} ${game}`); played.add(D0 + i);
      sent.push({ daily: o }); again.push(sent[sent.length - 1]);
      if (R() < 0.1) { const p = penthouseStep(s, { game, day, now: next + H }); assert.ok(!p.skip); for (const it of p.items) { assert.ok(!granted.has(it)); granted.set(it, 'ph'); } s = stored(p.next); again.push({ ph: { game, day, now: next + 2 * H } }); }
    }
    // sent again — a match within the day (the server takes none older than 6 h; results/ seals the rest), a daily or a day's close up to three weeks later
    const old = o => (o.daily ? dayNum(day) - dayNum(o.daily.day) > 20 : o.ph ? dayNum(day) - dayNum(o.ph.day) > 20 : next - o.now > 24 * H);
    for (const o of again.splice(0).filter(o => !old(o))) { const r = o.daily ? dailyStep(s, { ...o.daily, now: next }) : o.ph ? penthouseStep(s, o.ph) : matchStep(s, { ...o, now: next }); assert.ok(r.skip, `${day}: sent again and not skipped`); if (R() < 0.3) again.push(o); }
    if (again.length > 30) again.splice(0, again.length - 30);
    if (!s) continue;
    // what the stats say of themselves
    assert.equal(levelOf(s.xp), levelOf(paid));
    for (const it of rewardsUpTo(levelOf(s.xp))) assert.ok(s.it[it], `${day}: the level's ${it}`);
    for (const a of Object.keys(s.ac || {})) if (ACH[a] && ACH[a].item) assert.ok(s.it[ACH[a].item], `${day}: ${a}'s item`);
    for (const m of MILESTONES) if (m.n <= s.st.n) for (const it of m.items) assert.ok(s.it[it], `${day}: the ${m.n}-night ${it}`);
    assert.equal(Object.keys(s.it).length, granted.size, `${day}: every item was announced, once`);
    const P = plainStreak(played);
    if (!s.st.wm) assert.deepEqual([s.st.n, s.st.f, s.st.b], [P.n, P.f, P.best], `${day}: the streak = the nights played`);
    assert.ok(s.st.d === dayOf(Math.max(...played)) && s.st.h[s.st.d] === 1, `${day}: the last night played is the streak's`);
    if (s.xw) { assert.equal(s.xw.x, weekly[s.xw.wk], `${day}: this week's XP`); if (s.xw.p) assert.equal(s.xw.p.x, weekly[s.xw.p.wk], `${day}: last week's XP`); }
    assert.ok(Object.keys(s.m).length <= MATCH_KEYS_MAX + (DAY_KEYS_KEEP + 1) * 6 && Object.keys(s.lo || {}).length <= LAST_KEEP, `${day}: the book stays small`);
  }
  return { s, paid, nights: played.size };
}

test('YEARS OF RANDOM PLAY: XP, level, items, the streak, the week — every night of ~14 000 — agree with a plain second book-keeping', () => {
  let nights = 0;
  for (let k = 0; k < 16; k++) nights += years(1000 + k * 77, k % 3 === 0 ? 'd20261020' : k % 3 === 1 ? 'd20270220' : 'd20271220', 900).nights;   // (both clock changes, New Year, a leap day: inside every run)
  assert.ok(nights > 11_000, `${nights} nights played`);
});

const bare = (key, now, extra = {}) => ({ key, gid: 'jaywalk', row: { rank: 1, win: false, solo: true, c: { p: 1 }, rec: {}, sv: 1 }, n: 1, now, gap: 0, ...extra });
test('THE PAID KEYS: a day\'s keys are kept by their day and never take a match\'s place; a match\'s = the 60 newest + a day\'s worth', () => {
  const t = dayStartAt('d20261222') + 6 * H, m = {};
  for (let d = 0; d < 40; d++) { const k = dayOf(dayNum('d20261222') - d); m[`daily_password_${k}`] = t - d * 24 * H; m[`ph_password_${k}`] = t - d * 24 * H; }
  for (let i = 0; i < 200; i++) m[`AAAA_n${i}`] = t - i * 1000;
  for (let i = 0; i < 100; i++) m[`BBBB_o${i}`] = t - 30 * H - i;
  const p = pruneKeys({ ...m }, t);
  assert.equal(Object.keys(p).filter(k => k.startsWith('AAAA')).length, 200, 'everything of the last day');
  assert.equal(Object.keys(p).filter(k => k.startsWith('BBBB')).length, 0);
  assert.equal(Object.keys(p).filter(k => /^(daily|ph)_/.test(k)).length, 2 * (DAY_KEYS_KEEP + 1));
  const old = Object.fromEntries(Array.from({ length: 100 }, (_, i) => [`CCCC_${i}`, t - 40 * H - i]));
  assert.equal(Object.keys(pruneKeys(old, t)).length, KEEP_KEYS, 'an old book: the 60 newest, as ever');
  assert.equal(Object.keys(pruneKeys(Object.fromEntries(Array.from({ length: 900 }, (_, i) => [`D_${i}`, t - i])), t)).length, MATCH_KEYS_MAX);
});
test('THE GAP: a quick solo run never starts the 45 s clock of a room match; two room matches keep it; a lone room\'s run is one', () => {
  const t = dayStartAt('d20261222') + 6 * H, room = (key, now, x = {}) => ({ key, gid: 'prism', row: { rank: 1, win: true, c: { p: 1, w: 1 }, rec: {} }, n: 2, now, gap: 45_000, ...x });
  const a = matchStep(null, room('A_1', t)).next;
  assert.equal(matchStep(a, room('A_2', t + 20_000)).skip, 'too_soon');
  const b = matchStep(a, bare('S_1', t + 44_000)).next;
  assert.equal(b.last, t + 44_000, '`last` = the last match of any kind (events.js: the storm)');
  assert.equal(matchStep(b, room('A_2', t + 46_000)).skip, undefined);
  const c = matchStep(a, bare('S_2', t + 44_000, { row: { rank: 1, win: false, c: { p: 1 }, rec: {}, lr: 1 } })).next;
  assert.equal(matchStep(c, room('A_2', t + 46_000)).skip, 'too_soon', 'a lone ROOM\'s run');
  assert.equal(matchStep({ last: t }, room('A_3', t + 20_000)).skip, 'too_soon', 'stats from before `lg`');
});
test('WHAT THE LAST PAYMENTS SAID: kept in the payment itself, the newest 3 of the past hour', () => {
  const t = dayStartAt('d20261222') + 6 * H;
  let s = null;
  for (let i = 1; i <= 5; i++) s = matchStep(s, bare(`S_${i}`, t + i * 1000)).next;
  assert.deepEqual(Object.keys(s.lo).sort(), ['S_3', 'S_4', 'S_5']);
  assert.equal(lastOf(s, 'S_5').xp.total, 0); assert.equal(lastOf(s, 'S_4').xp.total, 15); assert.equal(lastOf(s, 'S_1'), null);
  s = matchStep(s, bare('S_9', t + 2 * H)).next;
  assert.deepEqual(Object.keys(s.lo), ['S_9']);
});
test('THE TRUE RUN: a daily settled the next morning, or a PENTHOUSE given at the close, never proves a night nobody played', () => {
  const next = dayStartAt('d20261223') + 8 * H;
  assert.deepEqual(matchDays({ daily_password_d20261222: next, ph_password_d20261222: next }), []);
  assert.deepEqual(matchDays({ AAAA_m1: next }), ['d20261223']);
  assert.equal(streakDay(next), 'd20261223');
});
