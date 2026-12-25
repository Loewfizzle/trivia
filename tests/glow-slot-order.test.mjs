// GLOW WORDS — THE SLOT ORDER FIX (Dec 10 — the owner, docs/games/plan.md "GLOW WORDS — DAILY B" THE SLOT ORDER): GLOW WORDS sits in COAST
// CLEAR's exact place in the dailies' order (right under THE PASSWORD) on every screen — the pair shares ONE slot. config.js#DAILIES: glow =
// COAST CLEAR's order 2 + its row right under COAST CLEAR's (a TIE: core/daily.js#dailyRows sorts stable, so the array's order breaks it, the
// same on the server + every phone; POINT_DAILIES reads the array as is). Every list below walks the server's `today.dailies` (api/daily.js —
// liveFor(day) = todaysDailies() filtered by THE PAIR SCHEDULE): TODAY's tickets, SHARE TODAY's sections + line, THIS WEEK's rows, SCORES'
// sections. The server's own half (the real liveFor + the `today` answer): tests/integration/daily-glow.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAILIES } from '../js/config.js';
import { registerDaily, unregisterDaily, todaysDailies, dailyRow, dailyRows, onItsDay, pairLiveIn, sweptDay } from '../js/core/daily.js';
import { POINT_DAILIES } from '../js/core/daily-points.js';
import { planToday } from '../js/daily/share-today.js';
import { shareTodayLine } from '../js/daily/today-logic.js';

const SIX = ['password', 'coastclear', 'glow', 'drop', 'jaywalk', 'highrise', 'freefall'];
// (THE SIDEWAYS DAILY A: + SIDEWAYS' row right under THE DROP's — the second pair's slot; it ships OFF, so the day's live set above stays SIX)
// (BREACH P4a: + BREACH's row right under HIGH RISE's — the BREACH / HIGH RISE pair's slot (order 5); it ships OFF with no go-live, so the day's set stays SIX)
const ROWS = ['password', 'coastclear', 'glow', 'drop', 'sideways', 'jaywalk', 'borderline', 'highrise', 'breach', 'freefall'];   // (BORDERLINE DAILY B: right under JAYWALK's, the fourth pair's slot, order 4)
const GLOW_DAY = ['password', 'glow', 'drop', 'jaywalk', 'highrise', 'freefall'];
const CC_DAY = ['password', 'coastclear', 'drop', 'jaywalk', 'highrise', 'freefall'];
const cart = id => ({ id, name: id, buckets: 10, bucket: s => s, verify: () => 1 });
// the server's liveFor(day) with every row open (api/_lib/dailies.js reaches fb.js — THE UNIT JOB INSTALLS NOTHING): the list's order, THE PAIR live
const dayList = day => todaysDailies().filter(id => onItsDay(dailyRow(id), day, pairLiveIn(dailyRow(id), x => todaysDailies().includes(x))));   // (THE SIDEWAYS DAILY A: PER PAIR — SIDEWAYS unregistered = THE DROP every day)
const todayOf = (day, ids, mine = {}) => ({ day, dailies: ids.map(id => ({ id, name: dailyRow(id).name, order: dailyRow(id).order })), mine });

test('THE SLOT ORDER: GLOW WORDS = COAST CLEAR\'s order 2, its row right under COAST CLEAR\'s — the tie breaks by the array, the same everywhere', () => {
  const cc = DAILIES.find(d => d.id === 'coastclear'), gl = DAILIES.find(d => d.id === 'glow');
  assert.equal(gl.order, cc.order, 'the pair shares one slot');
  assert.equal(cc.order, 2);
  assert.deepEqual(DAILIES.map(d => d.id), ROWS, 'config.js#DAILIES: the pair side by side, right under THE PASSWORD');
  assert.deepEqual(dailyRows().filter(r => !r.test).map(r => r.id), ROWS, 'dailyRows(): a stable sort — the tie keeps the array\'s order');
  for (let i = 0; i < 5; i++) assert.deepEqual(dailyRows().filter(r => !r.test).map(r => r.id), ROWS, 'the same answer every call');
  for (const id of ['drop', 'jaywalk', 'borderline', 'highrise', 'breach', 'freefall']) assert.equal(dailyRow(id).order, { drop: 3, jaywalk: 4, borderline: 4, highrise: 5, breach: 5, freefall: 6 }[id], `${id} keeps its order`);
  assert.equal(dailyRow('password').order, 1);
  // SCORES' boards (core/boards.js — one `daily-<id>` board a points daily) + /admin's rows read the same order
  assert.deepEqual(POINT_DAILIES, ROWS.filter(id => POINT_DAILIES.includes(id)), 'POINT_DAILIES: DAILIES\' order');
  assert.ok(POINT_DAILIES.indexOf('glow') === POINT_DAILIES.indexOf('coastclear') + 1, 'SCORES: GLOW WORDS right after COAST CLEAR');
  // (THE SERVER-REVIEW PASS: no MAX_ROWS any more — TODAY + SHARE TODAY take the day's whole list: tests/server-review-dailies.test.mjs "A SEVENTH DAILY")
});

test('TODAY on a GLOW WORDS day = PASSWORD · GLOW WORDS · THE DROP · JAYWALK · HIGH RISE · FREEFALL — on a COAST CLEAR day the same with COAST CLEAR 2nd; SHARE TODAY + THIS WEEK + SCORES in the same order', () => {
  for (const id of SIX) registerDaily(cart(id));
  try {
    assert.deepEqual(todaysDailies(), SIX, 'the live set, the pair OFF: both halves, side by side');
    // Thu Dec 10 = a GLOW WORDS day · Fri Dec 11 = a COAST CLEAR day
    assert.deepEqual(dayList('d20261210'), GLOW_DAY, 'Thu Dec 10 (GLOW WORDS): TODAY\'s tickets');
    assert.deepEqual(dayList('d20261211'), CC_DAY, 'Fri Dec 11 (COAST CLEAR): TODAY\'s tickets');
    assert.deepEqual(GLOW_DAY.map(id => dailyRow(id).name), ['THE PASSWORD', 'GLOW WORDS', 'PRISM DROP', 'JAYWALK', 'HIGH RISE', 'FREEFALL']);
    // two weeks: the slot's game is ALWAYS 2nd, the rest never move
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.UTC(2026, 11, 10) + i * 864e5), day = `d${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
      const L = dayList(day);
      assert.equal(L.length, 6, `${day}: six`);
      assert.ok(['glow', 'coastclear'].includes(L[1]), `${day}: the slot's game 2nd (${L.join(' · ')})`);
      assert.deepEqual(L.filter((_, k) => k !== 1), ['password', 'drop', 'jaywalk', 'highrise', 'freefall'], `${day}: the others in their places`);
    }
    for (const [day, want] of [['d20261210', GLOW_DAY], ['d20261211', CC_DAY]]) {
      const t = todayOf(day, dayList(day), Object.fromEntries(want.map(id => [id, 1])));
      // SHARE TODAY: its sections (share-today.js#planToday) + its plain line (today-logic.js#shareTodayLine) walk `today.dailies` as listed
      assert.deepEqual(planToday(t, {}).sections.map(s => s.id), want, `${day}: SHARE TODAY's sections`);
      const line = shareTodayLine(t, id => `#${id}`);
      const at = want.map(id => line.indexOf(`${dailyRow(id).name} #${id}`));
      assert.ok(at.every((x, k) => x > 0 && (k === 0 || x > at[k - 1])), `${day}: SHARE TODAY's line in order — ${line}`);
      // SHARE TODAY's NOT YET + THIS WEEK's rows (week-tab.js#paint: today.dailies filtered by the week's games — the filter keeps the order)
      const half = todayOf(day, dayList(day), { password: 1 });
      assert.deepEqual(planToday(half, {}).notYet, want.slice(1).map(id => dailyRow(id).name), `${day}: NOT YET in order`);
      const games = Object.fromEntries(SIX.map(id => [id, {}]));
      assert.deepEqual(t.dailies.filter(d => games[d.id]).map(d => d.id), want, `${day}: THIS WEEK's rows`);
      // THE GAUNTLET's meter: the day's six, whichever half of the pair
      assert.equal(sweptDay(Object.fromEntries(want.map(id => [id, 1])), dayList(day)), true);
      assert.equal(sweptDay(Object.fromEntries(want.slice(0, 5).map(id => [id, 1])), dayList(day)), false);
    }
  } finally {
    for (const id of SIX) unregisterDaily(id);
  }
});
