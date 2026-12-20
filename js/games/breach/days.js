// BREACH — THE NEXT BREACH (P3 — docs/breach.md "THE LOCKED SCREEN"): PURE. The live countdown under a locked terminal: to the next BREACH
// day's open — the site's own day line (js/core/week.js: 4 am America/New_York wall clock, every day of the year). P4b: BREACH's days are
// THE ALTERNATING PAIRS' (js/core/alt-pairs.js#nextAltDay — every other day from its go-live Monday, alternating with HIGH RISE; the caller
// passes the SERVER's clock), never P3's old weekdays. The countdown shows only until the NEXT daily reset (past it the day has moved on).
import { nextAltDay } from '../../core/alt-pairs.js';

/** from an instant: { next: the next BREACH's open (ms), reset: the next daily reset (ms) } */
export function nextBreach(now) {
  const n = nextAltDay('breach', now);
  return n ? { next: n.at, reset: n.reset } : { next: Infinity, reset: Infinity };
}
/** THE COUNTDOWN ON THE GLASS (P3b — the owner: the biggest thing on the locked screen): ALWAYS eight characters, HH:MM:SS with the days
 *  counted as hours ('47:12:33' — BREACH's days are never more than 48 h apart), so it spans the glass at one size; '' once the daily
 *  reset has passed `since` */
export function countdownClock(now, since = now) {
  const { next, reset } = nextBreach(since);
  if (now >= reset || !Number.isFinite(next)) return '';
  const s = Math.max(0, Math.ceil((next - now) / 1000)), p = x => String(x).padStart(2, '0');
  return `${p(Math.min(99, Math.floor(s / 3600)))}:${p(Math.floor(s % 3600 / 60))}:${p(s % 60)}`;
}
/** the countdown's text ('2D 04:12:33' · '04:12:33'), or '' once the daily reset has passed `since` (the locked screen's day is over) */
export function countdown(now, since = now) {
  const { next, reset } = nextBreach(since);
  if (now >= reset || !Number.isFinite(next)) return '';
  const s = Math.max(0, Math.ceil((next - now) / 1000)), d = Math.floor(s / 86400), p = x => String(x).padStart(2, '0');
  const hms = `${p(Math.floor(s % 86400 / 3600))}:${p(Math.floor(s % 3600 / 60))}:${p(s % 60)}`;
  return d ? `${d}D ${hms}` : hms;
}
