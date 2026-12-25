// THE ALTERNATING PAIRS (BREACH P4a — the owner, Dec 19–20; docs/games/plan.md "BREACH — P4a"; docs/progression.md "THE ALTERNATING PAIRS"):
// PURE, ONE source of truth for the phone + the server (js/core/daily.js re-exports it; api/_lib/dailies.js#liveFor reads it).
//   A PAIR = { games: [a, b], from: its SWITCH DAY ('dYYYYMMDD' — a day key on THE ONE DAY LINE, 4 am New York) | null, first: the game that
//   plays ON the switch day }. From the switch day on the pair ALTERNATES by the day's number — one game a day, never the same game two days
//   in a row (days since the switch: even → `first`, odd → the other). BEFORE its switch (or with none set) the pair keeps its OLD schedule
//   (core/daily.js — a row's `days` weekdays, or every day once live): this module then answers null and changes nothing.
//   THE SWITCH NEVER MAKES A BACK-TO-BACK: the game that plays on the switch day must not have played the day before under the old schedule
//   (tests/alt-pairs.test.mjs proves it for every pair with a switch, from the rows themselves).
// It imports only js/core/week.js (the day line), so the BREACH lab's countdown can read it without growing its graph (P4b).
import { DAILIES } from '../config.js';
import { turnAt, turnDay } from './week.js';

/** BREACH's SWITCH DAY — ONE config value: BREACH's go-live MONDAY ('dYYYYMMDD'). P4b (the owner, Dec 20): MONDAY DEC 21 2026 — BREACH plays on
 *  it, then BREACH / HIGH RISE strictly alternate (HIGH RISE daily until then). BREACH's row's `liveFrom` (js/config.js) is the same day
 *  (tests/alt-pairs.test.mjs). Before P4b it was null (BREACH dormant). */
export const BREACH_SWITCH = 'd20261221';

/** THE PAIRS SWITCH — ONE RULE FOR EVERY PAIR (the owner, Dec 20 5:33 pm — "one rule for everything"; docs/games/plan.md "THE DAILIES — ONE RULE
 *  FOR EVERY PAIR"): COAST CLEAR / GLOW WORDS + THE DROP / SIDEWAYS leave their weekday `days` for the every-other-day rule on the SAME day as
 *  BREACH / HIGH RISE — MON DEC 21 2026, GLOW WORDS + SIDEWAYS first (Sun Dec 20 played COAST CLEAR + THE DROP on the old weekdays: no
 *  back-to-back — tests/alt-pairs.test.mjs). ONE value: BREACH_SWITCH. (It was Mon Dec 28 from the 11 am call until 5:33 pm Dec 20.) */
export const PAIRS_SWITCH = BREACH_SWITCH;

/** BORDERLINE's SWITCH DAY (BORDERLINE DAILY B — the owner, Dec 24): MON DEC 28 2026, 4 am New York — ONE value, its row's `liveFrom`
 *  (js/config.js): the pair, the console notice (js/ui/notice.js) + the first day of its looks (js/games/borderline/look.js) all read it. JAYWALK plays Sun
 *  Dec 27 + Tue Dec 29: no back-to-back. */
export const BORDERLINE_SWITCH = (DAILIES.find(d => d.id === 'borderline') || {}).liveFrom || null;

/** every alternating pair — ONE source for the phone + the server (from its switch day its ONE game a day replaces the old weekdays) */
export const ALT_PAIRS = Object.freeze([
  Object.freeze({ games: Object.freeze(['breach', 'highrise']), from: BREACH_SWITCH, first: 'breach' }),
  Object.freeze({ games: Object.freeze(['glow', 'coastclear']), from: PAIRS_SWITCH, first: 'glow' }),
  Object.freeze({ games: Object.freeze(['sideways', 'drop']), from: PAIRS_SWITCH, first: 'sideways' }),
  Object.freeze({ games: Object.freeze(['borderline', 'jaywalk']), from: BORDERLINE_SWITCH, first: 'borderline' }),
]);

const K = /^d\d{8}$/;
const num = dk => Math.round(Date.UTC(+dk.slice(1, 5), +dk.slice(5, 7) - 1, +dk.slice(7, 9)) / 864e5);
const key = n => { const d = new Date(n * 864e5), p = x => String(x).padStart(2, '0'); return `d${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`; };
/** the day before / after a day key */
export const dayBefore = dk => key(num(dk) - 1);
export const dayAfter = dk => key(num(dk) + 1);

/** what's wrong with a pair ([] = fine): two different ids, `first` one of them, `from` a day key or null */
export function pairProblems(p) {
  const out = [];
  if (!p || !Array.isArray(p.games) || p.games.length !== 2) return ['a pair is exactly two games'];
  const [a, b] = p.games;
  if (!/^[a-z0-9-]{2,16}$/.test(String(a)) || !/^[a-z0-9-]{2,16}$/.test(String(b)) || a === b) out.push('two different game ids');
  if (!p.games.includes(p.first)) out.push('`first` must be one of the two');
  if (p.from != null && !K.test(String(p.from))) out.push('`from` must be a day key (dYYYYMMDD) or null');
  return out;
}
/** the pair a game belongs to (or null) */
export const altPairOf = (id, pairs = ALT_PAIRS) => (pairs || []).find(p => p && Array.isArray(p.games) && p.games.includes(String(id))) || null;
/** is the pair's rule in force on `day`? (a switch set, and the day on or after it) */
export const switchedOn = (p, day) => !!(p && K.test(String(p.from || '')) && K.test(String(day || '')) && String(day) >= String(p.from));
/** the ONE game the pair plays on `day` — null before its switch (the old schedule rules there) */
export function altGame(p, day) {
  if (!switchedOn(p, day)) return null;
  const i = p.games.indexOf(p.first), d = num(String(day)) - num(String(p.from));
  return p.games[(i + (d % 2)) % 2];
}
/** does `id` play on `day` by its pair? true / false — or null: not paired, or before its switch (the old schedule decides) */
export function altPlays(id, day, pairs = ALT_PAIRS) {
  const g = altGame(altPairOf(id, pairs), day);
  return g == null ? null : g === String(id);
}
/** the pairs whose rule is in force on `day` → [[a, b], …] (`today`'s `pairs` — the week help names each) */
export const altPairsOn = (day, pairs = ALT_PAIRS) => (pairs || []).filter(p => switchedOn(p, day)).map(p => [...p.games]);
/** the week a pair's rule starts in (its switch day's Monday-week key 'wYYYYMMDD') — null with no switch (core/weekly.js#weekRule: its 3 / 2 from there) */
export function altWeek(id, pairs = ALT_PAIRS) {
  const p = altPairOf(id, pairs);
  if (!p || !K.test(String(p.from || ''))) return null;
  const n = num(String(p.from)), dow = (new Date(n * 864e5).getUTCDay() + 6) % 7;
  return `w${key(n - dow).slice(1)}`;
}
/**
 * THE NEXT DAY a game plays by its pair, strictly after the day of `now` (BREACH's countdown on a locked screen: the next BREACH day's open, on
 * the SERVER's clock — the caller passes serverNow()) → { day, at (its 4 am turn, ms), reset (the next daily reset after `now`, ms) } | null
 * (not paired, or no switch set yet). Before the switch: its first day on / after the switch.
 */
export function nextAltDay(id, now, pairs = ALT_PAIRS) {
  const p = altPairOf(id, pairs);
  if (!p || !K.test(String(p.from || ''))) return null;
  const today = num(turnDay(now));
  let d = Math.max(today + 1, num(String(p.from)));
  if (altGame(p, key(d)) !== String(id)) d += 1;
  return { day: key(d), at: turnAt(key(d)), reset: turnAt(key(today + 1)) };
}
/** THE SWITCH's CHECK (PURE): `before` = the games of this pair that played the day before its switch under the OLD schedule → '' (fine) or why
 *  not (the same game would play two days in a row) */
export function switchClash(p, before) {
  if (!p || !K.test(String(p.from || ''))) return '';
  return (before || []).includes(p.first) ? `${p.first} would play on ${dayBefore(p.from)} AND on the switch day ${p.from}` : '';
}
