// THIS WEEK — the tab's words (PURE — js/daily/week-tab.js draws them; tests/weekly.test.mjs)
import { altPairOf, switchedOn } from '../core/alt-pairs.js';   // (THE PAIRS SWITCH: a pair's line by the day's rule — the one source)
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
/** 'w20261117' → "NOV 17 – 23" · across a month "NOV 30 – DEC 6" (its own calendar days — never the phone's zone) */
export function weekLabel(wk) {
  const m = /^w(\d{4})(\d{2})(\d{2})$/.exec(String(wk || ''));
  if (!m) return '';
  const a = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])), b = new Date(a.getTime() + 6 * 864e5);
  return `${MON[a.getUTCMonth()]} ${a.getUTCDate()} – ${a.getUTCMonth() === b.getUTCMonth() ? '' : `${MON[b.getUTCMonth()]} `}${b.getUTCDate()}`;
}
export const RACE_LINE = 'BEST 5 OF 7 DAYS · RESETS MONDAY 4 AM';
/** the "?" sheet (js/daily/week-help.js): *bold* words */
export const WEEK_RULES = Object.freeze([
  'Every daily earns *DAILY POINTS* — 100 for a great run, and a run past it keeps earning.',   // (NO CAP — the owner, Dec 18–19)
  '*PLACE BONUS:* on every daily, every day — *1st +15 · 2nd +10 · 3rd +5* (2nd needs 3 players, 3rd needs 4). It counts in the race only.',   // (THE PLACE BONUS — the owner, Dec 18–19)
  '*THE WEEKLY RACE* adds your *BEST 5 DAYS* of the week — miss two days, you’re still in it.',
  'The week runs *Monday 4 AM to Monday 4 AM* (Eastern).',
  'The top total is crowned *WEEKLY CHAMPION* at 4 AM Monday: the gold card for a week + the announcement over the city.',
  'Every crown is kept — a small crown with your count, forever.',
  'A tie goes to whoever got there first.',
  'Each daily’s weekly board = your *average of your best 5 days* (3 days to be ranked).',
]);
/** GLOW WORDS DAILY A — THE PAIR SCHEDULE's line (shown only while the pair is live: `today`'s `pair`) */
export const PAIR_RULE = '*GLOW WORDS* and *COAST CLEAR* share a day (Tue · Thu · Sat and Mon · Wed · Fri · Sun): each one’s board = your *average of your best 3 days* (2 days to be ranked).';
/** SIDEWAYS DAILY B — the SECOND PAIR's line (shown only while it is live: `today`'s `pairs`) */
export const PAIR_RULE_SW = '*SIDEWAYS* and *PRISM DROP* share a day (Mon · Wed · Fri and Tue · Thu · Sat · Sun): each one’s board = your *average of your best 3 days* (2 days to be ranked).';
/** BREACH P4b — THE ALTERNATING PAIR's line (shown only from its go-live: `today`'s `pairs`) */
export const PAIR_RULE_BR = '*BREACH* and *HIGH RISE* take turns — one of them every day: each one’s board = your *average of your best 3 days* (2 days to be ranked).';
/** THE PAIRS SWITCH (the owner, Dec 20): from MON DEC 28 2026 the two weekday pairs take turns too (js/core/alt-pairs.js — the one source): their lines say so */
export const PAIR_RULE_ALT = '*GLOW WORDS* and *COAST CLEAR* take turns — one of them every day: each one’s board = your *average of your best 3 days* (2 days to be ranked).';
export const PAIR_RULE_SW_ALT = '*SIDEWAYS* and *PRISM DROP* take turns — one of them every day: each one’s board = your *average of your best 3 days* (2 days to be ranked).';
/** the live pairs' lines (PURE): `today`'s `pairs` ([[id, id], …]); an older server's `pair` alone = THE GLOW WORDS PAIR. A pair on the shared
 *  every-other-day rule on `today`'s day (alt-pairs.js#switchedOn — what the server's day set follows) gets its TAKE-TURNS line, never weekdays */
export const pairRules = t => {
  const P = t && Array.isArray(t.pairs) ? t.pairs.flat() : t && t.pair ? ['glow'] : [], alt = id => switchedOn(altPairOf(id), t && t.day);
  return [...(P.includes('glow') ? [alt('glow') ? PAIR_RULE_ALT : PAIR_RULE] : []), ...(P.includes('sideways') ? [alt('sideways') ? PAIR_RULE_SW_ALT : PAIR_RULE_SW] : []), ...(P.includes('breach') ? [PAIR_RULE_BR] : [])];
};
export const KEY_LINE = 'If you lose this account, your points, crowns, cards and streak are gone for good.';
export const SAFE_LINE = 'YOUR ACCOUNT IS SAFE WITH A PASSKEY — KEEP YOUR KEY TOO.';
export const ordOf = n => { const t = n % 100; return `${n}${t >= 11 && t <= 13 ? 'TH' : ['TH', 'ST', 'ND', 'RD'][n % 10] || 'TH'}`; };
/** YOUR place on a closed row (PURE) — under 3 days of that daily: how many of the 3 */
export const youLine = mine => (!mine ? 'NOT PLAYED' : mine.rank ? `YOU ${ordOf(mine.rank)}` : mine.dn ? `YOU ${ofDays(mine.dn, mine.of)}` : 'NOT PLAYED');
export const ofDays = (n, of = 3) => `${n} OF ${of || 3} DAYS`;
const clock = s => { const t = Math.round(s), m = Math.floor(t / 60); return `${m}:${String(t % 60).padStart(2, '0')}`; };
const one = v => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1));
/** a daily's average in its own measure (PURE): guesses · a time · lanes · floors */
export const avgValue = (id, v) => (id === 'password' ? `${one(v)} GUESSES` : id === 'coastclear' || id === 'drop' ? clock(v) : id === 'jaywalk' ? `${one(v)} LANES` : id === 'glow' || id === 'breach' ? `${one(v)} POINTS` : id === 'sideways' ? `${one(v)} CORNERS` : `${one(v)} FLOORS`);
/** a row's line: "AVG 1:42 · 4 DAYS" */
export const avgLine = (id, r) => `AVG ${avgValue(id, r.v)} · ${r.dn} DAYS`;
