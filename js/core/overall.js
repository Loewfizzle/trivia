// BOARD 2.0 A — THE OVERALL BOARDS' VALUES (PURE — the server's api/_lib/lb.js#overallPaths writes them; the tests read them without
// firebase-admin): a player's stats (pstats/{pid}) → each overall board's sort value for ALL TIME and its WEEKS (null = not on it).
//   xp            — THE OVERALL BOARD: ALL TIME = the total XP (the level order) · a week = the XP earned that week (pstats.xw)
//   daily · daily-<game> — DAILY POINTS (core/daily-points.js): a week = THE RACE's one rule (core/weekly.js#raceTotal — the BEST 5 DAYS from
//   w20261130, the sum of the days before; a daily's own board: the same over its own points) · ALL TIME = the average a day × 100, from MIN_DAYS
//   (a daily's own board: over the days THAT daily was on — core/daily-days.js; `daily`: every day)
import { weekXp } from './progress.js';
import { weekKey } from './week.js';
import { POINT_DAILIES, pointsValues } from './daily-points.js';
import { raceTotal } from './weekly.js';
import { daysOn } from './daily-days.js';

/** → { [board]: { all, week (this week's), weeks: { [wk]: v }, avg?, days? } } (sort values; null = off that board) */
export function overallValues(stats, now) {
  const s = stats || {}, pos = v => (v > 0 ? v : null), wk = weekKey(now);
  const xw = s.xw && s.xw.x > 0 ? { [s.xw.wk]: s.xw.x } : {};
  if (s.xw && s.xw.p && s.xw.p.wk && s.xw.p.x > 0) xw[s.xw.p.wk] = s.xw.p.x;   // (THE ONE DAY LINE: the week before, kept for a late payment)
  const out = { xp: { all: pos(s.xp || 0), week: pos(weekXp(s, now)), weeks: xw } };
  for (const g of [null, ...POINT_DAILIES]) {
    const v = g ? pointsValues(s.dp, g, (from, to) => daysOn(g, from, to)) : pointsValues(s.dp);
    for (const w of Object.keys(v.weeks)) { const t = raceTotal(s.dp, w, g).t; if (t > 0) v.weeks[w] = t; }
    out[g ? `daily-${g}` : 'daily'] = { all: v.all, week: v.weeks[wk] || null, weeks: v.weeks, avg: v.avg, days: v.days };
  }
  return out;
}
