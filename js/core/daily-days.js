// BEN'S ANSWERS (the owner, Dec 21 — docs/games/plan.md; docs/progression.md "THE BOARDS") — THE DAYS A DAILY WAS ON (PURE — the server's
// core/overall.js reads it): one daily's ALL TIME average counts a skipped day as 0 only when that daily was ON that day, by the schedule that
// applied on THAT date — every day, then its pair's old weekdays (from the day BOTH games of the pair were live), then every other day from the
// pair's switch (core/alt-pairs.js). Never the days its pair's other game played: half of a perfect player's average was gone.
// The dates come from the rows themselves (config.js#DAILIES `days` + `liveFrom`, ALT_PAIRS `from`): never change a past one. A row that went live
// by /admin's schedule (THE DROP, JAYWALK) counts as live — a player's span starts on a day they PLAYED it. A day the owner paused a daily isn't known.
import { dailyRows, onItsDay, pairLiveIn } from './daily.js';
import { ALT_PAIRS, altPairOf, altPlays } from './alt-pairs.js';
import { dayNum, dayOf } from './streak.js';

/** the days from `from` to `to` (day keys, both counted) on which the daily `id` was on → a number */
export function daysOn(id, from, to, rows = dailyRows(), pairs = ALT_PAIRS) {
  if (!from || !to || from > to) return 0;
  const a = dayNum(from), b = dayNum(to), row = rows.find(r => r.id === id), p = altPairOf(id, pairs);
  const sw = p && p.from ? dayNum(p.from) : Infinity;
  if (!row) return b - a + 1;
  let n = 0;
  // before the switch: day by day on the old schedule
  const live = day => x => { const r = rows.find(y => y.id === x); return !!r && (r.on !== false || !r.liveFrom || r.liveFrom <= day); };
  for (let d = a; d <= Math.min(b, sw - 1); d++) { const k = dayOf(d); if (onItsDay(row, k, pairLiveIn(row, live(k), rows))) n++; }
  // from it: every other day
  const s = Math.max(a, sw);
  if (s <= b) { const N = b - s + 1; n += altPlays(id, dayOf(s), pairs) ? Math.ceil(N / 2) : Math.floor(N / 2); }
  return n;
}
