// THE SMALL FIXES PASS — THE GAME LOOK's AUTO FLIPS AT THE REAL SUNRISE + SUNSET (the owner, Dec 12): js/games/kit/look.js#sunUpNow = DAY from
// the real sunrise to the real sunset (the sun's upper edge at the horizon, −0.833°, core/sky.js's own sun at the zone's place), NIGHT
// otherwise; sky.js unreachable → the phone's clock (7 am – 5 pm), never always-day. A FIXED clock on both sides of each edge (TESTS ARE
// NEVER DATE-BOUND). JAYWALK's own sun (daylook.js#sunAt) reads the same edge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../js/core/sky.js';
import { sunUpAt, sunUpNow, clockSunUp, HORIZON_EL, CLOCK_DAY } from '../js/games/kit/look.js';

const TZ = 'America/Detroit';
const NOON = Date.UTC(2026, 11, 12, 17, 0);        // a FIXED winter day, local noon in Detroit
const SUMMER = Date.UTC(2026, 5, 21, 16, 0);       // a FIXED summer day
const MIN = 60_000;
const place = tz => S.placeOf(tz, S.localParts(NOON, tz).off);

for (const [name, day, tz] of [['Detroit, Dec 12', NOON, TZ], ['Detroit, Jun 21', SUMMER, TZ], ['Sydney, Dec 12', NOON, 'Australia/Sydney'], ['London, Dec 12', NOON, 'Europe/London']]) {
  test(`AUTO flips at the REAL sunrise + sunset — ${name}`, () => {
    const p = place(tz), { rise, set } = S.sunTimes(day, tz, p.lat, p.lon);
    assert.ok(rise && set && set > rise, 'the day has a sunrise and a sunset');
    assert.equal(sunUpAt(S, rise - MIN, tz), false, 'a minute before sunrise = NIGHT');
    assert.equal(sunUpAt(S, rise + MIN, tz), true, 'a minute after sunrise = DAY');
    assert.equal(sunUpAt(S, set - MIN, tz), true, 'a minute before sunset = DAY');
    assert.equal(sunUpAt(S, set + MIN, tz), false, 'a minute after sunset = NIGHT');
  });
}

test('the old bug is gone: 30 minutes before sunrise (the city\'s DAWN light already up) is still NIGHT', () => {
  const p = place(TZ), { rise, set } = S.sunTimes(NOON, TZ, p.lat, p.lon);
  const w = S.look(rise - 30 * MIN, TZ).w;
  assert.ok((w.day || 0) + (w.golden || 0) + (w.dawn || 0) >= 0.5, 'the city\'s own blend calls it day-ish (untouched)');
  assert.equal(sunUpAt(S, rise - 30 * MIN, TZ), false);
  assert.equal(sunUpAt(S, set + 30 * MIN, TZ), false, '30 minutes after sunset = NIGHT');
  assert.equal(HORIZON_EL, -0.833);
});

test('sunUpNow: the real sun when sky.js loads; the phone\'s clock (7 am – 5 pm) when it can\'t — never always-day', async () => {
  const p = place(TZ), { rise } = S.sunTimes(NOON, TZ, p.lat, p.lon);
  assert.equal(await sunUpNow(rise - MIN, { tz: TZ, load: async () => S }), false);
  assert.equal(await sunUpNow(rise + MIN, { tz: TZ, load: async () => S }), true);
  const fail = async () => { throw new Error('no sky.js'); };
  const at = h => Date.UTC(2026, 11, 12, h + 5, 0);  // Detroit = UTC − 5 in December
  assert.deepEqual([...CLOCK_DAY], [7, 17]);
  assert.equal(await sunUpNow(at(6) + 59 * MIN, { tz: TZ, load: fail }), false, '6:59 am = NIGHT');
  assert.equal(await sunUpNow(at(7), { tz: TZ, load: fail }), true, '7:00 am = DAY');
  assert.equal(await sunUpNow(at(16) + 59 * MIN, { tz: TZ, load: fail }), true, '4:59 pm = DAY');
  assert.equal(await sunUpNow(at(17), { tz: TZ, load: fail }), false, '5:00 pm = NIGHT');
  assert.equal(await sunUpNow(at(2), { tz: TZ, load: fail }), false, '2 am = NIGHT (the old fallback said day)');
  assert.equal(clockSunUp(at(12), TZ), true);
  assert.equal(await sunUpNow(at(12), { tz: TZ, load: async () => ({}) }), true, 'a broken sky.js module → the clock, no throw');
  assert.equal(await sunUpNow(at(22), { tz: TZ, load: async () => ({}) }), false);
});

test('JAYWALK\'s own sun reads the same edge (daylook.js#sunAt)', () => {
  const src = readFileSync(new URL('../js/games/jaywalk/daylook.js', import.meta.url), 'utf8');
  assert.match(src, /night: !\(L\.sun\.el > HORIZON_EL\)/);
  assert.doesNotMatch(src, /w\.dawn/);
  const look = readFileSync(new URL('../js/games/kit/look.js', import.meta.url), 'utf8');
  assert.doesNotMatch(look, /catch \{ return true; \}/, 'never always-day on a failure');
});
