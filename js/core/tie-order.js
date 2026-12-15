// THE ONE ORDER (THE PASSWORD TIE-BREAK — the owner, Dec 15; docs/password.md "THE TIE-BREAK"; docs/progression.md "EVERYONE ON SCORES"). PURE
// (server + client + the unit tests) — the ONE compare behind every list that shows a daily's place: EVERYONE · TODAY + SHOW ALL + the
// ticket's place (js/core/every.js — the day's kept rows) and YOUR TABLE (js/daily/today-logic.js#tableFor). Never a second copy.
//   a row = { k: pid, s: score, t?: THE TIE TIME (ms — lower first), at?: the finish time }
//   the better score (the daily's `better`) → the lower `t` (a row without one AFTER one with one) → the earlier `at` (none = after) → the pid
// Only a TIE DAILY's rows carry `t` (THE PASSWORD: the server's own run time — api/_lib/pw.js#tie); every other daily packs its tie rule
// into its score, so for them this is the order it always was: the score, the earlier finish, the pid.

export const num = x => (x != null && x !== '' && Number.isFinite(Number(x)) ? Number(x) : null);
/** lower first; none = after any (two without = level) */
const low = (x, y) => { const a = num(x) ?? Infinity, b = num(y) ?? Infinity; return a === b ? 0 : a < b ? -1 : 1; };
/** THE ONE ORDER's steps before the pid: the better score, then the lower TIE TIME (`t` — none = after), then the earlier finish (`at` — none
 *  = after) → 0 = a FULL TIE (rows on the same score that carry neither: they share a place at YOUR TABLE) */
export function cmpTie(better = 'high') {
  const sign = better === 'low' ? 1 : -1;
  return (a, b) => sign * (a.s - b.s) || low(a.t, b.t) || low(a.at, b.at) || 0;
}
/** the comparator: cmpTie, then the pid (a stable order — never a shared place) */
export function cmpRows(better = 'high') {
  const tie = cmpTie(better);
  return (a, b) => tie(a, b) || (String(a.k) < String(b.k) ? -1 : String(a.k) > String(b.k) ? 1 : 0);
}
