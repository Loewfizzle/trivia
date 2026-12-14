// FR6 FIXES A (C8) — THE LOGS PRUNED ON WRITE. The phones' REPORTS (phonelog, ≤ 24 KB each × 120 a day) were trimmed only when an admin
// opened /admin (reportList), the errors (errlog) only in errorList, and the rate-limit buckets (rl/) never — weeks of growth against the
// free plan's 1 GB if nobody looked. Now a write to the log (api/log.js) prunes all three AT MOST ONCE AN HOUR (a marker under rl/, a
// transaction: two phones at once never both prune): phonelog → the newest REPORT_KEEP, errlog → nothing quiet for ERR_KEEP_MS, rl/ →
// nothing older than RL_KEEP_MS (every bucket's window is ≤ a day). /admin keeps its own trims too.
// THE HARDENING PASS — B8 (THE SERVER REVIEW: "every hour one kept write makes the prune read ALL of phonelog + errlog + rl — 12 log requests an
// hour reach the month's 10 GB around day 18"): the prune never reads a log WHOLE — the keys (a shallow read) + each entry's small leaves
// (a report's `at` + `kind`, an error's `last`); errlog is CAPPED at its newest ERR_MAX (not only "quiet 30 days"); rl/ (tiny rows, many) is
// swept ONCE A DAY. The logs left the nightly backup (LIVE — api/_lib/backup-pure.js). Bounded by the log's size, never by who wrote it.
import { ref, val, keysOf } from './fb.js';
import { claimDue } from './due.js';

export const REPORT_KEEP = 40;
export const ERR_KEEP_MS = 30 * 86_400_000;
export const ERR_MAX = 500;
export const RL_KEEP_MS = 2 * 86_400_000;
export const PRUNE_EVERY_MS = 3600_000;
export const RL_EVERY_MS = 86_400_000;
const MARK = 'rl/zz_prune';

/** PURE: what to delete → { phonelog: [ids], errlog: [sigs], rl: [keys] } (an entry's own small leaves are enough: phonelog { at, kind },
 *  errlog { last }, rl { t }) */
export function prunePlan({ phonelog = {}, errlog = {}, rl = {} } = {}, now = Date.now()) {
  const reports = Object.entries(phonelog || {}).map(([id, r]) => ({ id, at: (r && r.at) || 0, k: (r && r.kind) || 'tap' })).sort((a, b) => b.at - a.at);
  // (CITY FIXES: the newest REPORT_KEEP PER KIND — THE TAP WATCH's lost taps never push a hang report out)
  const per = {};
  // (B8: the errors — anything quiet for ERR_KEEP_MS, and past the newest ERR_MAX whatever its age)
  const errs = Object.keys(errlog || {}).map(k => ({ k, last: Number(errlog[k] && errlog[k].last) || 0 })).sort((a, b) => b.last - a.last);
  return {
    phonelog: reports.filter(r => (per[r.k] = (per[r.k] || 0) + 1) > REPORT_KEEP).map(r => r.id),
    errlog: errs.filter((e, i) => i >= ERR_MAX || !(e.last > now - ERR_KEEP_MS)).map(e => e.k),
    rl: Object.keys(rl || {}).filter(k => !k.startsWith('zz_') && !((rl[k] && rl[k].t) > now - RL_KEEP_MS)),
  };
}

/** a log's entries as their small leaves only — { key: { leaf: value } } (keys by a shallow read, then one small read a leaf) */
async function leavesOf(node, leaves) {
  const keys = await keysOf(node);
  const rows = await Promise.all(keys.map(async k => [k, Object.fromEntries(await Promise.all(leaves.map(async l => [l, await val(`${node}/${k}/${l}`)])))]));
  return Object.fromEntries(rows);
}

/** prune if the last prune is over an hour old → the counts removed, or null (not due / another phone is on it) */
export async function pruneLogsIfDue(now = Date.now()) {
  const t = await ref(MARK).transaction(cur => (cur && cur.t > now - PRUNE_EVERY_MS ? undefined : { n: 0, t: now }));
  if (!t.committed) return null;
  const rlDue = await claimDue('rlprune', RL_EVERY_MS, now);
  const [phonelog, errlog, rl] = await Promise.all([leavesOf('phonelog', ['at', 'kind']), leavesOf('errlog', ['last']), rlDue ? val('rl') : null]);
  const plan = prunePlan({ phonelog, errlog, rl: rl || {} }, now);
  const patch = {};
  for (const id of plan.phonelog) patch[`phonelog/${id}`] = null;
  for (const k of plan.errlog) patch[`errlog/${k}`] = null;
  for (const k of plan.rl) patch[`rl/${k}`] = null;
  if (Object.keys(patch).length) await ref('/').update(patch);
  return { phonelog: plan.phonelog.length, errlog: plan.errlog.length, rl: plan.rl.length };
}
