// HIGH RISE — THE TWIST REPEAT FIX (Dec 21 — the owner, Dec 20: docs/games/plan.md "HIGH RISE — THE TWIST REPEAT FIX"; the pass log
// docs/games/passes/highrise-twist-repeat.md): never the same twist on two HIGH RISE dailies in a row. HIGH RISE takes turns with BREACH from
// Mon Dec 21 (js/core/alt-pairs.js), so the day's twist avoids the PREVIOUS HIGH RISE DAY's — the days already played keep theirs to the byte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { hashString } from '../js/core/rng.js';
import { TWISTS, TWIST_IDS, twistOf } from '../js/games/highrise/rules.js';
import { TWIST_DAY, TWIST_REPEAT_DAY, dayTwist, dayNum, twistName } from '../js/games/highrise/logic.js';
import { dayRules } from '../js/games/highrise/held.js';
import { ALT_PAIRS, BREACH_SWITCH, altPairOf, altGame, altPlays, dayAfter, dayBefore } from '../js/core/alt-pairs.js';
import { dailyRow, playsOn } from '../js/core/daily.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const days = (from, n) => { const out = []; for (let k = from, i = 0; i < n; i++, k = dayAfter(k)) out.push(k); return out; };
const HR = dailyRow('highrise'), BR = dailyRow('breach');
const prevDay = d => dayBefore(d);
/** FUN PASS A's dayTwist (3933fd80 — the calendar walk), kept here verbatim: the days before the fix must answer exactly this */
function funPassA(day) {
  if (typeof day !== 'string' || !/^d\d{8}$/.test(day) || day < TWIST_DAY) return '';
  const N = TWIST_IDS.length, last = dayNum(day);
  let prev = -1;
  for (let d = dayNum(TWIST_DAY); d <= last; d++) {
    const h = hashString(`hrtwist:day:${d}`);
    let k = h % N;
    if (k === prev) k = (k + 1 + ((h >>> 8) % (N - 1))) % N;
    prev = k;
  }
  return TWIST_IDS[prev];
}

test('THE PAST STAYS: every day before TWIST_REPEAT_DAY answers FUN PASS A\'s twist to the byte — Mon Dec 21 + Tue Dec 22 unchanged (a stored run replays to the tick)', () => {
  assert.equal(TWIST_DAY, 'd20261221'); assert.equal(TWIST_REPEAT_DAY, 'd20261223');
  assert.equal(dayTwist('d20261221'), funPassA('d20261221')); assert.equal(dayTwist('d20261221'), 'wide');
  assert.equal(dayTwist('d20261222'), funPassA('d20261222')); assert.equal(dayTwist('d20261222'), 'gold', 'Tue Dec 22 keeps GOLD FLOORS (the owner: it may)');
  for (const day of ['d20261130', 'd20261202', 'd20261220']) { assert.equal(dayTwist(day), ''); assert.equal(dayTwist(day), funPassA(day)); }
  for (const bad of [null, undefined, '', 'x', 5, '20261222', 'd2026122']) assert.equal(dayTwist(bad), '');
  for (const day of ['d20261221', 'd20261222']) assert.equal(dayRules(day), TWISTS[funPassA(day)], `${day}: its rule row as before`);
  // the old rule DID repeat: the bug this pass fixes (Tue Dec 22 + Thu Dec 24 both GOLD FLOORS) — and the new one does not
  assert.equal(funPassA('d20261224'), 'gold'); assert.notEqual(dayTwist('d20261224'), dayTwist('d20261222'));
});

test('A MONTH OF THE REAL ALTERNATION (60 days from Mon Dec 21): no two HIGH RISE days running share a twist · every twist appears · the BREACH days are never counted', () => {
  const P = altPairOf('highrise');
  assert.ok(P && P.from === BREACH_SWITCH && P.first === 'breach' && BREACH_SWITCH === 'd20261221', 'BREACH / HIGH RISE take turns from Mon Dec 21, BREACH first');
  let prev = '', n = {}, hrDays = 0, brDays = 0;
  for (const day of days('d20261221', 60)) {
    const hr = altGame(P, day) === 'highrise';
    // the server's day set (core/daily.js#playsOn — api/_lib/dailies.js) reads the same pair: exactly one of the two plays each day
    assert.equal(playsOn(HR, day, true), hr, day); assert.equal(playsOn(BR, day, true), !hr, day); assert.equal(altPlays('highrise', day), hr);
    const t = dayTwist(day);
    assert.ok(TWIST_IDS.includes(t), `${day}: a twist row on every day from TWIST_DAY (dayRules is never undefined)`); assert.equal(dayRules(day), TWISTS[t]);
    if (!hr) { brDays++; continue; }
    hrDays++;
    assert.notEqual(t, prev, `${day} repeats the previous HIGH RISE day's ${t}`);
    prev = t; n[t] = (n[t] || 0) + 1;
  }
  assert.equal(hrDays, 30); assert.equal(brDays, 30);
  for (const t of TWIST_IDS) assert.ok(n[t] >= 5, `${t}: ${n[t] || 0} of 30 HIGH RISE days`);
});

test('TWO YEARS: no HIGH RISE day ever repeats the previous HIGH RISE day\'s twist; each twist often; a BREACH day\'s answer is the draw it WOULD get — never counted by the next HIGH RISE day', () => {
  let prev = '', n = {}, lastBreach = '';
  for (const day of days('d20261221', 730)) {
    const t = dayTwist(day);
    if (altPlays('highrise', day) === false) { lastBreach = t; continue; }
    if (day >= TWIST_REPEAT_DAY) assert.notEqual(t, prev, `${day} repeats the previous HIGH RISE day's ${t}`);
    prev = t; n[t] = (n[t] || 0) + 1;
  }
  assert.ok(lastBreach);
  for (const t of TWIST_IDS) assert.ok(n[t] > 90, `${t}: ${n[t]} of 365 HIGH RISE days`);
  // the BREACH day in between is not a link of the chain: a HIGH RISE day may share the BREACH day's (unused) twist — only the HIGH RISE days matter
  const shared = days('d20261224', 730).filter(d => altPlays('highrise', d) === true && altPlays('highrise', prevDay(d)) === false && dayTwist(d) === dayTwist(prevDay(d)));
  assert.ok(shared.length > 20, `a HIGH RISE day may equal the BREACH day before it (that day plays no HIGH RISE): ${shared.length}`);
});

test('THE NEXT 10 HIGH RISE DAYS (the pass log\'s list — pinned: a change here re-twists a day someone may already have played)', () => {
  const hr = days('d20261222', 40).filter(d => altPlays('highrise', d) === true).slice(0, 10);
  assert.deepEqual(hr.map(d => [d, dayTwist(d)]), [
    ['d20261222', 'gold'], ['d20261224', 'night'], ['d20261226', 'wide'], ['d20261228', 'night'], ['d20261230', 'gold'],
    ['d20270101', 'night'], ['d20270103', 'wide'], ['d20270105', 'night'], ['d20270107', 'gold'], ['d20270109', 'wide'],
  ]);
});

test('THE TICKET + THE START CARD + THE SHARE name the HIGH RISE day\'s twist (the server\'s `today.tw` = the cartridge\'s twist(day) = twistName(twistOf(dayRs(day))))', async () => {
  const { ticketState } = await import('../js/daily/today-logic.js');
  const { twistOfDay, hrInputs } = await import('../js/games/highrise/daily-share.js');
  const d = { id: 'highrise', hook: 'One shot.', measure: 'floors' }, tw = day => twistName(twistOf(dayRules(day)));
  for (const [day, name] of [['d20261222', 'GOLD FLOORS'], ['d20261224', 'NIGHT SHIFT'], ['d20261226', 'WIDE LOAD']]) {
    assert.equal(tw(day), name, day);
    assert.deepEqual(ticketState({ day, tw: { highrise: tw(day) } }, d).line, { text: `${name} · ONE SHOT` }, `${day}: the ticket`);
    assert.equal(twistName(dayTwist(day)), name, `${day}: the start card (daily-run.js — the day's own pick when the run row carries none)`);
    assert.equal(twistOfDay(hrInputs({ f: 12, p: 3, day })), name, `${day}: the share card`);
  }
  // the ticket names a twist only for the day's LIVE games (api/daily.js#twOf loops `games`): a BREACH day's ticket carries no HIGH RISE twist
  assert.match(read('api/daily.js'), /for \(const g of games\) \{ const C = dailyOf\(g\); const n = C && typeof C\.twist === 'function' \? C\.twist\(day\) : ''; if \(n\) twOf\[g\] = String\(n\)\.slice\(0, 24\); \}/);
  assert.equal(playsOn(HR, 'd20261223', true), false, 'Wed Dec 23 is a BREACH day: HIGH RISE is not in its `games`');
});

test('ONE FUNCTION: the twist draw lives in logic.js#dayTwist only — held.js, the server and the phone read it (no second copy)', () => {
  const hits = [];
  const walk = dir => { for (const f of readdirSync(new URL(`../${dir}`, import.meta.url))) { const p = `${dir}/${f}`; if (statSync(new URL(`../${p}`, import.meta.url)).isDirectory()) walk(p); else if (/\.m?js$/.test(f) && read(p).includes('hrtwist:day')) hits.push(p); } };
  for (const dir of ['js', 'api']) walk(dir);
  assert.deepEqual(hits, ['js/games/highrise/logic.js']);
  assert.match(read('js/games/highrise/held.js'), /import \{ TWIST_DAY, dayTwist \} from '\.\/logic\.js';/);
  assert.match(read('js/games/highrise/held.js'), /TWISTS\[dayTwist\(day\)\]/);
  assert.match(read('api/_lib/highrise-daily.js'), /: dayRules\(day\); \};/, 'the server\'s day row = held.js#dayRules');
  assert.match(read('js/games/highrise/logic.js'), /from '\.\.\/\.\.\/core\/alt-pairs\.js';/, 'the pair\'s schedule from alt-pairs.js (one source)');
  assert.ok(ALT_PAIRS.some(p => p.games.includes('highrise')));
});
