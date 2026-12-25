// BREACH P4a — THE ALTERNATING PAIRS (the owner, Dec 19–20 — docs/games/plan.md "BREACH — P4a"; docs/progression.md "THE ALTERNATING PAIRS").
// PURE: js/core/alt-pairs.js (+ core/daily.js#playsOn / oldGamesOn / switchProblems — api/_lib/dailies.js#liveFor reads the same).
//   · every pair alternates by day number after its switch — one game a day, never the same game two days in a row ACROSS the switch too
//   · the days before a switch are unchanged · today's pairs (COAST CLEAR / GLOW WORDS, THE DROP / SIDEWAYS) byte-for-byte unchanged · BREACH P4b:
//     the switch SET — MON DEC 21 2026 (HIGH RISE every day until it, BREACH on it, alternating after) · THE NEXT BREACH (the countdown helper)
//     on the server's clock, the 4 am line both sides · THE PAIRS SWITCH (the owner, Dec 20): COAST CLEAR / GLOW WORDS + THE DROP / SIDEWAYS on
//     the same rule from MON DEC 28 2026 (GLOW WORDS + SIDEWAYS first) — every day before it the old weekdays, byte-for-byte
// Fixed test clocks only (TESTS ARE NEVER DATE-BOUND): every day here is a named day key or "now" + n.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALT_PAIRS, BREACH_SWITCH, PAIRS_SWITCH, BORDERLINE_SWITCH, pairProblems, altPairOf, altGame, altPlays, altPairsOn, altWeek, nextAltDay, switchClash, dayBefore, dayAfter, switchedOn } from '../js/core/alt-pairs.js';
import { dailyRows, dailyRow, onItsDay, pairLiveIn, rowOpenOn, playsOn, oldGamesOn, switchProblems, awaitsSwitch, altPairsLive } from '../js/core/daily.js';
import { turnAt, turnDay } from '../js/core/week.js';
import { weekRule, PAIR_DAYS, BEST_DAYS, RANK_DAYS } from '../js/core/weekly.js';

const num = dk => Math.round(Date.UTC(+dk.slice(1, 5), +dk.slice(5, 7) - 1, +dk.slice(7, 9)) / 864e5);
const key = n => { const d = new Date(n * 864e5), p = x => String(x).padStart(2, '0'); return `d${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`; };
const plus = (dk, n) => key(num(dk) + n);
const MON_DEC_28 = 'd20261228';
/** BREACH P4b — the owner's go-live (docs/games/plan.md "BREACH — P4b") */
const GO_LIVE = 'd20261221';
/** the owner's /admin go-lives (progress/dlive — THE DROP's + JAYWALK's rows ship OFF, opened by a schedule): a fixed past day */
const SCHED = Object.freeze({ drop: { from: 'd20261101' }, jaywalk: { from: 'd20261101' } });
/** a rows list with BREACH's row as P4b will ship it (OFF, liveFrom = its switch day — order 5, HIGH RISE's slot) */
const withBreach = (from, rows = dailyRows()) => [...rows.filter(r => r.id !== 'breach'), { id: 'breach', name: 'BREACH', order: 5, on: false, ...(from ? { liveFrom: from } : {}) }];
/** the games of one pair on a day — the OLD schedule before its switch, the pair's ONE game from it (what liveFor answers for the pair) */
const gamesOn = (p, day, rows) => (switchedOn(p, day) ? [altGame(p, day)] : oldGamesOn(p, day, rows, SCHED));
/** a whole day's set the way api/_lib/dailies.js#liveFor builds it (each row open by its own go-live; the old pairs by their members; the alternation) */
const daySet = (day, rows, pairs) => {
  const R = id => rows.find(r => r.id === id) || null, isLive = id => !!R(id) && rowOpenOn(R(id), SCHED[id], day);
  return rows.filter(r => isLive(r.id) && playsOn(r, day, pairLiveIn(r, isLive, rows), altPairsLive(isLive, pairs))).map(r => r.id);   // (THE PAIRS SWITCH: only the pairs whose two games are live — liveFor's)
};
/** the OLD day set (no alternation) — what every day was before P4a */
const oldDaySet = (day, rows) => {
  const R = id => rows.find(r => r.id === id) || null, isLive = id => rowOpenOn(R(id), SCHED[id], day);
  return rows.filter(r => isLive(r.id) && onItsDay(r, day, pairLiveIn(r, isLive, rows))).map(r => r.id);
};

test('THE CONFIG: ONE RULE FOR EVERY PAIR — BREACH / HIGH RISE + GLOW WORDS / COAST CLEAR + SIDEWAYS / THE DROP, all from MON DEC 21 2026 (BREACH · GLOW WORDS · SIDEWAYS first); BORDERLINE / JAYWALK from MON DEC 28', () => {
  assert.equal(ALT_PAIRS.length, 4);
  assert.equal(PAIRS_SWITCH, GO_LIVE, 'ONE RULE FOR EVERY PAIR (the owner, Dec 20 5:33 pm): Mon Dec 21 2026');
  assert.equal(PAIRS_SWITCH, BREACH_SWITCH, 'ONE value');
  for (const p of ALT_PAIRS) assert.equal(p.from, p.first === 'borderline' ? MON_DEC_28 : GO_LIVE, `${p.games}: from its Monday`);
  // BORDERLINE DAILY B (the owner, Dec 24): the fourth pair, its day = the row's own liveFrom, ONE value
  assert.equal(BORDERLINE_SWITCH, MON_DEC_28); assert.equal(dailyRow('borderline').liveFrom, BORDERLINE_SWITCH); assert.equal(altPairOf('jaywalk').from, BORDERLINE_SWITCH);
  assert.equal(new Date(num(PAIRS_SWITCH) * 864e5).getUTCDay(), 1, 'a Monday');
  for (const [a, b] of [['glow', 'coastclear'], ['sideways', 'drop'], ['borderline', 'jaywalk']]) {
    const q = altPairOf(a);
    assert.deepEqual([...q.games], [a, b], `${a} / ${b}: one pair`); assert.equal(altPairOf(b), q); assert.equal(q.from, a === 'borderline' ? BORDERLINE_SWITCH : PAIRS_SWITCH); assert.equal(q.first, a, `${a} plays first`);
    assert.ok(dailyRow(a) && dailyRow(b), 'the real rows\' ids'); assert.equal(dailyRow(a).order, dailyRow(b).order, 'one slot');
  }
  for (const p of ALT_PAIRS) assert.deepEqual(pairProblems(p), [], JSON.stringify(p));
  const p = altPairOf('breach');
  assert.deepEqual([...p.games], ['breach', 'highrise']); assert.equal(p.first, 'breach');
  assert.equal(p.from, BREACH_SWITCH, 'the pair reads THE ONE VALUE');
  assert.equal(BREACH_SWITCH, GO_LIVE, 'P4b: BREACH goes live on Mon Dec 21 2026 (the owner, Dec 20)');
  assert.equal(altPairOf('highrise'), p); assert.equal(altPairOf('password'), null, 'a daily outside every pair');
  assert.equal(awaitsSwitch('breach'), false, 'the switch is set: BREACH is live by its row'); assert.equal(awaitsSwitch('highrise'), false);
  assert.equal(awaitsSwitch('breach', [{ games: ['breach', 'highrise'], from: null, first: 'breach' }]), true, 'an UNSET switch: /admin can never schedule BREACH before it');
  assert.deepEqual(switchProblems([altPairOf('breach')]), [], 'BREACH\'s switch: no back-to-back (its rows alone — no /admin schedule needed)');
  // (THE PAIRS SWITCH's two need the owner's /admin go-live of THE DROP (SCHED — its row ships OFF): without it THE DROP is not live, SIDEWAYS
  //  plays every day — the check below, on the real schedule, is the one that holds)
  // THE GUARDS for whoever sets a switch (P4b for BREACH, the dailies chat for theirs): every real switch clean on the real rows + the owner's
  // go-lives; BREACH's a MONDAY (the owner: "BREACH starts on a Monday") with its row's liveFrom the same day
  assert.deepEqual(switchProblems(ALT_PAIRS, dailyRows(), SCHED), [], 'every configured switch: no back-to-back');
  if (BREACH_SWITCH) {
    assert.equal(new Date(num(BREACH_SWITCH) * 864e5).getUTCDay(), 1, 'BREACH_SWITCH is a Monday');
    assert.equal(dailyRow('breach').liveFrom, BREACH_SWITCH, 'BREACH goes live ON its switch day');
  }
  // a bad pair is named
  assert.ok(pairProblems({ games: ['a1', 'a1'], first: 'a1', from: null }).length);
  assert.ok(pairProblems({ games: ['aa', 'bb'], first: 'cc', from: null }).length);
  assert.ok(pairProblems({ games: ['aa', 'bb'], first: 'aa', from: '2026-12-28' }).length);
});

test('THE RULE: from the switch day the pair alternates by day number — `first` on the switch day, never one game two days running; null before', () => {
  const p = { games: ['breach', 'highrise'], from: MON_DEC_28, first: 'breach' };
  assert.equal(altGame(p, dayBefore(MON_DEC_28)), null, 'the day before: the old schedule rules');
  assert.equal(altPlays('breach', 'd20261227', [p]), null); assert.equal(altPlays('highrise', 'd20261227', [p]), null);
  let prev = null;
  for (let i = 0; i < 800; i++) {
    const d = plus(MON_DEC_28, i), g = altGame(p, d);
    assert.equal(g, i % 2 ? 'highrise' : 'breach', `${d}`);
    assert.notEqual(g, prev, `${d}: never two days running`);
    assert.equal(altPlays('breach', d, [p]), g === 'breach'); assert.equal(altPlays('highrise', d, [p]), g === 'highrise');
    prev = g;
  }
  // the owner's note: after the first week the weekday shifts (Mon, Wed, Fri, Sun, Tue, Thu, Sat, Mon …)
  const wd = Array.from({ length: 8 }, (_, i) => new Date(num(plus(MON_DEC_28, 2 * i)) * 864e5).getUTCDay());
  assert.deepEqual(wd, [1, 3, 5, 0, 2, 4, 6, 1]);
  // the other order
  assert.equal(altGame({ ...p, first: 'highrise' }, MON_DEC_28), 'highrise');
  // a game outside every pair: never touched
  assert.equal(altPlays('password', MON_DEC_28, [p]), null);
  assert.deepEqual(altPairsOn('d20261227', [p]), []); assert.deepEqual(altPairsOn(MON_DEC_28, [p]), [['breach', 'highrise']]);
});

test('NO BACK-TO-BACK ACROSS ANY SWITCH — BREACH / HIGH RISE (HIGH RISE daily, then Monday BREACH) + the dailies chat\'s two pairs on Mon Dec 28', () => {
  // BREACH's go-live Monday as P4b will set it (its row's liveFrom = the same day): Sunday HIGH RISE → Monday BREACH → Tuesday HIGH RISE …
  const B = { games: ['breach', 'highrise'], from: MON_DEC_28, first: 'breach' }, rows = withBreach(MON_DEC_28);
  assert.deepEqual(oldGamesOn(B, 'd20261227', rows, SCHED), ['highrise'], 'Sunday: HIGH RISE (daily), BREACH not live yet');
  assert.equal(switchClash(B, oldGamesOn(B, 'd20261227', rows, SCHED)), '');
  // the dailies chat's pairs (their pass, from Mon Dec 28): the switch day's game must be the one the old weekdays did NOT play on Sunday
  const BL = altPairOf('borderline'), CG = { games: ['coastclear', 'glow'], from: MON_DEC_28, first: 'glow' }, DS = { games: ['drop', 'sideways'], from: MON_DEC_28, first: 'sideways' };
  assert.deepEqual(oldGamesOn(CG, 'd20261227', rows, SCHED), ['coastclear'], 'Sun Dec 27: COAST CLEAR\'s weekday');
  assert.deepEqual(oldGamesOn(DS, 'd20261227', rows, SCHED), ['drop'], 'Sun Dec 27: THE DROP\'s weekday');
  assert.deepEqual(switchProblems([B, CG, DS], rows, SCHED), [], 'every switch clean');
  // THE CHECK BITES: the wrong `first` is a back-to-back, named
  assert.equal(switchProblems([{ ...CG, first: 'coastclear' }], rows, SCHED).length, 1, 'COAST CLEAR on Sunday AND Monday');
  assert.equal(switchProblems([{ ...DS, first: 'drop' }], rows, SCHED).length, 1, 'THE DROP on Sunday AND Monday');
  assert.equal(switchProblems([{ ...B, first: 'highrise' }], rows, SCHED).length, 1, 'HIGH RISE on Sunday AND Monday');
  // EVERY pair, the day before its switch through 120 days after: one game a day, never the same game two days running
  for (const p of [B, CG, DS, BL]) {
    let prev = gamesOn(p, dayBefore(p.from), rows);
    for (let i = 0; i <= 120; i++) {
      const d = plus(p.from, i), g = gamesOn(p, d, rows);
      assert.equal(g.length, 1, `${p.games}: one game on ${d}`);
      assert.ok(!prev.includes(g[0]), `${p.games}: ${g[0]} two days running (${dayBefore(d)} → ${d})`);
      prev = g;
    }
  }
  // the WHOLE day's set with all three switched: the count never changes (six a day), each slot one game
  for (let i = -3; i < 30; i++) {
    const d = plus(MON_DEC_28, i), S = daySet(d, rows, [B, CG, DS, BL]);
    assert.equal(S.length, 6, `${d}: six dailies — ${S}`);
    if (i >= 0) assert.equal(+S.includes('breach') + +S.includes('highrise'), 1, `${d}: BREACH or HIGH RISE`);
    else assert.ok(S.includes('highrise') && !S.includes('breach'), `${d}: before the switch HIGH RISE every day, no BREACH`);
  }
});

test('ONE RULE FOR EVERY PAIR — THE REAL SWITCH, from the rows: Sun Dec 20 played COAST CLEAR + THE DROP (+ HIGH RISE) on the old schedule, so Mon Dec 21\'s firsts never repeat a game', () => {
  const rows = dailyRows(), SUN = dayBefore(GO_LIVE);
  assert.equal(SUN, 'd20261220');
  assert.deepEqual(oldGamesOn(altPairOf('glow'), SUN, rows, SCHED), ['coastclear'], 'Sun Dec 20: COAST CLEAR\'s weekday');
  assert.deepEqual(oldGamesOn(altPairOf('sideways'), SUN, rows, SCHED), ['drop'], 'Sun Dec 20: THE DROP\'s weekday');
  assert.deepEqual(oldGamesOn(altPairOf('breach'), SUN, rows, SCHED), ['highrise'], 'Sun Dec 20: HIGH RISE (daily), BREACH not live yet');
  for (const p of ALT_PAIRS) assert.equal(switchClash(p, oldGamesOn(p, SUN, rows, SCHED)), '', `${p.games}: no back-to-back`);
  assert.deepEqual(switchProblems(ALT_PAIRS, rows, SCHED), [], 'the real switches, from the rows');
  // the wrong firsts WOULD be a back-to-back (the check bites on the real rows)
  assert.equal(switchProblems([{ ...altPairOf('glow'), first: 'coastclear' }], rows, SCHED).length, 1);
  assert.equal(switchProblems([{ ...altPairOf('sideways'), first: 'drop' }], rows, SCHED).length, 1);
});

test('THE GO-LIVE (P4b) + ONE RULE FOR EVERY PAIR — THE GOLDEN CHECK: every day BEFORE Mon Dec 21 = the old rule\'s set; from it every pair alternates (BORDERLINE / JAYWALK from Mon Dec 28), every daily outside them as it was', () => {
  const rows = dailyRows();
  const from = turnDay(Date.now()), days = new Set([MON_DEC_28, 'd20261220', GO_LIVE, 'd20261222', 'd20261227', 'd20261229']);
  for (let i = -14; i < 120; i++) days.add(plus(from, i));
  for (let i = -30; i < 0; i++) days.add(plus(GO_LIVE, i));
  for (const d of days) {
    const S = daySet(d, rows, ALT_PAIRS), O = oldDaySet(d, rows);
    if (d < GO_LIVE) { assert.deepEqual(S, O, `${d}: the same set`); assert.ok(!S.includes('breach') && (d < dailyRow('highrise').liveFrom || S.includes('highrise')), `${d}: before the go-live HIGH RISE (once live), no BREACH`); continue; }
    const g = (num(d) - num(GO_LIVE)) % 2 ? 'highrise' : 'breach';
    assert.ok(S.includes(g) && !S.includes(g === 'breach' ? 'highrise' : 'breach'), `${d}: ${g} alone of the pair`);
    const PAIRED = ['breach', 'highrise', 'glow', 'coastclear', 'sideways', 'drop', 'borderline', 'jaywalk'], rest = X => X.filter(x => !PAIRED.includes(x));
    // (ONE RULE FOR EVERY PAIR: from Mon Dec 21 each weekday pair = its ONE game of the day — GLOW WORDS / SIDEWAYS on the even days from the switch)
    const k = (num(d) - num(GO_LIVE)) % 2;
    for (const [a, b] of [['glow', 'coastclear'], ['sideways', 'drop']]) { const on = k ? b : a, off = k ? a : b; assert.ok(S.includes(on) && !S.includes(off), `${d}: ${on} alone of ${a} / ${b}`); }
    // (BORDERLINE DAILY B: JAYWALK every day until Mon Dec 28, then BORDERLINE first, one of the two a day)
    const m = d >= MON_DEC_28 && !((num(d) - num(MON_DEC_28)) % 2); assert.deepEqual([S.includes('borderline'), S.includes('jaywalk')], [m, !m], `${d}: BORDERLINE or JAYWALK, never both, never neither`);
    assert.deepEqual(rest(S), rest(O), `${d}: every daily outside the pairs as it was`);
    assert.equal(S.length, O.length - (O.includes('glow') && O.includes('coastclear') ? 1 : 0) - (O.includes('sideways') && O.includes('drop') ? 1 : 0) - (O.includes('breach') && O.includes('highrise') ? 1 : 0) - (O.includes('borderline') && O.includes('jaywalk') ? 1 : 0), `${d}: one game a slot — the count as it was`);
  }
  // Mon Dec 21 — THE SWITCH's first day for all three: BREACH + GLOW WORDS + SIDEWAYS (the firsts); Tue Dec 22: HIGH RISE + COAST CLEAR + THE DROP
  const S = daySet(GO_LIVE, rows, ALT_PAIRS);
  for (const id of ['breach', 'glow', 'sideways']) assert.ok(S.includes(id), `Mon Dec 21: ${id}`);
  for (const id of ['highrise', 'coastclear', 'drop']) assert.ok(!S.includes(id), `Mon Dec 21: no ${id}`);
  const T = daySet('d20261222', rows, ALT_PAIRS);
  for (const id of ['highrise', 'coastclear', 'drop']) assert.ok(T.includes(id), `Tue Dec 22: ${id}`);
  for (const id of ['breach', 'glow', 'sideways']) assert.ok(!T.includes(id), `Tue Dec 22: no ${id}`);
  // BREACH's switch set later never moves a day BEFORE it
  const B = [{ games: ['breach', 'highrise'], from: MON_DEC_28, first: 'breach' }], rowsB = withBreach(MON_DEC_28);
  for (let i = -40; i < 0; i++) { const d = plus(MON_DEC_28, i); assert.deepEqual(daySet(d, rowsB, B), oldDaySet(d, rowsB), `${d}: before the switch, as it was`); }
  // a row the pair doesn't name: playsOn = the old rule alone
  for (const d of days) for (const r of rows) {
    const g = switchedOn(B[0], d) && B[0].games.includes(r.id) ? altGame(B[0], d) : null;
    assert.equal(playsOn(r, d, false, B), g == null ? onItsDay(r, d, false) : g === r.id, `${r.id} on ${d}`);
  }
});

test('THE NEXT BREACH — the countdown helper: the next day the game plays, strictly after today, its 4 am turn (the server\'s clock); null while unset', () => {
  assert.equal(nextAltDay('breach', Date.now(), [{ games: ['breach', 'highrise'], from: null, first: 'breach' }]), null, 'no switch: no next BREACH');
  // P4b — the real switch: Sun Dec 20 → Mon Dec 21 (the go-live) · on it → Wed Dec 23 · Tue → Wed
  assert.equal(nextAltDay('breach', turnAt('d20261220') + 8 * 3600e3).day, GO_LIVE);
  assert.equal(nextAltDay('breach', turnAt(GO_LIVE) + 3600e3).day, 'd20261223');
  assert.equal(nextAltDay('breach', turnAt('d20261222') + 3600e3).day, 'd20261223');
  assert.equal(nextAltDay('highrise', turnAt(GO_LIVE) + 3600e3).day, 'd20261222');
  const P = [{ games: ['breach', 'highrise'], from: MON_DEC_28, first: 'breach' }];
  const at = dk => turnAt(dk), h = 3600e3;
  // before the switch: the switch day itself
  assert.deepEqual(nextAltDay('breach', at('d20261220') + 8 * h, P), { day: MON_DEC_28, at: at(MON_DEC_28), reset: at('d20261221') });
  assert.equal(nextAltDay('highrise', at('d20261220') + 8 * h, P).day, 'd20261229', 'HIGH RISE: its first day UNDER the rule');
  // ON a BREACH day (its locked screen): two days on — and the 4 am line both sides
  assert.equal(nextAltDay('breach', at(MON_DEC_28) + 1, P).day, 'd20261230');
  assert.equal(nextAltDay('breach', at('d20261229') - 1, P).day, 'd20261230', '3:59:59 am on Tue: still Monday\'s day → Wednesday');
  assert.equal(nextAltDay('breach', at('d20261229'), P).day, 'd20261230', '4:00 am Tue: Tuesday\'s day → Wednesday');
  assert.equal(nextAltDay('breach', at('d20261230'), P).day, 'd20270101', 'a BREACH day → the one after next');
  const n = nextAltDay('breach', at(MON_DEC_28) + 5 * h, P);
  assert.equal(n.at - (at(MON_DEC_28) + 5 * h) <= 48 * h, true, 'never more than 48 h away');
  assert.equal(n.reset, at('d20261229'), 'the reset: the next 4 am');
  assert.equal(nextAltDay('password', at(MON_DEC_28), P), null, 'unpaired: null');
});

test('THE WEEK: a pair\'s games take the pair\'s 3 / 2 from their switch week — no switch, no change (HIGH RISE keeps 5 / 3)', () => {
  assert.equal(altWeek('breach'), 'w20261221'); assert.equal(altWeek('highrise'), 'w20261221', 'P4b: the go-live week');
  assert.deepEqual(weekRule('highrise', 'w20261214'), { best: BEST_DAYS, rank: RANK_DAYS }, 'the week before the go-live: unchanged');
  assert.deepEqual(weekRule('highrise', 'w20261221'), PAIR_DAYS, 'from the go-live week: the pair\'s 3 / 2');
  assert.deepEqual(weekRule('breach', 'w20270104'), PAIR_DAYS);
  const P = [{ games: ['breach', 'highrise'], from: MON_DEC_28, first: 'breach' }];
  assert.equal(altWeek('highrise', P), 'w20261228');
  assert.equal(altWeek('breach', [{ ...P[0], from: 'd20261230' }]), 'w20261228', 'a Wednesday switch → its Monday');
  assert.deepEqual(PAIR_DAYS, { best: 3, rank: 2 });
});

test('the day helpers', () => {
  assert.equal(dayBefore('d20270101'), 'd20261231'); assert.equal(dayAfter('d20261231'), 'd20270101');
  assert.equal(dayAfter('d20280228'), 'd20280229', 'a leap day');
  assert.equal(switchClash({ games: ['aa', 'bb'], from: null, first: 'aa' }, ['aa']), '', 'no switch, no clash');
});

test('ONE RULE FOR EVERY PAIR — WHO PLAYS, Sat Dec 19 → Tue Dec 29 (the real rows + config): the table, checked day by day; never a game two days running from the switch', () => {
  const rows = dailyRows();
  // (Sat Dec 19 + Sun Dec 20 = the OLD weekdays: GLOW WORDS Tue · Thu · Sat, COAST CLEAR Sun · Mon · Wed · Fri; THE DROP Sun · Tue · Thu · Sat, SIDEWAYS
  //  Mon · Wed · Fri; HIGH RISE every day, BREACH not live — then from Mon Dec 21 the ONE rule for all three pairs, the firsts BREACH · GLOW · SIDEWAYS)
  const TABLE = {
    d20261219: ['glow', 'drop', 'highrise'],          // Sat — old weekdays
    d20261220: ['coastclear', 'drop', 'highrise'],    // Sun — old weekdays (COAST CLEAR + THE DROP — the switch day's firsts are the OTHER two)
    d20261221: ['glow', 'sideways', 'breach'],        // Mon — THE SWITCH: GLOW WORDS + SIDEWAYS + BREACH first
    d20261222: ['coastclear', 'drop', 'highrise'],
    d20261223: ['glow', 'sideways', 'breach'],
    d20261224: ['coastclear', 'drop', 'highrise'],
    d20261225: ['glow', 'sideways', 'breach'],
    d20261226: ['coastclear', 'drop', 'highrise'],
    d20261227: ['glow', 'sideways', 'breach'],        // Sun — no weekday any more
    d20261228: ['coastclear', 'drop', 'highrise'],
    d20261229: ['glow', 'sideways', 'breach'],
  };
  const PAIRS = [['glow', 'coastclear'], ['sideways', 'drop'], ['breach', 'highrise']];
  let prev = null;
  for (const [d, want] of Object.entries(TABLE)) {
    const S = daySet(d, rows, ALT_PAIRS);
    const got = PAIRS.map(P => { const on = P.filter(id => S.includes(id)); assert.equal(on.length, 1, `${d}: exactly one of ${P} (${on})`); return on[0]; });
    assert.deepEqual(got, want, `${d}: ${got.join(' · ')}`);
    // (the OLD weekdays repeat across a weekend — THE DROP Sat + Sun, COAST CLEAR Sun + Mon: from the switch day on, never)
    if (prev && d >= GO_LIVE) for (const g of got) assert.ok(!prev.includes(g), `${g} on ${dayBefore(d)} AND ${d}`);
    prev = got;
  }
  assert.deepEqual(switchProblems(ALT_PAIRS, rows, SCHED), [], 'the real switches: no back-to-back');
  // the server's `today` names the pairs + the week help says TAKE TURNS from the switch (the phone reads the same module)
  assert.deepEqual(altPairsOn('d20261220'), [], 'Sun Dec 20: the old weekdays');
  assert.deepEqual(altPairsOn(GO_LIVE), [['breach', 'highrise'], ['glow', 'coastclear'], ['sideways', 'drop']], 'Mon Dec 21: all three');
  // the pair boards from the switch week: best 3 days, 2 to be ranked — for all six games (weekly.js#weekRule reads altWeek)
  for (const id of ['breach', 'highrise', 'glow', 'coastclear', 'sideways', 'drop']) {
    assert.equal(altWeek(id), 'w20261221', `${id}: the switch week`);
    assert.deepEqual(weekRule(id, 'w20261221'), PAIR_DAYS, `${id}: 3 / 2 from the week of Dec 21`);
  }
});

test('THE PAIRS SWITCH — a pair alternates only while BOTH its games are live: one game off (unregistered, paused, before its go-live) → the other plays EVERY day (never an empty slot every other day)', () => {
  const rows = dailyRows();
  // (the cloud's /api test registers COAST CLEAR without GLOW WORDS: Wed Dec 30 is GLOW WORDS' day by the rule — COAST CLEAR must still play)
  const noGlow = rows.filter(r => r.id !== 'glow'), noDrop = SCHED_NO_DROP;
  for (let i = 0; i < 14; i++) {
    const d = plus(MON_DEC_28, i);
    assert.ok(daySet(d, noGlow, ALT_PAIRS).includes('coastclear'), `${d}: GLOW WORDS not live → COAST CLEAR every day`);
    const R = id => rows.find(r => r.id === id) || null, isLive = id => !!R(id) && rowOpenOn(R(id), noDrop[id], d);
    assert.ok(rows.filter(r => isLive(r.id) && playsOn(r, d, pairLiveIn(r, isLive, rows), altPairsLive(isLive))).some(r => r.id === 'sideways'), `${d}: THE DROP not opened → SIDEWAYS every day`);
  }
  assert.deepEqual(altPairsLive(id => id !== 'drop').map(p => p.games.join('/')), ['breach/highrise', 'glow/coastclear', 'borderline/jaywalk'], 'the pairs in force: both games live');
  // (BORDERLINE DAILY B: were JAYWALK not opened, BORDERLINE plays every day from its go-live)
  assert.ok(!altPairsLive(id => id !== 'jaywalk').some(p => p.games.includes('borderline')));
});
const SCHED_NO_DROP = Object.freeze({ jaywalk: { from: 'd20261101' } });
