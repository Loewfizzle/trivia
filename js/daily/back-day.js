// THE DAILY KIT — THE DAY IT IS REALLY BACK (BORDERLINE DAILY B, the owner, Dec 24; docs/progression.md "THE DAY IT IS BACK"): PURE. A daily that takes turns never promises 4 am tomorrow: it names its next
// day, counted from the RUN'S OWN day (a run may end after 4 am). A daily that is in no running pair: the next day.
//   backDay(id, day) → 'dYYYYMMDD' · backWord(id, day) → 'Wednesday' · turnsOn(id, day): does its pair take turns by then? · playsToday(id, day): is it on that day, as far as its pair says
import { altPairOf, altPlays, dayAfter, nextAltDay, switchedOn } from '../core/alt-pairs.js';
import { turnAt } from '../core/week.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** is its pair's rule in force the day after `day`? */
export const turnsOn = (id, day, pairs) => switchedOn(altPairOf(id, pairs), dayAfter(day));
export const backDay = (id, day, pairs) => (turnsOn(id, day, pairs) ? nextAltDay(id, turnAt(day), pairs).day : dayAfter(day));
export const weekdayOf = dk => DAYS[new Date(Date.UTC(+dk.slice(1, 5), +dk.slice(5, 7) - 1, +dk.slice(7, 9))).getUTCDay()];
export const backWord = (id, day, pairs) => weekdayOf(backDay(id, day, pairs));
export const playsToday = (id, day, pairs) => altPlays(id, day, pairs) !== false;
/** a `tries` daily with none left: "NO TRIES LEFT TODAY — BACK WEDNESDAY" while its pair takes turns, else the 4 am line as ever */
export const noTriesLine = (id, day, pairs) => (day && turnsOn(id, day, pairs) ? `NO TRIES LEFT TODAY — BACK ${backWord(id, day, pairs).toUpperCase()}` : 'NO TRIES LEFT TODAY — THEY COME BACK AT 4 AM');
