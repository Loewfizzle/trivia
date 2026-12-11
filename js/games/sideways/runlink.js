// SIDEWAYS v12 — KEEP CRASHED RUNS (the owner, Dec 11 — docs/sideways.md "THE LATE GAME (v12)" → KEEP CRASHED RUNS): a judged run's INPUT LOG
// as ONE short string (the server's 7-day record — api/_lib/swrun.js · /admin's REPLAY link · the lab's PLAYBACK — stage.js `?rlog=`). PURE.
// The log = the engine's own events (tick × 4 + the input, rising — engine.js#replay); the string = each event's step from the last in
// base 36, joined by '.' (≈ 3 characters an event: a 2-minute run ≈ 1 KB).
//   encodeLog(ev) → string · decodeLog(s) → events | null · playOf(q, RULE_SETS) → { sd, rs, T, ev, at, look } | null · labLink({ … }) → a path
export const LOG_MAX = 16384;
export function encodeLog(ev) {
  if (!ev || typeof ev.length !== 'number') return '';
  let out = '', last = 0;
  for (let i = 0; i < ev.length; i++) { const e = Math.floor(Number(ev[i])); if (!(e > last)) return ''; out += (i ? '.' : '') + (e - last).toString(36); last = e; }
  return out;
}
export function decodeLog(s) {
  if (typeof s !== 'string') return null;
  if (s === '') return [];
  if (!/^[0-9a-z]{1,8}(\.[0-9a-z]{1,8})*$/.test(s)) return null;
  const parts = s.split('.'), ev = [];
  if (parts.length > LOG_MAX) return null;
  let last = 0;
  for (const p of parts) { const d = parseInt(p, 36); if (!(d > 0)) return null; last += d; ev.push(last); }
  return ev;
}
/** the lab's PLAYBACK from its address (`sd` the run's seed · `rs` its rule set · `rlog` its log · `at` the tick the picture starts at) */
export function playOf(q, RULE_SETS) {
  const sd = q.get('sd') || '', rs = q.get('rs') || '', ev = decodeLog(q.get('rlog') || '');
  if (!/^[0-9a-z]{1,40}$/i.test(sd) || !RULE_SETS[rs] || !ev) return null;
  const at = /^\d{1,6}$/.test(q.get('at') || '') ? Number(q.get('at')) : 0;
  return { sd: /^\d{1,9}$/.test(sd) ? Number(sd) : sd, rs, T: RULE_SETS[rs], ev, at };
}
/** the playback's address on the lab: the run from its start — or from `back` seconds before its out (`out` tick) — in a look */
export function labLink({ sd, rs, log, out = -1, back = 5, look = 'night' }) {
  const at = out > 0 ? Math.max(0, out - back * 60) : 0;
  return `/sideways-lab?sd=${encodeURIComponent(String(sd))}&rs=${encodeURIComponent(rs)}&rlog=${log}${at ? `&at=${at}` : ''}&look=${look === 'day' ? 'day' : 'night'}`;
}
