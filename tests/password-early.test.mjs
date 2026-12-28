// THE PASSWORD — THE EARLY DAY (the owner, Dec 27: people play it early, while it is still dark; docs/password.md "THE EARLY DAY"): by AUTO a RUN of THE PASSWORD is DAY from
// 4:00 am on the phone's own clock (config.js#DAILIES `dayFrom`), then the real sun as ever; a saved DAY / NIGHT wins; every other daily, TODAY + the games: the real sun.
// The console's own two functions (app.js#paintLook + applyLook) run here as they are written, on a FIXED clock: Detroit, Dec 28 (TESTS ARE NEVER DATE-BOUND).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../js/core/sky.js';
import * as LOOK from '../js/games/kit/look.js';
import { DAILIES } from '../js/config.js';

const TZ = 'America/Detroit', MIN = 60_000, at = (h, m = 0) => Date.UTC(2026, 11, 28, h + 5, m);   // (Detroit = UTC − 5 in December)
const APP = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const part = (from, to) => { const a = APP.indexOf(from), b = APP.indexOf(to, a); assert.ok(a > 0 && b > a, from); return APP.slice(a, b); };
const SRC = part('function paintLook(st) {', '// SHELL 2.0 B2 — THE CREW SWITCH LIVE');

/** the console's look on a phone: the clock, the saved choice, a sun that answers only when told to */
function phone(ms, choice = 'auto') {
  const P = { ms, choice, body: { dataset: {} }, seen: [], sunAsks: 0, slow: [] };
  const mod = { ...LOOK, currentLook: () => P.choice, earlyDay: (t, from) => LOOK.earlyDay(t, from, TZ),
    sunUpNow: t => { P.sunAsks++; const up = S && LOOK.sunUpAt(S, t, TZ); return P.hold ? new Promise(r => P.slow.push(() => r(up))) : Promise.resolve(up); } };
  let look; Object.defineProperty(P.body.dataset, 'look', { configurable: true, enumerable: true, get: () => look, set: v => { look = v; P.seen.push(v); } });
  const make = new Function('mod', 'DAILIES', 'document', 'performance', 'serverNow', 'window', 'setInterval', 'dailyOn', 'render', 'lookLockOf', 'metaOf', 'state',
    `let lookMod = mod, lookSun = null, lookSunAt = -1e9, lookOnNow = false, lookHooked = false, lookLock = null, lookFrom = null; ${SRC.replaceAll('import.meta.url', "''")}; return { paintLook, applyLook };`);
  Object.assign(P, make(mod, DAILIES, { body: P.body }, { now: () => P.ms }, () => P.ms, { addEventListener() {} }, () => 0, st => !!st.daily, () => {}, () => null, () => null, {}));
  P.go = async daily => { P.paintLook({ daily }); await new Promise(r => setImmediate(r)); return look; };
  return P;
}
const RUN = { v: 'run', id: 'password' }, TODAY = { v: 'today' };

test('earlyDay: from its hour until noon on the phone\'s own clock; no hour = never', () => {
  for (const [h, m, want] of [[3, 59, false], [4, 0, true], [6, 30, true], [11, 59, true], [12, 0, false], [17, 30, false], [23, 59, false]]) assert.equal(LOOK.earlyDay(at(h, m), 4, TZ), want, `${h}:${m}`);
  assert.equal(LOOK.earlyDay(at(6), null, TZ), false); assert.equal(LOOK.earlyDay(at(6), undefined, TZ), false);
  assert.equal(LOOK.earlyDay(at(6, 30), 4, 'America/Los_Angeles'), false, '3:30 am there'); assert.equal(LOOK.earlyDay(at(7), 4, 'America/Los_Angeles'), true);
  assert.deepEqual(DAILIES.filter(d => d.dayFrom).map(d => [d.id, d.dayFrom]), [['password', 4]], 'THE PASSWORD only');
});

test('a run of THE PASSWORD on AUTO, Detroit Dec 28: 3:59 night · 4:00, 6:30, 8:30 day · 5:30 pm night; a saved DAY / NIGHT wins', async () => {
  for (const [h, m, want] of [[3, 59, 'night'], [4, 0, 'day'], [6, 30, 'day'], [8, 30, 'day'], [12, 30, 'day'], [17, 30, 'night']]) {
    assert.equal(await phone(at(h, m)).go(RUN), want, `AUTO ${h}:${m}`);
    for (const saved of ['day', 'night']) assert.equal(await phone(at(h, m), saved).go(RUN), saved, `${saved} saved, ${h}:${m}`);
  }
});

test('every other daily + TODAY keep the real sun: 6:30 am = night, 8:30 am = day', async () => {
  for (const d of [TODAY, { v: 'scores' }, ...DAILIES.filter(x => x.id !== 'password' && !x.look).map(x => ({ v: 'run', id: x.id }))]) {
    assert.equal(await phone(at(6, 30)).go(d), 'night', JSON.stringify(d)); assert.equal(await phone(at(8, 30)).go(d), 'day', JSON.stringify(d));
  }
  assert.ok(DAILIES.some(d => d.id === 'coastclear' && !d.look), 'COAST CLEAR is one of them');
});

test('decided before any wait for the sun: the day is set in the same turn, the sun still unread; back on TODAY = its own night, never a flash of day', async () => {
  const P = phone(at(6, 30)); P.hold = true;
  P.paintLook({ daily: RUN });
  assert.deepEqual(P.seen, ['day'], 'at once'); assert.equal(P.sunAsks, 1, 'the sun is read behind it');
  P.slow.forEach(f => f()); await new Promise(r => setImmediate(r)); assert.deepEqual(P.seen, ['day'], 'the sun\'s answer changes nothing in the run');
  P.paintLook({ daily: TODAY }); assert.deepEqual(P.seen, ['day', 'night'], 'TODAY: night in the same turn');
  P.paintLook({ daily: RUN }); assert.equal(P.seen.at(-1), 'day');
  // left before the sun has answered: TODAY takes its own look the moment it is known (never a minute later)
  const Q = phone(at(6, 30)); Q.hold = true; Q.paintLook({ daily: RUN }); Q.paintLook({ daily: TODAY }); Q.slow.forEach(f => f()); await new Promise(r => setImmediate(r)); assert.equal(Q.body.dataset.look, 'night');
});

test('a run open at 3:59 turns to day at the minute\'s reading after 4:00; one open at sunset turns to night as ever', async () => {
  const P = phone(at(3, 59)); assert.equal(await P.go(RUN), 'night');
  P.ms = at(4, 0); await P.applyLook(); assert.equal(P.body.dataset.look, 'day');
  P.ms = at(17, 0); await P.applyLook(); assert.equal(P.body.dataset.look, 'day'); P.ms = at(17, 30); await P.applyLook(); assert.equal(P.body.dataset.look, 'night');
});

test('the run waits for its look before its first picture (a run resumed straight from the city)', () => {
  const D = readFileSync(new URL('../js/screens/daily.js', import.meta.url), 'utf8');
  assert.match(D, /if \(row\.dayFrom\) for \(let i = 0; i < 50 && !document\.body\.dataset\.look; i\+\+\) \{ await new Promise\(r => setTimeout\(r, 40\)\); if \(gone\) return; \}\n\s*mount\(hint\);/);
});
