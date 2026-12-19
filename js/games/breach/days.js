// BREACH — THE NEXT BREACH (P3 — docs/breach.md "THE LOCKED SCREEN"): PURE. The live countdown under a locked terminal: to the next BREACH
// day's open — the site's own day line (js/core/week.js: 4 am America/New_York wall clock, every day of the year) on BREACH's days
// (Sun · Tue · Thu · Sat — the owner's pair with HIGH RISE, docs/games/plan.md; P4's DAILIES row carries the same `days` and this reads
// it then). The countdown shows only until the NEXT daily reset: past it the day has moved on (P4's ticket drops the locked screen there).
import { turnAt, turnDay } from '../../core/week.js';

/** BREACH's days (0 = Sunday … 6 = Saturday, js/core/daily.js#weekdayOf's count) */
export const DAYS = Object.freeze([0, 2, 4, 6]);
const num = dk => Math.round(Date.UTC(+dk.slice(1, 5), +dk.slice(5, 7) - 1, +dk.slice(7, 9)) / 864e5);
const key = n => { const d = new Date(n * 864e5), p = x => String(x).padStart(2, '0'); return `d${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`; };
const dow = dk => new Date(num(dk) * 864e5).getUTCDay();

/** from an instant: { next: the next BREACH's open (ms), reset: the next daily reset (ms) } */
export function nextBreach(now, days = DAYS) {
  const today = num(turnDay(now)), reset = turnAt(key(today + 1));
  for (let d = 1; d <= 7; d++) if (days.includes(dow(key(today + d)))) return { next: turnAt(key(today + d)), reset };
  return { next: reset, reset };
}
/** THE COUNTDOWN ON THE GLASS (P3b — the owner: the biggest thing on the locked screen): ALWAYS eight characters, HH:MM:SS with the days
 *  counted as hours ('47:12:33' — BREACH's days are never more than 48 h apart), so it spans the glass at one size; '' once the daily
 *  reset has passed `since` */
export function countdownClock(now, since = now, days = DAYS) {
  const { next, reset } = nextBreach(since, days);
  if (now >= reset) return '';
  const s = Math.max(0, Math.ceil((next - now) / 1000)), p = x => String(x).padStart(2, '0');
  return `${p(Math.min(99, Math.floor(s / 3600)))}:${p(Math.floor(s % 3600 / 60))}:${p(s % 60)}`;
}
/** the countdown's text ('2D 04:12:33' · '04:12:33'), or '' once the daily reset has passed `since` (the locked screen's day is over) */
export function countdown(now, since = now, days = DAYS) {
  const { next, reset } = nextBreach(since, days);
  if (now >= reset) return '';
  const s = Math.max(0, Math.ceil((next - now) / 1000)), d = Math.floor(s / 86400), p = x => String(x).padStart(2, '0');
  const hms = `${p(Math.floor(s % 86400 / 3600))}:${p(Math.floor(s % 3600 / 60))}:${p(s % 60)}`;
  return d ? `${d}D ${hms}` : hms;
}
