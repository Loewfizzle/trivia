// DAILY RUNS COUNT ON THE BOARDS (the owner, Dec 7 — docs/games/plan.md "DAILY RUNS COUNT ON THE BOARDS"; docs/progression.md "DAILY RUNS ON THE
// PER-RUN BOARDS"): a COUNTED daily try of FREEFALL · JAYWALK · HIGH RISE — the server's own replay of its proof — is ALSO a proven solo run on its
// game's per-run board (freefall-solo · jaywalk-solo · highrise-solo): the record (all time + its week), THE AVERAGE, the cards. The ONE writer for
// the three games and every caller: a try's close (api/daily.js#creditTry), HIGH RISE's one run at its finish, a RELEASE (api/daily.js#releaseDay)
// and THE RECOUNT (api/_lib/daily-recount.js). Never XP, the streak, a counted play, daily points or any of the daily's own records — exactly once a
// try (core/progress.js#dailyRunStep — pstats.dr/{id}). The PURE halves: core/match-report.js#dailyRun (the judge's answer → the board's value) +
// core/progress.js#dailyRunStep (the stats).
import { ref, val } from './fb.js';
import { bumpOwners } from './owners.js';
import { dailyRunStep } from '../../js/core/progress.js';
import { dailyRun } from '../../js/core/match-report.js';
import { countsOn, dayNum, dayOf, dayStartAt } from '../../js/core/streak.js';

/** the try's key on the stats (pstats.dr) — `<game>_<day>_<try>` (HIGH RISE's one run = try 0) */
export const runId = (game, day, i = 0) => `${game}_${day}_${Math.max(0, Math.floor(Number(i) || 0))}`;
/** THE ONE DAY LINE: the try's time inside its OWN streak day (a try the next day's close ended still belongs to its day — the week + THE AVERAGE's day) */
export function runAt(day, e, now) {
  const from = dayStartAt(day), to = dayStartAt(dayOf(dayNum(day) + 1)) - 1;
  const t = Number(e) > 0 ? Number(e) : now;
  return Math.min(now, Math.max(from, Math.min(to, t)));
}

/**
 * Does this player's daily on `day` COUNT? (THE THROWAWAY GATE — the profile existed before the day's 4 am — + THE RESET EPOCH: a run started before
 * THE PROGRESS RESET is never paid). The same gates the daily's own finish reads. → true | false
 */
export async function dayCounts(pid, game, day) {
  const [startedAt, createdAt, resetAt] = await Promise.all([val(`dly/${game}/${day}/s/${pid}`), val(`ppriv/${pid}/at`), val('progress/resetAt')]);
  if (!startedAt) return false;
  if (Number(resetAt) > 0 && Number(startedAt) < Number(resetAt)) return false;
  return countsOn(createdAt, day);
}

/**
 * CREDIT ONE TRY on its game's per-run board (the caller has checked the try COUNTS — dayCounts — and is closed, judged, not refused, not held).
 * run = the judge's answer (FREEFALL `{ f, ft }` · HIGH RISE `{ f, p, k, ft }` · JAYWALK `{ l, f }` + its `e`) · `also(stats)` = a game's extra in the
 * SAME transaction (JAYWALK's best splits — api/daily.js) → { pbs, av, items, ach, also } | { skip } (already credited / nothing to credit)
 */
export async function creditRun({ pid, game, day, i = 0, run, now = Date.now(), also = null }) {
  const h = dailyRun(game, run, day);   // (FUN PASS A: the day — a HIGH RISE twist day never credits TALLEST TOWER)
  if (!h && !also) return { skip: 'nothing' };
  const { founderOpen } = await import('./founder.js');
  const fOpen = await founderOpen(now).catch(() => false);
  const id = runId(game, day, i), at = runAt(day, run && run.e, now);
  let res = null, extra = null;
  const tx = await ref(`pstats/${pid}`).transaction(cur => {
    if (cur == null) return null;   // (a cold cache's first pass: null writes nothing — the database runs it again on the real stats)
    res = h ? dailyRunStep(cur, { ...h, id, gid: game, at }, now, { founderOpen: fOpen }) : { skip: 'nothing' };
    let next = res.skip ? null : res.next;
    extra = also ? also(next || cur) : null;
    if (extra && extra.next) next = extra.next;
    return next || undefined;
  });
  if (!res || res.skip) return { skip: (res && res.skip) || 'busy', ...(extra ? { also: extra } : {}) };
  if (!tx.committed) return { skip: 'busy' };
  const stats = tx.snapshot.val() || {};
  const [{ boardPaths, playCount, minMatches, clearBoardCache }, prof] = await Promise.all([import('./lb.js'), val(`profiles/${pid}`)]);
  if (prof) {
    const listed = !prof.h && playCount(stats) >= minMatches();
    const patch = boardPaths(pid, stats, { hidden: !listed, now, only: game });
    for (const [b, v] of Object.entries(res.av || {})) patch[`profiles/${pid}/av/${b}`] = v == null ? null : v;
    if (Object.keys(patch).length) await ref('/').update(patch);
    await import('./publish.js').then(P => P.settlePublished(pid, stats, { hidden: prof.h, now, at }));   // (Dec 22: another payment in the same moment — the newest numbers last)
    clearBoardCache();
  }
  const items = [...(res.items || []), ...((extra && extra.items) || [])], ach = [...(res.ach || []), ...((extra && extra.ach) || [])];
  if (items.length || ach.length) await bumpOwners(items, false, ach).catch(e => console.warn('owners', e && e.message));
  return { pbs: res.pbs || [], av: res.av || null, items, ach, ...(extra ? { also: extra } : {}) };
}
