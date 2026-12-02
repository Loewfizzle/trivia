// JAYWALK J2 — COURSE RULES v2: THE SWITCH + THE CHECK (js/games/jaywalk/versions.js — docs/jaywalk.md "COURSE RULES v2"). v2 from the 4 am
// Eastern daily turn after J2 shipped (never mid-day); a run's version = the one in force at its GO, travelling in its proof (`cv`) and
// CHECKED against that GO — a phone never picks its own; no version (an old-code phone) is REFUSED on v2 (its grace closed Nov 27 09:00 UTC — HIGH RISE GO FIX took the branch out); a day's daily = the
// version in force at its 4 am, picked by the SERVER at START.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/games/jaywalk/versions.js';
import { streakDay } from '../js/core/streak.js';
import { turnAt } from '../js/core/week.js';

const S = V.CV_SWITCH_MS, S3 = V.CV3_SWITCH_MS, G = Date.UTC(2026, 10, 27, 9, 0, 0);   // (S3: JAYWALK ENDLESS — v3 from 2026-12-03 09:00 UTC)   // (G: the moment the old-code grace closed — a fixed time, in no code any more)

test('THE SWITCH is the 4 am Eastern daily turn of 2026-11-22 (09:00 UTC) — the first moment of the streak day CV_SWITCH_DAY; THE GRACE is out of the code', () => {
  assert.equal(new Date(S).toISOString(), '2026-11-22T09:00:00.000Z');
  assert.equal(V.CV_GRACE_END_MS, undefined, 'no date opens or closes a run');
  assert.equal(streakDay(S), V.CV_SWITCH_DAY, 'the switch moment opens its streak day');
  assert.equal(streakDay(S - 1), 'd20261121', 'a millisecond before = the day before');
  assert.equal(turnAt(V.CV_SWITCH_DAY), S, 'THE ONE DAY LINE agrees: the day turns at the switch');
  const hourNY = ms => Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(new Date(ms)));
  assert.equal(hourNY(S), 4);
  assert.equal(V.CV_LATEST, 3); assert.deepEqual(V.CV_IDS, [1, 2, 3]);
  // JAYWALK ENDLESS — v3: the 4 am Eastern turn of 2026-12-03, the first moment of CV3_SWITCH_DAY
  assert.equal(new Date(S3).toISOString(), '2026-12-03T09:00:00.000Z'); assert.equal(hourNY(S3), 4);
  assert.equal(streakDay(S3), V.CV3_SWITCH_DAY); assert.equal(streakDay(S3 - 1), 'd20261202'); assert.equal(turnAt(V.CV3_SWITCH_DAY), S3);
});

test('versionAt: v1 to the millisecond before the switch, v2 from it — never mid-day: a day is ONE version (its 4 am)', () => {
  assert.equal(V.versionAt(S - 1), 1); assert.equal(V.versionAt(S), 2); assert.equal(V.versionAt(S + 864e5 * 10), 2);
  assert.equal(V.versionAt(S3 - 1), 2, 'v2 to the millisecond before v3'); assert.equal(V.versionAt(S3), 3); assert.equal(V.versionAt(S3 + 864e5 * 400), 3);
  assert.equal(V.versionAt(0), 1); assert.equal(V.versionAt(undefined), 1);
  assert.equal(V.versionOfDay('d20261121'), 1, "today's daily stays v1 (its 4 am was before the switch)");
  assert.equal(V.versionOfDay('d20261122'), 2, "tomorrow's daily is v2");
  assert.equal(V.versionOfDay('d20261201'), 2); assert.equal(V.versionOfDay('d20261202'), 2); assert.equal(V.versionOfDay('d20261203'), 3, 'v3 from the day of its 4 am'); assert.equal(V.versionOfDay('d20270101'), 3);
  assert.equal(V.versionOfDay('d20251231'), 1); assert.equal(V.versionOfDay(null), 1);
  // every moment of a streak day has the version of its 4 am — the daily's day never straddles the switch
  for (const X of [S, S3]) for (let t = X - 864e5; t < X + 2 * 864e5; t += 15 * 60e3) assert.equal(V.versionOfDay(streakDay(t)), V.versionAt(turnAt(streakDay(t))), new Date(t).toISOString());
});

test('THE CHECK (runVersion): the proof\'s `cv` must BE the version in force at its GO — a phone never picks its own; none = v1 before the switch, REFUSED after it — on any day', () => {
  const pre = S - 60e3, post = S + 60e3, late = G + 60e3;
  // a run started BEFORE the switch = v1, whatever it says
  assert.equal(V.runVersion(null, V.versionAt(pre)), 1, 'an old phone before the switch: v1');
  assert.equal(V.runVersion(1, V.versionAt(pre)), 1, 'a new phone before the switch: v1');
  assert.equal(V.runVersion(2, V.versionAt(pre)), 0, 'v2 claimed before the switch: REFUSED');
  // after the switch
  assert.equal(V.runVersion(2, V.versionAt(post)), 2, 'a new phone after the switch: v2');
  assert.equal(V.runVersion(1, V.versionAt(post)), 0, 'v1 claimed after the switch (an easier course, picked): REFUSED');
  for (const t of [post, G - 60e3, late, S3 - 60e3]) assert.equal(V.runVersion(null, V.versionAt(t)), 0, `no version on v2 (an old-code phone), ${new Date(t).toISOString()}: REFUSED`);
  assert.equal(V.runVersion(2, V.versionAt(late)), 2);
  for (const bad of [0, 3, -1, '2', 1.5, true]) assert.equal(V.runVersion(bad, 2), 0, `cv ${JSON.stringify(bad)}`);
  // JAYWALK ENDLESS — v3: its own cv; an old phone that names 2 on a v3 GO is REFUSED; NO cv on a v3 GO = v3 (THE RULES-LAG's fallback: the
  // old rules refuse a cv of 3 — nothing is gained by leaving it out, the GO's own version is played)
  const p3 = S3 + 60e3;
  assert.equal(V.runVersion(3, V.versionAt(p3)), 3); assert.equal(V.runVersion(2, V.versionAt(p3)), 0, 'v2 claimed on a v3 GO: REFUSED'); assert.equal(V.runVersion(1, V.versionAt(p3)), 0);
  assert.equal(V.runVersion(null, V.versionAt(p3)), 3, 'no cv on v3 = v3 (the rules not re-published yet)');
  assert.equal(V.runVersion(3, V.versionAt(S3 - 60e3)), 0, 'v3 claimed before its switch: REFUSED');
  for (const bad of [0, 4, '3', 2.5]) assert.equal(V.runVersion(bad, 3), 0, `cv ${JSON.stringify(bad)} on v3`);
  assert.deepEqual([V.cvOf(3), V.cvOf(2), V.cvOf(1), V.cvOf(null), V.cvOf(4), V.cvOf('3')], [3, 2, 1, 1, 1, 1]);
});

test('THE DAILY\'s START (tryVersion): the SERVER picks the day\'s version — the phone only says the newest it knows; ONE COURSE A DAY: an old phone on a v2 day is refused', () => {
  const now = S + 3600e3;
  assert.equal(V.tryVersion('d20261121', 2, S - 1000), 1, "today's daily: v1 even for a new phone");
  assert.equal(V.tryVersion('d20261121', null, S - 1000), 1);
  assert.equal(V.tryVersion('d20261122', 2, now, V.CV_REV), 2, "tomorrow's: v2");
  // (J2 FIX — a phone still on the PRE-FIX J2 build knows v2 but plays its old numbers: it sends no `cvr` → refused on a v2 day, told to refresh)
  assert.equal(V.CV_REV, 2);
  assert.equal(V.tryVersion('d20261122', 2, now), 0, 'the pre-fix J2 build (no cvr) is refused on a v2 day');
  assert.equal(V.tryVersion('d20261122', 2, now, 1), 0, '… an older revision too');
  assert.equal(V.tryVersion('d20261122', 99, now, V.CV_REV), 2, 'a phone that claims a newer one still gets the DAY\'s');
  assert.equal(V.tryVersion('d20261122', null, now), 0, 'ONE COURSE A DAY: an old phone on a v2 day is refused (told to refresh) — no grace for the daily');
  assert.equal(V.tryVersion('d20261122', 1, now), 0, '… a phone that knows only v1 too');
  assert.equal(V.tryVersion('d20261128', null, G + 3600e3), 0);
  // a try that began before 4 am keeps its own day (A RUN KEEPS ITS OWN DAY): its version is that day's — v1, even played past the switch
  assert.equal(V.tryVersion('d20261121', 2, S + 120e3), 1);
  // JAYWALK ENDLESS — a v3 day: the new phone (cvs 3) gets v3; a v2 phone is refused (told to refresh); a v2 day stays v2 for a new phone
  assert.equal(V.tryVersion('d20261203', 3, S3 + 3600e3, V.CV_REV), 3);
  assert.equal(V.tryVersion('d20261203', 2, S3 + 3600e3, V.CV_REV), 0, 'ONE COURSE A DAY: a v2-only phone on a v3 day is refused');
  assert.equal(V.tryVersion('d20261202', 3, S3 + 120e3, V.CV_REV), 2, 'a try on the day before keeps its own day version (v2), even past the switch');
});

test('THE TEST SWITCH: setCvSwitch moves it for a test only (the emulator\'s ?emu&jwcv= · the local /api\'s JW_CV_SWITCH_MS) — off Vercel only; back to the real one after', async () => {
  V.setCvSwitch(0);
  assert.equal(V.versionAt(1), 3, '0 = the NEWEST from the start (v3)'); assert.equal(V.versionOfDay('d20200101'), 3);
  V.setCv3Switch(Infinity);
  assert.equal(V.versionAt(1), 2, 'jwcv=0 + jwcv3=Infinity = v2'); assert.equal(V.versionOfDay('d20300101'), 2);
  V.setCvSwitch(Infinity);
  assert.equal(V.versionAt(S + 1e12), 1); assert.equal(V.versionOfDay('d20301231'), 1);
  V.setCvSwitch(null);
  assert.equal(V.cvSwitch(), S); assert.equal(V.cv3Switch(), S3); assert.equal(V.versionAt(S), 2); assert.equal(V.versionOfDay('d20261122'), 2); assert.equal(V.versionAt(S3), 3);
  const { cvFromEnv } = await import('../api/_lib/jaywalk.js');
  assert.equal(cvFromEnv({ VERCEL: '1', JW_CV_SWITCH_MS: '0' }), false, 'never on Vercel');
  assert.equal(cvFromEnv({ VERCEL_ENV: 'production', JW_CV_SWITCH_MS: '0' }), false);
  assert.equal(V.cvSwitch(), S, 'the switch did not move');
  assert.equal(cvFromEnv({}), false);
  assert.equal(cvFromEnv({ JW_CV_SWITCH_MS: '0' }), true); assert.equal(V.cvSwitch(), 0); assert.equal(V.cv3Switch(), 0);
  assert.equal(cvFromEnv({ JW_CV3_SWITCH_MS: 'Infinity' }), true); assert.equal(V.cv3Switch(), Infinity); assert.equal(V.versionAt(5), 2);
  assert.equal(cvFromEnv({ VERCEL: '1', JW_CV3_SWITCH_MS: '0' }), false, 'never on Vercel');
  V.setCvSwitch(null);
  // the page's own hook reads a LOCAL emulator address only
  const src = readFileSync(new URL('../js/games/jaywalk/versions.js', import.meta.url), 'utf8');
  assert.ok(src.includes(String.raw`/^(localhost|127\.0\.0\.1)$/.test(location.hostname`), 'a local host only');
  assert.ok(src.includes("/[?&]emu(?:&|=|$)/.test(location.search"), 'an emulator page only');
});

test('THE RULE (database.rules.json): the proof\'s `cv` = the player\'s own, written ONCE, 1 · 2 · 3, within 3 h of its own GO — the smallest change (one leaf)', () => {
  const R = JSON.parse(readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8'));
  const n = R.rules.rooms.$code.jw.$match.$uid;
  assert.deepEqual(Object.keys(n), ['go', 'cv', 'c', 'k', 'e', '$other']);
  assert.match(n.cv['.write'], /auth\.uid === \$uid/); assert.match(n.cv['.write'], /!data\.exists\(\)/);
  assert.match(n.cv['.write'], /\/go'\)\.isNumber\(\)/); assert.match(n.cv['.write'], /\/go'\)\.val\(\) \+ 10800000/);
  assert.equal(n.cv['.validate'], 'newData.isNumber() && (newData.val() === 1 || newData.val() === 2 || newData.val() === 3)', 'JAYWALK ENDLESS: + 3 (course rules v3)');
});
