// THE SIDEWAYS DAILY A — THE PAIR SWITCH, PER PAIR (the owner, Dec 11 — docs/games/plan.md "THE SIDEWAYS DAILY"; docs/sideways.md "THE DAILY").
// A pair = the rows sharing an `order` with `days`: COAST CLEAR + GLOW WORDS (order 2) · THE DROP + SIDEWAYS (order 3). Each pair's `days` turn on
// only when ITS OWN rows are all live (its newer member's go-live) — the other pair never touches it. PURE: core/daily.js#pairOf / pairLiveIn /
// onItsDay + core/weekly.js#weekRule (api/_lib/dailies.js#pairLiveOn reads the same through its own `isLive`; its emulator half:
// tests/integration/daily-sideways.test.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAILIES } from '../js/config.js';
import { dailyRow, dailyRows, onItsDay, pairOf, pairLiveIn, weekdayOf } from '../js/core/daily.js';
import { weekRule, pairFrom, PAIR_DAYS, BEST_DAYS, RANK_DAYS, SW_PAIR_FROM, MEASURE } from '../js/core/weekly.js';
import { TICKET_INK, TICKET_ART } from '../js/daily/ticket-art.js';

const ALL = ['password', 'coastclear', 'glow', 'drop', 'sideways', 'jaywalk', 'highrise', 'freefall'];
const dayKey = n => { const d = new Date(Date.UTC(2026, 11, 7) + n * 864e5); return `d${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`; };   // (Mon Dec 7 + n)
/** a day's set: every row of `live` that is on its day (per pair — each pair live only when all its rows are in `live`) */
const daySet = (day, live) => dailyRows().filter(r => live.includes(r.id)).filter(r => onItsDay(r, day, pairLiveIn(r, id => live.includes(id)))).map(r => r.id);

test('THE ROWS: SIDEWAYS in THE DROP\'s slot (order 3, its row right under THE DROP\'s), Mon · Wed · Fri; THE DROP Tue · Thu · Sat · Sun; SIDEWAYS ships OFF', () => {
  const sw = dailyRow('sideways'), dr = dailyRow('drop');
  assert.equal(sw.order, 3); assert.equal(dr.order, 3);
  assert.deepEqual(sw.days, [1, 3, 5]); assert.deepEqual(dr.days, [0, 2, 4, 6]);
  assert.equal(sw.on, false, 'hidden: no live row, no liveFrom yet (DAILY B goes live)');
  assert.ok(!sw.liveFrom);
  assert.equal(sw.tries, 3); assert.ok(sw.allDay); assert.equal(sw.measure, 'corners'); assert.equal(sw.ticket, 'sideways');
  assert.deepEqual(dailyRows().map(r => r.id).filter(id => ALL.includes(id)), ALL, 'the stable sort: SIDEWAYS right under THE DROP');
  assert.deepEqual(DAILIES.filter(d => d.order === 3).map(d => d.id), ['drop', 'sideways']);
  // the pairs: exactly two, each its own
  assert.deepEqual(pairOf(dailyRow('glow')).map(r => r.id), ['coastclear', 'glow']);
  assert.deepEqual(pairOf(dailyRow('sideways')).map(r => r.id), ['drop', 'sideways']);
  assert.deepEqual(pairOf(dailyRow('jaywalk')), [], 'no `days` = no pair');
  // every weekday: exactly one of EACH pair (the day's count never changes) — and the two pairs OFFSET (each day one newer game)
  for (let w = 0; w < 7; w++) {
    assert.equal(+dailyRow('coastclear').days.includes(w) + +dailyRow('glow').days.includes(w), 1, `weekday ${w}: one of COAST CLEAR / GLOW WORDS`);
    assert.equal(+dr.days.includes(w) + +sw.days.includes(w), 1, `weekday ${w}: one of THE DROP / SIDEWAYS`);
    // (the owner's offset: never BOTH newer games on one day — Tue · Thu · Sat GLOW WORDS, Mon · Wed · Fri SIDEWAYS; Sunday has neither: 3 + 3 of 7)
    assert.equal(+dailyRow('glow').days.includes(w) + +sw.days.includes(w), w === 0 ? 0 : 1, `weekday ${w}: the newer games offset`);
  }
});

test('THE PAIR SWITCH, PER PAIR — SIDEWAYS off: THE DROP every day, GLOW WORDS / COAST CLEAR exactly as before; SIDEWAYS live: the second pair splits the week', () => {
  const now7 = ALL.filter(id => id !== 'sideways');   // (today's live set: GLOW WORDS live since Dec 10, SIDEWAYS hidden)
  for (let n = 0; n < 14; n++) {
    const day = dayKey(n), w = weekdayOf(day), S = daySet(day, now7);
    assert.equal(S.length, 6, `${day}: six`);
    assert.ok(S.includes('drop'), `${day}: THE DROP every day while SIDEWAYS is off`);
    assert.ok(!S.includes('sideways'));
    assert.equal(S[1], [2, 4, 6].includes(w) ? 'glow' : 'coastclear', `${day}: the GLOW pair unchanged`);
    assert.equal(pairLiveIn(dailyRow('drop'), id => now7.includes(id)), false, 'the second pair OFF');
    assert.equal(pairLiveIn(dailyRow('glow'), id => now7.includes(id)), true, 'the first pair ON — never held off by the second');
  }
  for (let n = 0; n < 14; n++) {
    const day = dayKey(n), w = weekdayOf(day), S = daySet(day, ALL);
    assert.equal(S.length, 6, `${day}: still six — each pair one slot`);
    assert.equal(S[2], [1, 3, 5].includes(w) ? 'sideways' : 'drop', `${day}: slot 3 = ${S[2]}`);
    assert.equal(S[1], [2, 4, 6].includes(w) ? 'glow' : 'coastclear');
    assert.deepEqual(S.filter((_, k) => k !== 1 && k !== 2), ['password', 'jaywalk', 'highrise', 'freefall'], `${day}: the rest in their places`);
  }
  // the FIRST pair off (a test with GLOW WORDS unregistered) never turns the second off, and the other way round
  const noGlow = ALL.filter(id => id !== 'glow');
  assert.ok(daySet('d20261208', noGlow).includes('coastclear'), 'GLOW pair off: COAST CLEAR every day');
  assert.deepEqual(daySet('d20261208', noGlow).slice(1, 3), ['coastclear', 'drop'], 'Tue Dec 8: COAST CLEAR (its pair off) + THE DROP (its pair on, its day)');
  assert.deepEqual(daySet('d20261209', noGlow).slice(1, 3), ['coastclear', 'sideways'], 'Wed Dec 9: SIDEWAYS\' day');
  // a row whose pair is off: `days` changes nothing (onItsDay with false)
  for (let n = 0; n < 7; n++) assert.ok(onItsDay(dailyRow('drop'), dayKey(n), false) && onItsDay(dailyRow('sideways'), dayKey(n), false));
});

test('THE WEEKLY RULE: SIDEWAYS = best 3 / ranked from 2 always; THE DROP turns 3 / 2 from SIDEWAYS\' go-live week only — every earlier week (and today: no go-live) 5 / 3', () => {
  assert.deepEqual(weekRule('sideways', 'w20261207'), PAIR_DAYS);
  assert.equal(SW_PAIR_FROM, null, 'no go-live in code yet');
  assert.deepEqual(weekRule('drop', 'w20261207'), { best: BEST_DAYS, rank: RANK_DAYS }, 'THE DROP unchanged while SIDEWAYS is hidden');
  const swFrom = pairFrom({ liveFrom: 'd20261216' });   // (a Wednesday go-live → its own week)
  assert.equal(swFrom, 'w20261214');
  assert.deepEqual(weekRule('drop', 'w20261214', undefined, swFrom), PAIR_DAYS, 'THE DROP from the go-live week');
  assert.deepEqual(weekRule('drop', 'w20261207', undefined, swFrom), { best: BEST_DAYS, rank: RANK_DAYS }, 'the week before: 5 / 3, as it was');
  // the GLOW pair's rule never moved
  assert.deepEqual(weekRule('glow', 'w20261207'), PAIR_DAYS);
  assert.deepEqual(weekRule('coastclear', 'w20261207'), PAIR_DAYS, 'COAST CLEAR from GLOW WORDS\' go-live week (Dec 10 → w20261207)');
  assert.deepEqual(weekRule('coastclear', 'w20261130'), { best: BEST_DAYS, rank: RANK_DAYS });
  // the measure: the corners (score = corners × 1e4 + PERFECT)
  assert.equal(MEASURE.sideways(142 * 1e4 + 31), 142);
});

test('THE TICKET: SIDEWAYS\' own mark (THE CHEVRONS) in THE DROP\'s purple ink', () => {
  assert.deepEqual(TICKET_INK.sideways, { night: '#a77bff', day: '#6a3fd0' });
  assert.deepEqual(TICKET_INK.sideways, TICKET_INK.drop);
  assert.match(TICKET_ART.sideways, /class="mk-svg"/);
});
