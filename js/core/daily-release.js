// THE RELEASE (the owner, Nov 29 — docs/progression.md "THE RELEASE"; the pass: docs/games/passes/dailies-release.md), the PURE half (the server + the unit
// tests; never in the boot graph): /admin's RELEASE of a HELD DAILY DAY puts it back COMPLETELY — as if it had never been held. The server half:
// api/daily.js#releaseDay (it clears the record's hold, then runs the FINISH's own writers — finishRun / raiseRun: never a second copy of the scoring).
//   dayKeyOf(row.key) → { game, day, i } | null (a match's / a solo run's row: no day) · releaseProblem(…) → why it can't (a plain message) | null
//   unhold(record, i, now) → the record with that try's (a ONE-SHOT daily: the run's) hold taken off | null (nothing to take off — already released)
//   finishedAt(record, score, isHeld) → when the counted run finished (the lists' + THE RACE's times: never the release's) · bestLate (DAILY BEST in day order)
import { KEEP_DAYS } from './daily-points.js';
import { BEST_RULES, bestStep, bestCounts, isBetter } from './daily-best.js';
import { dayNum } from './streak.js';

const num = v => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
/** a held row's key (`dly_<game>_<day>_<try>`) → { game, day, i } | null */
export function dayKeyOf(key) {
  const m = /^dly_([a-z0-9-]{2,16})_(d[0-9]{8})_([0-9])$/.exec(String(key || ''));
  return m ? { game: m[1], day: m[2], i: Number(m[3]) } : null;
}
/** can this day still be put back? `today` = the streak day now → a plain message for /admin | null */
export function releaseProblem(day, today) {
  const back = dayNum(today) - dayNum(day);
  if (!(back >= 0)) return 'That day has not started yet.';
  return back >= KEEP_DAYS ? `That day is too old to put back — a day's points are kept ${KEEP_DAYS} days. REJECT takes it off the list.` : null;
}
/** the record without try `i`'s hold (`hh` → `rl`: released — a ONE-SHOT daily's record is its own run) | null (not held: nothing to take off) */
export function unhold(rec, i, now) {
  if (!rec || typeof rec !== 'object') return null;
  if (rec.t) {
    const t = rec.t[i];
    if (!t || !t.hh) return null;
    const { hh, ...keep } = t;
    void hh;
    return { ...rec, t: { ...rec.t, [i]: { ...keep, rl: now } } };
  }
  if (!rec.hh) return null;
  const { hh, ...keep } = rec;
  void hh;
  return { ...keep, rl: now };
}
/** when the run that counts finished: the earliest closed, not-held try with that score · a ONE-SHOT run's own end | null */
export function finishedAt(rec, score) {
  if (!rec) return null;
  if (!rec.t) return num(rec.e);
  const at = Object.values(rec.t).filter(x => x && !x.hh && num(x.e) != null && num(x.s) === num(score)).map(x => Number(x.e));
  return at.length ? Math.min(...at) : null;
}
/**
 * A LATE result into DAILY BEST (PURE, idempotent): the same table + rule as a finish (daily-best.js), but the best the player holds may be from a LATER day —
 * then the days are put in order: an equal or better earlier day takes the best (no day after it beat it), a later day that still beats it keeps it and
 * now beat THIS one too (`p`). Otherwise exactly bestStep. → the next db | null (unchanged)
 */
export function bestLate(db0, { game, score, day, now = 0 }) {
  const cur = db0 && db0[game];
  if (!cur || !BEST_RULES[game] || !bestCounts(game, score) || !bestCounts(game, cur.s) || !(String(cur.day) > String(day))) return bestStep(db0, { game, score, day, now });
  const p = num(cur.p), s = Number(score);
  if (!isBetter(game, cur.s, s)) return { ...db0, [game]: { s, day: String(day), at: Number(now) || 0, ...(p != null && isBetter(game, s, p) ? { p } : {}) } };
  if (cur.bf || (p != null && !isBetter(game, s, p))) return null;   // (a backfilled best never claims NEW DAILY BEST)
  return { ...db0, [game]: { ...cur, p: s } };
}
