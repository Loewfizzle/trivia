// THE CHAMPION LOOK — who wears it (PURE — docs/vault.md "THE CHAMPION LOOK"; the record: docs/progression.md "THIS WEEK + THE CHAMPION"). Never in the boot graph.
// rec = the public record { id (a BOARD id), week } as `today` / THE BOARD answered it; pub = a card's public face: { id | bid } (THE BOARD, SCORES, the
// end screens' block, your friends, your own) or { ch } (a room's player, the player page, your own — the server's mark on that profile: api/_lib/week.js)
import { weekKey } from './week.js';

/** the week before `wk` ('w20261130' → 'w20261123') — calendar days, never a clock's 7 × 24 h (a DST week is 1 h off) */
export function weekBefore(wk) {
  const m = /^w(\d{4})(\d{2})(\d{2})$/.exec(String(wk || ''));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] - 7)), p = x => String(x).padStart(2, '0');
  return `w${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`;
}
/** is `week` LAST week at `now` (the crown lasts Monday 4 am → the next Monday 4 am) */
export const isLastWeek = (week, now) => !!week && week === weekBefore(weekKey(now));
/** does this face wear the champion's look at `now`? */
export function isChampion(pub, rec, now) {
  if (!pub || typeof pub !== 'object') return false;
  if (isLastWeek(pub.ch, now)) return true;
  if (!rec || !rec.id || !isLastWeek(rec.week, now)) return false;
  return pub.id === rec.id || pub.bid === rec.id;
}

// ---- the phone's one record for the session (learned from the answers it already gets) + its clock
let rec = null, clock = () => Date.now();
/** `today`'s / a board's `champ` → kept (an answer without one changes nothing: an older server, a call that carries none) */
export function noteChampion(c) { if (c && typeof c.id === 'string' && /^w[0-9]{8}$/.test(String(c.week || ''))) rec = { id: c.id, week: c.week }; return rec; }
export function setChampClock(fn) { if (typeof fn === 'function') clock = fn; }
/** does this face wear THE CHAMPION LOOK now? */
export const champOf = pub => isChampion(pub, rec, clock());
/** THE CROWN COUNT: a face's weekly crowns (`cw` — the server's, on the public face) */
export const crownsOf = pub => Math.max(0, Math.floor(Number(pub && pub.cw) || 0));
export const forgetChampion = () => { rec = null; };
